"use client";
import { useRef, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { getSession, useSession } from "@/entities/session";
import { ApiError } from "@/shared/api";
import type { CartItem } from "@/entities/cart";
import type { Product } from "@/entities/product";
import { createCheckout, type CheckoutInput } from "../api";

export function useCheckout({
  items,
  products,
  refreshProducts,
}: {
  items: CartItem[];
  products: Product[] | undefined;
  refreshProducts: () => Promise<{
    isError: boolean;
    data: Product[] | undefined;
  }>;
}) {
  const router = useRouter();
  const login = useSession((s) => s.login);
  const logout = useSession((s) => s.logout);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const busy = useRef(false);
  const attempt = useRef<{ signature: string; key: string } | null>(null);
  const mutation = useMutation({
    mutationFn: ({ input, key }: { input: CheckoutInput; key: string }) =>
      createCheckout(input, key),
    retry: false,
  });
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setSubmitting(true);
    setError("");
    try {
      const form = new FormData(event.currentTarget);
      const firstName = String(form.get("firstName") ?? "").trim();
      const lastName = String(form.get("lastName") ?? "").trim();
      const address = String(form.get("address") ?? "").trim();
      const paymentMethod = String(form.get("paymentMethod") ?? "");
      if (
        firstName.length < 2 ||
        lastName.length < 2 ||
        address.length < 5 ||
        !(paymentMethod === "gateway-a" || paymentMethod === "gateway-b")
      ) {
        setError("نام، نام خانوادگی، آدرس و روش پرداخت را به‌درستی وارد کنید.");
        return;
      }
      const fresh = await refreshProducts();
      if (fresh.isError || !fresh.data) {
        setError("بررسی قیمت و موجودی ممکن نشد. دوباره تلاش کنید.");
        return;
      }
      const freshProducts = fresh.data;
      const changed = items.some((item) => {
        const before = products?.find((p) => p.slug === item.slug);
        const now = freshProducts.find((p) => p.slug === item.slug);
        return (
          !before ||
          !now ||
          now.stock < item.quantity ||
          now.price !== before.price
        );
      });
      if (changed) {
        setError("قیمت یا موجودی تغییر کرده است. سفارش را دوباره بررسی کنید.");
        return;
      }
      const input: CheckoutInput = {
        firstName,
        lastName,
        address,
        paymentMethod,
        items,
      };
      const signature = JSON.stringify(input);
      if (attempt.current?.signature !== signature)
        attempt.current = { signature, key: crypto.randomUUID() };
      const session = await mutation.mutateAsync({
        input,
        key: attempt.current.key,
      });
      router.push(`/payment/${session.id}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        try {
          const result = await getSession();
          if (result.user) login(result.user);
          else logout();
        } catch {}
      }
      setError(
        "ایجاد نشست پرداخت نمایشی ممکن نشد. موجودی و اتصال را بررسی و دوباره تلاش کنید.",
      );
    } finally {
      busy.current = false;
      setSubmitting(false);
    }
  }
  return { submit, error, submitting };
}
