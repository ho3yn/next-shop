export const articleQueryKeys = {
  articles: ["articles"] as const,
  article: (slug: string) => ["articles", slug] as const,
};
