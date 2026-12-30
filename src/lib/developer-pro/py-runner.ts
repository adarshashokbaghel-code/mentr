/** Python judge for Loop solve — reuses the shared Pyodide engine. */

import {
  deepEqual,
  estimateArgsSize,
  missingFnHint,
  payloadByteLength,
  type CaseRunResult,
  type JudgeRunOpts,
  type JudgeSummary,
  type SolveTestCase,
} from "@/lib/developer-pro/js-runner";
import { getIsolatedPythonEngine } from "@/lib/developer-pro/isolated-python";
import { getPythonEngine } from "@/lib/python/engine";

const RESULT_MARK = "__LOOP_RESULT__=";
const MS_MARK = "__LOOP_MS__=";
const SAMPLES_MARK = "__LOOP_SAMPLES__=";

function wrapPythonCall(
  userCode: string,
  entryFn: string,
  args: unknown[],
  warmup: number,
  repeats: number,
): string {
  const payload = JSON.stringify(args);
  return `${userCode}

import json as __loop_json
import time as __loop_time
__loop_args = __loop_json.loads(${JSON.stringify(payload)})
if "${entryFn}" not in globals() or not callable(globals()["${entryFn}"]):
    raise NameError("MISSING_FN")
__loop_fn = globals()["${entryFn}"]
for __loop_i in range(${Math.max(0, warmup)}):
    __loop_fn(*__loop_args)
__loop_samples = []
__loop_out = None
for __loop_i in range(${Math.max(1, repeats)}):
    __loop_t0 = __loop_time.perf_counter()
    __loop_out = __loop_fn(*__loop_args)
    __loop_t1 = __loop_time.perf_counter()
    __loop_samples.append((__loop_t1 - __loop_t0) * 1000.0)
__loop_samples.sort()
__loop_mid = len(__loop_samples) // 2
if len(__loop_samples) % 2:
    __loop_ms = __loop_samples[__loop_mid]
else:
    __loop_ms = (__loop_samples[__loop_mid - 1] + __loop_samples[__loop_mid]) / 2.0
print("${SAMPLES_MARK}" + __loop_json.dumps(__loop_samples))
print("${MS_MARK}" + str(__loop_ms))
print("${RESULT_MARK}" + __loop_json.dumps(__loop_out))
`;
}

function splitStdout(stdout: string): {
  user: string;
  result: unknown | undefined;
  ms: number | undefined;
} {
  const lines = stdout.split("\n");
  const userLines: string[] = [];
  let result: unknown | undefined;
  let ms: number | undefined;
  for (const raw of lines) {
    const line = raw.trimEnd();
    const trimmed = line.trim();
    if (trimmed.startsWith(RESULT_MARK)) {
      try {
        result = JSON.parse(trimmed.slice(RESULT_MARK.length));
      } catch {
        result = undefined;
      }
      continue;
    }
    if (trimmed.startsWith(MS_MARK)) {
      const n = Number(trimmed.slice(MS_MARK.length));
      if (Number.isFinite(n)) ms = n;
      continue;
    }
    if (trimmed.startsWith(SAMPLES_MARK)) {
      continue;
    }
    if (line.length) userLines.push(line);
  }
  return { user: userLines.join("\n"), result, ms };
}

export async function runPyCases(
  code: string,
  entryFn: string,
  cases: SolveTestCase[],
  opts?: JudgeRunOpts,
): Promise<JudgeSummary> {
  const timeoutMs = opts?.timeoutMs ?? 8000;
  const warmup = opts?.warmup ?? 0;
  const repeats = opts?.repeats ?? 1;
  const engine = opts?.isolated ? getIsolatedPythonEngine() : getPythonEngine();
  await engine.preload();

  const results: CaseRunResult[] = [];

  for (const c of cases) {
    const wrapped = wrapPythonCall(code, entryFn, c.args, warmup, repeats);
    const wall0 = performance.now();
    const run = await engine.run(wrapped, { timeoutMs, filename: "solution.py" });
    const wallMs = performance.now() - wall0;
    const { user: stdout, result, ms: fnMs } = splitStdout(run.stdout);
    const ms = fnMs ?? wallMs;
    const inputSize = estimateArgsSize(c.args);

    if (run.status === "timeout") {
      results.push({
        id: c.id,
        label: c.label,
        status: "timeout",
        expected: c.expected,
        error: run.error?.message ?? `Timed out after ${timeoutMs}ms`,
        stdout: stdout || undefined,
        ms,
        repeats,
        inputSize,
        payloadBytes: payloadByteLength(c.args),
      });
      continue;
    }

    if (!run.ok) {
      const missing = run.error?.message?.includes("MISSING_FN");
      results.push({
        id: c.id,
        label: c.label,
        status: "error",
        expected: c.expected,
        error: missing
          ? missingFnHint(entryFn, "python")
          : run.error?.hint
            ? `${run.error.type}: ${run.error.message}\n${run.error.hint}`
            : run.error
              ? `${run.error.type}: ${run.error.message}`
              : "Runtime error",
        stdout: stdout || undefined,
        ms,
        repeats,
        inputSize,
        payloadBytes: payloadByteLength(c.args),
      });
      continue;
    }

    if (result === undefined) {
      results.push({
        id: c.id,
        label: c.label,
        status: "error",
        expected: c.expected,
        error:
          "No return value captured — make sure your function returns a value (not only print).",
        stdout: stdout || undefined,
        ms,
        repeats,
        inputSize,
        payloadBytes: payloadByteLength(c.args),
      });
      continue;
    }

    const pass = deepEqual(result, c.expected);
    results.push({
      id: c.id,
      label: c.label,
      status: pass ? "pass" : "fail",
      expected: c.expected,
      actual: result,
      stdout: stdout || undefined,
      ms,
      repeats,
      inputSize,
      payloadBytes: payloadByteLength(c.args, result),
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
