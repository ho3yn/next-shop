"use client";
import { useSession } from "@/entities/session";
import { ProductList, ProductEditor } from "@/features/product-management";
export function DashboardProducts() {
  const user = useSession((s) => s.user);
  return user ? <ProductList mobile={user.mobile} /> : null;
}
export function DashboardProductEditor({ slug }: { slug?: string }) {
  const user = useSession((s) => s.user);
  return user ? <ProductEditor mobile={user.mobile} slug={slug} /> : null;
}
