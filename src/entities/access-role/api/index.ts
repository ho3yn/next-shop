import { z } from "zod";
import { ApiError, request } from "@/shared/api";
async function adminRequest<T>(
  path: string,
  schema: z.ZodType<T>,
  options: RequestInit = {},
) {
  try {
    return await request(path, schema, { ...options, credentials: "include" });
  } catch (error) {
    if (
      typeof window !== "undefined" &&
      error instanceof ApiError &&
      (error.status === 401 || error.status === 403)
    )
      window.dispatchEvent(new Event("dashboard-access-changed"));
    throw error;
  }
}
const permission = z.object({ id: z.string(), name: z.string() });
const role = z.object({
  id: z.string().uuid(),
  name: z.string(),
  permissionIds: z.array(z.string()),
});
const assignment = z.object({
  mobile: z.string(),
  roleIds: z.array(z.string().uuid()),
});
const post = (body: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
export const accessKeys = {
  permissions: (mobile: string) => ["admin", mobile, "permissions"] as const,
  roles: (mobile: string) => ["admin", mobile, "roles"] as const,
  assignments: (mobile: string) => ["admin", mobile, "assignments"] as const,
};
export const getPermissions = () =>
  adminRequest("/api/admin/permissions", z.array(permission));
export const getRoles = () => adminRequest("/api/admin/roles", z.array(role));
export const getAssignments = () =>
  adminRequest("/api/admin/admin-roles", z.array(assignment));
export const createRole = (input: { name: string; permissionIds: string[] }) =>
  adminRequest("/api/admin/roles", role, post(input));
export const deleteRole = (id: string) =>
  adminRequest(
    "/api/admin/roles/remove",
    z.object({ ok: z.literal(true) }),
    post({ id }),
  );
export const assignRoles = (input: { mobile: string; roleIds: string[] }) =>
  adminRequest("/api/admin/admin-roles", assignment, post(input));

export const updateRole = (input: { id: string; permissionIds: string[] }) =>
  adminRequest("/api/admin/roles/update", role, post(input));
export type Role = z.infer<typeof role>;
export type Permission = z.infer<typeof permission>;
