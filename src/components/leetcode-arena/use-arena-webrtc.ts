"use client";

import {
  applySenderTuning,
  getActiveQuality,
  getArenaRtcConfig,
  getProfile,
  setActiveQuality,
  tuneReceiver,
  tuneSender,
  type ArenaQuality,
} from "@/components/leetcode-arena/rtc-config";
import { useCallback, useEffect, useRef, useState } from "react";

export type RemoteMedia = {
  peerId: string;
  camera: MediaStream | null;
  screen: MediaStream | null;
};

type Signaling = {
  peerId: string | null;
  peerIds: string[];
  sendSignal: (to: string, data: unknown) => void;
  onSignal: (handler: (from: string, data: unknown) => void) => void;
  onPeerLeft: (handler: (id: string) => void) => void;
};

function trackLooksLikeScreen(track: MediaStreamTrack): boolean {
  if (track.kind !== "video") return false;
  if (track.contentHint === "detail") return true;
  const settings = track.getSettings?.() as {
    displaySurface?: string;
    facingMode?: string;
    width?: number;
    height?: number;
  };
  if (settings?.displaySurface) return true;
  const label = (track.label || "").toLowerCase();
  if (
    label.includes("screen") ||
    label.includes("display") ||
    label.includes("window") ||
    label.includes("tab") ||
    label.includes("monitor") ||
    label.includes("web contents")
  ) {
    return true;
  }
  if (!settings?.facingMode && settings?.width && settings?.height) {
    const ratio = settings.width / Math.max(1, settings.height);
    if (settings.width >= 1280 && ratio >= 1.3) return true;
  }
  return false;
}

async function applyCamConstraints(track: MediaStreamTrack | undefined, mode: "full" | "sharing") {
  if (!track || track.kind !== "video") return;
  const q = getActiveQuality();
  const p = getProfile(q);
  try {
    if (mode === "sharing" && q === "live") {
      await track.applyConstraints({
        width: { ideal: 320, max: 480 },
        height: { ideal: 180, max: 270 },
        frameRate: { ideal: 12, max: 15 },
      });
    } else {
      await track.applyConstraints({
        width: { ideal: p.camIdeal.width, max: p.camMax.width },
        height: { ideal: p.camIdeal.height, max: p.camMax.height },
        frameRate: { ideal: p.camIdeal.frameRate, max: p.camMax.frameRate },
      });
    }
  } catch {
    // device may reject
  }
}

export function useArenaWebRtc(signaling: Signaling & { quality?: ArenaQuality }) {
  const quality = signaling.quality ?? "live";
  const [localCamera, setLocalCamera] = useState<MediaStream | null>(null);
  const [localScreen, setLocalScreen] = useState<MediaStream | null>(null);
  const [remotes, setRemotes] = useState<RemoteMedia[]>([]);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const pcs = useRef(new Map<string, RTCPeerConnection>());
  const makingOffer = useRef(new Map<string, boolean>());
  const ignoreOffer = useRef(new Map<string, boolean>());
  const politeFor = useRef(new Map<string, boolean>());
  const localCamRef = useRef<MediaStream | null>(null);
  const localScreenRef = useRef<MediaStream | null>(null);
  const localScreenTrackIds = useRef(new Set<string>());
  const screenTrackIds = useRef(new Map<string, Set<string>>());
  const remoteCamStreams = useRef(new Map<string, MediaStream>());
  const remoteScreenStreams = useRef(new Map<string, MediaStream>());
  const sendSignal = signaling.sendSignal;
  const peerIdsRef = useRef(signaling.peerIds);
  peerIdsRef.current = signaling.peerIds;

  const retuneAll = useCallback(async () => {
    const sharing = Boolean(localScreenRef.current);
    const q = getActiveQuality();
    for (const pc of pcs.current.values()) {
      await applySenderTuning(pc, localScreenTrackIds.current, sharing, q);
    }
  }, []);

  const upsertRemote = useCallback((peerId: string, patch: Partial<RemoteMedia>) => {
    setRemotes((prev) => {
      const existing = prev.find((r) => r.peerId === peerId);
      if (!existing) return [...prev, { peerId, camera: null, screen: null, ...patch }];
      return prev.map((r) => (r.peerId === peerId ? { ...r, ...patch } : r));
    });
  }, []);

  const removeRemote = useCallback((peerId: string) => {
    setRemotes((prev) => prev.filter((r) => r.peerId !== peerId));
    const pc = pcs.current.get(peerId);
    if (pc) {
      pc.close();
      pcs.current.delete(peerId);
    }
    makingOffer.current.delete(peerId);
    ignoreOffer.current.delete(peerId);
    politeFor.current.delete(peerId);
    screenTrackIds.current.delete(peerId);
    remoteCamStreams.current.delete(peerId);
    remoteScreenStreams.current.delete(peerId);
  }, []);

  const attachLocalTracks = useCallback(
    (pc: RTCPeerConnection) => {
      const cam = localCamRef.current;
      if (cam) {
        for (const track of cam.getTracks()) {
          if (!pc.getSenders().some((s) => s.track?.id === track.id)) {
            const sender = pc.addTrack(track, cam);
            void tuneSender(sender, "camera", Boolean(localScreenRef.current), getActiveQuality());
          }
        }
      }
      const screen = localScreenRef.current;
      if (screen) {
        for (const track of screen.getTracks()) {
          if (!pc.getSenders().some((s) => s.track?.id === track.id)) {
            const sender = pc.addTrack(track, screen);
            if (track.kind === "video") void tuneSender(sender, "screen", true, getActiveQuality());
          }
        }
      }
      void applySenderTuning(
        pc,
        localScreenTrackIds.current,
        Boolean(localScreenRef.current),
        getActiveQuality(),
      );
    },
    [],
  );

  const placeRemoteTrack = useCallback(
    (remoteId: string, track: MediaStreamTrack, forceScreen?: boolean) => {
      const known = screenTrackIds.current.get(remoteId) ?? new Set<string>();
      const asScreen =
        forceScreen ||
        known.has(track.id) ||
        trackLooksLikeScreen(track) ||
        (track.kind === "video" &&
          Boolean(remoteCamStreams.current.get(remoteId)?.getVideoTracks().length) &&
          !remoteScreenStreams.current.get(remoteId)?.getVideoTracks().some((t) => t.id === track.id));

      const pc = pcs.current.get(remoteId);
      if (pc) {
        for (const receiver of pc.getReceivers()) {
          if (receiver.track?.id === track.id) tuneReceiver(receiver, getActiveQuality());
        }
      }

      if (track.kind === "video" && asScreen) {
        known.add(track.id);
        screenTrackIds.current.set(remoteId, known);
        let screen = remoteScreenStreams.current.get(remoteId);
        if (!screen) {
          screen = new MediaStream();
          remoteScreenStreams.current.set(remoteId, screen);
        }
        if (!screen.getTracks().some((t) => t.id === track.id)) screen.addTrack(track);
        const cam = remoteCamStreams.current.get(remoteId);
        if (cam) {
          for (const t of cam.getVideoTracks()) {
            if (t.id === track.id || trackLooksLikeScreen(t) || known.has(t.id)) {
              cam.removeTrack(t);
            }
          }
          upsertRemote(remoteId, {
            camera: cam.getTracks().length ? new MediaStream(cam.getTracks()) : null,
            screen: new MediaStream(screen.getTracks()),
          });
        } else {
          upsertRemote(remoteId, { screen: new MediaStream(screen.getTracks()) });
        }
        track.onended = () => {
          screen?.getTracks().forEach((t) => {
            if (t.id === track.id) screen!.removeTrack(t);
          });
          known.delete(track.id);
          const left = screen?.getTracks() ?? [];
          upsertRemote(remoteId, { screen: left.length ? new MediaStream(left) : null });
        };
        return;
      }

      let cam = remoteCamStreams.current.get(remoteId);
      if (!cam) {
        cam = new MediaStream();
        remoteCamStreams.current.set(remoteId, cam);
      }
      if (!cam.getTracks().some((t) => t.id === track.id)) cam.addTrack(track);
      upsertRemote(remoteId, { camera: new MediaStream(cam.getTracks()) });
      track.onended = () => {
        cam?.getTracks().forEach((t) => {
          if (t.id === track.id) cam!.removeTrack(t);
        });
        const left = cam?.getTracks() ?? [];
        upsertRemote(remoteId, { camera: left.length ? new MediaStream(left) : null });
      };
    },
    [upsertRemote],
  );

  const ensurePc = useCallback(
    (remoteId: string) => {
      let pc = pcs.current.get(remoteId);
      if (pc) return pc;
      pc = new RTCPeerConnection(getArenaRtcConfig());
      pcs.current.set(remoteId, pc);
      politeFor.current.set(remoteId, (signaling.peerId || "") < remoteId);

      pc.onicecandidate = (ev) => {
        if (ev.candidate) sendSignal(remoteId, { candidate: ev.candidate });
      };

      // Prefer UDP host/srflx; drop slow TCP relay candidates when possible
      pc.onicecandidateerror = () => {
        // ignore — common with unused STUN/TURN hosts
      };

      pc.onnegotiationneeded = async () => {
        try {
          makingOffer.current.set(remoteId, true);
          await pc!.setLocalDescription();
          sendSignal(remoteId, { description: pc!.localDescription });
        } catch {
          // glare
        } finally {
          makingOffer.current.set(remoteId, false);
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc!.connectionState === "connected") {
          void applySenderTuning(
            pc!,
            localScreenTrackIds.current,
            Boolean(localScreenRef.current),
            getActiveQuality(),
          );
        }
      };

      pc.ontrack = (ev) => {
        placeRemoteTrack(remoteId, ev.track);
        if (ev.receiver) tuneReceiver(ev.receiver, getActiveQuality());
      };

      attachLocalTracks(pc);
      return pc;
    },
    [attachLocalTracks, placeRemoteTrack, sendSignal, signaling.peerId],
  );

  const announceScreenTracks = useCallback(
    (stream: MediaStream | null) => {
      const ids = stream?.getTracks().map((t) => t.id) ?? [];
      for (const id of peerIdsRef.current) {
        if (id === signaling.peerId) continue;
        sendSignal(id, { screenTrackIds: ids });
      }
    },
    [sendSignal, signaling.peerId],
  );

  const onSignal = signaling.onSignal;
  const onPeerLeft = signaling.onPeerLeft;

  useEffect(() => {
    onSignal(async (from, data) => {
      const msg = data as {
        description?: RTCSessionDescriptionInit;
        candidate?: RTCIceCandidateInit;
        screenTrackIds?: string[];
      };

      if (msg.screenTrackIds) {
        const set = new Set(msg.screenTrackIds);
        screenTrackIds.current.set(from, set);
        const cam = remoteCamStreams.current.get(from);
        if (cam) {
          for (const t of [...cam.getVideoTracks()]) {
            if (set.has(t.id) || trackLooksLikeScreen(t)) {
              cam.removeTrack(t);
              placeRemoteTrack(from, t, true);
            }
          }
          upsertRemote(from, {
            camera: cam.getTracks().length ? new MediaStream(cam.getTracks()) : null,
          });
        }
        return;
      }

      const pc = ensurePc(from);

      try {
        if (msg.description) {
          const offerCollision =
            msg.description.type === "offer" &&
            (makingOffer.current.get(from) || pc.signalingState !== "stable");
          ignoreOffer.current.set(from, !politeFor.current.get(from) && offerCollision);
          if (ignoreOffer.current.get(from)) return;

          await pc.setRemoteDescription(msg.description);
          if (msg.description.type === "offer") {
            await pc.setLocalDescription();
            sendSignal(from, { description: pc.localDescription });
          }
          void applySenderTuning(
            pc,
            localScreenTrackIds.current,
            Boolean(localScreenRef.current),
            getActiveQuality(),
          );
        } else if (msg.candidate) {
          // Skip TCP relay candidates — they add huge latency when UDP works
          const cand = msg.candidate.candidate || "";
          if (cand.includes(" typ relay ") && cand.includes(" tcptype ")) {
            return;
          }
          try {
            await pc.addIceCandidate(msg.candidate);
          } catch {
            if (!ignoreOffer.current.get(from)) throw new Error("ice");
          }
        }
      } catch {
        // negotiation race
      }
    });

    onPeerLeft((id) => removeRemote(id));
  }, [ensurePc, onPeerLeft, onSignal, placeRemoteTrack, removeRemote, sendSignal, upsertRemote]);

  useEffect(() => {
    if (!signaling.peerId) return;
    for (const id of signaling.peerIds) {
      if (id === signaling.peerId) continue;
      ensurePc(id);
    }
    if (localScreenRef.current) announceScreenTracks(localScreenRef.current);
  }, [announceScreenTracks, ensurePc, signaling.peerId, signaling.peerIds]);

  const startCamera = useCallback(async () => {
    try {
      const p = getProfile(getActiveQuality());
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: {
          facingMode: "user",
          width: { ideal: p.camIdeal.width, max: p.camMax.width },
          height: { ideal: p.camIdeal.height, max: p.camMax.height },
          frameRate: { ideal: p.camIdeal.frameRate, max: p.camMax.frameRate },
        },
      });
      stream.getVideoTracks().forEach((t) => {
        try {
          t.contentHint = "motion";
        } catch {
          // ignore
        }
      });
      localCamRef.current = stream;
      setLocalCamera(stream);
      setMediaError(null);
      for (const pc of pcs.current.values()) {
        for (const track of stream.getTracks()) {
          if (!pc.getSenders().some((s) => s.track?.id === track.id)) {
            const sender = pc.addTrack(track, stream);
            if (track.kind === "video") {
              void tuneSender(
                sender,
                "camera",
                Boolean(localScreenRef.current),
                getActiveQuality(),
              );
            }
          }
        }
      }
      await retuneAll();
      return stream;
    } catch {
      setMediaError("Camera/mic permission denied. Allow access to join with video.");
      return null;
    }
  }, [retuneAll]);

  const stopCamera = useCallback(() => {
    localCamRef.current?.getTracks().forEach((t) => t.stop());
    localCamRef.current = null;
    setLocalCamera(null);
  }, []);

  const startScreen = useCallback(async () => {
    try {
      const p = getProfile(getActiveQuality());
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: p.screenIdeal.width, max: p.screenMax.width },
          height: { ideal: p.screenIdeal.height, max: p.screenMax.height },
          frameRate: { ideal: p.screenIdeal.frameRate, max: p.screenMax.frameRate },
          displaySurface: "monitor",
        } as MediaTrackConstraints,
        audio: false,
        // @ts-expect-error Chromium display hints
        preferCurrentTab: false,
        selfBrowserSurface: "exclude",
        surfaceSwitching: "include",
        systemAudio: "exclude",
      });
      stream.getVideoTracks().forEach((t) => {
        try {
          t.contentHint = "detail";
        } catch {
          // ignore
        }
        localScreenTrackIds.current.add(t.id);
      });

      await applyCamConstraints(localCamRef.current?.getVideoTracks()[0], "sharing");

      localScreenRef.current = stream;
      setLocalScreen(stream);
      for (const pc of pcs.current.values()) {
        for (const track of stream.getTracks()) {
          if (!pc.getSenders().some((s) => s.track?.id === track.id)) {
            const sender = pc.addTrack(track, stream);
            if (track.kind === "video") {
              void tuneSender(sender, "screen", true, getActiveQuality());
            }
          }
        }
      }
      await retuneAll();
      announceScreenTracks(stream);

      stream.getVideoTracks()[0]?.addEventListener("ended", () => {
        for (const t of stream.getTracks()) localScreenTrackIds.current.delete(t.id);
        localScreenRef.current = null;
        setLocalScreen(null);
        announceScreenTracks(null);
        void applyCamConstraints(localCamRef.current?.getVideoTracks()[0], "full");
        for (const pc of pcs.current.values()) {
          for (const sender of pc.getSenders()) {
            if (sender.track && stream.getTracks().includes(sender.track)) {
              pc.removeTrack(sender);
            }
          }
        }
        void retuneAll();
      });
      return stream;
    } catch {
      setMediaError("Screen share was cancelled or blocked.");
      return null;
    }
  }, [announceScreenTracks, retuneAll]);

  const stopScreen = useCallback(() => {
    const stream = localScreenRef.current;
    if (!stream) return;
    for (const pc of pcs.current.values()) {
      for (const sender of pc.getSenders()) {
        if (sender.track && stream.getTracks().includes(sender.track)) {
          pc.removeTrack(sender);
        }
      }
    }
    for (const t of stream.getTracks()) {
      localScreenTrackIds.current.delete(t.id);
      t.stop();
    }
    localScreenRef.current = null;
    setLocalScreen(null);
    announceScreenTracks(null);
    void applyCamConstraints(localCamRef.current?.getVideoTracks()[0], "full");
    void retuneAll();
  }, [announceScreenTracks, retuneAll]);

  // When quality flips to YT mid-session, re-apply constraints + encodings
  useEffect(() => {
    setActiveQuality(quality);
    void applyCamConstraints(
      localCamRef.current?.getVideoTracks()[0],
      localScreenRef.current ? "sharing" : "full",
    );
    const screenTrack = localScreenRef.current?.getVideoTracks()[0];
    if (screenTrack) {
      const p = getProfile(quality);
      void screenTrack
        .applyConstraints({
          width: { ideal: p.screenIdeal.width, max: p.screenMax.width },
          height: { ideal: p.screenIdeal.height, max: p.screenMax.height },
          frameRate: { ideal: p.screenIdeal.frameRate, max: p.screenMax.frameRate },
        })
        .catch(() => undefined);
    }
    void retuneAll();
  }, [quality, retuneAll]);

  useEffect(() => {
    return () => {
      stopCamera();
      stopScreen();
      for (const pc of pcs.current.values()) pc.close();
      pcs.current.clear();
    };
  }, [stopCamera, stopScreen]);

  return {
    localCamera,
    localScreen,
    remotes,
    mediaError,
    startCamera,
    stopCamera,
    startScreen,
    stopScreen,
  };
}
