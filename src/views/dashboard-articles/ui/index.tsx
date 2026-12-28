"use client";
import { useSession } from "@/entities/session";
import { ArticleList, ArticleEditor } from "@/features/article-management";
export function DashboardArticles() {
  const user = useSession((s) => s.user);
  return user ? <ArticleList mobile={user.mobile} /> : null;
}
export function DashboardArticleEditor({ slug }: { slug?: string }) {
  const user = useSession((s) => s.user);
  return user ? <ArticleEditor mobile={user.mobile} slug={slug} /> : null;
}
