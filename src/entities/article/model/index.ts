import { z } from "zod";
export const articleSummarySchema = z.object({
  slug: z.string(),
  title: z.string(),
  excerpt: z.string(),
  category: z.string(),
  date: z.string(),
  readingTime: z.string(),
});
export const articleSchema = articleSummarySchema.extend({
  paragraphs: z.array(z.string()),
});
export type ArticleSummary = z.infer<typeof articleSummarySchema>;
export type Article = z.infer<typeof articleSchema>;
