import { createStore } from "zustand/vanilla";
import { getSession } from "../api";
export type SessionUser = { mobile: string };
export type SessionState = {
  user: SessionUser | null;
  status: "loading" | "ready" | "error";
  begin: () => void;
  recheck: () => Promise<void>;
};
export const createSessionStore = (readSession = getSession) => {
  let version = 0;
  return createStore<SessionState>()((set) => ({
    user: null,
    status: "loading",
    begin: () => set({ status: "loading" }),
    recheck: async () => {
      const request = ++version;
      try {
        const result = await readSession();
        if (request === version) set({ user: result.user, status: "ready" });
      } catch {
        if (request === version) set({ user: null, status: "error" });
      }
    },
  }));
};
export type SessionStore = ReturnType<typeof createSessionStore>;
