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
