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
  reset: () => void;
  add: (slug: string, stock: number) => boolean;
  setQuantity: (slug: string, quantity: number, stock: number) => void;
  remove: (slug: string) => void;
  paidOrders: string[];
  completeOrder: (id: string, items: CartItem[]) => void;
};
export const createCartStore = () =>
  createStore<CartState>()(
    persist(
      (set, get) => ({
        items: [],
        ready: false,
        paidOrders: [],
        completeOrder: (id, purchased) => {
          if (get().paidOrders.includes(id)) return;
          set({
            paidOrders: [...get().paidOrders, id].slice(-100),
            items: get().items.flatMap((item) => {
              const quantity =
                item.quantity -
                (purchased.find((line) => line.slug === item.slug)?.quantity ??
                  0);
              return quantity > 0 ? [{ ...item, quantity }] : [];
            }),
          });
        },
        setReady: () => set({ ready: true }),
        reset: () => set({ items: [], paidOrders: [] }),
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
        partialize: (state) => ({
          items: state.items,
          paidOrders: state.paidOrders,
        }),
        skipHydration: true,
        merge: (persisted, current) => {
          const parsed = z
            .object({
              items: z.array(itemSchema).max(100),
              paidOrders: z.array(z.string().uuid()).max(100).default([]),
            })
            .safeParse(persisted);
          if (
            !parsed.success ||
            new Set(parsed.data.items.map((i) => i.slug)).size !==
              parsed.data.items.length
          )
            return current;
          return {
            ...current,
            items: parsed.data.items,
            paidOrders: parsed.data.paidOrders,
          };
        },
      },
    ),
  );
export type CartStore = ReturnType<typeof createCartStore>;
export type { CartState };
