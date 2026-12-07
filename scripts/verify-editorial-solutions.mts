/**
 * Cross-check every editorial brute + optimal JS solution against all test cases.
 * Also verifies approach badges/ids resolve distinctly to Brute vs Optimal.
 *
 *   npx tsx scripts/verify-editorial-solutions.mts
 */
import { EDITORIAL_PROBLEMS } from "../src/lib/developer-pro/editorials";
import { deepEqual } from "../src/lib/developer-pro/js-runner";

function pick(problem: (typeof EDITORIAL_PROBLEMS)[number], kind: "brute" | "optimal") {
  const approaches = problem.approaches;
  return kind === "brute"
    ? (approaches.find(
        (x) => /brute/i.test(x.badge) || /brute/i.test(x.id) || /brute/i.test(x.title),
      ) ?? approaches[0])
    : (approaches.find(
        (x) => /opt/i.test(x.badge) || /opt/i.test(x.id) || /optimal/i.test(x.title),
      ) ?? approaches[approaches.length - 1]);
}

function codeOf(approach: ReturnType<typeof pick>) {
  return (approach?.code?.javascript ?? []).map((l) => l.code).join("\n");
}

function runFn(code: string, entryFn: string, args: unknown[]) {
  const runner = new Function(
    "console",
    `${code};\nif (typeof ${entryFn} !== "function") throw new Error("MISSING_FN");\nreturn ${entryFn};`,
  );
  const fn = runner(console) as (...a: unknown[]) => unknown;
  return fn(...args);
}

const fails: string[] = [];
const badgeIssues: string[] = [];

for (const p of EDITORIAL_PROBLEMS) {
  const brute = pick(p, "brute");
  const opt = pick(p, "optimal");
  if (!brute || !/brute/i.test(`${brute.badge}${brute.id}${brute.title}`)) {
    badgeIssues.push(`${p.slug}: brute weak badge=${brute?.badge} id=${brute?.id}`);
  }
  if (!opt || !/(opt|optimal)/i.test(`${opt.badge} ${opt.id} ${opt.title}`)) {
    badgeIssues.push(`${p.slug}: optimal weak badge=${opt?.badge} id=${opt?.id}`);
  }
  if (brute && opt && brute === opt) {
    badgeIssues.push(`${p.slug}: SAME approach for brute+opt`);
  }

  for (const [kind, ap] of [
    ["brute", brute],
    ["optimal", opt],
  ] as const) {
    const code = codeOf(ap);
    if (!code.trim()) {
      fails.push(`${p.slug} ${kind}: empty JS`);
      continue;
    }
    let passed = 0;
    const bad: string[] = [];
    for (const c of p.testCases) {
      try {
        const actual = runFn(code, p.entryFn, c.args);
        if (deepEqual(actual, c.expected)) passed++;
        else {
          bad.push(
            `${c.id}: got=${JSON.stringify(actual)} want=${JSON.stringify(c.expected)}`,
          );
        }
      } catch (e) {
        bad.push(`${c.id}: ERR ${e instanceof Error ? e.message : String(e)}`);
      }
    }
    if (bad.length) {
      fails.push(`${p.slug} ${kind}: ${passed}/${p.testCases.length}\n  ${bad.join("\n  ")}`);
    } else {
      console.log(`OK  ${p.slug.padEnd(36)} ${kind.padEnd(8)} ${passed}/${p.testCases.length}`);
    }
  }
}

console.log("\n=== BADGES ===");
console.log(badgeIssues.length ? badgeIssues.join("\n") : "all ok");
console.log("\n=== FAILS ===");
console.log(fails.length ? fails.join("\n") : "all ok");
console.log(
  `\ndone problems=${EDITORIAL_PROBLEMS.length} fails=${fails.length} badges=${badgeIssues.length}`,
);
if (fails.length || badgeIssues.length) process.exit(1);
