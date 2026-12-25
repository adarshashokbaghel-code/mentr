"use client";

import { AptitudeSearchDialog } from "@/components/developer-pro/aptitude/aptitude-search-dialog";
import { CompanyMark } from "@/components/developer-pro/sheet/company-mark";
import { DEVELOPER_PRO_PATH } from "@/lib/developer-pro";
import { APTITUDE_COMPANY_PACKS } from "@/lib/developer-pro/aptitude";
import { cn } from "@/lib/utils";
import { Home, LayoutGrid, PanelLeft, Search, UserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export function AptitudeSidebar({
  activeCompanyId,
  counts,
  expanded,
  onExpandedChange,
  onSelect,
}: {
  activeCompanyId: string;
  counts: Record<string, number>;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  onSelect: (companyId: string) => void;
}) {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <>
      <aside
        className={cn(
          "flex h-full min-h-0 w-full flex-col bg-field",
          "border-r border-rule",
          "min-[1025px]:sticky min-[1025px]:top-0 min-[1025px]:h-[100dvh]",
        )}
      >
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
            {expanded ? <span className="truncate font-loop text-[12px]">Search…</span> : null}
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden" data-lenis-prevent>
          {!expanded ? (
            <nav className="py-3" aria-label="Companies">
              <ul className="hidden flex-col items-center gap-3.5 px-2.5 min-[1025px]:flex">
                <li className="w-full">
                  <button
                    type="button"
                    onClick={() => onSelect("")}
                    title="All companies"
                    aria-label="All companies"
                    aria-current={!activeCompanyId ? "page" : undefined}
                    className={cn(
                      "relative mx-auto flex h-11 w-11 items-center justify-center rounded-xl transition-colors",
                      !activeCompanyId ? "bg-loop-card" : "hover:bg-loop-card/70",
                    )}
                  >
                    {!activeCompanyId ? (
                      <span
                        className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-cobalt-500"
                        aria-hidden
                      />
                    ) : null}
                    <LayoutGrid className="h-4 w-4 text-quiet" strokeWidth={1.75} />
                  </button>
                </li>
                {APTITUDE_COMPANY_PACKS.map((pack) => {
                  const active = pack.id === activeCompanyId;
                  return (
                    <li key={pack.id} className="w-full">
                      <button
                        type="button"
                        onClick={() => onSelect(pack.id)}
                        title={pack.name}
                        aria-label={pack.name}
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
                        <CompanyMark src={pack.logo} name={pack.name} size="sm" variant="plain" />
                      </button>
                    </li>
                  );
                })}
              </ul>

              <ul className="grid grid-cols-4 gap-3 px-3 py-1 min-[1025px]:hidden">
                <li>
                  <button
                    type="button"
                    onClick={() => onSelect("")}
                    title="All companies"
                    aria-label="All companies"
                    aria-current={!activeCompanyId ? "page" : undefined}
                    className={cn(
                      "mx-auto flex h-11 w-11 items-center justify-center rounded-xl transition",
                      !activeCompanyId ? "bg-loop-card ring-1 ring-cobalt-500/40" : "hover:bg-loop-card",
                    )}
                  >
                    <LayoutGrid className="h-4 w-4 text-quiet" strokeWidth={1.75} />
                  </button>
                </li>
                {APTITUDE_COMPANY_PACKS.map((pack) => {
                  const active = pack.id === activeCompanyId;
                  return (
                    <li key={pack.id}>
                      <button
                        type="button"
                        onClick={() => onSelect(pack.id)}
                        title={pack.name}
                        aria-label={pack.name}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "mx-auto flex h-11 w-11 items-center justify-center rounded-xl transition",
                          active ? "bg-loop-card ring-1 ring-cobalt-500/40" : "hover:bg-loop-card",
                        )}
                      >
                        <CompanyMark src={pack.logo} name={pack.name} size="sm" variant="plain" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          ) : (
            <nav className="flex flex-col gap-2 px-2.5 py-3" aria-label="Company packs">
              <button
                type="button"
                onClick={() => onSelect("")}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors",
                  !activeCompanyId ? "bg-loop-card" : "hover:bg-loop-card/70",
                )}
                aria-current={!activeCompanyId ? "page" : undefined}
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-loop-card">
                  <LayoutGrid className="h-4 w-4 text-quiet" strokeWidth={1.75} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-loop text-[14px] font-medium leading-tight text-type">
                    All companies
                  </span>
                  <span className="mt-0.5 block truncate font-loop text-[11px] leading-tight text-quiet">
                    Math · logical · verbal
                  </span>
                </span>
              </button>
              {APTITUDE_COMPANY_PACKS.map((pack) => {
                const active = pack.id === activeCompanyId;
                return (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => onSelect(pack.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors",
                      active ? "bg-loop-card" : "hover:bg-loop-card/70",
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    <CompanyMark src={pack.logo} name={pack.name} size="md" variant="plain" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-loop text-[14px] font-medium leading-tight text-type">
                        {pack.name}
                      </span>
                      <span className="mt-0.5 block truncate font-loop text-[11px] leading-tight text-quiet">
                        {pack.blurb}
                      </span>
                    </span>
                    <span className="shrink-0 font-loop-mono text-[10px] tabular-nums text-faint">
                      {counts[pack.id] ?? ""}
                    </span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>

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

      <AptitudeSearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        counts={counts}
        activeCompanyId={activeCompanyId}
        onSelect={onSelect}
      />
    </>
  );
}
