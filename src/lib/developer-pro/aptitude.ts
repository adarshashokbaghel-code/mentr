/** Loop segment [02] — Aptitude Ground (non-coding MCQ / input questions). */

import { DEVELOPER_PRO_SHEET_PATH } from "@/lib/developer-pro/sheet";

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
  /** Stub until MCQ judge ships. */
  options?: string[];
  /** Index into options when kind is mcq — never shown in stub listing. */
  answerIndex?: number;
};

export const APTITUDE_CATEGORIES: AptitudeCategory[] = [
  {
    id: "math",
    name: "Mathematical Ability",
    index: "01",
    focus: "Arithmetic · algebra · DI · probability",
    questionCount: 4,
    status: "open",
  },
  {
    id: "logical",
    name: "Logical Reasoning",
    index: "02",
    focus: "Puzzles · seating · pseudocode tracing",
    questionCount: 3,
    status: "open",
  },
  {
    id: "verbal",
    name: "Verbal Aptitude",
    index: "03",
    focus: "RC · tone · inference · vocabulary",
    questionCount: 2,
    status: "open",
  },
  {
    id: "company-apt",
    name: "Company aptitude packs",
    index: "04",
    focus: "Service & product OA non-coding sets",
    questionCount: 0,
    status: "building",
  },
];

/** Seed questions for UI — judge + edutorial wired later. */
export const APTITUDE_QUESTIONS: AptitudeQuestion[] = [
  {
    id: "apt-ratio-mixture",
    number: 1,
    title: "Ratio Mixture — Final Concentration",
    slug: "ratio-mixture-final-concentration",
    categoryId: "math",
    tags: ["Ratios", "Mixtures"],
    difficulty: "Easy",
    kind: "mcq",
    blurb: "Two solutions mixed in a fixed ratio — find the resulting concentration.",
    options: ["24%", "28%", "30%", "32%"],
    answerIndex: 2,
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
    blurb: "Two pipes fill a tank; a third empties. Net time to fill from empty.",
    options: ["6 h", "7.5 h", "8 h", "9 h"],
    answerIndex: 1,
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
    blurb: "Given sum and product of roots, recover the monic quadratic.",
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
    blurb: "Read a yearly sales table and compute the sharpest YoY swing.",
    options: ["12%", "18%", "22%", "27%"],
    answerIndex: 2,
  },
  {
    id: "apt-seating-linear",
    number: 5,
    title: "Linear Seating — Who Faces North",
    slug: "linear-seating-who-faces-north",
    categoryId: "logical",
    tags: ["Seating", "Directions"],
    difficulty: "Medium",
    kind: "mcq",
    blurb: "Eight people in a row with facing constraints — identify one person.",
    options: ["A", "C", "E", "G"],
    answerIndex: 1,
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
    blurb: "Short family puzzle — pick the correct relation.",
    options: ["Uncle", "Brother", "Cousin", "Nephew"],
    answerIndex: 0,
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
    blurb: "Language-agnostic nested loop — emit the printed sequence.",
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
    blurb: "Short campus-essay passage — choose the closest tone label.",
    options: ["Cynical", "Cautiously optimistic", "Neutral reportage", "Satirical"],
    answerIndex: 1,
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
    blurb: "Given a short stem, pick the statement that must follow.",
    options: ["A only", "B only", "Both", "Neither"],
    answerIndex: 0,
  },
];

export const LOOP_SEGMENTS = [
  {
    index: "01",
    id: "dsa",
    title: "DSA / OA",
    status: "live" as const,
    href: DEVELOPER_PRO_SHEET_PATH,
    blurb: "Company packs · solve · edutorial",
  },
  {
    index: "02",
    id: "aptitude",
    title: "Aptitude Ground",
    status: "building" as const,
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

export function questionsForCategory(categoryId: string) {
  return APTITUDE_QUESTIONS.filter((q) => q.categoryId === categoryId);
}

export function aptitudeBySlug(slug: string) {
  return APTITUDE_QUESTIONS.find((q) => q.slug === slug);
}

export function aptitudeSlugs() {
  return APTITUDE_QUESTIONS.map((q) => q.slug);
}

export function aptitudeSolvePath(slug: string) {
  return `${DEVELOPER_PRO_APTITUDE_SOLVE_BASE}/${slug}`;
}

export function aptitudeEdutorialPath(slug: string) {
  return `${DEVELOPER_PRO_APTITUDE_EDUTORIAL_BASE}/${slug}`;
}
