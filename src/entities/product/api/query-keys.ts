export const productQueryKeys = {
  products: ["products"] as const,
  product: (slug: string) => ["products", slug] as const,
};
