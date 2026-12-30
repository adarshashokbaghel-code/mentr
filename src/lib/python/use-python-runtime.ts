"use client";

import { PythonEngine, getPythonEngine, type RuntimeState } from "@/lib/python/engine";
import { useCallback, useSyncExternalStore } from "react";

/** Live runtime status (loading progress, ready, running, error) for any component. */
export function usePythonRuntime(engine?: PythonEngine): RuntimeState {
  const subscribe = useCallback((l: () => void) => (engine ?? getPythonEngine()).subscribe(l), [engine]);
  const getSnapshot = useCallback(() => (engine ?? getPythonEngine()).getSnapshot(), [engine]);
  return useSyncExternalStore(subscribe, getSnapshot, PythonEngine.serverSnapshot);
}
