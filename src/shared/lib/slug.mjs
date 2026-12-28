export function slugFromTitle(title) {
  const slug = title
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/\s+/gu, "_")
    .replace(/[^\p{L}\p{M}\p{N}_\-\u200c]/gu, "")
    .replace(/_+/gu, "_")
    .replace(/^_+|_+$/gu, "");
  return /[\p{L}\p{N}]/u.test(slug) ? slug : "";
}
