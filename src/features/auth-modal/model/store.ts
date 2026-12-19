import { createStore } from "zustand/vanilla";
export type AuthModalState = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
};
export const createAuthModalStore = () =>
  createStore<AuthModalState>()((set) => ({
    isOpen: false,
    open: () => set({ isOpen: true }),
    close: () => set({ isOpen: false }),
  }));
export type AuthModalStore = ReturnType<typeof createAuthModalStore>;
