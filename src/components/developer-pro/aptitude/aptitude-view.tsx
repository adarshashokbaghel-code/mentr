"use client";

import { AptitudeDesktop } from "@/components/developer-pro/aptitude/aptitude-desktop";
import { aptitudeCategoryById, aptitudeCompanyPackById } from "@/lib/developer-pro";

export function AptitudeView({ initialCategoryId = "all" }: { initialCategoryId?: string }) {
  const openCat =
    initialCategoryId === "all" ||
    aptitudeCategoryById(initialCategoryId) ||
    aptitudeCompanyPackById(initialCategoryId)
      ? initialCategoryId
      : undefined;

  return (
    <div className="relative isolate h-dvh overflow-hidden">
      <AptitudeDesktop initialCategoryId={openCat} className="h-full" />
    </div>
  );
}
