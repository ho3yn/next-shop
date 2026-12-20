"use client";
import { useId, useState, type FormEvent } from "react";
import { Button, Form, FormField, Text } from "@/shared/ui";
import { isMobile, normalizeMobile } from "../model/mobile";
export function MobileForm({
  mode,
  pending,
  error,
  onSubmit,
}: {
  mode: "login" | "register";
  pending: boolean;
  error: string;
  onSubmit: (mobile: string) => void;
}) {
  const id = useId();
  const [mobile, setMobile] = useState("");
  const [localError, setLocalError] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const normalized = normalizeMobile(mobile);
    if (!isMobile(normalized)) {
      setLocalError("شماره موبایل معتبر وارد کنید.");
      return;
    }
    setLocalError("");
    onSubmit(normalized);
  }
  return (
    <Form onSubmit={submit} className="mt-5 grid gap-3">
      <Text className="text-sm leading-7 text-content-muted">
        {mode === "register"
          ? "برای ثبت‌نام شماره موبایل خود را وارد کنید."
          : "برای ورود با کد شماره موبایل خود را وارد کنید."}
      </Text>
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
      <Button type="submit" disabled={pending} className="disabled:opacity-50">
        {pending ? "در حال ارسال درخواست..." : "دریافت کد"}
      </Button>
      {(localError || error) && (
        <Text role="alert" className="text-sm text-error">
          {localError || error}
        </Text>
      )}
    </Form>
  );
}
