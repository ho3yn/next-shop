import { z } from "zod";
import { request } from "@/shared/api";
import { orderStatusSchema } from "@/shared/lib/order-status";
const itemSchema = z.object({
  slug: z.string(),
  name: z.string(),
  quantity: z.number().int().positive(),
  price: z.number().nonnegative(),
});
const orderSchema = z.object({
  id: z.string().uuid(),
  createdAt: z.string(),
  total: z.number().nonnegative(),
  firstName: z.string(),
  lastName: z.string(),
  address: z.string(),
  paymentMethod: z.enum(["gateway-a", "gateway-b"]),
  status: orderStatusSchema,
  items: z.array(itemSchema),
});
export type Order = z.infer<typeof orderSchema>;
export const orderKeys = {
  list: (mobile: string) => ["account", mobile, "orders"] as const,
  detail: (mobile: string, id: string) =>
    ["account", mobile, "orders", id] as const,
};
export const getOrders = () =>
  request("/api/account/orders", z.array(orderSchema), {
    credentials: "include",
  });
export const getOrder = (id: string) =>
  request(`/api/account/orders/${encodeURIComponent(id)}`, orderSchema, {
    credentials: "include",
  });
