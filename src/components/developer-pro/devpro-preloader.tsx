"use client";

import { AptitudeCinemaShader } from "@/components/developer-pro/aptitude/aptitude-cinema-shader";
import "@/components/developer-pro/devpro-preloader.css";
import { LoopLogo } from "@/components/developer-pro/devpro-mark";
import { SHEET_COMPANIES } from "@/lib/developer-pro/sheet";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

type Outer = { v1: number; v4: number; h1: number; h4: number };

type Frame = {
  text: string;
  /** Desktop only moves the outer lines. The center stays put, so the blocks travel instead of zooming. */
  desktop: Outer;
  mobile: { v: [number, number, number, number]; h: [number, number, number, number] };
};

const POOL_TARGET = 500;

/**
 * Balanced cross — top / left / right / bottom all visible & aligned.
 * Desktop only breathes the outer edges; inner cross stays fixed.
 */
const FRAMES: Frame[] = [
  {
    text: "Timed assessments · one browser sitting",
    desktop: { v1: 2.5, v4: 97.5, h1: 21, h4: 76 },
    mobile: { v: [3, 50, 50, 97], h: [15, 38, 64, 72] },
  },
  {
    text: "Live mocks with the clock still running",
    desktop: { v1: 3.5, v4: 96.5, h1: 20, h4: 77 },
    mobile: { v: [3, 50, 50, 97], h: [15, 38, 64, 72] },
  },
  {
    text: "Company packs · patterns · editorials",
    desktop: { v1: 2, v4: 98, h1: 22, h4: 75 },
    mobile: { v: [3, 50, 50, 97], h: [15, 38, 64, 72] },
  },
];

const SPLASH_LOGOS = SHEET_COMPANIES.map((c) => ({
  name: c.name,
  logo: c.logo,
}));

function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const id = window.setTimeout(() => resolve(), ms);
    signal.addEventListener("abort", () => {
      window.clearTimeout(id);
      reject(new DOMException("aborted"));
    });
  });
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function gridVars(frame: Frame, mobile: boolean): CSSProperties {
  if (mobile) {
    return {
      ["--v1" as string]: `${frame.mobile.v[0]}%`,
      ["--v2" as string]: `${frame.mobile.v[1]}%`,
      ["--v3" as string]: `${frame.mobile.v[2]}%`,
      ["--v4" as string]: `${frame.mobile.v[3]}%`,
      ["--h1" as string]: `${frame.mobile.h[0]}%`,
      ["--h2" as string]: `${frame.mobile.h[1]}%`,
      ["--h3" as string]: `${frame.mobile.h[2]}%`,
      ["--h4" as string]: `${frame.mobile.h[3]}%`,
    };
  }
  return {
    ["--v1" as string]: `${frame.desktop.v1}%`,
    ["--v4" as string]: `${frame.desktop.v4}%`,
    ["--h1" as string]: `${frame.desktop.h1}%`,
    ["--h4" as string]: `${frame.desktop.h4}%`,
  };
}

function isLandingPath(pathname: string | null) {
  if (!pathname) return false;
  const clean = pathname.replace(/\/$/, "") || "/";
  return clean === "/loop";
}

export function DevProPreloader({ onDone }: { onDone?: () => void }) {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [greeting, setGreeting] = useState(false);
  const [live, setLive] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [frameIndex, setFrameIndex] = useState(0);
  const [phrase, setPhrase] = useState({ text: "", phase: "idle" as "idle" | "in" | "out" });
  const [poolCount, setPoolCount] = useState(0);
  const [mobile, setMobile] = useState(false);
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    window.dispatchEvent(new Event("devpro-reveal"));
    const el = rootRef.current;
    if (!el) {
      setVisible(false);
      onDoneRef.current?.();
      return;
    }
    setLeaving(true);
    const onEnd = (ev: TransitionEvent) => {
      if (ev.propertyName !== "transform") return;
      el.removeEventListener("transitionend", onEnd);
      setVisible(false);
      onDoneRef.current?.();
    };
    el.addEventListener("transitionend", onEnd);
    const leaveMs =
      typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches ? 700 : 1200;
    window.setTimeout(() => {
      setVisible(false);
      onDoneRef.current?.();
    }, leaveMs);
  }, []);

  useLayoutEffect(() => {
    const narrow = window.matchMedia("(max-width: 1024px)").matches;
    setMobile(window.matchMedia("(max-width: 767px)").matches);
    /* Mobile / tablet: skip splash entirely — page is already visible. */
    if (narrow) {
      doneRef.current = true;
      window.dispatchEvent(new Event("devpro-reveal"));
      setVisible(false);
      onDoneRef.current?.();
    }
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (window.matchMedia("(max-width: 1024px)").matches) return;

    const ac = new AbortController();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = false;
    setMobile(isMobile);

    const holdSplash =
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).has("holdSplash");

    const showPhrase = (text: string) => {
      setPhrase({ text, phase: "idle" });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!ac.signal.aborted) setPhrase({ text, phase: "in" });
        });
      });
    };

    const hidePhrase = () => {
      setPhrase((p) => ({ ...p, phase: "out" }));
    };

    const run = async () => {
      try {
        if (reduced) {
          setGreeting(true);
          setLive(true);
          setFrameIndex(0);
          setPoolCount(POOL_TARGET);
          showPhrase(FRAMES[0].text);
          if (holdSplash) return;
          await sleep(900, ac.signal);
          finish();
          return;
        }

        const frameHold = isMobile ? 780 : 1480;
        const frameGap = isMobile ? 220 : 420;
        await sleep(holdSplash ? 200 : isMobile ? 360 : 640, ac.signal);
        setGreeting(true);
        await sleep(holdSplash ? 400 : isMobile ? 520 : 980, ac.signal);
        setLive(true);

        for (let i = 0; i < FRAMES.length; i++) {
          setFrameIndex(i);
          showPhrase(FRAMES[i].text);
          if (holdSplash) return;
          await sleep(frameHold, ac.signal);
          hidePhrase();
          await sleep(frameGap, ac.signal);
        }
        finish();
      } catch {
        /* aborted */
      }
    };

    void run();
    return () => ac.abort();
  }, [visible, finish]);

  /* Pool count lives in the bottom card — runs once when the stage goes live. */
  useEffect(() => {
    if (!live || !visible) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPoolCount(POOL_TARGET);
      return;
    }

    let timer = 0;
    let cancelled = false;
    const holdSplash = new URLSearchParams(window.location.search).has("holdSplash");
    const ms = holdSplash ? 1600 : 2200;
    const start = performance.now();

    const step = () => {
      if (cancelled) return;
      const t = Math.min(1, (performance.now() - start) / ms);
      setPoolCount(Math.round(easeOutCubic(t) * POOL_TARGET));
      if (t < 1) timer = window.setTimeout(step, 32);
    };
    step();

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [live, visible]);

  if (!isLandingPath(pathname) || !visible) return null;

  const frame = FRAMES[frameIndex] ?? FRAMES[0];
  const vLines = ["--v1", "--v2", "--v3", "--v4"] as const;
  const hLines = ["--h1", "--h2", "--h3", "--h4"] as const;

  const rootClass = [
    "devpro-preloader",
    greeting ? "is-greeting" : "",
    live ? "is-live" : "",
    leaving ? "is-leaving" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const phraseClass = [
    "devpro-plc-phrase",
    phrase.phase === "in" ? "is-in" : "",
    phrase.phase === "out" ? "is-out" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={rootRef}
      className={rootClass}
      id="devpro-preloader"
      data-frame={String(frameIndex)}
      role="presentation"
      aria-hidden="true"
      style={gridVars(frame, mobile)}
      onClick={() => finish()}
    >
      <AptitudeCinemaShader tone="light" className="devpro-pl-shader absolute inset-0" />
      <div className="devpro-pl-shader-veil" aria-hidden />
      <div className="devpro-plg-lines" aria-hidden>
        {vLines.map((v) => (
          <i key={v} className="devpro-plg-line devpro-plg-line--v" style={{ left: `var(${v})` }} />
        ))}
        {hLines.map((h) => (
          <i key={h} className="devpro-plg-line devpro-plg-line--h" style={{ top: `var(${h})` }} />
        ))}
      </div>
      <SplashBlocks poolCount={poolCount} />
      <div className="devpro-plc-grid" aria-hidden />
      <div className="devpro-plc-center">
        <div className="devpro-plc-center-inner">
          <span className="devpro-plc-mark">
            <LoopLogo priority forceLight className="loop-mark--splash" />
          </span>
          <span className="devpro-plc-word">by Mentr</span>

          <div className="devpro-plc-phrase-clip">
            <span className={phraseClass}>{phrase.text}</span>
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

/**
 * Product tiles — detailed mini UI per frame (no lifestyle photos).
 * Bottom: company logos + pool. Center: light Loop mark only.
 */
function SplashBlocks({ poolCount }: { poolCount: number }) {
  const logoLoop = [...SPLASH_LOGOS, ...SPLASH_LOGOS];

  return (
    <>
      {/* Left — timed sitting */}
      <span className="devpro-plg-cell devpro-plg-block devpro-plg-block--1 devpro-tile devpro-tile--sit">
        <span className="devpro-tile-frame" data-show="0">
          <span className="devpro-tile-inner devpro-tile-inner--sit">
            <span className="devpro-tile-tag">01 · Timed OA</span>
            <span className="devpro-tile-sit-ring" aria-hidden>
              <svg viewBox="0 0 72 72">
                <circle className="devpro-tile-sit-track" cx="36" cy="36" r="28" />
                <circle className="devpro-tile-sit-prog" cx="36" cy="36" r="28" />
              </svg>
              <span className="devpro-tile-sit-core">
                <span className="tabular">70:00</span>
              </span>
            </span>
            <span className="devpro-tile-sit-meta">
              <span className="devpro-tile-dot is-live" />
              Full sitting
            </span>
            <span className="devpro-tile-pills">
              <span>Python</span>
              <span>JS</span>
            </span>
          </span>
        </span>
        <span className="devpro-tile-frame" data-show="1">
          <span className="devpro-tile-inner devpro-tile-inner--sit">
            <span className="devpro-tile-tag">01 · Live clock</span>
            <span className="devpro-tile-sit-ring" aria-hidden>
              <svg viewBox="0 0 72 72">
                <circle className="devpro-tile-sit-track" cx="36" cy="36" r="28" />
                <circle className="devpro-tile-sit-prog is-partial" cx="36" cy="36" r="28" />
              </svg>
              <span className="devpro-tile-sit-core">
                <span className="tabular">26:41</span>
              </span>
            </span>
            <span className="devpro-tile-sit-meta is-warn">
              <span className="devpro-tile-dot is-warn" />
              43 min used
            </span>
            <span className="devpro-tile-meter" aria-hidden>
              <i style={{ width: "62%" }} />
            </span>
          </span>
        </span>
        <span className="devpro-tile-frame" data-show="2">
          <span className="devpro-tile-inner devpro-tile-inner--sit">
            <span className="devpro-tile-tag">01 · Focus</span>
            <span className="devpro-tile-hero-sm">Graphs · DP</span>
            <span className="devpro-tile-sub">Google Intern pack</span>
            <span className="devpro-tile-focus-list" aria-hidden>
              <span>
                <i /> Path queries
              </span>
              <span>
                <i /> Tree DP
              </span>
              <span className="is-on">
                <i /> Shortest path
              </span>
            </span>
          </span>
        </span>
      </span>

      {/* Right — editor / judge */}
      <span className="devpro-plg-cell devpro-plg-block devpro-plg-block--2 devpro-tile devpro-tile--solve">
        <span className="devpro-tile-frame" data-show="0">
          <span className="devpro-tile-inner">
            <span className="devpro-tile-row">
              <span className="devpro-tile-tag">02 · Solve</span>
              <span className="devpro-tile-chip">Easy</span>
            </span>
            <span className="devpro-tile-hero-sm">Two Sum</span>
            <span className="devpro-tile-win" aria-hidden>
              <span className="devpro-tile-win-bar">
                <i />
                <i />
                <i />
                <em>solution.py</em>
              </span>
              <span className="devpro-tile-code">
                <span>
                  <b>1</b> def two_sum(nums, t):
                </span>
                <span>
                  <b>2</b> {"  "}seen = {"{}"}
                </span>
                <span className="is-hit">
                  <b>3</b> {"  "}return [i, j]
                </span>
              </span>
            </span>
            <span className="devpro-tile-pills">
              <span>Python</span>
              <span className="is-hot">2 passed</span>
            </span>
          </span>
        </span>
        <span className="devpro-tile-frame" data-show="1">
          <span className="devpro-tile-inner">
            <span className="devpro-tile-row">
              <span className="devpro-tile-tag">02 · Run</span>
              <span className="devpro-tile-chip">Judge</span>
            </span>
            <span className="devpro-tile-hero tabular">2 / 3</span>
            <span className="devpro-tile-sub">Hash map · one pass</span>
            <span className="devpro-tile-cases" aria-hidden>
              <span className="is-ok">
                <em>✓</em> Basic
              </span>
              <span className="is-ok">
                <em>✓</em> Dupes
              </span>
              <span className="is-run">
                <em>·</em> Edge
              </span>
            </span>
            <span className="devpro-tile-meter" aria-hidden>
              <i style={{ width: "66%" }} />
            </span>
          </span>
        </span>
        <span className="devpro-tile-frame" data-show="2">
          <span className="devpro-tile-inner">
            <span className="devpro-tile-tag">02 · Band</span>
            <span className="devpro-tile-hero-sm">Med–Hard</span>
            <span className="devpro-tile-sub">Real OA difficulty curve</span>
            <span className="devpro-tile-band" aria-hidden>
              <i className="is-e" />
              <i className="is-m is-on" />
              <i className="is-h is-on" />
            </span>
            <span className="devpro-tile-pills">
              <span>DP</span>
              <span className="is-hot">Graphs</span>
            </span>
          </span>
        </span>
      </span>

      {/* Bottom — company packs + pool */}
      <span className="devpro-plg-cell devpro-plg-block devpro-plg-block--3 devpro-tile devpro-tile--packs">
        <span className="devpro-tile-inner devpro-tile-inner--packs">
          <div className="devpro-tile-packs-copy">
            <span className="devpro-tile-tag">Company packs</span>
            <span className="devpro-tile-packs-line">
              Practice from a pool of{" "}
              <span className="devpro-tile-pool-count">
                <span className="tabular">{poolCount}</span>
                <span className="devpro-tile-pool-plus">+</span>
              </span>
            </span>
            <span className="devpro-tile-sub">questions · patterns · editorials</span>
          </div>
          <div className="devpro-tile-logos" aria-hidden>
            <div className="devpro-tile-logos-track">
              {logoLoop.map((company, i) => (
                <span className="devpro-tile-logo" key={`${company.name}-${i}`} title={company.name}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={company.logo} alt="" width={24} height={24} draggable={false} />
                </span>
              ))}
            </div>
          </div>
        </span>
      </span>

      {/* Top — OA problem strip */}
      <span className="devpro-plg-cell devpro-plg-block devpro-plg-block--4 devpro-tile devpro-tile--oa">
        <span className="devpro-tile-frame" data-show="0">
          <span className="devpro-tile-inner devpro-tile-inner--oa">
            <span className="devpro-tile-oa-head">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/companies/amazon.svg" alt="" className="devpro-tile-oa-mark" />
              <span className="devpro-tile-oa-copy">
                <span className="devpro-tile-tag">Amazon · company OA</span>
                <span className="devpro-tile-oa-title">Two Sum</span>
              </span>
              <span className="devpro-tile-oa-meta">
                <span className="devpro-tile-chip">Easy</span>
                <span className="devpro-tile-oa-clock tabular">26:41 / 70</span>
              </span>
            </span>
            <span className="devpro-tile-oa-q">
              Given nums and target, return indices that add up to target. One answer.
            </span>
            <span className="devpro-tile-oa-ex" aria-hidden>
              <span>[2, 7, 11, 15], 9</span>
              <span className="is-arrow">→</span>
              <span className="is-ans">[0, 1]</span>
            </span>
          </span>
        </span>
        <span className="devpro-tile-frame" data-show="1">
          <span className="devpro-tile-inner devpro-tile-inner--oa">
            <span className="devpro-tile-oa-head">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/companies/google.svg" alt="" className="devpro-tile-oa-mark" />
              <span className="devpro-tile-oa-copy">
                <span className="devpro-tile-tag">Google · SWE Intern OA</span>
                <span className="devpro-tile-oa-title">Existence of a Path</span>
              </span>
              <span className="devpro-tile-oa-meta">
                <span className="devpro-tile-chip is-hard">Hard</span>
                <span className="devpro-tile-oa-clock tabular">41:08 / 70</span>
              </span>
            </span>
            <span className="devpro-tile-oa-q">
              Queries on undirected weighted graph — path with edges ≤ limit?
            </span>
            <span className="devpro-tile-oa-ex" aria-hidden>
              <span>n=3 · edges · queries</span>
              <span className="is-arrow">→</span>
              <span className="is-ans">[true, false]</span>
            </span>
          </span>
        </span>
        <span className="devpro-tile-frame" data-show="2">
          <span className="devpro-tile-inner devpro-tile-inner--oa">
            <span className="devpro-tile-oa-head">
              <span className="devpro-tile-oa-mark devpro-tile-oa-mark--sheet" aria-hidden>
                15
              </span>
              <span className="devpro-tile-oa-copy">
                <span className="devpro-tile-tag">Company sheet</span>
                <span className="devpro-tile-oa-title">15 packs ready</span>
              </span>
              <span className="devpro-tile-oa-meta">
                <span className="devpro-tile-chip">DSA</span>
                <span className="devpro-tile-chip is-hard">OA</span>
              </span>
            </span>
            <span className="devpro-tile-pills">
              <span>Google</span>
              <span>Amazon</span>
              <span>Meta</span>
              <span className="is-hot">+12</span>
            </span>
          </span>
        </span>
      </span>
    </>
  );
}
