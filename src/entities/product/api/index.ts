import { z } from "zod";
import { request } from "@/shared/api";
import { productSchema } from "../model";
export const getProducts = () =>
  request("/api/products", z.array(productSchema));
export const getProduct = (slug: string) =>
  request(`/api/products/${encodeURIComponent(slug)}`, productSchema);

export const searchProducts = (query: string, signal?: AbortSignal) =>
  request(
    `/api/products/search?${new URLSearchParams({ q: query })}`,
    z.array(productSchema),
    { signal },
  );
