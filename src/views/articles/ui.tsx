"use client";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/api/query-keys";
import Link from "next/link";
import { ApiError } from "@/shared/api";
import { AsyncState } from "@/shared/ui";
import { ArticleCard, getArticle, getArticles } from "@/entities/article";
const container = "mx-auto max-w-6xl px-5 py-16 sm:py-24";
export function ArticlesPage() {
  const r = useQuery({ queryKey: queryKeys.articles, queryFn: getArticles });
  return (
    <>
      {r.isPending ? (
        <AsyncState />
      ) : r.error || !r.data ? (
        <AsyncState error retry={() => void r.refetch()} />
      ) : (
        <div className={container}>
          <p className="text-sm font-bold text-brand">مجله نکست شاپ</p>
          <h1 className="mt-4 text-3xl font-black sm:text-5xl">
            مقالات و ایده‌ها
          </h1>
          <p className="mt-5 max-w-2xl leading-8 text-content-muted">
            یادداشت‌هایی برای انتخاب آگاهانه و زندگی روزمره.
          </p>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {r.data.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
export function ArticlePage({ slug }: { slug: string }) {
  const r = useQuery({
    queryKey: queryKeys.article(slug),
    queryFn: () => getArticle(slug),
  });
  return (
    <>
      {r.isPending ? (
        <AsyncState />
      ) : r.error instanceof ApiError && r.error.status === 404 ? (
        <div className={container}>
          <h1 className="text-2xl font-bold">مقاله پیدا نشد</h1>
          <Link
            href="/articles"
            className="mt-5 inline-block text-brand underline"
          >
            بازگشت به مقالات
          </Link>
        </div>
      ) : r.error || !r.data ? (
        <AsyncState error retry={() => void r.refetch()} />
      ) : (
        <article className="mx-auto max-w-3xl px-5 py-16 sm:py-24">
          <Link
            href="/articles"
            className="text-sm font-bold text-brand hover:underline"
          >
            ← همه مقالات
          </Link>
          <p className="mt-8 text-sm font-bold text-brand">{r.data.category}</p>
          <h1 className="mt-4 text-3xl font-black leading-tight sm:text-5xl">
            {r.data.title}
          </h1>
          <p className="mt-5 leading-8 text-content-muted">{r.data.excerpt}</p>
          <div className="mt-6 flex flex-wrap gap-5 border-b border-border pb-6 text-sm text-content-muted">
            <span>{r.data.date}</span>
            <span>{r.data.readingTime}</span>
          </div>
          <div className="mt-10 space-y-6 text-base leading-9">
            {r.data.paragraphs.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </article>
      )}
    </>
  );
}
