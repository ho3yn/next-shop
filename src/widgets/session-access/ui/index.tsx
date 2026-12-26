"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { getSession, useSession } from "@/entities/session";
import { useAuthModal } from "@/features/auth-modal";
import { Button, ButtonLink } from "@/shared/ui";
export function SessionAccess({
  children,
  title = "تسویه حساب",
  backHref = "/cart",
  backLabel = "بازگشت به سبد خرید",
}: {
  children: ReactNode;
  title?: string;
  backHref?: string;
  backLabel?: string;
}) {
  const user = useSession((s) => s.user);
  const status = useSession((s) => s.status);
  const begin = useSession((s) => s.begin);
  const restore = useSession((s) => s.restore);
  const fail = useSession((s) => s.fail);
  const open = useAuthModal((s) => s.open);
  const prompted = useRef(false);
  useEffect(() => {
    if (status === "ready" && user) prompted.current = false;
    else if (status === "ready" && !user && !prompted.current) {
      prompted.current = true;
      open();
    }
  }, [status, user, open]);
  async function retry() {
    begin();
    try {
      const result = await getSession();
      restore(result.user);
    } catch {
      fail();
    }
  }
  if (status === "loading")
    return (
      <div role="status" className="mx-auto max-w-xl p-8 text-center">
        در حال بررسی وضعیت ورود...
      </div>
    );
  if (status === "error")
    return (
      <div role="alert" className="mx-auto max-w-xl p-8 text-center">
        <p>بررسی وضعیت ورود ممکن نشد.</p>
        <Button className="mt-4" onClick={() => void retry()}>
          تلاش دوباره
        </Button>
      </div>
    );
  if (!user)
    return (
      <div className="mx-auto max-w-xl p-8 text-center">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-4 text-content-muted">
          برای ادامه ابتدا وارد حساب خود شوید.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Button onClick={() => open()}>ورود / ثبت‌نام</Button>
          <ButtonLink href={backHref}>{backLabel}</ButtonLink>
        </div>
      </div>
    );
  return children;
}
