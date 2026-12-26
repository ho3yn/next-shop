import { HydrateQuery } from "@/shared/api/hydrate";
import { productQueryKeys, searchProducts } from "@/entities/product";
import { isSearchable, normalizeSearch } from "@/features/product-search";
import { SearchPage } from "@/views/search";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const params = await searchParams;
  const raw = typeof params.q === "string" ? params.q : "";
  const query = normalizeSearch(raw);
  const page = <SearchPage query={query} />;
  return isSearchable(query) ? (
    <HydrateQuery
      queryKey={productQueryKeys.search(query)}
      queryFn={() => searchProducts(query)}
    >
      {page}
    </HydrateQuery>
  ) : (
    page
  );
}
