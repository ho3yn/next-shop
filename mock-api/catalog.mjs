import { randomUUID } from "node:crypto";
import { slugFromTitle } from "../src/shared/lib/slug.mjs";
const images = ["oil", "filter", "air", "gloves", "brakes", "chain"].map(
  (name) => `/images/products/moto-${name}.svg`,
);
export function createCatalog(products, savedCategories) {
  const categories = new Map();
  const seed = [
    ["روغن موتور", "oil"],
    ["فیلتر روغن", "filter"],
    ["فیلتر هوا", "air"],
    ["دستکش", "gloves"],
    ["لنت ترمز", "brakes"],
    ["زنجیر موتور", "chain"],
  ];
  for (const [name, image] of savedCategories ? [] : seed) {
    const id = randomUUID();
    categories.set(id, { id, name, parentId: null });
    for (const product of products)
      if (product.image === `/images/products/moto-${image}.svg`)
        product.categoryIds = [id];
  }
  if (savedCategories)
    for (const category of savedCategories)
      categories.set(category.id, category);
  for (const product of products) {
    product.categoryIds ??= [];
    product.createdAt ??= null;
  }
  const ok = (body, status = 200) => ({ status, body });
  const error = (status, message) => ({ status, body: { message } });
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
    let parent = input.parentId;
    while (parent) {
      if (parent === editingId) return false;
      parent = categories.get(parent)?.parentId;
    }
    return true;
  }
  function validProduct(input, original) {
    return (
      input &&
      typeof input.slug === "string" &&
      input.slug.length > 0 &&
      input.slug.length <= 150 &&
      (!original || input.slug === original.slug) &&
      typeof input.name === "string" &&
      input.name.trim().length >= 2 &&
      input.name.length <= 150 &&
      typeof input.description === "string" &&
      input.description.trim().length >= 5 &&
      input.description.length <= 2000 &&
      Number.isSafeInteger(input.price) &&
      input.price >= 0 &&
      Number.isSafeInteger(input.stock) &&
      input.stock >= 0 &&
      input.stock <= 999999 &&
      images.includes(input.image) &&
      typeof input.imageAlt === "string" &&
      input.imageAlt.trim().length >= 2 &&
      input.imageAlt.length <= 150 &&
      Array.isArray(input.categoryIds) &&
      input.categoryIds.length <= 100 &&
      new Set(input.categoryIds).size === input.categoryIds.length &&
      input.categoryIds.every((id) => categories.has(id))
    );
  }
  function handle(method, pathname, url, input) {
    if (method === "GET" && pathname === "/api/admin/catalog/categories")
      return ok([...categories.values()]);
    if (method === "GET" && pathname === "/api/admin/catalog/products") {
      const raw = url.searchParams.get("page") ?? "1";
      if (!/^\d+$/.test(raw) || !Number.isSafeInteger(Number(raw)))
        return error(400, "Invalid page");
      const total = products.length,
        pageSize = 10,
        pages = Math.max(1, Math.ceil(total / pageSize)),
        page = Math.min(pages, Math.max(1, Number(raw)));
      return ok({
        items: products.slice((page - 1) * pageSize, page * pageSize),
        page,
        pages,
        total,
      });
    }
    if (
      method === "GET" &&
      pathname.startsWith("/api/admin/catalog/products/")
    ) {
      const product = products.find(
        (p) => p.slug === pathname.slice("/api/admin/catalog/products/".length),
      );
      return product ? ok(product) : error(404, "Product not found");
    }
    if (method !== "POST") return null;
    if (pathname === "/api/admin/catalog/categories/create") {
      if (!validCategory(input)) return error(400, "Invalid category");
      const id = randomUUID();
      const category = {
        id,
        name: input.name.trim(),
        parentId: input.parentId,
      };
      categories.set(id, category);
      return ok(category, 201);
    }
    if (pathname === "/api/admin/catalog/categories/update") {
      if (!categories.has(input?.id)) return error(404, "Category not found");
      if (!validCategory(input, input.id))
        return error(400, "Invalid category");
      const category = {
        id: input.id,
        name: input.name.trim(),
        parentId: input.parentId,
      };
      categories.set(input.id, category);
      return ok(category);
    }
    if (pathname === "/api/admin/catalog/categories/remove") {
      if (!categories.has(input?.id)) return error(404, "Category not found");
      if (
        [...categories.values()].some((c) => c.parentId === input.id) ||
        products.some((p) => p.categoryIds.includes(input.id))
      )
        return error(409, "Category in use");
      categories.delete(input.id);
      return ok({ ok: true });
    }
    if (pathname === "/api/admin/catalog/products/create") {
      if (!validProduct(input)) return error(400, "Invalid product");
      if (input.slug !== slugFromTitle(input.name))
        return error(400, "Invalid slug");
      if (products.some((p) => p.slug === input.slug))
        return error(409, "Duplicate slug");
      const product = {
        ...input,
        name: input.name.trim(),
        description: input.description.trim(),
        imageAlt: input.imageAlt.trim(),
        createdAt: new Date().toISOString(),
      };
      products.unshift(product);
      return ok(product, 201);
    }
    if (pathname === "/api/admin/catalog/products/update") {
      const index = products.findIndex((p) => p.slug === input?.slug);
      if (index < 0) return error(404, "Product not found");
      if (!validProduct(input, products[index]))
        return error(400, "Invalid product");
      const product = {
        ...products[index],
        name: input.name.trim(),
        description: input.description.trim(),
        price: input.price,
        stock: input.stock,
        image: input.image,
        imageAlt: input.imageAlt.trim(),
        categoryIds: input.categoryIds,
      };
      products[index] = product;
      return ok(product);
    }
    if (pathname === "/api/admin/catalog/products/remove") {
      const index = products.findIndex((p) => p.slug === input?.slug);
      if (index < 0) return error(404, "Product not found");
      products.splice(index, 1);
      return ok({ ok: true });
    }
    return null;
  }
  handle.categories = () => [...categories.values()];
  return handle;
}
