import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";
import { MentrPremiumGuide } from "@/components/mentr-premium/mentr-premium-guide";
import { JsonLd, breadcrumbJsonLd, faqJsonLd } from "@/components/seo/json-ld";
import { absoluteUrl, SITE_BRAND, SITE_URL } from "@/lib/seo";
import type { Metadata } from "next";

const CANONICAL_PATH = "/pricing";
const CANONICAL = absoluteUrl(CANONICAL_PATH);

export const metadata: Metadata = {
  title: "Mentr Pricing — Parents never pay. Tutors from ₹199/month",
  description:
    "Parents never pay. Tutors list free and can pitch 2 times a day. Premium is ₹199/month to see who asked and to call or WhatsApp.",
  keywords: [
    "Mentr pricing",
    "Mentr Premium price",
    "Mentr free for parents",
    "premium tutor plan India",
    "Mentr Premium",
    "Free vs Premium Mentr",
    "₹199 Premium Mentr",
  ],
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: "Mentr Pricing — Parents never pay. Tutors from ₹199/month",
    description:
      "Parents never pay. Tutors list free and can pitch 2 times a day. Premium is ₹199/month to see parent requests and reply.",
    url: CANONICAL,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mentr Pricing — Parents never pay. Tutors from ₹199/month",
    description:
      "₹0 for parents. Tutors list free. Premium ₹199/month to see who asked and reply.",
  },
  robots: { index: true, follow: true },
};

const FAQS = [
  {
    question: "Is Mentr free?",
    answer:
      "Parents never pay. Tutors list free and can pitch 2 times a day. Premium is ₹199/month when a tutor wants to see who asked and reply.",
  },
  {
    question: "What is Mentr Premium?",
    answer:
      "Premium is ₹199/month for tutors. It shows the parent who asked, including name and phone, so the tutor can accept and reply. Unlimited pitches stay included.",
  },
  {
    question: "Do parents pay for Premium?",
    answer:
      "No. Parents never pay to search tutors or book a demo.",
  },
  {
    question: "What can a free tutor see?",
    answer:
      "Free tutors can list, browse the board, and pitch 2 times a day. A parent can still send a request, but on Free it stays locked until Premium.",
  },
  {
    question: "How do I upgrade?",
    answer:
      "Open /mentrpricing or the Premium card on your dashboard, pick 1, 3, or 12 months, pay ₹199, ₹499, or ₹1,499 with Razorpay. Premium activates after payment is verified.",
  },
];

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Mentr pricing — parents never pay, tutors from ₹199/month",
  description:
    "Parents never pay. Tutors list free. Premium is ₹199/month to see who asked and reply.",
  author: { "@type": "Organization", name: SITE_BRAND },
  publisher: { "@type": "Organization", name: SITE_BRAND, url: SITE_URL },
  mainEntityOfPage: CANONICAL,
  url: CANONICAL,
  datePublished: "2026-09-23",
  dateModified: "2026-12-27",
};

export default function PricingPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Pricing", path: CANONICAL_PATH },
          ]),
          articleJsonLd,
          faqJsonLd(FAQS),
        ]}
      />
      <Navbar />
      <MentrPremiumGuide />
      <Footer />
    </>
  );
}
