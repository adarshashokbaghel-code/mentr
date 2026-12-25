"use client";

import { fetchAptitudeSample } from "@/lib/developer-pro/aptitude-catalog-client";
import type { AptitudeQuestion } from "@/lib/developer-pro/aptitude";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

const KEYS = ["A", "B", "C", "D"] as const;

export function AptitudeMcqDemo({
  variant = "light",
}: {
  variant?: "light" | "premium";
}) {
  const [q, setQ] = useState<AptitudeQuestion | null>(null);
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    const ac = new AbortController();
    void fetchAptitudeSample(ac.signal)
      .then(setQ)
      .catch(() => undefined);
    return () => ac.abort();
  }, []);

  if (!q?.options) return null;

  const premium = variant === "premium";

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[6px] border border-rule",
        premium ? "bg-loop-card/85 backdrop-blur-[10px]" : "bg-loop-card",
      )}
    >
      <div className="px-4 py-3.5">
        <p className="font-loop-mono text-[10px] tracking-[0.16em] text-cobalt-500 uppercase">
          Try one
        </p>
        <p className="mt-1.5 font-loop text-[16px] font-medium tracking-[-0.02em] text-type">
          {q.title}
        </p>
        <p className="mt-1 font-loop text-[13px] leading-5 text-quiet">{q.blurb}</p>
      </div>
      <div>
        {q.options.map((opt, i) => {
          const show = picked != null;
          const correct = show && q.answerIndex === i;
          const wrong = show && picked === i && !correct;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => setPicked(i)}
              className={cn(
                "flex w-full items-center gap-3 border-t border-rule/80 px-4 py-3 text-left transition",
                correct && "bg-emerald-50",
                wrong && "bg-orange-50",
                !show && "hover:bg-field",
              )}
            >
              <span
                className={cn(
                  "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] border font-loop-mono text-[11px]",
                  correct
                    ? "border-emerald-500 bg-emerald-500 text-white"
                    : "border-rule text-quiet",
                )}
              >
                {KEYS[i] ?? i + 1}
              </span>
              <span className="min-w-0 flex-1 font-loop text-[14px] text-type">{opt}</span>
              {correct ? (
                <span className="font-loop-mono text-[10px] tracking-[0.12em] text-emerald-700 uppercase">
                  Correct
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
