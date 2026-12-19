import { ArticlesPage } from "@/views/articles";
import { getArticles } from "@/entities/article";
import { HydrateQuery } from "@/shared/api/hydrate";
import { queryKeys } from "@/shared/api/query-keys";
export default function Page() {
  return (
    <HydrateQuery queryKey={queryKeys.articles} queryFn={getArticles}>
      <ArticlesPage />
    </HydrateQuery>
  );
}
