import { ParentAcquireLanding } from "@/components/landing/lp/parent-acquire-landing";
import { PageMarketing } from "@/components/marketing/page-marketing";
import {
  JsonLd,
  breadcrumbJsonLd,
  faqJsonLd,
} from "@/components/seo/json-ld";
import { FAQS } from "@/lib/faqs";
import {
  absoluteUrl,
  GLOBAL_REACH_LINE,
  LAUNCH_HUB_CITY,
  SITE_BRAND,
} from "@/lib/seo";
import type { Metadata } from "next";

const PAGE_FAQS = FAQS.filter((item) =>
  [
    "How do parents contact a teacher?",
    "Can I post my requirement instead of searching?",
    "Are teachers verified?",
    "Does Mentr charge parents or faculty?",
    "Is Mentr really 100% free?",
    "Where does Mentr work?",
    "Why can't I see a teacher's number right away?",
  ].includes(item.question),
);

export const metadata: Metadata = {
  title: "Create an Account and Find Tutors — Free for Parents · Mentr",
  description:
    "Create a free parent account and find verified tutors. No commission. Choose subject, class, and city on the same page.",
  keywords: [
    "find a tutor",
    "verified tutor",
    "maths tutor in Bengaluru",
    "home tutor",
    "online tutor",
    "free tutor search",
    "hire tutor free",
    `tutors in ${LAUNCH_HUB_CITY}`,
  ],
  alternates: { canonical: "/parents" },
  openGraph: {
    title: "Create an Account and Find Tutors — Free for Parents · Mentr",
    description:
      "Create a free parent account and find verified tutors. No commission.",
    url: absoluteUrl("/parents"),
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Create an Account and Find Tutors — Free for Parents · Mentr",
    description:
      "Create a free parent account and find verified tutors. No commission.",
  },
};

const webPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Create an Account and Find Tutors — Free for Parents | Mentr",
  description: GLOBAL_REACH_LINE,
  url: absoluteUrl("/parents"),
  isPartOf: { "@type": "WebSite", name: SITE_BRAND, url: absoluteUrl("/") },
  about: {
    "@type": "Service",
    name: "Free parent tutor hiring on Mentr",
    areaServed: [
      { "@type": "City", name: LAUNCH_HUB_CITY },
      { "@type": "Place", name: "Worldwide" },
    ],
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
  },
};

export default function ParentsPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "For parents", path: "/parents" },
          ]),
          webPageJsonLd,
          faqJsonLd(PAGE_FAQS),
        ]}
      />
      <PageMarketing slug="parents" path="/parents" />
      <ParentAcquireLanding intent="default" />
    </>
  );
}
