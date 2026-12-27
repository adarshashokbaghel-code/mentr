"use client";

import { BookDemoButton } from "@/components/demo/book-demo-button";
import { MentorPhoto } from "@/components/ui/mentor-photo";
import {
  MentorStatusBadges,
  PremiumMentorBadge,
} from "@/components/ui/mentor-status-badges";
import {
  fetchPremiumTeachers,
  formatHourlyRate,
  modeLabels,
  type Teacher,
} from "@/lib/teachers";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  BadgeCheck,
  Globe2,
  Home,
  MapPin,
  ShieldCheck,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const PREVIEW_LIMIT = 12;
const CARD_WIDTH = "w-[220px] sm:w-[240px] lg:w-[260px]";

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

function PremiumBrowseCard({ teacher }: { teacher: Teacher }) {
  const name = displayName(teacher.name);
  const subject = primarySubject(teacher);
  const rate = formatHourlyRate(teacher.hourlyRate);
  const modes = modeLabels(teacher);
  const profileHref = `/teachers/${teacher.id}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-hairline/10 bg-white">
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-band">
        <Link href={profileHref} className="absolute inset-0 block">
          <MentorPhoto
            name={name}
            initials={teacher.initials}
            kind={teacher.kind}
            imageUrl={teacher.imageUrl}
            size="fill"
            showInitials
            rounded="xl"
            className="!absolute !inset-0 !h-full !w-full !rounded-none !border-0 object-cover object-top"
            alt=""
          />
        </Link>

        <div className="absolute left-2 top-2 z-10">
          <PremiumMentorBadge size="sm" label="Premium" />
        </div>

        {rate ? (
          <span className="absolute bottom-2 right-2 z-10 rounded-md bg-white/95 px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-ink">
            {rate}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1">
            <Link
              href={profileHref}
              className="min-w-0 truncate text-[13px] font-bold tracking-tight text-ink transition hover:text-coral"
            >
              {name}
            </Link>
            {teacher.verified ? (
              <MentorStatusBadges verified size="sm" />
            ) : null}
          </div>
          <p className="mt-0.5 truncate text-[11px] font-semibold text-coral">
            {subject}
            {teacher.experienceYears > 0
              ? ` · ${teacher.experienceYears} yrs`
              : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-medium text-muted">
          <span className="inline-flex max-w-full items-center gap-0.5 truncate">
            <MapPin className="h-2.5 w-2.5 shrink-0 text-muted" />
            <span className="truncate">
              {teacher.locality || teacher.area || "Online"}
            </span>
          </span>
          {modes.slice(0, 1).map((m) => (
            <span
              key={m}
              className="inline-flex items-center gap-0.5 rounded-lg bg-cream px-1.5 py-px font-semibold text-ink"
            >
              {m === "Online" ? (
                <Globe2 className="h-2.5 w-2.5 text-muted" />
              ) : (
                <Home className="h-2.5 w-2.5 text-muted" />
              )}
              {m}
            </span>
          ))}
        </div>

        <div className="mt-auto grid grid-cols-2 gap-1.5 pt-0.5">
          <BookDemoButton
            teacher={{
              id: teacher.id,
              name: teacher.name,
              subjects: teacher.subjects,
            }}
            label="Book demo"
            className="inline-flex h-9 w-full items-center justify-center whitespace-nowrap rounded-lg bg-coral px-2 text-[11px] font-bold text-white hover:bg-coral-dark"
          />
          <Link
            href={profileHref}
            className="inline-flex h-9 w-full items-center justify-center whitespace-nowrap rounded-lg border border-hairline/10 bg-cream px-2 text-[11px] font-bold text-ink hover:border-ink/25"
          >
            Profile
          </Link>
        </div>
      </div>
    </article>
  );
}

function PremiumCarousel({ mentors }: { mentors: Teacher[] }) {
  const loop = useMemo(() => {
    if (mentors.length === 0) return [];
    const copies = mentors.length >= 6 ? 2 : mentors.length >= 3 ? 3 : 4;
    return Array.from({ length: copies }, () => mentors).flat();
  }, [mentors]);

  if (mentors.length === 0) return null;

  const durationSec = Math.max(24, mentors.length * 5);

  return (
    <div className="relative mt-6 sm:mt-8">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-white to-transparent sm:w-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-white to-transparent sm:w-10" />

      <div className="overflow-hidden">
        <div
          className="flex w-max gap-3 py-1 animate-marquee sm:gap-4"
          style={{ animationDuration: `${durationSec}s` }}
        >
          {loop.map((t, i) => (
            <div key={`${t.id}-${i}`} className={cn("shrink-0", CARD_WIDTH)}>
              <PremiumBrowseCard teacher={t} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Homepage Premium strip — compact auto-scroll carousel.
 */
export function PremiumMentorsBrowse({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const [mentors, setMentors] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void fetchPremiumTeachers().then(({ teachers, failed }) => {
      if (cancelled) return;
      if (!failed) setMentors(teachers.slice(0, PREVIEW_LIMIT));
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const Shell = embedded ? "div" : "section";

  return (
    <Shell
      className="relative overflow-hidden bg-white"
      aria-labelledby="premium-browse-heading"
    >
      <div
        className={
          embedded
            ? "relative mx-auto max-w-[1400px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8"
            : "relative mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8"
        }
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <div className="max-w-2xl">
            {embedded ? (
              <h2 id="premium-browse-heading" className="sr-only">
                100% verified tutors, ready to connect
              </h2>
            ) : (
              <>
                <p className="text-sm font-semibold text-coral">Premium mentors</p>
                <h2
                  id="premium-browse-heading"
                  className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl"
                >
                  100% verified tutors, ready to connect
                </h2>
              </>
            )}
            <p
              className={cn(
                "max-w-[52ch] text-sm leading-relaxed text-muted",
                embedded ? "mt-0" : "mt-2",
              )}
            >
              Hand-checked Premium mentors with complete profiles. Browse free,
              connect with or without login — no agency fee.
            </p>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] font-semibold text-ink/80">
              <li className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-sage" />
                Identity verified
              </li>
              <li className="inline-flex items-center gap-1.5">
                <BadgeCheck className="h-3.5 w-3.5 text-sage" />
                Premium badge
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-coral" />
                Fast response
              </li>
            </ul>
          </div>
        </div>

        {loading && mentors.length === 0 ? (
          <div className="mt-6 flex gap-3 overflow-hidden sm:gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "aspect-[3/4] shrink-0 animate-pulse rounded-2xl bg-cream-band",
                  CARD_WIDTH,
                )}
              />
            ))}
          </div>
        ) : mentors.length > 0 ? (
          <PremiumCarousel mentors={mentors} />
        ) : (
          <div className="mt-6 rounded-2xl border border-hairline/10 bg-cream px-4 py-10 text-center text-sm text-muted sm:px-5 sm:py-12">
            Premium mentors will appear here soon.{" "}
            <Link
              href="/premiummentors"
              className="font-semibold text-coral underline-offset-2 hover:underline"
            >
              Open the Premium page
            </Link>
          </div>
        )}

        {mentors.length > 0 ? (
          <div className="mt-6 flex justify-center">
            <Link
              href="/premiummentors"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-coral px-5 text-sm font-bold text-white shadow-[0_8px_24px_rgba(26,35,28,0.06)] hover:bg-coral-dark"
            >
              See full Premium directory
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : null}
      </div>
    </Shell>
  );
}
