import { z } from "zod";
import { request } from "@/shared/api";
const profileSchema = z.object({
  mobile: z.string(),
  firstName: z.string(),
  lastName: z.string(),
});
export const profileKey = (mobile: string) =>
  ["account", mobile, "profile"] as const;
export const getProfile = () =>
  request("/api/account/profile", profileSchema, { credentials: "include" });
export const updateProfile = (input: { firstName: string; lastName: string }) =>
  request("/api/account/profile", profileSchema, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
