/** Google OA — IIT Bhubaneswar 2025 SDE Intern (two-question sitting). */

import type {
  EditorialCodeLine,
  EditorialProblem,
} from "@/lib/developer-pro/editorials";

const SWAP_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def count_swap_strings(s):", note: "Brute: try every non-adjacent swap mask, store results in a set." },
  { code: "    n = len(s)" },
  { code: "    seen = set()" },
  { code: "    # masks over positions 0..n-2; bit i means swap i with i+1" },
  { code: "    for mask in range(1 << max(n - 1, 0)):" },
  { code: "        ok = True" },
  { code: "        for i in range(n - 1):", note: "Reject adjacent chosen swaps." },
  { code: "            if (mask >> i) & 1 and (mask >> (i + 1)) & 1:" },
  { code: "                ok = False" },
  { code: "                break" },
  { code: "        if not ok:" },
  { code: "            continue" },
  { code: "        t = list(s)" },
  { code: "        i = 0" },
  { code: "        while i < n - 1:" },
  { code: "            if (mask >> i) & 1:" },
  { code: "                t[i], t[i + 1] = t[i + 1], t[i]" },
  { code: "                i += 2" },
  { code: "            else:" },
  { code: "                i += 1" },
  { code: "        seen.add(''.join(t))" },
  { code: "    return len(seen)", note: "Exponential — only for tiny n." },
];

const SWAP_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function countSwapStrings(s) {", note: "Brute: enumerate valid swap masks." },
  { code: "  const n = s.length;" },
  { code: "  const seen = new Set();" },
  { code: "  const bits = Math.max(n - 1, 0);" },
  { code: "  for (let mask = 0; mask < (1 << bits); mask++) {" },
  { code: "    let ok = true;" },
  { code: "    for (let i = 0; i < n - 1; i++) {" },
  { code: "      if ((mask >> i) & 1 && (mask >> (i + 1)) & 1) { ok = false; break; }" },
  { code: "    }" },
  { code: "    if (!ok) continue;" },
  { code: "    const t = s.split('');" },
  { code: "    for (let i = 0; i < n - 1; ) {" },
  { code: "      if ((mask >> i) & 1) { [t[i], t[i + 1]] = [t[i + 1], t[i]]; i += 2; }" },
  { code: "      else i++;" },
  { code: "    }" },
  { code: "    seen.add(t.join(''));" },
  { code: "  }" },
  { code: "  return seen.size;" },
  { code: "}" },
];

const SWAP_OPT_PY: EditorialCodeLine[] = [
  { code: "def count_swap_strings(s):", note: "DP: distinct strings from non-adjacent unequal swaps." },
  { code: "    n = len(s)" },
  { code: "    # dp[i] = #distinct strings we can form from suffix s[i:]" },
  { code: "    dp = [0] * (n + 2)" },
  { code: "    dp[n] = dp[n + 1] = 1", note: "Empty / single leftover — one way." },
  { code: "    for i in range(n - 1, -1, -1):" },
  { code: "        if i >= n - 1:", note: "Last char alone — cannot swap." },
  { code: "            dp[i] = 1" },
  { code: "            continue" },
  { code: "        dp[i] = dp[i + 1]", note: "Skip: do not swap at i." },
  { code: "        if s[i] != s[i + 1]:", note: "Only swap when it changes the string." },
  { code: "            dp[i] += dp[i + 2]", note: "Swap i,i+1 then jump to i+2." },
  { code: "    return dp[0]" },
];

const SWAP_OPT_JS: EditorialCodeLine[] = [
  { code: "function countSwapStrings(s) {" },
  { code: "  const n = s.length;" },
  { code: "  const dp = Array(n + 2).fill(0);" },
  { code: "  dp[n] = dp[n + 1] = 1;" },
  { code: "  for (let i = n - 1; i >= 0; i--) {" },
  { code: "    if (i >= n - 1) { dp[i] = 1; continue; }" },
  { code: "    dp[i] = dp[i + 1];", note: "No swap at i." },
  { code: "    if (s[i] !== s[i + 1]) dp[i] += dp[i + 2];", note: "Swap then skip next index." },
  { code: "  }" },
  { code: "  return dp[0];" },
  { code: "}" },
];

const GCD_BRUTE_PY: EditorialCodeLine[] = [
  { code: "import math" },
  { code: "from functools import reduce" },
  { code: "" },
  { code: "def gcd_partition_ways(a):", note: "Brute: try every subset as set A, rest as set B." },
  { code: "    n = len(a)" },
  { code: "    ans = 0" },
  { code: "    for mask in range(1, (1 << n) - 1):", note: "Skip empty and full — both sides non-empty." },
  { code: "        left, right = [], []" },
  { code: "        for i in range(n):" },
  { code: "            (left if (mask >> i) & 1 else right).append(a[i])" },
  { code: "        p1 = reduce(lambda x, y: x * y, left, 1)" },
  { code: "        p2 = reduce(lambda x, y: x * y, right, 1)" },
  { code: "        if math.gcd(p1, p2) == 1:" },
  { code: "            ans += 1" },
  { code: "    return ans", note: "O(2^n · n) — dies at n = 1e5." },
];

const GCD_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function gcd(a, b) { while (b) { [a, b] = [b, a % b]; } return a; }" },
  { code: "" },
  { code: "function gcdPartitionWays(a) {" },
  { code: "  const n = a.length;" },
  { code: "  let ans = 0;" },
  { code: "  for (let mask = 1; mask < (1 << n) - 1; mask++) {" },
  { code: "    let p1 = 1n, p2 = 1n;" },
  { code: "    for (let i = 0; i < n; i++) {" },
  { code: "      if ((mask >> i) & 1) p1 *= BigInt(a[i]);" },
  { code: "      else p2 *= BigInt(a[i]);" },
  { code: "    }" },
  { code: "    // gcd via BigInt" },
  { code: "    let x = p1, y = p2; while (y) { const t = y; y = x % y; x = t; }" },
  { code: "    if (x === 1n) ans++;" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

const GCD_OPT_PY: EditorialCodeLine[] = [
  { code: "def gcd_partition_ways(a, max_a=10**6):", note: "SPF + DSU on primes. Answer 2^(k+z)-2." },
  { code: "    # smallest prime factor sieve" },
  { code: "    spf = list(range(max_a + 1))" },
  { code: "    for i in range(2, int(max_a**0.5) + 1):" },
  { code: "        if spf[i] == i:" },
  { code: "            for j in range(i * i, max_a + 1, i):" },
  { code: "                if spf[j] == j: spf[j] = i" },
  { code: "" },
  { code: "    parent = {}" },
  { code: "    def find(x):" },
  { code: "        parent.setdefault(x, x)" },
  { code: "        while parent[x] != x:" },
  { code: "            parent[x] = parent[parent[x]]" },
  { code: "            x = parent[x]" },
  { code: "        return x" },
  { code: "    def union(x, y):" },
  { code: "        rx, ry = find(x), find(y)" },
  { code: "        if rx != ry: parent[ry] = rx" },
  { code: "" },
  { code: "    ones = 0" },
  { code: "    used_primes = set()" },
  { code: "    for v in a:" },
  { code: "        if v == 1:", note: "1 has no primes — free assignment later." },
  { code: "            ones += 1" },
  { code: "            continue" },
  { code: "        primes = []" },
  { code: "        x = v" },
  { code: "        while x > 1:" },
  { code: "            p = spf[x]" },
  { code: "            primes.append(p)" },
  { code: "            while x % p == 0: x //= p" },
  { code: "        for p in primes: used_primes.add(p)" },
  { code: "        for i in range(1, len(primes)):", note: "Primes in one number must share a set." },
  { code: "            union(primes[0], primes[i])" },
  { code: "" },
  { code: "    roots = {find(p) for p in used_primes}" },
  { code: "    k, z = len(roots), ones", note: "k = prime components, z = count of 1s." },
  { code: "    return (1 << (k + z)) - 2", note: "Ordered partitions; exclude empty sides." },
];

const GCD_OPT_JS: EditorialCodeLine[] = [
  { code: "function gcdPartitionWays(a, maxA = 1e6) {" },
  { code: "  const M = maxA | 0;" },
  { code: "  const spf = Array.from({ length: M + 1 }, (_, i) => i);" },
  { code: "  for (let i = 2; i * i <= M; i++) {" },
  { code: "    if (spf[i] === i) for (let j = i * i; j <= M; j += i) if (spf[j] === j) spf[j] = i;" },
  { code: "  }" },
  { code: "  const parent = new Map();" },
  { code: "  const find = (x) => {" },
  { code: "    if (!parent.has(x)) parent.set(x, x);" },
  { code: "    let a = x; while (parent.get(a) !== a) { parent.set(a, parent.get(parent.get(a))); a = parent.get(a); }" },
  { code: "    return a;" },
  { code: "  };" },
  { code: "  const union = (x, y) => { const rx = find(x), ry = find(y); if (rx !== ry) parent.set(ry, rx); };" },
  { code: "  let ones = 0;" },
  { code: "  const used = new Set();" },
  { code: "  for (const v of a) {" },
  { code: "    if (v === 1) { ones++; continue; }" },
  { code: "    const primes = []; let x = v;" },
  { code: "    while (x > 1) { const p = spf[x]; primes.push(p); while (x % p === 0) x = (x / p) | 0; }" },
  { code: "    for (const p of primes) used.add(p);" },
  { code: "    for (let i = 1; i < primes.length; i++) union(primes[0], primes[i]);" },
  { code: "  }" },
  { code: "  const roots = new Set([...used].map(find));" },
  { code: "  const k = roots.size, z = ones;" },
  { code: "  return (1 << (k + z)) - 2;", note: "Ordered; both sides non-empty." },
  { code: "}" },
];

const SITTING =
  "Google Online Assessment (OA) · IIT Bhubaneswar 2025 · SDE Intern";
const FORMAT =
  "Two questions, 60 minutes total, free navigation — both visible from the start.";

export const IITBBS_2025_PROBLEMS: EditorialProblem[] = [
  {
    slug: "string-swapping",
    title: "String Swapping",
    companyId: "google",
    company: "Google",
    role: "SDE Intern",
    place: "IIT Bhubaneswar · 2025",
    timeLimit: "60 minutes (shared OA · 2 problems)",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["DP", "Strings", "Non-overlapping"],
    pattern: "1D DP on non-adjacent swaps",
    sourceNote:
      "Framed from Google OA IIT Bhubaneswar 2025 (SDE Intern) experience write-ups — original Loop practice statement.",
    description:
      "Count distinct strings after any number of non-adjacent adjacent-swaps on s (n ≤ 1e5).",
    promise: "Campus Google OA sitting — we go brute → why it fails → the O(n) DP you need on camera.",
    background: [
      SITTING,
      FORMAT,
      "Problem 1 of 2 in that sitting. Interviewers care that you spot “non-adjacent choices” and that equal characters must not double-count.",
    ],
    statement: [
      "You are given a string s of length n.",
      "You may perform this operation any number of times: pick an index i (0-based, 0 ≤ i ≤ n-2) and swap s[i] with s[i+1]. If you swap at i, you must not also swap at i+1 (swaps cannot touch the same pair of boundaries — chosen swap positions must be non-adjacent).",
      "Count how many distinct strings you can obtain.",
    ],
    plainTalk: [
      "Think of the string as beads on a wire. You may flip neighboring pairs, but never two flips that share a bead in one plan.",
      "A plan is one set of non-overlapping adjacent swaps. Different plans can make the same string if a swap would not change letters — so only swap when the two letters differ.",
    ],
    inputFormat: [
      "Function argument: string s.",
      "In OA style: first line n (optional), second line the string — Loop judge passes s directly.",
    ],
    outputFormat: ["A single integer — the number of distinct reachable strings."],
    constraints: ["1 ≤ n ≤ 10⁵", "s consists of lowercase English letters (typical OA)."],
    examples: [
      {
        title: "Sample — abcd",
        input: 's = "abcd"',
        output: "5",
        note: "abcd, bacd, acbd, abdc, badc — the five valid non-adjacent swap sets.",
      },
      {
        title: "Sample — ab",
        input: 's = "ab"',
        output: "2",
        note: "Keep ab, or swap to ba.",
      },
      {
        title: "Sample — aa",
        input: 's = "aa"',
        output: "1",
        note: "Swap does nothing — still one string.",
      },
    ],
    intuition: [
      "From the left, at index i you either skip, or (if s[i]≠s[i+1]) swap and jump to i+2.",
      "dp[i] = ways for the suffix starting at i. This equals the count of distinct results under the non-adjacent swap model.",
      "Never add a swap branch when characters are equal — that would invent a fake “new” string.",
    ],
    pictureCaption: "Non-adjacent swap picks on abcd — five distinct outcomes.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Enumerate every valid swap mask",
        vibe: "Correct on tiny strings. Dead at 1e5.",
        whyTry: "2^(n-1) masks, drop adjacent 1-bits, apply swaps, shove into a set.",
        steps: [
          "Loop mask over positions 0..n-2.",
          "Reject masks with two consecutive chosen bits.",
          "Apply swaps left to right, jumping +2 after a swap.",
          "Insert the resulting string into a set; return set size.",
        ],
        worksWhen: "n ≤ ~20 for demos.",
        breaksWhen: "n = 1e5 — exponential masks and string copies.",
        complexity: "O(2^n · n) time and memory for the set.",
        complexityProblem: [
          "2^(n-1) is impossible at n = 1e5.",
          "Storing all strings also blows memory even when n is medium.",
          "Interview line: “Brute is a set of masks. We need linear DP on the suffix.”",
        ],
        code: { python: SWAP_BRUTE_PY, javascript: SWAP_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Suffix DP — skip or swap-and-jump",
        vibe: "O(n) time, O(n) or O(1) space.",
        whyTry:
          "Process left to right (or right to left). Distinct configurations of non-adjacent unequal swaps are counted by dp[i] = dp[i+1] + (s[i]!=s[i+1] ? dp[i+2] : 0).",
        steps: [
          "Define dp[i] = number of distinct strings formable from suffix s[i:].",
          "Base: dp[n] = dp[n+1] = 1.",
          "Transition: always add “no swap” → dp[i+1].",
          "If s[i] != s[i+1], add “swap then continue at i+2” → dp[i+2].",
          "Answer dp[0].",
        ],
        worksWhen: "Exactly this non-adjacent adjacent-swap counting problem.",
        breaksWhen: "If swaps could be repeated in overlapping ways beyond one matching — different problem.",
        complexity: "O(n) time, O(n) space (or O(1) with rolling vars).",
        interviewFix: [
          "1 · “2^n masks die — constraints are 1e5.”",
          "2 · “Chosen swaps are a matching on the path graph.”",
          "3 · “Equal letters: swapping does not create a new string — skip that branch.”",
          "4 · “dp[i] = dp[i+1] + [unequal] dp[i+2].”",
          "5 · Walk abcd by hand: answer 5 — matches the sample set.",
        ],
        code: { python: SWAP_OPT_PY, javascript: SWAP_OPT_JS },
      },
    ],
    entryFn: "countSwapStrings",
    entryFnPy: "count_swap_strings",
    paramNames: ["s"],
    starterCode: `/**
 * @param {string} s
 * @return {number} count of distinct strings
 */
function countSwapStrings(s) {
  // Write your code here
}
`,
    starterCodePy: `def count_swap_strings(s):
    """Return the number of distinct strings after non-adjacent swaps."""
    # Write your code here
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: ["abcd"], expected: 5 },
      { id: "ex2", label: "Case 2", args: ["ab"], expected: 2 },
      { id: "ex3", label: "Case 3", args: ["aa"], expected: 1 },
      { id: "hid1", label: "Case 4", hidden: true, args: ["a"], expected: 1 },
      { id: "hid2", label: "Case 5", hidden: true, args: ["aba"], expected: 3 },
    ],
    hints: [
      "Non-adjacent swaps ⇒ at each index skip or swap-and-jump-by-2.",
      "Only swap when the two characters differ, or you will over-count.",
    ],
    pitfalls: [
      "Adding +1 on the swap branch (wrong for \"ab\" → would return 3).",
      "Allowing adjacent swaps in one configuration.",
      "Thinking sequential re-application creates more strings than one matching — OA model is one non-adjacent set.",
    ],
    checklist: [
      "dp base cases at end of string = 1?",
      "Unequal check before adding dp[i+2]?",
      "Verified abcd → 5 and aa → 1?",
    ],
    diagram: "string-swap",
    sittingLabel: SITTING,
  },
  {
    slug: "gcd-1-partition",
    title: "GCD-1 Partition",
    companyId: "google",
    company: "Google",
    role: "SDE Intern",
    place: "IIT Bhubaneswar · 2025",
    timeLimit: "60 minutes (shared OA · 2 problems)",
    maxScore: "Shared sitting",
    difficulty: "Hard",
    tags: ["Number Theory", "DSU", "Sieve", "Primes"],
    pattern: "Prime graph + DSU → 2^k − 2",
    sourceNote:
      "Framed from Google OA IIT Bhubaneswar 2025 (SDE Intern) experience write-ups — original Loop practice statement. Ordered partitions (not unordered).",
    description:
      "Count ordered ways to split the array into two non-empty sets whose products are coprime (n ≤ 1e5).",
    promise: "Same sitting as String Swapping — primes that co-occur must stay together; then power of two.",
    background: [
      SITTING,
      FORMAT,
      "Problem 2 of 2. The trick is modeling “shared prime ⇒ same set” with DSU, then 2^k − 2 for ordered non-empty sides.",
    ],
    statement: [
      "You are given an array a of n positive integers.",
      "Count the number of ways to partition the array into two disjoint sets A and B such that: every element goes to exactly one set; both sets are non-empty; if pA and pB are the products of elements in A and B, then gcd(pA, pB) = 1.",
      "Partitions are ordered: (A, B) is different from (B, A) when the sets differ.",
    ],
    plainTalk: [
      "If two numbers share a prime factor, they cannot sit on opposite sides — that prime would appear in both products.",
      "So glue numbers (via their primes) into independent clumps. Each clump picks a side. Subtract the two “everyone on one side” paintings.",
    ],
    inputFormat: ["Function argument: integer array a.", "OA style: n then n integers."],
    outputFormat: ["One integer — the number of ordered valid partitions."],
    constraints: [
      "1 ≤ n ≤ 10⁵",
      "1 ≤ a[i] ≤ ~10⁶ (campus OA bound — SPF sieve is safe)",
    ],
    examples: [
      {
        title: "Coprime singles",
        input: "a = [2, 3, 5]",
        output: "6",
        note: "Three independent primes → 2³ − 2 = 6 ordered splits.",
      },
      {
        title: "One component",
        input: "a = [2, 4, 6, 3]",
        output: "0",
        note: "All primes link (2–4–6–3) → k=1 → 2¹−2=0. No valid split.",
      },
      {
        title: "With ones",
        input: "a = [1, 1, 2]",
        output: "6",
        note: "One prime component + two free 1s → 2^(1+2)−2 = 6.",
      },
    ],
    intuition: [
      "gcd of products is 1 ⇔ no prime appears on both sides.",
      "Union primes that appear together inside any a[i]. Connected prime components must lie entirely on one side.",
      "1 has no primes — each 1 freely chooses a side (multiplies the exponent).",
      "Answer (ordered, both non-empty): 2^(k + z) − 2.",
    ],
    pictureCaption: "Primes glued by shared factors — each component picks left or right.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Try every subset",
        vibe: "Teaches the definition. Not an OA finish.",
        whyTry: "For each non-empty proper subset A, put the rest in B, multiply, check gcd == 1.",
        steps: [
          "Iterate mask 1..(2^n − 2).",
          "Build products (use big integers).",
          "If gcd(pA, pB)==1, count++.",
        ],
        worksWhen: "n ≤ 20.",
        breaksWhen: "n = 1e5.",
        complexity: "O(2^n · n).",
        complexityProblem: [
          "Exponential in n — instant TLE.",
          "Products explode — need big integers even for tiny n.",
          "Interview: “We need structure on primes, not subsets.”",
        ],
        code: { python: GCD_BRUTE_PY, javascript: GCD_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "SPF sieve + DSU on primes",
        vibe: "OA answer. Watch the ordered vs unordered trap.",
        whyTry:
          "Factor each a[i] with SPF. Union its primes. k = #components among used primes, z = #ones. Answer 2^(k+z) − 2 for ordered partitions.",
        steps: [
          "Build smallest-prime-factor sieve up to max(a[i]).",
          "For each a[i] > 1, factorize; union all of its primes in a DSU.",
          "Count distinct DSU roots among primes that appeared (= k).",
          "Count zeros of value 1 (= z).",
          "Return 2^(k+z) − 2 (both sides non-empty, ordered).",
        ],
        worksWhen: "a[i] in sieve range (~1e6). Campus OA matched this.",
        breaksWhen: "a[i] up to 1e18 without pollard/factor tricks — different problem.",
        complexity: "O(MAX log log MAX + n log a[i]) with SPF.",
        interviewFix: [
          "1 · “Shared prime ⇒ same set — draw the prime graph.”",
          "2 · “DSU while factoring each value.”",
          "3 · “k components, z ones → 2^(k+z) ways to assign sides.”",
          "4 · “Minus 2 empty-side paintings.”",
          "5 · “OA asked ordered partitions — do NOT divide by 2.”",
        ],
        code: { python: GCD_OPT_PY, javascript: GCD_OPT_JS },
      },
    ],
    entryFn: "gcdPartitionWays",
    entryFnPy: "gcd_partition_ways",
    paramNames: ["a"],
    starterCode: `/**
 * @param {number[]} a
 * @return {number} ordered partitions with gcd(products) === 1
 */
function gcdPartitionWays(a) {
  // Write your code here
}
`,
    starterCodePy: `def gcd_partition_ways(a):
    """Return ordered partition count with gcd of products == 1."""
    # Write your code here
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[2, 3, 5]], expected: 6 },
      { id: "ex2", label: "Case 2", args: [[2, 4, 6, 3]], expected: 0 },
      { id: "ex3", label: "Case 3", args: [[1, 1, 2]], expected: 6 },
      { id: "hid1", label: "Case 4", hidden: true, args: [[7]], expected: 0 },
      { id: "hid2", label: "Case 5", hidden: true, args: [[2, 3]], expected: 2 },
    ],
    hints: [
      "Union primes that co-occur in the same a[i].",
      "Ordered answer is 2^(k+z)−2 — do not divide by 2.",
    ],
    pitfalls: [
      "Dividing by 2 (unordered) — OA wanted ordered sets.",
      "Forgetting that 1s are free multipliers on the exponent.",
      "Trying sieve when max(a[i]) is 1e18 — need a different factorization plan.",
    ],
    checklist: [
      "SPF built to max(a)?",
      "Union all primes inside each a[i]?",
      "2^(k+z)-2 with ordered semantics?",
      "Hand-check [2,4,6,3] → 0?",
    ],
    diagram: "gcd-partition",
    sittingLabel: SITTING,
  },
];
