"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { LoopStartSheet } from "@/components/developer-pro/auth/loop-start-sheet";
import { LoopLogo } from "@/components/developer-pro/devpro-mark";
import { loopFrame } from "@/components/developer-pro/loop-ui";
import { homeFor } from "@/lib/auth-routes";
import { useLoopTheme } from "@/lib/developer-pro/theme-store";
import { cn } from "@/lib/utils";
import { DEVELOPER_PRO_PATH, EDITORIAL_PROBLEMS, edutorialPath } from "@/lib/developer-pro";
import { Moon, Sun } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const FEATURED_EDUTORIAL = edutorialPath(EDITORIAL_PROBLEMS[0]?.slug ?? "existence-of-a-path");

/** Transparent chrome — logo left, one action right. Hides on scroll down. */
export function DevProNav() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const signedIn = Boolean(user);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    lastY.current = typeof window !== "undefined" ? window.scrollY : 0;
    const onScroll = () => {
      if (open || authOpen) {
        setHidden(false);
        lastY.current = window.scrollY;
        return;
      }
      const y = window.scrollY;
      const delta = y - lastY.current;
      if (y < 24) {
        setHidden(false);
      } else if (delta > 6) {
        setHidden(true);
      } else if (delta < -6) {
        setHidden(false);
      }
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open, authOpen]);

  return (
    <>
      <header
        data-devpro-nav
        className={cn(
          "fixed inset-x-0 top-0 z-[90] font-loop transition-transform duration-300 ease-[cubic-bezier(.2,.7,.2,1)]",
          hidden && !open ? "-translate-y-full" : "translate-y-0",
        )}
      >
        <div className={cn(loopFrame, "relative flex h-14 items-center overflow-visible")}>
          <Link
            href={DEVELOPER_PRO_PATH}
            aria-label="Loop"
            className="relative z-[1] -ml-1 inline-flex h-14 shrink-0 items-center overflow-visible"
          >
            {/* Same glass mark as the loading splash — no wash / no pill behind it */}
            <LoopLogo priority className="loop-mark--nav" />
          </Link>

          <div className="ml-auto flex items-center">
            {!loading && !signedIn ? (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="inline-flex h-8 items-center justify-center rounded-[5px] bg-type px-4 font-loop text-[13px] font-medium tracking-[-0.01em] text-white shadow-[0_1px_0_rgba(255,255,255,0.12)_inset] transition hover:bg-type/90"
              >
                Solve now
              </button>
            ) : null}

            {!loading && signedIn ? (
              <button
                type="button"
                className="relative z-[2] flex h-8 w-8 items-center justify-center text-type transition hover:opacity-70"
                aria-label={open ? "Close menu" : "Menu"}
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
              >
                <span className="flex w-[14px] flex-col gap-[3.5px]" aria-hidden>
                  <span
                    className={cn(
                      "h-px w-full origin-center bg-current transition duration-200 ease-out",
                      open && "translate-y-[4.5px] rotate-45",
                    )}
                  />
                  <span
                    className={cn(
                      "h-px w-full bg-current transition duration-150",
                      open && "opacity-0",
                    )}
                  />
                  <span
                    className={cn(
                      "h-px w-full origin-center bg-current transition duration-200 ease-out",
                      open && "-translate-y-[4.5px] -rotate-45",
                    )}
                  />
                </span>
              </button>
            ) : null}
          </div>
        </div>
        {signedIn ? <DevProMenu open={open} onClose={() => setOpen(false)} /> : null}
      </header>
      {open && signedIn && (
        <button
          type="button"
          className="fixed inset-0 z-[80] cursor-default"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      )}
      <LoopStartSheet
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSignedIn={() => {
          setAuthOpen(false);
          router.push(FEATURED_EDUTORIAL);
        }}
      />
    </>
  );
}

function DevProMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme, canUseDark } = useLoopTheme();
  if (!open || !user) return null;

  const dash =
    user.role === "parent"
      ? user.profileCompleted
        ? "/parent/dashboard"
        : homeFor(user)
      : user.profileCompleted
        ? "/dashboard"
        : homeFor(user);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Account menu"
      className="loop-menu absolute top-[56px] right-4 z-[97] flex w-[240px] max-w-[calc(100vw-2rem)] origin-top-right flex-col gap-5 rounded-xl border border-rule bg-loop-card/95 p-5 text-type shadow-[0_20px_50px_rgba(20,19,17,0.12)] backdrop-blur-xl min-[1025px]:right-20 min-[1512px]:right-[max(5rem,calc((100vw-1512px)/2+5rem))]"
    >
      <nav aria-label="Loop" className="flex flex-col gap-2">
        <Link
          href={DEVELOPER_PRO_PATH}
          className="relative w-fit font-loop text-[20px] font-medium leading-tight tracking-[-0.02em] text-type transition-colors duration-150 hover:text-cobalt-500"
          onClick={onClose}
        >
          Home
        </Link>
      </nav>
      <div className="flex flex-col gap-1.5 border-t border-rule pt-3">
        {canUseDark ? (
          <button
            type="button"
            className="flex w-full items-center justify-between gap-3 rounded-md px-1 py-1.5 font-loop text-[14px] font-normal leading-5 text-type transition-colors duration-150 hover:text-cobalt-500 max-[767px]:hidden"
            onClick={() => toggleTheme()}
            aria-pressed={isDark}
          >
            <span className="inline-flex items-center gap-2">
              {isDark ? <Sun className="h-3.5 w-3.5" strokeWidth={1.75} /> : <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />}
              {isDark ? "Light mode" : "Dark mode"}
            </span>
            <span
              className={cn(
                "relative h-4 w-7 shrink-0 rounded-full transition-colors duration-200",
                isDark ? "bg-cobalt-500" : "bg-rule",
              )}
              aria-hidden
            >
              <span
                className={cn(
                  "absolute top-0.5 left-0.5 h-3 w-3 rounded-full bg-white shadow-sm transition-transform duration-200",
                  isDark && "translate-x-3",
                )}
              />
            </span>
          </button>
        ) : null}
        <Link
          href={dash}
          className="w-fit rounded-md px-1 py-1.5 font-loop text-[14px] leading-5 text-type transition-colors duration-150 hover:text-cobalt-500"
          onClick={onClose}
        >
          Dashboard
        </Link>
        <Link
          href="/"
          className="w-fit rounded-md px-1 py-1.5 font-loop text-[14px] leading-5 text-quiet transition-colors duration-150 hover:text-type"
          onClick={onClose}
        >
          Back to Mentr
        </Link>
        <button
          type="button"
          className="w-fit rounded-md px-1 py-1.5 text-left font-loop text-[14px] leading-5 text-ember-600 transition-colors duration-150 hover:text-ember-600/80"
          onClick={() => {
            onClose();
            void logout();
          }}
        >
          Log out
        </button>
      </div>
      <style>{`@keyframes loop-menu-in{from{opacity:0;transform:translateY(-4px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}.loop-menu{animation:loop-menu-in .22s cubic-bezier(.2,.7,.2,1) both}`}</style>
    </div>
  );
}
