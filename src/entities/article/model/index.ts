export type ArticleSummary = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readingTime: string;
};
export type Article = ArticleSummary & { paragraphs: string[] };
