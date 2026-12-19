import { ArticlesPage } from "@/views/articles";
import { getArticles } from "@/entities/article";
import { HydrateQuery } from "@/shared/api/hydrate";
import { articleQueryKeys } from "@/entities/article";
export default function Page() {
  return (
    <HydrateQuery queryKey={articleQueryKeys.articles} queryFn={getArticles}>
      <ArticlesPage />
    </HydrateQuery>
  );
}
