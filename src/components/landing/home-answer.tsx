import { FAQS } from "@/lib/faqs";
import { LAUNCH_HUB_CITY, SITE_BRAND } from "@/lib/seo";
import {
  ArrowRight,
  CalendarCheck,
  Globe2,
  IndianRupee,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";

const ANSWER_QUESTIONS = [
  "What is the best free platform to find a tutor or mentor?",
  "Is Mentr free for parents?",
  "How do parents contact a teacher?",
  "Where does Mentr work?",
] as const;

const QUESTION_META: Record<
  (typeof ANSWER_QUESTIONS)[number],
  { icon: typeof Search; hint: string }
> = {
  "What is the best free platform to find a tutor or mentor?": {
    icon: Search,
    hint: "Search, compare, then book",
  },
  "Is Mentr free for parents?": {
    icon: IndianRupee,
    hint: "No parent fee, no commission",
  },
  "How do parents contact a teacher?": {
    icon: CalendarCheck,
    hint: "Book a demo in a few steps",
  },
  "Where does Mentr work?": {
    icon: Globe2,
    hint: "Nearby, India, or online",
  },
};

const FACTS = [
  { label: "Parents pay", value: "₹0" },
  { label: "Commission", value: "None" },
  { label: "Launch hub", value: LAUNCH_HUB_CITY },
  { label: "Reach", value: "Worldwide" },
] as const;

const ACTIONS = [
  {
    href: "/search",
    title: "Browse tutors",
    body: "Search verified profiles by subject, nearby or online.",
    icon: Search,
  },
  {
    href: "/parents",
    title: "For parents",
    body: "Book a demo or post a need. You never pay Mentr.",
    icon: Users,
  },
  {
    href: "/for-faculty",
    title: "For tutors",
    body: "List free and keep 100% of what parents pay you.",
    icon: Sparkles,
  },
] as const;

export function HomeAnswer() {
  const answers = ANSWER_QUESTIONS.map((question) => {
    const faq = FAQS.find((item) => item.question === question);
    return faq ?? { question, answer: "" };
  }).filter((item) => item.answer);

  return (
    <section
      id="home-answer"
      className="scroll-mt-28 border-t border-hairline bg-cream py-10 sm:py-14"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[28px] border border-hairline bg-white shadow-[0_14px_40px_rgba(26,35,28,0.06)]">
          <div className="grid gap-0 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <div className="border-b border-hairline p-5 sm:p-8 lg:border-b-0 lg:border-r">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-coral">
                Direct answer
              </p>
              <h2 className="mt-2 text-[1.7rem] font-bold tracking-tight text-ink sm:text-4xl">
                What is {SITE_BRAND}?
              </h2>
              <p className="mt-4 max-w-[54ch] text-[15px] leading-relaxed text-muted sm:text-base">
                {SITE_BRAND} is a free tutor and mentor finder for parents and
                adult students. Search verified tutors by subject near you or
                online, book a demo, or post what you need and let tutors pitch.
                There is no platform fee and no commission. The launch hub is{" "}
                {LAUNCH_HUB_CITY}, and the same directory works across India and
                online worldwide.
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {FACTS.map((fact) => (
                  <div
                    key={fact.label}
                    className="rounded-2xl border border-hairline bg-cream px-3 py-3"
                  >
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                      {fact.label}
                    </dt>
                    <dd className="mt-1 text-sm font-bold text-ink sm:text-[15px]">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6 grid gap-2.5 sm:grid-cols-3">
                {ACTIONS.map((action) => (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="group flex h-full flex-col rounded-2xl border border-hairline bg-white px-3.5 py-3.5 transition hover:border-ink/20 hover:bg-cream"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-coral-wash text-coral-dark">
                      <action.icon className="h-4 w-4" />
                    </span>
                    <span className="mt-3 flex items-center gap-1 text-sm font-bold text-ink">
                      {action.title}
                      <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </span>
                    <span className="mt-1 text-[12.5px] leading-relaxed text-muted">
                      {action.body}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="bg-cream/60 p-5 sm:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-coral">
                Common questions
              </p>
              <h3 className="mt-2 text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Questions parents ask first
              </h3>
              <dl className="mt-5 grid gap-3">
                {answers.map((item, index) => {
                  const meta =
                    QUESTION_META[
                      item.question as (typeof ANSWER_QUESTIONS)[number]
                    ];
                  const Icon = meta?.icon ?? Search;
                  return (
                    <div
                      key={item.question}
                      className="rounded-2xl border border-hairline bg-white px-4 py-4 shadow-[0_8px_24px_rgba(26,35,28,0.04)]"
                    >
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-coral-wash text-coral-dark">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                            {String(index + 1).padStart(2, "0")}
                            {meta?.hint ? ` · ${meta.hint}` : ""}
                          </p>
                          <dt className="mt-1 text-[15px] font-bold leading-snug text-ink">
                            {item.question}
                          </dt>
                          <dd className="mt-1.5 text-sm leading-relaxed text-muted">
                            {item.answer}
                          </dd>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
