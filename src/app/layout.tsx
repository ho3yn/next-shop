import type { Metadata } from "next";
import { SiteShell } from "./providers/site-shell";
import { MockProvider } from "./providers/mock-provider";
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
        <MockProvider>
          <SiteShell>{children}</SiteShell>
        </MockProvider>
      </body>
    </html>
  );
}
