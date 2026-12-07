/** Google 1st Interview Round — root a deg-≤3 tree as a binary tree (+ color follow-ups). */

import type {
  EditorialCodeLine,
  EditorialProblem,
} from "@/lib/developer-pro/editorials";

const SITTING = "Google · 1st Interview Round";
const FORMAT =
  "One undirected tree (acyclic, connected) with maximum degree ≤ 3. Root it as a binary tree; follow-ups add level-color constraints. Deterministic answers return the smallest valid root index, or -1.";

/* ─── Shared helpers in code walkthroughs ─── */

const Q1_BRUTE_PY: EditorialCodeLine[] = [
  { code: "from collections import deque" },
  { code: "" },
  { code: "def is_binary_rooted(n, adj, root):", note: "BFS rooting: every node ≤ 2 children." },
  { code: "    parent = [-1] * n" },
  { code: "    parent[root] = root" },
  { code: "    q = deque([root])" },
  { code: "    while q:" },
  { code: "        u = q.popleft()" },
  { code: "        kids = 0" },
  { code: "        for v in adj[u]:" },
  { code: "            if v == parent[u]: continue" },
  { code: "            kids += 1" },
  { code: "            parent[v] = u" },
  { code: "            q.append(v)" },
  { code: "        if kids > 2: return False" },
  { code: "    return all(p != -1 for p in parent)", note: "Must be connected." },
  { code: "" },
  { code: "def find_binary_root(n, adj):", note: "Try every candidate root." },
  { code: "    for r in range(n):" },
  { code: "        if is_binary_rooted(n, adj, r):" },
  { code: "            return r" },
  { code: "    return -1" },
];

const Q1_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function isBinaryRooted(n, adj, root) {" },
  { code: "  const parent = Array(n).fill(-1); parent[root] = root;" },
  { code: "  const q = [root];" },
  { code: "  for (let qi = 0; qi < q.length; qi++) {" },
  { code: "    const u = q[qi]; let kids = 0;" },
  { code: "    for (const v of adj[u]) {" },
  { code: "      if (v === parent[u]) continue;" },
  { code: "      kids++; parent[v] = u; q.push(v);" },
  { code: "    }" },
  { code: "    if (kids > 2) return false;" },
  { code: "  }" },
  { code: "  return parent.every((p) => p !== -1);" },
  { code: "}" },
  { code: "" },
  { code: "function findBinaryRoot(n, adj) {" },
  { code: "  for (let r = 0; r < n; r++) if (isBinaryRooted(n, adj, r)) return r;" },
  { code: "  return -1;" },
  { code: "}" },
];

const Q1_OPT_PY: EditorialCodeLine[] = [
  { code: "def find_binary_root(n, adj):", note: "Root has only children — needs deg(root) ≤ 2." },
  { code: "    # Non-roots: ≤ 2 children + 1 parent ⇒ deg ≤ 3 (given)." },
  { code: "    for r in range(n):" },
  { code: "        if len(adj[r]) <= 2:" },
  { code: "            return r", note: "Smallest index among valid roots." },
  { code: "    return -1", note: "Impossible on a tree with the degree bound — leaves always exist." },
];

const Q1_OPT_JS: EditorialCodeLine[] = [
  { code: "function findBinaryRoot(n, adj) {" },
  { code: "  for (let r = 0; r < n; r++) if (adj[r].length <= 2) return r;" },
  { code: "  return -1;" },
  { code: "}" },
];

const Q2_BRUTE_PY: EditorialCodeLine[] = [
  { code: "from collections import deque" },
  { code: "" },
  { code: "def ok_alt_bw(n, adj, colors, root):", note: "BFS: level parity must match colors." },
  { code: "    if len(adj[root]) > 2: return False" },
  { code: "    dist = [-1] * n; dist[root] = 0" },
  { code: "    q = deque([root])" },
  { code: "    while q:" },
  { code: "        u = q.popleft()" },
  { code: "        for v in adj[u]:" },
  { code: "            if dist[v] == -1:" },
  { code: "                dist[v] = dist[u] + 1" },
  { code: "                if colors[v] == colors[u]: return False", note: "Adjacent same color ⇒ not alternating." },
  { code: "                q.append(v)" },
  { code: "            elif abs(dist[v] - dist[u]) == 1 and colors[v] == colors[u]:" },
  { code: "                return False" },
  { code: "    return all(d != -1 for d in dist) and all(" },
  { code: "        colors[i] == colors[root] if dist[i] % 2 == 0 else colors[i] != colors[root]" },
  { code: "        for i in range(n))" },
  { code: "" },
  { code: "def find_alternating_bw_root(n, adj, colors):" },
  { code: "    for r in range(n):" },
  { code: "        if ok_alt_bw(n, adj, colors, r): return r" },
  { code: "    return -1" },
];

const Q2_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function okAltBw(n, adj, colors, root) {" },
  { code: "  if (adj[root].length > 2) return false;" },
  { code: "  const dist = Array(n).fill(-1); dist[root] = 0;" },
  { code: "  const q = [root];" },
  { code: "  for (let qi = 0; qi < q.length; qi++) {" },
  { code: "    const u = q[qi];" },
  { code: "    for (const v of adj[u]) if (dist[v] === -1) {" },
  { code: "      dist[v] = dist[u] + 1;" },
  { code: "      if (colors[v] === colors[u]) return false;" },
  { code: "      q.push(v);" },
  { code: "    }" },
  { code: "  }" },
  { code: "  if (dist.some((d) => d === -1)) return false;" },
  { code: "  return dist.every((d, i) => (d % 2 === 0) === (colors[i] === colors[root]));" },
  { code: "}" },
  { code: "" },
  { code: "function findAlternatingBwRoot(n, adj, colors) {" },
  { code: "  for (let r = 0; r < n; r++) if (okAltBw(n, adj, colors, r)) return r;" },
  { code: "  return -1;" },
  { code: "}" },
];

const Q2_OPT_PY: EditorialCodeLine[] = [
  { code: "def find_alternating_bw_root(n, adj, colors):", note: "Proper 2-coloring ⇔ some (any) binary root works." },
  { code: "    for u in range(n):", note: "Tree bipartition is unique — colors must match it." },
  { code: "        for v in adj[u]:" },
  { code: "            if u < v and colors[u] == colors[v]:" },
  { code: "                return -1" },
  { code: "    for r in range(n):" },
  { code: "        if len(adj[r]) <= 2:" },
  { code: "            return r" },
  { code: "    return -1" },
];

const Q2_OPT_JS: EditorialCodeLine[] = [
  { code: "function findAlternatingBwRoot(n, adj, colors) {" },
  { code: "  for (let u = 0; u < n; u++) {" },
  { code: "    for (const v of adj[u]) if (u < v && colors[u] === colors[v]) return -1;" },
  { code: "  }" },
  { code: "  for (let r = 0; r < n; r++) if (adj[r].length <= 2) return r;" },
  { code: "  return -1;" },
  { code: "}" },
];

const Q3_BRUTE_PY: EditorialCodeLine[] = [
  { code: "from collections import deque" },
  { code: "" },
  { code: "CYCLE = {'R': 0, 'B': 1, 'W': 2}", note: "Only forward order R→B→W→R (not the reverse)." },
  { code: "INV = ['R', 'B', 'W']" },
  { code: "" },
  { code: "def ok_rbw(n, adj, colors, root):" },
  { code: "    if len(adj[root]) > 2: return False" },
  { code: "    start = CYCLE[colors[root]]" },
  { code: "    dist = [-1] * n; dist[root] = 0" },
  { code: "    q = deque([root])" },
  { code: "    while q:" },
  { code: "        u = q.popleft()" },
  { code: "        if colors[u] != INV[(start + dist[u]) % 3]: return False" },
  { code: "        for v in adj[u]:" },
  { code: "            if dist[v] == -1:" },
  { code: "                dist[v] = dist[u] + 1" },
  { code: "                q.append(v)" },
  { code: "    return all(d != -1 for d in dist)" },
  { code: "" },
  { code: "def find_rbw_root(n, adj, colors):" },
  { code: "    for r in range(n):" },
  { code: "        if ok_rbw(n, adj, colors, r): return r" },
  { code: "    return -1" },
];

const Q3_BRUTE_JS: EditorialCodeLine[] = [
  { code: "const CYCLE = { R: 0, B: 1, W: 2 };" },
  { code: "const INV = ['R', 'B', 'W'];" },
  { code: "" },
  { code: "function okRbw(n, adj, colors, root) {" },
  { code: "  if (adj[root].length > 2) return false;" },
  { code: "  const start = CYCLE[colors[root]];" },
  { code: "  const dist = Array(n).fill(-1); dist[root] = 0;" },
  { code: "  const q = [root];" },
  { code: "  for (let qi = 0; qi < q.length; qi++) {" },
  { code: "    const u = q[qi];" },
  { code: "    if (colors[u] !== INV[(start + dist[u]) % 3]) return false;" },
  { code: "    for (const v of adj[u]) if (dist[v] === -1) { dist[v] = dist[u] + 1; q.push(v); }" },
  { code: "  }" },
  { code: "  return dist.every((d) => d !== -1);" },
  { code: "}" },
  { code: "" },
  { code: "function findRbwRoot(n, adj, colors) {" },
  { code: "  for (let r = 0; r < n; r++) if (okRbw(n, adj, colors, r)) return r;" },
  { code: "  return -1;" },
  { code: "}" },
];

const Q3_OPT_PY: EditorialCodeLine[] = [
  { code: "from collections import deque" },
  { code: "" },
  { code: "CYCLE = {'R': 0, 'B': 1, 'W': 2}" },
  { code: "INV = ['R', 'B', 'W']" },
  { code: "" },
  { code: "def find_rbw_root(n, adj, colors):", note: "Only try binary-valid roots (deg ≤ 2)." },
  { code: "    def ok(root):" },
  { code: "        start = CYCLE[colors[root]]" },
  { code: "        dist = [-1] * n; dist[root] = 0" },
  { code: "        q = deque([root])" },
  { code: "        while q:" },
  { code: "            u = q.popleft()" },
  { code: "            if colors[u] != INV[(start + dist[u]) % 3]: return False" },
  { code: "            for v in adj[u]:" },
  { code: "                if dist[v] == -1:" },
  { code: "                    dist[v] = dist[u] + 1; q.append(v)" },
  { code: "        return all(d != -1 for d in dist)" },
  { code: "    for r in range(n):" },
  { code: "        if len(adj[r]) <= 2 and ok(r):" },
  { code: "            return r" },
  { code: "    return -1" },
];

const Q3_OPT_JS: EditorialCodeLine[] = [
  { code: "function findRbwRoot(n, adj, colors) {" },
  { code: "  const CYCLE = { R: 0, B: 1, W: 2 }, INV = ['R', 'B', 'W'];" },
  { code: "  const ok = (root) => {" },
  { code: "    const start = CYCLE[colors[root]];" },
  { code: "    const dist = Array(n).fill(-1); dist[root] = 0;" },
  { code: "    const q = [root];" },
  { code: "    for (let qi = 0; qi < q.length; qi++) {" },
  { code: "      const u = q[qi];" },
  { code: "      if (colors[u] !== INV[(start + dist[u]) % 3]) return false;" },
  { code: "      for (const v of adj[u]) if (dist[v] === -1) { dist[v] = dist[u] + 1; q.push(v); }" },
  { code: "    }" },
  { code: "    return dist.every((d) => d !== -1);" },
  { code: "  };" },
  { code: "  for (let r = 0; r < n; r++) if (adj[r].length <= 2 && ok(r)) return r;" },
  { code: "  return -1;" },
  { code: "}" },
];

/** Star-like tree used across samples: center 1 connected to 0,2,3. */
const STAR_ADJ = [[1], [0, 2, 3], [1], [1]];

export const GOOGLE_INTERVIEW_PROBLEMS: EditorialProblem[] = [
  {
    slug: "binary-tree-root-from-graph",
    title: "Binary Tree Root from Graph",
    companyId: "google",
    company: "Google",
    role: "SDE · Interview",
    place: "1st Interview Round",
    timeLimit: "Interview (whiteboard / doc)",
    maxScore: "Follow-up chain",
    difficulty: "Medium",
    tags: ["Tree", "Graph", "Binary Tree", "Degree"],
    pattern: "Root with deg ≤ 2",
    sourceNote:
      "Google 1st interview round — undirected acyclic graph, max degree 3, return a root that makes a valid binary tree. Loop returns the smallest valid index.",
    description:
      "Given an undirected tree with max degree ≤ 3, return a vertex that can be the root of a valid binary tree (each node ≤ 2 children).",
    promise: "Interview opener — once you see “root degree ≤ 2”, the rest is one line.",
    background: [
      SITTING,
      FORMAT,
      "Question 1 of 3. Rooting turns one neighbor into a parent; the root has no parent, so all of its neighbors become children.",
    ],
    statement: [
      "You are given an undirected acyclic connected graph (a tree) on n vertices labeled 0..n−1. Every vertex has at most 3 neighbors.",
      "Choose a root so that the rooted tree is a binary tree: every node has at most two children.",
      "Return any valid root. On Loop, return the smallest valid index. If somehow impossible, return -1.",
    ],
    plainTalk: [
      "After rooting, non-roots may keep at most 2 children besides their parent — degree ≤ 3 already guarantees that.",
      "The only constraint is the root: it cannot have 3 neighbors, or it would have 3 children.",
    ],
    inputFormat: [
      "findBinaryRoot(n, adj)",
      "adj — adjacency list of length n (undirected edges listed both ways)",
    ],
    outputFormat: ["Integer root index, or -1."],
    constraints: [
      "1 ≤ n ≤ 10⁵",
      "adj describes a tree (connected, n−1 edges)",
      "deg(v) ≤ 3 for every v",
    ],
    examples: [
      {
        title: "Sample 1",
        input: "n = 4\nadj = [[1], [0,2,3], [1], [1]]",
        output: "0",
        note: "Vertex 1 has degree 3 — cannot be root. Smallest valid root is 0 (leaves 0,2,3 all work).",
      },
      {
        title: "Sample 2",
        input: "n = 3\nadj = [[1], [0,2], [1]]",
        output: "0",
        note: "Path of 3 nodes — every node has deg ≤ 2; smallest is 0.",
      },
      {
        title: "Sample 3",
        input: "n = 1\nadj = [[]]",
        output: "0",
        note: "Single node is a valid binary tree root.",
      },
    ],
    intuition: [
      "Binary rooted tree ⇔ every node has ≤ 2 children.",
      "Only the root’s full degree becomes child-count.",
      "So valid roots are exactly vertices with degree ≤ 2.",
    ],
    pictureCaption: "Degree-3 hub cannot be the root; any leaf can.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Try every root + BFS child counts",
        vibe: "Correct and interview-safe to explain first.",
        whyTry: "For each r, root the tree and reject if any node has > 2 children.",
        steps: [
          "For r in 0..n−1, BFS/DFS from r tracking parents.",
          "Count non-parent neighbors as children; fail if > 2.",
          "Return the first r that works.",
        ],
        worksWhen: "Always (n ≤ 1e5 is O(n²) though).",
        breaksWhen: "Large n — O(n²) BFS-from-each.",
        complexity: "O(n²) time.",
        complexityProblem: [
          "Re-rooting every vertex rescans the tree.",
          "Interview punchline: only deg(root) matters.",
        ],
        code: { python: Q1_BRUTE_PY, javascript: Q1_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Return any vertex with degree ≤ 2",
        vibe: "One pass — what Google wants after the insight.",
        whyTry: "Non-root nodes are fine under deg ≤ 3; filter roots by deg ≤ 2.",
        steps: [
          "Scan vertices in order.",
          "Return the first with len(adj[r]) ≤ 2.",
        ],
        worksWhen: "Trees with max degree ≤ 3.",
        breaksWhen: "If degree could exceed 3 for non-roots — would need the full check.",
        complexity: "O(n) time, O(1) extra.",
        interviewFix: [
          "1 · “Rooted binary ⇒ ≤ 2 children each.”",
          "2 · “Root’s children = all neighbors.”",
          "3 · “So deg(root) ≤ 2.”",
          "4 · “Others: parent + ≤ 2 kids ≤ deg 3.”",
          "5 · Return smallest such vertex.",
        ],
        code: { python: Q1_OPT_PY, javascript: Q1_OPT_JS },
      },
    ],
    entryFn: "findBinaryRoot",
    entryFnPy: "find_binary_root",
    paramNames: ["n", "adj"],
    starterCode: `/**
 * @param {number} n
 * @param {number[][]} adj
 * @return {number} smallest valid binary-tree root, or -1
 */
function findBinaryRoot(n, adj) {
  // Write your code here
}
`,
    starterCodePy: `def find_binary_root(n, adj):
    """Return smallest root that forms a binary tree, or -1."""
    # Write your code here
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: [4, STAR_ADJ], expected: 0 },
      { id: "ex2", label: "Case 2", args: [3, [[1], [0, 2], [1]]], expected: 0 },
      { id: "ex3", label: "Case 3", args: [1, [[]]], expected: 0 },
      { id: "hid1", label: "Case 4", hidden: true, args: [2, [[1], [0]]], expected: 0 },
      {
        id: "hid2",
        label: "Case 5",
        hidden: true,
        args: [5, [[1], [0, 2, 3], [1], [1, 4], [3]]],
        expected: 0,
      },
    ],
    hints: [
      "Only the root feels its full degree as children.",
      "Valid roots ⟺ degree ≤ 2.",
    ],
    pitfalls: [
      "Trying to root at a degree-3 hub.",
      "Thinking every leaf-only answer is required — any deg ≤ 2 works.",
    ],
    checklist: [
      "Star sample → 0?",
      "O(n) degree scan?",
      "Single node → 0?",
    ],
    diagram: "google-binary-root",
    sittingLabel: SITTING,
  },
  {
    slug: "alternating-bw-binary-root",
    title: "Alternating B/W Binary Root",
    companyId: "google",
    company: "Google",
    role: "SDE · Interview",
    place: "1st Interview Round",
    timeLimit: "Interview follow-up",
    maxScore: "Follow-up of Q1",
    difficulty: "Medium",
    tags: ["Tree", "Bipartite", "BFS", "Coloring"],
    pattern: "Proper 2-color + deg ≤ 2",
    sourceNote:
      "Google 1st interview follow-up — same tree, vertices colored black/white; levels must alternate BWBW… or WBWB…. Return smallest valid root or -1.",
    description:
      "Same degree-≤3 tree plus a B/W coloring. Return a binary-tree root whose levels alternate colors, or -1.",
    promise: "Follow-up 1 — alternating levels ↔ the coloring is a proper 2-coloring of the tree.",
    background: [
      SITTING,
      FORMAT,
      "Question 2 of 3 (follow-up of Q1). Allowed level patterns: B−W−B−W−… or W−B−W−B−….",
    ],
    statement: [
      "Input: n, adjacency list adj, and colors where colors[i] is 'B' or 'W'.",
      "Return a root of a valid binary tree (as in Q1) such that nodes at equal depth share a color and adjacent depths differ.",
      "If no such root exists, return -1. Loop returns the smallest valid index when several exist.",
    ],
    plainTalk: [
      "Trees are bipartite. Alternating levels from a root is exactly “color by distance parity”.",
      "That works for some root iff every edge already joins two different colors. Then any deg ≤ 2 vertex is a fine root.",
    ],
    inputFormat: [
      "findAlternatingBwRoot(n, adj, colors)",
      "colors[i] ∈ {'B','W'}",
    ],
    outputFormat: ["Root index, or -1."],
    constraints: [
      "Same graph constraints as Q1",
      "colors.length = n",
    ],
    examples: [
      {
        title: "Sample 1",
        input: "n = 4\nadj = [[1],[0,2,3],[1],[1]]\ncolors = ['W','B','W','W']",
        output: "0",
        note: "Proper coloring; smallest binary root is 0.",
      },
      {
        title: "Sample 2",
        input: "n = 4\nadj = [[1],[0,2,3],[1],[1]]\ncolors = ['B','B','W','W']",
        output: "-1",
        note: "Edge 0−1 is B−B — not a proper 2-coloring.",
      },
      {
        title: "Sample 3",
        input: "n = 3\nadj = [[1],[0,2],[1]]\ncolors = ['B','W','B']",
        output: "0",
        note: "Path B−W−B alternates from either end; smallest root 0.",
      },
    ],
    intuition: [
      "From root r, level color is determined by dist parity.",
      "That matches the given colors everywhere iff the coloring is proper on the tree.",
      "Then combine with Q1: pick deg ≤ 2.",
    ],
    pictureCaption: "Same star; W–B–W leaves work. A B–B edge kills every root.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Test each binary root with BFS",
        vibe: "Direct translation of the statement.",
        whyTry: "For each deg≤2 root, BFS and verify alternating colors by distance.",
        steps: [
          "Skip roots with degree > 2.",
          "BFS distances from r.",
          "Require colors[v] == colors[r] iff dist even.",
        ],
        worksWhen: "n up to ~1e4 comfortably.",
        breaksWhen: "Need a cleaner O(n) story for 1e5.",
        complexity: "O(n²) worst case.",
        complexityProblem: [
          "Many roots re-traverse the tree.",
          "Insight: one proper-color check replaces all BFS tests.",
        ],
        code: { python: Q2_BRUTE_PY, javascript: Q2_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Proper coloring check + degree filter",
        vibe: "O(n) interview closer.",
        whyTry:
          "If any edge is monochromatic, return -1. Else return the smallest vertex with deg ≤ 2.",
        steps: [
          "Scan every edge; if colors equal, return -1.",
          "Return smallest r with deg(r) ≤ 2.",
        ],
        worksWhen: "Trees (unique bipartition).",
        breaksWhen: "General graphs with odd cycles — not in this prompt.",
        complexity: "O(n) time.",
        interviewFix: [
          "1 · “Alternating levels = bipartite from the root.”",
          "2 · “On a tree that is global proper 2-coloring.”",
          "3 · “Still need deg(root) ≤ 2.”",
          "4 · “Else -1.”",
          "5 · Smallest index for determinism.",
        ],
        code: { python: Q2_OPT_PY, javascript: Q2_OPT_JS },
      },
    ],
    entryFn: "findAlternatingBwRoot",
    entryFnPy: "find_alternating_bw_root",
    paramNames: ["n", "adj", "colors"],
    starterCode: `/**
 * @param {number} n
 * @param {number[][]} adj
 * @param {string[]} colors 'B' or 'W'
 * @return {number}
 */
function findAlternatingBwRoot(n, adj, colors) {
  // Write your code here
}
`,
    starterCodePy: `def find_alternating_bw_root(n, adj, colors):
    """Smallest binary root with alternating B/W levels, or -1."""
    # Write your code here
    pass
`,
    testCases: [
      {
        id: "ex1",
        label: "Case 1",
        args: [4, STAR_ADJ, ["W", "B", "W", "W"]],
        expected: 0,
      },
      {
        id: "ex2",
        label: "Case 2",
        args: [4, STAR_ADJ, ["B", "B", "W", "W"]],
        expected: -1,
      },
      {
        id: "ex3",
        label: "Case 3",
        args: [3, [[1], [0, 2], [1]], ["B", "W", "B"]],
        expected: 0,
      },
      {
        id: "hid1",
        label: "Case 4",
        hidden: true,
        args: [1, [[]], ["B"]],
        expected: 0,
      },
      {
        id: "hid2",
        label: "Case 5",
        hidden: true,
        args: [2, [[1], [0]], ["B", "B"]],
        expected: -1,
      },
    ],
    hints: [
      "Check every edge for different colors first.",
      "Then reuse the Q1 degree rule.",
    ],
    pitfalls: [
      "Forgetting the binary-root degree constraint after fixing colors.",
      "Allowing equal colors on an edge.",
    ],
    checklist: [
      "Proper coloring sample → 0?",
      "Monochrome edge → -1?",
      "Still deg(root) ≤ 2?",
    ],
    diagram: "google-bw-root",
    sittingLabel: SITTING,
  },
  {
    slug: "alternating-rbw-binary-root",
    title: "Alternating R/B/W Binary Root",
    companyId: "google",
    company: "Google",
    role: "SDE · Interview",
    place: "1st Interview Round",
    timeLimit: "Interview follow-up",
    maxScore: "Follow-up of Q2",
    difficulty: "Hard",
    tags: ["Tree", "BFS", "Coloring", "Modular"],
    pattern: "Forward cycle R→B→W only",
    sourceNote:
      "Google 1st interview second follow-up — colors R,B,W; levels must follow R−B−W−R−… or a rotation (B−W−R−… / W−R−B−…). Reverse order (e.g. B−R−W) is invalid. Return smallest root or -1.",
    description:
      "Same binary-root setting with three colors. Levels must follow the directed cycle R→B→W→R (rotations OK, reflection not). Return a valid root or -1.",
    promise: "Follow-up 2 — root color fixes the phase; BFS checks the unique forward schedule.",
    background: [
      SITTING,
      FORMAT,
      "Question 3 of 3 (follow-up of Q2). Valid sequences: RBWRBW…, BWRBWR…, WRBWRB…. Invalid: any use of the opposite cycle such as BRW as consecutive levels from the root.",
    ],
    statement: [
      "Input: n, adj, and colors[i] ∈ {'R','B','W'}.",
      "Return a binary-tree root (deg ≤ 2) such that the color on depth d equals cycle[(phase + d) mod 3] for cycle = [R,B,W] and phase determined by the root’s color.",
      "If none exists, return -1. Loop returns the smallest valid index.",
    ],
    plainTalk: [
      "If the root is R, levels must read R,B,W,R,B,W,… — never R,W,B,….",
      "Root B forces B,W,R,…; root W forces W,R,B,…. Check with one BFS per candidate root.",
    ],
    inputFormat: [
      "findRbwRoot(n, adj, colors)",
      "colors[i] ∈ {'R','B','W'}",
    ],
    outputFormat: ["Root index, or -1."],
    constraints: [
      "Same graph constraints as Q1",
      "colors.length = n with values R/B/W",
    ],
    examples: [
      {
        title: "Sample 1",
        input: "n = 6\nadj = path 0-1-2-3-4-5\ncolors = ['R','B','W','R','B','W']",
        output: "0",
        note: "From 0 the forward cycle fits. (Path adj listed in tests.)",
      },
      {
        title: "Sample 2",
        input: "n = 4\nadj = star center 1\ncolors = ['R','B','W','R']",
        output: "-1",
        note: "Leaves 2 and 3 sit at the same depth from any leaf root but disagree on the required color.",
      },
      {
        title: "Sample 3",
        input: "n = 3\nadj = [[1],[0,2],[1]]\ncolors = ['B','W','R']",
        output: "0",
        note: "Root 0 → B,W,R along the path — a valid rotation.",
      },
    ],
    intuition: [
      "Only three legal phases — one per root color — on the directed cycle R→B→W.",
      "Reflection R→W→B is banned by the problem statement.",
      "Still require deg(root) ≤ 2 and a connected covering BFS.",
    ],
    pictureCaption: "Forward cycle only: root color picks the phase; siblings must share the expected color.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "BFS-check every vertex as root",
        vibe: "Clear on a whiteboard.",
        whyTry: "For each r, if deg≤2, BFS and match colors to INV[(phase(root)+dist)%3].",
        steps: [
          "Map R,B,W → 0,1,2 along the forward cycle.",
          "phase = index of colors[root].",
          "Accept r if every node matches and the tree is covered.",
        ],
        worksWhen: "n ≤ 1e5 still OK if you only try deg≤2 roots (≤ n).",
        breaksWhen: "Skipping the degree filter wastes time and accepts illegal binary roots.",
        complexity: "O(n²) naive / O(n · #candidates).",
        complexityProblem: [
          "Emphasize the forbidden reverse cycle in the interview.",
          "Filter deg ≤ 2 before BFS.",
        ],
        code: { python: Q3_BRUTE_PY, javascript: Q3_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Candidates = deg ≤ 2, one BFS each",
        vibe: "Same asymptotics on trees, tighter constant — the intended close.",
        whyTry: "Leaves / deg-2 nodes only; first success wins (smallest index).",
        steps: [
          "Iterate r = 0..n−1 with deg(r) ≤ 2.",
          "BFS validate forward cycle from colors[r].",
          "Return r or -1 after the scan.",
        ],
        worksWhen: "As stated — directed cycle RBW.",
        breaksWhen: "If reverse cycle were also allowed — would need a second phase family.",
        complexity: "O(n · L) where L = #deg≤2 nodes (O(n²) worst-case, fine for interview n).",
        interviewFix: [
          "1 · “Binary root ⇒ deg ≤ 2.”",
          "2 · “Only R→B→W rotations — not BRW.”",
          "3 · “Root color fixes phase.”",
          "4 · “BFS compare expected color.”",
          "5 · “Else -1.”",
        ],
        code: { python: Q3_OPT_PY, javascript: Q3_OPT_JS },
      },
    ],
    entryFn: "findRbwRoot",
    entryFnPy: "find_rbw_root",
    paramNames: ["n", "adj", "colors"],
    starterCode: `/**
 * @param {number} n
 * @param {number[][]} adj
 * @param {string[]} colors 'R' | 'B' | 'W'
 * @return {number}
 */
function findRbwRoot(n, adj, colors) {
  // Write your code here
}
`,
    starterCodePy: `def find_rbw_root(n, adj, colors):
    """Smallest binary root with forward R-B-W level colors, or -1."""
    # Write your code here
    pass
`,
    testCases: [
      {
        id: "ex1",
        label: "Case 1",
        args: [
          6,
          [[1], [0, 2], [1, 3], [2, 4], [3, 5], [4]],
          ["R", "B", "W", "R", "B", "W"],
        ],
        expected: 0,
      },
      {
        id: "ex2",
        label: "Case 2",
        args: [4, STAR_ADJ, ["R", "B", "W", "R"]],
        expected: -1,
      },
      {
        id: "ex3",
        label: "Case 3",
        args: [3, [[1], [0, 2], [1]], ["B", "W", "R"]],
        expected: 0,
      },
      {
        id: "hid1",
        label: "Case 4",
        hidden: true,
        args: [1, [[]], ["W"]],
        expected: 0,
      },
      {
        id: "hid2",
        label: "Case 5",
        hidden: true,
        args: [
          6,
          [[1], [0, 2], [1, 3], [2, 4], [3, 5], [4]],
          ["R", "W", "B", "R", "W", "B"],
        ],
        expected: 5,
      },
      {
        id: "hid3",
        label: "Case 6",
        hidden: true,
        args: [4, STAR_ADJ, ["R", "B", "R", "R"]],
        expected: -1,
      },
    ],
    hints: [
      "cycle = [R,B,W]; expected(v) = cycle[(phase(root) + dist) % 3].",
      "Do not accept the mirrored cycle from the root.",
    ],
    pitfalls: [
      "Allowing R−W−B as a level sequence from the chosen root.",
      "Rooting at a degree-3 vertex.",
      "Comparing colors only on edges, not against distance phase.",
    ],
    checklist: [
      "RBWRBW path → 0?",
      "Conflicting siblings → -1?",
      "Reverse path accepted only from the other end (phase rotation)?",
    ],
    diagram: "google-rbw-root",
    sittingLabel: SITTING,
  },
];
