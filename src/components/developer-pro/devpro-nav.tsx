"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { LoopStartSheet } from "@/components/developer-pro/auth/loop-start-sheet";
import { LoopLogo } from "@/components/developer-pro/devpro-mark";
import { loopFrame } from "@/components/developer-pro/loop-ui";
import { homeFor } from "@/lib/auth-routes";
import { useLoopTheme } from "@/lib/developer-pro/theme-store";
import { runLoopThemeToggleFromEvent } from "@/lib/developer-pro/theme-transition";
import { cn } from "@/lib/utils";
import {
  DEVELOPER_PRO_APTITUDE_PATH,
  DEVELOPER_PRO_PATH,
  DEVELOPER_PRO_SHEET_PATH,
  FEATURED_LOOP_SLUG,
  edutorialPath,
  solvePath,
} from "@/lib/developer-pro";
import { Moon, Sun, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const FEATURED_SLUG = FEATURED_LOOP_SLUG;
const FEATURED_EDUTORIAL = edutorialPath(FEATURED_SLUG);
const FEATURED_SOLVE = solvePath(FEATURED_SLUG);

const LINKS = [
  { label: "Home", href: DEVELOPER_PRO_PATH },
  { label: "DSA sheet", href: DEVELOPER_PRO_SHEET_PATH },
  { label: "Aptitude", href: DEVELOPER_PRO_APTITUDE_PATH },
  { label: "Edutorial", href: FEATURED_EDUTORIAL },
  { label: "Solve", href: FEATURED_SOLVE },
] as const;

const PROFILE_LINKS = [
  { label: "Profile", href: "/loop/profile" },
  { label: "Ranking", href: "/loop/leaderboard" },
] as const;

/** Fixed chrome — logo + center links + blossom strip (dismissible for this load only). */
export function DevProNav() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [strip, setStrip] = useState(true);
  const signedIn = Boolean(user);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header data-devpro-nav className="fixed inset-x-0 top-0 z-[90] font-loop">
        <div className="overflow-visible border-b border-rule bg-loop-card/70 backdrop-blur-[20px]">
          <div className={cn(loopFrame, "relative flex h-12 items-center overflow-visible sm:h-[58px]")}>
            <Link
              href={DEVELOPER_PRO_PATH}
              aria-label="Loop"
              className="relative z-[1] -ml-1 inline-flex h-12 shrink-0 items-center overflow-visible sm:h-[58px]"
            >
              <LoopLogo priority className="loop-mark--nav" />
            </Link>

            <nav
              aria-label="Loop"
              className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-6 lg:flex"
            >
              {[...LINKS.slice(1), ...PROFILE_LINKS].map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="font-loop text-[14px] font-medium leading-5 text-type transition hover:text-quiet"
                >
                  {l.label}
                </Link>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-2 max-[390px]:gap-1.5 sm:gap-3">
              {!loading && !signedIn ? (
                <button
                  type="button"
                  onClick={() => setAuthOpen(true)}
                  className="inline-flex h-[34px] shrink-0 items-center justify-center rounded-md bg-[#1a62c4] px-5 font-loop text-[14px] font-medium leading-5 text-white transition hover:bg-[#1659b8] max-[390px]:hidden min-[391px]:max-[480px]:h-8 min-[391px]:max-[480px]:px-3.5 min-[391px]:max-[480px]:text-[13px]"
                >
                  Solve now
                </button>
              ) : null}

              <button
                type="button"
                className="relative z-[2] flex h-9 w-9 items-center justify-center rounded-full bg-type text-white transition hover:opacity-90"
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
            </div>
          </div>
        </div>

        {strip ? (
          <div className="loop-blossom-bg relative flex min-h-9 items-center justify-center px-9 py-1.5 text-white max-[390px]:px-8 sm:min-h-11 sm:px-12 sm:py-0">
            <p className="pr-11 text-center font-loop text-[12px] font-normal leading-4 tracking-[0.1px] max-[390px]:text-[11px] sm:text-[14px] sm:leading-5">
              <Link
                href={DEVELOPER_PRO_SHEET_PATH}
                className="font-medium underline decoration-white/40 underline-offset-4"
              >
                Open the sheet
              </Link>
              <span className="text-white/80"> for company OA practice in the browser.</span>
            </p>
            <button
              type="button"
              className="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-white/80 transition hover:text-white min-[1025px]:right-6"
              aria-label="Dismiss"
              onClick={() => setStrip(false)}
            >
              <X className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        ) : null}

        <DevProMenu open={open} onClose={() => setOpen(false)} />
      </header>

      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-[80] cursor-default"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      ) : null}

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
  const { isDark, canUseDark } = useLoopTheme();
  if (!open) return null;

  const dash =
    user &&
    (user.role === "parent"
      ? user.profileCompleted
        ? "/parent/dashboard"
        : homeFor(user)
      : user.profileCompleted
        ? "/dashboard"
        : homeFor(user));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      className="loop-menu absolute top-[calc(3rem+2.25rem)] right-4 z-[97] flex max-h-[calc(100dvh-5.5rem)] w-[264px] max-w-[calc(100vw-2rem)] origin-top-right flex-col gap-6 overflow-y-auto rounded-2xl border border-rule bg-loop-card p-6 text-type shadow-[0_20px_50px_rgba(20,19,17,0.12)] sm:top-[calc(3.625rem+2.75rem)] min-[1025px]:right-20 min-[1512px]:right-[max(5rem,calc((100vw-1512px)/2+5rem))]"
    >
      <nav aria-label="Loop" className="flex flex-col gap-2.5">
        {[...LINKS, ...PROFILE_LINKS].map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="relative w-fit font-loop text-[22px] font-light leading-[1.35] text-type transition-colors duration-150 hover:text-cobalt-500"
            onClick={onClose}
          >
            {l.label}
          </Link>
        ))}
      </nav>

      <div className="flex flex-col gap-1.5 border-t border-rule pt-4">
        {canUseDark ? (
          <button
            type="button"
            className="flex w-full items-center justify-between gap-3 rounded-md px-1 py-1.5 font-loop text-[14px] font-normal leading-5 text-type transition-colors duration-150 hover:text-cobalt-500 max-[767px]:hidden"
            onClick={(e) => runLoopThemeToggleFromEvent(e)}
            aria-pressed={isDark}
          >
            <span className="inline-flex items-center gap-2">
              {isDark ? (
                <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
              ) : (
                <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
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

        {user && dash ? (
          <>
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
          </>
        ) : (
          <Link
            href="/"
            className="w-fit rounded-md px-1 py-1.5 font-loop text-[14px] leading-5 text-quiet transition-colors duration-150 hover:text-type"
            onClick={onClose}
          >
            Back to Mentr
          </Link>
        )}
      </div>

      <style>{`@keyframes loop-menu-in{from{opacity:0;transform:translateY(-4px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}.loop-menu{animation:loop-menu-in .22s cubic-bezier(.2,.7,.2,1) both}`}</style>
    </div>
  );
}
