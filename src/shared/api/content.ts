import { request } from "./request";
export type Link = { label: string; href: string };
export type HeaderContent = { brand: string; links: Link[]; login: string };
export type FooterContent = {
  brand: string;
  description: string;
  links: Link[];
  copyright: string;
};
export type HomeContent = {
  title: string;
  description: string;
  items: { title: string; description: string }[];
};
export type Content = {
  header: HeaderContent;
  footer: FooterContent;
  home: HomeContent;
};
export const getContent = () => request<Content>("/api/content");
