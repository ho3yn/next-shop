import { z } from "zod";
import { request } from "@/shared/api";
import { articleSchema, articleSummarySchema } from "../model";
export const getArticles = () =>
  request("/api/articles", z.array(articleSummarySchema));
export const getArticle = (slug: string) =>
  request(`/api/articles/${encodeURIComponent(slug)}`, articleSchema);
