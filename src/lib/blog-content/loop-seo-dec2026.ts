import type { ArticleContent } from "./types";

const AUTHOR = "Mentr Editorial Team";
const PUBLISHED = "2026-12-25";
const SHEET = "/loop/sheet";
const HUB = "/loop";

function loopLinks(
  extra: { label: string; href: string }[] = [],
): { label: string; href: string }[] {
  return [
    { label: "Solve DSA OA problems on Loop", href: SHEET },
    { label: "Loop hub", href: HUB },
    { label: "Free company OA practice", href: "/blog/free-company-oa-practice" },
    ...extra,
  ];
}

/**
 * Dense Loop / OA ranking cluster — one primary keyword per URL.
 * Facts stay aligned with loop-seo.ts: 700 DSA, 22 packs, Python, free, not leaked papers.
 */
export const LOOP_SEO_DEC2026: Record<string, ArticleContent> = {
  "solve-dsa-oa-problems": {
    slug: "solve-dsa-oa-problems",
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    readTimeMinutes: 14,
    author: AUTHOR,
    intro:
      "To solve DSA OA problems you need three things in the same sitting: a company-style prompt, a clock, and a judge that checks hidden tests. Reading editorials is not solving. Loop by Mentr is built for that loop — 700 tagged DSA / OA problems across 22 company packs, timed Python in the browser, and edutorial walkthroughs after you attempt. Start at https://mentr.in/loop/sheet.",
    howTo: {
      name: "How to solve DSA OA problems",
      description:
        "A timed method for company online-assessment DSA problems: read constraints, pick a pattern, code Python, test edges, then review the edutorial.",
      steps: [
        {
          name: "Read constraints before the story",
          text: "Note n, value ranges, and the required output. n up to 1e5 usually means O(n log n) or better. OA prompts hide the pattern inside a workplace story; the constraints tell you which pattern is legal.",
        },
        {
          name: "Name the pattern in one line",
          text: "Write the pattern before code: hash map, sliding window, prefix sum, binary search on answer, BFS on a grid, interval DP. If you cannot name it, brute-force a small n and watch what repeats.",
        },
        {
          name: "Code a correct Python solution first",
          text: "On Loop, Solve opens a timed Python editor. Get a correct version that matches the samples, then tighten complexity if the clock and constraints demand it.",
        },
        {
          name: "Test edges the samples hide",
          text: "Check n = 1, all equal values, already sorted input, empty-allowed cases, and the largest n. Hidden OA tests fail on these, not on the pretty sample.",
        },
        {
          name: "Review the edutorial, then re-solve",
          text: "Open the Loop edutorial for approach, complexity, and Python. Close it and solve the same DSA OA problem again under the timer so the pattern sticks.",
        },
      ],
    },
    sections: [
      {
        heading: "What “solve DSA OA problems” actually means",
        blocks: [
          {
            type: "paragraph",
            text: "DSA OA problems are data-structures-and-algorithms questions written for an online assessment, not for a live interview. Nobody asks you to think aloud. The platform runs your code against tests you cannot see. You pass when the output is correct and usually when it finishes inside the time limit.",
          },
          {
            type: "paragraph",
            text: "That is why “solve DSA OA problems” is a different search from “learn DSA”. Learners want a path. Candidates want to finish two medium problems in 70–90 minutes, in one language, with no hints. Practice has to look like the sitting: prompt, editor, tests, clock.",
          },
          {
            type: "list",
            items: [
              "Interview DSA: discuss approach, then code with a human.",
              "OA DSA: parse a long statement, code, submit, take the verdict.",
              "Placement DSA: same OA shape, often after aptitude, campus or off-campus.",
            ],
          },
        ],
      },
      {
        heading: "OA constraints that decide the solution",
        blocks: [
          {
            type: "table",
            caption: "Read n first when you solve DSA OA problems",
            headers: ["Constraint", "Usual legal complexity", "Typical OA pattern"],
            rows: [
              ["n ≤ 20", "O(2^n) or O(n·2^n)", "Subsets, meet in the middle"],
              ["n ≤ 500", "O(n³)", "Interval DP, Floyd-style"],
              ["n ≤ 5,000", "O(n²)", "Pair checks, simple DP"],
              ["n ≤ 1e5", "O(n log n) or O(n)", "Sort, two pointers, hash map, window"],
              ["n ≥ 1e6", "O(n)", "Prefix, counting, linear scan"],
            ],
          },
          {
            type: "paragraph",
            text: "Most failed OA submissions are not “I never heard of graphs”. They are O(n²) code on n = 1e5, integer overflow on a sum, or an output format that prints a list when the judge wants space-separated values. Solve DSA OA problems by matching complexity to n before you type the first loop.",
          },
        ],
      },
      {
        heading: "Patterns that show up when you solve DSA OA problems",
        blocks: [
          {
            type: "paragraph",
            text: "Company OAs reuse a short pattern list because auto-graders like large hidden inputs and one checkable answer. Train these until you can name them from the first paragraph of the prompt.",
          },
          {
            type: "table",
            caption: "High-frequency DSA OA patterns",
            headers: ["Pattern", "Signal in the prompt", "Python sketch"],
            rows: [
              ["Hash map / frequency", "Count, pair sum, first unique", "dict / Counter, one pass"],
              ["Sliding window", "Longest / shortest subarray or substring", "left/right indices, shrink on break"],
              ["Prefix sum / XOR", "Subarray sum K, range queries", "prefix[], map of prefix frequencies"],
              ["Two pointers", "Sorted array, pair with target", "i from left, j from right"],
              ["Binary search on answer", "Minimum max, feasible capacity", "search mid, greedy check"],
              ["BFS / DFS on grid", "Islands, shortest path in maze", "queue, visited, 4 directions"],
              ["Heap / top K", "K largest, merge K lists", "heapq"],
              ["1D / interval DP", "Ways, min cost, non-adjacent take", "dp[i] from previous states"],
            ],
          },
          {
            type: "paragraph",
            text: "Loop’s company packs tag these patterns. Google leans DP, graphs, binary search, strings. Amazon leans greedy, binary search, sorting, arrays. TCS and Infosys lean arrays, strings, math, hashing. Open the pack for the company on your calendar instead of grinding a random global list.",
          },
        ],
      },
      {
        heading: "A 25-minute method to solve one DSA OA problem",
        blocks: [
          {
            type: "list",
            ordered: true,
            items: [
              "Minute 0–3: read the full statement, samples, and constraints. Rewrite the task in one sentence.",
              "Minute 3–6: name the pattern and the target complexity. If n is tiny, allow brute force.",
              "Minute 6–18: write Python. Prefer a correct O(n²) that passes small tests over a broken O(n).",
              "Minute 18–22: run samples, then n = 1, duplicates, and max n if the editor allows custom tests.",
              "Minute 22–25: submit. On WA, diff expected vs yours. On TLE, drop a nested loop or a slow pop(0).",
            ],
          },
          {
            type: "callout",
            title: "Two problems, one clock",
            text: "Most product-company OAs are two coding problems. Read both first. Solve the one you can finish. A full AC on one problem beats two half-written files when the clock hits zero.",
          },
          {
            type: "cta",
            title: "Solve DSA OA problems on Loop",
            text: "700 company-tagged DSA / OA problems, timed Python, edutorials after you try. Free.",
            label: "Open the DSA sheet",
            href: SHEET,
          },
        ],
      },
      {
        heading: "Python habits that keep OA solutions alive",
        blocks: [
          {
            type: "paragraph",
            text: "Loop coding rounds are Python-only today, which matches many company OA stacks. Speed still matters. Use these defaults when you solve DSA OA problems in Python.",
          },
          {
            type: "list",
            items: [
              "Read the whole input with stdin or the function signature the judge gives you — do not invent a format.",
              "Use dict and set for membership. A list scan inside a loop is the usual TLE.",
              "collections.deque for BFS. list.pop(0) is O(n) and dies on large grids.",
              "heapq for top-K. Sorting every insert is slower than a heap when K is small.",
              "Do not print debug lines on submit. Extra output is a wrong answer.",
              "Watch recursion depth on trees and graphs; convert to iterative DFS if n is large.",
            ],
          },
          {
            type: "code",
            code: "from collections import Counter, deque\n\ndef first_unique(s: str) -> int:\n    freq = Counter(s)\n    for i, ch in enumerate(s):\n        if freq[ch] == 1:\n            return i\n    return -1",
          },
        ],
      },
      {
        heading: "Verdicts when a DSA OA solution fails",
        blocks: [
          {
            type: "table",
            caption: "Map the verdict to the fix",
            headers: ["Verdict", "First place to look"],
            rows: [
              ["Wrong answer", "Edge case, off-by-one, output format, missed duplicate"],
              ["Time limit exceeded", "Complexity vs n, slow I/O, pop(0), nested scans"],
              ["Runtime error", "Index, empty structure, recursion depth, bad parse"],
              ["Partial tests", "Correct on samples, fails hidden max-n or negatives"],
            ],
          },
          {
            type: "paragraph",
            text: "After a fail, do not paste a full solution and move on. Re-solve the same DSA OA problem the next day without the edutorial. Loop’s edutorial is the second look: approach, complexity, Python. The ranking skill is solving, not collecting solutions.",
          },
        ],
      },
      {
        heading: "Where to solve DSA OA problems for company packs",
        blocks: [
          {
            type: "paragraph",
            text: "Generic judges teach syntax. Company OAs add a tag, a timer, and a pattern bias. On Loop you open https://mentr.in/loop/sheet, pick Google, Amazon, Microsoft, Meta, TCS, Infosys, Flipkart, or another pack, solve in the browser, then read the edutorial. Aptitude sits beside the coding sheet when the drive uses both. The problems are original practice titles and patterns — not leaked papers.",
          },
          {
            type: "table",
            caption: "Intent → Loop URL",
            headers: ["You want", "Open"],
            rows: [
              ["Solve DSA OA problems", "https://mentr.in/loop/sheet"],
              ["Timed Python sitting", "https://mentr.in/loop/solve/…"],
              ["Walkthrough after the attempt", "https://mentr.in/loop/edutorial/…"],
              ["What Loop is", "https://mentr.in/blog/what-is-loop-by-mentr"],
            ],
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Where can I solve DSA OA problems for free?",
        answer:
          "Loop by Mentr at https://mentr.in/loop/sheet lets you solve company-tagged DSA OA problems free: 700 problems, 22 company packs, timed Python in the browser, and edutorials.",
      },
      {
        question: "How many DSA OA problems should I solve before a drive?",
        answer:
          "Aim for timed coverage of the high-frequency patterns, not a raw count. Two focused problems a day under a clock, re-solved after the edutorial, beats 20 untimed reads.",
      },
      {
        question: "Should I read the solution before I solve a DSA OA problem?",
        answer:
          "Attempt first. If you stall past your time box, read the Loop edutorial, close it, and solve again. Copying a solution without a second sitting does not train OA solving.",
      },
      {
        question: "Are Loop problems real leaked OA papers?",
        answer:
          "No. Loop uses original practice titles and company-style patterns for OA prep. Companies do not publish official papers.",
      },
    ],
    relatedLinks: loopLinks([
      { label: "DSA OA practice", href: "/blog/dsa-oa-practice" },
      { label: "How to solve OA coding problems", href: "/blog/how-to-solve-oa-coding-problems" },
      { label: "Company OA questions", href: "/blog/company-oa-questions" },
    ]),
  },

  "dsa-oa-practice": {
    slug: "dsa-oa-practice",
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    readTimeMinutes: 13,
    author: AUTHOR,
    intro:
      "DSA OA practice is timed company-style problem solving, not an untimed topic grind. You pick a pack, sit a clock, write code that must pass hidden tests, then review. Loop by Mentr runs that practice free: company DSA sheets, Python in the browser, edutorials, and aptitude when the drive needs it. Open https://mentr.in/loop/sheet.",
    howTo: {
      name: "How to run a DSA OA practice session",
      description:
        "A repeatable DSA OA practice block: pick a company pack, sit a timer, solve, review, and re-solve.",
      steps: [
        {
          name: "Pick one company pack",
          text: "Open the Loop DSA sheet and filter to the company on your calendar. Mixed random practice hides that Amazon and TCS do not ask the same mix.",
        },
        {
          name: "Set a real OA clock",
          text: "Give yourself 35–45 minutes per problem, or 70–90 minutes for a two-problem sitting. Untimed practice does not transfer to OA day.",
        },
        {
          name: "Solve without the edutorial",
          text: "Read, pattern-match, code Python, test edges, submit. Use the edutorial only after the attempt or after a hard stall.",
        },
        {
          name: "Log the miss",
          text: "Write one line: pattern, verdict, and the mistake. Re-solve that problem within 48 hours without notes.",
        },
      ],
    },
    sections: [
      {
        heading: "DSA OA practice vs generic DSA practice",
        blocks: [
          {
            type: "paragraph",
            text: "Generic DSA practice maximises problem count. DSA OA practice maximises transfer to a scored online assessment. The difference is the wrapper: company tag, long statement, hidden tests, and a clock that does not pause while you search.",
          },
          {
            type: "table",
            caption: "What changes on OA day",
            headers: ["Habit", "Untimed DSA", "DSA OA practice"],
            rows: [
              ["Problem pick", "Topic list", "Company pack"],
              ["Time", "As long as needed", "Fixed sitting"],
              ["Help", "Editorial anytime", "Attempt first"],
              ["Success", "Understood the idea", "Accepted under the clock"],
              ["Language", "Any", "One language you can type fast — Python on Loop"],
            ],
          },
        ],
      },
      {
        heading: "A weekly DSA OA practice plan",
        blocks: [
          {
            type: "paragraph",
            text: "Ten focused hours beat forty distracted ones. Use this week shape for campus or off-campus drives. Keep one language. Loop is Python for coding rounds.",
          },
          {
            type: "table",
            caption: "Seven-day DSA OA practice week",
            headers: ["Day", "Block", "Target"],
            rows: [
              ["Mon", "Arrays, hashing, prefix", "3 problems, 40 min each"],
              ["Tue", "Window, two pointers, strings", "3 problems, timed"],
              ["Wed", "Binary search, sorting, greedy", "2 problems + 1 re-solve"],
              ["Thu", "Graphs / grids BFS DFS", "2 problems, draw the grid"],
              ["Fri", "DP easy-medium", "2 problems, write the state first"],
              ["Sat", "Full mock: 2 problems / 90 min", "Company pack only"],
              ["Sun", "Error log re-solves", "Every miss from the week"],
            ],
          },
          {
            type: "cta",
            title: "Start DSA OA practice",
            text: "Company packs, timed Python, edutorials — free on Loop.",
            label: "Open company DSA sheet",
            href: SHEET,
          },
        ],
      },
      {
        heading: "How to choose DSA OA practice problems",
        blocks: [
          {
            type: "list",
            items: [
              "If the drive is in 14 days, practice only that company’s pack plus one mixed mock.",
              "If the drive is in 8 weeks, rotate packs but keep Saturday as a full timed sitting.",
              "Prefer Medium after you can finish Easy under 20 minutes. OA filters on Medium.",
              "Hard problems are useful after Medium is stable. Loop’s sheet includes hard OA patterns such as sliding-window maximum and word ladder.",
              "Add aptitude on Loop when the company test mixes MCQ sections with coding.",
            ],
          },
          {
            type: "paragraph",
            text: "Do not collect PDFs of “company OA questions with solutions” as your only practice. Solutions without a sitting train recognition. DSA OA practice is solving, then checking.",
          },
        ],
      },
      {
        heading: "What a good DSA OA practice platform must include",
        blocks: [
          {
            type: "list",
            items: [
              "Company tags, not only a global difficulty list",
              "A timer you cannot ignore",
              "An editor and a run/submit loop",
              "Hidden or extra tests beyond the sample",
              "A walkthrough you open after the attempt",
              "Free access so you can sit mocks more than once",
            ],
          },
          {
            type: "paragraph",
            text: "Loop is built to that checklist: 22 company packs, about 700 DSA / OA problems, timed Python, edutorials, and a separate aptitude ground. It is not a leaked-paper dump.",
          },
        ],
      },
      {
        heading: "Mistakes that waste DSA OA practice time",
        blocks: [
          {
            type: "list",
            items: [
              "Watching solutions as the main activity",
              "Switching language every week",
              "Practising only Easy because the streak feels good",
              "Never sitting two problems back to back",
              "Ignoring input format until the real test",
              "Skipping re-solves, so the same pattern fails next Saturday",
            ],
          },
        ],
      },
    ],
    faqs: [
      {
        question: "What is DSA OA practice?",
        answer:
          "DSA OA practice is solving data-structures-and-algorithms problems in online-assessment conditions: company-style prompts, a timer, and automated tests. Loop by Mentr offers this free at https://mentr.in/loop/sheet.",
      },
      {
        question: "How long should one DSA OA practice session last?",
        answer:
          "Use 35–45 minutes per problem, or 70–90 minutes for a two-problem mock. Match the clock your target company usually runs.",
      },
      {
        question: "Is LeetCode enough for DSA OA practice?",
        answer:
          "LeetCode builds topic skill. Company OAs still need tagged packs, a sitting clock, and a review loop. Use Loop when you want company OA practice in the browser.",
      },
    ],
    relatedLinks: loopLinks([
      { label: "Solve DSA OA problems", href: "/blog/solve-dsa-oa-problems" },
      { label: "Off campus OA practice", href: "/blog/off-campus-oa-practice" },
    ]),
  },

  "how-to-solve-oa-coding-problems": {
    slug: "how-to-solve-oa-coding-problems",
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    readTimeMinutes: 13,
    author: AUTHOR,
    intro:
      "How to solve OA coding problems: read both questions, start with the one you can finish, match complexity to constraints, submit a correct solution, then use leftover time to optimise. OA coding is a judged sitting, not a discussion. Practise the method on Loop at https://mentr.in/loop/sheet with timed Python rounds.",
    howTo: {
      name: "How to solve OA coding problems in a live sitting",
      description:
        "Step order for a company online assessment coding round.",
      steps: [
        {
          name: "Scan every problem first",
          text: "Spend the first minutes reading all prompts. OA order is not always easy-to-hard. Mark the problem you can finish.",
        },
        {
          name: "Lock input, output, and constraints",
          text: "Write the input shape and the n limit at the top of your file. Most wrong answers start as a misread format.",
        },
        {
          name: "Code the sure problem first",
          text: "Bank a full accepted solution before you sink 40 minutes into the harder prompt.",
        },
        {
          name: "Submit, then optimise",
          text: "If the platform gives partial credit, a correct slower solution is worth submitting. Then improve complexity if tests still TLE.",
        },
        {
          name: "Spend the last minutes on edges",
          text: "Re-run n = 1, duplicates, and max values. Remove debug prints before the final submit.",
        },
      ],
    },
    sections: [
      {
        heading: "The first five minutes of an OA coding round",
        blocks: [
          {
            type: "paragraph",
            text: "Candidates lose OA coding problems in the first five minutes by opening the editor on question 1 without reading question 2. Some papers put the harder prompt first. Scan both. Circle the one whose pattern you recognise. That is how to solve OA coding problems when the clock is the real opponent.",
          },
          {
            type: "list",
            ordered: true,
            items: [
              "Read question 1 fully, including samples.",
              "Read question 2 fully.",
              "Note n and the output format for both.",
              "Start with the problem you can code without research.",
            ],
          },
        ],
      },
      {
        heading: "How to parse an OA coding problem statement",
        blocks: [
          {
            type: "paragraph",
            text: "OA statements are longer than textbook DSA. The story is packaging. Extract four lines and ignore the rest until those are clear.",
          },
          {
            type: "table",
            caption: "Four lines to extract from every OA coding problem",
            headers: ["Line", "Question"],
            rows: [
              ["Input", "How many values, what types, one test or many?"],
              ["Output", "One number, a list, YES/NO, or an index?"],
              ["Constraints", "What is max n? Are values negative?"],
              ["Task", "Min, max, count, construct, or yes/no?"],
            ],
          },
          {
            type: "callout",
            title: "Sample is not the spec",
            text: "Samples show one happy path. The spec is the constraints plus the output rules. Hidden tests live there.",
          },
        ],
      },
      {
        heading: "How to choose an approach under OA time",
        blocks: [
          {
            type: "paragraph",
            text: "You rarely have time to invent a new algorithm. Map the task to a pattern you have already solved. If the map fails after ten minutes, switch problems. Returning later with a fresh read is cheaper than grinding a blank page.",
          },
          {
            type: "list",
            items: [
              "Need a pair or a count → hash map",
              "Need a contiguous best → sliding window or prefix",
              "Need a minimum feasible value → binary search on answer",
              "Need shortest steps on a grid → BFS",
              "Need overlapping subproblems → DP, write the state in a comment first",
            ],
          },
        ],
      },
      {
        heading: "How to code OA problems in Python without losing tests",
        blocks: [
          {
            type: "paragraph",
            text: "On Loop, OA coding practice is Python. Type the signature the problem asks for. Keep helpers small. Name variables after the statement so you can re-read your own code at minute 40.",
          },
          {
            type: "code",
            code: "def max_window_sum(nums, k):\n    if k <= 0 or k > len(nums):\n        return 0\n    window = sum(nums[:k])\n    best = window\n    for i in range(k, len(nums)):\n        window += nums[i] - nums[i - k]\n        if window > best:\n            best = window\n    return best",
          },
          {
            type: "list",
            items: [
              "Handle empty or k-out-of-range before the main loop.",
              "Update the window in O(1), do not re-sum each time.",
              "Return the type the judge wants — int, not a printed line, if it is a function problem.",
            ],
          },
          {
            type: "cta",
            title: "Practise how to solve OA coding problems",
            text: "Sit timed Python rounds on company packs, then read the edutorial.",
            label: "Open Loop sheet",
            href: SHEET,
          },
        ],
      },
      {
        heading: "How to recover when an OA coding problem is stuck",
        blocks: [
          {
            type: "list",
            ordered: true,
            items: [
              "Re-read the output line. Half of “logic bugs” are format bugs.",
              "Hand-run the sample. If your trace disagrees, the approach is wrong.",
              "Drop to brute force on paper for n = 3. See the pattern.",
              "If 10 minutes pass with no progress, switch to the other problem.",
              "After practice, open the Loop edutorial and re-solve the next day.",
            ],
          },
        ],
      },
    ],
    faqs: [
      {
        question: "How do you solve OA coding problems fast?",
        answer:
          "Read every problem first, start with the one you can finish, match complexity to constraints, submit a correct solution, then optimise. Practise that order on timed Loop sittings.",
      },
      {
        question: "Should I submit brute force in an OA?",
        answer:
          "If the judge gives partial credit per test, a correct slower solution can bank marks. Always read the platform rules. Then optimise if larger tests TLE.",
      },
      {
        question: "What if I cannot solve the second OA coding problem?",
        answer:
          "Finish the first cleanly. Use leftover time on a partial or brute-force attempt of the second. An empty file scores nothing.",
      },
    ],
    relatedLinks: loopLinks([
      { label: "Solve DSA OA problems", href: "/blog/solve-dsa-oa-problems" },
      { label: "DSA OA practice", href: "/blog/dsa-oa-practice" },
    ]),
  },

  "amazon-oa-practice": {
    slug: "amazon-oa-practice",
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    readTimeMinutes: 12,
    author: AUTHOR,
    intro:
      "Amazon OA practice means sitting Amazon-style online assessment coding: usually two DSA problems, a long clock, hidden tests, and patterns that lean greedy, arrays, sorting, and binary search. Loop by Mentr has a free Amazon pack for that practice — original problems, timed Python, edutorials. Open https://mentr.in/loop/sheet?company=amazon.",
    howTo: {
      name: "How to run Amazon OA practice",
      description:
        "Prepare for an Amazon-style coding OA with a tagged pack, a 90-minute mock, and a re-solve loop.",
      steps: [
        {
          name: "Open the Amazon pack",
          text: "Go to the Loop DSA sheet and filter company=amazon. Read the pack focus: greedy, binary search, sorting, arrays.",
        },
        {
          name: "Drill the high-frequency patterns",
          text: "Practise windows, prefix tricks, heaps, and binary search on answer until you can code them without notes.",
        },
        {
          name: "Sit a two-problem mock",
          text: "Give yourself about 90 minutes for two Amazon-pack problems. No edutorial until the clock ends.",
        },
        {
          name: "Review and re-solve",
          text: "Use the Loop edutorial for misses, then re-solve those problems later in the week under the timer.",
        },
      ],
    },
    sections: [
      {
        heading: "What Amazon OA practice should cover",
        blocks: [
          {
            type: "paragraph",
            text: "Public candidate reports usually describe an Amazon SDE online assessment as a timed coding block — often two problems — sometimes with a work-style survey after. Formats change by role and year. Practice the coding core: parse the prompt, write a correct efficient solution, pass hidden tests.",
          },
          {
            type: "paragraph",
            text: "Amazon OA practice is not “do every Amazon-tagged interview question on the internet”. Interview loops add discussion. The OA is silent. Train silent solving.",
          },
        ],
      },
      {
        heading: "Amazon OA coding patterns to practise first",
        blocks: [
          {
            type: "table",
            caption: "Amazon pack focus on Loop vs what to drill",
            headers: ["Focus", "Example task shape", "Why it shows up"],
            rows: [
              ["Arrays / greedy", "Maximise a score with one local choice", "Easy to grade, easy to get wrong"],
              ["Sorting", "Reorder then scan", "Turns O(n²) into O(n log n)"],
              ["Binary search", "Min capacity, max min distance", "OA loves search-on-answer"],
              ["Sliding window", "Best window of size K", "Linear scan, hidden n = 1e5"],
              ["Heap", "K most frequent, merge streams", "Top-K under time limits"],
            ],
          },
          {
            type: "paragraph",
            text: "Loop’s Amazon pack lists greedy, binary search, sorting, and arrays as the primary focus, with games and prefix/difference tricks as secondary. Difficulty runs Easy to Hard. Practise Medium until you can finish one inside 35 minutes.",
          },
        ],
      },
      {
        heading: "A 10-day Amazon OA practice plan",
        blocks: [
          {
            type: "list",
            ordered: true,
            items: [
              "Days 1–3: Amazon pack Easy/Medium arrays, hashing, windows. 2 problems a day, timed.",
              "Days 4–6: greedy + binary search on answer. Write the check function before the search.",
              "Days 7–8: one 90-minute mock, two problems, no notes.",
              "Day 9: re-solve every miss from the mock.",
              "Day 10: second mock, same clock, different problems from the pack.",
            ],
          },
          {
            type: "cta",
            title: "Amazon OA practice on Loop",
            text: "Free Amazon-tagged DSA / OA problems, timed Python, edutorials.",
            label: "Open Amazon pack",
            href: "/loop/sheet?company=amazon",
          },
        ],
      },
      {
        heading: "Amazon OA practice mistakes",
        blocks: [
          {
            type: "list",
            items: [
              "Studying Leadership Principles and skipping timed coding",
              "Only solving Easy Amazon-tagged problems",
              "Reading a solution after 3 minutes",
              "Never practising a 90-minute two-problem sitting",
              "Ignoring overflow and off-by-one on prefix solutions",
            ],
          },
          {
            type: "paragraph",
            text: "Loop problems are original Amazon-style practice, not leaked Amazon papers. Use them to train patterns and timing. Confirm the live invite for the real format.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Where can I do Amazon OA practice for free?",
        answer:
          "Open the Amazon pack on Loop by Mentr: https://mentr.in/loop/sheet?company=amazon. Timed Python rounds and edutorials are free.",
      },
      {
        question: "How long is the Amazon OA coding section?",
        answer:
          "Candidate reports often cite about 70–90 minutes for two coding problems, but the invite is the source of truth. Practise a 90-minute two-problem mock.",
      },
      {
        question: "Which topics matter most for Amazon OA practice?",
        answer:
          "Arrays, greedy, sorting, binary search, windows, and heaps show up often. Loop’s Amazon pack is tagged around those focuses.",
      },
    ],
    relatedLinks: loopLinks([
      { label: "Amazon pack", href: "/loop/sheet?company=amazon" },
      { label: "Google OA practice", href: "/blog/google-oa-practice" },
      { label: "Solve DSA OA problems", href: "/blog/solve-dsa-oa-problems" },
    ]),
  },

  "google-oa-practice": {
    slug: "google-oa-practice",
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    readTimeMinutes: 12,
    author: AUTHOR,
    intro:
      "Google OA practice is timed coding for Google-style online assessments: usually two problems, 60–90 minutes, hidden tests, and a bias toward DP, graphs, binary search, and strings. Loop by Mentr ships a free Google pack for that practice. Open https://mentr.in/loop/sheet?company=google.",
    howTo: {
      name: "How to run Google OA practice",
      description:
        "Prepare for a Google-style coding OA with the Google pack, pattern drills, and a 90-minute mock.",
      steps: [
        {
          name: "Open the Google pack",
          text: "Filter the Loop DSA sheet to company=google. Note the pack focus: DP, graphs, binary search, strings.",
        },
        {
          name: "Drill Medium-Hard patterns",
          text: "Practise grid graphs, binary search on answer, string windows, and 1D/2D DP until the state is automatic.",
        },
        {
          name: "Sit a 90-minute mock",
          text: "Two Google-pack problems, one clock, no edutorial until the end. Both problems matter.",
        },
        {
          name: "Re-solve misses",
          text: "Read the Loop edutorial, close it, and solve the same problem again within two days.",
        },
      ],
    },
    sections: [
      {
        heading: "What Google OA practice is for",
        blocks: [
          {
            type: "paragraph",
            text: "Google online assessments, when used, are automated coding screens. Reports commonly describe two problems and a 60–90 minute window. There is no interviewer. Partial understanding does not score. Google OA practice has to produce accepted code.",
          },
          {
            type: "paragraph",
            text: "Google prompts often wrap a standard pattern in a longer story. Practice reading slowly once, then coding without re-reading the flavour text. Loop’s Google pack is Medium-Hard to Hard, so Easy-only practice will not match the sitting.",
          },
        ],
      },
      {
        heading: "Google OA patterns to practise",
        blocks: [
          {
            type: "table",
            caption: "Google pack focus on Loop",
            headers: ["Focus", "Practice until you can…"],
            rows: [
              ["DP", "Write the state and transition before code"],
              ["Graphs", "BFS/DFS a grid or adjacency list without getting lost"],
              ["Binary search", "Search on the answer, not only on a sorted array"],
              ["Strings", "Window, hash, or parse without off-by-one"],
              ["Trees / backtracking", "Secondary — keep them warm, not the only drill"],
            ],
          },
        ],
      },
      {
        heading: "Google OA practice week",
        blocks: [
          {
            type: "list",
            ordered: true,
            items: [
              "Two Google-pack Medium problems on Monday and Tuesday, 40 minutes each.",
              "One graph and one DP on Wednesday and Thursday.",
              "Binary search on answer on Friday.",
              "Saturday: 90-minute mock, two problems.",
              "Sunday: re-solve misses with the edutorial closed on the second attempt.",
            ],
          },
          {
            type: "cta",
            title: "Google OA practice on Loop",
            text: "Free Google-tagged DSA / OA problems with timed Python and edutorials.",
            label: "Open Google pack",
            href: "/loop/sheet?company=google",
          },
        ],
      },
      {
        heading: "Google OA practice mistakes",
        blocks: [
          {
            type: "list",
            items: [
              "Only practising interview talking points, never a silent timer",
              "Skipping graphs because arrays feel safer",
              "Writing DP without defining dp[i]",
              "Giving up after one Hard problem instead of banking the other",
              "Treating practice titles as leaked Google papers — they are not",
            ],
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Where can I do Google OA practice for free?",
        answer:
          "Use the Google pack on Loop by Mentr: https://mentr.in/loop/sheet?company=google. Timed Python and edutorials are free.",
      },
      {
        question: "How many problems are on a Google OA?",
        answer:
          "Many candidate reports describe two coding problems in 60–90 minutes. Confirm your invite. Practise two-problem mocks.",
      },
      {
        question: "Is Google OA practice harder than campus service-company tests?",
        answer:
          "Usually yes. Loop tags the Google pack Medium-Hard to Hard, with DP, graphs, binary search, and strings as the main focus.",
      },
    ],
    relatedLinks: loopLinks([
      { label: "Google pack", href: "/loop/sheet?company=google" },
      { label: "Amazon OA practice", href: "/blog/amazon-oa-practice" },
      { label: "How to solve OA coding problems", href: "/blog/how-to-solve-oa-coding-problems" },
    ]),
  },

  "company-oa-questions": {
    slug: "company-oa-questions",
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    readTimeMinutes: 13,
    author: AUTHOR,
    intro:
      "Company OA questions are the coding and aptitude items in a firm’s online assessment. Useful prep uses company-style practice questions, not leaked papers. Loop by Mentr groups company OA questions into 22 packs — Google, Amazon, Microsoft, Meta, TCS, Infosys, Flipkart, and more — with timed Python and edutorials. Browse https://mentr.in/loop/sheet.",
    sections: [
      {
        heading: "What people mean by company OA questions",
        blocks: [
          {
            type: "paragraph",
            text: "Searchers typing “company OA questions” usually want three things: the format for a named company, practice problems in that style, and a way to check solutions. Official papers are not public. Honest resources publish original or reconstructed practice, labelled as such.",
          },
          {
            type: "list",
            items: [
              "Coding OA questions: DSA prompts graded by hidden tests",
              "Aptitude OA questions: quant, logical, verbal — common in service-company drives",
              "SQL or debugging items: role-dependent, not on every invite",
            ],
          },
        ],
      },
      {
        heading: "Company OA questions by pack on Loop",
        blocks: [
          {
            type: "table",
            caption: "Open a pack instead of a random PDF",
            headers: ["Company", "Loop sheet", "Pack focus"],
            rows: [
              ["Google", "/loop/sheet?company=google", "DP, graphs, binary search, strings"],
              ["Amazon", "/loop/sheet?company=amazon", "Greedy, binary search, sorting, arrays"],
              ["Microsoft", "/loop/sheet?company=microsoft", "Binary search, strings, interval DP"],
              ["Meta", "/loop/sheet?company=meta", "Strings, arrays, simulation"],
              ["TCS", "/loop/sheet?company=tcs", "Arrays, strings, math, simulation"],
              ["Infosys", "/loop/sheet?company=infosys", "Arrays, strings, hashing, DP"],
              ["Flipkart", "/loop/sheet?company=flipkart", "Prefix XOR, hash maps, arrays"],
              ["Uber", "/loop/sheet?company=uber", "DP, sliding window, stacks"],
            ],
          },
          {
            type: "paragraph",
            text: "Loop also ships IBM, Meesho, Adobe, Media.net, D. E. Shaw, Accenture, GreyOrange, Tower Research, Razorpay, PhonePe, Atlassian, LinkedIn, Oracle, and Deloitte packs. 22 companies, about 700 DSA / OA problems, plus a large aptitude bank.",
          },
          {
            type: "cta",
            title: "Browse company OA questions",
            text: "Pick a pack, solve, then read the edutorial. Free on Loop.",
            label: "Open company DSA sheet",
            href: SHEET,
          },
        ],
      },
      {
        heading: "How to practise company OA questions without wasting the set",
        blocks: [
          {
            type: "list",
            ordered: true,
            items: [
              "Choose the company on your invite, not the most popular logo.",
              "Solve before you open the edutorial.",
              "Time the sitting. Company OA questions are scored under a clock.",
              "Keep an error log by pattern, not by company slogan.",
              "Re-solve misses. A question you only read is not practised.",
            ],
          },
          {
            type: "callout",
            title: "Not leaked papers",
            text: "Loop company OA questions are original practice titles and patterns. Treat any site that claims “exact live paper” with suspicion.",
          },
        ],
      },
      {
        heading: "Company OA questions vs interview questions",
        blocks: [
          {
            type: "paragraph",
            text: "Interview questions expect a conversation. Company OA questions expect a submission. The same Two Sum idea can appear in both, but OA scoring cares about hidden tests, n limits, and leftover time for the second problem. Practise company OA questions in an editor, not only on a whiteboard.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Where can I find company OA questions to practise?",
        answer:
          "Loop by Mentr lists company OA questions by pack at https://mentr.in/loop/sheet. Coding rounds are timed Python; edutorials explain the approach after you try.",
      },
      {
        question: "Are company OA questions on Loop the real papers?",
        answer:
          "No. They are original practice problems in company style. Real OA papers are not published by the companies.",
      },
      {
        question: "Do company OA questions include aptitude?",
        answer:
          "Many Indian campus and off-campus drives mix aptitude with coding. Loop has an aptitude ground beside the DSA sheet, including company filters such as TCS.",
      },
    ],
    relatedLinks: loopLinks([
      { label: "Amazon OA practice", href: "/blog/amazon-oa-practice" },
      { label: "Google OA practice", href: "/blog/google-oa-practice" },
      { label: "Aptitude Ground", href: "/loop/aptitude" },
    ]),
  },

  "off-campus-oa-practice": {
    slug: "off-campus-oa-practice",
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    readTimeMinutes: 12,
    author: AUTHOR,
    intro:
      "Off campus OA practice is the same skill as campus OA practice with less structure: invites arrive with short notice, formats differ by company, and nobody publishes a class timetable. You need a free place to sit company-style OAs on your own clock. Loop by Mentr is that place — company packs, timed Python, edutorials, aptitude. Start at https://mentr.in/loop.",
    howTo: {
      name: "How to run off campus OA practice",
      description:
        "A short-notice practice loop for off-campus online assessments.",
      steps: [
        {
          name: "List the companies you actually applied to",
          text: "Off-campus OA practice should follow your inbox, not a generic FAANG poster.",
        },
        {
          name: "Open each matching Loop pack",
          text: "Filter the DSA sheet by company. If the drive is a service-company test, add aptitude.",
        },
        {
          name: "Sit one timed mock within 48 hours of an invite",
          text: "Two problems, one clock, no notes. That sitting tells you more than a week of untimed reading.",
        },
        {
          name: "Patch the miss before the real OA",
          text: "Re-solve failed patterns. Off-campus windows are short; repair the weak pattern, do not start a new syllabus.",
        },
      ],
    },
    sections: [
      {
        heading: "Why off campus OA practice is different",
        blocks: [
          {
            type: "paragraph",
            text: "Campus drives bunch dates and rumours. Off campus OA practice happens when a portal or recruiter sends a link. You may have three days. The winning move is a company pack and a mock, not a new 12-week roadmap.",
          },
          {
            type: "table",
            caption: "Campus vs off campus OA practice",
            headers: ["", "Campus", "Off campus"],
            rows: [
              ["Notice", "Often weeks", "Often days"],
              ["Peer signal", "Batch rumours", "Mostly the invite email"],
              ["Best prep", "Pack + weekly mocks", "Pack + one hard mock now"],
              ["Risk", "Overconfidence from classmates", "No practice sitting at all"],
            ],
          },
        ],
      },
      {
        heading: "Off campus OA practice stack",
        blocks: [
          {
            type: "list",
            items: [
              "One language you can type without docs — Python on Loop",
              "Company DSA pack for each live application",
              "Aptitude if the invite mentions quant / logical / verbal",
              "A 90-minute mock before the real link expires",
              "Edutorial only after the mock, then a re-solve",
            ],
          },
          {
            type: "cta",
            title: "Off campus OA practice on Loop",
            text: "Free company packs for campus and off-campus hiring.",
            label: "Open Loop",
            href: HUB,
          },
        ],
      },
      {
        heading: "72-hour off campus OA practice plan",
        blocks: [
          {
            type: "list",
            ordered: true,
            items: [
              "Hour 0–1: read the invite. Note sections, duration, language rules.",
              "Day 1: 4 problems from that company’s Loop pack, timed.",
              "Day 2: aptitude if required; otherwise 1 mock of 2 coding problems.",
              "Day 3: re-solve misses, sleep, sit the real OA on a stable network.",
            ],
          },
          {
            type: "paragraph",
            text: "If you have two weeks, stretch the same stack: daily pack problems, two mocks, error-log Sundays. Off campus OA practice still beats collecting unsolved question lists.",
          },
        ],
      },
      {
        heading: "Off campus OA practice mistakes",
        blocks: [
          {
            type: "list",
            items: [
              "Waiting for a campus date that will not come",
              "Practising only Google when your invites are TCS and Infosys",
              "Opening the real OA link without a single timed mock",
              "Switching from Python to a new language the night before",
              "Using a phone hotspot with no backup for the real sitting",
            ],
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Where can I do off campus OA practice for free?",
        answer:
          "Loop by Mentr at https://mentr.in/loop is free company OA practice for campus and off-campus hiring: DSA packs, timed Python, edutorials, and aptitude.",
      },
      {
        question: "How do I prepare for an off campus OA in three days?",
        answer:
          "Open the matching company pack, sit timed problems on day 1–2, mock on day 2, re-solve misses on day 3. Do not start a new topic syllabus.",
      },
      {
        question: "Is off campus OA practice different from campus practice?",
        answer:
          "The problems are the same skill. The difference is notice and structure. Off-campus invites reward people who can start a company mock immediately.",
      },
    ],
    relatedLinks: loopLinks([
      { label: "Company OA questions", href: "/blog/company-oa-questions" },
      { label: "DSA OA practice", href: "/blog/dsa-oa-practice" },
      { label: "Aptitude Ground", href: "/loop/aptitude" },
    ]),
  },
};
