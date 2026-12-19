"use client";
import { createContext, useContext, useRef, type ReactNode } from "react";
import { useStore } from "zustand";
import {
  createAuthModalStore,
  type AuthModalStore,
  type AuthModalState,
} from "./store";
const Context = createContext<AuthModalStore | null>(null);
export function AuthModalProvider({ children }: { children: ReactNode }) {
  const store = useRef<AuthModalStore | null>(null);
  if (!store.current) store.current = createAuthModalStore();
  return <Context.Provider value={store.current}>{children}</Context.Provider>;
}
export function useAuthModal<T>(selector: (state: AuthModalState) => T) {
  const store = useContext(Context);
  if (!store) throw new Error("AuthModalProvider is missing");
  return useStore(store, selector);
}
