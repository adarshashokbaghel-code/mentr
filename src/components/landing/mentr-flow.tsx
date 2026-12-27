"use client";

import { cn } from "@/lib/utils";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  MessageCircle,
  Send,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

type Role = "parents" | "mentors";

const hardShadow = "shadow-[0_10px_28px_rgba(26,35,28,0.07)]";
const hardShadowSm = "shadow-[0_8px_24px_rgba(26,35,28,0.06)]";

const tabs: {
  id: Role;
  letter: string;
  label: string;
  blurb: string;
  letterBg: string;
}[] = [
  {
    id: "parents",
    letter: "P",
    label: "Parents & students",
    blurb: "Search or post · demo or pitch",
    letterBg: "bg-coral",
  },
  {
    id: "mentors",
    letter: "M",
    label: "Mentors",
    blurb: "List · pitch · approve · keep 100%",
    letterBg: "bg-sage",
  },
];

const content: Record<
  Role,
  {
    tag: string;
    headline: string;
    accent: string;
    description: string;
    steps: { title: string; desc: string }[];
    deltas: { label: string; other: string; champs: string }[];
    cta: string;
    ctaHref: string;
    secondary: string;
    secondaryHref: string;
  }
> = {
  parents: {
    tag: "Parents & students → Mentr",
    headline: "Search a tutor or post your need.",
    accent: "Demos, pitches, WhatsApp — free.",
    description:
      "Two free paths: search verified tutors by subject and book a demo, or post your requirement on the board and let tutors pitch you. A demo request goes to the tutor with the time you picked. Track the reply on your parent dashboard. On the board, your name stays hidden until you accept a pitch.",
    steps: [
      {
        title: "Search or post your requirement",
        desc: "Browse the directory, or post subject, class, area & budget anonymously.",
      },
      {
        title: "Compare options",
        desc: "Profiles with slots & credentials, or tutor pitches explaining their fit.",
      },
      {
        title: "Book a demo or accept a pitch",
        desc: "A demo if you already chose a tutor. A pitch if tutors came to you.",
      },
      {
        title: "Confirm, then continue directly",
        desc: "The tutor confirms the demo, or you accept a pitch. Then you arrange the rest.",
      },
      {
        title: "Arrange everything yourselves",
        desc: "Timing, fees, home or online — Mentr stays out of it. ₹0 forever.",
      },
    ],
    deltas: [
      { label: "Cost to parents", other: "Agent commissions", champs: "₹0" },
      { label: "Ways to find a tutor", other: "Search only", champs: "Search + board" },
      { label: "Middlemen involved", other: "Always", champs: "None" },
    ],
    cta: "Find a teacher",
    ctaHref: "/search",
    secondary: "Post a requirement",
    secondaryHref: "/parent/signup",
  },
  mentors: {
    tag: "Mentors → Mentr",
    headline: "Get found by parents.",
    accent: "Search listings & board pitches.",
    description:
      "List free with subjects, slots and credentials. Parents book a demo from your profile, or you pitch open posts on the board. On Free the request stays locked until Premium shows who asked. Every rupee stays yours.",
    steps: [
      {
        title: "Create your free listing",
        desc: "Subjects, areas, weekly slots — live in minutes.",
      },
      {
        title: "Get requests two ways",
        desc: "Demo bookings from search, or pitch open parent posts on the board.",
      },
      {
        title: "Confirm the ones that fit",
        desc: "A demo already includes the subject, class, and time. Premium shows the parent so you can reply.",
      },
      {
        title: "Continue directly",
        desc: "Premium lets you accept the demo or reply after a parent accepts your pitch. You keep 100% of fees.",
      },
    ],
    deltas: [
      { label: "Cost to list", other: "₹5,000+/yr", champs: "₹0" },
      { label: "Commission on fees", other: "15–30%", champs: "0%" },
      { label: "See who asked", other: "Pay per lead", champs: "Premium" },
    ],
    cta: "Create free listing",
    ctaHref: "/faculty/signup",
    secondary: "Faculty login",
    secondaryHref: "/faculty",
  },
};

export function MentrFlow({ embedded = false }: { embedded?: boolean }) {
  const [role, setRole] = useState<Role>("parents");
  const c = content[role];
  const Shell = embedded ? "div" : "section";

  return (
    <Shell
      id={embedded ? undefined : "how-mentr-works"}
      className={
        embedded
          ? "bg-cream py-6 sm:py-8"
          : "bg-white py-10 short:py-6 shorter:py-4 sm:py-16 short:sm:py-8 lg:py-24 short:lg:py-10"
      }
    >
      <div
        className={
          embedded
            ? "mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8"
            : "mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-8"
        }
      >
        {/* Header — matches "Switch to Mentr" */}
        {embedded ? null : (
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
              <span className="h-px w-5 bg-muted/50" aria-hidden />
              How Mentr works
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              One flow. <span className="text-coral">Both sides win.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Parents search tutors directly or post requirements and review
              pitches — faculty list, pitch, and approve who connects. Numbers
              stay private until a mentor accepts.
            </p>
          </div>
        )}

        {/* Role tabs */}
        <div
          className={cn(
            "mx-auto grid max-w-2xl gap-3 sm:grid-cols-2",
            embedded ? "mt-2" : "mt-10",
          )}
        >
          {tabs.map((tab) => {
            const isActive = role === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRole(tab.id)}
                className={cn(
                  "relative flex items-center gap-3 rounded-xl border bg-white px-3.5 py-3.5 text-left transition-all duration-150",
                  isActive
                    ? cn("border-ink", hardShadowSm)
                    : "border-ink/20 hover:border-ink/40",
                )}
              >
                {isActive && (
                  <span
                    className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-coral"
                    aria-hidden
                  />
                )}
                <span
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-sm font-bold text-white",
                    tab.letterBg,
                  )}
                >
                  {tab.letter}
                </span>
                <span className="min-w-0 pr-3">
                  <span className="block truncate text-sm font-bold text-ink">
                    {tab.label}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-muted">
                    {tab.blurb}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Split flow card */}
        <div
          className={cn(
            "mt-8 overflow-hidden rounded-2xl border border-hairline bg-white lg:grid lg:grid-cols-2",
            hardShadow,
          )}
        >
          {/* Left — story + steps */}
          <div
            className={cn(
              "flex flex-col justify-between p-7 sm:p-9 lg:p-10",
              role === "parents" ? "bg-butter" : "bg-lavender",
            )}
          >
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                {c.tag}
              </p>
              <h3 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-[32px] sm:leading-[1.15]">
                {c.headline}
                <span className="mt-1 block text-coral">{c.accent}</span>
              </h3>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink/70">
                {c.description}
              </p>

              <ol className="mt-7">
                {c.steps.map((step, i) => (
                  <li
                    key={step.title}
                    className="relative flex gap-3.5 pb-5 last:pb-0"
                  >
                    {i < c.steps.length - 1 && (
                      <span
                        aria-hidden
                        className="absolute left-[15px] top-9 h-[calc(100%-36px)] w-0.5 bg-ink/20"
                      />
                    )}
                    <span
                      className={cn(
                        "z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-hairline bg-white text-xs font-bold text-ink",
                        "shadow-[0_4px_12px_rgba(26,35,28,0.06)]",
                      )}
                    >
                      {i + 1}
                    </span>
                    <div className="pt-0.5">
                      <p className="text-sm font-bold text-ink">{step.title}</p>
                      <p className="mt-0.5 text-[13px] leading-snug text-ink/70">
                        {step.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={c.ctaHref}
                className={cn(
                  "inline-flex h-11 items-center gap-1.5 rounded-lg border border-hairline bg-coral px-5 text-sm font-bold text-white transition hover:bg-coral-dark",
                  hardShadowSm,
                )}
              >
                {c.cta}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={c.secondaryHref}
                className={cn(
                  "inline-flex h-11 items-center rounded-lg border border-hairline bg-white px-5 text-sm font-bold text-ink transition hover:bg-cream",
                  hardShadowSm,
                )}
              >
                {c.secondary}
              </Link>
            </div>
          </div>

          {/* Right — product mock + deltas */}
          <div className="flex flex-col border-t border-hairline bg-white lg:border-l lg:border-t-0">
            <div className="flex flex-1 items-center bg-cream-band/60 p-6 sm:p-8">
              {role === "parents" ? <ParentMock /> : <MentorMock />}
            </div>
            <div className="border-t border-hairline">
              {c.deltas.map((row, i) => (
                <div
                  key={row.label}
                  className={cn(
                    "flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-6 py-4 sm:px-8",
                    i < c.deltas.length - 1 && "border-b border-hairline",
                  )}
                >
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                    {row.label}
                  </p>
                  <p className="flex items-baseline gap-x-3">
                    <span className="text-base text-muted line-through decoration-muted/50">
                      {row.other}
                    </span>
                    <span className="text-lg font-bold text-ink sm:text-xl">
                      {row.champs}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Product mocks                                                       */
/* ------------------------------------------------------------------ */

function MockShell({
  url,
  children,
}: {
  url: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-xl border border-hairline bg-white",
        hardShadowSm,
      )}
    >
      <div className="flex items-center gap-2 border-b border-hairline bg-cream px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full border border-ink/40 bg-coral" />
        <span className="h-2.5 w-2.5 rounded-full border border-ink/40 bg-butter-deep" />
        <span className="h-2.5 w-2.5 rounded-full border border-ink/40 bg-sage" />
        <span className="ml-2 truncate text-[11px] font-bold text-muted">
          {url}
        </span>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

function ParentMock() {
  return (
    <MockShell url="mentr.in / teachers / profile">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-md border border-hairline bg-lavender text-sm font-bold text-ink">
          VT
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
            Verified tutor
            <BadgeCheck className="h-4 w-4 text-sage" />
          </p>
          <p className="text-xs font-medium text-muted">
            Mathematics · Class 9–12 · your area
          </p>
        </div>
        <span className="rounded-md border border-ink/20 bg-sage-wash px-2 py-1 text-[10px] font-bold text-sage">
          Open slots
        </span>
      </div>

      <div className="mt-3.5 rounded-lg border border-hairline/15 bg-cream p-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
          Demo · Class 10 Maths
        </p>
        <p className="mt-1.5 text-[13px] font-medium leading-snug text-ink">
          Saturday · 10:00 · Online · board exam focus
        </p>
        <div className="mt-2.5 flex justify-end">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md border border-hairline bg-coral px-3 py-1.5 text-[11px] font-bold text-white",
              "shadow-[0_4px_12px_rgba(26,35,28,0.06)]",
            )}
          >
            <Send className="h-3 w-3" />
            Book a demo
          </span>
        </div>
      </div>

      <div className="mt-3 space-y-2">
        <div className="flex items-center gap-2.5 rounded-lg border border-hairline/15 bg-butter/60 px-3 py-2.5">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-hairline bg-white">
            <Check className="h-3.5 w-3.5 text-ink" />
          </span>
          <p className="text-xs font-bold text-ink">
            Demo sent{" "}
            <span className="font-medium text-ink/60">
              — tutor can see your number
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2.5 rounded-lg border border-hairline bg-sage-wash px-3 py-2.5">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-hairline bg-sage">
            <MessageCircle className="h-3.5 w-3.5 text-white" />
          </span>
          <p className="text-xs font-bold text-ink">
            Confirmed — Saturday 10:00
          </p>
        </div>
      </div>
    </MockShell>
  );
}

function MentorMock() {
  return (
    <MockShell url="mentr.in / dashboard / requests">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-ink">Inbox</p>
        <span className="rounded-md border border-ink/20 bg-coral-wash px-2 py-1 text-[10px] font-bold text-coral">
          2 new
        </span>
      </div>

      <div className="mt-3 rounded-lg border border-hairline/15 bg-cream p-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-md border border-hairline bg-sky text-xs font-bold text-ink">
            RK
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-bold text-ink">Rohit Kulkarni</p>
            <p className="text-[11px] font-medium text-muted">
              Parent · HSR Layout · 2h ago
            </p>
          </div>
        </div>
        <p className="mt-2.5 rounded-md border border-ink/15 bg-white px-3 py-2 text-xs font-medium leading-snug text-ink">
          Class 10 Maths · Saturday 10:00 · Online · board exam focus
        </p>
        <div className="mt-3 flex items-center gap-2">
          <span
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-hairline bg-sage px-3 py-2 text-[11px] font-bold text-white",
              "shadow-[0_4px_12px_rgba(26,35,28,0.06)]",
            )}
          >
            <Check className="h-3.5 w-3.5" />
            Confirm
          </span>
          <span className="inline-flex flex-1 items-center justify-center rounded-md border border-hairline/30 bg-white px-3 py-2 text-[11px] font-bold text-muted">
            Decline
          </span>
        </div>
        <p className="mt-2 text-center text-[10px] font-bold text-muted">
          Confirm the slot. You already have Rohit&apos;s number.
        </p>
      </div>

      <div className="mt-3 flex items-center gap-2.5 rounded-lg border border-hairline bg-sage-wash px-3 py-2.5">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-hairline bg-sage">
          <Check className="h-3.5 w-3.5 text-white" />
        </span>
        <p className="text-xs font-bold text-ink">
          Confirmed{" "}
          <span className="font-medium text-ink/60">
            — Saturday 10:00. You keep 100% of fees.
          </span>
        </p>
      </div>
    </MockShell>
  );
}
