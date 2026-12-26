"use client";
import { useCartProducts } from "@/features/cart-products";
import { Box, Heading, Text } from "@/shared/ui";
import { useCheckout, CheckoutForm } from "@/features/checkout";
import { OrderSummary, EmptyCart, CartLoadError } from "@/widgets/cart-summary";
import { SessionAccess } from "@/widgets/session-access";
export function CheckoutPage() {
  return (
    <SessionAccess>
      <CheckoutContent />
    </SessionAccess>
  );
}
function CheckoutContent() {
  const { items, ready, query, rows, invalid, count, total } =
    useCartProducts();
  const { submit, error, submitting } = useCheckout({
    items,
    products: query.data,
    refreshProducts: query.refetch,
  });
  return (
    <Box className="mx-auto max-w-6xl px-5 py-12 sm:py-20">
      <Heading level={1} className="text-3xl font-black">
        تسویه حساب
      </Heading>
      <Text className="mt-3 text-content-muted">
        اطلاعات گیرنده و روش پرداخت را وارد کنید.
      </Text>
      <Box className="mt-8">
        {!ready ? (
          <Text role="status">در حال بارگذاری سبد خرید...</Text>
        ) : items.length === 0 ? (
          <EmptyCart />
        ) : query.isPending ? (
          <Text role="status">در حال بررسی محصولات...</Text>
        ) : !query.data ? (
          <CartLoadError retry={() => void query.refetch()} />
        ) : (
          <Box className="grid items-start gap-6 lg:grid-cols-[1fr_21rem]">
            <CheckoutForm
              submit={submit}
              unavailable={invalid || query.isError}
              error={error}
              submitting={submitting}
            />
            <OrderSummary rows={rows} count={count} total={total} />
          </Box>
        )}
      </Box>
    </Box>
  );
}
