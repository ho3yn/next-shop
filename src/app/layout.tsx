import type { Metadata } from "next";
import { getContent } from "@/shared/api";
import { contentQueryKeys } from "@/shared/api";
import { HydrateQuery } from "@/shared/api/hydrate";
import { SiteShell } from "./providers/site-shell";
import { AppProviders } from "./providers/app-providers";
import "./globals.css";
export const metadata: Metadata = {
  title: "موتو پارت",
  description: "فروشگاه نمونه قطعات موتورسیکلت",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <AppProviders>
          <HydrateQuery
            queryKey={contentQueryKeys.content}
            queryFn={getContent}
          >
            <SiteShell>{children}</SiteShell>
          </HydrateQuery>
        </AppProviders>
      </body>
    </html>
  );
}
