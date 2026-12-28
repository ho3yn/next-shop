"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { useStore } from "zustand";
import { useQueryClient } from "@tanstack/react-query";
import { clearPrivateCache } from "./private-cache";
import {
  createSessionStore,
  type SessionStore,
  type SessionState,
} from "./store";
const Context = createContext<SessionStore | null>(null);
export function SessionProvider({ children }: { children: ReactNode }) {
  const store = useRef<SessionStore | null>(null);
  if (!store.current) store.current = createSessionStore();
  const client = useQueryClient();
  useEffect(() => {
    const current = store.current!;
    const signalKey = "next-shop-session-change";
    const unsubscribe = current.subscribe((next, previous) => {
      if (next.user?.mobile === previous.user?.mobile) return;
      clearPrivateCache(client);
      try {
        localStorage.setItem(signalKey, crypto.randomUUID());
      } catch {}
    });
    const refresh = () => current.getState().recheck();
    const onStorage = (event: StorageEvent) => {
      if (event.key === signalKey) {
        current.getState().begin();
        void refresh();
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        current.getState().begin();
        void refresh();
      }
    };
    const onExpired = () => {
      current.getState().begin();
      void refresh();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("shop-session-check", onExpired);
    document.addEventListener("visibilitychange", onVisible);
    void refresh();
    return () => {
      unsubscribe();
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("shop-session-check", onExpired);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [client]);
  return <Context.Provider value={store.current}>{children}</Context.Provider>;
}
export function useSession<T>(selector: (state: SessionState) => T) {
  const store = useContext(Context);
  if (!store) throw new Error("SessionProvider is missing");
  return useStore(store, selector);
}
