"use client";

import { getProfile, type ArenaQuality } from "@/components/leetcode-arena/rtc-config";
import { useCallback, useEffect, useRef, useState } from "react";

export type RecordPane = {
  stream: MediaStream | null;
  label?: string;
  /** object-fit contain for screens; cover for cams used as main */
  fit?: "contain" | "cover";
};

export type RecordCam = {
  stream: MediaStream | null;
  label?: string;
  mirror?: boolean;
};

function makeVideo(stream: MediaStream | null) {
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.autoplay = true;
  if (stream) video.srcObject = stream;
  return video;
}

function drawFitted(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  x: number,
  y: number,
  w: number,
  h: number,
  fit: "contain" | "cover",
  mirror?: boolean,
) {
  if (!video.videoWidth) {
    ctx.fillStyle = "#0a1a10";
    ctx.fillRect(x, y, w, h);
    return;
  }
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (mirror) {
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
    x = 0;
    y = 0;
  }

  if (fit === "cover") {
    const scale = Math.max(w / vw, h / vh);
    const dw = vw * scale;
    const dh = vh * scale;
    ctx.drawImage(video, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  } else {
    const scale = Math.min(w / vw, h / vh);
    const dw = vw * scale;
    const dh = vh * scale;
    ctx.fillStyle = "#000";
    ctx.fillRect(mirror ? 0 : x, mirror ? 0 : y, w, h);
    ctx.drawImage(video, (mirror ? 0 : x) + (w - dw) / 2, (mirror ? 0 : y) + (h - dh) / 2, dw, dh);
  }
  ctx.restore();
}

function drawLabel(ctx: CanvasRenderingContext2D, text: string, x: number, y: number) {
  if (!text) return;
  ctx.font = "600 14px ui-sans-serif, system-ui, sans-serif";
  const padX = 8;
  const padY = 4;
  const tw = ctx.measureText(text).width;
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(x, y - 16 - padY, tw + padX * 2, 16 + padY * 2);
  ctx.fillStyle = "#e8ffef";
  ctx.fillText(text, x + padX, y - padY - 2);
}

/**
 * YouTube composite:
 * - Full frame: both sides side-by-side (screens / main views)
 * - Bottom-right bird's-eye strip of small cams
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

  const stop = useCallback(async () => {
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
        const type = rec.mimeType || "video/webm";
        resolve(new Blob(chunksRef.current, { type }));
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

    if (blob && blob.size > 0) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
      a.href = url;
      a.download = `doom-arena-${stamp}.webm`;
      a.click();
      URL.revokeObjectURL(url);
    }
    return blob;
  }, []);

  const start = useCallback(
    async (opts: {
      left: RecordPane;
      right: RecordPane;
      cameras: RecordCam[];
      mic?: MediaStream | null;
    }) => {
      setError(null);
      if (!opts.left.stream && !opts.right.stream && !opts.cameras.some((c) => c.stream)) {
        setError("Need at least one screen or camera to record.");
        return false;
      }

      const profile = getProfile(quality);
      const W = 1920;
      const H = 1080;
      const gap = 4;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setError("Canvas unsupported in this browser.");
        return false;
      }

      const leftVideo = makeVideo(opts.left.stream);
      const rightVideo = makeVideo(opts.right.stream);
      const camVideos = opts.cameras.map((c) => ({
        video: makeVideo(c.stream),
        label: c.label || "",
        mirror: Boolean(c.mirror),
        hasStream: Boolean(c.stream),
      }));

      await Promise.all([
        opts.left.stream ? leftVideo.play().catch(() => undefined) : Promise.resolve(),
        opts.right.stream ? rightVideo.play().catch(() => undefined) : Promise.resolve(),
        ...camVideos.map((c) =>
          c.hasStream ? c.video.play().catch(() => undefined) : Promise.resolve(),
        ),
      ]);

      const draw = () => {
        ctx.fillStyle = "#010503";
        ctx.fillRect(0, 0, W, H);

        // Side-by-side mains (full frame)
        const paneW = (W - gap) / 2;
        drawFitted(
          ctx,
          leftVideo,
          0,
          0,
          paneW,
          H,
          opts.left.fit || "contain",
        );
        drawFitted(
          ctx,
          rightVideo,
          paneW + gap,
          0,
          paneW,
          H,
          opts.right.fit || "contain",
        );

        // Center divider
        ctx.fillStyle = "rgba(57,255,120,0.35)";
        ctx.fillRect(paneW, 0, gap, H);

        drawLabel(ctx, opts.left.label || "You", 16, H - 12);
        drawLabel(ctx, opts.right.label || "Opponent", paneW + gap + 16, H - 12);

        // Bird's-eye cams — bottom-right stack
        const cams = camVideos.filter((c) => c.hasStream && c.video.videoWidth);
        if (cams.length > 0) {
          const pipW = Math.round(W * 0.16);
          const pipH = Math.round(pipW * (3 / 4));
          const pad = 20;
          const stackGap = 10;
          cams.forEach((c, i) => {
            const fromRight = cams.length - 1 - i;
            const x = W - pad - pipW;
            const y = H - pad - pipH - fromRight * (pipH + stackGap);
            // green rim
            ctx.fillStyle = "rgba(57,255,120,0.45)";
            ctx.fillRect(x - 2, y - 2, pipW + 4, pipH + 4);
            ctx.fillStyle = "#010503";
            ctx.fillRect(x, y, pipW, pipH);
            drawFitted(ctx, c.video, x, y, pipW, pipH, "cover", c.mirror);
            drawLabel(ctx, c.label, x + 6, y + pipH - 4);
          });
        }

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
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
            video: false,
          })
          .catch(() => null));
      mic?.getAudioTracks().forEach((t) => mixed.addTrack(t));

      const mimeCandidates = [
        "video/webm;codecs=vp9,opus",
        "video/webm;codecs=vp8,opus",
        "video/webm",
      ];
      const mime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";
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
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (timerRef.current) window.clearInterval(timerRef.current);
      try {
        if (recorderRef.current && recorderRef.current.state !== "inactive") {
          recorderRef.current.stop();
        }
      } catch {
        // ignore
      }
    };
  }, []);

  return { recording, elapsed, error, start, stop };
}
