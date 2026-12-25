"use client";

import { AptitudeCinemaShader } from "@/components/developer-pro/aptitude/aptitude-cinema-shader";
import { DEVELOPER_PRO_APTITUDE_PATH } from "@/lib/developer-pro/aptitude";
import { DEVELOPER_PRO_SHEET_PATH } from "@/lib/developer-pro";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import "@/components/developer-pro/loop-sheet-cinema.css";

export const LOOP_OPEN_SHEET_CINEMA = "loop-open-sheet-cinema";
export const LOOP_OPEN_APTITUDE_CINEMA = "loop-open-aptitude-cinema";
export const LOOP_SHEET_READY = "loop-sheet-ready";

const TITLE = "Company packs";
const TYPE_MS = 22;
const HOLD_AFTER_TYPE_MS = 160;
const MAX_WAIT_MS = 2400;
const FADE_MS = 400;

type Phase = "idle" | "in" | "type" | "hold" | "out";
type CinemaTarget = "sheet" | "aptitude";

const TARGETS: Record<CinemaTarget, { path: string; kicker: string }> = {
  sheet: { path: DEVELOPER_PRO_SHEET_PATH, kicker: "[01] DSA / OA" },
  aptitude: { path: DEVELOPER_PRO_APTITUDE_PATH, kicker: "[02] Aptitude" },
};

function subscribeNoop() {
  return () => undefined;
}

/**
 * Layout-level cinema — lives across landing → pack desk so the page can load under the veil.
 * CTA: openLoopSheetCinema() / openLoopAptitudeCinema(). Desk: signalLoopSheetReady().
 */
export function LoopSheetCinema() {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const [typed, setTyped] = useState("");
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const [target, setTarget] = useState<CinemaTarget>("sheet");

  const busy = useRef(false);
  const navigated = useRef(false);
  const sheetReady = useRef(false);
  const closed = useRef(false);
  const timers = useRef<number[]>([]);
  const targetRef = useRef<CinemaTarget>("sheet");

  const clearTimers = useCallback(() => {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
  }, []);

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  }, []);

  const closeCinema = useCallback(() => {
    if (closed.current) return;
    closed.current = true;
    clearTimers();
    setPhase("out");
    later(() => {
      setPhase("idle");
      setTyped("");
      busy.current = false;
      navigated.current = false;
      sheetReady.current = false;
      closed.current = false;
    }, FADE_MS);
  }, [clearTimers, later]);

  const maybeClose = useCallback(() => {
    if (!navigated.current || closed.current) return;
    if (sheetReady.current) closeCinema();
  }, [closeCinema]);

  useEffect(() => {
    router.prefetch(DEVELOPER_PRO_SHEET_PATH);
    router.prefetch(DEVELOPER_PRO_APTITUDE_PATH);
  }, [router]);

  useEffect(() => {
    const onReady = () => {
      sheetReady.current = true;
      maybeClose();
    };
    window.addEventListener(LOOP_SHEET_READY, onReady);
    return () => window.removeEventListener(LOOP_SHEET_READY, onReady);
  }, [maybeClose]);

  useEffect(() => {
    if (!navigated.current || closed.current) return;
    const path = TARGETS[targetRef.current].path;
    if (pathname?.startsWith(path) && sheetReady.current) {
      maybeClose();
    }
  }, [pathname, maybeClose]);

  useEffect(() => {
    const open = (next: CinemaTarget) => {
      if (busy.current) return;
      busy.current = true;
      closed.current = false;
      navigated.current = false;
      sheetReady.current = false;
      targetRef.current = next;
      setTarget(next);
      clearTimers();
      setTyped("");
      setPhase("in");

      const dest = TARGETS[next].path;
      router.prefetch(dest);

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        navigated.current = true;
        setTyped(TITLE);
        setPhase("hold");
        router.push(dest);
        later(() => {
          sheetReady.current = true;
          closeCinema();
        }, 80);
        return;
      }

      later(() => {
        setPhase("type");
        let i = 0;
        const tick = () => {
          i += 1;
          setTyped(TITLE.slice(0, i));
          if (i < TITLE.length) {
            later(tick, TYPE_MS);
            return;
          }
          setPhase("hold");
          later(() => {
            navigated.current = true;
            router.push(dest);
            maybeClose();
            later(() => {
              sheetReady.current = true;
              maybeClose();
            }, MAX_WAIT_MS);
          }, HOLD_AFTER_TYPE_MS);
        };
        later(tick, 50);
      }, 100);
    };

    const onSheet = () => open("sheet");
    const onAptitude = () => open("aptitude");
    window.addEventListener(LOOP_OPEN_SHEET_CINEMA, onSheet);
    window.addEventListener(LOOP_OPEN_APTITUDE_CINEMA, onAptitude);
    return () => {
      window.removeEventListener(LOOP_OPEN_SHEET_CINEMA, onSheet);
      window.removeEventListener(LOOP_OPEN_APTITUDE_CINEMA, onAptitude);
      clearTimers();
    };
  }, [clearTimers, closeCinema, later, maybeClose, router]);

  if (!mounted || phase === "idle") return null;

  const rootClass = [
    "loop-sheet-cinema",
    phase === "out" ? "is-out" : "is-on",
  ].join(" ");

  return createPortal(
    <div className={rootClass} role="presentation" aria-hidden>
      <AptitudeCinemaShader className="loop-sheet-cinema__shader absolute inset-0" />
      <div className="loop-sheet-cinema__scrim" />
      <div className="loop-sheet-cinema__copy">
        <p className="loop-sheet-cinema__kicker">{TARGETS[target].kicker}</p>
        <p className="loop-sheet-cinema__title" aria-live="polite">
          <span className="loop-sheet-cinema__typed">{typed}</span>
          {(phase === "type" || phase === "hold") && (
            <span className="loop-sheet-cinema__caret" />
          )}
        </p>
      </div>
    </div>,
    document.body,
  );
}

export function openLoopSheetCinema() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(LOOP_OPEN_SHEET_CINEMA));
}

export function openLoopAptitudeCinema() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(LOOP_OPEN_APTITUDE_CINEMA));
}

export function signalLoopSheetReady() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(LOOP_SHEET_READY));
}
