/** Flipkart OA-style packs — prefix / hash patterns common on India campus sits. */

import type {
  EditorialCodeLine,
  EditorialProblem,
} from "@/lib/developer-pro/editorials";

const SITTING = "Flipkart Online Assessment";
const FORMAT =
  "Campus-style Flipkart OA coding round. Original Loop practice framing — samples match the classic statements below.";

/* ═══════════════════════════════════════════════
   Q1 — Count Subarrays with XOR K
   ═══════════════════════════════════════════════ */

const XOR_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def count_subarrays_xor(arr, k):", note: "Try every L..R." },
  { code: "    n = len(arr)" },
  { code: "    ans = 0" },
  { code: "    for L in range(n):" },
  { code: "        x = 0" },
  { code: "        for R in range(L, n):" },
  { code: "            x ^= arr[R]" },
  { code: "            if x == k:" },
  { code: "                ans += 1" },
  { code: "    return ans" },
];

const XOR_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function countSubarraysXor(arr, k) {" },
  { code: "  const n = arr.length; let ans = 0;" },
  { code: "  for (let L = 0; L < n; L++) {" },
  { code: "    let x = 0;" },
  { code: "    for (let R = L; R < n; R++) {" },
  { code: "      x ^= arr[R];" },
  { code: "      if (x === k) ans++;" },
  { code: "    }" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

const XOR_OPT_PY: EditorialCodeLine[] = [
  { code: "def count_subarrays_xor(arr, k):", note: "Prefix XOR + frequency map." },
  { code: "    pref = 0" },
  { code: "    ans = 0" },
  { code: "    freq = {0: 1}", note: "Empty prefix XOR = 0 once." },
  { code: "    for v in arr:" },
  { code: "        pref ^= v" },
  { code: "        ans += freq.get(pref ^ k, 0)", note: "Need earlier pref' with pref' ⊕ pref = k." },
  { code: "        freq[pref] = freq.get(pref, 0) + 1" },
  { code: "    return ans" },
];

const XOR_OPT_JS: EditorialCodeLine[] = [
  { code: "function countSubarraysXor(arr, k) {" },
  { code: "  let pref = 0, ans = 0;" },
  { code: "  const freq = new Map([[0, 1]]);" },
  { code: "  for (const v of arr) {" },
  { code: "    pref ^= v;" },
  { code: "    ans += freq.get(pref ^ k) ?? 0;" },
  { code: "    freq.set(pref, (freq.get(pref) ?? 0) + 1);" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

/* ═══════════════════════════════════════════════
   Q2 — Subarray Sum Equals K
   ═══════════════════════════════════════════════ */

const SUM_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def count_subarrays_sum(arr, k):" },
  { code: "    n = len(arr)" },
  { code: "    ans = 0" },
  { code: "    for L in range(n):" },
  { code: "        s = 0" },
  { code: "        for R in range(L, n):" },
  { code: "            s += arr[R]" },
  { code: "            if s == k:" },
  { code: "                ans += 1" },
  { code: "    return ans" },
];

const SUM_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function countSubarraysSum(arr, k) {" },
  { code: "  const n = arr.length; let ans = 0;" },
  { code: "  for (let L = 0; L < n; L++) {" },
  { code: "    let s = 0;" },
  { code: "    for (let R = L; R < n; R++) {" },
  { code: "      s += arr[R];" },
  { code: "      if (s === k) ans++;" },
  { code: "    }" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

const SUM_OPT_PY: EditorialCodeLine[] = [
  { code: "def count_subarrays_sum(arr, k):", note: "Same shape as XOR — prefix sum map." },
  { code: "    pref = 0" },
  { code: "    ans = 0" },
  { code: "    freq = {0: 1}" },
  { code: "    for v in arr:" },
  { code: "        pref += v" },
  { code: "        ans += freq.get(pref - k, 0)" },
  { code: "        freq[pref] = freq.get(pref, 0) + 1" },
  { code: "    return ans" },
];

const SUM_OPT_JS: EditorialCodeLine[] = [
  { code: "function countSubarraysSum(arr, k) {" },
  { code: "  let pref = 0, ans = 0;" },
  { code: "  const freq = new Map([[0, 1]]);" },
  { code: "  for (const v of arr) {" },
  { code: "    pref += v;" },
  { code: "    ans += freq.get(pref - k) ?? 0;" },
  { code: "    freq.set(pref, (freq.get(pref) ?? 0) + 1);" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

/* ═══════════════════════════════════════════════
   Q3 — Longest Consecutive Sequence
   ═══════════════════════════════════════════════ */

const CONS_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def longest_consecutive(nums):", note: "Sort unique, scan runs." },
  { code: "    if not nums:" },
  { code: "        return 0" },
  { code: "    a = sorted(set(nums))" },
  { code: "    best = cur = 1" },
  { code: "    for i in range(1, len(a)):" },
  { code: "        if a[i] == a[i - 1] + 1:" },
  { code: "            cur += 1" },
  { code: "            best = max(best, cur)" },
  { code: "        else:" },
  { code: "            cur = 1" },
  { code: "    return best" },
];

const CONS_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function longestConsecutive(nums) {" },
  { code: "  if (!nums.length) return 0;" },
  { code: "  const a = [...new Set(nums)].sort((x, y) => x - y);" },
  { code: "  let best = 1, cur = 1;" },
  { code: "  for (let i = 1; i < a.length; i++) {" },
  { code: "    if (a[i] === a[i - 1] + 1) { cur++; best = Math.max(best, cur); }" },
  { code: "    else cur = 1;" },
  { code: "  }" },
  { code: "  return best;" },
  { code: "}" },
];

const CONS_OPT_PY: EditorialCodeLine[] = [
  { code: "def longest_consecutive(nums):", note: "HashSet — only start at run heads." },
  { code: "    s = set(nums)" },
  { code: "    best = 0" },
  { code: "    for x in s:" },
  { code: "        if x - 1 in s:", note: "Not a start — skip." },
  { code: "            continue" },
  { code: "        y = x" },
  { code: "        while y in s:" },
  { code: "            y += 1" },
  { code: "        best = max(best, y - x)" },
  { code: "    return best" },
];

const CONS_OPT_JS: EditorialCodeLine[] = [
  { code: "function longestConsecutive(nums) {" },
  { code: "  const s = new Set(nums);" },
  { code: "  let best = 0;" },
  { code: "  for (const x of s) {" },
  { code: "    if (s.has(x - 1)) continue;" },
  { code: "    let y = x;" },
  { code: "    while (s.has(y)) y++;" },
  { code: "    best = Math.max(best, y - x);" },
  { code: "  }" },
  { code: "  return best;" },
  { code: "}" },
];

export const FLIPKART_PROBLEMS: EditorialProblem[] = [
  {
    slug: "count-subarrays-xor-k",
    title: "Count Subarrays with XOR K",
    companyId: "flipkart",
    company: "Flipkart",
    role: "SDE / OA",
    place: "India campus OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Arrays", "Prefix XOR", "Hash Map"],
    pattern: "Prefix XOR + frequency map",
    sourceNote:
      "Framed from Flipkart-style OA / campus reports of “subarrays with XOR = K” — original Loop practice statement. Samples match the classic GFG statement (outputs 4 and 2).",
    description:
      "Count contiguous subarrays whose XOR equals k (n ≤ 1e5).",
    promise: "Same idea as subarray-sum-k — swap + for ⊕.",
    background: [
      SITTING,
      FORMAT,
      "Flipkart OAs love prefix + hashmap one-liners. If you know subarray sum = k, this is the XOR twin.",
    ],
    statement: [
      "You are given an integer array arr of length n and an integer k.",
      "Count the number of contiguous subarrays whose XOR is exactly k.",
    ],
    plainTalk: [
      "Running XOR from the left is a prefix. If pref[R] ⊕ pref[L−1] = k, the subarray L..R works.",
      "So for each R, ask how many earlier prefixes equal pref[R] ⊕ k — store those counts in a map.",
    ],
    inputFormat: [
      "countSubarraysXor(arr, k) / count_subarrays_xor(arr, k)",
      "arr — integer array; k — target XOR",
    ],
    outputFormat: ["One integer — number of qualifying subarrays."],
    constraints: ["1 ≤ n ≤ 10⁵", "0 ≤ arr[i], k ≤ 10⁵"],
    examples: [
      {
        title: "Sample 1",
        input: "arr = [4, 2, 2, 6, 4]\nk = 6",
        output: "4",
        note: "Subarrays: [4,2], [4,2,2,6,4], [2,2,6], [6].",
      },
      {
        title: "Sample 2",
        input: "arr = [5, 6, 7, 8, 9]\nk = 5",
        output: "2",
        note: "[5] and the full array.",
      },
    ],
    intuition: [
      "pref[R] ⊕ pref[L−1] = k  ⇒  pref[L−1] = pref[R] ⊕ k.",
      "Initialize freq[0] = 1 for the empty prefix.",
      "One left-to-right pass: update ans, then bump freq[pref].",
    ],
    pictureCaption: "Prefix XOR line; each new tip looks left for partners that XOR to k.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "All subarrays",
        vibe: "Correct. Dies at 1e5.",
        whyTry: "Expand R for each L, keep running XOR.",
        steps: ["For each L, set x = 0.", "For R ≥ L, x ^= arr[R]; if x == k increment."],
        worksWhen: "n ≤ ~5000.",
        breaksWhen: "n = 1e5 → TLE.",
        complexity: "O(n²) time, O(1) space.",
        timeComplexity: "O(n^2)",
        spaceComplexity: "O(1)",
        complexityProblem: [
          "Quadratic pairs.",
          "Interview: “Prefix XOR + map, same as sum = k.”",
        ],
        code: { python: XOR_BRUTE_PY, javascript: XOR_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Prefix XOR frequency map",
        vibe: "OA finish. One pass.",
        whyTry: "Each ending index asks “how many earlier prefs XOR with me to k?”",
        steps: [
          "freq = {0: 1}, pref = 0, ans = 0.",
          "For each value: pref ^= v; ans += freq[pref ⊕ k]; freq[pref]++.",
        ],
        worksWhen: "Exactly this count-XOR-subarrays shape.",
        breaksWhen: "You need the actual subarrays listed — then store starts too.",
        complexity: "O(n) time, O(n) space.",
        timeComplexity: "O(n)",
        spaceComplexity: "O(n)",
        interviewFix: [
          "1 · “XOR of L..R is pref[R] ⊕ pref[L−1].”",
          "2 · “Want that = k ⇒ look up pref[R] ⊕ k.”",
          "3 · “Seed freq[0]=1 for empty prefix.”",
          "4 · Hand-check sample → 4.",
        ],
        code: { python: XOR_OPT_PY, javascript: XOR_OPT_JS },
      },
    ],
    entryFn: "countSubarraysXor",
    entryFnPy: "count_subarrays_xor",
    paramNames: ["arr", "k"],
    starterCode: `/**
 * @param {number[]} arr
 * @param {number} k
 * @return {number}
 */
function countSubarraysXor(arr, k) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def count_subarrays_xor(arr, k):
    """Return how many subarrays have XOR equal to k."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[4, 2, 2, 6, 4], 6], expected: 4 },
      { id: "ex2", label: "Case 2", args: [[5, 6, 7, 8, 9], 5], expected: 2 },
      { id: "ex3", label: "Case 3", args: [[1, 2, 3], 0], expected: 1 },
      { id: "ex4", label: "Case 4", args: [[1], 1], expected: 1 },
      { id: "ex5", label: "Case 5", args: [[0, 0, 0], 0], expected: 6 },
      { id: "ex6", label: "Case 6", args: [[4, 2, 2, 6, 4], 4], expected: 4 },
      { id: "ex7", label: "Case 7", args: [[1, 1, 1], 0], expected: 2 },
    ],
    pitfalls: [
      "Forgetting freq[0] = 1.",
      "Updating the map before reading freq[pref ⊕ k].",
      "Using + instead of ⊕.",
    ],
    checklist: [
      "Initialize map with 0 → 1.",
      "Query then insert.",
      "Samples 4 and 2 match.",
    ],
  },
  {
    slug: "subarray-sum-equals-k",
    title: "Subarray Sum Equals K",
    companyId: "flipkart",
    company: "Flipkart",
    role: "SDE / OA",
    place: "India campus OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Arrays", "Prefix Sum", "Hash Map"],
    pattern: "Prefix sum + frequency map",
    sourceNote:
      "Framed as Flipkart-style OA practice (prefix-sum / hashmap family). Classic samples: [1,1,1], k=2 → 2; [1,2,3], k=3 → 2.",
    description: "Count contiguous subarrays whose sum equals k.",
    promise: "The twin of XOR-k — same map trick with +.",
    background: [
      SITTING,
      FORMAT,
      "If XOR-k clicked, this is the additive version every Flipkart/Amazon screen expects cold.",
    ],
    statement: [
      "You are given an integer array arr and an integer k.",
      "Return the total number of contiguous subarrays whose sum equals k.",
      "Array elements may be negative.",
    ],
    plainTalk: [
      "pref[R] − pref[L−1] = k means the chunk L..R sums to k.",
      "For each R, count earlier prefixes equal to pref[R] − k.",
    ],
    inputFormat: [
      "countSubarraysSum(arr, k) / count_subarrays_sum(arr, k)",
    ],
    outputFormat: ["One integer — count of subarrays."],
    constraints: ["1 ≤ n ≤ 10⁵", "−10⁴ ≤ arr[i] ≤ 10⁴", "−10⁷ ≤ k ≤ 10⁷"],
    examples: [
      {
        title: "Sample 1",
        input: "arr = [1, 1, 1]\nk = 2",
        output: "2",
        note: "[1,1] at start and [1,1] at end.",
      },
      {
        title: "Sample 2",
        input: "arr = [1, 2, 3]\nk = 3",
        output: "2",
        note: "[1,2] and [3].",
      },
    ],
    intuition: [
      "Identical skeleton to XOR-k with pref += v and lookup pref − k.",
      "Negatives mean you cannot two-pointer alone — need the map.",
    ],
    pictureCaption: "Prefix sum line; look left for pref − k.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "All subarrays",
        vibe: "Correct. Too slow.",
        whyTry: "Expand every L..R and sum.",
        steps: ["Nested loops, running sum, compare to k."],
        worksWhen: "Tiny n.",
        breaksWhen: "1e5.",
        complexity: "O(n²) time, O(1) space.",
        timeComplexity: "O(n^2)",
        spaceComplexity: "O(1)",
        complexityProblem: ["Quadratic.", "Interview: “Prefix + hashmap.”"],
        code: { python: SUM_BRUTE_PY, javascript: SUM_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Prefix sum frequency map",
        vibe: "Screen classic.",
        whyTry: "One pass, O(n) expected.",
        steps: [
          "freq[0]=1.",
          "pref += v; ans += freq[pref−k]; freq[pref]++.",
        ],
        worksWhen: "Any integers including negatives.",
        breaksWhen: "You need the actual index pairs listed.",
        complexity: "O(n) time, O(n) space.",
        timeComplexity: "O(n)",
        spaceComplexity: "O(n)",
        interviewFix: [
          "Call out negatives → no pure two pointers.",
          "Seed empty prefix.",
          "Query before insert.",
        ],
        code: { python: SUM_OPT_PY, javascript: SUM_OPT_JS },
      },
    ],
    entryFn: "countSubarraysSum",
    entryFnPy: "count_subarrays_sum",
    paramNames: ["arr", "k"],
    starterCode: `/**
 * @param {number[]} arr
 * @param {number} k
 * @return {number}
 */
function countSubarraysSum(arr, k) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def count_subarrays_sum(arr, k):
    """Return how many subarrays sum to k."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[1, 1, 1], 2], expected: 2 },
      { id: "ex2", label: "Case 2", args: [[1, 2, 3], 3], expected: 2 },
      { id: "ex3", label: "Case 3", args: [[1, -1, 0], 0], expected: 3 },
      { id: "ex4", label: "Case 4", args: [[3], 3], expected: 1 },
      { id: "ex5", label: "Case 5", args: [[1, 2, 1, 2, 1], 3], expected: 4 },
      { id: "ex6", label: "Case 6", args: [[-1, -1, 1], 0], expected: 1 },
      { id: "ex7", label: "Case 7", args: [[0, 0, 0], 0], expected: 6 },
    ],
    pitfalls: [
      "Two pointers with negatives.",
      "Forgetting freq[0]=1.",
      "Insert before query.",
    ],
    checklist: ["Map seeded.", "Samples 2 and 2.", "Negatives covered."],
  },
  {
    slug: "longest-consecutive-sequence",
    title: "Longest Consecutive Sequence",
    companyId: "flipkart",
    company: "Flipkart",
    role: "SDE / OA",
    place: "India campus OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Arrays", "Hash Set"],
    pattern: "HashSet run starts",
    sourceNote:
      "Framed as Flipkart / product-company screen practice. Sample [100,4,200,1,3,2] → 4.",
    description:
      "Return the length of the longest consecutive elements sequence (O(n) expected).",
    promise: "Only start counting at values whose predecessor is missing.",
    background: [
      SITTING,
      FORMAT,
      "Sorting works; the O(n) set trick is what interviewers want to hear.",
    ],
    statement: [
      "Given an unsorted integer array nums, return the length of the longest sequence of consecutive integers.",
      "You must write an algorithm that runs in O(n) time.",
    ],
    plainTalk: [
      "Put everything in a set.",
      "A number is a run start only if x−1 is absent. Then walk x, x+1, … while present.",
    ],
    inputFormat: ["longestConsecutive(nums) / longest_consecutive(nums)"],
    outputFormat: ["One integer — longest run length (0 if empty)."],
    constraints: ["0 ≤ n ≤ 10⁵", "−10⁹ ≤ nums[i] ≤ 10⁹"],
    examples: [
      {
        title: "Sample 1",
        input: "nums = [100, 4, 200, 1, 3, 2]",
        output: "4",
        note: "Sequence 1,2,3,4.",
      },
      {
        title: "Sample 2",
        input: "nums = [0, 3, 7, 2, 5, 8, 4, 6, 0, 1]",
        output: "9",
      },
    ],
    intuition: [
      "Each number is visited a constant number of times if you only extend from starts.",
      "Duplicates collapse in the set.",
    ],
    pictureCaption: "Set dots on the number line; only fire walks from left endpoints.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Sort then scan",
        vibe: "Fine. Not O(n).",
        whyTry: "Unique-sort, measure runs.",
        steps: ["set → sort → linear scan of adjacent +1."],
        worksWhen: "n log n is acceptable.",
        breaksWhen: "Interview demands O(n).",
        complexity: "O(n log n) time, O(n) space.",
        timeComplexity: "O(n log n)",
        spaceComplexity: "O(n)",
        complexityProblem: ["Sort dominates.", "Interview: “HashSet + start only.”"],
        code: { python: CONS_BRUTE_PY, javascript: CONS_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "HashSet run heads",
        vibe: "Expected O(n).",
        whyTry: "Skip any x with x−1 present; only heads expand.",
        steps: [
          "Build set.",
          "For each x, if x−1 missing, walk forward while in set.",
          "Track best length.",
        ],
        worksWhen: "Average O(1) set ops.",
        breaksWhen: "Pathological hash attacks (rare in OA).",
        complexity: "O(n) time expected, O(n) space.",
        timeComplexity: "O(n)",
        spaceComplexity: "O(n)",
        interviewFix: [
          "Say “each element enters the while at most once.”",
          "Handle empty array → 0.",
          "Duplicates ignored by the set.",
        ],
        code: { python: CONS_OPT_PY, javascript: CONS_OPT_JS },
      },
    ],
    entryFn: "longestConsecutive",
    entryFnPy: "longest_consecutive",
    paramNames: ["nums"],
    starterCode: `/**
 * @param {number[]} nums
 * @return {number}
 */
function longestConsecutive(nums) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def longest_consecutive(nums):
    """Return length of longest consecutive sequence."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[100, 4, 200, 1, 3, 2]], expected: 4 },
      { id: "ex2", label: "Case 2", args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], expected: 9 },
      { id: "ex3", label: "Case 3", args: [[]], expected: 0 },
      { id: "ex4", label: "Case 4", args: [[1]], expected: 1 },
      { id: "ex5", label: "Case 5", args: [[1, 2, 0, 1]], expected: 3 },
      { id: "ex6", label: "Case 6", args: [[9, 1, 4, 7, 3, -1, 0, 5, 8, -1, 6]], expected: 7 },
      { id: "ex7", label: "Case 7", args: [[-2, -3, -1]], expected: 3 },
    ],
    pitfalls: [
      "Starting a walk from mid-run (blows to O(n²)).",
      "Forgetting empty → 0.",
    ],
    checklist: ["Set built.", "Only heads expand.", "Sample → 4."],
  },
];
