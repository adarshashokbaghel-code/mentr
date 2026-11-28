"use client";

import { VideoTile } from "@/components/leetcode-arena/video-tile";
import { cn } from "@/lib/utils";
import { Expand, X } from "lucide-react";
import { useCallback, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

type Pos = { x: number; y: number; w: number; h: number };

export function FloatingPip({
  stream,
  label,
  muted,
  mirror,
  initial,
  onExpand,
  onClose,
}: {
  stream: MediaStream | null;
  label: string;
  muted?: boolean;
  mirror?: boolean;
  initial?: Partial<Pos>;
  onExpand?: () => void;
  onClose?: () => void;
}) {
  const [pos, setPos] = useState<Pos>({
    x: initial?.x ?? 24,
    y: initial?.y ?? 24,
    w: initial?.w ?? 220,
    h: initial?.h ?? 140,
  });
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const resize = useRef<{ startX: number; startY: number; w: number; h: number } | null>(null);

  const onDragStart = useCallback((e: ReactPointerEvent) => {
    if ((e.target as HTMLElement).dataset.handle === "resize") return;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
  }, [pos.x, pos.y]);

  const onDragMove = useCallback((e: ReactPointerEvent) => {
    if (drag.current) {
      setPos((p) => ({
        ...p,
        x: Math.max(8, e.clientX - drag.current!.dx),
        y: Math.max(8, e.clientY - drag.current!.dy),
      }));
    }
    if (resize.current) {
      const dw = e.clientX - resize.current.startX;
      const dh = e.clientY - resize.current.startY;
      setPos((p) => ({
        ...p,
        w: Math.min(480, Math.max(160, resize.current!.w + dw)),
        h: Math.min(360, Math.max(100, resize.current!.h + dh)),
      }));
    }
  }, []);

  const onDragEnd = useCallback(() => {
    drag.current = null;
    resize.current = null;
  }, []);

  return (
    <div
      className="fixed z-40 overflow-hidden rounded-xl border border-white/15 bg-[#101820] shadow-2xl"
      style={{ left: pos.x, top: pos.y, width: pos.w, height: pos.h }}
      onPointerDown={onDragStart}
      onPointerMove={onDragMove}
      onPointerUp={onDragEnd}
      onPointerCancel={onDragEnd}
    >
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent px-2 py-1.5">
        <span className="cursor-grab text-[11px] font-medium text-white/85 active:cursor-grabbing">{label}</span>
        <div className="flex gap-1">
          {onExpand ? (
            <button type="button" onClick={onExpand} className="rounded p-1 text-white/70 hover:bg-white/10 hover:text-white" title="Open larger">
              <Expand className="h-3.5 w-3.5" />
            </button>
          ) : null}
          {onClose ? (
            <button type="button" onClick={onClose} className="rounded p-1 text-white/70 hover:bg-white/10 hover:text-white" title="Hide">
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      </div>
      <VideoTile stream={stream} muted={muted} mirror={mirror} className="h-full w-full" />
      <div
        data-handle="resize"
        className={cn(
          "absolute bottom-0 right-0 h-4 w-4 cursor-se-resize bg-gradient-to-tl from-[#b8f26e]/80 to-transparent",
        )}
        onPointerDown={(e) => {
          e.stopPropagation();
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          resize.current = { startX: e.clientX, startY: e.clientY, w: pos.w, h: pos.h };
        }}
      />
    </div>
  );
}
