"use client";
import { Box } from "../atoms";
import { Button } from "../atoms";
export function RefetchWarning({ onRetry }: { onRetry: () => void }) {
  return (
    <Box
      role="status"
      className="mx-auto max-w-6xl px-5 pt-4 text-sm text-content-muted"
    >
      به‌روزرسانی اطلاعات انجام نشد؛ اطلاعات قبلی نمایش داده می‌شود.{" "}
      <Button variant="ghost" onClick={onRetry}>
        تلاش دوباره
      </Button>
    </Box>
  );
}
