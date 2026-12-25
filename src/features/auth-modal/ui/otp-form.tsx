"use client";
import { Box, InlineText } from "@/shared/ui";
import { useId, useState, type FormEvent } from "react";
import { Button, Form, FormField, Text } from "@/shared/ui";
import { normalizeDigits } from "../model/mobile";
import { useCountdown } from "../model/use-countdown";
export function OtpForm({
  mobile,
  deadline,
  pending,
  error,
  onSubmit,
  onResend,
  onBack,
}: {
  mobile: string;
  deadline: number;
  pending: boolean;
  error: string;
  onSubmit: (code: string) => void;
  onResend: () => void;
  onBack: () => void;
}) {
  const id = useId();
  const [code, setCode] = useState("");
  const [localError, setLocalError] = useState("");
  const seconds = useCountdown(deadline);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const normalized = normalizeDigits(code).trim();
    if (!/^\d{5}$/.test(normalized)) {
      setLocalError("کد پنج‌رقمی وارد کنید.");
      return;
    }
    setLocalError("");
    onSubmit(normalized);
  }
  return (
    <Form onSubmit={submit} className="mt-5 grid gap-3">
      <Text className="text-sm leading-7 text-content-muted">
        کد نمایشی برای شماره <InlineText dir="ltr">{mobile}</InlineText> را وارد
        کنید.
      </Text>
      <FormField
        id={`${id}-otp`}
        label="کد یک‌بارمصرف"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        dir="ltr"
        maxLength={5}
        value={code}
        onChange={(e) => setCode(e.target.value)}
        required
      />
      <Button type="submit" disabled={pending} className="disabled:opacity-50">
        {pending ? "در حال بررسی..." : "تأیید کد"}
      </Button>
      {(localError || error) && (
        <Text role="alert" className="text-sm text-error">
          {localError || error}
        </Text>
      )}
      <Box className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={onBack}
          disabled={pending}
          className="text-sm"
        >
          تغییر شماره
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={onResend}
          disabled={pending || seconds > 0}
          className="text-sm text-brand disabled:opacity-50"
        >
          {seconds > 0
            ? `ارسال مجدد تا ${new Intl.NumberFormat("fa-IR").format(seconds)} ثانیه`
            : "ارسال مجدد کد"}
        </Button>
      </Box>
    </Form>
  );
}
