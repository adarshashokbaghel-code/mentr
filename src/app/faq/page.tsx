import { FaqLanding } from "@/components/landing/lp/faq-page";
import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";
import { FAQS } from "@/lib/faqs";
import { absoluteUrl, SITE_BRAND } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mentr FAQ — Fees, Learn Python, and How Demo Bookings Work",
  description:
    "FAQ for Mentr: how parents search free, how tutors list free, Premium at ₹199/month, verification, and Learn Python.",
  keywords: [
    "Mentr FAQ",
    "Mentr app",
    "Learn Python free",
    "mentr.in/learnpython",
    "is Mentr free",
    "Mentr Premium ₹199",
    "how tutors reply on Mentr",
    "how to find tutor online",
    "tutor verification",
    "UrbanPro alternative",
    "demo booking WhatsApp",
    "home tutor fees",
  ],
  alternates: { canonical: "/faq" },
  openGraph: {
    title: "Mentr FAQ — parents search free, tutors list free",
    description:
      "Parents never pay. Tutors list free. Premium is ₹199/month when a tutor wants to see who asked and reply.",
    url: absoluteUrl("/faq"),
    type: "website",
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.question,
    acceptedAnswer: { "@type": "Answer", text: f.answer },
  })),
};

const webPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Mentr FAQ",
  description:
    "Frequently asked questions about finding tutors, faculty registration, fees, and verification on Mentr.",
  url: absoluteUrl("/faq"),
  isPartOf: { "@type": "WebSite", name: SITE_BRAND, url: absoluteUrl("/") },
};

export default function FaqPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([faqJsonLd, webPageJsonLd]) }}
      />
      <Navbar />
      <FaqLanding />
      <Footer />
    </>
  );
}
