/** Razorpay OA — LRU hit/miss + prime-place special numbers. */

import type {
  EditorialCodeLine,
  EditorialProblem,
} from "@/lib/developer-pro/editorials";

const SITTING = "Razorpay Online Assessment";
const FORMAT =
  "Razorpay coding OA notes (Sept 2025 Drive dump). Two prompts: LRU simulation and special N-digit counts.";

/* ── LRU ── */
const LRU_BRUTE_PY: EditorialCodeLine[] = [
  { code: "from collections import OrderedDict" },
  { code: "" },
  { code: "def lru_hit_miss(capacity, requests):", note: "OrderedDict ≈ hashmap + linked list." },
  { code: "    cache = OrderedDict()" },
  { code: "    hits = misses = 0" },
  { code: "    for x in requests:" },
  { code: "        if x in cache:" },
  { code: "            hits += 1" },
  { code: "            cache.move_to_end(x)", note: "Mark most recently used." },
  { code: "        else:" },
  { code: "            misses += 1" },
  { code: "            if len(cache) >= capacity:" },
  { code: "                cache.popitem(last=False)", note: "Evict least recently used." },
  { code: "            cache[x] = True" },
  { code: "    return [hits, misses]" },
];
const LRU_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function lruHitMiss(capacity, requests) {" },
  { code: "  const cache = new Map(); // insertion order = LRU→MRU" },
  { code: "  let hits = 0, misses = 0;" },
  { code: "  for (const x of requests) {" },
  { code: "    if (cache.has(x)) {" },
  { code: "      hits++;" },
  { code: "      cache.delete(x);" },
  { code: "      cache.set(x, true);" },
  { code: "    } else {" },
  { code: "      misses++;" },
  { code: "      if (cache.size >= capacity) {" },
  { code: "        const lru = cache.keys().next().value;" },
  { code: "        cache.delete(lru);" },
  { code: "      }" },
  { code: "      cache.set(x, true);" },
  { code: "    }" },
  { code: "  }" },
  { code: "  return [hits, misses];" },
  { code: "}" },
];
const LRU_OPT_PY = LRU_BRUTE_PY;
const LRU_OPT_JS = LRU_BRUTE_JS;

/* ── Special numbers ── */
const SP_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def _pos_prime(i):" },
  { code: "    if i < 2: return False" },
  { code: "    d = 2" },
  { code: "    while d * d <= i:" },
  { code: "        if i % d == 0: return False" },
  { code: "        d += 1" },
  { code: "    return True" },
  { code: "" },
  { code: "def count_special_numbers(n):", note: "Enumerate all n-digit ints — only tiny n." },
  { code: "    prime_dig = {2, 3, 5, 7}" },
  { code: "    lo, hi = 10 ** (n - 1), 10 ** n" },
  { code: "    ans = 0" },
  { code: "    for x in range(lo, hi):" },
  { code: "        s = str(x)" },
  { code: "        ok = True" },
  { code: "        for i, ch in enumerate(s, 1):" },
  { code: "            d = int(ch)" },
  { code: "            if _pos_prime(i) != (d in prime_dig):" },
  { code: "                ok = False; break" },
  { code: "        if ok: ans += 1" },
  { code: "    return ans" },
];
const SP_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function posPrime(i) {" },
  { code: "  if (i < 2) return false;" },
  { code: "  for (let d = 2; d * d <= i; d++) if (i % d === 0) return false;" },
  { code: "  return true;" },
  { code: "}" },
  { code: "" },
  { code: "function countSpecialNumbers(n) {" },
  { code: "  const primeDig = new Set([2, 3, 5, 7]);" },
  { code: "  const lo = 10 ** (n - 1), hi = 10 ** n;" },
  { code: "  let ans = 0;" },
  { code: "  for (let x = lo; x < hi; x++) {" },
  { code: "    const s = String(x);" },
  { code: "    let ok = true;" },
  { code: "    for (let i = 0; i < s.length; i++) {" },
  { code: "      const d = Number(s[i]);" },
  { code: "      if (posPrime(i + 1) !== primeDig.has(d)) { ok = false; break; }" },
  { code: "    }" },
  { code: "    if (ok) ans++;" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];
const SP_OPT_PY: EditorialCodeLine[] = [
  { code: "def _pos_prime(i):" },
  { code: "    if i < 2: return False" },
  { code: "    d = 2" },
  { code: "    while d * d <= i:" },
  { code: "        if i % d == 0: return False" },
  { code: "        d += 1" },
  { code: "    return True" },
  { code: "" },
  { code: "def count_special_numbers(n):", note: "Product of choices per 1-based place." },
  { code: "    prime_dig = [2, 3, 5, 7]" },
  { code: "    nonprime_dig = [0, 1, 4, 6, 8, 9]" },
  { code: "    ans = 1" },
  { code: "    for pos in range(1, n + 1):" },
  { code: "        choices = prime_dig if _pos_prime(pos) else nonprime_dig" },
  { code: "        if pos == 1:", note: "No leading zero." },
  { code: "            choices = [d for d in choices if d != 0]" },
  { code: "        ans *= len(choices)" },
  { code: "    return ans" },
];
const SP_OPT_JS: EditorialCodeLine[] = [
  { code: "function posPrime(i) {" },
  { code: "  if (i < 2) return false;" },
  { code: "  for (let d = 2; d * d <= i; d++) if (i % d === 0) return false;" },
  { code: "  return true;" },
  { code: "}" },
  { code: "" },
  { code: "function countSpecialNumbers(n) {" },
  { code: "  const primeDig = [2, 3, 5, 7];" },
  { code: "  const nonprimeDig = [0, 1, 4, 6, 8, 9];" },
  { code: "  let ans = 1;" },
  { code: "  for (let pos = 1; pos <= n; pos++) {" },
  { code: "    let choices = posPrime(pos) ? primeDig : nonprimeDig;" },
  { code: "    if (pos === 1) choices = choices.filter((d) => d !== 0);" },
  { code: "    ans *= choices.length;" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

export const RAZORPAY_PROBLEMS: EditorialProblem[] = [
  {
    slug: "lru-hit-miss",
    title: "LRU Hit and Miss",
    companyId: "razorpay",
    company: "Razorpay",
    role: "SDE / OA",
    place: "Razorpay coding round",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Hash Map", "Linked List", "Design"],
    pattern: "LRU simulation",
    sourceNote:
      "Razorpay OA note: “find hit and miss in LRU cache replacement policy using linkedlist and hashmap.” Loop frames it as capacity + request stream → [hits, misses].",
    description:
      "Simulate an LRU cache of given capacity on a request sequence. Return [hits, misses].",
    promise: "Hash map + recency list (Map/OrderedDict); hit refreshes, miss may evict LRU.",
    background: [SITTING, FORMAT, "Classic design warm-up before the combinatorics Q2."],
    statement: [
      "You are given capacity (max distinct keys the cache holds) and an array requests of key accesses.",
      "On a hit: the key is already in cache — count a hit and mark it most-recently used.",
      "On a miss: count a miss; if the cache is full, evict the least-recently used key; then insert the new key as most-recently used.",
      "Return [hits, misses].",
    ],
    plainTalk: [
      "Same policy as LeetCode LRUCache, but you only count hits/misses — no get/put API.",
      "First access of a key is always a miss.",
    ],
    inputFormat: ["lruHitMiss(capacity, requests) / lru_hit_miss(capacity, requests)"],
    outputFormat: ["[hits, misses]"],
    constraints: ["1 ≤ capacity ≤ 10⁴", "1 ≤ |requests| ≤ 10⁵"],
    examples: [
      {
        title: "Sample 1",
        input: "capacity = 2, requests = [1,2,1,3,1,2]",
        output: "[2, 4]",
        note: "Hits on the two revisits of 1; 2 is cold again after eviction.",
      },
      {
        title: "Sample 2",
        input: "capacity = 1, requests = [1,1,1]",
        output: "[2, 1]",
      },
      {
        title: "Sample 3",
        input: "capacity = 3, requests = [1,2,3,4]",
        output: "[0, 4]",
      },
    ],
    intuition: ["Hits never change capacity occupancy.", "Evict only on miss when full."],
    pictureCaption: "Hash map for O(1) lookup; list order tracks LRU → MRU.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Array + linear scan",
        vibe: "Fine for tiny streams.",
        whyTry: "Shows the policy without fancy structures.",
        steps: ["Keep an ordered list of keys; scan on each access."],
        worksWhen: "|requests| ≤ 1e3.",
        breaksWhen: "1e5 with O(n) scan each step.",
        complexity: "O(n · capacity).",
        timeComplexity: "O(n · capacity)",
        spaceComplexity: "O(capacity)",
        code: { python: LRU_BRUTE_PY, javascript: LRU_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Hash map + linked list (OrderedDict / Map)",
        vibe: "What the OA prompt asks for.",
        whyTry: "O(1) hit/miss updates.",
        steps: [
          "Map key → node / use insertion-ordered map.",
          "Hit: bump to MRU.",
          "Miss: evict LRU if full, then insert.",
        ],
        worksWhen: "Always.",
        breaksWhen: "LFU / TTL — different policy.",
        complexity: "O(n).",
        timeComplexity: "O(n)",
        spaceComplexity: "O(capacity)",
        interviewFix: [
          "1 · Define hit vs miss.",
          "2 · Evict LRU only on miss-when-full.",
          "3 · Sample → [2,4].",
        ],
        code: { python: LRU_OPT_PY, javascript: LRU_OPT_JS },
      },
    ],
    entryFn: "lruHitMiss",
    entryFnPy: "lru_hit_miss",
    paramNames: ["capacity", "requests"],
    starterCode: `/**
 * @param {number} capacity
 * @param {number[]} requests
 * @return {number[]}
 */
function lruHitMiss(capacity, requests) {
  // Write your code here, then return [hits, misses]
}
`,
    starterCodePy: `def lru_hit_miss(capacity, requests):
    """Return [hits, misses] under LRU."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [2, [1, 2, 1, 3, 1, 2]], expected: [2, 4] },
      { id: "ex2", label: "Case 2", args: [1, [1, 1, 1]], expected: [2, 1] },
      { id: "ex3", label: "Case 3", args: [3, [1, 2, 3, 4]], expected: [0, 4] },
      { id: "ex4", label: "Case 4", args: [2, [1, 1, 1, 1]], expected: [3, 1], hidden: true },
      { id: "ex5", label: "Case 5", args: [2, [1, 2, 3, 1]], expected: [0, 4], hidden: true },
    ],
    hints: ["Hit refreshes recency.", "Evict only when inserting into a full cache."],
    pitfalls: ["Evicting on hits.", "FIFO instead of LRU."],
    checklist: ["[2,[1,2,1,3,1,2]] → [2,4].", "O(1) updates."],
  },
  {
    slug: "special-prime-place-numbers",
    title: "Special Prime-Place Numbers",
    companyId: "razorpay",
    company: "Razorpay",
    role: "SDE / OA",
    place: "Razorpay coding round",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Easy",
    tags: ["Math", "Digits", "Combinatorics"],
    pattern: "Prime position ↔ prime digit",
    sourceNote:
      "Razorpay OA: count all N-digit numbers where (1-based) prime places get prime digits {2,3,5,7} and non-prime places get non-prime digits. Loop uses the strict mutual rule (OA note’s “420” example is inconsistent with that rule — treat 423 as the canonical yes).",
    description:
      "Count N-digit numbers such that for every 1-based index i, digit i is prime iff i is prime. No leading zeros.",
    promise: "Multiply choices per position; strip 0 from the first place.",
    background: [SITTING, FORMAT, "Digit DP collapses to a product because each place is independent."],
    statement: [
      "Prime digits are {2,3,5,7}; all other digits 0–9 are non-prime.",
      "A position i (1-based from the left) is prime under the usual integer primality (2,3,5,7,11,…).",
      "Count how many N-digit numbers have: prime digit on every prime place and non-prime digit on every non-prime place.",
    ],
    plainTalk: [
      "Position 1 is never prime → first digit ∈ {1,4,6,8,9}.",
      "Position 2 is prime → digit ∈ {2,3,5,7}.",
    ],
    inputFormat: ["countSpecialNumbers(n) / count_special_numbers(n)"],
    outputFormat: ["Integer count."],
    constraints: ["1 ≤ n ≤ 10⁴ (Loop tests use small n; use O(n) product, not enumeration)."],
    examples: [
      { title: "Sample 1", input: "n = 1", output: "5", note: "1,4,6,8,9." },
      { title: "Sample 2", input: "n = 2", output: "20", note: "5 × 4." },
      { title: "Sample 3", input: "n = 4", output: "480", note: "5 × 4 × 4 × 6." },
    ],
    intuition: ["Independence per digit place.", "Leading zero ban only hits place 1."],
    pictureCaption: "Stencil primes onto prime slots; fill the rest with non-primes.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Enumerate every N-digit number",
        vibe: "Only for n ≤ 6.",
        whyTry: "Checks the definition.",
        steps: ["Loop x from 10^(n−1) to 10^n − 1; test the place rule."],
        worksWhen: "n ≤ 6.",
        breaksWhen: "n grows.",
        complexity: "O(n · 10^n).",
        timeComplexity: "O(n · 10^n)",
        spaceComplexity: "O(1)",
        code: { python: SP_BRUTE_PY, javascript: SP_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Per-place product",
        vibe: "OA finish.",
        whyTry: "Linear in n.",
        steps: [
          "For each place pick 4 or 6 digit options (5 on place 1).",
          "Multiply.",
        ],
        worksWhen: "Always for this statement.",
        breaksWhen: "Extra digit-sum constraints — need digit DP.",
        complexity: "O(n √n) if you primality-test each index naively; sieve if n is huge.",
        timeComplexity: "O(n √n)",
        spaceComplexity: "O(1)",
        interviewFix: [
          "1 · Place ↔ digit primality.",
          "2 · No leading zero.",
          "3 · n=4 → 480.",
        ],
        code: { python: SP_OPT_PY, javascript: SP_OPT_JS },
      },
    ],
    entryFn: "countSpecialNumbers",
    entryFnPy: "count_special_numbers",
    paramNames: ["n"],
    starterCode: `/**
 * @param {number} n
 * @return {number}
 */
function countSpecialNumbers(n) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def count_special_numbers(n):
    """Count n-digit special prime-place numbers."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [1], expected: 5 },
      { id: "ex2", label: "Case 2", args: [2], expected: 20 },
      { id: "ex3", label: "Case 3", args: [4], expected: 480 },
      { id: "ex4", label: "Case 4", args: [3], expected: 80 },
      { id: "ex5", label: "Case 5", args: [5], expected: 1920, hidden: true },
      { id: "ex6", label: "Case 6", args: [6], expected: 11520, hidden: true },
    ],
    hints: ["Prime digits are only 2,3,5,7.", "Position 1 cannot be 0."],
    pitfalls: ["Treating 1 as prime.", "Allowing leading zeros."],
    checklist: ["n=4 → 480.", "Product formula."],
  },
];
