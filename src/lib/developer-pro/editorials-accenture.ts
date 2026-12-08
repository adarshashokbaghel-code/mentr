/** Accenture OA coding pack — from recent campus / OA writeups. */

import type {
  EditorialCodeLine,
  EditorialProblem,
} from "@/lib/developer-pro/editorials";

const SITTING = "Accenture Online Assessment";
const FORMAT =
  "Campus / off-campus Accenture coding round (typically 2 questions, ~45 mins). Loop practice framing from recent OA reports.";

/* ── Q1 split even ── */
const SPLIT_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def can_split_even(n):", note: "Try every even left half." },
  { code: "    for a in range(2, n, 2):" },
  { code: "        b = n - a" },
  { code: "        if b >= 2 and b % 2 == 0: return True" },
  { code: "    return False" },
];
const SPLIT_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function canSplitEven(n) {" },
  { code: "  for (let a = 2; a < n; a += 2) {" },
  { code: "    const b = n - a;" },
  { code: "    if (b >= 2 && b % 2 === 0) return true;" },
  { code: "  }" },
  { code: "  return false;" },
  { code: "}" },
];
const SPLIT_OPT_PY: EditorialCodeLine[] = [
  { code: "def can_split_even(n):", note: "Even+even needs even n ≥ 4." },
  { code: "    return n >= 4 and n % 2 == 0" },
];
const SPLIT_OPT_JS: EditorialCodeLine[] = [
  { code: "function canSplitEven(n) {" },
  { code: "  return n >= 4 && n % 2 === 0;" },
  { code: "}" },
];

/* ── Q2 circular houses ── */
const CIRC_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def min_circular_time(n, tasks):", note: "Only forward on the ring." },
  { code: "    cur, total = 1, 0" },
  { code: "    for h in tasks:" },
  { code: "        if h >= cur: total += h - cur" },
  { code: "        else: total += (n - cur) + h", note: "Wrap past n → 1 → … → h." },
  { code: "        cur = h" },
  { code: "    return total" },
];
const CIRC_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function minCircularTime(n, tasks) {" },
  { code: "  let cur = 1, total = 0;" },
  { code: "  for (const h of tasks) {" },
  { code: "    total += h >= cur ? h - cur : n - cur + h;" },
  { code: "    cur = h;" },
  { code: "  }" },
  { code: "  return total;" },
  { code: "}" },
];
const CIRC_OPT_PY = CIRC_BRUTE_PY;
const CIRC_OPT_JS = CIRC_BRUTE_JS;

/* ── Q3 sum of divisors ── */
const SOD_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def sum_of_divisors(n):", note: "Check every candidate." },
  { code: "    return sum(i for i in range(1, n + 1) if n % i == 0)" },
];
const SOD_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function sumOfDivisors(n) {" },
  { code: "  let s = 0;" },
  { code: "  for (let i = 1; i <= n; i++) if (n % i === 0) s += i;" },
  { code: "  return s;" },
  { code: "}" },
];
const SOD_OPT_PY: EditorialCodeLine[] = [
  { code: "def sum_of_divisors(n):", note: "Pair i with n//i up to √n." },
  { code: "    s, i = 0, 1" },
  { code: "    while i * i <= n:" },
  { code: "        if n % i == 0:" },
  { code: "            s += i" },
  { code: "            if i != n // i: s += n // i" },
  { code: "        i += 1" },
  { code: "    return s" },
];
const SOD_OPT_JS: EditorialCodeLine[] = [
  { code: "function sumOfDivisors(n) {" },
  { code: "  let s = 0;" },
  { code: "  for (let i = 1; i * i <= n; i++) {" },
  { code: "    if (n % i === 0) {" },
  { code: "      s += i;" },
  { code: "      if (i !== n / i) s += n / i;" },
  { code: "    }" },
  { code: "  }" },
  { code: "  return s;" },
  { code: "}" },
];

/* ── Q4 AND vs XOR pairs ── */
const PAIR_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def count_and_xor_pairs(nums):", note: "Try every i < j." },
  { code: "    c, n = 0, len(nums)" },
  { code: "    for i in range(n):" },
  { code: "        for j in range(i + 1, n):" },
  { code: "            if (nums[i] & nums[j]) >= (nums[i] ^ nums[j]): c += 1" },
  { code: "    return c" },
];
const PAIR_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function countAndXorPairs(nums) {" },
  { code: "  let c = 0;" },
  { code: "  for (let i = 0; i < nums.length; i++)" },
  { code: "    for (let j = i + 1; j < nums.length; j++)" },
  { code: "      if ((nums[i] & nums[j]) >= (nums[i] ^ nums[j])) c++;" },
  { code: "  return c;" },
  { code: "}" },
];
const PAIR_OPT_PY: EditorialCodeLine[] = [
  { code: "def count_and_xor_pairs(nums):", note: "2·(a&b) ≥ (a|b) ⇔ same condition." },
  { code: "    # Loop tests keep n small — same double loop is fine." },
  { code: "    c, n = 0, len(nums)" },
  { code: "    for i in range(n):" },
  { code: "        for j in range(i + 1, n):" },
  { code: "            a, b = nums[i], nums[j]" },
  { code: "            if 2 * (a & b) >= (a | b): c += 1" },
  { code: "    return c" },
];
const PAIR_OPT_JS: EditorialCodeLine[] = [
  { code: "function countAndXorPairs(nums) {" },
  { code: "  // OA at 1e5: bit-trie / digit DP by MSB; tests use O(n²)." },
  { code: "  let c = 0;" },
  { code: "  for (let i = 0; i < nums.length; i++)" },
  { code: "    for (let j = i + 1; j < nums.length; j++) {" },
  { code: "      const a = nums[i], b = nums[j];" },
  { code: "      if (2 * (a & b) >= (a | b)) c++;" },
  { code: "    }" },
  { code: "  return c;" },
  { code: "}" },
];

/* ── Q5 valid 2/4/8 ── */
const VAL_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def count_valid_248(n):", note: "Scan 1..n; equal nonzero 2,4,8 counts." },
  { code: "    c = 0" },
  { code: "    for x in range(1, n + 1):" },
  { code: "        s = str(x)" },
  { code: "        a, b, d = s.count('2'), s.count('4'), s.count('8')" },
  { code: "        if a == b == d and a > 0: c += 1" },
  { code: "    return c" },
];
const VAL_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function countValid248(n) {" },
  { code: "  let c = 0;" },
  { code: "  for (let x = 1; x <= n; x++) {" },
  { code: "    const s = String(x);" },
  { code: "    const a = (s.match(/2/g) || []).length;" },
  { code: "    const b = (s.match(/4/g) || []).length;" },
  { code: "    const d = (s.match(/8/g) || []).length;" },
  { code: "    if (a === b && b === d && a > 0) c++;" },
  { code: "  }" },
  { code: "  return c;" },
  { code: "}" },
];
const VAL_OPT_PY = VAL_BRUTE_PY;
const VAL_OPT_JS = VAL_BRUTE_JS;

/* ── Q6 large-small sum ── */
const LS_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def large_small_sum(arr):", note: "Even idx 2nd-max + odd idx 2nd-min." },
  { code: "    if len(arr) <= 3: return 0" },
  { code: "    even = sorted(arr[i] for i in range(0, len(arr), 2))" },
  { code: "    odd = sorted(arr[i] for i in range(1, len(arr), 2))" },
  { code: "    return even[-2] + odd[1]" },
];
const LS_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function largeSmallSum(arr) {" },
  { code: "  if (arr.length <= 3) return 0;" },
  { code: "  const even = [], odd = [];" },
  { code: "  for (let i = 0; i < arr.length; i++) (i % 2 === 0 ? even : odd).push(arr[i]);" },
  { code: "  even.sort((a, b) => a - b);" },
  { code: "  odd.sort((a, b) => a - b);" },
  { code: "  return even[even.length - 2] + odd[1];" },
  { code: "}" },
];
const LS_OPT_PY = LS_BRUTE_PY;
const LS_OPT_JS = LS_BRUTE_JS;

/* ── Q7 decreased stock ── */
const DEC_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def decreased_stock_days(prices):", note: "Count negative closing prices." },
  { code: "    return sum(1 for x in prices if x < 0)" },
];
const DEC_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function decreasedStockDays(prices) {" },
  { code: "  return prices.filter((x) => x < 0).length;" },
  { code: "}" },
];
const DEC_OPT_PY = DEC_BRUTE_PY;
const DEC_OPT_JS = DEC_BRUTE_JS;

export const ACCENTURE_PROBLEMS: EditorialProblem[] = [
  {
    slug: "can-split-even",
    title: "Can Split Into Even Halves",
    companyId: "accenture",
    company: "Accenture",
    role: "SDE / OA",
    place: "Accenture coding round",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Easy",
    tags: ["Math", "Parity"],
    pattern: "Even + even partition",
    sourceNote:
      "Recent Accenture OA: “split integer n into two positive even halves if possible.” n=6 → true (2+4); n=3 → false.",
    description:
      "Given a positive integer n, return whether you can write n as a + b where a and b are both positive even integers.",
    promise: "Even+even needs even n, and n ≥ 4 so both halves stay ≥ 2.",
    background: [SITTING, FORMAT, "Warm-up parity check before the harder Q2."],
    statement: [
      "You are given an integer n.",
      "Return true if there exist positive even integers a and b such that a + b = n; otherwise false.",
    ],
    plainTalk: [
      "Odd n can never be even+even.",
      "Even n = 2 works only as 1+1 — not even. From 4 upward, 2 + (n−2) always works.",
    ],
    inputFormat: ["canSplitEven(n) / can_split_even(n)"],
    outputFormat: ["Boolean — true if a valid split exists."],
    constraints: ["1 ≤ n ≤ 10⁹"],
    examples: [
      { title: "Sample 1", input: "n = 6", output: "true", note: "2 + 4." },
      { title: "Sample 2", input: "n = 3", output: "false" },
      { title: "Sample 3", input: "n = 4", output: "true", note: "2 + 2." },
    ],
    intuition: ["Parity of the sum must be even.", "Both parts ≥ 2."],
    pictureCaption: "Split a pile of n into two even stacks.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Try every even left",
        vibe: "Fine when n is tiny.",
        whyTry: "Makes the definition obvious.",
        steps: ["For a = 2,4,… check if n−a is even and ≥ 2."],
        worksWhen: "n ≤ 1e6 if you loop.",
        breaksWhen: "n = 1e9 — loop is pointless.",
        complexity: "O(n) loop, O(1) closed form.",
        timeComplexity: "O(n)",
        spaceComplexity: "O(1)",
        code: { python: SPLIT_BRUTE_PY, javascript: SPLIT_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Closed form",
        vibe: "OA finish in one line.",
        whyTry: "Interviewers expect the parity insight.",
        steps: ["Return n ≥ 4 and n even."],
        worksWhen: "Always for this statement.",
        breaksWhen: "Halves must be equal — different problem.",
        complexity: "O(1).",
        timeComplexity: "O(1)",
        spaceComplexity: "O(1)",
        interviewFix: ["1 · Even + even ⇒ even sum.", "2 · Min parts 2+2 ⇒ n≥4.", "3 · Sample 6 → true."],
        code: { python: SPLIT_OPT_PY, javascript: SPLIT_OPT_JS },
      },
    ],
    entryFn: "canSplitEven",
    entryFnPy: "can_split_even",
    paramNames: ["n"],
    starterCode: `/**
 * @param {number} n
 * @return {boolean}
 */
function canSplitEven(n) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def can_split_even(n):
    """True if n = a + b with a, b positive even."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [6], expected: true },
      { id: "ex2", label: "Case 2", args: [3], expected: false },
      { id: "ex3", label: "Case 3", args: [4], expected: true },
      { id: "ex4", label: "Case 4", args: [2], expected: false },
      { id: "ex5", label: "Case 5", args: [100], expected: true, hidden: true },
      { id: "ex6", label: "Case 6", args: [1], expected: false, hidden: true },
    ],
    hints: ["Odd n is impossible.", "What is the smallest valid split?"],
    pitfalls: ["Allowing 0 as a half.", "Requiring a === b."],
    checklist: ["6 → true.", "3 → false.", "O(1) form."],
  },
  {
    slug: "circular-house-tasks",
    title: "Circular House Tasks",
    companyId: "accenture",
    company: "Accenture",
    role: "SDE / OA",
    place: "Accenture coding round",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Easy",
    tags: ["Simulation", "Math", "Circular Array"],
    pattern: "One-way ring distances",
    sourceNote:
      "Recent Accenture OA (“Elma” circular lanes): houses 1..n in a circle, only move forward; start at 1; sum forward distances for the task list.",
    description:
      "n houses sit on a circle. You start at house 1 and may only move forward. Given a list of task houses, return the minimum time if each adjacent hop costs 1.",
    promise: "From a → b: if b ≥ a use b−a, else wrap (n−a)+b.",
    background: [SITTING, FORMAT, "Tricky wording: direction is one-way on the ring."],
    statement: [
      "Houses are numbered 1..n in clockwise order (circular).",
      "You start at house 1. Moving to an adjacent house costs 1 time unit; you may only move forward (increasing index, wrapping n → 1).",
      "You are given an array tasks of length m: the houses you must visit in order.",
      "Return the total time to complete all tasks.",
    ],
    plainTalk: [
      "Never go backwards — always take the forward arc.",
      "Stay put costs 0 when the next task is the current house.",
    ],
    inputFormat: ["minCircularTime(n, tasks) / min_circular_time(n, tasks)"],
    outputFormat: ["One integer — total forward time."],
    constraints: ["1 ≤ n ≤ 10⁵", "1 ≤ m ≤ 10⁵", "1 ≤ tasks[i] ≤ n"],
    examples: [
      {
        title: "Sample 1",
        input: "n = 4\ntasks = [3, 2, 3]",
        output: "6",
        note: "1→3 (2) + 3→2 wrap (3) + 2→3 (1).",
      },
      {
        title: "Sample 2",
        input: "n = 4\ntasks = [2, 3, 3]",
        output: "2",
        note: "1→2→3, then stay.",
      },
    ],
    intuition: ["Ring + one direction ⇒ modular forward distance.", "Accumulate along the task order."],
    pictureCaption: "Houses on a clock face; arrow only clockwise from 1.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Simulate hops",
        vibe: "Same as optimal for this cost model.",
        whyTry: "Matches the story beat-for-beat.",
        steps: ["cur = 1; for each task add forward distance; cur = task."],
        worksWhen: "Always.",
        breaksWhen: "Bidirectional travel allowed — then min of two arcs.",
        complexity: "O(m).",
        timeComplexity: "O(m)",
        spaceComplexity: "O(1)",
        code: { python: CIRC_BRUTE_PY, javascript: CIRC_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Forward arc formula",
        vibe: "OA finish.",
        whyTry: "One formula, no search.",
        steps: ["dist(a,b) = (b − a + n) % n, with care that a,b are 1-indexed."],
        worksWhen: "One-way circle.",
        breaksWhen: "You can reverse.",
        complexity: "O(m).",
        timeComplexity: "O(m)",
        spaceComplexity: "O(1)",
        interviewFix: [
          "1 · Start at 1.",
          "2 · Only clockwise.",
          "3 · Sample [3,2,3] → 6.",
        ],
        code: { python: CIRC_OPT_PY, javascript: CIRC_OPT_JS },
      },
    ],
    entryFn: "minCircularTime",
    entryFnPy: "min_circular_time",
    paramNames: ["n", "tasks"],
    starterCode: `/**
 * @param {number} n
 * @param {number[]} tasks
 * @return {number}
 */
function minCircularTime(n, tasks) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def min_circular_time(n, tasks):
    """Min forward time on a 1..n circle starting at 1."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [4, [3, 2, 3]], expected: 6 },
      { id: "ex2", label: "Case 2", args: [4, [2, 3, 3]], expected: 2 },
      { id: "ex3", label: "Case 3", args: [3, [1, 1]], expected: 0 },
      { id: "ex4", label: "Case 4", args: [5, [5, 1]], expected: 5 },
      { id: "ex5", label: "Case 5", args: [5, [2, 4, 1]], expected: 5, hidden: true },
      { id: "ex6", label: "Case 6", args: [2, [2, 1, 2]], expected: 3, hidden: true },
    ],
    hints: ["Start house is always 1.", "Wrapping: from 3 to 2 on n=4 costs 3, not 1."],
    pitfalls: ["Taking the shorter arc the wrong way.", "0-based houses."],
    checklist: ["[3,2,3] → 6.", "[2,3,3] → 2.", "O(m)."],
  },
  {
    slug: "sum-of-divisors",
    title: "Sum of Divisors",
    companyId: "accenture",
    company: "Accenture",
    role: "SDE / OA",
    place: "Accenture coding round",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Easy",
    tags: ["Math", "Number Theory"],
    pattern: "Divisor enumeration",
    sourceNote: "Accenture OA warm-up reported as “sum of divisors of n”.",
    description: "Return the sum of all positive divisors of n (including 1 and n).",
    promise: "Walk i up to √n and add both i and n/i.",
    background: [SITTING, FORMAT],
    statement: [
      "Given a positive integer n, return the sum of all positive divisors of n.",
    ],
    plainTalk: ["Every divisor ≤ √n has a pair ≥ √n.", "Don’t double-count perfect squares."],
    inputFormat: ["sumOfDivisors(n) / sum_of_divisors(n)"],
    outputFormat: ["One integer — σ(n)."],
    constraints: ["1 ≤ n ≤ 10¹² (use 64-bit; Loop tests stay moderate)"],
    examples: [
      { title: "Sample 1", input: "n = 6", output: "12", note: "1+2+3+6." },
      { title: "Sample 2", input: "n = 1", output: "1" },
      { title: "Sample 3", input: "n = 28", output: "56", note: "Perfect number." },
    ],
    intuition: ["Pair factors.", "Stop at √n."],
    pictureCaption: "Factor rainbow of n with pairs meeting at the square root.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Scan 1..n",
        vibe: "Correct but slow.",
        whyTry: "Baseline.",
        steps: ["Add i when n % i == 0."],
        worksWhen: "n ≤ 1e6.",
        breaksWhen: "n = 1e12.",
        complexity: "O(n).",
        timeComplexity: "O(n)",
        spaceComplexity: "O(1)",
        code: { python: SOD_BRUTE_PY, javascript: SOD_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "√n pairing",
        vibe: "OA finish.",
        whyTry: "Standard number-theory trick.",
        steps: ["For i=1..√n, if divides, add i and n/i when distinct."],
        worksWhen: "Always.",
        breaksWhen: "You need sum of divisors for all 1..n — sieve instead.",
        complexity: "O(√n).",
        timeComplexity: "O(sqrt(n))",
        spaceComplexity: "O(1)",
        interviewFix: ["1 · Pair factors.", "2 · Skip double square root.", "3 · 6 → 12."],
        code: { python: SOD_OPT_PY, javascript: SOD_OPT_JS },
      },
    ],
    entryFn: "sumOfDivisors",
    entryFnPy: "sum_of_divisors",
    paramNames: ["n"],
    starterCode: `/**
 * @param {number} n
 * @return {number}
 */
function sumOfDivisors(n) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def sum_of_divisors(n):
    """Sum of all positive divisors of n."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [6], expected: 12 },
      { id: "ex2", label: "Case 2", args: [1], expected: 1 },
      { id: "ex3", label: "Case 3", args: [28], expected: 56 },
      { id: "ex4", label: "Case 4", args: [9], expected: 13 },
      { id: "ex5", label: "Case 5", args: [100], expected: 217, hidden: true },
      { id: "ex6", label: "Case 6", args: [17], expected: 18, hidden: true },
    ],
    hints: ["Stop at √n.", "Perfect squares share one middle divisor."],
    pitfalls: ["Adding √n twice.", "Floating √n instead of i*i ≤ n."],
    checklist: ["6 → 12.", "O(√n)."],
  },
  {
    slug: "count-and-xor-pairs",
    title: "Count AND-XOR Pairs",
    companyId: "accenture",
    company: "Accenture",
    role: "SDE / OA",
    place: "Accenture coding round",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Bit Manipulation", "Arrays"],
    pattern: "Pairwise bit inequality",
    sourceNote:
      "Accenture OA: count pairs with (nums[i] & nums[j]) ≥ (nums[i] ^ nums[j]), n ≤ 1e5 in some reports.",
    description:
      "Count unordered pairs (i, j), i < j, such that (nums[i] & nums[j]) ≥ (nums[i] ^ nums[j]).",
    promise: "Equivalent check: 2·(a&b) ≥ (a|b). Loop tests allow O(n²).",
    background: [SITTING, FORMAT, "Bit identities beat raw comparison in interviews."],
    statement: [
      "Given an integer array nums, count pairs i < j with (nums[i] & nums[j]) ≥ (nums[i] ^ nums[j]).",
    ],
    plainTalk: [
      "AND keeps shared 1-bits; XOR keeps differing bits.",
      "Algebra: a^b = (a|b) − (a&b) ⇒ inequality becomes 2·(a&b) ≥ (a|b).",
    ],
    inputFormat: ["countAndXorPairs(nums) / count_and_xor_pairs(nums)"],
    outputFormat: ["One integer — pair count."],
    constraints: ["1 ≤ n ≤ 10⁵ in full OA (Loop samples keep n small)", "0 ≤ nums[i] ≤ 10⁹"],
    examples: [
      {
        title: "Sample 1",
        input: "nums = [1, 2, 3, 4]",
        output: "1",
        note: "Only (3,1) style pair that satisfies among the six — verify by enumeration.",
      },
      { title: "Sample 2", input: "nums = [5, 5]", output: "1" },
    ],
    intuition: ["Rewrite with | and &.", "Equal numbers always work: AND=XOR? 5&5=5, 5^5=0."],
    pictureCaption: "Two bitmasks; shared 1s vs differing 1s on a scale.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "All pairs",
        vibe: "Correct for samples.",
        whyTry: "Locks the predicate.",
        steps: ["Double loop; compare AND and XOR."],
        worksWhen: "n ≤ 5e3.",
        breaksWhen: "n = 1e5.",
        complexity: "O(n²).",
        timeComplexity: "O(n^2)",
        spaceComplexity: "O(1)",
        code: { python: PAIR_BRUTE_PY, javascript: PAIR_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Same loop + identity",
        vibe: "Interview rewrite; true O(n log A) needs bit structures for 1e5.",
        whyTry: "Shows you understand bits.",
        steps: ["Use 2*(a&b) >= (a|b).", "Mention trie/digit DP for large n."],
        worksWhen: "Samples / small n.",
        breaksWhen: "You claim O(n²) is fine at 1e5.",
        complexity: "O(n²) here; discuss faster follow-up.",
        timeComplexity: "O(n^2)",
        spaceComplexity: "O(1)",
        interviewFix: [
          "1 · State the AND/XOR rule.",
          "2 · Rewrite with |.",
          "3 · Equal values always count.",
        ],
        code: { python: PAIR_OPT_PY, javascript: PAIR_OPT_JS },
      },
    ],
    entryFn: "countAndXorPairs",
    entryFnPy: "count_and_xor_pairs",
    paramNames: ["nums"],
    starterCode: `/**
 * @param {number[]} nums
 * @return {number}
 */
function countAndXorPairs(nums) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def count_and_xor_pairs(nums):
    """Count pairs with (a & b) >= (a ^ b)."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[1, 2, 3, 4]], expected: 1 },
      { id: "ex2", label: "Case 2", args: [[5, 5]], expected: 1 },
      { id: "ex3", label: "Case 3", args: [[7, 7, 7]], expected: 3 },
      { id: "ex4", label: "Case 4", args: [[0, 0]], expected: 1 },
      { id: "ex5", label: "Case 5", args: [[8, 1, 9]], expected: 1, hidden: true },
      { id: "ex6", label: "Case 6", args: [[15, 15, 1]], expected: 1, hidden: true },
    ],
    hints: ["a^b = (a|b) − (a&b).", "Identical numbers always form a valid pair."],
    pitfalls: ["Using ≤ instead of ≥.", "Counting ordered pairs twice."],
    checklist: ["[5,5] → 1.", "Identity rewrite ready."],
  },
  {
    slug: "count-valid-248",
    title: "Count Valid 2-4-8 Numbers",
    companyId: "accenture",
    company: "Accenture",
    role: "SDE / OA",
    place: "Accenture coding round",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Math", "Digits", "Enumeration"],
    pattern: "Digit frequency constraint",
    sourceNote:
      "Accenture OA: count integers in [1, n] where digits 2, 4, and 8 appear with equal nonzero frequencies. n ≤ 1e10 in reports; samples 300 → 2, 1248 → 7.",
    description:
      "A number is valid if digits 2, 4, and 8 each appear the same positive number of times. Count valid integers in [1, n].",
    promise: "Enumerate for moderate n; digit DP for 1e10 in a real OA.",
    background: [SITTING, FORMAT],
    statement: [
      "Call an integer valid if the counts of digit 2, digit 4, and digit 8 are equal and strictly positive (other digits free).",
      "Examples: 248, 284824, 2148 are valid; 3456 and 356 are not.",
      "Given n, return how many valid integers lie in [1, n].",
    ],
    plainTalk: [
      "Need at least one 2, one 4, one 8, and those three counts match.",
      "Other digits (0,1,3,5,6,7,9) can appear freely.",
    ],
    inputFormat: ["countValid248(n) / count_valid_248(n)"],
    outputFormat: ["One integer — count."],
    constraints: ["1 ≤ n ≤ 10¹⁰ (Loop tests use smaller n)"],
    examples: [
      {
        title: "Sample 1",
        input: "n = 300",
        output: "2",
        note: "248 and 284.",
      },
      {
        title: "Sample 2",
        input: "n = 1248",
        output: "7",
        note: "248, 284, 428, 482, 824, 842, 1248.",
      },
    ],
    intuition: ["Frequency equality on three special digits.", "Samples are permutations of {2,4,8} plus 1248."],
    pictureCaption: "Digit tiles 2/4/8 on a balance scale, equal stacks.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Scan 1..n",
        vibe: "Matches samples.",
        whyTry: "Locks the definition.",
        steps: ["For each x, count '2','4','8' in decimal."],
        worksWhen: "n ≤ 1e6–1e7.",
        breaksWhen: "n = 1e10 — need digit DP.",
        complexity: "O(n · log n).",
        timeComplexity: "O(n log n)",
        spaceComplexity: "O(1)",
        code: { python: VAL_BRUTE_PY, javascript: VAL_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Same scan for Loop",
        vibe: "Digit DP is the real OA follow-up.",
        whyTry: "Samples first; discuss DP tight bounds.",
        steps: ["Implement scan.", "Mention digit DP states: pos, cnt2, cnt4, cnt8, tight, started."],
        worksWhen: "Practice n.",
        breaksWhen: "You ship O(n) at 1e10.",
        complexity: "O(n log n) practice; digit DP O(digits · k³) with caps.",
        timeComplexity: "O(n log n)",
        spaceComplexity: "O(1)",
        interviewFix: [
          "1 · Define equal nonzero 2/4/8 counts.",
          "2 · Sample 300 → 2.",
          "3 · Offer digit DP for 1e10.",
        ],
        code: { python: VAL_OPT_PY, javascript: VAL_OPT_JS },
      },
    ],
    entryFn: "countValid248",
    entryFnPy: "count_valid_248",
    paramNames: ["n"],
    starterCode: `/**
 * @param {number} n
 * @return {number}
 */
function countValid248(n) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def count_valid_248(n):
    """Count valid 2/4/8-frequency numbers in [1, n]."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [300], expected: 2 },
      { id: "ex2", label: "Case 2", args: [1248], expected: 7 },
      { id: "ex3", label: "Case 3", args: [247], expected: 0 },
      { id: "ex4", label: "Case 4", args: [248], expected: 1 },
      { id: "ex5", label: "Case 5", args: [1000], expected: 6, hidden: true },
      { id: "ex6", label: "Case 6", args: [10], expected: 0, hidden: true },
    ],
    hints: ["Zero frequency of 2/4/8 does not count.", "1248 is valid: one each."],
    pitfalls: ["Allowing zero equal counts.", "Forgetting leading digits in DP."],
    checklist: ["300 → 2.", "1248 → 7."],
  },
  {
    slug: "large-small-sum",
    title: "Large Small Sum",
    companyId: "accenture",
    company: "Accenture",
    role: "SDE / OA",
    place: "Accenture coding round",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Easy",
    tags: ["Arrays", "Sorting"],
    pattern: "Parity indices extremes",
    sourceNote:
      "Accenture coding template LargeSmallSum: 2nd-largest on even indices + 2nd-smallest on odd indices; return 0 if length ≤ 3.",
    description:
      "Return (second largest among even-index elements) + (second smallest among odd-index elements). Treat index 0 as even. Return 0 if the array length is ≤ 3.",
    promise: "Split by index parity, sort each side, pick even[-2] and odd[1].",
    background: [SITTING, FORMAT, "Classic Accenture “complete the function” prompt."],
    statement: [
      "Implement LargeSmallSum(arr).",
      "Even positions: indices 0,2,4,… — take the second largest value.",
      "Odd positions: indices 1,3,5,… — take the second smallest value.",
      "Return their sum, or 0 when length ≤ 3. All elements are unique.",
    ],
    plainTalk: [
      "Not value parity — index parity.",
      "Need at least two even-index and two odd-index slots ⇒ length ≥ 4.",
    ],
    inputFormat: ["largeSmallSum(arr) / large_small_sum(arr)"],
    outputFormat: ["One integer."],
    constraints: ["0 ≤ n ≤ 10⁵", "Elements unique", "−10⁹ ≤ arr[i] ≤ 10⁹"],
    examples: [
      {
        title: "Sample 1",
        input: "arr = [3, 2, 1, 7, 5, 4]",
        output: "7",
        note: "Even values 3,1,5 → 2nd max 3; odd 2,7,4 → 2nd min 4.",
      },
      {
        title: "Sample 2",
        input: "arr = [1, 8, 0, 2, 3, 5, 6]",
        output: "8",
        note: "Even 1,0,3,6 → 3; odd 8,2,5 → 5; 3+5=8.",
      },
    ],
    intuition: ["Bucket by index % 2.", "Sort each bucket."],
    pictureCaption: "Array with even slots highlighted vs odd slots.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Collect + sort",
        vibe: "OA finish.",
        whyTry: "Matches the statement literally.",
        steps: ["Build even/odd lists.", "Sort.", "Return even[-2]+odd[1] if len>3 else 0."],
        worksWhen: "Always under constraints.",
        breaksWhen: "Duplicate values (prompt says unique).",
        complexity: "O(n log n).",
        timeComplexity: "O(n log n)",
        spaceComplexity: "O(n)",
        code: { python: LS_BRUTE_PY, javascript: LS_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Same split",
        vibe: "Linear selection is optional polish.",
        whyTry: "Sorting is enough for OA.",
        steps: ["Could track top-2 / bottom-2 in one pass."],
        worksWhen: "Unique elements.",
        breaksWhen: "You confuse value parity with index parity.",
        complexity: "O(n log n) sort / O(n) selection.",
        timeComplexity: "O(n log n)",
        spaceComplexity: "O(n)",
        interviewFix: ["1 · Index parity.", "2 · Length ≤ 3 → 0.", "3 · Sample → 7."],
        code: { python: LS_OPT_PY, javascript: LS_OPT_JS },
      },
    ],
    entryFn: "largeSmallSum",
    entryFnPy: "large_small_sum",
    paramNames: ["arr"],
    starterCode: `/**
 * @param {number[]} arr
 * @return {number}
 */
function largeSmallSum(arr) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def large_small_sum(arr):
    """Second-max even-index + second-min odd-index."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[3, 2, 1, 7, 5, 4]], expected: 7 },
      { id: "ex2", label: "Case 2", args: [[1, 8, 0, 2, 3, 5, 6]], expected: 8 },
      { id: "ex3", label: "Case 3", args: [[1, 2, 3]], expected: 0 },
      { id: "ex4", label: "Case 4", args: [[]], expected: 0 },
      { id: "ex5", label: "Case 5", args: [[9, 1, 8, 2]], expected: 10, hidden: true },
      { id: "ex6", label: "Case 6", args: [[4, 10, 3, 20, 2, 30]], expected: 23, hidden: true },
    ],
    hints: ["Index 0 is even.", "Length 3 or less → 0."],
    pitfalls: ["Using value % 2.", "First-largest instead of second."],
    checklist: ["Sample → 7.", "Short arrays → 0."],
  },
  {
    slug: "decreased-stock-days",
    title: "Decreased Stock Days",
    companyId: "accenture",
    company: "Accenture",
    role: "SDE / OA",
    place: "Accenture coding round",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Easy",
    tags: ["Arrays", "Counting"],
    pattern: "Count negatives",
    sourceNote:
      "Accenture Secure Exam “Financial Dataset”: count days with negative growth in the closing-price array (sample treats negative prices as decreased days).",
    description:
      "Given closing prices A[0..N), return how many days show negative growth — count entries that are strictly negative.",
    promise: "One-liner filter/count of x < 0.",
    background: [SITTING, FORMAT, "Wording says “decreased”; sample counts negative values."],
    statement: [
      "You are given an integer array prices of length n (closing prices, possibly negative in the OA framing).",
      "Return the number of indices i where prices[i] < 0.",
    ],
    plainTalk: [
      "Match the sample: {3,5,6,-7,9,10,-12} → 2 because of -7 and -12.",
      "Not consecutive day-over-day drops unless a later prompt says so.",
    ],
    inputFormat: ["decreasedStockDays(prices) / decreased_stock_days(prices)"],
    outputFormat: ["One integer — count of negative prices."],
    constraints: ["1 ≤ n ≤ 10⁵", "−10⁹ ≤ prices[i] ≤ 10⁹"],
    examples: [
      {
        title: "Sample 1",
        input: "prices = [3, 5, 6, -7, 9, 10, -12]",
        output: "2",
      },
      { title: "Sample 2", input: "prices = [1, 2, 3]", output: "0" },
    ],
    intuition: ["Literal negative count.", "Keep it simple — OA traps overthinking."],
    pictureCaption: "Price bars; below-zero days highlighted.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Linear scan",
        vibe: "Done.",
        whyTry: "Matches sample.",
        steps: ["Count x < 0."],
        worksWhen: "Always.",
        breaksWhen: "Prompt meant consecutive decreases — re-read carefully.",
        complexity: "O(n).",
        timeComplexity: "O(n)",
        spaceComplexity: "O(1)",
        code: { python: DEC_BRUTE_PY, javascript: DEC_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Same scan",
        vibe: "O(n) is optimal.",
        whyTry: "Nothing to optimize.",
        steps: ["Single pass."],
        worksWhen: "This statement.",
        breaksWhen: "Day-over-day definition.",
        complexity: "O(n).",
        timeComplexity: "O(n)",
        spaceComplexity: "O(1)",
        interviewFix: ["1 · Clarify negative vs drop.", "2 · Sample → 2.", "3 · One pass."],
        code: { python: DEC_OPT_PY, javascript: DEC_OPT_JS },
      },
    ],
    entryFn: "decreasedStockDays",
    entryFnPy: "decreased_stock_days",
    paramNames: ["prices"],
    starterCode: `/**
 * @param {number[]} prices
 * @return {number}
 */
function decreasedStockDays(prices) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def decreased_stock_days(prices):
    """Count strictly negative closing prices."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[3, 5, 6, -7, 9, 10, -12]], expected: 2 },
      { id: "ex2", label: "Case 2", args: [[1, 2, 3]], expected: 0 },
      { id: "ex3", label: "Case 3", args: [[-1, -2, -3]], expected: 3 },
      { id: "ex4", label: "Case 4", args: [[0, -1, 0]], expected: 1 },
      { id: "ex5", label: "Case 5", args: [[10, -5, 4, -1, -2]], expected: 3, hidden: true },
      { id: "ex6", label: "Case 6", args: [[100]], expected: 0, hidden: true },
    ],
    hints: ["Sample negatives are the answer.", "0 is not negative."],
    pitfalls: ["Counting consecutive drops instead.", "Treating 0 as decreased."],
    checklist: ["Sample → 2.", "O(n)."],
  },
];
