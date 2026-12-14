"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Button, Main, Text } from "@/shared/ui";

export function MockProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setStatus("loading");
    import("@/shared/mocks")
      .then(({ startMocks }) => startMocks())
      .then(() => {
        if (active) setStatus("ready");
      })
      .catch(() => {
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  if (status === "loading")
    return (
      <Main className="p-8 text-center text-content-muted" role="status">
        در حال بارگذاری...
      </Main>
    );
  if (status === "error")
    return (
      <Main className="mx-auto max-w-xl p-8 text-center" role="alert">
        <Text>راه‌اندازی داده‌های نمونه ممکن نشد.</Text>
        <Button className="mt-4" onClick={() => setAttempt((n) => n + 1)}>
          تلاش دوباره
        </Button>
      </Main>
    );
  return children;
}
