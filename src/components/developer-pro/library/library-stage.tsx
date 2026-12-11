"use client";

import { useSmoothScroll } from "@/components/smooth-scroll";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { canUseWebGL } from "./library-quality";
import { librarySession, VOLUMES, volumeIsExternal, volumeSpreads, type Volume } from "./volumes";

const RegisterVisor = dynamic(() => import("./register-visor").then((mod) => mod.RegisterVisor), {
  ssr: false,
});

const LibraryRoom = dynamic(() => import("./library-room").then((mod) => mod.LibraryRoom), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-[#120e0b]" />,
});

function VolumeLink({
  volume,
  className,
  children,
}: {
  volume: Volume;
  className: string;
  children: ReactNode;
}) {
  if (volumeIsExternal(volume.href)) {
    return (
      <a className={className} href={volume.href} target="_blank" rel="noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link className={className} href={volume.href}>
      {children}
    </Link>
  );
}

function BootCover({ progress, fading, touch }: { progress: number; fading: boolean; touch: boolean }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0.05, progress / 100)})`;
  }, [progress]);
  return (
    <div
      className={`absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#120e0b] transition-opacity duration-700 ${fading ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      <p className="font-loop-mono text-[11px] uppercase tracking-[0.22em] text-[#e8d6b0]">Library</p>
      <p className="mt-3 font-loop text-2xl font-medium tracking-[-0.04em]">Entering the hall</p>
      <div className="mt-8 h-px w-48 overflow-hidden bg-white/15">
        <div ref={bar} className="h-full w-full origin-left scale-x-0 bg-[#e8d6b0]" />
      </div>
      <p className="mt-6 max-w-[18rem] px-6 text-center font-loop text-sm leading-6 text-white/55">
        {touch ? "The stick walks. Drag the hall to look." : "WASD or the arrows walk. Drag to look."}
      </p>
    </div>
  );
}

function MoveStick() {
  const base = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = base.current;
    const knobEl = knob.current;
    if (!el || !knobEl) return;
    let pointer = -1;
    const place = (clientX: number, clientY: number) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const max = rect.width * 0.32;
      const len = Math.hypot(dx, dy) || 1;
      const clamped = Math.min(len, max);
      dx = (dx / len) * clamped;
      dy = (dy / len) * clamped;
      knobEl.style.transform = `translate(${dx}px, ${dy}px)`;
      librarySession.stick.x = dx / max;
      librarySession.stick.z = -dy / max;
    };
    const down = (event: PointerEvent) => {
      pointer = event.pointerId;
      place(event.clientX, event.clientY);
      try {
        el.setPointerCapture(event.pointerId);
      } catch {
        /* The pointer can already be gone on a fast tap. */
      }
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      place(event.clientX, event.clientY);
    };
    const end = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      pointer = -1;
      knobEl.style.transform = "translate(0px, 0px)";
      librarySession.stick.x = 0;
      librarySession.stick.z = 0;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", end);
      el.removeEventListener("pointercancel", end);
      librarySession.stick.x = 0;
      librarySession.stick.z = 0;
    };
  }, []);
  return (
    <div className="absolute bottom-6 left-5 z-30 touch-none sm:left-8">
      <div
        ref={base}
        aria-label="Walk"
        className="flex h-28 w-28 items-center justify-center rounded-full border border-white/20 bg-[#16130f]/50"
      >
        <div ref={knob} className="h-11 w-11 rounded-full bg-[#e8d6b0]/90" />
      </div>
    </div>
  );
}

export function LibraryStage() {
  const router = useRouter();
  const smooth = useSmoothScroll();
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [touch, setTouch] = useState(false);
  const [created, setCreated] = useState(false);
  const [entered, setEntered] = useState(false);
  const [cover, setCover] = useState<"on" | "fade" | "off">("on");
  const [assetProgress, setAssetProgress] = useState(0);
  const born = useRef(0);
  const createdRef = useRef(false);
  createdRef.current = created;
  const reportProgress = useCallback((value: number) => {
    if (createdRef.current) return;
    setAssetProgress((current) => (value > current ? value : current));
  }, []);
  const [picked, setPicked] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState(false);
  const pickedRef = useRef<string | null>(null);
  const readingRef = useRef(false);
  const searchRef = useRef(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGLineElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const keysRef = useRef<HTMLDivElement>(null);
  pickedRef.current = picked;
  readingRef.current = reading;
  searchRef.current = search;
  const active = VOLUMES.find((volume) => volume.href === picked) ?? null;
  const spreadsRef = useRef(1);
  spreadsRef.current = active ? volumeSpreads(active) : 1;
  const spreads = spreadsRef.current;

  useEffect(() => {
    born.current = performance.now();
    setWebgl(canUseWebGL());
    const media = window.matchMedia("(pointer: coarse), (max-width: 1024px)");
    const apply = () => setTouch(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (webgl === false) setCover("off");
  }, [webgl]);

  useEffect(() => {
    if (webgl !== true || !created) return;
    const waited = performance.now() - born.current;
    const delay = Math.max(180, 800 - waited);
    const open = window.setTimeout(() => setEntered(true), delay);
    return () => window.clearTimeout(open);
  }, [webgl, created]);

  useEffect(() => {
    if (webgl !== true) return;
    const safety = window.setTimeout(() => setEntered(true), 12000);
    return () => window.clearTimeout(safety);
  }, [webgl]);

  useEffect(() => {
    if (!created) return;
    setAssetProgress(100);
  }, [created]);

  useEffect(() => {
    if (!entered) return;
    setCover("fade");
    const hide = window.setTimeout(() => setCover("off"), 720);
    return () => window.clearTimeout(hide);
  }, [entered]);

  useEffect(() => {
    smooth?.beginScrub();
    document.documentElement.classList.add("overflow-hidden");
    return () => {
      smooth?.endScrub();
      document.documentElement.classList.remove("overflow-hidden");
      document.body.classList.remove("cursor-pointer");
      librarySession.stick.x = 0;
      librarySession.stick.z = 0;
      librarySession.anchor.visible = false;
      librarySession.goto = null;
      librarySession.wheel = 0;
    };
  }, [smooth]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (searchRef.current) {
        if (event.key === "Escape") setSearch(false);
        return;
      }
      if (readingRef.current && event.code === "ArrowRight") {
        event.preventDefault();
        setPage((current) => Math.min(spreadsRef.current - 1, current + 1));
        return;
      }
      if (readingRef.current && event.code === "ArrowLeft") {
        event.preventDefault();
        setPage((current) => Math.max(0, current - 1));
        return;
      }
      if (event.key !== "Escape") return;
      if (readingRef.current) {
        setReading(false);
        setPage(0);
        return;
      }
      if (pickedRef.current) {
        setPicked(null);
        return;
      }
      router.push("/loop");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  useEffect(() => {
    if (webgl !== true) return;
    let frame = 0;
    const tick = () => {
      const card = cardRef.current;
      const line = lineRef.current;
      const dot = dotRef.current;
      const anchor = librarySession.anchor;
      const show = Boolean(pickedRef.current) && (readingRef.current || anchor.visible);
      if (card) {
        const width = card.offsetWidth || 232;
        const narrow = window.innerWidth < 720;
        let left = anchor.x + 36;
        let top = anchor.y - 28;
        if (narrow) {
          left = window.innerWidth - width - 16;
          top = 56;
        } else if (readingRef.current) {
          left = window.innerWidth - width - 28;
        } else if (left + width > window.innerWidth - 16) {
          left = anchor.x - width - 36;
        }
        left = Math.max(16, Math.min(left, window.innerWidth - width - 16));
        top = Math.max(56, Math.min(top, window.innerHeight - card.offsetHeight - 16));
        card.style.transform = `translate(${left}px, ${top}px)`;
        card.style.opacity = show ? "1" : "0";
        card.style.pointerEvents = show ? "auto" : "none";
        if (line && dot) {
          const x2 = left > anchor.x ? left : left + width;
          const y2 = top + 36;
          line.setAttribute("x1", String(anchor.x));
          line.setAttribute("y1", String(anchor.y));
          line.setAttribute("x2", String(x2));
          line.setAttribute("y2", String(y2));
          dot.setAttribute("cx", String(anchor.x));
          dot.setAttribute("cy", String(anchor.y));
          const visible = show && !readingRef.current && !narrow ? "1" : "0";
          line.setAttribute("stroke-opacity", visible);
          dot.setAttribute("fill-opacity", visible);
        }
      }
      const held = librarySession.held;
      keysRef.current?.querySelectorAll<HTMLElement>("[data-key]").forEach((el) => {
        const key = el.dataset.key;
        const on = key === "w" || key === "a" || key === "s" || key === "d" ? held[key] : false;
        el.dataset.on = on ? "true" : "false";
      });
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [webgl]);

  const pick = (href: string | null) => {
    setPicked(href);
    setReading(false);
    setPage(0);
  };

  const turn = (dir: 1 | -1) => {
    setPage((current) => Math.max(0, Math.min(spreadsRef.current - 1, current + dir)));
  };

  return (
    <div className="fixed inset-0 z-[80] touch-none bg-[#120e0b] text-white" data-lenis-prevent>
      {webgl === false ? (
        <div className="mx-auto flex h-full w-full max-w-[720px] touch-auto flex-col overflow-y-auto px-4 py-8">
          <Link href="/loop" className="font-loop text-sm text-white/70">
            Back to Loop
          </Link>
          <h1 className="mt-6 font-loop text-3xl font-medium tracking-[-0.04em]">Content library</h1>
          <ul className="mt-8 border-t border-white/15">
            {VOLUMES.map((volume) => (
              <li key={volume.href} className="border-b border-white/15">
                <VolumeLink
                  volume={volume}
                  className="flex items-baseline justify-between gap-4 py-3.5 font-loop text-[15px] font-medium"
                >
                  {volume.title}
                  <span className="font-loop-mono text-[11px] uppercase tracking-[0.08em] text-white/50">{volume.kind}</span>
                </VolumeLink>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {webgl ? (
        <div className={`absolute inset-0 transition-opacity duration-700 ${entered ? "opacity-100" : "opacity-0"}`}>
          <LibraryRoom
            picked={picked}
            reading={reading}
            searching={search}
            page={page}
            onPick={pick}
            onTurn={turn}
            onRegister={() => setSearch(true)}
            onReady={() => setCreated(true)}
            onProgress={reportProgress}
          />
          <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_60%,rgba(0,0,0,0.28))]" />

          {search ? null : (
          <Link
            href="/loop"
            className="absolute left-5 top-5 z-30 font-loop text-sm text-white/80 transition hover:text-white sm:left-8 sm:top-8"
          >
            ← Loop
          </Link>
          )}

          {search || reading || touch ? null : (
          <div ref={keysRef} className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2 text-center">
            <div className="mb-1 flex justify-center">
              <span
                data-key="w"
                data-on="false"
                className="inline-flex h-8 w-8 items-center justify-center rounded border border-white/25 bg-white/10 font-loop-mono text-[11px] text-white/80 data-[on=true]:border-[#e8d6b0] data-[on=true]:bg-[#e8d6b0] data-[on=true]:text-[#16130f]"
              >
                W
              </span>
            </div>
            <div className="flex justify-center gap-1">
              {(["a", "s", "d"] as const).map((key) => (
                <span
                  key={key}
                  data-key={key}
                  data-on="false"
                  className="inline-flex h-8 w-8 items-center justify-center rounded border border-white/25 bg-white/10 font-loop-mono text-[11px] uppercase text-white/80 data-[on=true]:border-[#e8d6b0] data-[on=true]:bg-[#e8d6b0] data-[on=true]:text-[#16130f]"
                >
                  {key}
                </span>
              ))}
            </div>
            <p className="mt-2 font-loop text-[11px] text-white/55">Arrows walk. Drag looks. Wheel scrolls you forward.</p>
          </div>
          )}

          {reading && !search && active ? (
            <div className="absolute bottom-6 left-1/2 z-30 flex max-w-[calc(100%-2rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => turn(-1)}
                disabled={page === 0}
                className="inline-flex h-9 items-center rounded-full border border-white/25 bg-[#16130f]/80 px-3 font-loop text-[13px] text-white backdrop-blur-md disabled:opacity-30"
              >
                Previous page
              </button>
              <button
                type="button"
                onClick={() => turn(1)}
                disabled={page >= spreads - 1}
                className="inline-flex h-9 items-center rounded-full bg-[#e8d6b0] px-3 font-loop text-[13px] font-medium text-[#16130f] disabled:opacity-30"
              >
                {page === 0 ? "Turn page" : "Next page"}
              </button>
              <VolumeLink
                volume={active}
                className="inline-flex h-9 items-center rounded-full border border-white/25 bg-[#16130f]/80 px-3 font-loop text-[13px] text-white backdrop-blur-md"
              >
                {active.detail}
              </VolumeLink>
              <button
                type="button"
                onClick={() => {
                  setReading(false);
                  setPage(0);
                }}
                className="inline-flex h-9 items-center rounded-full px-3 font-loop text-[13px] text-white/70"
              >
                Close book
              </button>
            </div>
          ) : null}

          {search ? null : (
          <>
          <svg className="pointer-events-none absolute inset-0 z-20 h-full w-full" aria-hidden>
            <line ref={lineRef} stroke="#e8d6b0" strokeWidth="1.25" strokeOpacity="0" />
            <circle ref={dotRef} r="3.5" fill="#e8d6b0" fillOpacity="0" />
          </svg>

          <div
            ref={cardRef}
            className="pointer-events-none absolute left-0 top-0 z-30 w-[min(232px,calc(100vw-2rem))] rounded-md border border-[#e8d6b0]/45 bg-[#16130f]/92 p-3 opacity-0 shadow-[0_16px_40px_rgba(0,0,0,0.45)] backdrop-blur-md"
          >
            {active ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <p className="font-loop-mono text-[10px] uppercase tracking-[0.16em] text-[#e8d6b0]">{active.kind}</p>
                  <button
                    type="button"
                    onClick={() => pick(null)}
                    className="font-loop text-xs text-white/60 transition hover:text-white"
                  >
                    Back
                  </button>
                </div>
                <h2 className="mt-1 font-loop text-[17px] font-medium leading-5 tracking-[-0.03em]">{active.title}</h2>
                <p className="mt-2 font-loop text-[12px] leading-5 text-white/70">
                  {reading ? "The book is on the table. Turn the page, or open the piece." : active.blurb}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {reading ? (
                    <>
                      <button
                        type="button"
                        onClick={() => turn(-1)}
                        disabled={page === 0}
                        className="inline-flex h-8 items-center rounded-[6px] border border-white/20 px-2.5 font-loop text-[12px] text-white disabled:opacity-30"
                      >
                        Prev
                      </button>
                      <button
                        type="button"
                        onClick={() => turn(1)}
                        disabled={page >= spreads - 1}
                        className="inline-flex h-8 items-center rounded-[6px] bg-[#e8d6b0] px-2.5 font-loop text-[12px] font-medium text-[#16130f] disabled:opacity-30"
                      >
                        {page === 0 ? "Turn page" : "Next"}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setPage(0);
                        setReading(true);
                      }}
                      className="inline-flex h-8 items-center rounded-[6px] bg-[#e8d6b0] px-3 font-loop text-[12px] font-medium text-[#16130f]"
                    >
                      Read
                    </button>
                  )}
                  <VolumeLink
                    volume={active}
                    className="inline-flex h-8 items-center rounded-[6px] border border-white/20 px-3 font-loop text-[12px] text-white"
                  >
                    {active.detail}
                  </VolumeLink>
                  {reading ? (
                    <button
                      type="button"
                      onClick={() => {
                        setReading(false);
                        setPage(0);
                      }}
                      className="inline-flex h-8 items-center rounded-[6px] px-2 font-loop text-[12px] text-white/60"
                    >
                      Close book
                    </button>
                  ) : null}
                </div>
                {reading ? (
                  <p className="mt-2 font-loop-mono text-[10px] uppercase tracking-[0.14em] text-white/40">
                    Page {page + 1} / {spreads}
                  </p>
                ) : null}
              </>
            ) : null}
          </div>
          </>
          )}

          {search ? (
            <RegisterVisor
              onClose={() => setSearch(false)}
              onChoose={(href) => {
                pick(href);
                setSearch(false);
              }}
            />
          ) : null}
          {touch && !reading ? <MoveStick /> : null}
        </div>
      ) : null}
      {cover === "off" ? null : <BootCover progress={assetProgress} fading={cover === "fade"} touch={touch} />}
    </div>
  );
}
