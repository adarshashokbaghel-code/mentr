/** Full problem + editorial bodies for Loop edutorial / solve pages. */

import type { SolveTestCase } from "@/lib/developer-pro/js-runner";
import { buildOaBankEditorials } from "@/lib/developer-pro/oa-bank/build";
import {
  DEVELOPER_PRO_EDUTORIAL_BASE,
  DEVELOPER_PRO_SOLVE_BASE,
  edutorialPath,
  solvePath,
} from "@/lib/developer-pro/loop-paths";
import { IITBBS_2025_PROBLEMS } from "@/lib/developer-pro/editorials-iitbbs-2025";
import { IBM_2025_PROBLEMS } from "@/lib/developer-pro/editorials-ibm-2025";
import { ADOBE_PROBLEMS } from "@/lib/developer-pro/editorials-adobe";
import { MEESHO_IITKGP_PROBLEMS } from "@/lib/developer-pro/editorials-meesho-iitkgp";
import { MEESHO_EXTRA_PROBLEMS } from "@/lib/developer-pro/editorials-meesho-extra";
import { AMAZON_OA_PROBLEMS } from "@/lib/developer-pro/editorials-amazon";
import { AMAZON_MEX_PROBLEMS } from "@/lib/developer-pro/editorials-amazon-mex";
import { GOOGLE_INTERVIEW_PROBLEMS } from "@/lib/developer-pro/editorials-google-interview";
import { MICROSOFT_IIITH_PROBLEMS } from "@/lib/developer-pro/editorials-microsoft-iiith";
import { FLIPKART_PROBLEMS } from "@/lib/developer-pro/editorials-flipkart";
import { DESHAW_PROBLEMS } from "@/lib/developer-pro/editorials-deshaw";
import { UBER_PROBLEMS } from "@/lib/developer-pro/editorials-uber";
import { META_PROBLEMS } from "@/lib/developer-pro/editorials-meta";
import { MEDIANET_PROBLEMS } from "@/lib/developer-pro/editorials-medianet";
import { ACCENTURE_PROBLEMS } from "@/lib/developer-pro/editorials-accenture";
import { GREYORANGE_PROBLEMS } from "@/lib/developer-pro/editorials-greyorange";
import { TOWERRESEARCH_PROBLEMS } from "@/lib/developer-pro/editorials-towerresearch";
import { RAZORPAY_PROBLEMS } from "@/lib/developer-pro/editorials-razorpay";
import { PHONEPE_PROBLEMS } from "@/lib/developer-pro/editorials-phonepe";

export {
  DEVELOPER_PRO_EDUTORIAL_BASE,
  DEVELOPER_PRO_SOLVE_BASE,
  edutorialPath,
  solvePath,
};

/** Fixed teaching order — keep TOC + section ids in sync. */
export const EDUTORIAL_TOC = [
  { id: "background", label: "Background" },
  { id: "problem", label: "The problem" },
  { id: "io", label: "Input · output · limits" },
  { id: "intuition", label: "Intuition" },
  { id: "picture", label: "Picture it" },
  { id: "brute", label: "Brute force" },
  { id: "optimal", label: "Optimal solution" },
  { id: "wrap", label: "Wrap-up" },
] as const;

export type EditorialLang = "python" | "javascript";

export type EditorialExample = {
  title: string;
  input: string;
  output: string;
  note?: string;
};

export type EditorialCodeLine = {
  code: string;
  note?: string;
};

export type EditorialApproach = {
  id: string;
  badge: string;
  title: string;
  vibe: string;
  whyTry: string;
  steps: string[];
  worksWhen: string;
  breaksWhen: string;
  complexity: string;
  /** Explicit Big-O time for submit UI (preferred over parsing `complexity`). */
  timeComplexity?: string;
  /** Explicit Big-O space for submit UI. */
  spaceComplexity?: string;
  /** Brute: why this dies in an OA / interview (complexity call-out). */
  complexityProblem?: string[];
  /** Optimal: how you walk an interviewer from brute → this fix, step by step. */
  interviewFix?: string[];
  /** Line-by-line walkthroughs for the language toggle */
  code: Record<EditorialLang, EditorialCodeLine[]>;
};

export type EditorialProblem = {
  slug: string;
  title: string;
  companyId: string;
  company: string;
  role: string;
  place: string;
  timeLimit: string;
  maxScore: string;
  difficulty: "Easy" | "Medium" | "Hard";
  tags: string[];
  pattern: string;
  sourceNote: string;
  description: string;
  promise: string;
  background: string[];
  statement: string[];
  plainTalk: string[];
  inputFormat: string[];
  outputFormat: string[];
  constraints: string[];
  examples: EditorialExample[];
  intuition: string[];
  pictureCaption: string;
  approaches: EditorialApproach[];
  /** JS entry for the in-browser judge */
  entryFn: string;
  /** Python entry (snake_case) for the Pyodide judge */
  entryFnPy: string;
  /** Display names for test-case args */
  paramNames: string[];
  /** JavaScript starter */
  starterCode: string;
  /** Python starter */
  starterCodePy: string;
  testCases: SolveTestCase[];
  /** Optional — solve tab falls back to empty when omitted. */
  hints?: string[];
  pitfalls: string[];
  checklist: string[];
  /** Optional whiteboard key — omitted packs show the default board. */
  diagram?:
    | "path-dsu"
    | "xor-trie"
    | "string-swap"
    | "gcd-partition"
    | "special-subseq"
    | "network-recovery"
    | "high-load-window"
    | "gross-value"
    | "amazon-memory"
    | "amazon-parcels"
    | "amazon-boxes"
    | "amazon-winners"
    | "amazon-power"
    | "amazon-rewards"
    | "amazon-lag"
    | "amazon-mex"
    | "extremum-subarray"
    | "knapsack-mitm"
    | "layer-breach"
    | "google-binary-root"
    | "google-bw-root"
    | "google-rbw-root"
    | "ms-dollar-sep"
    | "ms-same-sum";
  /** Optional OA sitting label shown in hero / sheet (e.g. IIT BBS 2025). */
  sittingLabel?: string;
  /** YouTube video id for the hero player. Plays count as YouTube views. */
  youtubeId?: string;
};

const PATH_BRUTE_PY: EditorialCodeLine[] = [
  { code: "from collections import defaultdict, deque", note: "BFS needs a queue." },
  { code: "" },
  { code: "def existence_of_path(n, edges, queries):", note: "Brute: rebuild + search for every query." },
  { code: "    ans = []" },
  { code: "    for x, y, W in queries:" },
  { code: "        g = defaultdict(list)", note: "Fresh graph with only cheap roads." },
  { code: "        for u, v, w in edges:" },
  { code: "            if w <= W:" },
  { code: "                g[u].append(v)" },
  { code: "                g[v].append(u)" },
  { code: "        seen = {x}" },
  { code: "        q = deque([x])" },
  { code: "        ok = False" },
  { code: "        while q:" },
  { code: "            cur = q.popleft()" },
  { code: "            if cur == y:", note: "Found a path under this W." },
  { code: "                ok = True" },
  { code: "                break" },
  { code: "            for nxt in g[cur]:" },
  { code: "                if nxt not in seen:" },
  { code: "                    seen.add(nxt)" },
  { code: "                    q.append(nxt)" },
  { code: "        ans.append(1 if ok else 0)" },
  { code: "    return ans", note: "Correct on small tests — TLE at 1e5." },
];

const PATH_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function existenceOfPath(n, edges, queries) {", note: "Brute: rebuild + BFS for every query." },
  { code: "  const ans = [];" },
  { code: "  for (const [x, y, W] of queries) {" },
  { code: "    const g = Array.from({ length: n + 1 }, () => []);", note: "1-indexed adjacency." },
  { code: "    for (const [u, v, w] of edges) {" },
  { code: "      if (w <= W) { g[u].push(v); g[v].push(u); }" },
  { code: "    }" },
  { code: "    const seen = new Set([x]);" },
  { code: "    const q = [x];" },
  { code: "    let ok = false;" },
  { code: "    while (q.length) {" },
  { code: "      const cur = q.shift();" },
  { code: "      if (cur === y) { ok = true; break; }", note: "Reached target." },
  { code: "      for (const nxt of g[cur]) {" },
  { code: "        if (!seen.has(nxt)) { seen.add(nxt); q.push(nxt); }" },
  { code: "      }" },
  { code: "    }" },
  { code: "    ans.push(ok ? 1 : 0);" },
  { code: "  }" },
  { code: "  return ans;", note: "Fine for demos — dies on OA limits." },
  { code: "}" },
];

const PATH_OPT_PY: EditorialCodeLine[] = [
  { code: "def existence_of_path(n, edges, queries):", note: "n = cities. edges = (u, v, w). queries = (x, y, W)." },
  { code: "    parent = list(range(n + 1))", note: "1-indexed DSU parents." },
  { code: "" },
  { code: "    def find(a):", note: "Path-compressed find." },
  { code: "        while parent[a] != a:" },
  { code: "            parent[a] = parent[parent[a]]" },
  { code: "            a = parent[a]" },
  { code: "        return a" },
  { code: "" },
  { code: "    def union(a, b):", note: "Link two components." },
  { code: "        ra, rb = find(a), find(b)" },
  { code: "        if ra != rb:" },
  { code: "            parent[rb] = ra" },
  { code: "" },
  { code: "    order = sorted(range(len(queries)), key=lambda i: queries[i][2])", note: "Offline: sort by W, keep indices." },
  { code: "    edges = sorted(edges, key=lambda e: e[2])", note: "Light edges first." },
  { code: "    ans = [0] * len(queries)" },
  { code: "    j = 0", note: "Pointer into sorted edges." },
  { code: "    for qi in order:" },
  { code: "        x, y, W = queries[qi]" },
  { code: "        while j < len(edges) and edges[j][2] <= W:", note: "Activate newly legal roads." },
  { code: "            u, v, _ = edges[j]" },
  { code: "            union(u, v)" },
  { code: "            j += 1" },
  { code: "        ans[qi] = 1 if find(x) == find(y) else 0", note: "Write back to original order." },
  { code: "    return ans" },
];

const PATH_OPT_JS: EditorialCodeLine[] = [
  { code: "function existenceOfPath(n, edges, queries) {", note: "Optimal: offline DSU by W." },
  { code: "  const parent = Array.from({ length: n + 1 }, (_, i) => i);" },
  { code: "" },
  { code: "  function find(a) {", note: "Path compression." },
  { code: "    while (parent[a] !== a) {" },
  { code: "      parent[a] = parent[parent[a]];" },
  { code: "      a = parent[a];" },
  { code: "    }" },
  { code: "    return a;" },
  { code: "  }" },
  { code: "" },
  { code: "  function union(a, b) {" },
  { code: "    const ra = find(a), rb = find(b);" },
  { code: "    if (ra !== rb) parent[rb] = ra;" },
  { code: "  }" },
  { code: "" },
  { code: "  const order = [...queries.keys()].sort((i, j) => queries[i][2] - queries[j][2]);", note: "Sort query indices by W." },
  { code: "  const sorted = [...edges].sort((a, b) => a[2] - b[2]);" },
  { code: "  const ans = Array(queries.length).fill(0);" },
  { code: "  let j = 0;" },
  { code: "  for (const qi of order) {" },
  { code: "    const [x, y, W] = queries[qi];" },
  { code: "    while (j < sorted.length && sorted[j][2] <= W) {", note: "Union every edge ≤ W." },
  { code: "      union(sorted[j][0], sorted[j][1]);" },
  { code: "      j++;" },
  { code: "    }" },
  { code: "    ans[qi] = find(x) === find(y) ? 1 : 0;" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

const XOR_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def maximum_xor_value(arr, queries):", note: "Brute: scan the array for every query." },
  { code: "    ans = []" },
  { code: "    for x, m in queries:" },
  { code: "        best, best_xor = -1, -1" },
  { code: "        for v in arr:" },
  { code: "            if v <= m and (x ^ v) > best_xor:", note: "Track the value that maximizes XOR." },
  { code: "                best, best_xor = v, x ^ v" },
  { code: "        ans.append(best)", note: "best stays -1 if nothing ≤ m." },
  { code: "    return ans" },
];

const XOR_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function maximumXorValue(arr, queries) {", note: "Brute: nested scan." },
  { code: "  const ans = [];" },
  { code: "  for (const [x, m] of queries) {" },
  { code: "    let best = -1, bestXor = -1;" },
  { code: "    for (const v of arr) {" },
  { code: "      if (v <= m && (x ^ v) > bestXor) {", note: "Keep the winning array value." },
  { code: "        best = v; bestXor = x ^ v;" },
  { code: "      }" },
  { code: "    }" },
  { code: "    ans.push(best);" },
  { code: "  }" },
  { code: "  return ans;", note: "O(N·q) — TLE at 1e5." },
  { code: "}" },
];

const XOR_OPT_PY: EditorialCodeLine[] = [
  { code: "class BitTrie:", note: "Binary trie over bits 30…0." },
  { code: "    def __init__(self):" },
  { code: "        self.child = {}" },
  { code: "        self.val = None", note: "Leaf stores the inserted integer." },
  { code: "" },
  { code: "    def insert(self, num):" },
  { code: "        node = self" },
  { code: "        for b in range(30, -1, -1):", note: "MSB first." },
  { code: "            bit = (num >> b) & 1" },
  { code: "            if bit not in node.child:" },
  { code: "                node.child[bit] = BitTrie()" },
  { code: "            node = node.child[bit]" },
  { code: "        node.val = num" },
  { code: "" },
  { code: "    def max_xor_value(self, x):" },
  { code: "        if not self.child:", note: "Empty → -1." },
  { code: "            return -1" },
  { code: "        node = self" },
  { code: "        for b in range(30, -1, -1):" },
  { code: "            prefer = 1 - ((x >> b) & 1)", note: "Opposite bit maximizes XOR." },
  { code: "            bit = prefer if prefer in node.child else 1 - prefer" },
  { code: "            node = node.child[bit]" },
  { code: "        return node.val if node.val is not None else -1" },
  { code: "" },
  { code: "def maximum_xor_value(arr, queries):" },
  { code: "    order = sorted(range(len(queries)), key=lambda i: queries[i][1])", note: "Sort by m." },
  { code: "    vals = sorted(arr)" },
  { code: "    trie = BitTrie()" },
  { code: "    ans = [-1] * len(queries)" },
  { code: "    j = 0" },
  { code: "    for qi in order:" },
  { code: "        x, m = queries[qi]" },
  { code: "        while j < len(vals) and vals[j] <= m:", note: "Grow eligible set." },
  { code: "            trie.insert(vals[j])" },
  { code: "            j += 1" },
  { code: "        ans[qi] = trie.max_xor_value(x)" },
  { code: "    return ans" },
];

const XOR_OPT_JS: EditorialCodeLine[] = [
  { code: "class BitTrie {", note: "Binary trie, MSB → LSB." },
  { code: "  constructor() { this.child = {}; this.val = null; }" },
  { code: "" },
  { code: "  insert(num) {" },
  { code: "    let node = this;" },
  { code: "    for (let b = 30; b >= 0; b--) {", note: "High bits first." },
  { code: "      const bit = (num >> b) & 1;" },
  { code: "      if (!node.child[bit]) node.child[bit] = new BitTrie();" },
  { code: "      node = node.child[bit];" },
  { code: "    }" },
  { code: "    node.val = num;", note: "Store the real array value." },
  { code: "  }" },
  { code: "" },
  { code: "  maxXorValue(x) {" },
  { code: "    if (!Object.keys(this.child).length) return -1;", note: "Nothing inserted." },
  { code: "    let node = this;" },
  { code: "    for (let b = 30; b >= 0; b--) {" },
  { code: "      const prefer = 1 - ((x >> b) & 1);", note: "Prefer opposite bit of x." },
  { code: "      const bit = node.child[prefer] ? prefer : 1 - prefer;" },
  { code: "      node = node.child[bit];" },
  { code: "    }" },
  { code: "    return node.val ?? -1;" },
  { code: "  }" },
  { code: "}" },
  { code: "" },
  { code: "function maximumXorValue(arr, queries) {" },
  { code: "  const order = [...queries.keys()].sort((i, j) => queries[i][1] - queries[j][1]);" },
  { code: "  const vals = [...arr].sort((a, b) => a - b);" },
  { code: "  const trie = new BitTrie();" },
  { code: "  const ans = Array(queries.length).fill(-1);" },
  { code: "  let j = 0;" },
  { code: "  for (const qi of order) {" },
  { code: "    const [x, m] = queries[qi];" },
  { code: "    while (j < vals.length && vals[j] <= m) {", note: "Offline inserts only." },
  { code: "      trie.insert(vals[j++]);" },
  { code: "    }" },
  { code: "    ans[qi] = trie.maxXorValue(x);" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

export const EDITORIAL_PROBLEMS: EditorialProblem[] = [
  {
    slug: "existence-of-a-path",
    title: "Existence of a Path",
    companyId: "google",
    company: "Google",
    role: "SWE Intern",
    place: "India",
    timeLimit: "60 minutes (shared OA)",
    maxScore: "30 / 60 points",
    difficulty: "Hard",
    tags: ["Graph", "DSU", "Offline Queries", "Sorting"],
    pattern: "Offline queries + DSU by edge weight",
    sourceNote:
      "Seeded from a Google Intern OA (India) discuss write-up — original practice framing for Loop.",
    description:
      "Answer path queries on a weighted undirected graph: for each query, decide if x and y are connected using only edges of weight ≤ W.",
    promise: "We will go slow: what the ask is, a picture, brute force, then the OA-ready optimal.",
    background: [
      "Google (and lots of product companies) love graph questions that look friendly in the sample and angry at 1e5.",
      "This one is a classic “can I reach you if I’m only allowed to use cheap roads?” puzzle. In an OA you get two problems in about an hour — so the win is recognizing the pattern fast, not inventing a brand-new data structure from scratch.",
      "If you already know Disjoint Set Union (Union-Find) and the idea of answering queries offline (sort first, answer later), you are halfway there. If not, that is okay — we build it in plain words below.",
    ],
    statement: [
      "You are given a weighted undirected graph with N nodes and M edges. Every edge has a weight.",
      "Then you get Q queries. Each query is three numbers: x, y, and W.",
      "For that query, ask: is there a path from x to y where every edge on the path has weight at most W? If yes, print 1. If no, print 0.",
    ],
    plainTalk: [
      "Imagine cities and roads. Each road has a toll (the weight).",
      "A query says: “I refuse to pay more than W on any single road. Can I still go from city x to city y?”",
      "You may use many roads, but none of them can be heavier than W.",
    ],
    inputFormat: [
      "First line: T — number of test cases.",
      "For each test: one line with N M Q.",
      "Then M lines: u v w (undirected edge).",
      "Then Q lines: x y W (one query each).",
    ],
    outputFormat: [
      "For each test case, print Q lines — 1 or 0 for each query, in the same order as input.",
    ],
    constraints: [
      "1 ≤ T ≤ 5",
      "1 ≤ N, Q, M ≤ 10⁵",
      "1 ≤ w, W ≤ 10⁵",
      "1 ≤ x, y ≤ N",
    ],
    examples: [
      {
        title: "Tiny sample",
        input: "N=4 M=3 Q=2\nedges: (1 2 3), (2 3 5), (3 4 2)\nqueries: (1 3 5), (1 4 2)",
        output: "1\n0",
        note: "With budget 5, 1 can walk 1→2→3. With budget 2, 1 cannot reach 4.",
      },
    ],
    intuition: [
      "Bigger W means more roads are allowed. So connectivity never shrinks as W grows — it only stays the same or gets better.",
      "That one sentence is the whole cheat code. Because W only grows in usefulness, we can sort queries from small W to large W and keep adding roads. We never need to remove a road.",
      "Adding roads and asking “are these two cities connected?” is exactly what Union-Find (DSU) is built for.",
    ],
    pictureCaption:
      "Same tiny graph as the sample. Watch which roads turn “on” as W increases.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "For each query, build a graph and search",
        vibe: "Easy to think. Too slow for the real limits.",
        whyTry:
          "This is what your brain does first: “For this W, throw away heavy edges, then BFS from x and see if I hit y.”",
        steps: [
          "Read one query (x, y, W).",
          "Keep only edges with weight ≤ W.",
          "Run BFS or DFS from x.",
          "If you reach y, answer 1, else 0.",
          "Repeat for every query.",
        ],
        worksWhen: "N and Q are tiny — classroom demos, hand-drawn graphs.",
        breaksWhen:
          "N, M, Q are all up to 1e5. Doing a full search per query is roughly Q · (N + M). That times out hard in an OA.",
        complexity: "About O(Q · (N + M)) time · O(N + M) space — not acceptable here.",
        timeComplexity: "O(Q · (N + M))",
        spaceComplexity: "O(N + M)",
        complexityProblem: [
          "Constraints hit 1e5 on N, M, and Q. One BFS per query is about Q · (N + M) ≈ 10¹⁰ work.",
          "Even building a fresh adjacency list each time wastes memory and constants — samples pass, max tests TLE.",
          "In interview, say this out loud: “Correct, but too slow — we need to reuse work across queries.”",
        ],
        code: { python: PATH_BRUTE_PY, javascript: PATH_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Sort queries, grow a DSU once",
        vibe: "One pass. Feels like magic the first time you see it.",
        whyTry:
          "Because allowed roads only increase with W, we process queries offline from small W to large W. Before each answer, we union every newly allowed edge into a DSU. Same component ⇒ 1.",
        steps: [
          "Tag every query with its original index (so we can print answers in input order later).",
          "Sort queries by W ascending. Sort edges by weight ascending.",
          "Start a DSU where every node is alone.",
          "Walk queries in sorted order. While the next edge weight ≤ current W, union its two ends.",
          "Then check find(x) == find(y). Store 1 or 0 at the original index.",
          "After all queries, print the answer array in order.",
        ],
        worksWhen: "Exactly this problem shape: undirected graph + “max edge on path ≤ W” connectivity.",
        breaksWhen:
          "If queries asked you to delete edges or use directed edges with weird rules — offline DSU growth would not be enough by itself.",
        complexity:
          "O((M + Q) log(M + Q) + (M + Q)·α(N)) time · O(N) space — sort once, then almost-constant DSU ops.",
        timeComplexity: "O((M + Q) log(M + Q) + (M + Q)·α(N))",
        spaceComplexity: "O(N)",
        interviewFix: [
          "1 · Name the bottleneck: “BFS per query is Q·(N+M). Constraints kill it.”",
          "2 · Spot the mono trick: “Larger W only adds edges — never removes. So sort queries by W.”",
          "3 · Pick the tool: “Connectivity with only unions → Disjoint Set Union.”",
          "4 · Two pointers: “As W grows, union every new edge ≤ W, then find(x)==find(y).”",
          "5 · Close the loop: “Store answers by original index so output order matches input.”",
        ],
        code: { python: PATH_OPT_PY, javascript: PATH_OPT_JS },
      },
    ],
    entryFn: "existenceOfPath",
    entryFnPy: "existence_of_path",
    paramNames: ["n", "edges", "queries"],
    starterCode: `/**
 * Judge calls this function with each testcase and checks the return value.
 * console.log is ok for debug (shows under Stdout) — it does not grade prints.
 * @param {number} n
 * @param {number[][]} edges - [u, v, w]
 * @param {number[][]} queries - [x, y, W]
 * @return {number[]} 0/1 per query, input order
 */
function existenceOfPath(n, edges, queries) {
  // Write your code here, then return the answer array
}
`,
    starterCodePy: `def existence_of_path(n, edges, queries):
    """Judge calls this with each testcase and checks the return value.
    print() is fine for debug (Stdout) — grading uses return, not prints.
    """
    # Write your code here, then return the answer list
    pass
`,
    testCases: [
      {
        id: "ex1",
        label: "Case 1",
        args: [
          4,
          [
            [1, 2, 3],
            [2, 3, 5],
            [3, 4, 2],
          ],
          [
            [1, 3, 5],
            [1, 4, 2],
          ],
        ],
        expected: [1, 0],
      },
      {
        id: "ex2",
        label: "Case 2",
        args: [
          2,
          [[1, 2, 10]],
          [
            [1, 2, 10],
            [1, 2, 9],
          ],
        ],
        expected: [1, 0],
      },
      {
        id: "hid1",
        label: "Case 3",
        hidden: true,
        args: [
          3,
          [
            [1, 2, 1],
            [2, 3, 1],
          ],
          [
            [1, 3, 1],
            [1, 1, 0],
          ],
        ],
        expected: [1, 1],
      },
      {
        id: "hid2",
        label: "Case 4",
        hidden: true,
        args: [
          4,
          [
            [1, 2, 5],
            [2, 3, 5],
            [3, 4, 5],
          ],
          [
            [1, 4, 4],
            [1, 4, 5],
          ],
        ],
        expected: [0, 1],
      },
      {
        id: "hid3",
        label: "Case 5",
        hidden: true,
        args: [1, [], [[1, 1, 0]]],
        expected: [1],
      },
    ],
    hints: [
      "Connectivity only improves as W grows — sort queries by W and add edges once.",
      "Union-Find answers “same component?” after you have united every edge with weight ≤ current W.",
    ],
    pitfalls: [
      "Printing answers in sorted-by-W order instead of input order.",
      "Forgetting nodes are 1-based when you size the parent array.",
      "Shipping the BFS-per-query idea after the sample passes — max tests will TLE.",
      "Treating edges as directed. They are undirected.",
    ],
    checklist: [
      "Did I store original query indices before sorting?",
      "Did I sort edges by weight and only move the pointer forward?",
      "Do I answer x == y as connected (always 1)?",
      "Do I reset DSU for every test case when T > 1?",
    ],
    diagram: "path-dsu",
  },
  {
    slug: "maximum-xor-value",
    title: "The Maximum XOR Value",
    companyId: "google",
    company: "Google",
    role: "SWE Intern",
    place: "India",
    timeLimit: "60 minutes (shared OA)",
    maxScore: "30 / 60 points",
    difficulty: "Hard",
    tags: ["Trie", "Bit Manipulation", "Offline Queries"],
    pattern: "Offline queries + binary trie",
    sourceNote:
      "Seeded from a Google Intern OA (India) discuss write-up — original practice framing for Loop.",
    description:
      "For each query (x, m), find an array value ≤ m that maximizes x XOR that value, or -1 if none exists.",
    promise: "Same teaching shape every time: story → ask → picture → brute → optimal → wrap-up.",
    background: [
      "Bit tricks show up a lot in Google-style OAs because they reward clean thinking under a clock.",
      "XOR looks scary until you remember one kid rule: XOR likes opposite bits. To make x ⊕ v big, you want v to disagree with x on the high bits first.",
      "The second twist here is a filter: v must be ≤ m. That filter is why we go offline again — sort by m, insert numbers into a bit trie as they become legal.",
    ],
    statement: [
      "You get an array of N integers.",
      "Then Q queries. Each query has x and m.",
      "Among all array values that are ≤ m, pick the one that maximizes (x XOR that value). Print that array value. If nothing is ≤ m, print -1.",
    ],
    plainTalk: [
      "You are not asked for the XOR number itself. You must return the array element that wins.",
      "Think: “Who in my list is cheap enough (≤ m) and looks most different from x in binary?”",
    ],
    inputFormat: [
      "First line: T.",
      "For each test: N; then N array numbers; then q; then q lines of x m.",
    ],
    outputFormat: [
      "For each test, print q lines — the chosen array value, or -1.",
    ],
    constraints: [
      "1 ≤ T ≤ 5",
      "1 ≤ N, q ≤ 10⁵",
      "0 ≤ arri, x, m ≤ 10⁹",
    ],
    examples: [
      {
        title: "Tiny sample",
        input: "arr = [1, 2, 5, 8]\nquery: x=3 m=6",
        output: "5",
        note: "Numbers ≤ 6 are 1, 2, 5. 3⊕5 = 6 beats the others, so answer 5.",
      },
    ],
    intuition: [
      "To maximize XOR, walk bit by bit from the left (most significant bit). At every bit of x, prefer the opposite bit if that branch exists.",
      "A binary trie stores numbers as paths of 0/1. That walk becomes a short trip down the trie.",
      "The ≤ m rule grows as m grows. So sort queries by m, insert eligible numbers once, never delete.",
    ],
    pictureCaption: "Numbers go into a bit trie. For x=3 we prefer opposite bits and land on 5.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Scan the array for every query",
        vibe: "Correct. Painfully slow.",
        whyTry: "For each query, look at every arri ≤ m and keep the best XOR partner.",
        steps: [
          "For each query (x, m), set best = -1 and bestXor = -1.",
          "Loop i over the array.",
          "If arri ≤ m and x⊕arri is better, remember arri.",
          "Print the remembered value (or -1).",
        ],
        worksWhen: "N and q are small.",
        breaksWhen: "Both are 1e5 — that is up to 10^10 operations. Instant TLE.",
        complexity: "O(N · q) time.",
        complexityProblem: [
          "N and q both hit 1e5 → scanning the array per query is up to ~10¹⁰ ops. Instant TLE.",
          "The ≤ m filter tempts you to re-scan every time, but m only gets larger if we sort queries — so re-scanning is waste.",
          "In interview: “Brute is right. Complexity is wrong. We need O(log) per query after prep.”",
        ],
        code: { python: XOR_BRUTE_PY, javascript: XOR_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Offline insert into a bit trie",
        vibe: "Same offline habit as the graph problem — different tool.",
        whyTry:
          "Sort queries by m. Insert array values into a 31-bit trie as soon as they are ≤ m. Then answer max-XOR in about 30 steps.",
        steps: [
          "Index queries, sort by m. Sort a copy of the array.",
          "Keep a pointer into the sorted array and an empty bit trie.",
          "For each query in sorted order: insert every new value ≤ m.",
          "If the trie is empty, answer -1.",
          "Else walk opposite bits of x, read the leaf value, store it at the original index.",
        ],
        worksWhen: "Max XOR under an upper bound that only increases across offline queries.",
        breaksWhen:
          "If m bounced up and down and you needed deletions — you would need a harder structure. Here m is sorted, so inserts are enough.",
        complexity: "O((N + Q) · 31) after sorting — fine for 1e5.",
        interviewFix: [
          "1 · Name the bottleneck: “N·q scan dies at 1e5.”",
          "2 · Mono filter: “Sort queries by m — eligible values only grow.”",
          "3 · Pick the tool: “Max XOR with a fixed x → binary trie, MSB first.”",
          "4 · Offline insert: “Push arr values ≤ m into the trie, never delete.”",
          "5 · Return arri, not x⊕arri — and restore original query order.",
        ],
        code: { python: XOR_OPT_PY, javascript: XOR_OPT_JS },
      },
    ],
    entryFn: "maximumXorValue",
    entryFnPy: "maximum_xor_value",
    paramNames: ["arr", "queries"],
    starterCode: `/**
 * Judge calls this function with each testcase and checks the return value.
 * console.log is ok for debug (shows under Stdout) — it does not grade prints.
 * @param {number[]} arr
 * @param {number[][]} queries - [x, m]
 * @return {number[]} best arr[i] ≤ m maximizing x⊕arr[i], or -1
 */
function maximumXorValue(arr, queries) {
  // Write your code here, then return the answer array
}
`,
    starterCodePy: `def maximum_xor_value(arr, queries):
    """Judge calls this with each testcase and checks the return value.
    print() is fine for debug (Stdout) — grading uses return, not prints.
    """
    # Write your code here, then return the answer list
    pass
`,
    testCases: [
      {
        id: "ex1",
        label: "Case 1",
        args: [[1, 2, 5, 8], [[3, 6]]],
        expected: [5],
      },
      {
        id: "ex2",
        label: "Case 2",
        args: [
          [1, 2, 5, 8],
          [
            [3, 6],
            [8, 0],
          ],
        ],
        expected: [5, -1],
      },
      {
        id: "hid1",
        label: "Case 3",
        hidden: true,
        args: [[0, 1, 2], [[0, 2]]],
        expected: [2],
      },
      {
        id: "hid2",
        label: "Case 4",
        hidden: true,
        args: [
          [7, 3, 1],
          [
            [0, 7],
            [7, 2],
          ],
        ],
        expected: [7, 1],
      },
      {
        id: "hid3",
        label: "Case 5",
        hidden: true,
        args: [[4, 4, 4], [[4, 3]]],
        expected: [-1],
      },
    ],
    hints: [
      "To maximize XOR, prefer the opposite bit of x from MSB → LSB — a binary trie makes that walk O(31).",
      "Sort queries by m and only insert array values once they become ≤ m (offline inserts, no deletes).",
    ],
    pitfalls: [
      "Returning x⊕arri instead of arri.",
      "Forgetting -1 when nothing is ≤ m.",
      "Building an online trie with deletions when offline inserts are enough.",
    ],
    checklist: [
      "Sort queries by m with original indices.",
      "Insert only values ≤ current m.",
      "Walk MSB→LSB preferring opposite bits.",
      "Return the stored array value.",
    ],
    diagram: "xor-trie",
  },
  ...IITBBS_2025_PROBLEMS,
  ...IBM_2025_PROBLEMS,
  ...ADOBE_PROBLEMS,
  ...AMAZON_OA_PROBLEMS,
  ...AMAZON_MEX_PROBLEMS,
  ...MEESHO_IITKGP_PROBLEMS,
  ...MEESHO_EXTRA_PROBLEMS,
  ...GOOGLE_INTERVIEW_PROBLEMS,
  ...MICROSOFT_IIITH_PROBLEMS,
  ...FLIPKART_PROBLEMS,
  ...DESHAW_PROBLEMS,
  ...UBER_PROBLEMS,
  ...META_PROBLEMS,
  ...MEDIANET_PROBLEMS,
  ...ACCENTURE_PROBLEMS,
  ...GREYORANGE_PROBLEMS,
  ...TOWERRESEARCH_PROBLEMS,
  ...RAZORPAY_PROBLEMS,
  ...PHONEPE_PROBLEMS,
  ...buildOaBankEditorials(),
];

export function editorialBySlug(slug: string): EditorialProblem | undefined {
  return EDITORIAL_PROBLEMS.find((p) => p.slug === slug);
}

export function editorialSlugs(): string[] {
  return EDITORIAL_PROBLEMS.map((p) => p.slug);
}

export function editorialBreadcrumb(problem: EditorialProblem) {
  return [
    { name: "Home", path: "/" },
    { name: "Loop", path: "/loop" },
    { name: problem.title, path: edutorialPath(problem.slug) },
  ];
}
