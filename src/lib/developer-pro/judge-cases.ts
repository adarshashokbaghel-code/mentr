/** Run vs Submit case selection + measured performance analytics. */

import type { CaseRunResult } from "@/lib/developer-pro/js-runner";

export const RUN_CASE_LIMIT = 2;
export const MIN_SUBMIT_CASES = 5;

/** Submit: warmup + median of repeats (slower, accurate). */
export const SUBMIT_WARMUP = 2;
export const SUBMIT_REPEATS = 7;

/** Run: single timed call (fast feedback). */
export const RUN_WARMUP = 0;
export const RUN_REPEATS = 1;

export function selectRunCases<T extends { hidden?: boolean }>(
  cases: T[],
  limit = RUN_CASE_LIMIT,
): T[] {
  return cases.filter((c) => !c.hidden).slice(0, limit);
}

export function selectSubmitCases<T>(cases: T[]): T[] {
  return cases.slice();
}

export function formatMs(ms: number): string {
  if (!Number.isFinite(ms)) return "—";
  if (ms < 0.01) return "<0.01 ms";
  if (ms < 1) return `${ms.toFixed(3)} ms`;
  if (ms < 10) return `${ms.toFixed(2)} ms`;
  return `${Math.round(ms * 10) / 10} ms`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function runtimeStats(results: CaseRunResult[]): {
  totalMs: number;
  avgMs: number;
  medianMs: number;
  maxMs: number;
  minMs: number;
} {
  const times = results.map((r) => r.ms).filter((n) => Number.isFinite(n));
  if (times.length === 0) {
    return { totalMs: 0, avgMs: 0, medianMs: 0, maxMs: 0, minMs: 0 };
  }
  const sorted = [...times].sort((a, b) => a - b);
  const totalMs = times.reduce((s, n) => s + n, 0);
  const mid = Math.floor(sorted.length / 2);
  const medianMs =
    sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
  return {
    totalMs,
    avgMs: totalMs / times.length,
    medianMs,
    maxMs: sorted[sorted.length - 1]!,
    minMs: sorted[0]!,
  };
}

export function payloadStats(results: CaseRunResult[]): {
  totalBytes: number;
  maxBytes: number;
} {
  const sizes = results.map((r) => r.payloadBytes ?? 0);
  return {
    totalBytes: sizes.reduce((s, n) => s + n, 0),
    maxBytes: sizes.length ? Math.max(...sizes) : 0,
  };
}

/** Histogram bins from actual per-case runtimes (for the chart). */
export function runtimeHistogram(
  results: CaseRunResult[],
  binCount = 8,
): { label: string; count: number; msFrom: number; msTo: number }[] {
  const times = results.map((r) => r.ms).filter((n) => Number.isFinite(n) && n >= 0);
  if (times.length === 0) return [];
  const min = Math.min(...times);
  const max = Math.max(...times);
  if (max - min < 1e-9) {
    return [{ label: formatMs(min), count: times.length, msFrom: min, msTo: max }];
  }
  const bins = Array.from({ length: binCount }, (_, i) => ({
    label: "",
    count: 0,
    msFrom: min + ((max - min) * i) / binCount,
    msTo: min + ((max - min) * (i + 1)) / binCount,
  }));
  for (const t of times) {
    let idx = Math.floor(((t - min) / (max - min)) * binCount);
    if (idx >= binCount) idx = binCount - 1;
    if (idx < 0) idx = 0;
    bins[idx]!.count += 1;
  }
  return bins.map((b) => ({
    ...b,
    label: formatMs((b.msFrom + b.msTo) / 2),
  }));
}

type ComplexityModel = {
  id: string;
  label: string;
  f: (n: number) => number;
};

const MODELS: ComplexityModel[] = [
  { id: "1", label: "O(1)", f: () => 1 },
  { id: "logn", label: "O(log n)", f: (n) => Math.log2(Math.max(n, 2)) },
  { id: "n", label: "O(n)", f: (n) => n },
  { id: "nlogn", label: "O(n log n)", f: (n) => n * Math.log2(Math.max(n, 2)) },
  { id: "n2", label: "O(n²)", f: (n) => n * n },
  { id: "n3", label: "O(n³)", f: (n) => n * n * n },
];

/**
 * Fit measured (inputSize, ms) points to classic complexity classes.
 * Returns null when sizes don't vary enough — never invents a class.
 */
export function estimateComplexityFromRuns(results: CaseRunResult[]): {
  label: string;
  r2: number;
  note: string;
} | null {
  const points = results
    .filter((r) => r.status === "pass" && (r.inputSize ?? 0) > 0 && Number.isFinite(r.ms))
    .map((r) => ({ n: r.inputSize!, t: Math.max(r.ms, 1e-9) }));

  if (points.length < 3) {
    return null;
  }

  const sizes = points.map((p) => p.n);
  const sizeSpan = Math.max(...sizes) / Math.max(1, Math.min(...sizes));
  if (sizeSpan < 1.8) {
    return {
      label: "inconclusive",
      r2: 0,
      note: "Testcase sizes are too similar to estimate asymptotic class from timing alone.",
    };
  }

  let best: { label: string; r2: number } | null = null;
  for (const model of MODELS) {
    const xs = points.map((p) => model.f(p.n));
    const ys = points.map((p) => p.t);
    const r2 = rSquaredLinearThroughOrigin(xs, ys);
    if (!best || r2 > best.r2) best = { label: model.label, r2 };
  }

  if (!best || best.r2 < 0.55) {
    return {
      label: "inconclusive",
      r2: best?.r2 ?? 0,
      note: "Timed runs did not fit a simple class well (noise or mixed patterns).",
    };
  }

  return {
    label: best.label,
    r2: best.r2,
    note: `Fit from ${points.length} timed cases · R²=${best.r2.toFixed(2)} (empirical, not a proof).`,
  };
}

/** Least-squares y ≈ a·x through origin; return R². */
function rSquaredLinearThroughOrigin(xs: number[], ys: number[]): number {
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  let sy = 0;
  const n = xs.length;
  for (let i = 0; i < n; i++) {
    const x = xs[i]!;
    const y = ys[i]!;
    sxx += x * x;
    sxy += x * y;
    sy += y;
    syy += y * y;
  }
  if (sxx < 1e-18) return 0;
  const a = sxy / sxx;
  const yMean = sy / n;
  let ssTot = 0;
  let ssRes = 0;
  for (let i = 0; i < n; i++) {
    const pred = a * xs[i]!;
    ssRes += (ys[i]! - pred) ** 2;
    ssTot += (ys[i]! - yMean) ** 2;
  }
  if (ssTot < 1e-18) return 1;
  return Math.max(0, 1 - ssRes / ssTot);
}
