"use client";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getProfile, profileKey, updateProfile } from "@/entities/profile";
import { adminKeys } from "@/entities/admin";
import { AsyncState, Box, Button, Form, Input, Label, Text } from "@/shared/ui";
export function ProfileEdit({ mobile }: { mobile: string }) {
  const client = useQueryClient();
  const profile = useQuery({
    queryKey: profileKey(mobile),
    queryFn: getProfile,
  });
  if (profile.isPending) return <AsyncState />;
  if (!profile.data)
    return (
      <Box role="alert">
        <Text>دریافت اطلاعات حساب ممکن نشد.</Text>
        <Button onClick={() => void profile.refetch()}>تلاش دوباره</Button>
      </Box>
    );
  return (
    <ProfileForm
      key={mobile}
      initial={profile.data}
      onSaved={() => {
        void client.invalidateQueries({ queryKey: profileKey(mobile) });
        void client.invalidateQueries({ queryKey: adminKeys.users(mobile) });
      }}
    />
  );
}
function ProfileForm({
  initial,
  onSaved,
}: {
  initial: { mobile: string; firstName: string; lastName: string };
  onSaved: (data: typeof initial) => void;
}) {
  const [firstName, setFirstName] = useState(initial.firstName);
  const [lastName, setLastName] = useState(initial.lastName);
  const mutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: onSaved,
  });
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    mutation.mutate({ firstName: firstName.trim(), lastName: lastName.trim() });
  }
  return (
    <Form
      onSubmit={submit}
      className="grid max-w-xl gap-5 rounded-card border border-border bg-surface p-6"
    >
      <Text>شماره موبایل: {initial.mobile}</Text>
      <Box className="grid gap-2">
        <Label htmlFor="profile-first">نام</Label>
        <Input
          id="profile-first"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          minLength={2}
          maxLength={100}
          required
          autoComplete="given-name"
        />
      </Box>
      <Box className="grid gap-2">
        <Label htmlFor="profile-last">نام خانوادگی</Label>
        <Input
          id="profile-last"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          minLength={2}
          maxLength={100}
          required
          autoComplete="family-name"
        />
      </Box>
      <Button type="submit" disabled={mutation.isPending}>
        ذخیره تغییرات
      </Button>
      {mutation.isSuccess && <Text role="status">اطلاعات ذخیره شد.</Text>}
      {mutation.isError && (
        <Text role="alert" className="text-error">
          ذخیره اطلاعات ممکن نشد؛ دوباره تلاش کنید.
        </Text>
      )}
    </Form>
  );
}
