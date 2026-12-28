import { z } from "zod";
export const orderStatusSchema = z.enum([
  "awaiting_confirmation",
  "preparing",
  "shipping",
  "delivered",
]);
export type OrderStatus = z.infer<typeof orderStatusSchema>;
export const orderStatusLabels: Record<OrderStatus, string> = {
  awaiting_confirmation: "در انتظار تأیید",
  preparing: "در حال آماده‌سازی سفارش",
  shipping: "در حال ارسال",
  delivered: "تحویل‌شده",
};
