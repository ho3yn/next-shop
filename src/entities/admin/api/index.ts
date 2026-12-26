import { z } from "zod";
import { ApiError, request } from "@/shared/api";
const admin = z.object({
  mobile: z.string(),
  name: z.string(),
  email: z.string(),
});
const user = z.object({
  mobile: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  name: z.string(),
});
const order = z.object({
  id: z.string(),
  owner: z.string(),
  createdAt: z.string(),
  total: z.number(),
  status: z.string(),
  items: z.array(z.object({ quantity: z.number() })),
});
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
const post = (input: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(input),
});
export const adminKeys = {
  session: (mobile: string) => ["admin", mobile, "session"] as const,
  users: (mobile: string) => ["admin", mobile, "users"] as const,
  orders: (mobile: string) => ["admin", mobile, "orders"] as const,
  admins: (mobile: string) => ["admin", mobile, "admins"] as const,
  summary: (mobile: string) => ["admin", mobile, "summary"] as const,
};
export const getAdminSession = () =>
  request("/api/admin/session", admin, { credentials: "include" });
export const getAdminUsers = () =>
  adminRequest("/api/admin/users", z.array(user));
export const getAdminOrders = () =>
  adminRequest("/api/admin/orders", z.array(order));
export const getAdmins = () =>
  adminRequest("/api/admin/admins", z.array(admin));
export const addAdmin = (input: {
  mobile: string;
  name: string;
  email: string;
}) => adminRequest("/api/admin/admins", admin, post(input));
export const removeAdmin = (mobile: string) =>
  adminRequest(
    "/api/admin/admins/remove",
    z.object({ ok: z.literal(true) }),
    post({ mobile }),
  );

const summary = z.object({
  dailySales: z.number(),
  monthlySales: z.number(),
  todayOrders: z.number(),
  totalOrders: z.number(),
  users: z.number(),
  lowStock: z.number(),
  outOfStock: z.number(),
  shipped: z.number().nullable(),
  timeZone: z.string(),
});
export const getDashboardSummary = () =>
  adminRequest("/api/admin/summary", summary);
