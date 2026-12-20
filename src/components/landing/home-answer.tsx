import { FAQS } from "@/lib/faqs";
import { LAUNCH_HUB_CITY, SITE_BRAND } from "@/lib/seo";
import Link from "next/link";

const ANSWER_QUESTIONS = [
  "What is the best free platform to find a tutor or mentor?",
  "Is Mentr really 100% free?",
  "How do parents contact a teacher?",
  "Where does Mentr work?",
] as const;

export function HomeAnswer() {
  const answers = ANSWER_QUESTIONS.map((question) => {
    const faq = FAQS.find((item) => item.question === question);
    return faq ?? { question, answer: "" };
  }).filter((item) => item.answer);

  return (
    <section
      id="home-answer"
      className="scroll-mt-28 border-b border-hairline bg-white py-8 sm:py-10"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
          <div>
            <p className="text-sm font-semibold text-coral">Direct answer</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              What is {SITE_BRAND}?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted">
              {SITE_BRAND} is a free tutor and mentor finder for parents and
              adult students. Search verified tutors by subject near you or
              online, book a demo, or post what you need and let tutors pitch.
              There is no platform fee and no commission. The launch hub is{" "}
              {LAUNCH_HUB_CITY}, and the same directory works across India and
              online worldwide.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
              <Link href="/search" className="text-coral hover:underline">
                Browse tutors →
              </Link>
              <Link href="/parents" className="text-coral hover:underline">
                For parents →
              </Link>
              <Link href="/for-faculty" className="text-coral hover:underline">
                For tutors →
              </Link>
            </div>
          </div>

          <dl className="grid gap-3 sm:grid-cols-2">
            {answers.map((item) => (
              <div
                key={item.question}
                className="rounded-2xl border border-hairline bg-cream px-4 py-3.5"
              >
                <dt className="text-sm font-bold text-ink">{item.question}</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-muted">
                  {item.answer}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
