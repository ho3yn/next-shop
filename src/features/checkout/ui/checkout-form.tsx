"use client";
import { Box, Text } from "@/shared/ui";
import type { FormEventHandler } from "react";
import {
  Button,
  Input,
  Label,
  InternalLink,
  Form,
  Textarea,
  Select,
  Option,
} from "@/shared/ui";
export function CheckoutForm({
  submit,
  unavailable,
  error,
  submitting,
}: {
  submit: FormEventHandler<HTMLFormElement>;
  unavailable: boolean;
  error: string;
  submitting: boolean;
}) {
  return (
    <Form
      onSubmit={submit}
      className="grid gap-5 rounded-card border border-border bg-surface p-6"
    >
      <Box className="grid gap-5 sm:grid-cols-2">
        <Box className="grid gap-2">
          <Label htmlFor="firstName">نام</Label>
          <Input
            id="firstName"
            name="firstName"
            autoComplete="given-name"
            minLength={2}
            maxLength={100}
            required
          />
        </Box>
        <Box className="grid gap-2">
          <Label htmlFor="lastName">نام خانوادگی</Label>
          <Input
            id="lastName"
            name="lastName"
            autoComplete="family-name"
            minLength={2}
            maxLength={100}
            required
          />
        </Box>
      </Box>
      <Box className="grid gap-2">
        <Label htmlFor="address">آدرس</Label>
        <Textarea
          id="address"
          name="address"
          autoComplete="street-address"
          minLength={5}
          maxLength={500}
          required
          rows={4}
        />
      </Box>
      <Box className="grid gap-2">
        <Label htmlFor="paymentMethod">روش پرداخت</Label>
        <Select
          id="paymentMethod"
          name="paymentMethod"
          defaultValue=""
          required
        >
          <Option value="" disabled>
            روش پرداخت را انتخاب کنید
          </Option>
          <Option value="gateway-a">درگاه بانکی نمایشی ۱</Option>
          <Option value="gateway-b">درگاه بانکی نمایشی ۲</Option>
        </Select>
      </Box>
      <Text className="text-sm leading-7 text-content-muted">
        این فرایند آزمایشی است و به درگاه بانکی واقعی متصل نمی‌شود.
      </Text>
      {unavailable && (
        <Text role="alert" className="text-error">
          قیمت یا موجودی قابل تأیید نیست. سبد خرید را بررسی کنید.
        </Text>
      )}
      {error && (
        <Text role="alert" className="text-error">
          {error}
        </Text>
      )}
      <Button
        type="submit"
        disabled={unavailable || submitting}
        className="disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? "در حال آماده‌سازی..." : "انتقال به درگاه نمایشی"}
      </Button>
      <InternalLink
        href="/cart"
        className="text-sm font-bold text-brand underline"
      >
        بازگشت به سبد خرید
      </InternalLink>
    </Form>
  );
}
