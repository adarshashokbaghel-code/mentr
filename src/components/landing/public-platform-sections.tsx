import { SITE_BRAND } from "@/lib/seo";
import {
  BookOpen,
  ClipboardList,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

/**
 * Public content layer for the homepage — answers visitor questions
 * with complete paragraphs (AdSense / first-visit readiness), not keyword filler.
 */
export function PublicPlatformSections({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const Shell = embedded ? "div" : "section";
  return (
    <Shell
      id={embedded ? undefined : "what-is-mentr"}
      className={
        embedded
          ? "bg-white py-6 sm:py-8"
          : "border-y border-hairline bg-white py-12 short:py-6 shorter:py-4 sm:py-16 short:sm:py-8 lg:py-20 short:lg:py-10"
      }
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold text-coral">What is Mentr?</p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl lg:text-[40px]">
            A free education platform — tutors and learning in one place
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            {SITE_BRAND} helps parents and students find verified tutors and
            mentors nearby or online, without platform fees or commission. The
            same site also offers structured learning paths — so you can
            discover help and learn without signing up just to read public guides.
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          <article>
            <div className="flex items-center gap-2 text-coral">
              <ShieldCheck className="h-5 w-5" />
              <h3 className="text-lg font-bold text-ink">
                Find verified tutors &amp; mentors
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Looking for a Class 8 Maths tutor or a coding mentor? Browse
              verified profiles by subject, class, and teaching mode — in-person
              nearby or online across time zones. You book a demo;
              WhatsApp contact unlocks only after the tutor accepts, so numbers
              stay private until both sides agree.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Verification means we check identity before a profile goes live.
              That does not guarantee teaching quality — you still review
              subjects, experience, and fit — but it reduces anonymous spam
              listings.
            </p>
            <Link
              href="/search"
              className="mt-4 inline-block text-sm font-semibold text-coral hover:underline"
            >
              Browse tutors →
            </Link>
          </article>

          <article>
            <div className="flex items-center gap-2 text-coral">
              <ClipboardList className="h-5 w-5" />
              <h3 className="text-lg font-bold text-ink">Requirements board</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Prefer tutors to come to you? Parents can post what they need —
              subject, class, area, and timing — and verified tutors pitch with
              why they fit. You review pitches and accept who to talk to.
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
              <Link href="/how-it-works" className="text-coral hover:underline">
                How connecting works →
              </Link>
            </div>
          </article>

          <article>
            <div className="flex items-center gap-2 text-coral">
              <BookOpen className="h-5 w-5" />
              <h3 className="text-lg font-bold text-ink">Learn Python</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              <strong className="font-semibold text-ink">Learn Python</strong>{" "}
              is a free beginner and intermediate path with lessons, practice,
              and a browser compiler — ₹0, no card. Prefer reading first? Our
              blog publishes original guides for parents, students, and tutors.
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
              <Link href="/learnpython" className="text-coral hover:underline">
                Open Learn Python →
              </Link>
              <Link href="/blog" className="text-coral hover:underline">
                Read guides →
              </Link>
            </div>
          </article>
        </div>

        <div className="mt-12 grid gap-8 border-t border-hairline pt-12 sm:grid-cols-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-ink">
              <Sparkles className="h-4 w-4 text-coral" />
              For parents
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Search verified tutors, post a requirement, or use Instant
              Connect. You never pay Mentr to book a demo or accept a pitch.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-ink">For students</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Read free guides, or start Learn Python. When you need a person,
              find a tutor or mentor online or nearby through the same directory.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-ink">For tutors &amp; mentors</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              List for free, respond to demo bookings, and keep 100% of
              tuition fees. No lead coins.
            </p>
            <Link
              href="/for-faculty"
              className="mt-2 inline-block text-sm font-semibold text-coral hover:underline"
            >
              Become a tutor →
            </Link>
          </div>
        </div>
      </div>
    </Shell>
  );
}
