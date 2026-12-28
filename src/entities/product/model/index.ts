import { z } from "zod";
export const productSchema = z.object({
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  price: z.number().nonnegative(),
  image: z.string(),
  imageAlt: z.string(),
  stock: z.number().int().nonnegative(),
  categoryIds: z.array(z.string()).optional(),
});
export type Product = z.infer<typeof productSchema>;
