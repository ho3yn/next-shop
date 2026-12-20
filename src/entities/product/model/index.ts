import { z } from "zod";
export const productSchema = z.object({
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  price: z.number().nonnegative(),
  image: z.string(),
  imageAlt: z.string(),
  stock: z.number().int().nonnegative(),
});
export type Product = z.infer<typeof productSchema>;
