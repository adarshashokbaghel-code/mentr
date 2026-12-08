"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ComplexityReport } from "@/lib/developer-pro/complexity-analyze";
import {
  formatBytes,
  formatMs,
  payloadStats,
  runtimeHistogram,
  runtimeStats,
} from "@/lib/developer-pro/judge-cases";
import type { EditorialProblem } from "@/lib/developer-pro/editorials";
import type { CaseRunResult, JudgeSummary } from "@/lib/developer-pro/js-runner";
import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  Clock3,
  HardDrive,
  Loader2,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  problem: EditorialProblem;
  summary: JudgeSummary | null;
  results: CaseRunResult[] | null;
  complexity: ComplexityReport | null;
  complexityLoading: boolean;
};

export function SubmitResultDialog({
  open,
  onOpenChange,
  summary,
  results,
  complexity,
  complexityLoading,
}: Props) {
  const allPassed = Boolean(summary?.allPassed);
  const passed = summary?.passed ?? 0;
  const total = summary?.total ?? 0;
  const accurate = Boolean(summary?.accurate);
  const anyError = results?.some((r) => r.status === "error" || r.status === "timeout");
  const banner =
    allPassed ? "Accepted" : anyError && passed === 0 ? "Runtime Error" : "Wrong Answer";

  const stats = runtimeStats(results ?? []);
  const payload = payloadStats(results ?? []);
  const bins = runtimeHistogram(results ?? []);
  const maxBin = Math.max(1, ...bins.map((b) => b.count));
  const repeats = results?.[0]?.repeats ?? 1;

  const engineLabel =
    complexity?.engine === "worstcase"
      ? "worstcase (JS AST)"
      : complexity?.engine === "asymptote"
        ? "asymptote (Python AST)"
        : "—";

  const timeLabel = complexityLoading ? "…" : (complexity?.time ?? "—");
  const spaceLabel = complexityLoading ? "…" : (complexity?.space ?? "—");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        className={cn(
          "loop-ground gap-0 overflow-hidden border-rule p-0 text-type sm:max-w-[560px]",
          "bg-loop-card shadow-[0_28px_90px_rgba(15,23,42,0.35)]",
        )}
      >
        <DialogHeader
          className={cn(
            "space-y-0 border-b border-rule px-6 pb-4 pt-6 text-left",
            allPassed ? "bg-emerald-500/10" : "bg-rose-500/10",
          )}
        >
          <div className="flex items-start gap-3">
            <span
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
                allPassed ? "bg-emerald-500/20 text-emerald-500" : "bg-rose-500/20 text-rose-500",
              )}
            >
              {allPassed ? (
                <CheckCircle2 className="h-6 w-6" strokeWidth={2.25} />
              ) : (
                <XCircle className="h-6 w-6" strokeWidth={2.25} />
              )}
            </span>
            <div className="min-w-0 pt-0.5">
              <DialogTitle
                className={cn(
                  "font-loop text-[24px] font-semibold tracking-[-0.03em]",
                  allPassed ? "text-emerald-500" : "text-rose-500",
                )}
              >
                {banner}
              </DialogTitle>
              <DialogDescription className="mt-1 font-loop text-[13px] text-quiet">
                {passed}/{total} testcases passed
                {accurate ? " · median of timed repeats" : ""}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Your code Big-O primary; editorial optimal as reference */}
        <div className="mx-6 mt-5 rounded-xl border border-rule bg-cobalt-50 px-4 py-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-cobalt-600" />
              <p className="font-loop text-[12px] font-semibold uppercase tracking-[0.12em] text-type">
                Your code complexity
              </p>
            </div>
            <p className="font-loop text-[10px] text-quiet">
              {engineLabel}
              {complexity?.confidence != null
                ? ` · ${Math.round(complexity.confidence * 100)}%`
                : ""}
            </p>
          </div>

          {complexityLoading ? (
            <div className="flex items-center gap-2 py-6 font-loop text-[13px] text-quiet">
              <Loader2 className="h-4 w-4 animate-spin text-cobalt-600" />
              Loading complexity…
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-lg border border-rule bg-loop-card px-3.5 py-3">
                <p className="font-loop text-[11px] font-semibold uppercase tracking-[0.14em] text-quiet">
                  Time complexity
                </p>
                <p className="mt-2 break-words font-loop-mono text-[17px] font-bold leading-snug tracking-normal text-type">
                  {timeLabel}
                </p>
              </div>
              <div className="rounded-lg border border-rule bg-loop-card px-3.5 py-3">
                <p className="font-loop text-[11px] font-semibold uppercase tracking-[0.14em] text-quiet">
                  Space complexity
                </p>
                <p className="mt-2 break-words font-loop-mono text-[17px] font-bold leading-snug tracking-normal text-type">
                  {spaceLabel}
                </p>
              </div>

              {(complexity?.editorialTime && complexity.editorialTime !== "—") ||
              (complexity?.editorialSpace && complexity.editorialSpace !== "—") ? (
                <p className="font-loop text-[11px] leading-4 text-quiet">
                  Optimal (editorial): time{" "}
                  <span className="font-loop-mono font-semibold text-type">
                    {complexity?.editorialTime ?? "—"}
                  </span>
                  {" · "}
                  space{" "}
                  <span className="font-loop-mono font-semibold text-type">
                    {complexity?.editorialSpace ?? "—"}
                  </span>
                </p>
              ) : null}
            </div>
          )}
        </div>

        <div className="grid gap-3 px-6 py-5 sm:grid-cols-2">
          <MetricTile
            icon={<Clock3 className="h-4 w-4" />}
            label="Runtime"
            value={formatMs(stats.medianMs)}
            accent={allPassed ? "emerald" : "slate"}
            rows={[
              `median · ${repeats}× per case`,
              `sum ${formatMs(stats.totalMs)} · max ${formatMs(stats.maxMs)}`,
            ]}
          />
          <MetricTile
            icon={<HardDrive className="h-4 w-4" />}
            label="Payload"
            value={formatBytes(payload.maxBytes)}
            accent="sky"
            rows={["largest args+return JSON", `all cases ${formatBytes(payload.totalBytes)}`]}
          />
        </div>

        {bins.length > 0 && (
          <div className="mx-6 mb-5 rounded-xl border border-rule bg-field px-4 py-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="font-loop text-[12px] font-medium text-type">Runtime distribution</p>
              <p className="font-loop-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                measured cases
              </p>
            </div>
            <div className="flex h-24 items-end gap-1.5">
              {bins.map((b, i) => (
                <div key={`${b.msFrom}-${i}`} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                  <div className="flex h-16 w-full items-end justify-center">
                    <div
                      title={`${b.count} case(s) ≈ ${b.label}`}
                      className={cn(
                        "w-full max-w-[28px] rounded-t-md",
                        allPassed ? "bg-emerald-400" : "bg-rose-400",
                      )}
                      style={{ height: `${Math.max(8, (b.count / maxBin) * 100)}%` }}
                    />
                  </div>
                  <span className="max-w-full truncate font-loop-mono text-[9px] text-faint">
                    {b.label.replace(" ms", "")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end border-t border-rule bg-field px-6 py-3">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="inline-flex h-9 items-center rounded-lg bg-type px-4 font-loop text-[13px] font-medium text-field hover:opacity-90"
          >
            Close
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function MetricTile({
  icon,
  label,
  value,
  rows,
  accent,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  rows: string[];
  accent: "emerald" | "sky" | "slate";
}) {
  const tone =
    accent === "emerald"
      ? "border-emerald-500/35 bg-emerald-500/12 text-emerald-500"
      : accent === "sky"
        ? "border-sky-500/35 bg-sky-500/12 text-sky-500"
        : "border-rule bg-field text-quiet";

  return (
    <div className={cn("rounded-xl border px-3.5 py-3", tone)}>
      <div className="flex items-center gap-1.5 opacity-90">
        {icon}
        <p className="font-loop text-[11px] font-medium uppercase tracking-[0.08em]">{label}</p>
      </div>
      <p className="mt-1.5 font-loop text-[22px] font-semibold tracking-[-0.03em] text-type">
        {value}
      </p>
      {rows.map((row) => (
        <p key={row} className="mt-0.5 font-loop text-[11px] leading-4 text-quiet">
          {row}
        </p>
      ))}
    </div>
  );
}
