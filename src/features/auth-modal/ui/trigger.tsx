"use client";
import { useSession } from "@/entities/session";
import { Button, ButtonLink } from "@/shared/ui";
import { useAuthModal } from "../model/provider";
export function AuthTrigger({ label }: { label: string }) {
  const user = useSession((s) => s.user);
  const status = useSession((s) => s.status);
  const open = useAuthModal((s) => s.open);
  if (user && status === "ready")
    return (
      <ButtonLink href="/account" className="text-sm">
        حساب کاربری
      </ButtonLink>
    );
  return (
    <Button
      className="text-sm"
      disabled={status === "loading"}
      onClick={() => open()}
    >
      {status === "loading"
        ? "در حال بررسی حساب..."
        : user
          ? "حساب کاربری"
          : label}
    </Button>
  );
}
