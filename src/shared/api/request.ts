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
type HttpErrorObserver = (
  path: string,
  status: number,
  context?: string,
) => void;
let httpErrorObserver: HttpErrorObserver | undefined;
export function setHttpErrorObserver(observer: HttpErrorObserver) {
  httpErrorObserver = observer;
}
export async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  options: RequestInit = {},
  context?: string,
): Promise<T> {
  const res = await fetch(`${apiBase}${path}`, {
    ...options,
    cache: "no-store",
  });
  if (!res.ok) {
    httpErrorObserver?.(path, res.status, context);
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
