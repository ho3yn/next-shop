"use client";
import { useState } from "react";
import { Button } from "@/shared/ui";
export function PurchaseIntent({ stock }: { stock: number }) {
  const [message, setMessage] = useState(false);
  return (
    <div>
      <Button
        disabled={stock <= 0}
        onClick={() => setMessage(true)}
        className="w-full disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
      >
        {stock > 0 ? "خرید محصول" : "ناموجود"}
      </Button>
      {message && (
        <p
          role="status"
          className="mt-4 rounded-control bg-accent-brand p-4 text-sm leading-7 text-content"
        >
          خرید در این نسخه نمایشی است؛ هنوز سفارشی ثبت نمی‌شود.
        </p>
      )}
    </div>
  );
}
