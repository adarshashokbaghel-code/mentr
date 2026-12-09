"use client";

import { cn } from "@/lib/utils";
import { Flame, Layers2, Timer } from "lucide-react";

/** Loop theme difficulty strokes — matches sheet pills (cobalt / ember). */
export const LOOP_EASY = "#7eb6ff"; // cobalt-300
export const LOOP_MEDIUM = "#0076ff"; // cobalt-500
export const LOOP_HARD = "#f97316"; // ember-500

export type PackStats = {
  easy: number;
  medium: number;
  hard: number;
  patterns: number;
  hot: number;
  band: string;
  readMins: number;
  topics: [string, number][];
};

export function PackProgressRing({
  stats,
  className,
}: {
  stats: PackStats;
  className?: string;
}) {
  const total = stats.easy + stats.medium + stats.hard;
  const hotRatio = total > 0 ? Math.min(1, stats.hot / total) : 0;
  const focusTags = stats.topics.slice(0, 5);

  const segments = [
    { key: "e", color: LOOP_EASY, n: stats.easy, label: "Easy" },
    { key: "m", color: LOOP_MEDIUM, n: stats.medium, label: "Medium" },
    { key: "h", color: LOOP_HARD, n: stats.hard, label: "Hard" },
  ] as const;

  return (
    <div
      className={cn(
        "flex w-full min-w-0 flex-col gap-4 min-[900px]:flex-row min-[900px]:items-stretch min-[900px]:gap-0",
        className,
      )}
    >
      {/* Middle — pack story, not empty KPI tiles */}
      <div className="pack-signal min-[900px]:flex-1 min-[900px]:px-5 min-[1100px]:px-8">
        <div className="pack-signal-panel">
          <div className="pack-signal-head">
            <p className="pack-signal-eyebrow">What you&apos;ll train</p>
            <p className="pack-signal-meta">
              <Layers2 className="h-3 w-3" aria-hidden />
              <span>
                {stats.patterns} pattern{stats.patterns === 1 ? "" : "s"}
              </span>
            </p>
          </div>

          <div className="pack-focus-tags" aria-label="Top topics in this pack">
            {focusTags.length === 0 ? (
              <span className="pack-focus-empty">Topics appear as the pack grows</span>
            ) : (
              focusTags.map(([tag, count], i) => (
                <span
                  key={tag}
                  className="pack-focus-tag"
                  data-rank={i === 0 ? "lead" : undefined}
                >
                  <span className="pack-focus-tag-name">{tag}</span>
                  <span className="pack-focus-tag-count">{count}</span>
                </span>
              ))
            )}
          </div>

          <div className="pack-signal-foot">
            <div className="pack-heat" title={`${stats.hot} of ${total} trending`}>
              <div className="pack-heat-label">
                <Flame className="h-3 w-3" aria-hidden />
                <span>Heat</span>
                <span className="pack-heat-value">
                  {stats.hot}/{total}
                </span>
              </div>
              <div className="pack-heat-track" aria-hidden>
                <span className="pack-heat-fill" style={{ width: `${hotRatio * 100}%` }} />
              </div>
            </div>

            <div className="pack-read">
              <Timer className="h-3 w-3" aria-hidden />
              <span className="pack-read-value">~{stats.readMins}m</span>
              <span className="pack-read-label">editorial</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right — difficulty mix */}
      <div className="pack-diff min-w-0 min-[900px]:w-[240px] min-[1100px]:w-[260px]">
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-loop text-[22px] font-medium leading-none tracking-[-0.04em] text-type tabular-nums max-[390px]:text-[20px]">
            {total}
            <span className="ml-1.5 font-loop text-[12px] font-normal tracking-normal text-quiet">
              in pack
            </span>
          </p>
          <p className="truncate font-loop-mono text-[10px] uppercase tracking-[0.12em] text-faint">
            {stats.band}
          </p>
        </div>

        <div
          className="pack-diff-track mt-3 flex h-[4px] overflow-hidden rounded-[1px] bg-rule"
          role="img"
          aria-label={`Difficulty mix: ${stats.easy} easy, ${stats.medium} medium, ${stats.hard} hard`}
        >
          {total === 0 ? null : (
            segments
              .filter((s) => s.n > 0)
              .map((s) => (
                <span
                  key={s.key}
                  className="h-full"
                  style={{
                    width: `${(s.n / total) * 100}%`,
                    background: s.color,
                  }}
                />
              ))
          )}
        </div>

        <ul className="mt-3 flex items-center gap-4">
          {segments.map((s) => (
            <li
              key={s.key}
              className="flex items-center gap-1.5 font-loop text-[12px] text-quiet"
            >
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-[1px]"
                style={{ background: s.color }}
                aria-hidden
              />
              <span className="sr-only">{s.label}</span>
              <span aria-hidden className="text-faint">
                {s.label[0]}
              </span>
              <span className="font-loop-mono text-[12px] tabular-nums text-type">{s.n}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
