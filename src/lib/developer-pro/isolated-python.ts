"use client";

import { createSandboxWorker } from "@/lib/developer-pro/sandbox-worker";
import { CDN_INDEX_URL, MAX_OUTPUT_CHARS, SELF_HOSTED_INDEX_URL, WORKER_URL } from "@/lib/python/config";
import { PythonEngine } from "@/lib/python/engine";
import type { FromWorker } from "@/lib/python/protocol";

let source: Promise<string> | null = null;
let engine: PythonEngine | null = null;

function loadSource() {
  source ??= fetch(WORKER_URL)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.text();
    })
    .catch((err) => {
      source = null;
      throw err;
    });
  return source;
}

const str = (v: unknown, max = 5_000) => (typeof v === "string" ? v.slice(0, max) : "");
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

/** Python code can reach the worker's globals, so every message is rebuilt from known fields. */
function sanitizer() {
  let budget = MAX_OUTPUT_CHARS * 2;
  return (raw: unknown): FromWorker | null => {
    if (!raw || typeof raw !== "object") return null;
    const m = raw as Record<string, unknown>;
    const id = num(m.id);
    switch (m.type) {
      case "progress":
        return { type: "progress", loaded: num(m.loaded), total: num(m.total) };
      case "starting":
        return { type: "starting" };
      case "fallback":
        return { type: "fallback", reason: str(m.reason) };
      case "ready":
        return {
          type: "ready",
          source: m.source === "cdn" ? "cdn" : "self",
          pythonVersion: str(m.pythonVersion, 20),
          pyodideVersion: str(m.pyodideVersion, 20),
        };
      case "init-error":
        return { type: "init-error", message: str(m.message) };
      case "started":
        budget = MAX_OUTPUT_CHARS * 2;
        return { type: "started", id };
      case "output": {
        if (budget <= 0) return null;
        const text = str(m.text, budget);
        budget -= text.length + 1;
        return { type: "output", id, stream: m.stream === "stderr" ? "stderr" : "stdout", text };
      }
      case "done": {
        const e = m.error && typeof m.error === "object" ? (m.error as Record<string, unknown>) : null;
        return {
          type: "done",
          id,
          ok: m.ok === true,
          error: e ? { type: str(e.type, 80), message: str(e.message), traceback: str(e.traceback) } : null,
          durationMs: num(m.durationMs),
          truncated: m.truncated === true,
        };
      }
      default:
        return null;
    }
  };
}

/** Separate Python runtime for shared code, isolated from the page and the tab-wide engine. */
export function getIsolatedPythonEngine(): PythonEngine {
  engine ??= new PythonEngine(() =>
    createSandboxWorker(loadSource(), {
      module: true,
      allow: [new URL(SELF_HOSTED_INDEX_URL, window.location.origin).href, CDN_INDEX_URL],
      sanitize: sanitizer(),
    }),
  );
  return engine;
}
