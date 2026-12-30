"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { LegalConsentCheckbox } from "@/components/auth/legal-consent-checkbox";
import { trackSignUp } from "@/lib/analytics";
import { ApiError, authApi, saveToken, type AuthUser, type UserRole } from "@/lib/api";
import { resolveAcquisition } from "@/lib/marketing-client";
import { syncShortlistAfterAuth } from "@/lib/shortlist";
import { cn } from "@/lib/utils";
import { Loader2, Terminal, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";

type Intent = "login" | "signup";

const ROLES: { id: UserRole; label: string }[] = [
  { id: "parent", label: "Student / parent" },
  { id: "faculty", label: "Tutor" },
];

/** In-place email login for the public compiler. The page underneath never navigates. */
export function CompilerLoginDialog({
  light,
  onClose,
  onBeforeSignIn,
  onSignedIn,
}: {
  light: boolean;
  onClose: () => void;
  /** Runs after the code is verified and before the session is applied. */
  onBeforeSignIn?: (user: AuthUser) => void;
  onSignedIn: () => void;
}) {
  const { setUser } = useAuth();
  const [step, setStep] = useState<"email" | "otp">("email");
  const [intent, setIntent] = useState<Intent>("login");
  const [role, setRole] = useState<UserRole>("parent");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [isNewUser, setIsNewUser] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const acquisition = useMemo(() => resolveAcquisition(), []);
  const panelRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const otpRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeRef.current();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const items = [...panelRef.current.querySelectorAll<HTMLElement>("button:not(:disabled), input, a[href]")];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const inside = panelRef.current.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    (step === "otp" ? otpRef : emailRef).current?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  function request(nextIntent: Intent, nextRole: UserRole) {
    return authApi.sendOtp(
      email.trim(),
      nextIntent,
      nextRole,
      acquisition.registrationSource,
      { slug: acquisition.acquisitionSlug, kind: acquisition.acquisitionKind },
      nextIntent === "signup" ? { acceptedLegal: true } : undefined,
    );
  }

  function showCode(id: string, newUser: boolean, wait: number) {
    setSessionId(id);
    setIsNewUser(newUser);
    setCooldown(wait);
    setOtp("");
    setStep("otp");
  }

  async function sendCode() {
    if (busy) return;
    setError("");
    if (intent === "signup" && !accepted) {
      setError("Accept the terms to create your account.");
      return;
    }
    setBusy(true);
    try {
      let data;
      try {
        data = await request(intent, role);
      } catch (err) {
        const code = err instanceof ApiError ? err.data?.code : undefined;
        if (!(err instanceof ApiError) || (code !== "ROLE_MISMATCH" && code !== "EMAIL_EXISTS")) throw err;
        const actual = (err.data?.role as UserRole | undefined) ?? role;
        setRole(actual);
        setIntent("login");
        data = await request("login", actual);
      }
      showCode(data.sessionId, Boolean(data.isNewUser), 60);
    } catch (err) {
      const data = err instanceof ApiError ? err.data : undefined;
      if (data?.code === "NO_ACCOUNT" || data?.code === "LEGAL_CONSENT_REQUIRED") {
        setIntent("signup");
        setStep("email");
      } else if (data?.retryAfter && data.sessionId) {
        showCode(String(data.sessionId), Boolean(data.isNewUser), Number(data.retryAfter));
      } else {
        setError(err instanceof Error ? err.message : "Couldn’t send the code. Try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function verify(code: string) {
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const data = await authApi.verifyOtp({ email: email.trim(), sessionId, code });
      onBeforeSignIn?.(data.user);
      saveToken(data.token);
      setUser(data.user);
      if (isNewUser) trackSignUp({ userId: data.user.id, role: data.user.role });
      if (data.user.role === "parent" && data.profileCompleted) {
        void syncShortlistAfterAuth(data.user, setUser).catch(() => undefined);
      }
      onSignedIn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "That code didn’t work.");
      setBusy(false);
      otpRef.current?.select();
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (step === "email") void sendCode();
    else void verify(otp);
  }

  const signup = intent === "signup";
  const muted = light ? "text-[#5a6b7d]" : "text-white/60";
  const border = light ? "border-[#d5dee8]" : "border-white/15";
  const field = cn(
    "h-11 w-full rounded-[4px] border px-3 text-[16px] outline-none transition sm:text-[14.5px]",
    border,
    light
      ? "bg-white text-[#1c2836] placeholder:text-[#9aa7b5] focus:border-[#3d84c6] focus:ring-2 focus:ring-[#3d84c6]/15"
      : "bg-[#101820] text-white placeholder:text-white/30 focus:border-[#7eb6ea] focus:ring-2 focus:ring-[#7eb6ea]/20",
  );
  const link = cn("font-semibold hover:underline underline-offset-2", light ? "text-[#2f6fad]" : "text-[#9ec9ec]");

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compiler-login-title"
      aria-describedby="compiler-login-desc"
    >
      <div className="absolute inset-0 bg-[#101820]/50 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        data-lenis-prevent
        className={cn(
          "relative max-h-[calc(100dvh-2rem)] w-full max-w-[400px] overflow-y-auto rounded-[6px] border p-6 shadow-[0_20px_50px_rgba(16,24,32,0.25)]",
          border,
          light ? "bg-white text-[#1c2836]" : "bg-[#1c2836] text-white",
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className={cn(
            "absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-[4px] transition",
            light ? "text-[#6b7c90] hover:bg-black/5 hover:text-[#1c2836]" : "text-white/55 hover:bg-white/10 hover:text-white",
          )}
        >
          <X className="h-4 w-4" />
        </button>

        <span className="flex h-9 w-9 items-center justify-center rounded-[4px] bg-[#3d84c6] text-white" aria-hidden>
          <Terminal className="h-4 w-4" />
        </span>
        <h2 id="compiler-login-title" className="mt-4 text-[19px] font-bold leading-tight tracking-tight">
          {step === "otp" ? "Check your email" : signup ? "Create your account" : "Log in to keep coding"}
        </h2>
        <p id="compiler-login-desc" className={cn("mt-1.5 text-[14px] leading-relaxed", muted)}>
          {step === "otp" ? (
            <>
              Enter the 6-digit code sent to <span className={cn("break-all font-semibold", light ? "text-[#1c2836]" : "text-white")}>{email.trim()}</span>.
            </>
          ) : signup ? (
            "You’re new here. Set up a free account and your code will be right where you left it."
          ) : (
            "Use your email to log in or sign up. Your code stays right where you left it."
          )}
        </p>

        <form onSubmit={onSubmit} className="mt-5">
          {step === "email" ? (
            <>
              <label htmlFor="compiler-login-email" className="mb-1.5 block text-[13px] font-semibold">
                Email
              </label>
              <input
                id="compiler-login-email"
                ref={emailRef}
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                  setIntent("login");
                  setRole("parent");
                }}
                placeholder="you@example.com"
                className={field}
              />
              {signup && (
                <>
                  <p className="mb-1.5 mt-4 text-[13px] font-semibold" id="compiler-login-role">
                    I am a
                  </p>
                  <div role="group" aria-labelledby="compiler-login-role" className={cn("grid grid-cols-2 gap-1 rounded-[4px] border p-1", border)}>
                    {ROLES.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        aria-pressed={role === r.id}
                        onClick={() => setRole(r.id)}
                        className={cn(
                          "h-8 rounded-[3px] text-[13px] font-semibold transition",
                          role === r.id
                            ? light
                              ? "bg-[#e7f1fb] text-[#1e5a94]"
                              : "bg-[#7eb6ea]/20 text-[#c5dff5]"
                            : muted,
                        )}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                  <LegalConsentCheckbox
                    id="compiler-legal-consent"
                    checked={accepted}
                    onCheckedChange={(v) => {
                      setAccepted(v);
                      setError("");
                    }}
                    linkClassName={cn("font-semibold underline underline-offset-2", light ? "text-[#1c2836]" : "text-white")}
                    className={cn(
                      "mt-4 [&_label]:text-[12.5px]",
                      light
                        ? "[&_label]:text-[#5a6b7d]"
                        : "[&_label]:text-white/60 [&_[data-state=checked]]:border-[#7eb6ea] [&_[data-state=checked]]:bg-[#3d84c6]",
                    )}
                  />
                </>
              )}
            </>
          ) : (
            <input
              ref={otpRef}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              aria-label="6-digit code"
              required
              value={otp}
              readOnly={busy}
              onChange={(e) => {
                const next = e.target.value.replace(/\D/g, "").slice(0, 6);
                setOtp(next);
                setError("");
                if (next.length === 6) void verify(next);
              }}
              placeholder="000000"
              className={cn(field, "h-12 text-center font-mono text-[22px] tracking-[0.4em] sm:text-[22px]")}
            />
          )}

          {error && (
            <p role="alert" className={cn("mt-3 text-[13px] font-medium", light ? "text-[#c2410c]" : "text-[#fdba74]")}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy || (step === "email" ? !email.trim() || (signup && !accepted) : otp.length < 6)}
            className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-[4px] bg-[#3d84c6] text-[14.5px] font-semibold text-white transition hover:bg-[#2f6fad] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {step === "otp" ? "Verify and continue" : signup ? "Create account" : "Continue"}
          </button>
        </form>

        {step === "otp" ? (
          <div className="mt-4 flex items-center justify-between text-[13px]">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setStep("email");
                setIntent("login");
                setRole("parent");
                setOtp("");
                setError("");
              }}
              className={cn("hover:underline underline-offset-2", muted)}
            >
              Change email
            </button>
            <button type="button" disabled={busy || cooldown > 0} onClick={() => void sendCode()} className={cooldown > 0 ? muted : link}>
              {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
            </button>
          </div>
        ) : (
          !signup && <p className={cn("mt-4 text-center text-[12.5px]", muted)}>We’ll email you a one-time code. No password needed.</p>
        )}
      </div>
    </div>,
    document.body,
  );
}
