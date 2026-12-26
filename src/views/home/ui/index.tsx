"use client";
import { useQuery } from "@tanstack/react-query";
import { getContent } from "@/shared/api";
import { contentQueryKeys } from "@/shared/api";
import { AsyncState } from "@/shared/ui";
import { CardGrid, Hero } from "./sections";
export function Home() {
  const { data, isPending, refetch } = useQuery({
    queryKey: contentQueryKeys.content,
    queryFn: getContent,
  });
  if (isPending) return <AsyncState />;
  if (!data) return <AsyncState error retry={() => void refetch()} />;
  return (
    <>
      <Hero
        title={data.home.title}
        description={data.home.description}
        eyebrow="به موتو پارت خوش آمدید"
        actionLabel="دیدن نمونه‌ها"
        actionHref="#items"
      />
      <CardGrid id="items" title="نمونه‌های منتخب" items={data.home.items} />
    </>
  );
}
