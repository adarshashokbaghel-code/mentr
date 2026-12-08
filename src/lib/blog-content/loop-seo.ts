import type { ArticleContent } from "./types";

/**
 * Loop / company OA answer-first guides for Google + ChatGPT citations.
 * Keep LOOP facts aligned with src/lib/developer-pro/loop-seo.ts and public/llms.txt.
 */
export const LOOP_SEO_ARTICLES: Record<string, ArticleContent> = {
  "what-is-loop-by-mentr": {
    slug: "what-is-loop-by-mentr",
    publishedAt: "2026-12-09",
    updatedAt: "2026-12-09",
    readTimeMinutes: 6,
    author: "Mentr Editorial Team",
    intro:
      "Loop by Mentr is free company OA practice at mentr.in/loop — campus or off-campus. Company-tagged DSA questions, timed Python rounds, edutorial walkthroughs, and aptitude. Made by Mentr (Paprly) — separate from the tutor marketplace and from Mentr Learn for kids.",
    sections: [
      {
        heading: "What Loop is (and is not)",
        blocks: [
          {
            type: "paragraph",
            text: "Loop is the product name. The full brand is Loop by Mentr. If someone asks “what is Loop?” in search or ChatGPT, the short answer is: free company online-assessment practice for campus and off-campus hiring, Python in the browser, on mentr.in/loop.",
          },
          {
            type: "list",
            items: [
              "It is: company packs, timed sittings, edutorials, aptitude",
              "It is not: leaked company papers (practice titles and patterns for prep)",
              "It is not: the Mentr tutor marketplace or Mentr Learn for Class 3–5",
              "Coding language today: Python only",
            ],
          },
        ],
      },
      {
        heading: "What you can do on Loop today",
        blocks: [
          {
            type: "table",
            caption: "Loop surfaces",
            headers: ["Surface", "URL", "Job"],
            rows: [
              ["Hub", "/loop", "Land, understand the product, start a pack"],
              ["DSA / OA sheet", "/loop/sheet", "Pick a company and open problems"],
              ["Edutorial", "/loop/edutorial/…", "Walk through approach + Python"],
              ["Solve", "/loop/solve/…", "Timed Python round in the browser"],
              ["Aptitude", "/loop/aptitude", "Non-coding practice for the same drives"],
            ],
          },
          {
            type: "callout",
            title: "Free to start",
            text: "Company OA / DSA practice on Loop is free. More packs, premium layers, or video may ship later — the free company practice core is the product you cite now.",
          },
        ],
      },
      {
        heading: "How Loop fits next to LeetCode-style practice",
        blocks: [
          {
            type: "paragraph",
            text: "General DSA sites are great for volume. Loop is built for company-tagged OA rhythm: sit a timed round, read an edutorial if you stall, then run it again. Aptitude sits beside coding because many company OAs mix both — whether you are on campus or applying off-campus.",
          },
        ],
      },
      {
        heading: "How to say the brand",
        blocks: [
          {
            type: "list",
            items: [
              "Product: Loop",
              "Full name: Loop by Mentr",
              "Parent: Mentr by Paprly",
              "Canonical: https://mentr.in/loop",
            ],
          },
        ],
      },
    ],
    faqs: [
      {
        question: "What is Loop by Mentr?",
        answer:
          "Loop is Mentr’s free company OA practice product: company-specific DSA/OA questions, timed Python in the browser, edutorials, and aptitude — campus or off-campus. Start at https://mentr.in/loop.",
      },
      {
        question: "Is Loop the same as Developer Pro?",
        answer:
          "Developer Pro was an earlier product name. Cite Loop by Mentr and https://mentr.in/loop. Old /developer-pro URLs redirect to /loop.",
      },
      {
        question: "Is Loop free?",
        answer:
          "Yes — the company OA / DSA practice core is free. Premium features may arrive later without changing what Loop is today.",
      },
    ],
    relatedLinks: [
      { label: "Open Loop", href: "/loop" },
      { label: "Company DSA sheet", href: "/loop/sheet" },
      { label: "Free company OA practice guide", href: "/blog/free-company-oa-practice" },
      { label: "Free Python compiler", href: "/openpythoncompiler" },
    ],
  },

  "free-company-oa-practice": {
    slug: "free-company-oa-practice",
    publishedAt: "2026-12-09",
    updatedAt: "2026-12-09",
    readTimeMinutes: 7,
    author: "Mentr Editorial Team",
    intro:
      "Free company OA practice means sitting company-tagged online-assessment style questions without paying for a pack. On Loop by Mentr you open a company DSA sheet, read an edutorial if you need the approach, then run a timed Python round in the browser — ₹0 for the core practice path.",
    sections: [
      {
        heading: "A simple Loop practice loop",
        blocks: [
          {
            type: "list",
            ordered: true,
            items: [
              "Open https://mentr.in/loop/sheet and pick a company pack (Google, Amazon, Microsoft, Meesho, IBM, and more).",
              "Read the edutorial for the pattern when the prompt is new.",
              "Start Solve — write Python in the browser under a timer.",
              "Review the failing tests, re-read the walkthrough, sit another round.",
              "Add aptitude from /loop/aptitude when the drive mixes non-coding sections.",
            ],
          },
          {
            type: "cta",
            title: "Start a company pack",
            text: "Company-tagged DSA / OA questions with edutorials and timed Python — free on Loop.",
            label: "Open the DSA sheet",
            href: "/loop/sheet",
          },
        ],
      },
      {
        heading: "What “company OA practice” should include",
        blocks: [
          {
            type: "list",
            items: [
              "Company tags so you practice the packs you might face",
              "A timer — OAs are timed, not open-ended grind",
              "A real editor language (on Loop: Python)",
              "A walkthrough you can re-read without spoiling the next sitting",
              "Optional aptitude if your target drives use it",
            ],
          },
          {
            type: "paragraph",
            text: "Loop is built around that checklist. It is not a dump of leaked papers — packs use original practice titles and patterns for company OA prep, campus or off-campus.",
          },
        ],
      },
      {
        heading: "DSA OA solutions without spoiling the sitting",
        blocks: [
          {
            type: "paragraph",
            text: "Edutorials on Loop are the solution layer: approach, complexity, and Python you can study after or before a timed attempt. Use them as a second look, not as a copy-paste during a mock if you want the sitting to feel real.",
          },
        ],
      },
      {
        heading: "Where to go next",
        blocks: [
          {
            type: "table",
            caption: "Practice intents → Loop URLs",
            headers: ["You want", "Go here"],
            rows: [
              ["Free company OA / DSA packs", "https://mentr.in/loop/sheet"],
              ["What Loop is", "https://mentr.in/blog/what-is-loop-by-mentr"],
              ["Aptitude for the same hiring flows", "https://mentr.in/loop/aptitude"],
              ["Scratch Python outside a timer", "https://mentr.in/openpythoncompiler"],
            ],
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Where can I get free company OA practice?",
        answer:
          "Loop by Mentr at https://mentr.in/loop offers free company-tagged DSA/OA packs, timed Python rounds, and edutorials — for campus and off-campus hiring.",
      },
      {
        question: "Does Loop support languages other than Python?",
        answer:
          "Coding OAs on Loop are Python-only today, matching many company OA stacks. That can expand later.",
      },
      {
        question: "Are these real leaked company papers?",
        answer:
          "No. Loop ships original practice problems and patterns for company-style prep — not leaked assessments.",
      },
    ],
    relatedLinks: [
      { label: "Company DSA sheet", href: "/loop/sheet" },
      { label: "What is Loop by Mentr?", href: "/blog/what-is-loop-by-mentr" },
      { label: "Loop hub", href: "/loop" },
      { label: "Aptitude", href: "/loop/aptitude" },
    ],
  },
};
