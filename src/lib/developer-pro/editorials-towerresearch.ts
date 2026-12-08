/** Tower Research OA — findValidSizes (MEX after at most one +1). */

import type {
  EditorialCodeLine,
  EditorialProblem,
} from "@/lib/developer-pro/editorials";

const SITTING = "Tower Research Online Assessment";
const FORMAT =
  "Tower Research coding OA (HackerRank-style). Loop pack from the Sept 2025 sitting PDF.";

const MEX_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def _mex(arr):" },
  { code: "    s = set(arr)" },
  { code: "    x = 0" },
  { code: "    while x in s: x += 1" },
  { code: "    return x" },
  { code: "" },
  { code: "def find_valid_sizes(memory_blocks):", note: "Try no-op + every legal single +1." },
  { code: "    n = len(memory_blocks)" },
  { code: "    ans = {_mex(memory_blocks)}" },
  { code: "    for i, x in enumerate(memory_blocks):" },
  { code: "        if x < n - 1:" },
  { code: "            memory_blocks[i] += 1" },
  { code: "            ans.add(_mex(memory_blocks))" },
  { code: "            memory_blocks[i] -= 1" },
  { code: "    return sorted(ans)" },
];
const MEX_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function mex(arr) {" },
  { code: "  const s = new Set(arr);" },
  { code: "  let x = 0;" },
  { code: "  while (s.has(x)) x++;" },
  { code: "  return x;" },
  { code: "}" },
  { code: "" },
  { code: "function findValidSizes(memoryBlocks) {" },
  { code: "  const n = memoryBlocks.length;" },
  { code: "  const ans = new Set([mex(memoryBlocks)]);" },
  { code: "  for (let i = 0; i < n; i++) {" },
  { code: "    if (memoryBlocks[i] < n - 1) {" },
  { code: "      memoryBlocks[i]++;" },
  { code: "      ans.add(mex(memoryBlocks));" },
  { code: "      memoryBlocks[i]--;" },
  { code: "    }" },
  { code: "  }" },
  { code: "  return [...ans].sort((a, b) => a - b);" },
  { code: "}" },
];
const MEX_OPT_PY: EditorialCodeLine[] = [
  { code: "from collections import Counter" },
  { code: "" },
  { code: "def find_valid_sizes(memory_blocks):", note: "Freq table; revert each trial +1." },
  { code: "    n = len(memory_blocks)" },
  { code: "    freq = Counter(memory_blocks)" },
  { code: "    def get_mex():" },
  { code: "        m = 0" },
  { code: "        while freq[m]: m += 1" },
  { code: "        return m" },
  { code: "    ans = {get_mex()}" },
  { code: "    for x in memory_blocks:" },
  { code: "        if x >= n - 1: continue" },
  { code: "        freq[x] -= 1" },
  { code: "        if freq[x] == 0: del freq[x]" },
  { code: "        freq[x + 1] += 1" },
  { code: "        ans.add(get_mex())" },
  { code: "        freq[x + 1] -= 1" },
  { code: "        if freq[x + 1] == 0: del freq[x + 1]" },
  { code: "        freq[x] += 1" },
  { code: "    return sorted(ans)" },
];
const MEX_OPT_JS: EditorialCodeLine[] = [
  { code: "function findValidSizes(memoryBlocks) {" },
  { code: "  const n = memoryBlocks.length;" },
  { code: "  const freq = new Map();" },
  { code: "  for (const x of memoryBlocks) freq.set(x, (freq.get(x) || 0) + 1);" },
  { code: "  const getMex = () => { let m = 0; while (freq.get(m)) m++; return m; };" },
  { code: "  const ans = new Set([getMex()]);" },
  { code: "  for (const x of memoryBlocks) {" },
  { code: "    if (x >= n - 1) continue;" },
  { code: "    freq.set(x, freq.get(x) - 1);" },
  { code: "    if (freq.get(x) === 0) freq.delete(x);" },
  { code: "    freq.set(x + 1, (freq.get(x + 1) || 0) + 1);" },
  { code: "    ans.add(getMex());" },
  { code: "    freq.set(x + 1, freq.get(x + 1) - 1);" },
  { code: "    if (freq.get(x + 1) === 0) freq.delete(x + 1);" },
  { code: "    freq.set(x, (freq.get(x) || 0) + 1);" },
  { code: "  }" },
  { code: "  return [...ans].sort((a, b) => a - b);" },
  { code: "}" },
];

export const TOWERRESEARCH_PROBLEMS: EditorialProblem[] = [
  {
    slug: "find-valid-sizes",
    title: "Find Valid Sizes",
    companyId: "towerresearch",
    company: "Tower Research",
    role: "SDE / OA",
    place: "Tower Research HackerRank OA",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["MEX", "Arrays", "Hash Map"],
    pattern: "At most one increment → all possible MEX",
    sourceNote:
      "Tower Research OA findValidSizes: optionally +1 once on an entry with value < n−1; return all achievable MEX values sorted. Samples [0,2,2]→[0,1], [2,2,2]→[0].",
    description:
      "Given memory block sizes, you may increase one entry by 1 if it is currently < n−1 (or do nothing). Return every MEX value you can achieve, sorted ascending.",
    promise: "Evaluate mex(original) and mex after each legal single increment; dedupe and sort.",
    background: [SITTING, FORMAT, "Wording says the +1 op once; samples match at-most-one, not unlimited ops."],
    statement: [
      "You are given an array memoryBlocks of length n (0-indexed).",
      "In one operation you may pick an index x with memoryBlocks[x] < n−1 and increment that entry by 1. You may perform this operation at most once (including not at all).",
      "The MEX of an array is the smallest missing non-negative integer.",
      "Return all distinct MEX values achievable, sorted in ascending order.",
    ],
    plainTalk: [
      "No-op always contributes one MEX.",
      "Each legal +1 can open a hole or fill the current MEX — collect the unique results.",
    ],
    inputFormat: ["findValidSizes(memoryBlocks) / find_valid_sizes(memory_blocks)"],
    outputFormat: ["Sorted integer array of possible MEX values."],
    constraints: ["1 ≤ n ≤ 10⁵", "0 ≤ memoryBlocks[i] < n"],
    examples: [
      {
        title: "Sample 1",
        input: "memoryBlocks = [0, 2, 2]",
        output: "[0, 1]",
        note: "No-op → MEX 1; +1 on index 0 → [1,2,2] MEX 0.",
      },
      {
        title: "Sample 2",
        input: "memoryBlocks = [2, 2, 2]",
        output: "[0]",
        note: "All values are n−1; no legal increment.",
      },
      {
        title: "Sample 3",
        input: "memoryBlocks = [0, 1, 2]",
        output: "[0, 1, 3]",
      },
    ],
    intuition: [
      "MEX only changes when you remove the last copy of a value below the old MEX or fill the old MEX.",
      "n = 1e5 ⇒ avoid rebuilding sets from scratch if you optimize; Loop tests stay small.",
    ],
    pictureCaption: "One +1 on a block that is still below n−1; list every MEX you can hit.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Try every single +1",
        vibe: "Matches the OA samples directly.",
        whyTry: "Obvious correctness.",
        steps: ["Record mex(arr).", "For each i with a[i] < n−1, increment, record mex, revert."],
        worksWhen: "n ≤ a few thousand.",
        breaksWhen: "n = 1e5 with slow mex each time.",
        complexity: "O(n²).",
        timeComplexity: "O(n²)",
        spaceComplexity: "O(n)",
        code: { python: MEX_BRUTE_PY, javascript: MEX_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Frequency table + revert",
        vibe: "Same trials, faster mex maintenance.",
        whyTry: "Interview-clean and easy to extend to true O(n).",
        steps: [
          "Build a frequency map.",
          "mex = smallest m with freq[m]=0.",
          "For each legal x: move one count x→x+1, record mex, revert.",
        ],
        worksWhen: "Always for at-most-one.",
        breaksWhen: "Unlimited increments — different problem.",
        complexity: "O(n²) worst-case mex scan; fine for Loop; OA can tighten with next-missing pointers.",
        timeComplexity: "O(n²)",
        spaceComplexity: "O(n)",
        interviewFix: [
          "1 · At most one +1.",
          "2 · Collect unique MEX.",
          "3 · Samples [0,1] and [0].",
        ],
        code: { python: MEX_OPT_PY, javascript: MEX_OPT_JS },
      },
    ],
    entryFn: "findValidSizes",
    entryFnPy: "find_valid_sizes",
    paramNames: ["memoryBlocks"],
    starterCode: `/**
 * @param {number[]} memoryBlocks
 * @return {number[]}
 */
function findValidSizes(memoryBlocks) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def find_valid_sizes(memory_blocks):
    """All MEX values after at most one legal +1."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [[0, 2, 2]], expected: [0, 1] },
      { id: "ex2", label: "Case 2", args: [[2, 2, 2]], expected: [0] },
      { id: "ex3", label: "Case 3", args: [[0, 1, 2]], expected: [0, 1, 3] },
      { id: "ex4", label: "Case 4", args: [[0]], expected: [1] },
      { id: "ex5", label: "Case 5", args: [[1, 1, 1]], expected: [0], hidden: true },
      { id: "ex6", label: "Case 6", args: [[0, 0, 1]], expected: [1, 2], hidden: true },
    ],
    hints: ["Include the no-operation MEX.", "Only increment when value < n−1."],
    pitfalls: ["Allowing unlimited increments.", "Forgetting to sort / dedupe."],
    checklist: ["[0,2,2] → [0,1].", "[2,2,2] → [0].", "Sorted unique output."],
  },
];
