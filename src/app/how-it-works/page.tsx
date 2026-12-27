import { GlobalReachMap } from "@/components/landing/global-reach-map";
import { Footer } from "@/components/landing/footer";
import { HowItWorks } from "@/components/landing/how-it-works";
import { MentrFlow } from "@/components/landing/mentr-flow";
import { Navbar } from "@/components/landing/navbar";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/json-ld";
import { absoluteUrl, SITE_NAME } from "@/lib/seo";
import type { Metadata } from "next";

const TITLE = "How Mentr Works — Connect Parents and Tutors";
const DESCRIPTION =
  "See how Mentr connects parents and verified tutors: search locally or online, book a demo, or post a requirement and get pitches. Parents never pay. Tutors list free.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "how Mentr works",
    "find a tutor free",
    "book a tutor demo",
    "post a tutor requirement",
    "verified tutors",
    "Mentr app",
  ],
  alternates: { canonical: "/how-it-works" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: absoluteUrl("/how-it-works"),
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function HowItWorksPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "How it works", path: "/how-it-works" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "How Mentr works",
            description:
              "Search verified tutors, book a demo, or post what your child needs. Parents never pay. Tutors list free.",
            url: absoluteUrl("/how-it-works"),
            keywords:
              "how Mentr works, find a tutor free, book a tutor demo, Mentr app",
            isPartOf: { "@type": "WebSite", name: SITE_NAME, url: absoluteUrl("/") },
            primaryImageOfPage: absoluteUrl("/logo.png"),
          },
        ]}
      />
      <Navbar />
      <main>
        <MentrFlow />
        <GlobalReachMap />
        <HowItWorks />
      </main>
      <Footer />
    </>
  );
}
