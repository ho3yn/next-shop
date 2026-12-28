export const productQueryKeys = {
  allSearch: ["product-search"] as const,
  search: (query: string) => ["product-search", query] as const,
  products: ["products"] as const,
  product: (slug: string) => ["products", slug] as const,
};
