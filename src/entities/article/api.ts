import { request } from "@/shared/api";
import type { Article, ArticleSummary } from "./model";
export const getArticles = () =>
  request<ArticleSummary[]>("/api/mock/articles");
export const getArticle = (slug: string) =>
  request<Article>(`/api/mock/articles/${encodeURIComponent(slug)}`);
