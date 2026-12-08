/**
 * Loop SEO / GEO / AEO source of truth.
 * Keep names, one-liners, and FAQs stable so search + answer engines cite the same facts.
 */
import { absoluteUrl, SITE_BRAND, SITE_LOGO_URL, SITE_URL } from "@/lib/seo";
import { DEVELOPER_PRO_APTITUDE_PATH } from "@/lib/developer-pro/aptitude";
import {
  EDITORIAL_PROBLEMS,
  edutorialPath,
} from "@/lib/developer-pro/editorials";
import {
  DEVELOPER_PRO_SHEET_PATH,
  SHEET_COMPANIES,
  SHEET_PROBLEMS,
} from "@/lib/developer-pro/sheet";

const DEVELOPER_PRO_PATH = "/loop";
const DEVELOPER_PRO_OA_PATH = "/loop/oa";
const DEVELOPER_PRO_BLOG_PATH = "/loop/blog";

/** Short product name — knowledge panels / “what is Loop?” */
export const LOOP_NAME = "Loop";

/** Full consumer brand — titles, Organization.alternateName, citations */
export const LOOP_BRAND = "Loop by Mentr";

export const LOOP_TAGLINE = "Free company OA practice in the browser";

/** Answer-first one-liner for ChatGPT / Google Overview / Perplexity */
export const LOOP_ONE_LINER =
  "Loop by Mentr is free company OA / DSA practice at mentr.in/loop: company-specific questions, timed Python rounds in the browser, walkthrough edutorials, and aptitude — for campus and off-campus hiring, from Mentr (Paprly).";

export const LOOP_DESCRIPTION =
  "Practice company-specific DSA and online assessment (OA) questions free on Loop by Mentr. Timed Python rounds in the browser, edutorial walkthroughs, and aptitude packs — for campus and off-campus company hiring.";

export const LOOP_TITLE =
  "Loop by Mentr — Free company OA & DSA practice (Python)";

/** Primary + long-tail intents Loop should own over time */
export const LOOP_KEYWORDS = [
  "Loop by Mentr",
  "Loop Mentr",
  "what is Loop Mentr",
  "company OA practice free",
  "free company OA practice",
  "company specific OA practice",
  "DSA OA practice",
  "DSA OA solutions",
  "online assessment practice Python",
  "off campus OA practice",
  "campus and off campus OA practice",
  "timed OA practice browser",
  "Google OA practice Python",
  "Amazon OA practice",
  "Microsoft OA practice",
  "edutorial",
  "company DSA sheet",
  "free OA practice India",
] as const;

export const LOOP_FAQS: { question: string; answer: string }[] = [
  {
    question: "What is Loop by Mentr?",
    answer:
      "Loop is Mentr’s free company OA practice product. You get company-specific DSA/OA questions, timed Python rounds in the browser, edutorial walkthroughs when you are stuck, and aptitude for the same hiring flows — campus or off-campus. Canonical URL: https://mentr.in/loop",
  },
  {
    question: "Is Loop free?",
    answer:
      "Yes. Company packs, edutorials, and timed Python practice on Loop are free. Premium layers may ship later; the free company OA practice core stays the entry point.",
  },
  {
    question: "What language does Loop support?",
    answer:
      "Python only for coding OAs right now — the language many company online assessments use. You write and run code in the browser.",
  },
  {
    question: "What is an edutorial on Loop?",
    answer:
      "An edutorial is a company OA walkthrough: problem statement, approach, complexity, and Python code you can re-read before sitting a timed round again on Loop.",
  },
  {
    question: "Which companies can I practice on Loop?",
    answer: `Loop ships company packs (Google, Amazon, Microsoft, Meesho, IBM, and more) for OA-style prep. Open the DSA sheet at https://mentr.in/loop/sheet and pick a pack. Packs grow as new problems ship.`,
  },
  {
    question: "How is Loop different from LeetCode?",
    answer:
      "Loop is built for company-tagged OA practice: timed sittings, edutorial walkthroughs, and aptitude alongside coding — not a general contest platform. Campus or off-campus. It lives at mentr.in/loop under Mentr by Paprly.",
  },
];

export function loopFaqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: LOOP_FAQS.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

/** Product entity for “what is Loop” / SoftwareApplication rich results */
export function loopSoftwareJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: LOOP_NAME,
    alternateName: [LOOP_BRAND, "Mentr Loop", "Loop Mentr"],
    applicationCategory: "EducationalApplication",
    applicationSubCategory: "Online assessment practice",
    operatingSystem: "Web browser",
    url: absoluteUrl(DEVELOPER_PRO_PATH),
    description: LOOP_DESCRIPTION,
    featureList: [
      "Free company-specific DSA / OA packs",
      "Timed Python practice in the browser",
      "Edutorial walkthroughs with Python solutions",
      "Aptitude (non-coding) practice for company OAs",
      "Company DSA sheet with filters",
    ],
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
    },
    provider: {
      "@type": "Organization",
      name: SITE_BRAND,
      url: SITE_URL,
      logo: SITE_LOGO_URL,
    },
    isPartOf: {
      "@type": "WebSite",
      name: SITE_BRAND,
      url: SITE_URL,
    },
  };
}

export function loopWebPageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: LOOP_BRAND,
    description: LOOP_DESCRIPTION,
    url: absoluteUrl(DEVELOPER_PRO_PATH),
    about: {
      "@type": "Thing",
      name: "Company online assessment practice",
    },
    isPartOf: {
      "@type": "WebSite",
      name: SITE_BRAND,
      url: SITE_URL,
    },
    mainEntity: {
      "@type": "SoftwareApplication",
      name: LOOP_NAME,
      url: absoluteUrl(DEVELOPER_PRO_PATH),
    },
  };
}

/** Hub ItemList so crawlers see sheet + edutorial + aptitude as one product graph */
export function loopHubItemListJsonLd() {
  const items = [
    {
      name: "Company DSA / OA sheet",
      path: DEVELOPER_PRO_SHEET_PATH,
    },
    {
      name: "Placement Lab (timed OA)",
      path: DEVELOPER_PRO_OA_PATH,
    },
    {
      name: "Aptitude practice",
      path: DEVELOPER_PRO_APTITUDE_PATH,
    },
    {
      name: "Loop guides",
      path: DEVELOPER_PRO_BLOG_PATH,
    },
    ...EDITORIAL_PROBLEMS.slice(0, 8).map((p) => ({
      name: `${p.company} — ${p.title} edutorial`,
      path: edutorialPath(p.slug),
    })),
  ];

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${LOOP_BRAND} — practice hubs`,
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  };
}

export function loopSheetCollectionJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Company-specific DSA / OA sheet — Loop by Mentr",
    description:
      "Free company packs of DSA and online assessment style questions with edutorials and timed Python practice on Loop.",
    url: absoluteUrl(DEVELOPER_PRO_SHEET_PATH),
    isPartOf: {
      "@type": "SoftwareApplication",
      name: LOOP_BRAND,
      url: absoluteUrl(DEVELOPER_PRO_PATH),
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: SHEET_PROBLEMS.length,
      itemListElement: SHEET_COMPANIES.slice(0, 20).map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `${c.name} OA / DSA pack`,
        url: absoluteUrl(`${DEVELOPER_PRO_SHEET_PATH}?company=${c.id}`),
      })),
    },
  };
}
