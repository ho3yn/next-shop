import {
  Card,
  Box,
  Heading,
  Image,
  InlineText,
  InternalLink,
  Text,
} from "@/shared/ui";

import type { Product } from "../model";
export function ProductPrice({ price }: { price: number }) {
  return (
    <Text className="font-bold text-content">
      {new Intl.NumberFormat("fa-IR").format(price)}{" "}
      <InlineText className="text-sm font-normal text-content-muted">
        تومان
      </InlineText>
    </Text>
  );
}
export function ProductImage({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  return (
    <Box className="relative aspect-square overflow-hidden rounded-card bg-surface-muted">
      <Image
        src={product.image}
        alt={product.imageAlt}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        priority={priority}
        className="object-cover"
      />
    </Box>
  );
}
export function ProductCard({ product }: { product: Product }) {
  return (
    <Card
      as="article"
      className="flex h-full flex-col overflow-hidden p-4 shadow-card"
    >
      <InternalLink
        href={`/products/${encodeURIComponent(product.slug)}`}
        aria-label={`مشاهده محصول ${product.name}`}
      >
        <ProductImage product={product} />
      </InternalLink>
      <Box className="flex flex-1 flex-col gap-3 px-1 pb-1 pt-5">
        <Heading level={2} className="text-lg font-bold">
          <InternalLink
            className="hover:text-brand focus-visible:outline-2 focus-visible:outline-focus"
            href={`/products/${encodeURIComponent(product.slug)}`}
          >
            {product.name}
          </InternalLink>
        </Heading>
        <Text className="flex-1 text-sm leading-7 text-content-muted">
          {product.description}
        </Text>
        <Box className="flex flex-wrap items-end justify-between gap-3">
          <ProductPrice price={product.price} />
          <InlineText
            className={`text-sm ${product.stock > 0 ? "text-success" : "text-error"}`}
          >
            {product.stock > 0
              ? `موجودی: ${new Intl.NumberFormat("fa-IR").format(product.stock)} عدد`
              : "ناموجود"}
          </InlineText>
        </Box>
      </Box>
    </Card>
  );
}
