"use client";
import { useEffect, useRef } from "react";
export function useControlledDialog(open: boolean) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const restore = () => {
      if (opener.current?.isConnected) opener.current.focus();
      opener.current = null;
    };
    el.addEventListener("close", restore);
    return () => el.removeEventListener("close", restore);
  }, []);
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      opener.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      el.showModal();
    } else if (!open && el.open) el.close();
  }, [open]);
  return dialog;
}
