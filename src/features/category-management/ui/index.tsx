"use client";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  categoryKey,
  publicProductCategoriesKey,
  deleteCategory,
  getCategories,
  saveCategory,
} from "@/entities/product-category";
import {
  categoryTree,
  type CategoryNode as Category,
} from "@/shared/lib/category-tree";
import { articleQueryKeys, managedArticleKey } from "@/entities/article";
import { ApiError } from "@/shared/api";
import {
  articleCategoryKey,
  getArticleCategories,
  saveArticleCategory,
  deleteArticleCategory,
} from "@/entities/article-category";
import {
  AsyncState,
  Box,
  Button,
  Form,
  Heading,
  Input,
  Label,
  Option,
  Select,
  Text,
} from "@/shared/ui";
export function CategoryManagement({
  mobile,
  kind = "product",
}: {
  mobile: string;
  kind?: "product" | "article";
}) {
  const client = useQueryClient();
  const key =
    kind === "article" ? articleCategoryKey(mobile) : categoryKey(mobile);
  const query = useQuery({
    queryKey: key,
    queryFn: kind === "article" ? getArticleCategories : getCategories,
    retry: false,
  });
  const [editing, setEditing] = useState<Category | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [success, setSuccess] = useState("");
  const refresh = () => {
    void client.invalidateQueries({ queryKey: key });
    if (kind === "article")
      void client.invalidateQueries({
        queryKey: managedArticleKey(mobile),
      });
    void client.invalidateQueries({
      queryKey:
        kind === "article"
          ? articleQueryKeys.articles
          : publicProductCategoriesKey,
    });
  };
  const removed = useMutation({
    mutationFn: kind === "article" ? deleteArticleCategory : deleteCategory,
    onSuccess: () => {
      setTarget(null);
      setSuccess("دسته حذف شد.");
      refresh();
    },
  });
  if (query.isPending) return <AsyncState />;
  if (!query.data)
    return <AsyncState error retry={() => void query.refetch()} />;
  const options = categoryTree(query.data);
  return (
    <Box className="grid gap-8">
      <Heading level={2} className="text-2xl font-bold">
        {kind === "article" ? "دسته‌بندی مقالات" : "دسته‌بندی محصولات"}
      </Heading>
      <CategoryForm
        key={editing?.id ?? "new"}
        editing={editing}
        options={options}
        save={kind === "article" ? saveArticleCategory : saveCategory}
        onSaved={() => {
          setEditing(null);
          setSuccess("دسته ذخیره شد.");
          refresh();
        }}
        onCancel={() => setEditing(null)}
      />
      {success && <Text role="status">{success}</Text>}
      <Text>
        حذف دسته‌ای که زیرشاخه یا محصول دارد ممکن نیست؛ ابتدا زیرشاخه‌ها را
        جابه‌جا یا حذف کنید و دسته را از{" "}
        {kind === "article" ? "مقالات" : "محصولات"} بردارید.
      </Text>
      <section>
        <Heading level={3} className="mb-4 text-xl font-bold">
          فهرست دسته‌ها
        </Heading>
        {options.length === 0 ? (
          <Text>دسته‌ای وجود ندارد.</Text>
        ) : (
          <ul className="grid gap-3">
            {options.map(({ category, depth }) => (
              <li
                key={category.id}
                className="rounded-card border border-border bg-surface p-4"
              >
                <Box className="flex flex-wrap items-center justify-between gap-3">
                  <Box>
                    <Text className="font-bold">
                      {"— ".repeat(depth)}
                      {category.name}
                    </Text>
                    <Text dir="ltr" className="mt-2 text-sm text-content-muted">
                      {category.id}
                    </Text>
                  </Box>
                  <Box className="flex gap-2">
                    <Button
                      variant="ghost"
                      onClick={() => setEditing(category)}
                    >
                      ویرایش
                    </Button>
                    {target === category.id ? (
                      <>
                        <Button
                          disabled={removed.isPending}
                          onClick={() => removed.mutate(category.id)}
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
                          removed.reset();
                          setTarget(category.id);
                        }}
                      >
                        حذف
                      </Button>
                    )}
                  </Box>
                </Box>
              </li>
            ))}
          </ul>
        )}
        {removed.isError && (
          <Text role="alert" className="mt-3 text-error">
            {removed.error instanceof ApiError && removed.error.status === 409
              ? `ابتدا زیرشاخه‌ها و ${kind === "article" ? "مقالات" : "محصولات"} این دسته را تعیین تکلیف کنید.`
              : "حذف دسته ممکن نشد."}
          </Text>
        )}
      </section>
    </Box>
  );
}
function CategoryForm({
  editing,
  options,
  onSaved,
  onCancel,
  save,
}: {
  editing: Category | null;
  options: { category: Category; depth: number }[];
  onSaved: () => void;
  onCancel: () => void;
  save: typeof saveCategory;
}) {
  const [name, setName] = useState(editing?.name ?? "");
  const [parentId, setParentId] = useState(editing?.parentId ?? "");
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: onSaved,
  });
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    mutation.mutate({
      ...(editing ? { id: editing.id } : {}),
      name: name.trim(),
      parentId: parentId || null,
    });
  }
  return (
    <Form
      onSubmit={submit}
      className="grid gap-4 rounded-card border border-border bg-surface p-5"
    >
      <Heading level={3} className="text-xl font-bold">
        {editing ? "ویرایش دسته" : "ساخت دسته جدید"}
      </Heading>
      <Box className="grid gap-2">
        <Label htmlFor="category-name">نام دسته</Label>
        <Input
          id="category-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          minLength={2}
          maxLength={100}
          required
        />
      </Box>
      <Box className="grid gap-2">
        <Label htmlFor="category-parent">دسته والد</Label>
        <Select
          id="category-parent"
          value={parentId}
          onChange={(e) => setParentId(e.target.value)}
        >
          <Option value="">بدون والد</Option>
          {options
            .filter((o) => {
              let current: Category | undefined = o.category;
              while (current) {
                if (current.id === editing?.id) return false;
                const parentId: string | null = current.parentId;
                current = parentId
                  ? options.find((item) => item.category.id === parentId)
                      ?.category
                  : undefined;
              }
              return true;
            })
            .map(({ category, depth }) => (
              <Option key={category.id} value={category.id}>
                {"— ".repeat(depth)}
                {category.name}
              </Option>
            ))}
        </Select>
      </Box>
      <Box className="flex gap-3">
        <Button type="submit" disabled={mutation.isPending}>
          {editing ? "ذخیره تغییرات" : "ایجاد دسته جدید"}
        </Button>
        {editing && (
          <Button variant="ghost" onClick={onCancel}>
            انصراف
          </Button>
        )}
      </Box>
      {mutation.isError && (
        <Text role="alert" className="text-error">
          داده نامعتبر است؛ والد نمی‌تواند زیرشاخه همین دسته باشد.
        </Text>
      )}
    </Form>
  );
}
