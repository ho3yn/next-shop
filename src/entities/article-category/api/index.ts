import { z } from "zod";
import { adminRequest } from "@/shared/api";

const schema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  parentId: z.string().uuid().nullable(),
});
export const articleCategoryKey = (mobile: string) =>
  ["admin", mobile, "article-categories"] as const;
export const getArticleCategories = () =>
  adminRequest("/api/admin/article-categories", z.array(schema));
export const saveArticleCategory = (input: {
  id?: string;
  name: string;
  parentId: string | null;
}) =>
  adminRequest(
    `/api/admin/article-categories/${input.id ? "update" : "create"}`,
    schema,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    },
  );
export const deleteArticleCategory = (id: string) =>
  adminRequest(
    "/api/admin/article-categories/remove",
    z.object({ ok: z.literal(true) }),
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    },
  );
