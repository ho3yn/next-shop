"use client";
import { useSession } from "@/entities/session";
import { RoleManagement } from "@/features/role-management";
export function DashboardRoles() {
  const user = useSession((s) => s.user);
  return user ? <RoleManagement mobile={user.mobile} /> : null;
}
