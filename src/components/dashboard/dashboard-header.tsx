"use client";

import { MentorPhoto } from "@/components/ui/mentor-photo";
import { receiptDay } from "@/lib/premium-receipt";
import { cn } from "@/lib/utils";
import { ArrowRight, ArrowUpRight, CalendarClock, Crown, Eye, Lock, MapPin, Users } from "lucide-react";
import Link from "next/link";

export function DashboardHeader({
  name,
  firstName,
  greeting,
  photoUrl,
  designation,
  place,
  subjects,
  premium,
  expiresAt,
  demoAttention,
  openCount,
  bookedCount,
  weekViews,
  onParents,
  onHours,
  onViews,
}: {
  name: string;
  firstName: string;
  greeting: string;
  photoUrl?: string | null;
  designation?: string;
  place?: string;
  subjects: string[];
  premium: boolean;
  expiresAt?: string;
  demoAttention: number;
  openCount: number;
  bookedCount: number;
  /** null while loading */
  weekViews: number | null;
  onParents: () => void;
  onHours: () => void;
  onViews: () => void;
}) {
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  const soft = premium ? "text-white/60" : "text-muted";
  const strong = premium ? "text-white" : "text-ink";
  const divider = premium ? "border-white/10" : "border-hairline";
  const stat = cn(
    "group flex min-w-0 flex-col px-2.5 py-3.5 text-left transition focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-coral sm:px-6 sm:py-4",
    premium ? "hover:bg-white/[0.05]" : "hover:bg-cream",
  );
  const value = cn("mt-1.5 text-[26px] font-semibold leading-none tracking-tight tabular-nums sm:text-[30px]", strong);
  const hint = cn("mt-1.5 text-[11px] leading-snug sm:text-xs", soft);
  const statLabel = (Icon: typeof Eye, text: string, locked = false) => (
    <span className={cn("flex w-full items-center gap-1 whitespace-nowrap text-[11.5px] font-medium sm:gap-1.5 sm:text-[13px]", soft)}>
      <Icon className={cn("hidden h-4 w-4 shrink-0 sm:block", premium ? "text-[#e8c36a]" : "text-coral-dark")} />
      <span className="truncate">{text}</span>
      {locked ? (
        <Lock className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
      ) : (
        <ArrowUpRight className="ml-auto hidden h-4 w-4 shrink-0 opacity-40 transition group-hover:opacity-100 sm:block" />
      )}
    </span>
  );
  const shown = subjects.slice(0, 3);

  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl border shadow-[0_8px_24px_rgba(26,35,28,0.06)]",
        premium ? "border-ink bg-ink" : "border-hairline bg-white",
      )}
    >
      <div
        className={cn(
          "relative isolate overflow-hidden px-4 py-5 sm:px-6 sm:py-7",
          premium ? "bg-[linear-gradient(115deg,#1a231c_45%,#2c2a1c_100%)]" : "bg-[linear-gradient(115deg,#fff1e4_0%,#fff8f0_55%,#fffaf5_100%)]",
        )}
      >
        <svg
          aria-hidden
          viewBox="0 0 400 240"
          fill="none"
          className={cn(
            "pointer-events-none absolute -right-16 top-1/2 -z-10 h-[260px] w-auto -translate-y-1/2 sm:right-0",
            premium ? "text-[#e8c36a]/20" : "text-coral/30",
          )}
        >
          {[50, 90, 130, 170, 210].map((r) => (
            <circle key={r} cx="300" cy="120" r={r} stroke="currentColor" />
          ))}
        </svg>

        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-4 sm:gap-5">
            <div className="relative shrink-0">
              <div className={cn("rounded-xl p-[3px]", premium ? "bg-[#e8c36a]" : "bg-white shadow-[0_4px_14px_rgba(239,122,40,0.18)]")}>
                <MentorPhoto name={name} imageUrl={photoUrl} size="lg" rounded="lg" showInitials priority className="h-16 w-16 sm:h-20 sm:w-20" />
              </div>
              {premium ? (
                <span className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-md border-2 border-ink bg-[#e8c36a] text-ink">
                  <Crown className="h-3 w-3" strokeWidth={2.5} />
                </span>
              ) : null}
            </div>
            <div className="min-w-0">
              {premium ? (
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                  <span className="rounded border border-[#e8c36a]/50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[#e8c36a]">
                    Premium mentor
                  </span>
                  {expiresAt ? <span className={soft}>Active until {receiptDay(expiresAt)}</span> : null}
                </p>
              ) : (
                <p className="text-xs font-medium text-[#b85a1a]">{today}</p>
              )}
              <h1 className={cn("mt-1.5 text-[22px] font-semibold leading-tight tracking-tight sm:text-[30px]", strong)}>
                {greeting}, <span className="break-words">{firstName}</span>
              </h1>
              <div className={cn("mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] sm:text-sm", soft)}>
                {designation ? <span className={cn("font-medium", premium ? "text-white/85" : "text-ink/80")}>{designation}</span> : null}
                {place ? (
                  <span className="inline-flex min-w-0 items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{place}</span>
                  </span>
                ) : null}
                {shown.length ? (
                  <span className="hidden flex-wrap gap-1.5 sm:flex">
                    {[...shown, ...(subjects.length > 3 ? [`+${subjects.length - 3}`] : [])].map((s) => (
                      <span
                        key={s}
                        className={cn(
                          "rounded px-1.5 py-0.5 text-xs font-medium",
                          premium ? "bg-white/10 text-white/80" : "bg-white/80 text-ink/70 ring-1 ring-inset ring-hairline",
                        )}
                      >
                        {s}
                      </span>
                    ))}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
          <Link
            href="/board"
            className={cn(
              "group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition",
              premium
                ? "bg-[#e8c36a] text-ink hover:bg-[#f0d188]"
                : "bg-ink text-white shadow-[0_6px_16px_rgba(26,35,28,0.18)] hover:bg-ink/85",
            )}
          >
            View parent requirements
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>

      <div className={cn("grid grid-cols-3 border-t", divider)}>
        <button
          type="button"
          onClick={onParents}
          className={stat}
          aria-label={premium ? `Parent looking, ${demoAttention} demo booked` : "Parent looking, count hidden. Open Premium"}
        >
          {statLabel(Users, "Parent looking", !premium)}
          <span className={cn(value, "w-fit", !premium && "pointer-events-none select-none blur-[8px]")} aria-hidden={!premium}>
            {demoAttention}
          </span>
          {demoAttention > 0 ? (
            <span className={cn("mt-1.5 flex items-center gap-1.5 text-[11px] font-bold leading-snug sm:text-xs", premium ? "text-[#ff8a80]" : "text-red-600")}>
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-80 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
              </span>
              Demo booked
            </span>
          ) : (
            <span className={hint}>Booking · Demo</span>
          )}
        </button>
        <button type="button" onClick={onHours} className={cn(stat, "border-l", divider)}>
          {statLabel(CalendarClock, "Open hours")}
          <span className={value}>{openCount}</span>
          <span className={hint}>{bookedCount ? `${bookedCount} booked` : "Parents can book"}</span>
        </button>
        <button type="button" onClick={onViews} className={cn(stat, "border-l", divider)}>
          {statLabel(Eye, "Profile views")}
          <span className={value}>{weekViews ?? "—"}</span>
          <span className={hint}>Last 7 days</span>
        </button>
      </div>
    </section>
  );
}
