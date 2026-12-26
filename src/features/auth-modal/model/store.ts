import { createStore } from "zustand/vanilla";
export type AuthModalState = {
  isOpen: boolean;
  allowRegister: boolean;
  open: (options?: { allowRegister?: boolean }) => void;
  close: () => void;
};
export const createAuthModalStore = () =>
  createStore<AuthModalState>()((set) => ({
    isOpen: false,
    allowRegister: true,
    open: (options) =>
      set({ isOpen: true, allowRegister: options?.allowRegister ?? true }),
    close: () => set({ isOpen: false }),
  }));
export type AuthModalStore = ReturnType<typeof createAuthModalStore>;
