import Link from "next/link";
import type { ArticleSummary } from "./model";
export function ArticleCard({ article }: { article: ArticleSummary }) {
  return (
    <article className="flex h-full flex-col rounded-card border border-border bg-surface p-6 shadow-card">
      <span className="text-sm font-bold text-brand">{article.category}</span>
      <h2 className="mt-4 text-xl font-bold leading-9">
        <Link
          className="hover:text-brand focus-visible:outline-2 focus-visible:outline-focus"
          href={`/articles/${article.slug}`}
        >
          {article.title}
        </Link>
      </h2>
      <p className="mt-3 flex-1 text-sm leading-7 text-content-muted">
        {article.excerpt}
      </p>
      <div className="mt-6 flex justify-between gap-3 border-t border-border-subtle pt-4 text-xs text-content-muted">
        <span>{article.date}</span>
        <span>{article.readingTime}</span>
      </div>
    </article>
  );
}
