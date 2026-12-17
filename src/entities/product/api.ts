import { request } from "@/shared/api";
import type { Product } from "./model";
export const getProducts = () => request<Product[]>("/api/mock/products");
export const getProduct = (slug: string) =>
  request<Product>(`/api/mock/products/${encodeURIComponent(slug)}`);
