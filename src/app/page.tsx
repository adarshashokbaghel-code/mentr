import { ParentNeedFinder } from "@/components/parent/parent-need-finder";
import { CTA } from "@/components/landing/cta";
import { FAQ } from "@/components/landing/faq";
import { Footer } from "@/components/landing/footer";
import { Hero } from "@/components/landing/hero";
import { HomeAnswer } from "@/components/landing/home-answer";
import { HomeExplore } from "@/components/landing/home-explore";
import { HomeJumpNav } from "@/components/landing/home-jump-nav";
import { HomeMentorStatsBand } from "@/components/landing/home-mentor-stats-band";
import { HomeMentors } from "@/components/landing/home-mentors";
import { HomePaths } from "@/components/landing/home-paths";
import { HomePremiumPopup } from "@/components/landing/home-premium-popup";
import { HomeWhy } from "@/components/landing/home-why";
import { Navbar } from "@/components/landing/navbar";
import { Testimonials } from "@/components/landing/testimonials";
import { faqJsonLd } from "@/components/seo/json-ld";
import { FAQS } from "@/lib/faqs";
import {
  ORGANIZATION_LOGO_JSON_LD,
  PARENT_ORG_JSON_LD,
  SITE_BRAND,
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_LOGO_URL,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
} from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    absolute: "Find Verified Tutors & Mentors · Mentr",
  },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  alternates: { canonical: "/" },
  openGraph: {
    title: `${SITE_BRAND} — Verified tutors and mentors`,
    description: SITE_DESCRIPTION,
    url: absoluteUrl("/"),
    type: "website",
  },
};

/** Structured data so Google understands who we are and what we answer */
const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_BRAND,
    alternateName: [SITE_NAME, "Paprly Mentr"],
    url: SITE_URL,
    logo: ORGANIZATION_LOGO_JSON_LD,
    image: SITE_LOGO_URL,
    description: SITE_DESCRIPTION,
    parentOrganization: PARENT_ORG_JSON_LD,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Bengaluru",
      addressRegion: "Karnataka",
      addressCountry: "IN",
    },
    areaServed: [
      { "@type": "Country", name: "India" },
      { "@type": "City", name: "Bengaluru" },
      { "@type": "City", name: "Mumbai" },
      { "@type": "City", name: "Delhi" },
      { "@type": "City", name: "Hyderabad" },
      { "@type": "City", name: "Pune" },
      { "@type": "City", name: "Chennai" },
      { "@type": "City", name: "Kolkata" },
    ],
    contactPoint: {
      "@type": "ContactPoint",
      email: "hello@mentr.in",
      contactType: "customer support",
      availableLanguage: ["English", "Hindi"],
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_BRAND,
    alternateName: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/find-online-tutors?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    applicationCategory: "EducationalApplication",
    applicationSubCategory: "Tutor finder",
    operatingSystem: "Web, Android, iOS",
    url: SITE_URL,
    image: SITE_LOGO_URL,
    screenshot: SITE_LOGO_URL,
    description: SITE_DESCRIPTION,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
    featureList: [
      "Search verified tutors by subject and city",
      "Free parent account and demo booking",
      "Tutor listings with no commission",
      "Optional tutor Premium at ₹199/month",
      "Learn Python free",
      "Loop company OA practice",
    ],
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: ORGANIZATION_LOGO_JSON_LD,
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Mentr products",
    itemListElement: [
      {
        "@type": "SiteNavigationElement",
        position: 1,
        name: "Find a tutor",
        url: absoluteUrl("/parents"),
      },
      {
        "@type": "SiteNavigationElement",
        position: 2,
        name: "Learn Python",
        url: absoluteUrl("/learnpython"),
      },
      {
        "@type": "SiteNavigationElement",
        position: 3,
        name: "Loop",
        url: absoluteUrl("/loop"),
      },
      {
        "@type": "SiteNavigationElement",
        position: 4,
        name: "Become a tutor",
        url: absoluteUrl("/for-faculty"),
      },
      {
        "@type": "SiteNavigationElement",
        position: 5,
        name: "Tutor guides",
        url: absoluteUrl("/blog"),
      },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Find Verified Tutors & Mentors Free · Mentr",
    description: SITE_DESCRIPTION,
    url: absoluteUrl("/"),
    inLanguage: "en-IN",
    isPartOf: { "@type": "WebSite", name: SITE_BRAND, url: SITE_URL },
    about: {
      "@type": "Thing",
      name: "Free tutor and mentor search",
    },
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["#home-answer", "h1"],
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to find a tutor on Mentr",
    description:
      "Search verified tutors or post a requirement, book a demo, and agree fees directly. Free for parents and faculty.",
    totalTime: "PT10M",
    step: [
      {
        "@type": "HowToStep",
        position: 1,
        name: "Search or post",
        text: "Search by subject and area — nearby or online worldwide. Or post your need — subject, class, area, budget.",
      },
      {
        "@type": "HowToStep",
        position: 2,
        name: "Compare tutors",
        text: "Browse verified profiles, slots, and intro videos, or review tutor pitches.",
      },
      {
        "@type": "HowToStep",
        position: 3,
        name: "Book a demo or accept a pitch",
        text: "Book a demo — subject, class, and a time. Or accept the pitch that fits.",
      },
      {
        "@type": "HowToStep",
        position: 4,
        name: "Continue directly",
        text: "The tutor confirms. You agree fees, timing, and mode directly after the demo. Mentr takes no cut.",
      },
    ],
  },
  faqJsonLd(FAQS),
];

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <main className="w-full max-w-full">
        <Hero />
        <HomeJumpNav />
        <div className="w-full max-w-full overflow-x-clip">
          <HomeMentorStatsBand />
          <ParentNeedFinder className="scroll-mt-28" />
          <HomeMentors />
          <HomePaths />
          <HomeExplore />
          <HomeWhy />
          <Testimonials />
          <FAQ />
          <CTA />
          <HomeAnswer />
        </div>
      </main>
      <Footer />
      <HomePremiumPopup />
    </>
  );
}
