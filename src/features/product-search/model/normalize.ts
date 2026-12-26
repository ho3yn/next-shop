export function normalizeSearch(value: string) {
  return value
    .normalize("NFKC")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u064b-\u065f\u0670]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLocaleLowerCase("fa");
}
export function isSearchable(value: string) {
  const length = [...normalizeSearch(value)].length;
  return length >= 4 && length <= 100;
}
