/** Company-wise DSA sheet — course-style listing for Loop practice prompts. */

import { buildOaBankSheetProblems } from "@/lib/developer-pro/oa-bank/build";
import { SEED_SHEET_PROBLEMS } from "@/lib/developer-pro/sheet-seed";

export const DEVELOPER_PRO_SHEET_PATH = "/loop/sheet";

export type SheetDifficulty = "Easy" | "Medium" | "Hard";
export type SheetPopularity = "Hot" | "Very Hot" | "Warm" | "Cold";
export type SheetStatus = "todo" | "doing" | "done";

export type SheetCompany = {
  id: string;
  name: string;
  logo: string;
  focus: string;
  secondary: string;
  difficultyBand: string;
  note: string;
  readMins: number;
  updated: string;
};

export type SheetProblem = {
  id: string;
  number: number;
  title: string;
  slug: string;
  companyId: string;
  tags: string[];
  difficulty: SheetDifficulty;
  popularity: SheetPopularity;
  pattern: string;
  blurb: string;
  editorialHref: string;
  solveHref: string;
  /** Shown under the title — e.g. campus OA sitting. */
  oaMeta?: string;
};

export const SHEET_COMPANIES: SheetCompany[] = [
  {
    id: "google",
    name: "Google",
    logo: "/companies/google.svg",
    focus: "DP, Graphs, Binary Search, Strings",
    secondary: "Trees, Math, Backtracking",
    difficultyBand: "Medium-Hard to Hard",
    note: "",
    readMins: 14,
    updated: "Dec 2026",
  },
  {
    id: "ibm",
    name: "IBM",
    logo: "/companies/ibm.svg",
    focus: "Greedy, Graphs, Sliding Window, Strings",
    secondary: "BFS, Arrays",
    difficultyBand: "Easy to Medium",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "amazon",
    name: "Amazon",
    logo: "/companies/amazon.svg",
    focus: "Greedy, Binary Search, Sorting, Arrays",
    secondary: "Games, Prefix / difference tricks",
    difficultyBand: "Easy to Hard",
    note: "",
    readMins: 14,
    updated: "Dec 2026",
  },
  {
    id: "microsoft",
    name: "Microsoft",
    logo: "/companies/microsoft.svg",
    focus: "Binary Search, Strings, Interval DP",
    secondary: "Arrays, Graphs",
    difficultyBand: "Medium to Hard",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "meta",
    name: "Meta",
    logo: "/companies/meta.svg",
    focus: "Strings, Arrays, Simulation",
    secondary: "Math, Greedy, Parsing",
    difficultyBand: "Easy to Hard",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "meesho",
    name: "Meesho",
    logo: "/companies/meesho.png",
    focus: "Arrays, DP, Graphs, Bit Manipulation",
    secondary: "DSU, Meet in the Middle, Greedy",
    difficultyBand: "Easy to Hard",
    note: "",
    readMins: 18,
    updated: "Dec 2026",
  },
  {
    id: "adobe",
    name: "Adobe",
    logo: "/companies/adobe.svg",
    focus: "Arrays, Prefix Sums, Math",
    secondary: "Sorting, Greedy",
    difficultyBand: "Easy to Medium",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "medianet",
    name: "Media.net",
    logo: "/companies/medianet.png?v=2",
    focus: "Arrays, Prefix Sums, Sliding Window",
    secondary: "Greedy, Binary Search",
    difficultyBand: "Easy to Hard",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "flipkart",
    name: "Flipkart",
    logo: "/companies/flipkart.png?v=3",
    focus: "Prefix XOR, Hash Maps, Arrays",
    secondary: "Sliding Window, Greedy",
    difficultyBand: "Medium to Hard",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "deshaw",
    name: "D. E. Shaw",
    logo: "/companies/deshaw.png",
    focus: "Simulation, Strings, Geometry",
    secondary: "Queues, Hash Maps, Sorting",
    difficultyBand: "Easy to Hard",
    note: "",
    readMins: 14,
    updated: "Dec 2026",
  },
  {
    id: "uber",
    name: "Uber",
    logo: "/companies/uber.svg?v=2",
    focus: "DP, Sliding Window, Stacks",
    secondary: "Math, Deques, Sieve",
    difficultyBand: "Easy to Hard",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "accenture",
    name: "Accenture",
    logo: "/companies/accenture.svg",
    focus: "Math, Arrays, Bit Manipulation",
    secondary: "Simulation, Digits",
    difficultyBand: "Easy to Medium",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "greyorange",
    name: "GreyOrange",
    logo: "/companies/greyorange.png",
    focus: "Geometry, Binary Search, DP",
    secondary: "Strings, Greedy",
    difficultyBand: "Easy to Medium",
    note: "",
    readMins: 14,
    updated: "Dec 2026",
  },
  {
    id: "towerresearch",
    name: "Tower Research",
    logo: "/companies/towerresearch.png",
    focus: "MEX, Arrays, Hash Map",
    secondary: "Simulation",
    difficultyBand: "Medium",
    note: "",
    readMins: 10,
    updated: "Dec 2026",
  },
  {
    id: "razorpay",
    name: "Razorpay",
    logo: "/companies/razorpay.svg?v=2",
    focus: "Design, Math, Digits",
    secondary: "Hash Map, Combinatorics",
    difficultyBand: "Easy to Medium",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "phonepe",
    name: "PhonePe",
    logo: "/companies/phonepe.svg?v=2",
    focus: "XOR, Prefix, Sorting, Bits",
    secondary: "Math, Greedy",
    difficultyBand: "Medium",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "tcs",
    name: "TCS",
    logo: "/companies/tcs.svg",
    focus: "Arrays, Strings, Math, Simulation",
    secondary: "Hashing, Two pointers",
    difficultyBand: "Easy to Medium",
    note: "",
    readMins: 10,
    updated: "Dec 2026",
  },
  {
    id: "infosys",
    name: "Infosys",
    logo: "/companies/infosys.svg",
    focus: "Arrays, Strings, Hashing, DP",
    secondary: "Sorting, Greedy",
    difficultyBand: "Easy to Medium",
    note: "",
    readMins: 10,
    updated: "Dec 2026",
  },
  {
    id: "atlassian",
    name: "Atlassian",
    logo: "/companies/atlassian.svg",
    focus: "Arrays, Graphs, Design, Intervals",
    secondary: "Queues, Hash maps",
    difficultyBand: "Medium to Hard",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    logo: "/companies/linkedin.svg",
    focus: "Graphs, Strings, Arrays, BFS",
    secondary: "Hashing, Design",
    difficultyBand: "Medium to Hard",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "oracle",
    name: "Oracle",
    logo: "/companies/oracle.svg",
    focus: "Arrays, Strings, SQL-adjacent logic, DP",
    secondary: "Trees, Hashing",
    difficultyBand: "Easy to Medium",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "deloitte",
    name: "Deloitte",
    logo: "/companies/deloitte.svg",
    focus: "Arrays, Math, Strings, Simulation",
    secondary: "Greedy, Hashing",
    difficultyBand: "Easy to Medium",
    note: "",
    readMins: 10,
    updated: "Dec 2026",
  },
];

export const SHEET_PROBLEMS: SheetProblem[] = [
  ...SEED_SHEET_PROBLEMS,
  ...buildOaBankSheetProblems(SEED_SHEET_PROBLEMS),
];

export const SHEET_DIFFICULTIES: SheetDifficulty[] = ["Easy", "Medium", "Hard"];
export const SHEET_POPULARITIES: SheetPopularity[] = ["Very Hot", "Hot", "Warm", "Cold"];

export type SheetFilters = {
  companyId: string | "all";
  difficulty: SheetDifficulty | "all";
  /** `trending` = Hot + Very Hot (LeetCode-style band). */
  popularity: SheetPopularity | "all" | "trending";
  tag: string | "all";
  query: string;
};

export const DEFAULT_SHEET_FILTERS: SheetFilters = {
  companyId: "google",
  difficulty: "all",
  popularity: "all",
  tag: "all",
  query: "",
};

export function sheetCompanyById(id: string): SheetCompany | undefined {
  return SHEET_COMPANIES.find((c) => c.id === id);
}

export function sheetTags(problems: SheetProblem[] = SHEET_PROBLEMS): string[] {
  return [...new Set(problems.flatMap((p) => p.tags))].sort();
}

export function problemsForCompany(
  problems: SheetProblem[],
  companyId: string | "all",
): SheetProblem[] {
  const list =
    companyId === "all" ? problems : problems.filter((p) => p.companyId === companyId);
  return [...list].sort((a, b) => a.number - b.number || a.title.localeCompare(b.title));
}

export function filterSheetProblems(
  problems: SheetProblem[],
  filters: SheetFilters,
): SheetProblem[] {
  const q = filters.query.trim().toLowerCase();
  return problems
    .filter((p) => {
      if (filters.companyId !== "all" && p.companyId !== filters.companyId) return false;
      if (filters.difficulty !== "all" && p.difficulty !== filters.difficulty) return false;
      if (filters.popularity === "trending") {
        if (p.popularity !== "Hot" && p.popularity !== "Very Hot") return false;
      } else if (filters.popularity !== "all" && p.popularity !== filters.popularity) {
        return false;
      }
      if (filters.tag !== "all" && !p.tags.includes(filters.tag)) return false;
      if (!q) return true;
      const hay =
        `${p.title} ${p.slug} ${p.pattern} ${p.tags.join(" ")} ${p.oaMeta ?? ""} ${p.blurb}`.toLowerCase();
      return hay.includes(q) || p.slug === q;
    })
    .sort((a, b) => a.number - b.number || a.title.localeCompare(b.title));
}

export function companyProblemCount(
  problems: SheetProblem[],
  companyId: string,
): number {
  return problems.filter((p) => p.companyId === companyId).length;
}

/** Deep-link a single problem on the sheet (`?company=&problem=`). */
export function sheetProblemPath(problem: Pick<SheetProblem, "companyId" | "slug">) {
  const params = new URLSearchParams({
    company: problem.companyId,
    problem: problem.slug,
  });
  return `${DEVELOPER_PRO_SHEET_PATH}?${params.toString()}`;
}

const SEED_SLUGS = new Set(SEED_SHEET_PROBLEMS.map((p) => p.slug));
const DIFF_RANK: Record<SheetDifficulty, number> = { Easy: 0, Medium: 1, Hard: 2 };
const FAME_RANK: Record<SheetPopularity, number> = { Cold: 0, Warm: 1, Hot: 2, "Very Hot": 3 };
const FAMOUS_CLONE =
  /trap-rain|edit-distance|median-two|maximal-square|cheapest-flights|minimum-window|word-ladder|largest-rectangle|split-array|sliding-window-max|longest-increasing-path|Trapped Rain|Edit Distance|Median of Two|Maximal Square|Cheapest Flights|Minimum Window|Word Ladder|Largest Rectangle|Split Array Largest|Sliding Window Maximum|Longest Increasing Path/i;

function cloneFame(problem: SheetProblem) {
  return FAMOUS_CLONE.test(problem.slug) || FAMOUS_CLONE.test(problem.title) ? 1 : 0;
}

/** Available MAANG packs — Apple and Netflix are not in the sheet. */
export const MAANG_COMPANY_IDS = ["meta", "amazon", "google"] as const;

export function companyShowOrder(): string[] {
  const maang = new Set<string>(MAANG_COMPANY_IDS);
  const rest = SHEET_COMPANIES.map((c) => c.id).filter((id) => !maang.has(id));
  const hasOriginalHard = (id: string) =>
    SHEET_PROBLEMS.some((p) => p.companyId === id && p.difficulty === "Hard" && SEED_SLUGS.has(p.slug));
  return [
    ...MAANG_COMPANY_IDS,
    ...rest.filter(hasOriginalHard),
    ...rest.filter((id) => !hasOriginalHard(id)),
  ];
}

/** Hardest sitting first; among those, original OA over famous clones, then cooler fame. */
export function hardestLeastFamousProblem(companyId: string): SheetProblem | undefined {
  const list = SHEET_PROBLEMS.filter((p) => p.companyId === companyId);
  if (!list.length) return undefined;
  return [...list].sort((a, b) => {
    const diff = DIFF_RANK[b.difficulty] - DIFF_RANK[a.difficulty];
    if (diff) return diff;
    const clone = cloneFame(a) - cloneFame(b);
    if (clone) return clone;
    const seed = Number(SEED_SLUGS.has(b.slug)) - Number(SEED_SLUGS.has(a.slug));
    if (seed) return seed;
    const fame = FAME_RANK[a.popularity] - FAME_RANK[b.popularity];
    if (fame) return fame;
    return a.number - b.number || a.title.localeCompare(b.title);
  })[0];
}

/** Hardest least-famous problem per company, MAANG first. */
export function landingSheetProblems(limit = 5): SheetProblem[] {
  const out: SheetProblem[] = [];
  for (const companyId of companyShowOrder()) {
    const problem = hardestLeastFamousProblem(companyId);
    if (!problem) continue;
    out.push(problem);
    if (out.length >= limit) break;
  }
  return out;
}

/** Sitting / round label for sidebar topic groups. */
export function problemTopic(problem: SheetProblem): string {
  if (problem.oaMeta) {
    return problem.oaMeta.replace(/\s*·\s*Q\d+.*$/i, "").trim() || problem.oaMeta;
  }
  return problem.pattern || "General";
}

export function groupProblemsByTopic(
  problems: SheetProblem[],
): { topic: string; problems: SheetProblem[] }[] {
  const map = new Map<string, SheetProblem[]>();
  for (const p of problems) {
    const topic = problemTopic(p);
    const list = map.get(topic);
    if (list) list.push(p);
    else map.set(topic, [p]);
  }
  return [...map.entries()].map(([topic, items]) => ({
    topic,
    problems: items,
  }));
}
