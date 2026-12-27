import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";
import {
  Globe,
  HeartHandshake,
  IndianRupee,
  Mail,
  ShieldCheck,
  Users,
} from "lucide-react";
import { SITE_NAME } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Mentr — Tutor and mentor platform by Paprly",
  description:
    "Mentr is a proprietary Paprly product. Parents search and book free. Tutors list free. Premium is ₹199/month when a tutor wants to see who asked and reply.",
  keywords: [
    "about Mentr",
    "tutor platform India",
    "verified tutors India",
    "Mentr app",
  ],
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Mentr — Tutor and mentor platform by Paprly",
    description:
      "Parents search and book free. Tutors list free. Premium is ₹199/month when a tutor wants to see who asked and reply.",
    url: "/about",
    type: "website",
  },
};

const values = [
  {
    icon: IndianRupee,
    title: "Free means free",
    body: "No coins, no lead packs, no commission on fees. Tutors keep 100% of what they earn, and parents never pay to see a profile or book a demo.",
  },
  {
    icon: ShieldCheck,
    title: "Privacy before contact",
    body: "A demo request goes to the tutor you chose. A Free tutor sees that a request arrived. Name and phone show only while that tutor has Premium. On the requirements board, your name stays hidden until you accept a pitch.",
  },
  {
    icon: Globe,
    title: "Built for the world",
    body: "Connect in-person when you're nearby or online from any country. Availability converts to each person's time zone automatically.",
  },
  {
    icon: HeartHandshake,
    title: "You two arrange the rest",
    body: "Timing, fees, and location are between the parent and the tutor. Mentr connects you and then gets out of the way.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen">
        <section className="border-b border-hairline bg-white">
          <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-coral">
              About {SITE_NAME}
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Parents find teachers. Faculty get found.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted">
              Finding a good tutor usually means paying a platform — parents
              pay to unlock contacts, tutors pay for leads that never reply.
              Mentr is a proprietary Paprly product that verifies tutors, lets
              parents search locally or online, and keeps parent search free.
              Tutors list free. Premium at ₹199/month is how a tutor sees who
              asked and replies.
            </p>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Who it is for: parents, guardians, adult students, and tutors
              (18+). Learn Python is free and should be used with a parent
              nearby when a child is learning. Based in Bengaluru, Karnataka,
              India.
            </p>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Post a requirement and tutors pitch you, or search the directory
              and book a demo yourself. A Free tutor sees that a request
              arrived. Name and phone show only while that tutor has Premium.
            </p>
          </div>
        </section>

        <section className="border-b border-hairline bg-cream py-10 sm:py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold text-ink">What Mentr does</h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Mentr is a tutor–parent connector, not a tuition agency. We do not
              employ tutors, set session fees, or take a cut from classes. Parents
              and students use Mentr to discover verified tutors by subject and
              area, book demos, or post learning requirements where
              tutors pitch interest. Faculty use Mentr to list profiles, manage
              availability, and respond to requests — all without buying lead
              credits.
            </p>
            <ul className="mt-6 space-y-3 text-sm leading-relaxed text-muted">
              <li className="flex gap-2">
                <span className="font-bold text-coral">→</span>
                Search tutors nearby or online from India, UAE, and worldwide
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-coral">→</span>
                Free Learn Python lessons and a browser compiler
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-coral">→</span>
                Long-form guides on hiring tutors, exam prep, and platform comparisons
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-coral">→</span>
                Parent booking is free. Tutor replies follow the Free and Premium rules in the Privacy policy
              </li>
            </ul>
          </div>
        </section>

        <section className="border-b border-hairline bg-white py-10 sm:py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold text-ink">
              How tutor verification works
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Before a faculty profile goes live, we verify phone and identity
              (Phase 1 is manual review). Live listings show a Verified badge.
              Verification reduces fake or anonymous spam accounts; it does not
              certify teaching skill, board results, or background checks beyond
              what we state on the profile. Parents should still review subjects,
              experience, and fit before hiring.
            </p>
            <p className="mt-4 text-base leading-relaxed text-muted">
              A demo request goes to the tutor you chose, with the class and
              time. Track the reply on your parent dashboard. On the
              requirements board, your name stays hidden until you accept a
              pitch. Parents never pay. Tutors can list free.
            </p>
          </div>
        </section>

        <section className="border-b border-hairline bg-cream py-10 sm:py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold text-ink">
              How Mentr stays free
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Parents search, post, and book demos for free. Tutors can list
              free and keep 100% of tuition fees. Optional tutor Premium is
              ₹199/month when a tutor wants to see who asked and reply. When
              advertising is switched on, public marketing and guide pages may
              show Google AdSense ads; logged-in dashboards do not.
            </p>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Beyond the marketplace, Mentr publishes free{" "}
              <Link href="/blog" className="font-semibold text-coral hover:underline">
                educational guides
              </Link>
              , plus{" "}
              <Link href="/learnpython" className="font-semibold text-coral hover:underline">
                Learn Python
              </Link>{" "}
              for free beginner and intermediate lessons. Those products exist to
              help families and teachers even if they never hire through the
              directory.
            </p>
          </div>
        </section>

        <section className="border-b border-hairline bg-white py-10 sm:py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold text-ink">Who we are</h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              {SITE_NAME} is a proprietary tutor and mentor platform by Paprly,
              based in Bengaluru. Parents never pay. Tutors list free, with an
              optional Premium plan. Read the current product overview on the{" "}
              <Link href="/open-source" className="font-semibold text-coral hover:underline">
                product page
              </Link>
              .
            </p>
            <div className="mt-8 flex items-start gap-4 rounded-xl border border-hairline bg-cream p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sage-wash text-sage">
                <Users className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold text-ink">Contact the team</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  Questions, safety reports, press, and partnerships:{" "}
                  <a
                    href="mailto:hello@mentr.in"
                    className="inline-flex items-center gap-1 font-semibold text-coral hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    hello@mentr.in
                  </a>
                  . We reply within one working day.
                </p>
                <Link
                  href="/contact"
                  className="mt-3 inline-block text-sm font-semibold text-coral hover:underline"
                >
                  All contact options →
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-cream py-10 sm:py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold text-ink">What we believe</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              {values.map((v) => (
                <div
                  key={v.title}
                  className="rounded-xl border border-hairline bg-white p-5"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-sage-wash text-sage">
                    <v.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-semibold text-ink">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {v.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-hairline bg-white py-10 sm:py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold text-ink">Guides &amp; transparency</h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              We publish dozens of free guides for parents, students, and tutors
              — fee benchmarks, exam timelines, safety checklists, and honest
              platform comparisons. Read our{" "}
              <Link
                href="/editorial-policy"
                className="font-semibold text-coral hover:underline"
              >
                editorial policy
              </Link>{" "}
              to see how we research, update, and correct content. Public
              parent/tutor pages may show Google AdSense ads; Learn and
              logged-in dashboards do not. Read our{" "}
              <Link
                href="/safety"
                className="font-semibold text-coral hover:underline"
              >
                safety page
              </Link>{" "}
              for verification and reporting.
            </p>
          </div>
        </section>

        <section className="border-t border-hairline bg-cream py-12">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
            <p className="text-muted">
              Ready to try it?{" "}
              <Link href="/search" className="font-semibold text-coral hover:underline">
                Search tutors
              </Link>{" "}
              or{" "}
              <Link href="/for-faculty" className="font-semibold text-coral hover:underline">
                list as faculty
              </Link>
              . Browse{" "}
              <Link href="/blog" className="font-semibold text-coral hover:underline">
                all guides
              </Link>
              .
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
