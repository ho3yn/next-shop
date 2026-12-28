"use client";
import { useSession } from "@/entities/session";
import { ProfileEdit } from "@/features/profile-edit";
import { AccountLayout } from "@/widgets/account-layout";
import { SessionAccess } from "@/widgets/session-access";
export function AccountPage() {
  const user = useSession((s) => s.user);
  return (
    <SessionAccess
      title="حساب کاربری"
      backHref="/"
      backLabel="بازگشت به صفحه اصلی"
    >
      <AccountLayout active="profile">
        {user && <ProfileEdit mobile={user.mobile} />}
      </AccountLayout>
    </SessionAccess>
  );
}
