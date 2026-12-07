/** Adobe OA — Maximum Gross Value (prefix / cut-point trick). */

import type {
  EditorialCodeLine,
  EditorialProblem,
} from "@/lib/developer-pro/editorials";

const SITTING = "Adobe Online Assessment";
const FORMAT =
  "Campus-style Adobe OA array problem. Samples below match the assessment examples (answers 6 and 43).";

/* ─── Brute ─── */

const GROSS_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def get_maximum_gross_value(arr):", note: "Try every triple of cut points 0 ≤ i < j < k ≤ n." },
  { code: "    n = len(arr)" },
  { code: "    pref = [0] * (n + 1)" },
  { code: "    for t in range(n):" },
  { code: "        pref[t + 1] = pref[t] + arr[t]" },
  { code: "    def seg(L, R):", note: "Sum arr[L..R) via prefix — empty ⇒ 0." },
  { code: "        return pref[R] - pref[L]" },
  { code: "    best = None" },
  { code: "    for i in range(0, n + 1):" },
  { code: "        for j in range(i + 1, n + 1):" },
  { code: "            for k in range(j + 1, n + 1):" },
  { code: "                g = seg(0, i) - seg(i, j) + seg(j, k) - seg(k, n)", note: "Four alternating segments." },
  { code: "                best = g if best is None else max(best, g)" },
  { code: "    return 0 if best is None else best" },
];

const GROSS_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function getMaximumGrossValue(arr) {", note: "O(n³) over cut points." },
  { code: "  const n = arr.length;" },
  { code: "  const pref = Array(n + 1).fill(0);" },
  { code: "  for (let t = 0; t < n; t++) pref[t + 1] = pref[t] + arr[t];" },
  { code: "  const seg = (L, R) => pref[R] - pref[L];" },
  { code: "  let best = null;" },
  { code: "  for (let i = 0; i <= n; i++) {" },
  { code: "    for (let j = i + 1; j <= n; j++) {" },
  { code: "      for (let k = j + 1; k <= n; k++) {" },
  { code: "        const g = seg(0, i) - seg(i, j) + seg(j, k) - seg(k, n);" },
  { code: "        best = best === null ? g : Math.max(best, g);" },
  { code: "      }" },
  { code: "    }" },
  { code: "  }" },
  { code: "  return best === null ? 0 : best;" },
  { code: "}" },
];

/* ─── Optimal ─── */

const GROSS_OPT_PY: EditorialCodeLine[] = [
  { code: "def get_maximum_gross_value(arr):", note: "Rewrite with prefixes, then fix the middle cut." },
  { code: "    n = len(arr)" },
  { code: "    if n < 1:", note: "No cells — nothing to score." },
  { code: "        return 0" },
  { code: "    pref = [0] * (n + 1)" },
  { code: "    for t in range(n):" },
  { code: "        pref[t + 1] = pref[t] + arr[t]" },
  { code: "    # gross = 2*pref[i] - 2*pref[j] + 2*pref[k] - pref[n],  i < j < k" },
  { code: "    left_max = [float('-inf')] * (n + 1)", note: "left_max[j] = max pref[i] for i < j" },
  { code: "    run = float('-inf')" },
  { code: "    for j in range(0, n + 1):" },
  { code: "        left_max[j] = run" },
  { code: "        run = max(run, pref[j])" },
  { code: "    right_max = [float('-inf')] * (n + 1)", note: "right_max[j] = max pref[k] for k > j" },
  { code: "    run = float('-inf')" },
  { code: "    for j in range(n, -1, -1):" },
  { code: "        right_max[j] = run" },
  { code: "        run = max(run, pref[j])" },
  { code: "    best = None" },
  { code: "    for j in range(1, n):", note: "Need room for i on the left and k on the right." },
  { code: "        if left_max[j] == float('-inf') or right_max[j] == float('-inf'):" },
  { code: "            continue" },
  { code: "        score = 2 * (left_max[j] - pref[j] + right_max[j]) - pref[n]" },
  { code: "        best = score if best is None else max(best, score)" },
  { code: "    return 0 if best is None else best" },
];

const GROSS_OPT_JS: EditorialCodeLine[] = [
  { code: "function getMaximumGrossValue(arr) {" },
  { code: "  const n = arr.length;" },
  { code: "  if (n < 1) return 0;" },
  { code: "  const pref = Array(n + 1).fill(0);" },
  { code: "  for (let t = 0; t < n; t++) pref[t + 1] = pref[t] + arr[t];" },
  { code: "  const leftMax = Array(n + 1).fill(-Infinity);" },
  { code: "  let run = -Infinity;" },
  { code: "  for (let j = 0; j <= n; j++) {" },
  { code: "    leftMax[j] = run;" },
  { code: "    run = Math.max(run, pref[j]);" },
  { code: "  }" },
  { code: "  const rightMax = Array(n + 1).fill(-Infinity);" },
  { code: "  run = -Infinity;" },
  { code: "  for (let j = n; j >= 0; j--) {" },
  { code: "    rightMax[j] = run;" },
  { code: "    run = Math.max(run, pref[j]);" },
  { code: "  }" },
  { code: "  let best = null;" },
  { code: "  for (let j = 1; j < n; j++) {" },
  { code: "    if (!Number.isFinite(leftMax[j]) || !Number.isFinite(rightMax[j])) continue;" },
  { code: "    const score = 2 * (leftMax[j] - pref[j] + rightMax[j]) - pref[n];" },
  { code: "    best = best === null ? score : Math.max(best, score);" },
  { code: "  }" },
  { code: "  return best === null ? 0 : best;" },
  { code: "}" },
];

export const ADOBE_PROBLEMS: EditorialProblem[] = [
  {
    slug: "maximum-gross-value",
    title: "Maximum Gross Value",
    companyId: "adobe",
    company: "Adobe",
    role: "SDE / OA",
    place: "Online Assessment",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Arrays", "Prefix Sum", "Optimization"],
    pattern: "Prefix cuts + left/right max",
    sourceNote:
      "Framed from an Adobe OA Maximum Gross Value prompt — original Loop practice statement. Sample outputs match the assessment (6, 43).",
    description:
      "Split the array into four alternating-sign segments with three cut points and maximize the signed sum (gross value).",
    promise: "Algebra → O(n) left/right prefix maxima. Same answer as the OA samples.",
    background: [
      SITTING,
      FORMAT,
      "The PDF wording mixes 1-based indices and sum(i, j) - sum(j, k) + sum(k, n-1). The equivalent view that matches every sample: pick three cut points and score four alternating segments.",
    ],
    statement: [
      "You are given an integer array arr of length n.",
      "Choose three cut points 0 ≤ i < j < k ≤ n. Define half-open segment sums: seg(L, R) = sum of arr[L..R) (0 if L = R).",
      "The gross value of (i, j, k) is: seg(0, i) − seg(i, j) + seg(j, k) − seg(k, n).",
      "Return the maximum gross value over all valid cut triples. If n is too small for three cuts, return 0.",
    ],
    plainTalk: [
      "Imagine three knives dropping on the number line of the array. Left of the first knife is +, then −, then +, then − again.",
      "You want the placement of those knives that makes that signed total as large as possible.",
      "With prefix sums the score collapses to 2·pref[i] − 2·pref[j] + 2·pref[k] − pref[n]. Fix the middle knife and take the best pref on each side.",
    ],
    inputFormat: [
      "Function: getMaximumGrossValue(arr) / get_maximum_gross_value(arr)",
      "arr — integer array of length n",
    ],
    outputFormat: ["One integer (64-bit) — the maximum gross value."],
    constraints: ["1 ≤ n ≤ 3000", "−10⁹ ≤ arr[i] ≤ 10⁹"],
    examples: [
      {
        title: "Sample 1",
        input: "arr = [-1, 1, 2, -2]",
        output: "6",
        note: "Optimal cuts give segments [] | [-1] | [1, 2] | [-2] → 0 − (−1) + 3 − (−2) = 6.",
      },
      {
        title: "Sample 2",
        input: "arr = [-4, -8, 2, -10, 3, -20]",
        output: "43",
        note: "Best cut triple scores 43 (matches the OA explanation).",
      },
      {
        title: "Walkthrough",
        input: "arr = [-5, 3, 9, 4]",
        output: "21",
        note: "Cuts (0,1,4): 0 − (−5) + (3+9+4) − 0 = 21.",
      },
    ],
    intuition: [
      "Expand with prefixes: gross = 2·pref[i] − 2·pref[j] + 2·pref[k] − pref[n].",
      "pref[n] is fixed. For each middle cut j, pick i < j maximizing pref[i] and k > j maximizing pref[k].",
      "n ≤ 3000 allows O(n²), but the left/right max tables make it O(n) after building prefixes.",
    ],
    pictureCaption: "Three cuts → four signed blocks. Maximize +A −B +C −D using prefix maxima.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Enumerate every cut triple",
        vibe: "Correct. Fine for tiny n, slow for 3000³.",
        whyTry: "Compute pref, then try all 0 ≤ i < j < k ≤ n and keep the best four-segment score.",
        steps: [
          "Build prefix sums pref[0..n].",
          "For each triple (i, j, k), score seg(0,i) − seg(i,j) + seg(j,k) − seg(k,n).",
          "Track the maximum.",
        ],
        worksWhen: "n is tiny (classroom demos).",
        breaksWhen: "n = 3000 → ~4.5e10 iterations.",
        complexity: "O(n³) time, O(n) memory.",
        complexityProblem: [
          "Triple loop over n+1 boundaries.",
          "Interview line: “Fix j and take max pref on both sides.”",
        ],
        code: { python: GROSS_BRUTE_PY, javascript: GROSS_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Prefix rewrite + left/right maxima",
        vibe: "OA-ready. One forward pass, one backward pass.",
        whyTry:
          "gross = 2(pref[i] − pref[j] + pref[k]) − pref[n]. For each j, add max_{i<j} pref[i] and max_{k>j} pref[k].",
        steps: [
          "Build pref.",
          "leftMax[j] = max pref[i] over i < j (scan left → right).",
          "rightMax[j] = max pref[k] over k > j (scan right → left).",
          "For j = 1..n−1, score 2·(leftMax[j] − pref[j] + rightMax[j]) − pref[n]; keep the max.",
        ],
        worksWhen: "Any n in the OA limit (and well beyond).",
        breaksWhen: "You need the actual (i,j,k) indices — then store argmax as well.",
        complexity: "O(n) time, O(n) memory.",
        interviewFix: [
          "Start from the four-segment definition so the interviewer sees where the 2·pref terms come from.",
          "Call out empty segments: i = 0 or k = n are legal.",
          "Use 64-bit / Number carefully — values can hit ~3e12 in magnitude before canceling.",
        ],
        code: { python: GROSS_OPT_PY, javascript: GROSS_OPT_JS },
      },
    ],
    entryFn: "getMaximumGrossValue",
    entryFnPy: "get_maximum_gross_value",
    paramNames: ["arr"],
    starterCode: `/**
 * Judge calls this with each testcase and checks the return value.
 * @param {number[]} arr
 * @return {number} maximum gross value
 */
function getMaximumGrossValue(arr) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def get_maximum_gross_value(arr):
    """Return the maximum gross value over valid cut triples."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      {
        id: "ex1",
        label: "Case 1",
        args: [[-1, 1, 2, -2]],
        expected: 6,
      },
      {
        id: "ex2",
        label: "Case 2",
        args: [[-4, -8, 2, -10, 3, -20]],
        expected: 43,
      },
      {
        id: "ex3",
        label: "Case 3",
        args: [[-5, 3, 9, 4]],
        expected: 21,
      },
      {
        id: "hid1",
        label: "Case 4",
        hidden: true,
        args: [[5]],
        expected: 0,
      },
      {
        id: "hid2",
        label: "Case 5",
        hidden: true,
        args: [[1, -2]],
        expected: -3,
      },
    ],
    hints: [
      "Write gross with prefix sums: 2·pref[i] − 2·pref[j] + 2·pref[k] − pref[n].",
      "Fix the middle cut j; the best i is argmax pref on the left, best k on the right.",
    ],
    pitfalls: [
      "Treating i, j, k as element indices only (forgetting cuts at 0 and n).",
      "Off-by-one in prefix: pref[t] must be sum of the first t elements.",
      "Using 32-bit ints — intermediate magnitudes can exceed 2³¹.",
      "Returning a print() / console.log instead of the numeric return value.",
    ],
    checklist: [
      "Built pref[0..n] with pref[0] = 0?",
      "leftMax / rightMax exclude the current j?",
      "Handled tiny n (return 0 when no triple exists)?",
      "Verified samples 6, 43, and 21?",
    ],
    diagram: "gross-value",
    sittingLabel: "Adobe OA",
  },
  {
    slug: "maximum-reachable-value",
    title: "Maximum Reachable Value",
    companyId: "adobe",
    company: "Adobe",
    role: "SDE Intern / OA",
    place: "Adobe OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Math", "Greedy"],
    pattern: "Parity + leftover steps past max(x,y)",
    sourceNote:
      "Framed from Adobe intern/new-grad OA reports (FastPrep: Maximum Reachable Value Within a Step Budget). Original Loop framing; samples match the public statement.",
    description:
      "Walk from x to y with at most `steps` ±1 moves; return the highest coordinate visited, or -1 if impossible.",
    promise: "Closed form: check distance + parity, then max(x,y) + leftover/2.",
    background: [
      SITTING,
      "Number-line walk with a step budget — no search needed once parity clicks.",
    ],
    statement: [
      "You start at coordinate x and must finish at y. Each step moves exactly 1 left or right.",
      "You may use at most `steps` steps. Return the maximum coordinate visited on any valid walk that ends at y.",
      "If y cannot be reached within the budget, return -1.",
    ],
    plainTalk: [
      "Need dist = |x−y| ≤ steps and (steps−dist) even (same parity).",
      "Leftover steps = steps−dist can stretch above max(x,y) by leftover/2.",
    ],
    inputFormat: [
      "maximumReachableValue(x, y, steps) / maximum_reachable_value(x, y, steps)",
    ],
    outputFormat: ["One integer — max coordinate, or -1."],
    constraints: ["0 ≤ x, y ≤ 10⁹", "0 ≤ steps ≤ 2·10⁹"],
    examples: [
      { title: "Sample 1", input: "x = 3\ny = 4\nsteps = 5", output: "6" },
      { title: "Sample 2", input: "x = 2\ny = 8\nsteps = 4", output: "-1" },
      { title: "Sample 3", input: "x = 10\ny = 4\nsteps = 8", output: "11" },
      { title: "Sample 4", input: "x = 4\ny = 4\nsteps = 4", output: "6" },
    ],
    intuition: [
      "Impossible iff dist > steps or (steps−dist) is odd.",
      "Answer = max(x, y) + (steps − dist) / 2.",
    ],
    pictureCaption: "Number line; path must end at y; leftover zigzags push the high-water mark.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "BFS the line",
        vibe: "Works for tiny steps only.",
        whyTry: "See that leftover steps come in pairs.",
        steps: ["BFS states (pos, used); track max pos among paths ending at y."],
        worksWhen: "steps ≤ ~20.",
        breaksWhen: "steps hits 1e9.",
        complexity: "Exponential / huge in steps.",
        timeComplexity: "O(exp)",
        spaceComplexity: "O(steps)",
        complexityProblem: ["State space explodes.", "Interview: “Closed form with parity.”"],
        code: {
          python: [
            { code: "def maximum_reachable_value(x, y, steps):", note: "Same math — derive on paper first." },
            { code: "    dist = abs(x - y)" },
            { code: "    if dist > steps or (steps - dist) % 2 != 0:" },
            { code: "        return -1" },
            { code: "    return max(x, y) + (steps - dist) // 2" },
          ],
          javascript: [
            { code: "function maximumReachableValue(x, y, steps) {" },
            { code: "  const dist = Math.abs(x - y);" },
            { code: "  if (dist > steps || (steps - dist) % 2 !== 0) return -1;" },
            { code: "  return Math.max(x, y) + Math.floor((steps - dist) / 2);" },
            { code: "}" },
          ],
        },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "O(1) closed form",
        vibe: "OA finish.",
        whyTry: "No loops — just arithmetic.",
        steps: [
          "dist = |x−y|.",
          "If dist > steps or (steps−dist) % 2 ≠ 0 → -1.",
          "Return max(x,y) + (steps−dist)/2.",
        ],
        worksWhen: "±1 steps on a line.",
        breaksWhen: "Obstacles / 2D — different model.",
        complexity: "O(1) time, O(1) space.",
        timeComplexity: "O(1)",
        spaceComplexity: "O(1)",
        interviewFix: [
          "1 · Distance + parity gate.",
          "2 · Leftover/2 above the farther endpoint.",
          "3 · Samples 6 / -1 / 11 / 6.",
        ],
        code: {
          python: [
            { code: "def maximum_reachable_value(x, y, steps):" },
            { code: "    dist = abs(x - y)" },
            { code: "    if dist > steps or (steps - dist) % 2 != 0:" },
            { code: "        return -1" },
            { code: "    return max(x, y) + (steps - dist) // 2" },
          ],
          javascript: [
            { code: "function maximumReachableValue(x, y, steps) {" },
            { code: "  const dist = Math.abs(x - y);" },
            { code: "  if (dist > steps || (steps - dist) % 2 !== 0) return -1;" },
            { code: "  return Math.max(x, y) + Math.floor((steps - dist) / 2);" },
            { code: "}" },
          ],
        },
      },
    ],
    entryFn: "maximumReachableValue",
    entryFnPy: "maximum_reachable_value",
    paramNames: ["x", "y", "steps"],
    starterCode: `/**
 * @param {number} x
 * @param {number} y
 * @param {number} steps
 * @return {number}
 */
function maximumReachableValue(x, y, steps) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def maximum_reachable_value(x, y, steps):
    """Max coordinate on a walk from x to y with <= steps, or -1."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [3, 4, 5], expected: 6 },
      { id: "ex2", label: "Case 2", args: [2, 8, 4], expected: -1 },
      { id: "ex3", label: "Case 3", args: [10, 4, 8], expected: 11 },
      { id: "ex4", label: "Case 4", args: [4, 4, 4], expected: 6 },
      { id: "ex5", label: "Case 5", args: [8, 5, 3], expected: 8, hidden: true },
      { id: "ex6", label: "Case 6", args: [4, 4, 6], expected: 7, hidden: true },
    ],
    hints: [
      "You need |x−y| ≤ steps and the same parity.",
      "Extra steps come in pairs (out and back).",
      "High-water mark is max(x,y) + leftover/2.",
    ],
    pitfalls: [
      "Forgetting the parity check.",
      "Adding leftover instead of leftover/2.",
      "Using min(x,y) instead of max.",
    ],
    checklist: ["Parity gate.", "Samples 6 / -1 / 11.", "O(1)."],
  },
  {
    slug: "minimum-absolute-difference-pairs",
    title: "Minimum Absolute Difference Pairs",
    companyId: "adobe",
    company: "Adobe",
    role: "SDE Intern / OA",
    place: "Adobe OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Easy",
    tags: ["Arrays", "Sorting"],
    pattern: "Sort · scan adjacent diffs",
    sourceNote:
      "Framed from Adobe Summer SDE Intern OA reports — find all pairs with the minimum absolute difference after sorting. Original Loop practice framing.",
    description:
      "Return all pairs of elements with the minimum absolute difference (sorted ascending).",
    promise: "Sort once, find min adjacent gap, collect those pairs.",
    background: [SITTING, "Warm-up sort + scan — ship it cold before the harder Adobe items."],
    statement: [
      "You are given an integer array arr.",
      "Find the minimum absolute difference between any two distinct elements.",
      "Return every pair of elements that achieve that difference, each pair sorted ascending, and pairs ordered by their first element.",
    ],
    plainTalk: [
      "After sorting, the minimum gap is always between some adjacent pair.",
      "Second pass: collect every adjacent pair whose gap equals that minimum.",
    ],
    inputFormat: [
      "minimumAbsDifferencePairs(arr) / minimum_abs_difference_pairs(arr)",
    ],
    outputFormat: ["number[][] — list of [a, b] pairs."],
    constraints: ["2 ≤ n ≤ 10⁵", "−10⁶ ≤ arr[i] ≤ 10⁶"],
    examples: [
      {
        title: "Sample 1",
        input: "arr = [4, 2, 1, 7]",
        output: "[[1, 2]]",
        note: "Min diff = 1.",
      },
      {
        title: "Sample 2",
        input: "arr = [1, 3, 6, 10, 15]",
        output: "[[1, 3]]",
      },
      {
        title: "Sample 3",
        input: "arr = [3, 8, -10, 23, 19, -4, -14, 27]",
        output: "[[-14, -10], [19, 23], [23, 27]]",
      },
    ],
    intuition: [
      "Sorting reduces the search to n−1 adjacent gaps.",
      "Two passes: find min, then collect.",
    ],
    pictureCaption: "Sorted number line; mark the shortest adjacent edges.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "All pairs",
        vibe: "Correct. Slow.",
        whyTry: "Confirm the definition.",
        steps: ["Check every i < j; track min diff; collect pairs."],
        worksWhen: "n ≤ 1000.",
        breaksWhen: "n = 1e5.",
        complexity: "O(n²) time.",
        timeComplexity: "O(n^2)",
        spaceComplexity: "O(n)",
        complexityProblem: ["Quadratic pairs.", "Interview: “Sort, then adjacent only.”"],
        code: {
          python: [
            { code: "def minimum_abs_difference_pairs(arr):" },
            { code: "    n = len(arr); md = float('inf'); pairs = []" },
            { code: "    for i in range(n):" },
            { code: "        for j in range(i + 1, n):" },
            { code: "            d = abs(arr[i] - arr[j])" },
            { code: "            if d < md: md = d; pairs = []" },
            { code: "            if d == md: pairs.append(sorted([arr[i], arr[j]]))" },
            { code: "    return sorted(pairs)" },
          ],
          javascript: [
            { code: "function minimumAbsDifferencePairs(arr) {" },
            { code: "  let md = Infinity, pairs = [];" },
            { code: "  for (let i = 0; i < arr.length; i++) {" },
            { code: "    for (let j = i + 1; j < arr.length; j++) {" },
            { code: "      const d = Math.abs(arr[i] - arr[j]);" },
            { code: "      if (d < md) { md = d; pairs = []; }" },
            { code: "      if (d === md) pairs.push([arr[i], arr[j]].sort((a,b)=>a-b));" },
            { code: "    }" },
            { code: "  }" },
            { code: "  return pairs.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);" },
            { code: "}" },
          ],
        },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Sort + adjacent scan",
        vibe: "OA finish.",
        whyTry: "Min gap is adjacent after sort.",
        steps: [
          "Sort a copy.",
          "md = min adjacent diffs.",
          "Collect adjacent pairs with gap md.",
        ],
        worksWhen: "Exactly this min-diff pairs shape.",
        breaksWhen: "You need pairs at distance k — different.",
        complexity: "O(n log n) time, O(n) space.",
        timeComplexity: "O(n log n)",
        spaceComplexity: "O(n)",
        interviewFix: [
          "1 · Sort.",
          "2 · Min adjacent gap.",
          "3 · Collect; sample [[1,2]].",
        ],
        code: {
          python: [
            { code: "def minimum_abs_difference_pairs(arr):" },
            { code: "    a = sorted(arr)" },
            { code: "    md = min(a[i + 1] - a[i] for i in range(len(a) - 1))" },
            { code: "    return [[a[i], a[i + 1]] for i in range(len(a) - 1) if a[i + 1] - a[i] == md]" },
          ],
          javascript: [
            { code: "function minimumAbsDifferencePairs(arr) {" },
            { code: "  const a = [...arr].sort((x, y) => x - y);" },
            { code: "  let md = Infinity;" },
            { code: "  for (let i = 0; i < a.length - 1; i++) md = Math.min(md, a[i + 1] - a[i]);" },
            { code: "  const out = [];" },
            { code: "  for (let i = 0; i < a.length - 1; i++) if (a[i + 1] - a[i] === md) out.push([a[i], a[i + 1]]);" },
            { code: "  return out;" },
            { code: "}" },
          ],
        },
      },
    ],
    entryFn: "minimumAbsDifferencePairs",
    entryFnPy: "minimum_abs_difference_pairs",
    paramNames: ["arr"],
    starterCode: `/**
 * @param {number[]} arr
 * @return {number[][]}
 */
function minimumAbsDifferencePairs(arr) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def minimum_abs_difference_pairs(arr):
    """All pairs achieving the minimum absolute difference."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[4, 2, 1, 7]], expected: [[1, 2]] },
      { id: "ex2", label: "Case 2", args: [[1, 3, 6, 10, 15]], expected: [[1, 3]] },
      {
        id: "ex3",
        label: "Case 3",
        args: [[3, 8, -10, 23, 19, -4, -14, 27]],
        expected: [
          [-14, -10],
          [19, 23],
          [23, 27],
        ],
      },
      { id: "ex4", label: "Case 4", args: [[1, 2, 3, 4]], expected: [[1, 2], [2, 3], [3, 4]], hidden: true },
    ],
    hints: [
      "Sort first — the min gap is adjacent.",
      "Two passes: find md, then collect.",
      "Each pair should be [smaller, larger].",
    ],
    pitfalls: [
      "Comparing non-adjacent after sort.",
      "Unsorted output pairs.",
      "Mutating the input unexpectedly.",
    ],
    checklist: ["[[1,2]].", "All min-gap pairs.", "O(n log n)."],
  },
];
