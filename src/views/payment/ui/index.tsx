"use client";
import { useQuery } from "@tanstack/react-query";
import { ApiError } from "@/shared/api";
import { getPaymentSession } from "@/features/checkout";
import { AsyncState, InternalLink } from "@/shared/ui";
import { money } from "@/widgets/cart-summary";
export function PaymentPage({ id }: { id: string }) {
  const query = useQuery({
    queryKey: ["mock-payment", id],
    queryFn: () => getPaymentSession(id),
    retry: false,
  });
  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <h1 className="text-3xl font-black">درگاه پرداخت نمایشی</h1>
      {query.isPending ? (
        <AsyncState />
      ) : !query.data ? (
        <div
          role="alert"
          className="mt-6 rounded-card border border-border bg-surface p-6"
        >
          <p>
            {query.error instanceof ApiError && query.error.status === 404
              ? "نشست پرداخت یافت نشد یا منقضی شده است."
              : "دریافت اطلاعات نشست پرداخت ممکن نشد."}
          </p>
          {!(query.error instanceof ApiError && query.error.status === 404) && (
            <button
              type="button"
              className="mt-4 block text-brand underline"
              onClick={() => void query.refetch()}
            >
              تلاش دوباره
            </button>
          )}
          <InternalLink
            href="/checkout"
            className="mt-4 inline-block text-brand underline"
          >
            بازگشت به تسویه حساب
          </InternalLink>
        </div>
      ) : (
        <div className="mt-6 rounded-card border border-border bg-surface p-6">
          <p className="leading-8">
            این صفحه نمونه است و هیچ پرداخت یا سفارشی انجام نشده است.
          </p>
          <p className="mt-4 font-bold">
            مبلغ: {money(query.data.total)} تومان
          </p>
          <p className="mt-3 text-sm text-content-muted">
            روش:{" "}
            {query.data.paymentMethod === "gateway-a"
              ? "درگاه نمایشی ۱"
              : "درگاه نمایشی ۲"}
          </p>
          <InternalLink
            href="/cart"
            className="mt-6 inline-block font-bold text-brand underline"
          >
            بازگشت به سبد خرید
          </InternalLink>
        </div>
      )}
    </div>
  );
}
