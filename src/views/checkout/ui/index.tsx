"use client";
import { useRef, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Button, Input, Label, InternalLink } from "@/shared/ui";
import { createCheckout, type CheckoutInput } from "@/features/checkout";
import {
  useCartProducts,
  OrderSummary,
  EmptyCart,
  CartLoadError,
} from "@/widgets/cart-summary";
export function CheckoutPage() {
  const { items, ready, query, rows, invalid, count, total } =
    useCartProducts();
  const router = useRouter();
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
      const fresh = await query.refetch();
      if (fresh.isError || !fresh.data) {
        setError("بررسی قیمت و موجودی ممکن نشد. دوباره تلاش کنید.");
        return;
      }
      const changed = items.some((item) => {
        const before = query.data?.find((p) => p.slug === item.slug);
        const now = fresh.data.find((p) => p.slug === item.slug);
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
    } catch {
      setError(
        "ایجاد نشست پرداخت نمایشی ممکن نشد. موجودی و اتصال را بررسی و دوباره تلاش کنید.",
      );
    } finally {
      busy.current = false;
      setSubmitting(false);
    }
  }
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:py-20">
      <h1 className="text-3xl font-black">تسویه حساب</h1>
      <p className="mt-3 text-content-muted">
        اطلاعات گیرنده و روش پرداخت را وارد کنید.
      </p>
      <div className="mt-8">
        {!ready ? (
          <p role="status">در حال بارگذاری سبد خرید...</p>
        ) : items.length === 0 ? (
          <EmptyCart />
        ) : query.isPending ? (
          <p role="status">در حال بررسی محصولات...</p>
        ) : !query.data ? (
          <CartLoadError retry={() => void query.refetch()} />
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[1fr_21rem]">
            <form
              onSubmit={submit}
              className="grid gap-5 rounded-card border border-border bg-surface p-6"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="firstName">نام</Label>
                  <Input
                    id="firstName"
                    name="firstName"
                    autoComplete="given-name"
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="lastName">نام خانوادگی</Label>
                  <Input
                    id="lastName"
                    name="lastName"
                    autoComplete="family-name"
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="address">آدرس</Label>
                <textarea
                  id="address"
                  name="address"
                  autoComplete="street-address"
                  minLength={5}
                  maxLength={500}
                  required
                  rows={4}
                  className="w-full rounded-control border border-border-strong bg-surface px-4 py-3 text-content focus-visible:outline-2 focus-visible:outline-focus"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="paymentMethod">روش پرداخت</Label>
                <select
                  id="paymentMethod"
                  name="paymentMethod"
                  defaultValue=""
                  required
                  className="w-full rounded-control border border-border-strong bg-surface px-4 py-3 text-content focus-visible:outline-2 focus-visible:outline-focus"
                >
                  <option value="" disabled>
                    روش پرداخت را انتخاب کنید
                  </option>
                  <option value="gateway-a">درگاه بانکی نمایشی ۱</option>
                  <option value="gateway-b">درگاه بانکی نمایشی ۲</option>
                </select>
              </div>
              <p className="text-sm leading-7 text-content-muted">
                این فرایند آزمایشی است و به درگاه بانکی واقعی متصل نمی‌شود.
              </p>
              {(invalid || query.isError) && (
                <p role="alert" className="text-error">
                  قیمت یا موجودی قابل تأیید نیست. سبد خرید را بررسی کنید.
                </p>
              )}
              {error && (
                <p role="alert" className="text-error">
                  {error}
                </p>
              )}
              <Button
                type="submit"
                disabled={invalid || query.isError || submitting}
                className="disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "در حال آماده‌سازی..." : "انتقال به درگاه نمایشی"}
              </Button>
              <InternalLink
                href="/cart"
                className="text-sm font-bold text-brand underline"
              >
                بازگشت به سبد خرید
              </InternalLink>
            </form>
            <OrderSummary rows={rows} count={count} total={total} />
          </div>
        )}
      </div>
    </div>
  );
}
