"use client";

import { getProfile, type ArenaQuality } from "@/components/leetcode-arena/rtc-config";
import { useCallback, useEffect, useRef, useState } from "react";

export type RecordPlayer = {
  name: string;
  /** Shared desktop / LeetCode window — fills the pane */
  screen: MediaStream | null;
  /** Webcam — corner of that player's pane */
  camera: MediaStream | null;
  mirrorCam?: boolean;
};

function makeVideo(stream: MediaStream | null) {
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.autoplay = true;
  if (stream) video.srcObject = stream;
  return video;
}

function drawContain(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.fillStyle = "#000";
  ctx.fillRect(x, y, w, h);
  if (!video.videoWidth) return;
  const scale = Math.min(w / video.videoWidth, h / video.videoHeight);
  const dw = video.videoWidth * scale;
  const dh = video.videoHeight * scale;
  ctx.drawImage(video, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  x: number,
  y: number,
  w: number,
  h: number,
  mirror?: boolean,
) {
  if (!video.videoWidth) {
    ctx.fillStyle = "#0a1a10";
    ctx.fillRect(x, y, w, h);
    return;
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  if (mirror) {
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
    const scale = Math.max(w / video.videoWidth, h / video.videoHeight);
    const dw = video.videoWidth * scale;
    const dh = video.videoHeight * scale;
    ctx.drawImage(video, (w - dw) / 2, (h - dh) / 2, dw, dh);
  } else {
    const scale = Math.max(w / video.videoWidth, h / video.videoHeight);
    const dw = video.videoWidth * scale;
    const dh = video.videoHeight * scale;
    ctx.drawImage(video, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }
  ctx.restore();
}

function drawNameTag(ctx: CanvasRenderingContext2D, name: string, x: number, y: number) {
  ctx.font = "700 22px ui-sans-serif, system-ui, sans-serif";
  const padX = 12;
  const padY = 8;
  const tw = ctx.measureText(name).width;
  ctx.fillStyle = "rgba(1,5,3,0.72)";
  ctx.fillRect(x, y, tw + padX * 2, 36);
  ctx.strokeStyle = "rgba(57,255,120,0.55)";
  ctx.strokeRect(x + 0.5, y + 0.5, tw + padX * 2 - 1, 35);
  ctx.fillStyle = "#39ff78";
  ctx.fillText(name, x + padX, y + 25);
}

/**
 * Side-by-side YouTube layout:
 * each half = that player's screen (full) + their cam in that half's bottom corner + name.
 */
export function useArenaRecorder(quality: ArenaQuality) {
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const startedAt = useRef(0);

  const downloadRecording = useCallback((blob: Blob) => {
    if (!blob.size) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    a.href = url;
    a.download = `doom-arena-${stamp}.webm`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const finalizeRecorder = useCallback(
    async (opts?: { download?: boolean }): Promise<Blob | null> => {
      const rec = recorderRef.current;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;

      if (!rec || rec.state === "inactive") {
        setRecording(false);
        return null;
      }

      const blob = await new Promise<Blob | null>((resolve) => {
        rec.onstop = () => {
          resolve(new Blob(chunksRef.current, { type: rec.mimeType || "video/webm" }));
          chunksRef.current = [];
        };
        try {
          rec.stop();
        } catch {
          resolve(null);
        }
      });

      recorderRef.current = null;
      setRecording(false);

      if (blob && blob.size > 0 && opts?.download !== false) {
        downloadRecording(blob);
      }
      return blob;
    },
    [downloadRecording],
  );

  const stop = useCallback(() => finalizeRecorder({ download: true }), [finalizeRecorder]);

  const start = useCallback(
    async (opts: { players: RecordPlayer[]; mic?: MediaStream | null }) => {
      setError(null);
      const players = opts.players.slice(0, 2);
      while (players.length < 2) {
        players.push({ name: "Waiting…", screen: null, camera: null });
      }
      if (!players.some((p) => p.screen || p.camera)) {
        setError("Need camera or screen share before recording.");
        return false;
      }

      const profile = getProfile(quality);
      const W = 1920;
      const H = 1080;
      const gap = 6;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setError("Canvas unsupported in this browser.");
        return false;
      }

      const panes = players.map((p) => ({
        name: p.name,
        screenVideo: makeVideo(p.screen),
        camVideo: makeVideo(p.camera),
        hasScreen: Boolean(p.screen),
        hasCam: Boolean(p.camera),
        mirrorCam: Boolean(p.mirrorCam),
      }));

      await Promise.all(
        panes.flatMap((p) => [
          p.hasScreen ? p.screenVideo.play().catch(() => undefined) : Promise.resolve(),
          p.hasCam ? p.camVideo.play().catch(() => undefined) : Promise.resolve(),
        ]),
      );

      const draw = () => {
        ctx.fillStyle = "#010503";
        ctx.fillRect(0, 0, W, H);

        const paneW = (W - gap) / 2;
        panes.forEach((p, i) => {
          const x = i * (paneW + gap);
          // Main: that player's screen (or cam fallback if not sharing)
          if (p.hasScreen && p.screenVideo.videoWidth) {
            drawContain(ctx, p.screenVideo, x, 0, paneW, H);
          } else if (p.hasCam && p.camVideo.videoWidth) {
            drawCover(ctx, p.camVideo, x, 0, paneW, H, p.mirrorCam);
          } else {
            ctx.fillStyle = "#0a1a10";
            ctx.fillRect(x, 0, paneW, H);
            ctx.fillStyle = "rgba(57,255,120,0.45)";
            ctx.font = "600 20px ui-sans-serif, system-ui";
            const msg = p.hasScreen ? "Starting share…" : "Not sharing yet";
            const tw = ctx.measureText(msg).width;
            ctx.fillText(msg, x + (paneW - tw) / 2, H / 2);
          }

          // Corner cam — bottom of THIS player's half (bird view)
          if (p.hasCam && p.camVideo.videoWidth) {
            const pipW = Math.round(paneW * 0.28);
            const pipH = Math.round(pipW * (3 / 4));
            const pad = 18;
            const pipX = i === 0 ? x + pad : x + paneW - pad - pipW;
            const pipY = H - pad - pipH;
            ctx.fillStyle = "rgba(57,255,120,0.55)";
            ctx.fillRect(pipX - 3, pipY - 3, pipW + 6, pipH + 6);
            ctx.fillStyle = "#010503";
            ctx.fillRect(pipX, pipY, pipW, pipH);
            drawCover(ctx, p.camVideo, pipX, pipY, pipW, pipH, p.mirrorCam);
          }

          drawNameTag(ctx, p.name, x + 16, 16);
        });

        // Center divider
        ctx.fillStyle = "rgba(57,255,120,0.4)";
        ctx.fillRect(paneW, 0, gap, H);

        rafRef.current = requestAnimationFrame(draw);
      };
      draw();

      const fps = quality === "yt" ? 30 : 24;
      const canvasStream = canvas.captureStream(fps);
      const mixed = new MediaStream(canvasStream.getVideoTracks());

      const mic =
        opts.mic ||
        (await navigator.mediaDevices
          .getUserMedia({
            audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
            video: false,
          })
          .catch(() => null));
      mic?.getAudioTracks().forEach((t) => mixed.addTrack(t));

      const mime =
        ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find((m) =>
          MediaRecorder.isTypeSupported(m),
        ) || "";
      chunksRef.current = [];

      try {
        const rec = new MediaRecorder(mixed, {
          mimeType: mime || undefined,
          videoBitsPerSecond: profile.recordBitsPerSecond,
          audioBitsPerSecond: 192_000,
        });
        rec.ondataavailable = (ev) => {
          if (ev.data.size) chunksRef.current.push(ev.data);
        };
        rec.start(1000);
        recorderRef.current = rec;
        setRecording(true);
        startedAt.current = Date.now();
        setElapsed(0);
        timerRef.current = window.setInterval(() => {
          setElapsed(Math.floor((Date.now() - startedAt.current) / 1000));
        }, 500);
        return true;
      } catch (err) {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        setError(err instanceof Error ? err.message : "Could not start recorder.");
        return false;
      }
    },
    [quality],
  );

  useEffect(() => {
    return () => {
      void finalizeRecorder({ download: true });
    };
  }, [finalizeRecorder]);

  return { recording, elapsed, error, start, stop };
}
