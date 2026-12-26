import { createStore } from "zustand/vanilla";
export type SessionUser = { mobile: string };
export type SessionState = {
  user: SessionUser | null;
  status: "loading" | "ready" | "error";
  login: (user: SessionUser) => void;
  logout: () => void;
  restore: (user: SessionUser | null) => void;
  fail: () => void;
  begin: () => void;
};
export const createSessionStore = () =>
  createStore<SessionState>()((set) => ({
    user: null,
    status: "loading",
    begin: () => set({ status: "loading" }),
    login: (user) => set({ user, status: "ready" }),
    logout: () => set({ user: null, status: "ready" }),
    restore: (user) =>
      set((state) =>
        state.status === "loading" ? { user, status: "ready" } : state,
      ),
    fail: () =>
      set((state) =>
        state.status === "loading" ? { status: "error" } : state,
      ),
  }));
export type SessionStore = ReturnType<typeof createSessionStore>;
