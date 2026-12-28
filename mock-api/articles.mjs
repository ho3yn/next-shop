import { randomUUID } from "node:crypto";
import { slugFromTitle } from "../src/shared/lib/slug.mjs";

const images = ["oil", "filter", "air", "gloves", "brakes", "chain"].map(
  (name) => `/images/products/moto-${name}.svg`,
);
const ok = (body, status = 200) => ({ status, body });
const error = (status, message) => ({ status, body: { message } });

export function createArticles(articles, categories) {
  const decorated = (article) => ({
    ...article,
    category: article.categoryIds.length
      ? article.categoryIds
          .map((id) => categories.get(id)?.name)
          .filter(Boolean)
          .join("، ")
      : article.category || "بدون دسته‌بندی",
  });
  function validCategory(input, editingId) {
    if (
      !input ||
      typeof input.name !== "string" ||
      input.name.trim().length < 2 ||
      input.name.length > 100 ||
      !(
        input.parentId === null ||
        (typeof input.parentId === "string" && input.parentId.length > 0)
      )
    )
      return false;
    if (input.parentId && !categories.has(input.parentId)) return false;
    for (let id = input.parentId; id; id = categories.get(id)?.parentId)
      if (id === editingId) return false;
    return true;
  }
  function validArticle(input) {
    return (
      input &&
      typeof input.slug === "string" &&
      input.slug.length > 0 &&
      input.slug.length <= 150 &&
      typeof input.title === "string" &&
      input.title.trim().length >= 2 &&
      input.title.length <= 150 &&
      typeof input.text === "string" &&
      input.text.trim().length >= 5 &&
      input.text.length <= 10000 &&
      images.includes(input.image) &&
      Array.isArray(input.categoryIds) &&
      input.categoryIds.length <= 100 &&
      new Set(input.categoryIds).size === input.categoryIds.length &&
      input.categoryIds.every((id) => categories.has(id))
    );
  }
  function handle(method, path, input) {
    if (method === "GET" && path === "/api/admin/articles")
      return ok(articles.map(decorated));
    if (method === "GET" && path === "/api/admin/article-categories")
      return ok([...categories.values()]);
    if (method === "GET" && path.startsWith("/api/admin/articles/")) {
      const article = articles.find(
        (a) => a.slug === path.slice("/api/admin/articles/".length),
      );
      return article ? ok(decorated(article)) : error(404, "Article not found");
    }
    if (method !== "POST") return null;
    if (
      path === "/api/admin/article-categories/create" ||
      path === "/api/admin/article-categories/update"
    ) {
      const updating = path.endsWith("update");
      if (updating && !categories.has(input?.id))
        return error(404, "Category not found");
      if (!validCategory(input, updating ? input.id : undefined))
        return error(400, "Invalid category");
      const category = {
        id: updating ? input.id : randomUUID(),
        name: input.name.trim(),
        parentId: input.parentId,
      };
      categories.set(category.id, category);
      return ok(category, updating ? 200 : 201);
    }
    if (path === "/api/admin/article-categories/remove") {
      if (!categories.has(input?.id)) return error(404, "Category not found");
      if (
        [...categories.values()].some((c) => c.parentId === input.id) ||
        articles.some((a) => a.categoryIds.includes(input.id))
      )
        return error(409, "Category in use");
      categories.delete(input.id);
      return ok({ ok: true });
    }
    if (
      path === "/api/admin/articles/create" ||
      path === "/api/admin/articles/update"
    ) {
      const updating = path.endsWith("update"),
        index = articles.findIndex((a) => a.slug === input?.slug);
      if (updating && index < 0) return error(404, "Article not found");
      if (!validArticle(input)) return error(400, "Invalid article");
      if (!updating && input.slug !== slugFromTitle(input.title))
        return error(400, "Invalid slug");
      if (!updating && index >= 0) return error(409, "Duplicate slug");
      const paragraphs = input.text
        .trim()
        .split(/\n\s*\n/)
        .map((part) => part.trim())
        .filter(Boolean);
      const original = updating ? articles[index] : null;
      const createdAt =
        original?.createdAt ?? (original ? null : new Date().toISOString());
      const article = {
        ...original,
        slug: input.slug,
        title: input.title.trim(),
        paragraphs,
        excerpt: input.text.trim().slice(0, 160),
        image: input.image,
        categoryIds: input.categoryIds,
        category: "",
        createdAt,
        date:
          original?.date ??
          new Intl.DateTimeFormat("fa-IR", { timeZone: "Asia/Tehran" }).format(
            new Date(),
          ),
        readingTime: `${Math.max(1, Math.ceil(input.text.trim().split(/\s+/).length / 200))} دقیقه مطالعه`,
      };
      if (updating) articles[index] = article;
      else articles.unshift(article);
      return ok(decorated(article), updating ? 200 : 201);
    }
    if (path === "/api/admin/articles/remove") {
      const index = articles.findIndex((a) => a.slug === input?.slug);
      if (index < 0) return error(404, "Article not found");
      articles.splice(index, 1);
      return ok({ ok: true });
    }
    return null;
  }
  handle.publicArticle = decorated;
  return handle;
}
