"use client";
import { useId, useState, type FormEvent } from "react";
import { Button, Form, FormField, Text } from "@/shared/ui";
import { isMobile, normalizeMobile } from "../model/mobile";
export function LoginForm({
  pending,
  error,
  onSubmit,
  onOtp,
}: {
  pending: boolean;
  error: string;
  onSubmit: (mobile: string, password: string) => void;
  onOtp: () => void;
}) {
  const id = useId();
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [localError, setLocalError] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const normalized = normalizeMobile(mobile);
    if (!isMobile(normalized) || !password) {
      setLocalError("شماره موبایل یا رمز عبور را بررسی کنید.");
      return;
    }
    setLocalError("");
    onSubmit(normalized, password);
  }
  return (
    <Form onSubmit={submit} className="mt-5 grid gap-3">
      <FormField
        id={`${id}-mobile`}
        label="شماره موبایل"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        dir="ltr"
        value={mobile}
        onChange={(e) => setMobile(e.target.value)}
        required
        placeholder="09120000000"
      />
      <FormField
        id={`${id}-password`}
        label="رمز عبور"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      <Button type="submit" disabled={pending} className="disabled:opacity-50">
        {pending ? "در حال ورود..." : "ورود"}
      </Button>
      {(localError || error) && (
        <Text role="alert" className="text-sm text-error">
          {localError || error}
        </Text>
      )}
      <Button
        type="button"
        variant="ghost"
        disabled={pending}
        onClick={onOtp}
        className="text-sm text-brand"
      >
        ورود با کد یک‌بارمصرف
      </Button>
    </Form>
  );
}
