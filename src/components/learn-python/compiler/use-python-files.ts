"use client";

import { DEFAULT_TEMPLATE } from "@/components/learn-python/compiler/templates";
import { ApiError, pythonFilesApi, type PythonWorkspaceEntry } from "@/lib/api";
import { useCallback, useEffect, useRef, useState } from "react";

const NAME = /^[A-Za-z_][A-Za-z0-9._-]{0,48}$/;
const LOCAL_KEY = "mentr:pycompiler:files:v1";

export type PythonFileEntry = PythonWorkspaceEntry;
export type PythonFilesMode = "off" | "local" | "cloud";

function parentOf(path: string) {
  const i = path.lastIndexOf("/");
  return i === -1 ? "" : path.slice(0, i);
}

function baseName(path: string) {
  const i = path.lastIndexOf("/");
  return i === -1 ? path : path.slice(i + 1);
}

export const DEMO_MAIN = `from greetings.hello import hello
from maths.score import average

name = "Aarav"
marks = [18, 20, 16]
print(hello(name))
print("Average", average(marks))
`;

const DEMO_FILES: PythonFileEntry[] = [
  { path: "greetings", kind: "folder", content: "" },
  { path: "greetings/__init__.py", kind: "file", content: "" },
  {
    path: "greetings/hello.py",
    kind: "file",
    content: `def hello(name):
    return f"Hello, {name}"
`,
  },
  { path: "maths", kind: "folder", content: "" },
  { path: "maths/__init__.py", kind: "file", content: "" },
  {
    path: "maths/score.py",
    kind: "file",
    content: `def average(marks):
    return sum(marks) / len(marks)
`,
  },
];

export function workspacePath(parent: string, name: string) {
  return `${parent}/${name}`
    .replace(/\\/g, "/")
    .split("/")
    .map((part) => part.trim())
    .filter(Boolean)
    .join("/");
}

function readLocal(): { entries: PythonFileEntry[]; activePath: string } {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (!raw) return { entries: [], activePath: "" };
    const parsed = JSON.parse(raw) as { entries?: PythonFileEntry[]; activePath?: string };
    if (!Array.isArray(parsed.entries)) return { entries: [], activePath: "" };
    return { entries: parsed.entries, activePath: parsed.activePath || "" };
  } catch {
    return { entries: [], activePath: "" };
  }
}

function writeLocal(entries: PythonFileEntry[], activePath: string) {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify({ entries, activePath }));
  } catch {
    // Storage full or blocked.
  }
}

type WorkspaceFiles = { entries: PythonFileEntry[]; activePath: string };

// Same caps as server/services/python-workspace.ts.
const MAX_ENTRIES = 80;
const MAX_FILE_CHARS = 80_000;
const MAX_TOTAL_CHARS = 400_000;
const MAX_DEPTH = 6;

function freePath(taken: Set<string>, path: string) {
  const parent = parentOf(path);
  const name = baseName(path);
  const dot = name.lastIndexOf(".");
  const stem = (dot > 0 ? name.slice(0, dot) : name).slice(0, 36);
  const ext = dot > 0 ? name.slice(dot) : "";
  for (let n = 2; ; n += 1) {
    const next = `${parent ? `${parent}/` : ""}${stem}_${n}${ext}`;
    if (!taken.has(next)) return next;
  }
}

/**
 * Adds the files written before login to the account's saved files.
 * Saved work is never overwritten. Returns null when the result would not fit.
 */
function mergeGuestFiles(saved: PythonFileEntry[], guest: WorkspaceFiles): WorkspaceFiles | null {
  const savedByPath = new Map(saved.map((entry) => [entry.path, entry]));
  const guestFiles = guest.entries.filter((entry) => entry.kind === "file");
  const replaceable = (entry: PythonFileEntry) =>
    entry.kind === "file" && (!entry.content.trim() || entry.content.trim() === DEFAULT_TEMPLATE.code.trim());

  const clashes = guest.entries.some((entry) => {
    const existing = savedByPath.get(entry.path);
    if (!existing) return false;
    if (existing.kind !== entry.kind) return true;
    return entry.kind === "file" && existing.content !== entry.content && !replaceable(existing);
  });

  let incoming = guest.entries;
  let activePath = guest.activePath;
  if (clashes) {
    const taken = new Set(saved.map((entry) => entry.path.split("/")[0]));
    if (guest.entries.length === 1 && guestFiles.length === 1) {
      activePath = freePath(taken, guestFiles[0].path);
      incoming = [{ ...guestFiles[0], path: activePath }];
    } else {
      // Keep a multi-file project together so its imports still resolve.
      const folder = taken.has("my_code") ? freePath(taken, "my_code") : "my_code";
      incoming = [
        { path: folder, kind: "folder", content: "" },
        ...guest.entries.map((entry) => ({ ...entry, path: `${folder}/${entry.path}` })),
      ];
      activePath = `${folder}/${guest.activePath}`;
    }
  }

  const merged = new Map(savedByPath);
  for (const entry of incoming) merged.set(entry.path, entry);
  const entries = [...merged.values()];
  const total = entries.reduce((sum, entry) => sum + entry.content.length, 0);
  const fits =
    entries.length <= MAX_ENTRIES &&
    total <= MAX_TOTAL_CHARS &&
    incoming.every(
      (entry) =>
        entry.content.length <= MAX_FILE_CHARS &&
        entry.path.split("/").length <= MAX_DEPTH &&
        entry.path.split("/").every((part) => NAME.test(part)),
    );
  return fits ? { entries, activePath } : null;
}

export function usePythonFiles(mode: PythonFilesMode) {
  const enabled = mode !== "off";
  const [entries, setEntries] = useState<PythonFileEntry[]>([]);
  const [activePath, setActivePath] = useState("");
  const [email, setEmail] = useState("");
  const [ready, setReady] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const saveTimer = useRef<number | null>(null);
  const generation = useRef(0);
  const pending = useRef<{ entries: PythonFileEntry[]; active: string } | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const [loadedMode, setLoadedMode] = useState<PythonFilesMode | null>(null);
  const carried = useRef<WorkspaceFiles | null>(null);
  const keptLocal = useRef(false);
  const [isKeptLocal, setIsKeptLocal] = useState(false);
  const latest = useRef<WorkspaceFiles>({ entries: [], activePath: "" });
  useEffect(() => {
    latest.current = { entries, activePath };
  }, [entries, activePath]);

  const flush = useCallback(() => {
    const payload = pending.current;
    if (!payload) return;
    pending.current = null;
    if (saveTimer.current) window.clearTimeout(saveTimer.current);

    if (modeRef.current === "local" || keptLocal.current) {
      writeLocal(payload.entries, payload.active);
      setSaving(false);
      setError(null);
      return;
    }
    if (modeRef.current !== "cloud") return;

    setSaving(true);
    const gen = generation.current;
    void pythonFilesApi
      .save({ entries: payload.entries, activePath: payload.active })
      .then((saved) => {
        if (generation.current !== gen) return;
        setEmail(saved.email);
        setError(null);
      })
      .catch((err: unknown) => {
        if (generation.current !== gen) return;
        setError(err instanceof ApiError ? err.message : "Could not save your files.");
      })
      .finally(() => {
        if (generation.current === gen) setSaving(false);
      });
  }, []);

  const persist = useCallback(
    (nextEntries: PythonFileEntry[], nextActive: string) => {
      pending.current = { entries: nextEntries, active: nextActive };
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
      if (modeRef.current === "local" || keptLocal.current) {
        writeLocal(nextEntries, nextActive);
        return;
      }
      saveTimer.current = window.setTimeout(flush, 450);
    },
    [flush],
  );

  useEffect(() => {
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [flush]);

  useEffect(() => {
    if (mode === "off") {
      setReady(false);
      setShowSetup(false);
      setEntries([]);
      setActivePath("");
      return;
    }
    const gen = ++generation.current;
    setReady(false);
    keptLocal.current = false;
    setIsKeptLocal(false);

    if (mode === "local") {
      const local = readLocal();
      if (generation.current !== gen) return;
      setEmail("");
      setEntries(local.entries);
      setActivePath(local.activePath);
      setShowSetup(local.entries.length === 0);
      setError(null);
      setLoadedMode("local");
      setReady(true);
      return;
    }

    const stayLocal = (guest: WorkspaceFiles) => {
      keptLocal.current = true;
      setIsKeptLocal(true);
      writeLocal(guest.entries, guest.activePath);
      setEntries(guest.entries);
      setActivePath(guest.activePath);
      setShowSetup(false);
      setError(null);
      setLoadedMode("cloud");
      setReady(true);
    };

    void pythonFilesApi
      .get()
      .then((data) => {
        if (generation.current !== gen) return;
        setEmail(data.email);
        const guest = carried.current;
        if (guest) {
          carried.current = null;
          pending.current = null;
          const merged = mergeGuestFiles(data.entries, guest);
          if (!merged) {
            stayLocal(guest);
            return;
          }
          setEntries(merged.entries);
          setActivePath(merged.activePath);
          setShowSetup(false);
          setError(null);
          setLoadedMode("cloud");
          setReady(true);
          pending.current = { entries: merged.entries, active: merged.activePath };
          flush();
          return;
        }
        setLoadedMode("cloud");
        if (pending.current) {
          setReady(true);
          return;
        }
        setEntries(data.entries);
        setActivePath(data.activePath);
        setShowSetup(data.entries.length === 0);
        setError(null);
        setReady(true);
      })
      .catch((err: unknown) => {
        if (generation.current !== gen) return;
        if (carried.current) {
          stayLocal(carried.current);
          carried.current = null;
          pending.current = null;
          return;
        }
        setLoadedMode("cloud");
        setError(err instanceof ApiError ? err.message : "Could not open your files.");
        setReady(true);
      });
  }, [mode, flush]);

  /** Call just before login so the code on screen moves into the account. */
  const carryOver = useCallback((code: string) => {
    const { entries: current, activePath: active } = latest.current;
    const hasActive = current.some((entry) => entry.kind === "file" && entry.path === active);
    const taken = new Set(current.map((entry) => entry.path));
    const path = hasActive ? active : taken.has("main.py") ? freePath(taken, "main.py") : "main.py";
    const next = hasActive
      ? current.map((entry) => (entry.path === path ? { ...entry, content: code } : entry))
      : [...current, { path, kind: "file" as const, content: code }];
    carried.current = { entries: next, activePath: path };
    pending.current = null;
    writeLocal(next, path);
  }, []);

  const commit = useCallback(
    (nextEntries: PythonFileEntry[], nextActive: string) => {
      setEntries(nextEntries);
      setActivePath(nextActive);
      setShowSetup(false);
      persist(nextEntries, nextActive);
    },
    [persist],
  );

  const updateActive = useCallback(
    (content: string) => {
      if (!ready || !activePath) return;
      setEntries((prev) => {
        const next = prev.map((entry) =>
          entry.path === activePath && entry.kind === "file" ? { ...entry, content } : entry,
        );
        persist(next, activePath);
        return next;
      });
    },
    [activePath, persist, ready],
  );

  const openFile = useCallback(
    (path: string) => {
      if (!entries.some((entry) => entry.kind === "file" && entry.path === path)) return;
      setActivePath(path);
      persist(entries, path);
    },
    [entries, persist],
  );

  const createEntry = useCallback(
    (parent: string, name: string, kind: "file" | "folder", content = "") => {
      const parts = workspacePath(parent, name).split("/").filter(Boolean);
      if (parts.length === 0 || parts.some((part) => !NAME.test(part))) {
        return "Use letters, numbers, dots or dashes.";
      }
      if (parts.length > 6) return "That folder is nested too deep.";
      const path = parts.join("/");
      if (entries.some((entry) => entry.path === path)) return "That name is already used.";
      const next = [...entries];
      for (let i = 1; i < parts.length; i += 1) {
        const folder = parts.slice(0, i).join("/");
        const existing = next.find((entry) => entry.path === folder);
        if (existing?.kind === "file") return "A file and a folder cannot share a name.";
        if (!existing) next.push({ path: folder, kind: "folder", content: "" });
      }
      const leaf = next.find((entry) => entry.path === path);
      if (leaf) return "That name is already used.";
      next.push({ path, kind, content: kind === "file" ? content : "" });
      commit(next, kind === "file" ? path : activePath);
      return null;
    },
    [activePath, commit, entries],
  );

  const removeEntry = useCallback(
    (path: string) => {
      const next = entries.filter((entry) => entry.path !== path && !entry.path.startsWith(`${path}/`));
      const stillThere = next.some((entry) => entry.kind === "file" && entry.path === activePath);
      const nextActive = stillThere ? activePath : (next.find((entry) => entry.kind === "file")?.path ?? "");
      commit(next, nextActive);
    },
    [activePath, commit, entries],
  );

  const renameEntry = useCallback(
    (path: string, nextName: string) => {
      const name = nextName.trim();
      if (!NAME.test(name)) return "Use letters, numbers, dots or dashes.";
      const parent = parentOf(path);
      const nextPath = workspacePath(parent, name);
      if (nextPath === path) return null;
      if (entries.some((entry) => entry.path === nextPath || entry.path.startsWith(`${nextPath}/`))) {
        return "That name is already used.";
      }
      const source = entries.find((entry) => entry.path === path);
      if (!source) return "File not found.";

      const next = entries.map((entry) => {
        if (entry.path === path) return { ...entry, path: nextPath };
        if (entry.path.startsWith(`${path}/`)) {
          return { ...entry, path: `${nextPath}${entry.path.slice(path.length)}` };
        }
        return entry;
      });
      const nextActive =
        activePath === path
          ? nextPath
          : activePath.startsWith(`${path}/`)
            ? `${nextPath}${activePath.slice(path.length)}`
            : activePath;
      commit(next, nextActive);
      return null;
    },
    [activePath, commit, entries],
  );

  const moveToFolder = useCallback(
    (path: string, newParentRaw: string) => {
      const newParent = newParentRaw
        .replace(/\\/g, "/")
        .split("/")
        .map((part) => part.trim())
        .filter(Boolean)
        .join("/");
      if (newParent === path || newParent.startsWith(`${path}/`)) return "Cannot move a folder into itself.";
      if (parentOf(path) === newParent) return null;
      if (newParent) {
        const parentEntry = entries.find((entry) => entry.path === newParent);
        if (parentEntry && parentEntry.kind !== "folder") return "Destination must be a folder.";
        const parts = newParent.split("/");
        if (parts.some((part) => !NAME.test(part))) return "Use a simple destination folder.";
      }
      const leaf = baseName(path);
      const nextPath = newParent ? `${newParent}/${leaf}` : leaf;
      if (entries.some((entry) => entry.path === nextPath || entry.path.startsWith(`${nextPath}/`))) {
        return "That name is already used in the destination.";
      }
      const next = [...entries];
      if (newParent) {
        const parts = newParent.split("/");
        for (let i = 1; i <= parts.length; i += 1) {
          const folder = parts.slice(0, i).join("/");
          if (!next.some((entry) => entry.path === folder)) next.push({ path: folder, kind: "folder", content: "" });
        }
      }
      const remapped = next.map((entry) => {
        if (entry.path === path) return { ...entry, path: nextPath };
        if (entry.path.startsWith(`${path}/`)) return { ...entry, path: `${nextPath}${entry.path.slice(path.length)}` };
        return entry;
      });
      const nextActive =
        activePath === path
          ? nextPath
          : activePath.startsWith(`${path}/`)
            ? `${nextPath}${activePath.slice(path.length)}`
            : activePath;
      commit(remapped, nextActive);
      return null;
    },
    [activePath, commit, entries],
  );

  const replaceWorkspace = useCallback(
    (nextEntries: PythonFileEntry[], nextActive: string) => {
      commit(nextEntries, nextActive);
    },
    [commit],
  );

  const ensureFile = useCallback(
    (path: string, content: string) => {
      const parts = path.split("/").filter(Boolean);
      if (parts.length === 0 || parts.some((part) => !NAME.test(part))) return "Use a simple file name.";
      const next = [...entries];
      for (let i = 1; i < parts.length; i += 1) {
        const folder = parts.slice(0, i).join("/");
        if (!next.some((entry) => entry.path === folder)) next.push({ path: folder, kind: "folder", content: "" });
      }
      const existing = next.find((entry) => entry.path === path);
      if (existing?.kind === "folder") return "A folder already uses that name.";
      if (existing) existing.content = content;
      else next.push({ path, kind: "file", content });
      commit(next, path);
      return null;
    },
    [commit, entries],
  );

  const seedDemo = useCallback(() => {
    const next = entries.map((entry) => ({ ...entry }));
    // Always restore the demo package tree (handles rename/move leftovers).
    for (const entry of DEMO_FILES) {
      const existing = next.find((item) => item.path === entry.path);
      if (!existing) next.push({ ...entry });
      else if (entry.kind === "file") existing.content = entry.content;
    }
    const main = next.find((entry) => entry.path === "main.py" && entry.kind === "file");
    const mainTaken = Boolean(main && main.content.trim() && main.content !== DEMO_MAIN);
    const mainPath = mainTaken ? "preview_main.py" : "main.py";
    const slot = next.find((entry) => entry.path === mainPath && entry.kind === "file");
    if (!slot) next.push({ path: mainPath, kind: "file", content: DEMO_MAIN });
    else slot.content = DEMO_MAIN;
    commit(next, mainPath);
  }, [commit, entries]);

  const startWorkspace = useCallback(
    (folder: string, file: string, content: string) => {
      const fileName = (file.trim() || "main.py").replace(/\\/g, "/").split("/").pop() ?? "main.py";
      if (!NAME.test(fileName)) return "Use a simple file name, like main.py.";
      const folderName = folder.trim();
      const next: PythonFileEntry[] = [];
      let filePath = fileName;
      if (folderName) {
        if (!NAME.test(folderName)) return "Use a simple folder name, like week-1.";
        next.push({ path: folderName, kind: "folder", content: "" });
        filePath = `${folderName}/${fileName}`;
      }
      next.push({ path: filePath, kind: "file", content });
      commit(next, filePath);
      return null;
    },
    [commit],
  );

  return {
    enabled,
    mode: isKeptLocal ? ("local" as const) : mode,
    // False from the first render after a mode switch, before the load effect runs.
    ready: ready && loadedMode === mode,
    carryOver,
    email,
    entries,
    activePath,
    showSetup,
    error,
    saving,
    updateActive,
    openFile,
    createEntry,
    seedDemo,
    removeEntry,
    renameEntry,
    moveEntry: moveToFolder,
    replaceWorkspace,
    ensureFile,
    startWorkspace,
    parentOf,
  };
}
