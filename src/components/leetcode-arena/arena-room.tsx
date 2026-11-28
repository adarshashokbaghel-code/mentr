"use client";

import { VideoTile } from "@/components/leetcode-arena/video-tile";
import { useArenaSignaling } from "@/components/leetcode-arena/use-arena-signaling";
import { useArenaWebRtc, type RemoteMedia } from "@/components/leetcode-arena/use-arena-webrtc";
import { useOpponentPip } from "@/components/leetcode-arena/use-opponent-pip";
import type { ArenaPeer, ArenaProblem } from "@/lib/leetcode-arena/problems";
import { cn } from "@/lib/utils";
import {
  Copy,
  ExternalLink,
  Loader2,
  LogOut,
  MonitorUp,
  MonitorOff,
  PictureInPicture2,
  Sparkles,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

type PopupMode = "camera" | "screen" | "both";

export function ArenaRoom({
  userId,
  displayName,
  onExit,
}: {
  userId: string;
  displayName: string;
  onExit: () => void;
}) {
  const signaling = useArenaSignaling({ userId, displayName });
  const peerIds = useMemo(
    () => signaling.room?.peers.map((p) => p.id) ?? [],
    [signaling.room?.peers],
  );
  const webrtc = useArenaWebRtc({
    peerId: signaling.peerId,
    peerIds,
    sendSignal: signaling.sendSignal,
    onSignal: signaling.onSignal,
    onPeerLeft: signaling.onPeerLeft,
  });

  const [joinCode, setJoinCode] = useState("");
  const [maxPeers, setMaxPeers] = useState<2 | 3>(3);
  const [copied, setCopied] = useState(false);
  const [problemDocked, setProblemDocked] = useState(false);
  const [openingQuestion, setOpeningQuestion] = useState(false);
  const [activeOpponentView, setActiveOpponentView] = useState<{
    peerId: string;
    mode: PopupMode;
  } | null>(null);
  const pip = useOpponentPip();

  useEffect(() => {
    void webrtc.startCamera();
  }, [webrtc.startCamera]);

  const setScreenSharing = signaling.setScreenSharing;
  useEffect(() => {
    setScreenSharing(Boolean(webrtc.localScreen));
  }, [setScreenSharing, webrtc.localScreen]);

  const room = signaling.room;
  const selfId = signaling.peerId;
  const isHost = room?.hostId === selfId;
  const canStart = Boolean(room && isHost && room.phase === "lobby" && room.peers.length >= room.minPeers);

  const selfPipFeeds = useMemo(
    () =>
      webrtc.localCamera
        ? [{ id: "local", label: "You", stream: webrtc.localCamera, mirror: true }]
        : [],
    [webrtc.localCamera],
  );

  const pipOpponents = useMemo(
    () =>
      (room?.peers ?? [])
        .filter((p) => p.id !== selfId)
        .map((p) => ({ peerId: p.id, name: p.name })),
    [room?.peers, selfId],
  );

  const {
    active: pipActive,
    syncFeeds,
    openPip,
    showOpponentView,
    syncOpponentView,
    closePip,
    error: pipError,
    onViewRequest,
    onBackToSelf,
  } = pip;

  useEffect(() => {
    if (!pipActive) return;
    if (activeOpponentView) {
      const peerId = activeOpponentView.peerId;
      const remote = webrtc.remotes.find((r) => r.peerId === peerId);
      syncOpponentView(
        {
          peerId,
          name: room?.peers.find((p) => p.id === peerId)?.name || "Opponent",
          mode: activeOpponentView.mode,
          camera: peerId === selfId ? webrtc.localCamera : remote?.camera || null,
          screen: peerId === selfId ? webrtc.localScreen : remote?.screen || null,
        },
        selfPipFeeds[0] || null,
      );
      return;
    }
    syncFeeds(selfPipFeeds, pipOpponents);
  }, [
    pipActive,
    activeOpponentView,
    selfPipFeeds,
    pipOpponents,
    syncFeeds,
    syncOpponentView,
    webrtc.remotes,
    webrtc.localCamera,
    webrtc.localScreen,
    room?.peers,
    selfId,
  ]);

  const openFloatingPeerView = useCallback(
    async (peerId: string, mode: PopupMode) => {
      const remote = webrtc.remotes.find((r) => r.peerId === peerId);
      const name =
        peerId === selfId ? "You" : room?.peers.find((p) => p.id === peerId)?.name || "Opponent";
      setActiveOpponentView({ peerId, mode });
      await showOpponentView(
        {
          peerId,
          name,
          mode,
          camera: peerId === selfId ? webrtc.localCamera : remote?.camera || null,
          screen: peerId === selfId ? webrtc.localScreen : remote?.screen || null,
        },
        selfPipFeeds[0] || null,
      );
    },
    [
      showOpponentView,
      webrtc.remotes,
      webrtc.localCamera,
      webrtc.localScreen,
      selfId,
      room?.peers,
      selfPipFeeds,
    ],
  );

  useEffect(() => {
    onViewRequest((req) => {
      void openFloatingPeerView(req.peerId, req.mode);
    });
  }, [onViewRequest, openFloatingPeerView]);

  useEffect(() => {
    onBackToSelf(() => {
      setActiveOpponentView(null);
      void openPip(selfPipFeeds, pipOpponents);
    });
  }, [onBackToSelf, openPip, selfPipFeeds, pipOpponents]);

  const popOutSelfCam = useCallback(async () => {
    setActiveOpponentView(null);
    await openPip(selfPipFeeds, pipOpponents);
  }, [openPip, selfPipFeeds, pipOpponents]);

  async function copyCode() {
    if (!room) return;
    try {
      await navigator.clipboard.writeText(room.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  }

  function peerName(id: string) {
    if (id === selfId) return "You";
    return room?.peers.find((p) => p.id === id)?.name || "Player";
  }

  /**
   * Open question CTA (same click gesture):
   * 1) float YOUR camera only (+ opponent Cam/Screen/Both buttons)
   * 2) browser share picker (prefer full screen / monitor)
   * 3) open LeetCode
   */
  async function openQuestion(url: string) {
    if (openingQuestion) return;
    setOpeningQuestion(true);
    setProblemDocked(true);
    try {
      // PiP first so Document PiP still has user activation
      await openPip(selfPipFeeds, pipOpponents);
      if (!webrtc.localScreen) {
        await webrtc.startScreen();
      }
      window.open(url, "_blank", "noopener,noreferrer");
    } finally {
      setOpeningQuestion(false);
    }
  }

  // Keep self-cam PiP when leaving the arena tab (after problem is docked / sharing).
  useEffect(() => {
    if (room?.phase !== "live" || !problemDocked) return;
    const onVis = () => {
      if (document.visibilityState === "hidden") void popOutSelfCam();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [popOutSelfCam, problemDocked, room?.phase]);

  if (!room) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-10">
        {signaling.joining ? (
          <p className="text-center text-sm text-white/55">Connecting to room…</p>
        ) : null}
        <div className="rounded-2xl border border-white/10 bg-[#121a22] p-6 shadow-xl">
          <h2 className="font-[family-name:var(--font-arena-display)] text-2xl text-white">Create a room</h2>
          <p className="mt-1 text-sm text-white/55">Share a 6-character code. Min 2 players, max {maxPeers}.</p>
          <div className="mt-4 flex gap-2">
            {([2, 3] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setMaxPeers(n)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition",
                  maxPeers === n ? "bg-[#b8f26e] text-[#102010]" : "bg-white/8 text-white/70 hover:bg-white/12",
                )}
              >
                Max {n}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={!signaling.connected}
            onClick={() => void signaling.createRoom(maxPeers)}
            className="mt-5 w-full rounded-full bg-[#b8f26e] py-3 text-sm font-semibold text-[#102010] transition hover:bg-[#c8ff86] disabled:opacity-50"
          >
            {signaling.connected ? "Create room" : "Connecting…"}
          </button>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#121a22] p-6 shadow-xl">
          <h2 className="font-[family-name:var(--font-arena-display)] text-2xl text-white">Join a room</h2>
          <p className="mt-1 text-sm text-white/55">Enter the host’s shareable code.</p>
          <input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))}
            placeholder="ABC123"
            className="mt-4 w-full rounded-xl border border-white/15 bg-black/30 px-4 py-3 font-mono text-lg tracking-[0.35em] text-white outline-none focus:border-[#b8f26e]/50"
          />
          <button
            type="button"
            disabled={!signaling.connected || joinCode.length !== 6}
            onClick={() => void signaling.joinRoom(joinCode)}
            className="mt-4 w-full rounded-full border border-white/20 py-3 text-sm font-semibold text-white transition hover:bg-white/8 disabled:opacity-50"
          >
            Join room
          </button>
        </div>

        {signaling.error ? <p className="text-center text-sm text-[#ffb4a2]">{signaling.error}</p> : null}
        {webrtc.mediaError ? <p className="text-center text-sm text-[#ffb4a2]">{webrtc.mediaError}</p> : null}

        <button type="button" onClick={onExit} className="text-sm text-white/45 hover:text-white">
          ← Back
        </button>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-[100dvh] flex-col bg-[#0a0f14] text-white">
      <header className="relative z-20 flex flex-wrap items-center gap-3 border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-[#b8f26e]" />
          <span className="font-mono text-lg tracking-[0.3em] text-[#b8f26e]">{room.code}</span>
          <button type="button" onClick={() => void copyCode()} className="rounded-full bg-white/8 p-1.5 hover:bg-white/12" title="Copy code">
            <Copy className="h-3.5 w-3.5" />
          </button>
          {copied ? <span className="text-xs text-white/50">Copied</span> : null}
        </div>
        <span className="text-xs text-white/45">
          {room.peers.length}/{room.maxPeers} · {room.phase === "lobby" ? "Waiting" : "Live"}
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {room.phase === "live" ? (
            <button
              type="button"
              onClick={() => void (pipActive ? closePip() : popOutSelfCam())}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium",
                pipActive
                  ? "bg-[#b8f26e]/20 text-[#b8f26e]"
                  : "bg-white/8 text-white/80 hover:bg-white/12",
              )}
              title="Float your camera over LeetCode"
            >
              <PictureInPicture2 className="h-3.5 w-3.5" />
              {pipActive ? "Hide my cam" : "My cam popup"}
            </button>
          ) : null}
          {webrtc.localScreen ? (
            <button
              type="button"
              onClick={() => webrtc.stopScreen()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#ff6b4a]/20 px-3 py-1.5 text-xs font-medium text-[#ffb4a2]"
            >
              <MonitorOff className="h-3.5 w-3.5" /> Stop share
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void webrtc.startScreen()}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1.5 text-xs font-medium text-white/80 hover:bg-white/12"
            >
              <MonitorUp className="h-3.5 w-3.5" /> Share screen
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              void closePip();
              void signaling.leaveRoom();
              webrtc.stopScreen();
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1.5 text-xs font-medium text-white/70 hover:bg-white/12"
          >
            <LogOut className="h-3.5 w-3.5" /> Leave
          </button>
        </div>
      </header>
      {pipError ? (
        <p className="bg-[#3a1a12] px-4 py-1.5 text-center text-[11px] text-[#ffb4a2]">{pipError}</p>
      ) : null}

      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        {room.phase === "lobby" ? (
          <LobbyStage
            peers={room.peers}
            selfId={selfId}
            localCamera={webrtc.localCamera}
            remotes={webrtc.remotes}
            canStart={canStart}
            isHost={isHost}
            minPeers={room.minPeers}
            onStart={() => {
              setProblemDocked(false);
              void signaling.startRoom();
            }}
          />
        ) : (
          <LiveStage
            problem={room.problem}
            peers={room.peers}
            selfId={selfId}
            localCamera={webrtc.localCamera}
            localScreen={webrtc.localScreen}
            remotes={webrtc.remotes}
            problemDocked={problemDocked}
            openingQuestion={openingQuestion}
            onOpenQuestion={(url) => void openQuestion(url)}
            onPopOutSelf={() => void popOutSelfCam()}
            onViewPeer={(id, mode) => void openFloatingPeerView(id, mode)}
            peerName={peerName}
          />
        )}
      </div>

      {signaling.error ? (
        <p className="absolute bottom-16 left-1/2 z-30 -translate-x-1/2 rounded-full bg-[#3a1a12] px-4 py-2 text-xs text-[#ffb4a2]">
          {signaling.error}
        </p>
      ) : null}
      {webrtc.mediaError ? (
        <p className="absolute bottom-24 left-1/2 z-30 -translate-x-1/2 rounded-full bg-[#3a1a12] px-4 py-2 text-xs text-[#ffb4a2]">
          {webrtc.mediaError}
        </p>
      ) : null}
    </div>
  );
}

function LobbyStage({
  peers,
  selfId,
  localCamera,
  remotes,
  canStart,
  isHost,
  minPeers,
  onStart,
}: {
  peers: ArenaPeer[];
  selfId: string | null;
  localCamera: MediaStream | null;
  remotes: { peerId: string; camera: MediaStream | null }[];
  canStart: boolean;
  isHost: boolean;
  minPeers: number;
  onStart: () => void;
}) {
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center gap-8 px-4 py-10">
      <div className="grid w-full max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {peers.map((p) => {
          const stream =
            p.id === selfId ? localCamera : remotes.find((r) => r.peerId === p.id)?.camera || null;
          return (
            <VideoTile
              key={p.id}
              stream={stream}
              muted={p.id === selfId}
              mirror={p.id === selfId}
              label={p.id === selfId ? `${p.name} (you)` : p.name}
              className="aspect-video rounded-2xl border border-white/10"
            />
          );
        })}
      </div>

      <div className="text-center">
        <p className="text-sm text-white/50">
          Waiting for teammates · {peers.length}/{minPeers} minimum
        </p>
        {isHost ? (
          <button
            type="button"
            disabled={!canStart}
            onClick={onStart}
            className={cn(
              "mt-4 inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold transition",
              canStart
                ? "bg-[#b8f26e] text-[#102010] hover:bg-[#c8ff86]"
                : "cursor-not-allowed bg-white/10 text-white/35",
            )}
          >
            <Sparkles className="h-4 w-4" /> Generate problem
          </button>
        ) : (
          <p className="mt-3 text-sm text-white/45">Waiting for the host to generate a problem…</p>
        )}
      </div>
    </div>
  );
}

function LiveStage({
  problem,
  peers,
  selfId,
  localCamera,
  localScreen,
  remotes,
  problemDocked,
  openingQuestion,
  onOpenQuestion,
  onPopOutSelf,
  onViewPeer,
  peerName,
}: {
  problem: ArenaProblem | null;
  peers: ArenaPeer[];
  selfId: string | null;
  localCamera: MediaStream | null;
  localScreen: MediaStream | null;
  remotes: RemoteMedia[];
  problemDocked: boolean;
  openingQuestion: boolean;
  onOpenQuestion: (url: string) => void;
  onPopOutSelf: () => void;
  onViewPeer: (id: string, mode: "camera" | "screen" | "both") => void;
  peerName: (id: string) => string;
}) {
  const [reveal, setReveal] = useState<"loading" | "ready">("loading");

  useEffect(() => {
    setReveal("loading");
    const t = window.setTimeout(() => setReveal("ready"), 900);
    return () => window.clearTimeout(t);
  }, [problem?.id]);

  const panes = peers.map((p) => {
    const isSelf = p.id === selfId;
    const remote = remotes.find((r) => r.peerId === p.id);
    const camera = isSelf ? localCamera : remote?.camera || null;
    const screen = isSelf ? localScreen : remote?.screen || null;
    const sharing = Boolean(screen);
    return {
      id: p.id,
      name: isSelf ? "You" : p.name,
      isSelf,
      camera,
      screen,
      sharing,
    };
  });

  const opponents = peers.filter((p) => p.id !== selfId);
  const remoteScreens = panes.filter((p) => !p.isSelf && p.screen);
  const presentingSelf = panes.some((p) => p.isSelf && p.sharing);
  const anyoneSharing = remoteScreens.length > 0 || presentingSelf;

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      {anyoneSharing ? (
        /* Meet-style: full shared desktop (contain = no crop) + camera strip */
        <div className="flex min-h-0 flex-1 flex-row gap-1 p-1">
          <div className="relative min-h-0 min-w-0 flex-[1_1_78%] overflow-hidden rounded-xl border border-white/10 bg-black">
            {remoteScreens.length > 0 ? (
              <div
                className={cn(
                  "grid h-full w-full gap-1",
                  remoteScreens.length === 1 ? "grid-cols-1" : "grid-cols-2",
                )}
              >
                {remoteScreens.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="relative h-full min-h-0 min-w-0 w-full bg-black"
                    onClick={() => onViewPeer(p.id, "screen")}
                    title="Pop out full screen"
                  >
                    <VideoTile
                      stream={p.screen}
                      fit="contain"
                      label={`${p.name} · screen`}
                      className="h-full w-full bg-black"
                    />
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 px-4">
                <MonitorUp className="h-8 w-8 text-[#b8f26e]" />
                <p className="text-sm font-medium text-white">You’re presenting</p>
                <p className="max-w-sm text-center text-xs text-white/45">
                  Partner sees your full shared screen (Meet-style). Share a LeetCode window — not this arena tab.
                </p>
              </div>
            )}
          </div>

          <div className="flex w-[132px] shrink-0 flex-col gap-1 sm:w-[168px]">
            {panes.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onViewPeer(p.id, p.sharing ? "both" : "camera")}
                className="relative min-h-0 flex-1 overflow-hidden rounded-xl border border-white/15 bg-[#0c1218]"
              >
                <VideoTile
                  stream={p.camera}
                  muted={p.isSelf}
                  mirror={p.isSelf}
                  label={p.sharing ? `${p.name} · live` : p.name}
                  className="absolute inset-0 h-full w-full"
                />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-row gap-1 p-1">
          {panes.map((pane) => (
            <div
              key={pane.id}
              className="relative min-h-0 min-w-0 flex-1 overflow-hidden rounded-xl border border-white/10 bg-[#0c1218]"
            >
              <VideoTile
                stream={pane.camera}
                muted={pane.isSelf}
                mirror={pane.isSelf}
                label={pane.name}
                className="h-full w-full"
              />
            </div>
          ))}
        </div>
      )}

      {/* Docked controls after Open */}
      {problem && problemDocked ? (
        <div className="absolute bottom-3 left-1/2 z-30 flex max-w-[95vw] -translate-x-1/2 flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            disabled={openingQuestion}
            onClick={() => onOpenQuestion(problem.url)}
            className="inline-flex max-w-[240px] items-center gap-2 rounded-full border border-[#b8f26e]/35 bg-[#101820]/95 px-4 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur hover:border-[#b8f26e]/70 disabled:opacity-60"
          >
            <span className="truncate">{problem.title}</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#b8f26e]" />
          </button>
          <button
            type="button"
            onClick={onPopOutSelf}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/70 px-3 py-2 text-[10px] text-white/80 hover:bg-black/90"
          >
            <PictureInPicture2 className="h-3.5 w-3.5" /> My cam
          </button>
          {opponents.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-[10px] text-white/75"
            >
              <span className="max-w-[72px] truncate">{peerName(p.id)}</span>
              <button type="button" className="rounded px-1.5 py-0.5 hover:bg-white/10" onClick={() => onViewPeer(p.id, "camera")}>
                Cam
              </button>
              <button type="button" className="rounded px-1.5 py-0.5 hover:bg-white/10" onClick={() => onViewPeer(p.id, "screen")}>
                Screen
              </button>
              <button type="button" className="rounded px-1.5 py-0.5 hover:bg-white/10" onClick={() => onViewPeer(p.id, "both")}>
                Both
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {/* Generate-only reveal → Open CTA starts share + LeetCode */}
      {problem && !problemDocked ? (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]">
          <div className="pointer-events-auto w-full max-w-md rounded-2xl border border-[#b8f26e]/30 bg-[#101820] px-6 py-8 text-center shadow-2xl">
            {reveal === "loading" ? (
              <>
                <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#b8f26e]" />
                <p className="mt-4 text-sm text-white/55">Picking a LeetCode problem…</p>
              </>
            ) : (
              <>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#b8f26e]/85">Today’s problem</p>
                <h2 className="mt-3 font-[family-name:var(--font-arena-display)] text-2xl leading-tight text-white sm:text-3xl">
                  {problem.title}
                </h2>
                <p className="mt-2 text-sm text-white/45">{problem.difficulty}</p>
                <button
                  type="button"
                  disabled={openingQuestion}
                  onClick={() => onOpenQuestion(problem.url)}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#b8f26e] px-7 py-3 text-sm font-semibold text-[#102010] hover:bg-[#c8ff86] disabled:opacity-60"
                >
                  {openingQuestion ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Sharing…
                    </>
                  ) : (
                    <>
                      Open question <ExternalLink className="h-4 w-4" />
                    </>
                  )}
                </button>
                <p className="mt-3 text-[11px] leading-relaxed text-white/40">
                  Opens the share picker first (pick your full screen or LeetCode window), floats your camera, then opens the problem.
                </p>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
