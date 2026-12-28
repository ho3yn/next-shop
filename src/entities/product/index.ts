export { getProduct, getProducts, searchProducts } from "./api";
export { ProductCard, ProductImage, ProductPrice } from "./ui";
export type { Product } from "./model";

export { productQueryKeys } from "./api/query-keys";

export {
  adminProductKeys,
  getManagedProducts,
  getManagedProduct,
  saveProduct,
  deleteProduct,
} from "./api/admin";
export type { ManagedProduct, ProductInput } from "./api/admin";
