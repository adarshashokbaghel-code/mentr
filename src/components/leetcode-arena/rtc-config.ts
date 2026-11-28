/**
 * ICE + encoding knobs for Meet-like smoothness.
 * Free public TURN (openrelay) is often the lag bottleneck — prefer host/srflx,
 * and set NEXT_PUBLIC_TURN_* to your own Metered/Twilio/Cloudflare credentials.
 */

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
    // Last-resort public relay (slow when congested). Prefer configuring your own TURN.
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
    iceCandidatePoolSize: 4,
    bundlePolicy: "max-bundle",
    rtcpMuxPolicy: "require",
    iceTransportPolicy: "all",
  };
}

export const CAM_BITRATE = 450_000; // ~450 kbps — enough for strip cams
export const CAM_BITRATE_WHILE_SHARING = 180_000;
export const SCREEN_BITRATE = 2_500_000; // ~2.5 Mbps Meet-ish screen
export const SCREEN_MAX_FRAMERATE = 20;
export const CAM_MAX_FRAMERATE = 24;

export async function preferVideoCodecs(pc: RTCPeerConnection) {
  try {
    const caps = RTCRtpSender.getCapabilities?.("video");
    if (!caps?.codecs?.length) return;
    // Prefer HW-friendly H264, then VP8 (lower latency than VP9/AV1 for cam)
    const rank = (mime: string) => {
      const m = mime.toLowerCase();
      if (m.includes("h264")) return 0;
      if (m.includes("vp8")) return 1;
      if (m.includes("vp9")) return 2;
      if (m.includes("av1")) return 3;
      return 9;
    };
    const sorted = [...caps.codecs].sort(
      (a, b) => rank(a.mimeType) - rank(b.mimeType),
    );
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
) {
  if (!sender.track || sender.track.kind !== "video") return;
  try {
    const params = sender.getParameters();
    if (!params.encodings?.length) {
      params.encodings = [{}];
    }
    const enc = params.encodings[0]!;
    if (kind === "screen") {
      enc.maxBitrate = SCREEN_BITRATE;
      enc.maxFramerate = SCREEN_MAX_FRAMERATE;
      enc.scaleResolutionDownBy = 1;
      params.degradationPreference = "maintain-resolution";
    } else {
      enc.maxBitrate = sharingScreen ? CAM_BITRATE_WHILE_SHARING : CAM_BITRATE;
      enc.maxFramerate = sharingScreen ? 15 : CAM_MAX_FRAMERATE;
      enc.scaleResolutionDownBy = sharingScreen ? 2 : 1;
      params.degradationPreference = "maintain-framerate";
    }
    await sender.setParameters(params);
  } catch {
    // Some browsers reject mid-flight param changes
  }
}

export function tuneReceiver(receiver: RTCRtpReceiver) {
  try {
    // Minimize playout delay for interactive feel
    const r = receiver as RTCRtpReceiver & {
      playoutDelayHint?: number;
      jitterBufferTarget?: number;
    };
    r.playoutDelayHint = 0;
    if (typeof r.jitterBufferTarget === "number") r.jitterBufferTarget = 50;
  } catch {
    // ignore
  }
}

export async function applySenderTuning(
  pc: RTCPeerConnection,
  screenTrackIds: Set<string>,
  sharingScreen: boolean,
) {
  await preferVideoCodecs(pc);
  for (const sender of pc.getSenders()) {
    const track = sender.track;
    if (!track || track.kind !== "video") continue;
    const kind =
      screenTrackIds.has(track.id) || track.contentHint === "detail"
        ? "screen"
        : "camera";
    await tuneSender(sender, kind, sharingScreen);
  }
  for (const receiver of pc.getReceivers()) {
    if (receiver.track?.kind === "video") tuneReceiver(receiver);
  }
}
