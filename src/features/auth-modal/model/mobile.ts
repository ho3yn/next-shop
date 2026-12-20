export function normalizeDigits(value: string) {
  return value.replace(/[۰-۹٠-٩]/g, (char) => {
    const code = char.charCodeAt(0);
    return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
  });
}
export function normalizeMobile(value: string) {
  return normalizeDigits(value).replace(/[\s-]/g, "");
}
export function isMobile(value: string) {
  return /^09\d{9}$/.test(value);
}
