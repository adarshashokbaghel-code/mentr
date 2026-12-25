/** Loop segment [02] — Aptitude Ground (client-safe types, paths, categories). */

import { APTITUDE_COMPANY_PACKS } from "@/lib/developer-pro/aptitude-packs";

export { APTITUDE_COMPANY_PACKS } from "@/lib/developer-pro/aptitude-packs";
export type { AptitudeCompanyPackId } from "@/lib/developer-pro/aptitude-packs";

export const DEVELOPER_PRO_APTITUDE_PATH = "/loop/aptitude";
export const DEVELOPER_PRO_APTITUDE_SOLVE_BASE = "/loop/aptitude/solve";
export const DEVELOPER_PRO_APTITUDE_EDUTORIAL_BASE = "/loop/aptitude/edutorial";

export type AptitudeDifficulty = "Easy" | "Medium" | "Hard";
export type AptitudeKind = "mcq" | "input";

export type AptitudeCategory = {
  id: string;
  name: string;
  index: string;
  focus: string;
  questionCount: number;
  status: "open" | "building";
};

export type AptitudeQuestion = {
  id: string;
  number: number;
  title: string;
  slug: string;
  categoryId: string;
  tags: string[];
  difficulty: AptitudeDifficulty;
  kind: AptitudeKind;
  blurb: string;
  /** Full stem shown on Solve / Read (falls back to blurb). */
  stem?: string;
  options?: string[];
  answerIndex?: number;
  explanation?: string;
  companyId?: string;
  company?: string;
  section?: string;
  marks?: number;
};

/** List row — no stem, options, or answer key. */
export type AptitudeListItem = {
  id: string;
  number: number;
  title: string;
  slug: string;
  categoryId: string;
  tags: string[];
  difficulty: AptitudeDifficulty;
  kind: AptitudeKind;
  blurb: string;
  companyId?: string;
  company?: string;
  section?: string;
  marks?: number;
};

export type AptitudeMeta = {
  total: number;
  math: number;
  logical: number;
  verbal: number;
  companies: Record<string, number>;
  difficulties: Record<AptitudeDifficulty, number>;
  topics: { name: string; count: number }[];
  sampleSlug: string | null;
};

export const APTITUDE_DIFFICULTIES: AptitudeDifficulty[] = ["Easy", "Medium", "Hard"];

/** Seed stems kept for the server bank — not shipped as a client catalog. */
export const APTITUDE_SEED_QUESTIONS: AptitudeQuestion[] = [
  {
    id: "apt-ratio-mixture",
    number: 1,
    title: "Ratio Mixture — Final Concentration",
    slug: "ratio-mixture-final-concentration",
    categoryId: "math",
    tags: ["Ratios", "Mixtures"],
    difficulty: "Easy",
    kind: "mcq",
    marks: 1,
    blurb: "Two solutions mixed in a fixed ratio — find the resulting concentration.",
    stem: "A 20% acid solution is mixed with a 40% acid solution in the ratio 1 : 1. What is the concentration of the resulting mixture?",
    options: ["24%", "28%", "30%", "32%"],
    answerIndex: 2,
    explanation: "Equal volumes → average of 20% and 40% = 30%.",
  },
  {
    id: "apt-time-work",
    number: 2,
    title: "Pipes Fill — Combined Rate",
    slug: "pipes-fill-combined-rate",
    categoryId: "math",
    tags: ["Time & Work", "Pipes"],
    difficulty: "Medium",
    kind: "mcq",
    marks: 1,
    blurb: "Two pipes fill a tank; a leak empties. Net time to fill from empty.",
    stem: "Pipe A fills a tank in 10 hours, pipe B fills it in 15 hours, and a leak empties it in 30 hours. If A, B and the leak work together from empty, how long to fill the tank?",
    options: ["6 h", "7.5 h", "8 h", "9 h"],
    answerIndex: 1,
    explanation: "Net rate = 1/10 + 1/15 − 1/30 = 4/30 = 2/15 → time = 15/2 = 7.5 h.",
  },
  {
    id: "apt-quadratic-roots",
    number: 3,
    title: "Quadratic Roots — Sum & Product",
    slug: "quadratic-roots-sum-product",
    categoryId: "math",
    tags: ["Algebra", "Quadratics"],
    difficulty: "Easy",
    kind: "input",
    marks: 1,
    blurb: "Given sum and product of roots, recover the monic quadratic.",
    stem: "The sum of the roots of a monic quadratic is 5 and the product is 6. Write the quadratic as x^2 - (sum)x + (product) with no spaces.",
    explanation: "x^2 - 5x + 6.",
  },
  {
    id: "apt-di-table",
    number: 4,
    title: "DI Table — Percent Change",
    slug: "di-table-percent-change",
    categoryId: "math",
    tags: ["Data Interpretation", "Percentages"],
    difficulty: "Hard",
    kind: "mcq",
    marks: 1,
    blurb: "Read a yearly sales table and compute the sharpest YoY swing.",
    stem: "Sales (₹ crore): 2019 = 50, 2020 = 61, 2021 = 50, 2022 = 63.5. Which year-on-year percent change has the largest absolute value?",
    options: ["12%", "18%", "22%", "27%"],
    answerIndex: 3,
    explanation: "50→61 = +22%; 61→50 ≈ −18%; 50→63.5 = +27%. Largest |change| = 27%.",
  },
  {
    id: "apt-seating-linear",
    number: 5,
    title: "Linear Seating — Extreme Left",
    slug: "linear-seating-who-faces-north",
    categoryId: "logical",
    tags: ["Seating", "Directions"],
    difficulty: "Medium",
    kind: "mcq",
    marks: 1,
    blurb: "Row seating with facing North — who sits at the extreme left?",
    stem: "Eight people A–H sit in a single row facing North. C sits at the extreme left end. Only two people sit between C and A. B sits second to the right of A. Who sits at the extreme left end?",
    options: ["A", "C", "E", "G"],
    answerIndex: 1,
    explanation: "The stem places C at the extreme left end.",
  },
  {
    id: "apt-blood-relation",
    number: 6,
    title: "Blood Relation — How is X related",
    slug: "blood-relation-how-is-x-related",
    categoryId: "logical",
    tags: ["Blood Relations"],
    difficulty: "Easy",
    kind: "mcq",
    marks: 1,
    blurb: "Short family puzzle — pick the correct relation.",
    stem: "Pointing to a photograph, Rahul said, “He is the son of the only son of my grandfather.” How is the person in the photograph related to Rahul (assuming Rahul is not pointing at himself)?",
    options: ["Uncle", "Brother", "Cousin", "Nephew"],
    answerIndex: 1,
    explanation: "Only son of grandfather = Rahul’s father; that father’s other son = Rahul’s brother.",
  },
  {
    id: "apt-pseudocode-loop",
    number: 7,
    title: "Pseudocode Trace — Nested Loop Output",
    slug: "pseudocode-trace-nested-loop",
    categoryId: "logical",
    tags: ["Pseudocode", "Loops"],
    difficulty: "Hard",
    kind: "input",
    marks: 1,
    blurb: "Language-agnostic nested loop — emit the printed sequence.",
    stem: "Trace this pseudocode and write the digits printed in order with no spaces:\nfor i = 1 to 3:\n  for j = 1 to i:\n    print j",
    explanation: "Prints 1, then 1 2, then 1 2 3 → 112123.",
  },
  {
    id: "apt-rc-tone",
    number: 8,
    title: "RC Passage — Author Tone",
    slug: "rc-passage-author-tone",
    categoryId: "verbal",
    tags: ["Reading Comprehension", "Tone"],
    difficulty: "Medium",
    kind: "mcq",
    marks: 1,
    blurb: "Short campus-essay passage — choose the closest tone label.",
    stem: "“Campus placements have improved, though unevenly across branches. The numbers invite hope, yet departments that lagged last year still need deliberate support before we call the trend a turnaround.” The author’s tone is closest to:",
    options: ["Cynical", "Cautiously optimistic", "Neutral reportage", "Satirical"],
    answerIndex: 1,
    explanation: "Hope plus a caution about uneven progress = cautiously optimistic.",
  },
  {
    id: "apt-inference",
    number: 9,
    title: "Inference — What Must Be True",
    slug: "inference-what-must-be-true",
    categoryId: "verbal",
    tags: ["Inference", "Critical Reasoning"],
    difficulty: "Hard",
    kind: "mcq",
    marks: 1,
    blurb: "Given a short stem, pick the statement that must follow.",
    stem: "All Loop mentors who teach aptitude also teach DSA. Meera teaches aptitude on Loop.\nWhich must be true?\nA: Meera teaches DSA.\nB: Meera does not teach DSA.",
    options: ["A only", "B only", "Both", "Neither"],
    answerIndex: 0,
    explanation: "Universal rule + Meera teaches aptitude → Meera teaches DSA. A only.",
  },
];

export const APTITUDE_CATEGORIES: AptitudeCategory[] = [
  {
    id: "math",
    name: "Mathematical Ability",
    index: "01",
    focus: "Arithmetic · algebra · DI · probability",
    questionCount: 0,
    status: "open",
  },
  {
    id: "logical",
    name: "Logical Reasoning",
    index: "02",
    focus: "Series · coding · seating · puzzles",
    questionCount: 0,
    status: "open",
  },
  {
    id: "verbal",
    name: "Verbal Aptitude",
    index: "03",
    focus: "RC · synonyms · grammar · idioms",
    questionCount: 0,
    status: "open",
  },
  {
    id: "company-apt",
    name: "Company aptitude packs",
    index: "04",
    focus: "Campus OA quant · logical · verbal by company",
    questionCount: 0,
    status: "open",
  },
];

export const LOOP_SEGMENTS = [
  {
    index: "01",
    id: "dsa",
    title: "DSA / OA",
    status: "live" as const,
    href: "/loop/sheet",
    blurb: "Company packs · solve · edutorial",
  },
  {
    index: "02",
    id: "aptitude",
    title: "Aptitude Ground",
    status: "live" as const,
    href: DEVELOPER_PRO_APTITUDE_PATH,
    blurb: "Math · logical · verbal · company aptitude",
  },
  {
    index: "03",
    id: "video",
    title: "Video + edutorial",
    status: "planned" as const,
    href: null,
    blurb: "Topic explainers wired into the same editorial surface",
  },
  {
    index: "04",
    id: "tbd",
    title: "Segment four",
    status: "planned" as const,
    href: null,
    blurb: "Not figured out yet — reserved slot",
  },
] as const;

export function aptitudeCategoryById(id: string) {
  return APTITUDE_CATEGORIES.find((c) => c.id === id);
}

export type AptitudeDeskQuery = {
  cat?: string;
  company?: string;
  tag?: string;
  diff?: string;
};

export function aptitudeDeskQueryString(query?: AptitudeDeskQuery) {
  const sp = new URLSearchParams();
  if (query?.cat && query.cat !== "all") sp.set("cat", query.cat);
  if (query?.company) sp.set("company", query.company);
  if (query?.tag) sp.set("tag", query.tag);
  if (query?.diff && query.diff !== "all") sp.set("diff", query.diff);
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export function aptitudeSolvePath(slug: string, query?: string | AptitudeDeskQuery) {
  const path = `${DEVELOPER_PRO_APTITUDE_SOLVE_BASE}/${slug}`;
  if (!query) return path;
  if (typeof query === "string") {
    return query !== "all" ? `${path}?cat=${encodeURIComponent(query)}` : path;
  }
  return `${path}${aptitudeDeskQueryString(query)}`;
}

export function aptitudeListPath(query?: string | AptitudeDeskQuery) {
  if (!query) return DEVELOPER_PRO_APTITUDE_PATH;
  if (typeof query === "string") {
    return query !== "all"
      ? `${DEVELOPER_PRO_APTITUDE_PATH}?cat=${encodeURIComponent(query)}`
      : DEVELOPER_PRO_APTITUDE_PATH;
  }
  return `${DEVELOPER_PRO_APTITUDE_PATH}${aptitudeDeskQueryString(query)}`;
}

const COMPANY_TAG_SKIP = new Set(
  APTITUDE_COMPANY_PACKS.flatMap((pack) => [
    pack.name.toLowerCase(),
    `${pack.name.toLowerCase()} aptitude`,
  ]),
);

export function aptitudeTopicTags(tags: string[]) {
  return tags.filter((tag) => {
    const key = tag.toLowerCase();
    return !COMPANY_TAG_SKIP.has(key) && !key.endsWith(" aptitude");
  });
}

export function aptitudeEdutorialPath(slug: string) {
  return `${DEVELOPER_PRO_APTITUDE_EDUTORIAL_BASE}/${slug}`;
}

export function aptitudeStem(q: AptitudeQuestion) {
  return q.stem?.trim() || q.blurb;
}

export function aptitudeCompanyPackById(id: string) {
  return APTITUDE_COMPANY_PACKS.find((p) => p.id === id);
}

export function toAptitudeListItem(q: AptitudeQuestion): AptitudeListItem {
  return {
    id: q.id,
    number: q.number,
    title: q.title,
    slug: q.slug,
    categoryId: q.categoryId,
    tags: q.tags,
    difficulty: q.difficulty,
    kind: q.kind,
    blurb: q.blurb,
    companyId: q.companyId,
    company: q.company,
    section: q.section,
    marks: q.marks,
  };
}
