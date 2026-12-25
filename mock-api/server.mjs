import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { handleAuth, initializeAuth, getSession, logoutSession } from "./auth.mjs";

const data = JSON.parse(
  await readFile(new URL("./data.json", import.meta.url), "utf8"),
);
initializeAuth(data.authUsers ?? []);
const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || "127.0.0.1";
const allowedOrigins = new Set(
  (process.env.CORS_ORIGINS || "http://localhost:3000,http://127.0.0.1:3000")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean),
);
const sessions = new Map();
const attempts = new Map();
const lifetime = 30 * 60 * 1000;
const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function send(res, status, result) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(result));
}
function prune() {
  const now = Date.now();
  for (const [id, session] of sessions) {
    if (session.expiresAt <= now) sessions.delete(id);
  }
  for (const [key, attempt] of attempts) {
    if (!sessions.has(attempt.id)) attempts.delete(key);
  }
}
async function readJson(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 16384) throw new Error("too large");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
function validate(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const { firstName, lastName, address, paymentMethod, items } = input;
  if (
    typeof firstName !== "string" ||
    firstName.trim().length < 2 ||
    firstName.length > 100 ||
    typeof lastName !== "string" ||
    lastName.trim().length < 2 ||
    lastName.length > 100 ||
    typeof address !== "string" ||
    address.trim().length < 5 ||
    address.length > 500 ||
    !["gateway-a", "gateway-b"].includes(paymentMethod) ||
    !Array.isArray(items) ||
    items.length < 1 ||
    items.length > 100
  )
    return null;
  const seen = new Set();
  const lines = [];
  for (const item of items) {
    if (
      !item ||
      typeof item.slug !== "string" ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 999 ||
      seen.has(item.slug)
    )
      return null;
    seen.add(item.slug);
    const product = data.products.find((p) => p.slug === item.slug);
    if (
      !product ||
      item.quantity > product.stock ||
      !Number.isSafeInteger(product.price) ||
      product.price < 0
    )
      return null;
    lines.push({
      name: product.name,
      quantity: item.quantity,
      price: product.price,
    });
  }
  const total = lines.reduce(
    (sum, line) => sum + line.price * line.quantity,
    0,
  );
  if (!Number.isSafeInteger(total)) return null;
  return { total, paymentMethod, items: lines, status: "pending" };
}
createServer(async (req, res) => {
  const origin = req.headers.origin;
  res.setHeader("Vary", "Origin");
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Idempotency-Key",
    );
  }
  if (req.method === "OPTIONS") {
    res.writeHead(origin && !allowedOrigins.has(origin) ? 403 : 204);
    return res.end();
  }
  let pathname;
  try {
    pathname = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname,
    );
  } catch {
    return send(res, 400, { message: "Invalid URL" });
  }
  prune();
  if (pathname.startsWith("/api/auth/") && origin && !allowedOrigins.has(origin)) return send(res, 403, { message: "Origin not allowed" });
  if (req.method === "GET" && pathname === "/api/auth/session") {
    const result = getSession(req.headers.cookie);
    if (result.cookie) res.setHeader("Set-Cookie", result.cookie);
    return send(res, result.status, result.body);
  }
  if (req.method === "POST" && pathname === "/api/auth/logout") {
    const result = logoutSession(req.headers.cookie);
    res.setHeader("Set-Cookie", result.cookie);
    return send(res, result.status, result.body);
  }
  if (req.method === "POST" && pathname.startsWith("/api/auth/")) {
    if (
      !req.headers["content-type"]?.toLowerCase().startsWith("application/json")
    )
      return send(res, 415, { message: "Expected JSON" });
    let input;
    try {
      input = await readJson(req);
    } catch {
      return send(res, 400, { message: "Invalid request" });
    }
    const result = handleAuth(pathname, input, req.headers.cookie);
    if (result?.cookie) res.setHeader("Set-Cookie", result.cookie);
    return result
      ? send(res, result.status, result.body)
      : send(res, 404, { message: "Not found" });
  }
  if (req.method === "POST" && pathname === "/api/checkout") {
    if (
      !req.headers["content-type"]?.toLowerCase().startsWith("application/json")
    )
      return send(res, 415, { message: "Expected JSON" });
    const key = req.headers["idempotency-key"];
    if (typeof key !== "string" || !uuid.test(key))
      return send(res, 400, { message: "Invalid idempotency key" });
    let input;
    try {
      input = await readJson(req);
    } catch {
      return send(res, 400, { message: "Invalid request" });
    }
    const fingerprint = createHash("sha256")
      .update(JSON.stringify(input))
      .digest("hex");
    const old = attempts.get(key);
    if (old) {
      if (old.fingerprint !== fingerprint)
        return send(res, 409, { message: "Idempotency key already used" });
      const existing = sessions.get(old.id);
      return send(res, 200, { id: old.id, total: existing.total });
    }
    const details = validate(input);
    if (!details)
      return send(res, 400, {
        message: "Invalid fields or unavailable products",
      });
    if (sessions.size >= 1000)
      return send(res, 503, { message: "Service busy" });
    const id = randomUUID();
    sessions.set(id, { ...details, expiresAt: Date.now() + lifetime });
    attempts.set(key, { fingerprint, id });
    return send(res, 201, { id, total: details.total });
  }
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET, POST, OPTIONS");
    return send(res, 405, { message: "Method not allowed" });
  }
  if (pathname.startsWith("/api/checkout/")) {
    const id = pathname.slice("/api/checkout/".length);
    const session = sessions.get(id);
    if (!uuid.test(id) || !session)
      return send(res, 404, { message: "Not found" });
    const { expiresAt, ...result } = session;
    return send(res, 200, { id, ...result });
  }
  let result;
  if (pathname === "/api/content") result = data.content;
  else if (pathname.startsWith("/api/pages/")) {
    const page = pathname.slice("/api/pages/".length);
    result = Object.hasOwn(data.pages, page) ? data.pages[page] : undefined;
  } else if (pathname === "/api/products") result = data.products;
  else if (pathname.startsWith("/api/products/"))
    result = data.products.find(
      (item) => item.slug === pathname.slice("/api/products/".length),
    );
  else if (pathname === "/api/articles")
    result = data.articles.map(({ paragraphs, ...summary }) => summary);
  else if (pathname.startsWith("/api/articles/"))
    result = data.articles.find(
      (item) => item.slug === pathname.slice("/api/articles/".length),
    );
  return send(
    res,
    result === undefined ? 404 : 200,
    result === undefined ? { message: "Not found" } : result,
  );
}).listen(port, host, () =>
  console.log(`Mock API running at http://${host}:${port}`),
);
