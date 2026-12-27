"use client";

import { PopularSearches } from "@/components/landing/popular-searches";
import { SeoGuidesStrip } from "@/components/landing/seo-guides-strip";
import { SubjectGallery } from "@/components/landing/subject-gallery";
import { cn } from "@/lib/utils";
import { useState } from "react";

const TABS = [
  { id: "subjects", label: "Subjects" },
  { id: "searches", label: "Popular searches" },
  { id: "guides", label: "Guides" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function HomeExplore() {
  const [tab, setTab] = useState<TabId>("subjects");

  return (
    <section id="explore" className="scroll-mt-28 border-y border-hairline bg-white">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-4 pt-8 sm:flex-row sm:items-end sm:justify-between sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-coral">Explore Mentr</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Subjects, city searches, and tutor guides.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Jump to the subject, city, or guide you need. Every link stays on
            this page for parents searching Maths, Physics, home tutors, or
            online mentors.
          </p>
        </div>
        <div
          role="tablist"
          aria-label="Explore"
          className="flex flex-wrap gap-1 rounded-xl border border-hairline bg-cream p-1"
        >
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={cn(
                "rounded-lg px-3 py-2 text-xs font-bold transition sm:text-sm",
                tab === item.id ? "bg-ink text-white" : "text-muted hover:text-ink",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div hidden={tab !== "subjects"} role="tabpanel">
        <SubjectGallery embedded />
      </div>
      <div id="popular-searches" hidden={tab !== "searches"} role="tabpanel">
        <PopularSearches embedded />
      </div>
      <div hidden={tab !== "guides"} role="tabpanel">
        <SeoGuidesStrip embedded />
      </div>
    </section>
  );
}
