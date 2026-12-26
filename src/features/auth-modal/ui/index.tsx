"use client";
import { InlineText } from "@/shared/ui";
import { useEffect, useId, useRef, useState } from "react";
import { useSession, endSession } from "@/entities/session";
import { ApiError } from "@/shared/api";
import { Box, Button, Dialog, DialogHeader, Heading, Text } from "@/shared/ui";
import { useAuthModal } from "../model/provider";
import {
  loginWithPassword,
  requestOtp,
  verifyOtp,
  type AuthMode,
} from "../api";
import { LoginForm } from "./login-form";
import { MobileForm } from "./mobile-form";
import { OtpForm } from "./otp-form";
function message(error: unknown, operation: "password" | "send" | "verify") {
  if (error instanceof ApiError) {
    if (error.status === 401)
      return operation === "password"
        ? "شماره موبایل یا رمز عبور اشتباه است."
        : "کد واردشده صحیح نیست.";
    if (error.status === 409)
      return "این شماره قبلاً ثبت‌نام کرده است. وارد شوید.";
    if (error.status === 404)
      return "حسابی برای این شماره پیدا نشد؛ ابتدا ثبت‌نام کنید.";
    if (error.status === 429) return "برای دریافت مجدد کد کمی صبر کنید.";
    if (error.status === 410) return "کد منقضی شده است؛ کد جدید درخواست کنید.";
    if (error.status === 400) return "اطلاعات واردشده معتبر نیست.";
  }
  return "ارتباط با سرویس ممکن نشد. دوباره تلاش کنید.";
}
export function AuthModal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const version = useRef(0);
  const id = useId();
  const isOpen = useAuthModal((s) => s.isOpen);
  const allowRegister = useAuthModal((s) => s.allowRegister);
  const close = useAuthModal((s) => s.close);
  const user = useSession((s) => s.user);
  const login = useSession((s) => s.login);
  const logout = useSession((s) => s.logout);
  const [mode, setMode] = useState<AuthMode>("login");
  const [step, setStep] = useState<"password" | "mobile" | "otp">("password");
  const [challenge, setChallenge] = useState<{
    id: string;
    mobile: string;
    deadline: number;
  } | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (isOpen && !el.open) {
      opener.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      el.showModal();
    } else if (!isOpen && el.open) el.close();
  }, [isOpen]);
  useEffect(() => {
    if (!allowRegister && mode === "register") {
      version.current++;
      setMode("login");
      setStep("password");
      setChallenge(null);
      setError("");
    }
  }, [allowRegister, mode]);
  function reset() {
    version.current++;
    setMode("login");
    setStep("password");
    setChallenge(null);
    setError("");
  }
  function switchMode(next: AuthMode) {
    version.current++;
    setMode(next);
    setStep(next === "login" ? "password" : "mobile");
    setChallenge(null);
    setError("");
  }
  async function passwordSubmit(mobile: string, password: string) {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    const current = version.current;
    setError("");
    try {
      const result = await loginWithPassword(mobile, password);
      login(result.user);
      if (current !== version.current) return;
      close();
    } catch (e) {
      if (current === version.current) setError(message(e, "password"));
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  async function send(mobile: string) {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    const current = version.current;
    setError("");
    try {
      const result = await requestOtp(mobile, mode);
      if (current !== version.current) return;
      setChallenge({
        id: result.challengeId,
        mobile,
        deadline: Date.now() + result.retryAfterSeconds * 1000,
      });
      setStep("otp");
    } catch (e) {
      if (current === version.current) setError(message(e, "send"));
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  async function verify(code: string) {
    if (!challenge || busy.current) return;
    busy.current = true;
    setPending(true);
    const current = version.current;
    setError("");
    try {
      const result = await verifyOtp(challenge.id, code);
      login(result.user);
      if (current !== version.current) return;
      close();
    } catch (e) {
      if (current === version.current) setError(message(e, "verify"));
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  return (
    <>
      <Dialog
        ref={dialog}
        onCancel={() => {
          version.current++;
        }}
        onClose={() => {
          reset();
          close();
          if (opener.current?.isConnected) opener.current.focus();
        }}
        aria-labelledby={`${id}-title`}
      >
        <DialogHeader
          title={
            <Heading id={`${id}-title`} className="text-xl font-bold">
              {user ? "حساب کاربری" : mode === "login" ? "ورود" : "ثبت‌نام"}
            </Heading>
          }
        >
          <Button
            variant="ghost"
            autoFocus
            onClick={() => {
              version.current++;
              close();
            }}
            aria-label="بستن"
            className="text-xl"
          >
            ×
          </Button>
        </DialogHeader>
        {isOpen &&
          (user ? (
            <Box className="mt-5 grid gap-4">
              <Text className="leading-7">
                با شماره <InlineText dir="ltr">{user.mobile}</InlineText> وارد
                شده‌اید.
              </Text>
              <Button
                disabled={pending}
                onClick={async () => {
                  setPending(true);
                  setError("");
                  try {
                    await endSession();
                    logout();
                    close();
                  } catch {
                    setError("خروج ممکن نشد. دوباره تلاش کنید.");
                  } finally {
                    setPending(false);
                  }
                }}
              >
                {pending ? "در حال خروج..." : "خروج از حساب نمایشی"}
              </Button>
              {error && (
                <Text role="alert" className="text-sm text-error">
                  {error}
                </Text>
              )}
            </Box>
          ) : (
            <>
              <Text className="mt-3 text-sm leading-7 text-content-muted">
                این بخش آزمایشی است و پیامکی ارسال نمی‌شود.
              </Text>
              {step === "password" ? (
                <LoginForm
                  pending={pending}
                  error={error}
                  onSubmit={passwordSubmit}
                  onOtp={() => {
                    setError("");
                    setStep("mobile");
                  }}
                />
              ) : step === "mobile" ? (
                <MobileForm
                  key={mode}
                  mode={mode}
                  pending={pending}
                  error={error}
                  onSubmit={send}
                />
              ) : challenge ? (
                <OtpForm
                  key={challenge.id}
                  mobile={challenge.mobile}
                  deadline={challenge.deadline}
                  pending={pending}
                  error={error}
                  onSubmit={verify}
                  onResend={() => send(challenge.mobile)}
                  onBack={() => {
                    version.current++;
                    setError("");
                    setChallenge(null);
                    setStep("mobile");
                  }}
                />
              ) : null}
              {mode === "login" && step !== "password" && (
                <Button
                  variant="ghost"
                  disabled={pending}
                  className="mt-3 text-sm text-brand"
                  onClick={() => {
                    version.current++;
                    setError("");
                    setChallenge(null);
                    setStep("password");
                  }}
                >
                  ورود با رمز عبور
                </Button>
              )}
              {allowRegister && (
                <Button
                  variant="ghost"
                  disabled={pending}
                  className="mt-4 text-sm text-brand disabled:opacity-50"
                  onClick={() =>
                    switchMode(mode === "login" ? "register" : "login")
                  }
                >
                  {mode === "login"
                    ? "حساب ندارید؟ ثبت‌نام"
                    : "حساب دارید؟ ورود"}
                </Button>
              )}
            </>
          ))}
      </Dialog>
    </>
  );
}
