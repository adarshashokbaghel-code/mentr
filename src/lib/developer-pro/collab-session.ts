"use client";

import * as Y from "yjs";
import {
  COLLAB_MAX_CODE,
  COLLAB_MAX_RUN_CHARS,
  COLLAB_QUERY,
  isCollabLang,
  type CollabCursor,
  type CollabLang,
  type CollabPeer,
  type CollabRun,
  type CollabSyncRequest,
  type CollabSyncResponse,
} from "@/lib/developer-pro/collab-shared";
import type { CaseRunResult, CaseRunStatus, JudgeSummary } from "@/lib/developer-pro/js-runner";
import { solvePath } from "@/lib/developer-pro/loop-paths";

const REMOTE = Symbol("remote");
export const LOCAL_EDIT = Symbol("local");

export class CollabError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
  /** Retrying won't help. */
  get fatal() {
    return [401, 403, 404, 410, 423].includes(this.status);
  }
}

async function post<T>(path: string, body: unknown, keepalive = false): Promise<T> {
  const token = localStorage.getItem("champs_token");
  const res = await fetch(`/api/loop/collab${path}`, {
    method: "POST",
    credentials: "include",
    keepalive,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
    signal: keepalive ? undefined : AbortSignal.timeout(15_000),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    const message =
      res.status === 401
        ? "Your sign-in expired. Sign in again to keep collaborating."
        : res.status < 500 && data.error
          ? data.error
          : "Couldn't reach the collaboration server.";
    throw new CollabError(message, res.status);
  }
  return data as T;
}

function toB64(bytes: Uint8Array) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

function fromB64(text: string) {
  return Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
}

function randomId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function collabLink(slug: string, id: string) {
  return `${window.location.origin}${solvePath(slug)}?${COLLAB_QUERY}=${id}`;
}

export function createCollab(input: { slug: string; lang: CollabLang; javascript: string; python: string }) {
  return post<{ id: string; slug: string }>("", input);
}

const STATUSES: CaseRunStatus[] = ["pass", "fail", "error", "timeout"];

/** Results relayed from another participant are rebuilt field by field before rendering. */
function parseSummary(raw: string): JudgeSummary | null {
  try {
    const data = JSON.parse(raw) as { results?: unknown; accurate?: unknown };
    if (!Array.isArray(data.results)) return null;
    const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : undefined);
    const results: CaseRunResult[] = data.results.slice(0, 500).flatMap((r: Record<string, unknown>) => {
      if (!r || typeof r.id !== "string" || !STATUSES.includes(r.status as CaseRunStatus)) return [];
      return [
        {
          id: r.id.slice(0, 100),
          label: text(r.label, 200) ?? "",
          status: r.status as CaseRunStatus,
          expected: r.expected ?? null,
          actual: r.actual,
          error: text(r.error, 5_000),
          stdout: text(r.stdout, 20_000),
          ms: typeof r.ms === "number" && Number.isFinite(r.ms) ? r.ms : 0,
          repeats: typeof r.repeats === "number" ? r.repeats : undefined,
        },
      ];
    });
    const passed = results.filter((r) => r.status === "pass").length;
    return {
      results,
      passed,
      total: results.length,
      allPassed: results.length > 0 && passed === results.length,
      accurate: data.accurate === true,
    };
  } catch {
    return null;
  }
}

function encodeSummary(summary: JudgeSummary) {
  const clip = (limit: number) =>
    JSON.stringify({
      ...summary,
      results: summary.results.map((r) => ({ ...r, stdout: r.stdout?.slice(0, limit), error: r.error?.slice(0, limit) })),
    });
  for (const limit of [20_000, 2_000, 200]) {
    const json = clip(limit);
    if (json.length <= COLLAB_MAX_RUN_CHARS) return json;
  }
  return null;
}

export type SharedRun = Omit<CollabRun, "summary"> & { summary: JudgeSummary };

export type CollabStatus = "connecting" | "live" | "reconnecting" | "paused" | "closed";

export type CollabSnapshot = {
  status: CollabStatus;
  /** The shared document has loaded at least once. */
  joined: boolean;
  peers: CollabPeer[];
  isHost: boolean;
  lang: CollabLang;
  javascript: string;
  python: string;
  /** Local edits not yet confirmed by the server. */
  saving: boolean;
  /** Why the session closed. */
  closedReason: string | null;
  notice: { id: number; text: string } | null;
};

const FLUSH_MS = 120;
const CURSOR_MS = 250;
const PAUSE_AFTER_MS = 20 * 60_000;

/**
 * One participant's connection to a shared editor. Yjs merges concurrent edits;
 * updates travel over short HTTP requests, so no socket server is needed.
 */
export class CollabSession {
  readonly clientId = randomId();
  doc = new Y.Doc();
  private onRun: ((run: SharedRun) => void) | null = null;
  private heldRun: SharedRun | null = null;
  onPeers: (() => void) | null = null;
  private onReset: (() => void) | null = null;

  private rev = -1;
  private pending: Uint8Array[] = [];
  private inflight: Uint8Array | null = null;
  private cursor: CollabCursor | null = null;
  private running = false;
  private runId: string | null = null;
  private outgoingRun: CollabSyncRequest["run"];
  private timer: ReturnType<typeof setTimeout> | null = null;
  private dueAt = 0;
  private busy = false;
  private again = false;
  private stopped = false;
  private failures = 0;
  private lastActivity = Date.now();
  private lastInput = Date.now();
  private noticeId = 0;
  private listeners = new Set<() => void>();
  private ended = false;
  private resyncing = false;
  private undo = new Map<CollabLang, Y.UndoManager>();
  private snapshot: CollabSnapshot = {
    status: "connecting",
    joined: false,
    peers: [],
    isHost: false,
    lang: "javascript",
    javascript: "",
    python: "",
    saving: false,
    closedReason: null,
    notice: null,
  };

  constructor(
    readonly id: string,
    readonly slug: string,
    private readonly userId: string,
  ) {
    this.attach(this.doc);
  }

  setRunHandler(handler: ((run: SharedRun) => void) | null) {
    this.onRun = handler;
    if (handler && this.heldRun) {
      const run = this.heldRun;
      this.heldRun = null;
      handler(run);
    }
  }

  setResetHandler(handler: (() => void) | null) {
    this.onReset = handler;
  }

  subscribe = (l: () => void) => {
    this.listeners.add(l);
    return () => {
      this.listeners.delete(l);
    };
  };

  getSnapshot = () => this.snapshot;

  private set(patch: Partial<CollabSnapshot>) {
    this.snapshot = { ...this.snapshot, ...patch };
    this.listeners.forEach((l) => l());
  }

  notify(text: string) {
    this.set({ notice: { id: ++this.noticeId, text } });
  }

  text(lang: CollabLang) {
    return this.doc.getText(lang);
  }

  undoManager(lang: CollabLang) {
    let um = this.undo.get(lang);
    if (!um) {
      um = new Y.UndoManager(this.text(lang), { trackedOrigins: new Set([LOCAL_EDIT]), captureTimeout: 500 });
      this.undo.set(lang, um);
    }
    return um;
  }

  private attach(doc: Y.Doc) {
    doc.getText("javascript");
    doc.getText("python");
    doc.getMap("meta");
    doc.on("update", (update: Uint8Array, origin: unknown) => {
      // Edits made while reloading target the discarded document.
      if (this.resyncing && origin !== REMOTE) return;
      this.readDoc();
      if (origin === REMOTE) return;
      this.pending.push(update);
      this.lastActivity = this.lastInput = Date.now();
      if (!this.snapshot.saving) this.set({ saving: true });
      this.schedule(FLUSH_MS);
    });
  }

  private readDoc() {
    const lang = this.doc.getMap("meta").get("lang");
    const next = {
      lang: isCollabLang(lang) ? lang : this.snapshot.lang,
      javascript: this.text("javascript").toString(),
      python: this.text("python").toString(),
    };
    const s = this.snapshot;
    if (next.lang !== s.lang || next.javascript !== s.javascript || next.python !== s.python) this.set(next);
  }

  setLang(lang: CollabLang) {
    if (lang !== this.snapshot.lang) this.doc.getMap("meta").set("lang", lang);
  }

  replaceCode(lang: CollabLang, code: string) {
    const next = code.replace(/\r\n?/g, "\n");
    if (next.length > COLLAB_MAX_CODE) {
      this.notify("That code is too long for a shared session.");
      return;
    }
    const text = this.text(lang);
    if (text.toString() === next) return;
    const um = this.undoManager(lang);
    um.stopCapturing();
    this.doc.transact(() => {
      text.delete(0, text.length);
      text.insert(0, next);
    }, LOCAL_EDIT);
    um.stopCapturing();
  }

  setCursor(lang: CollabLang, anchor: number, head: number) {
    const text = this.text(lang);
    const rel = (i: number) => toB64(Y.encodeRelativePosition(Y.createRelativePositionFromTypeIndex(text, Math.min(i, text.length))));
    const next = { lang, anchor: rel(anchor), head: rel(head) };
    const cur = this.cursor;
    if (cur && cur.lang === lang && cur.anchor === next.anchor && cur.head === next.head) return;
    this.cursor = next;
    this.lastInput = Date.now();
    if (this.others().length) {
      this.lastActivity = Date.now();
      this.schedule(CURSOR_MS);
    }
  }

  resolveCursor(cursor: CollabCursor): { anchor: number; head: number } | null {
    try {
      const text = this.text(cursor.lang);
      const at = (s: string) => {
        const abs = Y.createAbsolutePositionFromRelativePosition(Y.decodeRelativePosition(fromB64(s)), this.doc);
        return abs && abs.type === text ? abs.index : null;
      };
      const anchor = at(cursor.anchor);
      const head = at(cursor.head);
      return anchor === null || head === null ? null : { anchor, head };
    } catch {
      return null;
    }
  }

  others() {
    return this.snapshot.peers.filter((p) => p.clientId !== this.clientId);
  }

  setRunning(running: boolean) {
    this.running = running;
    this.lastActivity = this.lastInput = Date.now();
    this.schedule(0);
  }

  shareRun(mode: "run" | "submit", lang: CollabLang, summary: JudgeSummary) {
    this.running = false;
    const encoded = encodeSummary(summary);
    if (encoded) this.outgoingRun = { id: randomId(), mode, lang, summary: encoded };
    this.lastActivity = this.lastInput = Date.now();
    this.schedule(0);
  }

  start() {
    document.addEventListener("visibilitychange", this.wake);
    window.addEventListener("online", this.wake);
    window.addEventListener("pagehide", this.onPageHide);
    window.addEventListener("pointerdown", this.onInput);
    window.addEventListener("keydown", this.onInput);
    this.schedule(0);
  }

  private onInput = () => {
    this.lastInput = Date.now();
    if (this.snapshot.status === "paused") this.wake();
  };

  wake = () => {
    if (this.stopped || document.hidden) return;
    this.lastInput = this.lastActivity = Date.now();
    this.schedule(0);
  };

  private onPageHide = () => this.sendLeave();

  private takePending() {
    const parts = this.inflight ? [this.inflight, ...this.pending] : this.pending;
    return parts.length ? toB64(parts.length === 1 ? parts[0]! : Y.mergeUpdates(parts)) : undefined;
  }

  private sendLeave() {
    if (this.rev < 0 || this.snapshot.status === "closed") return Promise.resolve();
    const update = this.takePending();
    return post(`/${this.id}/leave`, { clientId: this.clientId, update: update && update.length < 60_000 ? update : undefined }, true).catch(
      () => undefined,
    );
  }

  private halt() {
    this.stopped = true;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    document.removeEventListener("visibilitychange", this.wake);
    window.removeEventListener("online", this.wake);
    window.removeEventListener("pagehide", this.onPageHide);
    window.removeEventListener("pointerdown", this.onInput);
    window.removeEventListener("keydown", this.onInput);
  }

  leave() {
    if (this.stopped) return;
    void this.sendLeave();
    this.halt();
  }

  async end() {
    try {
      await post(`/${this.id}/end`, {});
    } catch (err) {
      if (!(err instanceof CollabError && (err.status === 404 || err.status === 410))) throw err;
    }
    this.ended = true;
    this.halt();
  }

  private schedule(ms: number) {
    if (this.stopped) return;
    if (this.busy) {
      this.again = true;
      return;
    }
    // While offline, keep the backoff instead of hammering on every keystroke.
    if (this.failures > 0 && this.timer && ms > 0) return;
    const due = Date.now() + ms;
    if (this.timer && this.dueAt <= due) return;
    if (this.timer) clearTimeout(this.timer);
    this.dueAt = due;
    this.timer = setTimeout(() => {
      this.timer = null;
      void this.sync();
    }, ms);
  }

  private nextDelay() {
    if (this.resyncing) return 0;
    if (this.again || this.pending.length || this.outgoingRun) return FLUSH_MS;
    if (document.hidden) return 8_000;
    const idle = Date.now() - this.lastActivity;
    if (!this.others().length) return idle < 120_000 ? 1_500 : 4_000;
    if (idle < 30_000) return 450;
    if (idle < 180_000) return 1_200;
    return 3_000;
  }

  private async sync() {
    if (this.stopped || this.busy) return;
    this.busy = true;
    this.again = false;
    if (this.pending.length) {
      this.inflight = Y.mergeUpdates(this.pending);
      this.pending = [];
    }
    const sent = this.inflight;
    const run = this.outgoingRun;
    const first = this.rev < 0;
    const req: CollabSyncRequest = {
      clientId: this.clientId,
      slug: this.slug,
      rev: this.rev,
      update: sent ? toB64(sent) : undefined,
      cursor: this.cursor,
      running: this.running,
      runId: this.runId,
      run,
    };
    try {
      const res = await post<CollabSyncResponse>(`/${this.id}/sync`, req);
      if (this.stopped) {
        // A request that was in flight while leaving would otherwise re-add this peer.
        if (this.snapshot.status !== "closed" && !this.ended) void post(`/${this.id}/leave`, { clientId: this.clientId }, true).catch(() => undefined);
        return;
      }
      this.failures = 0;
      this.inflight = null;
      if (run && this.outgoingRun === run) this.outgoingRun = undefined;
      this.rev = res.rev;
      if (res.update) {
        const before = this.snapshot;
        Y.applyUpdate(this.doc, fromB64(res.update), REMOTE);
        if (!first && before !== this.snapshot) {
          this.lastActivity = Date.now();
          if (before.lang !== this.snapshot.lang) {
            this.notify(`Language switched to ${this.snapshot.lang === "python" ? "Python3" : "JavaScript"}`);
          }
        }
      }
      if (this.resyncing) {
        this.resyncing = false;
        this.readDoc();
        this.onReset?.();
      }
      this.applyPeers(res, first);
      this.runId = res.runId;
      if (res.run && res.run.clientId !== this.clientId && !this.outgoingRun) {
        const summary = parseSummary(res.run.summary);
        if (summary && isCollabLang(res.run.lang)) {
          this.lastActivity = Date.now();
          const shared = { ...res.run, summary };
          if (this.onRun) this.onRun(shared);
          else this.heldRun = shared;
        }
      }
    } catch (err) {
      if (this.stopped) return;
      if (err instanceof CollabError && err.fatal) {
        this.halt();
        this.set({ status: "closed", closedReason: err.message, peers: [], saving: false });
        return;
      }
      if (sent && err instanceof CollabError && (err.status === 400 || err.status === 413)) {
        this.reset();
        this.notify(err.message);
      } else {
        if (sent) this.pending.unshift(sent);
        this.inflight = null;
        this.failures++;
        if (this.rev >= 0 || this.failures > 1) this.set({ status: "reconnecting" });
        if (this.rev < 0 && !this.resyncing && this.failures > 3) {
          this.halt();
          this.set({ status: "closed", closedReason: "Couldn't connect to the collaboration session." });
          return;
        }
      }
    } finally {
      this.busy = false;
    }
    if (this.stopped) return;
    if (this.failures) {
      this.schedule(Math.min(8_000, 500 * 2 ** this.failures));
      return;
    }
    if (Date.now() - Math.max(this.lastInput, this.lastActivity) > PAUSE_AFTER_MS && !this.pending.length) {
      void this.sendLeave();
      this.set({ status: "paused", peers: this.snapshot.peers.filter((p) => p.clientId === this.clientId) });
      this.onPeers?.();
      return;
    }
    this.schedule(this.nextDelay());
  }

  /** Drop rejected local edits and reload the shared document. */
  private reset() {
    this.undo.forEach((u) => u.destroy());
    this.undo.clear();
    this.doc.destroy();
    this.doc = new Y.Doc();
    this.attach(this.doc);
    this.pending = [];
    this.inflight = null;
    this.cursor = null;
    this.rev = -1;
    this.resyncing = true;
  }

  private applyPeers(res: CollabSyncResponse, first: boolean) {
    const prev = this.snapshot.peers;
    const changed = JSON.stringify(prev) !== JSON.stringify(res.peers);
    if (changed && !first) {
      this.lastActivity = Date.now();
      const users = (list: CollabPeer[]) => new Map(list.filter((p) => p.userId !== this.userId).map((p) => [p.userId, p]));
      const before = users(prev);
      const after = users(res.peers);
      if (this.snapshot.status !== "paused") {
        for (const [id, p] of after) if (!before.has(id)) this.notify(`${p.name} joined`);
        for (const [id, p] of before) if (!after.has(id)) this.notify(`${p.name} left`);
      }
    }
    const saving = this.pending.length > 0;
    const isHost = res.hostId === this.userId;
    if (changed || saving !== this.snapshot.saving || this.snapshot.status !== "live" || isHost !== this.snapshot.isHost) {
      this.set({ status: "live", joined: true, peers: changed ? res.peers : prev, saving, isHost });
    }
    if (changed) this.onPeers?.();
  }
}
