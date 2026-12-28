"use client";
import { useState, type FormEvent } from "react";
import { slugFromTitle } from "@/shared/lib/slug.mjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  adminProductKeys,
  productQueryKeys,
  getManagedProduct,
  saveProduct,
  type ProductInput,
  type ManagedProduct,
} from "@/entities/product";
import {
  categoryKey,
  getCategories,
  type Category,
} from "@/entities/product-category";
import { adminKeys } from "@/entities/admin";
import { ApiError } from "@/shared/api";
import {
  CategoryCheckboxGroup,
  AsyncState,
  Box,
  Button,
  Form,
  Heading,
  Input,
  InternalLink,
  Label,
  Option,
  Select,
  Text,
  Textarea,
} from "@/shared/ui";
const images = [
  { id: "oil", label: "روغن" },
  { id: "filter", label: "فیلتر روغن" },
  { id: "air", label: "فیلتر هوا" },
  { id: "gloves", label: "دستکش" },
  { id: "brakes", label: "لنت" },
  { id: "chain", label: "زنجیر" },
];
export function ProductEditor({
  mobile,
  slug,
}: {
  mobile: string;
  slug?: string;
}) {
  const categories = useQuery({
    queryKey: categoryKey(mobile),
    queryFn: getCategories,
    retry: false,
  });
  const product = useQuery({
    queryKey: adminProductKeys.detail(mobile, slug ?? ""),
    queryFn: () => getManagedProduct(slug!),
    enabled: !!slug,
    retry: false,
  });
  if (categories.isPending || (slug && product.isPending))
    return <AsyncState />;
  if (!categories.data || (slug && !product.data))
    return (
      <AsyncState
        error
        retry={() => {
          void categories.refetch();
          if (slug) void product.refetch();
        }}
      />
    );
  return (
    <ProductForm
      key={slug ?? "new"}
      mobile={mobile}
      initial={product.data}
      categories={categories.data}
    />
  );
}
function ProductForm({
  mobile,
  initial,
  categories,
}: {
  mobile: string;
  initial?: ManagedProduct;
  categories: Category[];
}) {
  const router = useRouter();
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugError, setSlugError] = useState(false);
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: (input: ProductInput) => saveProduct(input, !!initial),
    onSuccess: () => {
      void client.invalidateQueries({
        queryKey: adminProductKeys.lists(mobile),
      });
      if (initial)
        void client.invalidateQueries({
          queryKey: adminProductKeys.detail(mobile, initial.slug),
        });
      void client.invalidateQueries({ queryKey: productQueryKeys.products });
      void client.invalidateQueries({ queryKey: productQueryKeys.allSearch });
      void client.invalidateQueries({ queryKey: adminKeys.summary(mobile) });
      router.push("/dashboard/products?saved=1");
    },
  });
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!slug || slug.length > 150) {
      setSlugError(true);
      return;
    }
    setSlugError(false);
    const f = new FormData(e.currentTarget);
    mutation.mutate({
      slug: String(f.get("slug") ?? "").trim(),
      name: String(f.get("name") ?? "").trim(),
      description: String(f.get("description") ?? "").trim(),
      price: Number(f.get("price")),
      stock: Number(f.get("stock")),
      image: String(f.get("image") ?? ""),
      imageAlt: String(f.get("imageAlt") ?? "").trim(),
      categoryIds: f.getAll("categories").map(String),
    });
  }
  return (
    <Box>
      <Heading level={2} className="mb-6 text-2xl font-bold">
        {initial ? "ویرایش محصول" : "ایجاد محصول جدید"}
      </Heading>
      <Form
        onSubmit={submit}
        className="grid max-w-3xl gap-5 rounded-card border border-border bg-surface p-6"
      >
        <Box className="grid gap-2">
          <Label htmlFor="product-name">نام محصول</Label>
          <Input
            id="product-name"
            name="name"
            defaultValue={initial?.name}
            onChange={(event) => {
              if (!initial) setSlug(slugFromTitle(event.target.value));
            }}
            minLength={2}
            maxLength={150}
            required
          />
          {slugError && (
            <Text role="alert" className="text-error">
              نام باید شناسه‌ای شامل حرف یا عدد و حداکثر ۱۵۰ نویسه ایجاد کند.
            </Text>
          )}
        </Box>
        <Box className="grid gap-2">
          <Label htmlFor="product-slug">
            شناسه نشانی (ساخته‌شده از نام محصول)
          </Label>
          <Input
            id="product-slug"
            name="slug"
            value={slug}
            readOnly
            maxLength={150}
            required
          />
        </Box>
        {initial && (
          <Text className="text-sm text-content-muted">
            شناسه نشانی محصول پس از ایجاد قابل تغییر نیست.
          </Text>
        )}
        <Box className="grid gap-2">
          <Label htmlFor="product-description">توضیحات</Label>
          <Textarea
            id="product-description"
            name="description"
            defaultValue={initial?.description}
            minLength={5}
            maxLength={2000}
            rows={4}
            required
          />
        </Box>
        <Box className="grid gap-4 sm:grid-cols-2">
          <Box className="grid gap-2">
            <Label htmlFor="product-price">قیمت (تومان)</Label>
            <Input
              id="product-price"
              name="price"
              type="number"
              min="0"
              max="9007199254740991"
              step="1"
              defaultValue={initial?.price}
              required
            />
          </Box>
          <Box className="grid gap-2">
            <Label htmlFor="product-stock">موجودی</Label>
            <Input
              id="product-stock"
              name="stock"
              type="number"
              min="0"
              max="999999"
              step="1"
              defaultValue={initial?.stock}
              required
            />
          </Box>
        </Box>
        <Box className="grid gap-2">
          <Label htmlFor="product-image">تصویر نمونه</Label>
          <Select
            id="product-image"
            name="image"
            defaultValue={initial?.image ?? "/images/products/moto-oil.svg"}
          >
            {images.map((image) => (
              <Option
                key={image.id}
                value={`/images/products/moto-${image.id}.svg`}
              >
                {image.label}
              </Option>
            ))}
          </Select>
          <Text className="text-sm text-content-muted">
            در این نسخه از تصاویر نمونه پروژه استفاده می‌شود.
          </Text>
        </Box>
        <Box className="grid gap-2">
          <Label htmlFor="product-alt">متن جایگزین تصویر</Label>
          <Input
            id="product-alt"
            name="imageAlt"
            minLength={2}
            maxLength={150}
            defaultValue={initial?.imageAlt}
            required
          />
        </Box>
        <CategoryCheckboxGroup
          categories={categories}
          selected={initial?.categoryIds}
        />
        {mutation.isError && (
          <Text role="alert" className="text-error">
            {mutation.error instanceof ApiError && mutation.error.status === 409
              ? "این شناسه از قبل وجود دارد."
              : "ذخیره محصول ممکن نشد؛ اطلاعات را بررسی کنید."}
          </Text>
        )}
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "در حال ذخیره..." : "ذخیره محصول"}
        </Button>
        <InternalLink
          href="/dashboard/products"
          className="text-brand underline"
        >
          بازگشت به محصولات
        </InternalLink>
      </Form>
    </Box>
  );
}
