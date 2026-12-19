import { request } from "@/shared/api";
import type { Article, ArticleSummary } from "../model";
export const getArticles = () => request<ArticleSummary[]>("/api/articles");
export const getArticle = (slug: string) =>
  request<Article>(`/api/articles/${encodeURIComponent(slug)}`);
