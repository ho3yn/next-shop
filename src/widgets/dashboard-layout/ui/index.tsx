"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getSession, useSession, endSession } from "@/entities/session";
import { adminKeys, getAdminSession } from "@/entities/admin";
import { useAuthModal } from "@/features/auth-modal";
import { ApiError } from "@/shared/api";
import {
  AsyncState,
  Box,
  Button,
  ButtonLink,
  Heading,
  InternalLink,
  Nav,
  Text,
} from "@/shared/ui";
const links = [
  { href: "/dashboard", label: "خانه" },
  { href: "/dashboard/orders", label: "سفارش‌ها" },
  { href: "/dashboard/profile", label: "اطلاعات کاربری" },
  { href: "/dashboard/users", label: "کاربران" },
  { href: "/dashboard/admins", label: "مدیریت ادمین‌ها" },
  { href: "/dashboard/roles", label: "نقش‌ها و مجوزها" },
];
export function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const user = useSession((s) => s.user);
  const status = useSession((s) => s.status);
  const logout = useSession((s) => s.logout);
  const begin = useSession((s) => s.begin);
  const restore = useSession((s) => s.restore);
  const fail = useSession((s) => s.fail);
  const open = useAuthModal((s) => s.open);
  const prompted = useRef(false);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: adminKeys.session(user?.mobile ?? ""),
    queryFn: getAdminSession,
    enabled: status === "ready" && !!user,
    retry: false,
    refetchInterval: 15000,
    refetchOnWindowFocus: "always",
    staleTime: 0,
  });
  useEffect(() => {
    if (status === "ready" && !user && !prompted.current) {
      prompted.current = true;
      open({ allowRegister: false });
    } else if (user) prompted.current = false;
  }, [status, user, open]);
  useEffect(() => {
    if (query.error instanceof ApiError && query.error.status === 401) logout();
  }, [query.error, logout]);
  useEffect(() => {
    const refresh = () => {
      if (user)
        void client.invalidateQueries({
          queryKey: adminKeys.session(user.mobile),
        });
    };
    window.addEventListener("dashboard-access-changed", refresh);
    return () =>
      window.removeEventListener("dashboard-access-changed", refresh);
  }, [client, user]);
  async function retry() {
    begin();
    try {
      restore((await getSession()).user);
    } catch {
      fail();
    }
  }
  if (status === "loading") return <AsyncState />;
  if (status === "error")
    return <AsyncState error retry={() => void retry()} />;
  if (!user)
    return (
      <Box className="mx-auto max-w-lg p-8 text-center">
        <Heading level={1} className="text-2xl font-bold">
          ورود به داشبورد
        </Heading>
        <Text className="my-5">برای دسترسی ابتدا وارد حساب ادمین شوید.</Text>
        <Button onClick={() => open({ allowRegister: false })}>ورود</Button>
      </Box>
    );
  if (query.isPending || (query.isFetching && !query.isFetchedAfterMount))
    return <AsyncState />;
  if (query.isError) {
    if (query.error instanceof ApiError && query.error.status === 403)
      return (
        <Box className="mx-auto max-w-lg p-8 text-center">
          <Heading level={1} className="text-2xl font-bold">
            دسترسی ندارید
          </Heading>
          <Text className="my-5">این حساب دسترسی ادمین ندارد.</Text>
          <Button
            onClick={async () => {
              try {
                await endSession();
                logout();
              } catch {}
            }}
          >
            ورود با حساب دیگر
          </Button>
          <ButtonLink href="/" className="mr-3">
            بازگشت به سایت
          </ButtonLink>
        </Box>
      );
    if (query.error instanceof ApiError && query.error.status === 401)
      return <AsyncState />;
    return <AsyncState error retry={() => void query.refetch()} />;
  }
  return (
    <Box className="min-h-screen bg-surface-hover">
      <Box className="mx-auto flex min-h-screen max-w-7xl flex-col md:flex-row">
        <aside className="w-full shrink-0 border-b border-border bg-surface p-6 md:w-64 md:border-b-0 md:border-l">
          <Heading level={1} className="mb-6 text-xl font-black">
            داشبورد مدیریت
          </Heading>
          <Nav
            aria-label="بخش‌های داشبورد"
            className="flex flex-wrap gap-2 md:flex-col"
          >
            {links.map((link) => (
              <InternalLink
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={`rounded-control px-4 py-3 font-bold hover:bg-surface-hover ${pathname === link.href ? "bg-surface-hover text-brand" : ""}`}
              >
                {link.label}
              </InternalLink>
            ))}
          </Nav>
          <InternalLink
            href="/"
            className="mt-8 block text-sm text-brand underline"
          >
            بازگشت به فروشگاه
          </InternalLink>
          <Button
            variant="ghost"
            className="mt-4"
            onClick={async () => {
              try {
                await endSession();
                logout();
              } catch {}
            }}
          >
            خروج
          </Button>
        </aside>
        <main className="min-w-0 flex-1 p-6 md:p-10">{children}</main>
      </Box>
    </Box>
  );
}
