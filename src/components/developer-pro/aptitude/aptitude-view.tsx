"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { signalLoopSheetReady } from "@/components/developer-pro/loop-sheet-cinema";
import { AptitudeProblemRow, AptitudeTableHeader } from "@/components/developer-pro/aptitude/aptitude-list";
import { AptitudeSidebar } from "@/components/developer-pro/aptitude/aptitude-sidebar";
import { AptitudeStudyCards } from "@/components/developer-pro/aptitude/aptitude-study-cards";
import { brandCssVars, companyBrand } from "@/components/developer-pro/sheet/company-brand";
import "@/components/developer-pro/sheet/pack-hero.css";
import "@/components/developer-pro/sheet/company-mark.css";
import {
  LOOP_EASY,
  LOOP_HARD,
  LOOP_MEDIUM,
  PackProgressRing,
} from "@/components/developer-pro/sheet/pack-progress-ring";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DEVELOPER_PRO_PATH } from "@/lib/developer-pro";
import {
  APTITUDE_CATEGORIES,
  APTITUDE_DIFFICULTIES,
  DEVELOPER_PRO_APTITUDE_PATH,
  aptitudeCategoryById,
  aptitudeCompanyPackById,
  aptitudeDeskQueryString,
  type AptitudeDeskQuery,
  type AptitudeDifficulty,
  type AptitudeListItem,
  type AptitudeMeta,
} from "@/lib/developer-pro/aptitude";
import { fetchAptitudeList, fetchAptitudeMeta } from "@/lib/developer-pro/aptitude-catalog-client";
import { fetchAptitudePackProgress, fetchLoopProgress } from "@/lib/developer-pro/loop-client";
import { cn } from "@/lib/utils";
import {
  ArrowDownUp,
  Check,
  ChevronLeft,
  ChevronRight,
  Home,
  LayoutGrid,
  ListFilter,
  PanelLeft,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type CSSProperties } from "react";

const PAGE_SIZE = 5;
const SECTION_CATS = APTITUDE_CATEGORIES.filter((cat) => cat.id !== "company-apt");

type AptitudeSort = "number-asc" | "number-desc" | "title-asc" | "title-desc" | "diff-asc" | "diff-desc";

const DIFF_META: Record<AptitudeDifficulty, { color: string }> = {
  Easy: { color: LOOP_EASY },
  Medium: { color: LOOP_MEDIUM },
  Hard: { color: LOOP_HARD },
};

function resolveCategory(raw: string | undefined) {
  if (!raw || raw === "all") return "all";
  if (aptitudeCategoryById(raw) && raw !== "company-apt") return raw;
  return "all";
}

function resolveCompany(rawCat: string | undefined, rawCompany: string | undefined) {
  if (rawCompany && aptitudeCompanyPackById(rawCompany)) return rawCompany;
  if (rawCat && aptitudeCompanyPackById(rawCat)) return rawCat;
  return "";
}

function resolveDifficulty(raw: string | undefined): AptitudeDifficulty | "" {
  if (raw === "Easy" || raw === "Medium" || raw === "Hard") return raw;
  return "";
}

export function AptitudeView({
  initialCategoryId = "all",
}: {
  initialCategoryId?: string;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlCatRaw = searchParams?.get("cat") ?? initialCategoryId;
  const urlCat = resolveCategory(urlCatRaw);
  const urlCompany = resolveCompany(urlCatRaw, searchParams?.get("company") ?? undefined);
  const urlTag = searchParams?.get("tag") ?? "";
  const urlDiff = resolveDifficulty(searchParams?.get("diff") ?? undefined);

  const categoryId = urlCat;
  const companyId = urlCompany;
  const tag = urlTag;
  const difficulty = urlDiff;
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [solved, setSolved] = useState<Set<string>>(new Set());
  const [packProgress, setPackProgress] = useState<{ key: string; solved: number } | null>(null);
  const [meta, setMeta] = useState<AptitudeMeta | null>(null);
  const [packMeta, setPackMeta] = useState<AptitudeMeta | null>(null);
  const [scopedMeta, setScopedMeta] = useState<AptitudeMeta | null>(null);
  const [items, setItems] = useState<AptitudeListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [listBusy, setListBusy] = useState(true);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<AptitudeSort>("number-asc");
  const [mobileNav, setMobileNav] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => signalLoopSheetReady());
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
      setPage(1);
    }, 220);
    return () => window.clearTimeout(id);
  }, [query]);

  useEffect(() => {
    if (!user) return;
    void fetchLoopProgress()
      .then((progress) => setSolved(new Set(progress.aptitudeSolved)))
      .catch(() => undefined);
  }, [user]);

  const packProgressKey = `${companyId}|${debouncedQuery}`;
  const packSolvedReady = Boolean(user && packProgress?.key === packProgressKey);
  const packSolved = packSolvedReady ? (packProgress?.solved ?? 0) : 0;

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const key = `${companyId}|${debouncedQuery}`;
    void fetchAptitudePackProgress({
      company: companyId || undefined,
      q: debouncedQuery || undefined,
    })
      .then((progress) => {
        if (!cancelled) setPackProgress({ key, solved: progress.solved });
      })
      .catch(() => {
        if (!cancelled) setPackProgress({ key, solved: 0 });
      });
    return () => {
      cancelled = true;
    };
  }, [user, companyId, debouncedQuery]);

  useEffect(() => {
    const ac = new AbortController();
    void fetchAptitudeMeta({}, ac.signal)
      .then(setMeta)
      .catch(() => undefined);
    return () => ac.abort();
  }, []);

  useEffect(() => {
    const ac = new AbortController();
    void fetchAptitudeMeta(
      {
        company: companyId || undefined,
        q: debouncedQuery || undefined,
      },
      ac.signal,
    )
      .then(setPackMeta)
      .catch(() => undefined);
    return () => ac.abort();
  }, [companyId, debouncedQuery]);

  useEffect(() => {
    const ac = new AbortController();
    void fetchAptitudeMeta(
      {
        folder: categoryId,
        company: companyId || undefined,
        q: debouncedQuery || undefined,
      },
      ac.signal,
    )
      .then(setScopedMeta)
      .catch(() => undefined);
    return () => ac.abort();
  }, [categoryId, companyId, debouncedQuery]);

  const listSpec = useMemo(
    () => ({
      folder: categoryId,
      company: companyId || undefined,
      q: debouncedQuery || undefined,
      difficulty: difficulty || undefined,
      tag: tag || undefined,
      sort,
    }),
    [categoryId, companyId, debouncedQuery, difficulty, tag, sort],
  );

  useEffect(() => {
    const ac = new AbortController();
    void fetchAptitudeList(
      { ...listSpec, offset: (page - 1) * PAGE_SIZE, limit: PAGE_SIZE },
      ac.signal,
    )
      .then((result) => {
        setItems(result.items);
        setTotal(result.total);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setItems([]);
        setTotal(0);
      })
      .finally(() => {
        if (!ac.signal.aborted) setListBusy(false);
      });
    return () => ac.abort();
  }, [listSpec, page]);

  const deskQuery: AptitudeDeskQuery = {
    cat: categoryId !== "all" ? categoryId : undefined,
    company: companyId || undefined,
    tag: tag || undefined,
    diff: difficulty || undefined,
  };

  const replaceDesk = (next: AptitudeDeskQuery) => {
    setPage(1);
    setListBusy(true);
    const qs = aptitudeDeskQueryString(next);
    const path = pathname ?? DEVELOPER_PRO_APTITUDE_PATH;
    router.replace(`${path}${qs}`, { scroll: false });
  };

  const selectCategory = (next: string) => {
    replaceDesk({ ...deskQuery, cat: next !== "all" ? next : undefined });
  };

  const selectCompany = (next: string) => {
    replaceDesk({
      cat: deskQuery.cat,
      company: next || undefined,
    });
    if (!sidebarExpanded) setMobileNav(false);
  };

  const toggleTag = (next: string) => {
    const value = tag === next ? "" : next;
    replaceDesk({ ...deskQuery, tag: value || undefined });
  };

  const toggleDifficulty = (next: AptitudeDifficulty) => {
    const value = difficulty === next ? "" : next;
    replaceDesk({ ...deskQuery, diff: value || undefined });
  };

  const resetFilters = () => {
    replaceDesk({ company: deskQuery.company });
  };

  const activePack = companyId ? aptitudeCompanyPackById(companyId) : undefined;
  const packName = activePack?.name ?? "Aptitude Ground";
  const packFocus = activePack?.blurb ?? "Math · logical · verbal · company OA";
  const filtersOn = Boolean(tag || difficulty || categoryId !== "all");
  const topics = (scopedMeta?.topics ?? packMeta?.topics ?? meta?.topics ?? []).slice(0, 10);
  const heroMeta = packMeta ?? meta;
  const diffCounts = heroMeta?.difficulties;
  const packCount = heroMeta?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const brand = companyBrand(companyId);

  const packStats = useMemo(() => {
    const source = heroMeta;
    const topicPairs: [string, number][] = (source?.topics ?? []).map((topic) => [
      topic.name,
      topic.count,
    ]);
    return {
      easy: source?.difficulties.Easy ?? 0,
      medium: source?.difficulties.Medium ?? 0,
      hard: source?.difficulties.Hard ?? 0,
      hot: source?.difficulties.Hard ?? 0,
      patterns: topicPairs.length,
      band: activePack ? "Campus OA" : "Easy to Hard",
      readMins: 12,
      topics: topicPairs,
    };
  }, [heroMeta, activePack]);

  const pageWindow = useMemo(() => {
    if (pageCount <= 9) return Array.from({ length: pageCount }, (_, i) => i + 1);
    const start = Math.max(1, safePage - 3);
    const end = Math.min(pageCount, start + 6);
    const from = Math.max(1, end - 6);
    return Array.from({ length: end - from + 1 }, (_, i) => from + i);
  }, [pageCount, safePage]);

  return (
    <div className="relative flex min-h-dvh w-full min-w-0 overflow-x-clip">
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-[min(300px,88vw)] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] transition-[transform,width] duration-200 min-[1025px]:static min-[1025px]:z-0 min-[1025px]:shrink-0 min-[1025px]:translate-x-0 min-[1025px]:pt-0 min-[1025px]:pb-0",
          sidebarExpanded ? "min-[1025px]:w-[320px]" : "min-[1025px]:w-[88px]",
          mobileNav ? "translate-x-0" : "-translate-x-full min-[1025px]:translate-x-0",
        )}
      >
        <AptitudeSidebar
          activeCompanyId={companyId}
          counts={meta?.companies ?? {}}
          expanded={sidebarExpanded || mobileNav}
          onExpandedChange={(next) => {
            setSidebarExpanded(next);
            if (!next) setMobileNav(false);
          }}
          onSelect={selectCompany}
        />
      </div>

      {mobileNav ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-type/25 min-[1025px]:hidden"
          aria-label="Close company menu"
          onClick={() => setMobileNav(false)}
        />
      ) : null}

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
              {activePack ? (
                <span className="company-mark flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={activePack.logo} alt="" className="h-[70%] w-[70%] object-contain" />
                </span>
              ) : (
                <LayoutGrid className="h-4 w-4 shrink-0 text-quiet" strokeWidth={1.75} />
              )}
              <span className="min-w-0 flex-1 truncate font-loop text-[13px] font-medium text-type">
                {packName}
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
                {activePack ? (
                  <div className="pack-logo-stage max-[1024px]:hidden">
                    <div className="pack-logo-3d" key={companyId}>
                      <span className="pack-logo-face">
                        <img
                          src={activePack.logo}
                          alt=""
                          title={activePack.name}
                          width={60}
                          height={60}
                          draggable={false}
                          data-fit={
                            activePack.id === "flipkart" || activePack.id === "deshaw"
                              ? "cover"
                              : activePack.id === "amazon"
                                ? "wide"
                                : undefined
                          }
                        />
                      </span>
                    </div>
                  </div>
                ) : null}
                <div className="min-w-0">
                  <h1 className="font-loop text-[20px] font-medium tracking-[-0.03em] text-type sm:text-[26px]">
                    {packName}
                  </h1>
                  <p className="mt-1 line-clamp-1 font-loop text-[12px] leading-snug text-quiet sm:mt-1.5 sm:line-clamp-2 sm:text-[13px]">
                    {packFocus}
                  </p>
                  {user && packSolvedReady && packCount ? (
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
          <AptitudeStudyCards
            packName={packName}
            packFocus={packFocus}
            mathCount={heroMeta?.math ?? 0}
            logicalCount={heroMeta?.logical ?? 0}
            verbalCount={heroMeta?.verbal ?? 0}
            sampleSlug={heroMeta?.sampleSlug ?? meta?.sampleSlug ?? null}
            onPickCategory={selectCategory}
          />

          <div className="mt-4 flex flex-col gap-2.5 sm:mt-5 sm:flex-row sm:items-center sm:gap-2">
            <div className="-mx-5 flex min-w-0 touch-pan-x items-center gap-1 overflow-x-auto overscroll-x-contain px-5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-7 sm:flex-1 sm:px-7 min-[1025px]:mx-0 min-[1025px]:px-0">
              <button
                type="button"
                className="sheet-topic-pill"
                data-active={categoryId === "all"}
                onClick={() => selectCategory("all")}
              >
                All
                <span className="sheet-topic-count">{packCount || ""}</span>
              </button>
              {SECTION_CATS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className="sheet-topic-pill"
                  data-active={categoryId === cat.id}
                  onClick={() => selectCategory(cat.id)}
                >
                  {cat.name}
                  <span className="sheet-topic-count">
                    {cat.id === "math"
                      ? (heroMeta?.math ?? "")
                      : cat.id === "logical"
                        ? (heroMeta?.logical ?? "")
                        : (heroMeta?.verbal ?? "")}
                  </span>
                </button>
              ))}
              {topics.map((topic) => (
                <button
                  key={topic.name}
                  type="button"
                  className="sheet-topic-pill"
                  data-active={tag === topic.name}
                  onClick={() => toggleTag(topic.name)}
                >
                  {topic.name}
                  <span className="sheet-topic-count">{topic.count}</span>
                </button>
              ))}
            </div>

            <div className="flex w-full shrink-0 items-center gap-1.5 sm:w-auto">
              <label className="relative min-w-0 flex-1 sm:w-[168px] sm:flex-none">
                <span className="sr-only">Search questions</span>
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-faint" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search"
                  className="h-8 w-full rounded-full border-0 bg-loop-card pr-7 pl-8 font-loop text-[12px] text-type outline-none ring-1 ring-rule placeholder:text-faint transition focus:bg-loop-card focus:ring-cobalt-500/35"
                />
                {query ? (
                  <button
                    type="button"
                    className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-full p-0.5 text-faint hover:bg-field/80 hover:text-type"
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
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
                        onClick={() => {
                          setSort("number-asc");
                          setPage(1);
                          setListBusy(true);
                        }}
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
                            onClick={() => {
                              setSort(value);
                              setPage(1);
                              setListBusy(true);
                            }}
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
                    {filtersOn ? (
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
                        {total} question{total === 1 ? "" : "s"}
                      </p>
                    </div>
                    {filtersOn ? (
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
                      {APTITUDE_DIFFICULTIES.map((level) => {
                        const active = difficulty === level;
                        return (
                          <button
                            key={level}
                            type="button"
                            onClick={() => toggleDifficulty(level)}
                            className={cn(
                              "flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition",
                              active ? "bg-field-2" : "hover:bg-field",
                            )}
                          >
                            <span
                              className={cn(
                                "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border transition",
                                active ? "border-type bg-type text-white" : "border-rule bg-loop-card",
                              )}
                              aria-hidden
                            >
                              {active ? <Check className="h-2.5 w-2.5" strokeWidth={3} /> : null}
                            </span>
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ background: DIFF_META[level].color }}
                              aria-hidden
                            />
                            <span className="min-w-0 flex-1 font-loop text-[13px] text-type">{level}</span>
                            <span className="font-loop-mono text-[11px] tabular-nums text-faint">
                              {diffCounts?.[level] ?? ""}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <AptitudeTableHeader />

          {items.length === 0 && !listBusy ? (
            <p className="py-16 text-center font-loop text-[14px] text-quiet">
              {packCount === 0 ? "No questions in this pack yet." : "No questions match these filters."}
            </p>
          ) : (
            <ul>
              {items.map((question, index) => (
                <AptitudeProblemRow
                  key={question.id}
                  question={question}
                  displayNumber={(safePage - 1) * PAGE_SIZE + index + 1}
                  solved={Boolean(user && solved.has(question.slug))}
                  nav={deskQuery}
                />
              ))}
            </ul>
          )}
          {listBusy && items.length === 0 ? (
            <p className="py-8 text-center font-loop text-[13px] text-quiet">Opening this folder…</p>
          ) : null}

          {pageCount > 1 ? (
            <div className="flex items-center justify-between gap-3 border-t border-rule py-5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  setListBusy(true);
                  setPage((p) => Math.max(1, p - 1));
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-rule bg-loop-card px-3 font-loop text-[13px] text-type disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <div className="flex max-w-full items-center justify-center gap-1 max-sm:overflow-x-auto max-sm:flex-nowrap max-sm:justify-start max-sm:[-webkit-overflow-scrolling:touch]">
                {pageWindow.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      setListBusy(true);
                      setPage(n);
                    }}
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
                onClick={() => {
                  setListBusy(true);
                  setPage((p) => Math.min(pageCount, p + 1));
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-rule bg-loop-card px-3 font-loop text-[13px] text-type disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
