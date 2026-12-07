"use client";

import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";

export function VideoTile({
  stream,
  muted,
  label,
  mirror,
  fit = "cover",
  className,
}: {
  stream: MediaStream | null;
  muted?: boolean;
  label?: string;
  mirror?: boolean;
  fit?: "cover" | "contain";
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.srcObject = stream;
    if (!stream) return;

    const tryPlay = () => {
      void el.play().catch(() => undefined);
    };
    tryPlay();

    const onUnmute = () => tryPlay();
    for (const track of stream.getTracks()) {
      track.addEventListener("unmute", onUnmute);
    }
    el.addEventListener("loadedmetadata", tryPlay);

    return () => {
      el.removeEventListener("loadedmetadata", tryPlay);
      for (const track of stream.getTracks()) {
        track.removeEventListener("unmute", onUnmute);
      }
    };
  }, [stream]);

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-black",
        fit === "contain" && "flex items-center justify-center",
        className,
      )}
    >
      {stream ? (
        <video
          ref={ref}
          autoPlay
          playsInline
          muted={muted ?? true}
          style={
            fit === "contain"
              ? {
                  objectFit: "contain",
                  objectPosition: "center",
                  width: "100%",
                  height: "100%",
                  maxWidth: "100%",
                  maxHeight: "100%",
                }
              : { objectFit: "cover", width: "100%", height: "100%" }
          }
          className={cn(mirror && "scale-x-[-1]")}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center font-mono text-[11px] uppercase tracking-wider text-white/35">
          Waiting for camera…
        </div>
      )}
      {label ? (
        <span className="absolute bottom-2 left-2 z-[1] rounded bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white/90">
          {label}
        </span>
      ) : null}
    </div>
  );
}
