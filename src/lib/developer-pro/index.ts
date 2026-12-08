/** Mentr Developer Pro — placement / OA product hub (compiler, mocks, guides). */

export const DEVELOPER_PRO_PATH = "/loop";
export const DEVELOPER_PRO_OA_PATH = "/loop/oa";
export const DEVELOPER_PRO_BLOG_PATH = "/loop/blog";
export { DEVELOPER_PRO_SHEET_PATH } from "@/lib/developer-pro/sheet";
export type {
  SheetCompany,
  SheetDifficulty,
  SheetFilters,
  SheetPopularity,
  SheetProblem,
  SheetStatus,
} from "@/lib/developer-pro/sheet";
export {
  DEFAULT_SHEET_FILTERS,
  SHEET_COMPANIES,
  SHEET_DIFFICULTIES,
  SHEET_POPULARITIES,
  SHEET_PROBLEMS,
  companyProblemCount,
  filterSheetProblems,
  landingSheetProblems,
  problemsForCompany,
  sheetCompanyById,
  sheetProblemPath,
  sheetTags,
} from "@/lib/developer-pro/sheet";
export {
  DEVELOPER_PRO_EDUTORIAL_BASE,
  DEVELOPER_PRO_SOLVE_BASE,
  EDITORIAL_PROBLEMS,
  EDUTORIAL_TOC,
  editorialBreadcrumb,
  editorialBySlug,
  editorialSlugs,
  edutorialPath,
  solvePath,
} from "@/lib/developer-pro/editorials";
export type {
  EditorialApproach,
  EditorialLang,
  EditorialProblem,
} from "@/lib/developer-pro/editorials";
export { runJsCases, formatValue } from "@/lib/developer-pro/js-runner";
export { runPyCases } from "@/lib/developer-pro/py-runner";
export type { SolveTestCase, CaseRunResult, JudgeSummary } from "@/lib/developer-pro/js-runner";
export {
  APTITUDE_CATEGORIES,
  APTITUDE_QUESTIONS,
  DEVELOPER_PRO_APTITUDE_EDUTORIAL_BASE,
  DEVELOPER_PRO_APTITUDE_PATH,
  DEVELOPER_PRO_APTITUDE_SOLVE_BASE,
  LOOP_SEGMENTS,
  aptitudeBySlug,
  aptitudeCategoryById,
  aptitudeEdutorialPath,
  aptitudeSlugs,
  aptitudeSolvePath,
  questionsForCategory,
} from "@/lib/developer-pro/aptitude";
export type {
  AptitudeCategory,
  AptitudeDifficulty,
  AptitudeKind,
  AptitudeQuestion,
} from "@/lib/developer-pro/aptitude";

import {
  LOOP_BRAND,
  LOOP_DESCRIPTION,
  LOOP_KEYWORDS,
  LOOP_NAME,
  LOOP_TAGLINE,
  LOOP_TITLE,
} from "@/lib/developer-pro/loop-seo";

export {
  LOOP_BRAND,
  LOOP_DESCRIPTION,
  LOOP_FAQS,
  LOOP_KEYWORDS,
  LOOP_NAME,
  LOOP_ONE_LINER,
  LOOP_TAGLINE,
  LOOP_TITLE,
  loopFaqJsonLd,
  loopHubItemListJsonLd,
  loopSheetCollectionJsonLd,
  loopSoftwareJsonLd,
  loopWebPageJsonLd,
} from "@/lib/developer-pro/loop-seo";

/** Loop product hub — legacy export name kept for existing call sites. */
export const DEVELOPER_PRO = {
  path: DEVELOPER_PRO_PATH,
  name: LOOP_NAME,
  brand: LOOP_BRAND,
  tagline: LOOP_TAGLINE,
  title: LOOP_TITLE,
  description: LOOP_DESCRIPTION,
  keywords: LOOP_KEYWORDS,
} as const;

/** Blog slugs surfaced from Loop (placement + OA cluster). Compiler posts stay linked. */
export const DEVPRO_BLOG_SLUGS = [
  "what-is-loop-by-mentr",
  "free-company-oa-practice",
  "free-python-compiler",
  "how-to-run-python-code-online",
  "best-free-online-python-compiler-for-beginners",
  "online-python-compiler-for-students-india",
  "share-python-code-online",
  "online-python-compiler-with-numpy",
  "multi-file-python-online",
] as const;

/** Company-style DSA / OA prompts. Original practice titles, not leaked papers. */
export const DEVPRO_COMPANIES = [
  { name: "Google", question: "Two Sum", pattern: "Hash map, one pass" },
  { name: "IBM", question: "Minimum Special Subsequences", pattern: "Greedy end-bit pools · OA Sep 2025" },
  { name: "Meesho", question: "Extremum Subarrays", pattern: "IIT KGP OA · min/max subarrays" },
  { name: "Amazon", question: "LRU Cache", pattern: "Map plus a doubly linked list" },
  { name: "Microsoft", question: "Dollar Separators", pattern: "IIIT Hyderabad OA · binary search cuts" },
  { name: "Meta", question: "Valid Parentheses", pattern: "Stack" },
  { name: "Adobe", question: "Longest Substring", pattern: "Sliding window" },
  { name: "Uber", question: "Course Schedule", pattern: "Graph, topological order" },
  { name: "Flipkart", question: "Count Subarrays with XOR K", pattern: "Prefix XOR · OA pack" },
  { name: "Atlassian", question: "Hit Counter", pattern: "Queue inside a window" },
  { name: "TCS", question: "Rotate Array", pattern: "Reverse in three parts" },
  { name: "Infosys", question: "Anagram Groups", pattern: "Sorted-key map" },
] as const;