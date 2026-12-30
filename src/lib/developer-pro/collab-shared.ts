/**
 * Contract shared by the Loop collaboration client and server.
 * Imported by server/, so keep it free of browser APIs and "@/" imports.
 */

export type CollabLang = "javascript" | "python";
export const COLLAB_LANGS: CollabLang[] = ["javascript", "python"];

export const COLLAB_QUERY = "collab";
export const COLLAB_MAX_PEERS = 8;
export const COLLAB_MAX_CODE = 50_000;
export const COLLAB_MAX_UPDATE_CHARS = 400_000;
export const COLLAB_MAX_RUN_CHARS = 200_000;
/** A peer silent for longer than this is treated as gone. */
export const COLLAB_PRESENCE_MS = 25_000;
export const COLLAB_TTL_HOURS = 24;

/** Distinct hues that stay readable with white text on light and dark editors. */
export const COLLAB_COLORS = [
  "#1f6feb",
  "#d9480f",
  "#0f8a5f",
  "#c2255c",
  "#7048e8",
  "#a86b00",
  "#0b7f99",
  "#5c7c1a",
];

export function collabColor(index: number) {
  return COLLAB_COLORS[Math.abs(Math.trunc(index) || 0) % COLLAB_COLORS.length]!;
}

export function isCollabLang(v: unknown): v is CollabLang {
  return v === "javascript" || v === "python";
}

export function isCollabId(v: unknown): v is string {
  return typeof v === "string" && /^[A-Za-z0-9_-]{16,40}$/.test(v);
}

export type CollabCursor = {
  lang: CollabLang;
  /** Base64 Yjs relative positions. */
  anchor: string;
  head: string;
};

export type CollabPeer = {
  clientId: string;
  userId: string;
  name: string;
  imageUrl: string | null;
  color: number;
  host: boolean;
  cursor: CollabCursor | null;
  /** True while this peer's judge is running. */
  running: boolean;
};

export type CollabRun = {
  id: string;
  clientId: string;
  name: string;
  color: number;
  mode: "run" | "submit";
  lang: CollabLang;
  /** JSON-encoded JudgeSummary. */
  summary: string;
};

export type CollabSyncRequest = {
  clientId: string;
  slug: string;
  /** Last server revision this client has applied; -1 asks for the full state. */
  rev: number;
  update?: string;
  cursor: CollabCursor | null;
  running: boolean;
  runId: string | null;
  run?: { id: string; mode: "run" | "submit"; lang: CollabLang; summary: string };
};

export type CollabSyncResponse = {
  id: string;
  slug: string;
  hostId: string;
  rev: number;
  update: string | null;
  peers: CollabPeer[];
  runId: string | null;
  run: CollabRun | null;
};
