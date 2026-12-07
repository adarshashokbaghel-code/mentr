"use client";

import {
  LOOP_THEME_ATTR,
  LOOP_THEME_DESKTOP_MQ,
  LOOP_THEME_STORAGE_KEY,
} from "@/lib/developer-pro/theme-boot";
import { useCallback, useEffect, useSyncExternalStore } from "react";

export type LoopTheme = "light" | "dark";

export { LOOP_THEME_ATTR, LOOP_THEME_DESKTOP_MQ, LOOP_THEME_STORAGE_KEY };

type Listener = () => void;

let theme: LoopTheme = "light";
let hydrated = false;
const listeners = new Set<Listener>();

function emit() {
  for (const listener of listeners) listener();
}

function isDesktopThemeViewport() {
  if (typeof window === "undefined") return false;
  return window.matchMedia(LOOP_THEME_DESKTOP_MQ).matches;
}

function applyDom(next: LoopTheme) {
  if (typeof document === "undefined") return;
  const effective: LoopTheme = isDesktopThemeViewport() ? next : "light";
  document.documentElement.setAttribute(LOOP_THEME_ATTR, effective);
  document.documentElement.style.colorScheme = effective;
}

export function getLoopTheme(): LoopTheme {
  return theme;
}

/** True when dark mode is allowed (tablet / desktop). */
export function canUseLoopDarkMode() {
  return isDesktopThemeViewport();
}

export function subscribeLoopTheme(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setLoopTheme(next: LoopTheme) {
  if (!isDesktopThemeViewport() && next === "dark") {
    next = "light";
  }
  if (theme === next && hydrated) {
    applyDom(next);
    return;
  }
  theme = next;
  applyDom(next);
  try {
    window.localStorage.setItem(LOOP_THEME_STORAGE_KEY, next);
  } catch {
    /* private mode */
  }
  emit();
}

export function toggleLoopTheme() {
  setLoopTheme(theme === "dark" ? "light" : "dark");
}

/** Read storage once on the client and sync the document attribute. */
export function hydrateLoopTheme() {
  if (typeof window === "undefined") return theme;
  let next: LoopTheme = "light";
  try {
    const stored = window.localStorage.getItem(LOOP_THEME_STORAGE_KEY);
    if (stored === "dark" || stored === "light") next = stored;
  } catch {
    /* private mode */
  }
  if (!isDesktopThemeViewport()) next = "light";
  theme = next;
  hydrated = true;
  applyDom(next);
  emit();
  return next;
}

export function useLoopTheme() {
  const current = useSyncExternalStore(
    subscribeLoopTheme,
    getLoopTheme,
    (): LoopTheme => "light",
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia(LOOP_THEME_DESKTOP_MQ);
    const onChange = () => {
      if (!mq.matches && theme === "dark") {
        // Keep preference in storage, but paint light on phone.
        applyDom("light");
        emit();
      } else {
        applyDom(theme);
        emit();
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const setTheme = useCallback((next: LoopTheme) => {
    setLoopTheme(next);
  }, []);

  const toggleTheme = useCallback(() => {
    toggleLoopTheme();
  }, []);

  const desktop = useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
      const mq = window.matchMedia(LOOP_THEME_DESKTOP_MQ);
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    () => isDesktopThemeViewport(),
    () => false,
  );

  return {
    theme: desktop ? current : ("light" as LoopTheme),
    isDark: desktop && current === "dark",
    canUseDark: desktop,
    setTheme,
    toggleTheme,
  };
}
