"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import {
  pickArenaProblem,
  randomRoomCode,
  type ArenaPeer,
  type ArenaProblem,
  type ArenaRoomState,
} from "@/lib/leetcode-arena/problems";
import { getSupabaseBrowser } from "@/lib/supabase-browser";

type SignalHandler = (from: string, data: unknown) => void;

type PresenceMeta = {
  peerId: string;
  userId: string;
  name: string;
  sharingScreen: boolean;
};

type RoomMeta = {
  code: string;
  hostId: string;
  maxPeers: 2 | 3;
  minPeers: 2;
  phase: "lobby" | "live";
  problem: ArenaProblem | null;
};

function peersFromPresence(state: Record<string, PresenceMeta[] | undefined>): ArenaPeer[] {
  const out: ArenaPeer[] = [];
  for (const key of Object.keys(state)) {
    const row = state[key]?.[0];
    if (!row?.peerId) continue;
    out.push({
      id: row.peerId,
      userId: row.userId,
      name: row.name,
      sharingScreen: Boolean(row.sharingScreen),
    });
  }
  return out;
}

/**
 * Vercel-friendly signaling via Supabase Realtime (Presence + Broadcast).
 * No sticky WebSocket server / Redis required — works on Hobby.
 */
export function useArenaSignaling(opts: {
  userId: string;
  displayName: string;
}) {
  const { userId, displayName } = opts;
  const [connected, setConnected] = useState(false);
  const [joining, setJoining] = useState(false);
  const [peerId] = useState(
    () => `${userId.slice(-6)}-${Math.random().toString(36).slice(2, 8)}`,
  );
  const [room, setRoom] = useState<ArenaRoomState | null>(null);
  const [error, setError] = useState<string | null>(null);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const metaRef = useRef<RoomMeta | null>(null);
  const sharingRef = useRef(false);
  const signalHandler = useRef<SignalHandler | null>(null);
  const peerLeftHandler = useRef<((id: string) => void) | null>(null);
  const knownPeers = useRef(new Set<string>());

  useEffect(() => {
    setConnected(true);
    return () => {
      const ch = channelRef.current;
      channelRef.current = null;
      if (ch) void getSupabaseBrowser().removeChannel(ch);
    };
  }, []);

  const publishMeta = useCallback(async (meta: RoomMeta) => {
    metaRef.current = meta;
    const ch = channelRef.current;
    if (!ch) return;
    await ch.send({
      type: "broadcast",
      event: "room-meta",
      payload: meta,
    });
  }, []);

  const rebuildRoom = useCallback((meta: RoomMeta, peers: ArenaPeer[]) => {
    setRoom({
      code: meta.code,
      hostId: meta.hostId,
      maxPeers: meta.maxPeers,
      minPeers: meta.minPeers,
      phase: meta.phase,
      problem: meta.problem,
      peers,
    });
  }, []);

  const attachChannel = useCallback(
    async (code: string, asHost: boolean, maxPeers: 2 | 3) => {
      const supabase = getSupabaseBrowser();
      if (channelRef.current) {
        await supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }

      const topic = `arena:${code}`;
      const channel = supabase.channel(topic, {
        config: {
          broadcast: { self: false },
          presence: { key: peerId },
        },
      });
      channelRef.current = channel;
      knownPeers.current = new Set([peerId]);

      channel.on("presence", { event: "sync" }, () => {
        const state = channel.presenceState() as Record<string, PresenceMeta[] | undefined>;
        const peers = peersFromPresence(state);
        const nextIds = new Set(peers.map((p) => p.id));
        for (const id of knownPeers.current) {
          if (!nextIds.has(id) && id !== peerId) peerLeftHandler.current?.(id);
        }
        knownPeers.current = nextIds;

        const meta = metaRef.current;
        if (!meta) return;

        if (peers.length > meta.maxPeers && asHost === false) {
          // Over capacity — leave
          void supabase.removeChannel(channel);
          channelRef.current = null;
          metaRef.current = null;
          setRoom(null);
          setError("Room is full.");
          return;
        }

        rebuildRoom(meta, peers);
      });

      channel.on("broadcast", { event: "room-meta" }, ({ payload }) => {
        const meta = payload as RoomMeta;
        if (!meta?.code) return;
        metaRef.current = meta;
        const state = channel.presenceState() as Record<string, PresenceMeta[] | undefined>;
        rebuildRoom(meta, peersFromPresence(state));
        setJoining(false);
        setError(null);
      });

      channel.on("broadcast", { event: "request-meta" }, ({ payload }) => {
        const meta = metaRef.current;
        if (!meta || meta.hostId !== peerId) return;
        if (payload && (payload as { from?: string }).from === peerId) return;
        void publishMeta(meta);
      });

      channel.on("broadcast", { event: "signal" }, ({ payload }) => {
        const msg = payload as { from?: string; to?: string; data?: unknown };
        if (!msg?.from || msg.to !== peerId) return;
        signalHandler.current?.(msg.from, msg.data);
      });

      const status = await new Promise<string>((resolve) => {
        channel.subscribe((s) => {
          if (s === "SUBSCRIBED" || s === "CHANNEL_ERROR" || s === "TIMED_OUT") resolve(s);
        });
      });

      if (status !== "SUBSCRIBED") {
        setError("Could not connect to realtime (Supabase). Check network / project keys.");
        return false;
      }

      await channel.track({
        peerId,
        userId,
        name: displayName,
        sharingScreen: false,
      } satisfies PresenceMeta);

      if (asHost) {
        const meta: RoomMeta = {
          code,
          hostId: peerId,
          maxPeers,
          minPeers: 2,
          phase: "lobby",
          problem: null,
        };
        metaRef.current = meta;
        rebuildRoom(meta, [
          { id: peerId, userId, name: displayName, sharingScreen: false },
        ]);
        await publishMeta(meta);
      } else {
        await channel.send({
          type: "broadcast",
          event: "request-meta",
          payload: { from: peerId },
        });
        // Host may be slow — retry meta request
        window.setTimeout(() => {
          void channel.send({
            type: "broadcast",
            event: "request-meta",
            payload: { from: peerId },
          });
        }, 600);
      }

      setConnected(true);
      return true;
    },
    [displayName, peerId, publishMeta, rebuildRoom, userId],
  );

  const leaveRoom = useCallback(async () => {
    const ch = channelRef.current;
    channelRef.current = null;
    metaRef.current = null;
    sharingRef.current = false;
    setJoining(false);
    setRoom(null);
    if (ch) await getSupabaseBrowser().removeChannel(ch);
  }, []);

  const createRoom = useCallback(
    async (maxPeers: 2 | 3) => {
      setError(null);
      setJoining(true);
      const code = randomRoomCode();
      const ok = await attachChannel(code, true, maxPeers);
      setJoining(false);
      if (!ok) setError("Failed to create room.");
    },
    [attachChannel],
  );

  const joinRoom = useCallback(
    async (rawCode: string) => {
      setError(null);
      const code = rawCode.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
      if (code.length !== 6) {
        setError("Enter the 6-character room code.");
        return;
      }
      setJoining(true);
      const ok = await attachChannel(code, false, 3);
      if (!ok) {
        setJoining(false);
        setError("Failed to join room.");
        return;
      }
      window.setTimeout(() => {
        if (!metaRef.current) {
          setJoining(false);
          setError("No host found for that code. Ask them to create the room first.");
          void leaveRoom();
        }
      }, 2500);
    },
    [attachChannel, leaveRoom],
  );

  const startRoom = useCallback(async () => {
    const meta = metaRef.current;
    const ch = channelRef.current;
    if (!meta || !ch) return;
    if (meta.hostId !== peerId) {
      setError("Only the host can start.");
      return;
    }
    const livePeers = peersFromPresence(
      ch.presenceState() as Record<string, PresenceMeta[] | undefined>,
    );
    if (livePeers.length < meta.minPeers) {
      setError(`Need at least ${meta.minPeers} people to start.`);
      return;
    }
    const next: RoomMeta = {
      ...meta,
      phase: "live",
      problem: pickArenaProblem(meta.code + String(Date.now())),
    };
    metaRef.current = next;
    rebuildRoom(next, livePeers);
    await publishMeta(next);
  }, [peerId, publishMeta, rebuildRoom]);

  const sendSignal = useCallback(
    (to: string, data: unknown) => {
      const ch = channelRef.current;
      if (!ch) return;
      void ch.send({
        type: "broadcast",
        event: "signal",
        payload: { from: peerId, to, data },
      });
    },
    [peerId],
  );

  const setScreenSharing = useCallback(
    async (sharing: boolean) => {
      sharingRef.current = sharing;
      const ch = channelRef.current;
      if (!ch) return;
      await ch.track({
        peerId,
        userId,
        name: displayName,
        sharingScreen: sharing,
      } satisfies PresenceMeta);
    },
    [displayName, peerId, userId],
  );

  const onSignal = useCallback((handler: SignalHandler) => {
    signalHandler.current = handler;
  }, []);

  const onPeerLeft = useCallback((handler: (id: string) => void) => {
    peerLeftHandler.current = handler;
  }, []);

  return {
    connected,
    joining,
    peerId,
    room,
    error,
    setError,
    createRoom,
    joinRoom,
    leaveRoom,
    startRoom,
    sendSignal,
    setScreenSharing,
    onSignal,
    onPeerLeft,
  };
}
