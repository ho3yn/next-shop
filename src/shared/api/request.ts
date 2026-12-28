import type { z } from "zod";
import { apiBase } from "./config";

export class ApiError extends Error {
  constructor(public status: number) {
    super(`Request failed (${status})`);
    this.name = "ApiError";
  }
}
export class ResponseValidationError extends Error {
  constructor() {
    super("API response does not match the expected contract");
    this.name = "ResponseValidationError";
  }
}
export async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  options: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${apiBase}${path}`, {
    ...options,
    cache: "no-store",
  });
  if (!res.ok) {
    if (
      typeof window !== "undefined" &&
      res.status === 401 &&
      (path.startsWith("/api/account/") ||
        path.startsWith("/api/admin/") ||
        path.startsWith("/api/checkout"))
    )
      window.dispatchEvent(new Event("shop-session-check"));
    throw new ApiError(res.status);
  }
  let body: unknown;
  try {
    body = await res.json();
  } catch {
    throw new ResponseValidationError();
  }
  const result = schema.safeParse(body);
  if (!result.success) throw new ResponseValidationError();
  return result.data;
}
