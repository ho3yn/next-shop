import { request } from "./request";
import type { z } from "zod";
export function adminRequest<T>(
  path: string,
  schema: z.ZodType<T>,
  options: RequestInit = {},
) {
  return request(path, schema, { ...options, credentials: "include" }, "admin");
}
