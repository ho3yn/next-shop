import { formatNumber } from "@/shared/lib/format";
import {
  Aside,
  Box,
  Heading,
  InlineText,
  List,
  ListItem,
  Text,
} from "@/shared/ui";
import { Button, InternalLink } from "@/shared/ui";
import type { CartItem } from "@/entities/cart";
import type { Product } from "@/entities/product";
export type CartRow = { item: CartItem; product?: Product };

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
    <Aside
      className="rounded-card border border-border bg-surface p-6 shadow-card"
      aria-label="خلاصه سفارش"
    >
      <Heading level={2} className="text-xl font-bold">
        خلاصه سفارش
      </Heading>
      <List className="mt-5 space-y-3">
        {rows.map(({ item, product }) => (
          <ListItem
            key={item.slug}
            className="flex justify-between gap-4 text-sm leading-7"
          >
            <InlineText>
              {product?.name ?? "محصول در دسترس نیست"} ×{" "}
              {formatNumber(item.quantity)}
            </InlineText>
            <InlineText>
              {product ? formatNumber(product.price * item.quantity) : "—"}
            </InlineText>
          </ListItem>
        ))}
      </List>
      <Box className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
        <Text>تعداد کالا: {formatNumber(count)} عدد</Text>
        <Text className="flex justify-between gap-3 font-bold">
          <InlineText>مجموع</InlineText>
          <InlineText>{formatNumber(total)} تومان</InlineText>
        </Text>
      </Box>
    </Aside>
  );
}
export function EmptyCart() {
  return (
    <Box className="rounded-card border border-border bg-surface p-8 text-center">
      <Text>سبد خرید شما خالی است.</Text>
      <InternalLink
        href="/products"
        className="mt-4 inline-block font-bold text-brand underline"
      >
        مشاهده محصولات
      </InternalLink>
    </Box>
  );
}
export function CartLoadError({ retry }: { retry: () => void }) {
  return (
    <Box
      role="alert"
      className="rounded-card border border-border bg-surface p-6"
    >
      دریافت اطلاعات محصولات ممکن نشد.{" "}
      <Button variant="ghost" onClick={retry}>
        تلاش دوباره
      </Button>
    </Box>
  );
}
