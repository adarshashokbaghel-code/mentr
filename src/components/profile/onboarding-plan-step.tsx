"use client";

import { cn } from "@/lib/utils";
import { Check, Crown, Lock } from "lucide-react";

export type OnboardingPlanId = "free" | "premium";

const FREE_CAN = [
  "Your profile is listed so parents can find you",
  "Demo requests can still land on your dashboard",
  "You can pitch 2 parent posts a day",
];

const FREE_CANNOT = [
  "You will not see who booked the demo",
  "Name, phone, and WhatsApp stay hidden",
  "You cannot accept the demo or reply",
];

const PREMIUM_CAN = [
  "See the parent’s name, phone, and WhatsApp",
  "Open the full demo request",
  "Accept the demo and reply to the parent",
  "Pitch unlimited parent posts",
  "Use the parent directory, Premium badge, featured listing, and SPOC",
];

type Props = {
  selected: OnboardingPlanId | null;
  onSelect: (plan: OnboardingPlanId) => void;
  disabled?: boolean;
};

export function OnboardingPlanStep({ selected, onSelect, disabled }: Props) {
  return (
    <div id="profile-plan" className="mx-auto mt-5 w-full max-w-[720px] space-y-4">
      <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 sm:gap-5">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onSelect("free")}
          aria-pressed={selected === "free"}
          className={cn(
            "flex min-h-0 w-full flex-col rounded-2xl border bg-white p-4 text-left transition sm:p-5",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30",
            "disabled:opacity-60",
            selected === "free"
              ? "border-ink/40 shadow-[0_0_0_1px_rgba(26,35,28,0.12)]"
              : "border-hairline hover:border-ink/25",
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                Free plan
              </p>
              <p className="mt-1 text-lg font-bold tracking-tight text-ink sm:text-xl">
                Listed, replies locked
              </p>
            </div>
            <span
              className={cn(
                "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition",
                selected === "free"
                  ? "border-ink bg-ink text-white"
                  : "border-hairline bg-cream text-transparent",
              )}
            >
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-3xl font-bold tracking-tight text-ink sm:text-5xl">
              ₹0
            </span>
            <span className="text-sm font-semibold text-muted">forever</span>
          </div>
          <p className="mt-2 text-[12px] leading-snug text-muted sm:text-[13px]">
            No card needed. Requests stay locked until Premium.
          </p>

          <div className="my-5 h-px w-full bg-hairline" />

          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
            What you can do
          </p>
          <ul className="mt-3 flex flex-col gap-2.5">
            {FREE_CAN.map((line) => (
              <li
                key={line}
                className="flex gap-2 text-[12px] leading-snug text-ink/80 sm:text-[13px]"
              >
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" />
                <span>{line}</span>
              </li>
            ))}
          </ul>

          <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
            What stays locked
          </p>
          <ul className="mt-3 flex flex-1 flex-col gap-2.5">
            {FREE_CANNOT.map((line) => (
              <li
                key={line}
                className="flex gap-2 text-[12px] leading-snug text-muted sm:text-[13px]"
              >
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-coral" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onSelect("premium")}
          aria-pressed={selected === "premium"}
          className={cn(
            "relative flex min-h-0 w-full flex-col overflow-hidden rounded-2xl border p-4 text-left transition sm:p-6",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-butter/60",
            "disabled:opacity-60",
            selected === "premium"
              ? "border-ink bg-ink text-white shadow-[0_8px_24px_rgba(26,35,28,0.06)]"
              : "border-ink bg-ink text-white shadow-[0_8px_24px_rgba(26,35,28,0.06)] hover:shadow-[0_8px_24px_rgba(26,35,28,0.06)]",
          )}
        >
          <div className="relative flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.12em] text-butter">
                  <Crown className="h-3.5 w-3.5" />
                  Premium plan
                </p>
              </div>
              <p className="mt-1 text-lg font-bold tracking-tight sm:text-xl">
                See and accept demos
              </p>
            </div>
            <span
              className={cn(
                "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition",
                selected === "premium"
                  ? "border-butter bg-butter text-ink"
                  : "border-white/35 bg-transparent text-transparent",
              )}
            >
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
          </div>

          <div className="relative mt-5 flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-3xl font-bold tracking-tight sm:text-5xl">
              ₹199
            </span>
            <span className="text-sm font-semibold text-white/55">/ month</span>
          </div>
          <p className="relative mt-2 text-[12px] leading-snug text-white/70 sm:text-[13px]">
            Or pay ₹499 for 3 months, or ₹1,499 for 12 months.
          </p>

          <div className="relative my-5 h-px w-full bg-white/15" />

          <p className="relative text-[11px] font-bold uppercase tracking-[0.12em] text-white/50">
            Everything in Free, plus
          </p>
          <ul className="relative mt-3 flex flex-1 flex-col gap-2.5">
            {PREMIUM_CAN.map((line) => (
              <li
                key={line}
                className="flex gap-2 text-[12px] leading-snug text-white/85 sm:text-[13px]"
              >
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-butter" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          <p className="relative mt-4 text-[12px] leading-snug text-white/60">
            Premium does not promise students. It lets you see the parent and
            reply to the demo.
          </p>
        </button>
      </div>

      <p className="text-center text-[12px] leading-relaxed text-muted">
        Parents never pay Mentr. You keep 100% of your tutoring fees on both
        plans.
      </p>
    </div>
  );
}
