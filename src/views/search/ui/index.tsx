"use client";
import { useQuery } from "@tanstack/react-query";
import {
  ProductCard,
  productQueryKeys,
  searchProducts,
} from "@/entities/product";
import { SearchForm, isSearchable } from "@/features/product-search";
import { AsyncState, RefetchWarning } from "@/shared/ui";
export function SearchPage({ query }: { query: string }) {
  const valid = isSearchable(query);
  const result = useQuery({
    queryKey: productQueryKeys.search(query),
    queryFn: ({ signal }) => searchProducts(query, signal),
    enabled: valid,
  });
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:py-20">
      <h1 className="text-3xl font-black">جست‌وجوی محصولات</h1>
      <p className="mt-3 text-content-muted">
        نام قطعه یا لوازم مورد نظر را وارد کنید.
      </p>
      <div className="mt-6 max-w-2xl">
        <SearchForm key={query} initialQuery={query} suggestions={false} />
      </div>
      {!valid ? (
        <p className="mt-8 text-content-muted">
          برای جست‌وجو بین ۴ تا ۱۰۰ نویسه وارد کنید.
        </p>
      ) : result.isPending ? (
        <AsyncState />
      ) : !result.data ? (
        <AsyncState error retry={() => void result.refetch()} />
      ) : (
        <>
          <p className="mt-8 text-content-muted">نتایج برای «{query}»</p>
          {result.isRefetchError && (
            <RefetchWarning onRetry={() => void result.refetch()} />
          )}{" "}
          {result.data.length === 0 ? (
            <p className="mt-5">محصولی پیدا نشد.</p>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {result.data.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
