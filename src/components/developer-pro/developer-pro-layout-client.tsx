"use client";

import { DevProNav } from "@/components/developer-pro/devpro-nav";
import { DevProPreloader } from "@/components/developer-pro/devpro-preloader";
import { DevProSmoothScroll } from "@/components/developer-pro/devpro-smooth-scroll";
import { LoopSheetCinema } from "@/components/developer-pro/loop-sheet-cinema";
import { LoopThemeFab } from "@/components/developer-pro/loop-theme-fab";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useLayoutEffect, useState } from "react";

function isDevProLanding(pathname: string | null) {
  if (!pathname) return false;
  const clean = pathname.replace(/\/$/, "") || "/";
  return clean === "/loop";
}

function isMobileSplashSkip() {
  return window.matchMedia("(max-width: 1024px)").matches;
}

/** Standalone Developer Pro chrome — no global Mentr navbar/footer. */
export function DeveloperProLayoutClient({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const immersiveSolve = pathname?.startsWith("/loop/solve") ?? false;
  /** Sheet is pack-first chrome — logo strip / sidebar only, no top nav. */
  const sheetImmersive = pathname?.startsWith("/loop/sheet") ?? false;
  /** Aptitude sheet + solve — own chrome, no Loop top nav. */
  const aptitudeImmersive = pathname?.startsWith("/loop/aptitude") ?? false;
  const hideChrome = immersiveSolve || sheetImmersive || aptitudeImmersive;
  const landing = isDevProLanding(pathname);
  /** Splash is desktop-only — mobile/tablet go straight to the page. */
  const [showLoader, setShowLoader] = useState(landing);

  useLayoutEffect(() => {
    if (!landing) {
      setShowLoader(false);
      return;
    }
    if (isMobileSplashSkip()) {
      setShowLoader(false);
      window.dispatchEvent(new Event("devpro-reveal"));
      return;
    }
    setShowLoader(true);
  }, [landing, pathname]);

  useEffect(() => {
    document.body.classList.add("loop-ground");
    return () => {
      document.body.classList.remove("loop-ground");
    };
  }, []);

  return (
    <DevProSmoothScroll>
      <div className="min-w-0 overflow-x-clip">
        {showLoader && <DevProPreloader />}
        {!hideChrome && <DevProNav />}
        {children}
        <LoopSheetCinema />
        {immersiveSolve || pathname?.startsWith("/loop/aptitude/solve") ? null : <LoopThemeFab />}
      </div>
    </DevProSmoothScroll>
  );
}
