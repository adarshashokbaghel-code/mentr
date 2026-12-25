"use client";

import { openLoopAptitudeCinema } from "@/components/developer-pro/loop-sheet-cinema";
import { DEVELOPER_PRO_APTITUDE_PATH } from "@/lib/developer-pro/aptitude";
import { ArrowUpRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect } from "react";
import "@/components/developer-pro/view-all-sheet-cta.css";

/** Aptitude-band CTA — same cinema loader as the DSA sheet View all. */
export function ViewAllAptitudeCta() {
  const router = useRouter();

  useEffect(() => {
    router.prefetch(DEVELOPER_PRO_APTITUDE_PATH);
  }, [router]);

  const go = useCallback(() => {
    router.prefetch(DEVELOPER_PRO_APTITUDE_PATH);
    openLoopAptitudeCinema();
  }, [router]);

  return (
    <button
      type="button"
      className="view-all-cta"
      onClick={go}
      onMouseEnter={() => router.prefetch(DEVELOPER_PRO_APTITUDE_PATH)}
      onFocus={() => router.prefetch(DEVELOPER_PRO_APTITUDE_PATH)}
      aria-label="View all company aptitude questions"
    >
      <span className="view-all-cta__fill" aria-hidden />
      <span className="view-all-cta__label">View all</span>
      <span className="view-all-cta__icon" aria-hidden>
        <ArrowUpRight strokeWidth={2.1} />
      </span>
    </button>
  );
}
