"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { LoopLogo } from "@/components/developer-pro/devpro-mark";
import { LoopAvatar } from "@/components/developer-pro/profile/loop-avatar";
import type { CollabBinding } from "@/components/developer-pro/solve/collab/collab-binding";
import { CollabControls, CollabOverlays, CollabStrip } from "@/components/developer-pro/solve/collab/collab-controls";
import { useCollab } from "@/components/developer-pro/solve/collab/use-collab";
import {
  MonacoSolveEditor,
  type SolveLang,
} from "@/components/developer-pro/solve/monaco-solve-editor";
import { SolveTestsDock, type DockTab } from "@/components/developer-pro/solve/solve-tests-dock";
import { SolveTimer } from "@/components/developer-pro/solve/solve-timer";
import { SubmitResultDialog } from "@/components/developer-pro/solve/submit-result-dialog";
import { useLoopNameGate } from "@/components/developer-pro/loop-name-dialog";
import type { EditorialProblem } from "@/lib/developer-pro/editorials";
import { edutorialPath } from "@/lib/developer-pro/editorials";
import {
  analyzeSolutionComplexity,
  type ComplexityReport,
} from "@/lib/developer-pro/complexity-analyze";
import {
  RUN_CASE_LIMIT,
  RUN_REPEATS,
  RUN_WARMUP,
  SUBMIT_REPEATS,
  SUBMIT_WARMUP,
  selectRunCases,
  selectSubmitCases,
} from "@/lib/developer-pro/judge-cases";
import {
  runJsCases,
  type CaseRunResult,
  type JudgeSummary,
} from "@/lib/developer-pro/js-runner";
import { runPyCases } from "@/lib/developer-pro/py-runner";
import type { SharedRun } from "@/lib/developer-pro/collab-session";
import { getIsolatedPythonEngine } from "@/lib/developer-pro/isolated-python";
import { recordLoopAttempt } from "@/lib/developer-pro/loop-client";
import { DEVELOPER_PRO_PATH, sheetProblemPath } from "@/lib/developer-pro";
import { getPythonEngine } from "@/lib/python/engine";
import { usePythonRuntime } from "@/lib/python/use-python-runtime";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  Circle,
  GripVertical,
  Loader2,
  Play,
  RotateCcw,
  Send,
} from "lucide-react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

type LeftTab = "problem" | "hints" | "solution" | "editorial";

function approachCode(problem: EditorialProblem, kind: "brute" | "optimal", lang: "python" | "javascript") {
  const approaches = problem.approaches;
  const approach =
    kind === "brute"
      ? approaches.find((a) => /brute/i.test(a.badge) || /brute/i.test(a.id) || /brute/i.test(a.title)) ??
        approaches[0]
      : approaches.find(
          (a) => /opt/i.test(a.badge) || /opt/i.test(a.id) || /optimal/i.test(a.title),
        ) ?? approaches[approaches.length - 1];
  if (!approach) return { title: "—", badge: "", code: "", complexity: "" };
  const lines = approach.code[lang] ?? [];
  return {
    title: approach.title,
    badge: approach.badge,
    complexity: approach.complexity,
    code: lines.map((l) => l.code).join("\n"),
  };
}

const DIFF_COLOR = {
  Easy: "text-emerald-600",
  Medium: "text-amber-600",
  Hard: "text-rose-600",
} as const;

const LANGS: { id: SolveLang; label: string; file: string }[] = [
  { id: "javascript", label: "JavaScript", file: "solution.js" },
  { id: "python", label: "Python3", file: "solution.py" },
];

export function SolveWorkspace({ problem }: { problem: EditorialProblem }) {
  const { user } = useAuth();
  const { guard, dialog } = useLoopNameGate();
  const visibleCases = useMemo(() => problem.testCases.filter((c) => !c.hidden), [problem.testCases]);
  const runCases = useMemo(() => selectRunCases(problem.testCases), [problem.testCases]);
  const submitCases = useMemo(() => selectSubmitCases(problem.testCases), [problem.testCases]);
  const nameGate = useLoopNameGate("Save and continue");
  const [soloLang, setLang] = useState<SolveLang>("javascript");
  const [soloJs, setJsCode] = useState(problem.starterCode);
  const [soloPy, setPyCode] = useState(problem.starterCodePy);
  const [sharedRun, setSharedRun] = useState<SharedRun | null>(null);
  // Code that came from a shared session keeps running in the sandbox, even after leaving it.
  const [isolated, setIsolated] = useState(false);
  const bindingRef = useRef<CollabBinding | null>(null);
  const runningRef = useRef(false);
  const submitOpenRef = useRef(false);
  const [leftTab, setLeftTab] = useState<LeftTab>("problem");
  const [bottomTab, setBottomTab] = useState<DockTab>("tests");
  const [activeCaseId, setActiveCaseId] = useState(visibleCases[0]?.id ?? "");
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<CaseRunResult[] | null>(null);
  const [lastSummary, setLastSummary] = useState<JudgeSummary | null>(null);
  const [submitMode, setSubmitMode] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [complexity, setComplexity] = useState<ComplexityReport | null>(null);
  const [complexityLoading, setComplexityLoading] = useState(false);
  const [openHint, setOpenHint] = useState<number | null>(null);

  const [leftWidth, setLeftWidth] = useState(420);
  const [dockHeight, setDockHeight] = useState(260);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [mobilePane, setMobilePane] = useState<"problem" | "code">("problem");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 899px)");
    const sync = () => {
      if (mq.matches) {
        setDockHeight(Math.min(148, Math.round(window.innerHeight * 0.22)));
        setDockCollapsed(true);
        setLeftWidth(Math.min(360, Math.round(window.innerWidth * 0.92)));
      } else {
        setDockHeight(260);
        setDockCollapsed(false);
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const shellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    submitOpenRef.current = submitOpen;
  }, [submitOpen]);

  const collab = useCollab({
    slug: problem.slug,
    userId: user?.id,
    onJoin: () => setMobilePane("code"),
    onExit: (shared) => {
      setLang(shared.lang);
      setJsCode(shared.javascript);
      setPyCode(shared.python);
      setIsolated(true);
      setSharedRun(null);
    },
    onRun: (run) => {
      // Never replace results the user is producing or reading.
      if (runningRef.current || submitOpenRef.current) return;
      setSharedRun(run);
      setResults(run.summary.results);
      setLastSummary(run.summary);
      setSubmitMode(run.mode === "submit");
      setBottomTab("result");
      const focus = run.summary.results.find((r) => r.status !== "pass") ?? run.summary.results[0];
      if (focus) setActiveCaseId(focus.id);
    },
  });
  const session = collab.session;
  const shared = collab.snapshot;
  const lang = shared?.lang ?? soloLang;
  const jsCode = shared?.javascript ?? soloJs;
  const pyCode = shared?.python ?? soloPy;
  const sandboxed = isolated || Boolean(session);
  const pyEngine = sandboxed && typeof window !== "undefined" ? getIsolatedPythonEngine() : undefined;
  const pyRt = usePythonRuntime(pyEngine);

  // Results belong to the language they ran in, including when someone else switches it.
  const [shownLang, setShownLang] = useState(lang);
  if (shownLang !== lang) {
    setShownLang(lang);
    if (session) {
      setResults(null);
      setSharedRun(null);
    }
  }

  const changeLang = (next: SolveLang) => {
    if (session) session.setLang(next);
    else setLang(next);
    setResults(null);
    setSharedRun(null);
  };
  const replaceCode = (target: SolveLang, next: string) => {
    if (session) session.replaceCode(target, next);
    else if (target === "javascript") setJsCode(next);
    else setPyCode(next);
  };

  const code = lang === "javascript" ? jsCode : pyCode;
  const setCode = lang === "javascript" ? setJsCode : setPyCode;
  const entryLabel = lang === "javascript" ? problem.entryFn : problem.entryFnPy;
  const langMeta = LANGS.find((l) => l.id === lang) ?? LANGS[0];

  const resultById = useMemo(() => {
    const map = new Map<string, CaseRunResult>();
    results?.forEach((r) => map.set(r.id, r));
    return map;
  }, [results]);

  useEffect(() => {
    if (lang === "python") void (pyEngine ?? getPythonEngine()).preload().catch(() => undefined);
  }, [lang, pyEngine]);

  const judge = useCallback(
    async (mode: "run" | "submit") => {
      if (runningRef.current) return;
      runningRef.current = true;
      session?.setRunning(true);
      setSharedRun(null);
      setRunning(true);
      setSubmitMode(mode === "submit");
      setBottomTab("result");
      if (dockCollapsed) setDockCollapsed(false);
      try {
        const cases = mode === "submit" ? submitCases : runCases;
        const judgeOpts =
          mode === "submit"
            ? { warmup: SUBMIT_WARMUP, repeats: SUBMIT_REPEATS, timeoutMs: lang === "javascript" ? 12000 : 20000, isolated: sandboxed }
            : { warmup: RUN_WARMUP, repeats: RUN_REPEATS, timeoutMs: lang === "javascript" ? 2000 : 8000, isolated: sandboxed };
        const summary =
          lang === "javascript"
            ? await runJsCases(jsCode, problem.entryFn, cases, judgeOpts)
            : await runPyCases(pyCode, problem.entryFnPy, cases, judgeOpts);
        setResults(summary.results);
        setLastSummary(summary);
        session?.shareRun(mode, lang, summary);
        const firstFail = summary.results.find((r) => r.status !== "pass");
        if (firstFail) setActiveCaseId(firstFail.id);
        else if (summary.results[0]) setActiveCaseId(summary.results[0].id);
        if (mode === "submit") {
          setSubmitOpen(true);
          void recordLoopAttempt({
            kind: "dsa",
            slug: problem.slug,
            title: problem.title,
            solved: summary.allPassed,
            lang,
            passed: summary.passed,
            total: summary.total,
            difficulty: problem.difficulty,
          }).catch(() => undefined);
          setComplexity(null);
          setComplexityLoading(true);
          const src = lang === "javascript" ? jsCode : pyCode;
          const entry = lang === "javascript" ? problem.entryFn : problem.entryFnPy;
          void analyzeSolutionComplexity(lang, src, entry, problem, pyEngine)
            .then((report) => setComplexity(report))
            .catch((err) =>
              setComplexity({
                time: "—",
                space: "—",
                analyzedTime: "—",
                analyzedSpace: "—",
                engine: lang === "javascript" ? "worstcase" : "asymptote",
                confidence: 0,
                evidence: [],
                unknowns: [],
                error: err instanceof Error ? err.message : String(err),
              }),
            )
            .finally(() => setComplexityLoading(false));
        }
      } catch (err) {
        const failSummary: JudgeSummary = {
          results: [
            {
              id: "sys",
              label: "Judge",
              status: "error",
              expected: null,
              error: err instanceof Error ? err.message : String(err),
              ms: 0,
            },
          ],
          passed: 0,
          total: 1,
          allPassed: false,
        };
        setResults(failSummary.results);
        setLastSummary(failSummary);
        session?.shareRun(mode, lang, failSummary);
        if (mode === "submit") {
          setSubmitOpen(true);
          void recordLoopAttempt({
            kind: "dsa",
            slug: problem.slug,
            title: problem.title,
            solved: false,
            lang,
            passed: 0,
            total: 1,
            difficulty: problem.difficulty,
          }).catch(() => undefined);
        }
      } finally {
        runningRef.current = false;
        setRunning(false);
      }
    },
    [
      dockCollapsed,
      jsCode,
      lang,
      problem,
      pyCode,
      runCases,
      submitCases,
      session,
      sandboxed,
      pyEngine,
    ],
  );

  const onLeftResize = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startW = leftWidth;
    const target = e.currentTarget;
    const shellW = shellRef.current?.clientWidth ?? 1200;
    const maxW = Math.min(640, Math.floor(shellW * 0.55));
    const minW = 260;
    try {
      target.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    const onMove = (ev: PointerEvent) => {
      ev.preventDefault();
      const next = Math.min(maxW, Math.max(minW, startW + (ev.clientX - startX)));
      setLeftWidth(next);
    };
    const onUp = () => {
      try {
        target.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const onDockResize = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (dockCollapsed) setDockCollapsed(false);
    const startY = e.clientY;
    const startH = dockHeight;
    const target = e.currentTarget;
    try {
      target.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    document.body.style.cursor = "row-resize";
    document.body.style.userSelect = "none";
    const onMove = (ev: PointerEvent) => {
      ev.preventDefault();
      const shellH = shellRef.current?.clientHeight ?? 800;
      const mobile = window.matchMedia("(max-width: 899px)").matches;
      const max = mobile
        ? Math.min(220, Math.floor(shellH * 0.38))
        : Math.min(520, Math.floor(shellH * 0.58));
      const next = Math.min(max, Math.max(120, startH - (ev.clientY - startY)));
      setDockHeight(next);
    };
    const onUp = () => {
      try {
        target.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const passed = results?.filter((r) => r.status === "pass").length ?? 0;
  const total = results?.length ?? 0;
  const pyLoading = lang === "python" && (pyRt.phase === "loading" || pyRt.phase === "idle");
  const sheetHref = sheetProblemPath({
    companyId: problem.companyId,
    slug: problem.slug,
  });

  return (
    <div
      ref={shellRef}
      className="flex h-dvh max-h-dvh flex-col overflow-hidden bg-field text-type supports-[height:100svh]:h-svh supports-[height:100svh]:max-h-svh"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {dialog}
      {nameGate.dialog}
      <CollabOverlays collab={collab} />
      <header className="flex min-h-11 shrink-0 items-center gap-2 border-b border-rule bg-loop-card px-2.5 pt-[env(safe-area-inset-top)] sm:min-h-12 sm:gap-3 sm:px-4">
        <Link
          href={sheetHref}
          className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 font-loop text-[12px] text-quiet transition hover:bg-field-2 hover:text-type"
          aria-label="Back to sheet"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="sm:hidden">Sheet</span>
          <span className="hidden sm:inline">Back to sheet</span>
        </Link>
        <div className="hidden h-4 w-px bg-rule sm:block" />
        <Link href={DEVELOPER_PRO_PATH} className="hidden sm:inline-flex" aria-label="Loop home">
          <LoopLogo plain className="loop-mark--lockup scale-90" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate font-loop text-[14px] font-medium tracking-[-0.02em] text-type">
            {problem.title}
          </p>
        </div>
        <CollabControls
          collab={collab}
          guard={nameGate.guard}
          getCode={() => ({ lang, javascript: jsCode, python: pyCode })}
          onJump={(clientId) => {
            setMobilePane("code");
            return bindingRef.current?.reveal(clientId) ?? false;
          }}
        />
        <SolveTimer />
        <Link
          href="/loop/profile"
          aria-label="Open Loop profile"
          title="Profile"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-rule transition hover:ring-cobalt-500"
        >
          {user ? (
            <LoopAvatar
              userId={user.id}
              name={user.parentProfile?.name || user.profile?.name || user.email}
              imageUrl={user.profileImageUrl || user.profile?.profileImageUrl || null}
              size={32}
            />
          ) : (
            <span className="font-loop text-[11px] text-quiet">Me</span>
          )}
        </Link>
      </header>

      <div className="flex shrink-0 items-center gap-1 border-b border-rule bg-loop-card px-2 min-[900px]:hidden">
        {(
          [
            { id: "problem", label: "Problem" },
            { id: "code", label: "Code" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setMobilePane(t.id)}
            className={cn(
              "relative flex-1 px-3 py-2.5 font-loop text-[13px] transition",
              mobilePane === t.id ? "font-medium text-type" : "text-quiet hover:text-type",
            )}
          >
            {t.label}
            {mobilePane === t.id && (
              <span className="absolute inset-x-6 bottom-0 h-0.5 rounded-full bg-[#1a62c4]" />
            )}
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden min-[900px]:flex-row">
        <aside
          className={cn(
            "min-h-0 w-full shrink-0 flex-col overflow-hidden border-b border-rule bg-loop-card min-[900px]:border-b-0 min-[900px]:border-r",
            mobilePane === "problem" ? "flex flex-1" : "hidden",
            "min-[900px]:flex min-[900px]:h-full min-[900px]:w-[var(--left-w)] min-[900px]:flex-none min-[900px]:basis-[var(--left-w)]",
          )}
          style={{ ["--left-w" as string]: `${leftWidth}px` }}
        >
          <div className="flex h-full min-h-0 w-full flex-col overflow-hidden">
            <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-rule px-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {(
                [
                  { id: "problem", label: "Problem" },
                  { id: "hints", label: "Hints" },
                  { id: "solution", label: "Solution" },
                  { id: "editorial", label: "Editorial" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setLeftTab(t.id)}
                  className={cn(
                    "relative shrink-0 px-2.5 py-2.5 font-loop text-[12px] transition sm:px-3 sm:text-[13px]",
                    leftTab === t.id ? "font-medium text-type" : "text-quiet hover:text-type",
                  )}
                >
                  {t.label}
                  {leftTab === t.id && (
                    <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[#1a62c4]" />
                  )}
                </button>
              ))}
            </div>

            <div
              data-lenis-prevent
              className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-4 py-4"
            >
              {leftTab === "problem" && <ProblemBody problem={problem} />}
              {leftTab === "hints" && (
                <div className="space-y-2">
                  <p className="font-loop text-[13px] text-quiet">
                    Peek only if you are stuck — OA habits start with trying first.
                  </p>
                  {(problem.hints ?? []).map((hint, i) => {
                    const open = openHint === i;
                    return (
                      <div key={hint} className="border border-rule">
                        <button
                          type="button"
                          onClick={() => setOpenHint(open ? null : i)}
                          className="flex w-full items-center justify-between px-3 py-2.5 text-left font-loop text-[13px] font-medium text-type"
                        >
                          Hint {i + 1}
                          <ChevronDown className={cn("h-4 w-4 text-faint transition", open && "rotate-180")} />
                        </button>
                        {open && (
                          <p className="border-t border-rule px-3 py-3 font-loop text-[13px] leading-6 text-quiet">
                            {hint}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              {leftTab === "solution" && (
                <SolutionPanel
                  problem={problem}
                  onUseInEditor={(nextLang, nextCode) => {
                    changeLang(nextLang);
                    replaceCode(nextLang, nextCode);
                    setMobilePane("code");
                  }}
                />
              )}
              {leftTab === "editorial" && (
                <div className="space-y-3">
                  <p className="font-loop text-[14px] leading-6 text-type">
                    Full walkthrough with diagrams and annotated code lives on the editorial page.
                  </p>
                  <Link
                    href={edutorialPath(problem.slug)}
                    className="inline-flex h-9 items-center gap-2 rounded-md bg-[#1a62c4] px-3 font-loop text-[13px] font-medium text-white transition hover:bg-[#1659b8]"
                  >
                    Open editorial <BookOpen className="h-3.5 w-3.5" />
                  </Link>
                  <p className="font-loop-mono text-[10px] uppercase tracking-[0.16em] text-faint">Quick checklist</p>
                  <ul className="space-y-1.5 font-loop text-[13px] leading-5 text-quiet">
                    {problem.checklist.map((c) => (
                      <li key={c} className="flex gap-2">
                        <Circle className="mt-1 h-2.5 w-2.5 shrink-0 text-faint" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </aside>

        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize problem panel"
          aria-valuenow={leftWidth}
          onPointerDown={onLeftResize}
          onDoubleClick={() => setLeftWidth(420)}
          className="group relative hidden w-3 shrink-0 cursor-col-resize touch-none select-none items-center justify-center min-[900px]:flex"
        >
          <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-rule transition group-hover:bg-[#1a62c4]/70 group-active:bg-[#1a62c4]" />
          <GripVertical className="relative z-[1] h-4 w-4 text-faint opacity-0 transition group-hover:opacity-100 group-active:text-[#1a62c4]" />
        </div>

        <div
          className={cn(
            "min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-loop-card text-type",
            mobilePane === "code" ? "flex" : "hidden",
            "min-[900px]:flex",
          )}
        >
          <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-rule px-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="font-loop-mono text-[12px] text-quiet">{langMeta.file}</span>
              <label className="relative">
                <span className="sr-only">Language</span>
                <select
                  value={lang}
                  onChange={(e) => {
                    changeLang(e.target.value as SolveLang);
                  }}
                  className="h-8 appearance-none rounded-md border border-rule bg-field py-0 pl-2.5 pr-7 font-loop text-[12px] text-type outline-none hover:bg-field-2"
                >
                  {LANGS.map((l) => (
                    <option key={l.id} value={l.id} className="bg-loop-card text-type">
                      {l.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-2 h-3 w-3 -translate-y-1/2 text-faint" />
              </label>
              {pyLoading && (
                <span className="hidden items-center gap-1 font-loop text-[11px] text-quiet sm:inline-flex">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Loading Python…
                </span>
              )}
              {lang === "python" && pyRt.phase === "ready" && pyRt.pythonVersion && (
                <span className="hidden font-loop-mono text-[10px] text-faint sm:inline">
                  {pyRt.pythonVersion}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => {
                  replaceCode(lang, lang === "javascript" ? problem.starterCode : problem.starterCodePy);
                  setResults(null);
                  setSharedRun(null);
                }}
                className="inline-flex h-8 items-center gap-1.5 px-2 font-loop text-[12px] text-quiet transition hover:text-type"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
              <button
                type="button"
                disabled={running}
                onClick={() => void judge("run")}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-field-2 px-3 font-loop text-[12px] font-medium text-type transition hover:bg-field disabled:opacity-50"
              >
                {running && !submitMode ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                Run
              </button>
              <button
                type="button"
                disabled={running}
                onClick={() => guard(() => void judge("submit"))}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#0076ff] px-3 font-loop text-[12px] font-medium text-white transition hover:bg-[#0062d6] disabled:opacity-50"
              >
                {running && submitMode ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                Submit
              </button>
            </div>
          </div>

          <CollabStrip collab={collab} run={results ? sharedRun : null} />

          <div className="min-h-0 flex-1">
            <MonacoSolveEditor
              collab={session}
              bindingRef={bindingRef}
              language={lang}
              value={code}
              onChange={setCode}
              onRun={() => void judge("run")}
            />
          </div>

          <SolveTestsDock
            height={dockHeight}
            collapsed={dockCollapsed}
            onToggleCollapse={() => setDockCollapsed((v) => !v)}
            onResizeStart={onDockResize}
            bottomTab={bottomTab}
            onTab={setBottomTab}
            visibleCases={runCases}
            allCases={submitCases}
            activeCaseId={activeCaseId}
            onSelectCase={setActiveCaseId}
            paramNames={problem.paramNames}
            entryLabel={entryLabel}
            results={results}
            resultById={resultById}
            running={running}
            submitMode={submitMode}
            passed={passed}
            total={total}
            runLimit={RUN_CASE_LIMIT}
            submitTotal={submitCases.length}
          />
        </div>
      </div>

      <SubmitResultDialog
        open={submitOpen}
        onOpenChange={setSubmitOpen}
        problem={problem}
        summary={lastSummary}
        results={results}
        complexity={complexity}
        complexityLoading={complexityLoading}
      />
    </div>
  );
}

const SOLUTION_BLOCKS: {
  id: string;
  langLabel: string;
  kindLabel: string;
  file: string;
  lang: SolveLang;
  kind: "brute" | "optimal";
}[] = [
  { id: "py-brute", langLabel: "Python", kindLabel: "Brute force", file: "brute.py", lang: "python", kind: "brute" },
  {
    id: "py-optimal",
    langLabel: "Python",
    kindLabel: "Optimal",
    file: "optimal.py",
    lang: "python",
    kind: "optimal",
  },
  {
    id: "js-brute",
    langLabel: "JavaScript",
    kindLabel: "Brute force",
    file: "brute.js",
    lang: "javascript",
    kind: "brute",
  },
  {
    id: "js-optimal",
    langLabel: "JavaScript",
    kindLabel: "Optimal",
    file: "optimal.js",
    lang: "javascript",
    kind: "optimal",
  },
];

function SolutionPanel({
  problem,
  onUseInEditor,
}: {
  problem: EditorialProblem;
  onUseInEditor: (lang: SolveLang, code: string) => void;
}) {
  if (!problem.approaches.length) {
    return (
      <p className="font-loop text-[13px] text-quiet">
        Solutions are not wired for this problem yet. Open the editorial for the walkthrough.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      {SOLUTION_BLOCKS.map((block, i) => {
        const pack = approachCode(problem, block.kind, block.lang);
        const optimal = block.kind === "optimal";
        return (
          <section key={block.id} className={cn(i > 0 && "border-t border-rule pt-8")}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="min-w-0">
                <p className="font-loop-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                  {String(i + 1).padStart(2, "0")} · {block.langLabel} · {block.kindLabel}
                </p>
                <h2 className="mt-1 font-loop text-[15px] font-medium tracking-[-0.02em] text-type">
                  {pack.title}
                </h2>
              </div>
              <span
                className={cn(
                  "shrink-0 rounded px-2 py-0.5 font-loop text-[11px] font-medium",
                  optimal ? "bg-cobalt-500 text-white" : "border border-rule text-quiet",
                )}
              >
                {pack.badge || block.kindLabel}
              </span>
            </div>

            {pack.complexity ? (
              <p className="mt-2 font-loop-mono text-[11px] leading-4 text-faint">{pack.complexity}</p>
            ) : null}

            <div className="mt-3 overflow-hidden rounded-md border border-rule">
              <div className="flex items-center justify-between border-b border-rule bg-field px-3 py-1.5">
                <span className="font-loop-mono text-[11px] text-quiet">{block.file}</span>
                <button
                  type="button"
                  disabled={!pack.code}
                  onClick={() => onUseInEditor(block.lang, pack.code)}
                  className="font-loop text-[11px] font-medium text-cobalt-600 transition hover:text-cobalt-700 disabled:opacity-40"
                >
                  Use in editor
                </button>
              </div>
              <pre
                data-lenis-prevent
                className="max-h-[min(36svh,280px)] overflow-auto overscroll-contain bg-field p-3 font-loop-mono text-[11px] leading-5 text-type max-[899px]:max-h-[min(28svh,220px)]"
              >
                <code className="block whitespace-pre">{pack.code || "// No code for this variant yet."}</code>
              </pre>
            </div>
          </section>
        );
      })}
    </div>
  );
}

function ProblemBody({ problem }: { problem: EditorialProblem }) {
  return (
    <div>
      <h1 className="font-loop text-[22px] font-medium tracking-[-0.03em] text-type">{problem.title}</h1>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className={cn("font-loop text-[12px] font-medium", DIFF_COLOR[problem.difficulty])}>
          {problem.difficulty}
        </span>
        <span className="text-faint">·</span>
        <span className="font-loop text-[12px] text-quiet">
          {problem.company} · {problem.pattern}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {problem.tags.map((tag) => (
          <span key={tag} className="rounded bg-field-2 px-2 py-0.5 font-loop text-[11px] text-quiet">
            {tag}
          </span>
        ))}
      </div>

      {problem.statement.map((p) => (
        <p key={p} className="mt-4 font-loop text-[14px] leading-6 text-type first:mt-5">
          {p}
        </p>
      ))}

      {problem.examples.map((ex, i) => (
        <div key={ex.title} className="mt-6">
          <p className="font-loop text-[14px] font-semibold text-type">Example {i + 1}:</p>
          <div className="mt-2 space-y-2 border border-rule bg-field p-3 font-loop-mono text-[12px] leading-5 text-type">
            <p>
              <span className="text-quiet">Input:</span> {ex.input}
            </p>
            <p>
              <span className="text-quiet">Output:</span> {ex.output}
            </p>
            {ex.note && <p className="font-loop text-[12px] leading-5 text-quiet">{ex.note}</p>}
          </div>
        </div>
      ))}

      <p className="mt-6 font-loop text-[14px] font-semibold text-type">Constraints:</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 font-loop-mono text-[12px] leading-5 text-quiet">
        {problem.constraints.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>

      <div className="mt-6 border border-rule bg-field px-3 py-3">
        <p className="font-loop text-[13px] font-medium text-type">Still unsure what the problem is asking?</p>
        <p className="mt-1 font-loop text-[12px] leading-5 text-quiet">
          Open Hints for a nudge, or the Editorial tab for the full OA walkthrough.
        </p>
      </div>
    </div>
  );
}
