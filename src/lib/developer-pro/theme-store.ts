"use client";

import {
  LOOP_THEME_ATTR,
  LOOP_THEME_DESKTOP_MQ,
  LOOP_THEME_STORAGE_KEY,
  LOOP_THEME_SYSTEM_MQ,
} from "@/lib/developer-pro/theme-boot";
import { useCallback, useEffect, useSyncExternalStore } from "react";

export type LoopTheme = "light" | "dark";
export type LoopThemePreference = LoopTheme | "system";

export {
  LOOP_THEME_ATTR,
  LOOP_THEME_DESKTOP_MQ,
  LOOP_THEME_STORAGE_KEY,
  LOOP_THEME_SYSTEM_MQ,
};

type Listener = () => void;

let preference: LoopThemePreference = "system";
let theme: LoopTheme = "light";
let hydrated = false;
let watching = false;
const listeners = new Set<Listener>();

function emit() {
  for (const listener of listeners) listener();
}

function isDesktopThemeViewport() {
  if (typeof window === "undefined") return false;
  return window.matchMedia(LOOP_THEME_DESKTOP_MQ).matches;
}

function getSystemTheme(): LoopTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia(LOOP_THEME_SYSTEM_MQ).matches ? "dark" : "light";
}

function resolveTheme(next: LoopThemePreference): LoopTheme {
  const resolved = next === "system" ? getSystemTheme() : next;
  return isDesktopThemeViewport() ? resolved : "light";
}

function applyDom(next: LoopTheme) {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute(LOOP_THEME_ATTR, next);
  document.documentElement.style.colorScheme = next;
}

function readStoredPreference(): LoopThemePreference {
  try {
    const stored = window.localStorage.getItem(LOOP_THEME_STORAGE_KEY);
    if (stored === "dark" || stored === "light" || stored === "system") {
      return stored;
    }
  } catch {
    /* private mode */
  }
  return "system";
}

function paintResolved() {
  theme = resolveTheme(preference);
  applyDom(theme);
  emit();
  return theme;
}

function watchThemeSources() {
  if (watching || typeof window === "undefined") return;
  watching = true;

  const systemMq = window.matchMedia(LOOP_THEME_SYSTEM_MQ);
  const desktopMq = window.matchMedia(LOOP_THEME_DESKTOP_MQ);
  const onChange = () => {
    paintResolved();
  };
  systemMq.addEventListener("change", onChange);
  desktopMq.addEventListener("change", onChange);
}

export function getLoopTheme(): LoopTheme {
  return theme;
}

export function getLoopThemePreference(): LoopThemePreference {
  return preference;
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
  preference = next;
  theme = resolveTheme(preference);
  applyDom(theme);
  try {
    window.localStorage.setItem(LOOP_THEME_STORAGE_KEY, next);
  } catch {
    /* private mode */
  }
  hydrated = true;
  emit();
}

export function toggleLoopTheme() {
  setLoopTheme(theme === "dark" ? "light" : "dark");
}

/** Read storage once on the client and sync the document attribute. */
export function hydrateLoopTheme() {
  if (typeof window === "undefined") return theme;
  preference = readStoredPreference();
  hydrated = true;
  watchThemeSources();
  return paintResolved();
}

export function useLoopTheme() {
  const current = useSyncExternalStore(
    subscribeLoopTheme,
    getLoopTheme,
    (): LoopTheme => "light",
  );

  useEffect(() => {
    if (!hydrated) hydrateLoopTheme();
    else watchThemeSources();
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
