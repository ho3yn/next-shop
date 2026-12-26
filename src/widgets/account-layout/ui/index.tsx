"use client";
import type { ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { endSession, useSession } from "@/entities/session";
import { SessionAccess } from "@/widgets/session-access";
import { Box, Button, Heading, InternalLink, Nav, Text } from "@/shared/ui";
export function AccountLayout({
  active,
  children,
}: {
  active: "profile" | "orders";
  children: ReactNode;
}) {
  const logout = useSession((s) => s.logout);
  const mutation = useMutation({
    mutationFn: endSession,
    onSuccess: () => logout(),
  });
  return (
    <SessionAccess
      title="حساب کاربری"
      backHref="/"
      backLabel="بازگشت به صفحه اصلی"
    >
      <Box className="mx-auto max-w-5xl px-5 py-12">
        <Heading level={1} className="text-3xl font-black">
          حساب کاربری
        </Heading>
        <Nav
          aria-label="بخش‌های حساب کاربری"
          className="my-7 flex flex-wrap gap-5 border-b border-border pb-4"
        >
          <InternalLink
            href="/account"
            aria-current={active === "profile" ? "page" : undefined}
            className={
              active === "profile"
                ? "font-bold text-brand underline"
                : "font-bold"
            }
          >
            اطلاعات حساب
          </InternalLink>
          <InternalLink
            href="/account/orders"
            aria-current={active === "orders" ? "page" : undefined}
            className={
              active === "orders"
                ? "font-bold text-brand underline"
                : "font-bold"
            }
          >
            سفارش‌های من
          </InternalLink>
          <Button
            variant="ghost"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            خروج از حساب
          </Button>
        </Nav>
        {mutation.isError && (
          <Text role="alert" className="text-error">
            خروج از حساب ممکن نشد.
          </Text>
        )}
        {children}
      </Box>
    </SessionAccess>
  );
}
