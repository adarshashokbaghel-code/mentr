"use client";

import { useEffect, useRef } from "react";

/**
 * Light-speed streaks racing out from a point (canvas, paused offscreen).
 * Used behind the library laptop. Taken from the uGSOT LMS stage.
 *
 * `origin(w, h, wide)` gives the point they race out from, in the canvas's
 * own pixels (`wide` = the screen is lg or wider). `level()` (0 → 1, read
 * every frame) scales their strength and speed; nothing is drawn at 0.
 * `fan` ([direction, half-width], radians, 0 = right, π/2 = down) keeps
 * them to one wedge, e.g. fanning out from a corner; without it they run
 * every way. `reach` is how far they run, as a fraction of the diagonal.
 * Under reduced motion nothing is drawn at all.
 */
export function LightStreaks({
  origin = (w, h) => [w / 2, h / 2],
  level = () => 1,
  strength = 0.55,
  weight = 1,
  fan,
  reach = 0.62,
  speed = 1,
  phoneBoost = 1.7,
  className = "",
}: {
  origin?: (w: number, h: number, wide: boolean) => [number, number];
  level?: () => number;
  /** the brightest a streak's head gets (0 → 1) */
  strength?: number;
  /** line thickness, as a multiple of the default */
  weight?: number;
  /** [direction, half-width] in radians (0 = right, π/2 = down) */
  fan?: [number, number];
  /** how far they run, as a fraction of the stage's diagonal */
  reach?: number;
  /** how fast they run, as a multiple of the default */
  speed?: number;
  /** extra pace below lg, where the same pace covers fewer pixels */
  phoneBoost?: number;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  // read through refs, so new function props don't restart the loop
  const originRef = useRef(origin);
  const levelRef = useRef(level);
  useEffect(() => {
    originRef.current = origin;
    levelRef.current = level;
  });

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    type S = { a: number; d: number; v: number; len: number; w: number };
    let w = 0;
    let h = 0;
    let dpr = 1;
    const make = (fresh: boolean): S => ({
      a: fan
        ? fan[0] + (Math.random() * 2 - 1) * fan[1]
        : Math.random() * Math.PI * 2,
      d: fresh ? Math.random() : Math.random() * 0.15,
      v: 0.0022 + Math.random() * 0.005,
      len: 0.06 + Math.random() * 0.16,
      w: 0.4 + Math.random() * 0.8,
    });
    // fewer on phones, where every one is a gradient stroke each frame
    const count = window.innerWidth >= 1024 ? 320 : 140;
    const stars: S[] = Array.from({ length: count }, () => make(true));

    const size = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(c);

    let raf = 0;
    let running = false;
    const tick = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const k = levelRef.current();
      if (k <= 0.01) {
        raf = requestAnimationFrame(tick);
        return;
      }
      ctx.globalAlpha = Math.min(1, k * 1.15);
      const wide = window.innerWidth >= 1024;
      const [cx, cy] = originRef.current(w, h, wide);
      const R = Math.hypot(w, h) * reach;
      for (const s of stars) {
        // faster near the edge; on phones the screen is small, so the same
        // pace covers fewer pixels: they run 1.7x as fast there
        s.d += s.v * speed * (0.4 + s.d * 2.2) * (0.35 + k * 0.65) * (wide ? 1 : phoneBoost);
        if (s.d > 1.1) Object.assign(s, make(false));
        const r0 = R * s.d;
        const r1 = R * Math.max(0, s.d - s.len * (0.3 + s.d));
        const cos = Math.cos(s.a);
        const sin = Math.sin(s.a);
        const x0 = cx + cos * r1;
        const y0 = cy + sin * r1;
        const x1 = cx + cos * r0;
        const y1 = cy + sin * r0;
        const g = ctx.createLinearGradient(x0, y0, x1, y1);
        const alpha = Math.min(1, s.d * 1.6) * strength;
        g.addColorStop(0, "rgba(255,255,255,0)");
        g.addColorStop(1, `rgba(186,216,255,${alpha.toFixed(3)})`);
        ctx.strokeStyle = g;
        ctx.lineWidth = s.w * (0.5 + s.d) * weight;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) {
        running = true;
        raf = requestAnimationFrame(tick);
      } else if (!e.isIntersecting && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(c);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strength, weight, fan?.[0], fan?.[1], reach, speed, phoneBoost]);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className={`pointer-events-none absolute inset-0 block h-full w-full ${className}`}
    />
  );
}
