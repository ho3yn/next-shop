"use client";
import { useSession } from "@/entities/session";
import { AdminManagement } from "@/features/admin-management";
export function DashboardAdmins() {
  const user = useSession((s) => s.user);
  return user ? <AdminManagement mobile={user.mobile} /> : null;
}
