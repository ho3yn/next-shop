"use client";
import { useSession } from "@/entities/session";
import { CategoryManagement } from "@/features/category-management";
export function DashboardCategories() {
  const user = useSession((s) => s.user);
  return user ? <CategoryManagement mobile={user.mobile} /> : null;
}
export function DashboardArticleCategories() {
  const user = useSession((s) => s.user);
  return user ? (
    <CategoryManagement mobile={user.mobile} kind="article" />
  ) : null;
}
