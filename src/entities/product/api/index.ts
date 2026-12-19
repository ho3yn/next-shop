import { request } from "@/shared/api";
import type { Product } from "../model";
export const getProducts = () => request<Product[]>("/api/products");
export const getProduct = (slug: string) =>
  request<Product>(`/api/products/${encodeURIComponent(slug)}`);
