"use client";

import { VideoTile } from "@/components/leetcode-arena/video-tile";
import type { ArenaQuality } from "@/components/leetcode-arena/rtc-config";
import { useArenaRecorder } from "@/components/leetcode-arena/use-arena-recorder";
import { useArenaSignaling } from "@/components/leetcode-arena/use-arena-signaling";
import { useArenaWebRtc, type RemoteMedia } from "@/components/leetcode-arena/use-arena-webrtc";
import { useOpponentPip } from "@/components/leetcode-arena/use-opponent-pip";
import type { ArenaPeer, ArenaProblem } from "@/lib/leetcode-arena/problems";
import { cn } from "@/lib/utils";
import {
  Circle,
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
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type PopupMode = "camera" | "screen" | "both";
type LobbyBeat = "waiting" | "countdown" | "armed" | "searching";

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
  const [quality, setQuality] = useState<ArenaQuality>("live");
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
    quality,
  });
  const recorder = useArenaRecorder(quality);

  const [joinCode, setJoinCode] = useState("");
  const [maxPeers, setMaxPeers] = useState<2 | 3>(2);
  const [copied, setCopied] = useState(false);
  const [problemDocked, setProblemDocked] = useState(false);
  const [openingQuestion, setOpeningQuestion] = useState(false);
  const [lobbyBeat, setLobbyBeat] = useState<LobbyBeat>("waiting");
  const [countdown, setCountdown] = useState(5);
  const [activeOpponentView, setActiveOpponentView] = useState<{
    peerId: string;
    mode: PopupMode;
  } | null>(null);
  const pip = useOpponentPip();
  const countdownKeyRef = useRef<string | null>(null);
  const lobbyBeatRef = useRef(lobbyBeat);
  lobbyBeatRef.current = lobbyBeat;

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
  const phase = room?.phase;
  const minPeers = room?.minPeers ?? 2;
  const peerCount = room?.peers.length ?? 0;
  const rosterReady = Boolean(room && peerCount >= minPeers && phase === "lobby");
  const rosterKey = room
    ? `${room.code}:${room.peers.map((p) => p.id).sort().join(",")}`
    : "";

  // Both joined → countdown 5 → armed (Generate). Stable deps so presence churn doesn't reset.
  useEffect(() => {
    if (phase !== "lobby") {
      countdownKeyRef.current = null;
      setLobbyBeat("waiting");
      return;
    }
    if (!rosterReady) {
      countdownKeyRef.current = null;
      setLobbyBeat("waiting");
      return;
    }
    if (lobbyBeatRef.current === "searching") return;
    if (countdownKeyRef.current === rosterKey) return;

    countdownKeyRef.current = rosterKey;
    setLobbyBeat("countdown");
    setCountdown(5);
    let n = 5;
    const id = window.setInterval(() => {
      n -= 1;
      setCountdown(n);
      if (n <= 0) {
        window.clearInterval(id);
        setLobbyBeat("armed");
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, rosterReady, rosterKey]);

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
    if (!pipActive || activeOpponentView) return;
    syncFeeds(selfPipFeeds, pipOpponents);
  }, [pipActive, activeOpponentView, selfPipFeeds, pipOpponents, syncFeeds]);

  useEffect(() => {
    if (!pipActive || !activeOpponentView) return;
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
  }, [
    pipActive,
    activeOpponentView,
    syncOpponentView,
    webrtc.remotes,
    webrtc.localCamera,
    webrtc.localScreen,
    room?.peers,
    selfId,
    selfPipFeeds,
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

  const dismissOverlaps = useCallback(async () => {
    setActiveOpponentView(null);
    await closePip();
  }, [closePip]);

  // Leave tab → float cams. Return to arena → close popup overlaps.
  useEffect(() => {
    if (room?.phase !== "live" || !problemDocked) return;
    const onVis = () => {
      if (document.visibilityState === "hidden") {
        void popOutSelfCam();
      } else {
        void dismissOverlaps();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [dismissOverlaps, popOutSelfCam, problemDocked, room?.phase]);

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

  async function generateProblem() {
    if (!isHost || lobbyBeat !== "armed") return;
    setLobbyBeat("searching");
    await new Promise((r) => window.setTimeout(r, 1800));
    setProblemDocked(false);
    await signaling.startRoom();
  }

  async function openQuestion(url: string) {
    if (openingQuestion) return;
    setOpeningQuestion(true);
    setProblemDocked(true);
    try {
      await openPip(selfPipFeeds, pipOpponents);
      if (!webrtc.localScreen) {
        await webrtc.startScreen();
      }
      window.open(url, "_blank", "noopener,noreferrer");
    } finally {
      setOpeningQuestion(false);
    }
  }

  if (!room) {
    return (
      <div className="relative mx-auto flex w-full max-w-lg flex-col gap-5 px-4 py-12">
        <div className="arena-grid-bg pointer-events-none absolute inset-0 opacity-30" />
        <div className="relative text-center">
          <p className="font-mono-arena text-[10px] uppercase tracking-[0.35em] text-[var(--arena-green)]">
            Doom Arena
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold text-white">Deploy a room</h1>
        </div>
        {signaling.joining ? (
          <p className="relative text-center font-mono-arena text-xs text-[var(--arena-muted)]">
            Linking channel…
          </p>
        ) : null}

        <div className="arena-panel relative p-6">
          <h2 className="font-display text-xl font-bold text-white">Create</h2>
          <p className="mt-1 text-sm text-[var(--arena-muted)]">
            6-character code · min 2 · max {maxPeers}
          </p>
          <div className="mt-4 flex gap-2">
            {([2, 3] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setMaxPeers(n)}
                className={cn(
                  "border px-4 py-2 font-mono-arena text-xs uppercase tracking-wider transition",
                  maxPeers === n
                    ? "border-[var(--arena-green)] bg-[var(--arena-green)] text-[var(--arena-ink)]"
                    : "border-[var(--arena-line)] text-[var(--arena-muted)] hover:border-[var(--arena-line-strong)]",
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
            className="arena-btn-primary mt-5 w-full"
          >
            {signaling.connected ? "Create room" : "Connecting…"}
          </button>
        </div>

        <div className="arena-panel relative p-6">
          <h2 className="font-display text-xl font-bold text-white">Join</h2>
          <p className="mt-1 text-sm text-[var(--arena-muted)]">Enter the host code.</p>
          <input
            value={joinCode}
            onChange={(e) =>
              setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))
            }
            placeholder="ABC123"
            className="mt-4 w-full border border-[var(--arena-line)] bg-black/40 px-4 py-3 font-mono-arena text-lg tracking-[0.4em] text-[var(--arena-green)] outline-none focus:border-[var(--arena-green)]"
          />
          <button
            type="button"
            disabled={!signaling.connected || joinCode.length !== 6}
            onClick={() => void signaling.joinRoom(joinCode)}
            className="arena-btn-ghost mt-4 w-full justify-center"
          >
            Join room
          </button>
        </div>

        {signaling.error ? (
          <p className="text-center text-sm text-[var(--arena-danger)]">{signaling.error}</p>
        ) : null}
        {webrtc.mediaError ? (
          <p className="text-center text-sm text-[var(--arena-danger)]">{webrtc.mediaError}</p>
        ) : null}

        <button
          type="button"
          onClick={onExit}
          className="text-center text-xs text-[var(--arena-muted)] hover:text-[var(--arena-green)]"
        >
          ← Back
        </button>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-[100dvh] flex-col">
      <header className="relative z-20 flex flex-wrap items-center gap-3 border-b border-[var(--arena-line)] bg-[var(--arena-bg)] px-4 py-3">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-[var(--arena-green)]" />
          <span className="font-mono-arena text-lg tracking-[0.28em] text-[var(--arena-green)]">
            {room.code}
          </span>
          <button
            type="button"
            onClick={() => void copyCode()}
            className="border border-[var(--arena-line)] p-1.5 text-[var(--arena-muted)] hover:border-[var(--arena-green)] hover:text-[var(--arena-green)]"
            title="Copy code"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          {copied ? <span className="font-mono-arena text-[10px] text-[var(--arena-muted)]">COPIED</span> : null}
        </div>
        <span className="font-mono-arena text-[10px] uppercase tracking-[0.2em] text-[var(--arena-muted)]">
          {room.peers.length}/{room.maxPeers} · {room.phase === "lobby" ? lobbyBeat : "live"}
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setQuality((q) => (q === "live" ? "yt" : "live"))}
            className={cn(
              "border px-3 py-1.5 font-mono-arena text-[10px] uppercase tracking-wider",
              quality === "yt"
                ? "border-[var(--arena-green)] bg-[rgba(57,255,120,0.12)] text-[var(--arena-green)]"
                : "border-[var(--arena-line)] text-[var(--arena-muted)] hover:border-[var(--arena-line-strong)]",
            )}
            title="YT mode: 1080p30 screen, higher bitrate. Needs strong Wi‑Fi + private TURN."
          >
            {quality === "yt" ? "YT HD on" : "YT HD"}
          </button>
          {room.phase === "live" ? (
            <button
              type="button"
              onClick={() => {
                if (recorder.recording) {
                  void recorder.stop();
                  return;
                }
                const remote = webrtc.remotes[0];
                const leftMain = webrtc.localScreen || webrtc.localCamera;
                const rightMain = remote?.screen || remote?.camera || null;
                void recorder.start({
                  left: {
                    stream: leftMain,
                    label: webrtc.localScreen ? "You · screen" : "You",
                    fit: webrtc.localScreen ? "contain" : "cover",
                  },
                  right: {
                    stream: rightMain,
                    label: remote
                      ? `${room.peers.find((p) => p.id === remote.peerId)?.name || "Opponent"}${remote.screen ? " · screen" : ""}`
                      : "Waiting…",
                    fit: remote?.screen ? "contain" : "cover",
                  },
                  cameras: [
                    { stream: webrtc.localCamera, label: "You", mirror: true },
                    ...webrtc.remotes.map((r) => ({
                      stream: r.camera,
                      label: room.peers.find((p) => p.id === r.peerId)?.name || "Peer",
                    })),
                  ],
                  mic: webrtc.localCamera,
                });
              }}
              className={cn(
                "inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono-arena text-[10px] uppercase tracking-wider",
                recorder.recording
                  ? "border-[var(--arena-danger)] text-[var(--arena-danger)]"
                  : "border-[var(--arena-line)] text-[var(--arena-muted)] hover:border-[var(--arena-line-strong)]",
              )}
              title="Records both sides full + bird’s-eye cams bottom-right"
            >
              <Circle className={cn("h-3 w-3", recorder.recording && "fill-current")} />
              {recorder.recording ? `Stop ${recorder.elapsed}s` : "Record"}
            </button>
          ) : null}
          {room.phase === "live" ? (
            <button
              type="button"
              onClick={() => void (pipActive ? dismissOverlaps() : popOutSelfCam())}
              className={cn(
                "inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono-arena text-[10px] uppercase tracking-wider",
                pipActive
                  ? "border-[var(--arena-green)] text-[var(--arena-green)]"
                  : "border-[var(--arena-line)] text-[var(--arena-muted)] hover:border-[var(--arena-line-strong)]",
              )}
            >
              <PictureInPicture2 className="h-3.5 w-3.5" />
              {pipActive ? "Hide cam" : "My cam"}
            </button>
          ) : null}
          {webrtc.localScreen ? (
            <button
              type="button"
              onClick={() => webrtc.stopScreen()}
              className="inline-flex items-center gap-1.5 border border-[var(--arena-danger)]/40 px-3 py-1.5 font-mono-arena text-[10px] uppercase tracking-wider text-[var(--arena-danger)]"
            >
              <MonitorOff className="h-3.5 w-3.5" /> Stop share
            </button>
          ) : room.phase === "live" ? (
            <button
              type="button"
              onClick={() => void webrtc.startScreen()}
              className="inline-flex items-center gap-1.5 border border-[var(--arena-line)] px-3 py-1.5 font-mono-arena text-[10px] uppercase tracking-wider text-[var(--arena-muted)] hover:border-[var(--arena-line-strong)]"
            >
              <MonitorUp className="h-3.5 w-3.5" /> Share
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => {
              void dismissOverlaps();
              void signaling.leaveRoom();
              webrtc.stopScreen();
            }}
            className="inline-flex items-center gap-1.5 border border-[var(--arena-line)] px-3 py-1.5 font-mono-arena text-[10px] uppercase tracking-wider text-[var(--arena-muted)] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" /> Leave
          </button>
        </div>
      </header>

      {pipError ? (
        <p className="bg-[#2a120e] px-4 py-1.5 text-center font-mono-arena text-[11px] text-[#ffb4a2]">
          {pipError}
        </p>
      ) : null}
      {recorder.error ? (
        <p className="bg-[#2a120e] px-4 py-1.5 text-center font-mono-arena text-[11px] text-[#ffb4a2]">
          {recorder.error}
        </p>
      ) : null}

      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        {room.phase === "lobby" ? (
          <LobbyStage
            peers={room.peers}
            selfId={selfId}
            localCamera={webrtc.localCamera}
            remotes={webrtc.remotes}
            isHost={isHost}
            minPeers={room.minPeers}
            beat={lobbyBeat}
            countdown={countdown}
            onGenerate={() => void generateProblem()}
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
        <p className="absolute bottom-16 left-1/2 z-30 -translate-x-1/2 border border-[var(--arena-danger)]/40 bg-[#2a120e] px-4 py-2 font-mono-arena text-xs text-[#ffb4a2]">
          {signaling.error}
        </p>
      ) : null}
      {webrtc.mediaError ? (
        <p className="absolute bottom-24 left-1/2 z-30 -translate-x-1/2 border border-[var(--arena-danger)]/40 bg-[#2a120e] px-4 py-2 font-mono-arena text-xs text-[#ffb4a2]">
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
  isHost,
  minPeers,
  beat,
  countdown,
  onGenerate,
}: {
  peers: ArenaPeer[];
  selfId: string | null;
  localCamera: MediaStream | null;
  remotes: { peerId: string; camera: MediaStream | null }[];
  isHost: boolean;
  minPeers: number;
  beat: LobbyBeat;
  countdown: number;
  onGenerate: () => void;
}) {
  return (
    <div className="relative flex flex-1 flex-col overflow-y-auto">
      <div className="arena-grid-bg pointer-events-none absolute inset-0 opacity-25" />
      <div className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-8 px-4 py-10">
        <div
          className="grid w-full gap-3"
          style={{
            gridTemplateColumns: `repeat(${Math.min(peers.length, 3)}, minmax(0, 1fr))`,
          }}
        >
          {peers.map((p) => {
            const stream =
              p.id === selfId ? localCamera : remotes.find((r) => r.peerId === p.id)?.camera || null;
            return (
              <div key={p.id} className="arena-panel overflow-hidden">
                <VideoTile
                  stream={stream}
                  muted={p.id === selfId}
                  mirror={p.id === selfId}
                  label={p.id === selfId ? `${p.name} (you)` : p.name}
                  className="aspect-video w-full"
                />
              </div>
            );
          })}
        </div>

        <div className="text-center">
          {beat === "waiting" ? (
            <>
              <p className="font-mono-arena text-[11px] uppercase tracking-[0.3em] text-[var(--arena-muted)]">
                Awaiting squad · {peers.length}/{minPeers}
              </p>
              <p className="mt-2 text-sm text-[var(--arena-muted)]">
                {isHost ? "Share the code. Countdown starts when the room fills." : "Host will generate after countdown."}
              </p>
            </>
          ) : null}

          {beat === "countdown" ? (
            <div className="flex flex-col items-center gap-3">
              <p className="font-mono-arena text-[11px] uppercase tracking-[0.3em] text-[var(--arena-green)]">
                Squad locked · arming
              </p>
              <div
                key={countdown}
                className="font-display text-7xl font-bold text-[var(--arena-green)] sm:text-8xl"
                style={{ animation: "arena-countdown-pop 0.45s ease-out" }}
              >
                {countdown}
              </div>
            </div>
          ) : null}

          {beat === "armed" ? (
            <div className="flex flex-col items-center gap-4">
              <p className="font-mono-arena text-[11px] uppercase tracking-[0.3em] text-[var(--arena-green)]">
                Systems hot
              </p>
              {isHost ? (
                <button type="button" onClick={onGenerate} className="arena-btn-primary px-10 py-4 text-sm">
                  <Sparkles className="h-4 w-4" /> Generate problem
                </button>
              ) : (
                <p className="text-sm text-[var(--arena-muted)]">Waiting for host to generate…</p>
              )}
            </div>
          ) : null}

          {beat === "searching" ? (
            <div className="mx-auto w-full max-w-md overflow-hidden border border-[var(--arena-line)] bg-[var(--arena-panel)] p-8">
              <Loader2 className="mx-auto h-7 w-7 animate-spin text-[var(--arena-green)]" />
              <p className="font-mono-arena mt-4 text-[11px] uppercase tracking-[0.3em] text-[var(--arena-green)]">
                Searching LeetCode…
              </p>
              <div className="relative mt-5 h-1 overflow-hidden bg-[rgba(57,255,120,0.12)]">
                <div
                  className="absolute inset-y-0 w-1/3 bg-[var(--arena-green)]"
                  style={{ animation: "arena-search-sweep 1.1s linear infinite" }}
                />
              </div>
            </div>
          ) : null}
        </div>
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
  const [reveal, setReveal] = useState<"boot" | "ready">("boot");

  useEffect(() => {
    setReveal("boot");
    const t = window.setTimeout(() => setReveal("ready"), 700);
    return () => window.clearTimeout(t);
  }, [problem?.id]);

  const panes = peers.map((p) => {
    const isSelf = p.id === selfId;
    const remote = remotes.find((r) => r.peerId === p.id);
    const camera = isSelf ? localCamera : remote?.camera || null;
    const screen = isSelf ? localScreen : remote?.screen || null;
    return {
      id: p.id,
      name: isSelf ? "You" : p.name,
      isSelf,
      camera,
      screen,
      sharing: Boolean(screen),
    };
  });

  const opponents = peers.filter((p) => p.id !== selfId);
  const remoteScreens = panes.filter((p) => !p.isSelf && p.screen);
  const presentingSelf = panes.some((p) => p.isSelf && p.sharing);
  const anyoneSharing = remoteScreens.length > 0 || presentingSelf;

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      {anyoneSharing ? (
        <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-1 sm:flex-row sm:overflow-hidden">
          <div className="relative min-h-[42vh] min-w-0 flex-[1_1_78%] overflow-hidden border border-[var(--arena-line)] bg-black sm:min-h-0">
            {remoteScreens.length > 0 ? (
              <div
                className={cn(
                  "grid h-full min-h-[42vh] w-full gap-1 sm:min-h-0",
                  remoteScreens.length === 1 ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2",
                )}
              >
                {remoteScreens.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="relative h-full min-h-[240px] w-full bg-black sm:min-h-0"
                    onClick={() => onViewPeer(p.id, "screen")}
                    title="Pop out screen"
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
              <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-3 px-4">
                <MonitorUp className="h-8 w-8 text-[var(--arena-green)]" />
                <p className="font-display text-sm font-semibold text-white">You’re presenting</p>
                <p className="max-w-sm text-center text-xs text-[var(--arena-muted)]">
                  Partner sees your full share. Prefer a LeetCode window — not this arena tab.
                </p>
              </div>
            )}
          </div>

          <div className="flex max-h-[28vh] w-full shrink-0 gap-1 overflow-x-auto sm:max-h-none sm:w-[148px] sm:flex-col sm:overflow-y-auto sm:overflow-x-hidden lg:w-[168px]">
            {panes.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onViewPeer(p.id, p.sharing ? "both" : "camera")}
                className="relative h-[112px] w-[160px] shrink-0 overflow-hidden border border-[var(--arena-line)] bg-[var(--arena-panel)] sm:h-auto sm:min-h-[100px] sm:w-full sm:flex-1 sm:max-h-[220px]"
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
        <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-1 sm:flex-row sm:overflow-hidden">
          {panes.map((pane) => (
            <div
              key={pane.id}
              className="relative min-h-[220px] min-w-0 flex-1 overflow-hidden border border-[var(--arena-line)] bg-[var(--arena-panel)] sm:min-h-0"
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

      {problem && problemDocked ? (
        <div className="absolute bottom-3 left-1/2 z-30 flex max-w-[min(96vw,720px)] -translate-x-1/2 flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            disabled={openingQuestion}
            onClick={() => onOpenQuestion(problem.url)}
            className="inline-flex max-w-[240px] items-center gap-2 border border-[var(--arena-line-strong)] bg-[var(--arena-panel)] px-4 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur hover:border-[var(--arena-green)] disabled:opacity-60"
          >
            <span className="truncate">{problem.title}</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--arena-green)]" />
          </button>
          <button
            type="button"
            onClick={onPopOutSelf}
            className="inline-flex items-center gap-1 border border-[var(--arena-line)] bg-black/70 px-3 py-2 font-mono-arena text-[10px] uppercase text-[var(--arena-muted)] hover:text-[var(--arena-green)]"
          >
            <PictureInPicture2 className="h-3.5 w-3.5" /> Cam
          </button>
          {opponents.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-1 border border-[var(--arena-line)] bg-black/70 px-2 py-1 font-mono-arena text-[10px] text-[var(--arena-muted)]"
            >
              <span className="max-w-[72px] truncate">{peerName(p.id)}</span>
              <button type="button" className="px-1.5 py-0.5 hover:text-[var(--arena-green)]" onClick={() => onViewPeer(p.id, "camera")}>
                Cam
              </button>
              <button type="button" className="px-1.5 py-0.5 hover:text-[var(--arena-green)]" onClick={() => onViewPeer(p.id, "screen")}>
                Screen
              </button>
              <button type="button" className="px-1.5 py-0.5 hover:text-[var(--arena-green)]" onClick={() => onViewPeer(p.id, "both")}>
                Both
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {problem && !problemDocked ? (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]">
          <div className="arena-panel pointer-events-auto w-full max-w-md overflow-hidden px-6 py-8 text-center shadow-2xl">
            {reveal === "boot" ? (
              <>
                <Loader2 className="mx-auto h-7 w-7 animate-spin text-[var(--arena-green)]" />
                <p className="font-mono-arena mt-4 text-[11px] uppercase tracking-[0.25em] text-[var(--arena-muted)]">
                  Locking target…
                </p>
              </>
            ) : (
              <>
                <p className="font-mono-arena text-[11px] uppercase tracking-[0.25em] text-[var(--arena-green)]">
                  Target acquired
                </p>
                <h2 className="font-display mt-3 text-2xl font-bold leading-tight text-white sm:text-3xl">
                  {problem.title}
                </h2>
                <p className="mt-2 text-sm text-[var(--arena-muted)]">{problem.difficulty}</p>
                <button
                  type="button"
                  disabled={openingQuestion}
                  onClick={() => onOpenQuestion(problem.url)}
                  className="arena-btn-primary mt-6"
                >
                  {openingQuestion ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Share permission…
                    </>
                  ) : (
                    <>
                      Open question <ExternalLink className="h-4 w-4" />
                    </>
                  )}
                </button>
                <p className="mt-3 text-[11px] leading-relaxed text-[var(--arena-muted)]">
                  Asks for screen share, floats your cam, then opens LeetCode. Returning here closes the
                  floating overlap.
                </p>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
