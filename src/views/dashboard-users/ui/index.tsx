"use client";
import { useSession } from "@/entities/session";
import { useQuery } from "@tanstack/react-query";
import { adminKeys, getAdminUsers } from "@/entities/admin";
import { AsyncState, Box, Heading, Text } from "@/shared/ui";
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
