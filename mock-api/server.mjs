import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const data = JSON.parse(await readFile(new URL("./data.json", import.meta.url), "utf8"));
const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || "127.0.0.1";
const allowedOrigins = new Set((process.env.CORS_ORIGINS || "http://localhost:3000,http://127.0.0.1:3000").split(",").map(value => value.trim()).filter(Boolean));

createServer((req, res) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
  if (req.method !== "GET") { res.writeHead(405, { Allow: "GET, OPTIONS" }); return res.end(); }
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname); }
  catch { res.writeHead(400); return res.end(); }
  let result;
  if (pathname === "/api/content") result = data.content;
  else if (pathname.startsWith("/api/pages/")) { const page = pathname.slice("/api/pages/".length); result = Object.hasOwn(data.pages, page) ? data.pages[page] : undefined; }
  else if (pathname === "/api/products") result = data.products;
  else if (pathname.startsWith("/api/products/")) result = data.products.find(item => item.slug === pathname.slice("/api/products/".length));
  else if (pathname === "/api/articles") result = data.articles.map(({ paragraphs, ...summary }) => summary);
  else if (pathname.startsWith("/api/articles/")) result = data.articles.find(item => item.slug === pathname.slice("/api/articles/".length));
  res.writeHead(result === undefined ? 404 : 200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(result === undefined ? { message: "Not found" } : result));
}).listen(port, host, () => console.log(`Mock API running at http://${host}:${port}`));
