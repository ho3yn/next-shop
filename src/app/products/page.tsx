import { ProductsPage } from "@/views/products";
import { getProducts } from "@/entities/product";
import { HydrateQuery } from "@/shared/api/hydrate";
import { queryKeys } from "@/shared/api/query-keys";
export default function Page() {
  return (
    <HydrateQuery queryKey={queryKeys.products} queryFn={getProducts}>
      <ProductsPage />
    </HydrateQuery>
  );
}
