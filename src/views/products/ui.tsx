"use client";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/api/query-keys";
import Link from "next/link";
import { ApiError } from "@/shared/api";
import { AsyncState } from "@/shared/ui";
import {
  ProductCard,
  ProductImage,
  ProductPrice,
  getProduct,
  getProducts,
} from "@/entities/product";
import { PurchaseIntent } from "@/features/purchase-intent";
const container = "mx-auto max-w-6xl px-5 py-16 sm:py-24";
export function ProductsPage() {
  const r = useQuery({ queryKey: queryKeys.products, queryFn: getProducts });
  if (r.isPending) return <AsyncState />;
  if (r.error || !r.data)
    return <AsyncState error retry={() => void r.refetch()} />;
  return (
    <div className={container}>
      <p className="text-sm font-bold text-brand">فروشگاه نکست شاپ</p>
      <h1 className="mt-4 text-3xl font-black sm:text-5xl">محصولات</h1>
      <p className="mt-5 max-w-2xl leading-8 text-content-muted">
        انتخاب‌هایی ساده برای همراهی در زندگی روزمره.
      </p>
      {r.data.length ? (
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {r.data.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      ) : (
        <p className="mt-10 text-content-muted">
          در حال حاضر محصولی برای نمایش وجود ندارد.
        </p>
      )}
    </div>
  );
}
export function ProductPage({ slug }: { slug: string }) {
  const r = useQuery({
    queryKey: queryKeys.product(slug),
    queryFn: () => getProduct(slug),
  });
  if (r.isPending) return <AsyncState />;
  if (r.error instanceof ApiError && r.error.status === 404)
    return (
      <div className={container}>
        <h1 className="text-2xl font-bold">محصول پیدا نشد</h1>
        <Link
          href="/products"
          className="mt-5 inline-block text-brand underline"
        >
          بازگشت به محصولات
        </Link>
      </div>
    );
  if (r.error || !r.data)
    return <AsyncState error retry={() => void r.refetch()} />;
  const product = r.data;
  return (
    <div className={container}>
      <Link
        href="/products"
        className="text-sm font-bold text-brand hover:underline"
      >
        ← همه محصولات
      </Link>
      <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:gap-16">
        <ProductImage product={product} priority />
        <section className="flex flex-col items-start justify-center">
          <p className="text-sm font-bold text-brand">محصولات نکست شاپ</p>
          <h1 className="mt-4 text-3xl font-black leading-tight sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-6 leading-9 text-content-muted">
            {product.description}
          </p>
          <div className="mt-8 w-full border-y border-border py-6">
            <ProductPrice price={product.price} />
            <p
              className={`mt-3 text-sm ${product.stock > 0 ? "text-success" : "text-error"}`}
            >
              {product.stock > 0
                ? `موجودی: ${new Intl.NumberFormat("fa-IR").format(product.stock)} عدد`
                : "این محصول ناموجود است."}
            </p>
          </div>
          <div className="mt-6 w-full">
            <PurchaseIntent key={product.slug} stock={product.stock} />
          </div>
        </section>
      </div>
    </div>
  );
}
