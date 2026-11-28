export type ArenaPhase = "lobby" | "live";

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

export type ArenaRoom = {
  code: string;
  hostId: string;
  maxPeers: 2 | 3;
  minPeers: 2;
  phase: ArenaPhase;
  problem: ArenaProblem | null;
  peers: Map<string, ArenaPeer>;
  createdAt: number;
};

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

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

const rooms = new Map<string, ArenaRoom>();

function randomCode(length = 6): string {
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]!;
  }
  return out;
}

export function pickProblem(seed?: string): ArenaProblem {
  if (seed) {
    let hash = 0;
    for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
    return LEETCODE_PROBLEMS[hash % LEETCODE_PROBLEMS.length]!;
  }
  return LEETCODE_PROBLEMS[Math.floor(Math.random() * LEETCODE_PROBLEMS.length)]!;
}

export function createRoom(host: ArenaPeer, maxPeers: 2 | 3 = 3): ArenaRoom {
  let code = randomCode();
  while (rooms.has(code)) code = randomCode();
  const room: ArenaRoom = {
    code,
    hostId: host.id,
    maxPeers,
    minPeers: 2,
    phase: "lobby",
    problem: null,
    peers: new Map([[host.id, host]]),
    createdAt: Date.now(),
  };
  rooms.set(code, room);
  return room;
}

export function getRoom(code: string): ArenaRoom | undefined {
  return rooms.get(code.toUpperCase());
}

export function joinRoom(code: string, peer: ArenaPeer): ArenaRoom {
  const room = getRoom(code);
  if (!room) throw new Error("Room not found. Check the 6-digit code.");
  if (room.phase !== "lobby") throw new Error("This room already started.");
  if (room.peers.size >= room.maxPeers) throw new Error("Room is full.");
  if ([...room.peers.values()].some((p) => p.userId === peer.userId)) {
    throw new Error("You are already in this room from another tab.");
  }
  room.peers.set(peer.id, peer);
  return room;
}

export function leaveRoom(code: string, peerId: string): ArenaRoom | null {
  const room = getRoom(code);
  if (!room) return null;
  room.peers.delete(peerId);
  if (room.peers.size === 0) {
    rooms.delete(room.code);
    return null;
  }
  if (room.hostId === peerId) {
    room.hostId = room.peers.keys().next().value as string;
  }
  return room;
}

export function startRoom(code: string, peerId: string): ArenaRoom {
  const room = getRoom(code);
  if (!room) throw new Error("Room not found.");
  if (room.hostId !== peerId) throw new Error("Only the host can start.");
  if (room.peers.size < room.minPeers) throw new Error(`Need at least ${room.minPeers} people to start.`);
  room.phase = "live";
  room.problem = pickProblem(room.code + String(Date.now()));
  return room;
}

export function setSharing(code: string, peerId: string, sharing: boolean): ArenaRoom | null {
  const room = getRoom(code);
  if (!room) return null;
  const peer = room.peers.get(peerId);
  if (!peer) return null;
  peer.sharingScreen = sharing;
  return room;
}

export function serializeRoom(room: ArenaRoom) {
  return {
    code: room.code,
    hostId: room.hostId,
    maxPeers: room.maxPeers,
    minPeers: room.minPeers,
    phase: room.phase,
    problem: room.problem,
    peers: [...room.peers.values()],
  };
}

/** Drop stale empty rooms older than 2h. */
export function pruneRooms() {
  const cutoff = Date.now() - 2 * 60 * 60 * 1000;
  for (const [code, room] of rooms) {
    if (room.peers.size === 0 || room.createdAt < cutoff) rooms.delete(code);
  }
}
