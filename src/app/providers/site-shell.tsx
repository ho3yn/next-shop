"use client";
import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { getContent } from "@/shared/api";
import { contentQueryKeys } from "@/shared/api";
import { AsyncState, PageTemplate } from "@/shared/ui";
import { Header } from "@/widgets/header";
import { Footer } from "@/widgets/footer";
export function SiteShell({ children }: { children: ReactNode }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: contentQueryKeys.content,
    queryFn: getContent,
  });
  if (isPending) return <AsyncState />;
  if (isError || !data)
    return <AsyncState error retry={() => void refetch()} />;
  return (
    <PageTemplate
      header={<Header data={data.header} />}
      footer={<Footer data={data.footer} />}
    >
      {children}
    </PageTemplate>
  );
}
