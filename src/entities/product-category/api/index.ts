import { z } from "zod";
import { adminRequest, request } from "@/shared/api";
const categorySchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  parentId: z.string().uuid().nullable(),
});
export type Category = z.infer<typeof categorySchema>;
export const publicProductCategoriesKey = ["product-categories"] as const;
export const categoryKey = (mobile: string) =>
  ["admin", mobile, "categories"] as const;
export const getCategories = () =>
  adminRequest("/api/admin/catalog/categories", z.array(categorySchema));
export const getPublicProductCategories = () =>
  request("/api/product-categories", z.array(categorySchema));
export const saveCategory = (input: {
  id?: string;
  name: string;
  parentId: string | null;
}) =>
  adminRequest(
    `/api/admin/catalog/categories/${input.id ? "update" : "create"}`,
    categorySchema,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    },
  );
export const deleteCategory = (id: string) =>
  adminRequest(
    "/api/admin/catalog/categories/remove",
    z.object({ ok: z.literal(true) }),
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    },
  );
