"use client";
import { Box, Heading, InternalLink, Section, Text } from "@/shared/ui";
import { useQuery } from "@tanstack/react-query";
import { productQueryKeys } from "@/entities/product";

import { ApiError } from "@/shared/api";
import { AsyncState, RefetchWarning } from "@/shared/ui";
import {
  ProductCard,
  ProductImage,
  ProductPrice,
  getProduct,
  getProducts,
} from "@/entities/product";
import { PurchaseIntent } from "@/features/purchase-intent";
import {
  getPublicProductCategories,
  publicProductCategoriesKey,
} from "@/entities/product-category";
const container = "mx-auto max-w-6xl px-5 py-16 sm:py-24";
export function ProductsPage() {
  const r = useQuery({
    queryKey: productQueryKeys.products,
    queryFn: getProducts,
  });
  if (r.isPending) return <AsyncState />;
  if (!r.data) return <AsyncState error retry={() => void r.refetch()} />;
  return (
    <Box className={container}>
      {r.isRefetchError && <RefetchWarning onRetry={() => void r.refetch()} />}
      <Text className="text-sm font-bold text-brand">فروشگاه موتو پارت</Text>
      <Heading level={1} className="mt-4 text-3xl font-black sm:text-5xl">
        محصولات
      </Heading>
      <Text className="mt-5 max-w-2xl leading-8 text-content-muted">
        قطعات و لوازم عمومی برای نگهداری و موتورسواری.
      </Text>
      {r.data.length ? (
        <Box className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {r.data.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </Box>
      ) : (
        <Text className="mt-10 text-content-muted">
          در حال حاضر محصولی برای نمایش وجود ندارد.
        </Text>
      )}
    </Box>
  );
}
export function ProductPage({ slug }: { slug: string }) {
  const categories = useQuery({
    queryKey: publicProductCategoriesKey,
    queryFn: getPublicProductCategories,
  });
  const r = useQuery({
    queryKey: productQueryKeys.product(slug),
    queryFn: () => getProduct(slug),
  });
  if (r.isPending) return <AsyncState />;
  if (!r.data && r.error instanceof ApiError && r.error.status === 404)
    return (
      <Box className={container}>
        <Heading level={1} className="text-2xl font-bold">
          محصول پیدا نشد
        </Heading>
        <InternalLink
          href="/products"
          className="mt-5 inline-block text-brand underline"
        >
          بازگشت به محصولات
        </InternalLink>
      </Box>
    );
  if (!r.data) return <AsyncState error retry={() => void r.refetch()} />;
  const product = r.data;
  return (
    <Box className={container}>
      {r.isRefetchError && <RefetchWarning onRetry={() => void r.refetch()} />}
      <InternalLink
        href="/products"
        className="text-sm font-bold text-brand hover:underline"
      >
        ← همه محصولات
      </InternalLink>
      <Box className="mt-8 grid gap-8 lg:grid-cols-2 lg:gap-16">
        <ProductImage product={product} priority />
        <Section className="flex flex-col items-start justify-center">
          <Text className="text-sm font-bold text-brand">
            محصولات موتو پارت
          </Text>
          <Heading
            level={1}
            className="mt-4 text-3xl font-black leading-tight sm:text-4xl"
          >
            {product.name}
          </Heading>
          <Text className="mt-6 leading-9 text-content-muted">
            {product.description}
          </Text>
          {categories.data && (
            <Text className="mt-4 text-sm text-content-muted">
              دسته‌بندی:{" "}
              {categories.data
                .filter((category) =>
                  product.categoryIds?.includes(category.id),
                )
                .map((category) => category.name)
                .join("، ") || "بدون دسته‌بندی"}
            </Text>
          )}
          {categories.isError && (
            <Text role="alert" className="mt-4 text-sm text-error">
              دریافت دسته‌بندی‌ها ممکن نشد.
            </Text>
          )}
          <Box className="mt-8 w-full border-y border-border py-6">
            <ProductPrice price={product.price} />
            <Text
              className={`mt-3 text-sm ${product.stock > 0 ? "text-success" : "text-error"}`}
            >
              {product.stock > 0
                ? `موجودی: ${new Intl.NumberFormat("fa-IR").format(product.stock)} عدد`
                : "این محصول ناموجود است."}
            </Text>
          </Box>
          <Box className="mt-6 w-full">
            <PurchaseIntent
              key={product.slug}
              slug={product.slug}
              stock={product.stock}
            />
          </Box>
        </Section>
      </Box>
    </Box>
  );
}
