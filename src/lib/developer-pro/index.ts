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

export const DEVELOPER_PRO = {
  path: DEVELOPER_PRO_PATH,
  name: "Mentr Developer Pro",
  tagline: "Browser-native placement infrastructure",
  title: "Mentr Developer Pro — OA practice, Python compiler & live mocks",
  description:
    "End-to-end placement prep in the browser: timed OA-style practice, free Python 3.14 compiler, live LeetCode mocks, and guides for campus hiring in India and abroad.",
  keywords: [
    "online assessment practice",
    "OA preparation",
    "placement preparation",
    "python OA practice",
    "campus placement",
    "mock coding interview",
    "Mentr Developer Pro",
    "free python compiler",
  ],
} as const;

/** Blog slugs surfaced in Developer Pro (compiler + placement cluster). */
export const DEVPRO_BLOG_SLUGS = [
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