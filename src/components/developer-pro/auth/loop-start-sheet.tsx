"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { LegalConsentCheckbox } from "@/components/auth/legal-consent-checkbox";
import { LoopLogo } from "@/components/developer-pro/devpro-mark";
import { ApiError, authApi, saveToken, type UserRole } from "@/lib/api";
import { markLoopJoined, resolveLoopAcquisition } from "@/lib/marketing-client";
import { cn } from "@/lib/utils";
import { ArrowLeft, ArrowRight, Check, GraduationCap, Loader2, Users, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Tab = "signup" | "login";

const PERKS = ["DSA + aptitude practice", "Progress saved to your account", "Same login as Mentr"] as const;

/** Loop-themed OTP sheet — same authApi / parent|faculty flow as Learn Python. */
export function LoopStartSheet({
  open,
  onClose,
  onSignedIn,
}: {
  open: boolean;
  onClose: () => void;
  onSignedIn: () => void;
}) {
  const { setUser } = useAuth();
  const [tab, setTab] = useState<Tab>("signup");
  const [role, setRole] = useState<UserRole>("parent");
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [otp, setOtp] = useState("");
  const [acceptedLegal, setAcceptedLegal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const acquisition = useMemo(() => resolveLoopAcquisition(), []);
  const emailRef = useRef<HTMLInputElement>(null);
  const otpRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => emailRef.current?.focus(), 260);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      clearTimeout(t);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  async function sendOtp(opts: { tab?: Tab; role?: UserRole; retried?: boolean } = {}) {
    const useTab = opts.tab ?? tab;
    const useRole = opts.role ?? role;
    setError("");
    if (useTab === "signup" && !acceptedLegal) {
      setError("Tick the box to accept the Terms and Privacy policy.");
      return;
    }
    setBusy(true);
    try {
      const data = await authApi.sendOtp(
        email.trim(),
        useTab,
        useRole,
        acquisition.registrationSource,
        { slug: acquisition.acquisitionSlug, kind: acquisition.acquisitionKind },
        useTab === "signup" ? { acceptedLegal: true } : undefined,
      );
      setSessionId(data.sessionId);
      setStep("otp");
      setCooldown(60);
      setTimeout(() => otpRef.current?.focus(), 50);
    } catch (err) {
      const code = err instanceof ApiError ? String(err.data?.code ?? "") : "";
      if (!opts.retried && code === "EMAIL_EXISTS") {
        setTab("login");
        setNote("You already have an account, so we’re logging you in.");
        setBusy(false);
        return sendOtp({ tab: "login", role: useRole, retried: true });
      }
      if (!opts.retried && code === "ROLE_MISMATCH" && err instanceof ApiError && err.data?.role) {
        const actual = err.data.role as UserRole;
        setRole(actual);
        setTab("login");
        setNote(
          `This email has a ${actual === "faculty" ? "tutor" : "parent"} account, so we’re logging you in with it.`,
        );
        setBusy(false);
        return sendOtp({ tab: "login", role: actual, retried: true });
      }
      if (code === "NO_ACCOUNT") {
        setTab("signup");
        setNote("");
        setError("No account with this email yet. Accept the terms below to create one.");
      } else {
        setError(err instanceof Error ? err.message : "Couldn’t send the code. Try again.");
      }
      if (err instanceof ApiError && err.data?.retryAfter) setCooldown(Number(err.data.retryAfter));
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp() {
    setError("");
    setBusy(true);
    try {
      const data = await authApi.verifyOtp({ email: email.trim(), sessionId, code: otp.trim() });
      saveToken(data.token);
      setUser(data.user);
      markLoopJoined();
      onSignedIn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "That code didn’t work.");
      setBusy(false);
    }
  }

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="loop-start-title"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-[#17161a]/40 backdrop-blur-[4px]"
      />

      <div className="loop-ground relative z-10 flex max-h-[94dvh] w-full max-w-[400px] flex-col overflow-hidden rounded-t-2xl border border-rule bg-loop-card text-type shadow-[0_24px_80px_rgba(23,22,26,0.22)] sm:rounded-2xl">
        {/* Light header — ink Loop mark stays readable */}
        <div className="relative shrink-0 border-b border-rule bg-loop-card px-5 pb-5 pt-4 sm:px-6 sm:pt-5">
          <span className="mx-auto mb-3 block h-1 w-9 rounded-full bg-type/15 sm:hidden" aria-hidden />

          <div className="flex items-center justify-between gap-3">
            <div className="overflow-visible py-1">
              <LoopLogo plain className="loop-mark--mini !h-8" />
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-quiet transition hover:bg-field hover:text-type"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <h2
            id="loop-start-title"
            className="mt-3 font-loop text-[22px] font-medium leading-tight tracking-[-0.03em] text-type sm:text-[24px]"
          >
            {step === "otp" ? "Check your email" : "Sign in to solve"}
          </h2>
          {step === "email" && (
            <ul className="mt-3 space-y-1.5">
              {PERKS.map((p) => (
                <li key={p} className="flex items-center gap-2 text-[13px] text-quiet">
                  <Check className="h-3.5 w-3.5 shrink-0 text-cobalt-600" strokeWidth={2.75} />
                  {p}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="overflow-y-auto bg-loop-card px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 sm:px-6 sm:pb-6">
          {step === "email" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendOtp();
              }}
              className="space-y-4"
            >
              <div>
                <p className="font-loop-mono text-[10px] uppercase tracking-[0.14em] text-quiet">I am a</p>
                <div className="mt-2 grid grid-cols-2 overflow-hidden rounded-lg border border-rule">
                  {(
                    [
                      { id: "parent", label: "Parent / student", icon: Users },
                      { id: "faculty", label: "Tutor", icon: GraduationCap },
                    ] as const
                  ).map((r, i) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        setRole(r.id);
                        setError("");
                        setNote("");
                      }}
                      aria-pressed={role === r.id}
                      className={cn(
                        "flex items-center justify-center gap-1.5 px-2 py-2.5 text-[13px] font-medium transition",
                        i > 0 && "border-l border-rule",
                        role === r.id ? "bg-type text-white" : "text-quiet hover:text-type",
                      )}
                    >
                      <r.icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{r.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <label className="block">
                <span className="font-loop-mono text-[10px] uppercase tracking-[0.14em] text-quiet">Email</span>
                <input
                  ref={emailRef}
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  className="mt-2 h-11 w-full rounded-lg border border-rule bg-loop-card px-3.5 text-[15px] text-type outline-none transition placeholder:text-faint focus:border-cobalt-500"
                />
              </label>

              {tab === "signup" && (
                <LegalConsentCheckbox
                  id="loop-legal-consent"
                  checked={acceptedLegal}
                  onCheckedChange={setAcceptedLegal}
                  className="[&_label]:items-start [&_label]:gap-2.5 [&_label_span]:min-w-0 [&_label_span]:flex-1"
                  linkClassName="font-medium text-type underline underline-offset-2 hover:text-cobalt-600"
                />
              )}

              {note ? <p className="text-[13px] font-medium text-emerald-700">{note}</p> : null}
              {error ? <p className="text-[13px] font-medium text-ember-600">{error}</p> : null}

              <button
                type="submit"
                disabled={busy || !email.trim() || (tab === "signup" && !acceptedLegal)}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-cobalt-600 text-[14px] font-medium text-white transition hover:bg-cobalt-600/90 disabled:cursor-not-allowed disabled:opacity-55"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    {tab === "signup" ? "Get my code" : "Send login code"}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <p className="text-center text-[13px] text-quiet">
                {tab === "signup" ? "Already have an account?" : "New to Loop?"}{" "}
                <button
                  type="button"
                  onClick={() => {
                    setTab(tab === "signup" ? "login" : "signup");
                    setError("");
                    setNote("");
                  }}
                  className="font-medium text-type underline underline-offset-4"
                >
                  {tab === "signup" ? "Log in" : "Create a free account"}
                </button>
              </p>
            </form>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void verifyOtp();
              }}
              className="space-y-4"
            >
              <p className="text-[14px] text-quiet">
                We sent a code to <span className="font-medium text-type">{email}</span>
              </p>
              {note ? <p className="text-[13px] font-medium text-emerald-700">{note}</p> : null}
              <label className="block">
                <span className="font-loop-mono text-[10px] uppercase tracking-[0.14em] text-quiet">
                  6-digit code
                </span>
                <input
                  ref={otpRef}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="••••••"
                  className="mt-2 h-12 w-full rounded-lg border border-rule bg-loop-card px-3.5 text-center font-loop-mono text-[22px] font-semibold tracking-[0.45em] text-type outline-none transition focus:border-cobalt-500"
                />
              </label>
              {error ? <p className="text-[13px] font-medium text-ember-600">{error}</p> : null}
              <button
                type="submit"
                disabled={busy || otp.length < 4}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-type text-[14px] font-medium text-white transition hover:bg-type/90 disabled:cursor-not-allowed disabled:opacity-55"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Verify & continue
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
              <div className="flex items-center justify-between text-[13px] font-medium">
                <button
                  type="button"
                  onClick={() => {
                    setStep("email");
                    setOtp("");
                    setError("");
                  }}
                  className="inline-flex items-center gap-1 text-quiet hover:text-type"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Change email
                </button>
                <button
                  type="button"
                  disabled={busy || cooldown > 0}
                  onClick={() => void sendOtp({ retried: true })}
                  className="text-cobalt-600 disabled:text-faint"
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
