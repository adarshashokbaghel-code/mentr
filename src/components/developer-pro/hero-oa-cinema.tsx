"use client";

import "@/components/developer-pro/hero-oa-cinema.css";
import { cn } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";

type CinemaCase = { id: string; name: string; input: string; output: string };

type CinemaScene = {
  id: string;
  company: string;
  logo: string;
  eyebrow: string;
  title: string;
  file: string;
  prompt: string;
  sample: string;
  lines: string[];
  graph: { title: string; brute: string; best: string };
  cases: CinemaCase[];
};

/** MAANG sittings: hardest least-famous OA per available pack. Apple / Netflix are not in the sheet. */
const SCENES: CinemaScene[] = [
  {
    id: "meta",
    company: "Meta",
    logo: "/companies/meta.svg",
    eyebrow: "Meta · SWE OA",
    title: "Count Fully Used Batteries",
    file: "count_fully_used_batteries.py",
    prompt: "Cyclic battery ring for t minutes. Count full depletions only.",
    sample: "readyAt · skip charging · partial tail ignored",
    lines: [
      "def count_fully_used_batteries(t, cap, rec):",
      "    n, ready = len(cap), [0] * len(cap)",
      "    now = ptr = full = 0",
      "    while now < t:",
      "        ids = [i for i in range(n)",
      "               if ready[(ptr + i) % n] <= now]",
      "        if not ids:",
      "            return -1",
      "        i = (ptr + ids[0]) % n",
      "        if now + cap[i] >= t:",
      "            return full + (now + cap[i] == t)",
    ],
    graph: { title: "Cyclic readyAt", brute: "O(t²·n)", best: "O(t·n)" },
    cases: [
      { id: "1", name: "Ring", input: "t=16 [2,5,6]", output: "3" },
      { id: "2", name: "Partial", input: "t=4 [5]", output: "0" },
      { id: "3", name: "Gap", input: "t=10 [5,3]", output: "-1" },
    ],
  },
  {
    id: "amazon",
    company: "Amazon",
    logo: "/companies/amazon.svg",
    eyebrow: "Amazon · SDE OA",
    title: "Tournament Winner Count",
    file: "get_winner_count.py",
    prompt: "Count players who can beat every other 3-card booster duel.",
    sample: "sort triplets · greedy match · need ≥2 wins",
    lines: [
      "def get_winner_count(a, b, c):",
      "    p = list(zip(a, b, c))",
      "    def beats(x, y):",
      "        xs, ys = sorted(x), sorted(y)",
      "        j = w = 0",
      "        for v in ys:",
      "            while j < 3 and xs[j] <= v: j += 1",
      "            if j < 3: w += 1; j += 1",
      "        return w >= 2",
      "    n, ans = len(p), 0",
      "    for i in range(n):",
      "        beat_all = all(",
      "            i == j or beats(p[i], p[j])",
      "            for j in range(n)",
      "        )",
      "        if beat_all:",
      "            ans += 1",
      "    return ans",
    ],
    graph: { title: "Greedy duel", brute: "O(n²·3!)", best: "O(n²)" },
    cases: [
      { id: "1", name: "Trio", input: "n=3 cards", output: "2" },
      { id: "2", name: "Sample", input: "n=4 cards", output: "2" },
      { id: "3", name: "Pair", input: "n=2 cards", output: "1" },
    ],
  },
  {
    id: "google",
    company: "Google",
    logo: "/companies/google.svg",
    eyebrow: "Google · SWE Intern OA",
    title: "Existence of a Path",
    file: "existence_of_path.py",
    prompt: "Path exists with edges ≤ limit? Answer offline.",
    sample: "sort by W · grow DSU",
    lines: [
      "def existence_of_path(n, edges, queries):",
      "    parent = list(range(n + 1))",
      "    def find(a):",
      "        while parent[a] != a:",
      "            parent[a] = parent[parent[a]]",
      "            a = parent[a]",
      "        return a",
      "    # sort by W, grow DSU once",
      "    order = sorted(range(len(queries)),",
      "                  key=lambda i: queries[i][2])",
      "    edges = sorted(edges, key=lambda e: e[2])",
    ],
    graph: { title: "Offline DSU", brute: "O(n·q)", best: "O((n+q) log)" },
    cases: [
      { id: "1", name: "Connected", input: "n=4 W=3", output: "1 0 1" },
      { id: "2", name: "Tight", input: "n=3 W=2", output: "0 1" },
      { id: "3", name: "Heavy", input: "n=5 W=1", output: "0 0 0" },
    ],
  },
];

const LOGOS = [
  { name: "Meta", src: "/companies/meta.svg" },
  { name: "Amazon", src: "/companies/amazon.svg" },
  { name: "Google", src: "/companies/google.svg" },
  { name: "Microsoft", src: "/companies/microsoft.svg" },
  { name: "Uber", src: "/companies/uber.svg?v=2" },
  { name: "Adobe", src: "/companies/adobe.svg" },
  { name: "Flipkart", src: "/companies/flipkart.png?v=3", raster: true },
  { name: "Meesho", src: "/companies/meesho.png", raster: true },
] as const;

/** Sharp boxed OA product mock: editor + live complexity graph. */
export function HeroOaCinema() {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [typed, setTyped] = useState(0);
  const [phase, setPhase] = useState<"type" | "run" | "done">("type");
  const [clock, setClock] = useState(26 * 60 + 41);
  const [t, setT] = useState(0);

  const scene = SCENES[sceneIndex] ?? SCENES[0];
  const lines = scene.lines;
  const chars = useMemo(() => lines.join("\n"), [lines]);
  const progress = chars.length ? Math.min(1, typed / chars.length) : 0;

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setSceneIndex(SCENES.length - 1);
      setTyped(SCENES[SCENES.length - 1].lines.join("\n").length);
      setPhase("done");
      setT(1);
      return;
    }

    let dead = false;
    let char = 0;
    let idx = 0;
    setSceneIndex(0);
    setTyped(0);
    setPhase("type");
    setClock(26 * 60 + 41);
    setT(0);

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

    const typeScene = () => {
      const src = SCENES[idx].lines.join("\n");
      setSceneIndex(idx);
      setPhase("type");
      char = 0;
      setTyped(0);
      const id = window.setInterval(() => {
        if (dead) {
          window.clearInterval(id);
          return;
        }
        char += 3;
        if (char > src.length) char = src.length;
        setTyped(char);
        if (char >= src.length) {
          window.clearInterval(id);
          setPhase("run");
          later(() => setPhase("done"), 1000);
          later(() => {
            idx = (idx + 1) % SCENES.length;
            if (idx === 0) setClock(26 * 60 + 41);
            typeScene();
          }, 3800);
        }
      }, 12);
      timers.push(id);
    };

    let started = false;
    const start = () => {
      if (dead || started) return;
      started = true;
      later(typeScene, 360);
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
      ? { cls: "hero-oa__pill--ok", label: "Pass" }
      : phase === "run"
        ? { cls: "hero-oa__pill--run", label: "Judge" }
        : { cls: "", label: "Edit" };

  const graph = scene.graph;
  const cases = scene.cases;
  const passed =
    phase === "done"
      ? cases.length
      : phase === "run"
        ? Math.max(1, Math.floor(cases.length * 0.55))
        : Math.floor(progress * cases.length * 0.35);

  return (
    <article
      className="side-card hero-sheet hero-oa d2 hero-oa--hard"
      aria-label={`MAANG OA window: ${scene.company} ${scene.title}`}
    >
      <div className="hero-oa__main">
        <header className="hero-oa__head">
          <div className="hero-oa__co" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={scene.logo} alt="" />
          </div>
          <div className="hero-oa__title-block">
            <p className="hero-oa__eyebrow">{scene.eyebrow}</p>
            <h2 className="hero-oa__title">{scene.title}</h2>
          </div>
          <div className="hero-oa__meta">
            <span className="hero-oa__diff hero-oa__diff--hard">Hard</span>
            <p className="hero-oa__clock">
              {mm}:{ss}
              <span>/70</span>
            </p>
          </div>
        </header>

        <section className="hero-oa__prompt" aria-label="Problem">
          <p className="hero-oa__prompt-body">{scene.prompt}</p>
          <p className="hero-oa__prompt-sample">{scene.sample}</p>
        </section>

        <div className="hero-oa__editor">
          <div className="hero-oa__bar">
            <span className="hero-oa__file">{scene.file}</span>
            <span className={cn("hero-oa__pill", pill.cls)}>
              <i />
              {pill.label}
            </span>
          </div>
          <pre className="hero-oa__code" data-lenis-prevent>
            <code>
              {shown.split("\n").map((line, i, arr) => (
                <span key={`${scene.id}-${i}`} className="hero-oa__line">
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

          <ComplexityGraph progress={Math.max(progress, t * 0.55)} />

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
                <li key={`${scene.id}-${c.id}`} className={cn("hero-oa__test", `hero-oa__test--${state}`)}>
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

function ComplexityGraph({ progress }: { progress: number }) {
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
    const bruteY = pad + plotH - Math.pow(x, 1.65) * plotH * 0.92;
    const bestY = pad + plotH - (0.18 + x * 0.55 + Math.log1p(x * 8) * 0.08) * plotH * 0.85;
    if (x <= p + 0.001) {
      brute.push(`${bx.toFixed(1)},${bruteY.toFixed(1)}`);
      best.push(`${bx.toFixed(1)},${bestY.toFixed(1)}`);
    }
  }

  const cursorX = pad + p * plotW;
  const cursorBruteY = pad + plotH - Math.pow(p, 1.65) * plotH * 0.92;
  const cursorBestY = pad + plotH - (0.18 + p * 0.55 + Math.log1p(p * 8) * 0.08) * plotH * 0.85;

  return (
    <svg className="hero-oa__graph" viewBox={`0 0 ${W} ${H}`} aria-hidden>
      <defs>
        <linearGradient id="hero-oa-best-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e26512" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#e26512" stopOpacity="0" />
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
  const re = /\b(def|while|return|for|in|if|lambda|None|and|or|not|break)\b/g;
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
