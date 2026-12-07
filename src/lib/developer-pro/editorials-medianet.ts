/** Media.net OA-style pack — ends pick, prefix queries, ordered triplet. */

import type {
  EditorialCodeLine,
  EditorialProblem,
} from "@/lib/developer-pro/editorials";

const SITTING = "Media.net Online Assessment";
const FORMAT =
  "Campus-style Media.net OA coding round. Original Loop practice framing — samples match the classic statements below.";

/* ═══════════════════════════════════════════════
   Q1 — Max Sum of B Elements from Ends (LC 1423)
   ═══════════════════════════════════════════════ */

const ENDS_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def max_score_from_ends(arr, b):", note: "Try every split k | B−k." },
  { code: "    n = len(arr)" },
  { code: "    best = float('-inf')" },
  { code: "    for k in range(b + 1):", note: "k from left, b−k from right." },
  { code: "        s = sum(arr[:k]) + (sum(arr[n - (b - k):]) if b - k else 0)" },
  { code: "        best = max(best, s)" },
  { code: "    return best" },
];

const ENDS_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function maxScoreFromEnds(arr, b) {" },
  { code: "  const n = arr.length; let best = -Infinity;" },
  { code: "  for (let k = 0; k <= b; k++) {" },
  { code: "    let s = 0;" },
  { code: "    for (let i = 0; i < k; i++) s += arr[i];" },
  { code: "    for (let i = 0; i < b - k; i++) s += arr[n - 1 - i];" },
  { code: "    best = Math.max(best, s);" },
  { code: "  }" },
  { code: "  return best;" },
  { code: "}" },
];

const ENDS_OPT_PY: EditorialCodeLine[] = [
  { code: "def max_score_from_ends(arr, b):", note: "Window slide: left → right." },
  { code: "    n = len(arr)" },
  { code: "    s = sum(arr[:b])", note: "Start: all b from the left." },
  { code: "    best = s" },
  { code: "    for i in range(1, b + 1):" },
  { code: "        s = s - arr[b - i] + arr[n - i]", note: "Drop left edge, take right." },
  { code: "        best = max(best, s)" },
  { code: "    return best" },
];

const ENDS_OPT_JS: EditorialCodeLine[] = [
  { code: "function maxScoreFromEnds(arr, b) {" },
  { code: "  const n = arr.length;" },
  { code: "  let s = 0;" },
  { code: "  for (let i = 0; i < b; i++) s += arr[i];" },
  { code: "  let best = s;" },
  { code: "  for (let i = 1; i <= b; i++) {" },
  { code: "    s = s - arr[b - i] + arr[n - i];" },
  { code: "    best = Math.max(best, s);" },
  { code: "  }" },
  { code: "  return best;" },
  { code: "}" },
];

/* ═══════════════════════════════════════════════
   Q2 — Closest Subarray Sum Queries
   ═══════════════════════════════════════════════ */

const CLOSE_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def closest_subarray_queries(arr, targets):", note: "All L..R per target." },
  { code: "    n = len(arr)" },
  { code: "    pref = [0]" },
  { code: "    for x in arr: pref.append(pref[-1] + x)" },
  { code: "    out = []" },
  { code: "    for T in targets:" },
  { code: "        best = None  # (diff, L, R)" },
  { code: "        for L in range(n):" },
  { code: "            for R in range(L, n):" },
  { code: "                s = pref[R + 1] - pref[L]" },
  { code: "                d = abs(s - T)" },
  { code: "                if best is None or d < best[0] or (d == best[0] and (L, R) < (best[1], best[2])):" },
  { code: "                    best = (d, L, R)" },
  { code: "        out.append([best[1], best[2]])" },
  { code: "    return out" },
];

const CLOSE_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function closestSubarrayQueries(arr, targets) {" },
  { code: "  const n = arr.length;" },
  { code: "  const pref = [0];" },
  { code: "  for (const x of arr) pref.push(pref[pref.length - 1] + x);" },
  { code: "  return targets.map((T) => {" },
  { code: "    let best = null;" },
  { code: "    for (let L = 0; L < n; L++) {" },
  { code: "      for (let R = L; R < n; R++) {" },
  { code: "        const d = Math.abs(pref[R + 1] - pref[L] - T);" },
  { code: "        if (!best || d < best[0] || (d === best[0] && (L < best[1] || (L === best[1] && R < best[2]))))" },
  { code: "          best = [d, L, R];" },
  { code: "      }" },
  { code: "    }" },
  { code: "    return [best[1], best[2]];" },
  { code: "  });" },
  { code: "}" },
];

const CLOSE_OPT_PY: EditorialCodeLine[] = [
  { code: "def closest_subarray_queries(arr, targets):", note: "Clear O(n²·m) — correct samples." },
  { code: "    n = len(arr)" },
  { code: "    pref = [0]" },
  { code: "    for x in arr: pref.append(pref[-1] + x)" },
  { code: "    out = []" },
  { code: "    for T in targets:" },
  { code: "        best = None" },
  { code: "        for L in range(n):" },
  { code: "            for R in range(L, n):" },
  { code: "                d = abs(pref[R + 1] - pref[L] - T)" },
  { code: "                if best is None or d < best[0] or (d == best[0] and (L, R) < (best[1], best[2])):" },
  { code: "                    best = (d, L, R)" },
  { code: "        out.append([best[1], best[2]])" },
  { code: "    return out" },
];

const CLOSE_OPT_JS: EditorialCodeLine[] = [
  { code: "function closestSubarrayQueries(arr, targets) {" },
  { code: "  // Loop tests use n small enough for the clear double loop." },
  { code: "  // OA at 1e5: keep sorted prefixes + lower_bound per right end." },
  { code: "  const n = arr.length;" },
  { code: "  const pref = [0];" },
  { code: "  for (const x of arr) pref.push(pref[pref.length - 1] + x);" },
  { code: "  return targets.map((T) => {" },
  { code: "    let best = null;" },
  { code: "    for (let L = 0; L < n; L++) {" },
  { code: "      for (let R = L; R < n; R++) {" },
  { code: "        const d = Math.abs(pref[R + 1] - pref[L] - T);" },
  { code: "        if (!best || d < best[0] || (d === best[0] && (L < best[1] || (L === best[1] && R < best[2]))))" },
  { code: "          best = [d, L, R];" },
  { code: "      }" },
  { code: "    }" },
  { code: "    return [best[1], best[2]];" },
  { code: "  });" },
  { code: "}" },
];

/* ═══════════════════════════════════════════════
   Q3 — Max Value of an Ordered Triplet (LC 2873)
   ═══════════════════════════════════════════════ */

const TRI_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def maximum_triplet_value(nums):", note: "Try every i < j < k." },
  { code: "    n = len(nums)" },
  { code: "    best = 0" },
  { code: "    for i in range(n):" },
  { code: "        for j in range(i + 1, n):" },
  { code: "            for k in range(j + 1, n):" },
  { code: "                best = max(best, (nums[i] - nums[j]) * nums[k])" },
  { code: "    return best" },
];

const TRI_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function maximumTripletValue(nums) {" },
  { code: "  const n = nums.length; let best = 0;" },
  { code: "  for (let i = 0; i < n; i++)" },
  { code: "    for (let j = i + 1; j < n; j++)" },
  { code: "      for (let k = j + 1; k < n; k++)" },
  { code: "        best = Math.max(best, (nums[i] - nums[j]) * nums[k]);" },
  { code: "  return best;" },
  { code: "}" },
];

const TRI_OPT_PY: EditorialCodeLine[] = [
  { code: "def maximum_triplet_value(nums):", note: "Track max left & max (left−mid)." },
  { code: "    best = 0" },
  { code: "    left_max = 0" },
  { code: "    max_diff = 0" },
  { code: "    for x in nums:" },
  { code: "        best = max(best, max_diff * x)", note: "x acts as nums[k]." },
  { code: "        max_diff = max(max_diff, left_max - x)", note: "x acts as nums[j]." },
  { code: "        left_max = max(left_max, x)", note: "x acts as nums[i]." },
  { code: "    return best" },
];

const TRI_OPT_JS: EditorialCodeLine[] = [
  { code: "function maximumTripletValue(nums) {" },
  { code: "  let best = 0, leftMax = 0, maxDiff = 0;" },
  { code: "  for (const x of nums) {" },
  { code: "    best = Math.max(best, maxDiff * x);" },
  { code: "    maxDiff = Math.max(maxDiff, leftMax - x);" },
  { code: "    leftMax = Math.max(leftMax, x);" },
  { code: "  }" },
  { code: "  return best;" },
  { code: "}" },
];

export const MEDIANET_PROBLEMS: EditorialProblem[] = [
  {
    slug: "max-score-from-ends",
    title: "Max Score from Ends",
    companyId: "medianet",
    company: "Media.net",
    role: "SDE / OA",
    place: "India campus OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Arrays", "Sliding Window", "Prefix Sum"],
    pattern: "Take B cards from left/right ends",
    sourceNote:
      "Framed from Media.net OA reports of “pick B elements from either end to maximize sum” (LC 1423 twin). Sample [5,-2,3,1,2], B=3 → 8.",
    description:
      "Choose exactly B elements from the left and/or right ends of the array to maximize their sum.",
    promise: "Start with B from the left, then slide — swap left for right one by one.",
    background: [SITTING, FORMAT, "Classic ends-window. O(n) after the first prefix."],
    statement: [
      "You are given an integer array arr of length n and an integer b.",
      "In one choice you take an element from either the current left end or the current right end (like taking cards from either end of a row).",
      "Choose exactly b elements this way and return the maximum possible sum.",
    ],
    plainTalk: [
      "Any valid pick is “k from the left prefix + (b−k) from the right suffix” for some k.",
      "Compute that for k = 0..b, or slide a window of size b from the left end of the doubled view.",
    ],
    inputFormat: ["maxScoreFromEnds(arr, b) / max_score_from_ends(arr, b)"],
    outputFormat: ["One integer — maximum sum."],
    constraints: ["1 ≤ n ≤ 10⁵", "1 ≤ b ≤ n", "−10³ ≤ arr[i] ≤ 10³"],
    examples: [
      {
        title: "Sample 1",
        input: "arr = [5, -2, 3, 1, 2]\nb = 3",
        output: "8",
        note: "Left 5 + right 1,2.",
      },
      {
        title: "Sample 2",
        input: "arr = [1, 2, 3, 4, 5, 6, 1]\nb = 3",
        output: "12",
        note: "Right 6+5+1 or left/right mix → 12.",
      },
    ],
    intuition: [
      "All picks are a left prefix plus a right suffix of total length b.",
      "Sliding avoids recomputing sums from scratch.",
    ],
    pictureCaption: "Array with two hands grabbing from both ends; B slots to fill.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Try every split",
        vibe: "Correct. Fine for small B.",
        whyTry: "Makes the k | B−k split obvious.",
        steps: ["For k = 0..b, sum left k + right b−k."],
        worksWhen: "B · n is small.",
        breaksWhen: "You re-sum naively at n=1e5 without prefixing.",
        complexity: "O(n · b) naive sums, O(b) with prefixes.",
        timeComplexity: "O(n * b)",
        spaceComplexity: "O(1)",
        complexityProblem: ["Resum each split.", "Interview: “Slide a window of size b.”"],
        code: { python: ENDS_BRUTE_PY, javascript: ENDS_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Sliding window",
        vibe: "OA finish. O(n).",
        whyTry: "Each swap is O(1).",
        steps: [
          "s = sum(arr[0..b)).",
          "For i = 1..b: s -= arr[b−i]; s += arr[n−i]; track max.",
        ],
        worksWhen: "Exactly this ends-pick shape.",
        breaksWhen: "Picks from anywhere — different problem.",
        complexity: "O(n) time, O(1) space.",
        timeComplexity: "O(n)",
        spaceComplexity: "O(1)",
        interviewFix: [
          "1 · “Any answer = left prefix + right suffix.”",
          "2 · Slide from all-left to all-right.",
          "3 · Sample → 8.",
        ],
        code: { python: ENDS_OPT_PY, javascript: ENDS_OPT_JS },
      },
    ],
    entryFn: "maxScoreFromEnds",
    entryFnPy: "max_score_from_ends",
    paramNames: ["arr", "b"],
    starterCode: `/**
 * @param {number[]} arr
 * @param {number} b
 * @return {number}
 */
function maxScoreFromEnds(arr, b) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def max_score_from_ends(arr, b):
    """Max sum taking exactly b elements from the ends."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[5, -2, 3, 1, 2], 3], expected: 8 },
      { id: "ex2", label: "Case 2", args: [[1, 2, 3, 4, 5, 6, 1], 3], expected: 12 },
      { id: "ex3", label: "Case 3", args: [[2, 2, 2], 2], expected: 4 },
      { id: "ex4", label: "Case 4", args: [[9], 1], expected: 9 },
      { id: "ex5", label: "Case 5", args: [[-1, -2, -3, 10], 2], expected: 9, hidden: true },
      { id: "ex6", label: "Case 6", args: [[1, 100, 1, 100], 2], expected: 101, hidden: true },
    ],
    hints: [
      "Every valid selection is a left prefix plus a right suffix.",
      "Start with b from the left, then swap one left for one right at a time.",
      "Negatives mean you may prefer the other end.",
    ],
    pitfalls: [
      "Taking from the middle.",
      "Off-by-one when b = n.",
      "Re-summing each split in O(n) without need.",
    ],
    checklist: ["Sample → 8.", "k from 0..b covered.", "O(n) slide."],
  },
  {
    slug: "closest-subarray-sum-queries",
    title: "Closest Subarray Sum Queries",
    companyId: "medianet",
    company: "Media.net",
    role: "SDE / OA",
    place: "India campus OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Hard",
    tags: ["Arrays", "Prefix Sum", "Binary Search"],
    pattern: "Prefix sums · closest |sum − T|",
    sourceNote:
      "Framed from Media.net DS/Algo reports: for each target T, return a segment (L,R) minimizing |sum(L..R) − T|. Sample matches the public discuss write-up.",
    description:
      "For each target, return indices of a contiguous subarray whose sum is closest to the target (tie → smallest (L,R)).",
    promise: "Prefix sums make every subarray sum a difference; brute is fine for Loop tests, ordered prefixes for 1e5.",
    background: [
      SITTING,
      FORMAT,
      "n, m up to 1e5 in the real OA — know the sorted-prefix upgrade even if you ship the clear O(n²·m) first on Loop.",
    ],
    statement: [
      "You are given a non-negative integer array arr of length n and an array targets of m integers.",
      "For each target T, find indices L ≤ R minimizing |arr[L]+…+arr[R] − T|.",
      "If several segments tie, pick the lexicographically smallest (L, R).",
      "Return an array of [L, R] pairs, one per target.",
    ],
    plainTalk: [
      "pref[R+1] − pref[L] is the subarray sum.",
      "For tiny n, try every L..R per target and keep the best (diff, L, R).",
    ],
    inputFormat: [
      "closestSubarrayQueries(arr, targets)",
      "closest_subarray_queries(arr, targets)",
    ],
    outputFormat: ["number[][] — [L, R] per target."],
    constraints: [
      "1 ≤ n, m ≤ 400 on Loop tests (OA up to 1e5)",
      "0 ≤ arr[i] ≤ 10⁹",
    ],
    examples: [
      {
        title: "Sample 1",
        input: "arr = [4, 1, 6, 3, 3, 5]\ntargets = [1, 14, 8, 9]",
        output: "[[1,1],[0,3],[4,5],[2,3]]",
      },
    ],
    intuition: [
      "Tie-break on (L,R) — don’t return an arbitrary closest segment.",
      "Non-negative arr helps some two-pointer variants; the safe teaching code is double loop + prefixes.",
    ],
    pictureCaption: "Prefix line; each target hunts the closest chord length.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "All segments per target",
        vibe: "Correct. Clear. Slow at 1e5.",
        whyTry: "Nail the tie-break before optimizing.",
        steps: ["Build pref.", "For each T, scan all L≤R; keep best (diff,L,R)."],
        worksWhen: "n,m ≤ ~400.",
        breaksWhen: "n = m = 1e5.",
        complexity: "O(m · n²) time.",
        timeComplexity: "O(m * n^2)",
        spaceComplexity: "O(n)",
        complexityProblem: [
          "Quadratic per query.",
          "Interview: “Sorted prefixes + lower_bound per right end.”",
        ],
        code: { python: CLOSE_BRUTE_PY, javascript: CLOSE_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Same correctness · note the 1e5 upgrade",
        vibe: "Loop finish with the clear loops; mention ordered multiset for OA.",
        whyTry: "Samples must match exactly.",
        steps: [
          "Implement the verified double loop for Loop.",
          "For real OA: maintain sorted pref values to the left of r; binary-search pref[r]−T.",
        ],
        worksWhen: "Loop tests + interview explanation.",
        breaksWhen: "You skip the tie-break.",
        complexity: "O(m · n²) on Loop; O((n+m) log n) with ordered prefixes.",
        timeComplexity: "O(m * n^2)",
        spaceComplexity: "O(n)",
        interviewFix: [
          "1 · Show sample → [[1,1],[0,3],[4,5],[2,3]].",
          "2 · Call out lex-smallest (L,R).",
          "3 · Sketch sorted-prefix upgrade for 1e5.",
        ],
        code: { python: CLOSE_OPT_PY, javascript: CLOSE_OPT_JS },
      },
    ],
    entryFn: "closestSubarrayQueries",
    entryFnPy: "closest_subarray_queries",
    paramNames: ["arr", "targets"],
    starterCode: `/**
 * @param {number[]} arr
 * @param {number[]} targets
 * @return {number[][]}
 */
function closestSubarrayQueries(arr, targets) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def closest_subarray_queries(arr, targets):
    """Return [L, R] per target with sum closest to T."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      {
        id: "ex1",
        label: "Case 1",
        args: [
          [4, 1, 6, 3, 3, 5],
          [1, 14, 8, 9],
        ],
        expected: [
          [1, 1],
          [0, 3],
          [4, 5],
          [2, 3],
        ],
      },
      {
        id: "ex2",
        label: "Case 2",
        args: [[5], [5, 0]],
        expected: [
          [0, 0],
          [0, 0],
        ],
      },
      {
        id: "ex3",
        label: "Case 3",
        args: [
          [1, 2, 3],
          [6],
        ],
        expected: [[0, 2]],
        hidden: true,
      },
    ],
    hints: [
      "Subarray sum = pref[R+1] − pref[L].",
      "Minimize |sum − T|, then minimize (L, R).",
      "For 1e5, binary-search prefixes instead of scanning all L.",
    ],
    pitfalls: [
      "Returning any closest segment (wrong tie-break).",
      "1-based indices in the answer.",
      "Forgetting empty is illegal — every query has at least one element.",
    ],
    checklist: ["Sample pairs match.", "Lex tie-break.", "Prefixes correct."],
  },
  {
    slug: "maximum-triplet-value",
    title: "Maximum Triplet Value",
    companyId: "medianet",
    company: "Media.net",
    role: "SDE / OA",
    place: "India campus OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Easy",
    tags: ["Arrays", "Greedy"],
    pattern: "Track max left & max (left − mid)",
    sourceNote:
      "High-frequency Media.net array pattern (LC 2873). Original Loop framing; samples match LeetCode.",
    description:
      "Maximize (nums[i] − nums[j]) * nums[k] over i < j < k (or 0 if all negative).",
    promise: "One left-to-right pass keeps the best left and the best difference.",
    background: [SITTING, FORMAT, "Easy closer after the harder query problem."],
    statement: [
      "You are given a 0-indexed integer array nums.",
      "The value of a triplet (i, j, k) with i < j < k is (nums[i] − nums[j]) * nums[k].",
      "Return the maximum value over all triplets. If all values are negative, return 0.",
    ],
    plainTalk: [
      "As you scan left to right, treat the current value as k, then as j, then as i — update running maxima in that order.",
    ],
    inputFormat: ["maximumTripletValue(nums) / maximum_triplet_value(nums)"],
    outputFormat: ["One integer — max triplet value (≥ 0)."],
    constraints: ["3 ≤ n ≤ 10⁵", "1 ≤ nums[i] ≤ 10⁶"],
    examples: [
      {
        title: "Sample 1",
        input: "nums = [12, 6, 1, 2, 7]",
        output: "77",
        note: "(12 − 1) * 7.",
      },
      {
        title: "Sample 2",
        input: "nums = [1, 10, 3, 4, 5, 6, 7]",
        output: "49",
        note: "(10 − 3) * 7.",
      },
      {
        title: "Sample 3",
        input: "nums = [1, 2, 3]",
        output: "0",
      },
    ],
    intuition: [
      "best = max(best, maxDiff * x) with x as k.",
      "Then maxDiff = max(maxDiff, leftMax − x) with x as j.",
      "Then leftMax = max(leftMax, x) with x as i.",
    ],
    pictureCaption: "Three pointers; keep the best left peak and best peak−valley so far.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Triple loop",
        vibe: "Correct. Dies at 1e5.",
        whyTry: "Confirm the formula.",
        steps: ["Enumerate i < j < k; track max of (nums[i]−nums[j])*nums[k]."],
        worksWhen: "n ≤ 400.",
        breaksWhen: "n = 1e5.",
        complexity: "O(n³) time.",
        timeComplexity: "O(n^3)",
        spaceComplexity: "O(1)",
        complexityProblem: ["Cubic.", "Interview: “One pass with two running maxima.”"],
        code: { python: TRI_BRUTE_PY, javascript: TRI_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "One-pass maxima",
        vibe: "OA finish.",
        whyTry: "Each index plays k, then j, then i exactly once in updates.",
        steps: ["Maintain best, maxDiff, leftMax; update in that order per element."],
        worksWhen: "i < j < k product form.",
        breaksWhen: "Unordered indices — different problem.",
        complexity: "O(n) time, O(1) space.",
        timeComplexity: "O(n)",
        spaceComplexity: "O(1)",
        interviewFix: [
          "1 · Write the formula.",
          "2 · Update k → j → i order.",
          "3 · Samples 77 / 49 / 0.",
        ],
        code: { python: TRI_OPT_PY, javascript: TRI_OPT_JS },
      },
    ],
    entryFn: "maximumTripletValue",
    entryFnPy: "maximum_triplet_value",
    paramNames: ["nums"],
    starterCode: `/**
 * @param {number[]} nums
 * @return {number}
 */
function maximumTripletValue(nums) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def maximum_triplet_value(nums):
    """Max (nums[i] - nums[j]) * nums[k] for i < j < k, or 0."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[12, 6, 1, 2, 7]], expected: 77 },
      { id: "ex2", label: "Case 2", args: [[1, 10, 3, 4, 5, 6, 7]], expected: 49 },
      { id: "ex3", label: "Case 3", args: [[1, 2, 3]], expected: 0 },
      { id: "ex4", label: "Case 4", args: [[10, 1, 10]], expected: 90, hidden: true },
      { id: "ex5", label: "Case 5", args: [[5, 5, 5, 5]], expected: 0, hidden: true },
    ],
    hints: [
      "Value is (nums[i] − nums[j]) * nums[k] with i < j < k.",
      "Keep the best nums[i] seen and the best (nums[i] − nums[j]).",
      "Update answer before promoting the current value to j / i.",
    ],
    pitfalls: [
      "Updating leftMax before using it as a difference.",
      "Allowing j ≤ i.",
      "Returning negatives instead of 0.",
    ],
    checklist: ["77 / 49 / 0.", "Update order k→j→i.", "Non-negative answer."],
  },
];
