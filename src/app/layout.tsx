import type { Metadata } from "next";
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
        <MockProvider>{children}</MockProvider>
      </body>
    </html>
  );
}
