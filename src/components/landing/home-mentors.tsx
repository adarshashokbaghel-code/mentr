"use client";

import { FeaturedMentors } from "@/components/landing/featured-mentors";
import { PremiumMentorsBrowse } from "@/components/landing/premium-mentors-browse";
import { cn } from "@/lib/utils";
import { useState } from "react";

const TABS = [
  { id: "premium", label: "Premium mentors" },
  { id: "featured", label: "Featured tutors" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function HomeMentors() {
  const [tab, setTab] = useState<TabId>("premium");

  return (
    <section
      id="featured-tutors"
      className="scroll-mt-28 border-b border-hairline bg-white"
    >
      <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-4 pt-8 sm:flex-row sm:items-end sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-semibold text-coral">Tutors on Mentr</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Meet verified mentors, then book a free demo.
          </h2>
        </div>
        <div
          role="tablist"
          aria-label="Tutor lists"
          className="flex rounded-xl border-2 border-ink/10 bg-cream p-1"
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
                tab === item.id
                  ? "bg-ink text-white"
                  : "text-muted hover:text-ink",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div hidden={tab !== "premium"} role="tabpanel">
        <PremiumMentorsBrowse embedded />
      </div>
      <div hidden={tab !== "featured"} role="tabpanel">
        <FeaturedMentors embedded />
      </div>
    </section>
  );
}
