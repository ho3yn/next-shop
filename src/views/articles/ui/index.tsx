"use client";
import {
  Article,
  Box,
  Heading,
  InlineText,
  InternalLink,
  Image,
  Text,
} from "@/shared/ui";
import { useQuery } from "@tanstack/react-query";
import { articleQueryKeys } from "@/entities/article";

import { ApiError } from "@/shared/api";
import { AsyncState, RefetchWarning } from "@/shared/ui";
import { ArticleCard, getArticle, getArticles } from "@/entities/article";
const container = "mx-auto max-w-6xl px-5 py-16 sm:py-24";
export function ArticlesPage() {
  const r = useQuery({
    queryKey: articleQueryKeys.articles,
    queryFn: getArticles,
  });
  return (
    <>
      {r.isPending ? (
        <AsyncState />
      ) : !r.data ? (
        <AsyncState error retry={() => void r.refetch()} />
      ) : (
        <Box className={container}>
          {r.isRefetchError && (
            <RefetchWarning onRetry={() => void r.refetch()} />
          )}
          <Text className="text-sm font-bold text-brand">مجله موتو پارت</Text>
          <Heading level={1} className="mt-4 text-3xl font-black sm:text-5xl">
            مقالات و ایده‌ها
          </Heading>
          <Text className="mt-5 max-w-2xl leading-8 text-content-muted">
            یادداشت‌هایی درباره نگهداری و قطعات موتورسیکلت.
          </Text>
          <Box className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {r.data.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </Box>
        </Box>
      )}
    </>
  );
}
export function ArticlePage({ slug }: { slug: string }) {
  const r = useQuery({
    queryKey: articleQueryKeys.article(slug),
    queryFn: () => getArticle(slug),
  });
  return (
    <>
      {r.isPending ? (
        <AsyncState />
      ) : !r.data && r.error instanceof ApiError && r.error.status === 404 ? (
        <Box className={container}>
          <Heading level={1} className="text-2xl font-bold">
            مقاله پیدا نشد
          </Heading>
          <InternalLink
            href="/articles"
            className="mt-5 inline-block text-brand underline"
          >
            بازگشت به مقالات
          </InternalLink>
        </Box>
      ) : !r.data ? (
        <AsyncState error retry={() => void r.refetch()} />
      ) : (
        <Article className="mx-auto max-w-3xl px-5 py-16 sm:py-24">
          {r.isRefetchError && (
            <RefetchWarning onRetry={() => void r.refetch()} />
          )}
          <InternalLink
            href="/articles"
            className="text-sm font-bold text-brand hover:underline"
          >
            ← همه مقالات
          </InternalLink>
          <Text className="mt-8 text-sm font-bold text-brand">
            {r.data.category}
          </Text>
          <Heading
            level={1}
            className="mt-4 text-3xl font-black leading-tight sm:text-5xl"
          >
            {r.data.title}
          </Heading>
          {r.data.image && (
            <Image
              src={r.data.image}
              alt={r.data.title}
              width={800}
              height={500}
              className="mt-8 w-full rounded-card"
            />
          )}
          <Text className="mt-5 leading-8 text-content-muted">
            {r.data.excerpt}
          </Text>
          <Box className="mt-6 flex flex-wrap gap-5 border-b border-border pb-6 text-sm text-content-muted">
            <InlineText>{r.data.date}</InlineText>
            <InlineText>{r.data.readingTime}</InlineText>
          </Box>
          <Box className="mt-10 space-y-6 text-base leading-9">
            {r.data.paragraphs.map((paragraph, i) => (
              <Text key={i}>{paragraph}</Text>
            ))}
          </Box>
        </Article>
      )}
    </>
  );
}
