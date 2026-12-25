/** Mentr Developer Pro — placement / OA product hub (compiler, mocks, guides). */

export const DEVELOPER_PRO_PATH = "/loop";
/** @deprecated Retired — aliases to sheet so leftover imports don't 404. */
export const DEVELOPER_PRO_OA_PATH = "/loop/sheet";
/** @deprecated Retired — aliases to sheet so leftover imports don't 404. */
export const DEVELOPER_PRO_BLOG_PATH = "/loop/sheet";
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
  hardestLeastFamousProblem,
  MAANG_COMPANY_IDS,
  companyShowOrder,
  problemsForCompany,
  sheetCompanyById,
  sheetProblemPath,
  sheetTags,
} from "@/lib/developer-pro/sheet";
export {
  DEVELOPER_PRO_EDUTORIAL_BASE,
  DEVELOPER_PRO_SOLVE_BASE,
  FEATURED_LOOP_SLUG,
  edutorialPath,
  solvePath,
} from "@/lib/developer-pro/loop-paths";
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
  APTITUDE_COMPANY_PACKS,
  DEVELOPER_PRO_APTITUDE_EDUTORIAL_BASE,
  DEVELOPER_PRO_APTITUDE_PATH,
  DEVELOPER_PRO_APTITUDE_SOLVE_BASE,
  LOOP_SEGMENTS,
  aptitudeCategoryById,
  aptitudeCompanyPackById,
  aptitudeEdutorialPath,
  aptitudeSolvePath,
  aptitudeStem,
} from "@/lib/developer-pro/aptitude";
export type {
  AptitudeCategory,
  AptitudeDifficulty,
  AptitudeKind,
  AptitudeListItem,
  AptitudeMeta,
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

/** Blog slugs that point people into Loop (live on /blog/*, not a Loop sub-route). */
export const DEVPRO_BLOG_SLUGS = [
  "what-is-loop-by-mentr",
  "free-company-oa-practice",
  "solve-dsa-oa-problems",
  "dsa-oa-practice",
  "how-to-solve-oa-coding-problems",
  "amazon-oa-practice",
  "google-oa-practice",
  "company-oa-questions",
  "off-campus-oa-practice",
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
  { name: "TCS", question: "Pair Sum Indices", pattern: "Hash map, one pass" },
  { name: "Infosys", question: "Longest Unique Window", pattern: "Sliding window" },
  { name: "LinkedIn", question: "Course Order Possible", pattern: "Topological sort" },
  { name: "Oracle", question: "Subarray Sum Equals K", pattern: "Prefix frequency map" },
  { name: "Deloitte", question: "Majority Vote", pattern: "Boyer-Moore" },
] as const;