/** In-browser JS judge for Loop solve — LeetCode-style function tests. */

import { createSandboxWorker, type WorkerLike } from "@/lib/developer-pro/sandbox-worker";

export type SolveTestCase = {
  id: string;
  label: string;
  /** Arguments passed to the entry function */
  args: unknown[];
  expected: unknown;
  /** Shown in the UI as sample; hidden cases only run on Submit */
  hidden?: boolean;
};

export type CaseRunStatus = "pass" | "fail" | "error" | "timeout";

export type CaseRunResult = {
  id: string;
  label: string;
  status: CaseRunStatus;
  expected: unknown;
  actual?: unknown;
  error?: string;
  /** Captured print / console.log from the run */
  stdout?: string;
  /** Pure function wall time in ms (excludes worker/compile overhead). */
  ms: number;
  /** How many timed repeats produced `ms` (median). */
  repeats?: number;
  /** Rough input size used for empirical complexity (elements / chars). */
  inputSize?: number;
  /** Serialized args+return byte length (honest payload footprint). */
  payloadBytes?: number;
};

export type JudgeSummary = {
  results: CaseRunResult[];
  passed: number;
  total: number;
  allPassed: boolean;
  /** True when submit used multi-repeat median timing. */
  accurate?: boolean;
};

export type JudgeRunOpts = {
  timeoutMs?: number;
  /** Warmup calls (not timed) before measuring. */
  warmup?: number;
  /** Timed repeats; median is reported. Submit should use ≥5. */
  repeats?: number;
  /** Run in an isolated sandbox. Required for code other people may have written. */
  isolated?: boolean;
};

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b) return false;
  if (a === null || b === null) return a === b;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((v, i) => deepEqual(v, b[i]));
  }
  if (typeof a === "object" && typeof b === "object") {
    const ak = Object.keys(a as object).sort();
    const bk = Object.keys(b as object).sort();
    if (ak.length !== bk.length) return false;
    return ak.every(
      (k, i) => k === bk[i] && deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]),
    );
  }
  return false;
}

function formatValue(v: unknown): string {
  try {
    return JSON.stringify(v, null, 0) ?? String(v);
  } catch {
    return String(v);
  }
}

/** Structural size for empirical complexity (arrays/strings dominate). */
export function estimateInputSize(value: unknown): number {
  if (value == null) return 1;
  if (typeof value === "string") return Math.max(1, value.length);
  if (typeof value === "number" || typeof value === "boolean") return 1;
  if (Array.isArray(value)) {
    if (value.length === 0) return 1;
    // Prefer outer length for typical OA arrays; nest when outer is tiny
    if (value.length >= 4) return value.length;
    return value.reduce<number>((s, v) => s + estimateInputSize(v), 0);
  }
  if (typeof value === "object") {
    return Object.values(value as object).reduce<number>((s, v) => s + estimateInputSize(v), 0) || 1;
  }
  return 1;
}

export function estimateArgsSize(args: unknown[]): number {
  return Math.max(1, args.reduce<number>((s, a) => s + estimateInputSize(a), 0));
}

export function payloadByteLength(args: unknown[], result?: unknown): number {
  try {
    return new TextEncoder().encode(JSON.stringify({ args, result })).length;
  } catch {
    return 0;
  }
}

export { formatValue, deepEqual };

export function missingFnHint(entryFn: string, lang: "javascript" | "python"): string {
  if (lang === "python") {
    return [
      `Missing function \`${entryFn}\`.`,
      "This editor is a LeetCode-style judge — not a free console.",
      `Keep \`def ${entryFn}(...):\` from the starter, write your logic inside, and \`return\` the answer.`,
      "`print(...)` is fine for debugging; it shows under Stdout, but the judge grades the return value.",
    ].join("\n");
  }
  return [
    `Missing function \`${entryFn}\`.`,
    "This editor is a LeetCode-style judge — not a free console.",
    `Keep \`function ${entryFn}(...)\` from the starter, write your logic inside, and \`return\` the answer.`,
    "`console.log(...)` is fine for debugging; it shows under Stdout, but the judge grades the return value.",
  ].join("\n");
}

type WorkerOk = {
  ok: true;
  result: unknown;
  stdout: string;
  /** Pure function time in ms (may be fractional). */
  fnMs: number;
  samples: number[];
};
type WorkerErr = {
  ok: false;
  error: string;
  stdout?: string;
  missingFn?: boolean;
  fnMs?: number;
};
type WorkerMsg = WorkerOk | WorkerErr;

function median(nums: number[]): number {
  if (nums.length === 0) return 0;
  const a = [...nums].sort((x, y) => x - y);
  const mid = Math.floor(a.length / 2);
  return a.length % 2 ? a[mid]! : (a[mid - 1]! + a[mid]!) / 2;
}

/** The isolated worker is untrusted, so only well-formed fields come back out. */
function sanitizeWorkerMsg(raw: unknown): WorkerMsg | null {
  if (!raw || typeof raw !== "object") return null;
  const m = raw as Record<string, unknown>;
  const stdout = typeof m.stdout === "string" ? m.stdout.slice(0, 100_000) : "";
  const fnMs = typeof m.fnMs === "number" && Number.isFinite(m.fnMs) ? m.fnMs : 0;
  if (m.ok === true) {
    let result: unknown = m.result;
    try {
      const json = JSON.stringify(result);
      result = json === undefined ? undefined : JSON.parse(json);
    } catch {
      return { ok: false, error: "The returned value couldn't be read.", stdout };
    }
    return { ok: true, result, stdout, fnMs, samples: [] };
  }
  return {
    ok: false,
    error: typeof m.error === "string" ? m.error.slice(0, 5_000) : "Runtime error",
    stdout,
    missingFn: m.missingFn === true,
    fnMs,
  };
}

function makeWorker(isolated: boolean): WorkerLike {
  const src = `
self.onmessage = (e) => {
  const { code, entryFn, args, warmup, repeats } = e.data;
  const logs = [];
  const push = (parts) => {
    logs.push(parts.map((v) => {
      if (typeof v === "string") return v;
      try { return JSON.stringify(v); } catch { return String(v); }
    }).join(" "));
  };
  const fakeConsole = {
    log: (...a) => push(a),
    info: (...a) => push(a),
    warn: (...a) => push(a),
    error: (...a) => push(a),
    debug: (...a) => push(a),
  };
  try {
    const runner = new Function(
      "console",
      code +
        ";\\n" +
        "if (typeof " + entryFn + " !== 'function') {" +
        "  const err = new Error('MISSING_FN');" +
        "  throw err;" +
        "}" +
        "return " + entryFn + ";"
    );
    const fn = runner(fakeConsole);
    const warm = Math.max(0, warmup | 0);
    const reps = Math.max(1, repeats | 0);
    for (let i = 0; i < warm; i++) fn.apply(null, args);
    const samples = [];
    let result;
    for (let i = 0; i < reps; i++) {
      const t0 = performance.now();
      result = fn.apply(null, args);
      const t1 = performance.now();
      samples.push(t1 - t0);
    }
    samples.sort(function(a,b){ return a-b; });
    const mid = Math.floor(samples.length / 2);
    const fnMs = samples.length % 2
      ? samples[mid]
      : (samples[mid - 1] + samples[mid]) / 2;
    self.postMessage({ ok: true, result: result, stdout: logs.join("\\n"), fnMs: fnMs, samples: samples });
  } catch (err) {
    const message = err && typeof err === 'object' && 'message' in err ? String(err.message) : String(err);
    self.postMessage({
      ok: false,
      error: message,
      stdout: logs.join("\\n"),
      missingFn: message === "MISSING_FN",
      fnMs: 0,
    });
  }
};
`;
  if (isolated) return createSandboxWorker(src, { sanitize: sanitizeWorkerMsg });
  const blob = new Blob([src], { type: "application/javascript" });
  return new Worker(URL.createObjectURL(blob));
}

async function runOne(
  code: string,
  entryFn: string,
  args: unknown[],
  timeoutMs: number,
  warmup: number,
  repeats: number,
  isolated: boolean,
): Promise<
  | { ok: true; result: unknown; stdout: string; ms: number; samples: number[] }
  | {
      ok: false;
      error: string;
      stdout?: string;
      ms: number;
      timeout?: boolean;
      missingFn?: boolean;
    }
> {
  const worker = makeWorker(isolated);
  try {
    const outcome = await new Promise<WorkerMsg & { timeout?: boolean }>((resolve) => {
      const timer = setTimeout(() => {
        worker.terminate();
        resolve({ ok: false, error: `Timed out after ${timeoutMs}ms`, timeout: true });
      }, timeoutMs);
      worker.onmessage = (ev: MessageEvent<WorkerMsg>) => {
        clearTimeout(timer);
        resolve(ev.data);
      };
      worker.onerror = (ev) => {
        clearTimeout(timer);
        resolve({ ok: false, error: ev.message || "Worker error" });
      };
      worker.postMessage({ code, entryFn, args, warmup, repeats });
    });
    if (outcome.ok) {
      return {
        ok: true,
        result: outcome.result,
        stdout: outcome.stdout,
        ms: outcome.fnMs,
        samples: outcome.samples,
      };
    }
    return {
      ok: false,
      error: outcome.error,
      stdout: "stdout" in outcome ? outcome.stdout : undefined,
      ms: outcome.fnMs ?? 0,
      timeout: "timeout" in outcome && outcome.timeout,
      missingFn: "missingFn" in outcome && outcome.missingFn,
    };
  } finally {
    worker.terminate();
  }
}

export async function runJsCases(
  code: string,
  entryFn: string,
  cases: SolveTestCase[],
  opts?: JudgeRunOpts,
): Promise<JudgeSummary> {
  const timeoutMs = opts?.timeoutMs ?? 2000;
  const warmup = opts?.warmup ?? 0;
  const repeats = opts?.repeats ?? 1;
  const results: CaseRunResult[] = [];

  for (const c of cases) {
    const run = await runOne(code, entryFn, c.args, timeoutMs, warmup, repeats, Boolean(opts?.isolated));
    const inputSize = estimateArgsSize(c.args);
    if (!run.ok) {
      results.push({
        id: c.id,
        label: c.label,
        status: run.timeout ? "timeout" : "error",
        expected: c.expected,
        error: run.missingFn ? missingFnHint(entryFn, "javascript") : run.error,
        stdout: run.stdout || undefined,
        ms: run.ms,
        repeats,
        inputSize,
        payloadBytes: payloadByteLength(c.args),
      });
      continue;
    }
    const pass = deepEqual(run.result, c.expected);
    results.push({
      id: c.id,
      label: c.label,
      status: pass ? "pass" : "fail",
      expected: c.expected,
      actual: run.result,
      stdout: run.stdout || undefined,
      ms: run.ms,
      repeats,
      inputSize,
      payloadBytes: payloadByteLength(c.args, run.result),
    });
  }

  const passed = results.filter((r) => r.status === "pass").length;
  return {
    results,
    passed,
    total: results.length,
    allPassed: passed === results.length && results.length > 0,
    accurate: repeats > 1,
  };
}
