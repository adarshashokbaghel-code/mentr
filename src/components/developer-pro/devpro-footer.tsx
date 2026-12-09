"use client";

import "@/components/developer-pro/devpro-footer.css";
import {
  DEVELOPER_PRO_PATH,
  DEVELOPER_PRO_SHEET_PATH,
  EDITORIAL_PROBLEMS,
  edutorialPath,
  solvePath,
} from "@/lib/developer-pro";
import { cn } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

const FEATURED = EDITORIAL_PROBLEMS[0];
const FEATURED_EDUTORIAL = edutorialPath(FEATURED?.slug ?? "existence-of-a-path");
const FEATURED_SOLVE = solvePath(FEATURED?.slug ?? "existence-of-a-path");

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Home", href: DEVELOPER_PRO_PATH },
      { label: "DSA sheet", href: DEVELOPER_PRO_SHEET_PATH },
      { label: "Edutorial", href: FEATURED_EDUTORIAL },
      { label: "Solve", href: FEATURED_SOLVE },
    ],
  },
  {
    title: "Mentr",
    links: [
      { label: "Home", href: "/" },
      { label: "Terms", href: "/terms" },
      { label: "Privacy", href: "/privacy" },
    ],
  },
] as const;

/**
 * Loop footer — inset shell (rounded top, open bottom) + glowing LOOP wordmark.
 */
export function DevProFooter({ className }: { className?: string }) {
  const year = new Date().getFullYear();

  return (
    <footer
      id="devpro-keep-going"
      className={cn("relative mt-[20px] bg-transparent text-type", className)}
    >
      {/* Full-width shell: heavy rounded top L/R, border top+sides, open bottom */}
      <div
        className={cn(
          "w-full overflow-hidden rounded-t-[48px] max-[390px]:rounded-t-[32px]",
          "border-x border-t border-rule bg-field",
          "sm:rounded-t-[64px]",
          "min-[1025px]:rounded-t-[88px]",
          "xl:rounded-t-[120px]",
        )}
      >
        <div className="relative px-4 pt-10 sm:pt-12 min-[1025px]:px-16 min-[1025px]:pt-14">
          <div className="grid gap-8 sm:gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-14">
            <div>
              <p className="font-loop text-[clamp(28px,7vw,52px)] font-medium leading-none tracking-[-0.05em]">
                Loop
              </p>
              <p className="mt-3 max-w-[34ch] font-loop text-[13px] leading-5 text-quiet sm:text-[14px] sm:leading-6">
                Company OA practice from Mentr — walkthrough first, then the editor.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2.5">
                <p className="inline-flex items-center gap-2 font-loop text-[13px] text-quiet">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"
                    aria-hidden
                  />
                  Open for company OA practice
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={FEATURED_EDUTORIAL}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-cobalt-500 px-4 font-loop text-[13px] font-medium text-white transition hover:bg-cobalt-600"
                  >
                    Edutorial
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={FEATURED_SOLVE}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-rule bg-loop-card px-4 font-loop text-[13px] font-medium text-type transition hover:border-type/25"
                  >
                    Solve
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:gap-12">
              {COLUMNS.map((col) => (
                <div key={col.title}>
                  <p className="font-loop-mono text-[10px] uppercase tracking-[0.18em] text-faint">
                    {col.title}
                  </p>
                  <ul className="mt-4 space-y-2.5">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="font-loop text-[14px] text-quiet transition hover:text-type"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-2 border-t border-rule py-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-loop text-[12px] text-faint">© {year} Loop by Mentr</p>
            <p className="font-loop text-[12px] text-faint">Edutorial · Solve · Company OA</p>
          </div>

          {/* Glowing giant LOOP — open bottom bleed */}
          <div
            aria-hidden
            className="pointer-events-none relative mt-2 select-none overflow-hidden pb-0"
          >
            <div className="loop-footer-bloom absolute inset-x-[-10%] bottom-[-40%] top-[20%]" />
            <p className="loop-footer-wordmark relative translate-y-[12%] whitespace-nowrap text-center font-loop text-[clamp(52px,16vw,220px)] font-medium leading-none tracking-[-0.07em]">
              LOOP
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
