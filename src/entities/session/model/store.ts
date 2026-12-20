import { createStore } from "zustand/vanilla";
export type SessionUser = { mobile: string };
export type SessionState = {
  user: SessionUser | null;
  login: (user: SessionUser) => void;
  logout: () => void;
};
export const createSessionStore = () =>
  createStore<SessionState>()((set) => ({
    user: null,
    login: (user) => set({ user }),
    logout: () => set({ user: null }),
  }));
export type SessionStore = ReturnType<typeof createSessionStore>;
