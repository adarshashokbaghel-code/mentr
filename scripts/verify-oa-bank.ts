import { EDITORIAL_PROBLEMS } from "../src/lib/developer-pro/editorials";
import { SHEET_COMPANIES, SHEET_PROBLEMS } from "../src/lib/developer-pro/sheet";
import { OA_ENGINES } from "../src/lib/developer-pro/oa-bank/engines";
import { OA_HARD_ENGINES } from "../src/lib/developer-pro/oa-bank/engines-hard";
import { OA_SHEET_TOTAL } from "../src/lib/developer-pro/oa-bank/companies";

function runJs(src: string, entry: string, args: unknown[]) {
  const fn = new Function(`${src}\nreturn ${entry};`)() as (...a: unknown[]) => unknown;
  return fn(...args);
}

const slugs = new Set<string>();
let failed = 0;

if (SHEET_PROBLEMS.length !== OA_SHEET_TOTAL) {
  console.error(`Expected ${OA_SHEET_TOTAL} sheet problems, got`, SHEET_PROBLEMS.length);
  failed++;
}
if (EDITORIAL_PROBLEMS.length !== OA_SHEET_TOTAL) {
  console.error(`Expected ${OA_SHEET_TOTAL} editorials, got`, EDITORIAL_PROBLEMS.length);
  failed++;
}

const hardSheet = SHEET_PROBLEMS.filter((p) => p.slug.includes("-hard-"));
if (hardSheet.length !== 200) {
  console.error("Expected 200 hard-wave sheet problems, got", hardSheet.length);
  failed++;
}
for (const p of hardSheet) {
  if (p.difficulty !== "Hard") {
    console.error("Hard wave difficulty", p.slug, p.difficulty);
    failed++;
  }
  if (!p.title.includes(" OA ")) {
    console.error("Hard wave SEO title", p.slug, p.title);
    failed++;
  }
}

for (const p of SHEET_PROBLEMS) {
  if (slugs.has(p.slug) && p.slug !== "find-valid-sizes") {
    console.error("Duplicate slug", p.slug);
    failed++;
  }
  slugs.add(p.slug);
  if (!SHEET_COMPANIES.some((c) => c.id === p.companyId)) {
    console.error("Unknown company", p.companyId, p.slug);
    failed++;
  }
  if (!p.tags.length) {
    console.error("Missing tags", p.slug);
    failed++;
  }
}

for (const problem of EDITORIAL_PROBLEMS.filter((p) => p.sourceNote?.includes("original Loop practice"))) {
  if (!slugs.has(problem.slug)) {
    console.error("Editorial missing from sheet", problem.slug);
    failed++;
  }
  if (problem.approaches.length < 2) {
    console.error("Need brute+optimal", problem.slug);
    failed++;
  }
  const optJs = problem.approaches[1].code.javascript.map((l) => l.code).join("\n");
  for (const tc of problem.testCases) {
    try {
      const actual = runJs(optJs, problem.entryFn, tc.args);
      const ok = JSON.stringify(actual) === JSON.stringify(tc.expected);
      if (!ok) {
        console.error("Mismatch", problem.slug, tc.label, actual, tc.expected);
        failed++;
      }
    } catch (err) {
      console.error("Runtime", problem.slug, tc.label, err);
      failed++;
    }
  }
}

console.log({
  sheet: SHEET_PROBLEMS.length,
  editorials: EDITORIAL_PROBLEMS.length,
  companies: SHEET_COMPANIES.length,
  engines: OA_ENGINES.length,
  hardEngines: OA_HARD_ENGINES.length,
  hard: hardSheet.length,
  failed,
});
if (failed) process.exit(1);
