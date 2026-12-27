import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";
import { MentrPricingPage } from "@/components/mentr-pricing/mentr-pricing-page";
import { JsonLd, breadcrumbJsonLd, faqJsonLd } from "@/components/seo/json-ld";
import { absoluteUrl, SITE_BRAND } from "@/lib/seo";
import type { Metadata } from "next";

/** Canonical URL for mentor checkout. The public guide lives at /pricing. */
export const MENTR_PRICING_PATH = "/mentrpricing";

export const MENTR_PRICING_METADATA: Metadata = {
  title: "Mentor Pricing — Free forever or Premium ₹199/month",
  description:
    "Parents never pay. Tutors list free and can pitch 2 times a day. Premium is ₹199/month to see who asked and to call or WhatsApp. Razorpay checkout in rupees.",
  keywords: [
    "Mentr premium mentor",
    "mentor pricing",
    "tutor premium plan",
    "unlimited pitches Mentr",
    "parent contact unlock",
    "featured mentor listing",
    "Mentr Free vs Premium",
    "Mentr pricing",
  ],
  alternates: { canonical: MENTR_PRICING_PATH },
  openGraph: {
    title: "Mentr Mentor Pricing — Free or Premium ₹199/month",
    description:
      "Parents never pay. Tutors list free. Premium ₹199/month to see parent requests and reply.",
    url: absoluteUrl(MENTR_PRICING_PATH),
    type: "website",
  },
};

const PAGE_FAQS = [
  {
    question: "What is Mentr Premium for mentors?",
    answer:
      "Premium is ₹199/month. You see the parent who asked and can call or WhatsApp. Unlimited pitches, the parent directory, badge, featured listing, and SPOC stay included.",
  },
  {
    question: "Do parents need Premium to contact mentors?",
    answer:
      "No. Parents can search, shortlist, and book a demo without paying. The request still reaches the tutor.",
  },
  {
    question: "Do you charge GST on Premium?",
    answer:
      "We do not collect GST on top of the displayed Premium price. Payments run through Razorpay on an individual merchant account, so we currently do not issue GST tax invoices. You receive a Razorpay payment confirmation.",
  },
  {
    question: "How much is Mentr Premium?",
    answer:
      "Premium is ₹199 for 1 month, ₹499 for 3 months, or ₹1,499 for 12 months. The price you see is the price you pay.",
  },
  {
    question: "What currency is Premium charged in?",
    answer: "Rupees. Checkout is Razorpay in INR. No GST is added on top.",
  },
];

const productJsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "Mentr Premium Mentor",
  description:
    "Optional mentor subscription at ₹199/month: see parent requests, call or WhatsApp, and keep unlimited pitches.",
  brand: { "@type": "Brand", name: SITE_BRAND },
  offers: [
    {
      "@type": "Offer",
      name: "Free",
      price: "0",
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: absoluteUrl(MENTR_PRICING_PATH),
    },
    {
      "@type": "Offer",
      name: "Premium",
      price: "199",
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: absoluteUrl(`${MENTR_PRICING_PATH}#plans`),
    },
    {
      "@type": "Offer",
      name: "Premium (India)",
      price: "199",
      priceCurrency: "INR",
      eligibleRegion: { "@type": "Country", name: "IN" },
      availability: "https://schema.org/InStock",
      url: absoluteUrl(`${MENTR_PRICING_PATH}#plans`),
    },
  ],
};

export function MentrPricingRoute() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Mentor pricing", path: MENTR_PRICING_PATH },
          ]),
          faqJsonLd(PAGE_FAQS),
          productJsonLd,
        ]}
      />
      <Navbar />
      <MentrPricingPage />
      <Footer />
    </>
  );
}
