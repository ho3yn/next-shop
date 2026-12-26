"use client";
import type { ReactNode } from "react";
import { SessionProvider } from "@/entities/session";
import { CartProvider } from "@/entities/cart";
import { AuthModal, AuthModalProvider } from "@/features/auth-modal";
import { QueryProvider } from "./query-provider";
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <CartProvider>
        <SessionProvider>
          <AuthModalProvider>
            {children}
            <AuthModal />
          </AuthModalProvider>
        </SessionProvider>
      </CartProvider>
    </QueryProvider>
  );
}
