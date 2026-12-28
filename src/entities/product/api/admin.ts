import { z } from "zod";
import { adminRequest } from "@/shared/api";
import { productSchema } from "../model";
const managedProduct = productSchema.extend({
  createdAt: z.string().nullable(),
  categoryIds: z.array(z.string().uuid()),
});
export type ManagedProduct = z.infer<typeof managedProduct>;
export type ProductInput = Omit<ManagedProduct, "createdAt">;
export const adminProductKeys = {
  list: (mobile: string, page: number) =>
    ["admin", mobile, "products", page] as const,
  lists: (mobile: string) => ["admin", mobile, "products"] as const,
  detail: (mobile: string, slug: string) =>
    ["admin", mobile, "product", slug] as const,
};
export const getManagedProducts = (page: number) =>
  adminRequest(
    `/api/admin/catalog/products?page=${page}`,
    z.object({
      items: z.array(managedProduct),
      page: z.number(),
      pages: z.number(),
      total: z.number(),
    }),
  );
export const getManagedProduct = (slug: string) =>
  adminRequest(
    `/api/admin/catalog/products/${encodeURIComponent(slug)}`,
    managedProduct,
  );
export const saveProduct = (input: ProductInput, editing: boolean) =>
  adminRequest(
    `/api/admin/catalog/products/${editing ? "update" : "create"}`,
    managedProduct,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    },
  );
export const deleteProduct = (slug: string) =>
  adminRequest(
    "/api/admin/catalog/products/remove",
    z.object({ ok: z.literal(true) }),
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    },
  );
