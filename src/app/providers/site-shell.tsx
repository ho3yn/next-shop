"use client";
import { Box } from "@/shared/ui";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getContent, contentQueryKeys } from "@/shared/api";
import { Button, PageTemplate } from "@/shared/ui";
import { Header } from "@/widgets/header";
import { Footer } from "@/widgets/footer";
export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { data, isError, isPending, refetch } = useQuery({
    queryKey: contentQueryKeys.content,
    queryFn: getContent,
  });
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/"))
    return children;
  const notice = isError ? (
    <Box
      role="status"
      className="bg-accent-warning px-5 py-3 text-center text-sm text-content"
    >
      اطلاعات هدر و فوتر به‌روز نشد.{" "}
      <Button variant="ghost" onClick={() => void refetch()}>
        تلاش دوباره
      </Button>
    </Box>
  ) : null;
  return (
    <>
      <PageTemplate
        header={
          data ? (
            <>
              {notice}
              <Header data={data.header} />
            </>
          ) : isPending ? (
            <Box role="status" className="p-4 text-center text-content-muted">
              در حال دریافت اطلاعات سایت...
            </Box>
          ) : (
            notice
          )
        }
        footer={data ? <Footer data={data.footer} /> : null}
      >
        {children}
      </PageTemplate>
    </>
  );
}
