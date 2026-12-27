"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { MentorPhoto } from "@/components/ui/mentor-photo";
import { PremiumMentorBadge } from "@/components/ui/mentor-status-badges";
import { trackPremiumFunnel } from "@/lib/premium-funnel";
import { formatHourlyRate, type Teacher } from "@/lib/teachers";
import { cn } from "@/lib/utils";
import { ArrowRight, Clock3, X, Zap } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const STORAGE_KEY = "mentr_home_premium_popup_dismissed_at";
const COOLDOWN_MS = 5 * 60 * 1000;
const SHOW_DELAY_MS = 900;
const MENTOR_LIMIT = 10;

function canShowPopup(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return true;
    const ts = Number(raw);
    if (!Number.isFinite(ts)) return true;
    return Date.now() - ts >= COOLDOWN_MS;
  } catch {
    return true;
  }
}

function markDismissed() {
  try {
    localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    /* private mode / blocked storage */
  }
}

function displayName(name: string): string {
  const cleaned = name.replace(/\s+/g, " ").trim();
  const parts = cleaned.split(" ");
  if (parts.length >= 4) {
    const mid = Math.floor(parts.length / 2);
    const a = parts.slice(0, mid).join(" ").toLowerCase();
    const b = parts.slice(mid).join(" ").toLowerCase();
    if (a === b) return parts.slice(0, mid).join(" ");
  }
  return cleaned;
}

function primarySubject(teacher: Teacher): string {
  return (
    teacher.subjects[0] ||
    teacher.subjectLine.split("&")[0]?.trim() ||
    "Tutor"
  );
}

function uniqueTeachers(list: Teacher[]): Teacher[] {
  const seen = new Set<string>();
  const out: Teacher[] = [];
  for (const teacher of list) {
    if (!teacher?.id || seen.has(teacher.id)) continue;
    seen.add(teacher.id);
    out.push(teacher);
  }
  return out;
}

function premiumFirst(list: Teacher[]): Teacher[] {
  const unique = uniqueTeachers(list);
  return [
    ...unique.filter((t) => t.premium),
    ...unique.filter((t) => !t.premium),
  ];
}

async function fetchTeacherList(url: string): Promise<Teacher[]> {
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = (await res.json()) as { teachers?: Teacher[] };
  return Array.isArray(data.teachers) ? data.teachers : [];
}

async function loadReadyMentors(): Promise<Teacher[]> {
  const merged: Teacher[] = [];
  try {
    merged.push(...(await fetchTeacherList("/api/teachers/featured")));
  } catch {
    /* public list can still fill the strip */
  }

  if (uniqueTeachers(merged).length < MENTOR_LIMIT) {
    try {
      merged.push(...(await fetchTeacherList("/api/teachers/public")));
    } catch {
      /* featured list is enough */
    }
  }

  return premiumFirst(merged).slice(0, MENTOR_LIMIT);
}

function MentorScrollCard({ teacher }: { teacher: Teacher }) {
  const name = displayName(teacher.name);
  const subject = primarySubject(teacher);
  const rate = formatHourlyRate(teacher.hourlyRate);

  return (
    <Link
      href={`/teachers/${teacher.id}`}
      className="home-premium-mentor-card group relative block h-[132px] w-[118px] shrink-0 sm:h-[180px] sm:w-[158px]"
    >
      <div className="home-premium-mentor-card-inner absolute inset-0 flex flex-col overflow-hidden rounded-xl border border-hairline bg-white shadow-[0_8px_24px_rgba(26,35,28,0.06)]">
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <MentorPhoto
            name={name}
            imageUrl={teacher.imageUrl}
            size="fill"
            rounded="md"
            className="!rounded-none object-cover"
            showInitials
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
          {teacher.premium ? (
            <div className="absolute left-1.5 top-1.5">
              <PremiumMentorBadge size="sm" />
            </div>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-col justify-center px-2 py-1.5 sm:px-2.5 sm:py-2">
          <p className="truncate text-[10px] font-bold leading-tight text-ink sm:text-xs">
            {name}
          </p>
          <p className="truncate text-[9px] font-medium text-muted sm:text-[10px]">
            {subject}
            {rate ? ` · ${rate}` : ""}
          </p>
        </div>
      </div>
    </Link>
  );
}

function MentorMarquee({ mentors }: { mentors: Teacher[] }) {
  if (mentors.length === 0) {
    return (
      <div className="flex h-[132px] items-center justify-center rounded-xl border border-hairline bg-cream sm:h-[180px]">
        <p className="text-xs text-muted sm:text-sm">Loading tutors…</p>
      </div>
    );
  }

  const loop = [...mentors, ...mentors];

  return (
    <div className="home-premium-marquee relative overflow-hidden rounded-xl border border-hairline bg-cream py-2.5 sm:py-4">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-cream to-transparent sm:w-14" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-cream to-transparent sm:w-14" />
      <div className="home-premium-marquee-track flex w-max gap-2.5 px-2.5 sm:gap-4 sm:px-4">
        {loop.map((t, i) => (
          <MentorScrollCard key={`${t.id}-${i}`} teacher={t} />
        ))}
      </div>
    </div>
  );
}

export function HomePremiumPopup() {
  const { user, loading, openRoleChooser } = useAuth();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mentors, setMentors] = useState<Teacher[]>([]);
  const trackedShow = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (loading || !mounted) return;
    // Logged-in parents already have the full search experience
    if (user?.role === "parent") return;
    if (!canShowPopup()) return;

    const timer = window.setTimeout(() => {
      setOpen(true);
      if (!trackedShow.current) {
        trackedShow.current = true;
        trackPremiumFunnel("offer_shown", "home_popup");
      }
    }, SHOW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [loading, mounted, user?.role]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void loadReadyMentors().then((list) => {
      if (!cancelled) setMentors(list);
    });
    return () => {
      cancelled = true;
    };
  }, [open]);

  const dismiss = useCallback(() => {
    trackPremiumFunnel("offer_dismissed", "home_popup");
    markDismissed();
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, dismiss]);

  const isFaculty = Boolean(user && user.role !== "parent");
  const showGuestCtas = !user;

  if (!mounted || !open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[190] flex items-end justify-center p-0 sm:items-center sm:p-4"
      data-home-premium-popup
    >
      <button
        type="button"
        className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
        aria-label="Dismiss"
        onClick={dismiss}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="home-premium-popup-title"
        className={cn(
          "home-premium-glass-card relative z-10 flex max-h-[min(90dvh,920px)] w-full max-w-[640px] flex-col overflow-hidden",
          "rounded-t-2xl border border-hairline sm:rounded-2xl",
          "champs-pop",
        )}
      >
        <button
          type="button"
          onClick={dismiss}
          className="absolute right-2.5 top-2.5 z-20 flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-cream text-ink transition hover:bg-cream-band sm:right-4 sm:top-4 sm:h-9 sm:w-9"
          aria-label="Close"
        >
          <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.25} />
        </button>

        <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-4 pt-5 sm:px-8 sm:pb-8 sm:pt-9">
          <h2
            id="home-premium-popup-title"
            className="max-w-[20ch] pr-9 text-[1.35rem] font-semibold leading-[1.12] tracking-tight text-ink sm:pr-10 sm:text-[2.15rem]"
          >
            In a hurry? Need an{" "}
            <span className="text-coral">instant tutor</span>
          </h2>

          <p className="mt-2 max-w-[44ch] text-[12.5px] leading-relaxed text-muted sm:mt-3.5 sm:text-[15px]">
            Drop your requirement to our premium tutors now — they respond
            fast when you need someone today. Prefer to browse first? Take your
            time, compare profiles, and choose with confidence.
          </p>

          <div className="mt-4 sm:mt-6">
            <div className="mb-2 flex items-center justify-between gap-2 sm:mb-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted sm:text-[11px]">
                Tutors ready for you
              </p>
              <span className="inline-flex items-center gap-1 text-[9px] font-medium text-coral-dark sm:text-[10px]">
                <Zap className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                Live profiles
              </span>
            </div>
            <MentorMarquee mentors={mentors} />
          </div>

          {showGuestCtas ? (
            <div className="mt-4 flex flex-col gap-2 sm:mt-6 sm:gap-3">
              <Link
                href="/premiummentors"
                onClick={() => {
                  trackPremiumFunnel("offer_upgrade", "home_popup");
                  markDismissed();
                  setOpen(false);
                }}
                className={cn(
                  "group relative flex h-10 items-center justify-center gap-2 overflow-hidden rounded-lg sm:h-12",
                  "bg-coral text-[13px] font-semibold text-white sm:text-[14px]",
                  "transition hover:bg-coral-dark active:scale-[0.99]",
                )}
              >
                <span className="relative z-10">Explore premium tutors</span>
                <ArrowRight className="relative z-10 h-3.5 w-3.5 sm:h-4 sm:w-4 transition group-hover:translate-x-0.5" />
              </Link>

              <button
                type="button"
                onClick={() => {
                  trackPremiumFunnel("offer_upgrade", "home_popup");
                  markDismissed();
                  setOpen(false);
                  openRoleChooser("/search");
                }}
                className={cn(
                  "flex h-9 items-center justify-center gap-2 rounded-lg sm:h-11",
                  "border border-hairline bg-cream text-[12px] font-semibold text-ink sm:text-[13px]",
                  "transition hover:bg-cream-band",
                )}
              >
                <Clock3 className="h-3 w-3 text-coral sm:h-3.5 sm:w-3.5" />
                Have enough time? Login, search &amp; compare
              </button>
            </div>
          ) : isFaculty ? (
            <p className="mt-4 text-center text-[11px] text-muted sm:mt-6 sm:text-xs">
              Parents see this when they need a tutor fast.
            </p>
          ) : null}
        </div>
      </div>
    </div>,
    document.body,
  );
}
