import { http, HttpResponse } from "msw";
import { products } from "./products";
import { articles } from "./articles";
import { pages } from "./pages";
import { content } from "./data";
export const handlers = [
  http.get("/api/mock/content", () => HttpResponse.json(content)),
  http.get("/api/mock/pages/:page", ({ params }) => {
    const key = String(params.page) as keyof typeof pages;
    return Object.hasOwn(pages, key)
      ? HttpResponse.json(pages[key])
      : HttpResponse.json({ error: "Not found" }, { status: 404 });
  }),
  http.get("/api/mock/products", () => HttpResponse.json(products)),
  http.get("/api/mock/products/:slug", ({ params }) => {
    const product = products.find((item) => item.slug === params.slug);
    return product
      ? HttpResponse.json(product)
      : HttpResponse.json({ error: "Not found" }, { status: 404 });
  }),
  http.get("/api/mock/articles", () =>
    HttpResponse.json(articles.map(({ paragraphs, ...summary }) => summary)),
  ),
  http.get("/api/mock/articles/:slug", ({ params }) => {
    const article = articles.find((item) => item.slug === params.slug);
    return article
      ? HttpResponse.json(article)
      : HttpResponse.json({ error: "Not found" }, { status: 404 });
  }),
];
