import { createStore } from "zustand/vanilla";
import { persist, createJSONStorage } from "zustand/middleware";
import { z } from "zod";
const itemSchema = z.object({
  slug: z.string().min(1),
  quantity: z.number().int().min(1).max(999),
});
export type CartItem = z.infer<typeof itemSchema>;
type CartState = {
  items: CartItem[];
  ready: boolean;
  setReady: () => void;
  add: (slug: string, stock: number) => boolean;
  setQuantity: (slug: string, quantity: number, stock: number) => void;
  remove: (slug: string) => void;
};
export const createCartStore = () =>
  createStore<CartState>()(
    persist(
      (set, get) => ({
        items: [],
        ready: false,
        setReady: () => set({ ready: true }),
        add: (slug, stock) => {
          const items = get().items;
          const found = items.find((i) => i.slug === slug);
          if (
            !slug ||
            !Number.isInteger(stock) ||
            stock < 1 ||
            (found?.quantity ?? 0) >= Math.min(stock, 999) ||
            (!found && items.length >= 100)
          )
            return false;
          set({
            items: found
              ? items.map((i) =>
                  i.slug === slug ? { ...i, quantity: i.quantity + 1 } : i,
                )
              : [...items, { slug, quantity: 1 }],
          });
          return true;
        },
        setQuantity: (slug, quantity, stock) => {
          if (
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > Math.min(stock, 999)
          )
            return;
          set({
            items: get().items.map((i) =>
              i.slug === slug ? { ...i, quantity } : i,
            ),
          });
        },
        remove: (slug) =>
          set({ items: get().items.filter((i) => i.slug !== slug) }),
      }),
      {
        name: "next-shop-cart-v1",
        storage: createJSONStorage(() => localStorage),
        partialize: (state) => ({ items: state.items }),
        skipHydration: true,
        merge: (persisted, current) => {
          const parsed = z
            .object({ items: z.array(itemSchema).max(100) })
            .safeParse(persisted);
          if (
            !parsed.success ||
            new Set(parsed.data.items.map((i) => i.slug)).size !==
              parsed.data.items.length
          )
            return current;
          return { ...current, items: parsed.data.items };
        },
      },
    ),
  );
export type CartStore = ReturnType<typeof createCartStore>;
export type { CartState };
