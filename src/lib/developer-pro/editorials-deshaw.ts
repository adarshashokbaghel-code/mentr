/** D. E. Shaw IIT Bhubaneswar OA 2025 — three timed DSA questions. */

import type {
  EditorialCodeLine,
  EditorialProblem,
} from "@/lib/developer-pro/editorials";

const SITTING = "D. E. Shaw Online Assessment — IIT Bhubaneswar 2025 (SDE Intern)";
const FORMAT =
  "Three questions, separate timers (20 / 30 / 30). Attempt in order; no return to a previous question. Original Loop practice framing — samples match the classic statements below.";

/* ═══════════════════════════════════════════════
   Q1 — Divisible Substrings
   ═══════════════════════════════════════════════ */

const DIV_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def val(c):", note: "Map letter → 1..9." },
  { code: "    return (ord(c) - ord('a') + 1) // 3 + 1" },
  { code: "" },
  { code: "def count_divisible_substrings(s):", note: "Resum every L..R from scratch." },
  { code: "    n = len(s)" },
  { code: "    ans = 0" },
  { code: "    for L in range(n):" },
  { code: "        for R in range(L, n):" },
  { code: "            sm = sum(val(s[i]) for i in range(L, R + 1))" },
  { code: "            if sm % (R - L + 1) == 0:" },
  { code: "                ans += 1" },
  { code: "    return ans" },
];

const DIV_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function val(c) {" },
  { code: "  return Math.floor((c.charCodeAt(0) - 96) / 3) + 1;" },
  { code: "}" },
  { code: "" },
  { code: "function countDivisibleSubstrings(s) {" },
  { code: "  const n = s.length; let ans = 0;" },
  { code: "  for (let L = 0; L < n; L++) {" },
  { code: "    for (let R = L; R < n; R++) {" },
  { code: "      let sm = 0;" },
  { code: "      for (let i = L; i <= R; i++) sm += val(s[i]);" },
  { code: "      if (sm % (R - L + 1) === 0) ans++;" },
  { code: "    }" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

const DIV_OPT_PY: EditorialCodeLine[] = [
  { code: "def val(c):" },
  { code: "    return (ord(c) - ord('a') + 1) // 3 + 1" },
  { code: "" },
  { code: "def count_divisible_substrings(s):", note: "Running sum — O(n²) is enough." },
  { code: "    n = len(s)" },
  { code: "    a = [val(c) for c in s]" },
  { code: "    ans = 0" },
  { code: "    for L in range(n):" },
  { code: "        sm = 0" },
  { code: "        for R in range(L, n):" },
  { code: "            sm += a[R]" },
  { code: "            if sm % (R - L + 1) == 0:" },
  { code: "                ans += 1" },
  { code: "    return ans" },
];

const DIV_OPT_JS: EditorialCodeLine[] = [
  { code: "function val(c) {" },
  { code: "  return Math.floor((c.charCodeAt(0) - 96) / 3) + 1;" },
  { code: "}" },
  { code: "" },
  { code: "function countDivisibleSubstrings(s) {" },
  { code: "  const n = s.length;" },
  { code: "  const a = [...s].map(val);" },
  { code: "  let ans = 0;" },
  { code: "  for (let L = 0; L < n; L++) {" },
  { code: "    let sm = 0;" },
  { code: "    for (let R = L; R < n; R++) {" },
  { code: "      sm += a[R];" },
  { code: "      if (sm % (R - L + 1) === 0) ans++;" },
  { code: "    }" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

/* ═══════════════════════════════════════════════
   Q2 — Airport Scanner (≈ LC 2534 Time to Cross a Bridge / door)
   ═══════════════════════════════════════════════ */

const DOOR_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def door_times(arrival, state):", note: "Rescan pending people each tick." },
  { code: "    n = len(arrival)" },
  { code: "    ans = [-1] * n" },
  { code: "    done = [False] * n" },
  { code: "    t, last, left = 0, None, n" },
  { code: "    while left:" },
  { code: "        wait0, wait1 = [], []" },
  { code: "        for i in range(n):" },
  { code: "            if done[i] or arrival[i] > t: continue" },
  { code: "            (wait0 if state[i] == 0 else wait1).append(i)" },
  { code: "        if not wait0 and not wait1:" },
  { code: "            t = min(arrival[i] for i in range(n) if not done[i])" },
  { code: "            last = None" },
  { code: "            continue" },
  { code: "        if last == 0 and wait0: idx = wait0[0]" },
  { code: "        elif last == 1 and wait1: idx = wait1[0]" },
  { code: "        elif wait1: idx = wait1[0]" },
  { code: "        else: idx = wait0[0]" },
  { code: "        ans[idx] = t; done[idx] = True; last = state[idx]" },
  { code: "        t += 1; left -= 1" },
  { code: "    return ans" },
];

const DOOR_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function doorTimes(arrival, state) {" },
  { code: "  const n = arrival.length;" },
  { code: "  const ans = Array(n).fill(-1);" },
  { code: "  const done = Array(n).fill(false);" },
  { code: "  let t = 0, last = null, left = n;" },
  { code: "  while (left) {" },
  { code: "    const wait0 = [], wait1 = [];" },
  { code: "    for (let i = 0; i < n; i++) {" },
  { code: "      if (done[i] || arrival[i] > t) continue;" },
  { code: "      (state[i] === 0 ? wait0 : wait1).push(i);" },
  { code: "    }" },
  { code: "    if (!wait0.length && !wait1.length) {" },
  { code: "      t = Math.min(...arrival.filter((_, i) => !done[i]));" },
  { code: "      last = null; continue;" },
  { code: "    }" },
  { code: "    let idx;" },
  { code: "    if (last === 0 && wait0.length) idx = wait0[0];" },
  { code: "    else if (last === 1 && wait1.length) idx = wait1[0];" },
  { code: "    else if (wait1.length) idx = wait1[0];" },
  { code: "    else idx = wait0[0];" },
  { code: "    ans[idx] = t; done[idx] = true; last = state[idx];" },
  { code: "    t++; left--;" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

const DOOR_OPT_PY: EditorialCodeLine[] = [
  { code: "from collections import deque" },
  { code: "" },
  { code: "def door_times(arrival, state):", note: "Two queues + last direction." },
  { code: "    n = len(arrival)" },
  { code: "    ans = [0] * n" },
  { code: "    q0, q1 = deque(), deque()  # arrive=0, depart=1" },
  { code: "    i, t, last = 0, 0, None" },
  { code: "    while i < n or q0 or q1:" },
  { code: "        while i < n and arrival[i] <= t:" },
  { code: "            (q0 if state[i] == 0 else q1).append(i)" },
  { code: "            i += 1" },
  { code: "        if not q0 and not q1:" },
  { code: "            if i < n:" },
  { code: "                t = arrival[i]" },
  { code: "                last = None", note: "Idle gap — reset preference." },
  { code: "            continue" },
  { code: "        if last == 0 and q0:" },
  { code: "            idx = q0.popleft()" },
  { code: "        elif last == 1 and q1:" },
  { code: "            idx = q1.popleft()" },
  { code: "        elif q1:", note: "Idle → departures first." },
  { code: "            idx = q1.popleft()" },
  { code: "        else:" },
  { code: "            idx = q0.popleft()" },
  { code: "        ans[idx] = t" },
  { code: "        last = state[idx]" },
  { code: "        t += 1" },
  { code: "    return ans" },
];

const DOOR_OPT_JS: EditorialCodeLine[] = [
  { code: "function doorTimes(arrival, state) {" },
  { code: "  const n = arrival.length;" },
  { code: "  const ans = Array(n).fill(0);" },
  { code: "  const q0 = [], q1 = [];" },
  { code: "  let i = 0, t = 0, last = null;" },
  { code: "  while (i < n || q0.length || q1.length) {" },
  { code: "    while (i < n && arrival[i] <= t) {" },
  { code: "      (state[i] === 0 ? q0 : q1).push(i);" },
  { code: "      i++;" },
  { code: "    }" },
  { code: "    if (!q0.length && !q1.length) {" },
  { code: "      if (i < n) { t = arrival[i]; last = null; }" },
  { code: "      continue;" },
  { code: "    }" },
  { code: "    let idx;" },
  { code: "    if (last === 0 && q0.length) idx = q0.shift();" },
  { code: "    else if (last === 1 && q1.length) idx = q1.shift();" },
  { code: "    else if (q1.length) idx = q1.shift();" },
  { code: "    else idx = q0.shift();" },
  { code: "    ans[idx] = t;" },
  { code: "    last = state[idx];" },
  { code: "    t++;" },
  { code: "  }" },
  { code: "  return ans;" },
  { code: "}" },
];

/* ═══════════════════════════════════════════════
   Q3 — Nearest Sensor
   ═══════════════════════════════════════════════ */

const SENSOR_BRUTE_PY: EditorialCodeLine[] = [
  { code: "def nearest_sensors(sensors, queries):", note: "For each query, scan all others." },
  { code: "    by_id = {sid: (x, y) for sid, x, y in sensors}" },
  { code: "    out = []" },
  { code: "    for q in queries:" },
  { code: "        x, y = by_id[q]" },
  { code: "        best = None  # (dist, sid)" },
  { code: "        for sid, sx, sy in sensors:" },
  { code: "            if sid == q: continue" },
  { code: "            if sx != x and sy != y: continue" },
  { code: "            d = abs(sx - x) + abs(sy - y)" },
  { code: "            if best is None or d < best[0] or (d == best[0] and sid < best[1]):" },
  { code: "                best = (d, sid)" },
  { code: "        out.append(best[1] if best else 'NONE')" },
  { code: "    return out" },
];

const SENSOR_BRUTE_JS: EditorialCodeLine[] = [
  { code: "function nearestSensors(sensors, queries) {" },
  { code: "  const byId = new Map(sensors.map(([id, x, y]) => [id, [x, y]]));" },
  { code: "  return queries.map((q) => {" },
  { code: "    const [x, y] = byId.get(q);" },
  { code: "    let best = null;" },
  { code: "    for (const [sid, sx, sy] of sensors) {" },
  { code: "      if (sid === q) continue;" },
  { code: "      if (sx !== x && sy !== y) continue;" },
  { code: "      const d = Math.abs(sx - x) + Math.abs(sy - y);" },
  { code: "      if (!best || d < best[0] || (d === best[0] && sid < best[1]))" },
  { code: "        best = [d, sid];" },
  { code: "    }" },
  { code: "    return best ? best[1] : 'NONE';" },
  { code: "  });" },
  { code: "}" },
];

const SENSOR_OPT_PY: EditorialCodeLine[] = [
  { code: "def nearest_sensors(sensors, queries):", note: "Only ±1 neighbor per row/col." },
  { code: "    by_id = {}" },
  { code: "    by_x, by_y = {}, {}" },
  { code: "    for sid, x, y in sensors:" },
  { code: "        by_id[sid] = (x, y)" },
  { code: "        by_x.setdefault(x, []).append((y, sid))" },
  { code: "        by_y.setdefault(y, []).append((x, sid))" },
  { code: "    for lst in by_x.values(): lst.sort()" },
  { code: "    for lst in by_y.values(): lst.sort()" },
  { code: "    pos_x, pos_y = {}, {}" },
  { code: "    for x, lst in by_x.items():" },
  { code: "        for i, (_, sid) in enumerate(lst):" },
  { code: "            pos_x[sid] = (x, i)" },
  { code: "    for y, lst in by_y.items():" },
  { code: "        for i, (_, sid) in enumerate(lst):" },
  { code: "            pos_y[sid] = (y, i)" },
  { code: "" },
  { code: "    def consider(best, cand, dist):" },
  { code: "        if cand is None: return best" },
  { code: "        if best is None or dist < best[0] or (dist == best[0] and cand < best[1]):" },
  { code: "            return (dist, cand)" },
  { code: "        return best" },
  { code: "" },
  { code: "    out = []" },
  { code: "    for q in queries:" },
  { code: "        x, y = by_id[q]" },
  { code: "        best = None" },
  { code: "        xi, i = pos_x[q]; col = by_x[xi]" },
  { code: "        if i > 0:" },
  { code: "            y2, sid = col[i - 1]" },
  { code: "            best = consider(best, sid, abs(y - y2))" },
  { code: "        if i + 1 < len(col):" },
  { code: "            y2, sid = col[i + 1]" },
  { code: "            best = consider(best, sid, abs(y - y2))" },
  { code: "        yi, j = pos_y[q]; row = by_y[yi]" },
  { code: "        if j > 0:" },
  { code: "            x2, sid = row[j - 1]" },
  { code: "            best = consider(best, sid, abs(x - x2))" },
  { code: "        if j + 1 < len(row):" },
  { code: "            x2, sid = row[j + 1]" },
  { code: "            best = consider(best, sid, abs(x - x2))" },
  { code: "        out.append(best[1] if best else 'NONE')" },
  { code: "    return out" },
];

const SENSOR_OPT_JS: EditorialCodeLine[] = [
  { code: "function nearestSensors(sensors, queries) {" },
  { code: "  const byId = new Map();" },
  { code: "  const byX = new Map(), byY = new Map();" },
  { code: "  for (const [sid, x, y] of sensors) {" },
  { code: "    byId.set(sid, [x, y]);" },
  { code: "    if (!byX.has(x)) byX.set(x, []);" },
  { code: "    if (!byY.has(y)) byY.set(y, []);" },
  { code: "    byX.get(x).push([y, sid]);" },
  { code: "    byY.get(y).push([x, sid]);" },
  { code: "  }" },
  { code: "  for (const lst of byX.values()) lst.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1));" },
  { code: "  for (const lst of byY.values()) lst.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1));" },
  { code: "  const posX = new Map(), posY = new Map();" },
  { code: "  for (const [x, lst] of byX) lst.forEach(([, sid], i) => posX.set(sid, [x, i]));" },
  { code: "  for (const [y, lst] of byY) lst.forEach(([, sid], i) => posY.set(sid, [y, i]));" },
  { code: "" },
  { code: "  const consider = (best, cand, dist) => {" },
  { code: "    if (cand == null) return best;" },
  { code: "    if (!best || dist < best[0] || (dist === best[0] && cand < best[1]))" },
  { code: "      return [dist, cand];" },
  { code: "    return best;" },
  { code: "  };" },
  { code: "" },
  { code: "  return queries.map((q) => {" },
  { code: "    const [x, y] = byId.get(q);" },
  { code: "    let best = null;" },
  { code: "    const [, i] = posX.get(q); const col = byX.get(x);" },
  { code: "    if (i > 0) best = consider(best, col[i - 1][1], Math.abs(y - col[i - 1][0]));" },
  { code: "    if (i + 1 < col.length) best = consider(best, col[i + 1][1], Math.abs(y - col[i + 1][0]));" },
  { code: "    const [, j] = posY.get(q); const row = byY.get(y);" },
  { code: "    if (j > 0) best = consider(best, row[j - 1][1], Math.abs(x - row[j - 1][0]));" },
  { code: "    if (j + 1 < row.length) best = consider(best, row[j + 1][1], Math.abs(x - row[j + 1][0]));" },
  { code: "    return best ? best[1] : 'NONE';" },
  { code: "  });" },
  { code: "}" },
];

export const DESHAW_PROBLEMS: EditorialProblem[] = [
  {
    slug: "divisible-substrings",
    title: "Divisible Substrings",
    companyId: "deshaw",
    company: "D. E. Shaw",
    role: "SDE Intern",
    place: "IIT Bhubaneswar OA 2025",
    timeLimit: "20 minutes (Q1)",
    maxScore: "Shared sitting",
    difficulty: "Easy",
    tags: ["Strings", "Brute Force", "Prefix Sum"],
    pattern: "Mapped values + O(n²) running sum",
    sourceNote:
      "Seeded from D. E. Shaw IIT BBS OA 2025 discuss write-ups — original Loop practice framing. Character map: val(c) = (c−'a'+1)//3 + 1.",
    description:
      "Count substrings whose mapped letter-sum is divisible by substring length (n ≤ 1000).",
    promise: "Map letters once, then a tight O(n²) double loop finishes the 20-minute slot.",
    background: [
      SITTING,
      FORMAT,
      "Q1 is the warm-up: n ≤ 1000 so quadratic is intentional. The trap is getting the letter→value map wrong under time pressure.",
    ],
    statement: [
      "You are given a string s of lowercase English letters (length ≤ 1000).",
      "Map each character c to an integer value: val(c) = ⌊(c − 'a' + 1) / 3⌋ + 1.",
      "Examples: 'a','b' → 1; 'c','d','e' → 2; …; 'x','y','z' → 9.",
      "Count the number of contiguous substrings where the sum of mapped values is divisible by the substring’s length.",
    ],
    plainTalk: [
      "Every single character is always divisible (length 1).",
      "For longer chunks, keep a running sum as you expand the right end — never re-sum from scratch.",
    ],
    inputFormat: [
      "countDivisibleSubstrings(s) / count_divisible_substrings(s)",
      "s — lowercase string",
    ],
    outputFormat: ["One integer — number of qualifying substrings."],
    constraints: ["1 ≤ |s| ≤ 1000", "s consists of lowercase English letters"],
    examples: [
      {
        title: "Sample 1",
        input: 's = "a"',
        output: "1",
        note: "Single letter always counts.",
      },
      {
        title: "Sample 2",
        input: 's = "abc"',
        output: "4",
        note: "vals [1,1,2]. Qualifying: a, b, c, ab (1+1 divisible by 2).",
      },
      {
        title: "Sample 3",
        input: 's = "aaa"',
        output: "6",
        note: "All six substrings work (vals all 1).",
      },
    ],
    intuition: [
      "Precompute a[i] = val(s[i]).",
      "For each L, expand R with sm += a[R]; if sm % len == 0, count it.",
      "n ≤ 1000 ⇒ ~5e5 ops — fine for the 20-minute question.",
    ],
    pictureCaption: "Letter strip → 1..9 values; every L..R window checks sum % length.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Resum every window",
        vibe: "Correct. Cubed — don’t ship.",
        whyTry: "Triple loop makes the map obvious before you optimize.",
        steps: [
          "For each L..R, sum val(s[i]) over i ∈ [L,R].",
          "If sum % (R−L+1) == 0, increment.",
        ],
        worksWhen: "Tiny strings for hand-check.",
        breaksWhen: "n = 1000 → O(n³) can TLE.",
        complexity: "O(n³) time, O(1) space.",
        timeComplexity: "O(n^3)",
        spaceComplexity: "O(1)",
        complexityProblem: [
          "Inner sum is the waste.",
          "Interview: “Running sum drops it to O(n²).”",
        ],
        code: { python: DIV_BRUTE_PY, javascript: DIV_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Running sum O(n²)",
        vibe: "OA finish for Q1.",
        whyTry: "n ≤ 1000 — quadratic is the intended bar.",
        steps: [
          "Map the string once into an array of values.",
          "For each L, set sm = 0; for R ≥ L, sm += a[R], test divisibility.",
        ],
        worksWhen: "Exactly this “sum divisible by length” shape with small n.",
        breaksWhen: "n hits 1e5 — then you need number-theory tricks (not this OA).",
        complexity: "O(n²) time, O(n) space.",
        timeComplexity: "O(n^2)",
        spaceComplexity: "O(n)",
        interviewFix: [
          "1 · Write the val(c) formula on paper first.",
          "2 · Hand-check 'abc' → 4.",
          "3 · Say out loud: “n=1000 so O(n²) is enough.”",
        ],
        code: { python: DIV_OPT_PY, javascript: DIV_OPT_JS },
      },
    ],
    entryFn: "countDivisibleSubstrings",
    entryFnPy: "count_divisible_substrings",
    paramNames: ["s"],
    starterCode: `/**
 * @param {string} s
 * @return {number}
 */
function countDivisibleSubstrings(s) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def count_divisible_substrings(s):
    """Count substrings whose mapped-value sum is divisible by length."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      { id: "ex1", label: "Case 1", args: ["a"], expected: 1 },
      { id: "ex2", label: "Case 2", args: ["abc"], expected: 4 },
      { id: "ex3", label: "Case 3", args: ["aaa"], expected: 6 },
      { id: "ex4", label: "Case 4", args: ["zzzz"], expected: 10 },
      { id: "ex5", label: "Case 5", args: ["code"], expected: 8 },
      { id: "ex6", label: "Case 6", args: ["deshaw"], expected: 12, hidden: true },
      { id: "ex7", label: "Case 7", args: ["b"], expected: 1, hidden: true },
    ],
    hints: [
      "Write val(c) = ⌊(c−'a'+1)/3⌋ + 1 on paper before coding.",
      "n ≤ 1000 — a running-sum O(n²) double loop is enough.",
      "Every length-1 substring always counts.",
    ],
    pitfalls: [
      "Integer division off-by-one in the map (use floor((c-'a'+1)/3)+1).",
      "Re-summing each window → accidental O(n³).",
      "Forgetting length-1 substrings always count.",
    ],
    checklist: [
      "val('a')=1, val('c')=2, val('z')=9.",
      "'abc' → 4.",
      "Double loop with running sum.",
    ],
  },
  {
    slug: "airport-scanner",
    title: "Airport Scanner",
    companyId: "deshaw",
    company: "D. E. Shaw",
    role: "SDE Intern",
    place: "IIT Bhubaneswar OA 2025",
    timeLimit: "30 minutes (Q2)",
    maxScore: "Shared sitting",
    difficulty: "Medium",
    tags: ["Simulation", "Queues", "Two Pointers"],
    pattern: "Two queues + direction preference",
    sourceNote:
      "Same family as LeetCode 2534 (Time Taken to Cross the Door). Seeded from D. E. Shaw IIT BBS OA 2025 scanner write-up — Loop practice framing.",
    description:
      "Simulate a one-person scanner: arrivals vs departures with sticky direction preference.",
    promise: "Two deques, one clock, one last-direction flag — match LC 2534 samples cold.",
    background: [
      SITTING,
      FORMAT,
      "Q2 is pure simulation. Messy if-statements lose the sitting; clean queues win it.",
    ],
    statement: [
      "You are given arrival[i] — the time person i wants to use the scanner (non-decreasing) — and state[i] — 0 if arriving, 1 if departing.",
      "Only one person uses the scanner each second.",
      "If the scanner was used in the previous second, the same direction gets preference.",
      "If it was idle in the previous second, departures (1) get preference.",
      "Return an array ans where ans[i] is the time person i passes through (input order).",
    ],
    plainTalk: [
      "Keep two waiting queues (arrive / depart).",
      "Advance time; enqueue everyone whose arrival ≤ t; pick by last direction, else prefer departures; if both empty, jump t to the next arrival and clear last.",
    ],
    inputFormat: [
      "doorTimes(arrival, state) / door_times(arrival, state)",
      "arrival — int[]; state — 0/1 int[] same length",
    ],
    outputFormat: ["int[] — pass time per person in input order."],
    constraints: [
      "1 ≤ n ≤ 10⁵",
      "0 ≤ arrival[i] ≤ 10⁹",
      "arrival is non-decreasing",
      "state[i] ∈ {0, 1}",
    ],
    examples: [
      {
        title: "Sample 1",
        input: "arrival = [0,1,1,2,4]\nstate = [0,1,0,0,1]",
        output: "[0,3,1,2,4]",
        note: "Matches LC 2534 sample 1.",
      },
      {
        title: "Sample 2",
        input: "arrival = [0,0,0]\nstate = [1,0,1]",
        output: "[0,2,1]",
        note: "Matches LC 2534 sample 2.",
      },
    ],
    intuition: [
      "Idle gap ⇒ last = null ⇒ next pick prefers state 1.",
      "After someone passes, last = their state and t += 1.",
      "Never scan all people each second — only the two queue heads matter.",
    ],
    pictureCaption: "Timeline with two lanes (in / out); sticky preference after each use.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Rescan waiters each second",
        vibe: "Easy to get wrong under time.",
        whyTry: "Think through who is eligible at time t before structuring queues.",
        steps: [
          "At each t, collect indices with arrival ≤ t still pending.",
          "Apply preference rules; advance one person.",
        ],
        worksWhen: "Tiny n for debugging samples.",
        breaksWhen: "n = 1e5 with sparse times — need time jumps + queues.",
        complexity: "O(n²) naive, fragile.",
        timeComplexity: "O(n^2)",
        spaceComplexity: "O(n)",
        complexityProblem: [
          "Sparse arrival gaps force O(n) empty ticks unless you jump.",
          "Interview: “Two deques + jump t when idle.”",
        ],
        code: { python: DOOR_BRUTE_PY, javascript: DOOR_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Two queues + last direction",
        vibe: "OA finish. Same as door / LC 2534.",
        whyTry: "Each person enqueued and dequeued once.",
        steps: [
          "q0 / q1 hold indices waiting to arrive / depart.",
          "While work remains: enqueue arrivals ≤ t; if both empty jump t and clear last; else pick by sticky preference else prefer q1; record ans[idx]=t; last=state[idx]; t++.",
        ],
        worksWhen: "One-lane scanner / door with direction stickiness.",
        breaksWhen: "Multiple scanners or capacity > 1 — different model.",
        complexity: "O(n) time, O(n) space.",
        timeComplexity: "O(n)",
        spaceComplexity: "O(n)",
        interviewFix: [
          "1 · Draw sample 1 second-by-second.",
          "2 · Say: “Idle resets preference; then departures win.”",
          "3 · Jump t when both queues empty.",
          "4 · Hand-check → [0,3,1,2,4].",
        ],
        code: { python: DOOR_OPT_PY, javascript: DOOR_OPT_JS },
      },
    ],
    entryFn: "doorTimes",
    entryFnPy: "door_times",
    paramNames: ["arrival", "state"],
    starterCode: `/**
 * @param {number[]} arrival
 * @param {number[]} state
 * @return {number[]}
 */
function doorTimes(arrival, state) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def door_times(arrival, state):
    """Return pass times for each person (input order)."""
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      {
        id: "ex1",
        label: "Case 1",
        args: [
          [0, 1, 1, 2, 4],
          [0, 1, 0, 0, 1],
        ],
        expected: [0, 3, 1, 2, 4],
      },
      {
        id: "ex2",
        label: "Case 2",
        args: [
          [0, 0, 0],
          [1, 0, 1],
        ],
        expected: [0, 2, 1],
      },
      {
        id: "ex3",
        label: "Case 3",
        args: [[0], [0]],
        expected: [0],
      },
      {
        id: "ex4",
        label: "Case 4",
        args: [
          [0, 2, 2],
          [0, 0, 1],
        ],
        expected: [0, 3, 2],
      },
      {
        id: "ex5",
        label: "Case 5",
        args: [
          [0, 0, 1, 5],
          [0, 1, 1, 0],
        ],
        expected: [2, 0, 1, 5],
        hidden: true,
      },
      {
        id: "ex6",
        label: "Case 6",
        args: [
          [1, 1],
          [1, 0],
        ],
        expected: [1, 2],
        hidden: true,
      },
    ],
    hints: [
      "Two queues (arrive / depart) + one last-direction flag.",
      "Idle gap: jump t to next arrival and clear last — then prefer departures.",
      "Hand-simulate LC 2534 sample 1 until you get [0,3,1,2,4].",
    ],
    pitfalls: [
      "Forgetting to clear last after an idle gap.",
      "Preferring arrivals when idle (should prefer departures).",
      "Not jumping t when both queues are empty.",
    ],
    checklist: [
      "Sample → [0,3,1,2,4].",
      "Idle clears sticky direction.",
      "Departures win on a fresh second.",
    ],
  },
  {
    slug: "nearest-sensor",
    title: "Nearest Sensor",
    companyId: "deshaw",
    company: "D. E. Shaw",
    role: "SDE Intern",
    place: "IIT Bhubaneswar OA 2025",
    timeLimit: "30 minutes (Q3)",
    maxScore: "Shared sitting",
    difficulty: "Hard",
    tags: ["Hash Map", "Sorting", "Geometry"],
    pattern: "Group by row/col · adjacent neighbors only",
    sourceNote:
      "Seeded from D. E. Shaw IIT BBS OA 2025 nearest-sensor write-up — original Loop practice framing. n,q ≤ 1e5 needs adjacent-only checks after sorting.",
    description:
      "For each queried sensor, find the nearest other sensor on the same row or column (tie → lex-smallest id).",
    promise: "Sort each row and column once; only look at ±1 neighbors.",
    background: [
      SITTING,
      FORMAT,
      "Q3 is the hard slot: n = 1e5 kills “scan everyone.” Grouping + sorted adjacency is the intended finish.",
    ],
    statement: [
      "You are given n sensors, each with a unique string id and integer coordinates (x, y).",
      "For each query id, report the nearest sensor that shares the same x (column) or same y (row).",
      "Distance is Manhattan along the shared line (absolute difference of the other coordinate).",
      "If several sensors share the same distance, pick the lexicographically smallest id. If none exist, return \"NONE\".",
    ],
    plainTalk: [
      "Nearest on a line is always an immediate neighbor in the sorted order of that line.",
      "Build maps: x → sorted (y, id), y → sorted (x, id). For a query, check up to four neighbors and keep the best (dist, id).",
    ],
    inputFormat: [
      "nearestSensors(sensors, queries) / nearest_sensors(sensors, queries)",
      "sensors — array of [id, x, y]",
      "queries — array of sensor ids",
    ],
    outputFormat: ['string[] — nearest id or "NONE" per query.'],
    constraints: [
      "1 ≤ n, q ≤ 10⁵",
      "0 ≤ x, y ≤ 10⁸",
      "Sensor ids are unique",
    ],
    examples: [
      {
        title: "Sample 1",
        input:
          'sensors = [["A",0,0],["B",0,5],["C",3,0],["D",10,10],["E",0,2]]\nqueries = ["A","B","E","D","C"]',
        output: '["E","E","A","NONE","A"]',
        note: "A→E (col dist 2); D alone → NONE.",
      },
    ],
    intuition: [
      "Any farther sensor on the same line is dominated by the closer neighbor.",
      "Ties across the four candidates: compare distance first, then id.",
      "Precompute index-of-sensor inside each sorted group for O(1) neighbor lookup.",
    ],
    pictureCaption: "Grid points; each query only peeks left/right/up/down neighbors on its cross.",
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: "Scan all other sensors",
        vibe: "Correct. Dies at 1e5.",
        whyTry: "Clarify distance + tie-break before optimizing.",
        steps: [
          "For each query, walk every other sensor on the same row or column.",
          "Track best (dist, id).",
        ],
        worksWhen: "n,q ≤ ~1000.",
        breaksWhen: "n = q = 1e5 → TLE.",
        complexity: "O(nq) time, O(n) space.",
        timeComplexity: "O(n*q)",
        spaceComplexity: "O(n)",
        complexityProblem: [
          "Quadratic over queries.",
          "Interview: “Only ±1 neighbors after sorting each line.”",
        ],
        code: { python: SENSOR_BRUTE_PY, javascript: SENSOR_BRUTE_JS },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: "Sorted row/col neighbors",
        vibe: "OA finish for the hard slot.",
        whyTry: "Each sensor contributes O(1) candidates after O(n log n) prep.",
        steps: [
          "Group by x and by y; sort each group by the other coordinate.",
          "Record each sensor’s index in its row and column lists.",
          "For a query, consider prev/next in row and column; pick best by (dist, id).",
        ],
        worksWhen: "Axis-aligned nearest-neighbor queries.",
        breaksWhen: "Nearest in any direction (needs KD-tree / etc.).",
        complexity: "O((n + q) log n) prep+answer, O(n) space.",
        timeComplexity: "O((n+q) log n)",
        spaceComplexity: "O(n)",
        interviewFix: [
          "1 · “Nearest on a line = adjacent in sorted order.”",
          "2 · Build by_x / by_y maps.",
          "3 · Tie-break with lex-smallest id.",
          "4 · Isolated point → NONE.",
        ],
        code: { python: SENSOR_OPT_PY, javascript: SENSOR_OPT_JS },
      },
    ],
    entryFn: "nearestSensors",
    entryFnPy: "nearest_sensors",
    paramNames: ["sensors", "queries"],
    starterCode: `/**
 * @param {[string, number, number][]} sensors
 * @param {string[]} queries
 * @return {string[]}
 */
function nearestSensors(sensors, queries) {
  // Write your code here, then return the answer
}
`,
    starterCodePy: `def nearest_sensors(sensors, queries):
    """Return nearest same-row/col sensor id (or 'NONE') per query.
    sensors: list of (id, x, y)
    """
    # Write your code here, then return the answer
    pass
`,
    testCases: [
      {
        id: "ex1",
        label: "Case 1",
        args: [
          [
            ["A", 0, 0],
            ["B", 0, 5],
            ["C", 3, 0],
            ["D", 10, 10],
            ["E", 0, 2],
          ],
          ["A", "B", "E", "D", "C"],
        ],
        expected: ["E", "E", "A", "NONE", "A"],
      },
      {
        id: "ex2",
        label: "Case 2",
        args: [
          [
            ["A", 0, 0],
            ["B", 0, 5],
            ["C", 3, 0],
            ["D", 10, 10],
          ],
          ["A", "B", "D"],
        ],
        expected: ["C", "A", "NONE"],
      },
      {
        id: "ex3",
        label: "Case 3",
        args: [
          [
            ["Z", 1, 1],
            ["Y", 1, 3],
            ["X", 1, 5],
          ],
          ["Y"],
        ],
        expected: ["X"],
      },
      {
        id: "ex4",
        label: "Case 4",
        args: [[["solo", 0, 0]], ["solo"]],
        expected: ["NONE"],
        hidden: true,
      },
      {
        id: "ex5",
        label: "Case 5",
        args: [
          [
            ["p", 0, 0],
            ["q", 5, 0],
            ["r", 0, 5],
          ],
          ["p", "q", "r"],
        ],
        expected: ["q", "p", "p"],
        hidden: true,
      },
    ],
    hints: [
      "Nearest on a shared row/col is always an immediate neighbor in sorted order.",
      "Build by_x and by_y maps; for each query check up to four neighbors.",
      "Tie-break with lexicographically smallest id; isolated → NONE.",
    ],
    pitfalls: [
      "Scanning the whole row instead of ±1 neighbors.",
      "Using Euclidean distance instead of |Δ| on the shared axis.",
      "Breaking ties by insertion order instead of lex id.",
    ],
    checklist: [
      "Sample → E,E,A,NONE,A.",
      "Sort each group once.",
      "NONE when the cross is empty.",
    ],
  },
];
