import { z } from "zod";
import { request } from "@/shared/api";
const sessionSchema = z.object({
  user: z.object({ mobile: z.string().regex(/^09\d{9}$/) }).nullable(),
});
export const getSession = () =>
  request("/api/auth/session", sessionSchema, { credentials: "include" });
export const endSession = () =>
  request("/api/auth/logout", z.object({ ok: z.literal(true) }), {
    method: "POST",
    credentials: "include",
  });
