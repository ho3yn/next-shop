"use client";
import { useCallback, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { setHttpErrorObserver } from "@/shared/api";
import { SessionProvider } from "@/entities/session";
import { CartProvider } from "@/entities/cart";
import { AuthModal, AuthModalProvider } from "@/features/auth-modal";
import { QueryProvider } from "./query-provider";
setHttpErrorObserver((path, status, context) => {
  if (typeof window === "undefined") return;
  const admin = path.startsWith("/api/admin/");
  if (
    status === 401 &&
    (path.startsWith("/api/account/") ||
      admin ||
      path.startsWith("/api/checkout"))
  )
    window.dispatchEvent(new Event("shop-session-check"));
  if (context === "admin" && (status === 401 || status === 403))
    window.dispatchEvent(new Event("dashboard-access-changed"));
});
function SessionComposition({ children }: { children: ReactNode }) {
  const client = useQueryClient();
  const clearPrivateCache = useCallback(() => {
    for (const prefix of ["account", "admin", "mock-payment"]) {
      void client.cancelQueries({ queryKey: [prefix] });
      client.removeQueries({ queryKey: [prefix] });
    }
    client.getMutationCache().clear();
  }, [client]);
  return (
    <SessionProvider onUserChange={clearPrivateCache}>
      {children}
    </SessionProvider>
  );
}
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <CartProvider>
        <SessionComposition>
          <AuthModalProvider>
            {children}
            <AuthModal />
          </AuthModalProvider>
        </SessionComposition>
      </CartProvider>
    </QueryProvider>
  );
}
