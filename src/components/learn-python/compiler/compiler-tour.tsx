"use client";

import { DEMO_MAIN } from "@/components/learn-python/compiler/use-python-files";
import { cn } from "@/lib/utils";
import { ChevronRight, FileCode, Folder, FolderOpen, Play, Sparkles, Terminal, X, Zap } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

type Beat = {
  target: string;
  title: string;
  body: string;
  greetings: boolean;
  maths: boolean;
  dataFolder: boolean;
  press: boolean;
  showOutput: boolean;
  showPlot: boolean;
  ms: number;
};

const BEATS: Beat[] = [
  {
    target: "preview-demo",
    title: "Folders demo",
    body: "Adds sample greetings/ and maths/ folders so you can practise real imports. Delete anytime.",
    greetings: false,
    maths: false,
    dataFolder: false,
    press: true,
    showOutput: false,
    showPlot: false,
    ms: 1500,
  },
  {
    target: "greetings",
    title: "Sidebar",
    body: "Folders use the same explorer as your own files — including a data/ folder for CSVs.",
    greetings: false,
    maths: false,
    dataFolder: false,
    press: true,
    showOutput: false,
    showPlot: false,
    ms: 1400,
  },
  {
    target: "hello",
    title: "hello.py",
    body: "Each folder can hold modules you import from main.py.",
    greetings: true,
    maths: false,
    dataFolder: false,
    press: true,
    showOutput: false,
    showPlot: false,
    ms: 1500,
  },
  {
    target: "examples",
    title: "Examples menu",
    body: "Open ready programs — loops, input(), Matplotlib plots, pandas charts, and sklearn. They load into the editor in one click.",
    greetings: true,
    maths: true,
    dataFolder: false,
    press: true,
    showOutput: false,
    showPlot: false,
    ms: 2200,
  },
  {
    target: "power",
    title: "Power mode",
    body: "Default runs stop at 15s. Turn Power on for up to 2 minutes — needed for data & ML. File → Load scientific stack prefetches numpy, pandas, matplotlib, scipy, sklearn.",
    greetings: true,
    maths: true,
    dataFolder: true,
    press: true,
    showOutput: false,
    showPlot: false,
    ms: 2400,
  },
  {
    target: "data",
    title: "Upload data",
    body: "File → Upload data (CSV…) saves under data/. Then pandas.read_csv(\"data/your.csv\") works like Colab files.",
    greetings: true,
    maths: true,
    dataFolder: true,
    press: true,
    showOutput: false,
    showPlot: false,
    ms: 2200,
  },
  {
    target: "run",
    title: "Plots in Output",
    body: "Write matplotlib code (or pick Examples → Matplotlib plot), press Run — graphs appear under the text, same idea as Google Colab.",
    greetings: true,
    maths: true,
    dataFolder: true,
    press: true,
    showOutput: true,
    showPlot: true,
    ms: 2600,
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
        "mx-1.5 flex items-center gap-2 rounded-md py-1.5 pr-2 transition",
        selected &&
          (light
            ? "bg-[#3d84c6]/12 text-ink shadow-[inset_3px_0_0_0_#3d84c6]"
            : "bg-[#7eb6ea]/15 text-white shadow-[inset_3px_0_0_0_#7eb6ea]"),
      )}
      style={{ paddingLeft: 12 + depth * 16 }}
    >
      <FileCode className={cn("h-4 w-4 shrink-0", light ? "text-[#3d84c6]" : "text-[#7eb6ea]")} />
      <span className={cn("truncate font-mono text-[14px] leading-none", light ? "text-ink" : "text-white/90")}>
        {name}
      </span>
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
      className="mx-1.5 flex items-center gap-2 rounded-md py-1.5 pr-2"
      style={{ paddingLeft: 12 + depth * 16 }}
    >
      <ChevronRight
        className={cn(
          "h-4 w-4 shrink-0 transition",
          open && "rotate-90",
          light ? "text-[#6b7c90]" : "text-white/45",
        )}
      />
      {open ? (
        <FolderOpen className="h-4 w-4 shrink-0 text-[#e07a3d]" />
      ) : (
        <Folder className="h-4 w-4 shrink-0 text-[#e07a3d]" />
      )}
      <span className={cn("truncate font-mono text-[14px] leading-none", light ? "text-ink" : "text-white/90")}>
        {name}
      </span>
    </div>
  );
}

export function CompilerTour({
  light,
  onClose,
  onPreview,
  onTryPlot,
}: {
  light: boolean;
  onClose: () => void;
  onPreview: () => void;
  /** Loads the Matplotlib example into the editor. */
  onTryPlot?: () => void;
}) {
  const [beat, setBeat] = useState(0);
  const [pressing, setPressing] = useState(false);
  const [cam, setCam] = useState({ x: 0, y: 0 });
  const [cursor, setCursor] = useState({ x: 48, y: 36 });
  const [spot, setSpot] = useState({ x: 16, y: 12, w: 140, h: 36 });
  const frameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const step = BEATS[beat] ?? BEATS[0];
  const showTree = beat > 0;
  const showOutput = step.showOutput;
  const activeFile = beat === 2 ? "greetings/hello.py" : "main.py";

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
    const scale = 1.12;
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    const minX = frame.clientWidth - stage.offsetWidth * scale;
    const minY = frame.clientHeight - stage.offsetHeight * scale;
    setCam({
      x: Math.max(minX, Math.min(12, frame.clientWidth / 2 - cx * scale)),
      y: Math.max(minY, Math.min(12, frame.clientHeight / 2 - cy * scale)),
    });
    setCursor({ x: box.x + Math.min(box.w * 0.72, box.w - 8), y: box.y + box.h * 0.55 });
    setSpot({ x: box.x - 8, y: box.y - 8, w: box.w + 16, h: box.h + 16 });
  }, [beat, step.target, showTree, step.greetings, step.maths, step.dataFolder, showOutput]);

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
  const editor = step.showPlot
    ? 'import matplotlib.pyplot as plt\nimport numpy as np\n\nx = np.linspace(0, 6, 100)\nplt.plot(x, np.sin(x))\nplt.show()'
    : activeFile === "greetings/hello.py"
      ? 'def hello(name):\n    return f"Hello, {name}"'
      : DEMO_MAIN.trimEnd();

  return (
    <div
      className={cn(
        "fixed inset-0 z-[280] flex items-end justify-center p-0 sm:items-center sm:p-8",
        light ? "bg-[#0c1218]/40 backdrop-blur-[3px]" : "bg-black/55 backdrop-blur-[3px]",
      )}
      role="dialog"
      aria-modal="true"
      aria-labelledby="py-tour-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          "flex w-full max-w-[min(100vw,640px)] flex-col overflow-hidden rounded-t-xl shadow-[0_24px_64px_rgba(0,0,0,0.28)] sm:rounded-xl",
          light ? "border border-[#d5e0ec]/80 bg-white" : "border border-white/10 bg-[#121a24]",
        )}
      >
        <div
          className={cn(
            "flex shrink-0 items-start justify-between gap-5 border-b px-6 py-5 sm:px-7 sm:py-6",
            light ? "border-[#e8eef5]" : "border-white/10",
          )}
        >
          <div className="min-w-0">
            <p
              className={cn(
                "font-mono text-[13px] font-medium tracking-[0.04em]",
                light ? "text-[#3d84c6]" : "text-[#7eb6ea]",
              )}
            >
              Quick tour · {beat + 1}/{BEATS.length}
            </p>
            <h2
              id="py-tour-title"
              className={cn(
                "mt-2 text-[24px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[26px]",
                light ? "text-ink" : "text-white",
              )}
            >
              {step.title}
            </h2>
            <p
              className={cn(
                "mt-2 max-w-[44ch] text-[15.5px] leading-relaxed sm:text-[16px]",
                light ? "text-[#5d6b7c]" : "text-white/60",
              )}
            >
              {step.body}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tour"
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition",
              light
                ? "bg-black/[0.04] text-[#6b7c90] hover:bg-black/[0.07] hover:text-ink"
                : "bg-white/[0.06] text-white/50 hover:bg-white/10 hover:text-white",
            )}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          ref={frameRef}
          className={cn(
            "relative mx-5 my-4 h-[min(48dvh,340px)] min-h-[260px] overflow-hidden rounded-lg border sm:mx-6 sm:my-5 sm:h-[380px]",
            light
              ? "border-[#d7e4f0] bg-gradient-to-b from-[#e7eef6] to-[#dfe8f2]"
              : "border-white/10 bg-gradient-to-b from-[#101820] to-[#0c1218]",
          )}
        >
          <div
            ref={stageRef}
            className={cn(
              "absolute left-0 top-0 h-[560px] w-[880px] overflow-hidden rounded-lg shadow-[0_12px_40px_rgba(0,0,0,0.18)] motion-safe:transition-transform",
              motion,
              light ? "bg-[#e7eef6]" : "bg-[#101820]",
            )}
            style={{ transform: `translate(${cam.x}px, ${cam.y}px) scale(1.12)`, transformOrigin: "0 0" }}
          >
            {/* Matches real py-compiler header */}
            <div
              className={cn(
                "flex h-14 items-center gap-3 border-b px-4 backdrop-blur-xl",
                light ? "border-white/60 bg-white/55" : "border-white/10 bg-white/5",
              )}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#3d84c6] text-white">
                <Terminal className="h-4 w-4" />
              </span>
              <span className={cn("text-[15px] font-extrabold", light ? "text-ink" : "text-white")}>
                Python compiler
              </span>
              <button
                type="button"
                data-tour="preview-demo"
                className="ml-1 inline-flex h-9 items-center rounded-md border border-[#3d84c6]/35 bg-[#3d84c6]/10 px-3.5 text-[13px] font-medium text-[#2f6fad]"
              >
                Preview demo
              </button>
              <button
                type="button"
                data-tour="examples"
                className={cn(
                  "ml-1 inline-flex h-9 items-center gap-1 rounded-md px-3 text-[13px] font-medium",
                  light ? "bg-black/[0.04] text-[#3a4553]" : "bg-white/[0.06] text-white/75",
                )}
              >
                <Sparkles className="h-3.5 w-3.5 opacity-70" /> Examples
              </button>
              <button
                type="button"
                data-tour="power"
                className="ml-1 inline-flex h-9 items-center gap-1 rounded-md bg-[#3d84c6] px-3 text-[13px] font-medium text-white"
              >
                <Zap className="h-3.5 w-3.5" /> Power
              </button>
              <button
                type="button"
                data-tour="run"
                className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3d84c6] px-4 text-[13px] font-semibold text-white shadow-[0_1px_2px_rgba(61,132,198,0.35)]"
              >
                <Play className="h-3 w-3 fill-current" /> Run
              </button>
            </div>
            <div className="flex h-[504px]">
              <aside
                className={cn(
                  "w-60 shrink-0 border-r transition-opacity",
                  showTree ? "opacity-100" : "opacity-40",
                  light ? "border-hairline bg-white/70" : "border-white/10 bg-[#101820]",
                )}
              >
                <div
                  className={cn(
                    "flex h-10 items-center border-b px-4",
                    light ? "border-hairline bg-[#e7f1fb]" : "border-white/10 bg-[#15202c]",
                  )}
                >
                  <span
                    className={cn(
                      "font-mono text-[12px] uppercase tracking-[0.14em]",
                      light ? "text-muted" : "text-white/50",
                    )}
                  >
                    Explorer
                  </span>
                </div>
                {showTree ? (
                  <div className="space-y-0.5 py-2">
                    <TourFolder name="greetings" open={step.greetings} tour="greetings" light={light} />
                    {step.greetings && (
                      <>
                        <TourFile name="__init__.py" depth={1} tour="init-hello" light={light} />
                        <TourFile
                          name="hello.py"
                          depth={1}
                          tour="hello"
                          light={light}
                          selected={activeFile === "greetings/hello.py"}
                        />
                      </>
                    )}
                    <TourFolder name="maths" open={step.maths} tour="maths" light={light} />
                    {step.maths && (
                      <>
                        <TourFile name="__init__.py" depth={1} tour="init-score" light={light} />
                        <TourFile name="score.py" depth={1} tour="score" light={light} />
                      </>
                    )}
                    {step.dataFolder ? (
                      <>
                        <TourFolder name="data" open tour="data" light={light} />
                        <TourFile name="sales.csv" depth={1} tour="csv" light={light} />
                      </>
                    ) : null}
                    <TourFile name="main.py" depth={0} tour="main" light={light} selected={activeFile === "main.py"} />
                  </div>
                ) : (
                  <p className={cn("px-4 py-3 text-[14px]", light ? "text-[#6b7c90]" : "text-white/45")}>main.py</p>
                )}
              </aside>
              <div className={cn("flex min-w-0 flex-1 flex-col", light ? "bg-white" : "bg-[#1c2836]")}>
                <div data-tour="editor" className="min-h-0 flex-1">
                  <div
                    className={cn(
                      "flex h-10 items-center border-b px-4 font-mono text-[12px] uppercase tracking-[0.12em]",
                      light
                        ? "border-hairline bg-[#e7f1fb] text-muted"
                        : "border-white/10 bg-[#15202c] text-white/50",
                    )}
                  >
                    {activeFile}
                  </div>
                  <pre
                    className={cn(
                      "px-5 py-4 font-mono text-[14.5px] leading-7",
                      light ? "text-ink" : "text-white/90",
                    )}
                  >
                    {editor}
                  </pre>
                </div>
                <div
                  className={cn(
                    "border-t px-5 py-4 font-mono text-[14.5px] leading-7 transition-opacity",
                    showOutput ? "opacity-100" : "opacity-0",
                    light ? "border-hairline bg-[#e7f1fb] text-ink" : "border-white/10 bg-black/25 text-white/90",
                  )}
                >
                  {step.showPlot ? (
                    <>
                      <p className="text-[13px]">Figure rendered below.</p>
                      <svg
                        viewBox="0 0 240 90"
                        className="mt-2 h-[72px] w-full max-w-[280px] rounded-md border border-black/10 bg-white"
                        aria-hidden
                      >
                        <polyline
                          fill="none"
                          stroke="#3d84c6"
                          strokeWidth="2.5"
                          points="8,70 40,55 72,62 104,30 136,42 168,18 200,28 232,12"
                        />
                        <line x1="8" y1="78" x2="232" y2="78" stroke="#94a3b8" strokeWidth="1" />
                        <line x1="8" y1="12" x2="8" y2="78" stroke="#94a3b8" strokeWidth="1" />
                      </svg>
                    </>
                  ) : (
                    <>
                      <p>Hello, Aarav</p>
                      <p>Average 18.0</p>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div
              className="pointer-events-none absolute rounded-md ring-2 ring-[#3d84c6]/70 ring-offset-2 ring-offset-transparent motion-safe:transition-all"
              style={{ left: spot.x, top: spot.y, width: spot.w, height: spot.h }}
            />
            <div
              className={cn("pointer-events-none absolute z-10 motion-safe:transition-all", motion, pressing && "scale-90")}
              style={{ left: cursor.x, top: cursor.y }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden>
                <path
                  d="M5.2 2.4 L5.2 18.2 L9.1 14.6 L12.2 21.2 L14.6 20.2 L11.4 13.6 L17.6 13.2 Z"
                  fill="#fff"
                  stroke="#172033"
                  strokeWidth="1.15"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>

        <div
          className={cn(
            "flex shrink-0 items-center justify-between gap-3 border-t px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-7 sm:py-5",
            light ? "border-[#e8eef5]" : "border-white/10",
          )}
        >
          <div className="flex gap-2" aria-hidden>
            {BEATS.map((item, i) => (
              <span
                key={item.target + i}
                className={cn(
                  "h-2 rounded-full transition-all",
                  i === beat
                    ? "w-8 bg-[#3d84c6]"
                    : i < beat
                      ? "w-3 bg-[#3d84c6]/50"
                      : light
                        ? "w-3 bg-[#d7e4f0]"
                        : "w-3 bg-white/15",
                )}
              />
            ))}
          </div>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className={cn(
                "h-10 rounded-md px-4 text-[14px] font-semibold transition",
                light ? "text-[#6b7c90] hover:bg-black/[0.04]" : "text-white/65 hover:bg-white/8",
              )}
            >
              Close
            </button>
            {beat < BEATS.length - 1 ? (
              <button
                type="button"
                onClick={() => setBeat((n) => Math.min(BEATS.length - 1, n + 1))}
                className="h-10 rounded-md bg-[#3d84c6] px-4 text-[14px] font-semibold text-white shadow-[0_1px_2px_rgba(61,132,198,0.35)] transition hover:bg-[#2f6fad]"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (onTryPlot) onTryPlot();
                  else onPreview();
                  onClose();
                }}
                className="h-10 rounded-md bg-[#3d84c6] px-4 text-[14px] font-semibold text-white shadow-[0_1px_2px_rgba(61,132,198,0.35)] transition hover:bg-[#2f6fad]"
              >
                Try Matplotlib example
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
