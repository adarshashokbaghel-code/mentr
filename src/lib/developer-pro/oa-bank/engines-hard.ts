import type { OaEngine } from "@/lib/developer-pro/oa-bank/types";

function eng(e: OaEngine): OaEngine {
  return e;
}

/** Hard OA engines modeled on publicly reported popular hard patterns. Original Loop statements. */
export const OA_HARD_ENGINES: OaEngine[] = [
  eng({
    id: "sliding-window-maximum",
    titleStem: "Sliding Window Maximum",
    tags: ["Sliding Window", "Deque", "Hard OA"],
    pattern: "Monotonic decreasing deque",
    difficulty: "Hard",
    popularity: "Very Hot",
    entryFn: "maxSlidingWindow",
    entryFnPy: "max_sliding_window",
    paramNames: ["nums", "k"],
    constraints: ["1 ≤ n ≤ 10⁵", "1 ≤ k ≤ n"],
    inputFormat: ["maxSlidingWindow(nums, k) / max_sliding_window(nums, k)"],
    outputFormat: ["Array of maxima for every window of length k."],
    statement: [
      "Given nums and window size k, return the maximum of every contiguous window as it slides from left to right.",
    ],
    plainTalk: ["Keep a deque of candidate indices in decreasing value order. The front is always the window max."],
    intuition: ["A smaller older value can never win after a larger newer value arrives, so drop it."],
    pictureCaption: "Deque front holds the live window champion; expired indices leave from the front.",
    bruteTitle: "Scan every window",
    bruteVibe: "O(nk)",
    bruteSteps: ["For each start i, take max of nums[i..i+k)"],
    bruteWorks: "n ≤ 2000",
    bruteBreaks: "n = 1e5 hard OA limits",
    optTitle: "Monotonic deque",
    optVibe: "O(n) hard-OA finish",
    optSteps: ["Pop back while nums[back] <= nums[i]", "Push i", "Pop front if out of window", "Record front when window is full"],
    optWorks: "Any integer array",
    optBreaks: "Storing values instead of indices",
    timeBrute: "O(n·k)",
    spaceBrute: "O(1)",
    timeOpt: "O(n)",
    spaceOpt: "O(k)",
    brutePy: `def max_sliding_window(nums, k):
    out = []
    for i in range(len(nums) - k + 1):
        out.append(max(nums[i : i + k]))
    return out`,
    bruteJs: `function maxSlidingWindow(nums, k) {
  const out = [];
  for (let i = 0; i + k <= nums.length; i++) out.push(Math.max(...nums.slice(i, i + k)));
  return out;
}`,
    optPy: `from collections import deque
def max_sliding_window(nums, k):
    dq, out = deque(), []
    for i, x in enumerate(nums):
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out`,
    optJs: `function maxSlidingWindow(nums, k) {
  const dq = [], out = [];
  for (let i = 0; i < nums.length; i++) {
    while (dq.length && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();
    dq.push(i);
    if (dq[0] <= i - k) dq.shift();
    if (i >= k - 1) out.push(nums[dq[0]]);
  }
  return out;
}`,
    starterPy: "def max_sliding_window(nums, k):\n    return []\n",
    starterJs: "function maxSlidingWindow(nums, k) {\n  return [];\n}\n",
    hints: ["Store indices so you can expire the window."],
    pitfalls: ["Using a heap without lazy deletion.", "Off-by-one when the window first fills."],
    checklist: ["Output length n-k+1", "Each index enters/leaves once"],
    cases: [
      { label: "Sample 1", args: [[1, 3, -1, -3, 5, 3, 6, 7], 3] },
      { label: "k=1", args: [[1, -1], 1] },
      { label: "Decreasing", args: [[9, 8, 7, 6], 2], hidden: true },
    ],
    solve: ((nums: number[], k: number) => {
      const dq: number[] = [], out: number[] = [];
      for (let i = 0; i < nums.length; i++) {
        while (dq.length && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();
        dq.push(i);
        if (dq[0] <= i - k) dq.shift();
        if (i >= k - 1) out.push(nums[dq[0]]);
      }
      return out;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "word-ladder-length",
    titleStem: "Word Ladder Length",
    tags: ["Graph", "BFS", "Hard OA", "Strings"],
    pattern: "BFS on implicit word graph",
    difficulty: "Hard",
    popularity: "Very Hot",
    entryFn: "ladderLength",
    entryFnPy: "ladder_length",
    paramNames: ["beginWord", "endWord", "wordList"],
    constraints: ["1 ≤ word length ≤ 10", "1 ≤ wordList.length ≤ 5000"],
    inputFormat: ["ladderLength(beginWord, endWord, wordList)"],
    outputFormat: ["Shortest transformation length counting both ends, or 0."],
    statement: [
      "Transform beginWord into endWord by changing one letter at a time. Every intermediate word, including endWord, must be in wordList. Return the number of words in the shortest ladder, or 0.",
    ],
    plainTalk: ["Each word is a node. An edge exists if two words differ by one letter. BFS gives the shortest ladder."],
    intuition: ["Do not compare every pair. For each word, try 26 letters in each position and test set membership."],
    pictureCaption: "BFS layers grow from beginWord until endWord appears.",
    bruteTitle: "DFS every transformation",
    bruteVibe: "Exponential",
    bruteSteps: ["Try every unused neighbor word"],
    bruteWorks: "Tiny dictionaries",
    bruteBreaks: "5000 words",
    optTitle: "BFS + letter mutations",
    optVibe: "Hard OA graph",
    optSteps: ["If end missing return 0", "Queue (word, depth)", "Mutate letters, enqueue unused dict words"],
    optWorks: "Equal length words",
    optBreaks: "Forgetting endWord must be in the list",
    timeBrute: "exponential",
    spaceBrute: "O(n)",
    timeOpt: "O(n · L · 26)",
    spaceOpt: "O(n)",
    brutePy: `def ladder_length(begin_word, end_word, word_list):
    words = set(word_list)
    if end_word not in words:
        return 0
    def nbrs(w):
        for other in list(words):
            if sum(a != b for a, b in zip(w, other)) == 1:
                yield other
    from collections import deque
    q = deque([(begin_word, 1)])
    seen = {begin_word}
    while q:
        w, d = q.popleft()
        if w == end_word:
            return d
        for v in nbrs(w):
            if v not in seen:
                seen.add(v)
                q.append((v, d + 1))
    return 0`,
    bruteJs: `function ladderLength(beginWord, endWord, wordList) {
  const words = new Set(wordList);
  if (!words.has(endWord)) return 0;
  const q = [[beginWord, 1]];
  const seen = new Set([beginWord]);
  while (q.length) {
    const [w, d] = q.shift();
    if (w === endWord) return d;
    for (const v of words) {
      let diff = 0;
      for (let i = 0; i < w.length; i++) if (w[i] !== v[i]) diff++;
      if (diff === 1 && !seen.has(v)) { seen.add(v); q.push([v, d + 1]); }
    }
  }
  return 0;
}`,
    optPy: `from collections import deque
def ladder_length(begin_word, end_word, word_list):
    words = set(word_list)
    if end_word not in words:
        return 0
    q = deque([(begin_word, 1)])
    seen = {begin_word}
    while q:
        w, d = q.popleft()
        if w == end_word:
            return d
        arr = list(w)
        for i in range(len(arr)):
            orig = arr[i]
            for c in "abcdefghijklmnopqrstuvwxyz":
                arr[i] = c
                nxt = "".join(arr)
                if nxt in words and nxt not in seen:
                    seen.add(nxt)
                    q.append((nxt, d + 1))
            arr[i] = orig
    return 0`,
    optJs: `function ladderLength(beginWord, endWord, wordList) {
  const words = new Set(wordList);
  if (!words.has(endWord)) return 0;
  const q = [[beginWord, 1]];
  const seen = new Set([beginWord]);
  const abc = "abcdefghijklmnopqrstuvwxyz";
  while (q.length) {
    const [w, d] = q.shift();
    if (w === endWord) return d;
    for (let i = 0; i < w.length; i++) {
      for (const c of abc) {
        const nxt = w.slice(0, i) + c + w.slice(i + 1);
        if (words.has(nxt) && !seen.has(nxt)) {
          seen.add(nxt);
          q.push([nxt, d + 1]);
        }
      }
    }
  }
  return 0;
}`,
    starterPy: "def ladder_length(begin_word, end_word, word_list):\n    return 0\n",
    starterJs: "function ladderLength(beginWord, endWord, wordList) {\n  return 0;\n}\n",
    hints: ["Count words, not edges.", "endWord must be present."],
    pitfalls: ["Returning 0 when begin equals end but the word is listed — that case is 1 if listed."],
    checklist: ["BFS not DFS", "Visited set"],
    cases: [
      { label: "Sample 1", args: ["hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]] },
      { label: "Missing end", args: ["hit", "cog", ["hot", "dot", "dog", "lot", "log"]] },
      { label: "Same word", args: ["same", "same", ["same", "came"]], hidden: true },
    ],
    solve: ((beginWord: string, endWord: string, wordList: string[]) => {
      const words = new Set(wordList);
      if (!words.has(endWord)) return 0;
      const q: [string, number][] = [[beginWord, 1]];
      const seen = new Set([beginWord]);
      const abc = "abcdefghijklmnopqrstuvwxyz";
      let h = 0;
      while (h < q.length) {
        const [w, d] = q[h++];
        if (w === endWord) return d;
        for (let i = 0; i < w.length; i++) {
          for (const c of abc) {
            const nxt = w.slice(0, i) + c + w.slice(i + 1);
            if (words.has(nxt) && !seen.has(nxt)) {
              seen.add(nxt);
              q.push([nxt, d + 1]);
            }
          }
        }
      }
      return 0;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "largest-histogram-rectangle",
    titleStem: "Largest Rectangle in Histogram",
    tags: ["Stack", "Monotonic Stack", "Hard OA"],
    pattern: "Nearest smaller bars",
    difficulty: "Hard",
    popularity: "Very Hot",
    entryFn: "largestRectangleArea",
    entryFnPy: "largest_rectangle_area",
    paramNames: ["heights"],
    constraints: ["1 ≤ n ≤ 10⁵", "0 ≤ heights[i] ≤ 10⁴"],
    inputFormat: ["largestRectangleArea(heights)"],
    outputFormat: ["Maximum rectangle area inside the histogram."],
    statement: ["heights[i] is the bar height at i. Return the largest rectangle area that fits in the histogram."],
    plainTalk: ["For each bar, the max rectangle using that bar as the shortest stretches to the nearest strictly smaller bars."],
    intuition: ["A monotonic increasing stack finds those bounds in linear time."],
    pictureCaption: "When a shorter bar arrives, taller bars pop and close their rectangles.",
    bruteTitle: "For each pair of bounds",
    bruteVibe: "O(n²)",
    bruteSteps: ["For L..R take min height * width"],
    bruteWorks: "n ≤ 2000",
    bruteBreaks: "n = 1e5",
    optTitle: "Increasing stack",
    optVibe: "Hard OA stack",
    optSteps: ["Push indices of increasing bars", "On a drop, pop and compute area with width to new top"],
    optWorks: "Zeros allowed",
    optBreaks: "Forgetting a sentinel flush at the end",
    timeBrute: "O(n^2)",
    spaceBrute: "O(1)",
    timeOpt: "O(n)",
    spaceOpt: "O(n)",
    brutePy: `def largest_rectangle_area(heights):
    n, best = len(heights), 0
    for i in range(n):
        lo = heights[i]
        for j in range(i, n):
            lo = min(lo, heights[j])
            best = max(best, lo * (j - i + 1))
    return best`,
    bruteJs: `function largestRectangleArea(heights) {
  let best = 0;
  for (let i = 0; i < heights.length; i++) {
    let lo = heights[i];
    for (let j = i; j < heights.length; j++) {
      lo = Math.min(lo, heights[j]);
      best = Math.max(best, lo * (j - i + 1));
    }
  }
  return best;
}`,
    optPy: `def largest_rectangle_area(heights):
    st, best = [], 0
    hs = heights + [0]
    for i, h in enumerate(hs):
        while st and hs[st[-1]] > h:
            ht = hs[st.pop()]
            left = st[-1] if st else -1
            best = max(best, ht * (i - left - 1))
        st.append(i)
    return best`,
    optJs: `function largestRectangleArea(heights) {
  const hs = heights.concat([0]);
  const st = [];
  let best = 0;
  for (let i = 0; i < hs.length; i++) {
    while (st.length && hs[st[st.length - 1]] > hs[i]) {
      const ht = hs[st.pop()];
      const left = st.length ? st[st.length - 1] : -1;
      best = Math.max(best, ht * (i - left - 1));
    }
    st.push(i);
  }
  return best;
}`,
    starterPy: "def largest_rectangle_area(heights):\n    return 0\n",
    starterJs: "function largestRectangleArea(heights) {\n  return 0;\n}\n",
    hints: ["Append a 0 sentinel to flush the stack."],
    pitfalls: ["Width off-by-one after pop."],
    checklist: ["Include sentinel", "Area = height * width"],
    cases: [
      { label: "Sample 1", args: [[2, 1, 5, 6, 2, 3]] },
      { label: "Two bars", args: [[2, 4]] },
      { label: "Flat", args: [[2, 2, 2]], hidden: true },
    ],
    solve: ((heights: number[]) => {
      const hs = heights.concat([0]);
      const st: number[] = [];
      let best = 0;
      for (let i = 0; i < hs.length; i++) {
        while (st.length && hs[st[st.length - 1]] > hs[i]) {
          const ht = hs[st.pop() as number];
          const left = st.length ? st[st.length - 1] : -1;
          best = Math.max(best, ht * (i - left - 1));
        }
        st.push(i);
      }
      return best;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "minimum-window-substring",
    titleStem: "Minimum Window Substring",
    tags: ["Sliding Window", "Hash Map", "Hard OA", "Strings"],
    pattern: "Need/have sliding window",
    difficulty: "Hard",
    popularity: "Very Hot",
    entryFn: "minWindow",
    entryFnPy: "min_window",
    paramNames: ["s", "t"],
    constraints: ["1 ≤ |s|, |t| ≤ 10⁵"],
    inputFormat: ["minWindow(s, t) / min_window(s, t)"],
    outputFormat: ["Shortest substring of s covering t, or empty string."],
    statement: ["Return the shortest substring of s that covers every character of t, including duplicates. If none, return \"\"."],
    plainTalk: ["Expand right until the window covers t, then shrink left while it still covers."],
    intuition: ["Track missing counts. When missing hits 0, try to shrink."],
    pictureCaption: "Right expands to cover; left contracts to the tightest cover.",
    bruteTitle: "Every substring",
    bruteVibe: "O(n²)",
    bruteSteps: ["Check coverage for every [L,R]"],
    bruteWorks: "Short strings",
    bruteBreaks: "1e5",
    optTitle: "Need/have window",
    optVibe: "Hard OA window",
    optSteps: ["Count t", "Grow R, decrement need", "When covered, shrink L and record best"],
    optWorks: "Duplicates in t",
    optBreaks: "Ignoring multiplicity",
    timeBrute: "O(n^2)",
    spaceBrute: "O(1)",
    timeOpt: "O(n)",
    spaceOpt: "O(Σ)",
    brutePy: `def min_window(s, t):
    from collections import Counter
    need = Counter(t)
    best = ""
    for i in range(len(s)):
        have = Counter()
        for j in range(i, len(s)):
            have[s[j]] += 1
            if all(have[c] >= need[c] for c in need):
                if not best or j - i + 1 < len(best):
                    best = s[i : j + 1]
                break
    return best`,
    bruteJs: `function minWindow(s, t) {
  const need0 = {};
  for (const c of t) need0[c] = (need0[c] || 0) + 1;
  let best = "";
  for (let i = 0; i < s.length; i++) {
    const have = {};
    for (let j = i; j < s.length; j++) {
      have[s[j]] = (have[s[j]] || 0) + 1;
      if (Object.keys(need0).every((c) => (have[c] || 0) >= need0[c])) {
        if (!best || j - i + 1 < best.length) best = s.slice(i, j + 1);
        break;
      }
    }
  }
  return best;
}`,
    optPy: `from collections import Counter
def min_window(s, t):
    need = Counter(t)
    missing = len(t)
    L = start = 0
    best = len(s) + 1
    for R, ch in enumerate(s):
        if need[ch] > 0:
            missing -= 1
        need[ch] -= 1
        while missing == 0:
            if R - L + 1 < best:
                best, start = R - L + 1, L
            need[s[L]] += 1
            if need[s[L]] > 0:
                missing += 1
            L += 1
    return "" if best == len(s) + 1 else s[start : start + best]`,
    optJs: `function minWindow(s, t) {
  const need = {};
  for (const c of t) need[c] = (need[c] || 0) + 1;
  let missing = t.length, L = 0, start = 0, best = s.length + 1;
  for (let R = 0; R < s.length; R++) {
    const ch = s[R];
    if ((need[ch] || 0) > 0) missing--;
    need[ch] = (need[ch] || 0) - 1;
    while (missing === 0) {
      if (R - L + 1 < best) { best = R - L + 1; start = L; }
      need[s[L]]++;
      if (need[s[L]] > 0) missing++;
      L++;
    }
  }
  return best === s.length + 1 ? "" : s.slice(start, start + best);
}`,
    starterPy: "def min_window(s, t):\n    return \"\"\n",
    starterJs: "function minWindow(s, t) {\n  return \"\";\n}\n",
    hints: ["Count duplicates in t."],
    pitfalls: ["Returning any cover, not the shortest."],
    checklist: ["Empty if impossible", "Shrink while covered"],
    cases: [
      { label: "Sample 1", args: ["ADOBECODEBANC", "ABC"] },
      { label: "Exact", args: ["a", "a"] },
      { label: "Impossible", args: ["a", "aa"], hidden: true },
    ],
    solve: ((s: string, t: string) => {
      const need: Record<string, number> = {};
      for (const c of t) need[c] = (need[c] || 0) + 1;
      let missing = t.length, L = 0, start = 0, best = s.length + 1;
      for (let R = 0; R < s.length; R++) {
        const ch = s[R];
        if ((need[ch] || 0) > 0) missing--;
        need[ch] = (need[ch] || 0) - 1;
        while (missing === 0) {
          if (R - L + 1 < best) {
            best = R - L + 1;
            start = L;
          }
          need[s[L]]++;
          if (need[s[L]] > 0) missing++;
          L++;
        }
      }
      return best === s.length + 1 ? "" : s.slice(start, start + best);
    }) as OaEngine["solve"],
  }),

  eng({
    id: "edit-distance",
    titleStem: "Edit Distance",
    tags: ["DP", "Strings", "Hard OA"],
    pattern: "2D edit DP",
    difficulty: "Hard",
    popularity: "Hot",
    entryFn: "minDistance",
    entryFnPy: "min_distance",
    paramNames: ["word1", "word2"],
    constraints: ["0 ≤ |word1|, |word2| ≤ 500"],
    inputFormat: ["minDistance(word1, word2)"],
    outputFormat: ["Minimum insert/delete/replace operations."],
    statement: ["Return the minimum number of insertions, deletions, or replacements to turn word1 into word2."],
    plainTalk: ["dp[i][j] is the cost to convert the first i chars of word1 into the first j of word2."],
    intuition: ["If letters match, copy the diagonal. Else 1 + min(replace, delete, insert)."],
    pictureCaption: "A DP table fills from empty prefixes to the full strings.",
    bruteTitle: "Recursion on three edits",
    bruteVibe: "Exponential",
    bruteSteps: ["Branch insert/delete/replace"],
    bruteWorks: "Tiny strings",
    bruteBreaks: "Length 500",
    optTitle: "Bottom-up DP",
    optVibe: "Classic hard DP",
    optSteps: ["Init first row/col as lengths", "Fill match vs 1+min neighbors"],
    optWorks: "Empty strings",
    optBreaks: "Wrong base row",
    timeBrute: "exponential",
    spaceBrute: "O(n+m)",
    timeOpt: "O(n·m)",
    spaceOpt: "O(n·m)",
    brutePy: `def min_distance(word1, word2):
    def dfs(i, j):
        if i == len(word1):
            return len(word2) - j
        if j == len(word2):
            return len(word1) - i
        if word1[i] == word2[j]:
            return dfs(i + 1, j + 1)
        return 1 + min(dfs(i + 1, j + 1), dfs(i + 1, j), dfs(i, j + 1))
    return dfs(0, 0)`,
    bruteJs: `function minDistance(word1, word2) {
  const dfs = (i, j) => {
    if (i === word1.length) return word2.length - j;
    if (j === word2.length) return word1.length - i;
    if (word1[i] === word2[j]) return dfs(i + 1, j + 1);
    return 1 + Math.min(dfs(i + 1, j + 1), dfs(i + 1, j), dfs(i, j + 1));
  };
  return dfs(0, 0);
}`,
    optPy: `def min_distance(word1, word2):
    n, m = len(word1), len(word2)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        dp[i][0] = i
    for j in range(m + 1):
        dp[0][j] = j
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1])
    return dp[n][m]`,
    optJs: `function minDistance(word1, word2) {
  const n = word1.length, m = word2.length;
  const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) dp[i][0] = i;
  for (let j = 0; j <= m; j++) dp[0][j] = j;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      dp[i][j] = word1[i - 1] === word2[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[n][m];
}`,
    starterPy: "def min_distance(word1, word2):\n    return 0\n",
    starterJs: "function minDistance(word1, word2) {\n  return 0;\n}\n",
    hints: ["Empty to word of length k costs k."],
    pitfalls: ["Forgetting one of the three edits."],
    checklist: ["Match copies diagonal", "Else 1+min of three"],
    cases: [
      { label: "Sample 1", args: ["horse", "ros"] },
      { label: "Sample 2", args: ["intention", "execution"] },
      { label: "Empty", args: ["", "abc"], hidden: true },
    ],
    solve: ((word1: string, word2: string) => {
      const n = word1.length, m = word2.length;
      const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
      for (let i = 0; i <= n; i++) dp[i][0] = i;
      for (let j = 0; j <= m; j++) dp[0][j] = j;
      for (let i = 1; i <= n; i++) {
        for (let j = 1; j <= m; j++) {
          dp[i][j] =
            word1[i - 1] === word2[j - 1]
              ? dp[i - 1][j - 1]
              : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
        }
      }
      return dp[n][m];
    }) as OaEngine["solve"],
  }),

  eng({
    id: "longest-increasing-path",
    titleStem: "Longest Increasing Path in a Matrix",
    tags: ["DFS", "Memoization", "Matrix", "Hard OA"],
    pattern: "DAG DFS on grid",
    difficulty: "Hard",
    popularity: "Hot",
    entryFn: "longestIncreasingPath",
    entryFnPy: "longest_increasing_path",
    paramNames: ["matrix"],
    constraints: ["1 ≤ rows, cols ≤ 200"],
    inputFormat: ["longestIncreasingPath(matrix)"],
    outputFormat: ["Length of the longest strictly increasing 4-direction path."],
    statement: [
      "Given a matrix of integers, return the length of the longest strictly increasing path. From a cell you may move up, down, left, or right.",
    ],
    plainTalk: ["Each cell is a graph node. Edges go only to larger neighbors, so the graph is a DAG. Memoized DFS finds the longest path."],
    intuition: ["Without memo, you recompute the same suffixes. Cache the longest path starting at each cell."],
    pictureCaption: "Arrows only point uphill; DFS caches the remaining climb from each cell.",
    bruteTitle: "DFS without memo",
    bruteVibe: "Exponential paths",
    bruteSteps: ["From every cell, DFS all increasing neighbors"],
    bruteWorks: "Tiny grids",
    bruteBreaks: "200×200",
    optTitle: "Memoized DFS",
    optVibe: "Hard OA matrix",
    optSteps: ["For each cell, dfs with cache", "Only step to strictly larger neighbors", "Answer is max cache"],
    optWorks: "Equal neighbors blocked",
    optBreaks: "Allowing equal values",
    timeBrute: "exponential",
    spaceBrute: "O(nm)",
    timeOpt: "O(nm)",
    spaceOpt: "O(nm)",
    brutePy: `def longest_increasing_path(matrix):
    if not matrix:
        return 0
    R, C = len(matrix), len(matrix[0])
    dirs = ((1, 0), (-1, 0), (0, 1), (0, -1))
    def dfs(r, c):
        best = 1
        for dr, dc in dirs:
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and matrix[nr][nc] > matrix[r][c]:
                best = max(best, 1 + dfs(nr, nc))
        return best
    return max(dfs(r, c) for r in range(R) for c in range(C))`,
    bruteJs: `function longestIncreasingPath(matrix) {
  if (!matrix.length) return 0;
  const R = matrix.length, C = matrix[0].length;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const dfs = (r, c) => {
    let best = 1;
    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < R && nc >= 0 && nc < C && matrix[nr][nc] > matrix[r][c]) best = Math.max(best, 1 + dfs(nr, nc));
    }
    return best;
  };
  let ans = 0;
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) ans = Math.max(ans, dfs(r, c));
  return ans;
}`,
    optPy: `def longest_increasing_path(matrix):
    if not matrix:
        return 0
    R, C = len(matrix), len(matrix[0])
    memo = [[0] * C for _ in range(R)]
    dirs = ((1, 0), (-1, 0), (0, 1), (0, -1))
    def dfs(r, c):
        if memo[r][c]:
            return memo[r][c]
        best = 1
        for dr, dc in dirs:
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and matrix[nr][nc] > matrix[r][c]:
                best = max(best, 1 + dfs(nr, nc))
        memo[r][c] = best
        return best
    return max(dfs(r, c) for r in range(R) for c in range(C))`,
    optJs: `function longestIncreasingPath(matrix) {
  if (!matrix.length) return 0;
  const R = matrix.length, C = matrix[0].length;
  const memo = Array.from({ length: R }, () => Array(C).fill(0));
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const dfs = (r, c) => {
    if (memo[r][c]) return memo[r][c];
    let best = 1;
    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < R && nc >= 0 && nc < C && matrix[nr][nc] > matrix[r][c]) best = Math.max(best, 1 + dfs(nr, nc));
    }
    memo[r][c] = best;
    return best;
  };
  let ans = 0;
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) ans = Math.max(ans, dfs(r, c));
  return ans;
}`,
    starterPy: "def longest_increasing_path(matrix):\n    return 0\n",
    starterJs: "function longestIncreasingPath(matrix) {\n  return 0;\n}\n",
    hints: ["Memoize each cell.", "Strict increase only."],
    pitfalls: ["Revisiting a cell on the same path is impossible with strict increase, so no extra visited set is required."],
    checklist: ["4 directions", "Memo cache"],
    cases: [
      { label: "Sample 1", args: [[[9, 9, 4], [6, 6, 8], [2, 1, 1]]] },
      { label: "Sample 2", args: [[[3, 4, 5], [3, 2, 6], [2, 2, 1]]] },
      { label: "Single", args: [[[1]]], hidden: true },
    ],
    solve: ((matrix: number[][]) => {
      if (!matrix.length) return 0;
      const R = matrix.length, C = matrix[0].length;
      const grid = matrix.map((row) => row.slice());
      const memo = Array.from({ length: R }, () => Array(C).fill(0));
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      const dfs = (r: number, c: number): number => {
        if (memo[r][c]) return memo[r][c];
        let best = 1;
        for (const [dr, dc] of dirs) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < R && nc >= 0 && nc < C && grid[nr][nc] > grid[r][c]) {
            best = Math.max(best, 1 + dfs(nr, nc));
          }
        }
        memo[r][c] = best;
        return best;
      };
      let ans = 0;
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) ans = Math.max(ans, dfs(r, c));
      return ans;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "cheapest-flights-k",
    titleStem: "Cheapest Flights Within K Stops",
    tags: ["Graph", "Bellman-Ford", "Hard OA"],
    pattern: "k+1 relaxations",
    difficulty: "Hard",
    popularity: "Hot",
    entryFn: "findCheapestPrice",
    entryFnPy: "find_cheapest_price",
    paramNames: ["n", "flights", "src", "dst", "k"],
    constraints: ["1 ≤ n ≤ 100", "0 ≤ k < n"],
    inputFormat: ["findCheapestPrice(n, flights, src, dst, k)"],
    outputFormat: ["Cheapest price with at most k stops, or -1."],
    statement: [
      "There are n cities numbered 0..n-1. flights[i] = [from, to, price]. Return the cheapest price from src to dst using at most k stops, or -1 if impossible.",
    ],
    plainTalk: ["A stop is an intermediate city. At most k stops means at most k+1 flights. Relax edges k+1 times like Bellman-Ford."],
    intuition: ["Plain Dijkstra can pick a cheaper path that uses too many stops. Bound the number of edges."],
    pictureCaption: "Each relaxation round adds one more flight; after k+1 rounds the budget is exhausted.",
    bruteTitle: "DFS all routes",
    bruteVibe: "Exponential",
    bruteSteps: ["Explore every path with ≤ k+1 hops"],
    bruteWorks: "Tiny graphs",
    bruteBreaks: "n = 100",
    optTitle: "Bellman-Ford limited rounds",
    optVibe: "Hard OA graph",
    optSteps: ["dist[src]=0", "Repeat k+1 times: relax all flights using previous round snapshot"],
    optWorks: "Directed weighted flights",
    optBreaks: "Updating dist in place in the same round",
    timeBrute: "exponential",
    spaceBrute: "O(n)",
    timeOpt: "O(k · E)",
    spaceOpt: "O(n)",
    brutePy: `def find_cheapest_price(n, flights, src, dst, k):
    best = [10**18]
    def dfs(u, cost, stops):
        if u == dst:
            best[0] = min(best[0], cost)
            return
        if stops > k:
            return
        for a, b, p in flights:
            if a == u:
                dfs(b, cost + p, stops + 1)
    dfs(src, 0, 0)
    return -1 if best[0] == 10**18 else best[0]`,
    bruteJs: `function findCheapestPrice(n, flights, src, dst, k) {
  let best = Infinity;
  const dfs = (u, cost, stops) => {
    if (u === dst) { best = Math.min(best, cost); return; }
    if (stops > k) return;
    for (const [a, b, p] of flights) if (a === u) dfs(b, cost + p, stops + 1);
  };
  dfs(src, 0, 0);
  return best === Infinity ? -1 : best;
}`,
    optPy: `def find_cheapest_price(n, flights, src, dst, k):
    INF = 10**18
    dist = [INF] * n
    dist[src] = 0
    for _ in range(k + 1):
        nxt = dist[:]
        for a, b, p in flights:
            if dist[a] + p < nxt[b]:
                nxt[b] = dist[a] + p
        dist = nxt
    return -1 if dist[dst] == INF else dist[dst]`,
    optJs: `function findCheapestPrice(n, flights, src, dst, k) {
  const INF = 1e18;
  let dist = Array(n).fill(INF);
  dist[src] = 0;
  for (let round = 0; round < k + 1; round++) {
    const nxt = dist.slice();
    for (const [a, b, p] of flights) {
      if (dist[a] + p < nxt[b]) nxt[b] = dist[a] + p;
    }
    dist = nxt;
  }
  return dist[dst] === INF ? -1 : dist[dst];
}`,
    starterPy: "def find_cheapest_price(n, flights, src, dst, k):\n    return -1\n",
    starterJs: "function findCheapestPrice(n, flights, src, dst, k) {\n  return -1;\n}\n",
    hints: ["k stops means k+1 edges.", "Copy the distance array each round."],
    pitfalls: ["Treating k as the number of flights."],
    checklist: ["Snapshot relax", "Return -1 if unreachable"],
    cases: [
      { label: "Sample 1", args: [4, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], 0, 3, 1] },
      { label: "Direct", args: [3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 1] },
      { label: "Impossible", args: [3, [[0, 1, 100]], 0, 2, 1], hidden: true },
    ],
    solve: ((n: number, flights: number[][], src: number, dst: number, k: number) => {
      const INF = 1e18;
      let dist = Array(n).fill(INF);
      dist[src] = 0;
      for (let round = 0; round < k + 1; round++) {
        const nxt = dist.slice();
        for (const [a, b, p] of flights) {
          if (dist[a] + p < nxt[b]) nxt[b] = dist[a] + p;
        }
        dist = nxt;
      }
      return dist[dst] === INF ? -1 : dist[dst];
    }) as OaEngine["solve"],
  }),

  eng({
    id: "split-array-largest-sum",
    titleStem: "Split Array Largest Sum",
    tags: ["Binary Search", "Greedy", "Hard OA"],
    pattern: "Binary search on answer",
    difficulty: "Hard",
    popularity: "Hot",
    entryFn: "splitArray",
    entryFnPy: "split_array",
    paramNames: ["nums", "k"],
    constraints: ["1 ≤ n ≤ 1000", "1 ≤ k ≤ n"],
    inputFormat: ["splitArray(nums, k)"],
    outputFormat: ["Minimum possible largest subarray sum after splitting into k non-empty parts."],
    statement: [
      "Split nums into k non-empty contiguous subarrays. Minimize the largest subarray sum among those k parts.",
    ],
    plainTalk: ["Guess a candidate max sum M. Greedily pack as many prefixes as possible without exceeding M. If you need more than k packs, M is too small."],
    intuition: ["The answer sits between max(nums) and sum(nums). Binary search that range."],
    pictureCaption: "Binary search the ceiling; greedy packing tests feasibility.",
    bruteTitle: "DP on prefixes",
    bruteVibe: "O(n²k)",
    bruteSteps: ["dp[i][p] = min largest sum splitting first i into p parts"],
    bruteWorks: "n ≤ 200",
    bruteBreaks: "Larger n still OK but slower than search",
    optTitle: "Binary search + greedy pack",
    optVibe: "Hard OA search",
    optSteps: ["lo = max, hi = sum", "If parts(mid) <= k, hi = mid else lo = mid+1"],
    optWorks: "Positive integers",
    optBreaks: "Allowing empty subarrays",
    timeBrute: "O(n^2 k)",
    spaceBrute: "O(nk)",
    timeOpt: "O(n log S)",
    spaceOpt: "O(1)",
    brutePy: `def split_array(nums, k):
    n = len(nums)
    pref = [0]
    for x in nums:
        pref.append(pref[-1] + x)
    INF = 10**18
    dp = [[INF] * (k + 1) for _ in range(n + 1)]
    dp[0][0] = 0
    for i in range(1, n + 1):
        for p in range(1, k + 1):
            for j in range(p - 1, i):
                dp[i][p] = min(dp[i][p], max(dp[j][p - 1], pref[i] - pref[j]))
    return dp[n][k]`,
    bruteJs: `function splitArray(nums, k) {
  const n = nums.length;
  const pref = [0];
  for (const x of nums) pref.push(pref[pref.length - 1] + x);
  const INF = 1e18;
  const dp = Array.from({ length: n + 1 }, () => Array(k + 1).fill(INF));
  dp[0][0] = 0;
  for (let i = 1; i <= n; i++) {
    for (let p = 1; p <= k; p++) {
      for (let j = p - 1; j < i; j++) {
        dp[i][p] = Math.min(dp[i][p], Math.max(dp[j][p - 1], pref[i] - pref[j]));
      }
    }
  }
  return dp[n][k];
}`,
    optPy: `def split_array(nums, k):
    def parts(limit):
        used, run = 1, 0
        for x in nums:
            if run + x > limit:
                used += 1
                run = 0
            run += x
        return used
    lo, hi = max(nums), sum(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if parts(mid) <= k:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
    optJs: `function splitArray(nums, k) {
  const parts = (limit) => {
    let used = 1, run = 0;
    for (const x of nums) {
      if (run + x > limit) { used++; run = 0; }
      run += x;
    }
    return used;
  };
  let lo = Math.max(...nums), hi = nums.reduce((a, b) => a + b, 0);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (parts(mid) <= k) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
    starterPy: "def split_array(nums, k):\n    return 0\n",
    starterJs: "function splitArray(nums, k) {\n  return 0;\n}\n",
    hints: ["Search the candidate maximum.", "Greedy pack left to right."],
    pitfalls: ["lo must start at max(nums)."],
    checklist: ["Non-empty contiguous parts", "parts(mid) <= k"],
    cases: [
      { label: "Sample 1", args: [[7, 2, 5, 10, 8], 2] },
      { label: "k=n", args: [[1, 2, 3, 4, 5], 5] },
      { label: "Single", args: [[1, 4, 4], 3], hidden: true },
    ],
    solve: ((nums: number[], k: number) => {
      const parts = (limit: number) => {
        let used = 1, run = 0;
        for (const x of nums) {
          if (run + x > limit) {
            used++;
            run = 0;
          }
          run += x;
        }
        return used;
      };
      let lo = Math.max(...nums), hi = nums.reduce((a, b) => a + b, 0);
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2);
        if (parts(mid) <= k) hi = mid;
        else lo = mid + 1;
      }
      return lo;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "maximal-square",
    titleStem: "Maximal Square",
    tags: ["DP", "Matrix", "Hard OA"],
    pattern: "Square DP on grid",
    difficulty: "Hard",
    popularity: "Hot",
    entryFn: "maximalSquare",
    entryFnPy: "maximal_square",
    paramNames: ["matrix"],
    constraints: ["1 ≤ rows, cols ≤ 300", "matrix[i][j] is '0' or '1'"],
    inputFormat: ["maximalSquare(matrix)"],
    outputFormat: ["Area of the largest square of 1s."],
    statement: [
      "Given a binary matrix of characters '0' and '1', return the area of the largest square containing only 1s.",
    ],
    plainTalk: ["dp[i][j] is the side length of the largest square whose bottom-right corner is (i,j). It is 1 + min of left, up, and diagonal when the cell is 1."],
    intuition: ["A square of side s exists only if the three neighboring squares of side s-1 exist."],
    pictureCaption: "Each cell stores the biggest square that can end there.",
    bruteTitle: "Try every origin and side",
    bruteVibe: "O(n² m²) worst",
    bruteSteps: ["For each cell expand a square while all 1s"],
    bruteWorks: "Small grids",
    bruteBreaks: "300×300",
    optTitle: "Bottom-right DP",
    optVibe: "Hard OA matrix DP",
    optSteps: ["If cell is 1, dp = 1+min(left, up, diag)", "Track max side", "Return side²"],
    optWorks: "Character '0'/'1' matrix",
    optBreaks: "Returning side instead of area",
    timeBrute: "O((nm)^2)",
    spaceBrute: "O(1)",
    timeOpt: "O(nm)",
    spaceOpt: "O(nm)",
    brutePy: `def maximal_square(matrix):
    if not matrix:
        return 0
    R, C, best = len(matrix), len(matrix[0]), 0
    for r in range(R):
        for c in range(C):
            side = 0
            while r + side < R and c + side < C:
                ok = True
                for i in range(side + 1):
                    if matrix[r + side][c + i] != "1" or matrix[r + i][c + side] != "1":
                        ok = False
                        break
                if not ok:
                    break
                side += 1
            best = max(best, side * side)
    return best`,
    bruteJs: `function maximalSquare(matrix) {
  if (!matrix.length) return 0;
  const R = matrix.length, C = matrix[0].length;
  let best = 0;
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      let side = 0;
      while (r + side < R && c + side < C) {
        let ok = true;
        for (let i = 0; i <= side; i++) {
          if (matrix[r + side][c + i] !== "1" || matrix[r + i][c + side] !== "1") { ok = false; break; }
        }
        if (!ok) break;
        side++;
      }
      best = Math.max(best, side * side);
    }
  }
  return best;
}`,
    optPy: `def maximal_square(matrix):
    if not matrix:
        return 0
    R, C = len(matrix), len(matrix[0])
    dp = [[0] * (C + 1) for _ in range(R + 1)]
    best = 0
    for i in range(1, R + 1):
        for j in range(1, C + 1):
            if matrix[i - 1][j - 1] == "1":
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
                best = max(best, dp[i][j])
    return best * best`,
    optJs: `function maximalSquare(matrix) {
  if (!matrix.length) return 0;
  const R = matrix.length, C = matrix[0].length;
  const dp = Array.from({ length: R + 1 }, () => Array(C + 1).fill(0));
  let best = 0;
  for (let i = 1; i <= R; i++) {
    for (let j = 1; j <= C; j++) {
      if (matrix[i - 1][j - 1] === "1") {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
        best = Math.max(best, dp[i][j]);
      }
    }
  }
  return best * best;
}`,
    starterPy: "def maximal_square(matrix):\n    return 0\n",
    starterJs: "function maximalSquare(matrix) {\n  return 0;\n}\n",
    hints: ["Return area, not side."],
    pitfalls: ["Treating numeric 1 instead of character '1'."],
    checklist: ["Character matrix", "Square the max side"],
    cases: [
      { label: "Sample 1", args: [[["1", "0", "1", "0", "0"], ["1", "0", "1", "1", "1"], ["1", "1", "1", "1", "1"], ["1", "0", "0", "1", "0"]]] },
      { label: "One cell", args: [[["0"]]] },
      { label: "All ones", args: [[["1", "1"], ["1", "1"]]], hidden: true },
    ],
    solve: ((matrix: string[][]) => {
      if (!matrix.length) return 0;
      const R = matrix.length, C = matrix[0].length;
      const dp = Array.from({ length: R + 1 }, () => Array(C + 1).fill(0));
      let best = 0;
      for (let i = 1; i <= R; i++) {
        for (let j = 1; j <= C; j++) {
          if (matrix[i - 1][j - 1] === "1") {
            dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
            best = Math.max(best, dp[i][j]);
          }
        }
      }
      return best * best;
    }) as OaEngine["solve"],
  }),

  eng({
    id: "median-two-sorted-arrays",
    titleStem: "Median of Two Sorted Arrays",
    tags: ["Binary Search", "Arrays", "Hard OA"],
    pattern: "Partition search",
    difficulty: "Hard",
    popularity: "Very Hot",
    entryFn: "findMedianSortedArrays",
    entryFnPy: "find_median_sorted_arrays",
    paramNames: ["nums1", "nums2"],
    constraints: ["0 ≤ n, m ≤ 1000", "n + m ≥ 1"],
    inputFormat: ["findMedianSortedArrays(nums1, nums2)"],
    outputFormat: ["Median of the merged sorted sequence as a number."],
    statement: [
      "Given two sorted arrays nums1 and nums2, return the median of the combined sequence. The overall run time should be logarithmic in the smaller array.",
    ],
    plainTalk: ["Merge conceptually by cutting both arrays so the left half has half the elements and every left value is ≤ every right value."],
    intuition: ["Binary search the cut in the smaller array; the other cut is then determined."],
    pictureCaption: "A valid partition balances counts and keeps left maxima ≤ right minima.",
    bruteTitle: "Merge then pick median",
    bruteVibe: "O(n+m)",
    bruteSteps: ["Merge two sorted arrays", "Return middle or average of two middles"],
    bruteWorks: "Small arrays",
    bruteBreaks: "Log-time follow-up",
    optTitle: "Binary search partition",
    optVibe: "Classic hard OA",
    optSteps: ["Search cut i in smaller array", "j = half - i", "Move i until leftMax <= rightMin on both sides"],
    optWorks: "Empty one array",
    optBreaks: "Integer division off-by-one on odd totals",
    timeBrute: "O(n+m)",
    spaceBrute: "O(n+m)",
    timeOpt: "O(log min(n,m))",
    spaceOpt: "O(1)",
    brutePy: `def find_median_sorted_arrays(nums1, nums2):
    a = sorted(nums1 + nums2)
    n = len(a)
    if n % 2:
        return a[n // 2]
    return (a[n // 2 - 1] + a[n // 2]) / 2`,
    bruteJs: `function findMedianSortedArrays(nums1, nums2) {
  const a = nums1.concat(nums2).sort((x, y) => x - y);
  const n = a.length;
  if (n % 2) return a[Math.floor(n / 2)];
  return (a[n / 2 - 1] + a[n / 2]) / 2;
}`,
    optPy: `def find_median_sorted_arrays(nums1, nums2):
    if len(nums1) > len(nums2):
        nums1, nums2 = nums2, nums1
    n, m = len(nums1), len(nums2)
    lo, hi = 0, n
    half = (n + m + 1) // 2
    while lo <= hi:
        i = (lo + hi) // 2
        j = half - i
        left1 = float("-inf") if i == 0 else nums1[i - 1]
        right1 = float("inf") if i == n else nums1[i]
        left2 = float("-inf") if j == 0 else nums2[j - 1]
        right2 = float("inf") if j == m else nums2[j]
        if left1 <= right2 and left2 <= right1:
            if (n + m) % 2:
                return max(left1, left2)
            return (max(left1, left2) + min(right1, right2)) / 2
        if left1 > right2:
            hi = i - 1
        else:
            lo = i + 1
    return 0`,
    optJs: `function findMedianSortedArrays(nums1, nums2) {
  if (nums1.length > nums2.length) return findMedianSortedArrays(nums2, nums1);
  const n = nums1.length, m = nums2.length;
  let lo = 0, hi = n;
  const half = Math.floor((n + m + 1) / 2);
  while (lo <= hi) {
    const i = Math.floor((lo + hi) / 2);
    const j = half - i;
    const left1 = i === 0 ? -Infinity : nums1[i - 1];
    const right1 = i === n ? Infinity : nums1[i];
    const left2 = j === 0 ? -Infinity : nums2[j - 1];
    const right2 = j === m ? Infinity : nums2[j];
    if (left1 <= right2 && left2 <= right1) {
      if ((n + m) % 2) return Math.max(left1, left2);
      return (Math.max(left1, left2) + Math.min(right1, right2)) / 2;
    }
    if (left1 > right2) hi = i - 1;
    else lo = i + 1;
  }
  return 0;
}`,
    starterPy: "def find_median_sorted_arrays(nums1, nums2):\n    return 0\n",
    starterJs: "function findMedianSortedArrays(nums1, nums2) {\n  return 0;\n}\n",
    hints: ["Search the smaller array.", "Odd total: max of left halves."],
    pitfalls: ["Even average with integer truncation."],
    checklist: ["Handle empty array", "Float median when even"],
    cases: [
      { label: "Odd merge", args: [[1, 3], [2]] },
      { label: "Even merge", args: [[1, 2], [3, 4]] },
      { label: "Empty first", args: [[], [1]], hidden: true },
    ],
    solve: ((nums1: number[], nums2: number[]) => {
      const a = nums1.concat(nums2).sort((x, y) => x - y);
      const n = a.length;
      if (n % 2) return a[Math.floor(n / 2)];
      return (a[n / 2 - 1] + a[n / 2]) / 2;
    }) as OaEngine["solve"],
  }),
];
