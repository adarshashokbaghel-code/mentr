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
  quality?: ArenaQuality;
};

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
    // ignore
  }
}

/**
 * Mesh WebRTC: camera via addTrack, screen via second addTrack + msid announce.
 * Screen stream id is stable across the wire — used to avoid black/misclassified cams.
 */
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
  const remoteCamStreams = useRef(new Map<string, MediaStream>());
  const remoteScreenStreams = useRef(new Map<string, MediaStream>());
  /** Remote peer → set of MediaStream.id that are screen shares */
  const remoteScreenStreamIds = useRef(new Map<string, Set<string>>());
  const sendSignal = signaling.sendSignal;
  const peerIdsRef = useRef(signaling.peerIds);
  peerIdsRef.current = signaling.peerIds;

  const retuneAll = useCallback(async () => {
    const sharing = Boolean(localScreenRef.current);
    const screenIds = new Set(localScreenRef.current?.getVideoTracks().map((t) => t.id) ?? []);
    for (const pc of pcs.current.values()) {
      await applySenderTuning(pc, screenIds, sharing, getActiveQuality());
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
    remoteCamStreams.current.delete(peerId);
    remoteScreenStreams.current.delete(peerId);
    remoteScreenStreamIds.current.delete(peerId);
  }, []);

  const attachLocalTracks = useCallback((pc: RTCPeerConnection) => {
    const cam = localCamRef.current;
    if (cam) {
      for (const track of cam.getTracks()) {
        if (!pc.getSenders().some((s) => s.track?.id === track.id)) {
          const sender = pc.addTrack(track, cam);
          if (track.kind === "video") {
            void tuneSender(sender, "camera", Boolean(localScreenRef.current), getActiveQuality());
          }
        }
      }
    }
    const screen = localScreenRef.current;
    if (screen) {
      for (const track of screen.getTracks()) {
        if (!pc.getSenders().some((s) => s.track?.id === track.id)) {
          const sender = pc.addTrack(track, screen);
          if (track.kind === "video") {
            void tuneSender(sender, "screen", true, getActiveQuality());
          }
        }
      }
    }
  }, []);

  const placeRemoteTrack = useCallback(
    (remoteId: string, track: MediaStreamTrack, stream: MediaStream | null, asScreen: boolean) => {
      track.enabled = true;

      const pc = pcs.current.get(remoteId);
      if (pc) {
        for (const receiver of pc.getReceivers()) {
          if (receiver.track?.id === track.id) tuneReceiver(receiver, getActiveQuality());
        }
      }

      if (track.kind === "audio") {
        let cam = remoteCamStreams.current.get(remoteId);
        if (!cam) {
          cam = new MediaStream();
          remoteCamStreams.current.set(remoteId, cam);
        }
        if (!cam.getAudioTracks().some((t) => t.id === track.id)) cam.addTrack(track);
        upsertRemote(remoteId, { camera: new MediaStream(cam.getTracks()) });
        return;
      }

      if (asScreen) {
        if (stream?.id) {
          const set = remoteScreenStreamIds.current.get(remoteId) ?? new Set();
          set.add(stream.id);
          remoteScreenStreamIds.current.set(remoteId, set);
        }
        const screen = new MediaStream([track]);
        remoteScreenStreams.current.set(remoteId, screen);
        // Ensure this track isn't stuck on camera
        const cam = remoteCamStreams.current.get(remoteId);
        if (cam) {
          for (const t of [...cam.getVideoTracks()]) {
            if (t.id === track.id) cam.removeTrack(t);
          }
          upsertRemote(remoteId, {
            camera: cam.getTracks().length ? new MediaStream(cam.getTracks()) : null,
            screen,
          });
        } else {
          upsertRemote(remoteId, { screen });
        }
        track.onunmute = () => {
          upsertRemote(remoteId, { screen: new MediaStream([track]) });
        };
        track.onended = () => {
          remoteScreenStreams.current.delete(remoteId);
          upsertRemote(remoteId, { screen: null });
        };
        return;
      }

      // Camera — keep audio tracks, replace video
      let cam = remoteCamStreams.current.get(remoteId);
      if (!cam) {
        cam = new MediaStream();
        remoteCamStreams.current.set(remoteId, cam);
      }
      for (const t of [...cam.getVideoTracks()]) cam.removeTrack(t);
      cam.addTrack(track);
      upsertRemote(remoteId, { camera: new MediaStream(cam.getTracks()) });
      track.onunmute = () => {
        upsertRemote(remoteId, { camera: new MediaStream(cam!.getTracks()) });
      };
      track.onended = () => {
        cam?.getVideoTracks().forEach((t) => {
          if (t.id === track.id) cam!.removeTrack(t);
        });
        upsertRemote(remoteId, {
          camera: cam && cam.getTracks().length ? new MediaStream(cam.getTracks()) : null,
        });
      };
    },
    [upsertRemote],
  );

  const negotiate = useCallback(
    async (remoteId: string, pc: RTCPeerConnection) => {
      try {
        makingOffer.current.set(remoteId, true);
        await pc.setLocalDescription();
        sendSignal(remoteId, { description: pc.localDescription });
      } catch {
        // glare
      } finally {
        makingOffer.current.set(remoteId, false);
      }
    },
    [sendSignal],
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

      pc.onnegotiationneeded = () => {
        void negotiate(remoteId, pc!);
      };

      pc.onconnectionstatechange = () => {
        if (pc!.connectionState === "connected") void retuneAll();
      };

      pc.ontrack = (ev) => {
        const track = ev.track;
        const inbound = ev.streams[0] ?? null;
        const knownIds = remoteScreenStreamIds.current.get(remoteId);
        const streamIsScreen = Boolean(inbound?.id && knownIds?.has(inbound.id));

        // Default first video → camera. Screen only if msid announced or detail + already have cam.
        const hasCamVideo = Boolean(remoteCamStreams.current.get(remoteId)?.getVideoTracks().length);
        const label = (track.label || "").toLowerCase();
        const asScreen =
          track.kind === "video" &&
          (streamIsScreen ||
            (hasCamVideo && track.contentHint === "detail") ||
            (hasCamVideo &&
              (label.includes("screen") ||
                label.includes("window") ||
                label.includes("web contents") ||
                label.includes("monitor"))));

        placeRemoteTrack(remoteId, track, inbound, Boolean(asScreen));
        if (ev.receiver) tuneReceiver(ev.receiver, getActiveQuality());
      };

      attachLocalTracks(pc);
      return pc;
    },
    [attachLocalTracks, negotiate, placeRemoteTrack, retuneAll, sendSignal, signaling.peerId],
  );

  const announceScreenStream = useCallback(
    (stream: MediaStream | null) => {
      for (const id of peerIdsRef.current) {
        if (id === signaling.peerId) continue;
        sendSignal(id, {
          screenShare: Boolean(stream),
          screenStreamId: stream?.id ?? null,
        });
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
        screenShare?: boolean;
        screenStreamId?: string | null;
      };

      if (msg.screenStreamId !== undefined || msg.screenShare !== undefined) {
        const set = remoteScreenStreamIds.current.get(from) ?? new Set<string>();
        if (msg.screenShare && msg.screenStreamId) {
          set.add(msg.screenStreamId);
          remoteScreenStreamIds.current.set(from, set);
          // Re-bucket any track already received on that stream
          const pc = pcs.current.get(from);
          if (pc) {
            for (const receiver of pc.getReceivers()) {
              const t = receiver.track;
              if (!t || t.kind !== "video") continue;
              // If currently on camera and peer just announced screen id, second video → screen
              const cam = remoteCamStreams.current.get(from);
              const camVideos = cam?.getVideoTracks() ?? [];
              if (camVideos.length > 1) {
                const extra = camVideos.find((v) => v.id !== camVideos[0]!.id);
                if (extra) placeRemoteTrack(from, extra, null, true);
              }
            }
          }
        } else if (msg.screenShare === false) {
          remoteScreenStreamIds.current.delete(from);
          remoteScreenStreams.current.delete(from);
          upsertRemote(from, { screen: null });
        }
        return;
      }

      const pc = ensurePc(from);

      try {
        if (msg.description) {
          const offerCollision =
            msg.description.type === "offer" &&
            (makingOffer.current.get(from) || pc.signalingState !== "stable");
          ignoreOffer.current.set(from, !politeFor.current.get(from) && Boolean(offerCollision));
          if (ignoreOffer.current.get(from)) return;

          await pc.setRemoteDescription(msg.description);
          if (msg.description.type === "offer") {
            await pc.setLocalDescription();
            sendSignal(from, { description: pc.localDescription });
          }
          void retuneAll();
        } else if (msg.candidate) {
          try {
            await pc.addIceCandidate(msg.candidate);
          } catch {
            // late / glare
          }
        }
      } catch {
        // negotiation race
      }
    });

    onPeerLeft((id) => removeRemote(id));
  }, [
    ensurePc,
    onPeerLeft,
    onSignal,
    placeRemoteTrack,
    removeRemote,
    retuneAll,
    sendSignal,
    upsertRemote,
  ]);

  useEffect(() => {
    if (!signaling.peerId) return;
    for (const id of signaling.peerIds) {
      if (id === signaling.peerId) continue;
      ensurePc(id);
    }
  }, [ensurePc, signaling.peerId, signaling.peerIds]);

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
              void tuneSender(sender, "camera", Boolean(localScreenRef.current), getActiveQuality());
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
        // @ts-expect-error Chromium hints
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
      });

      await applyCamConstraints(localCamRef.current?.getVideoTracks()[0], "sharing");
      localScreenRef.current = stream;
      setLocalScreen(stream);

      // Announce msid BEFORE tracks so remotes classify correctly
      announceScreenStream(stream);

      for (const [remoteId, pc] of pcs.current) {
        for (const track of stream.getTracks()) {
          if (!pc.getSenders().some((s) => s.track?.id === track.id)) {
            const sender = pc.addTrack(track, stream);
            if (track.kind === "video") {
              void tuneSender(sender, "screen", true, getActiveQuality());
            }
          }
        }
        await negotiate(remoteId, pc);
        sendSignal(remoteId, { screenShare: true, screenStreamId: stream.id });
      }
      await retuneAll();

      stream.getVideoTracks()[0]?.addEventListener("ended", () => {
        for (const [remoteId, pc] of pcs.current) {
          for (const sender of pc.getSenders()) {
            if (sender.track && stream.getTracks().includes(sender.track)) {
              pc.removeTrack(sender);
            }
          }
          sendSignal(remoteId, { screenShare: false, screenStreamId: null });
          void negotiate(remoteId, pc);
        }
        localScreenRef.current = null;
        setLocalScreen(null);
        announceScreenStream(null);
        void applyCamConstraints(localCamRef.current?.getVideoTracks()[0], "full");
        void retuneAll();
      });
      return stream;
    } catch {
      setMediaError("Screen share was cancelled or blocked.");
      return null;
    }
  }, [announceScreenStream, negotiate, retuneAll, sendSignal]);

  const stopScreen = useCallback(() => {
    const stream = localScreenRef.current;
    if (!stream) return;
    for (const [remoteId, pc] of pcs.current) {
      for (const sender of pc.getSenders()) {
        if (sender.track && stream.getTracks().includes(sender.track)) {
          pc.removeTrack(sender);
        }
      }
      sendSignal(remoteId, { screenShare: false, screenStreamId: null });
      void negotiate(remoteId, pc);
    }
    stream.getTracks().forEach((t) => t.stop());
    localScreenRef.current = null;
    setLocalScreen(null);
    announceScreenStream(null);
    void applyCamConstraints(localCamRef.current?.getVideoTracks()[0], "full");
    void retuneAll();
  }, [announceScreenStream, negotiate, retuneAll, sendSignal]);

  useEffect(() => {
    setActiveQuality(quality);
    void applyCamConstraints(
      localCamRef.current?.getVideoTracks()[0],
      localScreenRef.current ? "sharing" : "full",
    );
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
