"use client";
import { formatNumber } from "@/shared/lib/format";
import { useCartProducts } from "@/features/cart-products";
import { Article, Box, Heading, InlineText, Text } from "@/shared/ui";
import { useCart } from "@/entities/cart";
import { Button, ButtonLink } from "@/shared/ui";
import { OrderSummary, EmptyCart, CartLoadError } from "@/widgets/cart-summary";
export function CartPage() {
  const { items, ready, query, rows, invalid, count, total } =
    useCartProducts();
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  return (
    <Box className="mx-auto max-w-6xl px-5 py-12 sm:py-20">
      <Heading level={1} className="text-3xl font-black">
        سبد خرید
      </Heading>
      <Text className="mt-3 text-content-muted">
        محصولات انتخاب‌شده را بررسی کنید.
      </Text>
      <Box className="mt-8">
        {!ready ? (
          <Text role="status">در حال بارگذاری سبد خرید...</Text>
        ) : items.length === 0 ? (
          <EmptyCart />
        ) : query.isPending ? (
          <Text role="status">در حال دریافت اطلاعات محصولات...</Text>
        ) : !query.data ? (
          <CartLoadError retry={() => void query.refetch()} />
        ) : (
          <Box className="grid items-start gap-6 lg:grid-cols-[1fr_21rem]">
            <Box className="space-y-4">
              {query.isRefetchError && (
                <Text role="status" className="text-error">
                  دریافت قیمت جدید ممکن نشد. برای ادامه اتصال را بررسی کنید.
                </Text>
              )}
              {rows.map(({ item, product }) => (
                <Article
                  key={item.slug}
                  className="rounded-card border border-border bg-surface p-5"
                >
                  <Box className="flex flex-wrap items-start justify-between gap-4">
                    <Box>
                      <Heading level={2} className="font-bold">
                        {product?.name ?? "محصول در دسترس نیست"}
                      </Heading>
                      <Text className="mt-2 text-sm text-content-muted">
                        {product
                          ? `قیمت واحد: ${formatNumber(product.price)} تومان`
                          : "این محصول دیگر در فهرست نیست."}
                      </Text>
                      {product && item.quantity > product.stock && (
                        <Text role="status" className="mt-2 text-sm text-error">
                          تعداد انتخابی از موجودی فعلی بیشتر است؛ تعداد را اصلاح
                          کنید.
                        </Text>
                      )}
                    </Box>
                    <Button
                      variant="ghost"
                      onClick={() => remove(item.slug)}
                      aria-label={`حذف ${product?.name ?? item.slug} از سبد`}
                    >
                      حذف
                    </Button>
                  </Box>
                  {product && (
                    <Box className="mt-4 flex items-center gap-3">
                      <Button
                        variant="ghost"
                        aria-label={`کاهش تعداد ${product.name}`}
                        disabled={item.quantity <= 1}
                        onClick={() =>
                          setQuantity(
                            item.slug,
                            item.quantity - 1,
                            Math.max(product.stock, item.quantity - 1),
                          )
                        }
                        className="border border-border disabled:opacity-40"
                      >
                        −
                      </Button>
                      <InlineText aria-live="polite">
                        {formatNumber(item.quantity)}
                      </InlineText>
                      <Button
                        variant="ghost"
                        aria-label={`افزایش تعداد ${product.name}`}
                        disabled={item.quantity >= product.stock}
                        onClick={() =>
                          setQuantity(
                            item.slug,
                            item.quantity + 1,
                            product.stock,
                          )
                        }
                        className="border border-border disabled:opacity-40"
                      >
                        +
                      </Button>
                    </Box>
                  )}
                </Article>
              ))}
            </Box>
            <Box>
              <OrderSummary rows={rows} count={count} total={total} />
              {invalid || query.isError ? (
                <Text className="mt-4 text-sm text-error">
                  برای ادامه موجودی و اتصال را بررسی کنید.
                </Text>
              ) : (
                <ButtonLink href="/checkout" className="mt-4 block">
                  ادامه و تسویه حساب
                </ButtonLink>
              )}
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}
