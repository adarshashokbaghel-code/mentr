"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";

gsap.registerPlugin(ScrollTrigger);

type SmoothScrollApi = {
  scrollTo: (target: string | HTMLElement | number, opts?: { offset?: number }) => void;
  /** Immediate delta scroll — for hold-and-drag scrub. */
  scrollBy: (deltaY: number) => void;
  /** Block Lenis wheel/touch so hold-drag owns direction (drag up = back). */
  beginScrub: () => void;
  endScrub: () => void;
};

const SmoothScrollContext = createContext<SmoothScrollApi | null>(null);

export function useDevProSmoothScroll() {
  return useContext(SmoothScrollContext);
}

/** Lenis smooth scroll for Developer Pro, synced with GSAP ScrollTrigger. */
export function DevProSmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  const api = useMemo<SmoothScrollApi>(
    () => ({
      scrollTo: (target, opts) => {
        const lenis = lenisRef.current;
        if (!lenis) {
          if (typeof target === "string") {
            document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
          } else if (typeof target === "number") {
            window.scrollTo({ top: target, behavior: "smooth" });
          } else {
            target.scrollIntoView({ behavior: "smooth" });
          }
          return;
        }
        lenis.scrollTo(target, {
          offset: opts?.offset ?? 0,
          duration: 1.35,
          easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
        });
      },
      scrollBy: (deltaY) => {
        const lenis = lenisRef.current;
        if (!lenis) {
          window.scrollBy(0, deltaY);
          return;
        }
        /* Use real scroll Y so upward drag always goes back, not further down */
        const from = lenis.actualScroll;
        const next = Math.max(0, Math.min(lenis.limit, from + deltaY));
        lenis.scrollTo(next, { immediate: true, force: true });
        ScrollTrigger.update();
      },
      beginScrub: () => {
        const lenis = lenisRef.current;
        if (!lenis) return;
        /* Kill inertia + ignore wheel/touch while the arrow owns the gesture */
        lenis.stop();
        lenis.lock();
      },
      endScrub: () => {
        const lenis = lenisRef.current;
        if (!lenis) return;
        lenis.unlock();
        lenis.start();
      },
    }),
    [],
  );

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
      autoRaf: false,
    });
    lenisRef.current = lenis;

    document.documentElement.classList.add("lenis", "lenis-smooth");
    document.documentElement.style.scrollBehavior = "auto";

    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
      document.documentElement.classList.remove("lenis", "lenis-smooth");
      document.documentElement.style.scrollBehavior = "";
    };
  }, []);

  return <SmoothScrollContext.Provider value={api}>{children}</SmoothScrollContext.Provider>;
}
