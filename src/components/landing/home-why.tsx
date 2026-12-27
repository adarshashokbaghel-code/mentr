"use client";

import { LearnPythonSpotlight } from "@/components/landing/learn-python-spotlight";
import { PlatformProof } from "@/components/landing/platform-proof";
import { PublicPlatformSections } from "@/components/landing/public-platform-sections";
import { ZeroFees } from "@/components/landing/zero-fees";
import { cn } from "@/lib/utils";
import { useState } from "react";

const TABS = [
  { id: "parents", label: "For parents" },
  { id: "free", label: "Zero fees" },
  { id: "about", label: "What is Mentr" },
  { id: "python", label: "Learn Python" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function HomeWhy() {
  const [tab, setTab] = useState<TabId>("parents");

  return (
    <section id="why-mentr" className="scroll-mt-28 bg-cream-band">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-4 pt-8 sm:flex-row sm:items-end sm:justify-between sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-coral">Why families stay</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Free to search, free to list, and clear about how it works.
          </h2>
        </div>
        <div
          role="tablist"
          aria-label="Why Mentr"
          className="flex flex-wrap gap-1 rounded-xl border border-hairline bg-white p-1"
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

      <div id="global-reach" hidden={tab !== "parents"} role="tabpanel">
        <PlatformProof embedded />
      </div>
      <div hidden={tab !== "free"} role="tabpanel">
        <ZeroFees embedded />
      </div>
      <div id="what-is-mentr" hidden={tab !== "about"} role="tabpanel">
        <PublicPlatformSections embedded />
      </div>
      <div id="learn-python" hidden={tab !== "python"} role="tabpanel">
        <LearnPythonSpotlight embedded />
      </div>
    </section>
  );
}
