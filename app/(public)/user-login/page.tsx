"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "@/lib/redux/store";
import { setCredentials } from "@/lib/redux/slices/customerAuthSlice";
import {
  useSendCustomerOtpMutation,
  useVerifyCustomerOtpMutation,
} from "@/lib/redux/api/customerAuthApi";
import { trackLogin } from "@/lib/analytics/events";

type Step = "email" | "otp";

const RESEND_DELAY = 120;

function Spinner() {
  return (
    <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
  );
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export default function Page() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect");
  const redirectTo =
    redirectParam?.startsWith("/") && !redirectParam.startsWith("//")
      ? redirectParam
      : "/user-dashboard";
  const dispatch = useDispatch<AppDispatch>();

  const isAuthenticated = useSelector(
    (s: RootState) => s.customerAuth.isAuthenticated,
  );

  const [sendOtp] = useSendCustomerOtpMutation();
  const [verifyOtp, { isLoading: verifyingOtp }] =
    useVerifyCustomerOtpMutation();

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(Array(6).fill(""));
  const [shake, setShake] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Separate loading states for send vs resend
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resendingOtp, setResendingOtp] = useState(false);

  // Resend countdown
  const [countdown, setCountdown] = useState(0);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (isAuthenticated) router.replace(redirectTo);
  }, [isAuthenticated, redirectTo, router]);

  useEffect(() => {
    if (step === "otp") otpRefs.current[0]?.focus();
  }, [step]);

  useEffect(() => {
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, []);

  function startCountdown() {
    if (countdownRef.current) clearInterval(countdownRef.current);
    setCountdown(RESEND_DELAY);
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }

  function triggerShake(msg: string) {
    setErrorMsg(msg);
    setShake(true);
    setTimeout(() => setShake(false), 500);
  }

  // ── Step 1: Request OTP ───────────────────────────────────────────────────

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.includes("@")) {
      return triggerShake("Please enter a valid email address.");
    }

    setSendingOtp(true);
    try {
      await sendOtp({ email }).unwrap();
      setStep("otp");
      startCountdown();
    } catch (err: unknown) {
      const raw =
        (err as { data?: { message?: string } })?.data?.message ||
        "Failed to send OTP. Please try again.";
      const msg =
        raw === "The selected email is invalid."
          ? "This email is not linked to your first order."
          : raw;
      triggerShake(msg);
    } finally {
      setSendingOtp(false);
    }
  }

  // ── Resend OTP ────────────────────────────────────────────────────────────

  async function handleResendOtp() {
    if (countdown > 0 || resendingOtp) return;
    setErrorMsg(null);

    setResendingOtp(true);
    try {
      await sendOtp({ email }).unwrap();
      // Clear previous OTP digits and restart countdown
      setOtp(Array(6).fill(""));
      startCountdown();
      // Small delay to ensure state is flushed before focusing
      setTimeout(() => {
        otpRefs.current[0]?.focus();
      }, 50);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Failed to resend OTP. Please try again.";
      triggerShake(msg);
    } finally {
      setResendingOtp(false);
    }
  }

  // ── Step 2: Verify OTP ────────────────────────────────────────────────────

  function handleOtpChange(i: number, val: string) {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[i] = val.slice(-1);
    setOtp(next);
    if (val && i < 5) otpRefs.current[i + 1]?.focus();
  }

  function handleOtpKeyDown(i: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !otp[i] && i > 0)
      otpRefs.current[i - 1]?.focus();
  }

  function handleOtpPaste(e: React.ClipboardEvent) {
    const digits = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (digits.length === 6) {
      setOtp(digits.split(""));
      otpRefs.current[5]?.focus();
    }
  }

  async function handleOtpSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (otp.join("").length < 6) {
      return triggerShake("Please enter all 6 digits.");
    }

    try {
      const res = await verifyOtp({ email, otp: otp.join("") }).unwrap();

      const token =
        res.token ||
        res.access_token ||
        res.data?.token ||
        res.data?.access_token ||
        null;

      if (!token) {
        return triggerShake("Authentication failed. Please try again.");
      }

      const user = res.user || res.data?.user || null;

      dispatch(setCredentials({ token, user }));
      trackLogin("email_otp");
      router.push(redirectTo);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Invalid OTP. Please try again.";
      triggerShake(msg);
    }
  }

  const loading = sendingOtp || verifyingOtp;

  return (
    <div className="py-20 bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl shadow-slate-200 border border-slate-100 p-8">
        {/* Heading */}
        <div className="flex flex-col items-center mb-7">
          <h1 className="text-xl font-bold text-slate-800">
            {step === "email" ? "Sign in" : "Check your email"}
          </h1>
          <p className="text-sm text-slate-500 mt-1 text-center">
            {step === "email"
              ? "Enter your email address to continue"
              : `We sent a 6-digit code to ${email}`}
          </p>
        </div>

        {/* Step pills */}
        <div className="flex justify-center gap-1.5 mb-7">
          {(["email", "otp"] as const).map((s, i) => (
            <span
              key={s}
              className={`h-1 w-9 rounded-full transition-colors duration-300 ${(i === 0 && step === "email") || (i === 1 && step === "otp")
                ? "bg-blue-800"
                : i === 0 && step === "otp"
                  ? "bg-green-500"
                  : "bg-slate-200"
                }`}
            />
          ))}
        </div>

        {/* Email form */}
        {step === "email" && (
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrorMsg(null);
                }}
                placeholder="you@example.com"
                autoFocus
                className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-slate-800
                  placeholder:text-slate-400 bg-white outline-none transition
                  focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                  ${shake ? "border-red-400" : "border-slate-300"}`}
              />
              {errorMsg && (
                <p className="text-xs text-red-500 mt-1">{errorMsg}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg
                bg-blue-800 hover:bg-blue-700 active:scale-[0.98] text-white text-sm
                font-semibold transition disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Spinner /> Sending code…
                </>
              ) : (
                "Send OTP →"
              )}
            </button>
          </form>
        )}

        {/* OTP form */}
        {step === "otp" && (
          <form onSubmit={handleOtpSubmit} className="space-y-5">
            <div className="flex justify-center gap-2">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    otpRefs.current[i] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => {
                    handleOtpChange(i, e.target.value);
                    setErrorMsg(null);
                  }}
                  onKeyDown={(e) => handleOtpKeyDown(i, e)}
                  onPaste={i === 0 ? handleOtpPaste : undefined}
                  className={`w-11 h-12 text-center text-lg font-bold text-slate-800
                    border rounded-lg bg-white outline-none transition
                    focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                    ${shake ? "border-red-400" : "border-slate-300"}`}
                />
              ))}
            </div>

            {errorMsg && (
              <p className="text-xs text-red-500 text-center -mt-2">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || resendingOtp}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg
                bg-blue-800 hover:bg-blue-700 active:scale-[0.98] text-white text-sm
                font-semibold transition disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {verifyingOtp ? (
                <>
                  <Spinner /> Verifying…
                </>
              ) : (
                "Verify & Sign in →"
              )}
            </button>

            {/* ── Resend OTP row ── */}
            <div className="flex flex-col items-center gap-1">
              {countdown > 0 ? (
                <p className="text-xs text-slate-400">
                  Resend OTP in{" "}
                  <span className="font-semibold text-slate-600">
                    {formatTime(countdown)}
                  </span>
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendingOtp}
                  className="text-xs font-semibold text-blue-700 hover:text-blue-900
                    disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  {resendingOtp ? (
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block w-3 h-3 border-2 border-blue-300 border-t-blue-700 rounded-full animate-spin" />
                      Sending…
                    </span>
                  ) : (
                    "Resend OTP"
                  )}
                </button>
              )}
            </div>

            <p className="text-center">
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setOtp(Array(6).fill(""));
                  setErrorMsg(null);
                  if (countdownRef.current) clearInterval(countdownRef.current);
                  setCountdown(0);
                }}
                className="text-xs text-slate-400 hover:text-slate-600 transition"
              >
                ← Use a different email
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}