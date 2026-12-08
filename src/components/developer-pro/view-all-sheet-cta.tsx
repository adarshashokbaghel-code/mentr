"use client";

import { openLoopSheetCinema } from "@/components/developer-pro/loop-sheet-cinema";
import { DEVELOPER_PRO_SHEET_PATH } from "@/lib/developer-pro";
import { ArrowUpRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect } from "react";
import "@/components/developer-pro/view-all-sheet-cta.css";

/**
 * Company-band CTA — hover cue, then layout cinema (shader + type) opens the sheet.
 */
export function ViewAllSheetCta() {
  const router = useRouter();

  useEffect(() => {
    router.prefetch(DEVELOPER_PRO_SHEET_PATH);
  }, [router]);

  const go = useCallback(() => {
    router.prefetch(DEVELOPER_PRO_SHEET_PATH);
    openLoopSheetCinema();
  }, [router]);

  return (
    <button
      type="button"
      className="view-all-cta"
      onClick={go}
      onMouseEnter={() => router.prefetch(DEVELOPER_PRO_SHEET_PATH)}
      onFocus={() => router.prefetch(DEVELOPER_PRO_SHEET_PATH)}
      aria-label="View all company DSA and OA questions"
    >
      <span className="view-all-cta__fill" aria-hidden />
      <span className="view-all-cta__label">View all</span>
      <span className="view-all-cta__icon" aria-hidden>
        <ArrowUpRight strokeWidth={2.1} />
      </span>
    </button>
  );
}
