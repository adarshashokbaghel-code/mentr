/** Company-wise DSA sheet — course-style listing for Loop practice prompts. */

import { edutorialPath, solvePath } from "@/lib/developer-pro/editorials";

export const DEVELOPER_PRO_SHEET_PATH = "/loop/sheet";

export type SheetDifficulty = "Easy" | "Medium" | "Hard";
export type SheetPopularity = "Hot" | "Very Hot" | "Warm" | "Cold";
export type SheetStatus = "todo" | "doing" | "done";

export type SheetCompany = {
  id: string;
  name: string;
  logo: string;
  focus: string;
  secondary: string;
  difficultyBand: string;
  note: string;
  readMins: number;
  updated: string;
};

export type SheetProblem = {
  id: string;
  number: number;
  title: string;
  slug: string;
  companyId: string;
  tags: string[];
  difficulty: SheetDifficulty;
  popularity: SheetPopularity;
  pattern: string;
  blurb: string;
  editorialHref: string;
  solveHref: string;
  /** Shown under the title — e.g. campus OA sitting. */
  oaMeta?: string;
};

export const SHEET_COMPANIES: SheetCompany[] = [
  {
    id: "google",
    name: "Google",
    logo: "/companies/google.svg",
    focus: "DP, Graphs, Binary Search, Strings",
    secondary: "Trees, Math, Backtracking",
    difficultyBand: "Medium-Hard to Hard",
    note: "",
    readMins: 14,
    updated: "Dec 2026",
  },
  {
    id: "ibm",
    name: "IBM",
    logo: "/companies/ibm.svg",
    focus: "Greedy, Graphs, Sliding Window, Strings",
    secondary: "BFS, Arrays",
    difficultyBand: "Easy to Medium",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "amazon",
    name: "Amazon",
    logo: "/companies/amazon.svg",
    focus: "Greedy, Binary Search, Sorting, Arrays",
    secondary: "Games, Prefix / difference tricks",
    difficultyBand: "Easy to Hard",
    note: "",
    readMins: 14,
    updated: "Dec 2026",
  },
  {
    id: "microsoft",
    name: "Microsoft",
    logo: "/companies/microsoft.svg",
    focus: "Binary Search, Strings, Interval DP",
    secondary: "Arrays, Graphs",
    difficultyBand: "Medium to Hard",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "meta",
    name: "Meta",
    logo: "/companies/meta.svg",
    focus: "Strings, Arrays, Simulation",
    secondary: "Math, Greedy, Parsing",
    difficultyBand: "Easy to Hard",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "meesho",
    name: "Meesho",
    logo: "/companies/meesho.png",
    focus: "Arrays, Meet in the Middle, Simulation",
    secondary: "Prefix Sums, Bitmask",
    difficultyBand: "Medium to Hard",
    note: "",
    readMins: 14,
    updated: "Dec 2026",
  },
  {
    id: "adobe",
    name: "Adobe",
    logo: "/companies/adobe.svg",
    focus: "Arrays, Prefix Sums, Math",
    secondary: "Sorting, Greedy",
    difficultyBand: "Easy to Medium",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "medianet",
    name: "Media.net",
    logo: "/companies/medianet.svg",
    focus: "Arrays, Prefix Sums, Sliding Window",
    secondary: "Greedy, Binary Search",
    difficultyBand: "Easy to Hard",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "flipkart",
    name: "Flipkart",
    logo: "/companies/flipkart.png?v=3",
    focus: "Prefix XOR, Hash Maps, Arrays",
    secondary: "Sliding Window, Greedy",
    difficultyBand: "Medium to Hard",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "deshaw",
    name: "D. E. Shaw",
    logo: "/companies/deshaw.png",
    focus: "Simulation, Strings, Geometry",
    secondary: "Queues, Hash Maps, Sorting",
    difficultyBand: "Easy to Hard",
    note: "",
    readMins: 14,
    updated: "Dec 2026",
  },
  {
    id: "uber",
    name: "Uber",
    logo: "/companies/uber.svg",
    focus: "DP, Sliding Window, Stacks",
    secondary: "Math, Deques, Sieve",
    difficultyBand: "Easy to Hard",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
  {
    id: "accenture",
    name: "Accenture",
    logo: "/companies/accenture.svg",
    focus: "Math, Arrays, Bit Manipulation",
    secondary: "Simulation, Digits",
    difficultyBand: "Easy to Medium",
    note: "",
    readMins: 12,
    updated: "Dec 2026",
  },
];

/** Seed list — Google Intern OA (India): two problems from one sitting. */
export const SHEET_PROBLEMS: SheetProblem[] = [
{
    id: "google-existence-of-a-path",
    number: 1,
    title: "Existence of a Path",
    slug: "existence-of-a-path",
    companyId: "google",
    tags: ["Graph", "DSU", "Offline Queries"],
    difficulty: "Hard",
    popularity: "Hot",
    pattern: "Offline queries + DSU",
    blurb: "Path queries with max edge weight — DSU after sorting.",
    editorialHref: edutorialPath("existence-of-a-path"),
    solveHref: solvePath("existence-of-a-path"),
  },
{
    id: "google-maximum-xor-value",
    number: 2,
    title: "The Maximum XOR Value",
    slug: "maximum-xor-value",
    companyId: "google",
    tags: ["Trie", "Bit Manipulation", "Offline Queries"],
    difficulty: "Hard",
    popularity: "Very Hot",
    pattern: "Offline queries + binary trie",
    blurb: "Max XOR with arri ≤ m — bit trie after sorting by m.",
    editorialHref: edutorialPath("maximum-xor-value"),
    solveHref: solvePath("maximum-xor-value"),
  },
{
    id: "google-string-swapping",
    number: 3,
    title: "String Swapping",
    slug: "string-swapping",
    companyId: "google",
    tags: ["DP", "Strings", "Non-overlapping"],
    difficulty: "Medium",
    popularity: "Hot",
    pattern: "1D DP on non-adjacent swaps",
    blurb: "Count distinct strings after non-adjacent adjacent-swaps — O(n) suffix DP.",
    editorialHref: edutorialPath("string-swapping"),
    solveHref: solvePath("string-swapping"),
    oaMeta: "Google OA · IIT Bhubaneswar 2025 · SDE Intern · Q1 of 2 · 60 min shared",
  },
{
    id: "google-gcd-1-partition",
    number: 4,
    title: "GCD-1 Partition",
    slug: "gcd-1-partition",
    companyId: "google",
    tags: ["Number Theory", "DSU", "Sieve", "Primes"],
    difficulty: "Hard",
    popularity: "Very Hot",
    pattern: "Prime graph + DSU → 2^k − 2",
    blurb: "Ordered partitions with coprime products — SPF + DSU, answer 2^(k+z)−2.",
    editorialHref: edutorialPath("gcd-1-partition"),
    solveHref: solvePath("gcd-1-partition"),
    oaMeta: "Google OA · IIT Bhubaneswar 2025 · SDE Intern · Q2 of 2 · 60 min shared",
  },
{
    id: "google-binary-tree-root-from-graph",
    number: 5,
    title: "Binary Tree Root from Graph",
    slug: "binary-tree-root-from-graph",
    companyId: "google",
    tags: ["Tree", "Graph", "Binary Tree", "Degree"],
    difficulty: "Medium",
    popularity: "Hot",
    pattern: "Root with deg ≤ 2",
    blurb: "Undirected tree, max deg 3 — valid binary roots are vertices with degree ≤ 2.",
    editorialHref: edutorialPath("binary-tree-root-from-graph"),
    solveHref: solvePath("binary-tree-root-from-graph"),
    oaMeta: "Google · 1st Interview Round · Q1 of 3",
  },
{
    id: "google-alternating-bw-binary-root",
    number: 6,
    title: "Alternating B/W Binary Root",
    slug: "alternating-bw-binary-root",
    companyId: "google",
    tags: ["Tree", "Bipartite", "BFS", "Coloring"],
    difficulty: "Medium",
    popularity: "Hot",
    pattern: "Proper 2-color + deg ≤ 2",
    blurb: "Same tree with B/W colors — alternating levels iff proper coloring, then deg ≤ 2.",
    editorialHref: edutorialPath("alternating-bw-binary-root"),
    solveHref: solvePath("alternating-bw-binary-root"),
    oaMeta: "Google · 1st Interview Round · Q2 of 3 (follow-up)",
  },
{
    id: "google-alternating-rbw-binary-root",
    number: 7,
    title: "Alternating R/B/W Binary Root",
    slug: "alternating-rbw-binary-root",
    companyId: "google",
    tags: ["Tree", "BFS", "Coloring", "Modular"],
    difficulty: "Hard",
    popularity: "Very Hot",
    pattern: "Forward cycle R→B→W only",
    blurb: "Three colors — levels follow R−B−W rotations only (not the reverse). Else -1.",
    editorialHref: edutorialPath("alternating-rbw-binary-root"),
    solveHref: solvePath("alternating-rbw-binary-root"),
    oaMeta: "Google · 1st Interview Round · Q3 of 3 (follow-up)",
  },
{
    id: "ibm-minimum-special-subsequences",
    number: 1,
    title: "Minimum Special Subsequences",
    slug: "minimum-special-subsequences",
    companyId: "ibm",
    tags: ["Greedy", "Strings", "Binary"],
    difficulty: "Medium",
    popularity: "Hot",
    pattern: "Pools by last bit",
    blurb: "Fewest alternating subsequences for a binary string — two end-bit counters.",
    editorialHref: edutorialPath("minimum-special-subsequences"),
    solveHref: solvePath("minimum-special-subsequences"),
    oaMeta: "IBM OA · 16 Sep 2025 · Q1 of 3",
  },
{
    id: "ibm-network-recovery",
    number: 2,
    title: "Network Recovery",
    slug: "network-recovery",
    companyId: "ibm",
    tags: ["Graph", "BFS", "Sorting"],
    difficulty: "Medium",
    popularity: "Hot",
    pattern: "BFS by hops + id tie-break",
    blurb: "Recover reachable nodes by hop distance; same dist → lower id. Skip company & isolates.",
    editorialHref: edutorialPath("network-recovery"),
    solveHref: solvePath("network-recovery"),
    oaMeta: "IBM OA · 16 Sep 2025 · Q2 of 3",
  },
{
    id: "ibm-detect-high-load-windows",
    number: 3,
    title: "Detect High Load Windows",
    slug: "detect-high-load-windows",
    companyId: "ibm",
    tags: ["Sliding Window", "Arrays"],
    difficulty: "Easy",
    popularity: "Warm",
    pattern: "Rolling average → end index",
    blurb: "Emit end indices where window average strictly exceeds threshold — O(n) rolling sum.",
    editorialHref: edutorialPath("detect-high-load-windows"),
    solveHref: solvePath("detect-high-load-windows"),
    oaMeta: "IBM OA · 16 Sep 2025 · Q3 of 3",
  },
{
    id: "amazon-maximum-memory-points",
    number: 1,
    title: "Maximum Memory Points",
    slug: "maximum-memory-points",
    companyId: "amazon",
    tags: ["Greedy", "Sorting", "Arrays"],
    difficulty: "Easy",
    popularity: "Hot",
    pattern: "Sort desc → sum of prefix sums",
    blurb: "Reorder chapters to maximize sum of running memory totals.",
    editorialHref: edutorialPath("maximum-memory-points"),
    solveHref: solvePath("maximum-memory-points"),
    oaMeta: "Amazon_OA.pdf pp.1–3 · getMaximumMemoryPoints · Quantum Physics chapters",
  },
{
    id: "amazon-minimize-max-parcels",
    number: 2,
    title: "Minimize Max Parcels",
    slug: "minimize-max-parcels",
    companyId: "amazon",
    tags: ["Binary Search", "Greedy", "Arrays"],
    difficulty: "Medium",
    popularity: "Very Hot",
    pattern: "Binary search the minimized maximum",
    blurb: "Place all extra parcels; minimize the busiest agent’s load.",
    editorialHref: edutorialPath("minimize-max-parcels"),
    solveHref: solvePath("minimize-max-parcels"),
    oaMeta: "Amazon_OA.pdf pp.4–8 · findMinimumMaximum · delivery agents",
  },
{
    id: "amazon-fewest-box-operations",
    number: 3,
    title: "Fewest Box Operations",
    slug: "fewest-box-operations",
    companyId: "amazon",
    tags: ["Greedy", "Math", "Arrays"],
    difficulty: "Medium",
    popularity: "Hot",
    pattern: "Balance to floor/ceil average",
    blurb: "Min moves so max−min of piles is as small as possible.",
    editorialHref: edutorialPath("fewest-box-operations"),
    solveHref: solvePath("fewest-box-operations"),
    oaMeta: "Amazon_OA.pdf pp.9–12 · getFewestOperations · warehouse piles",
  },
{
    id: "amazon-tournament-winner-count",
    number: 4,
    title: "Tournament Winner Count",
    slug: "tournament-winner-count",
    companyId: "amazon",
    tags: ["Greedy", "Sorting", "Game"],
    difficulty: "Hard",
    popularity: "Hot",
    pattern: "3-card duel · beat ≥2 rounds",
    blurb: "Count players who can defeat every opponent with three boosters.",
    editorialHref: edutorialPath("tournament-winner-count"),
    solveHref: solvePath("tournament-winner-count"),
    oaMeta: "Amazon_OA.pdf pp.13–17 · getWinnerCount · Amazon Games",
  },
{
    id: "amazon-server-power-minimum-sum",
    number: 5,
    title: "Server Power Minimum Sum",
    slug: "server-power-minimum-sum",
    companyId: "amazon",
    tags: ["Greedy", "Arrays", "Difference"],
    difficulty: "Medium",
    popularity: "Warm",
    pattern: "Sum of adjacent drops",
    blurb: "Min sum of range adds to make server power non-decreasing.",
    editorialHref: edutorialPath("server-power-minimum-sum"),
    solveHref: solvePath("server-power-minimum-sum"),
    oaMeta: "Amazon_OA.pdf pp.18–21 · findMinimumSum · AWS servers",
  },
{
    id: "amazon-maximum-reward-points",
    number: 6,
    title: "Maximum Reward Points",
    slug: "maximum-reward-points",
    companyId: "amazon",
    tags: ["Greedy", "Sorting", "Arrays"],
    difficulty: "Easy",
    popularity: "Hot",
    pattern: "Sort desc · max(0, p−i)",
    blurb: "Buy items optimally when each purchase taxes remaining points by 1.",
    editorialHref: edutorialPath("maximum-reward-points"),
    solveHref: solvePath("maximum-reward-points"),
    oaMeta: "Amazon_OA.pdf pp.22–27 · findMaxPoints · Shopping offer",
  },
{
    id: "amazon-minimum-data-center-lag",
    number: 7,
    title: "Minimum Data Center Lag",
    slug: "minimum-data-center-lag",
    companyId: "amazon",
    tags: ["Greedy", "Sorting", "Arrays"],
    difficulty: "Easy",
    popularity: "Warm",
    pattern: "Sort both · Σ |a[i]−b[i]|",
    blurb: "Pair centers with servers on a line for minimum total lag.",
    editorialHref: edutorialPath("minimum-data-center-lag"),
    solveHref: solvePath("minimum-data-center-lag"),
    oaMeta: "Amazon_OA.pdf pp.28–31 · getMinDistance · AWS lag",
  },
{
    id: "amazon-find-valid-sizes",
    number: 8,
    title: "Find Valid Sizes",
    slug: "find-valid-sizes",
    companyId: "amazon",
    tags: ["MEX", "Greedy", "Counting", "Arrays"],
    difficulty: "Hard",
    popularity: "Very Hot",
    pattern: "Prefix cover + frozen n−1",
    blurb: "All achievable MEX values after +1 ops (cap n−1) — O(n) cover test; gap at frozen n−1.",
    editorialHref: edutorialPath("find-valid-sizes"),
    solveHref: solvePath("find-valid-sizes"),
    oaMeta: "Amazon OA · findValidSizes · NOT in Amazon_OA.pdf",
  },
{
    id: "microsoft-dollar-separators",
    number: 1,
    title: "Dollar Separators",
    slug: "dollar-separators",
    companyId: "microsoft",
    tags: ["Binary Search", "Strings", "Prefix"],
    difficulty: "Medium",
    popularity: "Hot",
    pattern: "Monotone check + binary search",
    blurb: "Insert $ after letters in order C — min prefix so equal letters are split.",
    editorialHref: edutorialPath("dollar-separators"),
    solveHref: solvePath("dollar-separators"),
    oaMeta: "Microsoft OA · IIIT Hyderabad · Q1 of 2",
  },
{
    id: "microsoft-same-sum-moves",
    number: 2,
    title: "Same-Sum Moves",
    slug: "same-sum-moves",
    companyId: "microsoft",
    tags: ["DP", "Two Pointers", "Recursion"],
    difficulty: "Hard",
    popularity: "Hot",
    pattern: "Interval DP / memoized ends",
    blurb: "Delete end-pairs with a locked sum — maximize equal-result moves.",
    editorialHref: edutorialPath("same-sum-moves"),
    solveHref: solvePath("same-sum-moves"),
    oaMeta: "Microsoft OA · IIIT Hyderabad · Q2 of 2",
  },
{
    id: "meesho-extremum-subarrays",
    number: 1,
    title: "Extremum Subarrays",
    slug: "extremum-subarrays",
    companyId: "meesho",
    tags: ["Arrays", "Two Pointers", "Subarrays"],
    difficulty: "Medium",
    popularity: "Hot",
    pattern: "Valid segments + last min/max",
    blurb: "Count subarrays with exact min and max — O(n) after cutting illegal values.",
    editorialHref: edutorialPath("extremum-subarrays"),
    solveHref: solvePath("extremum-subarrays"),
    oaMeta: "Meesho OA · IIT Kharagpur · Q1 of 3",
  },
{
    id: "meesho-budget-max-profit",
    number: 2,
    title: "Budget Max Profit",
    slug: "budget-max-profit",
    companyId: "meesho",
    tags: ["Meet in the Middle", "Knapsack", "Bitmask"],
    difficulty: "Hard",
    popularity: "Very Hot",
    pattern: "Split → 2^(n/2) + Pareto query",
    blurb: "0/1 profit under huge budget with n≤36 — meet in the middle (sample answer 7, not 6).",
    editorialHref: edutorialPath("budget-max-profit"),
    solveHref: solvePath("budget-max-profit"),
    oaMeta: "Meesho OA · IIT Kharagpur · Q2 of 3",
  },
{
    id: "meesho-layer-breach-points",
    number: 3,
    title: "Layer Breach Points",
    slug: "layer-breach-points",
    companyId: "meesho",
    tags: ["Simulation", "Prefix Sum", "Arrays"],
    difficulty: "Medium",
    popularity: "Hot",
    pattern: "Forward drain from each start",
    blurb: "From each start with energy k, breach forward and score on remaining energy.",
    editorialHref: edutorialPath("layer-breach-points"),
    solveHref: solvePath("layer-breach-points"),
    oaMeta: "Meesho OA · IIT Kharagpur · Q3 of 3",
  },
  {
    id: "adobe-maximum-gross-value",
    number: 1,
    title: "Maximum Gross Value",
    slug: "maximum-gross-value",
    companyId: "adobe",
    tags: ["Arrays", "Prefix Sum", "Optimization"],
    difficulty: "Medium",
    popularity: "Hot",
    pattern: "Prefix cuts + left/right max",
    blurb: "Max signed four-segment split — rewrite with prefixes, O(n) side maxima.",
    editorialHref: edutorialPath("maximum-gross-value"),
    solveHref: solvePath("maximum-gross-value"),
    oaMeta: "Adobe OA · Maximum Gross Value",
  },
  {
    id: "adobe-maximum-reachable-value",
    number: 2,
    title: "Maximum Reachable Value",
    slug: "maximum-reachable-value",
    companyId: "adobe",
    tags: ["Math", "Greedy"],
    difficulty: "Medium",
    popularity: "Hot",
    pattern: "Parity + leftover steps",
    blurb: "Walk x→y with ≤ steps of ±1 — max coordinate visited, or -1.",
    editorialHref: edutorialPath("maximum-reachable-value"),
    solveHref: solvePath("maximum-reachable-value"),
    oaMeta: "Adobe OA · Step budget",
  },
  {
    id: "adobe-minimum-absolute-difference-pairs",
    number: 3,
    title: "Minimum Absolute Difference Pairs",
    slug: "minimum-absolute-difference-pairs",
    companyId: "adobe",
    tags: ["Arrays", "Sorting"],
    difficulty: "Easy",
    popularity: "Warm",
    pattern: "Sort · adjacent min gaps",
    blurb: "All pairs achieving the minimum absolute difference after sorting.",
    editorialHref: edutorialPath("minimum-absolute-difference-pairs"),
    solveHref: solvePath("minimum-absolute-difference-pairs"),
    oaMeta: "Adobe OA · Min diff pairs",
  },
  {
    id: "flipkart-count-subarrays-xor-k",
    number: 1,
    title: "Count Subarrays with XOR K",
    slug: "count-subarrays-xor-k",
    companyId: "flipkart",
    tags: ["Arrays", "Prefix XOR", "Hash Map"],
    difficulty: "Medium",
    popularity: "Very Hot",
    pattern: "Prefix XOR + frequency map",
    blurb: "Count subarrays with XOR = k — same map trick as sum = k, with ⊕.",
    editorialHref: edutorialPath("count-subarrays-xor-k"),
    solveHref: solvePath("count-subarrays-xor-k"),
    oaMeta: "Flipkart OA · Prefix XOR",
  },
  {
    id: "flipkart-subarray-sum-equals-k",
    number: 2,
    title: "Subarray Sum Equals K",
    slug: "subarray-sum-equals-k",
    companyId: "flipkart",
    tags: ["Arrays", "Prefix Sum", "Hash Map"],
    difficulty: "Medium",
    popularity: "Hot",
    pattern: "Prefix sum + frequency map",
    blurb: "Count subarrays summing to k — works with negatives; map, not two pointers.",
    editorialHref: edutorialPath("subarray-sum-equals-k"),
    solveHref: solvePath("subarray-sum-equals-k"),
    oaMeta: "Flipkart OA · Prefix sum",
  },
  {
    id: "flipkart-longest-consecutive-sequence",
    number: 3,
    title: "Longest Consecutive Sequence",
    slug: "longest-consecutive-sequence",
    companyId: "flipkart",
    tags: ["Arrays", "Hash Set"],
    difficulty: "Medium",
    popularity: "Hot",
    pattern: "HashSet run starts",
    blurb: "Longest consecutive run in O(n) — only expand from values missing a predecessor.",
    editorialHref: edutorialPath("longest-consecutive-sequence"),
    solveHref: solvePath("longest-consecutive-sequence"),
    oaMeta: "Flipkart OA · HashSet",
  },
  {
    id: "deshaw-divisible-substrings",
    number: 1,
    title: "Divisible Substrings",
    slug: "divisible-substrings",
    companyId: "deshaw",
    tags: ["Strings", "Brute Force", "Prefix Sum"],
    difficulty: "Easy",
    popularity: "Hot",
    pattern: "Mapped values + O(n²) running sum",
    blurb: "Map letters to 1..9, count substrings whose value-sum divides length — n≤1000.",
    editorialHref: edutorialPath("divisible-substrings"),
    solveHref: solvePath("divisible-substrings"),
    oaMeta: "D. E. Shaw OA · Q1 · 20 min",
  },
  {
    id: "deshaw-airport-scanner",
    number: 2,
    title: "Airport Scanner",
    slug: "airport-scanner",
    companyId: "deshaw",
    tags: ["Simulation", "Queues"],
    difficulty: "Medium",
    popularity: "Very Hot",
    pattern: "Two queues + direction preference",
    blurb: "One-lane scanner — sticky direction, else prefer departures (LC 2534 twin).",
    editorialHref: edutorialPath("airport-scanner"),
    solveHref: solvePath("airport-scanner"),
    oaMeta: "D. E. Shaw OA · Q2 · 30 min",
  },
  {
    id: "deshaw-nearest-sensor",
    number: 3,
    title: "Nearest Sensor",
    slug: "nearest-sensor",
    companyId: "deshaw",
    tags: ["Hash Map", "Sorting", "Geometry"],
    difficulty: "Hard",
    popularity: "Hot",
    pattern: "Group by row/col · adjacent neighbors",
    blurb: "Nearest same-row/col sensor per query — sort each line, only ±1 neighbors.",
    editorialHref: edutorialPath("nearest-sensor"),
    solveHref: solvePath("nearest-sensor"),
    oaMeta: "D. E. Shaw OA · Q3 · 30 min",
  },
  {
    id: "uber-final-prices-with-special-discount",
    number: 1,
    title: "Final Prices With a Special Discount",
    slug: "final-prices-with-special-discount",
    companyId: "uber",
    tags: ["Arrays", "Stack", "Monotonic Stack"],
    difficulty: "Easy",
    popularity: "Hot",
    pattern: "Next smaller-or-equal to the right",
    blurb: "Discount = first later price ≤ current — mono stack beats nested scan.",
    editorialHref: edutorialPath("final-prices-with-special-discount"),
    solveHref: solvePath("final-prices-with-special-discount"),
    oaMeta: "Uber OA · Monotonic stack",
  },
  {
    id: "uber-longest-subarray-absolute-diff-limit",
    number: 2,
    title: "Longest Subarray Absolute Diff Limit",
    slug: "longest-subarray-absolute-diff-limit",
    companyId: "uber",
    tags: ["Arrays", "Sliding Window", "Deque"],
    difficulty: "Medium",
    popularity: "Very Hot",
    pattern: "Two deques · max−min window",
    blurb: "Longest window with max − min ≤ limit — two mono deques, O(n).",
    editorialHref: edutorialPath("longest-subarray-absolute-diff-limit"),
    solveHref: solvePath("longest-subarray-absolute-diff-limit"),
    oaMeta: "Uber OA · Sliding window",
  },
  {
    id: "uber-jump-game-prime-3-steps",
    number: 3,
    title: "Jump Game with Prime-3 Steps",
    slug: "jump-game-prime-3-steps",
    companyId: "uber",
    tags: ["Arrays", "DP", "Math", "Sieve"],
    difficulty: "Hard",
    popularity: "Very Hot",
    pattern: "Sieve primes ending in 3 + path DP",
    blurb: "Max score jumping +1 or +prime ending in 3 — sieve the jump set, then DP.",
    editorialHref: edutorialPath("jump-game-prime-3-steps"),
    solveHref: solvePath("jump-game-prime-3-steps"),
    oaMeta: "Uber OA · Jump Game Prime",
  },
  {
    id: "meta-same-letter-words",
    number: 1,
    title: "Same-Letter Words",
    slug: "same-letter-words",
    companyId: "meta",
    tags: ["Strings", "Parsing"],
    difficulty: "Easy",
    popularity: "Hot",
    pattern: "Split words · case-insensitive ends",
    blurb: "Count words whose first and last letters match ignoring case.",
    editorialHref: edutorialPath("same-letter-words"),
    solveHref: solvePath("same-letter-words"),
    oaMeta: "Meta OA · Strings",
  },
  {
    id: "meta-min-increments-step-sequence",
    number: 2,
    title: "Min Increments for ±1 Sequence",
    slug: "min-increments-step-sequence",
    companyId: "meta",
    tags: ["Arrays", "Math", "Greedy"],
    difficulty: "Medium",
    popularity: "Hot",
    pattern: "Force ascending / descending ±1",
    blurb: "Only increase elements to a ±1 staircase — take the cheaper direction.",
    editorialHref: edutorialPath("min-increments-step-sequence"),
    solveHref: solvePath("min-increments-step-sequence"),
    oaMeta: "Meta OA · Array shaping",
  },
  {
    id: "meta-count-fully-used-batteries",
    number: 3,
    title: "Count Fully Used Batteries",
    slug: "count-fully-used-batteries",
    companyId: "meta",
    tags: ["Simulation", "Arrays"],
    difficulty: "Hard",
    popularity: "Very Hot",
    pattern: "Cyclic battery ring · readyAt",
    blurb: "Stay on for t minutes — count full depletions; never count the partial tail.",
    editorialHref: edutorialPath("count-fully-used-batteries"),
    solveHref: solvePath("count-fully-used-batteries"),
    oaMeta: "Meta OA · Battery simulation",
  },
  {
    id: "medianet-max-score-from-ends",
    number: 1,
    title: "Max Score from Ends",
    slug: "max-score-from-ends",
    companyId: "medianet",
    tags: ["Arrays", "Sliding Window", "Prefix Sum"],
    difficulty: "Medium",
    popularity: "Very Hot",
    pattern: "Take B from left/right ends",
    blurb: "Pick exactly B elements from the ends — slide from all-left to all-right.",
    editorialHref: edutorialPath("max-score-from-ends"),
    solveHref: solvePath("max-score-from-ends"),
    oaMeta: "Media.net OA · Ends window",
  },
  {
    id: "medianet-closest-subarray-sum-queries",
    number: 2,
    title: "Closest Subarray Sum Queries",
    slug: "closest-subarray-sum-queries",
    companyId: "medianet",
    tags: ["Arrays", "Prefix Sum", "Binary Search"],
    difficulty: "Hard",
    popularity: "Hot",
    pattern: "Closest |sum − T| per query",
    blurb: "For each target, return [L,R] whose subarray sum is closest (lex tie-break).",
    editorialHref: edutorialPath("closest-subarray-sum-queries"),
    solveHref: solvePath("closest-subarray-sum-queries"),
    oaMeta: "Media.net OA · Prefix queries",
  },
  {
    id: "medianet-maximum-triplet-value",
    number: 3,
    title: "Maximum Triplet Value",
    slug: "maximum-triplet-value",
    companyId: "medianet",
    tags: ["Arrays", "Greedy"],
    difficulty: "Easy",
    popularity: "Hot",
    pattern: "Track max left & max (left − mid)",
    blurb: "Max (nums[i]−nums[j])*nums[k] for i<j<k — one-pass maxima.",
    editorialHref: edutorialPath("maximum-triplet-value"),
    solveHref: solvePath("maximum-triplet-value"),
    oaMeta: "Media.net OA · Ordered triplet",
  },
  {
    id: "accenture-can-split-even",
    number: 1,
    title: "Can Split Into Even Halves",
    slug: "can-split-even",
    companyId: "accenture",
    tags: ["Math", "Parity"],
    difficulty: "Easy",
    popularity: "Hot",
    pattern: "Even + even partition",
    blurb: "Write n as two positive even integers — parity + n ≥ 4.",
    editorialHref: edutorialPath("can-split-even"),
    solveHref: solvePath("can-split-even"),
    oaMeta: "Accenture OA · Even split",
  },
  {
    id: "accenture-circular-house-tasks",
    number: 2,
    title: "Circular House Tasks",
    slug: "circular-house-tasks",
    companyId: "accenture",
    tags: ["Simulation", "Math"],
    difficulty: "Easy",
    popularity: "Very Hot",
    pattern: "One-way ring distances",
    blurb: "Houses on a circle, only move forward from 1 — sum task hops.",
    editorialHref: edutorialPath("circular-house-tasks"),
    solveHref: solvePath("circular-house-tasks"),
    oaMeta: "Accenture OA · Circular lanes",
  },
  {
    id: "accenture-sum-of-divisors",
    number: 3,
    title: "Sum of Divisors",
    slug: "sum-of-divisors",
    companyId: "accenture",
    tags: ["Math", "Number Theory"],
    difficulty: "Easy",
    popularity: "Warm",
    pattern: "Divisor enumeration",
    blurb: "σ(n) via √n factor pairs — classic OA warm-up.",
    editorialHref: edutorialPath("sum-of-divisors"),
    solveHref: solvePath("sum-of-divisors"),
    oaMeta: "Accenture OA · Divisor sum",
  },
  {
    id: "accenture-count-and-xor-pairs",
    number: 4,
    title: "Count AND-XOR Pairs",
    slug: "count-and-xor-pairs",
    companyId: "accenture",
    tags: ["Bit Manipulation", "Arrays"],
    difficulty: "Medium",
    popularity: "Hot",
    pattern: "Pairwise bit inequality",
    blurb: "Count pairs with (a&b) ≥ (a^b) — rewrite as 2·(a&b) ≥ (a|b).",
    editorialHref: edutorialPath("count-and-xor-pairs"),
    solveHref: solvePath("count-and-xor-pairs"),
    oaMeta: "Accenture OA · Bit pairs",
  },
  {
    id: "accenture-count-valid-248",
    number: 5,
    title: "Count Valid 2-4-8 Numbers",
    slug: "count-valid-248",
    companyId: "accenture",
    tags: ["Math", "Digits"],
    difficulty: "Medium",
    popularity: "Hot",
    pattern: "Digit frequency constraint",
    blurb: "Count [1,n] where digits 2,4,8 appear equally and nonzero.",
    editorialHref: edutorialPath("count-valid-248"),
    solveHref: solvePath("count-valid-248"),
    oaMeta: "Accenture OA · Valid 248",
  },
  {
    id: "accenture-large-small-sum",
    number: 6,
    title: "Large Small Sum",
    slug: "large-small-sum",
    companyId: "accenture",
    tags: ["Arrays", "Sorting"],
    difficulty: "Easy",
    popularity: "Hot",
    pattern: "Parity indices extremes",
    blurb: "2nd-max on even indices + 2nd-min on odd indices (length ≤ 3 → 0).",
    editorialHref: edutorialPath("large-small-sum"),
    solveHref: solvePath("large-small-sum"),
    oaMeta: "Accenture OA · LargeSmallSum",
  },
  {
    id: "accenture-decreased-stock-days",
    number: 7,
    title: "Decreased Stock Days",
    slug: "decreased-stock-days",
    companyId: "accenture",
    tags: ["Arrays", "Counting"],
    difficulty: "Easy",
    popularity: "Warm",
    pattern: "Count negatives",
    blurb: "Financial Dataset OA — count strictly negative closing prices.",
    editorialHref: edutorialPath("decreased-stock-days"),
    solveHref: solvePath("decreased-stock-days"),
    oaMeta: "Accenture OA · Financial Dataset",
  },
];

export const SHEET_DIFFICULTIES: SheetDifficulty[] = ["Easy", "Medium", "Hard"];
export const SHEET_POPULARITIES: SheetPopularity[] = ["Very Hot", "Hot", "Warm", "Cold"];

export type SheetFilters = {
  companyId: string | "all";
  difficulty: SheetDifficulty | "all";
  /** `trending` = Hot + Very Hot (LeetCode-style band). */
  popularity: SheetPopularity | "all" | "trending";
  tag: string | "all";
  query: string;
};

export const DEFAULT_SHEET_FILTERS: SheetFilters = {
  companyId: "google",
  difficulty: "all",
  popularity: "all",
  tag: "all",
  query: "",
};

export function sheetCompanyById(id: string): SheetCompany | undefined {
  return SHEET_COMPANIES.find((c) => c.id === id);
}

export function sheetTags(problems: SheetProblem[] = SHEET_PROBLEMS): string[] {
  return [...new Set(problems.flatMap((p) => p.tags))].sort();
}

export function problemsForCompany(
  problems: SheetProblem[],
  companyId: string | "all",
): SheetProblem[] {
  const list =
    companyId === "all" ? problems : problems.filter((p) => p.companyId === companyId);
  return [...list].sort((a, b) => a.number - b.number || a.title.localeCompare(b.title));
}

export function filterSheetProblems(
  problems: SheetProblem[],
  filters: SheetFilters,
): SheetProblem[] {
  const q = filters.query.trim().toLowerCase();
  return problems
    .filter((p) => {
      if (filters.companyId !== "all" && p.companyId !== filters.companyId) return false;
      if (filters.difficulty !== "all" && p.difficulty !== filters.difficulty) return false;
      if (filters.popularity === "trending") {
        if (p.popularity !== "Hot" && p.popularity !== "Very Hot") return false;
      } else if (filters.popularity !== "all" && p.popularity !== filters.popularity) {
        return false;
      }
      if (filters.tag !== "all" && !p.tags.includes(filters.tag)) return false;
      if (!q) return true;
      const hay =
        `${p.title} ${p.slug} ${p.pattern} ${p.tags.join(" ")} ${p.oaMeta ?? ""} ${p.blurb}`.toLowerCase();
      return hay.includes(q) || p.slug === q;
    })
    .sort((a, b) => a.number - b.number || a.title.localeCompare(b.title));
}

export function companyProblemCount(
  problems: SheetProblem[],
  companyId: string,
): number {
  return problems.filter((p) => p.companyId === companyId).length;
}

/** Deep-link a single problem on the sheet (`?company=&problem=`). */
export function sheetProblemPath(problem: Pick<SheetProblem, "companyId" | "slug">) {
  const params = new URLSearchParams({
    company: problem.companyId,
    problem: problem.slug,
  });
  return `${DEVELOPER_PRO_SHEET_PATH}?${params.toString()}`;
}

/** First problem per company — landing band under the hero (5 packs). */
export function landingSheetProblems(limit = 5): SheetProblem[] {
  const seen = new Set<string>();
  const out: SheetProblem[] = [];
  for (const p of SHEET_PROBLEMS) {
    if (seen.has(p.companyId)) continue;
    seen.add(p.companyId);
    out.push(p);
    if (out.length >= limit) break;
  }
  return out;
}

/** Sitting / round label for sidebar topic groups. */
export function problemTopic(problem: SheetProblem): string {
  if (problem.oaMeta) {
    return problem.oaMeta.replace(/\s*·\s*Q\d+.*$/i, "").trim() || problem.oaMeta;
  }
  return problem.pattern || "General";
}

export function groupProblemsByTopic(
  problems: SheetProblem[],
): { topic: string; problems: SheetProblem[] }[] {
  const map = new Map<string, SheetProblem[]>();
  for (const p of problems) {
    const topic = problemTopic(p);
    const list = map.get(topic);
    if (list) list.push(p);
    else map.set(topic, [p]);
  }
  return [...map.entries()].map(([topic, items]) => ({
    topic,
    problems: items,
  }));
}
