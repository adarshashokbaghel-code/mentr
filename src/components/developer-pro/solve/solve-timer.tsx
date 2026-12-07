"use client";

import { cn } from "@/lib/utils";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

function formatElapsed(ms: number) {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/**
 * Browser stopwatch — LeetCode-style pause / continue / reset.
 * Starts stopped; only runs after the user presses play.
 */
export function SolveTimer({ className }: { className?: string }) {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const accumulatedRef = useRef(0);
  const startedAtRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const tick = useCallback(() => {
    if (startedAtRef.current == null) return;
    setElapsed(accumulatedRef.current + (performance.now() - startedAtRef.current));
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    if (!running) {
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }
    startedAtRef.current = performance.now();
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (startedAtRef.current != null) {
        accumulatedRef.current += performance.now() - startedAtRef.current;
        startedAtRef.current = null;
      }
    };
  }, [running, tick]);

  const pause = () => {
    if (startedAtRef.current != null) {
      accumulatedRef.current += performance.now() - startedAtRef.current;
      startedAtRef.current = null;
      setElapsed(accumulatedRef.current);
    }
    setRunning(false);
  };

  const resume = () => setRunning(true);

  const reset = () => {
    accumulatedRef.current = 0;
    startedAtRef.current = running ? performance.now() : null;
    setElapsed(0);
  };

  return (
    <div
      className={cn(
        "inline-flex h-8 items-center gap-1 rounded-lg border border-[#e5e7eb] bg-[#f3f4f6] px-1.5 text-[#5a5a5a]",
        className,
      )}
      role="group"
      aria-label="Solve timer"
    >
      <span className="inline-flex items-center gap-1.5 pl-1 pr-0.5 font-loop-mono text-[13px] tabular-nums tracking-tight text-[#373737]">
        <Timer className="h-3.5 w-3.5 text-[#6b7280]" strokeWidth={1.75} aria-hidden />
        <span aria-live="off">{formatElapsed(elapsed)}</span>
      </span>

      {running ? (
        <button
          type="button"
          onClick={pause}
          className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[#6b7280] transition hover:bg-[#e5e7eb] hover:text-[#374151]"
          aria-label="Pause timer"
          title="Pause"
        >
          <Pause className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} />
        </button>
      ) : (
        <button
          type="button"
          onClick={resume}
          className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[#6b7280] transition hover:bg-[#e5e7eb] hover:text-[#374151]"
          aria-label="Start timer"
          title="Start"
        >
          <Play className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} />
        </button>
      )}

      <button
        type="button"
        onClick={reset}
        className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[#6b7280] transition hover:bg-[#e5e7eb] hover:text-[#374151]"
        aria-label="Reset timer"
        title="Reset"
      >
        <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
      </button>
    </div>
  );
}
