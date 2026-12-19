import {
  Article,
  Box,
  Heading,
  InlineText,
  InternalLink,
  Text,
} from "@/shared/ui";

import type { ArticleSummary } from "../model";
export function ArticleCard({ article }: { article: ArticleSummary }) {
  return (
    <Article className="flex h-full flex-col rounded-card border border-border bg-surface p-6 shadow-card">
      <InlineText className="text-sm font-bold text-brand">
        {article.category}
      </InlineText>
      <Heading level={2} className="mt-4 text-xl font-bold leading-9">
        <InternalLink
          className="hover:text-brand focus-visible:outline-2 focus-visible:outline-focus"
          href={`/articles/${article.slug}`}
        >
          {article.title}
        </InternalLink>
      </Heading>
      <Text className="mt-3 flex-1 text-sm leading-7 text-content-muted">
        {article.excerpt}
      </Text>
      <Box className="mt-6 flex justify-between gap-3 border-t border-border-subtle pt-4 text-xs text-content-muted">
        <InlineText>{article.date}</InlineText>
        <InlineText>{article.readingTime}</InlineText>
      </Box>
    </Article>
  );
}
