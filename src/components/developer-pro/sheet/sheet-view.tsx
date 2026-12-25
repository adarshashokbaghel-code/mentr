"use client";

import { signalLoopSheetReady } from "@/components/developer-pro/loop-sheet-cinema";
import { brandCssVars, companyBrand } from "@/components/developer-pro/sheet/company-brand";
import "@/components/developer-pro/sheet/pack-hero.css";
import "@/components/developer-pro/sheet/company-mark.css";
import {
  LOOP_EASY,
  LOOP_HARD,
  LOOP_MEDIUM,
  PackProgressRing,
} from "@/components/developer-pro/sheet/pack-progress-ring";
import { SheetRow } from "@/components/developer-pro/sheet/sheet-row";
import { SheetSidebar } from "@/components/developer-pro/sheet/sheet-sidebar";
import { SheetStudyCards } from "@/components/developer-pro/sheet/sheet-study-cards";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/components/auth/auth-provider";
import { DEVELOPER_PRO_PATH } from "@/lib/developer-pro";
import { fetchLoopProgress } from "@/lib/developer-pro/loop-client";
import {
  DEFAULT_SHEET_FILTERS,
  SHEET_COMPANIES,
  SHEET_DIFFICULTIES,
  companyProblemCount,
  filterSheetProblems,
  problemsForCompany,
  sheetCompanyById,
  type SheetCompany,
  type SheetDifficulty,
  type SheetFilters,
  type SheetProblem,
} from "@/lib/developer-pro/sheet";
import { cn } from "@/lib/utils";
import {
  ArrowDownUp,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Home,
  ListFilter,
  PanelLeft,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

const PAGE_SIZE = 5;

type SheetSort = "number-asc" | "number-desc" | "title-asc" | "title-desc" | "diff-asc" | "diff-desc";

const DIFF_RANK: Record<SheetDifficulty, number> = { Easy: 0, Medium: 1, Hard: 2 };

const DIFF_META: Record<SheetDifficulty, { color: string; countKey: "easy" | "medium" | "hard" }> = {
  Easy: { color: LOOP_EASY, countKey: "easy" },
  Medium: { color: LOOP_MEDIUM, countKey: "medium" },
  Hard: { color: LOOP_HARD, countKey: "hard" },
};

export function SheetView({
  problems,
  companies = SHEET_COMPANIES,
}: {
  problems: SheetProblem[];
  companies?: SheetCompany[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const deepLinkApplied = useRef(false);
  const [filters, setFilters] = useState<SheetFilters>(DEFAULT_SHEET_FILTERS);
  const [sort, setSort] = useState<SheetSort>("number-asc");
  const [mobileNav, setMobileNav] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [page, setPage] = useState(1);
  const { user } = useAuth();
  const [solvedSlugs, setSolvedSlugs] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) {
      setSolvedSlugs(new Set());
      return;
    }
    let cancelled = false;
    void fetchLoopProgress()
      .then((progress) => {
        if (!cancelled) setSolvedSlugs(new Set(progress.dsaSolved));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (deepLinkApplied.current || !searchParams) return;
    const companyParam = searchParams.get("company");
    const problemParam = searchParams.get("problem");
    if (!companyParam && !problemParam) return;
    deepLinkApplied.current = true;

    const match = problemParam
      ? problems.find((p) => p.slug === problemParam || p.id === problemParam)
      : undefined;

    setFilters((f) => {
      const next = { ...f };
      if (match) {
        next.companyId = match.companyId;
        next.query = match.title;
      } else {
        if (companyParam && sheetCompanyById(companyParam)) {
          next.companyId = companyParam;
        }
        if (problemParam) next.query = problemParam;
      }
      return next;
    });
  }, [searchParams, problems]);

  /* Tell the View-all cinema the pack UI is up so it can fade off. */
  useEffect(() => {
    const id = window.requestAnimationFrame(() => signalLoopSheetReady());
    return () => window.cancelAnimationFrame(id);
  }, []);

  const visible = useMemo(() => {
    const list = filterSheetProblems(problems, filters);
    return [...list].sort((a, b) => {
      switch (sort) {
        case "number-desc":
          return b.number - a.number;
        case "title-asc":
          return a.title.localeCompare(b.title);
        case "title-desc":
          return b.title.localeCompare(a.title);
        case "diff-asc":
          return DIFF_RANK[a.difficulty] - DIFF_RANK[b.difficulty] || a.number - b.number;
        case "diff-desc":
          return DIFF_RANK[b.difficulty] - DIFF_RANK[a.difficulty] || a.number - b.number;
        default:
          return a.number - b.number;
      }
    });
  }, [problems, filters, sort]);

  const company =
    sheetCompanyById(filters.companyId === "all" ? "google" : filters.companyId) ?? companies[0];
  const packProblems = useMemo(
    () => problemsForCompany(problems, company.id),
    [problems, company.id],
  );
  const packCount = companyProblemCount(problems, company.id);
  const packSolved = useMemo(
    () => packProblems.filter((problem) => solvedSlugs.has(problem.slug)).length,
    [packProblems, solvedSlugs],
  );

  const packStats = useMemo(() => {
    let easy = 0;
    let medium = 0;
    let hard = 0;
    let hot = 0;
    const patterns = new Set<string>();
    const tagCounts = new Map<string, number>();
    for (const p of packProblems) {
      if (p.difficulty === "Easy") easy++;
      else if (p.difficulty === "Medium") medium++;
      else hard++;
      if (p.popularity === "Hot" || p.popularity === "Very Hot") hot++;
      if (p.pattern) patterns.add(p.pattern);
      for (const tag of p.tags) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
    const topics = [...tagCounts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 10);
    const featured =
      packProblems.find((p) => p.popularity === "Very Hot") ??
      packProblems.find((p) => p.popularity === "Hot") ??
      packProblems[0] ??
      null;
    return {
      easy,
      medium,
      hard,
      hot,
      patterns: patterns.size,
      band: company.difficultyBand,
      readMins: company.readMins,
      topics,
      featured,
    };
  }, [packProblems, company.difficultyBand, company.readMins]);

  const brand = useMemo(() => companyBrand(company.id), [company.id]);

  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageSlice = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return visible.slice(start, start + PAGE_SIZE);
  }, [visible, safePage]);

  const filtersActive =
    filters.difficulty !== "all" || filters.popularity !== "all" || filters.tag !== "all";

  useEffect(() => {
    setPage(1);
  }, [filters.companyId, filters.query, filters.difficulty, filters.popularity, filters.tag, sort]);

  const setFilter = <K extends keyof SheetFilters>(key: K, value: SheetFilters[K]) => {
    setFilters((f) => ({ ...f, [key]: value }));
  };

  /** Switch company pack — drop deep-link / leftover filters so the new pack isn't stuck on the old problem. */
  const selectCompany = (companyId: string) => {
    setFilters({
      ...DEFAULT_SHEET_FILTERS,
      companyId,
    });
    const next = new URLSearchParams();
    next.set("company", companyId);
    const qs = next.toString();
    const path = pathname ?? "/loop/sheet";
    router.replace(qs ? `${path}?${qs}` : path, { scroll: false });
  };

  const toggleTag = (tag: string) => {
    setFilter("tag", filters.tag === tag ? "all" : tag);
  };

  const toggleDifficulty = (d: SheetDifficulty) => {
    setFilter("difficulty", filters.difficulty === d ? "all" : d);
  };

  const setScope = (scope: "all" | "trending") => {
    setFilter("popularity", scope === "trending" ? "trending" : "all");
  };

  const resetFilters = () => {
    setFilters((f) => ({
      ...DEFAULT_SHEET_FILTERS,
      companyId: f.companyId,
      query: f.query,
    }));
  };

  return (
    <div className="relative flex min-h-dvh w-full min-w-0 overflow-x-clip">
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-[min(300px,88vw)] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] transition-[transform,width] duration-200 min-[1025px]:static min-[1025px]:z-0 min-[1025px]:shrink-0 min-[1025px]:translate-x-0 min-[1025px]:pt-0 min-[1025px]:pb-0",
          sidebarExpanded ? "min-[1025px]:w-[320px]" : "min-[1025px]:w-[88px]",
          mobileNav ? "translate-x-0" : "-translate-x-full min-[1025px]:translate-x-0",
        )}
      >
        <SheetSidebar
          companies={companies}
          problems={problems}
          activeCompanyId={company.id}
          expanded={sidebarExpanded || mobileNav}
          onExpandedChange={(next) => {
            setSidebarExpanded(next);
            if (!next) setMobileNav(false);
          }}
          onSelect={(companyId) => {
            selectCompany(companyId);
            if (!sidebarExpanded) setMobileNav(false);
          }}
        />
      </div>

      {mobileNav && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-type/25 min-[1025px]:hidden"
          aria-label="Close company menu"
          onClick={() => setMobileNav(false)}
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="sticky top-0 z-20 border-b border-rule bg-loop-card/90 pt-[env(safe-area-inset-top)] backdrop-blur-[16px] min-[1025px]:hidden">
          <div className="flex h-11 items-center gap-2 px-3">
            <Link
              href={DEVELOPER_PRO_PATH}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-quiet transition hover:bg-field hover:text-type"
              aria-label="Back to Loop home"
            >
              <Home className="h-4 w-4" strokeWidth={1.75} />
            </Link>
            <button
              type="button"
              onClick={() => setMobileNav(true)}
              className="inline-flex min-w-0 flex-1 items-center gap-2 rounded-full bg-field px-2.5 py-1.5 text-left ring-1 ring-rule/80 transition hover:ring-rule"
              aria-label="Open companies"
            >
              <span className="company-mark flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={company.logo} alt="" className="h-[70%] w-[70%] object-contain" />
              </span>
              <span className="min-w-0 flex-1 truncate font-loop text-[13px] font-medium text-type">
                {company.name}
              </span>
              <PanelLeft className="h-3.5 w-3.5 shrink-0 text-faint" />
            </button>
          </div>
        </div>

        <div
          className="pack-hero z-10 max-[1024px]:static min-[1025px]:sticky min-[1025px]:top-0"
          style={brandCssVars(brand) as CSSProperties}
        >
          <div className="pack-hero-aurora" aria-hidden>
            <span className="pack-hero-blob pack-hero-blob--c3" />
            <span className="pack-hero-blob pack-hero-blob--c4" />
          </div>
          <div className="pack-hero-grid" aria-hidden />

          <div className="pack-hero-content px-4 pt-3 pb-3 sm:px-7 sm:pt-5 sm:pb-4 min-[1025px]:px-12 min-[1025px]:pt-8 min-[1025px]:pb-6">
            <div className="flex flex-col gap-3 max-[899px]:gap-2.5 min-[900px]:flex-row min-[900px]:items-center min-[900px]:gap-5">
              <div className="flex min-w-0 shrink-0 items-center gap-3 sm:gap-4 min-[900px]:max-w-[280px] min-[1100px]:max-w-[320px]">
                <div className="pack-logo-stage max-[1024px]:hidden">
                  <div className="pack-logo-3d" key={company.id}>
                    <span className="pack-logo-face">
                      <img
                        src={company.logo}
                        alt=""
                        title={company.name}
                        width={60}
                        height={60}
                        draggable={false}
                        data-fit={
                          company.id === "flipkart" || company.id === "deshaw"
                            ? "cover"
                            : company.id === "amazon"
                              ? "wide"
                              : undefined
                        }
                      />
                    </span>
                  </div>
                </div>
                <div className="min-w-0">
                  <h1 className="font-loop text-[20px] font-medium tracking-[-0.03em] text-type sm:text-[26px]">
                    {company.name}
                  </h1>
                  <p className="mt-1 line-clamp-1 font-loop text-[12px] leading-snug text-quiet sm:mt-1.5 sm:line-clamp-2 sm:text-[13px]">
                    {company.focus}
                  </p>
                  {user ? (
                    <p className="mt-1 font-loop-mono text-[11px] tabular-nums text-cobalt-500">
                      {packSolved}/{packCount} solved
                    </p>
                  ) : null}
                </div>
              </div>

              <PackProgressRing stats={packStats} className="min-w-0 flex-1" />
            </div>
          </div>
        </div>

        <div className="mx-auto min-h-0 w-full max-w-[1550px] flex-1 px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-7 min-[768px]:max-[1024px]:pb-28 min-[1025px]:px-12">
          <SheetStudyCards
            company={company}
            hotCount={packStats.hot}
            featured={packStats.featured}
            onShowHot={() => setScope("trending")}
          />

          <div className="mt-4 flex flex-col gap-2.5 sm:mt-5 sm:flex-row sm:items-center sm:gap-2">
            <div className="-mx-5 flex min-w-0 touch-pan-x items-center gap-1 overflow-x-auto overscroll-x-contain px-5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-7 sm:flex-1 sm:px-7 min-[1025px]:mx-0 min-[1025px]:px-0">
              {packStats.topics.map(([tag, count]) => (
                <button
                  key={tag}
                  type="button"
                  className="sheet-topic-pill"
                  data-active={filters.tag === tag}
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                  <span className="sheet-topic-count">{count}</span>
                </button>
              ))}
            </div>

            <div className="flex w-full shrink-0 items-center gap-1.5 sm:w-auto">
              <label className="relative min-w-0 flex-1 sm:w-[168px] sm:flex-none">
                <span className="sr-only">Search questions</span>
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-faint" />
                <input
                  type="search"
                  value={filters.query}
                  onChange={(e) => setFilter("query", e.target.value)}
                  placeholder="Search"
                  className="h-8 w-full rounded-full border-0 bg-loop-card pr-7 pl-8 font-loop text-[12px] text-type outline-none ring-1 ring-rule placeholder:text-faint transition focus:bg-loop-card focus:ring-cobalt-500/35"
                />
                {filters.query ? (
                  <button
                    type="button"
                    className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-full p-0.5 text-faint hover:bg-field/80 hover:text-type"
                    aria-label="Clear search"
                    onClick={() => setFilter("query", "")}
                  >
                    <X className="h-3 w-3" />
                  </button>
                ) : null}
              </label>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-loop-card text-quiet ring-1 ring-rule transition hover:bg-field hover:text-type"
                    aria-label="Sort questions"
                  >
                    <ArrowDownUp className="h-3.5 w-3.5" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-[280px] max-w-[calc(100vw-1.5rem)] max-h-[min(70dvh,420px)] overflow-y-auto rounded-2xl border-rule bg-loop-card p-0 shadow-[0_12px_40px_rgba(20,19,17,0.14)]"
                >
                  <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
                    <div>
                      <p className="font-loop text-[14px] font-medium tracking-[-0.01em] text-type">
                        Sort
                      </p>
                      <p className="mt-0.5 font-loop text-[12px] text-quiet">
                        Order the question list
                      </p>
                    </div>
                    {sort !== "number-asc" ? (
                      <button
                        type="button"
                        onClick={() => setSort("number-asc")}
                        className="rounded-full px-2.5 py-1 font-loop text-[12px] font-medium text-cobalt-600 transition hover:bg-cobalt-50"
                      >
                        Reset
                      </button>
                    ) : null}
                  </div>

                  <div className="mx-4 h-px bg-rule/80" />

                  <div className="px-2 py-2 pb-3">
                    <p className="px-2 pt-1 pb-1.5 font-loop text-[11px] font-medium tracking-[0.08em] text-faint uppercase">
                      Sort by
                    </p>
                    <div className="space-y-0.5">
                      {(
                        [
                          ["number-asc", "Number", "Low → High"],
                          ["number-desc", "Number", "High → Low"],
                          ["title-asc", "Title", "A → Z"],
                          ["title-desc", "Title", "Z → A"],
                          ["diff-asc", "Difficulty", "Easy → Hard"],
                          ["diff-desc", "Difficulty", "Hard → Easy"],
                        ] as const
                      ).map(([value, label, hint]) => {
                        const active = sort === value;
                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setSort(value)}
                            className={cn(
                              "flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition",
                              active ? "bg-field-2" : "hover:bg-field",
                            )}
                          >
                            <span
                              className={cn(
                                "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border transition",
                                active
                                  ? "border-type bg-type text-white"
                                  : "border-rule bg-loop-card",
                              )}
                              aria-hidden
                            >
                              {active ? <Check className="h-2.5 w-2.5" strokeWidth={3} /> : null}
                            </span>
                            <span className="min-w-0 flex-1 font-loop text-[13px] text-type">
                              {label}
                            </span>
                            <span className="font-loop text-[11px] text-faint">{hint}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-loop-card text-quiet ring-1 ring-rule transition hover:bg-field hover:text-type"
                    aria-label="Filter questions"
                  >
                    <ListFilter className="h-3.5 w-3.5" />
                    {filtersActive ? (
                      <span
                        className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-[#ef4444] ring-2 ring-loop-card"
                        aria-hidden
                      />
                    ) : null}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-[280px] max-w-[calc(100vw-1.5rem)] max-h-[min(70dvh,420px)] overflow-y-auto rounded-2xl border-rule bg-loop-card p-0 shadow-[0_12px_40px_rgba(20,19,17,0.14)]"
                >
                  <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
                    <div>
                      <p className="font-loop text-[14px] font-medium tracking-[-0.01em] text-type">
                        Filters
                      </p>
                      <p className="mt-0.5 font-loop text-[12px] text-quiet">
                        {visible.length} question{visible.length === 1 ? "" : "s"}
                      </p>
                    </div>
                    {filtersActive ? (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="rounded-full px-2.5 py-1 font-loop text-[12px] font-medium text-cobalt-600 transition hover:bg-cobalt-50"
                      >
                        Reset
                      </button>
                    ) : null}
                  </div>

                  <div className="mx-4 h-px bg-rule/80" />

                  <div className="px-2 py-2">
                    <p className="px-2 pt-1 pb-1.5 font-loop text-[11px] font-medium tracking-[0.08em] text-faint uppercase">
                      Difficulty
                    </p>
                    <div className="space-y-0.5">
                      {SHEET_DIFFICULTIES.map((d) => {
                        const active = filters.difficulty === d;
                        const meta = DIFF_META[d];
                        const count = packStats[meta.countKey];
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => toggleDifficulty(d)}
                            className={cn(
                              "flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition",
                              active ? "bg-field-2" : "hover:bg-field",
                            )}
                          >
                            <span
                              className={cn(
                                "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border transition",
                                active
                                  ? "border-type bg-type text-white"
                                  : "border-rule bg-loop-card",
                              )}
                              aria-hidden
                            >
                              {active ? <Check className="h-2.5 w-2.5" strokeWidth={3} /> : null}
                            </span>
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ background: meta.color }}
                              aria-hidden
                            />
                            <span className="min-w-0 flex-1 font-loop text-[13px] text-type">
                              {d}
                            </span>
                            <span className="font-loop-mono text-[11px] tabular-nums text-faint">
                              {count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mx-4 h-px bg-rule/80" />

                  <div className="px-2 py-2 pb-3">
                    <p className="px-2 pt-1 pb-1.5 font-loop text-[11px] font-medium tracking-[0.08em] text-faint uppercase">
                      Popularity
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setScope(filters.popularity === "trending" ? "all" : "trending")
                      }
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition",
                        filters.popularity === "trending" ? "bg-field-2" : "hover:bg-field",
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border transition",
                          filters.popularity === "trending"
                            ? "border-type bg-type text-white"
                            : "border-rule bg-loop-card",
                        )}
                        aria-hidden
                      >
                        {filters.popularity === "trending" ? (
                          <Check className="h-2.5 w-2.5" strokeWidth={3} />
                        ) : null}
                      </span>
                      <Flame className="h-3.5 w-3.5 shrink-0 text-ember-500" aria-hidden />
                      <span className="min-w-0 flex-1 font-loop text-[13px] text-type">Hot</span>
                      <span className="font-loop-mono text-[11px] tabular-nums text-faint">
                        {packStats.hot}
                      </span>
                    </button>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="mt-5 hidden border-b border-rule sm:grid sm:grid-cols-[3rem_minmax(0,1fr)_5.5rem_auto] sm:gap-5 sm:px-4 sm:py-3">
            <span className="font-loop-mono text-[10px] uppercase tracking-[0.16em] text-faint">#</span>
            <span className="font-loop-mono text-[10px] uppercase tracking-[0.16em] text-faint">Title</span>
            <span className="font-loop-mono text-[10px] uppercase tracking-[0.16em] text-faint">Diff</span>
            <span className="font-loop-mono text-[10px] uppercase tracking-[0.16em] text-faint">Open</span>
          </div>

          {pageSlice.length === 0 ? (
            <p className="py-16 text-center font-loop text-[14px] text-quiet">
              {packCount === 0 ? "No problems in this pack yet." : "No problems match these filters."}
            </p>
          ) : (
            <ul>
              {pageSlice.map((problem) => (
                <SheetRow
                  key={problem.id}
                  problem={problem}
                  solved={solvedSlugs.has(problem.slug)}
                />
              ))}
            </ul>
          )}

          {pageCount > 1 && (
            <div className="flex items-center justify-between gap-3 border-t border-rule py-5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-rule bg-loop-card px-3 font-loop text-[13px] text-type disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <div className="flex max-w-full items-center justify-center gap-1 max-sm:overflow-x-auto max-sm:flex-nowrap max-sm:justify-start max-sm:[-webkit-overflow-scrolling:touch]">
                {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPage(n)}
                    className={cn(
                      "inline-flex h-8 min-w-8 items-center justify-center rounded-[6px] px-2 font-loop-mono text-[12px] tabular-nums transition",
                      n === safePage ? "bg-type text-white" : "text-quiet hover:bg-loop-card hover:text-type",
                    )}
                    aria-current={n === safePage ? "page" : undefined}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={safePage >= pageCount}
                onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-rule bg-loop-card px-3 font-loop text-[13px] text-type disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
