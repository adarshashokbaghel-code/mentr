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
          "gap-0 overflow-hidden border-[#e5e7eb] p-0 sm:max-w-[560px]",
          "bg-loop-card shadow-[0_28px_90px_rgba(15,23,42,0.22)]",
        )}
      >
        <DialogHeader
          className={cn(
            "space-y-0 px-6 pb-4 pt-6 text-left",
            allPassed ? "bg-gradient-to-b from-[#ecfdf5] to-white" : "bg-gradient-to-b from-[#fff1f2] to-white",
          )}
        >
          <div className="flex items-start gap-3">
            <span
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
                allPassed ? "bg-[#10b981]/15 text-[#059669]" : "bg-[#f43f5e]/12 text-[#e11d48]",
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
                  allPassed ? "text-[#047857]" : "text-[#be123c]",
                )}
              >
                {banner}
              </DialogTitle>
              <DialogDescription className="mt-1 font-loop text-[13px] text-[#64748b]">
                {passed}/{total} testcases passed
                {accurate ? " · median of timed repeats" : ""}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Your code Big-O primary; editorial optimal as reference */}
        <div className="mx-6 mt-5 rounded-xl border-2 border-[#818cf8] bg-[#eef2ff] px-4 py-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#4f46e5]" />
              <p className="font-loop text-[12px] font-semibold uppercase tracking-[0.12em] text-[#3730a3]">
                Your code complexity
              </p>
            </div>
            <p className="font-loop text-[10px] text-[#6366f1]">
              {engineLabel}
              {complexity?.confidence != null
                ? ` · ${Math.round(complexity.confidence * 100)}%`
                : ""}
            </p>
          </div>

          {complexityLoading ? (
            <div className="flex items-center gap-2 py-6 font-loop text-[13px] text-[#64748b]">
              <Loader2 className="h-4 w-4 animate-spin text-[#4f46e5]" />
              Loading complexity…
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-lg border border-[#a5b4fc] bg-loop-card px-3.5 py-3">
                <p className="font-loop text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6366f1]">
                  Time complexity
                </p>
                <p className="mt-2 font-loop-mono text-[17px] font-bold leading-snug tracking-normal text-[#1e1b4b] break-words">
                  {timeLabel}
                </p>
              </div>
              <div className="rounded-lg border border-[#a5b4fc] bg-loop-card px-3.5 py-3">
                <p className="font-loop text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6366f1]">
                  Space complexity
                </p>
                <p className="mt-2 font-loop-mono text-[17px] font-bold leading-snug tracking-normal text-[#1e1b4b] break-words">
                  {spaceLabel}
                </p>
              </div>

              {(complexity?.editorialTime && complexity.editorialTime !== "—") ||
              (complexity?.editorialSpace && complexity.editorialSpace !== "—") ? (
                <p className="font-loop text-[11px] leading-4 text-[#64748b]">
                  Optimal (editorial): time{" "}
                  <span className="font-loop-mono font-semibold text-[#334155]">
                    {complexity?.editorialTime ?? "—"}
                  </span>
                  {" · "}
                  space{" "}
                  <span className="font-loop-mono font-semibold text-[#334155]">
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
          <div className="mx-6 mb-5 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-4 py-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="font-loop text-[12px] font-medium text-[#334155]">Runtime distribution</p>
              <p className="font-loop-mono text-[10px] uppercase tracking-[0.12em] text-[#94a3b8]">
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
                        allPassed ? "bg-[#34d399]" : "bg-[#fb7185]",
                      )}
                      style={{ height: `${Math.max(8, (b.count / maxBin) * 100)}%` }}
                    />
                  </div>
                  <span className="max-w-full truncate font-loop-mono text-[9px] text-[#94a3b8]">
                    {b.label.replace(" ms", "")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end border-t border-[#e2e8f0] bg-[#f8fafc] px-6 py-3">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="inline-flex h-9 items-center rounded-lg bg-[#0f172a] px-4 font-loop text-[13px] font-medium text-white hover:bg-black"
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
      ? "border-[#a7f3d0] bg-[#ecfdf5] text-[#047857]"
      : accent === "sky"
        ? "border-[#bae6fd] bg-[#f0f9ff] text-[#0369a1]"
        : "border-[#e2e8f0] bg-[#f8fafc] text-[#334155]";

  return (
    <div className={cn("rounded-xl border px-3.5 py-3", tone)}>
      <div className="flex items-center gap-1.5 opacity-80">
        {icon}
        <p className="font-loop text-[11px] font-medium uppercase tracking-[0.08em]">{label}</p>
      </div>
      <p className="mt-1.5 font-loop text-[22px] font-semibold tracking-[-0.03em] text-[#0f172a]">
        {value}
      </p>
      {rows.map((row) => (
        <p key={row} className="mt-0.5 font-loop text-[11px] leading-4 text-[#64748b]">
          {row}
        </p>
      ))}
    </div>
  );
}
