"use client";

import { FacultyActionLink } from "@/components/auth/role-guard-link";
import {
  LpBlob,
  LpGridBg,
  LpLiveDot,
} from "@/components/landing/lp/shared";
import { BrowserFrame } from "@/components/ui/browser-frame";
import { Button } from "@/components/ui/button";
import { TestimonialAvatar } from "@/components/ui/testimonial-avatar";
import { useTestimonialNames } from "@/hooks/use-testimonial-names";
import { FACULTY_LP_TESTIMONIALS, testimonialName } from "@/lib/demo-users";
import { FAQS } from "@/lib/faqs";
import { GLOBAL_REACH_LINE } from "@/lib/seo";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Check,
  Megaphone,
  Plus,
  UserPlus,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export const FACULTY_PAGE_FAQS = FAQS.filter((item) =>
  [
    "How do faculty register and get contacted?",
    "Do I have to pay for leads or coins on Mentr?",
    "What is the requirements board?",
    "Does Mentr charge parents or faculty?",
    "How can tutors join Mentr?",
    "Does Reveal parent on the pitch board count toward my daily limit?",
  ].includes(item.question),
);

const STEPS = [
  {
    title: "Register free",
    body: "Email OTP, subjects, bio, area, and WhatsApp. Profiles go live after verification.",
  },
  {
    title: "Set availability",
    body: "Open the slots you can teach. Parents see who is free nearby or online.",
  },
  {
    title: "Review requests",
    body: "A parent can still send a request. On Free it stays locked. Premium lets you see the parent and reply.",
  },
  {
    title: "WhatsApp · keep 100%",
    body: "Agree timing and fees directly. Mentr never takes a cut of tuition.",
  },
] as const;

const SWITCH_TABS = [
  {
    id: "urbanpro",
    label: "UrbanPro",
    blurb: "Coins and lead packs",
    headline: "Same parents reaching out.",
    accent: "Without buying leads.",
    description:
      "UrbanPro charges tutors for coins and lead packs — often for parents who never reply. On Mentr you list free, pitch 2 times a day, and keep 100% of tuition. Premium at ₹199/month is how you see who asked and reply.",
    rows: [
      { label: "Pay for leads / coins", other: "Yes", mentr: "Never" },
      { label: "Cut on sessions", other: "Often", mentr: "₹0" },
      { label: "See who asked", other: "Buy the lead", mentr: "₹199/month" },
    ],
  },
  {
    id: "agencies",
    label: "Tuition agencies",
    blurb: "15–30% session cut",
    headline: "You own the relationship.",
    accent: "Keep every rupee.",
    description:
      "Agencies take a cut from every session and control pricing. Mentr lists you free. Parents can ask for a demo. Premium lets you see who asked, then you set your own fees and keep 100%.",
    rows: [
      { label: "Session cut", other: "15–30%", mentr: "0%" },
      { label: "Who sets the fee", other: "Agency", mentr: "You" },
      { label: "See who asked", other: "Rarely", mentr: "With Premium" },
    ],
  },
  {
    id: "groups",
    label: "WhatsApp groups",
    blurb: "Posts buried in chat",
    headline: "A real profile.",
    accent: "Not a buried post.",
    description:
      "Group posts disappear in minutes. Mentr gives you a searchable profile with subjects, credentials, live availability, and a dashboard to manage requests.",
    rows: [
      { label: "Searchable profile", other: "No", mentr: "Yes" },
      { label: "Availability dashboard", other: "No", mentr: "Yes" },
      { label: "Verified badge", other: "No", mentr: "Yes" },
    ],
  },
] as const;

const FEE_ROWS = [
  { label: "Cost to list profile", mentr: "₹0", others: "₹5,000+/yr" },
  { label: "Pay for leads / coins", mentr: "Never", others: "Yes" },
  { label: "Commission on sessions", mentr: "0%", others: "15–30%" },
  { label: "See who asked", mentr: "Premium", others: "Per lead" },
  { label: "Requirements board", mentr: "2/day Free", others: "N/A" },
] as const;

const BOARD_REQS = [
  { title: "Class 10 Maths", area: "HSR · Weekend", pitches: 4, fresh: true },
  { title: "IIT Physics", area: "Koramangala · Evening", pitches: 2, fresh: false },
  { title: "Spoken English", area: "Jayanagar · Online", pitches: 6, fresh: true },
  { title: "NEET Biology", area: "Indiranagar · Morning", pitches: 1, fresh: false },
] as const;

function FacultyHero() {
  return (
    <section className="relative overflow-hidden border-b border-hairline bg-cream">
      <LpGridBg />
      <LpBlob
        color="rgba(230,246,238,0.7)"
        size={360}
        className="-right-28 -top-16"
      />
      <LpBlob
        color="rgba(255,241,228,0.8)"
        size={280}
        className="-left-20 bottom-0"
      />

      <div className="relative mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <div className="grid w-full min-w-0 items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
          <div className="min-w-0 w-full max-w-full">
            <p className="text-center text-sm font-semibold text-coral lg:text-left">
              For tutors and mentors · Mentr
            </p>
            <h1 className="mt-2 text-center text-[1.75rem] font-bold leading-[1.08] tracking-tight text-balance text-ink sm:text-4xl lg:text-left lg:text-[46px] lg:leading-[1.05]">
              Get found by parents.
              <span className="mt-2.5 block text-lg font-semibold leading-snug text-coral sm:text-xl lg:text-[1.65rem]">
                Keep 100% of your fees.
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-md text-center text-base leading-relaxed text-pretty text-muted lg:mx-0 lg:text-left sm:text-[17px]">
              List free from any country. Set your time zone, see parent
              requests, and pitch on the requirements board. No coins, no lead
              packs, no commission. Premium at ₹199/month lets you see who
              asked and reply.
            </p>
            <p className="mx-auto mt-3 max-w-md text-center text-sm leading-relaxed text-muted lg:mx-0 lg:text-left">
              {GLOBAL_REACH_LINE}
            </p>

            <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm font-semibold text-ink/80 lg:justify-start">
              {["Free to list", "2 pitches a day", "Premium to reply"].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="h-4 w-4 shrink-0 text-sage" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row">
              <FacultyActionLink
                href="/faculty/signup"
                className="block w-full sm:w-auto"
              >
                <Button
                  size="lg"
                  className="h-12 w-full gap-2 px-6 shadow-[0_8px_24px_rgba(26,35,28,0.06)] sm:w-auto"
                >
                  <UserPlus className="h-4 w-4" />
                  Register free
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </FacultyActionLink>
              <FacultyActionLink href="/board" className="block w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="secondary"
                  className="h-12 w-full gap-2 border border-hairline px-6 shadow-[0_8px_24px_rgba(26,35,28,0.06)] sm:w-auto"
                >
                  <Megaphone className="h-4 w-4" />
                  Requirements board
                </Button>
              </FacultyActionLink>
            </div>

            <p className="mt-4 text-center text-xs text-muted lg:text-left">
              Looking for students? See{" "}
              <Link
                href="/online-tutor-jobs"
                className="font-semibold text-coral hover:underline"
              >
                online tutor jobs
              </Link>
              {" — list free, keep 100% of your fees."}
            </p>
          </div>

          <div className="min-w-0 w-full max-w-full">
            <div className="overflow-hidden rounded-lg shadow-[0_8px_24px_rgba(26,35,28,0.06)]">
              <BrowserFrame
                url="mentr.in / faculty / onboarding"
                headerClassName="bg-white"
                className="border border-hairline shadow-none"
              >
                <div className="bg-cream p-4 sm:p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <p className="text-sm font-bold text-ink">Profile setup</p>
                    <LpLiveDot label="Step 3 of 4" />
                  </div>
                  <div className="mb-3 h-2 overflow-hidden rounded-full bg-hairline">
                    <div className="h-full w-3/4 rounded-full bg-sage" />
                  </div>
                  {[
                    { label: "Subjects", value: "Maths, Physics", done: true },
                    { label: "Areas served", value: "Koramangala, HSR", done: true },
                    { label: "Weekly slots", value: "4 open this week", done: true },
                    { label: "Verification", value: "Pending review", done: false },
                  ].map((field) => (
                    <div
                      key={field.label}
                      className={cn(
                        "mb-2 flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3",
                        field.done
                          ? "border-ink/10 bg-white"
                          : "border-dashed border-ink/15 bg-white/70",
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {field.done ? (
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-sage text-white">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-hairline/15 text-[10px] font-bold text-muted">
                            4
                          </span>
                        )}
                        <span className="truncate text-xs font-semibold text-muted">
                          {field.label}
                        </span>
                      </div>
                      <span className="shrink-0 text-sm font-bold text-ink">
                        {field.value}
                      </span>
                    </div>
                  ))}
                  <div className="mt-3 flex items-center gap-2 rounded-xl border border-hairline/10 bg-sage-wash px-3 py-2.5">
                    <BadgeCheck className="h-4 w-4 shrink-0 text-sage" />
                    <p className="text-xs font-bold text-ink">
                      Goes live after verification — usually 24h
                    </p>
                  </div>
                </div>
              </BrowserFrame>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function DashboardMock({ step }: { step: number }) {
  return (
    <BrowserFrame
      url="mentr.in / dashboard"
      headerClassName="bg-white"
      className="border border-hairline shadow-none"
    >
      <div className="space-y-4 bg-cream p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
              Your profile <BadgeCheck className="h-4 w-4 text-sage" />
            </p>
            <p className="text-xs text-muted">Your subjects · Your area</p>
          </div>
          <LpLiveDot label="Live" />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Profile", value: "Live" },
            { label: "Open slots", value: "4" },
            { label: "Demos", value: step >= 2 ? "1 new" : "—" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-hairline/10 bg-white px-2 py-3 text-center"
            >
              <p className="text-lg font-bold text-ink">{stat.value}</p>
              <p className="text-[10px] font-semibold text-muted">{stat.label}</p>
            </div>
          ))}
        </div>

        {step >= 1 ? (
          <div>
            <p className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wide text-muted">
              <CalendarDays className="h-3.5 w-3.5 text-coral" /> Availability
            </p>
            <div className="space-y-1.5">
              {[
                { t: "Mon 4–6 PM", on: true },
                { t: "Wed 5–7 PM", on: false },
                { t: "Sat 10–12", on: true },
              ].map((slot) => (
                <div
                  key={slot.t}
                  className={cn(
                    "flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-bold",
                    slot.on
                      ? "border-sage/30 bg-sage-wash text-sage"
                      : "border-hairline bg-white text-muted line-through",
                  )}
                >
                  {slot.t}
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[9px] uppercase",
                      slot.on ? "bg-sage text-white" : "bg-hairline",
                    )}
                  >
                    {slot.on ? "Open" : "Taken"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {step >= 2 ? (
          <div className="rounded-xl border border-hairline/10 bg-white p-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-ink">New demo booking</p>
              <span className="rounded-md bg-coral-wash px-1.5 py-0.5 text-[9px] font-bold text-coral">
                2h ago
              </span>
            </div>
            <p className="mt-2 rounded-lg bg-cream px-2.5 py-2 text-[11px] leading-relaxed text-muted">
              Class 10 Maths · Saturday 10:00 · Online
            </p>
            <div className="mt-2.5 flex gap-2">
              <span className="flex-1 rounded-lg bg-sage py-2 text-center text-[10px] font-bold text-white">
                Confirm
              </span>
              <span className="flex-1 rounded-lg border border-hairline/10 py-2 text-center text-[10px] font-bold text-muted">
                Decline
              </span>
            </div>
          </div>
        ) : null}

        {step >= 3 ? (
          <div className="flex items-center gap-2 rounded-xl border border-hairline/10 bg-sage-wash px-3 py-2.5">
            <Wallet className="h-4 w-4 text-sage" />
            <p className="text-xs font-bold text-ink">
              You keep 100% — Mentr takes ₹0
            </p>
          </div>
        ) : null}
      </div>
    </BrowserFrame>
  );
}

function FacultyDashboardSection() {
  const [step, setStep] = useState(0);

  return (
    <section className="border-b border-hairline bg-white">
      <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <p className="text-sm font-semibold text-coral">Your dashboard</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Manage slots. Review requests.
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          Toggle availability after bookings, see incoming demos, and keep the
          parent relationship on WhatsApp.
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
          <div>
            <ol className="space-y-2">
              {STEPS.map((item, index) => (
                <li key={item.title}>
                  <button
                    type="button"
                    onClick={() => setStep(index)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition",
                      step === index
                        ? "border-ink/20 bg-cream"
                        : "border-ink/10 bg-white hover:border-ink/20",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                        step === index
                          ? "bg-sage text-white"
                          : "bg-sage-wash text-sage",
                      )}
                    >
                      <Check className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-ink">
                        {item.title}
                      </span>
                      <span className="mt-1 block text-[13px] leading-relaxed text-muted">
                        {item.body}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <FacultyActionLink href="/faculty/signup" className="block w-full sm:w-auto">
                <Button
                  size="lg"
                  className="h-12 w-full shadow-[0_8px_24px_rgba(26,35,28,0.06)] sm:w-auto"
                >
                  <UserPlus className="h-4 w-4" />
                  Register as faculty
                </Button>
              </FacultyActionLink>
              <FacultyActionLink href="/faculty" className="block w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="secondary"
                  className="h-12 w-full border border-hairline/10 sm:w-auto"
                >
                  Faculty login
                </Button>
              </FacultyActionLink>
            </div>
          </div>
          <div className="overflow-hidden rounded-lg shadow-[0_8px_24px_rgba(26,35,28,0.06)]">
            <DashboardMock step={step} />
          </div>
        </div>
      </div>
    </section>
  );
}

function FacultySwitchSection() {
  const [active, setActive] = useState<(typeof SWITCH_TABS)[number]["id"]>(
    "urbanpro",
  );
  const current = SWITCH_TABS.find((tab) => tab.id === active) ?? SWITCH_TABS[0];

  return (
    <section className="border-b border-hairline bg-cream">
      <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <p className="text-sm font-semibold text-coral">Already listed elsewhere?</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Switch to Mentr and keep 100%.
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          Compare Mentr with UrbanPro, tuition agencies, and WhatsApp groups.
          Listing stays free. Premium is how you see who asked.
        </p>

        <div className="mt-6 grid gap-2 sm:grid-cols-3">
          {SWITCH_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActive(tab.id)}
              className={cn(
                "rounded-xl border px-4 py-3 text-left transition",
                active === tab.id
                  ? "border-ink/20 bg-white"
                  : "border-ink/10 bg-cream hover:border-ink/20",
              )}
            >
              <p className="text-sm font-bold text-ink">{tab.label}</p>
              <p className="mt-0.5 text-xs text-muted">{tab.blurb}</p>
            </button>
          ))}
        </div>

        <div className="mt-5 overflow-hidden rounded-2xl border border-hairline/10 bg-white lg:grid lg:grid-cols-2">
          <div className="bg-lavender/50 p-5 sm:p-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
              {current.label} → Mentr
            </p>
            <h3 className="mt-3 text-2xl font-bold tracking-tight text-ink">
              {current.headline}
              <span className="mt-1 block text-coral">{current.accent}</span>
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-ink/75">
              {current.description}
            </p>
            <FacultyActionLink
              href="/faculty/signup"
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-lg bg-coral px-5 text-sm font-bold text-white shadow-[0_8px_24px_rgba(26,35,28,0.06)] hover:bg-coral-dark"
            >
              Register free
              <ArrowRight className="h-4 w-4" />
            </FacultyActionLink>
          </div>
          <div className="divide-y divide-hairline">
            {current.rows.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-[1.2fr_0.8fr_0.8fr] items-center gap-2 px-4 py-4 text-sm sm:px-5"
              >
                <p className="font-medium text-ink">{row.label}</p>
                <p className="text-center text-muted">{row.other}</p>
                <p className="text-center font-bold text-sage">{row.mentr}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function RequirementsBoardSection() {
  return (
    <section className="border-b border-hairline bg-white">
      <div className="mx-auto grid max-w-[1400px] items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-2 lg:gap-12 lg:px-8">
        <div className="order-2 lg:order-1">
          <div className="overflow-hidden rounded-lg shadow-[0_8px_24px_rgba(26,35,28,0.06)]">
            <BrowserFrame
              url="mentr.in / board"
              headerClassName="bg-white"
              className="border border-hairline shadow-none"
            >
              <div className="bg-cream p-4 sm:p-5">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-ink">Requirements board</p>
                    <p className="text-[10px] text-muted">Worldwide · updated live</p>
                  </div>
                  <LpLiveDot label="Open posts" />
                </div>
                <div className="space-y-2">
                  {BOARD_REQS.map((req) => (
                    <div
                      key={req.title}
                      className="flex items-center justify-between gap-3 rounded-xl border border-hairline/10 bg-white px-3.5 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-ink">
                          {req.title}
                        </p>
                        <p className="text-[10px] text-muted">{req.area}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {req.fresh ? (
                          <span className="rounded-full bg-coral-wash px-1.5 py-0.5 text-[8px] font-bold text-coral">
                            NEW
                          </span>
                        ) : null}
                        <span className="rounded-lg bg-sage px-2.5 py-1 text-[10px] font-bold text-white">
                          Pitch · {req.pitches}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </BrowserFrame>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <p className="text-sm font-semibold text-coral">Requirements board</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Parents post needs. You pitch. Free.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Browse open requirements and pitch with your profile and a short
            message. Each pitch lands on the parent dashboard. They accept, then
            WhatsApp unlocks. No coins, no lead packs.
          </p>
          <ul className="mt-5 space-y-3">
            {[
              "Browse open requirements in your subjects",
              "Pitch with your profile and a short message",
              "Parent accepts → WhatsApp · you keep 100%",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage-wash text-sage">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span className="text-sm font-semibold text-ink">{item}</span>
              </li>
            ))}
          </ul>
          <FacultyActionLink href="/board" className="mt-6 inline-block w-full sm:w-auto">
            <Button
              size="lg"
              className="h-12 w-full shadow-[0_8px_24px_rgba(26,35,28,0.06)] sm:w-auto"
            >
              <Megaphone className="h-4 w-4" />
              View requirements board
            </Button>
          </FacultyActionLink>
        </div>
      </div>
    </section>
  );
}

function ZeroFeesSection() {
  return (
    <section className="border-b border-hairline bg-cream">
      <div className="mx-auto grid max-w-[1400px] items-start gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-2 lg:gap-12 lg:px-8">
        <div>
          <p className="text-sm font-semibold text-coral">Fees</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Zero fees. Keep every rupee.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            List free, pitch 2 times a day, and keep 100% of your tuition fees.
            Mentr connects parents and tutors. It does not take a cut.
          </p>
          <p className="mt-4 rounded-xl border border-hairline/10 bg-white px-4 py-3 text-sm text-muted">
            <strong className="text-ink">How we make money:</strong> Optional
            tutor Premium at ₹199/month. A parent can still send a request on
            Free, but it stays locked. Premium shows the name and number so you
            can reply.
          </p>
          <FacultyActionLink
            href="/faculty/signup"
            className="mt-6 inline-block w-full sm:w-auto"
          >
            <Button
              size="lg"
              className="h-12 w-full shadow-[0_8px_24px_rgba(26,35,28,0.06)] sm:w-auto"
            >
              Register free
            </Button>
          </FacultyActionLink>
        </div>

        <div className="overflow-hidden rounded-2xl border border-hairline/10 bg-white">
          <div className="grid grid-cols-3 border-b border-hairline bg-cream text-center text-[11px] font-bold">
            <div className="px-2 py-3 text-muted">Feature</div>
            <div className="border-x border-hairline px-2 py-3 text-coral">
              Mentr
            </div>
            <div className="px-2 py-3 text-muted">Others</div>
          </div>
          {FEE_ROWS.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-3 border-b border-hairline last:border-b-0"
            >
              <div className="flex items-center px-3 py-3.5 text-sm font-medium text-ink sm:px-4">
                {row.label}
              </div>
              <div className="flex items-center justify-center border-x border-hairline px-2 py-3.5 text-sm font-bold text-sage">
                {row.mentr}
              </div>
              <div className="flex items-center justify-center px-2 py-3.5 text-sm text-muted">
                {row.others}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FacultyTestimonials() {
  const items = useTestimonialNames(FACULTY_LP_TESTIMONIALS);

  return (
    <section className="border-b border-hairline bg-white">
      <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <p className="text-sm font-semibold text-coral">From faculty</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Listed free. Fees stay with you.
        </h2>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {items.map((item, index) => (
            <article
              key={index}
              className="flex flex-col rounded-2xl border border-hairline/10 bg-cream/50 p-5 sm:p-6"
            >
              <p className="flex-1 text-sm leading-relaxed text-ink sm:text-base">
                &ldquo;{item.quote}&rdquo;
              </p>
              <div className="mt-5 flex items-center gap-3 border-t border-hairline pt-4">
                <TestimonialAvatar name={item.name} className="h-10 w-10" />
                <div>
                  {testimonialName(item.name) ? (
                    <p className="text-sm font-bold text-ink">
                      {testimonialName(item.name)}
                    </p>
                  ) : null}
                  <p className="text-xs text-muted">{item.role}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FacultyLanding() {
  return (
    <main id="main-content" className="w-full bg-cream text-ink" style={{ overflowX: "visible" }}>
      <FacultyHero />

      <section className="border-b border-hairline bg-white">
        <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-coral">Direct answer</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            How tutors join Mentr
          </h2>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted">
            Mentr is a free listing for tutors and mentors, local or online, in
            any country. Register, complete your profile, pass verification, then
            receive demo requests and pitch 2 times a day. On Free the request
            stays locked. Premium at ₹199/month shows the parent so you can
            reply. You keep 100% of what parents pay you.
          </p>
        </div>
      </section>

      <section
        aria-label="How faculty get listed"
        className="border-b border-hairline bg-cream"
      >
        <div className="mx-auto grid max-w-[1400px] gap-6 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
          {STEPS.map((step) => (
            <div key={step.title} className="flex gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage-wash text-sage">
                <Check className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-ink">{step.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-muted">
                  {step.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <FacultyDashboardSection />
      <FacultySwitchSection />
      <RequirementsBoardSection />
      <ZeroFeesSection />
      <FacultyTestimonials />

      <section className="border-b border-hairline bg-cream">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-5 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Parents are searching for tutors now.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
              Create your free profile, pass verification, and start receiving
              demo bookings — local or online, anywhere in the world.
            </p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:items-end">
            <FacultyActionLink href="/faculty/signup" className="block w-full sm:w-auto">
              <Button
                size="lg"
                className="h-12 w-full gap-2 shadow-[0_8px_24px_rgba(26,35,28,0.06)] sm:w-auto"
              >
                Register free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </FacultyActionLink>
            <FacultyActionLink
              href="/faculty"
              className="text-center text-sm font-bold text-coral hover:underline sm:text-right"
            >
              Faculty login
            </FacultyActionLink>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-[1400px] gap-8 px-4 py-12 sm:px-6 sm:py-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-8">
          <div>
            <p className="text-sm font-semibold text-coral">Answers</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Faculty questions
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
              More questions?{" "}
              <Link href="/faq" className="font-bold text-coral hover:underline">
                Read the full FAQ
              </Link>
              .
            </p>
          </div>
          <div className="divide-y divide-hairline rounded-2xl border border-hairline/10 bg-cream/40">
            {FACULTY_PAGE_FAQS.map((item) => (
              <details key={item.question} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 text-[15px] font-bold text-ink sm:px-5 [&::-webkit-details-marker]:hidden">
                  <h3>{item.question}</h3>
                  <Plus className="h-4 w-4 shrink-0 text-muted transition group-open:rotate-45" />
                </summary>
                <p className="px-4 pb-4 text-sm leading-relaxed text-muted sm:px-5">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
