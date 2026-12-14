export type Link = { label: string; href: string };
export type Content = { header: { brand: string; links: Link[]; login: string }; footer: { brand: string; description: string; links: Link[]; copyright: string }; home: { title: string; description: string; items: { title: string; description: string }[] } };
export async function getContent(): Promise<Content> { const response = await fetch('/api/mock/content'); if (!response.ok) throw new Error('Failed to fetch content'); return response.json(); }
