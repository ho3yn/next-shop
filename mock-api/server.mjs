import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readFileSync, writeFileSync, renameSync, unlinkSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createHash, randomUUID } from "node:crypto";
import { createCatalog } from "./catalog.mjs";
import { createArticles } from "./articles.mjs";
import {
  handleAuth,
  initializeAuth,
  getSession,
  logoutSession,
  listUsers,
  ensureUser,
  snapshotUsers,
} from "./auth.mjs";

const data = JSON.parse(
  await readFile(new URL("./data.json", import.meta.url), "utf8"),
);
const storagePath =
  process.env.MOCK_DATA_PATH ||
  fileURLToPath(new URL("./state.json", import.meta.url));
let saved;
function validateState(state) {
  if (
    !state ||
    state.version !== 1 ||
    ![
      "products",
      "articles",
      "users",
      "categories",
      "articleCategories",
      "orders",
      "profiles",
      "admins",
      "roles",
      "adminRoles",
    ].every((key) => Array.isArray(state[key]))
  )
    return false;
  const validTree = (categories) => {
    const map = new Map(categories.map((c) => [c.id, c]));
    if (map.size !== categories.length) return false;
    return categories.every((c) => {
      if (
        !c ||
        typeof c.id !== "string" ||
        typeof c.name !== "string" ||
        !(c.parentId === null || typeof c.parentId === "string")
      )
        return false;
      const visited = new Set([c.id]);
      for (let id = c.parentId; id; id = map.get(id)?.parentId) {
        if (visited.has(id) || !map.has(id)) return false;
        visited.add(id);
      }
      return true;
    });
  };
  const validEntries = (entries) =>
    entries.every(
      (entry) =>
        Array.isArray(entry) &&
        entry.length === 2 &&
        typeof entry[0] === "string",
    );
  const validLinks = (items, categories) =>
    items.every(
      (item) =>
        item &&
        typeof item.slug === "string" &&
        Array.isArray(item.categoryIds) &&
        item.categoryIds.every((id) => categories.some((c) => c.id === id)),
    );
  return (
    validTree(state.categories) &&
    validTree(state.articleCategories) &&
    validLinks(state.products, state.categories) &&
    validLinks(state.articles, state.articleCategories) &&
    state.users.every((user) => user && typeof user.mobile === "string") &&
    [
      state.orders,
      state.profiles,
      state.admins,
      state.roles,
      state.adminRoles,
    ].every(validEntries)
  );
}
try {
  saved = JSON.parse(readFileSync(storagePath, "utf8"));
  if (!validateState(saved)) throw new Error("Invalid state format");
} catch (error) {
  if (error.code !== "ENOENT")
    throw new Error(`Cannot load mock state: ${error.message}`);
}
if (saved) {
  data.products = saved.products;
  data.articles = saved.articles;
}
initializeAuth(saved?.users ?? data.authUsers ?? []);
const catalog = createCatalog(data.products, saved?.categories);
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
const orders = new Map(saved?.orders ?? []);
for (const order of orders.values())
  if (order.status === "paid") order.status = "awaiting_confirmation";
const orderStatuses = [
  "awaiting_confirmation",
  "preparing",
  "shipping",
  "delivered",
];
const profiles = new Map(saved?.profiles ?? []);
const admins = new Map(
  saved?.admins ?? [
    [
      "09120000000",
      {
        mobile: "09120000000",
        name: "مدیر نمونه",
        email: "admin@example.test",
      },
    ],
  ],
);
const permissions = Object.freeze([
  { id: "orders.read", name: "مشاهده سفارش‌ها" },
  { id: "orders.manage", name: "مدیریت سفارش‌ها" },
  { id: "products.manage", name: "مدیریت محصولات" },
  { id: "users.read", name: "مشاهده کاربران" },
  { id: "admins.manage", name: "مدیریت ادمین‌ها" },
]);
const roles = new Map(saved?.roles ?? []);
const adminRoles = new Map(saved?.adminRoles ?? []);
const articleCategories = new Map(
  (saved?.articleCategories ?? []).map((category) => [category.id, category]),
);
if (!saved) {
  const seedCategories = new Map();
  for (const article of data.articles) {
    if (typeof article.category !== "string" || !article.category.trim())
      continue;
    let id = seedCategories.get(article.category);
    if (!id) {
      id = randomUUID();
      seedCategories.set(article.category, id);
      articleCategories.set(id, { id, name: article.category, parentId: null });
    }
    article.categoryIds = [id];
  }
}
for (const article of data.articles) {
  article.categoryIds ??= [];
  article.createdAt ??= null;
  article.image ??= "/images/products/moto-oil.svg";
}
const articles = createArticles(data.articles, articleCategories);
function persist() {
  const state = {
    version: 1,
    products: data.products,
    articles: data.articles,
    users: snapshotUsers(),
    categories: catalog.categories(),
    articleCategories: [...articleCategories.values()],
    orders: [...orders],
    profiles: [...profiles],
    admins: [...admins],
    roles: [...roles],
    adminRoles: [...adminRoles],
  };
  const temp = `${storagePath}.${process.pid}.tmp`;
  try {
    writeFileSync(temp, JSON.stringify(state, null, 2), {
      encoding: "utf8",
      mode: 0o600,
    });
    renameSync(temp, storagePath);
  } catch (error) {
    try {
      unlinkSync(temp);
    } catch {}
    throw error;
  }
}
const lifetime = 30 * 60 * 1000;
const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function send(res, status, result) {
  if (res.req.method === "POST" && status >= 200 && status < 300) {
    try {
      persist();
    } catch (error) {
      console.error("Mock persistence failed:", error);
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({ message: "Could not save data; service stopping" }),
      );
      process.exitCode = 1;
      res.once("finish", () => process.exit(1));
      return;
    }
  }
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
    if (size > 65536) throw new Error("too large");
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
      slug: product.slug,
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
  return {
    total,
    paymentMethod,
    items: lines,
    status: "pending",
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    address: address.trim(),
  };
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
  let url;
  try {
    url = new URL(req.url, "http://localhost");
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return send(res, 400, { message: "Invalid URL" });
  }
  prune();
  if (
    pathname.startsWith("/api/auth/") &&
    origin &&
    !allowedOrigins.has(origin)
  )
    return send(res, 403, { message: "Origin not allowed" });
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
  if (pathname === "/api/admin" || pathname.startsWith("/api/admin/")) {
    if (origin && !allowedOrigins.has(origin))
      return send(res, 403, { message: "Origin not allowed" });
    const user = getSession(req.headers.cookie).body.user;
    if (!user) return send(res, 401, { message: "Login required" });
    if (!admins.has(user.mobile))
      return send(res, 403, { message: "Admin access required" });
    if (pathname.startsWith("/api/admin/catalog/")) {
      let input;
      if (req.method === "POST") {
        if (
          !req.headers["content-type"]
            ?.toLowerCase()
            .startsWith("application/json")
        )
          return send(res, 415, { message: "Expected JSON" });
        try {
          input = await readJson(req);
        } catch {
          return send(res, 400, { message: "Invalid request" });
        }
      }
      const result = catalog(req.method, pathname, url, input);
      return result
        ? send(res, result.status, result.body)
        : send(res, 404, { message: "Not found" });
    }
    if (
      pathname === "/api/admin/articles" ||
      pathname.startsWith("/api/admin/articles/") ||
      pathname === "/api/admin/article-categories" ||
      pathname.startsWith("/api/admin/article-categories/")
    ) {
      let input;
      if (req.method === "POST") {
        if (
          !req.headers["content-type"]
            ?.toLowerCase()
            .startsWith("application/json")
        )
          return send(res, 415, { message: "Expected JSON" });
        try {
          input = await readJson(req);
        } catch {
          return send(res, 400, { message: "Invalid request" });
        }
      }
      const result = articles(req.method, pathname, input);
      return result
        ? send(res, result.status, result.body)
        : send(res, 404, { message: "Not found" });
    }
    if (req.method === "GET" && pathname === "/api/admin/summary") {
      const date = new Intl.DateTimeFormat("en-US-u-ca-persian", {
        timeZone: "Asia/Tehran",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });
      const key = (value) => {
        const parts = Object.fromEntries(
          date.formatToParts(value).map((part) => [part.type, part.value]),
        );
        return {
          day: parts.year + "-" + parts.month + "-" + parts.day,
          month: parts.year + "-" + parts.month,
        };
      };
      const today = key(new Date());
      const all = [...orders.values()];
      const todayOrders = all.filter(
        (order) => key(new Date(order.createdAt)).day === today.day,
      );
      const monthOrders = all.filter(
        (order) => key(new Date(order.createdAt)).month === today.month,
      );
      return send(res, 200, {
        dailySales: todayOrders.reduce((sum, o) => sum + o.total, 0),
        monthlySales: monthOrders.reduce((sum, o) => sum + o.total, 0),
        todayOrders: todayOrders.length,
        totalOrders: all.length,
        users: listUsers().length,
        lowStock: data.products.filter((p) => p.stock > 0 && p.stock <= 5)
          .length,
        outOfStock: data.products.filter((p) => p.stock === 0).length,
        shipped: all.filter((o) => o.status === "shipping").length,
        delivered: all.filter((o) => o.status === "delivered").length,
        timeZone: "Asia/Tehran",
      });
    }
    if (req.method === "GET" && pathname === "/api/admin/permissions")
      return send(res, 200, permissions);
    if (req.method === "GET" && pathname === "/api/admin/roles")
      return send(res, 200, [...roles.values()]);
    if (req.method === "GET" && pathname === "/api/admin/admin-roles")
      return send(
        res,
        200,
        [...admins.keys()].map((mobile) => ({
          mobile,
          roleIds: adminRoles.get(mobile) ?? [],
        })),
      );
    if (
      req.method === "POST" &&
      [
        "/api/admin/roles",
        "/api/admin/roles/update",
        "/api/admin/roles/remove",
        "/api/admin/admin-roles",
      ].includes(pathname)
    ) {
      if (
        !req.headers["content-type"]
          ?.toLowerCase()
          .startsWith("application/json")
      )
        return send(res, 415, { message: "Expected JSON" });
      let input;
      try {
        input = await readJson(req);
      } catch {
        return send(res, 400, { message: "Invalid request" });
      }
      if (pathname === "/api/admin/roles") {
        if (
          typeof input?.name !== "string" ||
          input.name.trim().length < 2 ||
          input.name.length > 100 ||
          !Array.isArray(input.permissionIds) ||
          new Set(input.permissionIds).size !== input.permissionIds.length ||
          !input.permissionIds.every((id) =>
            permissions.some((p) => p.id === id),
          )
        )
          return send(res, 400, { message: "Invalid role" });
        if ([...roles.values()].some((role) => role.name === input.name.trim()))
          return send(res, 409, { message: "Duplicate role name" });
        if (roles.size >= 100)
          return send(res, 503, { message: "Too many roles" });
        const role = {
          id: randomUUID(),
          name: input.name.trim(),
          permissionIds: input.permissionIds,
        };
        roles.set(role.id, role);
        return send(res, 201, role);
      }
      if (pathname === "/api/admin/roles/update") {
        const role = roles.get(input?.id);
        if (!role) return send(res, 404, { message: "Role not found" });
        if (
          !Array.isArray(input.permissionIds) ||
          new Set(input.permissionIds).size !== input.permissionIds.length ||
          !input.permissionIds.every((id) =>
            permissions.some((p) => p.id === id),
          )
        )
          return send(res, 400, { message: "Invalid permissions" });
        role.permissionIds = input.permissionIds;
        return send(res, 200, role);
      }
      if (pathname === "/api/admin/roles/remove") {
        if (typeof input?.id !== "string" || !roles.has(input.id))
          return send(res, 404, { message: "Role not found" });
        roles.delete(input.id);
        for (const [mobile, ids] of adminRoles)
          adminRoles.set(
            mobile,
            ids.filter((id) => id !== input.id),
          );
        return send(res, 200, { ok: true });
      }
      if (
        typeof input?.mobile !== "string" ||
        !admins.has(input.mobile) ||
        !Array.isArray(input.roleIds) ||
        new Set(input.roleIds).size !== input.roleIds.length ||
        !input.roleIds.every((id) => roles.has(id))
      )
        return send(res, 400, { message: "Invalid assignment" });
      adminRoles.set(input.mobile, input.roleIds);
      return send(res, 200, { mobile: input.mobile, roleIds: input.roleIds });
    }
    if (req.method === "GET" && pathname === "/api/admin/session")
      return send(res, 200, admins.get(user.mobile));
    if (req.method === "GET" && pathname === "/api/admin/users")
      return send(
        res,
        200,
        listUsers().map(({ mobile }) => ({
          mobile,
          firstName: profiles.get(mobile)?.firstName ?? "",
          lastName: profiles.get(mobile)?.lastName ?? "",
          name: admins.get(mobile)?.name ?? "",
        })),
      );
    if (req.method === "POST" && pathname === "/api/admin/orders/advance") {
      if (
        !req.headers["content-type"]
          ?.toLowerCase()
          .startsWith("application/json")
      )
        return send(res, 415, { message: "Expected JSON" });
      let input;
      try {
        input = await readJson(req);
      } catch {
        return send(res, 400, { message: "Invalid request" });
      }
      const order = orders.get(input?.id);
      if (!order) return send(res, 404, { message: "Order not found" });
      const index = orderStatuses.indexOf(input.expectedStatus);
      if (index < 0 || index >= orderStatuses.length - 1)
        return send(res, 400, { message: "Invalid transition" });
      if (order.status !== input.expectedStatus)
        return send(res, 409, { message: "Order status has changed" });
      order.status = orderStatuses[index + 1];
      return send(res, 200, order);
    }
    if (req.method === "GET" && pathname === "/api/admin/orders")
      return send(res, 200, [...orders.values()].reverse());
    if (req.method === "GET" && pathname === "/api/admin/admins")
      return send(res, 200, [...admins.values()]);
    if (req.method === "POST" && pathname === "/api/admin/admins") {
      if (
        !req.headers["content-type"]
          ?.toLowerCase()
          .startsWith("application/json")
      )
        return send(res, 415, { message: "Expected JSON" });
      let input;
      try {
        input = await readJson(req);
      } catch {
        return send(res, 400, { message: "Invalid request" });
      }
      if (
        !input ||
        typeof input.mobile !== "string" ||
        !/^09\d{9}$/.test(input.mobile) ||
        typeof input.name !== "string" ||
        input.name.trim().length < 2 ||
        input.name.length > 100 ||
        typeof input.email !== "string" ||
        input.email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)
      )
        return send(res, 400, { message: "Invalid input" });
      if (admins.has(input.mobile))
        return send(res, 409, { message: "Already an admin" });
      ensureUser(input.mobile);
      const admin = {
        mobile: input.mobile,
        name: input.name.trim(),
        email: input.email.trim(),
      };
      admins.set(input.mobile, admin);
      return send(res, 201, admin);
    }
    if (req.method === "POST" && pathname === "/api/admin/admins/remove") {
      if (
        !req.headers["content-type"]
          ?.toLowerCase()
          .startsWith("application/json")
      )
        return send(res, 415, { message: "Expected JSON" });
      let input;
      try {
        input = await readJson(req);
      } catch {
        return send(res, 400, { message: "Invalid request" });
      }
      if (typeof input?.mobile !== "string" || !admins.has(input.mobile))
        return send(res, 404, { message: "Not found" });
      if (admins.size <= 1)
        return send(res, 409, { message: "Cannot remove last admin" });
      admins.delete(input.mobile);
      adminRoles.delete(input.mobile);
      return send(res, 200, { ok: true });
    }
    return send(res, 404, { message: "Not found" });
  }
  if (
    pathname.startsWith("/api/account") ||
    (pathname.startsWith("/api/checkout/") && pathname.endsWith("/pay"))
  ) {
    if (origin && !allowedOrigins.has(origin))
      return send(res, 403, { message: "Origin not allowed" });
    const user = getSession(req.headers.cookie).body.user;
    if (!user) return send(res, 401, { message: "Login required" });
    if (pathname === "/api/account/profile" && req.method === "GET")
      return send(res, 200, {
        mobile: user.mobile,
        ...(profiles.get(user.mobile) ?? { firstName: "", lastName: "" }),
      });
    if (pathname === "/api/account/profile" && req.method === "POST") {
      if (
        !req.headers["content-type"]
          ?.toLowerCase()
          .startsWith("application/json")
      )
        return send(res, 415, { message: "Expected JSON" });
      let input;
      try {
        input = await readJson(req);
      } catch {
        return send(res, 400, { message: "Invalid request" });
      }
      if (
        !input ||
        typeof input.firstName !== "string" ||
        typeof input.lastName !== "string" ||
        input.firstName.trim().length < 2 ||
        input.lastName.trim().length < 2 ||
        input.firstName.length > 100 ||
        input.lastName.length > 100
      )
        return send(res, 400, { message: "Invalid names" });
      const profile = {
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
      };
      profiles.set(user.mobile, profile);
      return send(res, 200, { mobile: user.mobile, ...profile });
    }
    if (pathname === "/api/account/orders" && req.method === "GET")
      return send(
        res,
        200,
        [...orders.values()]
          .filter((order) => order.owner === user.mobile)
          .map(({ owner, ...order }) => order)
          .reverse(),
      );
    if (pathname.startsWith("/api/account/orders/") && req.method === "GET") {
      const order = orders.get(pathname.slice("/api/account/orders/".length));
      if (!order || order.owner !== user.mobile)
        return send(res, 404, { message: "Not found" });
      const { owner, ...result } = order;
      return send(res, 200, result);
    }
    if (
      pathname.startsWith("/api/checkout/") &&
      pathname.endsWith("/pay") &&
      req.method === "POST"
    ) {
      const id = pathname.slice("/api/checkout/".length, -"/pay".length);
      const session = sessions.get(id);
      if (!uuid.test(id) || !session || session.owner !== user.mobile)
        return send(res, 404, { message: "Not found" });
      if (!session.orderId) {
        const orderId = randomUUID();
        orders.set(orderId, {
          id: orderId,
          owner: user.mobile,
          createdAt: new Date().toISOString(),
          total: session.total,
          paymentMethod: session.paymentMethod,
          firstName: session.firstName,
          lastName: session.lastName,
          address: session.address,
          items: session.items,
          status: "awaiting_confirmation",
        });
        session.orderId = orderId;
        session.status = "paid";
      }
      return send(res, 200, { orderId: session.orderId, items: session.items });
    }
    return send(res, 404, { message: "Not found" });
  }
  if (req.method === "POST" && pathname === "/api/checkout") {
    if (origin && !allowedOrigins.has(origin))
      return send(res, 403, { message: "Origin not allowed" });
    const user = getSession(req.headers.cookie).body.user;
    if (!user) return send(res, 401, { message: "Login required" });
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
    const scopedKey = `${user.mobile}:${key}`;
    const old = attempts.get(scopedKey);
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
    sessions.set(id, {
      ...details,
      owner: user.mobile,
      expiresAt: Date.now() + lifetime,
    });
    attempts.set(scopedKey, { fingerprint, id });
    return send(res, 201, { id, total: details.total });
  }
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET, POST, OPTIONS");
    return send(res, 405, { message: "Method not allowed" });
  }
  if (pathname.startsWith("/api/checkout/")) {
    const user = getSession(req.headers.cookie).body.user;
    if (!user) return send(res, 401, { message: "Login required" });
    const id = pathname.slice("/api/checkout/".length);
    const session = sessions.get(id);
    if (!uuid.test(id) || !session || session.owner !== user.mobile)
      return send(res, 404, { message: "Not found" });
    const { expiresAt, owner, ...result } = session;
    return send(res, 200, { id, ...result });
  }
  let result;
  if (pathname === "/api/content") result = data.content;
  else if (pathname.startsWith("/api/pages/")) {
    const page = pathname.slice("/api/pages/".length);
    result = Object.hasOwn(data.pages, page) ? data.pages[page] : undefined;
  } else if (pathname === "/api/products/search") {
    const q = (url.searchParams.get("q") ?? "").trim();
    if ([...q].length > 100)
      return send(res, 400, { message: "Search query too long" });
    const normalize = (value) =>
      value
        .normalize("NFKC")
        .replace(/[يى]/g, "ی")
        .replace(/ك/g, "ک")
        .replace(/[\u064b-\u065f\u0670]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .toLocaleLowerCase("fa");
    const term = normalize(q);
    result =
      [...term].length < 4
        ? []
        : data.products.filter((product) =>
            normalize(product.name).includes(term),
          );
  } else if (pathname === "/api/products") result = data.products;
  else if (pathname === "/api/product-categories")
    result = catalog.categories();
  else if (pathname.startsWith("/api/products/"))
    result = data.products.find(
      (item) => item.slug === pathname.slice("/api/products/".length),
    );
  else if (pathname === "/api/articles")
    result = data.articles.map((article) => {
      const { paragraphs, ...summary } = articles.publicArticle(article);
      return summary;
    });
  else if (pathname.startsWith("/api/articles/"))
    result = data.articles.find(
      (item) => item.slug === pathname.slice("/api/articles/".length),
    );
  if (result && pathname.startsWith("/api/articles/"))
    result = articles.publicArticle(result);
  return send(
    res,
    result === undefined ? 404 : 200,
    result === undefined ? { message: "Not found" } : result,
  );
}).listen(port, host, () =>
  console.log(`Mock API running at http://${host}:${port}`),
);
