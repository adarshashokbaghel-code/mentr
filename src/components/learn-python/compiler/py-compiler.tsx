"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { CompilerIdeMenu } from "@/components/learn-python/compiler/compiler-ide-menu";
import { CompilerLoginDialog } from "@/components/learn-python/compiler/compiler-login-dialog";
import { refundGuestRun, takeGuestRun } from "@/components/learn-python/compiler/guest-runs";
import { CompilerPromo } from "@/components/learn-python/compiler/compiler-promo";
import { ExecutionView } from "@/components/learn-python/compiler/execution-view";
import { CompilerTour } from "@/components/learn-python/compiler/compiler-tour";
import { CompilerAuthDialog, PythonExplorer } from "@/components/learn-python/compiler/file-explorer";
import { MonacoPyEditor } from "@/components/learn-python/compiler/monaco-py-editor";
import { usePythonFiles, type PythonFileEntry } from "@/components/learn-python/compiler/use-python-files";
import {
  copyText,
  downloadTextFile,
  downloadWorkspaceZip,
  entriesFromZip,
  pickDataFile,
  pickPythonFile,
  pickZipFile,
} from "@/components/learn-python/compiler/workspace-io";
import { usePyCompiler } from "@/components/learn-python/compiler/compiler-provider";
import {
  GALLERY_TEMPLATES,
  getCompilerTemplate,
  type CompilerTemplate,
} from "@/components/learn-python/compiler/templates";
import { pythonShareApi, type PythonSharePayload } from "@/lib/api";
import { getPythonErrorGuide } from "@/lib/compilers/python-errors";
import {
  COMPILER_POWER_MAX_OUTPUT_CHARS,
  COMPILER_POWER_TIMEOUT_MS,
  COMPILER_TIMEOUT_MS,
  MAX_OUTPUT_CHARS,
  SCIENTIFIC_PACKAGES,
} from "@/lib/python/config";
import { trackPythonRun } from "@/lib/python-compiler-track";
import type { TraceStep } from "@/lib/python/trace";
import { getPythonEngine, supportsInteractiveInput, type OutputChunk, type RunResult } from "@/lib/python/engine";
import { usePythonRuntime } from "@/lib/python/use-python-runtime";
import { cn } from "@/lib/utils";
import {
  ChevronDown,
  Eraser,
  Keyboard,
  Link2,
  Loader2,
  Play,
  FolderPlus,
  Moon,
  MoreHorizontal,
  PanelLeft,
  Square,
  Sun,
  Terminal,
  Workflow,
  X,
  Zap,
  Download,
} from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

type Tab = "code" | "files" | "input" | "output";

const USES_INPUT = /\binput\s*\(/;
const SPLIT_KEY = "mentr:pycompiler:split";
const THEME_KEY = "mentr:pycompiler:theme";
const SHARE_PROMPT_KEY = "mentr:pycompiler:share-prompt-dismissed";
const POWER_KEY = "mentr:pycompiler:power";
const DEFAULT_SPLIT = 55;

export type CompilerDeepLink = {
  template?: string;
  error?: string;
  fix?: "broken" | "fixed";
};

const CompilerLightContext = createContext(false);
const noopSubscribe = () => () => undefined;

function useCompilerLight() {
  return useContext(CompilerLightContext);
}

function mergeChunk(list: OutputChunk[], chunk: OutputChunk): OutputChunk[] {
  if (chunk.stream === "figure") return [...list, chunk];
  const last = list[list.length - 1];
  if (last && last.stream !== "figure" && last.stream === chunk.stream) {
    return [...list.slice(0, -1), { stream: chunk.stream, text: last.text + chunk.text }];
  }
  return [...list, chunk];
}

function downloadFigurePng(data: string, index: number) {
  const a = document.createElement("a");
  a.href = `data:image/png;base64,${data}`;
  a.download = `figure-${index}.png`;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function FigurePanel({ data, index, light }: { data: string; index: number; light: boolean }) {
  return (
    <figure className="group relative my-2 block max-w-[min(100%,640px)] font-sans">
      <button
        type="button"
        onClick={() => downloadFigurePng(data, index)}
        title="Download PNG"
        className={cn(
          "absolute right-0 top-0 z-10 inline-flex h-6 items-center gap-1 px-1.5 text-[10px] font-medium opacity-0 transition group-hover:opacity-100",
          light ? "text-[#5a6b7d] hover:text-ink" : "text-white/45 hover:text-white/80",
        )}
      >
        <Download className="h-3 w-3" /> PNG
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element -- runtime base64 from matplotlib */}
      <img
        src={`data:image/png;base64,${data}`}
        alt={`Figure ${index}`}
        className={cn(
          "h-auto w-full object-contain",
          /* Transparent PNG sits in the stream — no white paper card */
          light ? "mix-blend-multiply" : "invert hue-rotate-180",
        )}
      />
    </figure>
  );
}

function OutputChunksView({
  chunks,
  awaitingInput,
  onSubmitInput,
}: {
  chunks: OutputChunk[];
  awaitingInput?: boolean;
  onSubmitInput?: (line: string | null) => void;
}) {
  const light = useCompilerLight();
  let figureIndex = 0;

  return (
    <div className="text-[13.5px] leading-[1.65]">
      {chunks.map((c, i) => {
        if (c.stream === "figure" && c.data) {
          figureIndex += 1;
          return <FigurePanel key={i} data={c.data} index={figureIndex} light={light} />;
        }
        return (
          <span
            key={i}
            className={cn(
              "whitespace-pre-wrap break-words font-mono",
              c.stream === "stderr" ? "py-out-err" : c.stream === "stdin" ? "py-out-in" : "py-out-out",
            )}
          >
            {c.text}
          </span>
        );
      })}
      {awaitingInput && onSubmitInput ? <ConsoleInput onSubmit={onSubmitInput} /> : null}
    </div>
  );
}

function workspaceSnapshot(entries: PythonFileEntry[], activePath: string, code: string) {
  if (!activePath || entries.length === 0) return null;
  return {
    filename: activePath,
    files: entries.map((entry) => ({
      path: entry.path,
      kind: entry.kind,
      content: entry.kind === "file" && entry.path === activePath ? code : entry.content,
    })),
  };
}

function readSplit(): number {
  if (typeof window === "undefined") return DEFAULT_SPLIT;
  const saved = Number(window.localStorage.getItem(SPLIT_KEY));
  return saved >= 30 && saved <= 75 ? saved : DEFAULT_SPLIT;
}

/** Full-page compiler: code on the left, output on the right; tabs on small screens. */
export function PyCompiler({
  homeHref,
  homeLabel,
  surface = "lms",
  initialShare = null,
  readOnly = false,
  deepLink = null,
}: {
  homeHref?: string;
  homeLabel?: string;
  surface?: "open" | "lms";
  initialShare?: PythonSharePayload | null;
  readOnly?: boolean;
  deepLink?: CompilerDeepLink | null;
} = {}) {
  const { user, loading: authLoading } = useAuth();
  const cloudFiles = user?.role === "parent" || user?.role === "faculty";
  // Logging in on a share link leaves the shared code on this device.
  const [keepLocal, setKeepLocal] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [deferredRun, setDeferredRun] = useState<"run" | "viz" | null>(null);
  const [focusRequest, setFocusRequest] = useState(0);
  const filesMode = cloudFiles && !keepLocal ? "cloud" : "local";
  const files = usePythonFiles(filesMode);
  const [filesOpen, setFilesOpen] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const [folderRequest, setFolderRequest] = useState(0);
  const [folderPending, setFolderPending] = useState(false);
  const [demoQueued, setDemoQueued] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [sharedUrl, setSharedUrl] = useState<string | null>(null);
  const [sharePrompt, setSharePrompt] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [locked, setLocked] = useState(Boolean(readOnly && initialShare));
  const shareBootstrapped = useRef(false);
  const deepLinkApplied = useRef(false);
  const skipActiveLoad = useRef(false);
  const afterAuth = useRef<"demo" | "folder" | null>(null);
  const showTree = files.enabled && filesOpen;
  const { workspace } = usePyCompiler();
  const { code, stdin, setCode, setStdin, load } = workspace;
  const filesRef = useRef(files.entries);
  filesRef.current = files.entries;
  const stdinRef = useRef(stdin);
  stdinRef.current = stdin;
  const rt = usePythonRuntime();
  const interactive = useSyncExternalStore(noopSubscribe, supportsInteractiveInput, () => false);
  const [tabState, setTab] = useState<Tab>("code");
  const showMobileTree = files.enabled;
  const tab =
    (interactive && tabState === "input") || (!showMobileTree && tabState === "files") ? "code" : tabState;
  const [chunks, setChunks] = useState<OutputChunk[]>([]);
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [awaitingInput, setAwaitingInput] = useState(false);
  const [inputOpen, setInputOpen] = useState(() => USES_INPUT.test(code));
  const [markLine, setMarkLine] = useState<number | undefined>();
  const [view, setView] = useState<"output" | "viz">("output");
  const [trace, setTrace] = useState<TraceStep[] | null>(null);
  const [traceCode, setTraceCode] = useState("");
  const [traceStdin, setTraceStdin] = useState("");
  const [vizLine, setVizLine] = useState<number | undefined>();
  const [tracing, setTracing] = useState(false);
  const [traceError, setTraceError] = useState<string | null>(null);
  const [vizChunks, setVizChunks] = useState<OutputChunk[]>([]);
  const vizGen = useRef(0);
  const [split, setSplit] = useState(readSplit);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const light = theme === "light";
  const [powerMode, setPowerMode] = useState(false);
  const [loadingStack, setLoadingStack] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") setTheme(saved);
    setPowerMode(window.localStorage.getItem(POWER_KEY) === "1");
  }, []);

  function toggleTheme() {
    setTheme((current) => {
      const next = current === "light" ? "dark" : "light";
      window.localStorage.setItem(THEME_KEY, next);
      return next;
    });
  }

  function togglePowerMode() {
    setPowerMode((current) => {
      const next = !current;
      window.localStorage.setItem(POWER_KEY, next ? "1" : "0");
      flash(next ? "Power mode on — longer runs for data & ML" : "Power mode off");
      return next;
    });
  }

  async function loadScientificStack() {
    if (loadingStack || running) return;
    setLoadingStack(true);
    setTab("output");
    try {
      const r = await getPythonEngine().loadPackages([...SCIENTIFIC_PACKAGES]);
      if (r.ok) flash("Scientific stack ready (numpy, pandas, matplotlib, scipy, sklearn)");
      else flash(r.error);
    } finally {
      setLoadingStack(false);
    }
  }
  const outputRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const needsInput = USES_INPUT.test(code);
  const inputMissing = !interactive && needsInput && !stdin.trim();

  useEffect(() => {
    void getPythonEngine().preload().catch(() => undefined);
  }, []);

  const seededMain = useRef(false);
  useEffect(() => {
    // Seeding before the session is known would hide the account's saved files.
    if (authLoading || !files.ready || files.entries.length > 0 || seededMain.current || initialShare) return;
    seededMain.current = true;
    skipActiveLoad.current = true;
    files.ensureFile("main.py", code || 'print("Hello, world!")\n');
  }, [authLoading, files.ready, files.entries.length, files.ensureFile, code, initialShare]);

  function openFolderUi() {
    setFilesOpen(true);
    setFolderRequest((n) => n + 1);
    if (window.matchMedia("(max-width: 1023px)").matches) setTab("files");
  }

  function flash(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(null), 2400);
  }

  function dismissSharePrompt() {
    setSharePrompt(false);
    try {
      window.sessionStorage.setItem(SHARE_PROMPT_KEY, "1");
    } catch {
      // ignore
    }
  }

  function applyTemplate(template: CompilerTemplate) {
    if (locked) return;
    if (template.seedDemo) {
      if (files.mode === "cloud" && !user) {
        afterAuth.current = "demo";
        setAuthOpen(true);
        return;
      }
      setDemoQueued(true);
      load(template.code, template.stdin ?? "");
      flash(`Loaded “${template.label}”`);
      return;
    }
    load(template.code, template.stdin ?? "");
    skipActiveLoad.current = true;
    files.ensureFile(files.activePath || "main.py", template.code);
    if (!interactive) setInputOpen(Boolean(template.stdin) || /\binput\s*\(/.test(template.code));
    setTab("code");
    setView("output");
    setChunks([]);
    setResult(null);
    setMarkLine(undefined);
    flash(`Loaded “${template.label}”`);
  }

  function onCreateFolder() {
    if (files.mode === "local") {
      openFolderUi();
      return;
    }
    if (authLoading) {
      afterAuth.current = "folder";
      setFolderPending(true);
      return;
    }
    if (!user) {
      afterAuth.current = "folder";
      setAuthOpen(true);
      return;
    }
    openFolderUi();
  }

  function onPreviewDemo() {
    if (files.mode === "local") {
      files.seedDemo();
      setFilesOpen(true);
      setTab("code");
      return;
    }
    if (authLoading || (user && !files.ready)) {
      afterAuth.current = "demo";
      setFolderPending(true);
      return;
    }
    if (!user) {
      afterAuth.current = "demo";
      setAuthOpen(true);
      return;
    }
    files.seedDemo();
    setFilesOpen(true);
    setTab("code");
  }

  useEffect(() => {
    if (!initialShare || shareBootstrapped.current || !files.ready) return;
    shareBootstrapped.current = true;
    skipActiveLoad.current = true;
    files.replaceWorkspace(initialShare.entries, initialShare.activePath);
    setFilesOpen(true);
    const active =
      initialShare.entries.find((entry) => entry.kind === "file" && entry.path === initialShare.activePath)?.content ??
      initialShare.entries.find((entry) => entry.kind === "file")?.content ??
      "";
    load(active, initialShare.stdin || "");
    setTab("code");
  }, [initialShare, files.ready, files.replaceWorkspace, load]);

  async function onOpenFile() {
    if (locked) return;
    const picked = await pickPythonFile();
    if (!picked) return;
    const path = picked.name.endsWith(".py") ? picked.name : `${picked.name}.py`;
    const err = files.ensureFile(path, picked.content);
    if (err) {
      flash(err);
      return;
    }
    load(picked.content, stdin);
    setFilesOpen(true);
    setTab("code");
    flash(`Opened ${path}`);
  }

  async function onUploadData() {
    if (locked) return;
    try {
      const picked = await pickDataFile();
      if (!picked) return;
      const path = `data/${picked.name}`;
      const prev = files.activePath;
      const err = files.ensureFile(path, picked.content);
      if (err) {
        flash(err);
        return;
      }
      if (prev && prev.endsWith(".py")) files.openFile(prev);
      setFilesOpen(true);
      setTab("files");
      flash(`Saved ${path} — pandas.read_csv("${path}")`);
    } catch (err) {
      flash(err instanceof Error ? err.message : "Could not upload data file");
    }
  }

  function onDownloadFile() {
    const name = (files.activePath || "main.py").split("/").pop() || "main.py";
    downloadTextFile(name.endsWith(".py") ? name : `${name}.py`, code);
    flash(`Downloaded ${name.endsWith(".py") ? name : `${name}.py`}`);
  }

  async function onDownloadZip() {
    try {
      const entries =
        files.entries.length > 0
          ? files.entries.map((entry) =>
              entry.kind === "file" && entry.path === (files.activePath || "main.py")
                ? { ...entry, content: code }
                : entry,
            )
          : [{ path: "main.py", kind: "file" as const, content: code }];
      await downloadWorkspaceZip(entries);
      flash("Workspace zip downloaded");
    } catch {
      flash("Could not build zip — try again");
    }
  }

  async function onImportZip() {
    if (locked) return;
    const file = await pickZipFile();
    if (!file) return;
    const parsed = await entriesFromZip(file);
    if ("error" in parsed) {
      flash(parsed.error);
      return;
    }
    files.replaceWorkspace(parsed.entries, parsed.activePath);
    const active = parsed.entries.find((entry) => entry.path === parsed.activePath)?.content ?? "";
    load(active, "");
    setFilesOpen(true);
    setTab("code");
    flash("Zip imported");
  }

  async function onCopyCode() {
    try {
      await copyText(code);
      setCopied(true);
      flash("Code copied");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      flash("Could not copy — select the code and press ⌘/Ctrl+C");
    }
  }

  async function onShare() {
    setSharing(true);
    setSharedUrl(null);
    try {
      const entries =
        files.entries.length > 0
          ? files.entries.map((entry) =>
              entry.kind === "file" && entry.path === (files.activePath || "main.py")
                ? { ...entry, content: code }
                : entry,
            )
          : [{ path: "main.py", kind: "file" as const, content: code }];
      const created = await pythonShareApi.create({
        title: files.activePath || "main.py",
        stdin,
        activePath: files.activePath || "main.py",
        entries,
        code,
      });
      const url = `${window.location.origin}${created.path}`;
      setSharedUrl(url);
      try {
        await copyText(url);
        flash("Share link copied");
      } catch {
        flash("Link ready — copy it from the Share button tooltip");
      }
    } catch (err) {
      flash(err instanceof Error ? err.message : "Could not create share link");
    } finally {
      setSharing(false);
    }
  }

  useEffect(() => {
    if (!folderPending || authLoading) return;
    setFolderPending(false);
    if (!user) {
      setAuthOpen(true);
      return;
    }
    if (afterAuth.current === "demo") {
      afterAuth.current = null;
      setDemoQueued(true);
      setFilesOpen(true);
      return;
    }
    openFolderUi();
  }, [folderPending, authLoading, user]);

  useEffect(() => {
    if (!demoQueued || !files.ready) return;
    setDemoQueued(false);
    files.seedDemo();
    setFilesOpen(true);
    setTab("code");
  }, [demoQueued, files.ready, files.seedDemo]);

  useEffect(() => {
    if (!files.ready || !files.activePath) return;
    if (skipActiveLoad.current) {
      skipActiveLoad.current = false;
      return;
    }
    const content = filesRef.current.find((entry) => entry.kind === "file" && entry.path === files.activePath)?.content ?? "";
    load(content, stdinRef.current);
  }, [files.ready, files.activePath, load]);

  useEffect(() => {
    const el = outputRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chunks, result, awaitingInput]);

  /** Returns whether the action may go ahead, and whether it used a guest run. */
  function allowRun(kind: "run" | "viz"): { ok: boolean; guest: boolean } {
    if (surface !== "open" || user) return { ok: true, guest: false };
    if (authLoading) {
      setDeferredRun(kind);
      return { ok: false, guest: false };
    }
    if (takeGuestRun()) return { ok: true, guest: true };
    load(code, stdin);
    setLoginOpen(true);
    return { ok: false, guest: false };
  }

  function closeLogin() {
    setLoginOpen(false);
    if (window.matchMedia("(min-width: 1024px)").matches) setFocusRequest((n) => n + 1);
  }

  async function run() {
    if (running || loginOpen) return;
    const access = allowRun("run");
    if (!access.ok) return;
    vizGen.current += 1;
    setView("output");
    setTracing(false);
    setChunks([]);
    setResult(null);
    setMarkLine(undefined);
    setRunning(true);
    setTab("output");
    const linked = workspaceSnapshot(filesRef.current, files.activePath, code);
    const r = await getPythonEngine().run(code, {
      stdin: interactive ? "" : stdin,
      interactive,
      onInputRequest: () => {
        setAwaitingInput(true);
        setTab("output");
      },
      timeoutMs: powerMode ? COMPILER_POWER_TIMEOUT_MS : COMPILER_TIMEOUT_MS,
      maxOutput: powerMode ? COMPILER_POWER_MAX_OUTPUT_CHARS : MAX_OUTPUT_CHARS,
      packages: true,
      files: linked?.files,
      filename: linked?.filename,
      onOutput: (c) => setChunks((list) => mergeChunk(list, c)),
    });
    if (access.guest && r.status === "load-failed") refundGuestRun();
    setAwaitingInput(false);
    setResult(r);
    setMarkLine(r.error?.line);
    setRunning(false);
    trackPythonRun({
      surface,
      ok: r.ok,
      status: r.status,
      errorType: r.error?.type,
      errorMessage: r.error?.message,
      line: r.error?.line,
      durationMs: r.durationMs,
      chars: code.length,
    });
    if (r.ok && surface === "open" && !locked) {
      let dismissed = false;
      try {
        dismissed = window.sessionStorage.getItem(SHARE_PROMPT_KEY) === "1";
      } catch {
        dismissed = false;
      }
      if (!dismissed) setSharePrompt(true);
    }
  }

  useEffect(() => {
    if (!deepLink || deepLinkApplied.current || initialShare || locked) return;
    if (!files.ready && deepLink.template !== "packages" && !deepLink.error) return;
    deepLinkApplied.current = true;

    if (deepLink.error) {
      const guide = getPythonErrorGuide(deepLink.error);
      if (guide) {
        const sample = deepLink.fix === "broken" ? guide.broken : guide.fixed;
        load(sample.code, sample.stdin ?? "");
        skipActiveLoad.current = true;
        if (files.ready) files.ensureFile("main.py", sample.code);
        setTab("code");
        flash(deepLink.fix === "broken" ? `Loaded broken ${guide.name}` : `Loaded fixed ${guide.name}`);
        return;
      }
    }

    if (deepLink.template) {
      const template = getCompilerTemplate(deepLink.template);
      if (template) applyTemplate(template);
    }
    // Intentionally once for URL deep links.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deepLink, initialShare, locked, files.ready]);

  function submitInput(line: string | null) {
    setAwaitingInput(false);
    getPythonEngine().provideInput(line);
  }

  function clearOutput() {
    setChunks([]);
    setResult(null);
    setMarkLine(undefined);
  }

  function onCodeChange(next: string) {
    if (locked) return;
    setCode(next);
    if (markLine) setMarkLine(undefined);
    files.updateActive(next);
  }

  async function visualize() {
    if (loginOpen) return;
    const access = code.trim() ? allowRun("viz") : { ok: true, guest: false };
    if (!access.ok) return;
    const gen = ++vizGen.current;
    setView("viz");
    setTab("output");
    setMarkLine(undefined);
    if (!code.trim()) {
      setTracing(false);
      setTrace(null);
      setTraceError("Write some Python in the editor, then visualize it.");
      return;
    }
    setTracing(true);
    setTraceError(null);
    setVizChunks([]);
    setAwaitingInput(false);
    const linked = workspaceSnapshot(filesRef.current, files.activePath, code);
    const result = await getPythonEngine().traceCode(code, interactive ? "" : stdin, {
      interactive,
      files: linked?.files,
      filename: linked?.filename,
      onInputRequest: () => {
        setAwaitingInput(true);
        setTab("output");
      },
      onOutput: (chunk) => setVizChunks((list) => mergeChunk(list, chunk)),
    });
    if (access.guest && !result.ok && getPythonEngine().getSnapshot().phase === "error") refundGuestRun();
    setAwaitingInput(false);
    if (gen !== vizGen.current) return;
    setTracing(false);
    if (!result.ok) {
      if (result.error === "Cancelled") return;
      setTrace(null);
      setTraceError(result.error);
      return;
    }
    setTrace(result.data.trace);
    setTraceCode(code);
    setTraceStdin(stdin);
  }

  const latestRun = useRef({ run, viz: visualize });
  useEffect(() => {
    latestRun.current = { run, viz: visualize };
  });

  useEffect(() => {
    if (!deferredRun || authLoading || !files.ready) return;
    // Wait a tick so the account's saved file reaches the editor first.
    const t = window.setTimeout(() => {
      setDeferredRun(null);
      void latestRun.current[deferredRun]();
    }, 50);
    return () => window.clearTimeout(t);
  }, [deferredRun, authLoading, files.ready]);

  const onSplitDown = useCallback((e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragging.current = true;
  }, []);
  const onSplitMove = useCallback((e: PointerEvent<HTMLDivElement>) => {
    const grid = gridRef.current;
    if (!dragging.current || !grid) return;
    const rect = grid.getBoundingClientRect();
    setSplit(Math.min(75, Math.max(30, ((e.clientX - rect.left) / rect.width) * 100)));
  }, []);
  const onSplitUp = useCallback(() => {
    if (!dragging.current) return;
    dragging.current = false;
    setSplit((s) => {
      window.localStorage.setItem(SPLIT_KEY, String(Math.round(s)));
      return s;
    });
  }, []);

  const runBtn = running ? (
    <button
      type="button"
      onClick={() => getPythonEngine().stop()}
      className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#c2410c] px-3 text-[12.5px] font-semibold text-white transition hover:bg-[#a83a0b] sm:h-9 sm:px-4 sm:text-[13px]"
    >
      <Square className="h-3 w-3 fill-current" /> Stop
    </button>
  ) : (
    <button
      type="button"
      onClick={run}
      title="Run (Ctrl/⌘ + Enter)"
      className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#3d84c6] px-3 text-[12.5px] font-semibold text-white shadow-[0_1px_2px_rgba(61,132,198,0.35)] transition hover:bg-[#2f6fad] sm:h-9 sm:px-4 sm:text-[13px]"
    >
      <Play className="h-3 w-3 fill-current" /> Run
    </button>
  );

  const activeLine =
    view === "viz" && !tracing && code === traceCode && stdin === traceStdin ? vizLine : undefined;

  const vizBtn = (
    <button
      type="button"
      onClick={() => void visualize()}
      disabled={tracing}
      title="Step through this program in the output pane"
      className={cn(
        "inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-[12px] font-medium transition disabled:opacity-60 sm:h-9 sm:gap-1.5 sm:px-3.5 sm:text-[13px]",
        view === "viz"
          ? light
            ? "border-[#3d84c6]/40 bg-[#3d84c6]/10 text-[#2f6fad]"
            : "border-[#7eb6ea]/40 bg-[#7eb6ea]/15 text-[#9ec9ec]"
          : light
            ? "border-transparent bg-black/[0.04] text-[#4a5a6a] hover:bg-black/[0.07]"
            : "border-transparent bg-white/[0.06] text-white/70 hover:bg-white/10 hover:text-white",
      )}
    >
      {tracing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Workflow className="h-3.5 w-3.5" />} Visualize
    </button>
  );

  return (
    <CompilerLightContext.Provider value={light}>
    <div data-theme={theme} className={cn("py-compiler py-ide relative flex h-full min-h-0 flex-col", light ? "bg-[#e7eef6] text-ink" : "bg-[#101820] text-white")}>
      <header className={cn("relative z-[100] flex shrink-0 items-center gap-1.5 border-b px-2 py-1.5 backdrop-blur-xl sm:flex-wrap sm:gap-x-3 sm:gap-y-2 sm:px-5 sm:py-2.5", light ? "border-white/60 bg-white/55" : "border-white/10 bg-white/5")}>
        {homeHref ? (
          <a
            href={homeHref}
            aria-label={homeLabel}
            title={homeLabel}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#3d84c6] text-white transition hover:bg-[#2f6fad] sm:h-9 sm:w-9"
          >
            <Terminal className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </a>
        ) : (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#3d84c6] text-white sm:h-9 sm:w-9">
            <Terminal className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[13px] font-extrabold leading-tight sm:text-[16px]">{homeHref ? "Online Python Compiler" : "Python compiler"}</h1>
          <div className="hidden sm:block">
            <RuntimeLabel />
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:flex-wrap sm:gap-1.5">
          <CompilerIdeMenu
            light={light}
            onOpenFile={() => void onOpenFile()}
            onUploadData={() => void onUploadData()}
            onDownloadFile={onDownloadFile}
            onDownloadZip={() => void onDownloadZip()}
            onImportZip={() => void onImportZip()}
            onCopy={() => void onCopyCode()}
            onShare={() => void onShare()}
            sharing={sharing}
            copied={copied}
            sharedUrl={sharedUrl}
            templates={GALLERY_TEMPLATES}
            onApplyTemplate={applyTemplate}
            onLoadScientificStack={() => void loadScientificStack()}
            loadingStack={loadingStack}
          />
          <button
            type="button"
            onClick={togglePowerMode}
            title={powerMode ? "Power mode on (120s runs)" : "Power mode off — click for longer data/ML runs"}
            className={cn(
              "hidden h-8 items-center gap-1.5 rounded-md px-2.5 text-[12.5px] font-medium transition sm:inline-flex",
              powerMode
                ? "bg-[#3d84c6] text-white"
                : light
                  ? "bg-black/[0.04] text-[#3a4553] hover:bg-black/[0.07]"
                  : "bg-white/[0.06] text-white/75 hover:bg-white/10 hover:text-white",
            )}
          >
            <Zap className="h-3.5 w-3.5 opacity-80" />
            <span className="hidden sm:inline">Power</span>
          </button>
          <button
            type="button"
            onClick={onCreateFolder}
            disabled={locked}
            className={cn(
              "hidden h-8 items-center gap-1.5 rounded-md px-2.5 text-[12.5px] font-medium transition disabled:opacity-50 sm:inline-flex",
              light
                ? "bg-black/[0.04] text-[#3a4553] hover:bg-black/[0.07]"
                : "bg-white/[0.06] text-white/75 hover:bg-white/10 hover:text-white",
            )}
          >
            <FolderPlus className="h-3.5 w-3.5 opacity-70" />
            <span className="hidden md:inline">Create folder</span>
          </button>
          <span className="hidden sm:inline-flex">
            <ThemeToggle light={light} onToggle={toggleTheme} />
          </span>
          <button
            type="button"
            onClick={() => setTourOpen(true)}
            aria-label="How it works"
            title="How it works"
            className={cn(
              "hidden h-9 w-9 items-center justify-center rounded-md border text-[13px] font-semibold transition sm:flex",
              light
                ? "border-black/[0.1] bg-white/50 text-[#4a5a6a] hover:bg-white/80 hover:text-ink"
                : "border-white/12 bg-white/[0.04] text-white/60 hover:bg-white/10 hover:text-white",
            )}
          >
            ?
          </button>
          <CompilerMoreMenu
            light={light}
            powerMode={powerMode}
            locked={locked}
            onPower={togglePowerMode}
            onFolder={onCreateFolder}
            onTheme={toggleTheme}
            onTour={() => setTourOpen(true)}
          />
          <span className="ml-1 hidden items-center gap-1.5 sm:flex">{vizBtn}{runBtn}</span>
        </div>
      </header>

      {toast ? (
        <div className="pointer-events-none absolute left-1/2 top-16 z-50 -translate-x-1/2 rounded-full bg-[#101820]/90 px-3 py-1.5 text-[12px] font-medium text-white shadow-lg">
          {toast}
        </div>
      ) : null}
      {sharePrompt && !sharedUrl && !locked ? (
        <div
          className={cn(
            "flex shrink-0 items-center gap-2 border-b px-3 py-1.5 text-[12px] sm:px-5",
            light ? "border-[#3d84c6]/25 bg-[#e7f1fb] text-[#1e3a5f]" : "border-[#7eb6ea]/25 bg-[#1a2a3a] text-[#c5dff5]",
          )}
        >
          <span className="min-w-0 flex-1 truncate">Ran clean — share this program with a classmate?</span>
          <button
            type="button"
            disabled={sharing}
            onClick={() => {
              dismissSharePrompt();
              void onShare();
            }}
            className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#3d84c6] px-2.5 py-1 text-[12px] font-semibold text-white"
          >
            {sharing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Link2 className="h-3 w-3" />}
            Share link
          </button>
          <button
            type="button"
            aria-label="Dismiss share prompt"
            onClick={dismissSharePrompt}
            className={cn("shrink-0 rounded-lg p-1 transition", light ? "hover:bg-black/5" : "hover:bg-white/10")}
          >
            <X className="h-3.5 w-3.5 opacity-70" />
          </button>
        </div>
      ) : null}
      {sharedUrl ? (
        <div className={cn("flex shrink-0 items-center gap-2 border-b px-3 py-1.5 text-[12px] sm:px-5", light ? "border-hairline bg-white/70 text-[#3a4553]" : "border-white/10 bg-white/5 text-white/75")}>
          <span className="truncate">Share: {sharedUrl}</span>
          <button
            type="button"
            className="shrink-0 font-semibold text-[#3d84c6]"
            onClick={() => void copyText(sharedUrl).then(() => flash("Share link copied"))}
          >
            Copy
          </button>
        </div>
      ) : null}
      {locked ? (
        <div className={cn("flex shrink-0 items-center justify-between gap-2 border-b px-3 py-1.5 text-[12px] sm:px-5", light ? "border-hairline bg-[#fff7ed] text-[#9a3412]" : "border-white/10 bg-[#3b2416] text-[#fdba74]")}>
          <span>Read-only share. Fork to edit on your device.</span>
          <button
            type="button"
            className="rounded-md bg-[#3d84c6] px-2.5 py-1 text-[12px] font-semibold text-white"
            onClick={() => {
              setLocked(false);
              flash("Forked — you can edit now");
            }}
          >
            Fork
          </button>
        </div>
      ) : null}

      {rt.phase === "loading" && (
        <div className={cn("h-0.5 shrink-0", light ? "bg-hairline" : "bg-white/10")} aria-hidden>
          <div className="h-full bg-[#7eb6ea] transition-all duration-200" style={{ width: `${Math.round((rt.progress ?? 0.1) * 100)}%` }} />
        </div>
      )}

      <div
        className={cn(
          "grid shrink-0 border-b lg:hidden",
          light ? "border-hairline bg-white" : "border-white/10",
          showMobileTree ? (interactive ? "grid-cols-3" : "grid-cols-4") : interactive ? "grid-cols-2" : "grid-cols-3",
        )}
        role="tablist"
        aria-label="Compiler views"
      >
        {(
          [
            { id: "code", label: "Code" },
            { id: "files", label: "Files" },
            { id: "input", label: inputMissing ? "Input •" : "Input" },
            { id: "output", label: view === "viz" ? (tracing ? "Visualize…" : "Visualize") : awaitingInput ? "Output •" : running ? "Output…" : "Output" },
          ] as const
        )
          .filter((t) => !(interactive && t.id === "input") && !(!showMobileTree && t.id === "files"))
          .map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "relative py-2 text-[12px] font-bold transition sm:py-2.5 sm:text-[13px]",
              tab === t.id
                ? light
                  ? "text-ink"
                  : "text-white"
                : t.id === "input" && inputMissing
                  ? "text-[#c2410c]"
                  : light
                    ? "text-muted"
                    : "text-white/50",
            )}
          >
            {t.label}
            {tab === t.id && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#7eb6ea]" />}
          </button>
        ))}
      </div>

      <div ref={gridRef} className="flex min-h-0 flex-1" style={{ ["--py-split" as string]: `${split}%` }}>
        <div className={cn("min-h-0 w-full min-w-0 flex-row lg:flex lg:w-[var(--py-split)] lg:shrink-0", tab === "output" || (!interactive && tab === "input") ? "hidden" : "flex")}>
          {files.enabled && files.ready && (showTree || tab === "files") && (
            <PythonExplorer
              light={light}
              email={files.email}
              entries={files.entries}
              activePath={files.activePath}
              saving={files.saving}
              error={files.error}
              folderRequest={folderRequest}
              localHint={files.mode === "local"}
              onCollapse={() => setFilesOpen(false)}
              onOpen={(path) => {
                files.openFile(path);
                setTab("code");
              }}
              onCreate={locked ? () => "This share is read-only." : files.createEntry}
              onRemove={locked ? () => undefined : files.removeEntry}
              onRename={locked ? () => "This share is read-only." : files.renameEntry}
              onMove={locked ? () => "This share is read-only." : files.moveEntry}
              className={cn("w-full lg:w-52", tab === "files" ? "flex" : "hidden lg:flex")}
            />
          )}
          {files.enabled && files.ready && !filesOpen ? (
            <button
              type="button"
              onClick={() => setFilesOpen(true)}
              aria-label="Open explorer"
              title="Open explorer"
              className={cn(
                "hidden w-8 shrink-0 flex-col items-center gap-2 border-r py-3 lg:flex",
                light ? "border-hairline bg-white text-muted hover:text-ink" : "border-white/10 bg-[#15202c] text-white/55 hover:text-white",
              )}
            >
              <PanelLeft className="h-3.5 w-3.5" />
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] [writing-mode:vertical-rl]">Explorer</span>
            </button>
          ) : null}
          <div className={cn("min-h-0 min-w-0 flex-1 flex-col", tab === "files" ? "hidden lg:flex" : "flex")}>
          <PaneTitle className="hidden lg:flex">
            {files.activePath || "main.py"}
            <span className={cn("ml-auto normal-case tracking-normal", light ? "text-muted" : "text-white/35")}>Ctrl/⌘ + Enter to run</span>
          </PaneTitle>
          <section aria-label={files.activePath || "main.py"} className={cn("min-h-0 flex-1 overflow-hidden overscroll-contain lg:block", light ? "bg-white" : "bg-[#1c2836]", tab === "code" ? "block" : "hidden")}>
            <MonacoPyEditor
              theme={theme}
              value={code}
              onChange={onCodeChange}
              onRun={run}
              readOnly={locked}
              focusRequest={focusRequest}
              label={`Python code (${files.activePath || "main.py"})`}
              markLine={view === "viz" ? undefined : markLine}
              activeLine={activeLine}
            />
          </section>
          </div>
        </div>

        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize code and output"
          onPointerDown={onSplitDown}
          onPointerMove={onSplitMove}
          onPointerUp={onSplitUp}
          onPointerCancel={onSplitUp}
          onDoubleClick={() => {
            setSplit(DEFAULT_SPLIT);
            window.localStorage.removeItem(SPLIT_KEY);
          }}
          className={cn(
            "group relative hidden w-[5px] shrink-0 cursor-col-resize touch-none transition hover:bg-[#3d84c6]/70 lg:block",
            light ? "bg-hairline" : "bg-white/10",
          )}
        />

        <div
          className={cn(
            "min-h-0 min-w-0 flex-1 flex-col lg:flex",
            (!interactive && tab === "input") || tab === "output" ? "flex" : "hidden",
          )}
        >
          {!interactive && (
          <section
            aria-label="Input"
            className={cn(
              "shrink-0 lg:block",
              light ? "border-hairline bg-[#e7f1fb]" : "border-white/10 bg-[#121a24]",
              tab === "input" ? "flex min-h-0 flex-1 flex-col" : "hidden",
              "lg:border-b",
            )}
          >
            <button
              type="button"
              onClick={() => setInputOpen((o) => !o)}
              className={cn(
                "hidden h-9 w-full items-center gap-2 border-b px-4 text-left font-mono text-[10.5px] uppercase tracking-[0.14em] transition lg:flex",
                light ? "border-hairline text-muted hover:text-ink" : "border-white/10 text-white/50 hover:text-white",
              )}
              aria-expanded={inputOpen}
            >
              <Keyboard className="h-3.5 w-3.5" /> Input (stdin)
              {inputMissing && <span className="normal-case tracking-normal text-[#c2410c]">· your code uses input()</span>}
              <ChevronDown className={cn("ml-auto h-3.5 w-3.5 transition", inputOpen && "rotate-180")} />
            </button>
            <div className={cn("min-h-0 flex-1 flex-col px-4 pb-3 pt-3", inputOpen ? "flex" : "flex lg:hidden")}>
              <p className={cn("mb-2 text-[12.5px] leading-snug", light ? "text-muted" : "text-white/55")}>
                Each line is one answer for <code className="text-[#c2410c]">input()</code>, in order.
              </p>
              <textarea
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                aria-label="Program input, one line per input() call"
                placeholder={"Aarav\n12"}
                className={cn(
                  "min-h-[96px] w-full flex-1 resize-none rounded-none border px-3 py-2 font-mono text-[16px] leading-[1.6] outline-none sm:text-[13px] lg:h-[110px] lg:flex-none",
                  light
                    ? "border-hairline bg-white text-ink placeholder:text-muted/50 focus:border-ink/30"
                    : "border-white/15 bg-[#121a24] text-white placeholder:text-white/25 focus:border-white/40",
                )}
              />
            </div>
          </section>
          )}

        <section
          aria-label={view === "viz" ? "Visualize" : "Output"}
          className={cn("min-h-0 min-w-0 flex-1 flex-col lg:flex", light ? "bg-[#e7f1fb]" : "bg-[#121a24]", tab === "output" ? "flex" : "hidden")}
        >
          <PaneTitle>
            {view === "viz" ? "Visualize" : "Output"}
            {view === "viz" ? (
              <button
                type="button"
                onClick={() => setView("output")}
                className={cn("ml-auto normal-case tracking-normal", light ? "text-muted hover:text-ink" : "text-white/45 hover:text-white")}
              >
                Output
              </button>
            ) : (
              <>
                <RunStatus running={running} result={result} />
                <button
                  type="button"
                  onClick={clearOutput}
                  disabled={running || (!chunks.length && !result)}
                  className={cn(
                    "ml-auto inline-flex items-center gap-1 px-1.5 py-0.5 normal-case tracking-normal transition disabled:invisible",
                    light ? "text-muted hover:text-ink" : "text-white/45 hover:text-white",
                  )}
                >
                  <Eraser className="h-3 w-3" /> Clear
                </button>
              </>
            )}
          </PaneTitle>
          {view === "viz" ? (
            <div className="min-h-0 flex-1">
              {tracing ? (
                <div
                  className="flex h-full min-h-0 flex-col"
                  onClick={() => {
                    if (awaitingInput && !window.getSelection()?.toString()) {
                      document.querySelector<HTMLInputElement>("[data-py-stdin]")?.focus();
                    }
                  }}
                >
                  <div className="min-h-0 flex-1 overflow-auto px-4 py-3 font-mono text-[13.5px] leading-[1.65]">
                    {vizChunks.length > 0 || awaitingInput ? (
                      <OutputChunksView chunks={vizChunks} awaitingInput={awaitingInput} onSubmitInput={submitInput} />
                    ) : (
                      <p className={cn("flex items-center gap-2 text-[13px]", light ? "text-muted" : "text-white/55")}>
                        <Loader2 className="h-4 w-4 animate-spin" /> Stepping through your code…
                      </p>
                    )}
                  </div>
                  {awaitingInput && (
                    <p className={cn("shrink-0 px-4 pb-3 text-[12.5px]", light ? "text-muted" : "text-white/50")}>
                      Type the answer for <code className="text-[#c2410c]">input()</code> and press Enter.
                    </p>
                  )}
                </div>
              ) : traceError ? (
                <p className="p-4 text-[13px] text-[#c2410c]">{traceError}</p>
              ) : trace ? (
                <ExecutionView
                  light={light}
                  code={traceCode}
                  steps={trace}
                  stale={code !== traceCode || (!interactive && stdin !== traceStdin)}
                  onLine={setVizLine}
                />
              ) : null}
            </div>
          ) : (
          <div
            ref={outputRef}
            role="log"
            aria-live="polite"
            aria-label="Program output"
            data-py-console
            onClick={() => {
              if (awaitingInput && !window.getSelection()?.toString()) {
                outputRef.current?.querySelector<HTMLInputElement>("[data-py-stdin]")?.focus();
              }
            }}
            className="min-h-0 flex-1 overflow-auto overscroll-contain px-4 pb-6 pt-2 font-mono text-[13.5px] leading-[1.65]"
          >
            <Console
              chunks={chunks}
              result={result}
              running={running}
              interactive={interactive}
              awaitingInput={awaitingInput}
              onSubmitInput={submitInput}
              onGoToLine={(l) => {
                setMarkLine(l);
                setTab("code");
              }}
            />
            {awaitingInput && (
              <p className={cn("mt-2 font-sans text-[12.5px]", light ? "text-muted" : "text-white/50")}>
                Type the answer and press Enter.
              </p>
            )}
          </div>
          )}
        </section>
        </div>
      </div>

      {tourOpen && (
        <CompilerTour
          light={light}
          onClose={() => setTourOpen(false)}
          onPreview={onPreviewDemo}
          onTryPlot={() => {
            const plot = getCompilerTemplate("plot");
            if (plot) applyTemplate(plot);
          }}
        />
      )}
      {authOpen && (
        <CompilerAuthDialog
          onClose={() => setAuthOpen(false)}
          onDone={() => {
            setAuthOpen(false);
            setFilesOpen(true);
            if (afterAuth.current === "demo") {
              afterAuth.current = null;
              setDemoQueued(true);
            } else {
              setFolderRequest((n) => n + 1);
            }
          }}
        />
      )}
      {loginOpen && (
        <CompilerLoginDialog
          light={light}
          onClose={closeLogin}
          onBeforeSignIn={(account) => {
            if (account.role !== "parent" && account.role !== "faculty") return;
            if (initialShare) setKeepLocal(true);
            else files.carryOver(code);
          }}
          onSignedIn={() => {
            setTab("code");
            closeLogin();
            flash("You’re logged in");
          }}
        />
      )}
      <CompilerPromo />
      <div className={cn("shrink-0 border-t px-2 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] sm:hidden", light ? "border-hairline bg-white" : "border-white/10 bg-[#1c2836]")}>
        <div className="flex items-center gap-1.5">
          <p className={cn("min-w-0 flex-1 truncate font-mono text-[10px]", light ? "text-muted" : "text-white/45")}>Runs on your device · free</p>
          {vizBtn}
          {runBtn}
        </div>
      </div>
    </div>
    </CompilerLightContext.Provider>
  );
}

function PaneTitle({ children, className }: { children: ReactNode; className?: string }) {
  const light = useCompilerLight();
  return (
    <div
      className={cn(
        "flex h-9 shrink-0 items-center gap-2 border-b px-4 font-mono text-[10.5px] uppercase tracking-[0.14em]",
        light ? "border-hairline bg-[#e7f1fb] text-muted" : "border-white/10 bg-[#15202c] text-white/50",
        className,
      )}
    >
      {children}
    </div>
  );
}

function CompilerMoreMenu({
  light,
  powerMode,
  locked,
  onPower,
  onFolder,
  onTheme,
  onTour,
}: {
  light: boolean;
  powerMode: boolean;
  locked: boolean;
  onPower: () => void;
  onFolder: () => void;
  onTheme: () => void;
  onTour: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const item = cn(
    "flex w-full items-center gap-2 px-3 py-2 text-left text-[12.5px] font-medium transition disabled:opacity-40",
    light ? "hover:bg-[#e7f1fb]" : "hover:bg-white/8",
  );

  return (
    <div ref={ref} className="relative sm:hidden">
      <button
        type="button"
        aria-label="More compiler actions"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-md transition",
          light ? "bg-black/[0.04] text-[#3a4553] hover:bg-black/[0.07]" : "bg-white/[0.06] text-white/75 hover:bg-white/10 hover:text-white",
          open && (light ? "bg-black/[0.08]" : "bg-white/12 text-white"),
        )}
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {open ? (
        <div
          className={cn(
            "absolute right-0 top-[calc(100%+6px)] z-[120] min-w-[180px] overflow-hidden rounded-lg border py-1 shadow-lg",
            light ? "border-hairline bg-white text-ink" : "border-white/10 bg-[#15202c] text-white",
          )}
        >
          <button type="button" className={item} onClick={() => { onPower(); setOpen(false); }}>
            <Zap className="h-3.5 w-3.5 opacity-70" />
            {powerMode ? "Power mode on" : "Power mode"}
          </button>
          <button type="button" className={item} disabled={locked} onClick={() => { onFolder(); setOpen(false); }}>
            <FolderPlus className="h-3.5 w-3.5 opacity-70" />
            Create folder
          </button>
          <button type="button" className={item} onClick={() => { onTheme(); setOpen(false); }}>
            {light ? <Moon className="h-3.5 w-3.5 opacity-70" /> : <Sun className="h-3.5 w-3.5 opacity-70" />}
            {light ? "Dark mode" : "Light mode"}
          </button>
          <button type="button" className={item} onClick={() => { onTour(); setOpen(false); }}>
            How it works
          </button>
        </div>
      ) : null}
    </div>
  );
}

function ThemeToggle({ light, onToggle }: { light: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      role="switch"
      aria-checked={!light}
      aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
      title={light ? "Dark mode" : "Light mode"}
      className={cn(
        "relative inline-flex h-9 w-[56px] shrink-0 items-center rounded-full p-1 transition",
        light ? "bg-black/[0.06]" : "bg-white/10",
      )}
    >
      <span
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded-full shadow-sm transition-transform duration-200 ease-out",
          light ? "translate-x-0 bg-white text-[#c9a227]" : "translate-x-[20px] bg-[#1c2836] text-[#9ec9ec]",
        )}
        aria-hidden
      >
        {light ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
      </span>
    </button>
  );
}

function RuntimeLabel() {
  const rt = usePythonRuntime();
  const light = useCompilerLight();
  let text: string;
  let tone = light ? "text-muted" : "text-white/45";
  if (rt.phase === "loading") {
    text = `${rt.detail ?? "Loading Python"}${rt.progress !== null && rt.progress < 1 ? ` · ${Math.round(rt.progress * 100)}%` : "…"}`;
    tone = "text-[#c2410c]";
  } else if (rt.phase === "error") {
    text = rt.error ?? "Python failed to load";
    tone = "text-[#c2410c]";
  } else if (rt.pythonVersion) {
    text = `Python ${rt.pythonVersion} · runs in your browser${rt.phase === "running" && rt.detail ? ` · ${rt.detail}` : ""}`;
  } else {
    text = "Python 3 · runs in your browser";
  }
  return (
    <p className={cn("truncate font-mono text-[11px]", tone)}>
      {rt.phase === "ready" && <span className="mr-1.5 inline-block h-1.5 w-1.5 translate-y-[-1px] bg-[#7eb6ea]" aria-hidden />}
      {text}
      {rt.phase === "error" && (
        <button type="button" onClick={() => void getPythonEngine().retry().catch(() => undefined)} className="ml-2 underline underline-offset-2">
          Retry
        </button>
      )}
    </p>
  );
}

function RunStatus({ running, result }: { running: boolean; result: RunResult | null }) {
  const light = useCompilerLight();
  if (running) {
    return (
      <span className={cn("inline-flex items-center gap-1 normal-case tracking-normal", light ? "text-muted" : "text-white/55")}>
        <Loader2 className="h-3 w-3 animate-spin" /> running
      </span>
    );
  }
  if (!result) return null;
  const map: Record<RunResult["status"], [string, string]> = {
    ok: [`finished in ${formatMs(result.durationMs)}`, light ? "text-[#1e5a94]" : "text-[#7eb6ea]"],
    error: [result.error?.type ?? "error", "text-[#c2410c]"],
    timeout: ["timed out", "text-[#c2410c]"],
    stopped: ["stopped", light ? "text-muted" : "text-white/55"],
    "load-failed": ["couldn't load Python", "text-[#c2410c]"],
  };
  const [label, tone] = map[result.status];
  return <span className={cn("normal-case tracking-normal", tone)}>· {label}</span>;
}

function formatMs(ms: number): string {
  return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(2)} s`;
}

/** Inline answer box for input(): sits right after the prompt, Enter sends the line, Ctrl+D sends end of input. */
function ConsoleInput({ onSubmit }: { onSubmit: (line: string | null) => void }) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: "nearest" });
  }, []);

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "d" && e.ctrlKey && !value) {
      e.preventDefault();
      onSubmit(null);
    }
  }

  const light = useCompilerLight();
  return (
    <form
      className="inline"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(value);
      }}
    >
    <input
      ref={ref}
      data-py-stdin
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={onKeyDown}
      enterKeyHint="send"
      spellCheck={false}
      autoCapitalize="off"
      autoCorrect="off"
      autoComplete="off"
      aria-label="Type your input and press Enter"
      style={{ width: `${Math.max(value.length + 2, 3)}ch` }}
      className={cn(
        "inline max-w-full border-b bg-transparent p-0 font-mono text-[16px] outline-none sm:text-[13.5px]",
        light
          ? "border-[#1e5a94]/50 text-[#1e5a94] caret-[#1e5a94] focus:border-[#1e5a94]"
          : "border-[#7eb6ea]/50 text-[#7eb6ea] caret-[#7eb6ea] focus:border-[#7eb6ea]",
      )}
    />
    </form>
  );
}

function Console({
  chunks,
  result,
  running,
  interactive,
  awaitingInput,
  onSubmitInput,
  onGoToLine,
}: {
  chunks: OutputChunk[];
  result: RunResult | null;
  running: boolean;
  interactive: boolean;
  awaitingInput: boolean;
  onSubmitInput: (line: string | null) => void;
  onGoToLine: (line: number) => void;
}) {
  const light = useCompilerLight();
  if (!chunks.length && !result && !awaitingInput) {
    return (
      <p className={cn("pt-1", light ? "text-muted" : "text-white/30")}>
        {running
          ? ""
          : interactive
            ? "Press Run for output and plots. Try Examples → Matplotlib plot."
            : "Press Run for output and plots. Try Examples → Matplotlib plot. Put input() answers in Input, one per line."}
      </p>
    );
  }
  const e = result?.error;
  const hasVisible = chunks.some((c) => c.stream === "figure" || Boolean(c.text));
  return (
    <>
      {(chunks.length > 0 || awaitingInput) && (
        <OutputChunksView chunks={chunks} awaitingInput={awaitingInput} onSubmitInput={onSubmitInput} />
      )}
      {result?.ok && !hasVisible && !awaitingInput && (
        <p className={light ? "text-muted" : "text-white/40"}>(no output)</p>
      )}
      {result?.truncated && (
        <p className="mt-2 text-[#c2410c]">Output stopped after the character limit — turn on Power for larger dumps.</p>
      )}
      {e && result?.status !== "stopped" && (
        <div className={cn("mt-3 border-l-2 border-[#c2410c] px-3 py-2.5 font-sans", light ? "bg-[#c2410c]/[0.06]" : "bg-[#ff9b8a]/[0.07]")}>
          <p className="font-mono text-[13px] font-semibold text-[#c2410c]">
            {e.type === "TimeoutError" || e.type === "LoadError" || e.type === "RuntimeError" ? e.message : `${e.type}: ${e.message}`}
          </p>
          {e.line && (
            <button
              type="button"
              onClick={() => onGoToLine(e.line!)}
              className={cn("mt-1 font-mono text-[12px] underline underline-offset-2", light ? "text-ink/70 hover:text-ink" : "text-white/70 hover:text-white")}
            >
              Line {e.line} in main.py
            </button>
          )}
          {e.hint && <p className={cn("mt-1.5 text-[13px] leading-snug", light ? "text-ink/70" : "text-white/70")}>{e.hint}</p>}
          {e.traceback && e.traceback.includes("\n") && (
            <details className="mt-2">
              <summary className={cn("cursor-pointer font-mono text-[11.5px]", light ? "text-muted hover:text-ink" : "text-white/45 hover:text-white/70")}>
                Full traceback
              </summary>
              <pre className={cn("mt-1.5 overflow-x-auto whitespace-pre font-mono text-[12px] leading-[1.6]", light ? "text-ink/70" : "text-white/60")}>{e.traceback}</pre>
            </details>
          )}
        </div>
      )}
      {result?.status === "stopped" && <p className={cn("mt-2", light ? "text-muted" : "text-white/45")}>Program stopped.</p>}
    </>
  );
}
