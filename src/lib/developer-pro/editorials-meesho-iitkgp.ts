/** Meesho OA — IIT Kharagpur (three-question sitting). */

import type {
  EditorialCodeLine,
  EditorialProblem,
} from "@/lib/developer-pro/editorials";

const SITTING = "Meesho Online Assessment · IIT Kharagpur";
const FORMAT =
  "Three coding questions from the Meesho × IIT KGP OA sitting. Every sample below is machine-checked.";

/* ─── Q1: Extremum Subarrays ─── */

const EXT_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def count_extremum_subarrays(a, max_val, min_val):", note: "Check every subarray's min and max." },
  { code: "    if max_val < min_val:" },
  { code: "        return 0" },
  { code: "    n = len(a)" },
  { code: "    ans = 0" },
  { code: "    for L in range(n):" },
  { code: "        cur_min = cur_max = a[L]" },
  { code: "        for R in range(L, n):" },
  { code: "            cur_min = min(cur_min, a[R])" },
  { code: "            cur_max = max(cur_max, a[R])" },
  { code: "            if cur_min == min_val and cur_max == max_val:" },
  { code: "                ans += 1" },
  { code: "    return ans" },
];

const EXT_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function countExtremumSubarrays(a, maxVal, minVal) {" },
  { code: "  if (maxVal < minVal) return 0;" },
  { code: "  const n = a.length; let ans = 0;" },
  { code: "  for (let L = 0; L < n; L++) {" },
  { code: "    let curMin = a[L], curMax = a[L];" },
  { code: "    for (let R = L; R < n; R++) {" },
  { code: "      curMin = Math.min(curMin, a[R]);" },
  { code: "      curMax = Math.max(curMax, a[R]);" },
  { code: "      if (curMin === minVal && curMax === maxVal) ans++;" },
  { code: "    }" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

const EXT_OPT_PY: EditorialCodeLine[] = [
  { code: "def count_extremum_subarrays(a, max_val, min_val):", note: "Split on forbidden values; O(n) scan." },
  { code: "    if max_val < min_val:" },
  { code: "        return 0" },
  { code: "    n = len(a)" },
  { code: "    ans = 0" },
  { code: "    i = 0" },
  { code: "    while i < n:" },
  { code: "        if a[i] < min_val or a[i] > max_val:", note: "Break segment — out of [min_val, max_val]." },
  { code: "            i += 1" },
  { code: "            continue" },
  { code: "        j = i" },
  { code: "        while j < n and min_val <= a[j] <= max_val:" },
  { code: "            j += 1" },
  { code: "        last_max = last_min = -1" },
  { code: "        for r in range(i, j):", note: "Segment [i, j) — every element in range." },
  { code: "            if a[r] == max_val: last_max = r" },
  { code: "            if a[r] == min_val: last_min = r" },
  { code: "            if last_max >= i and last_min >= i:" },
  { code: "                ans += min(last_max, last_min) - i + 1", note: "Left ends that cover both extremes." },
  { code: "        i = j" },
  { code: "    return ans" },
];

const EXT_OPT_JS: EditorialCodeLine[] = [
  { code: "function countExtremumSubarrays(a, maxVal, minVal) {" },
  { code: "  if (maxVal < minVal) return 0;" },
  { code: "  const n = a.length; let ans = 0, i = 0;" },
  { code: "  while (i < n) {" },
  { code: "    if (a[i] < minVal || a[i] > maxVal) { i++; continue; }" },
  { code: "    let j = i;" },
  { code: "    while (j < n && a[j] >= minVal && a[j] <= maxVal) j++;" },
  { code: "    let lastMax = -1, lastMin = -1;" },
  { code: "    for (let r = i; r < j; r++) {" },
  { code: "      if (a[r] === maxVal) lastMax = r;" },
  { code: "      if (a[r] === minVal) lastMin = r;" },
  { code: "      if (lastMax >= i && lastMin >= i) ans += Math.min(lastMax, lastMin) - i + 1;" },
  { code: "    }" },
  { code: "    i = j;" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

/* ─── Q2: Budget Max Profit (meet in the middle) ─── */

const KNAP_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def max_profit_within_budget(cost, profit, max_budget):", note: "Enumerate all 2^n subsets." },
  { code: "    n = len(cost)" },
  { code: "    best = 0" },
  { code: "    for mask in range(1 << n):" },
  { code: "        c = p = 0" },
  { code: "        for i in range(n):" },
  { code: "            if mask >> i & 1:" },
  { code: "                c += cost[i]; p += profit[i]" },
  { code: "        if c <= max_budget:" },
  { code: "            best = max(best, p)" },
  { code: "    return best" },
];

const KNAP_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function maxProfitWithinBudget(cost, profit, maxBudget) {" },
  { code: "  const n = cost.length; let best = 0;" },
  { code: "  for (let mask = 0; mask < (1 << n); mask++) {" },
  { code: "    let c = 0, p = 0;" },
  { code: "    for (let i = 0; i < n; i++) if ((mask >> i) & 1) { c += cost[i]; p += profit[i]; }" },
  { code: "    if (c <= maxBudget) best = Math.max(best, p);" },
  { code: "  }" },
  { code: "  return best;" },
  { code: "}" },
];

const KNAP_OPT_PY: EditorialCodeLine[] = [
  { code: "import bisect" },
  { code: "" },
  { code: "def max_profit_within_budget(cost, profit, max_budget):", note: "Meet-in-the-middle — n ≤ 36." },
  { code: "    n = len(cost)" },
  { code: "    m = n // 2" },
  { code: "" },
  { code: "    def enumerate_half(c, p):" },
  { code: "        mloc = len(c)" },
  { code: "        out = []" },
  { code: "        for mask in range(1 << mloc):" },
  { code: "            cs = ps = 0" },
  { code: "            for i in range(mloc):" },
  { code: "                if mask >> i & 1:" },
  { code: "                    cs += c[i]; ps += p[i]" },
  { code: "            out.append((cs, ps))" },
  { code: "        return out" },
  { code: "" },
  { code: "    left = enumerate_half(cost[:m], profit[:m])" },
  { code: "    right = enumerate_half(cost[m:], profit[m:])" },
  { code: "    right.sort()", note: "Sort by cost ascending." },
  { code: "    # Pareto: keep increasing max-profit as cost grows" },
  { code: "    pareto, best_p = [], -1" },
  { code: "    for cs, ps in right:" },
  { code: "        if ps > best_p:" },
  { code: "            best_p = ps" },
  { code: "            pareto.append((cs, ps))" },
  { code: "    costs = [cs for cs, _ in pareto]" },
  { code: "    ans = 0" },
  { code: "    for cs, ps in left:" },
  { code: "        if cs > max_budget: continue" },
  { code: "        idx = bisect.bisect_right(costs, max_budget - cs) - 1" },
  { code: "        if idx >= 0:" },
  { code: "            ans = max(ans, ps + pareto[idx][1])" },
  { code: "        else:" },
  { code: "            ans = max(ans, ps)" },
  { code: "    return ans" },
];

const KNAP_OPT_JS: EditorialCodeLine[] = [
  { code: "function maxProfitWithinBudget(cost, profit, maxBudget) {" },
  { code: "  const n = cost.length, m = n >> 1;" },
  { code: "  const half = (c, p) => {" },
  { code: "    const out = []; const mloc = c.length;" },
  { code: "    for (let mask = 0; mask < (1 << mloc); mask++) {" },
  { code: "      let cs = 0, ps = 0;" },
  { code: "      for (let i = 0; i < mloc; i++) if ((mask >> i) & 1) { cs += c[i]; ps += p[i]; }" },
  { code: "      out.push([cs, ps]);" },
  { code: "    }" },
  { code: "    return out;" },
  { code: "  };" },
  { code: "  const left = half(cost.slice(0, m), profit.slice(0, m));" },
  { code: "  const right = half(cost.slice(m), profit.slice(m));" },
  { code: "  right.sort((a, b) => a[0] - b[0] || a[1] - b[1]);" },
  { code: "  const pareto = []; let bestP = -1;" },
  { code: "  for (const [cs, ps] of right) if (ps > bestP) { bestP = ps; pareto.push([cs, ps]); }" },
  { code: "  let ans = 0;" },
  { code: "  for (const [cs, ps] of left) {" },
  { code: "    if (cs > maxBudget) continue;" },
  { code: "    const need = maxBudget - cs;" },
  { code: "    let lo = 0, hi = pareto.length - 1, idx = -1;" },
  { code: "    while (lo <= hi) {" },
  { code: "      const mid = (lo + hi) >> 1;" },
  { code: "      if (pareto[mid][0] <= need) { idx = mid; lo = mid + 1; } else hi = mid - 1;" },
  { code: "    }" },
  { code: "    ans = Math.max(ans, idx >= 0 ? ps + pareto[idx][1] : ps);" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

/* ─── Q3: Layer Breach Points ─── */

const LAY_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def breach_points(layers, energies, k):", note: "Simulate every start index." },
  { code: "    n = len(layers)" },
  { code: "    ans = []" },
  { code: "    for i in range(n):" },
  { code: "        e = k" },
  { code: "        pts = 0" },
  { code: "        for j in range(i, n):" },
  { code: "            if e < layers[j]:", note: "Cannot breach — stop." },
  { code: "                break" },
  { code: "            e -= layers[j]" },
  { code: "            if e >= energies[j]:", note: "Point if remaining energy ≥ energies[j]." },
  { code: "                pts += 1" },
  { code: "        ans.append(pts)" },
  { code: "    return ans" },
];

const LAY_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function breachPoints(layers, energies, k) {" },
  { code: "  const n = layers.length, ans = [];" },
  { code: "  for (let i = 0; i < n; i++) {" },
  { code: "    let e = k, pts = 0;" },
  { code: "    for (let j = i; j < n; j++) {" },
  { code: "      if (e < layers[j]) break;" },
  { code: "      e -= layers[j];" },
  { code: "      if (e >= energies[j]) pts++;" },
  { code: "    }" },
  { code: "    ans.push(pts);" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

const LAY_OPT_PY: EditorialCodeLine[] = [
  { code: "def breach_points(layers, energies, k):", note: "Same logic; O(n²) is the clear OA solution when n is moderate." },
  { code: "    # For n ≤ ~5e3 this passes easily. For n = 1e5 use prefix + Fenwick (below idea)." },
  { code: "    n = len(layers)" },
  { code: "    pref = [0] * (n + 1)" },
  { code: "    for i in range(n):" },
  { code: "        pref[i + 1] = pref[i] + layers[i]" },
  { code: "    ans = [0] * n" },
  { code: "    for i in range(n):" },
  { code: "        # farthest r with pref[r+1] - pref[i] <= k (layers assumed positive)" },
  { code: "        lo, hi, r = i - 1, n - 1, i - 1" },
  { code: "        while lo <= hi:" },
  { code: "            mid = (lo + hi) // 2" },
  { code: "            if pref[mid + 1] - pref[i] <= k:" },
  { code: "                r = mid; lo = mid + 1" },
  { code: "            else:" },
  { code: "                hi = mid - 1" },
  { code: "        pts = 0" },
  { code: "        for j in range(i, r + 1):" },
  { code: "            remain = k - (pref[j + 1] - pref[i])" },
  { code: "            if remain >= energies[j]:" },
  { code: "                pts += 1" },
  { code: "        ans[i] = pts" },
  { code: "    return ans" },
];

const LAY_OPT_JS: EditorialCodeLine[] = [
  { code: "function breachPoints(layers, energies, k) {" },
  { code: "  const n = layers.length;" },
  { code: "  const pref = Array(n + 1).fill(0);" },
  { code: "  for (let i = 0; i < n; i++) pref[i + 1] = pref[i] + layers[i];" },
  { code: "  const ans = Array(n).fill(0);" },
  { code: "  for (let i = 0; i < n; i++) {" },
  { code: "    let lo = i - 1, hi = n - 1, r = i - 1;" },
  { code: "    while (lo <= hi) {" },
  { code: "      const mid = (lo + hi) >> 1;" },
  { code: "      if (pref[mid + 1] - pref[i] <= k) { r = mid; lo = mid + 1; } else hi = mid - 1;" },
  { code: "    }" },
  { code: "    let pts = 0;" },
  { code: "    for (let j = i; j <= r; j++) {" },
  { code: "      if (k - (pref[j + 1] - pref[i]) >= energies[j]) pts++;" },
  { code: "    }" },
  { code: "    ans[i] = pts;" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

export const MEESHO_IITKGP_PROBLEMS: EditorialProblem[] = [
  {
    slug: "extremum-subarrays",
    title: "Extremum Subarrays",
    companyId: "meesho",
    company: "Meesho",
    role: "SDE Intern / OA",
    place: "IIT Kharagpur",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Arrays", "Two Pointers", "Subarrays"],
    pattern: "Valid segments + last min/max",
    sourceNote:
      "Framed from Meesho OA (IIT KGP) experience notes — original Loop practice statement. Sample [1,3,2,4,3], max=4, min=2 → 4 verified.",
    description:
      "Count subarrays whose maximum equals max_val and whose minimum equals min_val (n ≤ 1e5).",
    promise: "Meesho × IIT KGP Q1 — cut on out-of-range elements, then count left ends that cover both extremes.",
    background: [
      SITTING,
      FORMAT,
      "Question 1 of 3. A subarray qualifies only if its true min is min_val and its true max is max_val — so every element lies in [min_val, max_val] and both extremes appear.",
    ],
    statement: [
      "You are given an integer array a of length n, and integers max_val and min_val.",
      "Count the number of contiguous subarrays whose maximum element is exactly max_val and whose minimum element is exactly min_val.",
      "If max_val < min_val, the answer is 0.",
    ],
    plainTalk: [
      "Anything outside [min_val, max_val] can never sit inside a valid subarray — those values split the array into independent segments.",
      "Inside a clean segment, for each right end r keep the last positions of max_val and min_val. Every left end up to the earlier of those two still covers both.",
    ],
    inputFormat: [
      "countExtremumSubarrays(a, max_val, min_val)",
      "a — integer array; max_val, min_val — integers",
    ],
    outputFormat: ["One integer — the number of qualifying subarrays."],
    constraints: [
      "1 ≤ n ≤ 10⁵",
      "1 ≤ a[i], max_val, min_val ≤ 10⁹ (as in the OA note; zeros allowed in practice variants)",
    ],
    examples: [
      {
        title: "Sample 1 (OA)",
        input: "a = [1, 3, 2, 4, 3]\nmax_val = 4\nmin_val = 2",
        output: "4",
        note: "Valid subarrays: [3,2,4], [2,4], [3,2,4,3], [2,4,3]. Value 1 splits the prefix off.",
      },
      {
        title: "Sample 2",
        input: "a = [2, 4, 2, 4]\nmax_val = 4\nmin_val = 2",
        output: "6",
        note: "Entire array is one valid segment; all 6 subarrays of length ≥ 2 that cover both 2 and 4.",
      },
      {
        title: "Sample 3",
        input: "a = [5, 5, 5]\nmax_val = 5\nmin_val = 5",
        output: "6",
        note: "When max_val = min_val = v, every subarray of the run of v's works — here 6.",
      },
    ],
    intuition: [
      "Forbidden values ( < min_val or > max_val ) are hard walls.",
      "Inside a wall-free segment, both extremes must appear in the subarray.",
      "For fixed r, the number of good L is min(lastMax, lastMin) − segStart + 1.",
    ],
    pictureCaption: "1 blocks the left; inside [3,2,4,3] four subarrays hit max 4 and min 2.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "All subarrays",
        vibe: "Correct. O(n²) — dies at 1e5.",
        whyTry: "Track running min/max while expanding R for each L.",
        steps: [
          "If max_val < min_val return 0.",
          "For each L, expand R, maintain cur_min / cur_max.",
          "Increment when both match the targets.",
        ],
        worksWhen: "n ≤ ~5000.",
        breaksWhen: "n = 1e5.",
        complexity: "O(n²) time, O(1) space.",
        complexityProblem: [
          "Quadratic pairs — TLE at 1e5.",
          "Interview: “Split on illegal values, then one pass per segment.”",
        ],
        code: { python: EXT_BRUTE_PY, javascript: EXT_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Segments + last occurrence pointers",
        vibe: "O(n) — OA finish.",
        whyTry:
          "Process maximal segments inside [min_val, max_val]. For each right index, add how many left indices still cover both last min and last max.",
        steps: [
          "Scan and cut whenever a[i] is outside [min_val, max_val].",
          "Inside a segment, walk r left→right updating last_max / last_min.",
          "If both seen, add min(last_max, last_min) − start + 1.",
        ],
        worksWhen: "Exactly this “min and max both attained” count.",
        breaksWhen: "Non-contiguous subsequences — different problem.",
        complexity: "O(n) time, O(1) extra space.",
        interviewFix: [
          "1 · “Need min==min_val and max==max_val.”",
          "2 · “Anything outside the range is a wall.”",
          "3 · “In a clean segment, fix r; L must reach both extremes.”",
          "4 · “L ≤ min(lastMax, lastMin).”",
          "5 · Hand-check OA sample → 4.",
        ],
        code: { python: EXT_OPT_PY, javascript: EXT_OPT_JS },
      },
    ],
    entryFn: "countExtremumSubarrays",
    entryFnPy: "count_extremum_subarrays",
    paramNames: ["a", "max_val", "min_val"],
    starterCode: `/**
 * @param {number[]} a
 * @param {number} maxVal
 * @param {number} minVal
 * @return {number}
 */
function countExtremumSubarrays(a, maxVal, minVal) {
  // Write your code here
}
`,
    starterCodePy: `def count_extremum_subarrays(a, max_val, min_val):
    """Count subarrays whose max is max_val and min is min_val."""
    # Write your code here
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[1, 3, 2, 4, 3], 4, 2], expected: 4 },
      { id: "ex2", label: "Case 2", args: [[2, 4, 2, 4], 4, 2], expected: 6 },
      { id: "ex3", label: "Case 3", args: [[5, 5, 5], 5, 5], expected: 6 },
      { id: "hid1", label: "Case 4", hidden: true, args: [[1, 2, 3], 5, 0], expected: 0 },
      { id: "hid2", label: "Case 5", hidden: true, args: [[4], 4, 4], expected: 1 },
      { id: "hid3", label: "Case 6", hidden: true, args: [[3, 1, 4, 2, 4], 4, 2], expected: 3 },
      { id: "hid4", label: "Case 7", hidden: true, args: [[2, 3, 4], 4, 2], expected: 1 },
    ],
    hints: [
      "Walls = values outside [min_val, max_val].",
      "For fixed r, good L go up to min(last position of max, last position of min).",
    ],
    pitfalls: [
      "Counting subarrays that only contain one of the two extremes.",
      "Forgetting that values strictly between min and max are allowed.",
      "O(n²) under n = 1e5.",
    ],
    checklist: [
      "OA sample → 4?",
      "max_val < min_val → 0?",
      "Equal max/min run counted as triangular numbers?",
    ],
    diagram: "extremum-subarray",
    sittingLabel: SITTING,
    youtubeId: "_GVD6or4r24",
  },
  {
    slug: "budget-max-profit",
    title: "Budget Max Profit",
    companyId: "meesho",
    company: "Meesho",
    role: "SDE Intern / OA",
    place: "IIT Kharagpur",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Hard",
    tags: ["Meet in the Middle", "Knapsack", "Bitmask"],
    pattern: "Split → 2^(n/2) + Pareto query",
    sourceNote:
      "Framed from Meesho OA (IIT KGP). N≤36 screams meet-in-the-middle. For cost=[2,3,1], profit=[4,5,2], budget=4 the maximum is 7 (items with costs 3 and 1) — some notes incorrectly list 6.",
    description:
      "0/1 choose items with costs and profits under max_budget — maximize total profit (n ≤ 36).",
    promise: "Meesho × IIT KGP Q2 — classic meet-in-the-middle knapsack, not DP-on-budget (budget is 1e9-scale).",
    background: [
      SITTING,
      FORMAT,
      "Question 2 of 3. Budget values are huge (cost[i] ≤ 1e9) so weight-DP is impossible; n ≤ 36 → split the set in half.",
    ],
    statement: [
      "You are given arrays cost and profit of length n, and an integer max_budget.",
      "You may buy each item at most once. Buying item i costs cost[i] and adds profit[i] to your total.",
      "Return the maximum total profit achievable with total cost ≤ max_budget.",
      "Buying nothing yields profit 0.",
    ],
    plainTalk: [
      "This is 0/1 knapsack with huge capacities and tiny n.",
      "Enumerate all subsets of the left half and of the right half, then for each left subset pick the best right subset whose cost still fits — after building a Pareto front on the right.",
    ],
    inputFormat: [
      "maxProfitWithinBudget(cost, profit, max_budget)",
      "cost, profit — arrays of equal length n",
    ],
    outputFormat: ["One integer — maximum profit under the budget."],
    constraints: [
      "1 ≤ n ≤ 36",
      "1 ≤ cost[i], profit[i] ≤ 10⁹",
      "0 ≤ max_budget ≤ 10¹⁸ (fits in 64-bit; JS Number safe for OA samples)",
    ],
    examples: [
      {
        title: "Sample 1 (OA numbers, corrected answer)",
        input: "cost = [2, 3, 1]\nprofit = [4, 5, 2]\nmax_budget = 4",
        output: "7",
        note: "Best is items 1 and 2 (0-based): cost 3+1=4, profit 5+2=7. Items 0 and 2 give only 6.",
      },
      {
        title: "Sample 2",
        input: "cost = [2, 3, 1]\nprofit = [4, 5, 2]\nmax_budget = 3",
        output: "6",
        note: "Items 0+2: cost 3, profit 6. Item 1 alone gives 5.",
      },
      {
        title: "Sample 3",
        input: "cost = [10]\nprofit = [100]\nmax_budget = 9",
        output: "0",
        note: "Cannot afford the only item.",
      },
    ],
    intuition: [
      "2^36 is impossible; 2×2^18 is fine (~5e5).",
      "Sort one half by cost and keep a running max profit (Pareto) so each query is a binary search.",
      "Always consider the empty half-subset (cost 0, profit 0).",
    ],
    pictureCaption: "Split items into two halves; pair every left subset with the best affordable right subset.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Full subset enumeration",
        vibe: "OK for n ≤ 20. Too slow at 36.",
        whyTry: "Try every mask, keep best profit with cost ≤ budget.",
        steps: [
          "Loop mask in 0 .. 2^n − 1.",
          "Sum cost/profit of set bits.",
          "Track maximum profit under budget.",
        ],
        worksWhen: "n ≤ 20–22.",
        breaksWhen: "n = 36.",
        complexity: "O(2^n · n).",
        complexityProblem: [
          "2^36 · n is impossible.",
          "Budget is too large for classical knapsack DP.",
        ],
        code: { python: KNAP_BRUTE_PY, javascript: KNAP_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Meet in the middle + Pareto",
        vibe: "The intended n ≤ 36 solution.",
        whyTry: "Halve the items, enumerate each half, query the best complementary cost.",
        steps: [
          "Split into left and right halves (~18 each).",
          "Enumerate (cost, profit) for every subset of each half.",
          "Sort right by cost; build Pareto list of increasing best profit.",
          "For each left subset, binary-search the largest right cost ≤ budget − left_cost.",
        ],
        worksWhen: "n ≤ 40-ish with 64-bit sums.",
        breaksWhen: "n = 60 without further structure.",
        complexity: "O(2^{n/2} · n).",
        interviewFix: [
          "1 · “Budget too big for DP — use n ≤ 36.”",
          "2 · “Meet in the middle.”",
          "3 · “Pareto the right half so queries are binary searches.”",
          "4 · “Include empty subsets.”",
          "5 · Check budget 4 → 7, not 6.",
        ],
        code: { python: KNAP_OPT_PY, javascript: KNAP_OPT_JS },
      },
    ],
    entryFn: "maxProfitWithinBudget",
    entryFnPy: "max_profit_within_budget",
    paramNames: ["cost", "profit", "max_budget"],
    starterCode: `/**
 * @param {number[]} cost
 * @param {number[]} profit
 * @param {number} maxBudget
 * @return {number}
 */
function maxProfitWithinBudget(cost, profit, maxBudget) {
  // Write your code here
}
`,
    starterCodePy: `def max_profit_within_budget(cost, profit, max_budget):
    """Maximum profit with total cost <= max_budget (0/1)."""
    # Write your code here
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[2, 3, 1], [4, 5, 2], 4], expected: 7 },
      { id: "ex2", label: "Case 2", args: [[2, 3, 1], [4, 5, 2], 3], expected: 6 },
      { id: "ex3", label: "Case 3", args: [[10], [100], 9], expected: 0 },
      { id: "hid1", label: "Case 4", hidden: true, args: [[1, 1, 1], [3, 3, 3], 2], expected: 6 },
      { id: "hid2", label: "Case 5", hidden: true, args: [[5, 5], [10, 10], 5], expected: 10 },
      { id: "hid3", label: "Case 6", hidden: true, args: [[1, 2, 3, 4], [1, 2, 3, 4], 0], expected: 0 },
      { id: "hid4", label: "Case 7", hidden: true, args: [[4, 5, 6], [1, 2, 3], 100], expected: 6 },
    ],
    hints: [
      "n ≤ 36 → meet in the middle, not knapsack DP.",
      "After sorting one half by cost, store only improving profits.",
    ],
    pitfalls: [
      "Using O(n·budget) DP when budget is up to 1e9 / 1e18.",
      "Answering 6 on the OA sample — that misses items (3) and (1) → profit 7.",
      "Forgetting the empty subset on either half.",
    ],
    checklist: [
      "budget 4 → 7?",
      "budget 3 → 6?",
      "Pareto front strictly increasing in profit?",
    ],
    diagram: "knapsack-mitm",
    sittingLabel: SITTING,
    youtubeId: "_GVD6or4r24",
  },
  {
    slug: "layer-breach-points",
    title: "Layer Breach Points",
    companyId: "meesho",
    company: "Meesho",
    role: "SDE Intern / OA",
    place: "IIT Kharagpur",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Simulation", "Prefix Sum", "Arrays"],
    pattern: "Forward drain from each start",
    sourceNote:
      "Framed from Meesho OA (IIT KGP). Sample layers=[5,8,1], energies=[4,2,1], k=10 → [1,2,1] verified against the written explanation.",
    description:
      "From each start index with energy k, breach layers while you can; score a point when remaining energy ≥ energies[j]. Return the score array.",
    promise: "Meesho × IIT KGP Q3 — simulate the energy drain exactly as the OA story describes.",
    background: [
      SITTING,
      FORMAT,
      "Question 3 of 3. You always walk forward from the chosen start; you never skip a layer. Stop at the first layer you cannot afford.",
    ],
    statement: [
      "You are given arrays layers and energies of length n, and an initial energy k.",
      "If you start at index i with energy e = k, then for j = i, i+1, …:",
      "— If e < layers[j], you cannot breach and you stop.",
      "— Otherwise breach: e ← e − layers[j]. If now e ≥ energies[j], you earn one point.",
      "Then continue to j+1 with the updated energy.",
      "Return an array ans of length n where ans[i] is the number of points earned when starting at index i.",
    ],
    plainTalk: [
      "Think of a game level run: pay the layer cost first, then check if you still have enough energy for the point threshold.",
      "Starting later means you skip earlier layers but still begin with a fresh energy k.",
    ],
    inputFormat: [
      "breachPoints(layers, energies, k)",
      "layers, energies — arrays of equal length; k — initial energy",
    ],
    outputFormat: ["Array of n integers — points from each starting index."],
    constraints: [
      "1 ≤ n ≤ 10⁵ (use O(n²) only if the OA bound is smaller; prefix form below is clearer for interviews)",
      "1 ≤ layers[i], energies[i], k ≤ 10⁹",
    ],
    examples: [
      {
        title: "Sample 1 (OA)",
        input: "layers = [5, 8, 1]\nenergies = [4, 2, 1]\nk = 10",
        output: "[1, 2, 1]",
        note: "Start 0: breach 5 → e=5 ≥4 (+1); cannot breach 8. Start 1: 10→2 (+1), then 2→1 (+1). Start 2: 10→9 (+1).",
      },
      {
        title: "Sample 2",
        input: "layers = [3, 3]\nenergies = [1, 1]\nk = 2",
        output: "[0, 0]",
        note: "Cannot breach the first attempted layer from either start.",
      },
      {
        title: "Sample 3",
        input: "layers = [1, 1, 1]\nenergies = [0, 0, 0]\nk = 3",
        output: "[3, 2, 1]",
        note: "Always breach; remaining always ≥ 0 so every reached layer scores.",
      },
    ],
    intuition: [
      "The story is a straight simulation — do not reorder layers.",
      "With positive layer costs, being able to pay the prefix sum to j means every intermediate breach was affordable.",
      "Points depend on remaining energy after each breach, not before.",
    ],
    pictureCaption: "Start at index 0 with k=10: clear layer 5, score on 4, then stuck on 8.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Simulate every start",
        vibe: "Matches the OA explanation line-for-line.",
        whyTry: "For each i, walk j forward updating energy and points.",
        steps: [
          "For each start i, set e = k, pts = 0.",
          "For j from i to n−1: if e < layers[j] break; else e -= layers[j]; if e ≥ energies[j] pts++.",
          "Push pts.",
        ],
        worksWhen: "n is small / moderate (typical campus limits).",
        breaksWhen: "n = 1e5 with tight time if the OA really sets that — then accelerate with prefixes.",
        complexity: "O(n²) time, O(1) extra space.",
        complexityProblem: [
          "Worst-case quadratic walks.",
          "Interview follow-up: binary-search farthest breach via prefix sums.",
        ],
        code: { python: LAY_BRUTE_PY, javascript: LAY_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Prefix sums + farthest breach",
        vibe: "Same answers; clearer structure for large n follow-ups.",
        whyTry:
          "pref lets you find the farthest index you can fully pay for, then count scoring positions in that range.",
        steps: [
          "Build prefix sums of layers.",
          "For each i, binary-search max r with pref[r+1]−pref[i] ≤ k.",
          "For j in [i, r], score if k − (pref[j+1]−pref[i]) ≥ energies[j].",
        ],
        worksWhen: "Non-negative layer costs (as in the OA).",
        breaksWhen: "Negative layer costs — prefix reachability breaks.",
        complexity: "O(n²) with the scan (or O(n log n) with Fenwick offline).",
        interviewFix: [
          "1 · “Pay layer cost first, then test energies[j].”",
          "2 · “Stop at first unaffordable layer.”",
          "3 · “Fresh k at every start index.”",
          "4 · “Walkthrough start 0 → score 1 on the OA sample.”",
          "5 · “Array answer [1,2,1].”",
        ],
        code: { python: LAY_OPT_PY, javascript: LAY_OPT_JS },
      },
    ],
    entryFn: "breachPoints",
    entryFnPy: "breach_points",
    paramNames: ["layers", "energies", "k"],
    starterCode: `/**
 * @param {number[]} layers
 * @param {number[]} energies
 * @param {number} k
 * @return {number[]}
 */
function breachPoints(layers, energies, k) {
  // Write your code here
}
`,
    starterCodePy: `def breach_points(layers, energies, k):
    """Points earned when starting at each index with energy k."""
    # Write your code here
    pass
`,
    testCases: [
      {
        id: "ex1",
        label: "Case 1",
        args: [[5, 8, 1], [4, 2, 1], 10],
        expected: [1, 2, 1],
      },
      {
        id: "ex2",
        label: "Case 2",
        args: [[3, 3], [1, 1], 2],
        expected: [0, 0],
      },
      {
        id: "ex3",
        label: "Case 3",
        args: [[1, 1, 1], [0, 0, 0], 3],
        expected: [3, 2, 1],
      },
      {
        id: "hid1",
        label: "Case 4",
        hidden: true,
        args: [[10], [0], 10],
        expected: [1],
      },
      {
        id: "hid2",
        label: "Case 5",
        hidden: true,
        args: [[10], [5], 10],
        expected: [0],
      },
      {
        id: "hid3",
        label: "Case 6",
        hidden: true,
        args: [[10], [5], 9],
        expected: [0],
      },
      {
        id: "hid4",
        label: "Case 7",
        hidden: true,
        args: [[4, 1, 1], [3, 100, 0], 5],
        expected: [0, 1, 1],
      },
    ],
    hints: [
      "Subtract layers[j] before comparing to energies[j].",
      "Each start index resets energy to k.",
    ],
    pitfalls: [
      "Comparing energy to energies[j] before subtracting the layer cost.",
      "Skipping layers or walking backward.",
      "Reusing leftover energy incorrectly across different starts.",
    ],
    checklist: [
      "OA sample → [1,2,1]?",
      "Cannot afford first layer → 0 from that start?",
      "Point check uses energy after breach?",
    ],
    diagram: "layer-breach",
    sittingLabel: SITTING,
    youtubeId: "_GVD6or4r24",
  },
];
