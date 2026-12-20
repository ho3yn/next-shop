import { Button, InternalLink } from "@/shared/ui";
import type { CartItem } from "@/entities/cart";
import type { Product } from "@/entities/product";
export type CartRow = { item: CartItem; product?: Product };
export const money = (value: number) =>
  new Intl.NumberFormat("fa-IR").format(value);
export function OrderSummary({
  rows,
  count,
  total,
}: {
  rows: CartRow[];
  count: number;
  total: number;
}) {
  return (
    <aside
      className="rounded-card border border-border bg-surface p-6 shadow-card"
      aria-label="خلاصه سفارش"
    >
      <h2 className="text-xl font-bold">خلاصه سفارش</h2>
      <ul className="mt-5 space-y-3">
        {rows.map(({ item, product }) => (
          <li
            key={item.slug}
            className="flex justify-between gap-4 text-sm leading-7"
          >
            <span>
              {product?.name ?? "محصول در دسترس نیست"} × {money(item.quantity)}
            </span>
            <span>{product ? money(product.price * item.quantity) : "—"}</span>
          </li>
        ))}
      </ul>
      <div className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
        <p>تعداد کالا: {money(count)} عدد</p>
        <p className="flex justify-between gap-3 font-bold">
          <span>مجموع</span>
          <span>{money(total)} تومان</span>
        </p>
      </div>
    </aside>
  );
}
export function EmptyCart() {
  return (
    <div className="rounded-card border border-border bg-surface p-8 text-center">
      <p>سبد خرید شما خالی است.</p>
      <InternalLink
        href="/products"
        className="mt-4 inline-block font-bold text-brand underline"
      >
        مشاهده محصولات
      </InternalLink>
    </div>
  );
}
export function CartLoadError({ retry }: { retry: () => void }) {
  return (
    <div
      role="alert"
      className="rounded-card border border-border bg-surface p-6"
    >
      دریافت اطلاعات محصولات ممکن نشد.{" "}
      <Button variant="ghost" onClick={retry}>
        تلاش دوباره
      </Button>
    </div>
  );
}
