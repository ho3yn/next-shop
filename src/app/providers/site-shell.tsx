"use client";
import type { ReactNode } from "react";
import { getContent } from "@/shared/api";
import { useRequest } from "@/shared/api";
import { AsyncState } from "@/shared/ui";
import { PageTemplate } from "@/shared/ui";
import { Header } from "@/widgets/header";
import { Footer } from "@/widgets/footer";
export function SiteShell({ children }: { children: ReactNode }) {
  const result = useRequest(getContent, []);
  if (result.loading) return <AsyncState />;
  if (result.error || !result.data)
    return <AsyncState error retry={result.retry} />;
  return (
    <PageTemplate
      header={<Header data={result.data.header} />}
      footer={<Footer data={result.data.footer} />}
    >
      {children}
    </PageTemplate>
  );
}
