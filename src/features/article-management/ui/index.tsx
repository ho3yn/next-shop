"use client";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import {
  articleQueryKeys,
  getManagedArticle,
  getManagedArticles,
  managedArticleKey,
  saveArticle,
  deleteArticle,
  type ArticleInput,
  type ManagedArticle,
} from "@/entities/article";
import {
  articleCategoryKey,
  getArticleCategories,
} from "@/entities/article-category";
import { slugFromTitle } from "@/shared/lib/slug.mjs";
import { ApiError } from "@/shared/api";
import {
  CategoryCheckboxGroup,
  Card,
  AsyncState,
  Box,
  Button,
  ButtonLink,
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

export function ArticleList({ mobile }: { mobile: string }) {
  const client = useQueryClient();
  const search = useSearchParams();
  const [target, setTarget] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const query = useQuery({
    queryKey: managedArticleKey(mobile),
    queryFn: getManagedArticles,
    retry: false,
  });
  const remove = useMutation({
    mutationFn: deleteArticle,
    onSuccess: () => {
      setTarget(null);
      setSuccess(true);
      void client.invalidateQueries({ queryKey: managedArticleKey(mobile) });
      void client.invalidateQueries({ queryKey: articleQueryKeys.articles });
    },
  });
  if (query.isPending) return <AsyncState />;
  if (!query.data)
    return <AsyncState error retry={() => void query.refetch()} />;
  return (
    <Box>
      <Box className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Heading level={2} className="text-2xl font-bold">
          مدیریت مقالات
        </Heading>
        <ButtonLink href="/dashboard/articles/new">ایجاد مقاله جدید</ButtonLink>
      </Box>
      {(success || search.get("saved") === "1") && (
        <Text role="status">
          {success ? "مقاله حذف شد." : "مقاله ذخیره شد."}
        </Text>
      )}
      {!query.data.length ? (
        <Text>مقاله‌ای وجود ندارد.</Text>
      ) : (
        <ul className="grid gap-3">
          {query.data.map((article) => (
            <Card as="li" key={article.slug} className="grid gap-3 p-5">
              <Text className="font-bold">{article.title}</Text>
              <Text>
                تاریخ ایجاد:{" "}
                {article.createdAt
                  ? new Date(article.createdAt).toLocaleDateString("fa-IR", {
                      timeZone: "Asia/Tehran",
                    })
                  : "نامشخص (داده اولیه)"}
              </Text>
              <Box className="flex gap-3">
                <InternalLink
                  className="text-brand underline"
                  href={`/dashboard/articles/${encodeURIComponent(article.slug)}/edit`}
                >
                  ویرایش
                </InternalLink>
                {target === article.slug ? (
                  <>
                    <Button
                      disabled={remove.isPending}
                      onClick={() => remove.mutate(article.slug)}
                    >
                      تأیید حذف
                    </Button>
                    <Button variant="ghost" onClick={() => setTarget(null)}>
                      انصراف
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="ghost"
                    onClick={() => {
                      remove.reset();
                      setTarget(article.slug);
                    }}
                  >
                    حذف
                  </Button>
                )}
              </Box>
            </Card>
          ))}
        </ul>
      )}
      {remove.isError && (
        <Text role="alert" className="text-error">
          حذف مقاله ممکن نشد.
        </Text>
      )}
    </Box>
  );
}
export function ArticleEditor({
  mobile,
  slug,
}: {
  mobile: string;
  slug?: string;
}) {
  const categories = useQuery({
    queryKey: articleCategoryKey(mobile),
    queryFn: getArticleCategories,
    retry: false,
  });
  const article = useQuery({
    queryKey: [...managedArticleKey(mobile), slug],
    queryFn: () => getManagedArticle(slug!),
    enabled: !!slug,
    retry: false,
  });
  if (categories.isPending || (slug && article.isPending))
    return <AsyncState />;
  if (!categories.data || (slug && !article.data))
    return (
      <AsyncState
        error
        retry={() => {
          void categories.refetch();
          if (slug) void article.refetch();
        }}
      />
    );
  return (
    <EditorForm
      mobile={mobile}
      initial={article.data}
      categories={categories.data}
    />
  );
}
function EditorForm({
  mobile,
  initial,
  categories,
}: {
  mobile: string;
  initial?: ManagedArticle;
  categories: Awaited<ReturnType<typeof getArticleCategories>>;
}) {
  const router = useRouter(),
    client = useQueryClient();
  const [success, setSuccess] = useState(false);
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugError, setSlugError] = useState(false);
  const mutation = useMutation({
    mutationFn: (input: ArticleInput) => saveArticle(input, !!initial),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: managedArticleKey(mobile) });
      void client.invalidateQueries({ queryKey: articleQueryKeys.articles });
      setSuccess(true);
      if (!initial) router.push("/dashboard/articles?saved=1");
    },
  });
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!slug || slug.length > 150) {
      setSlugError(true);
      return;
    }
    setSlugError(false);
    const f = new FormData(event.currentTarget);
    setSuccess(false);
    mutation.mutate({
      slug: String(f.get("slug") ?? "").trim(),
      title: String(f.get("title") ?? "").trim(),
      text: String(f.get("text") ?? "").trim(),
      image: String(f.get("image") ?? ""),
      categoryIds: f.getAll("categories").map(String),
    });
  }
  return (
    <Box>
      <Heading level={2} className="mb-6 text-2xl font-bold">
        {initial ? "ویرایش مقاله" : "ایجاد مقاله جدید"}
      </Heading>
      <Form
        onSubmit={submit}
        className="grid max-w-3xl gap-5 rounded-card border border-border bg-surface p-6"
      >
        <Box className="grid gap-2">
          <Label htmlFor="article-title">تیتر</Label>
          <Input
            id="article-title"
            name="title"
            defaultValue={initial?.title}
            onChange={(event) => {
              if (!initial) setSlug(slugFromTitle(event.target.value));
            }}
            minLength={2}
            maxLength={150}
            required
          />
        </Box>
        <Box className="grid gap-2">
          <Label htmlFor="article-slug">شناسه نشانی (ساخته‌شده از تیتر)</Label>
          <Input
            id="article-slug"
            name="slug"
            value={slug}
            readOnly
            maxLength={150}
            required
          />
          {initial && <Text>شناسه نشانی پس از ایجاد قابل تغییر نیست.</Text>}
          {slugError && (
            <Text role="alert" className="text-error">
              تیتر باید شناسه‌ای شامل حرف یا عدد و حداکثر ۱۵۰ نویسه ایجاد کند.
            </Text>
          )}
        </Box>
        <Box className="grid gap-2">
          <Label htmlFor="article-text">متن مقاله</Label>
          <Textarea
            id="article-text"
            name="text"
            defaultValue={initial?.paragraphs.join("\n\n")}
            minLength={5}
            maxLength={10000}
            rows={10}
            required
          />
        </Box>
        <Box className="grid gap-2">
          <Label htmlFor="article-image">تصویر نمونه</Label>
          <Select
            id="article-image"
            name="image"
            defaultValue={initial?.image ?? "/images/products/moto-oil.svg"}
          >
            {["oil", "filter", "air", "gloves", "brakes", "chain"].map(
              (image) => (
                <Option
                  key={image}
                  value={`/images/products/moto-${image}.svg`}
                >
                  {image}
                </Option>
              ),
            )}
          </Select>
          <Text className="text-sm text-content-muted">
            تصویر از میان تصاویر نمونه پروژه انتخاب می‌شود.
          </Text>
        </Box>
        <CategoryCheckboxGroup
          categories={categories}
          selected={initial?.categoryIds}
        />
        {success && <Text role="status">مقاله ذخیره شد.</Text>}
        {mutation.isError && (
          <Text role="alert" className="text-error">
            {mutation.error instanceof ApiError && mutation.error.status === 409
              ? "این شناسه از قبل وجود دارد."
              : "ذخیره مقاله ممکن نشد؛ اطلاعات را بررسی کنید."}
          </Text>
        )}
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "در حال ذخیره..." : "ذخیره مقاله"}
        </Button>
        <InternalLink
          href="/dashboard/articles"
          className="text-brand underline"
        >
          بازگشت به مقالات
        </InternalLink>
      </Form>
    </Box>
  );
}
