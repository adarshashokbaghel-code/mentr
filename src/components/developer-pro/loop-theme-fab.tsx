"use client";

import { useLoopTheme } from "@/lib/developer-pro/theme-store";
import { runLoopThemeToggleFromEvent } from "@/lib/developer-pro/theme-transition";
import { cn } from "@/lib/utils";
import { Moon, Sun } from "lucide-react";

/**
 * Fixed bottom-right Loop theme control. Theme wipe expands as a circle
 * from this button across the viewport (View Transitions API).
 */
export function LoopThemeFab() {
  const { isDark, canUseDark } = useLoopTheme();

  if (!canUseDark) return null;

  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-[120] max-[767px]:hidden min-[1025px]:right-6 min-[1025px]:bottom-6">
      <button
        type="button"
        onClick={(e) => runLoopThemeToggleFromEvent(e)}
        aria-pressed={isDark}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        title={isDark ? "Light mode" : "Dark mode"}
        className={cn(
          "pointer-events-auto group relative flex h-12 w-[4.75rem] items-center rounded-full border border-rule bg-loop-card/95 p-1 shadow-[0_10px_40px_rgba(20,19,17,0.16)] backdrop-blur-md transition",
          "hover:border-type/25 hover:shadow-[0_14px_44px_rgba(20,19,17,0.2)]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--loop-field,#f5f2ea)]",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "absolute top-1 left-1 h-10 w-10 rounded-full bg-type shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]",
            isDark && "translate-x-[1.75rem]",
          )}
        />
        <span
          className={cn(
            "relative z-[1] flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-300",
            isDark ? "text-quiet" : "text-white",
          )}
        >
          <Sun
            className={cn(
              "h-4 w-4 transition-all duration-300",
              isDark ? "scale-90 rotate-45 opacity-55" : "scale-100 rotate-0 opacity-100",
            )}
            strokeWidth={2}
          />
        </span>
        <span
          className={cn(
            "relative z-[1] flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-300",
            isDark ? "text-[#121110]" : "text-quiet",
          )}
        >
          <Moon
            className={cn(
              "h-4 w-4 transition-all duration-300",
              isDark ? "scale-100 -rotate-0 opacity-100" : "scale-90 -rotate-45 opacity-55",
            )}
            strokeWidth={2}
          />
        </span>
      </button>
    </div>
  );
}
