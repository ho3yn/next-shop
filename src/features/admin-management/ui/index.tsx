"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addAdmin, adminKeys, getAdmins, removeAdmin } from "@/entities/admin";
import { ApiError } from "@/shared/api";
import { AdminRoleAssignment } from "./admin-role-assignment";
import {
  AsyncState,
  Box,
  Button,
  Dialog,
  DialogHeader,
  Form,
  Heading,
  Input,
  Label,
  Text,
} from "@/shared/ui";
export function AdminManagement({ mobile }: { mobile: string }) {
  const client = useQueryClient();
  const key = adminKeys.admins(mobile);
  const query = useQuery({ queryKey: key, queryFn: getAdmins, retry: false });
  const [opened, setOpened] = useState(false);
  const [target, setTarget] = useState<string | null>(null);
  const [roleTarget, setRoleTarget] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const added = useMutation({
    mutationFn: addAdmin,
    onSuccess: () => {
      setOpened(false);
      void client.invalidateQueries({ queryKey: key });
      void client.invalidateQueries({ queryKey: adminKeys.users(mobile) });
    },
  });
  const removed = useMutation({
    mutationFn: removeAdmin,
    onSuccess: () => {
      setTarget(null);
      void client.invalidateQueries({ queryKey: key });
      void client.invalidateQueries({ queryKey: adminKeys.session(mobile) });
    },
  });
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (opened && !el.open) el.showModal();
    else if (!opened && el.open) el.close();
  }, [opened]);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    added.mutate({
      name: String(f.get("name") ?? "").trim(),
      mobile: String(f.get("mobile") ?? "").trim(),
      email: String(f.get("email") ?? "").trim(),
    });
  }
  return (
    <Box>
      <Box className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Heading level={2} className="text-2xl font-bold">
          مدیریت ادمین‌ها
        </Heading>
        <Button
          onClick={() => {
            added.reset();
            setOpened(true);
          }}
        >
          افزودن ادمین
        </Button>
      </Box>
      {query.isPending ? (
        <AsyncState />
      ) : !query.data ? (
        <AsyncState error retry={() => void query.refetch()} />
      ) : (
        <ul className="grid gap-3">
          {query.data.map((admin) => (
            <li
              key={admin.mobile}
              className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-border bg-surface p-5"
            >
              <Box>
                <Text className="font-bold">
                  {admin.name}
                  {admin.mobile === mobile ? " (شما)" : ""}
                </Text>
                <Text dir="ltr" className="mt-2 text-sm text-content-muted">
                  {admin.mobile} · {admin.email}
                </Text>
              </Box>
              <Box>
                <Button
                  variant="ghost"
                  onClick={() =>
                    setRoleTarget(
                      roleTarget === admin.mobile ? null : admin.mobile,
                    )
                  }
                >
                  {roleTarget === admin.mobile ? "بستن نقش‌ها" : "تعیین نقش‌ها"}
                </Button>
                {roleTarget === admin.mobile && (
                  <AdminRoleAssignment
                    currentMobile={mobile}
                    adminMobile={admin.mobile}
                  />
                )}
              </Box>
              {target === admin.mobile ? (
                <Box className="flex gap-2">
                  <Button
                    disabled={removed.isPending}
                    onClick={() => removed.mutate(admin.mobile)}
                  >
                    تأیید حذف
                  </Button>
                  <Button variant="ghost" onClick={() => setTarget(null)}>
                    انصراف
                  </Button>
                </Box>
              ) : (
                <Button
                  variant="ghost"
                  onClick={() => {
                    removed.reset();
                    setTarget(admin.mobile);
                  }}
                >
                  حذف دسترسی
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {removed.isError && (
        <Text role="alert" className="mt-4 text-error">
          {removed.error instanceof ApiError && removed.error.status === 409
            ? "حداقل یک ادمین باید باقی بماند."
            : "حذف دسترسی ممکن نشد."}
        </Text>
      )}
      <Dialog
        ref={dialog}
        onClose={() => setOpened(false)}
        aria-labelledby="add-admin-title"
      >
        <DialogHeader
          title={
            <Heading id="add-admin-title" className="text-xl font-bold">
              افزودن ادمین
            </Heading>
          }
        >
          <Button
            variant="ghost"
            onClick={() => setOpened(false)}
            aria-label="بستن"
          >
            ×
          </Button>
        </DialogHeader>
        <Form onSubmit={submit} className="mt-5 grid gap-4">
          <Box className="grid gap-2">
            <Label htmlFor="admin-name">نام</Label>
            <Input
              id="admin-name"
              name="name"
              minLength={2}
              maxLength={100}
              required
            />
          </Box>
          <Box className="grid gap-2">
            <Label htmlFor="admin-mobile">شماره موبایل</Label>
            <Input
              id="admin-mobile"
              name="mobile"
              type="tel"
              pattern="09[0-9]{9}"
              dir="ltr"
              required
            />
          </Box>
          <Box className="grid gap-2">
            <Label htmlFor="admin-email">ایمیل</Label>
            <Input
              id="admin-email"
              name="email"
              type="email"
              maxLength={254}
              dir="ltr"
              required
            />
          </Box>
          <Text className="text-sm text-content-muted">
            در ماک، حساب جدید با رمز آزمایشی test1234 ساخته می‌شود؛ حساب موجود
            رمز قبلی خود را حفظ می‌کند.
          </Text>
          {added.isError && (
            <Text role="alert" className="text-error">
              {added.error instanceof ApiError && added.error.status === 409
                ? "این شماره از قبل ادمین است."
                : "افزودن ادمین ممکن نشد. اطلاعات را بررسی کنید."}
            </Text>
          )}
          <Button type="submit" disabled={added.isPending}>
            افزودن
          </Button>
        </Form>
      </Dialog>
    </Box>
  );
}
