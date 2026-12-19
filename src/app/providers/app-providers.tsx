"use client";
import type { ReactNode } from "react";
import { AuthModalProvider } from "@/features/auth-modal";
import { QueryProvider } from "./query-provider";
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <AuthModalProvider>{children}</AuthModalProvider>
    </QueryProvider>
  );
}
