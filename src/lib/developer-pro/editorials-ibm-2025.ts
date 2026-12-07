/** IBM Online Assessment — 16 Sep 2025 (three-question sitting from OA PDF). */

import type {
  EditorialCodeLine,
  EditorialProblem,
} from "@/lib/developer-pro/editorials";

const SITTING = "IBM Online Assessment · 16 Sep 2025";
const FORMAT =
  "Three coding questions from the IBM OA sitting dated 16 Sep 2025. Practice statements below match the PDF samples and constraints.";

/* ─── Problem 1: Minimum Special Subsequences ─── */

const SPEC_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def is_special(seq):", note: "Special ⇒ no two consecutive equal bits." },
  { code: "    return all(seq[i] != seq[i + 1] for i in range(len(seq) - 1))" },
  { code: "" },
  { code: "def get_min_subsequences(input_str):", note: "Brute: try every partition into ordered index groups." },
  { code: "    n = len(input_str)" },
  { code: "    best = n", note: "Worst case: one char per packet." },
  { code: "    # assign each index to a bucket id in 0..k-1; search increasing k" },
  { code: "    def ok(k):" },
  { code: "        from itertools import product" },
  { code: "        for assign in product(range(k), repeat=n):" },
  { code: "            buckets = [[] for _ in range(k)]" },
  { code: "            for i, b in enumerate(assign):" },
  { code: "                buckets[b].append(input_str[i])" },
  { code: "            if all(is_special(b) for b in buckets if b):" },
  { code: "                return True" },
  { code: "        return False" },
  { code: "    for k in range(1, n + 1):" },
  { code: "        if ok(k):" },
  { code: "            return k" },
  { code: "    return n" },
];

const SPEC_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function isSpecial(seq) {" },
  { code: "  for (let i = 0; i + 1 < seq.length; i++) if (seq[i] === seq[i + 1]) return false;" },
  { code: "  return true;" },
  { code: "}" },
  { code: "" },
  { code: "function getMinSubsequences(input_str) {", note: "Exponential partition search — demo only." },
  { code: "  const n = input_str.length;" },
  { code: "  const ok = (k) => {" },
  { code: "    const total = k ** n;" },
  { code: "    for (let mask = 0; mask < total; mask++) {" },
  { code: "      let x = mask;" },
  { code: "      const buckets = Array.from({ length: k }, () => []);" },
  { code: "      for (let i = 0; i < n; i++) { buckets[x % k].push(input_str[i]); x = Math.floor(x / k); }" },
  { code: "      if (buckets.every((b) => b.length === 0 || isSpecial(b))) return true;" },
  { code: "    }" },
  { code: "    return false;" },
  { code: "  };" },
  { code: "  for (let k = 1; k <= n; k++) if (ok(k)) return k;" },
  { code: "  return n;" },
  { code: "}" },
];

const SPEC_OPT_PY: EditorialCodeLine[] = [
  { code: "def get_min_subsequences(input_str):", note: "Greedy pools by last bit of each open subsequence." },
  { code: "    end0 = end1 = 0", note: "How many open packets currently end with 0 / 1." },
  { code: "    created = 0" },
  { code: "    for ch in input_str:" },
  { code: "        if ch == '0':" },
  { code: "            if end1 > 0:", note: "Append 0 after a 1 → still special." },
  { code: "                end1 -= 1" },
  { code: "                end0 += 1" },
  { code: "            else:", note: "No packet ends with 1 — must open a new packet." },
  { code: "                end0 += 1" },
  { code: "                created += 1" },
  { code: "        else:  # '1'" },
  { code: "            if end0 > 0:" },
  { code: "                end0 -= 1" },
  { code: "                end1 += 1" },
  { code: "            else:" },
  { code: "                end1 += 1" },
  { code: "                created += 1" },
  { code: "    return created" },
];

const SPEC_OPT_JS: EditorialCodeLine[] = [
  { code: "function getMinSubsequences(input_str) {" },
  { code: "  let end0 = 0, end1 = 0, created = 0;" },
  { code: "  for (const ch of input_str) {" },
  { code: "    if (ch === '0') {" },
  { code: "      if (end1 > 0) { end1--; end0++; }", note: "Reuse a packet ending in 1." },
  { code: "      else { end0++; created++; }", note: "New packet." },
  { code: "    } else {" },
  { code: "      if (end0 > 0) { end0--; end1++; }" },
  { code: "      else { end1++; created++; }" },
  { code: "    }" },
  { code: "  }" },
  { code: "  return created;" },
  { code: "}" },
];

/* ─── Problem 2: Network Recovery ─── */

const NET_BRUTE_PY: EditorialCodeLine[] = [
  { code: "from collections import defaultdict, deque" },
  { code: "" },
  { code: "def recover_network(network_nodes, network_from, network_to, company):", note: "BFS distances, then sort reachable nodes." },
  { code: "    g = defaultdict(list)" },
  { code: "    for u, v in zip(network_from, network_to):" },
  { code: "        g[u].append(v)" },
  { code: "        g[v].append(u)" },
  { code: "    dist = [-1] * (network_nodes + 1)" },
  { code: "    dist[company] = 0" },
  { code: "    q = deque([company])" },
  { code: "    while q:" },
  { code: "        u = q.popleft()" },
  { code: "        for v in g[u]:" },
  { code: "            if dist[v] == -1:" },
  { code: "                dist[v] = dist[u] + 1" },
  { code: "                q.append(v)" },
  { code: "    nodes = [i for i in range(1, network_nodes + 1)" },
  { code: "             if i != company and dist[i] != -1]" },
  { code: "    nodes.sort(key=lambda x: (dist[x], x))", note: "Closer first; tie → smaller id." },
  { code: "    return nodes" },
];

const NET_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function recoverNetwork(network_nodes, network_from, network_to, company) {" },
  { code: "  const g = Array.from({ length: network_nodes + 1 }, () => []);" },
  { code: "  for (let i = 0; i < network_from.length; i++) {" },
  { code: "    const u = network_from[i], v = network_to[i];" },
  { code: "    g[u].push(v); g[v].push(u);" },
  { code: "  }" },
  { code: "  const dist = Array(network_nodes + 1).fill(-1);" },
  { code: "  dist[company] = 0;" },
  { code: "  const q = [company];" },
  { code: "  for (let qi = 0; qi < q.length; qi++) {" },
  { code: "    const u = q[qi];" },
  { code: "    for (const v of g[u]) if (dist[v] === -1) { dist[v] = dist[u] + 1; q.push(v); }" },
  { code: "  }" },
  { code: "  const nodes = [];" },
  { code: "  for (let i = 1; i <= network_nodes; i++) if (i !== company && dist[i] !== -1) nodes.push(i);" },
  { code: "  nodes.sort((a, b) => dist[a] - dist[b] || a - b);" },
  { code: "  return nodes;" },
  { code: "}" },
];

// Optimal is the same BFS+sort for this problem — present level-order variant as "interview polish"
const NET_OPT_PY: EditorialCodeLine[] = [
  { code: "from collections import defaultdict, deque" },
  { code: "" },
  { code: "def recover_network(network_nodes, network_from, network_to, company):", note: "Level BFS: emit each layer sorted by node id." },
  { code: "    g = defaultdict(list)" },
  { code: "    for u, v in zip(network_from, network_to):" },
  { code: "        g[u].append(v); g[v].append(u)" },
  { code: "    seen = {company}" },
  { code: "    layer = [company]" },
  { code: "    order = []" },
  { code: "    while layer:" },
  { code: "        nxt = []" },
  { code: "        for u in layer:" },
  { code: "            for v in g[u]:" },
  { code: "                if v not in seen:" },
  { code: "                    seen.add(v)" },
  { code: "                    nxt.append(v)" },
  { code: "        nxt.sort()", note: "Same hop distance → lower id first." },
  { code: "        order.extend(nxt)" },
  { code: "        layer = nxt" },
  { code: "    return order", note: "company never appended — first layer only seeds." },
];

const NET_OPT_JS: EditorialCodeLine[] = [
  { code: "function recoverNetwork(network_nodes, network_from, network_to, company) {" },
  { code: "  const g = Array.from({ length: network_nodes + 1 }, () => []);" },
  { code: "  for (let i = 0; i < network_from.length; i++) {" },
  { code: "    g[network_from[i]].push(network_to[i]);" },
  { code: "    g[network_to[i]].push(network_from[i]);" },
  { code: "  }" },
  { code: "  const seen = new Set([company]);" },
  { code: "  let layer = [company];" },
  { code: "  const order = [];" },
  { code: "  while (layer.length) {" },
  { code: "    const nxt = [];" },
  { code: "    for (const u of layer) {" },
  { code: "      for (const v of g[u]) if (!seen.has(v)) { seen.add(v); nxt.push(v); }" },
  { code: "    }" },
  { code: "    nxt.sort((a, b) => a - b);" },
  { code: "    order.push(...nxt);" },
  { code: "    layer = nxt;" },
  { code: "  }" },
  { code: "  return order;" },
  { code: "}" },
];

/* ─── Problem 3: Detect High Load Windows ─── */

const LOAD_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def detect_high_load_windows(loads, window_size, threshold):", note: "Re-sum every window." },
  { code: "    n = len(loads)" },
  { code: "    ans = []" },
  { code: "    for end in range(window_size - 1, n):" },
  { code: "        start = end - window_size + 1" },
  { code: "        total = sum(loads[start:end + 1])" },
  { code: "        # avg > threshold  ⇔  total > threshold * window_size (exact, no float)" },
  { code: "        if total > threshold * window_size:" },
  { code: "            ans.append(end)", note: "Record the window's last minute index." },
  { code: "    return ans" },
];

const LOAD_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function detectHighLoadWindows(loads, windowSize, threshold) {" },
  { code: "  const n = loads.length, ans = [];" },
  { code: "  for (let end = windowSize - 1; end < n; end++) {" },
  { code: "    let total = 0;" },
  { code: "    for (let i = end - windowSize + 1; i <= end; i++) total += loads[i];" },
  { code: "    if (total > threshold * windowSize) ans.push(end);" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

const LOAD_OPT_PY: EditorialCodeLine[] = [
  { code: "def detect_high_load_windows(loads, window_size, threshold):", note: "O(n) sliding sum — required at n = 2e5." },
  { code: "    n = len(loads)" },
  { code: "    if window_size > n:" },
  { code: "        return []" },
  { code: "    limit = threshold * window_size", note: "Integer form of avg > threshold." },
  { code: "    total = sum(loads[:window_size])" },
  { code: "    ans = []" },
  { code: "    if total > limit:" },
  { code: "        ans.append(window_size - 1)" },
  { code: "    for end in range(window_size, n):" },
  { code: "        total += loads[end] - loads[end - window_size]" },
  { code: "        if total > limit:" },
  { code: "            ans.append(end)" },
  { code: "    return ans" },
];

const LOAD_OPT_JS: EditorialCodeLine[] = [
  { code: "function detectHighLoadWindows(loads, windowSize, threshold) {" },
  { code: "  const n = loads.length;" },
  { code: "  if (windowSize > n) return [];" },
  { code: "  const limit = threshold * windowSize;", note: "Fits in Number for OA bounds (≤ 2e14)." },
  { code: "  let total = 0;" },
  { code: "  for (let i = 0; i < windowSize; i++) total += loads[i];" },
  { code: "  const ans = [];" },
  { code: "  if (total > limit) ans.push(windowSize - 1);" },
  { code: "  for (let end = windowSize; end < n; end++) {" },
  { code: "    total += loads[end] - loads[end - windowSize];" },
  { code: "    if (total > limit) ans.push(end);" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

export const IBM_2025_PROBLEMS: EditorialProblem[] = [
  {
    slug: "minimum-special-subsequences",
    title: "Minimum Special Subsequences",
    companyId: "ibm",
    company: "IBM",
    role: "SDE / OA",
    place: "Online Assessment · 16 Sep 2025",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Greedy", "Strings", "Binary"],
    pattern: "Pools by last bit",
    sourceNote:
      "Framed from IBM OA PDF dated 16 Sep 2025 — original Loop practice statement. Samples match the assessment PDF.",
    description:
      "Split a binary string into the fewest alternating (special) subsequences — packets where no two adjacent bits are equal.",
    promise: "IBM OA classic — greedy with two end-bit counters, verified on every PDF sample.",
    background: [
      SITTING,
      FORMAT,
      "Question 1 in the PDF. A special string is a binary string with no two consecutive equal characters (strictly alternating).",
    ],
    statement: [
      "A binary string must be transmitted as one or more special subsequences (packets). A string is special if no two adjacent characters are the same.",
      "A subsequence keeps relative order after deleting some characters.",
      "Return the minimum number of special subsequences needed to cover every character of input_str exactly once (i.e. partition the positions into that many special subsequences).",
    ],
    plainTalk: [
      "Each packet must go 0,1,0,1… or 1,0,1,0… — never 00 or 11 next to each other inside the packet.",
      "Keep two counts: open packets ending in 0, and open packets ending in 1. For the next bit, reuse a packet that ends with the opposite bit; otherwise open a new packet.",
    ],
    inputFormat: [
      "Function: getMinSubsequences(input_str)",
      "input_str — a binary string of 0s and 1s",
    ],
    outputFormat: ["One integer — the minimum number of special subsequences."],
    constraints: ["1 ≤ length(input_str) ≤ 10⁵", "input_str[i] ∈ {0, 1}"],
    examples: [
      {
        title: "Sample 1",
        input: 'input_str = "00100"',
        output: "3",
        note: "One valid split: \"0\" | \"010\" | \"0\". Cannot do it in fewer than 3.",
      },
      {
        title: "Sample 2",
        input: 'input_str = "1101"',
        output: "2",
        note: "e.g. \"1\" and \"101\".",
      },
      {
        title: "Sample 3",
        input: 'input_str = "11001010"',
        output: "2",
        note: "e.g. \"1010\" and \"10\".",
      },
    ],
    intuition: [
      "You never need more than n packets; you only open one when every existing packet ends with the same bit you are about to place.",
      "Tracking only the two end-bit pools is enough — packet identities do not matter.",
      "Answer for all-equal string of length n is n; for a fully alternating string it is 1.",
    ],
    pictureCaption: "Reuse a packet ending with the opposite bit, or open a new one.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Try every assignment into k buckets",
        vibe: "Proves the definition. Dies at n = 1e5.",
        whyTry: "For k = 1..n, assign each index to a bucket and check each bucket is special.",
        steps: [
          "For increasing k, enumerate assignments of n positions into k labels.",
          "Build each bucket’s character sequence in index order.",
          "Accept the smallest k where every non-empty bucket is special.",
        ],
        worksWhen: "n ≤ ~10 for full enumeration.",
        breaksWhen: "n = 1e5 — k^n blow-up.",
        complexity: "O(∑ k^n · n) — unusable.",
        complexityProblem: [
          "Exponential in n.",
          "Interview line: “We only care how packets end — two counters.”",
        ],
        code: { python: SPEC_BRUTE_PY, javascript: SPEC_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Greedy end-bit pools",
        vibe: "O(n) time, O(1) space — OA finish.",
        whyTry:
          "When the next bit is b, prefer a packet ending with 1−b. If none exist, create a new packet ending with b.",
        steps: [
          "Maintain end0, end1, created.",
          "On '0': if end1>0 then end1--, end0++; else end0++, created++.",
          "On '1': symmetric with end0.",
          "Return created.",
        ],
        worksWhen: "Binary strings with the alternating (special) constraint.",
        breaksWhen: "Alphabet larger than 2 — need more ending states.",
        complexity: "O(n) time, O(1) extra space.",
        interviewFix: [
          "1 · “Special = alternating bits inside each subsequence.”",
          "2 · “Brute partitions die at 1e5.”",
          "3 · “Only the last bit of each open packet matters.”",
          "4 · “Two counters; create only when stuck.”",
          "5 · Hand-check 00100 → 3, 1101 → 2.",
        ],
        code: { python: SPEC_OPT_PY, javascript: SPEC_OPT_JS },
      },
    ],
    entryFn: "getMinSubsequences",
    entryFnPy: "get_min_subsequences",
    paramNames: ["input_str"],
    starterCode: `/**
 * @param {string} input_str binary string
 * @return {number} minimum special subsequences
 */
function getMinSubsequences(input_str) {
  // Write your code here
}
`,
    starterCodePy: `def get_min_subsequences(input_str):
    """Return the minimum number of special (alternating) subsequences."""
    # Write your code here
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: ["00100"], expected: 3 },
      { id: "ex2", label: "Case 2", args: ["1101"], expected: 2 },
      { id: "ex3", label: "Case 3", args: ["11001010"], expected: 2 },
      { id: "hid1", label: "Case 4", hidden: true, args: ["0"], expected: 1 },
      { id: "hid2", label: "Case 5", hidden: true, args: ["00"], expected: 2 },
      { id: "hid3", label: "Case 6", hidden: true, args: ["010"], expected: 1 },
      { id: "hid4", label: "Case 7", hidden: true, args: ["111"], expected: 3 },
      { id: "hid5", label: "Case 8", hidden: true, args: ["010101"], expected: 1 },
    ],
    hints: [
      "Track how many open packets end with 0 vs 1.",
      "Only open a new packet when you cannot append to the opposite ending.",
    ],
    pitfalls: [
      "Thinking the answer is max run length (fails on \"00100\" → would say 2, correct is 3).",
      "Allowing 00 inside a subsequence.",
      "Treating substrings (contiguous) instead of subsequences.",
    ],
    checklist: [
      "Samples 00100→3, 1101→2, 11001010→2?",
      "All zeros of length n → n?",
      "Fully alternating → 1?",
    ],
    diagram: "special-subseq",
    sittingLabel: SITTING,
  },
  {
    slug: "network-recovery",
    title: "Network Recovery",
    companyId: "ibm",
    company: "IBM",
    role: "SDE / OA",
    place: "Online Assessment · 16 Sep 2025",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Graph", "BFS", "Sorting"],
    pattern: "BFS by hops + id tie-break",
    sourceNote:
      "Framed from IBM OA PDF dated 16 Sep 2025 — original Loop practice statement. Samples match the assessment PDF.",
    description:
      "Recover reachable network nodes from company in hop-distance order; same distance → lower node id first. Skip unreachable nodes. Do not list company.",
    promise: "IBM OA graph — BFS levels, sort each layer. Matches all three PDF samples.",
    background: [
      SITTING,
      FORMAT,
      "Question 2 in the PDF. Bidirectional undirected graph; recovery order is a sorted multi-source BFS from company.",
    ],
    statement: [
      "You are given network_nodes nodes labeled 1..network_nodes, bidirectional edges (network_from[i], network_to[i]), and a start node company that is already online.",
      "Recover every reachable node (except company) by: (1) smaller hop distance from company first; (2) if distances tie, smaller node number first.",
      "Unreachable / isolated nodes are omitted.",
      "Return the recovery order as an array of node ids.",
    ],
    plainTalk: [
      "Run BFS from company. Group nodes by distance. Inside a distance group, sort ids ascending.",
      "Never put company in the answer. Never put a node with no path from company.",
    ],
    inputFormat: [
      "recoverNetwork(network_nodes, network_from, network_to, company)",
      "Edges are parallel arrays of equal length; each pair is bidirectional.",
      "Nodes are 1-indexed.",
    ],
    outputFormat: ["Array of integers — recovery order, excluding company."],
    constraints: [
      "2 ≤ network_nodes ≤ 10⁵",
      "1 ≤ n ≤ min(network_nodes·(network_nodes−1)/2, 10⁵) where n = number of edges",
      "1 ≤ network_from[i], network_to[i], company ≤ network_nodes",
      "network_from[i] ≠ network_to[i]",
    ],
    examples: [
      {
        title: "Sample 1",
        input:
          "network_nodes = 4\nnetwork_from = [1, 2, 2]\nnetwork_to = [2, 3, 4]\ncompany = 1",
        output: "[2, 3, 4]",
        note: "Dist 1: {2}. Dist 2: {3,4} → 3 then 4.",
      },
      {
        title: "Sample 2",
        input:
          "network_nodes = 5\nnetwork_from = [1, 1, 2, 3, 1]\nnetwork_to = [2, 3, 4, 5, 5]\ncompany = 1",
        output: "[2, 3, 5, 4]",
        note: "Dist 1: 2,3,5. Dist 2: 4.",
      },
      {
        title: "Sample 3",
        input:
          "network_nodes = 3\nnetwork_from = [1]\nnetwork_to = [2]\ncompany = 2",
        output: "[1]",
        note: "Node 3 is isolated — omitted.",
      },
    ],
    intuition: [
      "Hop distance is unweighted shortest path → BFS.",
      "Sorting each BFS layer by id implements the tie-break without a heap.",
      "Isolated components never enter the BFS queue.",
    ],
    pictureCaption: "Recover by hop rings; sort ids inside each ring.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Compute all distances then sort",
        vibe: "Clear and correct — fine at 1e5 with adjacency lists.",
        whyTry: "BFS once for dist[], collect reachable ≠ company, sort by (dist, id).",
        steps: [
          "Build undirected adjacency list.",
          "BFS from company storing dist.",
          "Filter reachable nodes except company.",
          "Sort by distance, then by id.",
        ],
        worksWhen: "Always for this problem under the given constraints.",
        breaksWhen: "If edges were weighted — then Dijkstra.",
        complexity: "O(N + M + N log N).",
        complexityProblem: [
          "Recomputing BFS per node would be too slow.",
          "One BFS + one sort is enough.",
        ],
        code: { python: NET_BRUTE_PY, javascript: NET_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Level-order BFS with sorted layers",
        vibe: "Same asymptotics; emits the answer while traversing.",
        whyTry: "Process the graph layer by layer; sort the next layer before appending to the answer.",
        steps: [
          "Start layer = [company], seen = {company}.",
          "Collect unseen neighbors into nxt, mark seen.",
          "Sort nxt ascending; append to answer; set layer = nxt.",
          "Stop when a layer adds nothing.",
        ],
        worksWhen: "Unweighted undirected graphs with id tie-break.",
        breaksWhen: "Weighted edges.",
        complexity: "O(N + M + N log N) from per-layer sorts (≤ sorting all nodes once).",
        interviewFix: [
          "1 · “Unweighted → BFS distances.”",
          "2 · “Same dist → smaller id.”",
          "3 · “Exclude company; drop unreachable.”",
          "4 · “Sort each layer (or sort all by (dist,id)).”",
          "5 · Check sample 2 → [2,3,5,4] and sample 3 → [1].",
        ],
        code: { python: NET_OPT_PY, javascript: NET_OPT_JS },
      },
    ],
    entryFn: "recoverNetwork",
    entryFnPy: "recover_network",
    paramNames: ["network_nodes", "network_from", "network_to", "company"],
    starterCode: `/**
 * @param {number} network_nodes
 * @param {number[]} network_from
 * @param {number[]} network_to
 * @param {number} company
 * @return {number[]} recovery order excluding company
 */
function recoverNetwork(network_nodes, network_from, network_to, company) {
  // Write your code here
}
`,
    starterCodePy: `def recover_network(network_nodes, network_from, network_to, company):
    """Return recovery order of reachable nodes, excluding company."""
    # Write your code here
    pass
`,
    testCases: [
      {
        id: "ex1",
        label: "Case 1",
        args: [4, [1, 2, 2], [2, 3, 4], 1],
        expected: [2, 3, 4],
      },
      {
        id: "ex2",
        label: "Case 2",
        args: [5, [1, 1, 2, 3, 1], [2, 3, 4, 5, 5], 1],
        expected: [2, 3, 5, 4],
      },
      {
        id: "ex3",
        label: "Case 3",
        args: [3, [1], [2], 2],
        expected: [1],
      },
      {
        id: "hid1",
        label: "Case 4",
        hidden: true,
        args: [2, [1], [2], 1],
        expected: [2],
      },
      {
        id: "hid2",
        label: "Case 5",
        hidden: true,
        args: [4, [1, 1, 1], [2, 3, 4], 1],
        expected: [2, 3, 4],
      },
      {
        id: "hid3",
        label: "Case 6",
        hidden: true,
        args: [4, [1, 3], [2, 4], 1],
        expected: [2],
      },
    ],
    hints: [
      "BFS distance from company is the hop count.",
      "Sort nodes with key (distance, nodeId).",
    ],
    pitfalls: [
      "Including company in the output.",
      "Including unreachable nodes.",
      "Forgetting to sort within the same distance.",
      "Treating edges as directed.",
    ],
    checklist: [
      "Samples → [2,3,4], [2,3,5,4], [1]?",
      "Undirected adjacency?",
      "company excluded?",
    ],
    diagram: "network-recovery",
    sittingLabel: SITTING,
  },
  {
    slug: "detect-high-load-windows",
    title: "Detect High Load Windows",
    companyId: "ibm",
    company: "IBM",
    role: "SDE / OA",
    place: "Online Assessment · 16 Sep 2025",
    timeLimit: "OA timed sitting",
    maxScore: "Shared sitting",
    difficulty: "Easy",
    tags: ["Sliding Window", "Arrays", "Prefix Sum"],
    pattern: "Rolling average → end index",
    sourceNote:
      "Framed from IBM OA PDF dated 16 Sep 2025 — original Loop practice statement. Samples match the assessment PDF. Comparison is strict greater-than.",
    description:
      "For each full window of windowSize minutes, if average load > threshold, record the window’s last minute index. Return those indices in order.",
    promise: "IBM OA sliding window — O(n) rolling sum, integer compare, every PDF sample checked.",
    background: [
      SITTING,
      FORMAT,
      "Question 3 in the PDF. Rolling average over the most recent windowSize minutes; emit the end index when average strictly exceeds threshold.",
    ],
    statement: [
      "Given loads[0..n-1] (load at each minute), windowSize, and threshold:",
      "For every end index e where e ≥ windowSize − 1, consider the window loads[e − windowSize + 1 .. e].",
      "If (sum of the window) / windowSize > threshold, include e in the answer.",
      "Return the list of such end indices in increasing order ( naturally produced left-to-right).",
    ],
    plainTalk: [
      "Only full windows count — the first possible end index is windowSize − 1.",
      "Use integer math: sum > threshold × windowSize. Equality does not count (average must be strictly greater).",
    ],
    inputFormat: [
      "detectHighLoadWindows(loads, windowSize, threshold)",
      "loads — integer array of length n",
      "windowSize — positive integer ≤ n",
      "threshold — positive integer",
    ],
    outputFormat: ["Array of end-minute indices where the rolling average strictly exceeds threshold."],
    constraints: [
      "1 ≤ n ≤ 2·10⁵",
      "1 ≤ windowSize ≤ n",
      "1 ≤ loads[i], threshold ≤ 10⁹",
    ],
    examples: [
      {
        title: "Sample 1",
        input: "loads = [8, 14, 5, 17]\nwindowSize = 2\nthreshold = 10",
        output: "[1, 3]",
        note: "Windows end at 1 (avg 11) and 3 (avg 11). Window ending at 2 averages 9.5 — skip.",
      },
      {
        title: "Sample 2",
        input: "loads = [5, 1, 3]\nwindowSize = 2\nthreshold = 2",
        output: "[1]",
        note: "End 1: avg 3 > 2. End 2: avg 2 is not strictly greater.",
      },
      {
        title: "Sample 3",
        input: "loads = [1, 10, 7, 1, 10]\nwindowSize = 3\nthreshold = 5",
        output: "[2, 3, 4]",
        note: "Every full window averages 6 > 5.",
      },
    ],
    intuition: [
      "This is a classic fixed-size sliding window.",
      "Avoid float error: compare sum against threshold * windowSize.",
      "n = 2e5 forces O(n), not O(n · windowSize).",
    ],
    pictureCaption: "Mark the right end of every window whose average clears the threshold.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Resum every window",
        vibe: "Matches the PDF math. Too slow if windowSize is large.",
        whyTry: "For each end, sum windowSize elements and compare.",
        steps: [
          "Loop end from windowSize−1 to n−1.",
          "Sum loads[end−windowSize+1 .. end].",
          "If sum > threshold * windowSize, push end.",
        ],
        worksWhen: "n · windowSize is small.",
        breaksWhen: "n = windowSize = 2e5 → ~4e10 ops.",
        complexity: "O(n · windowSize).",
        complexityProblem: [
          "Quadratic in the worst case.",
          "Interview: “Maintain a rolling sum.”",
        ],
        code: { python: LOAD_BRUTE_PY, javascript: LOAD_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "O(n) rolling sum",
        vibe: "OA answer under 2e5.",
        whyTry: "Add the entering minute, subtract the leaving minute, compare to limit.",
        steps: [
          "Seed total = sum(loads[0..windowSize−1]).",
          "If total > limit, append windowSize−1.",
          "For end = windowSize .. n−1: total += loads[end] − loads[end−windowSize]; maybe append end.",
        ],
        worksWhen: "Fixed window size, streaming averages.",
        breaksWhen: "Variable-size windows needing different structures.",
        complexity: "O(n) time, O(1) extra space (plus output).",
        interviewFix: [
          "1 · “End index of the window is what we emit.”",
          "2 · “Strict > — equality fails (sample 2).”",
          "3 · “sum > threshold * windowSize — no floats.”",
          "4 · “Roll the sum in O(1) per step.”",
          "5 · Check [8,14,5,17],2,10 → [1,3].",
        ],
        code: { python: LOAD_OPT_PY, javascript: LOAD_OPT_JS },
      },
    ],
    entryFn: "detectHighLoadWindows",
    entryFnPy: "detect_high_load_windows",
    paramNames: ["loads", "windowSize", "threshold"],
    starterCode: `/**
 * @param {number[]} loads
 * @param {number} windowSize
 * @param {number} threshold
 * @return {number[]} end indices of high-load windows
 */
function detectHighLoadWindows(loads, windowSize, threshold) {
  // Write your code here
}
`,
    starterCodePy: `def detect_high_load_windows(loads, window_size, threshold):
    """Return end indices where rolling average strictly exceeds threshold."""
    # Write your code here
    pass
`,
    testCases: [
      {
        id: "ex1",
        label: "Case 1",
        args: [[8, 14, 5, 17], 2, 10],
        expected: [1, 3],
      },
      {
        id: "ex2",
        label: "Case 2",
        args: [[5, 1, 3], 2, 2],
        expected: [1],
      },
      {
        id: "ex3",
        label: "Case 3",
        args: [[1, 10, 7, 1, 10], 3, 5],
        expected: [2, 3, 4],
      },
      {
        id: "hid1",
        label: "Case 4",
        hidden: true,
        args: [[10], 1, 5],
        expected: [0],
      },
      {
        id: "hid2",
        label: "Case 5",
        hidden: true,
        args: [[1, 1, 1], 3, 1],
        expected: [],
      },
      {
        id: "hid3",
        label: "Case 6",
        hidden: true,
        args: [[9, 9, 9, 1], 3, 8],
        expected: [2],
      },
      {
        id: "hid4",
        label: "Case 7",
        hidden: true,
        args: [[1000000000, 1000000000], 2, 999999999],
        expected: [1],
      },
    ],
    hints: [
      "Emit the right end of each qualifying window.",
      "Compare sum to threshold * windowSize — avoid floating point.",
    ],
    pitfalls: [
      "Using ≥ instead of > (sample 2 breaks).",
      "Emitting the start index instead of the end.",
      "Float division rounding errors.",
      "O(n·W) resum when n = 2e5.",
    ],
    checklist: [
      "PDF samples [1,3], [1], [2,3,4]?",
      "Strict greater-than?",
      "Rolling sum O(n)?",
    ],
    diagram: "high-load-window",
    sittingLabel: SITTING,
  },
];
