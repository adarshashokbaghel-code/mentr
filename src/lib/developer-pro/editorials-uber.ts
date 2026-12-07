/** Uber OA-style pack — stack / window / DP patterns reported on Hack2Hire sits. */

import type {
  EditorialCodeLine,
  EditorialProblem,
} from "@/lib/developer-pro/editorials";

const SITTING = "Uber Online Assessment";
const FORMAT =
  "Hack2Hire / OA-style coding round. Original Loop practice framing — samples match the classic statements below.";

/* ═══════════════════════════════════════════════
   Q1 — Final Prices With a Special Discount (LC 1475)
   ═══════════════════════════════════════════════ */

const PRICE_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def final_prices(prices):", note: "For each i, scan right for first ≤." },
  { code: "    n = len(prices)" },
  { code: "    ans = prices[:]" },
  { code: "    for i in range(n):" },
  { code: "        for j in range(i + 1, n):" },
  { code: "            if prices[j] <= prices[i]:" },
  { code: "                ans[i] = prices[i] - prices[j]" },
  { code: "                break" },
  { code: "    return ans" },
];

const PRICE_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function finalPrices(prices) {" },
  { code: "  const n = prices.length;" },
  { code: "  const ans = prices.slice();" },
  { code: "  for (let i = 0; i < n; i++) {" },
  { code: "    for (let j = i + 1; j < n; j++) {" },
  { code: "      if (prices[j] <= prices[i]) {" },
  { code: "        ans[i] = prices[i] - prices[j];" },
  { code: "        break;" },
  { code: "      }" },
  { code: "    }" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

const PRICE_OPT_PY: EditorialCodeLine[] = [
  { code: "def final_prices(prices):", note: "Monotonic increasing stack of indices." },
  { code: "    ans = prices[:]" },
  { code: "    st = []" },
  { code: "    for i, p in enumerate(prices):" },
  { code: "        while st and prices[st[-1]] >= p:" },
  { code: "            j = st.pop()" },
  { code: "            ans[j] = prices[j] - p", note: "p is first discount to the right." },
  { code: "        st.append(i)" },
  { code: "    return ans" },
];

const PRICE_OPT_JS: EditorialCodeLine[] = [
  { code: "function finalPrices(prices) {" },
  { code: "  const ans = prices.slice();" },
  { code: "  const st = [];" },
  { code: "  for (let i = 0; i < prices.length; i++) {" },
  { code: "    const p = prices[i];" },
  { code: "    while (st.length && prices[st[st.length - 1]] >= p) {" },
  { code: "      const j = st.pop();" },
  { code: "      ans[j] = prices[j] - p;" },
  { code: "    }" },
  { code: "    st.push(i);" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

/* ═══════════════════════════════════════════════
   Q2 — Longest Continuous Subarray Absolute Diff ≤ Limit (LC 1438)
   ═══════════════════════════════════════════════ */

const LIMIT_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def longest_subarray(nums, limit):", note: "Try every L..R, track min/max." },
  { code: "    n = len(nums)" },
  { code: "    best = 1" },
  { code: "    for L in range(n):" },
  { code: "        lo = hi = nums[L]" },
  { code: "        for R in range(L, n):" },
  { code: "            lo = min(lo, nums[R])" },
  { code: "            hi = max(hi, nums[R])" },
  { code: "            if hi - lo > limit:" },
  { code: "                break" },
  { code: "            best = max(best, R - L + 1)" },
  { code: "    return best" },
];

const LIMIT_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function longestSubarray(nums, limit) {" },
  { code: "  const n = nums.length; let best = 1;" },
  { code: "  for (let L = 0; L < n; L++) {" },
  { code: "    let lo = nums[L], hi = nums[L];" },
  { code: "    for (let R = L; R < n; R++) {" },
  { code: "      lo = Math.min(lo, nums[R]);" },
  { code: "      hi = Math.max(hi, nums[R]);" },
  { code: "      if (hi - lo > limit) break;" },
  { code: "      best = Math.max(best, R - L + 1);" },
  { code: "    }" },
  { code: "  }" },
  { code: "  return best;" },
  { code: "}" },
];

const LIMIT_OPT_PY: EditorialCodeLine[] = [
  { code: "from collections import deque" },
  { code: "" },
  { code: "def longest_subarray(nums, limit):", note: "Two deques = live min & max." },
  { code: "    maxq, minq = deque(), deque()  # indices, decreasing / increasing vals" },
  { code: "    L = 0" },
  { code: "    best = 0" },
  { code: "    for R, x in enumerate(nums):" },
  { code: "        while maxq and nums[maxq[-1]] <= x:" },
  { code: "            maxq.pop()" },
  { code: "        while minq and nums[minq[-1]] >= x:" },
  { code: "            minq.pop()" },
  { code: "        maxq.append(R)" },
  { code: "        minq.append(R)" },
  { code: "        while nums[maxq[0]] - nums[minq[0]] > limit:" },
  { code: "            if maxq[0] == L: maxq.popleft()" },
  { code: "            if minq[0] == L: minq.popleft()" },
  { code: "            L += 1" },
  { code: "        best = max(best, R - L + 1)" },
  { code: "    return best" },
];

const LIMIT_OPT_JS: EditorialCodeLine[] = [
  { code: "function longestSubarray(nums, limit) {" },
  { code: "  const maxq = [], minq = [];" },
  { code: "  let L = 0, best = 0;" },
  { code: "  for (let R = 0; R < nums.length; R++) {" },
  { code: "    const x = nums[R];" },
  { code: "    while (maxq.length && nums[maxq[maxq.length - 1]] <= x) maxq.pop();" },
  { code: "    while (minq.length && nums[minq[minq.length - 1]] >= x) minq.pop();" },
  { code: "    maxq.push(R); minq.push(R);" },
  { code: "    while (nums[maxq[0]] - nums[minq[0]] > limit) {" },
  { code: "      if (maxq[0] === L) maxq.shift();" },
  { code: "      if (minq[0] === L) minq.shift();" },
  { code: "      L++;" },
  { code: "    }" },
  { code: "    best = Math.max(best, R - L + 1);" },
  { code: "  }" },
  { code: "  return best;" },
  { code: "}" },
];

/* ═══════════════════════════════════════════════
   Q3 — Jump Game with Prime-3 Steps
   ═══════════════════════════════════════════════ */

const JUMP_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def max_jump_score(arr):", note: "DFS every jump — exponential." },
  { code: "    n = len(arr)" },
  { code: "    # reuse sieve from optimal for the jump set" },
  { code: "    jumps = [1] + _primes_ending_3(n - 1)" },
  { code: "    best = float('-inf')" },
  { code: "    def dfs(i, score):" },
  { code: "        nonlocal best" },
  { code: "        if i == n - 1:" },
  { code: "            best = max(best, score)" },
  { code: "            return" },
  { code: "        for j in jumps:" },
  { code: "            ni = i + j" },
  { code: "            if ni < n:" },
  { code: "                dfs(ni, score + arr[ni])" },
  { code: "    dfs(0, arr[0])" },
  { code: "    return best" },
];

const JUMP_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function maxJumpScore(arr) {" },
  { code: "  const n = arr.length;" },
  { code: "  // reuse primesEnding3 from optimal for the jump set" },
  { code: "  const jumps = [1, ...primesEnding3(n - 1)];" },
  { code: "  let best = -Infinity;" },
  { code: "  function dfs(i, score) {" },
  { code: "    if (i === n - 1) { best = Math.max(best, score); return; }" },
  { code: "    for (const j of jumps) {" },
  { code: "      const ni = i + j;" },
  { code: "      if (ni < n) dfs(ni, score + arr[ni]);" },
  { code: "    }" },
  { code: "  }" },
  { code: "  dfs(0, arr[0]);" },
  { code: "  return best;" },
  { code: "}" },
];

const JUMP_OPT_PY: EditorialCodeLine[] = [
  { code: "def _primes_ending_3(limit):", note: "Sieve, keep p with p % 10 == 3." },
  { code: "    if limit < 2: return []" },
  { code: "    sieve = [True] * (limit + 1)" },
  { code: "    sieve[0] = sieve[1] = False" },
  { code: "    for i in range(2, int(limit ** 0.5) + 1):" },
  { code: "        if sieve[i]:" },
  { code: "            for j in range(i * i, limit + 1, i):" },
  { code: "                sieve[j] = False" },
  { code: "    return [i for i in range(2, limit + 1) if sieve[i] and i % 10 == 3]" },
  { code: "" },
  { code: "def max_jump_score(arr):", note: "DP: land on i from i−1 or i−p." },
  { code: "    n = len(arr)" },
  { code: "    if n == 1: return arr[0]" },
  { code: "    jumps = [1] + _primes_ending_3(n - 1)" },
  { code: "    NEG = -10 ** 18" },
  { code: "    dp = [NEG] * n" },
  { code: "    dp[0] = arr[0]" },
  { code: "    for i in range(n):" },
  { code: "        if dp[i] == NEG: continue" },
  { code: "        for j in jumps:" },
  { code: "            ni = i + j" },
  { code: "            if ni < n:" },
  { code: "                dp[ni] = max(dp[ni], dp[i] + arr[ni])" },
  { code: "    return dp[n - 1]" },
];

const JUMP_OPT_JS: EditorialCodeLine[] = [
  { code: "function primesEnding3(limit) {" },
  { code: "  if (limit < 2) return [];" },
  { code: "  const sieve = Array(limit + 1).fill(true);" },
  { code: "  sieve[0] = sieve[1] = false;" },
  { code: "  for (let i = 2; i * i <= limit; i++) {" },
  { code: "    if (!sieve[i]) continue;" },
  { code: "    for (let j = i * i; j <= limit; j += i) sieve[j] = false;" },
  { code: "  }" },
  { code: "  const out = [];" },
  { code: "  for (let i = 2; i <= limit; i++) if (sieve[i] && i % 10 === 3) out.push(i);" },
  { code: "  return out;" },
  { code: "}" },
  { code: "" },
  { code: "function maxJumpScore(arr) {" },
  { code: "  const n = arr.length;" },
  { code: "  if (n === 1) return arr[0];" },
  { code: "  const jumps = [1, ...primesEnding3(n - 1)];" },
  { code: "  const NEG = -1e18;" },
  { code: "  const dp = Array(n).fill(NEG);" },
  { code: "  dp[0] = arr[0];" },
  { code: "  for (let i = 0; i < n; i++) {" },
  { code: "    if (dp[i] === NEG) continue;" },
  { code: "    for (const j of jumps) {" },
  { code: "      const ni = i + j;" },
  { code: "      if (ni < n) dp[ni] = Math.max(dp[ni], dp[i] + arr[ni]);" },
  { code: "    }" },
  { code: "  }" },
  { code: "  return dp[n - 1];" },
  { code: "}" },
];

export const UBER_PROBLEMS: EditorialProblem[] = [
  {
    slug: "final-prices-with-special-discount",
    title: "Final Prices With a Special Discount",
    companyId: "uber",
    company: "Uber",
    role: "SDE / OA",
    place: "Hack2Hire OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Easy",
    tags: ["Arrays", "Stack", "Monotonic Stack"],
    pattern: "Next smaller-or-equal to the right",
    sourceNote:
      "Framed from Uber OA reports of the classic “discount = next price ≤ current” problem (LC 1475). Original Loop practice statement.",
    description:
      "For each price, subtract the first later price that is less than or equal — else keep the price.",
    promise: "One monotonic stack pass replaces the nested scan.",
    background: [
      SITTING,
      FORMAT,
      "Warm-up stack question — if this is slow, the harder Uber DP later will hurt.",
    ],
    statement: [
      "You are given an integer array prices where prices[i] is the price of the i-th item.",
      "The discount for item i is the first price[j] (j > i) such that prices[j] ≤ prices[i]. If no such j exists, the discount is 0.",
      "Return an array where answer[i] = prices[i] − discount(i).",
    ],
    plainTalk: [
      "For each index, look right for the first value that is ≤ it, then subtract.",
      "A stack of increasing prices lets you resolve many pending indices when a cheaper price arrives.",
    ],
    inputFormat: ["finalPrices(prices) / final_prices(prices)"],
    outputFormat: ["int[] — final prices after discount."],
    constraints: ["1 ≤ n ≤ 500", "1 ≤ prices[i] ≤ 1000"],
    examples: [
      {
        title: "Sample 1",
        input: "prices = [8, 4, 6, 2, 3]",
        output: "[4, 2, 4, 2, 3]",
        note: "8→4, 4→2, 6→2; 2 and 3 keep full price.",
      },
      {
        title: "Sample 2",
        input: "prices = [1, 2, 3, 4, 5]",
        output: "[1, 2, 3, 4, 5]",
        note: "Strictly increasing — no discounts.",
      },
      {
        title: "Sample 3",
        input: "prices = [10, 1, 1, 6]",
        output: "[9, 0, 1, 6]",
      },
    ],
    intuition: [
      "Next smaller-or-equal is the twin of next greater.",
      "Keep indices with unresolved discounts in a mono-increasing stack.",
      "When prices[i] ≤ prices[stack.top], pop and apply the discount.",
    ],
    pictureCaption: "Price bars; each bar looks right to the first bar that is ≤ it.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Scan right for each i",
        vibe: "Correct. Fine at n=500; learn the pattern.",
        whyTry: "Makes the “first ≤ to the right” rule obvious.",
        steps: ["For each i, walk j = i+1..n−1 until prices[j] ≤ prices[i]."],
        worksWhen: "n ≤ ~500.",
        breaksWhen: "You carry the habit into n=1e5 problems.",
        complexity: "O(n²) time, O(n) space.",
        timeComplexity: "O(n^2)",
        spaceComplexity: "O(n)",
        complexityProblem: ["Nested scan.", "Interview: “Monotonic stack.”"],
        code: { python: PRICE_BRUTE_PY, javascript: PRICE_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Monotonic stack",
        vibe: "OA finish. One pass.",
        whyTry: "Each index pushed/popped once.",
        steps: [
          "ans = copy of prices; empty stack.",
          "For each i: while stack top ≥ prices[i], pop and subtract.",
          "Push i.",
        ],
        worksWhen: "Next smaller / next greater family.",
        breaksWhen: "You need the k-th next smaller — different structure.",
        complexity: "O(n) time, O(n) space.",
        timeComplexity: "O(n)",
        spaceComplexity: "O(n)",
        interviewFix: [
          "1 · “Discount = next ≤ to the right.”",
          "2 · Mono-increasing index stack.",
          "3 · Hand-check [8,4,6,2,3] → [4,2,4,2,3].",
        ],
        code: { python: PRICE_OPT_PY, javascript: PRICE_OPT_JS },
      },
    ],
    entryFn: "finalPrices",
    entryFnPy: "final_prices",
    paramNames: ["prices"],
    starterCode: `/**
 * @param {number[]} prices
 * @return {number[]}
 */
function finalPrices(prices) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def final_prices(prices):
    """Return prices after next ≤ discount."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[8, 4, 6, 2, 3]], expected: [4, 2, 4, 2, 3] },
      { id: "ex2", label: "Case 2", args: [[1, 2, 3, 4, 5]], expected: [1, 2, 3, 4, 5] },
      { id: "ex3", label: "Case 3", args: [[10, 1, 1, 6]], expected: [9, 0, 1, 6] },
      { id: "ex4", label: "Case 4", args: [[5]], expected: [5] },
      { id: "ex5", label: "Case 5", args: [[3, 3, 3]], expected: [0, 0, 3], hidden: true },
      { id: "ex6", label: "Case 6", args: [[9, 8, 7, 1]], expected: [1, 1, 6, 1], hidden: true },
    ],
    hints: [
      "Discount for i is the first j > i with prices[j] ≤ prices[i].",
      "Keep a stack of indices whose discount is still unknown.",
      "When a cheaper-or-equal price arrives, resolve the stack top.",
    ],
    pitfalls: [
      "Using strict < instead of ≤.",
      "Mutating prices in place before reading stack tops.",
      "Forgetting items with no discount keep the original price.",
    ],
    checklist: ["Sample → [4,2,4,2,3].", "≤ not <.", "Each index ≤ once on the stack."],
  },
  {
    slug: "longest-subarray-absolute-diff-limit",
    title: "Longest Subarray Absolute Diff Limit",
    companyId: "uber",
    company: "Uber",
    role: "SDE / OA",
    place: "Hack2Hire OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Arrays", "Sliding Window", "Deque"],
    pattern: "Two deques · shrinking window on max−min",
    sourceNote:
      "Classic Uber / product-company screen (LC 1438). Original Loop practice framing — samples match the LeetCode statement.",
    description:
      "Longest contiguous subarray where max − min ≤ limit.",
    promise: "Maintain live max and min with two monotonic deques while the left pointer shrinks.",
    background: [
      SITTING,
      FORMAT,
      "If you only know “two pointers for positives,” this is the upgrade: deques keep extrema in O(1).",
    ],
    statement: [
      "Given an integer array nums and an integer limit, return the size of the longest contiguous subarray such that the absolute difference between any two elements is ≤ limit.",
      "Equivalently: max(subarray) − min(subarray) ≤ limit.",
    ],
    plainTalk: [
      "Grow the right end. If the window’s max − min exceeds limit, advance the left end until it fits.",
      "Store indices in a decreasing-max deque and an increasing-min deque so extrema are always at the front.",
    ],
    inputFormat: [
      "longestSubarray(nums, limit) / longest_subarray(nums, limit)",
    ],
    outputFormat: ["One integer — max window length."],
    constraints: ["1 ≤ n ≤ 10⁵", "1 ≤ nums[i] ≤ 10⁹", "0 ≤ limit ≤ 10⁹"],
    examples: [
      {
        title: "Sample 1",
        input: "nums = [8, 2, 4, 7]\nlimit = 4",
        output: "2",
        note: "[2,4] or [4,7] — length 2.",
      },
      {
        title: "Sample 2",
        input: "nums = [10, 1, 2, 4, 7, 2]\nlimit = 5",
        output: "4",
        note: "[2,4,7,2] works.",
      },
      {
        title: "Sample 3",
        input: "nums = [4, 2, 2, 2, 4, 4, 2, 2]\nlimit = 0",
        output: "3",
      },
    ],
    intuition: [
      "Only max and min matter — not every pair.",
      "When max − min > limit, the window must lose its left edge (and drop stale deque heads).",
      "Answer is the max R−L+1 seen while the window is valid.",
    ],
    pictureCaption: "Sliding window; two deques track the tallest and shortest bars inside.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "All windows",
        vibe: "Correct. Dies at 1e5.",
        whyTry: "Confirm max−min definition before deques.",
        steps: ["For each L, expand R while max−min ≤ limit."],
        worksWhen: "n ≤ ~2000.",
        breaksWhen: "n = 1e5.",
        complexity: "O(n²) time, O(1) space.",
        timeComplexity: "O(n^2)",
        spaceComplexity: "O(1)",
        complexityProblem: ["Quadratic windows.", "Interview: “Two mono deques.”"],
        code: { python: LIMIT_BRUTE_PY, javascript: LIMIT_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Sliding window + two deques",
        vibe: "Screen classic.",
        whyTry: "Each index enters/leaves each deque once.",
        steps: [
          "Expand R; push into maxq / minq.",
          "While nums[maxq.front] − nums[minq.front] > limit, bump L and pop expired heads.",
          "Track best length.",
        ],
        worksWhen: "Contiguous window + max−min constraint.",
        breaksWhen: "Non-contiguous subsequence — different problem.",
        complexity: "O(n) time, O(n) space.",
        timeComplexity: "O(n)",
        spaceComplexity: "O(n)",
        interviewFix: [
          "1 · “Constraint is max − min ≤ limit.”",
          "2 · Two deques for live extrema.",
          "3 · Shrink L when violated.",
          "4 · Samples 2 / 4 / 3.",
        ],
        code: { python: LIMIT_OPT_PY, javascript: LIMIT_OPT_JS },
      },
    ],
    entryFn: "longestSubarray",
    entryFnPy: "longest_subarray",
    paramNames: ["nums", "limit"],
    starterCode: `/**
 * @param {number[]} nums
 * @param {number} limit
 * @return {number}
 */
function longestSubarray(nums, limit) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def longest_subarray(nums, limit):
    """Longest subarray with max - min <= limit."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[8, 2, 4, 7], 4], expected: 2 },
      { id: "ex2", label: "Case 2", args: [[10, 1, 2, 4, 7, 2], 5], expected: 4 },
      { id: "ex3", label: "Case 3", args: [[4, 2, 2, 2, 4, 4, 2, 2], 0], expected: 3 },
      { id: "ex4", label: "Case 4", args: [[1], 0], expected: 1 },
      { id: "ex5", label: "Case 5", args: [[1, 5, 6, 7], 1], expected: 2, hidden: true },
      { id: "ex6", label: "Case 6", args: [[1, 2, 3], 100], expected: 3, hidden: true },
    ],
    hints: [
      "You only need the window’s max and min.",
      "Two monotonic deques give O(1) extrema.",
      "Shrink the left pointer when max − min exceeds limit.",
    ],
    pitfalls: [
      "Storing values instead of indices in the deques (harder to expire).",
      "Forgetting to pop the front when it falls left of L.",
      "Off-by-one on best length.",
    ],
    checklist: ["Samples 2, 4, 3.", "Deque fronts are extrema.", "O(n) pops total."],
  },
  {
    slug: "jump-game-prime-3-steps",
    title: "Jump Game with Prime-3 Steps",
    companyId: "uber",
    company: "Uber",
    role: "SDE / OA",
    place: "Hack2Hire OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Hard",
    tags: ["Arrays", "DP", "Math", "Sieve"],
    pattern: "Sieve primes ending in 3 + path DP",
    sourceNote:
      "High-frequency Uber OA (Jump Game Prime / Prime-3 Steps) — variant of Jump Game VI. Original Loop practice framing; samples match public OA write-ups.",
    description:
      "Maximize the sum of landed cells jumping +1 or +prime ending in 3, ending at n−1.",
    promise: "Sieve the jump set once, then a forward DP fills every index.",
    background: [
      SITTING,
      FORMAT,
      "This is the signature Uber OA DP. DFS dies; sieve + DP is the intended finish.",
    ],
    statement: [
      "You are given an integer array arr. Start at index 0 (its value is already in your score). You must finish exactly at index n−1.",
      "From index i you may jump only right: to i+1, or to i+p where p is a prime whose last digit is 3 (3, 13, 23, 43, 53, … — not 33, 63, 93).",
      "Return the maximum possible sum of values at every index you land on (including start and end).",
    ],
    plainTalk: [
      "Precompute every prime ≤ n−1 that ends in 3; add the always-legal jump of 1.",
      "dp[i] = best score ending at i. Transition: from i, try each jump length into i+j.",
    ],
    inputFormat: ["maxJumpScore(arr) / max_jump_score(arr)"],
    outputFormat: ["One integer — maximum path sum."],
    constraints: ["1 ≤ n ≤ 10⁵", "−10⁴ ≤ arr[i] ≤ 10⁴"],
    examples: [
      {
        title: "Sample 1",
        input: "arr = [5, -100, 4, 10]",
        output: "15",
        note: "Jump 0→3 with step 3: 5+10.",
      },
      {
        title: "Sample 2",
        input: "arr = [4, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 20]",
        output: "24",
        note: "Jump 0→13 with step 13: 4+20.",
      },
      {
        title: "Sample 3",
        input: "arr = [7]",
        output: "7",
        note: "Already at the end.",
      },
    ],
    intuition: [
      "Negatives mean you want long prime-3 jumps that skip junk.",
      "Every index is reachable via +1, so dp is well-defined left to right.",
      "n = 1e5 ⇒ you need sieve + DP, not DFS.",
    ],
    pictureCaption: "Number line of scores; arcs of length 1 and primes ending in 3.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "DFS all paths",
        vibe: "Teaches the jump set. Explodes.",
        whyTry: "Hand-check tiny arrays before DP.",
        steps: ["Recurse with every legal jump; track max score at n−1."],
        worksWhen: "n ≤ ~20.",
        breaksWhen: "n hits hundreds.",
        complexity: "Exponential time.",
        timeComplexity: "O(exp)",
        spaceComplexity: "O(n)",
        complexityProblem: ["Branching on every jump.", "Interview: “Sieve + DP.”"],
        code: { python: JUMP_BRUTE_PY, javascript: JUMP_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Sieve + forward DP",
        vibe: "OA finish for the hard slot.",
        whyTry: "Each state transitions over a fixed jump list.",
        steps: [
          "Sieve primes up to n−1; keep those with % 10 == 3; prepend jump 1.",
          "dp[0] = arr[0]; for each i, for each jump j, relax dp[i+j].",
          "Return dp[n−1].",
        ],
        worksWhen: "Right-only jumps from a fixed length set.",
        breaksWhen: "Jumps both directions — different graph DP.",
        complexity: "O(n · P) time after O(n log log n) sieve (P = # primes ending in 3 ≤ n).",
        timeComplexity: "O(n * P)",
        spaceComplexity: "O(n)",
        interviewFix: [
          "1 · List legal jumps: 1 and primes ending in 3.",
          "2 · “dp[i] = best score landing on i.”",
          "3 · Samples 15 / 24 / 7.",
          "4 · Call out n=1e5 ⇒ no DFS.",
        ],
        code: { python: JUMP_OPT_PY, javascript: JUMP_OPT_JS },
      },
    ],
    entryFn: "maxJumpScore",
    entryFnPy: "max_jump_score",
    paramNames: ["arr"],
    starterCode: `/**
 * @param {number[]} arr
 * @return {number}
 */
function maxJumpScore(arr) {
  // Write your code here, then return the answer
}

function primesEnding3(limit) {
  // optional helper
}
`,
    starterCodePy: `def max_jump_score(arr):
    """Max score jumping +1 or +prime ending in 3, ending at n-1."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[5, -100, 4, 10]], expected: 15 },
      {
        id: "ex2",
        label: "Case 2",
        args: [[4, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 20]],
        expected: 24,
      },
      { id: "ex3", label: "Case 3", args: [[7]], expected: 7 },
      { id: "ex4", label: "Case 4", args: [[1, 2, 3]], expected: 6 },
      { id: "ex5", label: "Case 5", args: [[10, -5, -5, 10]], expected: 20, hidden: true },
      { id: "ex6", label: "Case 6", args: [[-1, -1, -1]], expected: -3, hidden: true },
    ],
    hints: [
      "Legal steps: +1, or +p for prime p ending in digit 3.",
      "Sieve once, then dp[i] = arr[i] + best predecessor.",
      "n = 1 → return arr[0].",
    ],
    pitfalls: [
      "Treating 33 / 63 as valid jumps (not prime).",
      "Forgetting the mandatory +1 jump.",
      "DFS on n near 1e5.",
    ],
    checklist: [
      "Primes ending in 3 only.",
      "Samples 15 and 24.",
      "dp[n−1] after forward relax.",
    ],
  },
];
