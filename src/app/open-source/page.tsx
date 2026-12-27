import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";
import { PageMarketing } from "@/components/marketing/page-marketing";
import { JsonLd, breadcrumbJsonLd, faqJsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import {
  PARENT_COMPANY_NAME,
  SITE_BRAND,
  SITE_URL,
  absoluteUrl,
} from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";

const PAGE_TITLE = "Mentr product — parents search free, tutors list free";
const PAGE_DESCRIPTION =
  "Mentr by Paprly is a proprietary tutor and mentor platform. Parents search, post, and book demos for free. Tutors list free. Premium is ₹199/month to see who asked and reply.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "Mentr by Paprly",
    "Mentr product",
    "tutor finder India",
    "parents never pay tutoring platform",
    "tutor Premium ₹199",
  ],
  alternates: { canonical: "/open-source" },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: absoluteUrl("/open-source"),
    type: "website",
    siteName: SITE_BRAND,
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  },
};

const FAQS = [
  {
    question: "What is Mentr?",
    answer:
      "Mentr is a Paprly product that helps parents and adult students find verified tutors and mentors nearby or online. Parents search, post requirements, and book demos for free.",
  },
  {
    question: "Do parents pay Mentr?",
    answer:
      "No. Parents never pay to search, post a requirement, or book a demo. Session fees are agreed directly with the tutor.",
  },
  {
    question: "What does a tutor pay?",
    answer:
      "Tutors list free and can pitch 2 parent posts a day. Premium is ₹199 for 1 month, ₹499 for 3 months, or ₹1,499 for 12 months when a tutor wants to see who asked and reply. Payment is prepaid in rupees and does not auto-renew.",
  },
  {
    question: "Is Mentr still described as open source?",
    answer:
      "Mentr is a proprietary Paprly product. This page now explains the current product, pricing, and how families and tutors use it.",
  },
];

export default function OpenSourcePage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Mentr product", path: "/open-source" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            url: absoluteUrl("/open-source"),
            isPartOf: { "@type": "WebSite", name: SITE_BRAND, url: SITE_URL },
          },
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: PARENT_COMPANY_NAME,
            url: "https://www.paprly.in",
          },
          faqJsonLd(FAQS),
        ]}
      />
      <PageMarketing slug="open-source" path="/open-source" />
      <Navbar />
      <main className="min-h-screen bg-cream">
        <section className="border-b border-hairline bg-white">
          <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
            <PageHeader
              kicker="Mentr by Paprly"
              title="A proprietary product for finding tutors"
              description="Parents search and book for free. Tutors list free and keep 100% of tuition. Premium is optional, ₹199 a month, when a tutor wants to see who asked and reply."
            />
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/search">
                <Button>Find a tutor</Button>
              </Link>
              <Link href="/mentrpricing">
                <Button variant="secondary">See pricing</Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="border-b border-hairline bg-cream py-10 sm:py-16">
          <div className="mx-auto grid max-w-3xl gap-4 px-4 sm:grid-cols-3 sm:px-6">
            {[
              ["Parents", "Search, post, and book demos at ₹0."],
              ["Tutors", "List free. Pitch 2 times a day on Free."],
              ["Premium", "₹199/month to see the parent and reply."],
            ].map(([title, body]) => (
              <div
                key={title}
                className="rounded-2xl border border-hairline bg-white p-5 shadow-[0_8px_24px_rgba(26,35,28,0.05)]"
              >
                <p className="text-sm font-semibold text-ink">{title}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white py-10 sm:py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight text-ink">
              Questions
            </h2>
            <dl className="mt-6 space-y-5">
              {FAQS.map((item) => (
                <div key={item.question}>
                  <dt className="font-semibold text-ink">{item.question}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-muted">
                    {item.answer}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-8 text-sm text-muted">
              More detail lives on{" "}
              <Link href="/about" className="font-semibold text-coral hover:underline">
                About
              </Link>
              ,{" "}
              <Link href="/pricing" className="font-semibold text-coral hover:underline">
                Pricing
              </Link>
              , and{" "}
              <Link href="/faq" className="font-semibold text-coral hover:underline">
                FAQ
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
