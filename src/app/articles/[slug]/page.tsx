import { ArticlePage } from "@/views/articles";
import { getArticle } from "@/entities/article";
import { getQueryClient } from "@/shared/api/query-client";
import { articleQueryKeys } from "@/entities/article";
import { ApiError } from "@/shared/api";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { notFound } from "next/navigation";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const client = getQueryClient();
  try {
    await client.fetchQuery({
      queryKey: articleQueryKeys.article(slug),
      queryFn: () => getArticle(slug),
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
  }
  return (
    <HydrationBoundary state={dehydrate(client)}>
      <ArticlePage slug={slug} />
    </HydrationBoundary>
  );
}
