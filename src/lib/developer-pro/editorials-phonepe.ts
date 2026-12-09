/** PhonePe OA — even-divisor XOR subarrays + lex-smallest under XOR<4 swaps. */

import type {
  EditorialCodeLine,
  EditorialProblem,
} from "@/lib/developer-pro/editorials";

const SITTING = "PhonePe Online Assessment";
const FORMAT =
  "PhonePe coding OA dump (Drive: Phonepe OA questions.pdf). Two prompts from one sitting — XOR/divisor count and constrained lex swaps.";

/* ── Q1: even-divisor XOR subarrays ── */
const XOR_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def _is_square(x):" },
  { code: "    if x < 0: return False" },
  { code: "    r = int(x ** 0.5)" },
  { code: "    return r * r == x" },
  { code: "" },
  { code: "def count_even_divisor_xor_subarrays(a):", note: "Odd #divisors ⇔ perfect square (incl. 0,1)." },
  { code: "    n = len(a)" },
  { code: "    ans = 0" },
  { code: "    for i in range(n):" },
  { code: "        x = 0" },
  { code: "        for j in range(i, n):" },
  { code: "            x ^= a[j]" },
  { code: "            if not _is_square(x):", note: "Even divisor count → keep." },
  { code: "                ans += 1" },
  { code: "    return ans" },
];
const XOR_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function isSquare(x) {" },
  { code: "  if (x < 0) return false;" },
  { code: "  const r = Math.floor(Math.sqrt(x));" },
  { code: "  return r * r === x;" },
  { code: "}" },
  { code: "" },
  { code: "function countEvenDivisorXorSubarrays(a) {" },
  { code: "  const n = a.length;" },
  { code: "  let ans = 0;" },
  { code: "  for (let i = 0; i < n; i++) {" },
  { code: "    let x = 0;" },
  { code: "    for (let j = i; j < n; j++) {" },
  { code: "      x ^= a[j];" },
  { code: "      if (!isSquare(x)) ans++;" },
  { code: "    }" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];
const XOR_OPT_PY: EditorialCodeLine[] = [
  { code: "def count_even_divisor_xor_subarrays(a):", note: "a[i] ≤ n ≤ 2e5 → XOR stays < 2^18." },
  { code: "    MAX = 1 << 18" },
  { code: "    squares = [k * k for k in range(int(MAX ** 0.5) + 1) if k * k < MAX]" },
  { code: "    freq = [0] * MAX" },
  { code: "    freq[0] = 1", note: "Empty prefix before index 0." },
  { code: "    pref = 0" },
  { code: "    bad = 0", note: "Subarrays whose XOR is a perfect square." },
  { code: "    n = len(a)" },
  { code: "    for v in a:" },
  { code: "        pref ^= v" },
  { code: "        for sq in squares:" },
  { code: "            bad += freq[pref ^ sq]" },
  { code: "        freq[pref] += 1" },
  { code: "    total = n * (n + 1) // 2" },
  { code: "    return total - bad", note: "Even-divisor = not a square." },
];
const XOR_OPT_JS: EditorialCodeLine[] = [
  { code: "function countEvenDivisorXorSubarrays(a) {" },
  { code: "  const MAX = 1 << 18;" },
  { code: "  const squares = [];" },
  { code: "  for (let k = 0; k * k < MAX; k++) squares.push(k * k);" },
  { code: "  const freq = new Array(MAX).fill(0);" },
  { code: "  freq[0] = 1;" },
  { code: "  let pref = 0, bad = 0;" },
  { code: "  const n = a.length;" },
  { code: "  for (const v of a) {" },
  { code: "    pref ^= v;" },
  { code: "    for (const sq of squares) bad += freq[pref ^ sq];" },
  { code: "    freq[pref]++;" },
  { code: "  }" },
  { code: "  return (n * (n + 1)) / 2 - bad;" },
  { code: "}" },
];

/* ── Q2: lex-smallest under XOR < 4 ── */
const LEX_BRUTE_PY: EditorialCodeLine[] = [
  { code: "from collections import deque" },
  { code: "" },
  { code: "def lex_smallest_xor_swap(a):", note: "BFS over all reachable permutations — tiny n only." },
  { code: "    start = tuple(a)" },
  { code: "    best = start" },
  { code: "    q = deque([start])" },
  { code: "    seen = {start}" },
  { code: "    while q:" },
  { code: "        cur = list(q.popleft())" },
  { code: "        if tuple(cur) < best: best = tuple(cur)" },
  { code: "        n = len(cur)" },
  { code: "        for i in range(n):" },
  { code: "            for j in range(i + 1, n):" },
  { code: "                if cur[i] ^ cur[j] < 4:" },
  { code: "                    cur[i], cur[j] = cur[j], cur[i]" },
  { code: "                    nxt = tuple(cur)" },
  { code: "                    if nxt not in seen:" },
  { code: "                        seen.add(nxt); q.append(nxt)" },
  { code: "                    cur[i], cur[j] = cur[j], cur[i]" },
  { code: "    return list(best)" },
];
const LEX_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function lexSmallestXorSwap(a) {" },
  { code: "  const start = a.slice();" },
  { code: "  let best = start.slice();" },
  { code: "  const key = (arr) => arr.join(',');" },
  { code: "  const q = [start];" },
  { code: "  const seen = new Set([key(start)]);" },
  { code: "  const better = (x, y) => {" },
  { code: "    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] < y[i];" },
  { code: "    return false;" },
  { code: "  };" },
  { code: "  while (q.length) {" },
  { code: "    const cur = q.shift();" },
  { code: "    if (better(cur, best)) best = cur.slice();" },
  { code: "    for (let i = 0; i < cur.length; i++) {" },
  { code: "      for (let j = i + 1; j < cur.length; j++) {" },
  { code: "        if ((cur[i] ^ cur[j]) < 4) {" },
  { code: "          const nxt = cur.slice();" },
  { code: "          [nxt[i], nxt[j]] = [nxt[j], nxt[i]];" },
  { code: "          const k = key(nxt);" },
  { code: "          if (!seen.has(k)) { seen.add(k); q.push(nxt); }" },
  { code: "        }" },
  { code: "      }" },
  { code: "    }" },
  { code: "  }" },
  { code: "  return best;" },
  { code: "}" },
];
const LEX_OPT_PY: EditorialCodeLine[] = [
  { code: "from collections import defaultdict" },
  { code: "" },
  { code: "def lex_smallest_xor_swap(a):", note: "a^b < 4 ⇔ a>>2 == b>>2 — sort inside each bucket." },
  { code: "    a = list(a)" },
  { code: "    buckets = defaultdict(list)" },
  { code: "    for i, v in enumerate(a):" },
  { code: "        buckets[v >> 2].append(i)" },
  { code: "    for idxs in buckets.values():" },
  { code: "        vals = sorted(a[i] for i in idxs)" },
  { code: "        for i, v in zip(idxs, vals):" },
  { code: "            a[i] = v" },
  { code: "    return a" },
];
const LEX_OPT_JS: EditorialCodeLine[] = [
  { code: "function lexSmallestXorSwap(a) {" },
  { code: "  const arr = a.slice();" },
  { code: "  const buckets = new Map();" },
  { code: "  for (let i = 0; i < arr.length; i++) {" },
  { code: "    const g = arr[i] >> 2;" },
  { code: "    if (!buckets.has(g)) buckets.set(g, []);" },
  { code: "    buckets.get(g).push(i);" },
  { code: "  }" },
  { code: "  for (const idxs of buckets.values()) {" },
  { code: "    const vals = idxs.map((i) => arr[i]).sort((x, y) => x - y);" },
  { code: "    idxs.forEach((i, k) => { arr[i] = vals[k]; });" },
  { code: "  }" },
  { code: "  return arr;" },
  { code: "}" },
];

export const PHONEPE_PROBLEMS: EditorialProblem[] = [
  {
    slug: "even-divisor-xor-subarrays",
    title: "Even-Divisor XOR Subarrays",
    companyId: "phonepe",
    company: "PhonePe",
    role: "SDE / OA",
    place: "PhonePe coding round",
    timeLimit: "OA timed sitting · 10s limit on platform",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Arrays", "XOR", "Prefix", "Math"],
    pattern: "Prefix XOR + perfect-square filter",
    sourceNote:
      "PhonePe OA PDF Q1 — story prompt about subarrays whose XOR has an even number of divisors. Samples from the PDF only.",
    description:
      "Count subarrays whose XOR has an even number of positive divisors (equivalently: XOR is not a perfect square).",
    promise:
      "Total subarrays minus those whose XOR is a perfect square — prefix XOR + square enumeration.",
    background: [
      SITTING,
      FORMAT,
      "A positive integer has an odd number of divisors iff it is a perfect square (1, 4, 9, … and 0 treated as square in the samples).",
    ],
    statement: [
      "You are given an array a of length n.",
      "Count the number of contiguous subarrays whose bitwise XOR has an even number of positive divisors.",
      "The OA note: 2, 3, 5, 6 have an even number of divisors; 1 and 4 have an odd number.",
    ],
    plainTalk: [
      "Odd divisor count ⇔ perfect square. So count subarrays whose XOR is NOT a square.",
      "Sample [3,1,2]: keep [3], [3,1], [1,2], [2] → 4 (drop [1] and [3,1,2] whose XORs are 1 and 0).",
    ],
    inputFormat: [
      "countEvenDivisorXorSubarrays(a) / count_even_divisor_xor_subarrays(a)",
      "OA stdin: first line n, second line a1…an — Loop judges the array form.",
    ],
    outputFormat: ["Single integer — the count."],
    constraints: ["2 ≤ n ≤ 2·10⁵", "1 ≤ a[i] ≤ n"],
    examples: [
      {
        title: "Sample 1 (PDF)",
        input: "a = [3, 1, 2]",
        output: "4",
        note: "Even-divisor XORs: [3], [3,1], [1,2], [2].",
      },
      {
        title: "Sample 2 (PDF)",
        input: "a = [4, 2, 1, 5, 3]",
        output: "11",
        note: "PDF lists 11 subarrays; [4] and [1] are squares and excluded.",
      },
    ],
    intuition: [
      "n ≤ 2e5 → cannot enumerate all O(n²) subarrays in the worst case without care.",
      "a[i] ≤ n keeps XOR in < 2¹⁸ bits — few perfect squares to check per prefix.",
    ],
    pictureCaption: "Prefix XOR timeline; drop endpoints where pref[r] ⊕ pref[l−1] is a square.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "All subarray XORs",
        vibe: "Checks the definition.",
        whyTry: "Matches the PDF samples by hand.",
        steps: [
          "For every L…R compute XOR.",
          "Keep if not a perfect square.",
        ],
        worksWhen: "n ≤ a few thousand.",
        breaksWhen: "n = 2e5.",
        complexity: "O(n²).",
        timeComplexity: "O(n²)",
        spaceComplexity: "O(1)",
        complexityProblem: ["n² pairs blow the OA limit."],
        code: { python: XOR_BRUTE_PY, javascript: XOR_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Prefix XOR − square hits",
        vibe: "OA finish.",
        whyTry: "O(n · √MAX) with MAX = 2¹⁸.",
        steps: [
          "Maintain prefix XOR and frequency of prior prefixes.",
          "For each new prefix, add freq[pref ⊕ sq] over all squares sq — those are bad subarrays ending here.",
          "Answer = n(n+1)/2 − bad.",
        ],
        worksWhen: "a[i] bounded so XOR bit-width is small.",
        breaksWhen: "Huge unbounded values without a bit cap.",
        complexity: "O(n · √MAX).",
        timeComplexity: "O(n · √MAX)",
        spaceComplexity: "O(MAX)",
        interviewFix: [
          "1 · Even divisors ⇔ not a square.",
          "2 · Prefix XOR counts.",
          "3 · [3,1,2] → 4; [4,2,1,5,3] → 11.",
        ],
        code: { python: XOR_OPT_PY, javascript: XOR_OPT_JS },
      },
    ],
    entryFn: "countEvenDivisorXorSubarrays",
    entryFnPy: "count_even_divisor_xor_subarrays",
    paramNames: ["a"],
    starterCode: `/**
 * @param {number[]} a
 * @return {number}
 */
function countEvenDivisorXorSubarrays(a) {
  // Write your code here, then return the count
}
`,
    starterCodePy: `def count_even_divisor_xor_subarrays(a):
    """Count subarrays whose XOR has an even number of divisors."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[3, 1, 2]], expected: 4 },
      { id: "ex2", label: "Case 2", args: [[4, 2, 1, 5, 3]], expected: 11 },
      { id: "ex3", label: "Case 3", args: [[2, 2]], expected: 2 },
      { id: "ex4", label: "Case 4", args: [[1, 1]], expected: 0, hidden: true },
      { id: "ex5", label: "Case 5", args: [[2]], expected: 1, hidden: true },
      { id: "ex6", label: "Case 6", args: [[1, 2, 3, 4]], expected: 5, hidden: true },
    ],
    hints: [
      "Odd divisor count ⇔ perfect square.",
      "Prefix XOR turns subarray XOR into pref[r] ⊕ pref[l−1].",
    ],
    pitfalls: [
      "Forgetting 0 and 1 are squares (odd divisor count).",
      "O(n²) under n = 2e5.",
    ],
    checklist: ["[3,1,2] → 4.", "[4,2,1,5,3] → 11.", "total − square XORs."],
    sittingLabel: "PhonePe OA",
  },
  {
    slug: "lex-smallest-xor-swap-array",
    title: "Lex-Smallest Array under XOR < 4",
    companyId: "phonepe",
    company: "PhonePe",
    role: "SDE / OA",
    place: "PhonePe coding round",
    timeLimit: "OA timed sitting · 10s limit on platform",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Arrays", "Greedy", "Sorting", "Bit Manipulation"],
    pattern: "Connected components by a>>2",
    sourceNote:
      "PhonePe OA PDF Q2 — “The lost puzzle of Algoria.” Swap allowed only when a⊕b < 4; minimize the array lexicographically.",
    description:
      "Reorder a with any number of swaps where each swap requires (a[i] ⊕ a[j]) < 4, producing the lexicographically smallest array.",
    promise: "Numbers with the same floor(x/4) form a free group — sort each group in place.",
    background: [
      SITTING,
      FORMAT,
      "a ⊕ b < 4 means a and b differ only in the lowest two bits → a>>2 == b>>2.",
    ],
    statement: [
      "You are given an array of non-negative integers.",
      "You may swap two elements any number of times if their bitwise XOR is strictly less than 4 (< 4).",
      "Return the lexicographically smallest array reachable.",
      "Array X is lexicographically smaller than Y if at the first index they differ, X has the smaller value.",
    ],
    plainTalk: [
      "Within each residue class mod higher bits (same >> 2), you can bubble-sort freely.",
      "Different >> 2 classes can never swap — leave their positions fixed relative to each other.",
    ],
    inputFormat: [
      "lexSmallestXorSwap(a) / lex_smallest_xor_swap(a)",
      "OA stdin: first line n, second line a1…an — Loop judges the array form.",
    ],
    outputFormat: ["The n integers of the minimized array."],
    constraints: [
      "1 ≤ n ≤ 2·10⁵",
      "0 ≤ a[i] ≤ 10⁹",
      "OA note: sum of n over tests ≤ 2·10⁵ (Loop ships single-array cases).",
    ],
    examples: [
      {
        title: "Sample 1 (PDF)",
        input: "a = [1, 0, 3, 2]",
        output: "[0, 1, 2, 3]",
        note: "0⊕1=1 and 3⊕2=1 — both < 4; fully sortable.",
      },
      {
        title: "Sample 2 (PDF)",
        input: "a = [2, 7, 1, 5, 6]",
        output: "[1, 5, 2, 6, 7]",
        note: "PDF swap chain: 1↔2, then 7↔5, then 7↔6.",
      },
    ],
    intuition: [
      "XOR < 4 is an equivalence on >> 2 — sort values inside each component.",
      "Never invent swaps across different >> 2 buckets.",
    ],
    pictureCaption: "Bucket by x>>2; sort values; write back into original bucket slots.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "BFS all swap graphs",
        vibe: "Tiny demos only.",
        whyTry: "Confirms reachability equals the sorted-bucket answer.",
        steps: ["BFS permutations linked by legal swaps; track the minimum."],
        worksWhen: "n ≤ 8.",
        breaksWhen: "n = 2e5.",
        complexity: "O(n! · n²).",
        timeComplexity: "O(n! · n²)",
        spaceComplexity: "O(n!)",
        complexityProblem: ["Permutation BFS explodes immediately."],
        code: { python: LEX_BRUTE_PY, javascript: LEX_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Sort each >> 2 bucket",
        vibe: "OA finish.",
        whyTry: "O(n log n) and matches both PDF samples.",
        steps: [
          "Group indices by a[i] >> 2.",
          "Sort the values in each group.",
          "Write sorted values back into those indices (left→right).",
        ],
        worksWhen: "Always under this swap rule.",
        breaksWhen: "Different XOR threshold — components change.",
        complexity: "O(n log n).",
        timeComplexity: "O(n log n)",
        spaceComplexity: "O(n)",
        interviewFix: [
          "1 · a⊕b < 4 ⇔ same >> 2.",
          "2 · Sort inside buckets.",
          "3 · [2,7,1,5,6] → [1,5,2,6,7].",
        ],
        code: { python: LEX_OPT_PY, javascript: LEX_OPT_JS },
      },
    ],
    entryFn: "lexSmallestXorSwap",
    entryFnPy: "lex_smallest_xor_swap",
    paramNames: ["a"],
    starterCode: `/**
 * @param {number[]} a
 * @return {number[]}
 */
function lexSmallestXorSwap(a) {
  // Write your code here, then return the array
}
`,
    starterCodePy: `def lex_smallest_xor_swap(a):
    """Lexicographically smallest array under XOR<4 swaps."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[1, 0, 3, 2]], expected: [0, 1, 2, 3] },
      { id: "ex2", label: "Case 2", args: [[2, 7, 1, 5, 6]], expected: [1, 5, 2, 6, 7] },
      { id: "ex3", label: "Case 3", args: [[4, 5, 6, 7]], expected: [4, 5, 6, 7] },
      { id: "ex4", label: "Case 4", args: [[8, 1, 9, 0]], expected: [8, 0, 9, 1], hidden: true },
      { id: "ex5", label: "Case 5", args: [[0]], expected: [0], hidden: true },
      { id: "ex6", label: "Case 6", args: [[3, 2, 1, 0]], expected: [0, 1, 2, 3], hidden: true },
    ],
    hints: [
      "a ⊕ b < 4 means a and b share all bits above the lowest two.",
      "Sort values that share the same a >> 2.",
    ],
    pitfalls: [
      "Sorting the whole array (illegal across buckets).",
      "Using XOR ≤ 4 instead of < 4.",
    ],
    checklist: ["[1,0,3,2] → [0,1,2,3].", "[2,7,1,5,6] → [1,5,2,6,7].", "Bucket by >> 2."],
    sittingLabel: "PhonePe OA",
  },
];
