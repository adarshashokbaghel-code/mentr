"use client";

import { DEMO_MAIN } from "@/components/learn-python/compiler/use-python-files";
import { cn } from "@/lib/utils";
import { ChevronRight, FileCode, Folder, FolderOpen, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

type Beat = {
  target: string;
  title: string;
  body: string;
  greetings: boolean;
  maths: boolean;
  press: boolean;
  ms: number;
};

const BEATS: Beat[] = [
  {
    target: "preview-demo",
    title: "Folders demo",
    body: "Adds sample greetings/ and maths/ folders to your workspace. Delete anytime.",
    greetings: false,
    maths: false,
    press: true,
    ms: 1500,
  },
  {
    target: "greetings",
    title: "Sidebar",
    body: "Folders use the same explorer as your own files.",
    greetings: false,
    maths: false,
    press: true,
    ms: 1400,
  },
  {
    target: "hello",
    title: "hello.py",
    body: "Each folder can hold modules you import from main.py.",
    greetings: true,
    maths: false,
    press: true,
    ms: 1500,
  },
  {
    target: "score",
    title: "score.py",
    body: "Second package defines average(marks).",
    greetings: true,
    maths: true,
    press: true,
    ms: 1500,
  },
  {
    target: "editor",
    title: "main.py",
    body: "Run uses the file you have open. Imports pull from both folders.",
    greetings: true,
    maths: true,
    press: false,
    ms: 2000,
  },
  {
    target: "run",
    title: "Run output",
    body: "Ctrl/⌘ + Enter runs code. input() types in the Output panel.",
    greetings: true,
    maths: true,
    press: true,
    ms: 2200,
  },
];

function boxIn(stage: HTMLElement, el: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== stage) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

function TourFile({
  name,
  depth,
  selected,
  tour,
  light,
}: {
  name: string;
  depth: number;
  selected?: boolean;
  tour: string;
  light: boolean;
}) {
  return (
    <div
      data-tour={tour}
      className={cn(
        "flex items-center gap-1.5 py-0.5 pr-1",
        selected && (light ? "bg-[#3d84c6]/10 shadow-[inset_2px_0_0_0_#3d84c6]" : "bg-white/10 shadow-[inset_2px_0_0_0_#7eb6ea]"),
      )}
      style={{ paddingLeft: 6 + depth * 10 }}
    >
      <span className="w-3" />
      <FileCode className="h-3 w-3 shrink-0 text-[#3d84c6]" />
      <span className={cn("truncate font-mono text-[11px]", light ? "text-ink" : "text-white/90")}>{name}</span>
    </div>
  );
}

function TourFolder({
  name,
  open,
  tour,
  light,
  depth = 0,
}: {
  name: string;
  open: boolean;
  tour: string;
  light: boolean;
  depth?: number;
}) {
  return (
    <div
      data-tour={tour}
      className="flex items-center gap-1 py-0.5 pr-1"
      style={{ paddingLeft: 6 + depth * 10 }}
    >
      <ChevronRight className={cn("h-2.5 w-2.5 transition", open && "rotate-90", light ? "text-[#6b7c90]" : "text-white/45")} />
      {open ? <FolderOpen className="h-3 w-3 shrink-0 text-[#c2410c]" /> : <Folder className="h-3 w-3 shrink-0 text-[#c2410c]" />}
      <span className={cn("truncate font-mono text-[11px]", light ? "text-ink" : "text-white/90")}>{name}</span>
    </div>
  );
}

export function CompilerTour({ light, onClose, onPreview }: { light: boolean; onClose: () => void; onPreview: () => void }) {
  const [beat, setBeat] = useState(0);
  const [pressing, setPressing] = useState(false);
  const [cam, setCam] = useState({ x: 0, y: 0 });
  const [cursor, setCursor] = useState({ x: 48, y: 36 });
  const [spot, setSpot] = useState({ x: 16, y: 12, w: 140, h: 36 });
  const frameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const step = BEATS[beat] ?? BEATS[0];
  const showTree = beat > 0;
  const showOutput = beat >= BEATS.length - 1;
  const activeFile = beat >= 4 ? "main.py" : beat >= 3 ? "maths/score.py" : beat >= 2 ? "greetings/hello.py" : "main.py";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const stage = stageRef.current;
    const el = stage?.querySelector<HTMLElement>(`[data-tour="${step.target}"]`);
    if (!frame || !stage || !el) return;
    const box = boxIn(stage, el);
    const scale = 1.32;
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    const minX = frame.clientWidth - stage.offsetWidth * scale;
    const minY = frame.clientHeight - stage.offsetHeight * scale;
    setCam({
      x: Math.max(minX, Math.min(4, frame.clientWidth / 2 - cx * scale)),
      y: Math.max(minY, Math.min(4, frame.clientHeight / 2 - cy * scale)),
    });
    setCursor({ x: box.x + Math.min(box.w * 0.72, box.w - 6), y: box.y + box.h * 0.55 });
    setSpot({ x: box.x - 3, y: box.y - 3, w: box.w + 6, h: box.h + 6 });
  }, [beat, step.target, showTree, step.greetings, step.maths, showOutput]);

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];
    setPressing(false);
    const later = (ms: number, fn: () => void) => {
      timers.push(
        window.setTimeout(() => {
          if (!cancelled) fn();
        }, ms),
      );
    };
    if (step.press) {
      later(600, () => {
        setPressing(true);
        later(140, () => setPressing(false));
      });
    }
    if (beat < BEATS.length - 1) {
      later(step.ms + (step.press ? 600 : 200), () => setBeat((n) => Math.min(BEATS.length - 1, n + 1)));
    }
    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [beat, step]);

  const motion = "motion-safe:duration-[550ms] motion-safe:ease-[cubic-bezier(.22,.8,.24,1)]";
  const editor =
    activeFile === "greetings/hello.py"
      ? "def hello(name):\n    return f\"Hello, {name}\""
      : activeFile === "maths/score.py"
        ? "def average(marks):\n    return sum(marks) / len(marks)"
        : DEMO_MAIN.trimEnd();

  const panel = cn(
    "flex w-full max-w-[min(100vw,420px)] flex-col overflow-hidden border shadow-[0_16px_48px_rgba(0,0,0,0.22)]",
    light ? "border-[#c5d4e4] bg-white" : "border-white/12 bg-[#121a24]",
  );

  return (
    <div
      className={cn(
        "fixed inset-0 z-[280] flex items-end justify-center p-0 sm:items-center sm:p-4",
        light ? "bg-[#0c1218]/40" : "bg-black/55",
      )}
      role="dialog"
      aria-modal="true"
      aria-labelledby="py-tour-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={cn(panel, "max-h-[min(92dvh,640px)] sm:rounded-sm")}>
        <div
          className={cn(
            "flex shrink-0 items-start justify-between gap-3 border-b px-3 py-2.5 sm:px-4",
            light ? "border-[#e2eaf2]" : "border-white/10",
          )}
        >
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#3d84c6]">
              Quick tour · {beat + 1}/{BEATS.length}
            </p>
            <h2 id="py-tour-title" className={cn("mt-0.5 text-[15px] font-bold leading-snug", light ? "text-ink" : "text-white")}>
              {step.title}
            </h2>
            <p className={cn("mt-1 text-[12.5px] leading-snug", light ? "text-[#5d6b7c]" : "text-white/55")}>{step.body}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tour"
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border transition",
              light
                ? "border-[#d7e4f0] text-[#6b7c90] hover:bg-[#f4f8fc] hover:text-ink"
                : "border-white/12 text-white/50 hover:bg-white/8 hover:text-white",
            )}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div
          ref={frameRef}
          className={cn(
            "relative mx-3 my-2.5 h-[min(34dvh,200px)] min-h-[168px] overflow-hidden border sm:mx-4 sm:h-[240px]",
            light ? "border-[#d7e4f0] bg-[#eef3f9]" : "border-white/10 bg-[#0c1218]",
          )}
        >
          <div
            ref={stageRef}
            className={cn("absolute left-0 top-0 h-[480px] w-[760px] motion-safe:transition-transform", motion)}
            style={{ transform: `translate(${cam.x}px, ${cam.y}px) scale(1.32)`, transformOrigin: "0 0" }}
          >
            <div
              className={cn(
                "flex h-10 items-center gap-2 border-b px-2.5",
                light ? "border-[#d7e4f0] bg-white" : "border-white/10 bg-[#15202c]",
              )}
            >
              <span className="flex h-6 w-6 items-center justify-center bg-[#3d84c6] text-[9px] font-bold text-white">Py</span>
              <span className={cn("text-[12px] font-bold", light ? "text-ink" : "text-white")}>Compiler</span>
              <button
                type="button"
                data-tour="preview-demo"
                className="ml-1 inline-flex h-7 items-center border border-[#3d84c6]/40 bg-[#3d84c6] px-2 text-[11px] font-semibold text-white"
              >
                Preview demo
              </button>
              <button
                type="button"
                data-tour="run"
                className="ml-auto inline-flex h-7 items-center bg-[#163e66] px-2.5 text-[11px] font-semibold text-white"
              >
                Run
              </button>
            </div>
            <div className="flex h-[440px]">
              <aside
                className={cn(
                  "w-48 shrink-0 border-r transition-opacity",
                  showTree ? "opacity-100" : "opacity-35",
                  light ? "border-[#d7e4f0] bg-[#f7fafc]" : "border-white/10 bg-[#101820]",
                )}
              >
                <div className={cn("flex h-7 items-center border-b px-2", light ? "border-[#d7e4f0]" : "border-white/10")}>
                  <span className={cn("font-mono text-[9px] uppercase tracking-wider", light ? "text-[#6b7c90]" : "text-white/45")}>
                    Explorer
                  </span>
                </div>
                {showTree ? (
                  <div className="py-0.5">
                    <TourFolder name="greetings" open={step.greetings} tour="greetings" light={light} />
                    {step.greetings && (
                      <>
                        <TourFile name="__init__.py" depth={1} tour="init-hello" light={light} />
                        <TourFile name="hello.py" depth={1} tour="hello" light={light} selected={activeFile === "greetings/hello.py"} />
                      </>
                    )}
                    <TourFolder name="maths" open={step.maths} tour="maths" light={light} />
                    {step.maths && (
                      <>
                        <TourFile name="__init__.py" depth={1} tour="init-score" light={light} />
                        <TourFile name="score.py" depth={1} tour="score" light={light} selected={activeFile === "maths/score.py"} />
                      </>
                    )}
                    <TourFile name="main.py" depth={0} tour="main" light={light} selected={activeFile === "main.py"} />
                  </div>
                ) : (
                  <p className={cn("px-2 py-1.5 text-[11px]", light ? "text-[#6b7c90]" : "text-white/45")}>main.py</p>
                )}
              </aside>
              <div className={cn("flex min-w-0 flex-1 flex-col", light ? "bg-white" : "bg-[#1c2836]")}>
                <div data-tour="editor" className="min-h-0 flex-1">
                  <div
                    className={cn(
                      "flex h-7 items-center border-b px-2 font-mono text-[9px] uppercase tracking-wider",
                      light ? "border-[#d7e4f0] bg-[#f4f8fc] text-[#6b7c90]" : "border-white/10 bg-white/5 text-white/45",
                    )}
                  >
                    {activeFile}
                  </div>
                  <pre className={cn("px-3 py-2 font-mono text-[12px] leading-6", light ? "text-ink" : "text-white/90")}>{editor}</pre>
                </div>
                <div
                  className={cn(
                    "border-t px-3 py-2 font-mono text-[12px] transition-opacity",
                    showOutput ? "opacity-100" : "opacity-0",
                    light ? "border-[#d7e4f0] bg-[#f0f6fc] text-ink" : "border-white/10 bg-black/25 text-white/90",
                  )}
                >
                  <p>Hello, Aarav</p>
                  <p>Average 18.0</p>
                </div>
              </div>
            </div>
            <div
              className="pointer-events-none absolute rounded-sm ring-2 ring-[#3d84c6] motion-safe:transition-all"
              style={{ left: spot.x, top: spot.y, width: spot.w, height: spot.h }}
            />
            <div
              className={cn("pointer-events-none absolute z-10 motion-safe:transition-all", motion, pressing && "scale-90")}
              style={{ left: cursor.x, top: cursor.y }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
                <path
                  d="M5.2 2.4 L5.2 18.2 L9.1 14.6 L12.2 21.2 L14.6 20.2 L11.4 13.6 L17.6 13.2 Z"
                  fill="#fff"
                  stroke="#172033"
                  strokeWidth="1.2"
                  strokeLinejoin="miter"
                />
              </svg>
            </div>
          </div>
        </div>

        <div
          className={cn(
            "flex shrink-0 items-center justify-between gap-3 border-t px-3 py-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] sm:px-4",
            light ? "border-[#e2eaf2]" : "border-white/10",
          )}
        >
          <div className="flex gap-0.5" aria-hidden>
            {BEATS.map((item, i) => (
              <span
                key={item.target + i}
                className={cn(
                  "h-1 transition-all",
                  i === beat ? "w-5 bg-[#3d84c6]" : i < beat ? "w-2 bg-[#3d84c6]/60" : light ? "w-2 bg-[#d7e4f0]" : "w-2 bg-white/15",
                )}
              />
            ))}
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={onClose}
              className={cn(
                "h-8 rounded-sm px-3 text-[12px] font-semibold transition",
                light ? "text-[#6b7c90] hover:bg-[#f4f8fc]" : "text-white/65 hover:bg-white/8",
              )}
            >
              Close
            </button>
            {beat < BEATS.length - 1 ? (
              <button
                type="button"
                onClick={() => setBeat((n) => Math.min(BEATS.length - 1, n + 1))}
                className="h-8 rounded-sm bg-[#3d84c6] px-3 text-[12px] font-semibold text-white hover:bg-[#2f6fad]"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onPreview();
                  onClose();
                }}
                className="h-8 rounded-sm bg-[#3d84c6] px-3 text-[12px] font-semibold text-white hover:bg-[#2f6fad]"
              >
                Add demo folders
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}