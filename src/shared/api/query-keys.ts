export const queryKeys = {
  content: ["content"] as const,
  about: ["pages", "about"] as const,
  contact: ["pages", "contact"] as const,
  faq: ["pages", "faq"] as const,
  articles: ["articles"] as const,
  article: (slug: string) => ["articles", slug] as const,
  products: ["products"] as const,
  product: (slug: string) => ["products", slug] as const,
};
