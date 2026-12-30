/**
 * Time/space Big-O for submit UI.
 *
 * Primary (your code): open-source analyzers
 *   JS → worstcase (https://github.com/henryhale/worstcase)
 *   Py → asymptote (https://github.com/MenokoOG/asymptote)
 *
 * Secondary: editorial optimal `timeComplexity` / `spaceComplexity`.
 */

import type { EditorialProblem } from "@/lib/developer-pro/editorials";
import { analyzeComplexity as worstcaseAnalyze } from "worstcase";
import { getPythonEngine, type PythonEngine } from "@/lib/python/engine";

export type ComplexityReport = {
  /** Primary card — your submitted code (AST estimate). */
  time: string;
  space: string;
  /** Same as primary when analyzer succeeded. */
  analyzedTime: string;
  analyzedSpace: string;
  engine: "worstcase" | "asymptote" | "editorial";
  confidence: number | null;
  evidence: string[];
  unknowns: string[];
  error?: string;
  editorialTime?: string;
  editorialSpace?: string;
  editorialRaw?: string;
};

/** Extract every balanced `O(...)` including nested parentheses. */
export function extractBigOExpressions(text: string): string[] {
  const out: string[] = [];
  for (let i = 0; i < text.length; i++) {
    if (text[i] !== "O" && text[i] !== "o") continue;
    if (text[i + 1] !== "(") continue;
    // word-ish boundary before O
    if (i > 0 && /[A-Za-z0-9_]/.test(text[i - 1]!)) continue;
    let depth = 0;
    let j = i + 1;
    for (; j < text.length; j++) {
      const ch = text[j]!;
      if (ch === "(") depth++;
      else if (ch === ")") {
        depth--;
        if (depth === 0) {
          out.push(text.slice(i, j + 1));
          i = j;
          break;
        }
      }
    }
  }
  return out;
}

export function normalizeBigO(label: unknown): string {
  if (label == null) return "—";
  let s = String(label).trim();
  if (!s) return "—";
  if (/^\d+(\.\d+)?$/.test(s)) return "—";
  // Collapse whitespace inside for display stability
  s = s.replace(/\s+/g, " ");
  return s;
}

export function parseEditorialComplexity(raw: string | undefined): {
  time: string;
  space: string;
  raw: string;
} {
  const text = (raw ?? "").trim();
  if (!text) return { time: "—", space: "—", raw: "" };

  const all = extractBigOExpressions(text);
  let time = "—";
  let space = "—";

  // Prefer O(...) that sits near the word "time" / "space"
  const lower = text.toLowerCase();
  for (const expr of all) {
    const idx = text.indexOf(expr);
    if (idx < 0) continue;
    const after = lower.slice(idx + expr.length, idx + expr.length + 24);
    const before = lower.slice(Math.max(0, idx - 24), idx);
    if (/\btime\b/.test(after) || /\btime\b/.test(before)) {
      if (time === "—") time = expr;
    }
    if (/\bspace\b/.test(after) || /\baux/.test(after) || /\bspace\b/.test(before) || /\bmemory\b/.test(before)) {
      if (space === "—") space = expr;
    }
  }

  if (time === "—" && all[0]) time = all[0]!;
  if (space === "—" && all[1]) space = all[1]!;
  // Common case: only time given — default aux space to O(1) unless graph/DSU cues
  if (space === "—") {
    if (/\bdsu\b|union.?find|parent\[|adjacency|graph/i.test(text)) space = "O(N)";
    else space = "O(1)";
  }

  return {
    time: normalizeBigO(time),
    space: normalizeBigO(space),
    raw: text,
  };
}

export function editorialComplexity(problem: EditorialProblem): {
  time: string;
  space: string;
  raw: string;
} {
  const opt =
    problem.approaches.find(
      (a) =>
        /opt/i.test(a.badge) ||
        a.id === "optimal" ||
        /optimal/i.test(a.title),
    ) ?? problem.approaches[problem.approaches.length - 1];

  if (opt?.timeComplexity || opt?.spaceComplexity) {
    const parsed = parseEditorialComplexity(opt.complexity);
    return {
      time: normalizeBigO(opt.timeComplexity ?? parsed.time),
      space: normalizeBigO(opt.spaceComplexity ?? parsed.space),
      raw: opt.complexity ?? "",
    };
  }
  return parseEditorialComplexity(opt?.complexity);
}

/**
 * Detect amortized two-pointer / segment scans: `while (i < n) { …; i = j; }`.
 * worstcase multiplies nested loops; these are O(n) in aggregate.
 */
function jsAmortizedPartition(code: string): boolean {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { parse } = require("@babel/parser") as typeof import("@babel/parser");
    const ast = parse(code, {
      sourceType: "script",
      plugins: ["typescript", "jsx"],
    });

    type N = {
      type: string;
      body?: N | N[];
      test?: N;
      left?: N;
      name?: string;
      operator?: string;
      expression?: N;
      right?: N;
      consequent?: N;
      alternate?: N | null;
      statements?: N[];
    };

    const stmtsOf = (node: N | N[] | null | undefined): N[] => {
      if (!node) return [];
      if (Array.isArray(node)) return node;
      if (node.type === "BlockStatement" && Array.isArray(node.body)) return node.body as N[];
      if (node.body) return stmtsOf(node.body as N | N[]);
      return [node];
    };

    const assignsJump = (stmts: N[], target: string): boolean => {
      for (const s of stmts) {
        if (
          s.type === "ExpressionStatement" &&
          s.expression?.type === "AssignmentExpression" &&
          s.expression.operator === "=" &&
          s.expression.left?.type === "Identifier" &&
          s.expression.left.name === target &&
          (s.expression as N & { right?: N }).right?.type === "Identifier"
        ) {
          return true;
        }
        if (s.type === "IfStatement") {
          if (
            assignsJump(stmtsOf(s.consequent), target) ||
            assignsJump(stmtsOf(s.alternate ?? undefined), target)
          ) {
            return true;
          }
        }
      }
      return false;
    };

    const hasNestedLoop = (stmts: N[]): boolean =>
      stmts.some(
        (s) =>
          s.type === "WhileStatement" ||
          s.type === "ForStatement" ||
          s.type === "DoWhileStatement",
      );

    const walk = (node: N | N[] | undefined): boolean => {
      if (!node) return false;
      if (Array.isArray(node)) return node.some(walk);
      if (node.type === "WhileStatement") {
        const test = node.test as (N & { operator?: string; left?: N }) | undefined;
        const outer =
          test?.type === "BinaryExpression" &&
          (test.operator === "<" || test.operator === "<=") &&
          test.left?.type === "Identifier"
            ? test.left.name
            : null;
        const body = stmtsOf(node.body as N);
        if (outer && hasNestedLoop(body) && assignsJump(body, outer)) return true;
      }
      for (const key of Object.keys(node)) {
        if (key === "loc" || key === "start" || key === "end") continue;
        const v = (node as Record<string, unknown>)[key];
        if (v && typeof v === "object" && walk(v as N | N[])) return true;
      }
      return false;
    };

    return walk(ast.program as unknown as N);
  } catch {
    return false;
  }
}

export function analyzeJsComplexity(code: string): {
  time: string;
  space: string;
  engine: "worstcase";
  confidence: number | null;
  evidence: string[];
  unknowns: string[];
  error?: string;
} {
  try {
    const analysis = worstcaseAnalyze(code, { clean: true });
    let time = normalizeBigO(analysis.overall?.time) || "—";
    const space = normalizeBigO(analysis.overall?.space) || "—";
    const evidence = (analysis.results ?? []).slice(0, 6).map(
      (r) =>
        `${r.type} @ ${r.location}: ${normalizeBigO(r.time)} / ${normalizeBigO(r.space)}`,
    );
    // Correct nested-loop overcount for i=j partition / two-pointer scans
    if (jsAmortizedPartition(code) && /^O\(n(\^2|²)\)$/i.test(time.replace(/\s/g, ""))) {
      time = "O(n)";
      evidence.unshift("amortized two-pointer / partition scan → O(n)");
    }
    return {
      time,
      space,
      engine: "worstcase",
      confidence: null,
      evidence,
      unknowns: ["Static AST via worstcase — unknown callees may be under-counted."],
    };
  } catch (err) {
    return {
      time: "—",
      space: "—",
      engine: "worstcase",
      confidence: 0,
      evidence: [],
      unknowns: [],
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

let asymptoteSourceCache: string | null = null;

async function loadAsymptoteSource(): Promise<string> {
  if (asymptoteSourceCache) return asymptoteSourceCache;
  const res = await fetch(`/loop/asymptote.py?v=amortized-1`);
  if (!res.ok) throw new Error(`Failed to load asymptote.py (${res.status})`);
  // Pyodide exec uses __name__ == "__main__", which would hit asymptote's CLI
  // and SystemExit before our analyze_source call — strip that entrypoint.
  const raw = await res.text();
  asymptoteSourceCache = raw.replace(
    /\nif\s+__name__\s*==\s*["']__main__["']\s*:\s*\n\s*raise\s+SystemExit\(\s*main\(\s*\)\s*\)\s*$/m,
    "\n",
  );
  return asymptoteSourceCache;
}

export async function analyzePyComplexity(
  code: string,
  entryFn?: string,
  runtime?: PythonEngine,
): Promise<{
  time: string;
  space: string;
  engine: "asymptote";
  confidence: number | null;
  evidence: string[];
  unknowns: string[];
  error?: string;
}> {
  try {
    const asymptote = await loadAsymptoteSource();
    const engine = runtime ?? getPythonEngine();
    await engine.preload();

    const wrapped = `
${asymptote}

import json as __loop_json
__loop_user = ${JSON.stringify(code)}
__loop_reports = analyze_source(__loop_user, "<solution>")
__loop_pick = None
__loop_entry = ${JSON.stringify(entryFn ?? "")}
if __loop_entry:
    for __r in __loop_reports:
        if __r.name == __loop_entry or __r.name.endswith("." + __loop_entry):
            __loop_pick = __r
            break
if __loop_pick is None and __loop_reports:
    __loop_pick = max(__loop_reports, key=lambda r: (0 if r.name.startswith("_") else 1, -r.line))
__loop_out = __loop_pick.as_dict() if __loop_pick else {
    "name": "", "time": "O(1)", "space": "O(1)", "confidence": 0,
    "evidence": [], "unknowns": ["No function definition found."],
}
print("__ASYMPTOTE__=" + __loop_json.dumps(__loop_out))
`;

    const run = await engine.run(wrapped, { timeoutMs: 15000, filename: "asymptote_wrap.py" });
    const combinedOut = [
      run.stdout,
      ...run.output.filter((c) => c.stream === "stderr").map((c) => c.text),
    ].join("\n");
    if (!run.ok) {
      return {
        time: "—",
        space: "—",
        engine: "asymptote",
        confidence: 0,
        evidence: [],
        unknowns: [],
        error: run.error?.message ?? "Asymptote failed",
      };
    }

    const line = combinedOut
      .split("\n")
      .map((l) => l.trim())
      .find((l) => l.startsWith("__ASYMPTOTE__="));
    if (!line) {
      return {
        time: "—",
        space: "—",
        engine: "asymptote",
        confidence: 0,
        evidence: [],
        unknowns: [],
        error: "Asymptote produced no report",
      };
    }

    const raw = JSON.parse(line.slice("__ASYMPTOTE__=".length)) as {
      time?: string;
      space?: string;
      confidence?: number;
      evidence?: string[];
      unknowns?: string[];
    };

    return {
      time: normalizeBigO(raw.time),
      space: normalizeBigO(raw.space),
      engine: "asymptote",
      confidence: typeof raw.confidence === "number" ? raw.confidence : null,
      evidence: raw.evidence ?? [],
      unknowns: [
        ...(raw.unknowns ?? []),
        "Static AST via asymptote — exact complexity is undecidable.",
      ],
    };
  } catch (err) {
    return {
      time: "—",
      space: "—",
      engine: "asymptote",
      confidence: 0,
      evidence: [],
      unknowns: [],
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * Primary cards = your submitted code (AST). Editorial optimal is secondary.
 */
export async function analyzeSolutionComplexity(
  lang: "javascript" | "python",
  code: string,
  entryFn: string | undefined,
  problem: EditorialProblem,
  runtime?: PythonEngine,
): Promise<ComplexityReport> {
  const ed = editorialComplexity(problem);
  const analyzed =
    lang === "javascript"
      ? analyzeJsComplexity(code)
      : await analyzePyComplexity(code, entryFn, runtime);

  return {
    // Primary = what you wrote — never silently substitute editorial optimal
    time: analyzed.time,
    space: analyzed.space,
    analyzedTime: analyzed.time,
    analyzedSpace: analyzed.space,
    engine: analyzed.engine,
    confidence: analyzed.confidence,
    evidence: analyzed.evidence,
    unknowns: analyzed.unknowns,
    editorialTime: ed.time,
    editorialSpace: ed.space,
    editorialRaw: ed.raw,
    error: analyzed.error,
  };
}
