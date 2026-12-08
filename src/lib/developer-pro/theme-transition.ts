"use client";

import {
  canUseLoopDarkMode,
  getLoopTheme,
  setLoopTheme,
  type LoopTheme,
} from "@/lib/developer-pro/theme-store";
import { flushSync } from "react-dom";

type ViewTransitionLike = {
  ready: Promise<void>;
  finished: Promise<void>;
};

type DocWithVT = Document & {
  startViewTransition?: (update: () => void) => ViewTransitionLike;
};

const DURATION_MS = 560;
let transitioning = false;

function originFrom(elOrPoint: HTMLElement | { x: number; y: number }) {
  if ("getBoundingClientRect" in elOrPoint) {
    const r = elOrPoint.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  return elOrPoint;
}

/** Percentage clip-paths stay correct on fractional display scales. */
function circleClipPaths(cx: number, cy: number, maxRadius: number, vw: number, vh: number) {
  const toX = (x: number) => `${(x / vw) * 100}%`;
  const toY = (y: number) => `${(y / vh) * 100}%`;
  const toRadius = (r: number) =>
    `${(r / (Math.hypot(vw, vh) / Math.SQRT2)) * 100}%`;
  const at = `${toX(cx)} ${toY(cy)}`;
  return [`circle(0% at ${at})`, `circle(${toRadius(maxRadius)} at ${at})`] as const;
}

/**
 * Toggle Loop theme with a 21st.dev-style circular wave from the control.
 * Falls back to an instant switch when View Transitions / motion are unavailable.
 */
export function runLoopThemeTransition(
  elOrPoint: HTMLElement | { x: number; y: number },
  next?: LoopTheme,
  duration = DURATION_MS,
) {
  if (typeof window === "undefined" || transitioning) return;

  let target: LoopTheme = next ?? (getLoopTheme() === "dark" ? "light" : "dark");
  if (!canUseLoopDarkMode() && target === "dark") target = "light";
  if (getLoopTheme() === target) {
    setLoopTheme(target);
    return;
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as DocWithVT;
  const canAnimate = !reduceMotion && typeof doc.startViewTransition === "function";

  if (!canAnimate) {
    setLoopTheme(target);
    return;
  }

  const { x, y } = originFrom(elOrPoint);
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const maxRadius = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y));
  const clipPath = circleClipPaths(x, y, maxRadius, vw, vh);

  const root = document.documentElement;
  root.dataset.loopThemeVt = "active";
  root.style.setProperty("--loop-theme-vt-duration", `${duration}ms`);
  root.style.setProperty("--loop-theme-vt-clip-from", clipPath[0]);

  const cleanup = () => {
    transitioning = false;
    delete root.dataset.loopThemeVt;
    root.style.removeProperty("--loop-theme-vt-duration");
    root.style.removeProperty("--loop-theme-vt-clip-from");
  };

  transitioning = true;
  const transition = doc.startViewTransition!(() => {
    flushSync(() => {
      setLoopTheme(target);
    });
  });

  transition.finished.finally(cleanup).catch(() => cleanup());

  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [...clipPath] },
        {
          duration,
          easing: "cubic-bezier(0.4, 0, 0.2, 1)",
          fill: "forwards",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {
      /* transition aborted */
    });
}

export function runLoopThemeToggleFromEvent(
  event: { currentTarget: EventTarget | null },
  next?: LoopTheme,
) {
  const el = event.currentTarget;
  if (el instanceof HTMLElement) {
    runLoopThemeTransition(el, next);
    return;
  }
  setLoopTheme(next ?? (getLoopTheme() === "dark" ? "light" : "dark"));
}
