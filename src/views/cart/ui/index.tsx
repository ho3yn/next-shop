"use client";
import { useCart } from "@/entities/cart";
import { Button, InternalLink } from "@/shared/ui";
import {
  useCartProducts,
  OrderSummary,
  EmptyCart,
  CartLoadError,
  money,
} from "@/widgets/cart-summary";
export function CartPage() {
  const { items, ready, query, rows, invalid, count, total } =
    useCartProducts();
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:py-20">
      <h1 className="text-3xl font-black">سبد خرید</h1>
      <p className="mt-3 text-content-muted">
        محصولات انتخاب‌شده را بررسی کنید.
      </p>
      <div className="mt-8">
        {!ready ? (
          <p role="status">در حال بارگذاری سبد خرید...</p>
        ) : items.length === 0 ? (
          <EmptyCart />
        ) : query.isPending ? (
          <p role="status">در حال دریافت اطلاعات محصولات...</p>
        ) : !query.data ? (
          <CartLoadError retry={() => void query.refetch()} />
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[1fr_21rem]">
            <div className="space-y-4">
              {query.isRefetchError && (
                <p role="status" className="text-error">
                  دریافت قیمت جدید ممکن نشد. برای ادامه اتصال را بررسی کنید.
                </p>
              )}
              {rows.map(({ item, product }) => (
                <article
                  key={item.slug}
                  className="rounded-card border border-border bg-surface p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h2 className="font-bold">
                        {product?.name ?? "محصول در دسترس نیست"}
                      </h2>
                      <p className="mt-2 text-sm text-content-muted">
                        {product
                          ? `قیمت واحد: ${money(product.price)} تومان`
                          : "این محصول دیگر در فهرست نیست."}
                      </p>
                      {product && item.quantity > product.stock && (
                        <p role="status" className="mt-2 text-sm text-error">
                          تعداد انتخابی از موجودی فعلی بیشتر است؛ تعداد را اصلاح
                          کنید.
                        </p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      onClick={() => remove(item.slug)}
                      aria-label={`حذف ${product?.name ?? item.slug} از سبد`}
                    >
                      حذف
                    </Button>
                  </div>
                  {product && (
                    <div className="mt-4 flex items-center gap-3">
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
                      <span aria-live="polite">{money(item.quantity)}</span>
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
                    </div>
                  )}
                </article>
              ))}
            </div>
            <div>
              <OrderSummary rows={rows} count={count} total={total} />
              {invalid || query.isError ? (
                <p className="mt-4 text-sm text-error">
                  برای ادامه موجودی و اتصال را بررسی کنید.
                </p>
              ) : (
                <InternalLink
                  href="/checkout"
                  className="mt-4 block rounded-control bg-brand px-5 py-3 text-center font-bold text-on-brand hover:bg-brand-hover"
                >
                  ادامه و تسویه حساب
                </InternalLink>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
