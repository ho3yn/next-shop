"use client";
import { useSession } from "@/entities/session";
import { ProfileEdit } from "@/features/profile-edit";
import { Box, Heading } from "@/shared/ui";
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
