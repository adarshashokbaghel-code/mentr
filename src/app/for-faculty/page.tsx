import { FacultyLanding } from "@/components/landing/lp/faculty-page";
import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";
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
    "How do faculty register and get contacted?",
    "Do I have to pay for leads or coins on Mentr?",
    "What is the requirements board?",
    "Does Mentr charge parents or faculty?",
    "How can tutors join Mentr?",
    "Does Reveal parent on the pitch board count toward my daily limit?",
  ].includes(item.question),
);

export const metadata: Metadata = {
  title: "Become a Tutor or Mentor — List Free, Keep 100% | Worldwide",
  description:
    "Register free as a tutor or mentor — local or online, any country. List availability, receive demo requests, pitch 2 times a day, and keep 100% of your fees. Premium is ₹199/month to see who asked and reply.",
  keywords: [
    "become a tutor online",
    "become a mentor",
    "list as tutor free",
    "free tutor listing",
    "UrbanPro alternative tutors",
    "TeacherOn alternative",
    "Justdial tutor alternative",
    "tuition teacher registration",
    "online tutor jobs",
    "no commission tutoring platform",
    "tutor jobs without lead fees",
    `home tutor ${LAUNCH_HUB_CITY}`,
  ],
  alternates: { canonical: "/for-faculty" },
  openGraph: {
    title: "Become a Tutor or Mentor — Free on Mentr",
    description:
      "List free worldwide. Get verified, receive parent requests, pitch on the board. Keep 100% of tuition fees.",
    url: absoluteUrl("/for-faculty"),
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Become a Tutor or Mentor — Free on Mentr",
    description:
      "List free worldwide. Get verified, receive parent requests, pitch on the board. Keep 100% of tuition fees.",
  },
};

const webPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Become a Tutor or Mentor on Mentr",
  keywords:
    "become a tutor, list as tutor free, online tutor jobs, no commission tutoring",
  description: GLOBAL_REACH_LINE,
  url: absoluteUrl("/for-faculty"),
  isPartOf: { "@type": "WebSite", name: SITE_BRAND, url: absoluteUrl("/") },
  about: {
    "@type": "Service",
    name: "Free tutor listing for faculty",
    areaServed: [
      { "@type": "City", name: LAUNCH_HUB_CITY },
      { "@type": "Place", name: "Worldwide" },
    ],
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
  },
};

export default function ForFacultyPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "For faculty", path: "/for-faculty" },
          ]),
          webPageJsonLd,
          faqJsonLd(PAGE_FAQS),
        ]}
      />
      <PageMarketing slug="for-faculty" path="/for-faculty" />
      <Navbar />
      <FacultyLanding />
      <Footer />
    </>
  );
}
