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
    credentials: "include",
    headers: { "Content-Type": "application/json", "Idempotency-Key": key },
    body: JSON.stringify(input),
  });
const sessionSchema = z.object({
  id: z.string().uuid(),
  total: z.number().nonnegative(),
  paymentMethod: z.enum(["gateway-a", "gateway-b"]),
  status: z.enum(["pending", "paid"]),
  items: z.array(
    z.object({
      slug: z.string(),
      name: z.string(),
      quantity: z.number().int().positive(),
      price: z.number().nonnegative(),
    }),
  ),
});
export const getPaymentSession = (id: string) =>
  request(`/api/checkout/${encodeURIComponent(id)}`, sessionSchema, {
    credentials: "include",
  });

const paidSchema = z.object({
  orderId: z.string().uuid(),
  items: z.array(
    z.object({ slug: z.string(), quantity: z.number().int().positive() }),
  ),
});
export const completePayment = (id: string) =>
  request(`/api/checkout/${encodeURIComponent(id)}/pay`, paidSchema, {
    method: "POST",
    credentials: "include",
  });

export const paymentKeys = {
  session: (mobile: string, id: string) =>
    ["mock-payment", mobile, id] as const,
};
