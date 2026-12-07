/** Meta OA-style pack — strings, array shaping, battery simulation. */

import type {
  EditorialCodeLine,
  EditorialProblem,
} from "@/lib/developer-pro/editorials";

const SITTING = "Meta Online Assessment";
const FORMAT =
  "HackerRank-style Meta OA coding round. Original Loop practice framing — samples match the classic statements below.";

/* ═══════════════════════════════════════════════
   Q1 — Same-Letter Words
   ═══════════════════════════════════════════════ */

const WORDS_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def count_same_letter_words(text):", note: "Split, check ends." },
  { code: "    ans = 0" },
  { code: "    for w in text.split():" },
  { code: "        if w and w[0].lower() == w[-1].lower():" },
  { code: "            ans += 1" },
  { code: "    return ans" },
];

const WORDS_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function countSameLetterWords(text) {" },
  { code: "  let ans = 0;" },
  { code: "  for (const w of text.split(/\\s+/).filter(Boolean)) {" },
  { code: "    if (w[0].toLowerCase() === w[w.length - 1].toLowerCase()) ans++;" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

const WORDS_OPT_PY: EditorialCodeLine[] = [
  { code: "def count_same_letter_words(text):", note: "One pass — O(|text|)." },
  { code: "    return sum(" },
  { code: "        1 for w in text.split()" },
  { code: "        if w and w[0].lower() == w[-1].lower()" },
  { code: "    )" },
];

const WORDS_OPT_JS: EditorialCodeLine[] = [
  { code: "function countSameLetterWords(text) {" },
  { code: "  return text" },
  { code: "    .split(/\\s+/)" },
  { code: "    .filter(Boolean)" },
  { code: "    .filter((w) => w[0].toLowerCase() === w[w.length - 1].toLowerCase())" },
  { code: "    .length;" },
  { code: "}" },
];

/* ═══════════════════════════════════════════════
   Q2 — Minimum Increments for ±1 Sequence
   ═══════════════════════════════════════════════ */

const STEP_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def min_increments_step_sequence(arr):", note: "Try many starts — slow." },
  { code: "    n = len(arr)" },
  { code: "    best = float('inf')" },
  { code: "    # Increasing: final[i] = x + i, x >= max(arr[i] - i)" },
  { code: "    x = max(arr[i] - i for i in range(n))" },
  { code: "    best = min(best, sum((x + i) - arr[i] for i in range(n)))" },
  { code: "    y = max(arr[i] + i for i in range(n))" },
  { code: "    best = min(best, sum((y - i) - arr[i] for i in range(n)))" },
  { code: "    return best" },
];

const STEP_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function minIncrementsStepSequence(arr) {" },
  { code: "  const n = arr.length;" },
  { code: "  let x = -Infinity, y = -Infinity;" },
  { code: "  for (let i = 0; i < n; i++) {" },
  { code: "    x = Math.max(x, arr[i] - i);" },
  { code: "    y = Math.max(y, arr[i] + i);" },
  { code: "  }" },
  { code: "  let ci = 0, cd = 0;" },
  { code: "  for (let i = 0; i < n; i++) {" },
  { code: "    ci += x + i - arr[i];" },
  { code: "    cd += y - i - arr[i];" },
  { code: "  }" },
  { code: "  return Math.min(ci, cd);" },
  { code: "}" },
];

const STEP_OPT_PY: EditorialCodeLine[] = [
  { code: "def min_increments_step_sequence(arr):", note: "Closed form — two passes." },
  { code: "    n = len(arr)" },
  { code: "    x = max(arr[i] - i for i in range(n))", note: "Inc: final[i] = x + i." },
  { code: "    y = max(arr[i] + i for i in range(n))", note: "Dec: final[i] = y - i." },
  { code: "    cost_inc = sum((x + i) - arr[i] for i in range(n))" },
  { code: "    cost_dec = sum((y - i) - arr[i] for i in range(n))" },
  { code: "    return min(cost_inc, cost_dec)" },
];

const STEP_OPT_JS: EditorialCodeLine[] = [
  { code: "function minIncrementsStepSequence(arr) {" },
  { code: "  const n = arr.length;" },
  { code: "  let x = -Infinity, y = -Infinity;" },
  { code: "  for (let i = 0; i < n; i++) {" },
  { code: "    x = Math.max(x, arr[i] - i);" },
  { code: "    y = Math.max(y, arr[i] + i);" },
  { code: "  }" },
  { code: "  let costInc = 0, costDec = 0;" },
  { code: "  for (let i = 0; i < n; i++) {" },
  { code: "    costInc += x + i - arr[i];" },
  { code: "    costDec += y - i - arr[i];" },
  { code: "  }" },
  { code: "  return Math.min(costInc, costDec);" },
  { code: "}" },
];

/* ═══════════════════════════════════════════════
   Q3 — Count Fully Used Batteries
   ═══════════════════════════════════════════════ */

const BAT_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def count_fully_used_batteries(t, capacity, recharge):", note: "Rescan from 0 each pick — wrong ring." },
  { code: "    n = len(capacity)" },
  { code: "    ready = [0] * n" },
  { code: "    now = count = 0" },
  { code: "    while now < t:" },
  { code: "        chosen = next((i for i in range(n) if ready[i] <= now), None)" },
  { code: "        if chosen is None: return -1" },
  { code: "        if now + capacity[chosen] > t: return count" },
  { code: "        if now + capacity[chosen] == t: return count + 1" },
  { code: "        now += capacity[chosen]" },
  { code: "        count += 1" },
  { code: "        ready[chosen] = now + recharge[chosen]" },
  { code: "    return count" },
];

const BAT_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function countFullyUsedBatteries(t, capacity, recharge) {" },
  { code: "  const n = capacity.length;" },
  { code: "  const ready = Array(n).fill(0);" },
  { code: "  let now = 0, count = 0;" },
  { code: "  while (now < t) {" },
  { code: "    let chosen = -1;" },
  { code: "    for (let i = 0; i < n; i++) if (ready[i] <= now) { chosen = i; break; }" },
  { code: "    if (chosen < 0) return -1;" },
  { code: "    if (now + capacity[chosen] > t) return count;" },
  { code: "    if (now + capacity[chosen] === t) return count + 1;" },
  { code: "    now += capacity[chosen]; count++;" },
  { code: "    ready[chosen] = now + recharge[chosen];" },
  { code: "  }" },
  { code: "  return count;" },
  { code: "}" },
];

const BAT_OPT_PY: EditorialCodeLine[] = [
  { code: "def count_fully_used_batteries(t, capacity, recharge):", note: "Cyclic skip + readyAt." },
  { code: "    n = len(capacity)" },
  { code: "    ready = [0] * n" },
  { code: "    now = 0" },
  { code: "    ptr = 0" },
  { code: "    count = 0" },
  { code: "    while now < t:" },
  { code: "        chosen = None" },
  { code: "        for k in range(n):" },
  { code: "            i = (ptr + k) % n" },
  { code: "            if ready[i] <= now:" },
  { code: "                chosen = i" },
  { code: "                break" },
  { code: "        if chosen is None:" },
  { code: "            return -1", note: "All recharging — gap." },
  { code: "        if now + capacity[chosen] > t:" },
  { code: "            return count", note: "Partial last use — do not count." },
  { code: "        if now + capacity[chosen] == t:" },
  { code: "            return count + 1", note: "Ends exactly at t — full." },
  { code: "        now += capacity[chosen]" },
  { code: "        count += 1" },
  { code: "        ready[chosen] = now + recharge[chosen]" },
  { code: "        ptr = (chosen + 1) % n" },
  { code: "    return count" },
];

const BAT_OPT_JS: EditorialCodeLine[] = [
  { code: "function countFullyUsedBatteries(t, capacity, recharge) {" },
  { code: "  const n = capacity.length;" },
  { code: "  const ready = Array(n).fill(0);" },
  { code: "  let now = 0, ptr = 0, count = 0;" },
  { code: "  while (now < t) {" },
  { code: "    let chosen = null;" },
  { code: "    for (let k = 0; k < n; k++) {" },
  { code: "      const i = (ptr + k) % n;" },
  { code: "      if (ready[i] <= now) { chosen = i; break; }" },
  { code: "    }" },
  { code: "    if (chosen === null) return -1;" },
  { code: "    if (now + capacity[chosen] > t) return count;" },
  { code: "    if (now + capacity[chosen] === t) return count + 1;" },
  { code: "    now += capacity[chosen];" },
  { code: "    count++;" },
  { code: "    ready[chosen] = now + recharge[chosen];" },
  { code: "    ptr = (chosen + 1) % n;" },
  { code: "  }" },
  { code: "  return count;" },
  { code: "}" },
];

export const META_PROBLEMS: EditorialProblem[] = [
  {
    slug: "same-letter-words",
    title: "Same-Letter Words",
    companyId: "meta",
    company: "Meta",
    role: "SWE / OA",
    place: "Meta English OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Easy",
    tags: ["Strings", "Parsing"],
    pattern: "Split words · case-insensitive ends",
    sourceNote:
      "Framed from Meta English OA sample reports — count words whose first and last letters match ignoring case. Original Loop practice statement.",
    description:
      "Count words in a space-separated string that start and end with the same letter (case-insensitive).",
    promise: "Split once, compare ends with .lower() — O(|text|).",
    background: [
      SITTING,
      FORMAT,
      "Warm-up string scan. Edge cases: empty words, mixed case, single-letter words.",
    ],
    statement: [
      "You are given a string text of English words separated by spaces (uppercase and lowercase letters).",
      "Count how many words start and end with the same letter, ignoring case (e.g. \"Ava\" counts, \"Wow\" counts).",
      "A solution in O(|text|) time fits the limit.",
    ],
    plainTalk: [
      "Split on whitespace.",
      "For each non-empty word, compare first and last characters after lowercasing.",
    ],
    inputFormat: [
      "countSameLetterWords(text) / count_same_letter_words(text)",
    ],
    outputFormat: ["One integer — count of matching words."],
    constraints: ["0 ≤ |text| ≤ 10⁵", "text contains letters and spaces"],
    examples: [
      {
        title: "Sample 1",
        input: 'text = "Hello Ava civic Wow"',
        output: "3",
        note: "Ava, civic, Wow.",
      },
      {
        title: "Sample 2",
        input: 'text = "Meta"',
        output: "0",
      },
      {
        title: "Sample 3",
        input: 'text = "a Aa bBb"',
        output: "3",
      },
    ],
    intuition: [
      "Single-letter words always match.",
      "Case fold before comparing ends.",
      "Empty tokens from multiple spaces should be skipped.",
    ],
    pictureCaption: "Word strip; circle the ones whose ends match ignoring case.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Loop and compare",
        vibe: "Correct. Already linear.",
        whyTry: "Make the case rule obvious.",
        steps: ["Split.", "For each word, lower first/last and compare."],
        worksWhen: "Always for this OA.",
        breaksWhen: "You forget empty tokens or case.",
        complexity: "O(|text|) time, O(|text|) space for the split.",
        timeComplexity: "O(n)",
        spaceComplexity: "O(n)",
        complexityProblem: ["None — this is the bar.", "Interview: call out case-insensitive."],
        code: { python: WORDS_BRUTE_PY, javascript: WORDS_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "One-liner pass",
        vibe: "OA finish.",
        whyTry: "Same asymptotics, cleaner.",
        steps: ["sum / filter over split words with end check."],
        worksWhen: "Exactly this count.",
        breaksWhen: "Unicode beyond English letters — out of scope.",
        complexity: "O(|text|) time, O(|text|) space.",
        timeComplexity: "O(n)",
        spaceComplexity: "O(n)",
        interviewFix: [
          "1 · Split on spaces.",
          "2 · Case-insensitive end compare.",
          "3 · Hand-check “Hello Ava civic Wow” → 3.",
        ],
        code: { python: WORDS_OPT_PY, javascript: WORDS_OPT_JS },
      },
    ],
    entryFn: "countSameLetterWords",
    entryFnPy: "count_same_letter_words",
    paramNames: ["text"],
    starterCode: `/**
 * @param {string} text
 * @return {number}
 */
function countSameLetterWords(text) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def count_same_letter_words(text):
    """Count words whose first and last letters match (ignore case)."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: ["Hello Ava civic Wow"], expected: 3 },
      { id: "ex2", label: "Case 2", args: ["Meta"], expected: 0 },
      { id: "ex3", label: "Case 3", args: ["a Aa bBb"], expected: 3 },
      { id: "ex4", label: "Case 4", args: [""], expected: 0 },
      { id: "ex5", label: "Case 5", args: ["Level kayak"], expected: 2, hidden: true },
      { id: "ex6", label: "Case 6", args: ["  spaced   out  Xx  "], expected: 1, hidden: true },
    ],
    hints: [
      "Split on whitespace; skip empty tokens.",
      "Compare w[0] and w[-1] after lowercasing.",
      "Single-letter words always count.",
    ],
    pitfalls: [
      "Case-sensitive compare.",
      "Not skipping empty strings from double spaces.",
      "Using code points incorrectly on empty word.",
    ],
    checklist: ["Sample → 3.", "Case folded.", "Empty text → 0."],
  },
  {
    slug: "min-increments-step-sequence",
    title: "Min Increments for ±1 Sequence",
    companyId: "meta",
    company: "Meta",
    role: "SWE / OA",
    place: "Meta OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Arrays", "Math", "Greedy"],
    pattern: "Force ascending / descending ±1 · take min cost",
    sourceNote:
      "Framed from Meta OA reports of “minimum increments to make a ±1 adjacent sequence.” Original Loop practice framing; sample [3,2,4] → 3.",
    description:
      "Only increase elements; make the array strictly ±1 adjacent (ascending or descending). Minimize total increments.",
    promise: "Closed form: compute best ascending start and best descending start in O(n).",
    background: [
      SITTING,
      FORMAT,
      "You cannot decrease — so the final path is pinned by the hardest element.",
    ],
    statement: [
      "You are given an integer array arr. You may only increase elements (never decrease).",
      "Make the array either strictly increasing or strictly decreasing with adjacent differences exactly 1.",
      "Return the minimum total number of increment operations.",
    ],
    plainTalk: [
      "Ascending final form is x, x+1, …, x+n−1 with x ≥ arr[i]−i for every i.",
      "Descending is y, y−1, … with y ≥ arr[i]+i. Take the cheaper of the two costs.",
    ],
    inputFormat: [
      "minIncrementsStepSequence(arr) / min_increments_step_sequence(arr)",
    ],
    outputFormat: ["One integer — minimum increments."],
    constraints: ["1 ≤ n ≤ 10⁵", "1 ≤ arr[i] ≤ 10⁹"],
    examples: [
      {
        title: "Sample 1",
        input: "arr = [3, 2, 4]",
        output: "3",
        note: "[3,4,5] costs 3; [5,4,3] costs 4.",
      },
      {
        title: "Sample 2",
        input: "arr = [1, 2, 3]",
        output: "0",
      },
      {
        title: "Sample 3",
        input: "arr = [5, 4, 3]",
        output: "0",
      },
    ],
    intuition: [
      "Ascending: x = max(arr[i] − i); cost = Σ((x+i) − arr[i]).",
      "Descending: y = max(arr[i] + i); cost = Σ((y−i) − arr[i]).",
      "Answer = min of the two.",
    ],
    pictureCaption: "Two target staircases (±1); lift each bar up to the nearer legal stair.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Same math, verbose",
        vibe: "Already O(n) — write it twice to learn.",
        whyTry: "Derive x and y on paper first.",
        steps: ["Compute x / y.", "Sum costs.", "Take min."],
        worksWhen: "Always.",
        breaksWhen: "You try binary search on x without the closed form — slower to code.",
        complexity: "O(n) time, O(1) space.",
        timeComplexity: "O(n)",
        spaceComplexity: "O(1)",
        complexityProblem: ["None.", "Interview: explain why x = max(arr[i]−i)."],
        code: { python: STEP_BRUTE_PY, javascript: STEP_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Two closed-form passes",
        vibe: "OA finish.",
        whyTry: "No search — direct max + sum.",
        steps: [
          "x = max(arr[i] − i), y = max(arr[i] + i).",
          "cost_inc / cost_dec as sums.",
          "return min.",
        ],
        worksWhen: "Only increments, adjacent |diff| = 1.",
        breaksWhen: "Decrements allowed — different problem.",
        complexity: "O(n) time, O(1) space.",
        timeComplexity: "O(n)",
        spaceComplexity: "O(1)",
        interviewFix: [
          "1 · “Final ascending is an arithmetic sequence.”",
          "2 · “x must clear every arr[i]−i.”",
          "3 · Same for descending with +i.",
          "4 · Sample → 3.",
        ],
        code: { python: STEP_OPT_PY, javascript: STEP_OPT_JS },
      },
    ],
    entryFn: "minIncrementsStepSequence",
    entryFnPy: "min_increments_step_sequence",
    paramNames: ["arr"],
    starterCode: `/**
 * @param {number[]} arr
 * @return {number}
 */
function minIncrementsStepSequence(arr) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def min_increments_step_sequence(arr):
    """Min increments to make ±1 adjacent ascending or descending."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[3, 2, 4]], expected: 3 },
      { id: "ex2", label: "Case 2", args: [[1, 2, 3]], expected: 0 },
      { id: "ex3", label: "Case 3", args: [[5, 4, 3]], expected: 0 },
      { id: "ex4", label: "Case 4", args: [[1]], expected: 0 },
      { id: "ex5", label: "Case 5", args: [[4, 1, 1]], expected: 3, hidden: true },
      { id: "ex6", label: "Case 6", args: [[10, 1, 10]], expected: 12, hidden: true },
    ],
    hints: [
      "You may only increase — never decrease.",
      "Ascending target[i] = x + i with x = max(arr[i] − i).",
      "Also try descending target[i] = y − i; take the cheaper cost.",
    ],
    pitfalls: [
      "Allowing decrements.",
      "Only trying ascending.",
      "Off-by-one on the index shift.",
    ],
    checklist: ["[3,2,4] → 3.", "Already ±1 → 0.", "Both directions considered."],
  },
  {
    slug: "count-fully-used-batteries",
    title: "Count Fully Used Batteries",
    companyId: "meta",
    company: "Meta",
    role: "SWE / OA",
    place: "Meta OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Hard",
    tags: ["Simulation", "Arrays", "Greedy"],
    pattern: "Cyclic battery ring · readyAt · partial last",
    sourceNote:
      "Framed from Meta OA “Count Fully Used Batteries” reports (July 2025). Original Loop practice framing; sample t=16, capacity=[2,5,6], recharge=[12,1,4] → 3.",
    description:
      "Keep a phone on continuously for t minutes using a cyclic battery ring; count full depletions (not the last partial).",
    promise: "readyAt array + cyclic pointer; never count a partial last discharge.",
    background: [
      SITTING,
      FORMAT,
      "Simulation trap: the last battery that only covers the remaining minutes must not be counted unless it ends exactly on t.",
    ],
    statement: [
      "You need the phone on continuously for t minutes. Battery i lasts capacity[i] minutes, then recharges for recharge[i] minutes.",
      "All batteries start ready at time 0. Use them in cyclic order: when one depletes, scan forward for the next ready battery (skip charging ones).",
      "If every battery is still recharging when you need power, return -1.",
      "Return how many times a battery is fully depleted. A final partial use that stops at t without emptying the battery does not count. Ending exactly at t does count.",
    ],
    plainTalk: [
      "Track ready[i] = earliest time battery i can start.",
      "From a rotating pointer, find the next ready battery at now; run it for capacity[i] unless that would pass t.",
      "If now + capacity > t → return count (partial). If == t → return count+1. Else deplete, bump ready, advance pointer.",
    ],
    inputFormat: [
      "countFullyUsedBatteries(t, capacity, recharge)",
      "count_fully_used_batteries(t, capacity, recharge)",
    ],
    outputFormat: ["One integer — full depletions, or -1 if impossible."],
    constraints: [
      "1 ≤ n ≤ 100",
      "1 ≤ capacity[i], recharge[i] ≤ 1000",
      "1 ≤ t ≤ 10⁵",
      "O(t · n) is acceptable",
    ],
    examples: [
      {
        title: "Sample 1",
        input: "t = 16\ncapacity = [2, 5, 6]\nrecharge = [12, 1, 4]",
        output: "3",
        note: "Three full uses; last partial on battery 1 not counted.",
      },
      {
        title: "Sample 2",
        input: "t = 5\ncapacity = [5]\nrecharge = [1]",
        output: "1",
        note: "Ends exactly at t — counts.",
      },
      {
        title: "Sample 3",
        input: "t = 4\ncapacity = [5]\nrecharge = [1]",
        output: "0",
        note: "Partial only.",
      },
      {
        title: "Sample 4",
        input: "t = 10\ncapacity = [5, 3]\nrecharge = [4, 5]",
        output: "-1",
        note: "Gap after minute 8 — both charging.",
      },
    ],
    intuition: [
      "Continuous wall-clock — no waiting for recharge mid-gap.",
      "Partial last use is the #1 wrong-answer source.",
      "Pointer continues cyclically; do not reset to 0 each time.",
    ],
    pictureCaption: "Timeline of battery segments; hash the full blocks, leave the tail uncounted.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Same sim, OA-bound",
        vibe: "O(t·n) is allowed — just get boundaries right.",
        whyTry: "Walk the sample minute-by-minute on paper.",
        steps: ["Maintain ready[].", "Each step pick next ready in cyclic order."],
        worksWhen: "t ≤ 1e5, n small.",
        breaksWhen: "You count the partial tail.",
        complexity: "O(t · n) time, O(n) space.",
        timeComplexity: "O(t * n)",
        spaceComplexity: "O(n)",
        complexityProblem: [
          "Boundary bugs > asymptotics.",
          "Interview: “Partial last use does not count.”",
        ],
        code: { python: BAT_BRUTE_PY, javascript: BAT_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Cyclic readyAt simulation",
        vibe: "OA finish.",
        whyTry: "Each successful full use advances now by ≥ 1.",
        steps: [
          "ready = zeros, ptr = 0, count = 0.",
          "While now < t: find next ready from ptr; if none return -1.",
          "If now+cap > t return count; if == t return count+1; else deplete and continue.",
        ],
        worksWhen: "Single phone, cyclic battery ring.",
        breaksWhen: "Parallel batteries / waiting allowed — different rules.",
        complexity: "O(t · n) time, O(n) space.",
        timeComplexity: "O(t * n)",
        spaceComplexity: "O(n)",
        interviewFix: [
          "1 · Draw sample 1 on a timeline.",
          "2 · Say: “Partial tail ≠ full depletion.”",
          "3 · Exact end at t still counts.",
          "4 · Gap with all charging → -1.",
        ],
        code: { python: BAT_OPT_PY, javascript: BAT_OPT_JS },
      },
    ],
    entryFn: "countFullyUsedBatteries",
    entryFnPy: "count_fully_used_batteries",
    paramNames: ["t", "capacity", "recharge"],
    starterCode: `/**
 * @param {number} t
 * @param {number[]} capacity
 * @param {number[]} recharge
 * @return {number}
 */
function countFullyUsedBatteries(t, capacity, recharge) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def count_fully_used_batteries(t, capacity, recharge):
    """Count full battery depletions while staying on for t minutes, or -1."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      {
        id: "ex1",
        label: "Case 1",
        args: [16, [2, 5, 6], [12, 1, 4]],
        expected: 3,
      },
      { id: "ex2", label: "Case 2", args: [5, [5], [1]], expected: 1 },
      { id: "ex3", label: "Case 3", args: [4, [5], [1]], expected: 0 },
      { id: "ex4", label: "Case 4", args: [10, [5, 3], [4, 5]], expected: -1 },
      { id: "ex5", label: "Case 5", args: [8, [5, 3], [4, 5]], expected: 2, hidden: true },
      {
        id: "ex6",
        label: "Case 6",
        args: [13, [2, 5, 6], [12, 1, 4]],
        expected: 3,
        hidden: true,
      },
    ],
    hints: [
      "Scan cyclically from the last-used battery for the next ready one.",
      "If now + capacity > t, stop without counting that use.",
      "If now + capacity == t, count it and stop.",
    ],
    pitfalls: [
      "Counting the partial final battery.",
      "Resetting the scan to index 0 instead of continuing the ring.",
      "Waiting through a gap instead of returning -1.",
    ],
    checklist: [
      "Sample → 3.",
      "Exact t counts; overshoot does not.",
      "All charging → -1.",
    ],
  },
];
