import { ProductsPage } from "@/views/products";
import { getProducts } from "@/entities/product";
import { HydrateQuery } from "@/shared/api/hydrate";
import { productQueryKeys } from "@/entities/product";
export default function Page() {
  return (
    <HydrateQuery queryKey={productQueryKeys.products} queryFn={getProducts}>
      <ProductsPage />
    </HydrateQuery>
  );
}
