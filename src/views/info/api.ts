import { request } from "@/shared/api/request";
export type About = {
  eyebrow: string;
  title: string;
  intro: string;
  sections: { title: string; body: string }[];
};
export type Contact = {
  eyebrow: string;
  title: string;
  intro: string;
  items: { label: string; value: string; href?: string }[];
  note: string;
};
export type Faq = {
  eyebrow: string;
  title: string;
  intro: string;
  items: { question: string; answer: string }[];
};
export const getAbout = () => request<About>("/api/pages/about");
export const getContact = () => request<Contact>("/api/pages/contact");
export const getFaq = () => request<Faq>("/api/pages/faq");
