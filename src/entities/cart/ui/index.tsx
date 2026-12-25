"use client";
import { InlineText } from "@/shared/ui";
import { InternalLink } from "@/shared/ui";
import { useCart } from "../model/provider";
export function CartLink() {
  const ready = useCart((s) => s.ready);
  const count = useCart((s) =>
    s.items.reduce((sum, item) => sum + item.quantity, 0),
  );
  return (
    <InternalLink
      href="/cart"
      className="rounded-control px-3 py-2 text-sm font-bold text-brand focus-visible:outline-2 focus-visible:outline-focus"
      aria-label={
        ready
          ? `سبد خرید، ${new Intl.NumberFormat("fa-IR").format(count)} کالا`
          : "سبد خرید"
      }
    >
      سبد خرید{" "}
      {ready && (
        <InlineText aria-hidden="true">
          ({new Intl.NumberFormat("fa-IR").format(count)})
        </InlineText>
      )}
    </InternalLink>
  );
}
