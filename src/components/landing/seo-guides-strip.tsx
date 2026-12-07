import Link from "next/link";
import { Button } from "@/components/ui/button";

const GUIDES = [
  {
    label: "Find tutors online for kids",
    href: "/blog/how-to-find-tutors-online-for-my-kids",
    desc: "Parent guide — what to ask, red flags, fees",
  },
  {
    label: "What online tutors charge",
    href: "/blog/how-much-do-online-tutors-charge-in-india",
    desc: "2026 ₹/hour ranges by class",
  },
  {
    label: "What is Snap & Grade?",
    href: "/blog/what-is-snap-and-grade",
    desc: "CBSE photo marking for Class 9–12 — 100 free credits",
  },
  {
    label: "Snap & Grade hub",
    href: "/snapandgrade",
    desc: "Photograph your notebook. See CBSE step marks.",
  },
  {
    label: "Create free parent account",
    href: "/parent/signup",
    desc: "Register free — then hire verified tutors",
  },
  {
    label: "Browse tutors now",
    href: "/search",
    desc: "See verified tutors — no sign-in required",
  },
  {
    label: "For parents hub",
    href: "/parents",
    desc: "How hiring works — free, no agent fees",
  },
  {
    label: "Find a mentor online (India)",
    href: "/blog/find-mentor-online-india",
    desc: "Verified mentors — coding, career, exams",
  },
  {
    label: "UrbanPro alternatives",
    href: "/blog/urbanpro-alternatives",
    desc: "Free platforms without coin unlocks",
  },
  {
    label: "Home tutor fees (metros)",
    href: "/blog/home-tutor-cost-bengaluru",
    desc: "Bengaluru, Delhi, Mumbai, Hyderabad, Pune",
  },
  {
    label: "Find mentors near me",
    href: "/find-mentors-near-me",
    desc: "Career & coding mentors, local or online",
  },
  {
    label: "Online tutor jobs",
    href: "/online-tutor-jobs",
    desc: "List free, keep 100% of your fees",
  },
  {
    label: "Learn Python free",
    href: "/learnpython",
    desc: "Beginner + Intermediate, browser compiler",
  },
  {
    label: "Free Python compiler",
    href: "/openpythoncompiler",
    desc: "Run Python in your browser, no install",
  },
];

export function SeoGuidesStrip() {
  return (
    <section className="border-y border-hairline bg-cream/40 py-12 short:py-6 shorter:py-4 sm:py-14 short:sm:py-8">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-coral">
              Guides
            </p>
            <h2 className="mt-1 text-xl font-bold text-ink sm:text-2xl">
              Find tutors & mentors online
            </h2>
            <p className="mt-2 max-w-lg text-sm text-muted">
              Exact-match guides for parents and tutors — India, UAE, and
              worldwide. Free on Mentr.
            </p>
          </div>
          <Link href="/blog" className="shrink-0">
            <Button variant="secondary" size="sm">
              All blog guides
            </Button>
          </Link>
        </div>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {GUIDES.map((g) => (
            <li key={g.href}>
              <Link
                href={g.href}
                className="flex h-full flex-col rounded-xl border border-hairline bg-white p-4 shadow-[0_1px_3px_rgba(28,26,23,0.05)] transition hover:border-coral/30 hover:shadow-[0_4px_14px_rgba(28,26,23,0.08)]"
              >
                <span className="text-sm font-bold text-ink">{g.label}</span>
                <span className="mt-1 text-xs leading-relaxed text-muted">
                  {g.desc}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
