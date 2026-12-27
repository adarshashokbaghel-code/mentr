import type { ArticleContent } from "./types";

export const OPEN_SOURCE_SEO_ARTICLES: Record<string, ArticleContent> = {
  "contribute-to-mentr-open-source": {
    slug: "contribute-to-mentr-open-source",
    publishedAt: "2026-09-20",
    updatedAt: "2026-12-27",
    readTimeMinutes: 7,
    author: "Mentr Editorial Team",
    intro:
      "Mentr is a proprietary tutor and mentor platform by Paprly. Parents search, post a requirement, and book a demo for free. Tutors list free, pitch 2 times a day on Free, and can buy Premium at ₹199/month to see who asked and reply. This guide explains the product for families and tutors — not a contributor handbook.",
    sections: [
      {
        heading: "What Mentr is",
        blocks: [
          {
            type: "paragraph",
            text: "Mentr connects parents and adult students with verified tutors and mentors nearby or online. It is a connector, not a tuition agency. Session fees stay between the parent and the tutor. Mentr takes no commission.",
          },
          {
            type: "list",
            items: [
              "Parents: search, post, and book demos at ₹0",
              "Tutors: list free, keep 100% of tuition",
              "Free inbound: the request arrives locked until Premium",
              "Premium: ₹199 for 1 month, ₹499 for 3 months, or ₹1,499 for 12 months",
            ],
          },
        ],
      },
      {
        heading: "How a family starts",
        blocks: [
          {
            type: "list",
            ordered: true,
            items: [
              "Create a parent account with email OTP",
              "Search verified tutors, or post a requirement",
              "Book a demo with the tutor you chose",
              "Track the request on the parent dashboard",
            ],
          },
        ],
      },
      {
        heading: "How a tutor starts",
        blocks: [
          {
            type: "paragraph",
            text: "Faculty sign up, complete a profile, and go live after verification. On Free, demo requests can land, but the parent stays hidden and the tutor cannot accept or reply until Premium. Premium is prepaid in rupees through Razorpay and does not auto-renew.",
          },
          {
            type: "callout",
            title: "Built by Paprly",
            text: "Mentr is a Paprly product. Support: hello@mentr.in. Product overview: mentr.in/open-source. Pricing: mentr.in/pricing.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Do parents pay Mentr?",
        answer:
          "No. Parents never pay to search, post, or book a demo. They pay the tutor directly for sessions.",
      },
      {
        question: "What is tutor Premium?",
        answer:
          "Premium is ₹199/month. It shows the parent who asked — name, phone, WhatsApp — so the tutor can accept and reply. Packs: ₹499 for 3 months, ₹1,499 for 12 months.",
      },
      {
        question: "Is Mentr a tuition agency?",
        answer:
          "No. Mentr does not employ tutors or take a cut of fees. Timing, fees, and location stay between parent and tutor.",
      },
    ],
    relatedLinks: [
      { label: "Mentr product overview", href: "/open-source" },
      { label: "Pricing", href: "/pricing" },
      { label: "FAQ", href: "/faq" },
      { label: "Browse tutors free", href: "/search" },
    ],
  },
};
