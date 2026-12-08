"use client";

import { DevProNav } from "@/components/developer-pro/devpro-nav";
import { DevProPreloader } from "@/components/developer-pro/devpro-preloader";
import { DevProSmoothScroll } from "@/components/developer-pro/devpro-smooth-scroll";
import { LoopSheetCinema } from "@/components/developer-pro/loop-sheet-cinema";
import { LoopThemeFab } from "@/components/developer-pro/loop-theme-fab";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect } from "react";

function isDevProLanding(pathname: string | null) {
  if (!pathname) return false;
  const clean = pathname.replace(/\/$/, "") || "/";
  return clean === "/loop";
}

/** Standalone Developer Pro chrome — no global Mentr navbar/footer. */
export function DeveloperProLayoutClient({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const immersiveSolve = pathname?.startsWith("/loop/solve") ?? false;
  /** Sheet is pack-first chrome — logo strip / sidebar only, no top nav. */
  const sheetImmersive = pathname?.startsWith("/loop/sheet") ?? false;
  /** Aptitude uses its own classic-modern system desktop chrome. */
  const aptitudeImmersive = pathname?.startsWith("/loop/aptitude") ?? false;
  const hideChrome = immersiveSolve || sheetImmersive || aptitudeImmersive;
  const showLoader = isDevProLanding(pathname);

  useEffect(() => {
    document.body.classList.add("loop-ground");
    return () => {
      document.body.classList.remove("loop-ground");
    };
  }, []);

  return (
    <DevProSmoothScroll>
      {showLoader && <DevProPreloader />}
      {!hideChrome && <DevProNav />}
      {children}
      <LoopSheetCinema />
      <LoopThemeFab />
    </DevProSmoothScroll>
  );
}
