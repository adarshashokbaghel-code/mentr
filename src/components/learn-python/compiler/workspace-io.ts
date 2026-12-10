import type { PythonFileEntry } from "@/components/learn-python/compiler/use-python-files";
import JSZip from "jszip";

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Defer revoke — some browsers cancel the download if the URL dies immediately.
  window.setTimeout(() => URL.revokeObjectURL(url), 2_000);
}

export function downloadTextFile(filename: string, text: string) {
  triggerDownload(new Blob([text], { type: "text/x-python;charset=utf-8" }), filename);
}

export async function downloadWorkspaceZip(entries: PythonFileEntry[], zipName = "python-workspace.zip") {
  const zip = new JSZip();
  const files = entries.filter((e) => e.kind === "file");
  if (files.length === 0) {
    zip.file("main.py", "# empty workspace\n");
  } else {
    for (const file of files) zip.file(file.path, file.content ?? "");
    for (const folder of entries.filter((e) => e.kind === "folder")) {
      if (!files.some((f) => f.path.startsWith(`${folder.path}/`))) zip.folder(folder.path);
    }
  }
  const blob = await zip.generateAsync({ type: "blob" });
  triggerDownload(blob, zipName);
}

function copyWithExecCommand(text: string) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.left = "-9999px";
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
}

export async function copyText(text: string) {
  // Prefer the sync path first so menu clicks keep their user-gesture
  // (awaiting clipboard.writeText can lose it and make execCommand fail).
  if (copyWithExecCommand(text)) return;
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  throw new Error("Could not copy to clipboard");
}

function pickFile(accept: string): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.style.display = "none";
    let settled = false;
    const finish = (file: File | null) => {
      if (settled) return;
      settled = true;
      window.removeEventListener("focus", onFocus);
      input.remove();
      resolve(file);
    };
    const onFocus = () => {
      // Cancel / dismiss often leaves files empty; give the dialog a beat to settle.
      window.setTimeout(() => {
        if (!settled && !input.files?.length) finish(null);
      }, 400);
    };
    input.addEventListener("change", () => finish(input.files?.[0] ?? null));
    input.addEventListener("cancel", () => finish(null));
    document.body.appendChild(input);
    window.addEventListener("focus", onFocus);
    input.click();
  });
}

export async function pickPythonFile(): Promise<{ name: string; content: string } | null> {
  const file = await pickFile(".py,text/x-python,text/plain");
  if (!file) return null;
  const content = await file.text();
  return { name: file.name.replace(/\\/g, "/").split("/").pop() || "main.py", content };
}

const DATA_MAX_CHARS = 1_500_000;

/** CSV / TSV / JSON / text for the compiler data/ folder (mounted into Pyodide FS). */
export async function pickDataFile(): Promise<{ name: string; content: string } | null> {
  const file = await pickFile(".csv,.tsv,.json,.txt,text/csv,application/json,text/plain,text/tab-separated-values");
  if (!file) return null;
  const rawName = file.name.replace(/\\/g, "/").split("/").pop() || "data.csv";
  const safe = rawName.replace(/[^A-Za-z0-9._-]/g, "_");
  if (!/^[A-Za-z_][A-Za-z0-9._-]{0,48}$/.test(safe)) return null;
  if (file.size > DATA_MAX_CHARS) {
    throw new Error("Data file is too large (max about 1.5 MB).");
  }
  const content = await file.text();
  return { name: safe, content: content.slice(0, DATA_MAX_CHARS) };
}

export function pickZipFile(): Promise<File | null> {
  return pickFile(".zip,application/zip");
}

const NAME = /^[A-Za-z_][A-Za-z0-9._-]{0,48}$/;

export async function entriesFromZip(file: File): Promise<{ entries: PythonFileEntry[]; activePath: string } | { error: string }> {
  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(file);
  } catch {
    return { error: "That zip could not be opened." };
  }

  const entries: PythonFileEntry[] = [];
  const paths = Object.keys(zip.files).sort();
  for (const raw of paths) {
    const item = zip.files[raw];
    if (!item || raw.startsWith("__MACOSX/") || raw.includes("/.")) continue;
    const normalized = raw.replace(/\\/g, "/").replace(/^\/+/, "").replace(/\/+$/, "");
    if (!normalized) continue;
    const parts = normalized.split("/").filter(Boolean);
    if (parts.length === 0 || parts.length > 6) continue;
    if (parts.some((part) => !NAME.test(part))) continue;

    if (item.dir || raw.endsWith("/")) {
      const path = parts.join("/");
      if (!entries.some((e) => e.path === path)) entries.push({ path, kind: "folder", content: "" });
      continue;
    }

    for (let i = 1; i < parts.length; i += 1) {
      const folder = parts.slice(0, i).join("/");
      if (!entries.some((e) => e.path === folder)) entries.push({ path: folder, kind: "folder", content: "" });
    }
    const path = parts.join("/");
    if (entries.some((e) => e.path === path)) continue;
    const content = await item.async("string");
    entries.push({ path, kind: "file", content: content.slice(0, 80_000) });
  }

  const files = entries.filter((e) => e.kind === "file");
  const pyFiles = files.filter((f) => f.path.endsWith(".py"));
  if (pyFiles.length === 0) return { error: "No .py files found in that zip." };
  if (entries.length > 80) return { error: "That zip has too many files." };
  const main = pyFiles.find((f) => f.path === "main.py" || f.path.endsWith("/main.py")) ?? pyFiles[0];
  return { entries, activePath: main.path };
}
