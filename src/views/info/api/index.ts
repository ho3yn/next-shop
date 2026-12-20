import { z } from "zod";
import { request } from "@/shared/api";
const introSchema = z.object({
  eyebrow: z.string(),
  title: z.string(),
  intro: z.string(),
});
const aboutSchema = introSchema.extend({
  sections: z.array(z.object({ title: z.string(), body: z.string() })),
});
const contactSchema = introSchema.extend({
  items: z.array(
    z.object({
      label: z.string(),
      value: z.string(),
      href: z.string().optional(),
    }),
  ),
  note: z.string(),
});
const faqSchema = introSchema.extend({
  items: z.array(z.object({ question: z.string(), answer: z.string() })),
});
export type About = z.infer<typeof aboutSchema>;
export type Contact = z.infer<typeof contactSchema>;
export type Faq = z.infer<typeof faqSchema>;
export const getAbout = () => request("/api/pages/about", aboutSchema);
export const getContact = () => request("/api/pages/contact", contactSchema);
export const getFaq = () => request("/api/pages/faq", faqSchema);
