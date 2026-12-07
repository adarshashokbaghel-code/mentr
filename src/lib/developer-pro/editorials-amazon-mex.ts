/** Amazon OA — findValidSizes (MEX after +1 ops with cap n−1). */

import type {
  EditorialCodeLine,
  EditorialProblem,
} from "@/lib/developer-pro/editorials";

const SITTING = "Amazon Online Assessment · HackerRank";
const FORMAT =
  "NOT in Amazon_OA.pdf (31-page dump). Separate Amazon OA HackerRank problem findValidSizes — MEX after +1 ops with cap n−1. Samples match that statement (n ≤ 1e5); answers machine-verified. Possible MEXes are not always 0..mex(arr).";

const BRUTE_PY: EditorialCodeLine[] = [
  { code: "def mex(arr):" },
  { code: "    s = set(arr)" },
  { code: "    x = 0" },
  { code: "    while x in s: x += 1" },
  { code: "    return x" },
  { code: "" },
  { code: "def find_valid_sizes(memory_blocks):", note: "Brute: DFS every legal increment sequence." },
  { code: "    n = len(memory_blocks)" },
  { code: "    seen = set()" },
  { code: "    out = set()" },
  { code: "    start = tuple(memory_blocks)" },
  { code: "    stack = [start]" },
  { code: "    while stack:" },
  { code: "        cur = stack.pop()" },
  { code: "        if cur in seen: continue" },
  { code: "        seen.add(cur)" },
  { code: "        out.add(mex(cur))" },
  { code: "        for i in range(n):" },
  { code: "            if cur[i] < n - 1:", note: "Op: +1 only while value < n−1." },
  { code: "                nxt = list(cur)" },
  { code: "                nxt[i] += 1" },
  { code: "                stack.append(tuple(nxt))" },
  { code: "    return sorted(out)" },
];

const BRUTE_JS: EditorialCodeLine[] = [
  { code: "function mex(arr) {" },
  { code: "  const s = new Set(arr); let x = 0; while (s.has(x)) x++; return x;" },
  { code: "}" },
  { code: "" },
  { code: "function findValidSizes(memoryBlocks) {", note: "Enumerate all reachable arrays — tiny n only." },
  { code: "  const n = memoryBlocks.length;" },
  { code: "  const seen = new Set(), out = new Set();" },
  { code: "  const key = (a) => a.join(',');" },
  { code: "  const stack = [memoryBlocks.slice()];" },
  { code: "  while (stack.length) {" },
  { code: "    const cur = stack.pop();" },
  { code: "    const k = key(cur); if (seen.has(k)) continue;" },
  { code: "    seen.add(k); out.add(mex(cur));" },
  { code: "    for (let i = 0; i < n; i++) if (cur[i] < n - 1) {" },
  { code: "      const nxt = cur.slice(); nxt[i]++; stack.push(nxt);" },
  { code: "    }" },
  { code: "  }" },
  { code: "  return [...out].sort((a, b) => a - b);" },
  { code: "}" },
];

const OPT_PY: EditorialCodeLine[] = [
  { code: "def find_valid_sizes(memory_blocks):", note: "O(n): cover prefix + skip frozen n−1." },
  { code: "    n = len(memory_blocks)" },
  { code: "    freq = [0] * n" },
  { code: "    for x in memory_blocks:" },
  { code: "        freq[x] += 1" },
  { code: "    cnt_le = [0] * n", note: "cnt_le[i] = #elements ≤ i" },
  { code: "    run = 0" },
  { code: "    for i in range(n):" },
  { code: "        run += freq[i]" },
  { code: "        cnt_le[i] = run" },
  { code: "    # largest K where we can cover {0..K−1} via increments" },
  { code: "    max_cover = 0" },
  { code: "    for i in range(n):" },
  { code: "        if cnt_le[i] >= i + 1:", note: "Need ≥ i+1 values ≤ i." },
  { code: "            max_cover = i + 1" },
  { code: "        else:" },
  { code: "            break" },
  { code: "    ans = []" },
  { code: "    for k in range(0, max_cover + 1):" },
  { code: "        if k == n - 1 and freq[n - 1] > 0:", note: "n−1 is frozen — cannot make it absent." },
  { code: "            continue" },
  { code: "        ans.append(k)" },
  { code: "    return ans" },
];

const OPT_JS: EditorialCodeLine[] = [
  { code: "function findValidSizes(memoryBlocks) {" },
  { code: "  const n = memoryBlocks.length;" },
  { code: "  const freq = Array(n).fill(0);" },
  { code: "  for (const x of memoryBlocks) freq[x]++;" },
  { code: "  const cntLe = Array(n).fill(0);" },
  { code: "  let run = 0;" },
  { code: "  for (let i = 0; i < n; i++) { run += freq[i]; cntLe[i] = run; }" },
  { code: "  let maxCover = 0;" },
  { code: "  for (let i = 0; i < n; i++) {" },
  { code: "    if (cntLe[i] >= i + 1) maxCover = i + 1;" },
  { code: "    else break;" },
  { code: "  }" },
  { code: "  const ans = [];" },
  { code: "  for (let k = 0; k <= maxCover; k++) {" },
  { code: "    if (k === n - 1 && freq[n - 1] > 0) continue;" },
  { code: "    ans.push(k);" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

export const AMAZON_MEX_PROBLEMS: EditorialProblem[] = [
  {
    slug: "find-valid-sizes",
    title: "Find Valid Sizes",
    companyId: "amazon",
    company: "Amazon",
    role: "SDE / OA",
    place: "Online Assessment",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Hard",
    tags: ["MEX", "Greedy", "Counting", "Arrays"],
    pattern: "Prefix cover + frozen n−1",
    sourceNote: `${FORMAT}`,
    description:
      "After any number of +1 ops (only while value < n−1), list every achievable MEX of the array, sorted ascending.",
    promise: "Amazon OA classic — possible MEXes are not always 0..mex(a). Cover test + skip stuck n−1.",
    background: [
      SITTING,
      FORMAT,
      "Each a[i] starts in [0, n). You may repeatedly pick an index with value < n−1 and add 1. Report every MEX you can realize.",
    ],
    statement: [
      "You are given memoryBlocks of length n (0 ≤ memoryBlocks[i] < n).",
      "Operation (any times, including zero): choose index x with memoryBlocks[x] < n−1 and set memoryBlocks[x] += 1.",
      "The Valid Size for a configuration is mex(memoryBlocks) — the smallest missing non-negative integer.",
      "Return all Valid Sizes achievable by some sequence of operations, sorted ascending.",
    ],
    plainTalk: [
      "You can only push values up, and n−1 is stuck forever.",
      "To make MEX = k you must cover every value in 0..k−1 and keep k absent. Cover needs enough small numbers; absence of n−1 is impossible if any block is already n−1.",
    ],
    inputFormat: ["findValidSizes(memoryBlocks) — integer array of length n"],
    outputFormat: ["int[] — possible MEX values in ascending order"],
    constraints: ["1 ≤ n ≤ 10⁵", "0 ≤ memoryBlocks[i] < n"],
    examples: [
      {
        title: "Sample Case 0",
        input: "memoryBlocks = [0, 2, 2]",
        output: "[0, 1]",
        note: "No ops → MEX 1. Grow the 0 → [1,2,2] → MEX 0. Cannot clear the stuck 2s for MEX ≥ 2.",
      },
      {
        title: "Sample Case 1",
        input: "memoryBlocks = [2, 2, 2]",
        output: "[0]",
        note: "All values frozen at n−1 = 2. Only MEX 0 is possible.",
      },
      {
        title: "Extra — gap at n−1",
        input: "memoryBlocks = [0, 1, 2]",
        output: "[0, 1, 3]",
        note: "MEX 2 is impossible: the 2 cannot be moved. MEX 3 works with no ops.",
      },
    ],
    intuition: [
      "Final values: each a[i] may become any integer in [a[i], n−1].",
      "Cover {0..k−1} ⇔ for every i < k, at least i+1 elements are ≤ i.",
      "If k = n−1 and freq[n−1] > 0, k can never be absent → skip.",
      "Let maxCover be the largest K with the cover property; answer every k ∈ [0, maxCover] except that skip.",
    ],
    pictureCaption: "Grow values upward; n−1 is a wall. Possible MEXes follow the cover prefix.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Enumerate every reachable array",
        vibe: "Defines the problem. Explodes for n = 1e5.",
        whyTry: "BFS/DFS all states under the +1 rule; collect mex of each.",
        steps: [
          "Start from the input tuple.",
          "From a state, +1 any index with value < n−1.",
          "Record mex; return sorted unique values.",
        ],
        worksWhen: "n ≤ ~8 for demos.",
        breaksWhen: "n = 1e5 — state space huge.",
        complexity: "Exponential in the total slack Σ (n−1 − a[i]).",
        complexityProblem: [
          "Cannot enumerate states at OA scale.",
          "Interview: “Characterize MEX = k with counting.”",
        ],
        code: { python: BRUTE_PY, javascript: BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "O(n) cover prefix + freeze rule",
        vibe: "OA finish.",
        whyTry:
          "Precompute freq and cnt_le. Grow maxCover while cnt_le[i] ≥ i+1. Emit k = 0..maxCover except k = n−1 when frozen.",
        steps: [
          "Build freq[0..n−1] and prefix counts cnt_le.",
          "maxCover = largest K with ∀i < K: cnt_le[i] ≥ i+1.",
          "For k in 0..maxCover: skip if k == n−1 and freq[n−1] > 0; else keep k.",
        ],
        worksWhen: "Exactly this increment-with-cap MEX problem.",
        breaksWhen: "If decrements were allowed — different theory.",
        complexity: "O(n) time, O(n) space.",
        interviewFix: [
          "1 · “Op only increases; n−1 never moves.”",
          "2 · “MEX=k ⇒ cover 0..k−1 and avoid k.”",
          "3 · “Cover ⇔ cnt_le[i] ≥ i+1 for all i < k.”",
          "4 · “If freq[n−1]>0, MEX cannot be n−1.”",
          "5 · Hand-check [0,2,2]→[0,1] and [0,1,2]→[0,1,3].",
        ],
        code: { python: OPT_PY, javascript: OPT_JS },
      },
    ],
    entryFn: "findValidSizes",
    entryFnPy: "find_valid_sizes",
    paramNames: ["memoryBlocks"],
    starterCode: `/**
 * @param {number[]} memoryBlocks
 * @return {number[]} possible MEX values ascending
 */
function findValidSizes(memoryBlocks) {
  // Write your code here
}
`,
    starterCodePy: `def find_valid_sizes(memory_blocks):
    """Return all achievable MEX values after legal +1 operations."""
    # Write your code here
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[0, 2, 2]], expected: [0, 1] },
      { id: "ex2", label: "Case 2", args: [[2, 2, 2]], expected: [0] },
      { id: "ex3", label: "Case 3", args: [[0, 1, 2]], expected: [0, 1, 3] },
      { id: "hid1", label: "Case 4", hidden: true, args: [[0]], expected: [1] },
      { id: "hid2", label: "Case 5", hidden: true, args: [[0, 1, 1]], expected: [0, 1, 2, 3] },
      { id: "hid3", label: "Case 6", hidden: true, args: [[1, 1, 1]], expected: [0] },
      { id: "hid4", label: "Case 7", hidden: true, args: [[0, 0, 0]], expected: [0, 1, 2, 3] },
    ],
    hints: [
      "cnt_le[i] ≥ i+1 for every i below the candidate MEX.",
      "If any value equals n−1, MEX = n−1 is impossible.",
    ],
    pitfalls: [
      "Assuming the answer is always {0,1,…,mex(a)} — fails on [0,1,2] (missing 2, includes 3).",
      "Trying to “remove” an n−1 by incrementing.",
      "O(n²) per-candidate sorts under n = 1e5.",
    ],
    checklist: [
      "Sample [0,2,2] → [0,1]?",
      "Sample [2,2,2] → [0]?",
      "[0,1,2] → [0,1,3] (gap)?",
      "n=1 [0] → [1]?",
    ],
    diagram: "amazon-mex",
    sittingLabel: SITTING,
  },
];
