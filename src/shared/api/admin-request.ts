import { ApiError, request } from "./request";
import type { z } from "zod";
export async function adminRequest<T>(
  path: string,
  schema: z.ZodType<T>,
  options: RequestInit = {},
) {
  try {
    return await request(path, schema, { ...options, credentials: "include" });
  } catch (error) {
    if (
      typeof window !== "undefined" &&
      error instanceof ApiError &&
      (error.status === 401 || error.status === 403)
    )
      window.dispatchEvent(new Event("dashboard-access-changed"));
    throw error;
  }
}
