import type { OaEngine } from "@/lib/developer-pro/oa-bank/types";

function eng(e: OaEngine): OaEngine {
  return e;
}

/** Original OA-pattern engines. Statements are Loop practice framing, not leaked papers. */
export const OA_ENGINES: OaEngine[] = [
  eng({
    id: "pair-sum-indices",
    titleStem: "Pair Sum Indices",
    tags: ["Arrays", "Hash Map"],
    pattern: "One-pass complement map",
    difficulty: "Easy",
    popularity: "Very Hot",
    entryFn: "pairSumIndices",
    entryFnPy: "pair_sum_indices",
    paramNames: ["nums", "target"],
    constraints: ["2 ≤ n ≤ 10⁵", "−10⁹ ≤ nums[i], target ≤ 10⁹", "Exactly one valid pair exists"],
    inputFormat: ["pairSumIndices(nums, target) / pair_sum_indices(nums, target)"],
    outputFormat: ["Two indices [i, j] with i < j and nums[i] + nums[j] = target."],
    statement: [
      "You are given an integer array nums and an integer target.",
      "Return the two distinct indices i < j such that nums[i] + nums[j] equals target. Exactly one such pair exists.",
    ],
    plainTalk: [
      "Walk left to right. For each value, ask: have I already seen the number that completes the target?",
      "A hash map from value → index answers that in O(1).",
    ],
    intuition: [
      "Brute force checks every pair — fine for n = 20, dead for n = 1e5.",
      "The complement target − x is unique for the required pair, so one scan with a map is enough.",
    ],
    pictureCaption: "Each new value looks left in the map for target − value.",
    bruteTitle: "Check every pair",
    bruteVibe: "Correct, quadratic.",
    bruteSteps: ["For i from 0..n-1", "For j from i+1..n-1", "If nums[i]+nums[j]==target return [i,j]"],
    bruteWorks: "n ≤ a few thousand",
    bruteBreaks: "OA limits at 1e5",
    optTitle: "Complement hash map",
    optVibe: "OA finish. One pass.",
    optSteps: ["seen = {}", "For i, x: if target-x in seen return [seen[target-x], i]", "Else seen[x] = i"],
    optWorks: "Always, unique pair guaranteed",
    optBreaks: "If the same index could be reused — it cannot, we look up before insert",
    timeBrute: "O(n^2)",
    spaceBrute: "O(1)",
    timeOpt: "O(n)",
    spaceOpt: "O(n)",
    brutePy: `def pair_sum_indices(nums, target):
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []`,
    bruteJs: `function pairSumIndices(nums, target) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) return [i, j];
    }
  }
  return [];
}`,
    optPy: `def pair_sum_indices(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []`,
    optJs: `function pairSumIndices(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
    starterPy: "def pair_sum_indices(nums, target):\n    # return [i, j]\n    return []\n",
    starterJs: "function pairSumIndices(nums, target) {\n  // return [i, j]\n  return [];\n}\n",
    hints: ["Store value → index as you scan.", "Look up the complement before inserting the current value."],
    pitfalls: ["Returning values instead of indices.", "Using the same index twice."],
    checklist: ["i < j", "One pass map", "Insert after lookup"],
    cases: [
      { label: "Sample 1", args: [[2, 7, 11, 15], 9] },
      { label: "Sample 2", args: [[3, 2, 4], 6] },
      { label: "Negatives", args: [[-3, 4, 3, 90], 0], hidden: true },
      { label: "Later pair", args: [[1, 5, 3, 8, 2], 10], hidden: true },
    ],
    solve: ((nums: number[], target: number) => {
      const seen = new Map<number, number>();
      for (let i = 0; i < nums.length; i++) {
        const need = target - nums[i];
        if (seen.has(need)) return [seen.get(need), i];
        seen.set(nums[i], i);
      }
      return [];
    }) as OaEngine["solve"],
  }),

  eng({
    id: "max-subarray-sum",
    titleStem: "Maximum Contiguous Score",
    tags: ["Arrays", "Kadane", "DP"],
    pattern: "Kadane running best",
    difficulty: "Easy",
    popularity: "Very Hot",
    entryFn: "maxSubarraySum",
    entryFnPy: "max_subarray_sum",
    paramNames: ["nums"],
    constraints: ["1 ≤ n ≤ 10⁵", "−10⁴ ≤ nums[i] ≤ 10⁴"],
    inputFormat: ["maxSubarraySum(nums) / max_subarray_sum(nums)"],
    outputFormat: ["Maximum sum of any non-empty contiguous subarray."],
    statement: [
      "Given an integer array nums, return the maximum sum of any contiguous subarray.",
    ],
    plainTalk: ["At each index decide: start fresh at nums[i], or extend the previous run."],
    intuition: ["If the running sum goes negative it cannot help a future window — drop it."],
    pictureCaption: "Running sum reset whenever it would drag the next window down.",
    bruteTitle: "All subarrays",
    bruteVibe: "O(n²) sums",
    bruteSteps: ["For each L, grow R and track best sum"],
    bruteWorks: "n ≤ 3000",
    bruteBreaks: "n = 1e5",
    optTitle: "Kadane",
    optVibe: "Linear OA solution",
    optSteps: ["cur = best = nums[0]", "For each next x: cur = max(x, cur+x); best = max(best, cur)"],
    optWorks: "Any integer array, including all-negative",
    optBreaks: "Empty array — constraints forbid it",
    timeBrute: "O(n^2)",
    spaceBrute: "O(1)",
    timeOpt: "O(n)",
    spaceOpt: "O(1)",
    brutePy: `def max_subarray_sum(nums):
    best = nums[0]
    for i in range(len(nums)):
        s = 0
        for j in range(i, len(nums)):
            s += nums[j]
            best = max(best, s)
    return best`,
    bruteJs: `function maxSubarraySum(nums) {
  let best = nums[0];
  for (let i = 0; i < nums.length; i++) {
    let s = 0;
    for (let j = i; j < nums.length; j++) {
      s += nums[j];
      best = Math.max(best, s);
    }
  }
  return best;
}`,
    optPy: `def max_subarray_sum(nums):
    cur = best = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best`,
    optJs: `function maxSubarraySum(nums) {
  let cur = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}`,
    starterPy: "def max_subarray_sum(nums):\n    return 0\n",
    starterJs: "function maxSubarraySum(nums) {\n  return 0;\n}\n",
    hints: ["Initialize with nums[0], not 0, so all-negative arrays work."],
    pitfalls: ["Resetting best to 0 on all-negative input."],
    checklist: ["Non-empty subarray", "Handle all-negative"],
    cases: [
      { label: "Sample 1", args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]] },
      { label: "All negative", args: [[-3, -1, -2]] },
      { label: "Single", args: [[5]], hidden: true },
      { label: "Mixed", args: [[1, -1, 1, -1, 8]], hidden: true },
    ],
    solve: ((nums: number[]) => {
      let cur = nums[0], best = nums[0];
      for (let i = 1; i < nums.length; i++) {
        cur = Math.max(nums[i], cur + nums[i]);
        best = Math.max(best, cur);
      }
      return best;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "stock-one-trade",
    titleStem: "Best One-Trade Profit",
    tags: ["Arrays", "Greedy"],
    pattern: "Track min so far",
    difficulty: "Easy",
    popularity: "Hot",
    entryFn: "maxProfit",
    entryFnPy: "max_profit",
    paramNames: ["prices"],
    constraints: ["1 ≤ n ≤ 10⁵", "0 ≤ prices[i] ≤ 10⁴"],
    inputFormat: ["maxProfit(prices) / max_profit(prices)"],
    outputFormat: ["Max profit from one buy and one later sell, or 0."],
    statement: [
      "prices[i] is the price on day i. Buy once and sell once later. Return the maximum profit, or 0 if no profit is possible.",
    ],
    plainTalk: ["Keep the cheapest buy so far and the best sell after it."],
    intuition: ["Profit on day i is prices[i] − min(prices[0..i-1])."],
    pictureCaption: "Min price walks left; each day tries a sell.",
    bruteTitle: "Every buy/sell pair",
    bruteVibe: "Quadratic",
    bruteSteps: ["For buy < sell, track max prices[sell]-prices[buy]"],
    bruteWorks: "Small n",
    bruteBreaks: "n = 1e5",
    optTitle: "Min prefix",
    optVibe: "One scan",
    optSteps: ["lo = inf, best = 0", "For p: best = max(best, p-lo); lo = min(lo, p)"],
    optWorks: "Always",
    optBreaks: "Selling before buying — scan order prevents it",
    timeBrute: "O(n^2)",
    spaceBrute: "O(1)",
    timeOpt: "O(n)",
    spaceOpt: "O(1)",
    brutePy: `def max_profit(prices):
    best = 0
    for i in range(len(prices)):
        for j in range(i + 1, len(prices)):
            best = max(best, prices[j] - prices[i])
    return best`,
    bruteJs: `function maxProfit(prices) {
  let best = 0;
  for (let i = 0; i < prices.length; i++)
    for (let j = i + 1; j < prices.length; j++)
      best = Math.max(best, prices[j] - prices[i]);
  return best;
}`,
    optPy: `def max_profit(prices):
    lo = float("inf")
    best = 0
    for p in prices:
        best = max(best, p - lo)
        lo = min(lo, p)
    return best`,
    optJs: `function maxProfit(prices) {
  let lo = Infinity, best = 0;
  for (const p of prices) {
    best = Math.max(best, p - lo);
    lo = Math.min(lo, p);
  }
  return best;
}`,
    starterPy: "def max_profit(prices):\n    return 0\n",
    starterJs: "function maxProfit(prices) {\n  return 0;\n}\n",
    hints: ["Never sell before you buy — scan left to right."],
    pitfalls: ["Returning a negative profit."],
    checklist: ["One transaction", "Profit ≥ 0"],
    cases: [
      { label: "Sample 1", args: [[7, 1, 5, 3, 6, 4]] },
      { label: "Down only", args: [[7, 6, 4, 3, 1]] },
      { label: "Late spike", args: [[2, 4, 1, 7]], hidden: true },
    ],
    solve: ((prices: number[]) => {
      let lo = Infinity, best = 0;
      for (const p of prices) {
        best = Math.max(best, p - lo);
        lo = Math.min(lo, p);
      }
      return best;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "valid-brackets",
    titleStem: "Valid Bracket Trace",
    tags: ["Stack", "Strings"],
    pattern: "Stack matching",
    difficulty: "Easy",
    popularity: "Very Hot",
    entryFn: "isValidBrackets",
    entryFnPy: "is_valid_brackets",
    paramNames: ["s"],
    constraints: ["1 ≤ |s| ≤ 10⁴", "s consists of ()[]{}"],
    inputFormat: ["isValidBrackets(s) / is_valid_brackets(s)"],
    outputFormat: ["true if every opener closes in the right order, else false."],
    statement: ["Given a string s of brackets, return whether it is valid."],
    plainTalk: ["Push openers. On a closer, the top of the stack must match."],
    intuition: ["The last unclosed opener must be the next one closed."],
    pictureCaption: "Stack grows on openers and shrinks on matching closers.",
    bruteTitle: "Repeatedly delete pairs",
    bruteVibe: "Works, can be O(n²)",
    bruteSteps: ["While s contains (), [], or {}, delete them", "Empty at the end means valid"],
    bruteWorks: "Short strings",
    bruteBreaks: "Repeated scans on 1e4",
    optTitle: "Stack",
    optVibe: "Linear",
    optSteps: ["Push openers", "On closer, pop and match", "Stack must finish empty"],
    optWorks: "Always",
    optBreaks: "Empty stack on closer",
    timeBrute: "O(n^2)",
    spaceBrute: "O(n)",
    timeOpt: "O(n)",
    spaceOpt: "O(n)",
    brutePy: `def is_valid_brackets(s):
    prev = None
    while prev != s:
        prev = s
        s = s.replace("()", "").replace("[]", "").replace("{}", "")
    return s == ""`,
    bruteJs: `function isValidBrackets(s) {
  let prev = null;
  while (prev !== s) {
    prev = s;
    s = s.replaceAll("()", "").replaceAll("[]", "").replaceAll("{}", "");
  }
  return s === "";
}`,
    optPy: `def is_valid_brackets(s):
    pair = {")": "(", "]": "[", "}": "{"}
    st = []
    for ch in s:
        if ch in "([{":
            st.append(ch)
        else:
            if not st or st[-1] != pair[ch]:
                return False
            st.pop()
    return not st`,
    optJs: `function isValidBrackets(s) {
  const pair = { ")": "(", "]": "[", "}": "{" };
  const st = [];
  for (const ch of s) {
    if (ch === "(" || ch === "[" || ch === "{") st.push(ch);
    else {
      if (!st.length || st[st.length - 1] !== pair[ch]) return false;
      st.pop();
    }
  }
  return st.length === 0;
}`,
    starterPy: "def is_valid_brackets(s):\n    return False\n",
    starterJs: "function isValidBrackets(s) {\n  return false;\n}\n",
    hints: ["Reject a closer when the stack is empty."],
    pitfalls: ["Forgetting leftover openers."],
    checklist: ["Match type", "Empty stack at end"],
    cases: [
      { label: "Sample 1", args: ["()[]{}"] },
      { label: "Crossed", args: ["([)]"] },
      { label: "Nested", args: ["{[]}"], hidden: true },
      { label: "Open leftover", args: ["(("], hidden: true },
    ],
    solve: ((s: string) => {
      const pair: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
      const st: string[] = [];
      for (const ch of s) {
        if (ch === "(" || ch === "[" || ch === "{") st.push(ch);
        else {
          if (!st.length || st[st.length - 1] !== pair[ch]) return false;
          st.pop();
        }
      }
      return st.length === 0;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "longest-unique-window",
    titleStem: "Longest Unique Window",
    tags: ["Strings", "Sliding Window", "Hash Map"],
    pattern: "Variable sliding window",
    difficulty: "Medium",
    popularity: "Very Hot",
    entryFn: "longestUnique",
    entryFnPy: "longest_unique",
    paramNames: ["s"],
    constraints: ["0 ≤ |s| ≤ 10⁵"],
    inputFormat: ["longestUnique(s) / longest_unique(s)"],
    outputFormat: ["Length of the longest substring without repeating characters."],
    statement: ["Return the length of the longest substring of s that has all distinct characters."],
    plainTalk: ["Grow a window on the right. If a char repeats, move the left edge past the previous copy."],
    intuition: ["Each index enters and leaves the window at most once."],
    pictureCaption: "Window [L, R] holds unique chars; L jumps on collision.",
    bruteTitle: "Every substring",
    bruteVibe: "O(n²) or worse",
    bruteSteps: ["For each start, extend until a repeat"],
    bruteWorks: "n ≤ 2000",
    bruteBreaks: "n = 1e5",
    optTitle: "Last-seen window",
    optVibe: "Linear",
    optSteps: ["Map char → last index", "L = max(L, last[ch]+1)", "best = max(best, R-L+1)"],
    optWorks: "Always",
    optBreaks: "Forgetting to move L only forward",
    timeBrute: "O(n^2)",
    spaceBrute: "O(1)",
    timeOpt: "O(n)",
    spaceOpt: "O(k)",
    brutePy: `def longest_unique(s):
    best = 0
    for i in range(len(s)):
        seen = set()
        for j in range(i, len(s)):
            if s[j] in seen:
                break
            seen.add(s[j])
            best = max(best, j - i + 1)
    return best`,
    bruteJs: `function longestUnique(s) {
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    const seen = new Set();
    for (let j = i; j < s.length; j++) {
      if (seen.has(s[j])) break;
      seen.add(s[j]);
      best = Math.max(best, j - i + 1);
    }
  }
  return best;
}`,
    optPy: `def longest_unique(s):
    last = {}
    L = best = 0
    for R, ch in enumerate(s):
        if ch in last:
            L = max(L, last[ch] + 1)
        last[ch] = R
        best = max(best, R - L + 1)
    return best`,
    optJs: `function longestUnique(s) {
  const last = new Map();
  let L = 0, best = 0;
  for (let R = 0; R < s.length; R++) {
    const ch = s[R];
    if (last.has(ch)) L = Math.max(L, last.get(ch) + 1);
    last.set(ch, R);
    best = Math.max(best, R - L + 1);
  }
  return best;
}`,
    starterPy: "def longest_unique(s):\n    return 0\n",
    starterJs: "function longestUnique(s) {\n  return 0;\n}\n",
    hints: ["L never moves backward."],
    pitfalls: ["Using a set without jumping L to last+1."],
    checklist: ["Empty string → 0", "L only increases"],
    cases: [
      { label: "Sample 1", args: ["abcabcbb"] },
      { label: "All same", args: ["bbbbb"] },
      { label: "Empty", args: [""], hidden: true },
      { label: "Mix", args: ["pwwkew"], hidden: true },
    ],
    solve: ((s: string) => {
      const last = new Map<string, number>();
      let L = 0, best = 0;
      for (let R = 0; R < s.length; R++) {
        const ch = s[R];
        if (last.has(ch)) L = Math.max(L, (last.get(ch) as number) + 1);
        last.set(ch, R);
        best = Math.max(best, R - L + 1);
      }
      return best;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "binary-search-index",
    titleStem: "Sorted Target Index",
    tags: ["Binary Search", "Arrays"],
    pattern: "Classic binary search",
    difficulty: "Easy",
    popularity: "Hot",
    entryFn: "searchIndex",
    entryFnPy: "search_index",
    paramNames: ["nums", "target"],
    constraints: ["1 ≤ n ≤ 10⁵", "nums is strictly increasing"],
    inputFormat: ["searchIndex(nums, target) / search_index(nums, target)"],
    outputFormat: ["Index of target, or -1."],
    statement: ["nums is sorted ascending. Return the index of target, or -1 if missing."],
    plainTalk: ["Keep a live range [lo, hi]. Compare mid with target and throw away half."],
    intuition: ["Sorted order means one comparison kills half the remaining candidates."],
    pictureCaption: "lo and hi close in on the only possible slot.",
    bruteTitle: "Linear scan",
    bruteVibe: "Fine for tiny n",
    bruteSteps: ["Walk every index"],
    bruteWorks: "Small n",
    bruteBreaks: "OA wants log n",
    optTitle: "Binary search",
    optVibe: "O(log n)",
    optSteps: ["while lo<=hi: mid", "equal → mid", "nums[mid]<target → lo=mid+1 else hi=mid-1"],
    optWorks: "Strictly increasing arrays",
    optBreaks: "Unsorted input",
    timeBrute: "O(n)",
    spaceBrute: "O(1)",
    timeOpt: "O(log n)",
    spaceOpt: "O(1)",
    brutePy: `def search_index(nums, target):
    for i, x in enumerate(nums):
        if x == target:
            return i
    return -1`,
    bruteJs: `function searchIndex(nums, target) {
  for (let i = 0; i < nums.length; i++) if (nums[i] === target) return i;
  return -1;
}`,
    optPy: `def search_index(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
    optJs: `function searchIndex(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
    starterPy: "def search_index(nums, target):\n    return -1\n",
    starterJs: "function searchIndex(nums, target) {\n  return -1;\n}\n",
    hints: ["Use lo <= hi and move past mid."],
    pitfalls: ["Infinite loop when mid is not excluded."],
    checklist: ["Return -1 on miss", "Inclusive bounds"],
    cases: [
      { label: "Sample 1", args: [[-1, 0, 3, 5, 9, 12], 9] },
      { label: "Miss", args: [[-1, 0, 3, 5, 9, 12], 2] },
      { label: "First", args: [[1, 3, 5], 1], hidden: true },
    ],
    solve: ((nums: number[], target: number) => {
      let lo = 0, hi = nums.length - 1;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (nums[mid] === target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
      }
      return -1;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "merge-interval-count",
    titleStem: "Merged Interval Count",
    tags: ["Intervals", "Sorting"],
    pattern: "Sort + sweep merge",
    difficulty: "Medium",
    popularity: "Very Hot",
    entryFn: "mergedIntervalCount",
    entryFnPy: "merged_interval_count",
    paramNames: ["intervals"],
    constraints: ["1 ≤ n ≤ 10⁴", "start ≤ end"],
    inputFormat: ["mergedIntervalCount(intervals) / merged_interval_count(intervals)"],
    outputFormat: ["Number of intervals after merging all overlaps."],
    statement: [
      "intervals[i] = [start, end]. Merge every pair that overlaps or touches. Return how many intervals remain.",
    ],
    plainTalk: ["Sort by start. Sweep left to right, extending the current block while the next start is ≤ current end."],
    intuition: ["After sorting, only the latest end matters."],
    pictureCaption: "Sorted bars collapse whenever they overlap the live end.",
    bruteTitle: "Repeated pairwise merge",
    bruteVibe: "Correct, messy",
    bruteSteps: ["Keep merging any overlapping pair until stable"],
    bruteWorks: "Small n",
    bruteBreaks: "Needless quadratic merges",
    optTitle: "Sort and sweep",
    optVibe: "OA standard",
    optSteps: ["Sort by start", "If next.start <= curEnd: extend", "Else count++ and start new"],
    optWorks: "Closed intervals",
    optBreaks: "Unsorted sweep",
    timeBrute: "O(n^2)",
    spaceBrute: "O(n)",
    timeOpt: "O(n log n)",
    spaceOpt: "O(1) extra after sort",
    brutePy: `def merged_interval_count(intervals):
    a = [iv[:] for iv in intervals]
    changed = True
    while changed:
        changed = False
        a.sort()
        out = []
        for s, e in a:
            if out and s <= out[-1][1]:
                out[-1][1] = max(out[-1][1], e)
                changed = True
            else:
                out.append([s, e])
        a = out
    return len(a)`,
    bruteJs: `function mergedIntervalCount(intervals) {
  let a = intervals.map((iv) => iv.slice());
  let changed = true;
  while (changed) {
    changed = false;
    a.sort((x, y) => x[0] - y[0]);
    const out = [];
    for (const [s, e] of a) {
      if (out.length && s <= out[out.length - 1][1]) {
        out[out.length - 1][1] = Math.max(out[out.length - 1][1], e);
        changed = true;
      } else out.push([s, e]);
    }
    a = out;
  }
  return a.length;
}`,
    optPy: `def merged_interval_count(intervals):
    a = sorted(intervals)
    count, end = 0, None
    for s, e in a:
        if end is None or s > end:
            count += 1
            end = e
        else:
            end = max(end, e)
    return count`,
    optJs: `function mergedIntervalCount(intervals) {
  const a = [...intervals].sort((x, y) => x[0] - y[0]);
  let count = 0, end = -Infinity;
  for (const [s, e] of a) {
    if (s > end) { count++; end = e; }
    else end = Math.max(end, e);
  }
  return count;
}`,
    starterPy: "def merged_interval_count(intervals):\n    return 0\n",
    starterJs: "function mergedIntervalCount(intervals) {\n  return 0;\n}\n",
    hints: ["Touching endpoints count as overlap."],
    pitfalls: ["Forgetting to sort."],
    checklist: ["Sort by start", "Merge on s <= end"],
    cases: [
      { label: "Sample 1", args: [[[1, 3], [2, 6], [8, 10], [15, 18]]] },
      { label: "Touching", args: [[[1, 4], [4, 5]]] },
      { label: "Nested", args: [[[1, 10], [2, 3], [4, 5]]], hidden: true },
    ],
    solve: ((intervals: number[][]) => {
      const a = [...intervals].sort((x, y) => x[0] - y[0]);
      let count = 0, end = -Infinity;
      for (const [s, e] of a) {
        if (s > end) {
          count++;
          end = e;
        } else end = Math.max(end, e);
      }
      return count;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "num-islands",
    titleStem: "Island Count",
    tags: ["Graph", "BFS", "DFS", "Matrix"],
    pattern: "Grid flood fill",
    difficulty: "Medium",
    popularity: "Very Hot",
    entryFn: "numIslands",
    entryFnPy: "num_islands",
    paramNames: ["grid"],
    constraints: ["1 ≤ rows, cols ≤ 300", "grid[i][j] is 0 or 1"],
    inputFormat: ["numIslands(grid) / num_islands(grid)"],
    outputFormat: ["Number of 4-connected islands of 1s."],
    statement: [
      "grid is a map of land (1) and water (0). An island is land connected 4-directionally. Return the island count.",
    ],
    plainTalk: ["Whenever you see unvisited land, that is a new island. Flood the whole component."],
    intuition: ["Each cell is visited once, so the scan is linear in the grid size."],
    pictureCaption: "Each flood paints one island so later scans skip it.",
    bruteTitle: "Union every land pair",
    bruteVibe: "Overkill DSU still works",
    bruteSteps: ["Union adjacent land cells", "Count unique parents of land"],
    bruteWorks: "Always",
    bruteBreaks: "More code than BFS for this ask",
    optTitle: "BFS / DFS flood",
    optVibe: "Classic OA graph",
    optSteps: ["Scan cells", "On fresh land: count++ and flood", "Mark visited as water or seen"],
    optWorks: "4-connected grids",
    optBreaks: "8-connected if you add diagonals by mistake",
    timeBrute: "O(RC α)",
    spaceBrute: "O(RC)",
    timeOpt: "O(RC)",
    spaceOpt: "O(RC)",
    brutePy: `def num_islands(grid):
    # DSU over land cells — heavier than flood fill, same answer.
    rows, cols = len(grid), len(grid[0])
    parent = {}
    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a
    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 1:
                parent[(r, c)] = (r, c)
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] != 1:
                continue
            for dr, dc in ((1, 0), (0, 1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                    union((r, c), (nr, nc))
    return len({find(k) for k in parent})`,
    bruteJs: `function numIslands(grid) {
  const rows = grid.length, cols = grid[0].length;
  const parent = new Map();
  const key = (r, c) => r + "," + c;
  const find = (a) => {
    while (parent.get(a) !== a) {
      parent.set(a, parent.get(parent.get(a)));
      a = parent.get(a);
    }
    return a;
  };
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if (grid[r][c] === 1) parent.set(key(r, c), key(r, c));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== 1) continue;
      for (const [dr, dc] of [[1, 0], [0, 1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr < rows && nc < cols && grid[nr][nc] === 1) {
          const a = find(key(r, c)), b = find(key(nr, nc));
          if (a !== b) parent.set(b, a);
        }
      }
    }
  }
  return new Set([...parent.keys()].map(find)).size;
}`,
    optPy: `def num_islands(grid):
    g = [row[:] for row in grid]
    rows, cols = len(g), len(g[0])
    def dfs(r, c):
        if r < 0 or c < 0 or r >= rows or c >= cols or g[r][c] != 1:
            return
        g[r][c] = 0
        dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1)
    ans = 0
    for r in range(rows):
        for c in range(cols):
            if g[r][c] == 1:
                ans += 1
                dfs(r, c)
    return ans`,
    optJs: `function numIslands(grid) {
  const g = grid.map((row) => row.slice());
  const rows = g.length, cols = g[0].length;
  const dfs = (r, c) => {
    if (r < 0 || c < 0 || r >= rows || c >= cols || g[r][c] !== 1) return;
    g[r][c] = 0;
    dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1);
  };
  let ans = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (g[r][c] === 1) { ans++; dfs(r, c); }
    }
  }
  return ans;
}`,
    starterPy: "def num_islands(grid):\n    return 0\n",
    starterJs: "function numIslands(grid) {\n  return 0;\n}\n",
    hints: ["Mutating a copy is safer if the judge reuses the grid — copy first."],
    pitfalls: ["Counting diagonals.", "Not marking visited cells."],
    checklist: ["4 directions", "Each island once"],
    cases: [
      { label: "Sample 1", args: [[[1, 1, 0, 0], [1, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]] },
      { label: "All water", args: [[[0, 0], [0, 0]]] },
      { label: "Snake", args: [[[1, 0, 1], [1, 1, 1], [0, 0, 1]]], hidden: true },
    ],
    solve: ((grid: number[][]) => {
      const g = grid.map((row) => row.slice());
      const rows = g.length, cols = g[0].length;
      const dfs = (r: number, c: number) => {
        if (r < 0 || c < 0 || r >= rows || c >= cols || g[r][c] !== 1) return;
        g[r][c] = 0;
        dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1);
      };
      let ans = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (g[r][c] === 1) {
            ans++;
            dfs(r, c);
          }
        }
      }
      return ans;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "coin-change-min",
    titleStem: "Minimum Coin Fill",
    tags: ["DP", "Unbounded Knapsack"],
    pattern: "Bottom-up coin DP",
    difficulty: "Medium",
    popularity: "Hot",
    entryFn: "coinChangeMin",
    entryFnPy: "coin_change_min",
    paramNames: ["coins", "amount"],
    constraints: ["1 ≤ coins.length ≤ 12", "0 ≤ amount ≤ 10⁴"],
    inputFormat: ["coinChangeMin(coins, amount) / coin_change_min(coins, amount)"],
    outputFormat: ["Fewest coins to make amount, or -1."],
    statement: ["You have unlimited coins of the given denominations. Return the fewest coins needed to make amount, or -1."],
    plainTalk: ["dp[x] = 1 + min(dp[x-coin]) over coins that fit."],
    intuition: ["Greedy fails on awkward denominations; DP tries every last coin."],
    pictureCaption: "Each amount looks back by every coin face.",
    bruteTitle: "DFS all combinations",
    bruteVibe: "Exponential",
    bruteSteps: ["Try every coin at every remainder"],
    bruteWorks: "Tiny amount",
    bruteBreaks: "amount = 1e4",
    optTitle: "Bottom-up DP",
    optVibe: "OA DP",
    optSteps: ["dp[0]=0, others inf", "For x=1..amount, for coin: dp[x]=min(dp[x], dp[x-coin]+1)"],
    optWorks: "Positive coins",
    optBreaks: "amount 0 → 0",
    timeBrute: "exponential",
    spaceBrute: "O(amount)",
    timeOpt: "O(amount · coins)",
    spaceOpt: "O(amount)",
    brutePy: `def coin_change_min(coins, amount):
    def dfs(rem):
        if rem == 0:
            return 0
        if rem < 0:
            return float("inf")
        best = float("inf")
        for c in coins:
            best = min(best, 1 + dfs(rem - c))
        return best
    ans = dfs(amount)
    return -1 if ans == float("inf") else ans`,
    bruteJs: `function coinChangeMin(coins, amount) {
  const dfs = (rem) => {
    if (rem === 0) return 0;
    if (rem < 0) return Infinity;
    let best = Infinity;
    for (const c of coins) best = Math.min(best, 1 + dfs(rem - c));
    return best;
  };
  const ans = dfs(amount);
  return ans === Infinity ? -1 : ans;
}`,
    optPy: `def coin_change_min(coins, amount):
    dp = [0] + [float("inf")] * amount
    for x in range(1, amount + 1):
        for c in coins:
            if c <= x:
                dp[x] = min(dp[x], dp[x - c] + 1)
    return -1 if dp[amount] == float("inf") else dp[amount]`,
    optJs: `function coinChangeMin(coins, amount) {
  const dp = Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let x = 1; x <= amount; x++) {
    for (const c of coins) if (c <= x) dp[x] = Math.min(dp[x], dp[x - c] + 1);
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
    starterPy: "def coin_change_min(coins, amount):\n    return -1\n",
    starterJs: "function coinChangeMin(coins, amount) {\n  return -1;\n}\n",
    hints: ["amount 0 needs 0 coins."],
    pitfalls: ["Greedy largest-first."],
    checklist: ["Return -1 if impossible", "Unbounded coins"],
    cases: [
      { label: "Sample 1", args: [[1, 2, 5], 11] },
      { label: "Impossible", args: [[2], 3] },
      { label: "Zero", args: [[1], 0], hidden: true },
    ],
    solve: ((coins: number[], amount: number) => {
      const dp = Array(amount + 1).fill(Infinity);
      dp[0] = 0;
      for (let x = 1; x <= amount; x++) {
        for (const c of coins) if (c <= x) dp[x] = Math.min(dp[x], dp[x - c] + 1);
      }
      return dp[amount] === Infinity ? -1 : dp[amount];
    }) as OaEngine["solve"],
  }),

  eng({
    id: "house-robber",
    titleStem: "Non-Adjacent Haul",
    tags: ["DP", "Arrays"],
    pattern: "1D rob / skip DP",
    difficulty: "Medium",
    popularity: "Hot",
    entryFn: "robMax",
    entryFnPy: "rob_max",
    paramNames: ["nums"],
    constraints: ["1 ≤ n ≤ 10⁴", "0 ≤ nums[i] ≤ 400"],
    inputFormat: ["robMax(nums) / rob_max(nums)"],
    outputFormat: ["Maximum sum with no two adjacent picks."],
    statement: ["Pick a subset of houses with no two adjacent. Maximize the sum."],
    plainTalk: ["At house i: skip it (dp[i-1]) or take it (dp[i-2] + nums[i])."],
    intuition: ["Only the previous two decisions matter."],
    pictureCaption: "Each house chooses take-or-skip against the best earlier haul.",
    bruteTitle: "All subsets with gap check",
    bruteVibe: "Exponential",
    bruteSteps: ["DFS take/skip"],
    bruteWorks: "n ≤ 20",
    bruteBreaks: "n = 1e4",
    optTitle: "Two-variable DP",
    optVibe: "Linear",
    optSteps: ["prev2, prev1", "cur = max(prev1, prev2+x)", "Shift"],
    optWorks: "Always",
    optBreaks: "Empty — forbidden",
    timeBrute: "O(2^n)",
    spaceBrute: "O(n)",
    timeOpt: "O(n)",
    spaceOpt: "O(1)",
    brutePy: `def rob_max(nums):
    def dfs(i):
        if i >= len(nums):
            return 0
        return max(dfs(i + 1), nums[i] + dfs(i + 2))
    return dfs(0)`,
    bruteJs: `function robMax(nums) {
  const dfs = (i) => {
    if (i >= nums.length) return 0;
    return Math.max(dfs(i + 1), nums[i] + dfs(i + 2));
  };
  return dfs(0);
}`,
    optPy: `def rob_max(nums):
    prev2 = prev1 = 0
    for x in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1`,
    optJs: `function robMax(nums) {
  let prev2 = 0, prev1 = 0;
  for (const x of nums) {
    const cur = Math.max(prev1, prev2 + x);
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
}`,
    starterPy: "def rob_max(nums):\n    return 0\n",
    starterJs: "function robMax(nums) {\n  return 0;\n}\n",
    hints: ["You may skip more than one house."],
    pitfalls: ["Forcing every other house."],
    checklist: ["No adjacent picks", "O(1) space is enough"],
    cases: [
      { label: "Sample 1", args: [[1, 2, 3, 1]] },
      { label: "Sample 2", args: [[2, 7, 9, 3, 1]] },
      { label: "Single", args: [[4]], hidden: true },
    ],
    solve: ((nums: number[]) => {
      let prev2 = 0, prev1 = 0;
      for (const x of nums) {
        const cur = Math.max(prev1, prev2 + x);
        prev2 = prev1;
        prev1 = cur;
      }
      return prev1;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "subarray-sum-k-count",
    titleStem: "Subarray Sum Equals K",
    tags: ["Arrays", "Prefix Sum", "Hash Map"],
    pattern: "Prefix sum frequency",
    difficulty: "Medium",
    popularity: "Very Hot",
    entryFn: "countSubarraySumK",
    entryFnPy: "count_subarray_sum_k",
    paramNames: ["nums", "k"],
    constraints: ["1 ≤ n ≤ 2·10⁴", "nums may be negative"],
    inputFormat: ["countSubarraySumK(nums, k) / count_subarray_sum_k(nums, k)"],
    outputFormat: ["Number of contiguous subarrays whose sum is k."],
    statement: ["Count contiguous subarrays whose elements sum to k. Negatives are allowed."],
    plainTalk: ["If prefix[R] − prefix[L] = k, then prefix[L] = prefix[R] − k. Count earlier prefixes."],
    intuition: ["Sliding window fails with negatives; prefix maps do not."],
    pictureCaption: "Each new prefix looks up how many old prefixes equal pref − k.",
    bruteTitle: "All subarrays",
    bruteVibe: "O(n²)",
    bruteSteps: ["For each L grow R adding sum"],
    bruteWorks: "n ≤ 2000",
    bruteBreaks: "n = 2e4",
    optTitle: "Prefix frequency map",
    optVibe: "Linear",
    optSteps: ["freq[0]=1", "pref += x; ans += freq[pref-k]; freq[pref]++"],
    optWorks: "Negatives OK",
    optBreaks: "Forgetting the empty prefix",
    timeBrute: "O(n^2)",
    spaceBrute: "O(1)",
    timeOpt: "O(n)",
    spaceOpt: "O(n)",
    brutePy: `def count_subarray_sum_k(nums, k):
    ans = 0
    for i in range(len(nums)):
        s = 0
        for j in range(i, len(nums)):
            s += nums[j]
            if s == k:
                ans += 1
    return ans`,
    bruteJs: `function countSubarraySumK(nums, k) {
  let ans = 0;
  for (let i = 0; i < nums.length; i++) {
    let s = 0;
    for (let j = i; j < nums.length; j++) {
      s += nums[j];
      if (s === k) ans++;
    }
  }
  return ans;
}`,
    optPy: `def count_subarray_sum_k(nums, k):
    freq = {0: 1}
    pref = ans = 0
    for x in nums:
        pref += x
        ans += freq.get(pref - k, 0)
        freq[pref] = freq.get(pref, 0) + 1
    return ans`,
    optJs: `function countSubarraySumK(nums, k) {
  const freq = new Map([[0, 1]]);
  let pref = 0, ans = 0;
  for (const x of nums) {
    pref += x;
    ans += freq.get(pref - k) || 0;
    freq.set(pref, (freq.get(pref) || 0) + 1);
  }
  return ans;
}`,
    starterPy: "def count_subarray_sum_k(nums, k):\n    return 0\n",
    starterJs: "function countSubarraySumK(nums, k) {\n  return 0;\n}\n",
    hints: ["Seed freq[0] = 1."],
    pitfalls: ["Using a sliding window with negatives."],
    checklist: ["Count, don't just detect", "Negatives allowed"],
    cases: [
      { label: "Sample 1", args: [[1, 1, 1], 2] },
      { label: "With zero", args: [[1, 2, 3], 3] },
      { label: "Negatives", args: [[1, -1, 0], 0], hidden: true },
    ],
    solve: ((nums: number[], k: number) => {
      const freq = new Map<number, number>([[0, 1]]);
      let pref = 0, ans = 0;
      for (const x of nums) {
        pref += x;
        ans += freq.get(pref - k) || 0;
        freq.set(pref, (freq.get(pref) || 0) + 1);
      }
      return ans;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "product-except-self",
    titleStem: "Product Except Self",
    tags: ["Arrays", "Prefix"],
    pattern: "Prefix × suffix products",
    difficulty: "Medium",
    popularity: "Hot",
    entryFn: "productExceptSelf",
    entryFnPy: "product_except_self",
    paramNames: ["nums"],
    constraints: ["2 ≤ n ≤ 10⁵", "Product fits in 32-bit for tests"],
    inputFormat: ["productExceptSelf(nums) / product_except_self(nums)"],
    outputFormat: ["Array out where out[i] is the product of every nums[j] except nums[i]."],
    statement: ["Return an array answer such that answer[i] equals the product of all nums except nums[i]. Do not use division."],
    plainTalk: ["answer[i] = (product of left) × (product of right)."],
    intuition: ["Two passes beat nested products and avoid divide-by-zero."],
    pictureCaption: "Left running product, then a right running product.",
    bruteTitle: "For each i multiply others",
    bruteVibe: "O(n²)",
    bruteSteps: ["Skip i and multiply the rest"],
    bruteWorks: "Small n",
    bruteBreaks: "n = 1e5",
    optTitle: "Prefix and suffix",
    optVibe: "Linear, no division",
    optSteps: ["out[i] = prefix product left of i", "Sweep right with a running suffix"],
    optWorks: "Zeros included",
    optBreaks: "Division when a zero exists",
    timeBrute: "O(n^2)",
    spaceBrute: "O(1)",
    timeOpt: "O(n)",
    spaceOpt: "O(1) extra besides output",
    brutePy: `def product_except_self(nums):
    n = len(nums)
    out = []
    for i in range(n):
        p = 1
        for j in range(n):
            if i != j:
                p *= nums[j]
        out.append(p)
    return out`,
    bruteJs: `function productExceptSelf(nums) {
  return nums.map((_, i) => nums.reduce((p, x, j) => (i === j ? p : p * x), 1));
}`,
    optPy: `def product_except_self(nums):
    n = len(nums)
    out = [1] * n
    pref = 1
    for i in range(n):
        out[i] = pref
        pref *= nums[i]
    suf = 1
    for i in range(n - 1, -1, -1):
        out[i] *= suf
        suf *= nums[i]
    return out`,
    optJs: `function productExceptSelf(nums) {
  const n = nums.length, out = Array(n).fill(1);
  let pref = 1;
  for (let i = 0; i < n; i++) { out[i] = pref; pref *= nums[i]; }
  let suf = 1;
  for (let i = n - 1; i >= 0; i--) { out[i] *= suf; suf *= nums[i]; }
  return out;
}`,
    starterPy: "def product_except_self(nums):\n    return []\n",
    starterJs: "function productExceptSelf(nums) {\n  return [];\n}\n",
    hints: ["Zeros are fine without division."],
    pitfalls: ["Dividing the total product."],
    checklist: ["No division", "Output length n"],
    cases: [
      { label: "Sample 1", args: [[1, 2, 3, 4]] },
      { label: "With zero", args: [[-1, 1, 0, -3, 3]] },
      { label: "Two", args: [[2, 3]], hidden: true },
    ],
    solve: ((nums: number[]) => {
      const n = nums.length, out = Array(n).fill(1);
      let pref = 1;
      for (let i = 0; i < n; i++) {
        out[i] = pref;
        pref *= nums[i];
      }
      let suf = 1;
      for (let i = n - 1; i >= 0; i--) {
        out[i] *= suf;
        suf *= nums[i];
      }
      return out;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "climb-stairs",
    titleStem: "Stair Ways",
    tags: ["DP", "Math"],
    pattern: "Fibonacci DP",
    difficulty: "Easy",
    popularity: "Hot",
    entryFn: "climbStairs",
    entryFnPy: "climb_stairs",
    paramNames: ["n"],
    constraints: ["1 ≤ n ≤ 45"],
    inputFormat: ["climbStairs(n) / climb_stairs(n)"],
    outputFormat: ["Number of ways to climb n stairs taking 1 or 2 steps."],
    statement: ["You can climb 1 or 2 stairs at a time. Return how many distinct ways exist to reach step n."],
    plainTalk: ["Ways(n) = ways(n-1) + ways(n-2)."],
    intuition: ["The last move is either a 1-step or a 2-step."],
    pictureCaption: "Each stair sums the two stairs below it.",
    bruteTitle: "Recursion",
    bruteVibe: "Exponential without memo",
    bruteSteps: ["dfs(n) = dfs(n-1)+dfs(n-2)"],
    bruteWorks: "n ≤ 25",
    bruteBreaks: "Repeated subproblems",
    optTitle: "Iterative DP",
    optVibe: "O(n) / O(1)",
    optSteps: ["a,b = 1,1", "repeat n-1 times: a,b = b, a+b"],
    optWorks: "n ≥ 1",
    optBreaks: "n = 0 not in constraints",
    timeBrute: "O(2^n)",
    spaceBrute: "O(n)",
    timeOpt: "O(n)",
    spaceOpt: "O(1)",
    brutePy: `def climb_stairs(n):
    def dfs(k):
        if k <= 2:
            return k
        return dfs(k - 1) + dfs(k - 2)
    return dfs(n)`,
    bruteJs: `function climbStairs(n) {
  const dfs = (k) => (k <= 2 ? k : dfs(k - 1) + dfs(k - 2));
  return dfs(n);
}`,
    optPy: `def climb_stairs(n):
    if n <= 2:
        return n
    a, b = 1, 2
    for _ in range(3, n + 1):
        a, b = b, a + b
    return b`,
    optJs: `function climbStairs(n) {
  if (n <= 2) return n;
  let a = 1, b = 2;
  for (let i = 3; i <= n; i++) { const c = a + b; a = b; b = c; }
  return b;
}`,
    starterPy: "def climb_stairs(n):\n    return 0\n",
    starterJs: "function climbStairs(n) {\n  return 0;\n}\n",
    hints: ["n=1 → 1, n=2 → 2"],
    pitfalls: ["Off-by-one on the base cases."],
    checklist: ["1 or 2 steps", "Order matters"],
    cases: [
      { label: "n=2", args: [2] },
      { label: "n=3", args: [3] },
      { label: "n=5", args: [5], hidden: true },
    ],
    solve: ((n: number) => {
      if (n <= 2) return n;
      let a = 1, b = 2;
      for (let i = 3; i <= n; i++) {
        const c = a + b;
        a = b;
        b = c;
      }
      return b;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "jump-game",
    titleStem: "Reach Last Index",
    tags: ["Greedy", "Arrays"],
    pattern: "Farthest reachable",
    difficulty: "Medium",
    popularity: "Hot",
    entryFn: "canJump",
    entryFnPy: "can_jump",
    paramNames: ["nums"],
    constraints: ["1 ≤ n ≤ 10⁴", "0 ≤ nums[i] ≤ 10⁵"],
    inputFormat: ["canJump(nums) / can_jump(nums)"],
    outputFormat: ["true if the last index is reachable from index 0."],
    statement: ["nums[i] is the max jump length from i. Return whether you can reach the last index."],
    plainTalk: ["Track the farthest index you can still stand on."],
    intuition: ["If you ever stand past farthest, you are stuck."],
    pictureCaption: "A live farthest frontier sweeps the array.",
    bruteTitle: "DFS every jump",
    bruteVibe: "Exponential",
    bruteSteps: ["From i try 1..nums[i]"],
    bruteWorks: "Tiny n",
    bruteBreaks: "Branching explosion",
    optTitle: "Greedy farthest",
    optVibe: "Linear",
    optSteps: ["far = 0", "for i: if i>far fail; far = max(far, i+nums[i])"],
    optWorks: "Always",
    optBreaks: "Zeros in the middle",
    timeBrute: "exponential",
    spaceBrute: "O(n)",
    timeOpt: "O(n)",
    spaceOpt: "O(1)",
    brutePy: `def can_jump(nums):
    seen = set()
    def dfs(i):
        if i >= len(nums) - 1:
            return True
        if i in seen:
            return False
        seen.add(i)
        for step in range(1, nums[i] + 1):
            if dfs(i + step):
                return True
        return False
    return dfs(0)`,
    bruteJs: `function canJump(nums) {
  const seen = new Set();
  const dfs = (i) => {
    if (i >= nums.length - 1) return true;
    if (seen.has(i)) return false;
    seen.add(i);
    for (let step = 1; step <= nums[i]; step++) if (dfs(i + step)) return true;
    return false;
  };
  return dfs(0);
}`,
    optPy: `def can_jump(nums):
    far = 0
    for i, x in enumerate(nums):
        if i > far:
            return False
        far = max(far, i + x)
    return True`,
    optJs: `function canJump(nums) {
  let far = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > far) return false;
    far = Math.max(far, i + nums[i]);
  }
  return true;
}`,
    starterPy: "def can_jump(nums):\n    return False\n",
    starterJs: "function canJump(nums) {\n  return false;\n}\n",
    hints: ["A zero is fine if some earlier jump skips it."],
    pitfalls: ["Requiring exact landing on every index."],
    checklist: ["Start at 0", "Last index reachable"],
    cases: [
      { label: "Yes", args: [[2, 3, 1, 1, 4]] },
      { label: "No", args: [[3, 2, 1, 0, 4]] },
      { label: "Single", args: [[0]], hidden: true },
    ],
    solve: ((nums: number[]) => {
      let far = 0;
      for (let i = 0; i < nums.length; i++) {
        if (i > far) return false;
        far = Math.max(far, i + nums[i]);
      }
      return true;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "rotting-oranges",
    titleStem: "Rotting Minutes",
    tags: ["Graph", "BFS", "Matrix"],
    pattern: "Multi-source BFS",
    difficulty: "Medium",
    popularity: "Very Hot",
    entryFn: "orangesRotting",
    entryFnPy: "oranges_rotting",
    paramNames: ["grid"],
    constraints: ["1 ≤ rows, cols ≤ 10", "0 empty, 1 fresh, 2 rotten"],
    inputFormat: ["orangesRotting(grid) / oranges_rotting(grid)"],
    outputFormat: ["Minutes until no fresh orange remains, or -1."],
    statement: [
      "Every minute, a rotten orange rots adjacent fresh ones (4-dir). Return minutes until none are fresh, or -1 if impossible.",
    ],
    plainTalk: ["Start BFS from every already-rotten orange at time 0."],
    intuition: ["Multi-source BFS gives the minute each fresh orange dies."],
    pictureCaption: "Rot spreads level by level from all rotten cells at once.",
    bruteTitle: "Simulate minute by minute scans",
    bruteVibe: "Works, more passes",
    bruteSteps: ["Each minute scan whole grid and rot neighbors"],
    bruteWorks: "Small grids",
    bruteBreaks: "Wasted scans; BFS is cleaner",
    optTitle: "Multi-source BFS",
    optVibe: "OA graph classic",
    optSteps: ["Queue all rotten", "BFS levels", "If fresh remain → -1 else minutes"],
    optWorks: "Always",
    optBreaks: "Counting empty cells as fresh",
    timeBrute: "O((RC)^2)",
    spaceBrute: "O(1)",
    timeOpt: "O(RC)",
    spaceOpt: "O(RC)",
    brutePy: `def oranges_rotting(grid):
    g = [row[:] for row in grid]
    rows, cols = len(g), len(g[0])
    minutes = 0
    while True:
        fresh = [(r, c) for r in range(rows) for c in range(cols) if g[r][c] == 1]
        if not fresh:
            return minutes
        changed = False
        nxt = [row[:] for row in g]
        for r in range(rows):
            for c in range(cols):
                if g[r][c] != 2:
                    continue
                for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < rows and 0 <= nc < cols and g[nr][nc] == 1:
                        nxt[nr][nc] = 2
                        changed = True
        if not changed:
            return -1
        g = nxt
        minutes += 1`,
    bruteJs: `function orangesRotting(grid) {
  let g = grid.map((row) => row.slice());
  const rows = g.length, cols = g[0].length;
  let minutes = 0;
  while (true) {
    let fresh = 0;
    for (const row of g) for (const v of row) if (v === 1) fresh++;
    if (!fresh) return minutes;
    const nxt = g.map((row) => row.slice());
    let changed = false;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (g[r][c] !== 2) continue;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && g[nr][nc] === 1) {
            nxt[nr][nc] = 2;
            changed = true;
          }
        }
      }
    }
    if (!changed) return -1;
    g = nxt;
    minutes++;
  }
}`,
    optPy: `from collections import deque
def oranges_rotting(grid):
    g = [row[:] for row in grid]
    rows, cols = len(g), len(g[0])
    q = deque()
    fresh = 0
    for r in range(rows):
        for c in range(cols):
            if g[r][c] == 2:
                q.append((r, c, 0))
            elif g[r][c] == 1:
                fresh += 1
    minutes = 0
    while q:
        r, c, t = q.popleft()
        minutes = t
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and g[nr][nc] == 1:
                g[nr][nc] = 2
                fresh -= 1
                q.append((nr, nc, t + 1))
    return -1 if fresh else minutes`,
    optJs: `function orangesRotting(grid) {
  const g = grid.map((row) => row.slice());
  const rows = g.length, cols = g[0].length;
  const q = [];
  let fresh = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (g[r][c] === 2) q.push([r, c, 0]);
      else if (g[r][c] === 1) fresh++;
    }
  }
  let minutes = 0, i = 0;
  while (i < q.length) {
    const [r, c, t] = q[i++];
    minutes = t;
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && g[nr][nc] === 1) {
        g[nr][nc] = 2;
        fresh--;
        q.push([nr, nc, t + 1]);
      }
    }
  }
  return fresh ? -1 : minutes;
}`,
    starterPy: "def oranges_rotting(grid):\n    return -1\n",
    starterJs: "function orangesRotting(grid) {\n  return -1;\n}\n",
    hints: ["No fresh at start → 0."],
    pitfalls: ["Returning minutes-1.", "Isolated fresh orange."],
    checklist: ["Multi-source", "-1 if stuck"],
    cases: [
      { label: "Sample 1", args: [[[2, 1, 1], [1, 1, 0], [0, 1, 1]]] },
      { label: "Impossible", args: [[[2, 1, 1], [0, 1, 1], [1, 0, 1]]] },
      { label: "Already done", args: [[[0, 2]]], hidden: true },
    ],
    solve: ((grid: number[][]) => {
      const g = grid.map((row) => row.slice());
      const rows = g.length, cols = g[0].length;
      const q: number[][] = [];
      let fresh = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (g[r][c] === 2) q.push([r, c, 0]);
          else if (g[r][c] === 1) fresh++;
        }
      }
      let minutes = 0, i = 0;
      while (i < q.length) {
        const [r, c, t] = q[i++];
        minutes = t;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && g[nr][nc] === 1) {
            g[nr][nc] = 2;
            fresh--;
            q.push([nr, nc, t + 1]);
          }
        }
      }
      return fresh ? -1 : minutes;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "course-schedule",
    titleStem: "Course Order Possible",
    tags: ["Graph", "Topological Sort"],
    pattern: "Kahn BFS / cycle detect",
    difficulty: "Medium",
    popularity: "Very Hot",
    entryFn: "canFinish",
    entryFnPy: "can_finish",
    paramNames: ["numCourses", "prerequisites"],
    constraints: ["1 ≤ numCourses ≤ 2000", "0 ≤ prerequisites.length ≤ 5000"],
    inputFormat: ["canFinish(numCourses, prerequisites) / can_finish(num_courses, prerequisites)"],
    outputFormat: ["true if all courses can be finished."],
    statement: [
      "prerequisites[i] = [a, b] means b must be taken before a. Return whether a valid order exists.",
    ],
    plainTalk: ["A cycle in the prerequisite graph makes finishing impossible."],
    intuition: ["Kahn: repeatedly take courses with indegree 0. If you take all, no cycle."],
    pictureCaption: "Zero-indegree courses unlock the next wave.",
    bruteTitle: "DFS from every node",
    bruteVibe: "Works with recursion stack",
    bruteSteps: ["DFS, mark visiting; back-edge = cycle"],
    bruteWorks: "Always",
    bruteBreaks: "Deep recursion on long chains",
    optTitle: "Kahn indegree BFS",
    optVibe: "Iterative OA finish",
    optSteps: ["Build graph + indegree", "Queue zeros", "Count processed"],
    optWorks: "Directed graphs",
    optBreaks: "Reversing the edge direction",
    timeBrute: "O(V+E)",
    spaceBrute: "O(V+E)",
    timeOpt: "O(V+E)",
    spaceOpt: "O(V+E)",
    brutePy: `def can_finish(num_courses, prerequisites):
    g = [[] for _ in range(num_courses)]
    for a, b in prerequisites:
        g[b].append(a)
    state = [0] * num_courses
    def dfs(u):
        if state[u] == 1:
            return False
        if state[u] == 2:
            return True
        state[u] = 1
        for v in g[u]:
            if not dfs(v):
                return False
        state[u] = 2
        return True
    return all(dfs(i) for i in range(num_courses))`,
    bruteJs: `function canFinish(numCourses, prerequisites) {
  const g = Array.from({ length: numCourses }, () => []);
  for (const [a, b] of prerequisites) g[b].push(a);
  const state = Array(numCourses).fill(0);
  const dfs = (u) => {
    if (state[u] === 1) return false;
    if (state[u] === 2) return true;
    state[u] = 1;
    for (const v of g[u]) if (!dfs(v)) return false;
    state[u] = 2;
    return true;
  };
  for (let i = 0; i < numCourses; i++) if (!dfs(i)) return false;
  return true;
}`,
    optPy: `from collections import deque
def can_finish(num_courses, prerequisites):
    g = [[] for _ in range(num_courses)]
    indeg = [0] * num_courses
    for a, b in prerequisites:
        g[b].append(a)
        indeg[a] += 1
    q = deque(i for i in range(num_courses) if indeg[i] == 0)
    taken = 0
    while q:
        u = q.popleft()
        taken += 1
        for v in g[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return taken == num_courses`,
    optJs: `function canFinish(numCourses, prerequisites) {
  const g = Array.from({ length: numCourses }, () => []);
  const indeg = Array(numCourses).fill(0);
  for (const [a, b] of prerequisites) { g[b].push(a); indeg[a]++; }
  const q = [];
  for (let i = 0; i < numCourses; i++) if (indeg[i] === 0) q.push(i);
  let taken = 0, h = 0;
  while (h < q.length) {
    const u = q[h++];
    taken++;
    for (const v of g[u]) if (--indeg[v] === 0) q.push(v);
  }
  return taken === numCourses;
}`,
    starterPy: "def can_finish(num_courses, prerequisites):\n    return False\n",
    starterJs: "function canFinish(numCourses, prerequisites) {\n  return false;\n}\n",
    hints: ["Edge b → a because b unlocks a."],
    pitfalls: ["Reversed edges."],
    checklist: ["Cycle ⇒ false", "Disconnected OK"],
    cases: [
      { label: "Yes", args: [2, [[1, 0]]] },
      { label: "Cycle", args: [2, [[1, 0], [0, 1]]] },
      { label: "No edges", args: [3, []], hidden: true },
    ],
    solve: ((numCourses: number, prerequisites: number[][]) => {
      const g: number[][] = Array.from({ length: numCourses }, () => []);
      const indeg = Array(numCourses).fill(0);
      for (const [a, b] of prerequisites) {
        g[b].push(a);
        indeg[a]++;
      }
      const q: number[] = [];
      for (let i = 0; i < numCourses; i++) if (indeg[i] === 0) q.push(i);
      let taken = 0, h = 0;
      while (h < q.length) {
        const u = q[h++];
        taken++;
        for (const v of g[u]) if (--indeg[v] === 0) q.push(v);
      }
      return taken === numCourses;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "top-k-frequent",
    titleStem: "Top K Frequent",
    tags: ["Hash Map", "Heap", "Bucket Sort"],
    pattern: "Frequency buckets",
    difficulty: "Medium",
    popularity: "Hot",
    entryFn: "topKFrequent",
    entryFnPy: "top_k_frequent",
    paramNames: ["nums", "k"],
    constraints: ["1 ≤ n ≤ 10⁵", "k is valid"],
    inputFormat: ["topKFrequent(nums, k) / top_k_frequent(nums, k)"],
    outputFormat: ["The k most frequent values, sorted ascending."],
    statement: ["Return the k most frequent integers in nums. If frequencies tie, prefer the smaller value. Return the answer sorted ascending."],
    plainTalk: ["Count frequencies, then pick the best k by (freq desc, value asc)."],
    intuition: ["A heap or sort of unique keys is enough; n can be 1e5."],
    pictureCaption: "Frequency map, then a ranked pick of k keys.",
    bruteTitle: "Sort by count each time",
    bruteVibe: "OK for small unique counts",
    bruteSteps: ["Count", "Sort unique keys by freq"],
    bruteWorks: "Always",
    bruteBreaks: "Fine actually — we still show a heap path as optimal teaching",
    optTitle: "Count + sort keys",
    optVibe: "Clear OA code",
    optSteps: ["Map counts", "Sort keys by (-freq, value)", "Slice k and sort"],
    optWorks: "Ties defined",
    optBreaks: "Unstable tie handling",
    timeBrute: "O(n + u log u)",
    spaceBrute: "O(u)",
    timeOpt: "O(n + u log u)",
    spaceOpt: "O(u)",
    brutePy: `def top_k_frequent(nums, k):
    freq = {}
    for x in nums:
        freq[x] = freq.get(x, 0) + 1
    keys = sorted(freq, key=lambda x: (-freq[x], x))
    return sorted(keys[:k])`,
    bruteJs: `function topKFrequent(nums, k) {
  const freq = new Map();
  for (const x of nums) freq.set(x, (freq.get(x) || 0) + 1);
  const keys = [...freq.keys()].sort((a, b) => freq.get(b) - freq.get(a) || a - b);
  return keys.slice(0, k).sort((a, b) => a - b);
}`,
    optPy: `def top_k_frequent(nums, k):
    freq = {}
    for x in nums:
        freq[x] = freq.get(x, 0) + 1
    keys = sorted(freq.keys(), key=lambda x: (-freq[x], x))
    return sorted(keys[:k])`,
    optJs: `function topKFrequent(nums, k) {
  const freq = new Map();
  for (const x of nums) freq.set(x, (freq.get(x) || 0) + 1);
  return [...freq.keys()]
    .sort((a, b) => (freq.get(b) - freq.get(a)) || (a - b))
    .slice(0, k)
    .sort((a, b) => a - b);
}`,
    starterPy: "def top_k_frequent(nums, k):\n    return []\n",
    starterJs: "function topKFrequent(nums, k) {\n  return [];\n}\n",
    hints: ["Judge compares exact arrays — sort the final k values."],
    pitfalls: ["Unspecified output order."],
    checklist: ["k items", "Sorted ascending"],
    cases: [
      { label: "Sample 1", args: [[1, 1, 1, 2, 2, 3], 2] },
      { label: "Single", args: [[1], 1] },
      { label: "Tie", args: [[4, 4, 1, 1, 2], 2], hidden: true },
    ],
    solve: ((nums: number[], k: number) => {
      const freq = new Map<number, number>();
      for (const x of nums) freq.set(x, (freq.get(x) || 0) + 1);
      return [...freq.keys()]
        .sort((a, b) => (freq.get(b)! - freq.get(a)!) || (a - b))
        .slice(0, k)
        .sort((a, b) => a - b);
    }) as OaEngine["solve"],
  }),

  eng({
    id: "trap-rain",
    titleStem: "Trapped Rain Units",
    tags: ["Two Pointers", "Stack", "Arrays"],
    pattern: "Left/right max water",
    difficulty: "Hard",
    popularity: "Hot",
    entryFn: "trapRain",
    entryFnPy: "trap_rain",
    paramNames: ["height"],
    constraints: ["1 ≤ n ≤ 2·10⁴", "0 ≤ height[i] ≤ 10⁵"],
    inputFormat: ["trapRain(height) / trap_rain(height)"],
    outputFormat: ["Units of water trapped after raining."],
    statement: ["height[i] is bar height. Compute how much water can be trapped between bars."],
    plainTalk: ["Water at i is min(leftMax, rightMax) − height[i], if positive."],
    intuition: ["Two pointers keep the smaller side's max and fill inward."],
    pictureCaption: "The lower wall decides the water level at each index.",
    bruteTitle: "For each i scan both sides",
    bruteVibe: "O(n²)",
    bruteSteps: ["left max and right max per index"],
    bruteWorks: "n ≤ 2000",
    bruteBreaks: "n = 2e4",
    optTitle: "Two pointers",
    optVibe: "Linear",
    optSteps: ["L,R ends", "Move the smaller height pointer", "Add max-so-far − height"],
    optWorks: "Always",
    optBreaks: "Negative water — clamp at 0 via max tracking",
    timeBrute: "O(n^2)",
    spaceBrute: "O(1)",
    timeOpt: "O(n)",
    spaceOpt: "O(1)",
    brutePy: `def trap_rain(height):
    n = len(height)
    ans = 0
    for i in range(n):
        left = max(height[: i + 1])
        right = max(height[i:])
        ans += min(left, right) - height[i]
    return ans`,
    bruteJs: `function trapRain(height) {
  let ans = 0;
  for (let i = 0; i < height.length; i++) {
    let left = 0, right = 0;
    for (let j = 0; j <= i; j++) left = Math.max(left, height[j]);
    for (let j = i; j < height.length; j++) right = Math.max(right, height[j]);
    ans += Math.min(left, right) - height[i];
  }
  return ans;
}`,
    optPy: `def trap_rain(height):
    L, R = 0, len(height) - 1
    left_max = right_max = ans = 0
    while L < R:
        if height[L] < height[R]:
            left_max = max(left_max, height[L])
            ans += left_max - height[L]
            L += 1
        else:
            right_max = max(right_max, height[R])
            ans += right_max - height[R]
            R -= 1
    return ans`,
    optJs: `function trapRain(height) {
  let L = 0, R = height.length - 1, leftMax = 0, rightMax = 0, ans = 0;
  while (L < R) {
    if (height[L] < height[R]) {
      leftMax = Math.max(leftMax, height[L]);
      ans += leftMax - height[L];
      L++;
    } else {
      rightMax = Math.max(rightMax, height[R]);
      ans += rightMax - height[R];
      R--;
    }
  }
  return ans;
}`,
    starterPy: "def trap_rain(height):\n    return 0\n",
    starterJs: "function trapRain(height) {\n  return 0;\n}\n",
    hints: ["Ends trap nothing."],
    pitfalls: ["Using only one global max."],
    checklist: ["Non-negative water", "O(n)"],
    cases: [
      { label: "Sample 1", args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]] },
      { label: "Valley", args: [[4, 2, 0, 3, 2, 5]] },
      { label: "Flat", args: [[1, 1, 1]], hidden: true },
    ],
    solve: ((height: number[]) => {
      let L = 0, R = height.length - 1, leftMax = 0, rightMax = 0, ans = 0;
      while (L < R) {
        if (height[L] < height[R]) {
          leftMax = Math.max(leftMax, height[L]);
          ans += leftMax - height[L];
          L++;
        } else {
          rightMax = Math.max(rightMax, height[R]);
          ans += rightMax - height[R];
          R--;
        }
      }
      return ans;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "longest-consecutive",
    titleStem: "Longest Consecutive Run",
    tags: ["Hash Set", "Arrays"],
    pattern: "Run heads in a set",
    difficulty: "Medium",
    popularity: "Hot",
    entryFn: "longestConsecutive",
    entryFnPy: "longest_consecutive",
    paramNames: ["nums"],
    constraints: ["0 ≤ n ≤ 10⁵"],
    inputFormat: ["longestConsecutive(nums) / longest_consecutive(nums)"],
    outputFormat: ["Length of the longest consecutive integer sequence."],
    statement: ["Return the length of the longest run of consecutive integers present in nums. Order in the array does not matter."],
    plainTalk: ["Put everything in a set. Only start counting at numbers whose predecessor is missing."],
    intuition: ["Each number is visited a constant number of times."],
    pictureCaption: "Runs start at x when x-1 is absent.",
    bruteTitle: "Sort unique",
    bruteVibe: "O(n log n)",
    bruteSteps: ["Sort", "Scan streaks"],
    bruteWorks: "Always",
    bruteBreaks: "OA prefers linear",
    optTitle: "Hash set run heads",
    optVibe: "Expected O(n)",
    optSteps: ["set(nums)", "if x-1 not in set: grow x+1, x+2, ..."],
    optWorks: "Duplicates OK",
    optBreaks: "Starting from every x without the head check → O(n²)",
    timeBrute: "O(n log n)",
    spaceBrute: "O(n)",
    timeOpt: "O(n)",
    spaceOpt: "O(n)",
    brutePy: `def longest_consecutive(nums):
    if not nums:
        return 0
    a = sorted(set(nums))
    best = cur = 1
    for i in range(1, len(a)):
        if a[i] == a[i - 1] + 1:
            cur += 1
            best = max(best, cur)
        else:
            cur = 1
    return best`,
    bruteJs: `function longestConsecutive(nums) {
  if (!nums.length) return 0;
  const a = [...new Set(nums)].sort((x, y) => x - y);
  let best = 1, cur = 1;
  for (let i = 1; i < a.length; i++) {
    if (a[i] === a[i - 1] + 1) { cur++; best = Math.max(best, cur); }
    else cur = 1;
  }
  return best;
}`,
    optPy: `def longest_consecutive(nums):
    s = set(nums)
    best = 0
    for x in s:
        if x - 1 in s:
            continue
        y = x
        while y in s:
            y += 1
        best = max(best, y - x)
    return best`,
    optJs: `function longestConsecutive(nums) {
  const s = new Set(nums);
  let best = 0;
  for (const x of s) {
    if (s.has(x - 1)) continue;
    let y = x;
    while (s.has(y)) y++;
    best = Math.max(best, y - x);
  }
  return best;
}`,
    starterPy: "def longest_consecutive(nums):\n    return 0\n",
    starterJs: "function longestConsecutive(nums) {\n  return 0;\n}\n",
    hints: ["Empty → 0"],
    pitfalls: ["Counting array adjacency instead of value adjacency."],
    checklist: ["Set membership", "Head check"],
    cases: [
      { label: "Sample 1", args: [[100, 4, 200, 1, 3, 2]] },
      { label: "Dup", args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]] },
      { label: "Empty", args: [[]], hidden: true },
    ],
    solve: ((nums: number[]) => {
      const s = new Set(nums);
      let best = 0;
      for (const x of s) {
        if (s.has(x - 1)) continue;
        let y = x;
        while (s.has(y)) y++;
        best = Math.max(best, y - x);
      }
      return best;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "majority-element",
    titleStem: "Majority Vote",
    tags: ["Arrays", "Boyer-Moore"],
    pattern: "Boyer-Moore vote",
    difficulty: "Easy",
    popularity: "Warm",
    entryFn: "majorityElement",
    entryFnPy: "majority_element",
    paramNames: ["nums"],
    constraints: ["1 ≤ n ≤ 5·10⁴", "A majority element always exists"],
    inputFormat: ["majorityElement(nums) / majority_element(nums)"],
    outputFormat: ["The value that appears more than n/2 times."],
    statement: ["Return the majority element — the value that appears more than ⌊n/2⌋ times. It always exists."],
    plainTalk: ["Cancel unlike votes. The leftover candidate is the majority."],
    intuition: ["Majority survives pairwise cancellation."],
    pictureCaption: "A candidate counter rises and falls until one value remains.",
    bruteTitle: "Count every value",
    bruteVibe: "Hash map",
    bruteSteps: ["Frequency map", "Return key with count > n/2"],
    bruteWorks: "Always",
    bruteBreaks: "Uses extra memory",
    optTitle: "Boyer-Moore",
    optVibe: "O(1) space",
    optSteps: ["cand, cnt", "if cnt==0 pick x", "cnt += 1 if x==cand else -1"],
    optWorks: "Majority guaranteed",
    optBreaks: "If no majority exists",
    timeBrute: "O(n)",
    spaceBrute: "O(n)",
    timeOpt: "O(n)",
    spaceOpt: "O(1)",
    brutePy: `def majority_element(nums):
    freq = {}
    for x in nums:
        freq[x] = freq.get(x, 0) + 1
        if freq[x] > len(nums) // 2:
            return x
    return nums[0]`,
    bruteJs: `function majorityElement(nums) {
  const freq = new Map();
  for (const x of nums) {
    freq.set(x, (freq.get(x) || 0) + 1);
    if (freq.get(x) > nums.length / 2) return x;
  }
  return nums[0];
}`,
    optPy: `def majority_element(nums):
    cand = None
    cnt = 0
    for x in nums:
        if cnt == 0:
            cand = x
        cnt += 1 if x == cand else -1
    return cand`,
    optJs: `function majorityElement(nums) {
  let cand = nums[0], cnt = 0;
  for (const x of nums) {
    if (cnt === 0) cand = x;
    cnt += x === cand ? 1 : -1;
  }
  return cand;
}`,
    starterPy: "def majority_element(nums):\n    return 0\n",
    starterJs: "function majorityElement(nums) {\n  return 0;\n}\n",
    hints: ["Majority is guaranteed."],
    pitfalls: ["Returning the mode without the n/2 check when it is not guaranteed — here it is."],
    checklist: ["More than n/2", "O(1) space possible"],
    cases: [
      { label: "Sample 1", args: [[3, 2, 3]] },
      { label: "Sample 2", args: [[2, 2, 1, 1, 1, 2, 2]] },
      { label: "All same", args: [[7, 7, 7]], hidden: true },
    ],
    solve: ((nums: number[]) => {
      let cand = nums[0], cnt = 0;
      for (const x of nums) {
        if (cnt === 0) cand = x;
        cnt += x === cand ? 1 : -1;
      }
      return cand;
    }) as OaEngine["solve"],
  }),
];


