"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { useStore } from "zustand";
import { createCartStore, type CartStore, type CartState } from "./store";
const Context = createContext<CartStore | null>(null);
export function CartProvider({ children }: { children: ReactNode }) {
  const ref = useRef<CartStore | null>(null);
  if (!ref.current) ref.current = createCartStore();
  useEffect(() => {
    const store = ref.current!;
    Promise.resolve(store.persist?.rehydrate())
      .catch(() => {})
      .finally(() => store.getState().setReady());
    const sync = (event: StorageEvent) => {
      if (event.key === "next-shop-cart-v1" && event.newValue !== null)
        void store.persist?.rehydrate();
      else if (
        (event.key === "next-shop-cart-v1" || event.key === null) &&
        event.newValue === null
      )
        store.getState().reset();
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  return <Context.Provider value={ref.current}>{children}</Context.Provider>;
}
export function useCart<T>(selector: (state: CartState) => T) {
  const store = useContext(Context);
  if (!store) throw new Error("CartProvider is missing");
  return useStore(store, selector);
}
