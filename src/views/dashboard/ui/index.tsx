"use client";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/entities/session";
import { adminKeys, getAdminOrders, getAdminUsers } from "@/entities/admin";
import { ProfileEdit } from "@/features/profile-edit";
import { AdminManagement } from "@/features/admin-management";
import { RoleManagement } from "@/features/role-management";
import { DashboardSummary } from "@/widgets/dashboard-summary";
import { AsyncState, Box, Heading, Text } from "@/shared/ui";
import { formatNumber } from "@/shared/lib/format";
export function DashboardHome() {
  const user = useSession((s) => s.user);
  return user ? <DashboardSummary mobile={user.mobile} /> : null;
}
export function DashboardRoles() {
  const user = useSession((s) => s.user);
  return user ? <RoleManagement mobile={user.mobile} /> : null;
}
export function DashboardProfile() {
  const user = useSession((s) => s.user);
  return (
    <Box>
      <Heading level={2} className="mb-6 text-2xl font-bold">
        اطلاعات کاربری
      </Heading>
      {user && <ProfileEdit mobile={user.mobile} />}
    </Box>
  );
}
export function DashboardAdmins() {
  const user = useSession((s) => s.user);
  return user ? <AdminManagement mobile={user.mobile} /> : null;
}
export function DashboardUsers() {
  const user = useSession((s) => s.user);
  return user ? <Users mobile={user.mobile} /> : null;
}
function Users({ mobile }: { mobile: string }) {
  const query = useQuery({
    queryKey: adminKeys.users(mobile),
    queryFn: getAdminUsers,
    retry: false,
  });
  return (
    <Box>
      <Heading level={2} className="mb-6 text-2xl font-bold">
        کاربران
      </Heading>
      {query.isPending ? (
        <AsyncState />
      ) : !query.data ? (
        <AsyncState error retry={() => void query.refetch()} />
      ) : query.data.length === 0 ? (
        <Text>کاربری وجود ندارد.</Text>
      ) : (
        <ul className="grid gap-3">
          {query.data.map((user) => (
            <li
              key={user.mobile}
              className="flex flex-wrap justify-between gap-4 rounded-card border border-border bg-surface p-5"
            >
              <span>
                {[user.firstName, user.lastName].filter(Boolean).join(" ") ||
                  user.name ||
                  "نام ثبت نشده"}
              </span>
              <span dir="ltr">{user.mobile}</span>
            </li>
          ))}
        </ul>
      )}
    </Box>
  );
}
export function DashboardOrders() {
  const user = useSession((s) => s.user);
  return user ? <Orders mobile={user.mobile} /> : null;
}
function Orders({ mobile }: { mobile: string }) {
  const query = useQuery({
    queryKey: adminKeys.orders(mobile),
    queryFn: getAdminOrders,
    retry: false,
  });
  return (
    <Box>
      <Heading level={2} className="mb-6 text-2xl font-bold">
        سفارش‌ها
      </Heading>
      {query.isPending ? (
        <AsyncState />
      ) : !query.data ? (
        <AsyncState error retry={() => void query.refetch()} />
      ) : query.data.length === 0 ? (
        <Text>هنوز سفارشی ثبت نشده است.</Text>
      ) : (
        <ul className="grid gap-3">
          {query.data.map((order) => (
            <li
              key={order.id}
              className="grid gap-3 rounded-card border border-border bg-surface p-5 sm:grid-cols-2"
            >
              <Text>شناسه: {order.id}</Text>
              <Text>
                مشتری: <span dir="ltr">{order.owner}</span>
              </Text>
              <Text>
                تاریخ: {new Date(order.createdAt).toLocaleDateString("fa-IR")}
              </Text>
              <Text>مبلغ: {formatNumber(order.total)} تومان</Text>
              <Text>
                تعداد اقلام:{" "}
                {formatNumber(
                  order.items.reduce((sum, item) => sum + item.quantity, 0),
                )}
              </Text>
              <Text>وضعیت: پرداخت‌شده (نمایشی)</Text>
            </li>
          ))}
        </ul>
      )}
    </Box>
  );
}
