"use client";
import { createContext, useContext, useRef, type ReactNode } from "react";
import { useStore } from "zustand";
import {
  createSessionStore,
  type SessionStore,
  type SessionState,
} from "./store";
const Context = createContext<SessionStore | null>(null);
export function SessionProvider({ children }: { children: ReactNode }) {
  const store = useRef<SessionStore | null>(null);
  if (!store.current) store.current = createSessionStore();
  return <Context.Provider value={store.current}>{children}</Context.Provider>;
}
export function useSession<T>(selector: (state: SessionState) => T) {
  const store = useContext(Context);
  if (!store) throw new Error("SessionProvider is missing");
  return useStore(store, selector);
}
