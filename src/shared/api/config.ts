const defaultHost =
  typeof window === "undefined" ? "127.0.0.1" : window.location.hostname;
export const apiBase = (
  process.env.NEXT_PUBLIC_API_BASE_URL || `http://${defaultHost}:4000`
).replace(/\/$/, "");
