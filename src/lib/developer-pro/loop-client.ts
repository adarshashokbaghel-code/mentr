import type { AuthUser } from "@/lib/api";

export type LoopAttemptPayload = {
  kind: "dsa" | "aptitude";
  slug: string;
  title?: string;
  solved: boolean;
  lang?: string;
  passed?: number;
  total?: number;
  selectedIndex?: number;
  categoryId?: string;
  difficulty?: string;
};

export type LoopProgressState = {
  visited: boolean;
  firstVisitAt: string | null;
  lastVisitAt: string | null;
  joinedFromLoop: boolean;
  daysActive: number;
  counts: {
    visits: number;
    dsaAttempts: number;
    dsaSolved: number;
    aptitudeAttempts: number;
    aptitudeSolved: number;
  };
  dsaSolved: string[];
  aptitudeSolved: string[];
};

/** Thin client for /api/loop — uses shared auth headers via api-request if present; else fetch. */
async function loopFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("champs_token") : null;
  const res = await fetch(`/api${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || "Loop request failed");
  }
  return data as T;
}

export async function recordLoopVisit(): Promise<LoopProgressState> {
  return loopFetch<LoopProgressState>("/loop/visit", { method: "POST", body: "{}" });
}

export async function recordLoopAttempt(payload: LoopAttemptPayload): Promise<LoopProgressState> {
  return loopFetch<LoopProgressState>("/loop/attempt", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchLoopProgress(): Promise<LoopProgressState> {
  return loopFetch<LoopProgressState>("/loop/progress");
}

export async function saveLoopName(name: string): Promise<{ user: AuthUser }> {
  return loopFetch<{ user: AuthUser }>("/loop/name", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export async function fetchAptitudePackProgress(params: {
  folder?: string;
  company?: string;
  q?: string;
} = {}): Promise<{ solved: number; total: number }> {
  const sp = new URLSearchParams();
  if (params.folder) sp.set("folder", params.folder);
  if (params.company) sp.set("company", params.company);
  if (params.q) sp.set("q", params.q);
  const qs = sp.toString();
  return loopFetch<{ solved: number; total: number }>(
    `/loop/aptitude/solved${qs ? `?${qs}` : ""}`,
  );
}

export type LoopProfileSolve = {
  kind: "dsa" | "aptitude";
  slug: string;
  title: string;
  difficulty: string;
  companyId: string | null;
  companyName: string | null;
  href: string;
};

export type LoopProfilePayload = {
  id: string;
  name: string;
  imageUrl: string | null;
  role: string;
  rank: number | null;
  rankedUsers: number;
  streak: number;
  bestStreak: number;
  daysActive: number;
  firstVisitAt: string | null;
  lastVisitAt: string | null;
  counts: {
    dsaSolved: number;
    dsaTotal: number;
    aptitudeSolved: number;
    aptitudeTotal: number;
    totalSolved: number;
    dsaAttempts: number;
    aptitudeAttempts: number;
    visits: number;
  };
  difficulty: Record<"Easy" | "Medium" | "Hard", { solved: number; total: number }>;
  aptitudeDifficulty: Record<"Easy" | "Medium" | "Hard", { solved: number; total: number }>;
  companies: Array<{
    id: string;
    name: string;
    logo: string;
    solved: number;
    total: number;
  }>;
  heatmap: Array<{ day: string; solves: number; active: boolean }>;
  solved: LoopProfileSolve[];
  recent: Array<{
    kind: "dsa" | "aptitude";
    slug: string;
    title: string;
    solved: boolean;
    difficulty: string | null;
    lang: string | null;
    passed: number | null;
    total: number | null;
    at: string;
    href: string;
  }>;
};

export type LoopLeaderboardRow = {
  rank: number;
  id: string;
  name: string;
  imageUrl: string | null;
  dsaSolved: number;
  aptitudeSolved: number;
  totalSolved: number;
  streak: number;
};

export type LoopLeaderboardMe = {
  id: string;
  name: string;
  imageUrl: string | null;
  rank: number | null;
  dsaSolved: number;
  aptitudeSolved: number;
  totalSolved: number;
  streak: number;
  tied: boolean;
  next: {
    id: string;
    name: string;
    totalSolved: number;
    gap: number;
  } | null;
};

export type LoopLeaderboardPayload = {
  rankedUsers: number;
  catalog: {
    dsaTotal: number;
    aptitudeTotal: number;
    questionTotal: number;
  };
  rows: LoopLeaderboardRow[];
  me: LoopLeaderboardMe | null;
};

export async function fetchLoopProfile(): Promise<LoopProfilePayload> {
  return loopFetch<LoopProfilePayload>("/loop/profile");
}

export async function fetchLoopPublicProfile(id: string): Promise<LoopProfilePayload> {
  return loopFetch<LoopProfilePayload>(`/loop/u/${encodeURIComponent(id)}`);
}

export async function fetchLoopLeaderboard(): Promise<LoopLeaderboardPayload> {
  return loopFetch<LoopLeaderboardPayload>("/loop/leaderboard");
}
