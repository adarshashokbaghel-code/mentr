export type ArenaProblem = {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  url: string;
};

export type ArenaPeer = {
  id: string;
  userId: string;
  name: string;
  sharingScreen: boolean;
};

export type ArenaRoomState = {
  code: string;
  hostId: string;
  maxPeers: 2 | 3;
  minPeers: 2;
  phase: "lobby" | "live";
  problem: ArenaProblem | null;
  peers: ArenaPeer[];
};

export const LEETCODE_PROBLEMS: ArenaProblem[] = [
  { id: "two-sum", title: "Two Sum", difficulty: "Easy", url: "https://leetcode.com/problems/two-sum/" },
  { id: "valid-parentheses", title: "Valid Parentheses", difficulty: "Easy", url: "https://leetcode.com/problems/valid-parentheses/" },
  { id: "merge-two-sorted-lists", title: "Merge Two Sorted Lists", difficulty: "Easy", url: "https://leetcode.com/problems/merge-two-sorted-lists/" },
  { id: "best-time-to-buy-and-sell-stock", title: "Best Time to Buy and Sell Stock", difficulty: "Easy", url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/" },
  { id: "climbing-stairs", title: "Climbing Stairs", difficulty: "Easy", url: "https://leetcode.com/problems/climbing-stairs/" },
  { id: "invert-binary-tree", title: "Invert Binary Tree", difficulty: "Easy", url: "https://leetcode.com/problems/invert-binary-tree/" },
  { id: "maximum-subarray", title: "Maximum Subarray", difficulty: "Medium", url: "https://leetcode.com/problems/maximum-subarray/" },
  { id: "3sum", title: "3Sum", difficulty: "Medium", url: "https://leetcode.com/problems/3sum/" },
  { id: "longest-substring-without-repeating-characters", title: "Longest Substring Without Repeating Characters", difficulty: "Medium", url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/" },
  { id: "coin-change", title: "Coin Change", difficulty: "Medium", url: "https://leetcode.com/problems/coin-change/" },
  { id: "number-of-islands", title: "Number of Islands", difficulty: "Medium", url: "https://leetcode.com/problems/number-of-islands/" },
  { id: "word-break", title: "Word Break", difficulty: "Medium", url: "https://leetcode.com/problems/word-break/" },
  { id: "course-schedule", title: "Course Schedule", difficulty: "Medium", url: "https://leetcode.com/problems/course-schedule/" },
  { id: "lru-cache", title: "LRU Cache", difficulty: "Medium", url: "https://leetcode.com/problems/lru-cache/" },
  { id: "serialize-and-deserialize-binary-tree", title: "Serialize and Deserialize Binary Tree", difficulty: "Hard", url: "https://leetcode.com/problems/serialize-and-deserialize-binary-tree/" },
];

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function randomRoomCode(length = 6): string {
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]!;
  }
  return out;
}

export function pickArenaProblem(seed?: string): ArenaProblem {
  if (seed) {
    let hash = 0;
    for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
    return LEETCODE_PROBLEMS[hash % LEETCODE_PROBLEMS.length]!;
  }
  return LEETCODE_PROBLEMS[Math.floor(Math.random() * LEETCODE_PROBLEMS.length)]!;
}
