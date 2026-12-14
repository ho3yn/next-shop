import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'نکست شاپ', description: 'نمونه اولیه نکست شاپ' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="fa" dir="rtl"><body>{children}</body></html>; }
