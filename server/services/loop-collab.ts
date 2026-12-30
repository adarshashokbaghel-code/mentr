import { randomBytes } from "crypto";
import * as Y from "yjs";
import {
  COLLAB_COLORS,
  COLLAB_MAX_CODE,
  COLLAB_MAX_PEERS,
  COLLAB_MAX_RUN_CHARS,
  COLLAB_MAX_UPDATE_CHARS,
  COLLAB_PRESENCE_MS,
  COLLAB_TTL_HOURS,
  isCollabId,
  isCollabLang,
  type CollabCursor,
  type CollabLang,
  type CollabRun,
  type CollabSyncResponse,
} from "../../src/lib/developer-pro/collab-shared";
import { LoopCollab, type ILoopCollab, type ILoopCollabPeer } from "../models/LoopCollab";
import { User } from "../models/User";

const LOG_LIMIT = 120;
const MAX_STATE_CHARS = 1_500_000;
const MAX_ROOMS_PER_HOST = 10;
const HEARTBEAT_WRITE_MS = 6_000;
const MAX_SEATS = 64;

function httpError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

const enc = (bytes: Uint8Array) => Buffer.from(bytes).toString("base64");
const dec = (text: string) => new Uint8Array(Buffer.from(text, "base64"));

function expiry() {
  return new Date(Date.now() + COLLAB_TTL_HOURS * 3_600_000);
}

function readClientId(v: unknown) {
  if (typeof v !== "string" || !/^[A-Za-z0-9_-]{8,40}$/.test(v)) throw httpError(400, "Invalid client");
  return v;
}

function readRoomId(v: unknown) {
  if (!isCollabId(v)) throw httpError(404, "This collaboration link is invalid.");
  return v;
}

function readCode(v: unknown) {
  const code = typeof v === "string" ? v.replace(/\r\n?/g, "\n") : "";
  if (code.length > COLLAB_MAX_CODE) throw httpError(413, "This code is too long to share.");
  return code;
}

function readCursor(v: unknown): CollabCursor | null {
  if (!v || typeof v !== "object") return null;
  const c = v as Record<string, unknown>;
  const ok = (s: unknown): s is string => typeof s === "string" && s.length > 0 && s.length <= 200;
  if (!isCollabLang(c.lang) || !ok(c.anchor) || !ok(c.head)) return null;
  return { lang: c.lang, anchor: c.anchor, head: c.head };
}

async function identity(userId: string) {
  const user = await User.findById(userId).select("profile.name parentProfile.name loopName profileImageUrl").lean<{
    profile?: { name?: string };
    parentProfile?: { name?: string };
    loopName?: string;
    profileImageUrl?: string;
  }>();
  if (!user) throw httpError(404, "User not found");
  const name = user.profile?.name?.trim() || user.parentProfile?.name?.trim() || user.loopName?.trim() || "Loop solver";
  const image = user.profileImageUrl || "";
  // Inline data URLs would bloat every sync response.
  const imageUrl = image && image.length <= 500 && /^(https:\/\/|\/)/.test(image) ? image : null;
  return { name: name.slice(0, 60), imageUrl };
}

function livePeers(peers: ILoopCollabPeer[]) {
  const cutoff = Date.now() - COLLAB_PRESENCE_MS;
  return peers.filter((p) => new Date(p.seenAt).getTime() > cutoff);
}

function assertOpen(room: ILoopCollab | null): ILoopCollab {
  if (!room || new Date(room.expiresAt).getTime() < Date.now()) {
    throw httpError(404, "This collaboration session has expired or doesn't exist.");
  }
  if (room.ended) throw httpError(410, "The host ended this collaboration session.");
  return room;
}

/** Only plain text in the two code buffers and a language choice may live in the shared doc. */
function validateDoc(doc: Y.Doc) {
  if (doc.store.pendingStructs || doc.store.pendingDs) throw httpError(400, "Out-of-order edit");
  for (const key of doc.share.keys()) {
    if (key !== "javascript" && key !== "python" && key !== "meta") throw httpError(400, "Invalid edit");
  }
  for (const lang of ["javascript", "python"]) {
    const text = doc.getText(lang);
    if (text.length > COLLAB_MAX_CODE) throw httpError(413, "Shared code is limited to 50,000 characters.");
    for (const op of text.toDelta() as { insert: unknown; attributes?: unknown }[]) {
      if (typeof op.insert !== "string" || op.attributes || op.insert.includes("\r")) {
        throw httpError(400, "Invalid edit");
      }
    }
  }
  const meta = doc.getMap("meta");
  for (const key of meta.keys()) {
    if (key !== "lang" || !isCollabLang(meta.get(key))) throw httpError(400, "Invalid edit");
  }
}

export async function createCollab(userId: string, body: Record<string, unknown>) {
  const slug = typeof body.slug === "string" ? body.slug : "";
  if (!/^[a-z0-9][a-z0-9-]{0,159}$/i.test(slug)) throw httpError(400, "Invalid problem");
  const lang: CollabLang = isCollabLang(body.lang) ? body.lang : "javascript";
  const js = readCode(body.javascript);
  const py = readCode(body.python);
  await identity(userId);

  const doc = new Y.Doc();
  doc.transact(() => {
    doc.getText("javascript").insert(0, js);
    doc.getText("python").insert(0, py);
    doc.getMap("meta").set("lang", lang);
  });
  const state = enc(Y.encodeStateAsUpdate(doc));
  doc.destroy();

  // Keep a bounded number of rooms per host.
  const stale = await LoopCollab.find({ hostId: userId })
    .sort({ updatedAt: -1 })
    .skip(MAX_ROOMS_PER_HOST - 1)
    .select("_id")
    .lean();
  if (stale.length) await LoopCollab.deleteMany({ _id: { $in: stale.map((r) => r._id) } });

  const roomId = randomBytes(18).toString("base64url");
  await LoopCollab.create({
    roomId,
    slug,
    hostId: userId,
    state,
    seats: [{ userId, color: 0 }],
    expiresAt: expiry(),
  });
  return { id: roomId, slug };
}

async function applyUpdate(roomId: string, update: string) {
  if (update.length > COLLAB_MAX_UPDATE_CHARS) throw httpError(413, "That edit is too large to sync.");
  const bytes = dec(update);
  for (let attempt = 0; attempt < 8; attempt++) {
    const room = assertOpen(await LoopCollab.findOne({ roomId }).select("-run").lean<ILoopCollab>());
    const doc = new Y.Doc();
    let state: string;
    let changed = false;
    try {
      Y.applyUpdate(doc, dec(room.state));
      doc.on("update", () => {
        changed = true;
      });
      try {
        Y.applyUpdate(doc, bytes);
      } catch {
        throw httpError(400, "Invalid edit");
      }
      if (!changed && !doc.store.pendingStructs) return;
      validateDoc(doc);
      state = enc(Y.encodeStateAsUpdate(doc));
    } finally {
      doc.destroy();
    }
    if (state.length > MAX_STATE_CHARS) throw httpError(413, "This session is full. Start a new one to keep going.");
    const rev = room.rev + 1;
    const res = await LoopCollab.updateOne(
      { roomId, rev: room.rev, ended: false },
      {
        $set: { state, rev, expiresAt: expiry() },
        $push: { log: { $each: [{ rev, update: enc(bytes) }], $slice: -LOG_LIMIT } },
      },
    );
    if (res.modifiedCount) return;
    await new Promise((r) => setTimeout(r, 10 + Math.random() * 40));
  }
  throw httpError(503, "Session is busy. Retrying…");
}

function sameCursor(a: CollabCursor | null | undefined, b: CollabCursor | null) {
  if (!a || !b) return !a && !b;
  return a.lang === b.lang && a.anchor === b.anchor && a.head === b.head;
}

async function touchPeer(
  room: ILoopCollab,
  userId: string,
  clientId: string,
  cursor: CollabCursor | null,
  running: boolean,
): Promise<ILoopCollabPeer> {
  const now = new Date();
  const existing = room.peers.find((p) => p.clientId === clientId);
  if (existing) {
    if (existing.userId !== userId) throw httpError(409, "Client id already in use");
    const stale = now.getTime() - new Date(existing.seenAt).getTime() > HEARTBEAT_WRITE_MS;
    if (!stale && sameCursor(existing.cursor, cursor) && existing.running === running) return existing;
    if (livePeers([existing]).length === 0 && livePeers(room.peers).length >= COLLAB_MAX_PEERS) {
      throw httpError(423, `This session is full (${COLLAB_MAX_PEERS} people max).`);
    }
    await LoopCollab.updateOne(
      { roomId: room.roomId, "peers.clientId": clientId },
      { $set: { "peers.$.cursor": cursor, "peers.$.running": running, "peers.$.seenAt": now, expiresAt: expiry() } },
    );
    return Object.assign(existing, { cursor, running, seenAt: now });
  }

  const live = livePeers(room.peers);
  if (live.length >= COLLAB_MAX_PEERS) throw httpError(423, `This session is full (${COLLAB_MAX_PEERS} people max).`);
  const who = await identity(userId);

  let color = room.seats.find((s) => s.userId === userId)?.color;
  const newSeat = color === undefined;
  if (color === undefined) {
    const used = new Set(live.map((p) => p.color));
    const reserved = new Set(room.seats.map((s) => s.color));
    const all = COLLAB_COLORS.map((_, i) => i);
    color = all.find((i) => !reserved.has(i)) ?? all.find((i) => !used.has(i)) ?? room.seats.length % all.length;
  } else if (live.some((p) => p.color === color && p.userId !== userId)) {
    const used = new Set(live.map((p) => p.color));
    color = COLLAB_COLORS.findIndex((_, i) => !used.has(i));
    if (color < 0) color = 0;
  }

  const peer: ILoopCollabPeer = { clientId, userId, ...who, color, cursor, running, seenAt: now };
  const cutoff = new Date(now.getTime() - COLLAB_PRESENCE_MS);
  if (live.length !== room.peers.length) {
    await LoopCollab.updateOne({ roomId: room.roomId }, { $pull: { peers: { seenAt: { $lte: cutoff } } } });
  }
  const push: Record<string, unknown> = { peers: peer };
  if (newSeat) push.seats = { $each: [{ userId, color }], $slice: -MAX_SEATS };
  const res = await LoopCollab.updateOne(
    {
      roomId: room.roomId,
      "peers.clientId": { $ne: clientId },
      [`peers.${COLLAB_MAX_PEERS - 1}`]: { $exists: false },
    },
    { $push: push, $set: { expiresAt: expiry() } },
  );
  if (!res.modifiedCount) throw httpError(503, "Couldn't join yet. Retrying…");
  room.peers = [...live, peer];
  return peer;
}

async function deltaSince(room: ILoopCollab, since: number): Promise<{ rev: number; update: string | null }> {
  if (since === room.rev) return { rev: room.rev, update: null };
  const first = room.log[0]?.rev;
  if (since >= 0 && since < room.rev && first !== undefined && first <= since + 1) {
    const parts = room.log.filter((l) => l.rev > since).map((l) => dec(l.update));
    if (parts.length) return { rev: room.rev, update: enc(parts.length === 1 ? parts[0]! : Y.mergeUpdates(parts)) };
  }
  const full = assertOpen(await LoopCollab.findOne({ roomId: room.roomId }).select("state rev ended expiresAt").lean<ILoopCollab>());
  return { rev: full.rev, update: full.state };
}

function readRun(v: unknown, peer: ILoopCollabPeer): CollabRun | null {
  if (!v || typeof v !== "object") return null;
  const r = v as Record<string, unknown>;
  if (typeof r.id !== "string" || r.id.length > 40 || !isCollabLang(r.lang)) return null;
  if (typeof r.summary !== "string" || r.summary.length > COLLAB_MAX_RUN_CHARS) return null;
  return {
    id: r.id,
    clientId: peer.clientId,
    name: peer.name,
    color: peer.color,
    mode: r.mode === "submit" ? "submit" : "run",
    lang: r.lang,
    summary: r.summary,
  };
}

export async function syncCollab(userId: string, id: unknown, body: Record<string, unknown>): Promise<CollabSyncResponse> {
  const roomId = readRoomId(id);
  const clientId = readClientId(body.clientId);
  const since = typeof body.rev === "number" && Number.isInteger(body.rev) ? body.rev : -1;
  const load = async () =>
    assertOpen(await LoopCollab.findOne({ roomId }).select("-state -run.summary").lean<ILoopCollab>());

  let room = await load();
  if (body.slug !== room.slug) throw httpError(404, "This collaboration link belongs to a different problem.");

  const peer = await touchPeer(room, userId, clientId, readCursor(body.cursor), body.running === true);

  if (typeof body.update === "string" && body.update) {
    await applyUpdate(roomId, body.update);
    room = await load();
  }

  const mine = readRun(body.run, peer);
  if (mine) {
    await LoopCollab.updateOne({ roomId }, { $set: { run: mine } });
    room.run = mine;
  }

  let run: CollabRun | null = null;
  const runId = room.run?.id ?? null;
  if (runId && !mine && runId !== body.runId) {
    const withRun = await LoopCollab.findOne({ roomId }).select("run").lean<ILoopCollab>();
    run = withRun?.run ?? null;
  }

  const delta = await deltaSince(room, since);
  return {
    id: roomId,
    slug: room.slug,
    hostId: room.hostId,
    ...delta,
    peers: livePeers(room.peers).map((p) => ({
      clientId: p.clientId,
      userId: p.userId,
      name: p.name,
      imageUrl: p.imageUrl ?? null,
      color: p.color,
      host: p.userId === room.hostId,
      cursor: p.cursor ? { lang: p.cursor.lang, anchor: p.cursor.anchor, head: p.cursor.head } : null,
      running: Boolean(p.running),
    })),
    runId: run?.id ?? runId,
    run,
  };
}

export async function leaveCollab(userId: string, id: unknown, body: Record<string, unknown>) {
  const roomId = readRoomId(id);
  const clientId = readClientId(body.clientId);
  if (typeof body.update === "string" && body.update) await applyUpdate(roomId, body.update).catch(() => undefined);
  await LoopCollab.updateOne({ roomId }, { $pull: { peers: { clientId, userId } } });
  return { ok: true };
}

export async function endCollab(userId: string, id: unknown) {
  const roomId = readRoomId(id);
  const room = assertOpen(await LoopCollab.findOne({ roomId }).select("hostId ended expiresAt").lean<ILoopCollab>());
  if (room.hostId !== userId) throw httpError(403, "Only the host can end this session.");
  await LoopCollab.updateOne({ roomId }, { $set: { ended: true, state: "", log: [], peers: [], run: null } });
  return { ok: true };
}
