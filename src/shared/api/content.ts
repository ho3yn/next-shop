import { z } from "zod";
import { request } from "./request";
const linkSchema = z.object({ label: z.string(), href: z.string() });
const headerSchema = z.object({
  brand: z.string(),
  links: z.array(linkSchema),
  login: z.string(),
});
const footerSchema = z.object({
  brand: z.string(),
  description: z.string(),
  links: z.array(linkSchema),
  copyright: z.string(),
});
const homeSchema = z.object({
  title: z.string(),
  description: z.string(),
  items: z.array(z.object({ title: z.string(), description: z.string() })),
});
const contentSchema = z.object({
  header: headerSchema,
  footer: footerSchema,
  home: homeSchema,
});
export type Link = z.infer<typeof linkSchema>;
export type HeaderContent = z.infer<typeof headerSchema>;
export type FooterContent = z.infer<typeof footerSchema>;
export type HomeContent = z.infer<typeof homeSchema>;
export type Content = z.infer<typeof contentSchema>;
export const getContent = () => request("/api/content", contentSchema);
