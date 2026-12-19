"use client";
import { useEffect, useId, useRef, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogHeader,
  Form,
  FormField,
  Heading,
  Text,
} from "@/shared/ui";
import { useAuthModal } from "../model/provider";
export function AuthModal({ label }: { label: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [notice, setNotice] = useState(false);
  const id = useId();
  const isOpen = useAuthModal((s) => s.isOpen);
  const open = useAuthModal((s) => s.open);
  const close = useAuthModal((s) => s.close);
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (isOpen && !el.open) el.showModal();
    else if (!isOpen && el.open) el.close();
  }, [isOpen]);
  return (
    <>
      <Button
        ref={trigger}
        className="text-sm"
        onClick={() => {
          setNotice(false);
          open();
        }}
      >
        {label}
      </Button>
      <Dialog
        ref={dialog}
        onClose={() => {
          close();
          trigger.current?.focus();
        }}
        aria-labelledby={`${id}-title`}
      >
        <DialogHeader
          title={
            <Heading id={`${id}-title`} className="text-xl font-bold">
              ورود یا ثبت‌نام
            </Heading>
          }
        >
          <Button
            variant="ghost"
            autoFocus
            onClick={close}
            aria-label="بستن"
            className="text-xl"
          >
            ×
          </Button>
        </DialogHeader>
        <Text className="mt-3 text-sm leading-7 text-content-muted">
          شماره موبایل خود را وارد کنید. این فرم فقط نمایشی است.
        </Text>
        <Form
          onSubmit={(e) => {
            e.preventDefault();
            setNotice(true);
          }}
          className="mt-6 grid gap-3"
        >
          <FormField
            id={`${id}-phone`}
            label="شماره موبایل"
            type="tel"
            dir="ltr"
            placeholder="09123456789"
          />
          <Button type="submit">ادامه</Button>
          {notice && (
            <Text role="status" className="text-sm text-content-muted">
              این بخش فعلاً نمایشی است و اطلاعاتی ارسال نمی‌شود.
            </Text>
          )}
        </Form>
      </Dialog>
    </>
  );
}
