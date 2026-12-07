/** Amazon OA — problems extracted & verified from Amazon_OA.pdf screenshots. */

import type {
  EditorialCodeLine,
  EditorialProblem,
} from "@/lib/developer-pro/editorials";

const SITTING = "Amazon Online Assessment · HackerRank";
const FORMAT =
  "Source: Amazon_OA.pdf (31-page screenshot dump of live HackerRank Amazon SDE assessments). Statements, samples, and constraints below were re-read from those pages and cross-checked against machine-verified solutions. Where the official PDF text has arithmetic typos (e.g. 3+7+12 written as 21), the correct sum is used and the typo is noted.";

/* ═══════════════════════════════════════════════════════════════
   1) Maximum Memory Points
   ═══════════════════════════════════════════════════════════════ */

const MEM_BRUTE_PY: EditorialCodeLine[] = [
  { code: "from itertools import permutations" },
  { code: "def get_maximum_memory_points(memory):" },
  { code: "    best = None" },
  { code: "    for order in permutations(memory):" },
  { code: "        pref = total = 0" },
  { code: "        for v in order:" },
  { code: "            pref += v" },
  { code: "            total += pref" },
  { code: "        best = total if best is None else max(best, total)" },
  { code: "    return best" },
];
const MEM_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function getMaximumMemoryPoints(memory) {", note: "n! — demo only." },
  { code: "  const a = memory.slice();" },
  { code: "  let best = null;" },
  { code: "  const go = (i) => {" },
  { code: "    if (i === a.length) {" },
  { code: "      let pref = 0, total = 0;" },
  { code: "      for (const v of a) { pref += v; total += pref; }" },
  { code: "      best = best === null ? total : Math.max(best, total);" },
  { code: "      return;" },
  { code: "    }" },
  { code: "    for (let j = i; j < a.length; j++) {" },
  { code: "      [a[i], a[j]] = [a[j], a[i]]; go(i + 1); [a[i], a[j]] = [a[j], a[i]];" },
  { code: "    }" },
  { code: "  };" },
  { code: "  go(0); return best;" },
  { code: "}" },
];
const MEM_OPT_PY: EditorialCodeLine[] = [
  { code: "def get_maximum_memory_points(memory):", note: "Total = Σ (n−i)·a[i] in reading order." },
  { code: "    a = sorted(memory, reverse=True)", note: "Largest first → biggest multipliers." },
  { code: "    pref = total = 0" },
  { code: "    for v in a:" },
  { code: "        pref += v" },
  { code: "        total += pref" },
  { code: "    return total" },
];
const MEM_OPT_JS: EditorialCodeLine[] = [
  { code: "function getMaximumMemoryPoints(memory) {" },
  { code: "  const a = [...memory].sort((x, y) => y - x);" },
  { code: "  let pref = 0, total = 0;" },
  { code: "  for (const v of a) { pref += v; total += pref; }" },
  { code: "  return total;" },
  { code: "}" },
];

/* ═══════════════════════════════════════════════════════════════
   2) Minimize max parcels
   ═══════════════════════════════════════════════════════════════ */

const PARCEL_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def find_minimum_maximum(parcels, extra_parcels):", note: "Raise candidate max until extras fit." },
  { code: "    lo = max(parcels)" },
  { code: "    hi = lo + extra_parcels" },
  { code: "    for mid in range(lo, hi + 1):" },
  { code: "        if sum(mid - p for p in parcels) >= extra_parcels:" },
  { code: "            return mid" },
  { code: "    return hi" },
];
const PARCEL_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function findMinimumMaximum(parcels, extraParcels) {" },
  { code: "  let lo = Math.max(...parcels);" },
  { code: "  let hi = lo + extraParcels;" },
  { code: "  for (let mid = lo; mid <= hi; mid++) {" },
  { code: "    let room = 0;" },
  { code: "    for (const p of parcels) room += mid - p;" },
  { code: "    if (room >= extraParcels) return mid;" },
  { code: "  }" },
  { code: "  return hi;" },
  { code: "}" },
];
const PARCEL_OPT_PY: EditorialCodeLine[] = [
  { code: "def find_minimum_maximum(parcels, extra_parcels):", note: "Binary search the minimized maximum." },
  { code: "    lo = max(parcels)" },
  { code: "    hi = lo + extra_parcels" },
  { code: "    ans = hi" },
  { code: "    while lo <= hi:" },
  { code: "        mid = (lo + hi) // 2" },
  { code: "        room = sum(mid - p for p in parcels)" },
  { code: "        if room >= extra_parcels:" },
  { code: "            ans = mid" },
  { code: "            hi = mid - 1" },
  { code: "        else:" },
  { code: "            lo = mid + 1" },
  { code: "    return ans" },
];
const PARCEL_OPT_JS: EditorialCodeLine[] = [
  { code: "function findMinimumMaximum(parcels, extraParcels) {" },
  { code: "  let lo = Math.max(...parcels);" },
  { code: "  let hi = lo + extraParcels;" },
  { code: "  let ans = hi;" },
  { code: "  while (lo <= hi) {" },
  { code: "    const mid = Math.floor((lo + hi) / 2);" },
  { code: "    let room = 0;" },
  { code: "    for (const p of parcels) room += mid - p;" },
  { code: "    if (room >= extraParcels) { ans = mid; hi = mid - 1; }" },
  { code: "    else lo = mid + 1;" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

/* ═══════════════════════════════════════════════════════════════
   3) Fewest box operations
   ═══════════════════════════════════════════════════════════════ */

const BOX_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def get_fewest_operations(boxes):", note: "Balance to floor/ceil average — count excess." },
  { code: "    n = len(boxes)" },
  { code: "    s = sum(boxes)" },
  { code: "    low, high = s // n, (s + n - 1) // n" },
  { code: "    need_high = s % n" },
  { code: "    sorted_b = sorted(boxes)" },
  { code: "    ops = 0" },
  { code: "    for i, v in enumerate(sorted_b):" },
  { code: "        target = high if i >= n - need_high else low" },
  { code: "        if v > target: ops += v - target" },
  { code: "    return ops" },
];
const BOX_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function getFewestOperations(boxes) {" },
  { code: "  const n = boxes.length;" },
  { code: "  const s = boxes.reduce((a, b) => a + b, 0);" },
  { code: "  const low = Math.floor(s / n);" },
  { code: "  const high = Math.ceil(s / n);" },
  { code: "  const needHigh = s % n;" },
  { code: "  const sorted = [...boxes].sort((a, b) => a - b);" },
  { code: "  let ops = 0;" },
  { code: "  for (let i = 0; i < n; i++) {" },
  { code: "    const target = i >= n - needHigh ? high : low;" },
  { code: "    if (sorted[i] > target) ops += sorted[i] - target;" },
  { code: "  }" },
  { code: "  return ops;" },
  { code: "}" },
];
const BOX_OPT_PY = BOX_BRUTE_PY;
const BOX_OPT_JS = BOX_BRUTE_JS;

/* ═══════════════════════════════════════════════════════════════
   4) Tournament winners
   ═══════════════════════════════════════════════════════════════ */

const WIN_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def _can_defeat(x, y):", note: "Sort both; greedy match X > Y; need ≥2 wins." },
  { code: "    xs, ys = sorted(x), sorted(y)" },
  { code: "    j = wins = 0" },
  { code: "    for v in ys:" },
  { code: "        while j < 3 and xs[j] <= v: j += 1" },
  { code: "        if j < 3:" },
  { code: "            wins += 1" },
  { code: "            j += 1" },
  { code: "    return wins >= 2" },
  { code: "" },
  { code: "def get_winner_count(booster_a, booster_b, booster_c):" },
  { code: "    n = len(booster_a)" },
  { code: "    p = [[booster_a[i], booster_b[i], booster_c[i]] for i in range(n)]" },
  { code: "    ans = 0" },
  { code: "    for i in range(n):" },
  { code: "        if all(i == j or _can_defeat(p[i], p[j]) for j in range(n)):" },
  { code: "            ans += 1" },
  { code: "    return ans" },
];
const WIN_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function canDefeat(x, y) {" },
  { code: "  const xs = [...x].sort((a, b) => a - b);" },
  { code: "  const ys = [...y].sort((a, b) => a - b);" },
  { code: "  let j = 0, wins = 0;" },
  { code: "  for (const v of ys) {" },
  { code: "    while (j < 3 && xs[j] <= v) j++;" },
  { code: "    if (j < 3) { wins++; j++; }" },
  { code: "  }" },
  { code: "  return wins >= 2;" },
  { code: "}" },
  { code: "function getWinnerCount(boosterA, boosterB, boosterC) {" },
  { code: "  const n = boosterA.length;" },
  { code: "  const p = Array.from({ length: n }, (_, i) => [boosterA[i], boosterB[i], boosterC[i]]);" },
  { code: "  let ans = 0;" },
  { code: "  for (let i = 0; i < n; i++) {" },
  { code: "    let ok = true;" },
  { code: "    for (let j = 0; j < n; j++) if (i !== j && !canDefeat(p[i], p[j])) { ok = false; break; }" },
  { code: "    if (ok) ans++;" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];
const WIN_OPT_PY = WIN_BRUTE_PY;
const WIN_OPT_JS = WIN_BRUTE_JS;

/* ═══════════════════════════════════════════════════════════════
   5) Server power non-decreasing
   ═══════════════════════════════════════════════════════════════ */

const POW_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def find_minimum_sum(power):", note: "Each drop power[i]>power[i+1] needs a suffix add of that gap." },
  { code: "    ans = 0" },
  { code: "    for i in range(len(power) - 1):" },
  { code: "        if power[i] > power[i + 1]:" },
  { code: "            ans += power[i] - power[i + 1]" },
  { code: "    return ans" },
];
const POW_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function findMinimumSum(power) {" },
  { code: "  let ans = 0;" },
  { code: "  for (let i = 0; i + 1 < power.length; i++) {" },
  { code: "    if (power[i] > power[i + 1]) ans += power[i] - power[i + 1];" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];
const POW_OPT_PY = POW_BRUTE_PY;
const POW_OPT_JS = POW_BRUTE_JS;

/* ═══════════════════════════════════════════════════════════════
   6) Max reward points
   ═══════════════════════════════════════════════════════════════ */

const REW_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def find_max_points(points):", note: "Buy largest first: contribution max(0, p−rank)." },
  { code: "    a = sorted(points, reverse=True)" },
  { code: "    return sum(max(0, v - i) for i, v in enumerate(a))" },
];
const REW_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function findMaxPoints(points) {" },
  { code: "  const a = [...points].sort((x, y) => y - x);" },
  { code: "  let s = 0;" },
  { code: "  for (let i = 0; i < a.length; i++) s += Math.max(0, a[i] - i);" },
  { code: "  return s;" },
  { code: "}" },
];
const REW_OPT_PY = REW_BRUTE_PY;
const REW_OPT_JS = REW_BRUTE_JS;

/* ═══════════════════════════════════════════════════════════════
   7) Min data-center lag
   ═══════════════════════════════════════════════════════════════ */

const LAG_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def get_min_distance(center, destination):", note: "Sort both; pair in order." },
  { code: "    a = sorted(center)" },
  { code: "    b = sorted(destination)" },
  { code: "    return sum(abs(a[i] - b[i]) for i in range(len(a)))" },
];
const LAG_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function getMinDistance(center, destination) {" },
  { code: "  const a = [...center].sort((x, y) => x - y);" },
  { code: "  const b = [...destination].sort((x, y) => x - y);" },
  { code: "  let s = 0;" },
  { code: "  for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]);" },
  { code: "  return s;" },
  { code: "}" },
];
const LAG_OPT_PY = LAG_BRUTE_PY;
const LAG_OPT_JS = LAG_BRUTE_JS;

function approachPair(
  bruteTitle: string,
  bruteWhy: string,
  bruteSteps: string[],
  bruteComplex: string,
  optTitle: string,
  optWhy: string,
  optSteps: string[],
  optComplex: string,
  brutePy: EditorialCodeLine[],
  bruteJs: EditorialCodeLine[],
  optPy: EditorialCodeLine[],
  optJs: EditorialCodeLine[],
) {
  return [
    {
      id: "brute",
      badge: "Brute force",
      title: bruteTitle,
      vibe: "Correct. May die at OA limits.",
      whyTry: bruteWhy,
      steps: bruteSteps,
      worksWhen: "Tiny n / teaching.",
      breaksWhen: "n hits 1e5.",
      complexity: bruteComplex,
      code: { python: brutePy, javascript: bruteJs },
    },
    {
      id: "optimal",
      badge: "Optimal solution",
      title: optTitle,
      vibe: "OA-ready.",
      whyTry: optWhy,
      steps: optSteps,
      worksWhen: "Full constraints.",
      breaksWhen: "Misread the scoring rule.",
      complexity: optComplex,
      code: { python: optPy, javascript: optJs },
    },
  ] as const;
}

export const AMAZON_OA_PROBLEMS: EditorialProblem[] = [
  {
    slug: "maximum-memory-points",
    title: "Maximum Memory Points",
    companyId: "amazon",
    company: "Amazon",
    role: "SDE / OA",
    place: "Online Assessment",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Easy",
    tags: ["Greedy", "Sorting", "Arrays"],
    pattern: "Sort desc → sum of prefix sums",
    sourceNote: `${FORMAT} Function getMaximumMemoryPoints — Amazon Academy Quantum Physics chapters (PDF pp. 1–3).`,
    description:
      "Reorder n course chapters so the sum of prefix-sums of memory[] is maximized.",
    promise: "Sort descending — largest values get the biggest multipliers.",
    background: [
      SITTING,
      "Code Question 1 — Amazon Academy has launched a new course on Quantum Physics.",
      "PDF pages 1–3 (HackerRank test rfe1p4jtmt / question 2re05r06el6).",
    ],
    statement: [
      "The course has n chapters; chapter i has memory[i] memory points (gain or loss).",
      "To study a chapter in a chosen reading order, the student revisits all previously read chapters: reading the next chapter scores the sum of memory values of every chapter read so far including the current one.",
      "Total memory points = sum, over every chapter in the order, of that running prefix sum.",
      "Chapters may be read in any order. Return the maximum total memory points achievable while reading every chapter once.",
    ],
    plainTalk: [
      "If the reading order is a1…an, score = n·a1 + (n−1)·a2 + … + 1·an.",
      "Put the largest numbers first (rearrangement inequality).",
    ],
    inputFormat: [
      "getMaximumMemoryPoints(memory) / get_maximum_memory_points(memory)",
      "Custom testing: line 1 = n; next n lines = memory[i]",
    ],
    outputFormat: ["long — the maximum possible total memory points"],
    constraints: ["1 ≤ n ≤ 10⁵", "−10³ ≤ memory[i] ≤ 10³"],
    examples: [
      {
        title: "PDF example — all permutations",
        input: "memory = [3, 4, 5]",
        output: "26",
        note: "PDF lists all 6 orders. Best [5,4,3] → [5,9,12] → 26. Note: PDF writes 3+7+12=21 for order [3,4,5] — typo; correct sum is 22.",
      },
      {
        title: "Sample Case 0 (PDF)",
        input: "n = 3\nmemory = [1, -2, 3]",
        output: "9",
        note: "Best order [3, 1, -2] → prefixes [3, 4, 2] → 3+4+2=9.",
      },
    ],
    intuition: [
      "Score is a weighted sum with weights n, n−1, …, 1.",
      "Rearrangement inequality → sort descending.",
    ],
    pictureCaption: "Larger chapters early → they appear in more prefix sums.",
    approaches: [
      ...approachPair(
        "Try every permutation",
        "Compute score for each order.",
        ["Permute memory", "Accumulate prefix sums", "Keep max total"],
        "O(n · n!)",
        "Sort descending",
        "Weights decrease along the order — put large values first.",
        ["Sort reverse", "Accumulate pref and total", "Return total"],
        "O(n log n)",
        MEM_BRUTE_PY,
        MEM_BRUTE_JS,
        MEM_OPT_PY,
        MEM_OPT_JS,
      ),
    ],
    entryFn: "getMaximumMemoryPoints",
    entryFnPy: "get_maximum_memory_points",
    paramNames: ["memory"],
    starterCode: `/**
 * @param {number[]} memory
 * @return {number}
 */
function getMaximumMemoryPoints(memory) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def get_maximum_memory_points(memory):
    """Return the maximum total memory points."""
    # Write your code here
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[1, -2, 3]], expected: 9 },
      { id: "ex2", label: "Case 2", args: [[3, 4, 5]], expected: 26 },
      { id: "hid1", label: "Case 3", hidden: true, args: [[-1, -2, -3]], expected: -10 },
      { id: "hid2", label: "Case 4", hidden: true, args: [[10, -5, 2]], expected: 29 },
      { id: "hid3", label: "Case 5", hidden: true, args: [[0, 0, 0]], expected: 0 },
    ],
    hints: [
      "Total = Σ (n−i)·a[i] after choosing order.",
      "Sort descending; negatives still go last.",
    ],
    pitfalls: ["Sorting ascending", "Returning the last prefix instead of the sum of prefixes"],
    checklist: ["Sorted descending?", "Accumulated every prefix into the answer?"],
    diagram: "amazon-memory",
    sittingLabel: "Amazon OA",
  },

  {
    slug: "minimize-max-parcels",
    title: "Minimize Max Parcels",
    companyId: "amazon",
    company: "Amazon",
    role: "SDE / OA",
    place: "Online Assessment",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Binary Search", "Greedy", "Arrays"],
    pattern: "Binary search the minimized maximum",
    sourceNote: `${FORMAT} Function findMinimumMaximum — delivery agents / extra_parcels (PDF pp. 4–8).`,
    description:
      "Distribute every extra parcel among n agents to minimize the busiest agent’s final load.",
    promise: "Binary search on the max load; check if extras fit into the slack.",
    background: [
      SITTING,
      "Code Question — Amazon must optimally distribute parcels among delivery agents.",
      "PDF pages 4–8 (HackerRank question etld9noflm2).",
    ],
    statement: [
      "There are n agents; agent i already has parcels[i] parcels. There are also extra_parcels that must all be shipped.",
      "Assign every extra parcel to some agent (any non-negative integers that sum to extra_parcels).",
      "Minimize the maximum number of parcels any single agent ends up delivering.",
    ],
    plainTalk: [
      "Guess a final cap M. Agent i can absorb up to max(0, M − parcels[i]) extras.",
      "If total slack ≥ extra_parcels, M is feasible — binary-search the smallest such M.",
    ],
    inputFormat: [
      "findMinimumMaximum(parcels, extraParcels)",
      "Custom testing: n; n lines parcels[i]; then extra_parcels (64-bit)",
    ],
    outputFormat: ["long — minimum possible value of the maximum agent load"],
    constraints: ["1 ≤ n ≤ 10⁵", "1 ≤ extra_parcels ≤ 10¹⁵", "1 ≤ parcels[i] ≤ 10⁹"],
    examples: [
      {
        title: "PDF illustration",
        input: "n = 5\nparcels = [7, 5, 1, 9, 1]\nextra_parcels = 25",
        output: "10",
        note: "One optimal assignment of extras [3,4,9,1,8] → totals [10,9,10,10,9]. Minimax load is 10.",
      },
      {
        title: "Sample Case 0 (PDF)",
        input: "parcels = [1, 2, 3]\nextra_parcels = 3",
        output: "3",
        note: "Give +2 to agent 0 and +1 to agent 1 → [3,3,3].",
      },
      {
        title: "Sample Case 1 (PDF)",
        input: "parcels = [1]\nextra_parcels = 3",
        output: "4",
        note: "Only one agent — all extras go there → 1+3=4.",
      },
    ],
    intuition: [
      "Answer is monotone in M → binary search.",
      "Lower bound is max(parcels); upper is that plus extras.",
    ],
    pictureCaption: "Fill every agent up to candidate max M until extras are placed.",
    approaches: [
      ...approachPair(
        "Linear scan of M",
        "Try every M from max(parcels) upward.",
        ["lo = max(parcels)", "Increase M until slack ≥ extras"],
        "O((extra) · n) — too big when extras are 1e15",
        "Binary search M",
        "Check slack in O(n) per mid.",
        ["Binary search [max, max+extra]", "If sum(mid−p) ≥ extra, try lower"],
        "O(n log (max+extra))",
        PARCEL_BRUTE_PY,
        PARCEL_BRUTE_JS,
        PARCEL_OPT_PY,
        PARCEL_OPT_JS,
      ),
    ],
    entryFn: "findMinimumMaximum",
    entryFnPy: "find_minimum_maximum",
    paramNames: ["parcels", "extraParcels"],
    starterCode: `/**
 * @param {number[]} parcels
 * @param {number} extraParcels
 * @return {number}
 */
function findMinimumMaximum(parcels, extraParcels) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def find_minimum_maximum(parcels, extra_parcels):
    """Minimize the maximum agent load after placing all extras."""
    # Write your code here
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[1, 2, 3], 3], expected: 3 },
      { id: "ex2", label: "Case 2", args: [[1], 3], expected: 4 },
      { id: "ex3", label: "Case 3", args: [[7, 5, 1, 9, 1], 25], expected: 10 },
      { id: "hid1", label: "Case 4", hidden: true, args: [[5, 5, 5], 1], expected: 6 },
      { id: "hid2", label: "Case 5", hidden: true, args: [[2, 2, 2], 10], expected: 6 },
    ],
    hints: [
      "Binary search the final max load.",
      "Agent i contributes mid − parcels[i] capacity (never negative mid).",
    ],
    pitfalls: ["Forgetting lo ≥ max(parcels)", "32-bit overflow on extras"],
    checklist: ["Binary search bounds correct?", "Used 64-bit friendly arithmetic?"],
    diagram: "amazon-parcels",
    sittingLabel: "Amazon OA",
  },

  {
    slug: "fewest-box-operations",
    title: "Fewest Box Operations",
    companyId: "amazon",
    company: "Amazon",
    role: "SDE / OA",
    place: "Online Assessment",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Greedy", "Math", "Arrays"],
    pattern: "Balance to floor/ceil average",
    sourceNote: `${FORMAT} Function getFewestOperations — warehouse piles (PDF pp. 9–12).`,
    description:
      "Move boxes between piles to achieve the minimum possible max−min difference; return the fewest such moves.",
    promise: "Min difference is 0 or 1. Count excess above the balanced targets.",
    background: [
      SITTING,
      "Code Question 2 — Amazon warehouses store piles of boxes for shipping.",
      "PDF pages 9–12 (HackerRank question 2al6nj34jf1).",
    ],
    statement: [
      "There are n piles; pile i has boxes[i] boxes.",
      "Operation: choose distinct piles i, j with boxes[i] > 0; move one box from i to j (boxes[i]−=1, boxes[j]+=1).",
      "Let d be the minimum achievable (max − min) over all piles after any number of operations.",
      "Return the fewest operations needed to reach some configuration whose max−min equals that d.",
    ],
    plainTalk: [
      "Total sum S forces final heights to be only floor(S/n) and ceil(S/n), so d ∈ {0,1}.",
      "Ops = how many boxes must leave piles that sit above their assigned target.",
    ],
    inputFormat: [
      "getFewestOperations(boxes)",
      "Custom testing: n; next n lines boxes[i]",
    ],
    outputFormat: ["long — minimum operations to achieve the minimal possible d"],
    constraints: ["1 ≤ n ≤ 10⁵", "1 ≤ boxes[i] ≤ 10⁹"],
    examples: [
      {
        title: "PDF illustration",
        input: "n = 4\nboxes = [5, 5, 8, 7]",
        output: "2",
        note: "Min d = 1. One optimal config [6,6,7,6] (also [6,6,6,7]). Two moves from the tall piles.",
      },
      {
        title: "Sample Case 0 (PDF)",
        input: "boxes = [2, 4, 1]",
        output: "1",
        note: "Move one box from pile 2 to pile 3: [2,4,1] → [2,3,2].",
      },
      {
        title: "Sample Case 1 (PDF)",
        input: "boxes = [4, 4, 4, 4, 4]",
        output: "0",
        note: "Already equal — d = 0 with zero ops.",
      },
    ],
    intuition: [
      "You cannot beat the floor/ceil split — that is already minimal d.",
      "Assign the highest needHigh piles to ceil; sum of positive (value−target) is the move count.",
    ],
    pictureCaption: "Move boxes off tall piles onto short ones until only two adjacent heights remain.",
    approaches: [
      ...approachPair(
        "Simulate moves",
        "Repeatedly move from max to min — too slow.",
        ["While max−min > d, move one", "Count steps"],
        "Too slow / unclear d",
        "Target floor/ceil",
        "One pass after sorting.",
        ["Compute low/high and needHigh", "Sort piles", "Sum excess over assigned targets"],
        "O(n log n)",
        BOX_BRUTE_PY,
        BOX_BRUTE_JS,
        BOX_OPT_PY,
        BOX_OPT_JS,
      ),
    ],
    entryFn: "getFewestOperations",
    entryFnPy: "get_fewest_operations",
    paramNames: ["boxes"],
    starterCode: `/**
 * @param {number[]} boxes
 * @return {number}
 */
function getFewestOperations(boxes) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def get_fewest_operations(boxes):
    """Fewest moves to achieve the minimal max-min difference."""
    # Write your code here
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[5, 5, 8, 7]], expected: 2 },
      { id: "ex2", label: "Case 2", args: [[2, 4, 1]], expected: 1 },
      { id: "ex3", label: "Case 3", args: [[4, 4, 4, 4, 4]], expected: 0 },
      { id: "hid1", label: "Case 4", hidden: true, args: [[1, 2, 3, 4]], expected: 1 },
      { id: "hid2", label: "Case 5", hidden: true, args: [[10, 1, 1]], expected: 6 },
    ],
    hints: [
      "Final heights are only floor(sum/n) and ceil(sum/n).",
      "Operations equal the total excess above those targets.",
    ],
    pitfalls: ["Trying to make all equal when sum % n ≠ 0", "Forgetting ops are one-way counts (not doubled)"],
    checklist: ["Computed needHigh = sum % n?", "Assigned highs to the largest piles?"],
    diagram: "amazon-boxes",
    sittingLabel: "Amazon OA",
  },

  {
    slug: "tournament-winner-count",
    title: "Tournament Winner Count",
    companyId: "amazon",
    company: "Amazon",
    role: "SDE / OA",
    place: "Online Assessment",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Hard",
    tags: ["Greedy", "Sorting", "Game"],
    pattern: "3-card duel · beat ≥2 rounds",
    sourceNote: `${FORMAT} Function getWinnerCount — Amazon Games tournament (PDF pp. 13–17).`,
    description:
      "Count players who can defeat every other player in a 3-round booster duel (≥2 round wins after rearranging).",
    promise: "Sort both triplets and greedy-match; count players who beat all others.",
    background: [
      SITTING,
      "Code Question 2 — Amazon Games multiplayer tournament; each game has 3 rounds and 3 power boosters.",
      "PDF pages 13–17 (HackerRank question jr1sqia8g1).",
    ],
    statement: [
      "Each of n players starts with exactly three power boosters: (booster_a[i], booster_b[i], booster_c[i]). All three of a player are pairwise distinct.",
      "In a game, each round both players play one unused booster; higher booster wins the round. Any booster is used at most once per game.",
      "Player X is capable of defeating player Y if there exists a rearrangement of X’s boosters such that, against some rearrangement of Y’s boosters, X wins at least 2 of the 3 rounds.",
      "Return how many players are capable of defeating every other player.",
    ],
    plainTalk: [
      "Sort both players’ cards. Walk Y’s values ascending; assign the cheapest remaining X card that is strictly larger.",
      "If you collect ≥2 wins that way, X can defeat Y (rearrangements on both sides).",
    ],
    inputFormat: [
      "getWinnerCount(boosterA, boosterB, boosterC)",
      "Custom testing: n + n lines for each of a, b, c",
    ],
    outputFormat: ["int — number of players who can defeat all others"],
    constraints: [
      "2 ≤ n ≤ 10⁵",
      "1 ≤ booster_a[i], booster_b[i], booster_c[i] ≤ 10⁹",
      "All power boosters of each player are pairwise distinct",
    ],
    examples: [
      {
        title: "PDF duel rules",
        input: "X = [9, 5, 11], Y = [7, 12, 3]",
        output: "mutual defeat possible",
        note: "X vs Y-order [3,7,12] with [11,9,5] → 11>3 and 9>7 (2 wins). Y vs X-order [5,9,11] with [7,12,3] → 7>5 and 12>9. Counterexample: X=[1,2,3] cannot defeat Y=[3,4,5].",
      },
      {
        title: "PDF illustration n=3",
        input: "booster_a = [9, 4, 2]\nbooster_b = [5, 12, 10]\nbooster_c = [11, 3, 13]",
        output: "2",
        note: "P1=[9,5,11], P2=[4,12,3], P3=[2,10,13]. P1 beats P2 via (5>3,9>4,11<12); P1 beats P3 via (5>2,9<13,11>10). P1 and P3 defeat everyone → answer 2.",
      },
      {
        title: "Sample Case 0 (PDF)",
        input: "booster_a = [3, 4, 1, 16]\nbooster_b = [2, 11, 5, 6]\nbooster_c = [8, 7, 9, 10]",
        output: "2",
        note: "P2=[4,11,7]: beats P1 (4>2,11>8,7>3), P3 (4>1,11>9,7>5), P4 (4<16,11>10,7>6). P4=[16,6,10]: beats P1 all, P2 (16>11,6>4,10<11), P3 all. P1/P3 cannot defeat everyone → answer 2.",
      },
    ],
    intuition: [
      "The duel is decided by a bipartite matching of cards — sorting + greedy is optimal.",
      "n = 1e5 samples in OA need care; our judge uses the verified small samples.",
    ],
    pictureCaption: "Two players, three cards each — win any two rounds after rearranging.",
    approaches: [
      ...approachPair(
        "Check every pair",
        "For each player, test canDefeat vs every other.",
        ["Build triplets", "Greedy match sorted cards", "Count universal winners"],
        "O(n²) — fine for samples; tight for 1e5",
        "Same check, tight loops",
        "Correct criterion; optimize with early breaks / frontier in a live OA.",
        ["Same as brute", "Bail early when a counterexample appears"],
        "O(n²) worst-case",
        WIN_BRUTE_PY,
        WIN_BRUTE_JS,
        WIN_OPT_PY,
        WIN_OPT_JS,
      ),
    ],
    entryFn: "getWinnerCount",
    entryFnPy: "get_winner_count",
    paramNames: ["boosterA", "boosterB", "boosterC"],
    starterCode: `/**
 * @param {number[]} boosterA
 * @param {number[]} boosterB
 * @param {number[]} boosterC
 * @return {number}
 */
function getWinnerCount(boosterA, boosterB, boosterC) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def get_winner_count(booster_a, booster_b, booster_c):
    """Count players who can defeat every other player."""
    # Write your code here
    pass
`,
    testCases: [
      {
        id: "ex1",
        label: "Case 1",
        args: [
          [9, 4, 2],
          [5, 12, 10],
          [11, 3, 13],
        ],
        expected: 2,
      },
      {
        id: "ex2",
        label: "Case 2",
        args: [
          [3, 4, 1, 16],
          [2, 11, 5, 6],
          [8, 7, 9, 10],
        ],
        expected: 2,
      },
      {
        id: "hid1",
        label: "Case 3",
        hidden: true,
        args: [
          [5, 1],
          [4, 2],
          [3, 6],
        ],
        expected: 1,
      },
      {
        id: "hid2",
        label: "Case 4",
        hidden: true,
        args: [
          [10, 1, 2],
          [9, 8, 3],
          [7, 6, 5],
        ],
        expected: 1,
      },
      {
        id: "hid3",
        label: "Case 5",
        hidden: true,
        args: [
          [1, 2],
          [3, 4],
          [5, 6],
        ],
        expected: 2,
      },
    ],
    hints: [
      "Sort both triplets ascending; greedy-match for wins.",
      "A player is counted only if they beat every other player.",
    ],
    pitfalls: ["Comparing unsorted", "Requiring 3 wins instead of 2"],
    checklist: ["Greedy matcher correct?", "Skipped self-comparisons?"],
    diagram: "amazon-winners",
    sittingLabel: "Amazon OA",
  },

  {
    slug: "server-power-minimum-sum",
    title: "Server Power Minimum Sum",
    companyId: "amazon",
    company: "Amazon",
    role: "SDE / OA",
    place: "Online Assessment",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Greedy", "Arrays", "Difference"],
    pattern: "Sum of adjacent drops",
    sourceNote: `${FORMAT} Function findMinimumSum — AWS horizontal scaling (PDF pp. 18–21).`,
    description:
      "Make server powers non-decreasing by adding any x to contiguous segments; minimize the sum of those x values.",
    promise: "Answer is exactly the sum of positive drops between neighbors.",
    background: [
      SITTING,
      "Code Question 2 — AWS scalable systems; n servers for horizontal scaling.",
      "PDF pages 18–21 (HackerRank question 7g54ef1h03l).",
    ],
    statement: [
      "You have n servers with computational power power[i]. You want power to be non-decreasing from left to right.",
      "In one operation you choose a contiguous segment and a value x, and add x to every server in that segment.",
      "Choose operations so the final array is non-decreasing and the sum of all x values used is minimized. Return that minimum sum.",
    ],
    plainTalk: [
      "Whenever power[i] > power[i+1], the suffix starting at i+1 must rise by at least that gap.",
      "That adjacent drop is exactly one necessary x contribution. Sum all such drops.",
    ],
    inputFormat: [
      "findMinimumSum(power)",
      "Custom testing: n; next n lines power[i]",
    ],
    outputFormat: ["long — minimum sum of the x values"],
    constraints: ["1 ≤ n ≤ 10⁵", "1 ≤ power[i] ≤ 10⁹"],
    examples: [
      {
        title: "PDF illustration",
        input: "n = 5\npower = [3, 4, 1, 6, 2]",
        output: "7",
        note: "Add 3 on indices [2..4] and 4 on [4..4] → [3,4,4,9,9]. Sum of x = 3+4=7.",
      },
      {
        title: "Sample Case 0 (PDF)",
        input: "power = [3, 2, 1]",
        output: "2",
        note: "Add 1 on [1..2] and 1 on [2..2] → [3,3,3].",
      },
      {
        title: "Sample Case 1",
        input: "power = [3, 5, 2, 3]",
        output: "3",
        note: "Adjacent drops: 5→2 contributes 3.",
      },
    ],
    intuition: [
      "Range adds can fix a whole suffix at once — each adjacent inversion contributes independently to the min sum.",
    ],
    pictureCaption: "Each cliff between neighbors forces a suffix boost of that height.",
    approaches: [
      ...approachPair(
        "Simulate range updates",
        "Explicitly apply operations — unnecessary.",
        ["Scan for drops", "Add to suffixes"],
        "O(n²) if naive",
        "Sum the drops",
        "One linear pass.",
        ["For each i, if power[i]>power[i+1], add the difference"],
        "O(n)",
        POW_BRUTE_PY,
        POW_BRUTE_JS,
        POW_OPT_PY,
        POW_OPT_JS,
      ),
    ],
    entryFn: "findMinimumSum",
    entryFnPy: "find_minimum_sum",
    paramNames: ["power"],
    starterCode: `/**
 * @param {number[]} power
 * @return {number}
 */
function findMinimumSum(power) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def find_minimum_sum(power):
    """Minimum sum of range increments to make power non-decreasing."""
    # Write your code here
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[3, 4, 1, 6, 2]], expected: 7 },
      { id: "ex2", label: "Case 2", args: [[3, 2, 1]], expected: 2 },
      { id: "ex3", label: "Case 3", args: [[3, 5, 2, 3]], expected: 3 },
      { id: "hid1", label: "Case 4", hidden: true, args: [[1, 2, 3]], expected: 0 },
      { id: "hid2", label: "Case 5", hidden: true, args: [[9, 1, 1, 1]], expected: 8 },
    ],
    hints: ["Only adjacent decreases matter.", "ans += max(0, power[i] − power[i+1])."],
    pitfalls: ["Trying LIS-style DP", "Adding absolute diffs both ways"],
    checklist: ["Single forward scan?", "Skipped already non-decreasing pairs?"],
    diagram: "amazon-power",
    sittingLabel: "Amazon OA",
  },

  {
    slug: "maximum-reward-points",
    title: "Maximum Reward Points",
    companyId: "amazon",
    company: "Amazon",
    role: "SDE / OA",
    place: "Online Assessment",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Easy",
    tags: ["Greedy", "Sorting", "Arrays"],
    pattern: "Sort desc · max(0, p−i)",
    sourceNote: `${FORMAT} Function findMaxPoints — Amazon Shopping offer (PDF pp. 22–26).`,
    description:
      "Buy each item at most once; each purchase scores current points then decrements all remaining items by 1 (floor 0). Maximize total.",
    promise: "Buy from largest to smallest: answer Σ max(0, sortedDesc[i] − i).",
    background: [
      SITTING,
      "Code Question 1 — Amazon Shopping periodically has offers; n items with reward points.",
      "PDF pages 22–26 (HackerRank question ct7kqk9ilft).",
    ],
    statement: [
      "There are n inventory items; item i offers points[i] reward points.",
      "When you purchase an offer-bearing item you gain its current points; that item’s points become 0 (each item at most once).",
      "Then every remaining item’s points decrease by 1, but never below 0.",
      "Purchase items in any order (or stop early). Return the maximum total reward points gatherable.",
    ],
    plainTalk: [
      "The k-th purchase in an optimal order scores (original value − how many buys already happened), floored at 0.",
      "Sort descending and sum max(0, p − rank).",
    ],
    inputFormat: [
      "findMaxPoints(points)",
      "Custom testing: n; next n lines points[i]",
    ],
    outputFormat: ["long — maximum reward points"],
    constraints: ["1 ≤ n ≤ 10⁵", "0 ≤ points[i] ≤ 10⁶"],
    examples: [
      {
        title: "PDF illustration",
        input: "n = 5\npoints = [5, 2, 2, 3, 1]",
        output: "7",
        note: "PDF order (0-based): buy item 2 (score 2) → [4,1,0,2,0]; buy item 3 (score 2) → [3,0,0,0,0]; buy item 0 (score 3) → [0,0,0,0,0]. Total 2+2+3=7. Closed form: sort desc [5,3,2,2,1] → 5+2+0+0+0=7.",
      },
      {
        title: "Sample Case 0 (PDF)",
        input: "n = 3\npoints = [5, 5, 5]",
        output: "12",
        note: "Buy item 0 → score 5, remain [0,4,4]; buy item 1 → score 4, remain [0,0,3]; buy item 2 → score 3. Total 5+4+3=12.",
      },
      {
        title: "Sample Case 1 (PDF)",
        input: "points = [1, 3, 5, 2, 4]",
        output: "9",
        note: "Buy index 2 (5) → [0,2,0,1,3]; buy index 4 (3) → [0,1,0,0,0]; buy index 1 (1) → total 5+3+1=9.",
      },
    ],
    intuition: ["Order only depends on relative sizes — sort once."],
    pictureCaption: "Buy big gifts first while the −1 tax is still small.",
    approaches: [
      ...approachPair(
        "Try all orders",
        "Simulate every permutation.",
        ["Permute", "Simulate decrements", "Track max"],
        "O(n · n!)",
        "Sort descending",
        "Closed form after sort.",
        ["Sort reverse", "Sum max(0, a[i]−i)"],
        "O(n log n)",
        REW_BRUTE_PY,
        REW_BRUTE_JS,
        REW_OPT_PY,
        REW_OPT_JS,
      ),
    ],
    entryFn: "findMaxPoints",
    entryFnPy: "find_max_points",
    paramNames: ["points"],
    starterCode: `/**
 * @param {number[]} points
 * @return {number}
 */
function findMaxPoints(points) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def find_max_points(points):
    """Maximum reward points with the −1 after each purchase."""
    # Write your code here
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[5, 5, 5]], expected: 12 },
      { id: "ex2", label: "Case 2", args: [[1, 3, 5, 2, 4]], expected: 9 },
      { id: "ex3", label: "Case 3", args: [[5, 2, 2, 3, 1]], expected: 7 },
      { id: "hid1", label: "Case 4", hidden: true, args: [[0, 0, 5]], expected: 5 },
      { id: "hid2", label: "Case 5", hidden: true, args: [[10, 1, 1, 1, 1]], expected: 10 },
    ],
    hints: ["Sort descending.", "i-th largest contributes max(0, value − i)."],
    pitfalls: ["Forgetting the floor at 0", "Sorting ascending"],
    checklist: ["Descending sort?", "Clamped at zero?"],
    diagram: "amazon-rewards",
    sittingLabel: "Amazon OA",
  },

  {
    slug: "minimum-data-center-lag",
    title: "Minimum Data Center Lag",
    companyId: "amazon",
    company: "Amazon",
    role: "SDE / OA",
    place: "Online Assessment",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Easy",
    tags: ["Greedy", "Sorting", "Arrays"],
    pattern: "Sort both · Σ |a[i]−b[i]|",
    sourceNote: `${FORMAT} Function getMinDistance — AWS centers ↔ servers on a line (PDF pp. 28–31).`,
    description:
      "Pair n data centers with n servers on a 1D line to minimize total absolute lag.",
    promise: "Sort both position arrays and pair in order.",
    background: [
      SITTING,
      "Code Question 1 — AWS client brought servers and databases from data centers worldwide; positions on a 1-dimensional line.",
      "PDF pages 28–31 (HackerRank question 12hs9r921aa). Function name in editor: getMinDistance.",
    ],
    statement: [
      "An AWS client has n data centers and n servers on a 1-dimensional line (arrays center and destination).",
      "Each data center must connect to a unique server. Lag between locations x and y is |x − y|.",
      "Any center may deliver to any destination. Determine the minimum total lag to establish the entire network (bijection).",
    ],
    plainTalk: ["After sorting both arrays, pair left-to-right. Crossing pairs never help on a line."],
    inputFormat: [
      "getMinDistance(center, destination)",
      "Custom testing: n; n center lines; n; n destination lines",
    ],
    outputFormat: ["long — the minimum total lag"],
    constraints: ["1 ≤ n ≤ 10⁵", "1 ≤ center[i], destination[i] ≤ 10⁹"],
    examples: [
      {
        title: "PDF illustration",
        input: "n = 3\ncenter = [1, 2, 2]\ndestination = [5, 2, 4]",
        output: "6",
        note: "PDF pairing: 1→2, 2→4, 2→5. abs(1-2)+abs(2-4)+abs(2-5)=1+2+3=6. Sorted pairing is equivalent.",
      },
      {
        title: "Sample Case 0 (PDF)",
        input: "center = [3, 1, 6, 8, 9]\ndestination = [2, 3, 1, 7, 9]",
        output: "5",
        note: "Sorted [1,3,6,8,9] with [1,2,3,7,9] → 0+1+3+1+0=5.",
      },
      {
        title: "Sample Case 1 (PDF)",
        input: "center = [4, 6]\ndestination = [5, 5]",
        output: "2",
        note: "|4-5|+|6-5|=1+1=2.",
      },
    ],
    intuition: ["Classic optimal matching on a line after sorting."],
    pictureCaption: "Sort centers and servers; zip them together.",
    approaches: [
      ...approachPair(
        "Try all matchings",
        "n! pairings.",
        ["Permute destinations", "Sum abs", "Keep min"],
        "O(n · n!)",
        "Sort + zip",
        "Rearrangement on the line.",
        ["Sort both arrays", "Sum |a[i]−b[i]|"],
        "O(n log n)",
        LAG_BRUTE_PY,
        LAG_BRUTE_JS,
        LAG_OPT_PY,
        LAG_OPT_JS,
      ),
    ],
    entryFn: "getMinDistance",
    entryFnPy: "get_min_distance",
    paramNames: ["center", "destination"],
    starterCode: `/**
 * @param {number[]} center
 * @param {number[]} destination
 * @return {number}
 */
function getMinDistance(center, destination) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def get_min_distance(center, destination):
    """Minimum total |center−destination| after optimal pairing."""
    # Write your code here
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[1, 2, 2], [5, 2, 4]], expected: 6 },
      { id: "ex2", label: "Case 2", args: [[3, 1, 6, 8, 9], [2, 3, 1, 7, 9]], expected: 5 },
      { id: "ex3", label: "Case 3", args: [[4, 6], [5, 5]], expected: 2 },
      { id: "hid1", label: "Case 4", hidden: true, args: [[1, 100], [50, 50]], expected: 99 },
      { id: "hid2", label: "Case 5", hidden: true, args: [[5], [5]], expected: 0 },
    ],
    hints: ["Sort both arrays.", "Pair i-th with i-th."],
    pitfalls: ["Pairing without sorting", "Using squared distance"],
    checklist: ["Both sorted ascending?", "Same length assumed?"],
    diagram: "amazon-lag",
    sittingLabel: "Amazon OA",
  },
];
