"use client";

import "@/components/developer-pro/hero-oa-cinema.css";
import { cn } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";

type Scene = "easy" | "hard";

const EASY_LINES = [
  "def two_sum(nums, target):",
  "    seen = {}",
  "    for i, n in enumerate(nums):",
  "        if target - n in seen:",
  "            return [seen[target - n], i]",
  "        seen[n] = i",
];

const HARD_LINES = [
  "def existence_of_path(n, edges, queries):",
  "    parent = list(range(n + 1))",
  "    def find(a):",
  "        while parent[a] != a:",
  "            parent[a] = parent[parent[a]]",
  "            a = parent[a]",
  "        return a",
  "    # sort by W, grow DSU once",
  "    order = sorted(range(len(queries)), key=lambda i: queries[i][2])",
  "    edges = sorted(edges, key=lambda e: e[2])",
];

const LOGOS = [
  { name: "Google", src: "/companies/google.svg" },
  { name: "Amazon", src: "/companies/amazon.svg" },
  { name: "Microsoft", src: "/companies/microsoft.svg" },
  { name: "Meta", src: "/companies/meta.svg" },
  { name: "Uber", src: "/companies/uber.svg?v=2" },
  { name: "Adobe", src: "/companies/adobe.svg" },
  { name: "Flipkart", src: "/companies/flipkart.png?v=3", raster: true },
  { name: "Meesho", src: "/companies/meesho.png", raster: true },
] as const;

const PROMPT = {
  easy: {
    body: "Return indices of two numbers that add up to target.",
    sample: "[2, 7, 11, 15], 9 → [0, 1]",
  },
  hard: {
    body: "Path exists with edges ≤ limit? Answer offline.",
    sample: "sort by W · grow DSU",
  },
} as const;

/** Sharp boxed OA product mock: editor + live complexity graph. */
export function HeroOaCinema() {
  const [scene, setScene] = useState<Scene>("easy");
  const [typed, setTyped] = useState(0);
  const [phase, setPhase] = useState<"type" | "run" | "done">("type");
  const [clock, setClock] = useState(26 * 60 + 41);
  const [t, setT] = useState(0);

  const hard = scene === "hard";
  const lines = hard ? HARD_LINES : EASY_LINES;
  const chars = useMemo(() => lines.join("\n"), [lines]);
  const progress = chars.length ? Math.min(1, typed / chars.length) : 0;

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setScene("hard");
      setTyped(HARD_LINES.join("\n").length);
      setPhase("done");
      setT(1);
      return;
    }

    let dead = false;
    let char = 0;
    setScene("easy");
    setTyped(0);
    setPhase("type");
    setClock(26 * 60 + 41);
    setT(0);

    const easySrc = EASY_LINES.join("\n");
    const hardSrc = HARD_LINES.join("\n");
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => {
      timers.push(
        window.setTimeout(() => {
          if (!dead) fn();
        }, ms),
      );
    };

    timers.push(
      window.setInterval(() => {
        if (!dead) setClock((c) => Math.max(0, c - 1));
      }, 1000),
    );

    timers.push(
      window.setInterval(() => {
        if (!dead) setT((v) => (v >= 1 ? 0 : v + 0.012));
      }, 40),
    );

    const typeEasy = () => {
      setPhase("type");
      const id = window.setInterval(() => {
        if (dead) {
          window.clearInterval(id);
          return;
        }
        char += 2;
        if (char > easySrc.length) char = easySrc.length;
        setTyped(char);
        if (char >= easySrc.length) {
          window.clearInterval(id);
          setPhase("run");
          later(() => setPhase("done"), 900);
          later(() => {
            setScene("hard");
            char = 0;
            setTyped(0);
            typeHard();
          }, 2200);
        }
      }, 13);
      timers.push(id);
    };

    const typeHard = () => {
      setPhase("type");
      const id = window.setInterval(() => {
        if (dead) {
          window.clearInterval(id);
          return;
        }
        char += 3;
        if (char > hardSrc.length) char = hardSrc.length;
        setTyped(char);
        if (char >= hardSrc.length) {
          window.clearInterval(id);
          setPhase("run");
          later(() => setPhase("done"), 1000);
          later(() => {
            setScene("easy");
            char = 0;
            setTyped(0);
            setClock(26 * 60 + 41);
            typeEasy();
          }, 4200);
        }
      }, 12);
      timers.push(id);
    };

    let started = false;
    const start = () => {
      if (dead || started) return;
      started = true;
      later(typeEasy, 360);
    };
    if (document.querySelector(".side-motion.is-open")) start();
    else {
      later(start, 1000);
      window.addEventListener("devpro-reveal", start, { once: true });
    }

    return () => {
      dead = true;
      window.removeEventListener("devpro-reveal", start);
      for (const id of timers) {
        window.clearInterval(id);
        window.clearTimeout(id);
      }
    };
  }, []);

  const shown = chars.slice(0, typed);
  const done = typed >= chars.length && typed > 0;
  const mm = String(Math.floor(clock / 60)).padStart(2, "0");
  const ss = String(clock % 60).padStart(2, "0");

  const pill =
    phase === "done"
      ? { cls: "hero-oa__pill--ok", label: hard ? "Pass" : "Accepted" }
      : phase === "run"
        ? { cls: "hero-oa__pill--run", label: "Judge" }
        : { cls: "", label: "Edit" };

  const graph = hard
    ? { title: "Offline DSU", brute: "O(n·q)", best: "O((n+q) log)" }
    : { title: "Hash map", brute: "O(n²)", best: "O(n)" };

  const cases = hard ? HARD_CASES : EASY_CASES;
  const passed =
    phase === "done"
      ? cases.length
      : phase === "run"
        ? Math.max(1, Math.floor(cases.length * 0.55))
        : Math.floor(progress * cases.length * 0.35);

  return (
    <article
      className={cn("side-card hero-sheet hero-oa d2", hard && "hero-oa--hard")}
      aria-label="Loop product mock"
    >
      <div className="hero-oa__main">
        <header className="hero-oa__head">
          <div className="hero-oa__co" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={hard ? "/companies/google.svg" : "/companies/amazon.svg"}
              alt=""
            />
          </div>
          <div className="hero-oa__title-block">
            <p className="hero-oa__eyebrow">
              {hard ? "Google · SWE Intern OA" : "Amazon · company OA"}
            </p>
            <h2 className="hero-oa__title">
              {hard ? "Existence of a Path" : "Two Sum"}
            </h2>
          </div>
          <div className="hero-oa__meta">
            <span className={cn("hero-oa__diff", hard ? "hero-oa__diff--hard" : "hero-oa__diff--easy")}>
              {hard ? "Hard" : "Easy"}
            </span>
            <p className="hero-oa__clock">
              {mm}:{ss}
              <span>/70</span>
            </p>
          </div>
        </header>

        <section className="hero-oa__prompt" aria-label="Problem">
          <p className="hero-oa__prompt-body">{PROMPT[scene].body}</p>
          <p className="hero-oa__prompt-sample">{PROMPT[scene].sample}</p>
        </section>

        <div className="hero-oa__editor">
          <div className="hero-oa__bar">
            <span className="hero-oa__file">
              {hard ? "existence_of_path.py" : "two_sum.py"}
            </span>
            <span className={cn("hero-oa__pill", pill.cls)}>
              <i />
              {pill.label}
            </span>
          </div>
          <pre className="hero-oa__code" data-lenis-prevent>
            <code>
              {shown.split("\n").map((line, i, arr) => (
                <span key={`${scene}-${i}`} className="hero-oa__line">
                  <span className="hero-oa__ln">{i + 1}</span>
                  <span>
                    <PaintedLine line={line} />
                    {i === arr.length - 1 && !done ? <span className="hero-oa__caret" /> : null}
                  </span>
                </span>
              ))}
              {done ? <span className="hero-oa__caret" /> : null}
            </code>
          </pre>
        </div>

        <footer className="hero-oa__foot">
          <div className="hero-oa__logos" aria-label="Company packs">
            <div className="hero-oa__logos-track">
              {[...LOGOS, ...LOGOS].map((logo, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={`${logo.name}-${i}`}
                  src={logo.src}
                  alt={i < LOGOS.length ? logo.name : ""}
                  aria-hidden={i >= LOGOS.length ? true : undefined}
                />
              ))}
            </div>
          </div>
        </footer>
      </div>

      <div className="hero-oa__rail">
        <aside className="hero-oa__offer" aria-label="Live complexity">
          <div className="hero-oa__graph-head">
            <p className="hero-oa__offer-label">Complexity</p>
            <p className="hero-oa__graph-title">{graph.title}</p>
          </div>

          <ComplexityGraph hard={hard} progress={Math.max(progress, t * 0.55)} />

          <div className="hero-oa__graph-legend">
            <span className="hero-oa__graph-leg hero-oa__graph-leg--brute">
              <i />
              {graph.brute}
            </span>
            <span className="hero-oa__graph-leg hero-oa__graph-leg--best">
              <i />
              {graph.best}
            </span>
          </div>
        </aside>

        <aside className="hero-oa__tests" aria-label="Sample tests">
          <div className="hero-oa__tests-head">
            <p className="hero-oa__offer-label">Tests</p>
            <span
              className={cn(
                "hero-oa__tests-status",
                passed === cases.length && "hero-oa__tests-status--ok",
                phase === "run" && passed < cases.length && "hero-oa__tests-status--run",
              )}
            >
              {passed}/{cases.length}
            </span>
          </div>
          <ul className="hero-oa__tests-list">
            {cases.map((c, i) => {
              const state =
                i < passed ? "ok" : phase === "run" && i === passed ? "run" : "wait";
              return (
                <li key={c.id} className={cn("hero-oa__test", `hero-oa__test--${state}`)}>
                  <div className="hero-oa__test-top">
                    <span className="hero-oa__test-name">{c.name}</span>
                    <span className={cn("hero-oa__test-pill", `hero-oa__test-pill--${state}`)}>
                      {state === "ok" ? "Pass" : state === "run" ? "Run" : "—"}
                    </span>
                  </div>
                  <p className="hero-oa__test-io">
                    {c.input} → {c.output}
                  </p>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </article>
  );
}

const EASY_CASES = [
  { id: "1", name: "Basic", input: "[2,7,11,15] 9", output: "[0,1]" },
  { id: "2", name: "Middle", input: "[3,2,4] 6", output: "[1,2]" },
  { id: "3", name: "Dupes", input: "[3,3] 6", output: "[0,1]" },
] as const;

const HARD_CASES = [
  { id: "1", name: "Connected", input: "n=4 W=3", output: "1 0 1" },
  { id: "2", name: "Tight", input: "n=3 W=2", output: "0 1" },
  { id: "3", name: "Heavy", input: "n=5 W=1", output: "0 0 0" },
] as const;

function ComplexityGraph({ hard, progress }: { hard: boolean; progress: number }) {
  const p = Math.max(0.08, Math.min(1, progress));
  const W = 220;
  const H = 118;
  const pad = 10;
  const plotW = W - pad * 2;
  const plotH = H - pad * 2;

  const pts = 28;
  const brute: string[] = [];
  const best: string[] = [];
  for (let i = 0; i <= pts; i++) {
    const x = i / pts;
    const bx = pad + x * plotW;
    const bruteY = hard
      ? pad + plotH - Math.pow(x, 1.65) * plotH * 0.92
      : pad + plotH - x * x * plotH * 0.95;
    const bestY = hard
      ? pad + plotH - (0.18 + x * 0.55 + Math.log1p(x * 8) * 0.08) * plotH * 0.85
      : pad + plotH - x * plotH * 0.72;
    if (x <= p + 0.001) {
      brute.push(`${bx.toFixed(1)},${bruteY.toFixed(1)}`);
      best.push(`${bx.toFixed(1)},${bestY.toFixed(1)}`);
    }
  }

  const cursorX = pad + p * plotW;
  const cursorBruteY = hard
    ? pad + plotH - Math.pow(p, 1.65) * plotH * 0.92
    : pad + plotH - p * p * plotH * 0.95;
  const cursorBestY = hard
    ? pad + plotH - (0.18 + p * 0.55 + Math.log1p(p * 8) * 0.08) * plotH * 0.85
    : pad + plotH - p * plotH * 0.72;

  return (
    <svg className="hero-oa__graph" viewBox={`0 0 ${W} ${H}`} aria-hidden>
      <defs>
        <linearGradient id="hero-oa-best-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={hard ? "#e26512" : "#1a62c4"} stopOpacity="0.22" />
          <stop offset="100%" stopColor={hard ? "#e26512" : "#1a62c4"} stopOpacity="0" />
        </linearGradient>
      </defs>

      {[0.25, 0.5, 0.75].map((g) => (
        <line
          key={g}
          className="hero-oa__graph-grid"
          x1={pad}
          x2={W - pad}
          y1={pad + g * plotH}
          y2={pad + g * plotH}
        />
      ))}

      {best.length > 1 ? (
        <polygon
          className="hero-oa__graph-fill"
          points={`${best[0]} ${best.join(" ")} ${pad + p * plotW},${pad + plotH} ${pad},${pad + plotH}`}
          fill="url(#hero-oa-best-fill)"
        />
      ) : null}

      {brute.length > 1 ? (
        <polyline
          className="hero-oa__graph-brute"
          fill="none"
          points={brute.join(" ")}
        />
      ) : null}
      {best.length > 1 ? (
        <polyline
          className="hero-oa__graph-best"
          fill="none"
          points={best.join(" ")}
        />
      ) : null}

      <line
        className="hero-oa__graph-cursor"
        x1={cursorX}
        x2={cursorX}
        y1={pad}
        y2={pad + plotH}
      />
      <circle className="hero-oa__graph-dot hero-oa__graph-dot--brute" cx={cursorX} cy={cursorBruteY} r="3.2" />
      <circle className="hero-oa__graph-dot hero-oa__graph-dot--best" cx={cursorX} cy={cursorBestY} r="3.2" />

    </svg>
  );
}

function PaintedLine({ line }: { line: string }) {
  if (line.trimStart().startsWith("#")) {
    return <span className="hero-oa__cm">{line}</span>;
  }
  const re = /\b(def|while|return|for|in|if|lambda)\b/g;
  const parts: { text: string; key: boolean }[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m.index > last) parts.push({ text: line.slice(last, m.index), key: false });
    parts.push({ text: m[0], key: true });
    last = m.index + m[0].length;
  }
  if (last < line.length) parts.push({ text: line.slice(last), key: false });
  if (!parts.length) parts.push({ text: line, key: false });

  return (
    <>
      {parts.map((part, i) =>
        part.key ? (
          <span key={i} className="hero-oa__kw">
            {part.text}
          </span>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  );
}
