/** Meesho OA extras — Drive Archive screenshots + Meesho(3) sitting (beyond IIT KGP trio). */

import type {
  EditorialCodeLine,
  EditorialProblem,
} from "@/lib/developer-pro/editorials";

const SITTING_A = "Meesho Online Assessment · screenshot sitting";
const SITTING_B = "Meesho Online Assessment · Meesho(3) pack";
const FORMAT =
  "Additional Meesho coding prompts from the shared Drive Archive (beyond the IIT KGP three).";

/* ── Interesting pairs ── */
const PAIR_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def find_interesting_pairs(arr, sum_val):", note: "Try every unordered pair." },
  { code: "    n, ans = len(arr), 0" },
  { code: "    for i in range(n):" },
  { code: "        for j in range(i + 1, n):" },
  { code: "            a, b = arr[i], arr[j]" },
  { code: "            if abs(a - b) + abs(a + b) == sum_val: ans += 1" },
  { code: "    return ans" },
];
const PAIR_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function findInterestingPairs(arr, sumVal) {" },
  { code: "  let ans = 0;" },
  { code: "  for (let i = 0; i < arr.length; i++)" },
  { code: "    for (let j = i + 1; j < arr.length; j++) {" },
  { code: "      const a = arr[i], b = arr[j];" },
  { code: "      if (Math.abs(a - b) + Math.abs(a + b) === sumVal) ans++;" },
  { code: "    }" },
  { code: "  return ans;" },
  { code: "}" },
];
const PAIR_OPT_PY: EditorialCodeLine[] = [
  { code: "def find_interesting_pairs(arr, sum_val):", note: "|a−b|+|a+b| = 2·max(|a|,|b|)." },
  { code: "    if sum_val % 2: return 0" },
  { code: "    half = sum_val // 2" },
  { code: "    eq = less = 0" },
  { code: "    for x in arr:" },
  { code: "        a = abs(x)" },
  { code: "        if a == half: eq += 1" },
  { code: "        elif a < half: less += 1" },
  { code: "    return eq * (eq - 1) // 2 + eq * less", note: "Need max = half, other ≤ half." },
];
const PAIR_OPT_JS: EditorialCodeLine[] = [
  { code: "function findInterestingPairs(arr, sumVal) {" },
  { code: "  if (sumVal % 2) return 0;" },
  { code: "  const half = sumVal / 2;" },
  { code: "  let eq = 0, less = 0;" },
  { code: "  for (const x of arr) {" },
  { code: "    const a = Math.abs(x);" },
  { code: "    if (a === half) eq++;" },
  { code: "    else if (a < half) less++;" },
  { code: "  }" },
  { code: "  return (eq * (eq - 1)) / 2 + eq * less;" },
  { code: "}" },
];

/* ── Lexo minimal ── */
const LEX_BRUTE_PY: EditorialCodeLine[] = [
  { code: "from collections import deque" },
  { code: "" },
  { code: "def get_lexo_minimal_string(s, arr, brr):", note: "BFS all reachable permutations — TLE." },
  { code: "    start = s" },
  { code: "    seen = {start}" },
  { code: "    q = deque([start])" },
  { code: "    best = start" },
  { code: "    while q:" },
  { code: "        cur = q.popleft()" },
  { code: "        if cur < best: best = cur" },
  { code: "        chars = list(cur)" },
  { code: "        for a, b in zip(arr, brr):" },
  { code: "            chars[a], chars[b] = chars[b], chars[a]" },
  { code: "            nxt = ''.join(chars)" },
  { code: "            chars[a], chars[b] = chars[b], chars[a]" },
  { code: "            if nxt not in seen:" },
  { code: "                seen.add(nxt); q.append(nxt)" },
  { code: "    return best" },
];
const LEX_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function getLexoMinimalString(s, arr, brr) {" },
  { code: "  const seen = new Set([s]);" },
  { code: "  const q = [s];" },
  { code: "  let best = s;" },
  { code: "  while (q.length) {" },
  { code: "    const cur = q.shift();" },
  { code: "    if (cur < best) best = cur;" },
  { code: "    const chars = cur.split('');" },
  { code: "    for (let i = 0; i < arr.length; i++) {" },
  { code: "      const a = arr[i], b = brr[i];" },
  { code: "      [chars[a], chars[b]] = [chars[b], chars[a]];" },
  { code: "      const nxt = chars.join('');" },
  { code: "      [chars[a], chars[b]] = [chars[b], chars[a]];" },
  { code: "      if (!seen.has(nxt)) { seen.add(nxt); q.push(nxt); }" },
  { code: "    }" },
  { code: "  }" },
  { code: "  return best;" },
  { code: "}" },
];
const LEX_OPT_PY: EditorialCodeLine[] = [
  { code: "def get_lexo_minimal_string(s, arr, brr):", note: "Swaps ⇒ DSU components; sort chars in each." },
  { code: "    n = len(s)" },
  { code: "    parent = list(range(n))" },
  { code: "    def find(x):" },
  { code: "        while parent[x] != x:" },
  { code: "            parent[x] = parent[parent[x]]" },
  { code: "            x = parent[x]" },
  { code: "        return x" },
  { code: "    for a, b in zip(arr, brr):" },
  { code: "        ra, rb = find(a), find(b)" },
  { code: "        if ra != rb: parent[rb] = ra" },
  { code: "    from collections import defaultdict" },
  { code: "    buckets = defaultdict(list)" },
  { code: "    for i in range(n): buckets[find(i)].append(i)" },
  { code: "    chars = list(s)" },
  { code: "    for idxs in buckets.values():" },
  { code: "        letters = sorted(chars[i] for i in idxs)" },
  { code: "        for i, ch in zip(sorted(idxs), letters):" },
  { code: "            chars[i] = ch" },
  { code: "    return ''.join(chars)" },
];
const LEX_OPT_JS: EditorialCodeLine[] = [
  { code: "function getLexoMinimalString(s, arr, brr) {" },
  { code: "  const n = s.length;" },
  { code: "  const parent = Array.from({ length: n }, (_, i) => i);" },
  { code: "  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));" },
  { code: "  for (let i = 0; i < arr.length; i++) {" },
  { code: "    const ra = find(arr[i]), rb = find(brr[i]);" },
  { code: "    if (ra !== rb) parent[rb] = ra;" },
  { code: "  }" },
  { code: "  const buckets = new Map();" },
  { code: "  for (let i = 0; i < n; i++) {" },
  { code: "    const r = find(i);" },
  { code: "    if (!buckets.has(r)) buckets.set(r, []);" },
  { code: "    buckets.get(r).push(i);" },
  { code: "  }" },
  { code: "  const chars = s.split('');" },
  { code: "  for (const idxs of buckets.values()) {" },
  { code: "    const letters = idxs.map((i) => chars[i]).sort();" },
  { code: "    idxs.sort((a, b) => a - b).forEach((i, k) => { chars[i] = letters[k]; });" },
  { code: "  }" },
  { code: "  return chars.join('');" },
  { code: "}" },
];

/* ── PDC companies ── */
const PDC_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def count_valid_company_subsets(graph_nodes, graph_from, graph_to, graph_weight, min_distance, companies):" },
  { code: "    INF = 10**18" },
  { code: "    n = graph_nodes" },
  { code: "    dist = [[INF] * (n + 1) for _ in range(n + 1)]" },
  { code: "    for i in range(1, n + 1): dist[i][i] = 0" },
  { code: "    for a, b, w in zip(graph_from, graph_to, graph_weight):" },
  { code: "        dist[a][b] = min(dist[a][b], w); dist[b][a] = min(dist[b][a], w)" },
  { code: "    for k in range(1, n + 1):", note: "Floyd–Warshall APSP." },
  { code: "        for i in range(1, n + 1):" },
  { code: "            for j in range(1, n + 1):" },
  { code: "                dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])" },
  { code: "    from collections import defaultdict" },
  { code: "    locs = defaultdict(list)" },
  { code: "    for i, c in enumerate(companies, 1): locs[c].append(i)" },
  { code: "    ids = sorted(locs)" },
  { code: "    m = len(ids)" },
  { code: "    bad = [False] * m" },
  { code: "    conflict = [[False] * m for _ in range(m)]" },
  { code: "    for i, c in enumerate(ids):" },
  { code: "        L = locs[c]" },
  { code: "        for a in range(len(L)):" },
  { code: "            for b in range(a + 1, len(L)):" },
  { code: "                if dist[L[a]][L[b]] < min_distance: bad[i] = True" },
  { code: "        for j in range(i + 1, m):" },
  { code: "            if any(dist[u][v] < min_distance for u in L for v in locs[ids[j]]):" },
  { code: "                conflict[i][j] = conflict[j][i] = True" },
  { code: "    ans = 0" },
  { code: "    for mask in range(1, 1 << m):", note: "Non-empty independent sets." },
  { code: "        bits = [i for i in range(m) if mask >> i & 1]" },
  { code: "        if any(bad[i] for i in bits): continue" },
  { code: "        if any(conflict[bits[a]][bits[b]] for a in range(len(bits)) for b in range(a + 1, len(bits))): continue" },
  { code: "        ans += 1" },
  { code: "    return ans" },
];
const PDC_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function countValidCompanySubsets(graphNodes, graphFrom, graphTo, graphWeight, minDistance, companies) {" },
  { code: "  const INF = 1e18, n = graphNodes;" },
  { code: "  const dist = Array.from({ length: n + 1 }, () => Array(n + 1).fill(INF));" },
  { code: "  for (let i = 1; i <= n; i++) dist[i][i] = 0;" },
  { code: "  for (let e = 0; e < graphFrom.length; e++) {" },
  { code: "    const a = graphFrom[e], b = graphTo[e], w = graphWeight[e];" },
  { code: "    dist[a][b] = Math.min(dist[a][b], w); dist[b][a] = Math.min(dist[b][a], w);" },
  { code: "  }" },
  { code: "  for (let k = 1; k <= n; k++)" },
  { code: "    for (let i = 1; i <= n; i++)" },
  { code: "      for (let j = 1; j <= n; j++)" },
  { code: "        dist[i][j] = Math.min(dist[i][j], dist[i][k] + dist[k][j]);" },
  { code: "  const locs = new Map();" },
  { code: "  companies.forEach((c, idx) => {" },
  { code: "    if (!locs.has(c)) locs.set(c, []);" },
  { code: "    locs.get(c).push(idx + 1);" },
  { code: "  });" },
  { code: "  const ids = [...locs.keys()].sort((a, b) => a - b);" },
  { code: "  const m = ids.length;" },
  { code: "  const bad = Array(m).fill(false);" },
  { code: "  const conflict = Array.from({ length: m }, () => Array(m).fill(false));" },
  { code: "  for (let i = 0; i < m; i++) {" },
  { code: "    const L = locs.get(ids[i]);" },
  { code: "    for (let a = 0; a < L.length; a++)" },
  { code: "      for (let b = a + 1; b < L.length; b++)" },
  { code: "        if (dist[L[a]][L[b]] < minDistance) bad[i] = true;" },
  { code: "    for (let j = i + 1; j < m; j++) {" },
  { code: "      const R = locs.get(ids[j]);" },
  { code: "      let hit = false;" },
  { code: "      for (const u of L) for (const v of R) if (dist[u][v] < minDistance) hit = true;" },
  { code: "      if (hit) conflict[i][j] = conflict[j][i] = true;" },
  { code: "    }" },
  { code: "  }" },
  { code: "  let ans = 0;" },
  { code: "  for (let mask = 1; mask < 1 << m; mask++) {" },
  { code: "    const bits = [];" },
  { code: "    for (let i = 0; i < m; i++) if (mask >> i & 1) bits.push(i);" },
  { code: "    if (bits.some((i) => bad[i])) continue;" },
  { code: "    let ok = true;" },
  { code: "    for (let a = 0; a < bits.length && ok; a++)" },
  { code: "      for (let b = a + 1; b < bits.length; b++)" },
  { code: "        if (conflict[bits[a]][bits[b]]) ok = false;" },
  { code: "    if (ok) ans++;" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];
const PDC_OPT_PY = PDC_BRUTE_PY;
const PDC_OPT_JS = PDC_BRUTE_JS;

/* ── Taxi ── */
const TAXI_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def taxi_driver(pickup, drop, tip):", note: "Enumerate subsets — only for tiny n." },
  { code: "    n = len(pickup)" },
  { code: "    best = 0" },
  { code: "    for mask in range(1 << n):" },
  { code: "        rides = [(pickup[i], drop[i], drop[i] - pickup[i] + tip[i]) for i in range(n) if mask >> i & 1]" },
  { code: "        rides.sort()" },
  { code: "        ok, end, earn = True, -10**30, 0" },
  { code: "        for p, d, e in rides:" },
  { code: "            if p < end: ok = False; break" },
  { code: "            end = d; earn += e" },
  { code: "        if ok: best = max(best, earn)" },
  { code: "    return best" },
];
const TAXI_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function taxiDriver(pickup, drop, tip) {" },
  { code: "  const n = pickup.length; let best = 0;" },
  { code: "  for (let mask = 0; mask < 1 << n; mask++) {" },
  { code: "    const rides = [];" },
  { code: "    for (let i = 0; i < n; i++) if (mask >> i & 1)" },
  { code: "      rides.push([pickup[i], drop[i], drop[i] - pickup[i] + tip[i]]);" },
  { code: "    rides.sort((a, b) => a[0] - b[0]);" },
  { code: "    let ok = true, end = -1e18, earn = 0;" },
  { code: "    for (const [p, d, e] of rides) {" },
  { code: "      if (p < end) { ok = false; break; }" },
  { code: "      end = d; earn += e;" },
  { code: "    }" },
  { code: "    if (ok) best = Math.max(best, earn);" },
  { code: "  }" },
  { code: "  return best;" },
  { code: "}" },
];
const TAXI_OPT_PY: EditorialCodeLine[] = [
  { code: "def taxi_driver(pickup, drop, tip):", note: "Sort by drop; DP + binary search last compatible." },
  { code: "    n = len(pickup)" },
  { code: "    if n == 0: return 0" },
  { code: "    rides = sorted((drop[i], pickup[i], drop[i] - pickup[i] + tip[i]) for i in range(n))" },
  { code: "    drops = [r[0] for r in rides]" },
  { code: "    dp = [0] * n" },
  { code: "    for i in range(n):" },
  { code: "        d, p, earn = rides[i]" },
  { code: "        lo, hi, best = 0, i, -1" },
  { code: "        while lo < hi:" },
  { code: "            mid = (lo + hi) // 2" },
  { code: "            if drops[mid] <= p: best = mid; lo = mid + 1" },
  { code: "            else: hi = mid" },
  { code: "        take = (dp[best] if best >= 0 else 0) + earn" },
  { code: "        skip = dp[i - 1] if i else 0" },
  { code: "        dp[i] = max(skip, take)" },
  { code: "    return dp[-1]" },
];
const TAXI_OPT_JS: EditorialCodeLine[] = [
  { code: "function taxiDriver(pickup, drop, tip) {" },
  { code: "  const n = pickup.length;" },
  { code: "  if (!n) return 0;" },
  { code: "  const rides = Array.from({ length: n }, (_, i) => [drop[i], pickup[i], drop[i] - pickup[i] + tip[i]]);" },
  { code: "  rides.sort((a, b) => a[0] - b[0]);" },
  { code: "  const drops = rides.map((r) => r[0]);" },
  { code: "  const dp = Array(n).fill(0);" },
  { code: "  for (let i = 0; i < n; i++) {" },
  { code: "    const [d, p, earn] = rides[i];" },
  { code: "    let lo = 0, hi = i, best = -1;" },
  { code: "    while (lo < hi) {" },
  { code: "      const mid = (lo + hi) >> 1;" },
  { code: "      if (drops[mid] <= p) { best = mid; lo = mid + 1; } else hi = mid;" },
  { code: "    }" },
  { code: "    const take = (best >= 0 ? dp[best] : 0) + earn;" },
  { code: "    const skip = i ? dp[i - 1] : 0;" },
  { code: "    dp[i] = Math.max(skip, take);" },
  { code: "  }" },
  { code: "  return dp[n - 1];" },
  { code: "}" },
];

/* ── Special number ── */
const SP_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def special_number(L, R):", note: "Try every pair — only for tiny ranges." },
  { code: "    ans = 0" },
  { code: "    for a in range(L, R + 1):" },
  { code: "        for b in range(a, R + 1):" },
  { code: "            ans = max(ans, a ^ b)" },
  { code: "    return ans" },
];
const SP_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function specialNumber(L, R) {" },
  { code: "  let ans = 0;" },
  { code: "  for (let a = L; a <= R; a++)" },
  { code: "    for (let b = a; b <= R; b++) ans = Math.max(ans, a ^ b);" },
  { code: "  return ans;" },
  { code: "}" },
];
const SP_OPT_PY: EditorialCodeLine[] = [
  { code: "def special_number(L, R):", note: "Max XOR in [L,R] = 2^{msb(L⊕R)+1} − 1." },
  { code: "    if L == R: return 0" },
  { code: "    msb = (L ^ R).bit_length() - 1" },
  { code: "    return (1 << (msb + 1)) - 1" },
];
const SP_OPT_JS: EditorialCodeLine[] = [
  { code: "function specialNumber(L, R) {" },
  { code: "  if (L === R) return 0;" },
  { code: "  const x = L ^ R;" },
  { code: "  const msb = 31 - Math.clz32(x);" },
  { code: "  return (1 << (msb + 1)) - 1;" },
  { code: "}" },
];

/* ── Mining ── */
const MINE_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def min_mining_cost(coal, energy):", note: "Try every threshold from data points." },
  { code: "    best = 10**30" },
  { code: "    for T in set(coal) | set(energy):" },
  { code: "        cost = sum(c - T for c in coal if c > T) + sum(T - e for e in energy if e < T)" },
  { code: "        best = min(best, cost)" },
  { code: "    return best" },
];
const MINE_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function minMiningCost(coal, energy) {" },
  { code: "  let best = Infinity;" },
  { code: "  for (const T of new Set([...coal, ...energy])) {" },
  { code: "    let cost = 0;" },
  { code: "    for (const c of coal) if (c > T) cost += c - T;" },
  { code: "    for (const e of energy) if (e < T) cost += T - e;" },
  { code: "    best = Math.min(best, cost);" },
  { code: "  }" },
  { code: "  return best;" },
  { code: "}" },
];
const MINE_OPT_PY = MINE_BRUTE_PY;
const MINE_OPT_JS = MINE_BRUTE_JS;

export const MEESHO_EXTRA_PROBLEMS: EditorialProblem[] = [
  {
    slug: "interesting-pairs",
    title: "Interesting Pairs",
    companyId: "meesho",
    company: "Meesho",
    role: "SDE / OA",
    place: "Meesho HackerRank OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Easy",
    tags: ["Math", "Counting"],
    pattern: "Absolute-value identity",
    sourceNote:
      "Meesho OA findInterestingPairs: |a−b|+|a+b| = sumVal. Sample [1,4,-1,2], sumVal=4 → 2.",
    description:
      "Count unordered pairs (i,j) where |arr[i]−arr[j]| + |arr[i]+arr[j]| equals sumVal.",
    promise: "Identity 2·max(|a|,|b|) = sumVal → count abs==half paired with abs≤half.",
    background: [SITTING_A, FORMAT, "Teachers Assessment framing in the prompt."],
    statement: [
      "Given arr and sumVal, count unordered index pairs with |a−b| + |a+b| = sumVal.",
    ],
    plainTalk: ["The left side is always 2·max(|a|,|b|).", "sumVal must be even."],
    inputFormat: ["findInterestingPairs(arr, sumVal) / find_interesting_pairs(...)"],
    outputFormat: ["Integer count."],
    constraints: ["1 ≤ n ≤ 10⁵", "|arr[i]|, sumVal fit 64-bit practice tests (Loop uses small n)."],
    examples: [
      { title: "Sample 1", input: "arr = [1,4,-1,2], sumVal = 4", output: "2" },
      { title: "Sample 2", input: "arr = [2,2,2], sumVal = 4", output: "3" },
      { title: "Sample 3", input: "arr = [1,2,3], sumVal = 5", output: "0", note: "Odd sumVal." },
    ],
    intuition: ["Rewrite with max of absolutes.", "Frequency of half and below."],
    pictureCaption: "Pairs whose larger absolute value is exactly sumVal/2.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Double loop",
        vibe: "Definition check.",
        whyTry: "Confirms the identity on samples.",
        steps: ["For every i < j evaluate the formula."],
        worksWhen: "n ≤ 1e3.",
        breaksWhen: "n = 1e5.",
        complexity: "O(n²).",
        timeComplexity: "O(n²)",
        spaceComplexity: "O(1)",
        code: { python: PAIR_BRUTE_PY, javascript: PAIR_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Count by absolute value",
        vibe: "OA finish.",
        whyTry: "Interviewers want the 2·max rewrite.",
        steps: ["If sumVal odd → 0.", "half = sumVal/2; count eq and less.", "C(eq,2) + eq·less."],
        worksWhen: "Always.",
        breaksWhen: "Ordered pairs required — different statement.",
        complexity: "O(n).",
        timeComplexity: "O(n)",
        spaceComplexity: "O(1)",
        interviewFix: ["1 · Identity.", "2 · Frequencies.", "3 · Sample → 2."],
        code: { python: PAIR_OPT_PY, javascript: PAIR_OPT_JS },
      },
    ],
    entryFn: "findInterestingPairs",
    entryFnPy: "find_interesting_pairs",
    paramNames: ["arr", "sumVal"],
    starterCode: `/**
 * @param {number[]} arr
 * @param {number} sumVal
 * @return {number}
 */
function findInterestingPairs(arr, sumVal) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def find_interesting_pairs(arr, sum_val):
    """Count pairs with |a-b|+|a+b| = sum_val."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[1, 4, -1, 2], 4], expected: 2 },
      { id: "ex2", label: "Case 2", args: [[2, 2, 2], 4], expected: 3 },
      { id: "ex3", label: "Case 3", args: [[1, 2, 3], 5], expected: 0 },
      { id: "ex4", label: "Case 4", args: [[0, 0, 5], 0], expected: 1, hidden: true },
      { id: "ex5", label: "Case 5", args: [[-3, 3, 1], 6], expected: 3, hidden: true },
    ],
    hints: ["Simplify |a−b|+|a+b|.", "Parity of sumVal."],
    pitfalls: ["Treating pairs as ordered.", "Forgetting abs before comparing to half."],
    checklist: ["Sample → 2.", "Odd → 0.", "O(n)."],
  },
  {
    slug: "lexo-minimal-string",
    title: "Lexicographically Minimal String",
    companyId: "meesho",
    company: "Meesho",
    role: "SDE / OA",
    place: "Meesho HackerRank OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["DSU", "Strings", "Greedy"],
    pattern: "Swap graph → sort components",
    sourceNote:
      "Meesho OA getLexoMinimalString: swap indices (arr[i], brr[i]) any times. Sample s=acb, arr=[0,0], brr=[1,2] → abc.",
    description:
      "You may repeatedly swap characters at given index pairs. Return the lexicographically smallest reachable string.",
    promise: "Connected indices form a component — sort those characters into sorted positions.",
    background: [SITTING_A, FORMAT, "Classic DSU-on-indices."],
    statement: [
      "Given s and swap pairs (arr[i], brr[i]), perform any sequence of those swaps.",
      "Return the lexicographically smallest string obtainable.",
    ],
    plainTalk: ["Swaps are undirected and transitive.", "Within a component any permutation of its letters is reachable."],
    inputFormat: ["getLexoMinimalString(s, arr, brr) / get_lexo_minimal_string(...)"],
    outputFormat: ["String."],
    constraints: ["1 ≤ |s| ≤ 10⁵", "0 ≤ arr[i], brr[i] < |s|"],
    examples: [
      { title: "Sample 1", input: 's = "acb", arr = [0,0], brr = [1,2]', output: "abc" },
      { title: "Sample 2", input: 's = "dcab", arr = [0,1,2], brr = [3,2,3]', output: "abcd" },
      { title: "Sample 3", input: 's = "ab", arr = [], brr = []', output: "ab" },
    ],
    intuition: ["Build DSU from swap edges.", "Sort letters into sorted index lists."],
    pictureCaption: "Indices 0↔1↔2 share one pool of letters — sort them.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "BFS permutations",
        vibe: "Explodes fast.",
        whyTry: "Shows reachability.",
        steps: ["Queue strings; apply every swap edge."],
        worksWhen: "|s| ≤ 8.",
        breaksWhen: "OA length.",
        complexity: "O(|s|!).",
        timeComplexity: "O(k · |s|!)",
        spaceComplexity: "O(|s|!)",
        complexityProblem: ["Factorial blow-up."],
        code: { python: LEX_BRUTE_PY, javascript: LEX_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "DSU + sort",
        vibe: "Standard OA answer.",
        whyTry: "Linearithmic and interview-clean.",
        steps: ["Union swap endpoints.", "Per component sort indices and characters."],
        worksWhen: "Always for this model.",
        breaksWhen: "Directed swaps only — different.",
        complexity: "O(n log n).",
        timeComplexity: "O(n log n)",
        spaceComplexity: "O(n)",
        interviewFix: ["1 · Components.", "2 · Sort letters into positions.", "3 · acb → abc."],
        code: { python: LEX_OPT_PY, javascript: LEX_OPT_JS },
      },
    ],
    entryFn: "getLexoMinimalString",
    entryFnPy: "get_lexo_minimal_string",
    paramNames: ["s", "arr", "brr"],
    starterCode: `/**
 * @param {string} s
 * @param {number[]} arr
 * @param {number[]} brr
 * @return {string}
 */
function getLexoMinimalString(s, arr, brr) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def get_lexo_minimal_string(s, arr, brr):
    """Lex-smallest string after allowed index swaps."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: ["acb", [0, 0], [1, 2]], expected: "abc" },
      { id: "ex2", label: "Case 2", args: ["dcab", [0, 1, 2], [3, 2, 3]], expected: "abcd" },
      { id: "ex3", label: "Case 3", args: ["ab", [], []], expected: "ab" },
      { id: "ex4", label: "Case 4", args: ["cba", [0, 1], [1, 2]], expected: "abc", hidden: true },
      { id: "ex5", label: "Case 5", args: ["ba", [0], [0]], expected: "ba", hidden: true },
    ],
    hints: ["Model swaps as an undirected graph.", "Sort inside each component."],
    pitfalls: ["Sorting the whole string.", "1-based indices."],
    checklist: ["acb → abc.", "Empty swaps → identity."],
  },
  {
    slug: "pdc-company-subsets",
    title: "PDC Company Subsets",
    companyId: "meesho",
    company: "Meesho",
    role: "SDE / OA",
    place: "Meesho HackerRank OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Hard",
    tags: ["Graphs", "Shortest Path", "Bitmask"],
    pattern: "APSP + independent sets of companies",
    sourceNote:
      "Meesho OA pick-up/drop-off centers: contract company subsets so every pair of selected locations has shortest-path distance ≥ minDistance (including same-company sites). Sample triangle weights 3/2/5, minDistance=4, distinct companies → 4.",
    description:
      "Undirected weighted graph of PDC locations, each owned by a company. Count non-empty subsets of companies you can contract so every pair of resulting centers is at least minDistance apart.",
    promise: "Floyd distances → company conflict graph → count independent sets.",
    background: [SITTING_A, FORMAT, "Contracting a company takes all of its locations."],
    statement: [
      "Locations are nodes 1..graph_nodes with undirected weighted edges (graph_from, graph_to, graph_weight).",
      "companies[i-1] is the company owning node i.",
      "A subset of companies is valid if every pair of locations among the contracted companies has shortest-path distance ≥ minDistance (and each company is internally valid).",
      "Return the number of non-empty valid company subsets.",
    ],
    plainTalk: [
      "Same company with two close stores can never be contracted.",
      "Empty subset is not counted.",
    ],
    inputFormat: [
      "countValidCompanySubsets(graphNodes, graphFrom, graphTo, graphWeight, minDistance, companies)",
    ],
    outputFormat: ["Integer."],
    constraints: ["graph_nodes small enough for Floyd + 2^(#companies) (Loop tests ≤ 12 companies)."],
    examples: [
      {
        title: "Sample 1",
        input: "nodes=3, edges (1-2:3),(2-3:2),(3-1:5), minDistance=4, companies=[1,2,3]",
        output: "4",
      },
      {
        title: "Sample 2",
        input: "nodes=2, edge 1-2 weight 3, minDistance=5, companies=[1,1]",
        output: "0",
        note: "One company owns both close stores — internally invalid.",
      },
    ],
    intuition: ["All-pairs distances first.", "Companies are vertices of a conflict graph."],
    pictureCaption: "Companies 1 and 3 far enough; 2 conflicts with both.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Floyd + subset enum",
        vibe: "Matches the OA sample size.",
        whyTry: "Clear and correct.",
        steps: ["APSP.", "Mark self-bad / pairwise conflicts.", "Count non-empty independent sets."],
        worksWhen: "#companies ≤ ~20.",
        breaksWhen: "Hundreds of companies.",
        complexity: "O(n³ + 2^c · c²).",
        timeComplexity: "O(n³ + 2^c · c²)",
        spaceComplexity: "O(n²)",
        code: { python: PDC_BRUTE_PY, javascript: PDC_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Same core (OA-sized)",
        vibe: "Ship the Floyd + mask solution.",
        whyTry: "No smaller asymptotic trick needed at OA n.",
        steps: ["Same as brute — this is the intended solution."],
        worksWhen: "As above.",
        breaksWhen: "Need poly in c.",
        complexity: "O(n³ + 2^c · c²).",
        timeComplexity: "O(n³ + 2^c · c²)",
        spaceComplexity: "O(n²)",
        interviewFix: ["1 · Distances.", "2 · Conflict graph.", "3 · Sample → 4."],
        code: { python: PDC_OPT_PY, javascript: PDC_OPT_JS },
      },
    ],
    entryFn: "countValidCompanySubsets",
    entryFnPy: "count_valid_company_subsets",
    paramNames: ["graphNodes", "graphFrom", "graphTo", "graphWeight", "minDistance", "companies"],
    starterCode: `/**
 * @param {number} graphNodes
 * @param {number[]} graphFrom
 * @param {number[]} graphTo
 * @param {number[]} graphWeight
 * @param {number} minDistance
 * @param {number[]} companies
 * @return {number}
 */
function countValidCompanySubsets(graphNodes, graphFrom, graphTo, graphWeight, minDistance, companies) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def count_valid_company_subsets(graph_nodes, graph_from, graph_to, graph_weight, min_distance, companies):
    """Count valid non-empty company subsets for PDC spacing."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      {
        id: "ex1",
        label: "Case 1",
        args: [3, [1, 2, 3], [2, 3, 1], [3, 2, 5], 4, [1, 2, 3]],
        expected: 4,
      },
      {
        id: "ex2",
        label: "Case 2",
        args: [2, [1], [2], [3], 5, [1, 1]],
        expected: 0,
      },
      {
        id: "ex3",
        label: "Case 3",
        args: [2, [1], [2], [10], 5, [1, 2]],
        expected: 3,
      },
      {
        id: "ex4",
        label: "Case 4",
        args: [1, [], [], [], 1, [7]],
        expected: 1,
        hidden: true,
      },
      {
        id: "ex5",
        label: "Case 5",
        args: [3, [1, 2], [2, 3], [1, 1], 3, [1, 2, 3]],
        expected: 3,
        hidden: true,
      },
    ],
    hints: ["Floyd first.", "Independent sets of companies."],
    pitfalls: ["Counting the empty subset.", "Using edge weight instead of shortest path."],
    checklist: ["Triangle sample → 4.", "Self-conflict company → 0."],
  },
  {
    slug: "tesla-taxi",
    title: "Tesla Taxi",
    companyId: "meesho",
    company: "Meesho",
    role: "SDE / OA",
    place: "Meesho HackerRank OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["DP", "Sorting", "Binary Search"],
    pattern: "Weighted interval scheduling",
    sourceNote:
      "Meesho(3) OA taxiDriver: earn (drop−pickup)+tip per ride, one passenger at a time. Sample → 20.",
    description:
      "Choose a non-overlapping subset of rides to maximize sum of (drop−pickup+tip).",
    promise: "Sort by drop time; DP with binary search for previous ride.",
    background: [SITTING_B, FORMAT, "Classic weighted interval scheduling."],
    statement: [
      "Ride i goes from pickup[i] to drop[i] and pays (drop[i]−pickup[i]) + tip[i].",
      "Rides may not overlap in time (next pickup ≥ previous drop).",
      "Return maximum total earnings.",
    ],
    plainTalk: ["It's activity selection with profits.", "Sort by end, then take/skip DP."],
    inputFormat: ["taxiDriver(pickup, drop, tip) / taxi_driver(...)"],
    outputFormat: ["Integer (may be large)."],
    constraints: ["1 ≤ n ≤ 10⁵", "0 ≤ pickup < drop"],
    examples: [
      {
        title: "Sample 1",
        input: "pickup=[0,2,9,10,11,12], drop=[5,9,11,11,14,17], tip=[1,2,3,2,2,1]",
        output: "20",
      },
      {
        title: "Sample 2",
        input: "pickup=[1,4], drop=[5,6], tip=[2,5]",
        output: "7",
      },
      {
        title: "Sample 3",
        input: "pickup=[1,2,3], drop=[4,5,6], tip=[1,1,1]",
        output: "4",
        note: "Only one non-overlapping if all nest/overlap carefully — actually 1→4 pays 4.",
      },
    ],
    intuition: ["Sort by drop.", "Binary search last ride with drop ≤ pickup."],
    pictureCaption: "Chain non-overlapping fares for max tip+distance.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Subset enumeration",
        vibe: "Tiny n only.",
        whyTry: "Validates samples.",
        steps: ["Check feasibility of each mask."],
        worksWhen: "n ≤ 20.",
        breaksWhen: "n = 1e5.",
        complexity: "O(2ⁿ · n log n).",
        timeComplexity: "O(2ⁿ · n log n)",
        spaceComplexity: "O(n)",
        code: { python: TAXI_BRUTE_PY, javascript: TAXI_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "DP on sorted drops",
        vibe: "OA pass.",
        whyTry: "Standard weighted intervals.",
        steps: ["Sort by drop.", "dp[i] = max(skip, take + dp[prev])."],
        worksWhen: "Always.",
        breaksWhen: "Multi-passenger capacity.",
        complexity: "O(n log n).",
        timeComplexity: "O(n log n)",
        spaceComplexity: "O(n)",
        interviewFix: ["1 · Sort ends.", "2 · prev via binary search.", "3 · Sample → 20."],
        code: { python: TAXI_OPT_PY, javascript: TAXI_OPT_JS },
      },
    ],
    entryFn: "taxiDriver",
    entryFnPy: "taxi_driver",
    paramNames: ["pickup", "drop", "tip"],
    starterCode: `/**
 * @param {number[]} pickup
 * @param {number[]} drop
 * @param {number[]} tip
 * @return {number}
 */
function taxiDriver(pickup, drop, tip) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def taxi_driver(pickup, drop, tip):
    """Max earnings from non-overlapping rides."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      {
        id: "ex1",
        label: "Case 1",
        args: [[0, 2, 9, 10, 11, 12], [5, 9, 11, 11, 14, 17], [1, 2, 3, 2, 2, 1]],
        expected: 20,
      },
      { id: "ex2", label: "Case 2", args: [[1, 4], [5, 6], [2, 5]], expected: 7 },
      { id: "ex3", label: "Case 3", args: [[1], [5], [0]], expected: 4 },
      {
        id: "ex4",
        label: "Case 4",
        args: [[0, 5], [5, 10], [1, 1]],
        expected: 12,
        hidden: true,
      },
      {
        id: "ex5",
        label: "Case 5",
        args: [[0, 0], [10, 5], [0, 100]],
        expected: 105,
        hidden: true,
      },
    ],
    hints: ["Weighted interval scheduling.", "Sort by drop-off."],
    pitfalls: ["Allowing pickup < previous drop.", "Forgetting tip."],
    checklist: ["20 and 7 samples.", "O(n log n)."],
  },
  {
    slug: "special-number-xor",
    title: "Special Number",
    companyId: "meesho",
    company: "Meesho",
    role: "SDE / OA",
    place: "Meesho HackerRank OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Bit Manipulation", "Math"],
    pattern: "Max XOR in a range",
    sourceNote:
      "Meesho(3) OA specialNumber: max a⊕b for L≤a,b≤R. Samples [1,2]→3, [2,4]→7.",
    description: "Return the maximum XOR of any two integers in the closed range [L, R].",
    promise: "Answer is 2^{msb(L⊕R)+1} − 1 (or 0 if L=R).",
    background: [SITTING_B, FORMAT, "Bit-trick classic with huge L,R."],
    statement: [
      "Given L and R (1 ≤ L ≤ R ≤ 1e9), return max { a⊕b | L ≤ a,b ≤ R }.",
    ],
    plainTalk: ["When L and R differ at bit k, you can force all lower bits on.", "Equal endpoints → 0."],
    inputFormat: ["specialNumber(L, R) / special_number(L, R)"],
    outputFormat: ["Integer."],
    constraints: ["1 ≤ L ≤ R ≤ 10⁹"],
    examples: [
      { title: "Sample 1", input: "L = 1, R = 2", output: "3" },
      { title: "Sample 2", input: "L = 2, R = 4", output: "7" },
      { title: "Sample 3", input: "L = 5, R = 5", output: "0" },
    ],
    intuition: ["Look at L⊕R.", "Highest differing bit sets the answer mask."],
    pictureCaption: "Range wide enough to turn on every bit below the MSB of L⊕R.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "All pairs",
        vibe: "Tiny ranges only.",
        whyTry: "Checks samples.",
        steps: ["Nested loop XOR."],
        worksWhen: "R−L small.",
        breaksWhen: "R−L = 1e9.",
        complexity: "O((R−L)²).",
        timeComplexity: "O((R-L)^2)",
        spaceComplexity: "O(1)",
        code: { python: SP_BRUTE_PY, javascript: SP_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "MSB of L⊕R",
        vibe: "O(1).",
        whyTry: "Required at 1e9.",
        steps: ["If L==R return 0.", "msb = floor(log2(L⊕R)).", "Return (1<<(msb+1))-1."],
        worksWhen: "Always.",
        breaksWhen: "Need argmax pair indices — different.",
        complexity: "O(1).",
        timeComplexity: "O(1)",
        spaceComplexity: "O(1)",
        interviewFix: ["1 · L⊕R.", "2 · Fill lower bits.", "3 · Samples 3 and 7."],
        code: { python: SP_OPT_PY, javascript: SP_OPT_JS },
      },
    ],
    entryFn: "specialNumber",
    entryFnPy: "special_number",
    paramNames: ["L", "R"],
    starterCode: `/**
 * @param {number} L
 * @param {number} R
 * @return {number}
 */
function specialNumber(L, R) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def special_number(L, R):
    """Max XOR of any pair in [L, R]."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [1, 2], expected: 3 },
      { id: "ex2", label: "Case 2", args: [2, 4], expected: 7 },
      { id: "ex3", label: "Case 3", args: [5, 5], expected: 0 },
      { id: "ex4", label: "Case 4", args: [8, 15], expected: 7, hidden: true },
      { id: "ex5", label: "Case 5", args: [10, 20], expected: 31, hidden: true },
    ],
    hints: ["Compute L XOR R.", "Answer is a string of ones."],
    pitfalls: ["Looping to 1e9.", "Using Math.log on 0."],
    checklist: ["1..2 → 3.", "2..4 → 7.", "O(1)."],
  },
  {
    slug: "efficient-mining",
    title: "Efficient Mining",
    companyId: "meesho",
    company: "Meesho",
    role: "SDE / OA",
    place: "Meesho HackerRank OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Greedy", "Math"],
    pattern: "Threshold cost for min ≥ max",
    sourceNote:
      "Meesho(3) OA: make min(energy) ≥ max(coal) by ±1 ops costing 1 each. Sample coal[2,4,3] energy[1,2,3] → 4.",
    description:
      "You may increment/decrement any coal or energy entry by 1 per operation. Minimize ops so min(energy) ≥ max(coal).",
    promise: "Try each candidate threshold T from the value set; sum (c−T)+ for coal and (T−e)+ for energy.",
    background: [SITTING_B, FORMAT, "Convex cost in the threshold."],
    statement: [
      "Given arrays coal and energy, return the minimum total |Δ| operations so that the minimum energy value is at least the maximum coal value.",
    ],
    plainTalk: ["Pick a target T = final max coal = final min energy.", "Push every coal down to ≤ T and every energy up to ≥ T."],
    inputFormat: ["minMiningCost(coal, energy) / min_mining_cost(...)"],
    outputFormat: ["Integer."],
    constraints: ["1 ≤ n,m ≤ 10⁴", "values up to 1e12 (Loop uses small ints)."],
    examples: [
      { title: "Sample 1", input: "coal=[2,4,3], energy=[1,2,3]", output: "4" },
      { title: "Sample 2", input: "coal=[2,4,3], energy=[8,5,9]", output: "0" },
      { title: "Sample 3", input: "coal=[5], energy=[1]", output: "4" },
    ],
    intuition: ["Cost(T) is convex; optimum at a data value."],
    pictureCaption: "Meet at threshold T with cheapest pushes.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Evaluate every data threshold",
        vibe: "Enough for OA n.",
        whyTry: "Simple and correct.",
        steps: ["For T in unique(coal∪energy) compute cost."],
        worksWhen: "n,m ≤ 1e4 with small unique count.",
        breaksWhen: "Need true binary search on T without listing — still fine here.",
        complexity: "O((n+m)·U).",
        timeComplexity: "O((n+m)·U)",
        spaceComplexity: "O(U)",
        code: { python: MINE_BRUTE_PY, javascript: MINE_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Same threshold sweep",
        vibe: "Ship it.",
        whyTry: "Interview story is the convex threshold.",
        steps: ["Explain convexity.", "Evaluate unique values."],
        worksWhen: "Always for this statement.",
        breaksWhen: "Ops on prefixes only — different.",
        complexity: "O((n+m)·U).",
        timeComplexity: "O((n+m)·U)",
        spaceComplexity: "O(U)",
        interviewFix: ["1 · Target T.", "2 · Push costs.", "3 · Sample → 4."],
        code: { python: MINE_OPT_PY, javascript: MINE_OPT_JS },
      },
    ],
    entryFn: "minMiningCost",
    entryFnPy: "min_mining_cost",
    paramNames: ["coal", "energy"],
    starterCode: `/**
 * @param {number[]} coal
 * @param {number[]} energy
 * @return {number}
 */
function minMiningCost(coal, energy) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def min_mining_cost(coal, energy):
    """Min ops so min(energy) >= max(coal)."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[2, 4, 3], [1, 2, 3]], expected: 4 },
      { id: "ex2", label: "Case 2", args: [[2, 4, 3], [8, 5, 9]], expected: 0 },
      { id: "ex3", label: "Case 3", args: [[5], [1]], expected: 4 },
      { id: "ex4", label: "Case 4", args: [[1, 1], [1, 1]], expected: 0, hidden: true },
      { id: "ex5", label: "Case 5", args: [[10, 1], [2, 2]], expected: 8, hidden: true },
    ],
    hints: ["Choose a meeting threshold T.", "Only unique values matter."],
    pitfalls: ["Only editing coal or only energy.", "Assuming T must be max(coal)."],
    checklist: ["4 and 0 samples.", "Already satisfied → 0."],
  },
];
