"use client";

import { useEffect, useEffectEvent, useState, useSyncExternalStore } from "react";
import { CollabSession, createCollab, type CollabSnapshot, type SharedRun } from "@/lib/developer-pro/collab-session";
import { COLLAB_QUERY, isCollabId, type CollabLang } from "@/lib/developer-pro/collab-shared";

export type CollabCode = { lang: CollabLang; javascript: string; python: string };

const noopSubscribe = () => () => undefined;
const noSnapshot = () => null;

function writeQuery(id: string | null) {
  const url = new URL(window.location.href);
  if (id) url.searchParams.set(COLLAB_QUERY, id);
  else url.searchParams.delete(COLLAB_QUERY);
  window.history.replaceState(null, "", url.pathname + url.search + url.hash);
}

/** Owns the collaboration session for one solve page and mirrors it in the URL. */
export function useCollab({
  slug,
  userId,
  onRun,
  onJoin,
  onExit,
}: {
  onJoin: () => void;
  slug: string;
  userId: string | undefined;
  onRun: (run: SharedRun) => void;
  /** Called with the shared code when the user leaves a session they had joined. */
  onExit: (code: CollabCode) => void;
}) {
  const [roomId, setRoomId] = useState<string | null>(null);
  const [session, setSession] = useState<CollabSession | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  const [justCreated, setJustCreated] = useState(false);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get(COLLAB_QUERY);
    if (id === null) return;
    // The page is statically rendered, so the query is only known after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isCollabId(id)) setRoomId(id);
    else setInvalid(true);
  }, []);

  useEffect(() => {
    if (!roomId || !userId) return;
    const next = new CollabSession(roomId, slug, userId);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSession(next);
    next.start();
    return () => {
      next.leave();
      setSession(null);
    };
  }, [roomId, slug, userId]);

  const handleRun = useEffectEvent(onRun);
  useEffect(() => {
    if (!session) return;
    session.setRunHandler((run) => handleRun(run));
    return () => session.setRunHandler(null);
  }, [session]);

  const snapshot: CollabSnapshot | null = useSyncExternalStore(
    session?.subscribe ?? noopSubscribe,
    session?.getSnapshot ?? noSnapshot,
    noSnapshot,
  );

  const joined = Boolean(session && snapshot && snapshot.joined);
  const handleJoin = useEffectEvent(onJoin);
  useEffect(() => {
    if (joined) handleJoin();
  }, [joined]);
  const active = joined && snapshot!.status !== "closed" ? session : null;

  const exit = () => {
    if (session) {
      const s = session.getSnapshot();
      if (s.joined) onExit({ lang: s.lang, javascript: s.javascript, python: s.python });
    }
    session?.leave();
    writeQuery(null);
    setRoomId(null);
    setInvalid(false);
    setJustCreated(false);
    setError(null);
  };

  const create = async (code: CollabCode) => {
    if (creating) return;
    setCreating(true);
    setError(null);
    try {
      const { id } = await createCollab({ slug, ...code });
      writeQuery(id);
      setJustCreated(true);
      setRoomId(id);
    } catch (err) {
      setError(err instanceof Error && err.name !== "TypeError" ? err.message : "Couldn't start the session. Check your connection.");
    } finally {
      setCreating(false);
    }
  };

  const end = async () => {
    if (!session) return;
    setError(null);
    try {
      await session.end();
      exit();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't end the session.");
    }
  };

  const closedReason = invalid
    ? "This collaboration link is invalid."
    : snapshot?.status === "closed"
      ? snapshot.closedReason
      : null;

  return {
    session: active,
    snapshot: active ? snapshot : null,
    joining: Boolean(roomId) && !joined && !closedReason,
    closedReason,
    wasJoined: joined,
    creating,
    justCreated,
    error,
    create,
    leave: exit,
    end,
  };
}

export type Collab = ReturnType<typeof useCollab>;
