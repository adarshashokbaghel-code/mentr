/**
 * ICE + encoding knobs.
 * `live` = smooth calls. `yt` = max fidelity for recording / YouTube uploads
 * (still needs local MediaRecorder or OBS — WebRTC alone is not archival).
 */

export type ArenaQuality = "live" | "yt";

export type QualityProfile = {
  camIdeal: { width: number; height: number; frameRate: number };
  camMax: { width: number; height: number; frameRate: number };
  screenIdeal: { width: number; height: number; frameRate: number };
  screenMax: { width: number; height: number; frameRate: number };
  camBitrate: number;
  camBitrateWhileSharing: number;
  screenBitrate: number;
  camScaleWhileSharing: number;
  recordBitsPerSecond: number;
};

export const QUALITY_PROFILES: Record<ArenaQuality, QualityProfile> = {
  live: {
    camIdeal: { width: 640, height: 360, frameRate: 24 },
    camMax: { width: 960, height: 540, frameRate: 30 },
    screenIdeal: { width: 1280, height: 720, frameRate: 15 },
    screenMax: { width: 1920, height: 1080, frameRate: 20 },
    camBitrate: 450_000,
    camBitrateWhileSharing: 180_000,
    screenBitrate: 2_500_000,
    camScaleWhileSharing: 2,
    recordBitsPerSecond: 6_000_000,
  },
  yt: {
    // YouTube-ish capture targets — needs strong Wi‑Fi + private TURN
    camIdeal: { width: 1280, height: 720, frameRate: 30 },
    camMax: { width: 1920, height: 1080, frameRate: 30 },
    screenIdeal: { width: 1920, height: 1080, frameRate: 30 },
    screenMax: { width: 1920, height: 1080, frameRate: 30 },
    camBitrate: 2_500_000,
    camBitrateWhileSharing: 1_200_000,
    screenBitrate: 8_000_000,
    camScaleWhileSharing: 1,
    recordBitsPerSecond: 12_000_000,
  },
};

let activeQuality: ArenaQuality = "live";

export function getActiveQuality(): ArenaQuality {
  return activeQuality;
}

export function setActiveQuality(q: ArenaQuality) {
  activeQuality = q;
}

export function getProfile(q: ArenaQuality = activeQuality): QualityProfile {
  return QUALITY_PROFILES[q];
}

function buildIceServers(): RTCIceServer[] {
  const servers: RTCIceServer[] = [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun2.l.google.com:19302" },
    { urls: "stun:stun3.l.google.com:19302" },
    { urls: "stun:stun.cloudflare.com:3478" },
  ];

  const turnUrl = process.env.NEXT_PUBLIC_TURN_URL?.trim();
  const turnUser = process.env.NEXT_PUBLIC_TURN_USERNAME?.trim();
  const turnPass = process.env.NEXT_PUBLIC_TURN_CREDENTIAL?.trim();

  if (turnUrl && turnUser && turnPass) {
    servers.push({
      urls: turnUrl.includes(",")
        ? turnUrl.split(",").map((u) => u.trim()).filter(Boolean)
        : turnUrl,
      username: turnUser,
      credential: turnPass,
    });
  } else {
    servers.push(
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
    );
  }

  return servers;
}

export function getArenaRtcConfig(): RTCConfiguration {
  return {
    iceServers: buildIceServers(),
    iceCandidatePoolSize: 8,
    bundlePolicy: "max-bundle",
    rtcpMuxPolicy: "require",
    iceTransportPolicy: "all",
  };
}

export async function preferVideoCodecs(pc: RTCPeerConnection, forRecord = false) {
  try {
    const caps = RTCRtpSender.getCapabilities?.("video");
    if (!caps?.codecs?.length) return;
    const rank = (mime: string) => {
      const m = mime.toLowerCase();
      // YT/record: prefer VP9 then H264. Live: H264 then VP8 (lower latency).
      if (forRecord) {
        if (m.includes("vp9")) return 0;
        if (m.includes("h264")) return 1;
        if (m.includes("av1")) return 2;
        if (m.includes("vp8")) return 3;
        return 9;
      }
      if (m.includes("h264")) return 0;
      if (m.includes("vp8")) return 1;
      if (m.includes("vp9")) return 2;
      if (m.includes("av1")) return 3;
      return 9;
    };
    const sorted = [...caps.codecs].sort((a, b) => rank(a.mimeType) - rank(b.mimeType));
    for (const t of pc.getTransceivers()) {
      if (t.sender.track?.kind === "video" || t.receiver.track?.kind === "video") {
        t.setCodecPreferences?.(sorted);
      }
    }
  } catch {
    // ignore
  }
}

export async function tuneSender(
  sender: RTCRtpSender,
  kind: "camera" | "screen",
  sharingScreen: boolean,
  quality: ArenaQuality = activeQuality,
) {
  if (!sender.track || sender.track.kind !== "video") return;
  const profile = getProfile(quality);
  try {
    const params = sender.getParameters();
    if (!params.encodings?.length) params.encodings = [{}];
    const enc = params.encodings[0]!;
    if (kind === "screen") {
      enc.maxBitrate = profile.screenBitrate;
      enc.maxFramerate = profile.screenIdeal.frameRate;
      enc.scaleResolutionDownBy = 1;
      params.degradationPreference = "maintain-resolution";
    } else {
      enc.maxBitrate = sharingScreen ? profile.camBitrateWhileSharing : profile.camBitrate;
      enc.maxFramerate = sharingScreen
        ? Math.min(24, profile.camIdeal.frameRate)
        : profile.camIdeal.frameRate;
      enc.scaleResolutionDownBy = sharingScreen ? profile.camScaleWhileSharing : 1;
      params.degradationPreference =
        quality === "yt" ? "maintain-resolution" : "maintain-framerate";
    }
    await sender.setParameters(params);
  } catch {
    // ignore
  }
}

export function tuneReceiver(receiver: RTCRtpReceiver, quality: ArenaQuality = activeQuality) {
  try {
    const r = receiver as RTCRtpReceiver & {
      playoutDelayHint?: number;
      jitterBufferTarget?: number;
    };
    // Live: low delay. YT: allow a bit more buffer for smoother frames.
    r.playoutDelayHint = quality === "yt" ? 0.05 : 0;
    if (typeof r.jitterBufferTarget === "number") {
      r.jitterBufferTarget = quality === "yt" ? 120 : 50;
    }
  } catch {
    // ignore
  }
}

export async function applySenderTuning(
  pc: RTCPeerConnection,
  screenTrackIds: Set<string>,
  sharingScreen: boolean,
  quality: ArenaQuality = activeQuality,
) {
  await preferVideoCodecs(pc, quality === "yt");
  for (const sender of pc.getSenders()) {
    const track = sender.track;
    if (!track || track.kind !== "video") continue;
    const kind =
      screenTrackIds.has(track.id) || track.contentHint === "detail" ? "screen" : "camera";
    await tuneSender(sender, kind, sharingScreen, quality);
  }
  for (const receiver of pc.getReceivers()) {
    if (receiver.track?.kind === "video") tuneReceiver(receiver, quality);
  }
}
