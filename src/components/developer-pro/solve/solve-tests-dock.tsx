"use client";

import {
  formatValue,
  type CaseRunResult,
  type SolveTestCase,
} from "@/lib/developer-pro/js-runner";
import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  GripHorizontal,
  Loader2,
  XCircle,
} from "lucide-react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";

export type DockTab = "tests" | "result";

type Props = {
  height: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onResizeStart: (e: ReactPointerEvent<HTMLDivElement>) => void;
  bottomTab: DockTab;
  onTab: (t: DockTab) => void;
  visibleCases: SolveTestCase[];
  allCases: SolveTestCase[];
  activeCaseId: string;
  onSelectCase: (id: string) => void;
  paramNames: string[];
  entryLabel: string;
  results: CaseRunResult[] | null;
  resultById: Map<string, CaseRunResult>;
  running: boolean;
  submitMode: boolean;
  passed: number;
  total: number;
  /** How many samples Run executes (usually 2). */
  runLimit?: number;
  /** Full submit suite size. */
  submitTotal?: number;
};

export function SolveTestsDock({
  height,
  collapsed,
  onToggleCollapse,
  onResizeStart,
  bottomTab,
  onTab,
  visibleCases,
  allCases,
  activeCaseId,
  onSelectCase,
  paramNames,
  entryLabel,
  results,
  resultById,
  running,
  submitMode,
  passed,
  total,
  runLimit = 2,
  submitTotal,
}: Props) {
  const casePool = submitMode && results ? allCases : visibleCases;
  const activeCase = casePool.find((c) => c.id === activeCaseId) ?? casePool[0] ?? visibleCases[0];
  const activeResult = activeCase ? resultById.get(activeCase.id) : undefined;
  const allPass = total > 0 && passed === total;
  const submitCount = submitTotal ?? allCases.length;

  return (
    <div
      className="flex shrink-0 flex-col border-t border-white/10 bg-[#0c0e12]"
      style={{ height: collapsed ? 36 : height }}
    >
      {!collapsed ? (
        <div
          role="separator"
          aria-orientation="horizontal"
          aria-label="Resize test panel"
          onPointerDown={onResizeStart}
          className="group flex h-3.5 shrink-0 cursor-row-resize touch-none select-none items-center justify-center hover:bg-white/5 active:bg-white/8"
        >
          <GripHorizontal className="h-3.5 w-3.5 text-white/25 transition group-hover:text-white/55" />
        </div>
      ) : null}

      <div className="flex h-9 shrink-0 items-center gap-0.5 border-b border-white/10 px-2">
        {(
          [
            { id: "tests" as const, label: "Testcases" },
            { id: "result" as const, label: "Result" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              onTab(t.id);
              if (collapsed) onToggleCollapse();
            }}
            className={cn(
              "relative px-3 py-2 font-loop text-[12px] transition",
              bottomTab === t.id ? "text-white" : "text-white/40 hover:text-white/70",
            )}
          >
            {t.label}
            {bottomTab === t.id && !collapsed && (
              <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[#0076ff]" />
            )}
          </button>
        ))}

        {running && (
          <span className="ml-2 inline-flex items-center gap-1.5 font-loop text-[11px] text-white/45">
            <Loader2 className="h-3 w-3 animate-spin" />
            Judging…
          </span>
        )}

        {results && !running && (
          <span
            className={cn(
              "ml-2 rounded px-1.5 py-0.5 font-loop-mono text-[10px] uppercase tracking-wider",
              allPass ? "bg-emerald-500/15 text-emerald-400" : "bg-rose-500/10 text-rose-300/90",
            )}
          >
            {passed}/{total} {submitMode ? "submit" : `run · ${runLimit} cases`}
          </span>
        )}

        <button
          type="button"
          onClick={onToggleCollapse}
          className="ml-auto inline-flex h-7 w-7 items-center justify-center rounded text-white/40 transition hover:bg-white/8 hover:text-white"
          aria-label={collapsed ? "Expand test panel" : "Collapse test panel"}
        >
          {collapsed ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>

      {!collapsed && (
        <div className="flex min-h-0 flex-1 flex-col">
          {bottomTab === "tests" ? (
            <>
              <CasePills
                cases={visibleCases}
                activeId={activeCase?.id}
                resultById={resultById}
                onSelect={onSelectCase}
              />
              {activeCase && (
                <CaseDetail
                  case={activeCase}
                  paramNames={paramNames}
                  entryLabel={entryLabel}
                  result={activeResult}
                  mode="preview"
                />
              )}
            </>
          ) : (
            <ResultPane
              results={results}
              visibleCases={visibleCases}
              allCases={allCases}
              activeCase={activeCase}
              activeResult={activeResult}
              paramNames={paramNames}
              entryLabel={entryLabel}
              resultById={resultById}
              onSelectCase={onSelectCase}
              allPass={allPass}
              submitMode={submitMode}
              passed={passed}
              total={total}
              runLimit={runLimit}
              submitCount={submitCount}
            />
          )}
        </div>
      )}
    </div>
  );
}

function CasePills({
  cases,
  activeId,
  resultById,
  onSelect,
}: {
  cases: SolveTestCase[];
  activeId?: string;
  resultById: Map<string, CaseRunResult>;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5 border-b border-white/8 px-3 py-2.5">
      {cases.map((c, i) => {
        const r = resultById.get(c.id);
        const active = activeId === c.id;
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => onSelect(c.id)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-md border px-3 font-loop text-[12px] transition",
              active
                ? "border-white/20 bg-white/10 text-white"
                : "border-transparent bg-white/[0.04] text-white/55 hover:border-white/10 hover:text-white/85",
              r?.status === "pass" && !active && "text-emerald-400/90",
              r && r.status !== "pass" && !active && "text-rose-300/90",
            )}
          >
            {r?.status === "pass" ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            ) : r ? (
              <XCircle className="h-3.5 w-3.5 text-rose-400" />
            ) : (
              <span className="font-loop-mono text-[10px] text-white/35">{i + 1}</span>
            )}
            {c.label}
          </button>
        );
      })}
    </div>
  );
}

function ResultPane({
  results,
  visibleCases,
  allCases,
  activeCase,
  activeResult,
  paramNames,
  entryLabel,
  resultById,
  onSelectCase,
  allPass,
  submitMode,
  passed,
  total,
  runLimit,
  submitCount,
}: {
  results: CaseRunResult[] | null;
  visibleCases: SolveTestCase[];
  allCases: SolveTestCase[];
  activeCase?: SolveTestCase;
  activeResult?: CaseRunResult;
  paramNames: string[];
  entryLabel: string;
  resultById: Map<string, CaseRunResult>;
  onSelectCase: (id: string) => void;
  allPass: boolean;
  submitMode: boolean;
  passed: number;
  total: number;
  runLimit: number;
  submitCount: number;
}) {
  if (!results) {
    return (
      <div className="flex min-h-0 flex-1 flex-col justify-center gap-2 px-4 py-3">
        <p className="font-loop text-[13px] leading-5 text-white/55">
          <span className="text-white/85">Run</span> checks the first {runLimit} sample cases.{" "}
          <span className="text-white/85">Submit</span> judges all {submitCount} cases and opens a
          result popup (runtime + complexity).
        </p>
        <p className="font-loop text-[12px] leading-5 text-white/35">
          Keep the starter function, fill it in, and return the answer.{" "}
          <span className="font-loop-mono text-white/45">print</span> /{" "}
          <span className="font-loop-mono text-white/45">console.log</span> show under Stdout for
          debugging only.
        </p>
        <p className="font-loop-mono text-[11px] text-white/25">⌘/Ctrl + Enter to Run</p>
      </div>
    );
  }

  const shown = results.filter((r) => visibleCases.some((c) => c.id === r.id) || submitMode);
  const anyError = results.some((r) => r.status === "error" || r.status === "timeout");
  const bannerLabel = allPass ? "Accepted" : anyError && passed === 0 ? "Runtime Error" : "Wrong Answer";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        className={cn(
          "mx-3 mt-2.5 flex items-center gap-2 rounded-md border px-3 py-2",
          allPass
            ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
            : "border-rose-500/25 bg-rose-500/10 text-rose-200",
        )}
      >
        {allPass ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <XCircle className="h-4 w-4 shrink-0" />}
        <div className="min-w-0">
          <p className="font-loop text-[13px] font-medium">{bannerLabel}</p>
          <p className="font-loop-mono text-[10px] opacity-70">
            {passed}/{total} cases · {submitMode ? `submit · ${submitCount} total` : `run · ${runLimit} samples`}
          </p>
        </div>
      </div>

      <CasePills
        cases={
          submitMode
            ? shown
                .map((r) => allCases.find((c) => c.id === r.id))
                .filter((c): c is SolveTestCase => Boolean(c))
            : visibleCases
        }
        activeId={activeCase?.id}
        resultById={resultById}
        onSelect={onSelectCase}
      />

      {activeCase && (
        <CaseDetail
          case={activeCase}
          paramNames={paramNames}
          entryLabel={entryLabel}
          result={activeResult ?? resultById.get(activeCase.id)}
          mode="result"
        />
      )}
    </div>
  );
}

function CaseDetail({
  case: c,
  paramNames,
  entryLabel,
  result,
  mode,
}: {
  case: SolveTestCase;
  paramNames: string[];
  entryLabel: string;
  result?: CaseRunResult;
  mode: "preview" | "result";
}) {
  return (
    <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3">
      <p className="mb-3 font-loop-mono text-[11px] text-white/35">
        {entryLabel}(
        {paramNames.join(", ")})
      </p>

      <div className="grid gap-2.5 min-[700px]:grid-cols-2">
        <IoBlock title="Input">
          {c.args.map((arg, i) => (
            <div key={i} className="flex gap-2">
              <span className="shrink-0 text-white/35">{paramNames[i] ?? `arg${i}`}</span>
              <span className="min-w-0 break-all text-white/85">= {formatValue(arg)}</span>
            </div>
          ))}
        </IoBlock>

        <IoBlock title="Expected">
          <span className="break-all text-white/85">{formatValue(c.expected)}</span>
        </IoBlock>

        {mode === "result" && result && (
          <>
            <IoBlock
              title={result.error ? "Error" : "Output (return value)"}
              className={result.stdout ? undefined : "min-[700px]:col-span-2"}
              tone={result.status === "pass" ? "pass" : result.status === "fail" ? "fail" : "error"}
            >
              {result.error ? (
                <span className="whitespace-pre-wrap text-rose-200/90">{result.error}</span>
              ) : (
                <span className="break-all">{formatValue(result.actual)}</span>
              )}
              <span className="mt-2 block font-loop-mono text-[10px] uppercase tracking-wider text-white/30">
                {result.status} · {result.ms}ms
              </span>
            </IoBlock>
            {result.stdout ? (
              <IoBlock title="Stdout (debug prints)">
                <span className="whitespace-pre-wrap text-white/70">{result.stdout}</span>
              </IoBlock>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

function IoBlock({
  title,
  children,
  className,
  tone,
}: {
  title: string;
  children: ReactNode;
  className?: string;
  tone?: "pass" | "fail" | "error";
}) {
  return (
    <div
      className={cn(
        "rounded-md border border-white/10 bg-white/[0.03] px-3 py-2.5",
        tone === "pass" && "border-emerald-500/20 bg-emerald-500/[0.06]",
        tone === "fail" && "border-rose-500/20 bg-rose-500/[0.06]",
        tone === "error" && "border-amber-500/20 bg-amber-500/[0.05]",
        className,
      )}
    >
      <p className="mb-1.5 font-loop-mono text-[10px] uppercase tracking-[0.14em] text-white/35">{title}</p>
      <div className="font-loop-mono text-[12px] leading-5">{children}</div>
    </div>
  );
}
