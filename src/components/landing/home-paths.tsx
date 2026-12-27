"use client";

import { FacultyShowcase } from "@/components/landing/faculty-showcase";
import { HowItWorks } from "@/components/landing/how-it-works";
import { MentrFlow } from "@/components/landing/mentr-flow";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

const TABS = [
  {
    id: "parents",
    label: "Parents",
    short: "Parents",
    blurb:
      "Search a tutor or post a requirement. Book a demo, compare pitches, then continue on WhatsApp.",
  },
  {
    id: "steps",
    label: "Two ways to connect",
    short: "Two ways",
    blurb:
      "Parents find a tutor by search or by posting a need. Faculty get booked or pitch. Both stay free.",
  },
  {
    id: "faculty",
    label: "Faculty",
    short: "Faculty",
    blurb:
      "List free, set your slots, and get contacted. Parents reach you directly, and you keep 100% of the fee.",
  },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function HomePaths() {
  const [tab, setTab] = useState<TabId>("parents");
  const active = TABS.find((item) => item.id === tab) ?? TABS[0];

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash;
      if (hash === "#for-faculty") setTab("faculty");
      else if (hash === "#how-mentr-works") setTab("parents");
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  return (
    <section id="how-it-works" className="scroll-mt-28 bg-cream">
      <div className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-coral">How Mentr works</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Search, post a need, or list as a tutor.{" "}
              <span className="text-coral">Pick a path.</span>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
              {active.blurb}
            </p>
          </div>
          <div
            role="tablist"
            aria-label="How it works paths"
            className="flex w-full shrink-0 rounded-xl border border-hairline/10 bg-white p-1 sm:w-auto"
          >
            {TABS.map((item) => {
              const selected = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`how-path-${item.id}`}
                  aria-selected={selected}
                  aria-label={item.label}
                  aria-controls={
                    item.id === "parents"
                      ? "how-mentr-works"
                      : item.id === "faculty"
                        ? "for-faculty"
                        : "how-path-panel-steps"
                  }
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "min-w-0 flex-1 whitespace-nowrap rounded-lg px-2.5 py-2 text-center text-xs font-bold transition sm:flex-none sm:px-3 sm:text-sm",
                    selected
                      ? "bg-ink text-white"
                      : "bg-transparent text-muted hover:text-ink",
                  )}
                >
                  <span className="sm:hidden">{item.short}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div
        id="how-mentr-works"
        hidden={tab !== "parents"}
        role="tabpanel"
        aria-labelledby="how-path-parents"
      >
        <MentrFlow embedded />
      </div>
      <div
        id="how-path-panel-steps"
        hidden={tab !== "steps"}
        role="tabpanel"
        aria-labelledby="how-path-steps"
      >
        <HowItWorks embedded />
      </div>
      <div
        id="for-faculty"
        hidden={tab !== "faculty"}
        role="tabpanel"
        aria-labelledby="how-path-faculty"
      >
        <FacultyShowcase embedded />
      </div>
    </section>
  );
}
