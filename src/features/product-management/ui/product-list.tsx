"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  adminProductKeys,
  productQueryKeys,
  deleteProduct,
  getManagedProducts,
} from "@/entities/product";
import {
  AsyncState,
  Card,
  Pagination,
  Box,
  Button,
  ButtonLink,
  Heading,
  InternalLink,
  Text,
} from "@/shared/ui";
import { adminKeys } from "@/entities/admin";
import { formatNumber } from "@/shared/lib/format";
export function ProductList({ mobile }: { mobile: string }) {
  const params = useSearchParams();
  const [page, setPage] = useState(1);
  const [success, setSuccess] = useState(false);
  const [target, setTarget] = useState<string | null>(null);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: adminProductKeys.list(mobile, page),
    queryFn: () => getManagedProducts(page),
    retry: false,
  });
  const removed = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      setTarget(null);
      setSuccess(true);
      void client.invalidateQueries({
        queryKey: adminProductKeys.lists(mobile),
      });
      void client.invalidateQueries({ queryKey: productQueryKeys.products });
      void client.invalidateQueries({ queryKey: productQueryKeys.allSearch });
      void client.invalidateQueries({ queryKey: adminKeys.summary(mobile) });
    },
  });
  return (
    <Box>
      <Box className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Heading level={2} className="text-2xl font-bold">
          مدیریت محصولات
        </Heading>
        <ButtonLink href="/dashboard/products/new">ایجاد محصول جدید</ButtonLink>
      </Box>
      {(success || params.get("saved") === "1") && (
        <Text role="status" className="mb-4">
          {success ? "محصول حذف شد." : "محصول ذخیره شد."}
        </Text>
      )}
      {query.isPending ? (
        <AsyncState />
      ) : !query.data ? (
        <AsyncState error retry={() => void query.refetch()} />
      ) : (
        <>
          <Text className="mb-4 text-content-muted">
            {formatNumber(query.data.total)} محصول
          </Text>
          {query.data.items.length === 0 ? (
            <Text>محصولی وجود ندارد.</Text>
          ) : (
            <ul className="grid gap-3">
              {query.data.items.map((product) => (
                <Card
                  as="li"
                  key={product.slug}
                  className="grid gap-3 p-5 sm:grid-cols-2"
                >
                  <Text className="font-bold">{product.name}</Text>
                  <Text>قیمت: {formatNumber(product.price)} تومان</Text>
                  <Text>موجودی: {formatNumber(product.stock)}</Text>
                  <Text>
                    تاریخ ایجاد:{" "}
                    {product.createdAt
                      ? new Date(product.createdAt).toLocaleDateString(
                          "fa-IR",
                          { timeZone: "Asia/Tehran" },
                        )
                      : "نامشخص (داده اولیه)"}
                  </Text>
                  <Box className="flex flex-wrap items-center gap-3">
                    <InternalLink
                      className="font-bold text-brand underline"
                      href={`/dashboard/products/${encodeURIComponent(product.slug)}/edit`}
                    >
                      ویرایش
                    </InternalLink>
                    {target === product.slug ? (
                      <>
                        <Button
                          disabled={removed.isPending}
                          onClick={() => removed.mutate(product.slug)}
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
                          setTarget(product.slug);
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
          {removed.isError && (
            <Text role="alert" className="mt-3 text-error">
              حذف محصول ممکن نشد.
            </Text>
          )}
          <Pagination
            page={query.data.page}
            pages={query.data.pages}
            onPageChange={setPage}
          />
        </>
      )}
    </Box>
  );
}
