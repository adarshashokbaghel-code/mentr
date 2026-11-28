"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Public STUN + free Open Relay TURN — works behind most NATs on Vercel deploys. */
const ICE: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    {
      urls: "turn:openrelay.metered.ca:80",
      username: "openrelayproject",
      credential: "openrelayproject",
    },
    {
      urls: "turn:openrelay.metered.ca:443",
      username: "openrelayproject",
      credential: "openrelayproject",
    },
    {
      urls: "turn:openrelay.metered.ca:443?transport=tcp",
      username: "openrelayproject",
      credential: "openrelayproject",
    },
  ],
};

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
  // Webcam usually has facingMode; screen share usually does not and is wide
  if (!settings?.facingMode && settings?.width && settings?.height) {
    const ratio = settings.width / Math.max(1, settings.height);
    if (settings.width >= 1280 && ratio >= 1.3) return true;
  }
  return false;
}

export function useArenaWebRtc(signaling: Signaling) {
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
  /** Remote peer → set of known screen track ids (signaled + inferred). */
  const screenTrackIds = useRef(new Map<string, Set<string>>());
  /** Per-peer assembled streams so we never replace cam with screen. */
  const remoteCamStreams = useRef(new Map<string, MediaStream>());
  const remoteScreenStreams = useRef(new Map<string, MediaStream>());
  const sendSignal = signaling.sendSignal;
  const peerIdsRef = useRef(signaling.peerIds);
  peerIdsRef.current = signaling.peerIds;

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

  const attachLocalTracks = useCallback((pc: RTCPeerConnection) => {
    const cam = localCamRef.current;
    if (cam) {
      for (const track of cam.getTracks()) {
        if (!pc.getSenders().some((s) => s.track?.id === track.id)) {
          pc.addTrack(track, cam);
        }
      }
    }
    const screen = localScreenRef.current;
    if (screen) {
      for (const track of screen.getTracks()) {
        if (!pc.getSenders().some((s) => s.track?.id === track.id)) {
          pc.addTrack(track, screen);
        }
      }
    }
  }, []);

  const placeRemoteTrack = useCallback(
    (remoteId: string, track: MediaStreamTrack, forceScreen?: boolean) => {
      const known = screenTrackIds.current.get(remoteId) ?? new Set<string>();
      const asScreen =
        forceScreen ||
        known.has(track.id) ||
        trackLooksLikeScreen(track) ||
        // Second inbound video from a peer is almost always screen share
        (track.kind === "video" &&
          Boolean(remoteCamStreams.current.get(remoteId)?.getVideoTracks().length) &&
          !remoteScreenStreams.current.get(remoteId)?.getVideoTracks().some((t) => t.id === track.id));

      if (track.kind === "video" && asScreen) {
        known.add(track.id);
        screenTrackIds.current.set(remoteId, known);
        let screen = remoteScreenStreams.current.get(remoteId);
        if (!screen) {
          screen = new MediaStream();
          remoteScreenStreams.current.set(remoteId, screen);
        }
        if (!screen.getTracks().some((t) => t.id === track.id)) screen.addTrack(track);
        // Ensure this track is not also sitting on the camera stream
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
      pc = new RTCPeerConnection(ICE);
      pcs.current.set(remoteId, pc);
      politeFor.current.set(remoteId, (signaling.peerId || "") < remoteId);

      pc.onicecandidate = (ev) => {
        if (ev.candidate) sendSignal(remoteId, { candidate: ev.candidate });
      };

      pc.onnegotiationneeded = async () => {
        try {
          makingOffer.current.set(remoteId, true);
          await pc!.setLocalDescription();
          sendSignal(remoteId, { description: pc!.localDescription });
        } catch {
          // ignore glare
        } finally {
          makingOffer.current.set(remoteId, false);
        }
      };

      pc.ontrack = (ev) => {
        placeRemoteTrack(remoteId, ev.track);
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
        // Reclassify any already-received tracks that belong on screen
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
        } else if (msg.candidate) {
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
    // Re-announce screen track ids when peers change so late joiners classify correctly
    if (localScreenRef.current) announceScreenTracks(localScreenRef.current);
  }, [announceScreenTracks, ensurePc, signaling.peerId, signaling.peerIds]);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      localCamRef.current = stream;
      setLocalCamera(stream);
      setMediaError(null);
      for (const pc of pcs.current.values()) {
        for (const track of stream.getTracks()) {
          if (!pc.getSenders().some((s) => s.track?.id === track.id)) {
            pc.addTrack(track, stream);
          }
        }
      }
      return stream;
    } catch {
      setMediaError("Camera/mic permission denied. Allow access to join with video.");
      return null;
    }
  }, []);

  const stopCamera = useCallback(() => {
    localCamRef.current?.getTracks().forEach((t) => t.stop());
    localCamRef.current = null;
    setLocalCamera(null);
  }, []);

  const startScreen = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 15, max: 30 },
          displaySurface: "monitor",
        } as MediaTrackConstraints,
        audio: true,
        // @ts-expect-error — Chromium display-surface hints
        preferCurrentTab: false,
        selfBrowserSurface: "exclude",
        surfaceSwitching: "include",
        systemAudio: "include",
      });
      stream.getVideoTracks().forEach((t) => {
        try {
          t.contentHint = "detail";
        } catch {
          // ignore
        }
      });
      localScreenRef.current = stream;
      setLocalScreen(stream);
      for (const pc of pcs.current.values()) {
        for (const track of stream.getTracks()) {
          if (!pc.getSenders().some((s) => s.track?.id === track.id)) {
            pc.addTrack(track, stream);
          }
        }
      }
      announceScreenTracks(stream);
      stream.getVideoTracks()[0]?.addEventListener("ended", () => {
        localScreenRef.current = null;
        setLocalScreen(null);
        announceScreenTracks(null);
        for (const pc of pcs.current.values()) {
          for (const sender of pc.getSenders()) {
            if (sender.track && stream.getTracks().includes(sender.track)) {
              pc.removeTrack(sender);
            }
          }
        }
      });
      return stream;
    } catch {
      setMediaError("Screen share was cancelled or blocked.");
      return null;
    }
  }, [announceScreenTracks]);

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
    stream.getTracks().forEach((t) => t.stop());
    localScreenRef.current = null;
    setLocalScreen(null);
    announceScreenTracks(null);
  }, [announceScreenTracks]);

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
