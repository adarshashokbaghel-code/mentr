"use client";

import { useSmoothScroll } from "@/components/smooth-scroll";
import { LINKEDIN_URL } from "@/lib/seo";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { canUseWebGL } from "./library-quality";
import { TAPES, tapeEmbed, tapeThumb, tapeWatch } from "./tapes";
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
        {touch
          ? "The stick walks. Drag the hall to look. A cassette plays on the screen."
          : "WASD walks. Drag to look. Click a cassette, then sit and watch."}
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
  const [filmId, setFilmId] = useState<string | null>(null);
  const [seated, setSeated] = useState(false);
  const pickedRef = useRef<string | null>(null);
  const readingRef = useRef(false);
  const searchRef = useRef(false);
  const filmRef = useRef<string | null>(null);
  const seatedRef = useRef(false);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGLineElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const keysRef = useRef<HTMLDivElement>(null);
  const youRef = useRef<HTMLSpanElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const previewImgRef = useRef<HTMLImageElement>(null);
  const previewTitleRef = useRef<HTMLParagraphElement>(null);
  const previewAboutRef = useRef<HTMLParagraphElement>(null);
  pickedRef.current = picked;
  readingRef.current = reading;
  searchRef.current = search;
  filmRef.current = filmId;
  seatedRef.current = seated;
  const active = VOLUMES.find((volume) => volume.href === picked) ?? null;
  const film = TAPES.find((tape) => tape.id === filmId) ?? null;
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
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        setSearch(true);
        return;
      }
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
      if (seatedRef.current) {
        setSeated(false);
        return;
      }
      if (readingRef.current) {
        setReading(false);
        setPage(0);
        return;
      }
      if (pickedRef.current) {
        setPicked(null);
        return;
      }
      if (filmRef.current) {
        setFilmId(null);
        if (frameRef.current) frameRef.current.src = "about:blank";
        return;
      }
      router.push("/loop");
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [router]);

  useEffect(() => {
    if (webgl !== true) return;
    let frame = 0;
    const tick = () => {
      const card = cardRef.current;
      const line = lineRef.current;
      const dot = dotRef.current;
      const anchor = librarySession.anchor;
      const show =
        (Boolean(pickedRef.current) && (readingRef.current || anchor.visible)) || Boolean(filmRef.current);
      if (card) {
        const width = card.offsetWidth || 232;
        const narrow = window.innerWidth < 720;
        let left = anchor.x + 36;
        let top = anchor.y - 28;
        if (narrow) {
          left = window.innerWidth - width - 16;
          top = 56;
        } else if (readingRef.current || seatedRef.current) {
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
          const visible = show && !readingRef.current && !seatedRef.current && !narrow ? "1" : "0";
          line.setAttribute("stroke-opacity", visible);
          dot.setAttribute("fill-opacity", visible);
        }
      }
      const you = youRef.current;
      if (you) {
        const feet = librarySession.feet;
        const u = (feet.x - -4.6) / (14.2 - -4.6);
        const v = (feet.z + 13.2) / (3.2 + 13.2);
        you.style.left = `${Math.min(1, Math.max(0, u)) * 100}%`;
        you.style.top = `${Math.min(1, Math.max(0, v)) * 100}%`;
        you.style.transform = `translate(-50%, -50%) rotate(${-librarySession.yaw}rad)`;
      }
      const preview = previewRef.current;
      const shown = librarySession.preview;
      if (preview) {
        const tape = shown.on && !filmRef.current ? TAPES.find((item) => item.id === shown.id) : undefined;
        if (!tape) {
          preview.style.opacity = "0";
        } else {
          const width = preview.offsetWidth || 280;
          const height = preview.offsetHeight || 220;
          let left = shown.x + 28;
          let top = shown.y - height * 0.35;
          if (left + width > window.innerWidth - 16) left = shown.x - width - 28;
          left = Math.max(16, Math.min(left, window.innerWidth - width - 16));
          top = Math.max(16, Math.min(top, window.innerHeight - height - 16));
          preview.style.transform = `translate(${left}px, ${top}px)`;
          preview.style.opacity = "1";
          if (preview.dataset.id !== tape.id) {
            preview.dataset.id = tape.id;
            if (previewImgRef.current) previewImgRef.current.src = tapeThumb(tape.id);
            if (previewTitleRef.current) previewTitleRef.current.textContent = tape.title;
            if (previewAboutRef.current) previewAboutRef.current.textContent = tape.about;
          }
        }
      }
      const screen = librarySession.screen;
      const player = frameRef.current;
      if (player) {
        const showScreen = Boolean(filmRef.current) && screen.on && !searchRef.current;
        player.style.left = "0px";
        player.style.top = "0px";
        player.style.width = "960px";
        player.style.height = "540px";
        player.style.transformOrigin = "0 0";
        player.style.transform = screen.transform;
        player.style.visibility = showScreen ? "visible" : "hidden";
        player.style.pointerEvents = showScreen ? "auto" : "none";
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

  const play = (id: string) => {
    setFilmId(id);
    setPicked(null);
    setReading(false);
    setPage(0);
    const frame = frameRef.current;
    if (frame) frame.src = tapeEmbed(id);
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
            filmId={filmId}
            seated={seated}
            onPick={pick}
            onTurn={turn}
            onRegister={() => setSearch(true)}
            onClaim={(href) => {
              setPicked(href);
              setPage(0);
              setReading(true);
              setSeated(false);
            }}
            onReady={() => setCreated(true)}
            onProgress={reportProgress}
            onPlay={play}
            onSit={() => {
              setSeated(true);
              if (filmRef.current) return;
              const id = TAPES[0]?.id;
              if (!id) return;
              setFilmId(id);
              const frame = frameRef.current;
              if (frame) frame.src = tapeEmbed(id);
            }}
          />
          <iframe
            ref={frameRef}
            title={film?.title ?? "Hash and Hashmap"}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute z-20 bg-black"
            style={{ border: 0, visibility: "hidden", pointerEvents: "none" }}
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

          {search || reading || seated || touch ? null : (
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
            <p className="mt-2 font-loop text-[11px] text-white/55">Arrows walk. Drag looks. ⌘S searches.</p>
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
            {film ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <p className="font-loop-mono text-[10px] uppercase tracking-[0.16em] text-[#e8d6b0]">Hash and Hashmap</p>
                  <button
                    type="button"
                    onClick={() => {
                      setFilmId(null);
                      setSeated(false);
                      if (frameRef.current) frameRef.current.src = "about:blank";
                    }}
                    className="font-loop text-xs text-white/60 transition hover:text-white"
                  >
                    Back
                  </button>
                </div>
                <h2 className="mt-1 font-loop text-[17px] font-medium leading-5 tracking-[-0.03em]">{film.title}</h2>
                <p className="mt-2 font-loop text-[12px] leading-5 text-white/70">
                  {seated
                    ? "You are in the chair. Click play on the screen. Esc stands up."
                    : "The cover is on the screen. Sit in the chair, then click play."}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSeated((value) => !value)}
                    className="inline-flex h-8 items-center rounded-[6px] bg-[#e8d6b0] px-3 font-loop text-[12px] font-medium text-[#16130f]"
                  >
                    {seated ? "Stand" : "Sit and watch"}
                  </button>
                  <a
                    href={tapeWatch(film.id)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 items-center rounded-[6px] border border-white/20 px-3 font-loop text-[12px] text-white"
                  >
                    YouTube
                  </a>
                </div>
              </>
            ) : active ? (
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
          <div
            ref={previewRef}
            className="pointer-events-none absolute left-0 top-0 z-30 w-[280px] overflow-hidden rounded-xl border border-white/20 bg-black/40 opacity-0 shadow-[0_18px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl"
          >
            <img ref={previewImgRef} alt="" className="aspect-video w-full object-cover" />
            <div className="px-3 py-2.5">
              <p className="font-loop-mono text-[10px] uppercase tracking-[0.16em] text-[#e8d6b0]">Hash and Hashmap</p>
              <p ref={previewTitleRef} className="mt-1 font-loop text-[15px] font-medium leading-5 tracking-[-0.03em]" />
              <p ref={previewAboutRef} className="mt-1 font-loop text-[12px] leading-5 text-white/75" />
            </div>
          </div>
          </>
          )}

          {reading && !search && active?.kind === "Post" ? (
            <aside className="absolute bottom-24 right-4 top-16 z-40 flex w-[min(400px,calc(100%-2rem))] flex-col overflow-hidden rounded-xl bg-white text-[#191919] shadow-[0_18px_50px_rgba(0,0,0,0.45)] sm:bottom-6">
              <div className="relative h-[92px] shrink-0 bg-[linear-gradient(100deg,#004182_0%,#0a66c2_55%,#70b5f9_100%)]">
                <img
                  src="/loop-mark.png"
                  alt=""
                  className="absolute bottom-[-22px] left-4 h-16 w-16 rounded-lg border-2 border-white bg-black object-contain p-1"
                />
              </div>
              <div className="flex items-start justify-between gap-3 px-4 pt-8">
                <div className="min-w-0">
                  <h2 className="font-loop text-[20px] font-medium leading-6 tracking-[-0.03em]">Mentr by Paprly</h2>
                  <p className="mt-1 font-loop text-[13px] leading-5 text-[#333]">
                    Building Loop, free timed Python practice, and a compiler that runs in the browser.
                  </p>
                  <p className="mt-1 font-loop text-[12px] text-[#5c5c5c]">Bengaluru · Company</p>
                </div>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#0a66c2] px-3 py-1.5 font-loop text-[12px] font-medium text-white"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden>
                    <path
                      fill="currentColor"
                      d="M4.7 9.2h3.1V20H4.7V9.2zM6.25 4c1 0 1.8.8 1.8 1.8S7.25 7.6 6.25 7.6 4.45 6.8 4.45 5.8 5.25 4 6.25 4zM10.2 9.2h3v1.48h.04c.42-.8 1.44-1.64 2.96-1.64 3.16 0 3.75 2.08 3.75 4.78V20h-3.1v-5.36c0-1.28-.02-2.92-1.78-2.92-1.78 0-2.05 1.4-2.05 2.84V20H10.2V9.2z"
                    />
                  </svg>
                  Open
                </a>
              </div>
              <div className="mt-3 min-h-0 flex-1 overflow-y-auto border-t border-black/8 px-4 py-3">
                <p className="font-loop text-[14px] font-medium">About</p>
                <div className="mt-2 space-y-3">
                  {active.sheets.map((sheet) => (
                    <p key={sheet.slice(0, 24)} className="font-loop text-[14px] leading-6 text-[#191919]">
                      {sheet}
                    </p>
                  ))}
                </div>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 font-loop text-[13px] font-medium text-[#0a66c2]"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
                    <path
                      fill="currentColor"
                      d="M4.7 9.2h3.1V20H4.7V9.2zM6.25 4c1 0 1.8.8 1.8 1.8S7.25 7.6 6.25 7.6 4.45 6.8 4.45 5.8 5.25 4 6.25 4zM10.2 9.2h3v1.48h.04c.42-.8 1.44-1.64 2.96-1.64 3.16 0 3.75 2.08 3.75 4.78V20h-3.1v-5.36c0-1.28-.02-2.92-1.78-2.92-1.78 0-2.05 1.4-2.05 2.84V20H10.2V9.2z"
                    />
                  </svg>
                  See the company page on LinkedIn
                </a>
              </div>
            </aside>
          ) : null}
          {search ? (
            <RegisterVisor
              onClose={() => setSearch(false)}
              onChoose={(href) => {
                setPicked(href);
                setPage(0);
                setReading(true);
                setSeated(false);
                setSearch(false);
              }}
            />
          ) : null}
          {search || reading || seated ? null : (
            <div className="absolute bottom-24 right-4 z-30 w-48 rounded-md border border-white/20 bg-[#120e0b]/90 p-2 backdrop-blur-md sm:bottom-6">
              <div className="flex items-center justify-between px-0.5">
                <p className="font-loop-mono text-[9px] uppercase tracking-[0.16em] text-[#e8d6b0]">Map</p>
                <p className="font-loop-mono text-[9px] tracking-[0.14em] text-[#e8d6b0]">N</p>
              </div>
              <div className="relative mt-1 h-52 w-full overflow-hidden rounded-[2px] bg-black/45">
                <span className="absolute left-[7%] top-0 flex h-[13%] w-[34%] items-end bg-white/15 p-0.5 font-loop text-[8px] leading-none text-white/75">
                  Archive
                </span>
                <span className="absolute left-[20%] top-[13%] h-[17%] w-[9%] bg-[#e8d6b0]/40" />
                <span className="absolute left-0 top-[30%] flex h-[60%] w-[48%] items-end bg-white/10 p-1 font-loop text-[8px] leading-none text-white/70">
                  Screen
                </span>
                <span className="absolute left-[49%] top-[59%] flex h-[29%] w-[27%] items-end bg-white/12 p-1 font-loop text-[8px] leading-none text-white/70">
                  Stacks
                </span>
                <span className="absolute left-[70%] top-[23%] flex h-[42%] w-[29%] items-end bg-[#e8d6b0]/20 p-1 font-loop text-[8px] leading-none text-[#e8d6b0]">
                  Reading
                </span>
                <span
                  ref={youRef}
                  className="absolute z-10 h-0 w-0 border-x-[5px] border-b-[10px] border-x-transparent border-b-[#ffe7c2] drop-shadow-[0_0_6px_#e8d6b0]"
                />
              </div>
            </div>
          )}
          {touch && !reading && !seated ? <MoveStick /> : null}
        </div>
      ) : null}
      {cover === "off" ? null : <BootCover progress={assetProgress} fading={cover === "fade"} touch={touch} />}
    </div>
  );
}
