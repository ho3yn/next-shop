"use client";
import { useQuery } from "@tanstack/react-query";
import { useCart } from "@/entities/cart";
import { getProducts, productQueryKeys } from "@/entities/product";
export function useCartProducts() {
  const items = useCart((s) => s.items);
  const ready = useCart((s) => s.ready);
  const query = useQuery({
    queryKey: productQueryKeys.products,
    queryFn: getProducts,
    enabled: ready && items.length > 0,
    refetchOnMount: "always",
  });
  const rows = items.map((item) => ({
    item,
    product: query.data?.find((p) => p.slug === item.slug),
  }));
  const invalid =
    !!query.data &&
    rows.some(({ item, product }) => !product || product.stock < item.quantity);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = rows.reduce(
    (sum, { item, product }) => sum + (product?.price ?? 0) * item.quantity,
    0,
  );
  return { items, ready, query, rows, invalid, count, total };
}
