/** Server-only aptitude catalog. Do not import from client components. */

import generatedJson from "@/lib/developer-pro/aptitude-generated.json";
import {
  APTITUDE_SEED_QUESTIONS,
  aptitudeCompanyPackById,
  aptitudeTopicTags,
  toAptitudeListItem,
  type AptitudeDifficulty,
  type AptitudeListItem,
  type AptitudeMeta,
  type AptitudeQuestion,
} from "@/lib/developer-pro/aptitude";
import {
  DELOITTE_APTITUDE_QUESTIONS,
  ORACLE_APTITUDE_QUESTIONS,
} from "@/lib/developer-pro/aptitude-company";

const GENERATED = generatedJson as AptitudeQuestion[];

function mergeBank(): AptitudeQuestion[] {
  const seen = new Set<string>();
  const rows: AptitudeQuestion[] = [];
  const push = (q: AptitudeQuestion) => {
    if (seen.has(q.slug)) return;
    seen.add(q.slug);
    rows.push(q);
  };
  for (const q of APTITUDE_SEED_QUESTIONS) push(q);
  for (const q of DELOITTE_APTITUDE_QUESTIONS) push(q);
  for (const q of ORACLE_APTITUDE_QUESTIONS) push(q);
  for (const q of GENERATED) push(q);
  return rows.map((q, i) => ({ ...q, number: i + 1 }));
}

export const APTITUDE_BANK: AptitudeQuestion[] = mergeBank();

const BY_SLUG = new Map(APTITUDE_BANK.map((q) => [q.slug, q]));
const BY_ID = new Map(APTITUDE_BANK.map((q) => [q.id, q]));

export function aptitudeBankBySlug(slug: string) {
  return BY_SLUG.get(slug);
}

export function aptitudeBankById(id: string) {
  return BY_ID.get(id);
}

export function aptitudeBankSlugs() {
  return APTITUDE_BANK.map((q) => q.slug);
}

function normalizeFolder(folder?: string) {
  const raw = folder?.trim() || "all";
  if (aptitudeCompanyPackById(raw)) return { folder: "all", companyFromFolder: raw };
  return { folder: raw, companyFromFolder: undefined as string | undefined };
}

function matchesQuery(q: AptitudeQuestion, needle: string) {
  if (!needle) return true;
  return (
    q.title.toLowerCase().includes(needle) ||
    q.blurb.toLowerCase().includes(needle) ||
    (q.company?.toLowerCase().includes(needle) ?? false) ||
    (q.section?.toLowerCase().includes(needle) ?? false) ||
    q.tags.some((t) => t.toLowerCase().includes(needle))
  );
}

export type AptitudeListSort =
  | "number-asc"
  | "number-desc"
  | "title-asc"
  | "title-desc"
  | "diff-asc"
  | "diff-desc";

export type AptitudeListQuery = {
  folder?: string;
  company?: string;
  q?: string;
  difficulty?: string;
  tag?: string;
  sort?: string;
  offset?: number;
  limit?: number;
};

const DIFF_RANK: Record<AptitudeDifficulty, number> = { Easy: 0, Medium: 1, Hard: 2 };

function sortAptitudeRows(rows: AptitudeQuestion[], sort?: string) {
  const next = [...rows];
  switch (sort) {
    case "number-desc":
      return next.sort((a, b) => b.number - a.number);
    case "title-asc":
      return next.sort((a, b) => a.title.localeCompare(b.title) || a.number - b.number);
    case "title-desc":
      return next.sort((a, b) => b.title.localeCompare(a.title) || a.number - b.number);
    case "diff-asc":
      return next.sort(
        (a, b) => DIFF_RANK[a.difficulty] - DIFF_RANK[b.difficulty] || a.number - b.number,
      );
    case "diff-desc":
      return next.sort(
        (a, b) => DIFF_RANK[b.difficulty] - DIFF_RANK[a.difficulty] || a.number - b.number,
      );
    default:
      return next.sort((a, b) => a.number - b.number);
  }
}

export function filterAptitudeBank(query: AptitudeListQuery) {
  const { folder, companyFromFolder } = normalizeFolder(query.folder);
  const company = query.company?.trim() || companyFromFolder;
  const needle = query.q?.trim().toLowerCase() ?? "";
  const difficulty = query.difficulty?.trim();
  const tag = query.tag?.trim().toLowerCase() ?? "";

  return APTITUDE_BANK.filter((q) => {
    if (company && q.companyId !== company) return false;
    if (!company && (folder === "companies" || folder === "company-apt") && !q.companyId) {
      return false;
    }
    if (
      folder !== "all" &&
      folder !== "search" &&
      folder !== "companies" &&
      folder !== "company-apt" &&
      q.categoryId !== folder
    ) {
      return false;
    }
    if (difficulty && difficulty !== "all" && q.difficulty !== difficulty) return false;
    if (tag && !q.tags.some((t) => t.toLowerCase() === tag)) return false;
    return matchesQuery(q, needle);
  });
}

function topicCounts(rows: AptitudeQuestion[], minCount: number) {
  const counts = new Map<string, number>();
  for (const q of rows) {
    for (const tag of aptitudeTopicTags(q.tags)) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .filter(([, count]) => count >= minCount)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));
}

export function aptitudeMeta(query: AptitudeListQuery = {}): AptitudeMeta {
  const companies: Record<string, number> = {};
  const difficulties: Record<AptitudeDifficulty, number> = { Easy: 0, Medium: 0, Hard: 0 };
  let math = 0;
  let logical = 0;
  let verbal = 0;
  let sampleSlug: string | null = null;
  const scoped = filterAptitudeBank({
    folder: query.folder,
    company: query.company,
    q: query.q,
  });

  for (const q of APTITUDE_BANK) {
    if (q.categoryId === "math") math += 1;
    else if (q.categoryId === "logical") logical += 1;
    else if (q.categoryId === "verbal") verbal += 1;
    if (q.companyId) companies[q.companyId] = (companies[q.companyId] ?? 0) + 1;
    if (!sampleSlug && q.kind === "mcq" && (q.options?.length ?? 0) > 0 && q.categoryId === "math") {
      sampleSlug = q.slug;
    }
  }
  for (const q of scoped) {
    difficulties[q.difficulty] += 1;
  }
  if (!sampleSlug) {
    sampleSlug = APTITUDE_BANK.find((q) => q.kind === "mcq" && q.options?.length)?.slug ?? null;
  }
  const scopedActive = Boolean(
    query.company || (query.folder && query.folder !== "all") || query.q,
  );
  if (scopedActive) {
    math = 0;
    logical = 0;
    verbal = 0;
    for (const q of scoped) {
      if (q.categoryId === "math") math += 1;
      else if (q.categoryId === "logical") logical += 1;
      else if (q.categoryId === "verbal") verbal += 1;
    }
  }
  return {
    total: scopedActive ? scoped.length : APTITUDE_BANK.length,
    math,
    logical,
    verbal,
    companies,
    difficulties,
    topics: topicCounts(scoped, scopedActive ? 1 : 8),
    sampleSlug,
  };
}

export function countAptitudeSolved(slugs: Iterable<string>, query: AptitudeListQuery = {}) {
  const solved = slugs instanceof Set ? slugs : new Set(slugs);
  if (solved.size === 0) return 0;
  let count = 0;
  for (const question of filterAptitudeBank(query)) {
    if (solved.has(question.slug)) count += 1;
  }
  return count;
}

export function listAptitudeBank(query: AptitudeListQuery): {
  items: AptitudeListItem[];
  total: number;
  offset: number;
  limit: number;
} {
  const offset = Math.max(0, query.offset ?? 0);
  const limit = Math.min(60, Math.max(1, query.limit ?? 40));
  const filtered = sortAptitudeRows(filterAptitudeBank(query), query.sort);

  return {
    items: filtered.slice(offset, offset + limit).map(toAptitudeListItem),
    total: filtered.length,
    offset,
    limit,
  };
}

export function aptitudeSampleQuestion() {
  const meta = aptitudeMeta();
  return meta.sampleSlug ? aptitudeBankBySlug(meta.sampleSlug) : undefined;
}

export function aptitudeNeighbors(slug: string, query: AptitudeListQuery = {}) {
  const filtered = sortAptitudeRows(filterAptitudeBank(query), query.sort);
  let pool = filtered;
  let i = filtered.findIndex((q) => q.slug === slug);
  if (i < 0) {
    pool = APTITUDE_BANK;
    i = pool.findIndex((q) => q.slug === slug);
  }
  return {
    prevSlug: i > 0 ? pool[i - 1]?.slug : undefined,
    nextSlug: i >= 0 ? pool[i + 1]?.slug : undefined,
    index: i >= 0 ? i + 1 : undefined,
    total: pool.length,
  };
}

export function aptitudeNextSlug(slug: string) {
  return aptitudeNeighbors(slug).nextSlug;
}
