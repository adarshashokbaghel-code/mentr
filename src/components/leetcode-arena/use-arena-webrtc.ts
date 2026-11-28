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

type PeerPc = {
  pc: RTCPeerConnection;
  /** First video transceiver = camera, second = screen */
  camSender: RTCRtpSender;
  screenSender: RTCRtpSender;
  audioSender: RTCRtpSender;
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
 * Mesh WebRTC with dedicated cam + screen video transceivers so screen share
 * always renegotiates onto a known second video m-line (fixes black remote screens).
 */
export function useArenaWebRtc(signaling: Signaling & { quality?: ArenaQuality }) {
  const quality = signaling.quality ?? "live";
  const [localCamera, setLocalCamera] = useState<MediaStream | null>(null);
  const [localScreen, setLocalScreen] = useState<MediaStream | null>(null);
  const [remotes, setRemotes] = useState<RemoteMedia[]>([]);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const peers = useRef(new Map<string, PeerPc>());
  const makingOffer = useRef(new Map<string, boolean>());
  const ignoreOffer = useRef(new Map<string, boolean>());
  const politeFor = useRef(new Map<string, boolean>());
  const localCamRef = useRef<MediaStream | null>(null);
  const localScreenRef = useRef<MediaStream | null>(null);
  const remoteCamStreams = useRef(new Map<string, MediaStream>());
  const remoteScreenStreams = useRef(new Map<string, MediaStream>());
  /** peerId → mid of their screen transceiver (signaled) */
  const remoteScreenMids = useRef(new Map<string, string>());
  const sendSignal = signaling.sendSignal;
  const peerIdsRef = useRef(signaling.peerIds);
  peerIdsRef.current = signaling.peerIds;

  const retuneAll = useCallback(async () => {
    const sharing = Boolean(localScreenRef.current);
    const q = getActiveQuality();
    const screenIds = new Set(
      localScreenRef.current?.getVideoTracks().map((t) => t.id) ?? [],
    );
    for (const { pc } of peers.current.values()) {
      await applySenderTuning(pc, screenIds, sharing, q);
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
    const entry = peers.current.get(peerId);
    if (entry) {
      entry.pc.close();
      peers.current.delete(peerId);
    }
    makingOffer.current.delete(peerId);
    ignoreOffer.current.delete(peerId);
    politeFor.current.delete(peerId);
    remoteCamStreams.current.delete(peerId);
    remoteScreenStreams.current.delete(peerId);
    remoteScreenMids.current.delete(peerId);
  }, []);

  const bindLocalToPeer = useCallback(async (entry: PeerPc) => {
    const cam = localCamRef.current?.getVideoTracks()[0] ?? null;
    const mic = localCamRef.current?.getAudioTracks()[0] ?? null;
    const screen = localScreenRef.current?.getVideoTracks()[0] ?? null;
    try {
      await entry.camSender.replaceTrack(cam);
      await entry.audioSender.replaceTrack(mic);
      await entry.screenSender.replaceTrack(screen);
      if (cam) void tuneSender(entry.camSender, "camera", Boolean(screen), getActiveQuality());
      if (screen) void tuneSender(entry.screenSender, "screen", true, getActiveQuality());
    } catch {
      // ignore replace races
    }
  }, []);

  const announceScreenMid = useCallback(() => {
    for (const [remoteId, entry] of peers.current) {
      if (remoteId === signaling.peerId) continue;
      const mid = entry.screenSender.transport ? entry.pc.getTransceivers().find((t) => t.sender === entry.screenSender)?.mid : null;
      const t = entry.pc.getTransceivers().find((x) => x.sender === entry.screenSender);
      sendSignal(remoteId, {
        screenShare: Boolean(localScreenRef.current),
        screenMid: t?.mid ?? null,
      });
    }
  }, [sendSignal, signaling.peerId]);

  const placeRemoteTrack = useCallback(
    (remoteId: string, track: MediaStreamTrack, asScreen: boolean) => {
      const pcEntry = peers.current.get(remoteId);
      if (pcEntry) {
        for (const receiver of pcEntry.pc.getReceivers()) {
          if (receiver.track?.id === track.id) tuneReceiver(receiver, getActiveQuality());
        }
      }

      track.enabled = true;

      if (track.kind === "audio") {
        let cam = remoteCamStreams.current.get(remoteId);
        if (!cam) {
          cam = new MediaStream();
          remoteCamStreams.current.set(remoteId, cam);
        }
        if (!cam.getTracks().some((t) => t.id === track.id)) cam.addTrack(track);
        upsertRemote(remoteId, { camera: new MediaStream(cam.getTracks()) });
        return;
      }

      if (asScreen) {
        let screen = remoteScreenStreams.current.get(remoteId);
        if (!screen) {
          screen = new MediaStream();
          remoteScreenStreams.current.set(remoteId, screen);
        }
        // Replace prior screen video tracks
        for (const t of [...screen.getVideoTracks()]) {
          screen.removeTrack(t);
        }
        screen.addTrack(track);
        // Pull out of camera bucket if it landed there
        const cam = remoteCamStreams.current.get(remoteId);
        if (cam) {
          for (const t of [...cam.getVideoTracks()]) {
            if (t.id === track.id) cam.removeTrack(t);
          }
          upsertRemote(remoteId, {
            camera: cam.getTracks().length ? new MediaStream(cam.getTracks()) : null,
            screen: new MediaStream(screen.getTracks()),
          });
        } else {
          upsertRemote(remoteId, { screen: new MediaStream(screen.getTracks()) });
        }
        track.onended = () => {
          const s = remoteScreenStreams.current.get(remoteId);
          s?.getTracks().forEach((t) => {
            if (t.id === track.id) s.removeTrack(t);
          });
          const left = s?.getTracks() ?? [];
          upsertRemote(remoteId, { screen: left.length ? new MediaStream(left) : null });
        };
        return;
      }

      let cam = remoteCamStreams.current.get(remoteId);
      if (!cam) {
        cam = new MediaStream();
        remoteCamStreams.current.set(remoteId, cam);
      }
      for (const t of [...cam.getVideoTracks()]) {
        if (t.id !== track.id) cam.removeTrack(t);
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
      const existing = peers.current.get(remoteId);
      if (existing) return existing.pc;

      const pc = new RTCPeerConnection(getArenaRtcConfig());
      politeFor.current.set(remoteId, (signaling.peerId || "") < remoteId);

      // Dedicated m-lines: audio, camera video, screen video
      const audioTr = pc.addTransceiver("audio", { direction: "sendrecv" });
      const camTr = pc.addTransceiver("video", { direction: "sendrecv" });
      const screenTr = pc.addTransceiver("video", { direction: "sendrecv" });

      const entry: PeerPc = {
        pc,
        camSender: camTr.sender,
        screenSender: screenTr.sender,
        audioSender: audioTr.sender,
      };
      peers.current.set(remoteId, entry);

      pc.onicecandidate = (ev) => {
        if (ev.candidate) sendSignal(remoteId, { candidate: ev.candidate });
      };

      pc.onnegotiationneeded = async () => {
        try {
          makingOffer.current.set(remoteId, true);
          await pc.setLocalDescription();
          sendSignal(remoteId, { description: pc.localDescription });
          // After SDP, mids exist — tell peer which mid is screen
          const mid = screenTr.mid;
          if (mid) {
            sendSignal(remoteId, {
              screenShare: Boolean(localScreenRef.current),
              screenMid: mid,
            });
          }
        } catch {
          // glare
        } finally {
          makingOffer.current.set(remoteId, false);
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "connected") {
          void retuneAll();
          announceScreenMid();
        }
      };

      pc.ontrack = (ev) => {
        const track = ev.track;
        const mid = ev.transceiver?.mid ?? null;
        const knownScreenMid = remoteScreenMids.current.get(remoteId);
        const videoTrs = pc
          .getTransceivers()
          .filter((t) => t.receiver.track?.kind === "video" || t.mid === camTr.mid || t.mid === screenTr.mid);

        // Prefer signaled mid; else second video transceiver = screen
        let asScreen = false;
        if (track.kind === "video") {
          if (knownScreenMid && mid === knownScreenMid) asScreen = true;
          else if (ev.transceiver === screenTr) asScreen = true;
          else if (
            mid &&
            videoTrs.length >= 2 &&
            videoTrs[1]?.mid === mid
          ) {
            asScreen = true;
          } else if (
            // Fallback: already have a camera video → this is screen
            Boolean(remoteCamStreams.current.get(remoteId)?.getVideoTracks().length) &&
            track.contentHint === "detail"
          ) {
            asScreen = true;
          }
        }

        placeRemoteTrack(remoteId, track, asScreen);
        if (ev.receiver) tuneReceiver(ev.receiver, getActiveQuality());
      };

      void bindLocalToPeer(entry);
      return pc;
    },
    [announceScreenMid, bindLocalToPeer, placeRemoteTrack, retuneAll, sendSignal, signaling.peerId],
  );

  const onSignal = signaling.onSignal;
  const onPeerLeft = signaling.onPeerLeft;

  useEffect(() => {
    onSignal(async (from, data) => {
      const msg = data as {
        description?: RTCSessionDescriptionInit;
        candidate?: RTCIceCandidateInit;
        screenShare?: boolean;
        screenMid?: string | null;
      };

      if (msg.screenMid !== undefined || msg.screenShare !== undefined) {
        if (msg.screenMid) remoteScreenMids.current.set(from, msg.screenMid);
        if (msg.screenShare === false) {
          remoteScreenMids.current.delete(from);
          remoteScreenStreams.current.delete(from);
          upsertRemote(from, { screen: null });
        } else if (msg.screenMid && msg.screenShare) {
          // Reclassify any track already on that transceiver
          const entry = peers.current.get(from);
          if (entry) {
            for (const t of entry.pc.getTransceivers()) {
              if (t.mid === msg.screenMid && t.receiver.track) {
                placeRemoteTrack(from, t.receiver.track, true);
              }
            }
          }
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
            const entry = peers.current.get(from);
            const mid = entry
              ? entry.pc.getTransceivers().find((t) => t.sender === entry.screenSender)?.mid
              : null;
            if (mid) {
              sendSignal(from, {
                screenShare: Boolean(localScreenRef.current),
                screenMid: mid,
              });
            }
          }
          void retuneAll();
        } else if (msg.candidate) {
          try {
            await pc.addIceCandidate(msg.candidate);
          } catch {
            if (!ignoreOffer.current.get(from)) {
              // ignore late candidates
            }
          }
        }
      } catch {
        // negotiation race
      }
    });

    onPeerLeft((id) => removeRemote(id));
  }, [ensurePc, onPeerLeft, onSignal, placeRemoteTrack, removeRemote, retuneAll, sendSignal, upsertRemote]);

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
      for (const entry of peers.current.values()) {
        await bindLocalToPeer(entry);
      }
      await retuneAll();
      return stream;
    } catch {
      setMediaError("Camera/mic permission denied. Allow access to join with video.");
      return null;
    }
  }, [bindLocalToPeer, retuneAll]);

  const stopCamera = useCallback(() => {
    localCamRef.current?.getTracks().forEach((t) => t.stop());
    localCamRef.current = null;
    setLocalCamera(null);
    for (const entry of peers.current.values()) {
      void entry.camSender.replaceTrack(null);
      void entry.audioSender.replaceTrack(null);
    }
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
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        try {
          videoTrack.contentHint = "detail";
        } catch {
          // ignore
        }
      }

      await applyCamConstraints(localCamRef.current?.getVideoTracks()[0], "sharing");
      localScreenRef.current = stream;
      setLocalScreen(stream);

      for (const [remoteId, entry] of peers.current) {
        await entry.screenSender.replaceTrack(videoTrack ?? null);
        if (videoTrack) void tuneSender(entry.screenSender, "screen", true, getActiveQuality());
        // Kick negotiation so remote gets the screen m-line track
        try {
          makingOffer.current.set(remoteId, true);
          await entry.pc.setLocalDescription();
          sendSignal(remoteId, { description: entry.pc.localDescription });
          const mid = entry.pc.getTransceivers().find((t) => t.sender === entry.screenSender)?.mid;
          sendSignal(remoteId, { screenShare: true, screenMid: mid ?? null });
        } catch {
          // ignore
        } finally {
          makingOffer.current.set(remoteId, false);
        }
      }
      await retuneAll();

      videoTrack?.addEventListener("ended", () => {
        localScreenRef.current = null;
        setLocalScreen(null);
        for (const [remoteId, entry] of peers.current) {
          void entry.screenSender.replaceTrack(null);
          sendSignal(remoteId, { screenShare: false, screenMid: null });
        }
        void applyCamConstraints(localCamRef.current?.getVideoTracks()[0], "full");
        void retuneAll();
      });
      return stream;
    } catch {
      setMediaError("Screen share was cancelled or blocked.");
      return null;
    }
  }, [retuneAll, sendSignal]);

  const stopScreen = useCallback(() => {
    const stream = localScreenRef.current;
    if (!stream) return;
    for (const [remoteId, entry] of peers.current) {
      void entry.screenSender.replaceTrack(null);
      sendSignal(remoteId, { screenShare: false, screenMid: null });
    }
    stream.getTracks().forEach((t) => t.stop());
    localScreenRef.current = null;
    setLocalScreen(null);
    void applyCamConstraints(localCamRef.current?.getVideoTracks()[0], "full");
    void retuneAll();
  }, [retuneAll, sendSignal]);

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
      for (const { pc } of peers.current.values()) pc.close();
      peers.current.clear();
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
