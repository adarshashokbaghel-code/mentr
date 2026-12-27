"use client";

import { PremiumExploreDialog } from "@/components/mentr-pricing/premium-explore-dialog";
import {
  LpBadge,
  LpBlob,
  LpGridBg,
} from "@/components/landing/lp/shared";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  Crown,
  Headphones,
  Infinity as InfinityIcon,
  MessageCircle,
  Shield,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

/** Full-bleed shell — edges breathe on phone, wide on desktop. */
const SHELL =
  "mx-auto w-full min-w-0 max-w-[1400px] px-4 sm:px-6 lg:px-10 xl:px-12";

type PlanLine = {
  title: string;
  detail: string;
};

const FREE_LINES: PlanLine[] = [
  {
    title: "Your mentor profile, live forever",
    detail: "Parents can find you in search. No listing fee, ever.",
  },
  {
    title: "Requests can still arrive",
    detail:
      "Parents never pay. On Free you will not see who booked, and you cannot reply until Premium.",
  },
  {
    title: "Requirements board access",
    detail: "Browse parent posts and pitch up to 2 times every day.",
  },
  {
    title: "Keep 100% of your fees",
    detail: "Mentr takes no commission on tutoring.",
  },
  {
    title: "Dashboard & profile basics",
    detail: "Schedule, profile, and simple analytics included.",
  },
];

const PREMIUM_LINES: PlanLine[] = [
  {
    title: "See parent requests",
    detail: "Name, phone, and WhatsApp, then accept the demo.",
  },
  {
    title: "Unlimited pitches every day",
    detail: "No 2-a-day cap — pitch every parent post that fits you.",
  },
  {
    title: "Parent directory",
    detail: "Browse parents who joined Mentr and reach out.",
  },
  {
    title: "Featured on the Mentr landing page",
    detail: "Extra discoverability up front for Premium mentors.",
  },
  {
    title: "Premium badge on your profile",
    detail: "Signal seriousness to parents scanning mentors.",
  },
  {
    title: "Dedicated SPOC (real human)",
    detail: "One person for onboarding, process, and product issues.",
  },
];

const COMPARE: {
  label: string;
  why: string;
  free: string | boolean;
  premium: string | boolean;
}[] = [
  {
    label: "Appear in parent search",
    why: "Can parents find your profile?",
    free: true,
    premium: true,
  },
  {
    label: "Parents contact you",
    why: "Do they need to pay to reach you?",
    free: "Yes — free for parents",
    premium: "Yes — free for parents",
  },
  {
    label: "Board pitches / day",
    why: "How often can you reply to parent posts?",
    free: "2 / day",
    premium: "Unlimited",
  },
  {
    label: "See who asked and reply",
    why: "Can you see the parent’s name and number?",
    free: "Subject, class, area, time",
    premium: "Yes — name, phone, WhatsApp",
  },
  {
    label: "Parent directory",
    why: "Browse parents who joined Mentr",
    free: false,
    premium: true,
  },
  {
    label: "Featured on landing page",
    why: "Extra placement on mentr.in home",
    free: false,
    premium: true,
  },
  {
    label: "Dedicated SPOC",
    why: "Named human for help & onboarding",
    free: false,
    premium: true,
  },
  {
    label: "Premium badge",
    why: "Shown on your mentor profile",
    free: false,
    premium: true,
  },
];

const FAQS: { q: string; a: string }[] = [
  {
    q: "What is Mentr Premium for mentors?",
    a: "Premium is ₹199/month. You see the parent who asked — name, phone, WhatsApp — and you can accept and reply. Unlimited pitches, the parent directory, badge, featured listing, and SPOC stay included.",
  },
  {
    q: "Do parents need Premium to contact mentors?",
    a: "No. Parents can search, shortlist, and book a demo without paying. The request still reaches the tutor.",
  },
  {
    q: "Is the Free plan really free forever?",
    a: "Yes. List free. Pitch 2 times a day. A parent can still send a request, but on Free the request stays locked: you will not see who booked, and you cannot reply until Premium. We do not charge a platform commission on your tutoring fees.",
  },
  {
    q: "How much is Premium?",
    a: "₹199 for 1 month, ₹499 for 3 months, or ₹1,499 for 12 months. The price you see is the price you pay — we do not add GST on top.",
  },
  {
    q: "Do you charge GST? Will I get a GST invoice?",
    a: "We do not collect GST on top of the displayed Premium price. Payments are processed through Razorpay on an individual merchant account. Because of that setup, we currently do not issue GST tax invoices. You will receive a Razorpay payment confirmation for your records. This is not tax advice — if your organisation needs a GST invoice before buying, email hello@mentr.in first.",
  },
  {
    q: "How do payments work?",
    a: "Checkout is handled securely via Razorpay (UPI, cards, and other methods Razorpay supports in India). Mentr does not store your full card details. After a successful payment, Premium features activate on your mentor account once verification is complete.",
  },
  {
    q: "What happens when my Premium period ends?",
    a: "When the paid months run out, Premium tools pause and you return to Free. Your profile stays live. Open Explore (or Renew on your dashboard) to buy another period.",
  },
  {
    q: "How do cancellations and refunds work?",
    a: "Premium is charged for access to the features in your plan for the months you select (directory tools, unlocks, pitches, and related Premium benefits). Once that period is active, fees are not refunded for how outreach or conversations go on your side. If you were charged but Premium never activated, or you were charged twice, email hello@mentr.in with your Razorpay receipt and we’ll sort it out.",
  },
  {
    q: "What does the SPOC do?",
    a: "Your SPOC is a real person on the Mentr team who can walk you through Premium tools, help with profile or pitch issues, and escalate technical problems. Think of them as your short-cut when you are stuck — not a sales bot.",
  },
  {
    q: "Will Free mentors still appear in search?",
    a: "Yes. Free mentors remain fully discoverable. Premium adds featured slots on the landing page and stronger outreach tools; it does not hide Free mentors from parents.",
  },
];

function CellValue({
  value,
  dark,
}: {
  value: string | boolean;
  dark?: boolean;
}) {
  if (value === true) {
    return (
      <span
        className={cn(
          "inline-flex h-8 w-8 items-center justify-center rounded-full",
          dark ? "bg-sage text-white" : "bg-sage-wash text-sage",
        )}
      >
        <Check className="h-4 w-4" strokeWidth={2.5} />
      </span>
    );
  }
  if (value === false) {
    return (
      <span
        className={cn(
          "inline-flex h-8 w-8 items-center justify-center rounded-full",
          dark ? "bg-white/10 text-white/35" : "bg-cream text-muted/40",
        )}
      >
        <X className="h-4 w-4" />
      </span>
    );
  }
  return (
    <span
      className={cn(
        "max-w-[11rem] text-center text-sm font-bold leading-snug",
        dark ? "text-white" : "text-ink",
      )}
    >
      {value}
    </span>
  );
}

function PricingFaq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {FAQS.map((faq, i) => {
        const isOpen = open === i;
        return (
          <div
            key={faq.q}
            className="overflow-hidden rounded-2xl border border-hairline bg-white shadow-[0_8px_24px_rgba(26,35,28,0.06)]"
          >
            <button
              type="button"
              className="flex w-full min-w-0 items-start justify-between gap-3 px-4 py-4 text-left transition hover:bg-cream/70 sm:px-5"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
            >
              <span className="min-w-0 flex-1 text-[15px] font-bold leading-snug text-ink sm:text-base">
                {faq.q}
              </span>
              <ChevronDown
                className={cn(
                  "mt-0.5 h-5 w-5 shrink-0 text-ink transition-transform duration-200",
                  isOpen && "rotate-180",
                )}
              />
            </button>
            {isOpen ? (
              <div className="border-t border-hairline bg-cream px-4 py-4 sm:px-5">
                <p className="text-[15px] leading-relaxed text-muted">{faq.a}</p>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function PlanFeatureList({
  lines,
  variant,
}: {
  lines: PlanLine[];
  variant: "free" | "premium";
}) {
  const premium = variant === "premium";
  return (
    <ul className="mt-5 flex flex-1 flex-col gap-4">
      {lines.map((line) => (
        <li key={line.title} className="flex min-w-0 gap-3">
          <span
            className={cn(
              "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
              premium ? "bg-sage text-white" : "bg-sage-wash text-sage",
            )}
          >
            <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
          </span>
          <div className="min-w-0">
            <p
              className={cn(
                "text-[15px] font-bold leading-snug",
                premium ? "text-white" : "text-ink",
              )}
            >
              {line.title}
            </p>
            <p
              className={cn(
                "mt-0.5 text-sm leading-relaxed",
                premium ? "text-white/65" : "text-muted",
              )}
            >
              {line.detail}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function MentrPricingPage() {
  const [exploreOpen, setExploreOpen] = useState(false);

  function openExplore() {
    setExploreOpen(true);
  }

  return (
    <main className="min-h-screen w-full min-w-0 overflow-x-hidden bg-cream">
      {/* ── Hero — cream, brand-first, matches Mentr LPs ── */}
      <section className="relative w-full overflow-hidden border-b border-hairline bg-cream">
        <LpGridBg className="opacity-25" />
        <LpBlob
          color="rgba(47,158,110,0.12)"
          size={360}
          className="-right-24 -top-20"
        />
        <LpBlob
          color="rgba(255,154,77,0.1)"
          size={280}
          className="-left-20 bottom-0"
        />

        <div
          className={cn(
            SHELL,
            "relative grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12 lg:py-16",
          )}
        >
          <div className="min-w-0 text-center lg:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">
              <LpBadge>
                <Shield className="h-3.5 w-3.5 text-sage" />
                Mentor plans
              </LpBadge>
              <LpBadge>
                <Sparkles className="h-3.5 w-3.5 text-coral" />
                No lead fees
              </LpBadge>
            </div>

            <p className="mt-5 text-2xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
              Mentr
            </p>

            <h1 className="mt-3 text-balance text-[1.4rem] font-bold leading-[1.12] tracking-tight text-ink sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">
              Parents never pay.
              <span className="mt-1.5 block text-coral">
                You pay only when you want the parent’s number.
              </span>
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base lg:mx-0">
              List free. Pitch 2 times a day. Premium is ₹199/month to see
              parent requests and call or WhatsApp.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
              <span className="inline-flex items-center rounded-full border border-hairline bg-white px-3 py-1 text-xs font-bold text-ink">
                Free ₹0
              </span>
              <span className="inline-flex items-center rounded-full border border-hairline bg-butter px-3 py-1 text-xs font-bold text-ink">
                Premium ₹199/month
              </span>
              <span className="inline-flex items-center rounded-full border border-hairline bg-cream-band px-3 py-1 text-xs font-semibold text-muted">
                No GST on top
              </span>
            </div>

            <div className="mt-7 flex w-full flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <a href="#plans" className="w-full sm:w-auto">
                <Button size="lg" className="h-12 w-full sm:min-w-[148px]">
                  See plans
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </a>
              <a href="#compare" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="secondary"
                  className="h-12 w-full border border-hairline sm:min-w-[148px]"
                >
                  Free vs Premium
                </Button>
              </a>
            </div>

            <p className="mt-4 text-xs text-muted">
              Razorpay checkout · billed in INR ·{" "}
              <Link
                href="/pricing"
                className="font-semibold text-coral underline-offset-2 hover:underline"
              >
                Full Premium guide
              </Link>
            </p>
          </div>

          {/* Plan preview — sits beside copy on desktop */}
          <div className="mx-auto grid w-full min-w-0 max-w-md gap-3 sm:max-w-lg lg:mx-0 lg:max-w-none">
            <div className="rounded-2xl border border-hairline bg-white p-4 shadow-[0_8px_24px_rgba(26,35,28,0.06)] sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-ink">Free</p>
                <span className="text-[11px] font-bold uppercase tracking-wide text-muted">
                  Forever
                </span>
              </div>
              <p className="mt-2 text-3xl font-bold tracking-tight text-ink">
                ₹0
              </p>
              <p className="mt-1 text-sm text-muted">
                List free. Pitch 2 times a day.
              </p>
            </div>
            <div className="rounded-2xl border border-hairline bg-ink p-4 text-white shadow-[0_8px_24px_rgba(26,35,28,0.06)] sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-sm font-bold">
                  <Crown className="h-4 w-4 text-butter" />
                  Premium
                </p>
                <span className="border border-butter bg-butter px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink">
                  Popular
                </span>
              </div>
              <p className="mt-2 text-3xl font-bold tracking-tight">
                ₹199
                <span className="ml-1 text-sm font-semibold text-white/55">
                  /mo
                </span>
              </p>
              <p className="mt-1 text-sm text-white/65">
                See the parent who asked. Call or WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trust strip — full width ── */}
      <section className="w-full border-b border-hairline bg-cream-band">
        <div
          className={cn(
            SHELL,
            "grid gap-0 divide-y divide-hairline sm:grid-cols-3 sm:divide-x sm:divide-y-0",
          )}
        >
          {[
            {
              icon: Shield,
              title: "Parents stay free",
              body: "Premium is mentor-side only. Parents always reach tutors for free.",
            },
            {
              icon: InfinityIcon,
              title: "No commission",
              body: "Keep 100% of session fees. Mentr never takes a cut.",
            },
            {
              icon: Headphones,
              title: "Human SPOC on Premium",
              body: "A real person for onboarding and sticky issues — not a chatbot.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex min-w-0 gap-3 px-0 py-5 sm:px-5 sm:py-7 lg:px-8"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-hairline bg-white text-sage">
                <item.icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink">{item.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  {item.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Plans — full width cards ── */}
      <section id="plans" className="scroll-mt-20 w-full py-12 sm:py-16 lg:py-20">
        <div className={SHELL}>
          <div className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-coral">
              Plans
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Choose how you grow on Mentr
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted">
              Two options. No hidden lead fees. Your tutoring rates stay between
              you and the parent.
            </p>
          </div>

          <div className="mt-10 grid w-full min-w-0 gap-5 lg:grid-cols-2 lg:gap-8">
            {/* Free */}
            <article className="flex min-w-0 flex-col rounded-2xl border border-hairline bg-white p-5 shadow-[0_8px_24px_rgba(26,35,28,0.06)] sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-lg font-bold text-ink">Free</p>
                  <p className="mt-1 text-sm text-muted">
                    For every mentor & tutor
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-hairline bg-cream px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ink">
                  Forever
                </span>
              </div>

              <div className="mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="text-5xl font-bold tracking-tight text-ink sm:text-6xl">
                  ₹0
                </span>
                <span className="text-sm font-bold text-muted">/ forever</span>
              </div>
              <p className="mt-2 text-sm text-muted">
                No card. Core mentoring stays free.
              </p>

              <div className="my-6 h-0.5 w-full bg-ink/10" />

              <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">
                What you can do on Free
              </p>
              <PlanFeatureList lines={FREE_LINES} variant="free" />

              <p className="mt-6 text-xs font-bold uppercase tracking-[0.14em] text-muted">
                What stays locked
              </p>
              <ul className="mt-3 flex flex-col gap-2.5">
                {[
                  "You will not see who booked the demo",
                  "Name, phone, and WhatsApp stay hidden",
                  "You cannot accept the demo or reply until Premium",
                ].map((line) => (
                  <li
                    key={line}
                    className="flex gap-2 text-sm leading-snug text-muted"
                  >
                    <X className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <Link href="/faculty/signup" className="mt-8 block w-full">
                <Button
                  variant="secondary"
                  className="h-12 w-full border border-hairline"
                  size="lg"
                >
                  Start free
                </Button>
              </Link>
            </article>

            {/* Premium */}
            <article className="relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-hairline bg-ink p-5 text-white shadow-[0_8px_24px_rgba(26,35,28,0.06)] sm:p-8">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-20 -top-16 h-56 w-56 rounded-full bg-sage/30 blur-3xl"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute -bottom-24 -left-12 h-52 w-52 rounded-full bg-coral/25 blur-3xl"
              />

              <div className="relative flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-lg font-bold text-white">
                    <Crown className="h-5 w-5 shrink-0 text-butter" />
                    Premium
                  </p>
                  <p className="mt-1 text-sm text-white/65">
                    For mentors ready to pitch more
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-butter bg-butter px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ink">
                  <Sparkles className="h-3 w-3" />
                  Most chosen
                </span>
              </div>

              <div className="relative mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="text-5xl font-bold tracking-tight text-white sm:text-6xl">
                  ₹199
                </span>
                <span className="text-sm font-bold text-white/55">/ month</span>
              </div>
              <p className="relative mt-2 text-sm text-white/65">
                See the parent who asked. Call or WhatsApp. ₹199/month.
              </p>

              <div className="relative my-6 h-px w-full bg-white/15" />

              <p className="relative text-xs font-bold uppercase tracking-[0.14em] text-butter">
                Everything in Free, plus
              </p>
              <PlanFeatureList lines={PREMIUM_LINES} variant="premium" />

              <Button
                type="button"
                size="lg"
                onClick={openExplore}
                className="relative mt-8 h-12 w-full bg-butter text-ink hover:bg-butter-deep"
              >
                Explore
                <ArrowRight className="h-4 w-4" />
              </Button>
              <p className="relative mt-3 text-center text-[11px] text-white/40">
                Choose duration and pay securely with Razorpay
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* ── Compare — mobile cards, desktop table ── */}
      <section
        id="compare"
        className="scroll-mt-20 w-full border-y border-hairline bg-white py-12 sm:py-16 lg:py-20"
      >
        <div className={SHELL}>
          <div className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-coral">
              Compare
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Free vs Premium — in plain English
            </h2>
            <p className="mt-3 text-base text-muted">
              Each row is one decision mentors actually make. Not jargon.
            </p>
          </div>

          {/* Mobile: stacked feature cards */}
          <div className="mt-8 space-y-4 md:hidden">
            {COMPARE.map((row) => (
              <div
                key={row.label}
                className="min-w-0 rounded-2xl border border-hairline bg-cream p-4 shadow-[0_8px_24px_rgba(26,35,28,0.06)]"
              >
                <p className="text-base font-bold text-ink">{row.label}</p>
                <p className="mt-1 text-sm text-muted">{row.why}</p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="min-w-0 rounded-xl border border-hairline bg-white p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-muted">
                      Free
                    </p>
                    <div className="mt-2 flex justify-center">
                      <CellValue value={row.free} />
                    </div>
                  </div>
                  <div className="min-w-0 rounded-xl border border-sage bg-ink p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-butter">
                      Premium
                    </p>
                    <div className="mt-2 flex justify-center">
                      <CellValue value={row.premium} dark />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop: full-width table */}
          <div className="mt-8 hidden w-full min-w-0 overflow-hidden rounded-2xl border border-hairline shadow-[0_8px_24px_rgba(26,35,28,0.06)] md:block">
            <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,0.9fr)_minmax(0,0.9fr)] border-b border-hairline bg-cream-band px-5 py-4 text-xs font-bold uppercase tracking-wide text-muted">
              <span>What you care about</span>
              <span className="text-center">Free</span>
              <span className="text-center text-sage">Premium</span>
            </div>
            {COMPARE.map((row, i) => (
              <div
                key={row.label}
                className={cn(
                  "grid grid-cols-[minmax(0,1.6fr)_minmax(0,0.9fr)_minmax(0,0.9fr)] items-center gap-3 px-5 py-4",
                  i % 2 === 1 && "bg-cream/60",
                  i < COMPARE.length - 1 && "border-b border-hairline",
                )}
              >
                <div className="min-w-0 pr-2">
                  <p className="text-sm font-bold text-ink">{row.label}</p>
                  <p className="mt-0.5 text-xs text-muted">{row.why}</p>
                </div>
                <div className="flex justify-center">
                  <CellValue value={row.free} />
                </div>
                <div className="flex justify-center">
                  <CellValue value={row.premium} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How Premium helps — outcome cards ── */}
      <section className="w-full bg-cream py-12 sm:py-16 lg:py-20">
        <div className={SHELL}>
          <div className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-coral">
              Why Premium
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Four upgrades that change your week
            </h2>
          </div>

          <div className="mt-10 grid w-full min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                icon: MessageCircle,
                title: "See who asked",
                body: "A parent requested you. Premium shows the name and number so you can call or WhatsApp.",
              },
              {
                icon: Users,
                title: "Pitch without a daily ceiling",
                body: "Free caps you at 2 board pitches/day. Premium removes that limit so active mentors can reply to every fit.",
              },
              {
                icon: Star,
                title: "Show up on the homepage",
                body: "Featured Premium mentors get landing-page placement so parents discover you without searching.",
              },
              {
                icon: Headphones,
                title: "Talk to a real SPOC",
                body: "Stuck on profile, pitches, or unlocks? A human on the Mentr team walks you through it.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="flex min-w-0 flex-col rounded-2xl border border-hairline bg-white p-5 shadow-[0_8px_24px_rgba(26,35,28,0.06)]"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-hairline bg-coral-wash text-coral">
                  <card.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-bold leading-snug text-ink">
                  {card.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                  {card.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA — full bleed ── */}
      <section
        id="get-premium"
        className="scroll-mt-20 w-full border-y border-hairline bg-ink py-12 sm:py-16"
      >
        <div className={cn(SHELL, "text-center")}>
          <BadgeCheck className="mx-auto h-9 w-9 text-butter" />
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Ready for Premium?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-white/65">
            Tap Explore on the Premium plan above to pick 1, 3, or 12 months and pay.
            Or open your dashboard anytime.
          </p>
          <div className="mx-auto mt-8 flex w-full max-w-md flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
            <a href="#plans" className="w-full sm:w-auto">
              <Button
                size="lg"
                className="h-12 w-full bg-butter text-ink hover:bg-butter-deep sm:min-w-[200px]"
              >
                Back to plans
              </Button>
            </a>
            <Link href="/dashboard" className="w-full sm:w-auto">
              <Button
                size="lg"
                variant="secondary"
                className="h-12 w-full border-white/25 bg-white/10 text-white hover:bg-white/15 sm:min-w-[200px]"
              >
                Open mentor dashboard
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section
        id="faq"
        className="scroll-mt-20 w-full bg-cream py-12 sm:py-16 lg:py-20"
      >
        <div className={cn(SHELL, "flex flex-col items-center")}>
          <div className="w-full max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-coral">
              FAQ
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Questions, answered plainly
            </h2>
          </div>
          <div className="mt-8 w-full max-w-3xl">
            <PricingFaq />
          </div>
        </div>
      </section>

      {/* ── Billing / legal ── */}
      <section
        id="legal"
        className="w-full border-t border-hairline bg-white py-12 sm:py-16"
      >
        <div className={cn(SHELL, "max-w-4xl space-y-10")}>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-coral">
              Billing & taxes
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              How we charge — in plain English
            </h2>
            <ul className="mt-5 space-y-3 text-[15px] leading-relaxed text-muted">
              <li className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                <span>
                  Listed Premium price is{" "}
                  <strong className="font-semibold text-ink">₹199 / month</strong>. We do{" "}
                  <strong className="font-semibold text-ink">
                    not add GST on top
                  </strong>{" "}
                  of that displayed amount.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                <span>
                  Payments run through{" "}
                  <strong className="font-semibold text-ink">Razorpay</strong> on
                  an individual merchant account. Mentr does not store your full
                  card or UPI credentials.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                <span>
                  We{" "}
                  <strong className="font-semibold text-ink">
                    do not issue GST tax invoices
                  </strong>
                  . You get a Razorpay payment confirmation for your records.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                <span>
                  Not tax advice. Need a GST invoice for your organisation?
                  Contact{" "}
                  <a
                    href="mailto:hello@mentr.in"
                    className="font-semibold text-coral underline-offset-2 hover:underline"
                  >
                    hello@mentr.in
                  </a>{" "}
                  before you pay.
                </span>
              </li>
            </ul>
          </div>

          <div className="h-0.5 w-full bg-ink/10" />

          <div>
            <h2 className="text-xl font-bold text-ink">Privacy (Premium)</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              We use your account email, mentor profile, and payment status to
              activate and support Premium. A parent who asked for you is shown
              only while Premium is active. Directory and board reveals stay a
              separate daily limit. Contacts are for arranging tutoring only —
              not for spam or resale. Payment data is handled by Razorpay. Read
              the{" "}
              <Link
                href="/privacy"
                className="font-semibold text-coral underline-offset-2 hover:underline"
              >
                Privacy policy
              </Link>
              .
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-ink">
              Terms for Premium mentors
            </h2>
            <ul className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-muted">
              <li className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
                Premium is optional. Free mentors keep core access.
              </li>
              <li className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
                Fair-use and anti-abuse rules still apply.
              </li>
              <li className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
                Featured placement is best-effort and may rotate — not a
                guarantee of student volume.
              </li>
              <li className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
                Premium lasts for the months you paid. When it ends, Free
                features stay; renew anytime from Explore or your dashboard.
              </li>
              <li className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
                Your plan covers access to the Premium features listed for the
                months you buy. Details live in our{" "}
                <Link
                  href="/terms"
                  className="font-semibold text-coral underline-offset-2 hover:underline"
                >
                  Terms of service
                </Link>{" "}
                and the refund FAQ above.
              </li>
              <li className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
                Platform rules in our{" "}
                <Link
                  href="/terms"
                  className="font-semibold text-coral underline-offset-2 hover:underline"
                >
                  Terms of service
                </Link>{" "}
                still apply.
              </li>
            </ul>
          </div>

          <p className="text-xs text-muted">
            Last updated: 27 December 2026 · Mentr ·{" "}
            <a
              href="mailto:hello@mentr.in"
              className="font-medium text-ink hover:underline"
            >
              hello@mentr.in
            </a>
          </p>
        </div>
      </section>

      <PremiumExploreDialog open={exploreOpen} onOpenChange={setExploreOpen} />
    </main>
  );
}
