"use client";
import { useSession } from "@/entities/session";
import { ProfileEdit } from "@/features/profile-edit";
import { AccountLayout } from "@/widgets/account-layout";
export function AccountPage() {
  const user = useSession((s) => s.user);
  return (
    <AccountLayout active="profile">
      {user && <ProfileEdit mobile={user.mobile} />}
    </AccountLayout>
  );
}
