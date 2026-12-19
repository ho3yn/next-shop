import { ProductPage } from "@/views/products";
import { getProduct } from "@/entities/product";
import { getQueryClient } from "@/shared/api/query-client";
import { productQueryKeys } from "@/entities/product";
import { ApiError } from "@/shared/api";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { notFound } from "next/navigation";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const client = getQueryClient();
  try {
    await client.fetchQuery({
      queryKey: productQueryKeys.product(slug),
      queryFn: () => getProduct(slug),
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
  }
  return (
    <HydrationBoundary state={dehydrate(client)}>
      <ProductPage slug={slug} />
    </HydrationBoundary>
  );
}
