import { z } from "zod";
import { request } from "@/shared/api";
import type { CartItem } from "@/entities/cart";
export type CheckoutInput = {
  firstName: string;
  lastName: string;
  address: string;
  paymentMethod: "gateway-a" | "gateway-b";
  items: CartItem[];
};
const resultSchema = z.object({
  id: z.string().uuid(),
  total: z.number().nonnegative(),
});
export const createCheckout = (input: CheckoutInput, key: string) =>
  request("/api/checkout", resultSchema, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": key },
    body: JSON.stringify(input),
  });
const sessionSchema = z.object({
  id: z.string().uuid(),
  total: z.number().nonnegative(),
  paymentMethod: z.enum(["gateway-a", "gateway-b"]),
  status: z.literal("pending"),
  items: z.array(
    z.object({
      name: z.string(),
      quantity: z.number().int().positive(),
      price: z.number().nonnegative(),
    }),
  ),
});
export const getPaymentSession = (id: string) =>
  request(`/api/checkout/${encodeURIComponent(id)}`, sessionSchema);
