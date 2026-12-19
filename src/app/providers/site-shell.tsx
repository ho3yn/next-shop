"use client";
import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { getContent } from "@/shared/api";
import { queryKeys } from "@/shared/api/query-keys";
import { AsyncState, PageTemplate } from "@/shared/ui";
import { Header } from "@/widgets/header";
import { Footer } from "@/widgets/footer";
export function SiteShell({ children }: { children: ReactNode }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: queryKeys.content,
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
