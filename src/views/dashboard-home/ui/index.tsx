"use client";
import { useSession } from "@/entities/session";
import { DashboardSummary } from "@/widgets/dashboard-summary";
export function DashboardHome() {
  const user = useSession((s) => s.user);
  return user ? <DashboardSummary mobile={user.mobile} /> : null;
}
