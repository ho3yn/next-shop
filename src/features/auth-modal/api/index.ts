import { z } from "zod";
import { request } from "@/shared/api";
export type AuthMode = "login" | "register";
const userSchema = z.object({
  user: z.object({ mobile: z.string().regex(/^09\d{9}$/) }),
});
const challengeSchema = z.object({
  challengeId: z.string().uuid(),
  retryAfterSeconds: z.number().int().min(0).max(300),
});
const post = (body: unknown): RequestInit => ({
  method: "POST",
  credentials: "include",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
export const loginWithPassword = (mobile: string, password: string) =>
  request("/api/auth/login", userSchema, post({ mobile, password }));
export const requestOtp = (mobile: string, mode: AuthMode) =>
  request("/api/auth/otp/request", challengeSchema, post({ mobile, mode }));
export const verifyOtp = (challengeId: string, code: string) =>
  request("/api/auth/otp/verify", userSchema, post({ challengeId, code }));
