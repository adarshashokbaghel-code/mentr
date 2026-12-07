"use client";

import { hydrateLoopTheme } from "@/lib/developer-pro/theme-store";
import { useEffect, type ReactNode } from "react";

/** Hydrates the Loop theme store after mount (boot script already painted). */
export function LoopThemeProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    hydrateLoopTheme();
  }, []);

  return children;
}
