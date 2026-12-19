"use client";
import { useQuery } from "@tanstack/react-query";
import { getContent } from "@/shared/api";
import { contentQueryKeys } from "@/shared/api";
import { AsyncState, CardGrid, Hero } from "@/shared/ui";
export function Home() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: contentQueryKeys.content,
    queryFn: getContent,
  });
  if (isPending) return <AsyncState />;
  if (isError || !data)
    return <AsyncState error retry={() => void refetch()} />;
  return (
    <>
      <Hero
        title={data.home.title}
        description={data.home.description}
        eyebrow="به نکست شاپ خوش آمدید"
        actionLabel="دیدن نمونه‌ها"
        actionHref="#items"
      />
      <CardGrid id="items" title="نمونه‌های منتخب" items={data.home.items} />
    </>
  );
}
