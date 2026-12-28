import { z } from "zod";
import { adminRequest } from "@/shared/api";
import { articleSchema } from "../model";
const managed = articleSchema.extend({
  categoryIds: z.array(z.string()),
  image: z.string(),
  createdAt: z.string().nullable(),
});
export type ManagedArticle = z.infer<typeof managed>;
export type ArticleInput = {
  slug: string;
  title: string;
  text: string;
  image: string;
  categoryIds: string[];
};
export const managedArticleKey = (mobile: string) =>
  ["admin", mobile, "articles"] as const;
export const getManagedArticles = () =>
  adminRequest("/api/admin/articles", z.array(managed));
export const getManagedArticle = (slug: string) =>
  adminRequest(`/api/admin/articles/${encodeURIComponent(slug)}`, managed);
export const saveArticle = (input: ArticleInput, editing: boolean) =>
  adminRequest(
    `/api/admin/articles/${editing ? "update" : "create"}`,
    managed,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    },
  );
export const deleteArticle = (slug: string) =>
  adminRequest(
    "/api/admin/articles/remove",
    z.object({ ok: z.literal(true) }),
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    },
  );
