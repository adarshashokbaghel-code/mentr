"use client";

import { AptitudeCinemaShader } from "@/components/developer-pro/aptitude/aptitude-cinema-shader";
import "@/components/developer-pro/devpro-preloader.css";
import { LoopLogo } from "@/components/developer-pro/devpro-mark";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

type Outer = { v1: number; v4: number; h1: number; h4: number };

type Frame = {
  text: string;
  color: string;
  /** Desktop only moves the outer lines. The center stays put, so the blocks travel instead of zooming. */
  desktop: Outer;
  mobile: { v: [number, number, number, number]; h: [number, number, number, number] };
};

/** Outer-grid stops — side/top/bottom bands stay tall enough for tile copy. */
const FRAMES: Frame[] = [
  {
    text: "Timed assessments",
    color: "#141311",
    desktop: { v1: 1.5, v4: 95.5, h1: 17, h4: 78 },
    mobile: { v: [8, 12, 88, 92], h: [26, 34, 66, 74] },
  },
  {
    text: "Live interview mocks",
    color: "#141311",
    desktop: { v1: 8, v4: 97, h1: 14, h4: 80 },
    mobile: { v: [6, 11, 89, 94], h: [24, 33, 67, 76] },
  },
  {
    text: "One browser loop",
    color: "#141311",
    desktop: { v1: 2, v4: 96, h1: 19, h4: 76 },
    mobile: { v: [7, 12, 88, 93], h: [28, 36, 64, 72] },
  },
];

function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const id = window.setTimeout(() => resolve(), ms);
    signal.addEventListener("abort", () => {
      window.clearTimeout(id);
      reject(new DOMException("aborted"));
    });
  });
}

function applyFrame(el: HTMLElement, frame: Frame, mobile: boolean) {
  if (mobile) {
    frame.mobile.v.forEach((n, i) => el.style.setProperty(`--v${i + 1}`, `${n}%`));
    frame.mobile.h.forEach((n, i) => el.style.setProperty(`--h${i + 1}`, `${n}%`));
  } else {
    el.style.setProperty("--v1", `${frame.desktop.v1}%`);
    el.style.setProperty("--v4", `${frame.desktop.v4}%`);
    el.style.setProperty("--h1", `${frame.desktop.h1}%`);
    el.style.setProperty("--h4", `${frame.desktop.h4}%`);
  }
}

function isLandingPath(pathname: string | null) {
  if (!pathname) return false;
  const clean = pathname.replace(/\/$/, "") || "/";
  return clean === "/loop";
}

export function DevProPreloader({ onDone }: { onDone?: () => void }) {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const phraseRef = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(true);
  const doneRef = useRef(false);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    window.dispatchEvent(new Event("devpro-reveal"));
    const el = rootRef.current;
    if (!el) {
      setVisible(false);
      onDone?.();
      return;
    }
    el.classList.add("is-leaving");
    const onEnd = (ev: TransitionEvent) => {
      if (ev.propertyName !== "transform") return;
      el.removeEventListener("transitionend", onEnd);
      setVisible(false);
      onDone?.();
    };
    el.addEventListener("transitionend", onEnd);
    window.setTimeout(() => {
      if (!doneRef.current) return;
      setVisible(false);
      onDone?.();
    }, 1200);
  }, [onDone]);

  useEffect(() => {
    if (!visible) return;
    const el = rootRef.current;
    const phrase = phraseRef.current;
    if (!el || !phrase) return;

    const ac = new AbortController();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 767px)").matches;

    const showPhrase = (frame: Frame) => {
      phrase.textContent = frame.text;
      phrase.style.color = frame.color;
      phrase.classList.remove("is-in", "is-out");
      void phrase.offsetWidth;
      phrase.classList.add("is-in");
    };

    const hidePhrase = () => {
      phrase.classList.remove("is-in");
      phrase.classList.add("is-out");
    };

    const holdSplash =
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).has("holdSplash");

    const run = async () => {
      try {
        if (reduced) {
          el.dataset.frame = "0";
          applyFrame(el, FRAMES[0], mobile);
          el.classList.add("is-greeting", "is-live");
          showPhrase(FRAMES[0]);
          if (holdSplash) return;
          await sleep(900, ac.signal);
          finish();
          return;
        }
        await sleep(holdSplash ? 200 : 700, ac.signal);
        el.classList.add("is-greeting");
        await sleep(holdSplash ? 400 : 1100, ac.signal);
        el.classList.add("is-live");
        for (let i = 0; i < FRAMES.length; i++) {
          const frame = FRAMES[i];
          el.dataset.frame = String(i);
          applyFrame(el, frame, mobile);
          showPhrase(frame);
          if (holdSplash) return;
          await sleep(1350, ac.signal);
          hidePhrase();
          await sleep(480, ac.signal);
        }
        finish();
      } catch {
        /* aborted */
      }
    };

    void run();
    return () => ac.abort();
  }, [visible, finish]);

  if (!isLandingPath(pathname) || !visible) return null;

  const vLines = ["--v1", "--v2", "--v3", "--v4"] as const;
  const hLines = ["--h1", "--h2", "--h3", "--h4"] as const;

  return (
    <div
      ref={rootRef}
      className="devpro-preloader"
      id="devpro-preloader"
      data-frame="0"
      role="presentation"
      aria-hidden="true"
      onClick={() => finish()}
    >
      <AptitudeCinemaShader className="devpro-pl-shader absolute inset-0" />
      <div className="devpro-pl-shader-veil" aria-hidden />
      <div className="devpro-plg-lines" aria-hidden>
        {vLines.map((v) => (
          <i key={v} className="devpro-plg-line devpro-plg-line--v" style={{ left: `var(${v})` }} />
        ))}
        {hLines.map((h) => (
          <i key={h} className="devpro-plg-line devpro-plg-line--h" style={{ top: `var(${h})` }} />
        ))}
      </div>
      <SplashBlocks />
      <div className="devpro-plc-grid" aria-hidden />
      <div className="devpro-plc-center">
        <div className="devpro-plc-center-inner">
          <span className="devpro-plc-mark">
            <LoopLogo priority className="loop-mark--splash" />
          </span>
          <span className="devpro-plc-word">by Mentr</span>
          <div className="devpro-plc-phrase-clip">
            <span ref={phraseRef} className="devpro-plc-phrase" />
          </div>
          <p className="devpro-plc-hint">
            <span>Tap to explore</span>
            <svg className="devpro-plc-arrow" width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <path
                d="M3 5.2 7 9l4-3.8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </p>
        </div>
      </div>
    </div>
  );
}

/** Product cells — blossom stripe fills (navbar blue→ember), not washed pastels. */
function SplashBlocks() {
  return (
    <>
      <span className="devpro-plg-cell devpro-plg-block devpro-plg-block--1 devpro-tile devpro-tile--accent-cobalt">
        <span className="devpro-tile-inner">
          <span className="devpro-tile-tag">01 · Timed OA</span>
          <span className="devpro-tile-hero">70:00</span>
          <span className="devpro-tile-sub">One sitting · Python</span>
        </span>
      </span>

      <span className="devpro-plg-cell devpro-plg-block devpro-plg-block--2 devpro-tile devpro-tile--panel">
        <span className="devpro-tile-inner">
          <span className="devpro-tile-tag">02 · Clock</span>
          <span className="devpro-tile-hero tabular">26:41</span>
          <span className="devpro-tile-sub">left of 70:00</span>
          <span className="devpro-tile-meter" aria-hidden>
            <i style={{ width: "38%" }} />
          </span>
          <span className="devpro-tile-meta">
            <span>2 passed</span>
            <span>Hash map</span>
          </span>
        </span>
      </span>

      <span className="devpro-plg-cell devpro-plg-block devpro-plg-block--3 devpro-tile devpro-tile--panel">
        <span className="devpro-tile-inner devpro-tile-inner--row">
          <span className="devpro-tile-copy">
            <span className="devpro-tile-tag">03 · Solve</span>
            <span className="devpro-tile-title">Two Sum</span>
            <span className="devpro-tile-sub">Company OA · browser</span>
          </span>
          <span className="devpro-tile-pills">
            <span>Easy</span>
            <span>Python</span>
            <span className="is-hot">2 passed</span>
          </span>
        </span>
      </span>

      <span className="devpro-plg-cell devpro-plg-block devpro-plg-block--4 devpro-tile devpro-tile--accent-ember">
        <span className="devpro-tile-inner">
          <span className="devpro-tile-tag">04 · Sheet</span>
          <span className="devpro-tile-hero-sm">12 packs</span>
          <span className="devpro-tile-sub">Google · IBM · Amazon</span>
        </span>
      </span>
    </>
  );
}
