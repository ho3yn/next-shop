import type { Metadata } from "next";
import { getContent } from "@/shared/api";
import { queryKeys } from "@/shared/api/query-keys";
import { HydrateQuery } from "@/shared/api/hydrate";
import { SiteShell } from "./providers/site-shell";
import { AppProviders } from "./providers/app-providers";
import "./globals.css";
export const metadata: Metadata = {
  title: "نکست شاپ",
  description: "نمونه اولیه نکست شاپ",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <AppProviders>
          <HydrateQuery queryKey={queryKeys.content} queryFn={getContent}>
            <SiteShell>{children}</SiteShell>
          </HydrateQuery>
        </AppProviders>
      </body>
    </html>
  );
}
