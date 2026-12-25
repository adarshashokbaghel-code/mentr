"use client";

import { CompanyMark } from "@/components/developer-pro/sheet/company-mark";
import { CompanySearchDialog } from "@/components/developer-pro/sheet/company-search-dialog";
import { DEVELOPER_PRO_PATH } from "@/lib/developer-pro";
import {
  groupProblemsByTopic,
  problemsForCompany,
  type SheetCompany,
  type SheetProblem,
} from "@/lib/developer-pro/sheet";
import { cn } from "@/lib/utils";
import { ChevronRight, Home, PanelLeft, Search, UserRound } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

export function SheetSidebar({
  companies,
  problems,
  activeCompanyId,
  expanded,
  onExpandedChange,
  onSelect,
}: {
  companies: SheetCompany[];
  problems: SheetProblem[];
  activeCompanyId: string;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  onSelect: (companyId: string) => void;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  /** Topics closed by default — key = `${companyId}::${topic}` */
  const [openTopics, setOpenTopics] = useState<Record<string, boolean>>({});

  const packs = useMemo(
    () =>
      companies.map((c) => ({
        company: c,
        topics: groupProblemsByTopic(problemsForCompany(problems, c.id)),
      })),
    [companies, problems],
  );

  const topicKey = (companyId: string, topic: string) => `${companyId}::${topic}`;

  const toggleTopic = (companyId: string, topic: string) => {
    const key = topicKey(companyId, topic);
    setOpenTopics((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <>
      <aside
        className={cn(
          "flex h-full min-h-0 w-full flex-col bg-field",
          "border-r border-rule",
          "min-[1025px]:sticky min-[1025px]:top-0 min-[1025px]:h-[100dvh]",
        )}
      >
        {/* Search */}
        <div className={cn("shrink-0 border-b border-rule", expanded ? "px-3.5 py-3.5" : "px-2 py-3.5")}>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className={cn(
              "flex items-center gap-2 text-quiet transition-colors hover:text-type",
              expanded
                ? "h-9 w-full rounded-lg border border-rule bg-loop-card px-3 text-left"
                : "mx-auto h-9 w-9 justify-center rounded-lg hover:bg-loop-card",
            )}
            aria-label="Search companies"
          >
            <Search className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            {expanded ? (
              <span className="truncate font-loop text-[12px]">Search…</span>
            ) : null}
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden" data-lenis-prevent>
          {!expanded ? (
            <nav className="py-3" aria-label="Companies">
              <ul className="hidden flex-col items-center gap-3.5 px-2.5 min-[1025px]:flex">
                {companies.map((c) => {
                  const active = c.id === activeCompanyId;
                  return (
                    <li key={c.id} className="w-full">
                      <button
                        type="button"
                        onClick={() => onSelect(c.id)}
                        title={c.name}
                        aria-label={c.name}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative mx-auto flex h-11 w-11 items-center justify-center rounded-xl transition-colors",
                          active ? "bg-loop-card" : "hover:bg-loop-card/70",
                        )}
                      >
                        {active ? (
                          <span
                            className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-cobalt-500"
                            aria-hidden
                          />
                        ) : null}
                        <CompanyMark src={c.logo} name={c.name} size="sm" variant="plain" />
                      </button>
                    </li>
                  );
                })}
              </ul>

              <ul className="grid grid-cols-4 gap-3 px-3 py-1 min-[1025px]:hidden">
                {companies.map((c) => {
                  const active = c.id === activeCompanyId;
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => onSelect(c.id)}
                        title={c.name}
                        aria-label={c.name}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "mx-auto flex h-11 w-11 items-center justify-center rounded-xl transition",
                          active ? "bg-loop-card ring-1 ring-cobalt-500/40" : "hover:bg-loop-card",
                        )}
                      >
                        <CompanyMark src={c.logo} name={c.name} size="sm" variant="plain" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          ) : (
            <nav className="flex flex-col gap-2 px-2.5 py-3" aria-label="Company packs">
              {packs.map(({ company: c, topics }) => {
                const active = c.id === activeCompanyId;
                return (
                  <section
                    key={c.id}
                    className={cn(
                      "overflow-hidden rounded-lg border border-transparent transition-colors",
                      active && "border-rule/80 bg-loop-card/40",
                    )}
                  >
                    {/* Company header — plain logo + name */}
                    <button
                      type="button"
                      onClick={() => onSelect(c.id)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors",
                        active ? "bg-loop-card" : "hover:bg-loop-card/70",
                      )}
                      aria-current={active ? "page" : undefined}
                    >
                      <CompanyMark src={c.logo} name={c.name} size="md" variant="plain" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-loop text-[14px] font-medium leading-tight text-type">
                          {c.name}
                        </span>
                        <span className="mt-0.5 block truncate font-loop text-[11px] leading-tight text-quiet">
                          {c.difficultyBand}
                        </span>
                      </span>
                    </button>

                    {/* Topics — closed by default */}
                    <div className="px-2 pb-2">
                      {topics.length === 0 ? (
                        <p className="px-1 py-1.5 font-loop text-[12px] text-faint">No problems yet.</p>
                      ) : (
                        <ul className="overflow-hidden rounded-md border border-rule bg-loop-card">
                          {topics.map(({ topic, problems: items }, tIx) => {
                            const key = topicKey(c.id, topic);
                            const open = Boolean(openTopics[key]);
                            return (
                              <li key={key} className={cn(tIx > 0 && "border-t border-rule")}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onSelect(c.id);
                                    toggleTopic(c.id, topic);
                                  }}
                                  className={cn(
                                    "flex w-full items-center gap-2 px-2 py-1.5 text-left transition-colors",
                                    open ? "bg-field" : "hover:bg-field/60",
                                  )}
                                  aria-expanded={open}
                                >
                                  <ChevronRight
                                    className={cn(
                                      "h-3.5 w-3.5 shrink-0 text-faint transition-transform duration-150",
                                      open && "rotate-90 text-cobalt-500",
                                    )}
                                    strokeWidth={1.75}
                                  />
                                  <span className="min-w-0 flex-1 truncate font-loop text-[12px] text-type">
                                    {topic}
                                  </span>
                                  <span className="shrink-0 font-loop-mono text-[10px] tabular-nums text-faint">
                                    {items.length}
                                  </span>
                                </button>

                                {open ? (
                                  <ul className="border-t border-rule bg-field py-1">
                                    {items.map((p, i) => (
                                      <li key={p.id}>
                                        <Link
                                          href={p.editorialHref}
                                          onClick={() => onSelect(c.id)}
                                          className="group mx-1 flex gap-2 rounded-md px-1.5 py-1.5 transition-colors hover:bg-loop-card"
                                        >
                                          <span className="w-4 shrink-0 pt-0.5 text-right font-loop-mono text-[10px] tabular-nums text-faint">
                                            {i + 1}
                                          </span>
                                          <span className="min-w-0 flex-1">
                                            <span className="block font-loop text-[12px] leading-snug text-type group-hover:text-cobalt-600">
                                              {p.title}
                                            </span>
                                            <span className="mt-0.5 block font-loop text-[10px] text-faint">
                                              <span
                                                className={cn(
                                                  p.difficulty === "Easy" && "text-cobalt-600",
                                                  p.difficulty === "Medium" && "text-type/70",
                                                  p.difficulty === "Hard" && "text-ember-600",
                                                )}
                                              >
                                                {p.difficulty}
                                              </span>
                                              <span className="text-faint/70"> · </span>
                                              {p.pattern}
                                            </span>
                                          </span>
                                        </Link>
                                      </li>
                                    ))}
                                  </ul>
                                ) : null}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </section>
                );
              })}
            </nav>
          )}
        </div>

        {/* Home + expand / collapse */}
        <div className="mt-auto shrink-0 space-y-1.5 border-t border-rule p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
          <Link
            href={DEVELOPER_PRO_PATH}
            className={cn(
              "flex h-9 items-center justify-center text-quiet transition-colors hover:bg-loop-card hover:text-type",
              expanded ? "w-full gap-2 rounded-lg" : "mx-auto w-9 rounded-lg",
            )}
            aria-label="Back to Loop home"
            title="Home"
          >
            <Home className="h-3.5 w-3.5" strokeWidth={1.75} />
            {expanded ? <span className="font-loop text-[11px]">Home</span> : null}
          </Link>
          <Link
            href="/loop/profile"
            className={cn(
              "flex h-9 items-center justify-center text-quiet transition-colors hover:bg-loop-card hover:text-type",
              expanded ? "w-full gap-2 rounded-lg" : "mx-auto w-9 rounded-lg",
            )}
            aria-label="Open Loop profile"
            title="Profile"
          >
            <UserRound className="h-3.5 w-3.5" strokeWidth={1.75} />
            {expanded ? <span className="font-loop text-[11px]">Profile</span> : null}
          </Link>
          <button
            type="button"
            onClick={() => onExpandedChange(!expanded)}
            className={cn(
              "flex h-9 items-center justify-center text-quiet transition-colors hover:bg-loop-card hover:text-type",
              expanded ? "w-full gap-2 rounded-lg" : "mx-auto w-9 rounded-lg",
            )}
            aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
            aria-expanded={expanded}
            title={expanded ? "Collapse" : "Expand"}
          >
            <PanelLeft
              className={cn("h-3.5 w-3.5 transition-transform", expanded && "scale-x-[-1]")}
              strokeWidth={1.75}
            />
            {expanded ? <span className="font-loop text-[11px] text-quiet">Collapse</span> : null}
          </button>
        </div>
      </aside>

      <CompanySearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        companies={companies}
        problems={problems}
        activeCompanyId={activeCompanyId}
        onSelect={onSelect}
      />
    </>
  );
}
