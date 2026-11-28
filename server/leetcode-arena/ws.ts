import type { Server as HttpServer } from "http";
import { WebSocketServer, type WebSocket } from "ws";
import { verifyAuthToken } from "../services/jwt";
import {
  createRoom,
  getRoom,
  joinRoom,
  leaveRoom,
  pruneRooms,
  serializeRoom,
  setSharing,
  startRoom,
  type ArenaPeer,
} from "./rooms";

type ClientMsg =
  | { type: "create"; maxPeers?: 2 | 3; name?: string }
  | { type: "join"; code: string; name?: string }
  | { type: "leave" }
  | { type: "start" }
  | { type: "signal"; to: string; data: unknown }
  | { type: "screen"; sharing: boolean }
  | { type: "ping" };

type SocketState = {
  peerId: string;
  userId: string;
  email: string;
  name: string;
  code: string | null;
};

function send(ws: WebSocket, payload: unknown) {
  if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(payload));
}

function broadcast(roomCode: string, payload: unknown, except?: string) {
  const room = getRoom(roomCode);
  if (!room) return;
  for (const [id, client] of clients) {
    if (client.state.code !== roomCode) continue;
    if (except && id === except) continue;
    send(client.ws, payload);
  }
}

function roomSnapshot(code: string) {
  const room = getRoom(code);
  if (!room) return;
  broadcast(code, { type: "room", room: serializeRoom(room) });
}

const clients = new Map<string, { ws: WebSocket; state: SocketState }>();

function displayNameFrom(email: string, fallback?: string) {
  if (fallback?.trim()) return fallback.trim().slice(0, 40);
  const local = email.split("@")[0] || "Player";
  return local.slice(0, 24);
}

function detach(peerId: string) {
  const client = clients.get(peerId);
  if (!client) return;
  const { code } = client.state;
  clients.delete(peerId);
  if (!code) return;
  const room = leaveRoom(code, peerId);
  if (room) {
    broadcast(code, { type: "peer-left", peerId });
    roomSnapshot(code);
  }
}

export function attachLeetcodeArenaWs(server: HttpServer) {
  const wss = new WebSocketServer({ server, path: "/ws/leetcode-arena" });

  const pruneTimer = setInterval(pruneRooms, 15 * 60 * 1000);
  pruneTimer.unref?.();

  wss.on("connection", (ws, req) => {
    const url = new URL(req.url || "/", "http://localhost");
    const token = url.searchParams.get("token") || "";
    let auth;
    try {
      auth = verifyAuthToken(token);
    } catch {
      send(ws, { type: "error", message: "Sign in to enter the arena." });
      ws.close(4401, "unauthorized");
      return;
    }

    const peerId = `${auth.sub.slice(-6)}-${Math.random().toString(36).slice(2, 8)}`;
    const state: SocketState = {
      peerId,
      userId: auth.sub,
      email: auth.email,
      name: displayNameFrom(auth.email),
      code: null,
    };
    clients.set(peerId, { ws, state });
    send(ws, { type: "welcome", peerId, userId: auth.sub });

    ws.on("message", (raw) => {
      let msg: ClientMsg;
      try {
        msg = JSON.parse(String(raw)) as ClientMsg;
      } catch {
        send(ws, { type: "error", message: "Bad message." });
        return;
      }

      try {
        if (msg.type === "ping") {
          send(ws, { type: "pong" });
          return;
        }

        if (msg.type === "create") {
          if (state.code) throw new Error("Leave your current room first.");
          const maxPeers = msg.maxPeers === 2 ? 2 : 3;
          state.name = displayNameFrom(state.email, msg.name);
          const peer: ArenaPeer = {
            id: peerId,
            userId: state.userId,
            name: state.name,
            sharingScreen: false,
          };
          const room = createRoom(peer, maxPeers);
          state.code = room.code;
          send(ws, { type: "room", room: serializeRoom(room) });
          return;
        }

        if (msg.type === "join") {
          if (state.code) throw new Error("Leave your current room first.");
          const code = String(msg.code || "")
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "")
            .slice(0, 6);
          if (code.length !== 6) throw new Error("Enter the 6-character room code.");
          state.name = displayNameFrom(state.email, msg.name);
          const peer: ArenaPeer = {
            id: peerId,
            userId: state.userId,
            name: state.name,
            sharingScreen: false,
          };
          const room = joinRoom(code, peer);
          state.code = room.code;
          send(ws, { type: "room", room: serializeRoom(room) });
          broadcast(room.code, { type: "peer-joined", peer }, peerId);
          roomSnapshot(room.code);
          return;
        }

        if (msg.type === "leave") {
          const code = state.code;
          if (!code) return;
          state.code = null;
          const room = leaveRoom(code, peerId);
          if (room) {
            broadcast(code, { type: "peer-left", peerId });
            roomSnapshot(code);
          }
          send(ws, { type: "left" });
          return;
        }

        if (msg.type === "start") {
          if (!state.code) throw new Error("You are not in a room.");
          const room = startRoom(state.code, peerId);
          broadcast(state.code, { type: "started", room: serializeRoom(room) });
          return;
        }

        if (msg.type === "signal") {
          if (!state.code) return;
          const target = clients.get(msg.to);
          if (!target || target.state.code !== state.code) return;
          send(target.ws, { type: "signal", from: peerId, data: msg.data });
          return;
        }

        if (msg.type === "screen") {
          if (!state.code) return;
          const room = setSharing(state.code, peerId, Boolean(msg.sharing));
          if (room) roomSnapshot(state.code);
          return;
        }
      } catch (err) {
        send(ws, {
          type: "error",
          message: err instanceof Error ? err.message : "Something went wrong.",
        });
      }
    });

    ws.on("close", () => detach(peerId));
    ws.on("error", () => detach(peerId));
  });

  return wss;
}
