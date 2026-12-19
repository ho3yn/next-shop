import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { getQueryClient } from "./query-client";
import type { ReactNode } from "react";
export async function HydrateQuery<T>({
  queryKey,
  queryFn,
  children,
}: {
  queryKey: readonly unknown[];
  queryFn: () => Promise<T>;
  children: ReactNode;
}) {
  const client = getQueryClient();
  await client.prefetchQuery({ queryKey, queryFn });
  return (
    <HydrationBoundary state={dehydrate(client)}>{children}</HydrationBoundary>
  );
}
