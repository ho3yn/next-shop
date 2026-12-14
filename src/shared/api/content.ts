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
export async function getContent(): Promise<Content> {
  const response = await fetch("/api/mock/content");
  if (!response.ok) throw new Error("Failed to fetch content");
  return response.json();
}
