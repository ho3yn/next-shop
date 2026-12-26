"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCart } from "@/entities/cart";
import { useSession } from "@/entities/session";
import { completePayment, getPaymentSession } from "@/features/checkout";
import { ApiError } from "@/shared/api";
import {
  AsyncState,
  Box,
  Button,
  ButtonLink,
  Heading,
  InternalLink,
  Text,
} from "@/shared/ui";
import { formatNumber } from "@/shared/lib/format";
export function PaymentPage({ id }: { id: string }) {
  const ready = useCart((s) => s.ready);
  const completeOrder = useCart((s) => s.completeOrder);
  const user = useSession((s) => s.user);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["mock-payment", id],
    queryFn: () => getPaymentSession(id),
    retry: false,
  });
  const mutation = useMutation({
    mutationFn: () => completePayment(id),
    retry: false,
    onSuccess: (result) => {
      completeOrder(result.orderId, result.items);
      if (user)
        void client.invalidateQueries({
          queryKey: ["account", user.mobile, "orders"],
        });
    },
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
              : "دریافت اطلاعات نشست پرداخت ممکن نشد. از ورود خود مطمئن شوید."}
          </Text>
          <Button variant="ghost" onClick={() => void query.refetch()}>
            تلاش دوباره
          </Button>
          <InternalLink href="/checkout" className="block text-brand underline">
            بازگشت به تسویه حساب
          </InternalLink>
        </Box>
      ) : (
        <Box className="mt-6 rounded-card border border-border bg-surface p-6">
          <Text className="leading-8">
            این درگاه آزمایشی است و پرداخت واقعی انجام نمی‌شود.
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
          {mutation.data ? (
            <div className="mt-6 grid gap-4">
              <Text role="status">پرداخت نمایشی موفق بود و سفارش ثبت شد.</Text>
              <ButtonLink href={`/account/orders/${mutation.data.orderId}`}>
                مشاهده سفارش
              </ButtonLink>
            </div>
          ) : (
            <div className="mt-6 grid gap-4">
              <Button
                disabled={!ready || mutation.isPending}
                onClick={() => mutation.mutate()}
              >
                {mutation.isPending
                  ? "در حال ثبت..."
                  : query.data.status === "paid"
                    ? "مشاهده نتیجه پرداخت"
                    : "پرداخت موفق نمایشی"}
              </Button>
              {mutation.isError && (
                <Text role="alert" className="text-error">
                  ثبت نتیجه پرداخت ممکن نشد. دوباره تلاش کنید.
                </Text>
              )}
              <InternalLink href="/cart" className="text-brand underline">
                بازگشت به سبد خرید
              </InternalLink>
            </div>
          )}
        </Box>
      )}
    </Box>
  );
}
