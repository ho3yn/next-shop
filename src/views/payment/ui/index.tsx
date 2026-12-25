"use client";
import { Box, Button, Heading, Text } from "@/shared/ui";
import { useQuery } from "@tanstack/react-query";
import { ApiError } from "@/shared/api";
import { getPaymentSession } from "@/features/checkout";
import { AsyncState, InternalLink } from "@/shared/ui";
import { formatNumber } from "@/shared/lib/format";
export function PaymentPage({ id }: { id: string }) {
  const query = useQuery({
    queryKey: ["mock-payment", id],
    queryFn: () => getPaymentSession(id),
    retry: false,
  });
  return (
    <Box className="mx-auto max-w-xl px-5 py-16">
      <Heading level={1} className="text-3xl font-black">
        درگاه پرداخت نمایشی
      </Heading>
      {query.isPending ? (
        <AsyncState />
      ) : !query.data ? (
        <Box
          role="alert"
          className="mt-6 rounded-card border border-border bg-surface p-6"
        >
          <Text>
            {query.error instanceof ApiError && query.error.status === 404
              ? "نشست پرداخت یافت نشد یا منقضی شده است."
              : "دریافت اطلاعات نشست پرداخت ممکن نشد."}
          </Text>
          {!(query.error instanceof ApiError && query.error.status === 404) && (
            <Button
              variant="ghost"
              type="button"
              className="mt-4 block text-brand underline"
              onClick={() => void query.refetch()}
            >
              تلاش دوباره
            </Button>
          )}
          <InternalLink
            href="/checkout"
            className="mt-4 inline-block text-brand underline"
          >
            بازگشت به تسویه حساب
          </InternalLink>
        </Box>
      ) : (
        <Box className="mt-6 rounded-card border border-border bg-surface p-6">
          <Text className="leading-8">
            این صفحه نمونه است و هیچ پرداخت یا سفارشی انجام نشده است.
          </Text>
          <Text className="mt-4 font-bold">
            مبلغ: {formatNumber(query.data.total)} تومان
          </Text>
          <Text className="mt-3 text-sm text-content-muted">
            روش:{" "}
            {query.data.paymentMethod === "gateway-a"
              ? "درگاه نمایشی ۱"
              : "درگاه نمایشی ۲"}
          </Text>
          <InternalLink
            href="/cart"
            className="mt-6 inline-block font-bold text-brand underline"
          >
            بازگشت به سبد خرید
          </InternalLink>
        </Box>
      )}
    </Box>
  );
}
