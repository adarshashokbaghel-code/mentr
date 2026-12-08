/** GreyOrange OA coding pack — from HackerRank GreyOrange campus sitting screenshots. */

import type {
  EditorialCodeLine,
  EditorialProblem,
} from "@/lib/developer-pro/editorials";

const SITTING = "GreyOrange Online Assessment";
const FORMAT =
  "GreyOrange HackerRank OA (mix of aptitude MCQs + coding). Loop pack focuses on the coding prompts from the sitting.";

/* ── Q1 Do They Belong? ── */
const BELONG_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def _cross(ax, ay, bx, by, cx, cy):", note: "2× signed parallelogram area." },
  { code: "    return (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)" },
  { code: "" },
  { code: "def _inside(px, py, x1, y1, x2, y2, x3, y3, area):", note: "Same-side barycentric via crosses." },
  { code: "    a1 = _cross(x1, y1, x2, y2, px, py)" },
  { code: "    a2 = _cross(x2, y2, x3, y3, px, py)" },
  { code: "    a3 = _cross(x3, y3, x1, y1, px, py)" },
  { code: "    if area > 0:", note: "CCW triangle — need all ≥ 0 (boundary OK)." },
  { code: "        return a1 >= 0 and a2 >= 0 and a3 >= 0" },
  { code: "    return a1 <= 0 and a2 <= 0 and a3 <= 0" },
  { code: "" },
  { code: "def points_belong(x1, y1, x2, y2, x3, y3, xp, yp, xq, yq):" },
  { code: "    area = _cross(x1, y1, x2, y2, x3, y3)" },
  { code: "    if area == 0: return 0", note: "Degenerate — colinear vertices." },
  { code: "    p = _inside(xp, yp, x1, y1, x2, y2, x3, y3, area)" },
  { code: "    q = _inside(xq, yq, x1, y1, x2, y2, x3, y3, area)" },
  { code: "    if p and not q: return 1" },
  { code: "    if q and not p: return 2" },
  { code: "    if p and q: return 3" },
  { code: "    return 4" },
];
const BELONG_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function cross(ax, ay, bx, by, cx, cy) {" },
  { code: "  return (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);" },
  { code: "}" },
  { code: "" },
  { code: "function inside(px, py, x1, y1, x2, y2, x3, y3, area) {" },
  { code: "  const a1 = cross(x1, y1, x2, y2, px, py);" },
  { code: "  const a2 = cross(x2, y2, x3, y3, px, py);" },
  { code: "  const a3 = cross(x3, y3, x1, y1, px, py);" },
  { code: "  if (area > 0) return a1 >= 0 && a2 >= 0 && a3 >= 0;" },
  { code: "  return a1 <= 0 && a2 <= 0 && a3 <= 0;" },
  { code: "}" },
  { code: "" },
  { code: "function pointsBelong(x1, y1, x2, y2, x3, y3, xp, yp, xq, yq) {" },
  { code: "  const area = cross(x1, y1, x2, y2, x3, y3);" },
  { code: "  if (area === 0) return 0;" },
  { code: "  const p = inside(xp, yp, x1, y1, x2, y2, x3, y3, area);" },
  { code: "  const q = inside(xq, yq, x1, y1, x2, y2, x3, y3, area);" },
  { code: "  if (p && !q) return 1;" },
  { code: "  if (q && !p) return 2;" },
  { code: "  if (p && q) return 3;" },
  { code: "  return 4;" },
  { code: "}" },
];
const BELONG_OPT_PY = BELONG_BRUTE_PY;
const BELONG_OPT_JS = BELONG_BRUTE_JS;

/* ── Q2 Job Execution ── */
const JOB_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def get_minimum_operations(execution_time, x, y):", note: "Simulate: always major the current max." },
  { code: "    jobs = list(execution_time)" },
  { code: "    ops = 0" },
  { code: "    while any(t > 0 for t in jobs):" },
  { code: "        i = max(range(len(jobs)), key=lambda k: jobs[k])" },
  { code: "        for k in range(len(jobs)):" },
  { code: "            jobs[k] -= x if k == i else y" },
  { code: "        ops += 1" },
  { code: "        if ops > 10**7: break", note: "Safety — real OA needs binary search." },
  { code: "    return ops" },
];
const JOB_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function getMinimumOperations(executionTime, x, y) {" },
  { code: "  const jobs = executionTime.slice();" },
  { code: "  let ops = 0;" },
  { code: "  while (jobs.some((t) => t > 0)) {" },
  { code: "    let i = 0;" },
  { code: "    for (let k = 1; k < jobs.length; k++) if (jobs[k] > jobs[i]) i = k;" },
  { code: "    for (let k = 0; k < jobs.length; k++) jobs[k] -= k === i ? x : y;" },
  { code: "    ops++;" },
  { code: "    if (ops > 1e7) break;" },
  { code: "  }" },
  { code: "  return ops;" },
  { code: "}" },
];
const JOB_OPT_PY: EditorialCodeLine[] = [
  { code: "def get_minimum_operations(execution_time, x, y):", note: "Binary search ops; greedy majors = ceil leftovers." },
  { code: "    if x == y:", note: "Every job shrinks by x each op." },
  { code: "        return (max(execution_time) + x - 1) // x" },
  { code: "    lo, hi = 0, max(execution_time)" },
  { code: "    while lo < hi:" },
  { code: "        mid = (lo + hi) // 2" },
  { code: "        base = mid * y", note: "Background from y each op." },
  { code: "        diff = x - y", note: "Extra from being major once." },
  { code: "        need = 0" },
  { code: "        for t in execution_time:" },
  { code: "            if t > base:" },
  { code: "                need += (t - base + diff - 1) // diff" },
  { code: "        if need <= mid: hi = mid" },
  { code: "        else: lo = mid + 1" },
  { code: "    return lo" },
];
const JOB_OPT_JS: EditorialCodeLine[] = [
  { code: "function getMinimumOperations(executionTime, x, y) {" },
  { code: "  if (x === y) return Math.ceil(Math.max(...executionTime) / x);" },
  { code: "  let lo = 0, hi = Math.max(...executionTime);" },
  { code: "  while (lo < hi) {" },
  { code: "    const mid = (lo + hi) >> 1;" },
  { code: "    const base = mid * y;" },
  { code: "    const diff = x - y;" },
  { code: "    let need = 0;" },
  { code: "    for (const t of executionTime) {" },
  { code: "      if (t > base) need += Math.ceil((t - base) / diff);" },
  { code: "    }" },
  { code: "    if (need <= mid) hi = mid;" },
  { code: "    else lo = mid + 1;" },
  { code: "  }" },
  { code: "  return lo;" },
  { code: "}" },
];

/* ── Q3 Magic Boxes ── */
const MAGIC_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def max_winning_ball(m, d):", note: "Try every subset product; start size = 1." },
  { code: "    n, best = len(m), -1" },
  { code: "    for mask in range(1 << n):" },
  { code: "        p = 1" },
  { code: "        for i in range(n):" },
  { code: "            if mask >> i & 1: p *= m[i]" },
  { code: "        if p % 10 == d: best = max(best, p)" },
  { code: "    return best", note: "−1 if no winning subset." },
];
const MAGIC_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function maxWinningBall(m, d) {" },
  { code: "  const n = m.length;" },
  { code: "  let best = -1;" },
  { code: "  for (let mask = 0; mask < 1 << n; mask++) {" },
  { code: "    let p = 1;" },
  { code: "    for (let i = 0; i < n; i++) if (mask >> i & 1) p *= m[i];" },
  { code: "    if (p % 10 === d) best = Math.max(best, p);" },
  { code: "  }" },
  { code: "  return best;" },
  { code: "}" },
];
const MAGIC_OPT_PY: EditorialCodeLine[] = [
  { code: "def max_winning_ball(m, d):", note: "DP on last digit — keep max product per residue." },
  { code: "    best = [-1] * 10" },
  { code: "    best[1] = 1", note: "Empty subset starts at size 1." },
  { code: "    for v in m:" },
  { code: "        nxt = best[:]" },
  { code: "        for dig in range(10):" },
  { code: "            if best[dig] < 0: continue" },
  { code: "            p = best[dig] * v" },
  { code: "            r = p % 10" },
  { code: "            nxt[r] = max(nxt[r], p)" },
  { code: "        best = nxt" },
  { code: "    return best[d]" },
];
const MAGIC_OPT_JS: EditorialCodeLine[] = [
  { code: "function maxWinningBall(m, d) {" },
  { code: "  let best = Array(10).fill(-1);" },
  { code: "  best[1] = 1;" },
  { code: "  for (const v of m) {" },
  { code: "    const nxt = best.slice();" },
  { code: "    for (let dig = 0; dig < 10; dig++) {" },
  { code: "      if (best[dig] < 0) continue;" },
  { code: "      const p = best[dig] * v;" },
  { code: "      const r = p % 10;" },
  { code: "      nxt[r] = Math.max(nxt[r], p);" },
  { code: "    }" },
  { code: "    best = nxt;" },
  { code: "  }" },
  { code: "  return best[d];" },
  { code: "}" },
];

/* ── Q4 Magical Binary ── */
const BIN_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def is_magical_binary(s):", note: "Direct constraint check (regex fill-in in OA)." },
  { code: "    if not s or s[0] != '1': return False" },
  { code: "    zeros = s.count('0')" },
  { code: "    return zeros >= 2 and zeros % 2 == 0" },
];
const BIN_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function isMagicalBinary(s) {" },
  { code: "  if (!s || s[0] !== '1') return false;" },
  { code: "  const zeros = [...s].filter((c) => c === '0').length;" },
  { code: "  return zeros >= 2 && zeros % 2 === 0;" },
  { code: "}" },
];
const BIN_OPT_PY: EditorialCodeLine[] = [
  { code: "import re" },
  { code: "" },
  { code: "def is_magical_binary(s):", note: "Same rules as the OA regex blank." },
  { code: "    return re.fullmatch(r'1(?:1*01*01*)+', s) is not None", note: "Start 1; groups of exactly two zeros." },
];
const BIN_OPT_JS: EditorialCodeLine[] = [
  { code: "function isMagicalBinary(s) {" },
  { code: "  // OA blank was a regex; Loop judges the boolean." },
  { code: "  return /^1(?:1*01*01*)+$/.test(s);" },
  { code: "}" },
];

export const GREYORANGE_PROBLEMS: EditorialProblem[] = [
  {
    slug: "points-belong",
    title: "Do They Belong?",
    companyId: "greyorange",
    company: "GreyOrange",
    role: "SDE / OA",
    place: "GreyOrange HackerRank OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Geometry", "Math"],
    pattern: "Triangle membership via cross products",
    sourceNote:
      "GreyOrange OA “Do They Belong?” (pointsBelong): classify p/q vs triangle abc — 0 invalid, 1 only p, 2 only q, 3 both, 4 neither. Example a(2,2) b(7,2) c(5,4) p(5,4) q(7,4) → 1.",
    description:
      "Given triangle vertices a,b,c and points p,q, return which of p and q lie on/inside the triangle (or 0 if the triangle is degenerate).",
    promise: "Zero area ⇒ 0. Else same-side cross tests; map (p?, q?) to codes 1–4.",
    background: [SITTING, FORMAT, "Classic computational-geometry membership with a coded return map."],
    statement: [
      "Three points a(x1,y1), b(x2,y2), c(x3,y3) form a valid triangle iff the triangle inequalities on side lengths hold (equivalently: nonzero area).",
      "A point belongs to the triangle if it lies on the boundary or in the interior.",
      "Return: 0 if abc is degenerate; 1 if only p belongs; 2 if only q belongs; 3 if both; 4 if neither.",
    ],
    plainTalk: [
      "Colinear vertices → always 0, even if p/q sit on the segment.",
      "Boundary counts as belonging — use non-strict same-side tests.",
    ],
    inputFormat: ["pointsBelong(x1,y1,x2,y2,x3,y3,xp,yp,xq,yq) / points_belong(...)"],
    outputFormat: ["Integer in {0,1,2,3,4}."],
    constraints: ["0 ≤ all coordinates ≤ 2000"],
    examples: [
      {
        title: "Sample 1",
        input: "a=(2,2), b=(7,2), c=(5,4), p=(5,4), q=(7,4)",
        output: "1",
        note: "Valid triangle; p is vertex c; q is outside.",
      },
      {
        title: "Sample 2",
        input: "a=(0,0), b=(2,0), c=(4,0), p=(2,0), q=(4,0)",
        output: "0",
        note: "Colinear — degenerate.",
      },
      {
        title: "Sample 3",
        input: "a=(0,0), b=(4,0), c=(0,4), p=(1,1), q=(1,2)",
        output: "3",
      },
    ],
    intuition: [
      "Signed area from cross product detects degeneracy.",
      "Point inside ⇔ same orientation vs every edge.",
    ],
    pictureCaption: "p on a vertex, q outside → code 1.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Side lengths + ray / barycentric floats",
        vibe: "Works but float epsilon bites on the OA.",
        whyTry: "Matches the written triangle inequalities.",
        steps: ["Check |ab|+|bc|>|ac| etc.", "Barycentric coords with floats."],
        worksWhen: "Tiny coords.",
        breaksWhen: "Boundary points near float noise.",
        complexity: "O(1) with awkward precision.",
        timeComplexity: "O(1)",
        spaceComplexity: "O(1)",
        complexityProblem: ["Float compare on boundaries fails custom tests."],
        code: { python: BELONG_BRUTE_PY, javascript: BELONG_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Integer cross products",
        vibe: "OA-safe membership.",
        whyTry: "No floats; boundary is ≥ / ≤.",
        steps: [
          "area = cross(a,b,c); if 0 → return 0.",
          "For each query point, three edge crosses must share area’s sign (zeros OK).",
          "Map boolean pair (p,q) → 1..4.",
        ],
        worksWhen: "Integer coordinates as in constraints.",
        breaksWhen: "Need strict interior — different problem.",
        complexity: "O(1).",
        timeComplexity: "O(1)",
        spaceComplexity: "O(1)",
        interviewFix: [
          "1 · Degenerate first.",
          "2 · Same-side tests include boundary.",
          "3 · Return map 1–4.",
        ],
        code: { python: BELONG_OPT_PY, javascript: BELONG_OPT_JS },
      },
    ],
    entryFn: "pointsBelong",
    entryFnPy: "points_belong",
    paramNames: ["x1", "y1", "x2", "y2", "x3", "y3", "xp", "yp", "xq", "yq"],
    starterCode: `/**
 * @param {number} x1
 * @param {number} y1
 * @param {number} x2
 * @param {number} y2
 * @param {number} x3
 * @param {number} y3
 * @param {number} xp
 * @param {number} yp
 * @param {number} xq
 * @param {number} yq
 * @return {number}
 */
function pointsBelong(x1, y1, x2, y2, x3, y3, xp, yp, xq, yq) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def points_belong(x1, y1, x2, y2, x3, y3, xp, yp, xq, yq):
    """0 invalid; 1 only p; 2 only q; 3 both; 4 neither."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [2, 2, 7, 2, 5, 4, 5, 4, 7, 4], expected: 1 },
      { id: "ex2", label: "Case 2", args: [0, 0, 2, 0, 4, 0, 2, 0, 4, 0], expected: 0 },
      { id: "ex3", label: "Case 3", args: [0, 0, 4, 0, 0, 4, 1, 1, 1, 2], expected: 3 },
      { id: "ex4", label: "Case 4", args: [0, 0, 4, 0, 0, 4, 5, 5, 6, 6], expected: 4 },
      { id: "ex5", label: "Case 5", args: [0, 0, 4, 0, 0, 4, 5, 5, 1, 1], expected: 2, hidden: true },
      { id: "ex6", label: "Case 6", args: [0, 0, 4, 0, 0, 4, 2, 0, 0, 2], expected: 3, hidden: true },
      { id: "ex7", label: "Case 7", args: [0, 0, 5, 0, 0, 5, 1, 1, 6, 6], expected: 1, hidden: true },
    ],
    hints: ["Cross product area == 0 ⇒ invalid.", "Boundary must count as inside."],
    pitfalls: ["Returning 4 on a colinear sample.", "Strict inequalities excluding vertices."],
    checklist: ["OCR example → 1.", "Colinear → 0.", "Both interior → 3."],
  },
  {
    slug: "job-execution",
    title: "Job Execution",
    companyId: "greyorange",
    company: "GreyOrange",
    role: "SDE / OA",
    place: "GreyOrange HackerRank OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Binary Search", "Greedy"],
    pattern: "Binary search on operations + major quota",
    sourceNote:
      "GreyOrange OA getMinimumOperations: each op pick one major (−x) and all others (−y), y < x. Sample [3,4,1,7,6], x=4, y=2 → 3; sample [3,3,6,3,9], x=3, y=2 → 3.",
    description:
      "Jobs run in parallel. Each operation executes one chosen job for x seconds and every other remaining job for y seconds (y ≤ x). Return the minimum operations to finish all jobs.",
    promise: "Search on ops mid; after mid·y background, each job needs ceil((t−mid·y)/(x−y)) majors; sum ≤ mid.",
    background: [SITTING, FORMAT, "Binary-search classic once you see the major-job budget."],
    statement: [
      "You have n jobs with executionTime[i].",
      "In one operation: choose one major job (−x); every other still-active job (−y). Jobs with remaining ≤ 0 leave the pool.",
      "Return the minimum number of operations to complete every job.",
    ],
    plainTalk: [
      "After k ops everyone got at least k·y. Majors buy extra (x−y) each time you pick that job.",
      "If x == y, answer is just ceil(max / x).",
    ],
    inputFormat: ["getMinimumOperations(executionTime, x, y) / get_minimum_operations(...)"],
    outputFormat: ["Integer — minimum operations."],
    constraints: ["1 ≤ n ≤ 10⁵", "1 ≤ executionTime[i] ≤ 10⁹", "1 ≤ y ≤ x ≤ 10⁹"],
    examples: [
      {
        title: "Sample 1",
        input: "executionTime = [3,4,1,7,6], x = 4, y = 2",
        output: "3",
      },
      {
        title: "Sample 2",
        input: "executionTime = [3,3,6,3,9], x = 3, y = 2",
        output: "3",
      },
      {
        title: "Sample 3",
        input: "executionTime = [10,10], x = 3, y = 3",
        output: "4",
        note: "x == y → ceil(10/3)=4.",
      },
    ],
    intuition: [
      "Feasibility of “≤ mid ops” is monotone → binary search.",
      "Count required major picks vs mid slots.",
    ],
    pictureCaption: "Always major the stubborn long job; y chips away at the rest.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Simulate always majoring the current max",
        vibe: "Correct on tiny arrays.",
        whyTry: "Matches the sample walkthrough.",
        steps: ["While any positive: major argmax, subtract x/y."],
        worksWhen: "n and times are tiny.",
        breaksWhen: "n = 1e5, times = 1e9.",
        complexity: "O(answer · n) — TLE.",
        timeComplexity: "O(answer · n)",
        spaceComplexity: "O(n)",
        complexityProblem: ["Answer can be huge when y is small."],
        code: { python: JOB_BRUTE_PY, javascript: JOB_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Binary search operations",
        vibe: "OA pass at 1e5.",
        whyTry: "Interviewers expect search + ceil formula.",
        steps: [
          "Special-case x == y.",
          "Search mid in [0, max(time)].",
          "need = Σ ceil((t − mid·y)/(x−y)) for t > mid·y; accept if need ≤ mid.",
        ],
        worksWhen: "y ≥ 1 as in constraints (upper bound max(time) works).",
        breaksWhen: "y = 0 with huge times — raise hi.",
        complexity: "O(n log MAX).",
        timeComplexity: "O(n log MAX)",
        spaceComplexity: "O(1)",
        interviewFix: [
          "1 · Monotone feasibility.",
          "2 · Background mid·y, extras via majors.",
          "3 · Check samples → 3.",
        ],
        code: { python: JOB_OPT_PY, javascript: JOB_OPT_JS },
      },
    ],
    entryFn: "getMinimumOperations",
    entryFnPy: "get_minimum_operations",
    paramNames: ["executionTime", "x", "y"],
    starterCode: `/**
 * @param {number[]} executionTime
 * @param {number} x
 * @param {number} y
 * @return {number}
 */
function getMinimumOperations(executionTime, x, y) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def get_minimum_operations(execution_time, x, y):
    """Min ops: major -x, others -y each round."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[3, 4, 1, 7, 6], 4, 2], expected: 3 },
      { id: "ex2", label: "Case 2", args: [[3, 3, 6, 3, 9], 3, 2], expected: 3 },
      { id: "ex3", label: "Case 3", args: [[10, 10], 3, 3], expected: 4 },
      { id: "ex4", label: "Case 4", args: [[5], 5, 1], expected: 1 },
      { id: "ex5", label: "Case 5", args: [[1, 1, 1], 2, 1], expected: 1, hidden: true },
      { id: "ex6", label: "Case 6", args: [[8, 8, 8, 8], 5, 2], expected: 4, hidden: true },
    ],
    hints: ["Binary search the answer.", "Handle x == y separately."],
    pitfalls: ["Off-by-one on ceil.", "Forgetting jobs already covered by mid·y."],
    checklist: ["[3,4,1,7,6]/4/2 → 3.", "x==y case.", "O(n log MAX)."],
  },
  {
    slug: "magic-boxes",
    title: "Magic Boxes",
    companyId: "greyorange",
    company: "GreyOrange",
    role: "SDE / OA",
    place: "GreyOrange HackerRank OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["DP", "Bitmask"],
    pattern: "Max product with last-digit constraint",
    sourceNote:
      "GreyOrange OA Magic Boxes (MCQ in sitting): start at 1, multiply by a subset of M (each box ≤ once); maximize size with last digit = d. Scenarios → 1144, 16, 1683.",
    description:
      "Start with ball size 1. Multiply by values from array m (each index at most once). Return the maximum achievable size whose last digit equals d, or -1 if impossible.",
    promise: "Subset products; keep max value per last digit (or 2ⁿ when n is tiny).",
    background: [SITTING, FORMAT, "Turned the MCQ into a coding drill with the same three fixtures."],
    statement: [
      "You have boxes with multipliers m[i]. Ball starts at size 1.",
      "Choose any subset of boxes; multiply the ball by each chosen multiplier once.",
      "You win if the final size’s last digit equals d. Return the maximum winning size, or -1 if you cannot win.",
    ],
    plainTalk: [
      "Empty subset leaves size 1 — wins when d = 1.",
      "n ≤ ~20 ⇒ bitmask; larger n ⇒ DP on last digit only if products fit (here n is OA-small).",
    ],
    inputFormat: ["maxWinningBall(m, d) / max_winning_ball(m, d)"],
    outputFormat: ["Integer — max winning size, or -1."],
    constraints: ["1 ≤ n ≤ 20", "1 ≤ m[i] ≤ 20", "0 ≤ d ≤ 9"],
    examples: [
      {
        title: "Sample 1",
        input: "m = [8,2,1,13,4,11], d = 4",
        output: "1144",
      },
      {
        title: "Sample 2",
        input: "m = [2,2,2,2,2], d = 6",
        output: "16",
        note: "2⁴ = 16.",
      },
      {
        title: "Sample 3",
        input: "m = [9,4,8,11,5,17], d = 3",
        output: "1683",
      },
    ],
    intuition: [
      "Last digit is a 10-state residue.",
      "Track the largest product seen for each residue while deciding take/skip each box.",
    ],
    pictureCaption: "Pick a subset so the product ends with d and is as large as possible.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Enumerate all subsets",
        vibe: "Fine for n ≤ 20.",
        whyTry: "Matches the MCQ fixtures exactly.",
        steps: ["For each mask, multiply; track max with %10 == d."],
        worksWhen: "n ≤ 20.",
        breaksWhen: "n grows past ~25.",
        complexity: "O(n · 2ⁿ).",
        timeComplexity: "O(n · 2ⁿ)",
        spaceComplexity: "O(1)",
        code: { python: MAGIC_BRUTE_PY, javascript: MAGIC_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "DP on last digit",
        vibe: "Linear in n for bounded products.",
        whyTry: "Shows the residue insight interviewers like.",
        steps: [
          "best[1] = 1.",
          "For each multiplier, update a copy of best by multiplying existing states.",
          "Answer best[d].",
        ],
        worksWhen: "Products stay within number limits (OA n small).",
        breaksWhen: "Need bigint-safe compare of huge products — use logs or bigints.",
        complexity: "O(n · 10).",
        timeComplexity: "O(n)",
        spaceComplexity: "O(1)",
        interviewFix: [
          "1 · Residue DP.",
          "2 · Empty start = 1.",
          "3 · Fixtures 1144 / 16 / 1683.",
        ],
        code: { python: MAGIC_OPT_PY, javascript: MAGIC_OPT_JS },
      },
    ],
    entryFn: "maxWinningBall",
    entryFnPy: "max_winning_ball",
    paramNames: ["m", "d"],
    starterCode: `/**
 * @param {number[]} m
 * @param {number} d
 * @return {number}
 */
function maxWinningBall(m, d) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def max_winning_ball(m, d):
    """Max subset product with last digit d, or -1."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[8, 2, 1, 13, 4, 11], 4], expected: 1144 },
      { id: "ex2", label: "Case 2", args: [[2, 2, 2, 2, 2], 6], expected: 16 },
      { id: "ex3", label: "Case 3", args: [[9, 4, 8, 11, 5, 17], 3], expected: 1683 },
      { id: "ex4", label: "Case 4", args: [[3, 5, 7], 9], expected: -1 },
      { id: "ex5", label: "Case 5", args: [[2, 5], 1], expected: 1, hidden: true },
      { id: "ex6", label: "Case 6", args: [[10, 3], 0], expected: 30, hidden: true },
    ],
    hints: ["Empty product is 1.", "DP last digit or bitmask."],
    pitfalls: ["Forcing at least one box when d = 1.", "Overflow if you cast to 32-bit."],
    checklist: ["1144, 16, 1683.", "Impossible → -1."],
  },
  {
    slug: "magical-binary",
    title: "Magical Binary Strings",
    companyId: "greyorange",
    company: "GreyOrange",
    role: "SDE / OA",
    place: "GreyOrange HackerRank OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Easy",
    tags: ["Strings", "Regex"],
    pattern: "Constraint check / regex",
    sourceNote:
      "GreyOrange OA “Validating Magical Binary Strings with RegEx”: start with 1; at least two 0s; even number of 0s. Sample: 1001 T, 11000 F, 0101 F, 1010 T, 1111 F.",
    description:
      "A binary string is magical if it starts with '1', contains at least two '0' characters, and the number of '0's is even. Return whether the string is magical.",
    promise: "Check prefix + zero-count parity (≥ 2 and even).",
    background: [SITTING, FORMAT, "OA asked for a regex blank; Loop judges the boolean predicate."],
    statement: [
      "Given a binary string s of 0/1 characters, return true iff:",
      "• s starts with '1';",
      "• s contains at least two '0's;",
      "• the count of '0's is even.",
    ],
    plainTalk: ["11000 starts with 1 but has three zeros — fail.", "1111 has zero zeros — fail."],
    inputFormat: ["isMagicalBinary(s) / is_magical_binary(s)"],
    outputFormat: ["Boolean."],
    constraints: ["1 ≤ |s| ≤ 100", "s consists of '0' and '1'"],
    examples: [
      { title: "Sample 1", input: 's = "1001"', output: "true" },
      { title: "Sample 2", input: 's = "11000"', output: "false", note: "Odd zeros." },
      { title: "Sample 3", input: 's = "1010"', output: "true" },
    ],
    intuition: ["Count zeros once; verify start char."],
    pictureCaption: "1 …. with an even pile of zeros (≥ 2).",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Scan and count",
        vibe: "Clearest for interviews.",
        whyTry: "No regex engine quirks.",
        steps: ["Reject bad prefix.", "Count '0'; check ≥ 2 and even."],
        worksWhen: "Always for |s| ≤ 100.",
        breaksWhen: "Need a single regex token for the OA blank.",
        complexity: "O(|s|).",
        timeComplexity: "O(n)",
        spaceComplexity: "O(1)",
        code: { python: BIN_BRUTE_PY, javascript: BIN_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Regex form (OA blank)",
        vibe: "Matches the HackerRank fill-in.",
        whyTry: "Shows how to encode even zeros ≥ 2.",
        steps: ["Anchor start 1.", "Require two zeros, then pairs of zeros."],
        worksWhen: "Full-match semantics.",
        breaksWhen: "Partial match without anchors.",
        complexity: "O(|s|).",
        timeComplexity: "O(n)",
        spaceComplexity: "O(1)",
        interviewFix: [
          "1 · Start with 1.",
          "2 · Even zeros via pairs.",
          "3 · Sample 1001 / 1010 true.",
        ],
        code: { python: BIN_OPT_PY, javascript: BIN_OPT_JS },
      },
    ],
    entryFn: "isMagicalBinary",
    entryFnPy: "is_magical_binary",
    paramNames: ["s"],
    starterCode: `/**
 * @param {string} s
 * @return {boolean}
 */
function isMagicalBinary(s) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def is_magical_binary(s):
    """True if s is a magical binary string."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: ["1001"], expected: true },
      { id: "ex2", label: "Case 2", args: ["11000"], expected: false },
      { id: "ex3", label: "Case 3", args: ["0101"], expected: false },
      { id: "ex4", label: "Case 4", args: ["1010"], expected: true },
      { id: "ex5", label: "Case 5", args: ["1111"], expected: false },
      { id: "ex6", label: "Case 6", args: ["10001"], expected: false, hidden: true },
      { id: "ex7", label: "Case 7", args: ["100001"], expected: true, hidden: true },
    ],
    hints: ["Even and at least two zeros.", "Must start with 1."],
    pitfalls: ["Accepting strings that start with 0.", "Counting ones instead of zeros."],
    checklist: ["OA sample five rows.", "100001 → true."],
  },
];
