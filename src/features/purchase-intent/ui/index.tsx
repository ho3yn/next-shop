"use client";
import { Box } from "@/shared/ui";
import { useState } from "react";
import { useCart } from "@/entities/cart";
import { Button, InternalLink } from "@/shared/ui";
export function PurchaseIntent({
  slug,
  stock,
}: {
  slug: string;
  stock: number;
}) {
  const [message, setMessage] = useState("");
  const ready = useCart((s) => s.ready);
  const add = useCart((s) => s.add);
  return (
    <Box>
      <Button
        disabled={!ready || stock <= 0}
        onClick={() =>
          setMessage(
            add(slug, stock)
              ? "محصول به سبد خرید اضافه شد."
              : "افزودن محصول ممکن نیست؛ موجودی یا ظرفیت سبد را بررسی کنید.",
          )
        }
        className="w-full disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
      >
        {stock > 0 ? "افزودن به سبد خرید" : "ناموجود"}
      </Button>
      {message && (
        <Box
          role="status"
          className="mt-4 rounded-control bg-accent-brand p-4 text-sm leading-7 text-content"
        >
          {message}{" "}
          <InternalLink href="/cart" className="font-bold underline">
            مشاهده سبد خرید
          </InternalLink>
        </Box>
      )}
    </Box>
  );
}
