"use client";

/**
 * Parent acquisition landing for /parents.
 * Signup, in-page tutor search, and SEO copy stay on this page.
 */

import { useAuth } from "@/components/auth/auth-provider";
import { FacultyAuthForm } from "@/components/auth/faculty-auth-form";
import { ParentActionLink } from "@/components/auth/role-guard-link";
import { BookDemoButton } from "@/components/demo/book-demo-button";
import { Footer } from "@/components/landing/footer";
import {
  LpBlob,
  LpGridBg,
  LpLiveDot,
} from "@/components/landing/lp/shared";
import { Navbar } from "@/components/landing/navbar";
import { PostRequirementButton } from "@/components/requirements/post-requirement-cta";
import { SearchTeacherCard } from "@/components/search/search-teacher-card";
import { ShortlistProvider } from "@/components/search/shortlist-context";
import { BrowserFrame } from "@/components/ui/browser-frame";
import { Button } from "@/components/ui/button";
import { MentorPhoto } from "@/components/ui/mentor-photo";
import { PremiumMentorBadge } from "@/components/ui/mentor-status-badges";
import { TestimonialAvatar } from "@/components/ui/testimonial-avatar";
import { useTestimonialNames } from "@/hooks/use-testimonial-names";
import { PARENT_LP_TESTIMONIALS, testimonialName } from "@/lib/demo-users";
import { FAQS } from "@/lib/faqs";
import {
  getStoredAttribution,
  isPaidAdsLanding,
  trackMarketingEvent,
} from "@/lib/marketing-client";
import {
  getParentNeed,
  PARENT_NEED_CITIES,
  PARENT_NEED_LEVELS,
  PARENT_NEED_SUBJECTS,
  saveParentNeed,
  type ParentNeed,
} from "@/lib/parent-need";
import {
  fetchLiveTeachers,
  fetchReelTeachers,
  searchTeachers,
  type Teacher,
} from "@/lib/teachers";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Check,
  MapPin,
  Plus,
  Search,
} from "lucide-react";
import Link from "next/link";
import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export type ParentAcquireIntent = "default" | "browse" | "instant";

export const PARENT_PAGE_FAQS = FAQS.filter((item) =>
  [
    "How do parents contact a teacher?",
    "Can I post my requirement instead of searching?",
    "Are teachers verified?",
    "Does Mentr charge parents or faculty?",
    "Is Mentr free for parents?",
    "Where does Mentr work?",
    "Why can't I see a teacher's number right away?",
  ].includes(item.question),
);

const POPULAR = [
  { label: "Maths tutors in Bengaluru", href: "/tutors/bengaluru/mathematics-tutors" },
  { label: "Physics tutors in Bengaluru", href: "/tutors/bengaluru/physics-tutors" },
  { label: "English tutors in Bengaluru", href: "/tutors/bengaluru/english-tutors" },
  { label: "Chemistry tutors in Bengaluru", href: "/tutors/bengaluru/chemistry-tutors" },
  { label: "Biology tutors in Bengaluru", href: "/tutors/bengaluru/biology-tutors" },
  { label: "Coding tutors in Bengaluru", href: "/tutors/bengaluru/coding-tutors" },
  { label: "All tutors in Bengaluru", href: "/tutors/bengaluru" },
  { label: "Online tutors", href: "/find-online-tutors" },
  { label: "Tutors near me", href: "/find-tutors-near-me" },
] as const;

const HOW = [
  {
    title: "Create a free account",
    body: "Parents search, compare, and book a demo with no platform fee.",
  },
  {
    title: "Pick subject, class, city",
    body: "See verified tutors on this page, or browse the full directory.",
  },
  {
    title: "Book a demo, then WhatsApp",
    body: "The tutor confirms. You agree fees directly. Mentr takes nothing.",
  },
] as const;

function TutorCard({
  teacher,
  showPhoto,
  priority,
  onPhotoSettled,
}: {
  teacher: Teacher;
  showPhoto: boolean;
  priority: boolean;
  onPhotoSettled: (id: string) => void;
}) {
  const name = teacher.name.replace(/\s+/g, " ").trim();
  const subject = teacher.subjects[0] || teacher.subjectLine;

  useEffect(() => {
    if (showPhoto && !teacher.imageUrl?.trim()) onPhotoSettled(teacher.id);
  }, [showPhoto, teacher.id, teacher.imageUrl, onPhotoSettled]);

  return (
    <article className="overflow-hidden rounded-xl border border-hairline/10 bg-white">
      <div className="tutor-photo relative h-32 bg-cream-band">
        <MentorPhoto
          name={name}
          initials={teacher.initials}
          kind={teacher.kind}
          imageUrl={showPhoto ? teacher.imageUrl : null}
          size="fill"
          showInitials={false}
          rounded="xl"
          className="!absolute !inset-0 !h-full !w-full !rounded-none !border-0"
          alt=""
          priority={priority}
          thumb={showPhoto}
          onSettled={showPhoto ? () => onPhotoSettled(teacher.id) : undefined}
        />
        {teacher.premium ? (
          <span className="absolute left-2.5 top-2.5">
            <PremiumMentorBadge size="sm" />
          </span>
        ) : null}
      </div>
      <div className="p-2.5">
        <p className="truncate text-sm font-bold text-ink">{name}</p>
        <p className="mt-0.5 truncate text-xs font-medium text-muted">{subject}</p>
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          <Link
            href={`/teachers/${teacher.id}`}
            className="inline-flex h-9 w-full items-center justify-center rounded-lg border border-hairline/10 bg-cream px-2 text-xs font-bold text-ink hover:border-ink/25"
          >
            View profile
          </Link>
          <BookDemoButton
            teacher={{ id: teacher.id, name, subjects: teacher.subjects }}
            label="Book demo"
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-coral px-2 text-xs font-bold text-white hover:bg-coral-dark"
          />
        </div>
      </div>
    </article>
  );
}

function useWideTutorReel() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(min-width: 1024px)");
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(min-width: 1024px)").matches,
    () => false,
  );
}

function TutorReel() {
  const [tutors, setTutors] = useState<Teacher[]>([]);
  const [ready, setReady] = useState(false);
  const [photoSlots, setPhotoSlots] = useState(2);
  const settledRef = useRef(new Set<string>());
  const wide = useWideTutorReel();
  const tutorKey = tutors.map((teacher) => teacher.id).join("|");
  const [slotKey, setSlotKey] = useState(tutorKey);
  if (slotKey !== tutorKey) {
    setSlotKey(tutorKey);
    setPhotoSlots(2);
    settledRef.current = new Set();
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { teachers } = await fetchReelTeachers();
      if (cancelled) return;
      setTutors(teachers);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const onPhotoSettled = useCallback(
    (id: string) => {
      const settled = settledRef.current;
      if (settled.has(id)) return;
      settled.add(id);
      setPhotoSlots((current) => {
        const windowIds = tutors.slice(0, current).map((teacher) => teacher.id);
        if (windowIds.length === 0) return current;
        if (!windowIds.every((windowId) => settled.has(windowId))) return current;
        return Math.min(tutors.length, current + 2);
      });
    },
    [tutors],
  );

  const revealed = new Set(tutors.slice(0, photoSlots).map((teacher) => teacher.id));
  const priorityIds = new Set(tutors.slice(0, 2).map((teacher) => teacher.id));

  if (!ready) {
    return (
      <div className="grid grid-cols-2 gap-3 p-3">
        <div className="h-44 animate-pulse rounded-xl bg-cream-band" />
        <div className="h-44 animate-pulse rounded-xl bg-cream-band" />
      </div>
    );
  }

  const slide = tutors.length > 1 ? [...tutors, ...tutors] : tutors;
  const glideSeconds = Math.max(24, tutors.length * 4);

  if (!wide) {
    return (
      <div className="max-w-full overflow-hidden p-3">
        <style>{`@keyframes tutor-glide{from{transform:translateX(0)}to{transform:translateX(-50%)}}.tutor-photo img{object-fit:contain !important;object-position:center center;}@media (prefers-reduced-motion:reduce){.tutor-glide-track{animation:none !important;}}`}</style>
        <div
          className={tutors.length > 1 ? "tutor-glide-track flex w-max gap-3" : "flex gap-3"}
          style={
            tutors.length > 1
              ? { animation: `tutor-glide ${glideSeconds}s linear infinite` }
              : undefined
          }
        >
          {slide.map((teacher, index) => (
            <div
              key={`${teacher.id}-m-${index}`}
              className="w-[min(72vw,240px)] max-w-[240px] shrink-0"
            >
              <TutorCard
                teacher={teacher}
                showPhoto={revealed.has(teacher.id)}
                priority={priorityIds.has(teacher.id)}
                onPhotoSettled={onPhotoSettled}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const rows: Teacher[][] = [];
  for (let i = 0; i < tutors.length; i += 2) rows.push(tutors.slice(i, i + 2));
  const loop = rows.length > 1 ? [...rows, ...rows] : rows;

  return (
    <div className="h-[460px] overflow-hidden p-3">
      <style>{`@keyframes tutor-rise{from{transform:translateY(0)}to{transform:translateY(-50%)}}.tutor-photo img{object-fit:contain !important;object-position:center center;}`}</style>
      <div
        className={rows.length > 1 ? "flex flex-col gap-3" : "flex flex-col gap-3"}
        style={
          rows.length > 1
            ? { animation: `tutor-rise ${Math.max(28, rows.length * 5)}s linear infinite` }
            : undefined
        }
        onMouseEnter={(e) => {
          e.currentTarget.style.animationPlayState = "paused";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.animationPlayState = "running";
        }}
      >
        {loop.map((row, rowIndex) => (
          <div key={rowIndex} className="grid grid-cols-2 gap-3">
            {row.map((teacher) => (
              <TutorCard
                key={`${teacher.id}-${rowIndex}`}
                teacher={teacher}
                showPhoto={revealed.has(teacher.id)}
                priority={priorityIds.has(teacher.id)}
                onPhotoSettled={onPhotoSettled}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

const field =
  "h-12 w-full min-w-0 rounded-lg border border-hairline/10 bg-cream px-3.5 text-sm font-medium text-ink outline-none transition focus:border-ink/30 focus:ring-2 focus:ring-coral/20";

function ParentNeedForm({
  onShow,
}: {
  onShow: (need: ParentNeed) => void;
}) {
  const [need, setNeed] = useState<ParentNeed>({
    subject: "Mathematics",
    level: "Class 9–10",
    city: "Bengaluru",
    mode: "home",
  });

  useEffect(() => {
    const stored = getParentNeed();
    if (stored) {
      setNeed(stored);
      return;
    }
    if (isPaidAdsLanding()) {
      setNeed({
        subject: "Mathematics",
        level: "Class 9–10",
        city: "Online / any city",
        mode: "online",
      });
    }
  }, []);

  useEffect(() => {
    saveParentNeed(need);
  }, [need]);

  function showHere() {
    const ads = getStoredAttribution();
    const fromAd = ads?.kind === "ads";
    void trackMarketingEvent({
      type: "redirect",
      slug: fromAd ? ads.slug : "parents",
      kind: fromAd ? "ads" : "page",
      path: "/parents",
      href: "/parents",
    });
    onShow(need);
  }

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block min-w-0">
          <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
            <BookOpen className="h-3 w-3 text-coral" />
            Subject
          </span>
          <select
            className={field}
            value={need.subject}
            onChange={(e) =>
              setNeed((n) => ({ ...n, subject: e.target.value }))
            }
          >
            {PARENT_NEED_SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="block min-w-0">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted">
            Class
          </span>
          <select
            className={field}
            value={need.level}
            onChange={(e) => setNeed((n) => ({ ...n, level: e.target.value }))}
          >
            {PARENT_NEED_LEVELS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="block min-w-0">
          <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
            <MapPin className="h-3 w-3 text-coral" />
            Location
          </span>
          <select
            className={field}
            value={need.city}
            onChange={(e) => setNeed((n) => ({ ...n, city: e.target.value }))}
          >
            {PARENT_NEED_CITIES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="block min-w-0">
          <legend className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted">
            Preferred mode
          </legend>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                ["home", "At home"],
                ["online", "Online"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setNeed((n) => ({ ...n, mode: value }))}
                className={cn(
                  "h-12 min-w-0 rounded-lg border text-sm font-bold transition",
                  need.mode === value
                    ? "border-ink bg-ink text-white"
                    : "border-ink/10 bg-cream text-muted hover:border-ink/25",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="mt-4">
        <Button
          type="button"
          size="lg"
          onClick={showHere}
          className="h-12 w-full gap-2 text-[15px] font-bold shadow-[0_8px_24px_rgba(26,35,28,0.06)]"
        >
          <Search className="h-4 w-4" />
          Show tutors
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function ParentTestimonials() {
  const items = useTestimonialNames(PARENT_LP_TESTIMONIALS);

  return (
    <section className="border-b border-hairline bg-cream">
      <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold text-coral">From parents</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Found a tutor. Paid the tutor.
        </h2>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {items.map((item, index) => (
            <article
              key={index}
              className="flex flex-col rounded-2xl border border-hairline/10 bg-white p-5 sm:p-6"
            >
              <p className="flex-1 text-sm leading-relaxed text-ink sm:text-base">
                &ldquo;{item.quote}&rdquo;
              </p>
              <div className="mt-5 flex items-center gap-3 border-t border-hairline pt-4">
                <TestimonialAvatar name={item.name} className="h-10 w-10" />
                <div>
                  {testimonialName(item.name) ? (
                    <p className="text-sm font-bold text-ink">
                      {testimonialName(item.name)}
                    </p>
                  ) : null}
                  <p className="text-xs text-muted">{item.role}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ParentAcquireLanding({
  intent = "default",
}: {
  intent?: ParentAcquireIntent;
}) {
  const { user, loading: authLoading } = useAuth();
  const parentReady = user?.role === "parent";
  const [results, setResults] = useState<Teacher[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchFailed, setSearchFailed] = useState(false);
  const [catalog, setCatalog] = useState<Teacher[]>([]);

  const headline = parentReady
    ? "Find tutors for your child"
    : intent === "instant"
      ? "Create an account and get tutor pitches"
      : "Create an account and find tutors";

  async function showTutors(need: ParentNeed, tier: "premium" | "all" = "premium") {
    setSearching(true);
    setSearchFailed(false);
    const { teachers, failed } = await fetchLiveTeachers();
    setSearching(false);
    if (failed) {
      setSearchFailed(true);
      setResults([]);
      return;
    }
    setCatalog(teachers);
    const cityQuery = need.city !== "Online / any city" ? need.city : undefined;
    setResults(
      searchTeachers({
        teachers,
        subject: need.subject,
        query: cityQuery,
        mode: need.mode === "home" ? "inperson" : "online",
        mentorTier: tier,
        kind: "all",
      }),
    );
    window.requestAnimationFrame(() => {
      document
        .getElementById("tutor-results")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />
      <main id="main-content" className="w-full bg-cream" style={{ overflowX: "visible" }}>
        <section className="relative overflow-hidden border-b border-hairline bg-cream">
          <LpGridBg />
          <LpBlob
            color="rgba(235,228,255,0.7)"
            size={360}
            className="-left-32 -top-20"
          />
          <LpBlob
            color="rgba(255,241,228,0.8)"
            size={300}
            className="-right-24 bottom-0"
          />
          <LpBlob
            color="rgba(230,246,238,0.55)"
            size={220}
            className="right-1/3 top-1/2 hidden lg:block"
          />

          <div className="relative mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
            <div className="grid w-full min-w-0 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
              <div className="min-w-0 w-full max-w-full">
                <p className="text-center text-sm font-semibold text-coral lg:text-left">
                  For parents · Mentr
                </p>
                <h1 className="mt-2 text-center text-[1.75rem] font-bold leading-[1.08] tracking-tight text-balance text-ink sm:text-4xl lg:text-left lg:text-[46px] lg:leading-[1.05]">
                  {headline}
                  <span className="mt-2.5 block text-lg font-semibold leading-snug text-coral sm:text-xl lg:text-[1.65rem]">
                    Free for parents. No commission.
                  </span>
                </h1>
                <p className="mx-auto mt-4 max-w-md text-center text-base leading-relaxed text-pretty text-muted lg:mx-0 lg:text-left sm:text-[17px]">
                  Create a free parent account and find verified tutors for
                  Maths, Science, English and more — near you in Bengaluru or
                  online. Search yourself, or post what you need.
                </p>

                <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm font-semibold text-ink/80 lg:justify-start">
                  {["Verified tutors", "₹0 for parents", "No commission"].map(
                    (item) => (
                      <li key={item} className="inline-flex items-center gap-1.5">
                        <BadgeCheck className="h-4 w-4 shrink-0 text-sage" />
                        {item}
                      </li>
                    ),
                  )}
                </ul>

                <div
                  id="find"
                  className="mt-5 rounded-2xl border border-hairline/10 bg-white p-4 sm:p-5"
                >
                  {authLoading ? (
                    <p className="py-8 text-center text-sm text-muted">Loading…</p>
                  ) : parentReady ? (
                    <>
                      <ParentNeedForm onShow={(need) => void showTutors(need)} />
                      <p className="mt-3 text-xs leading-relaxed text-muted">
                        City not listed? Choose Online / any city. Tutors stay
                        on this page.
                      </p>
                    </>
                  ) : user ? (
                    <p className="text-sm leading-relaxed text-ink">
                      This signup is for parents. Use a parent email to see
                      tutors here.
                    </p>
                  ) : (
                    <Suspense
                      fallback={
                        <p className="py-8 text-center text-sm text-muted">
                          Loading…
                        </p>
                      }
                    >
                      <FacultyAuthForm variant="signup" role="parent" stay />
                    </Suspense>
                  )}
                </div>

                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <ParentActionLink href="/search" className="block w-full sm:w-auto">
                    <Button
                      size="lg"
                      variant="secondary"
                      className="h-12 w-full border border-hairline px-5 shadow-[0_8px_24px_rgba(26,35,28,0.06)] sm:w-auto"
                    >
                      Browse tutors first
                    </Button>
                  </ParentActionLink>
                  <PostRequirementButton
                    label="Tell us what you need"
                    size="lg"
                    variant="secondary"
                    className="h-12 w-full border border-hairline/10 bg-cream px-5 sm:w-auto"
                  />
                </div>
              </div>

              <div className="min-w-0 w-full max-w-full">
                <div className="overflow-hidden rounded-lg shadow-[0_8px_24px_rgba(26,35,28,0.06)]">
                  <BrowserFrame
                    url="mentr.in / parents"
                    headerClassName="bg-white"
                    className="border border-hairline shadow-none"
                  >
                    <div className="bg-white">
                      <div className="flex items-center justify-between border-b border-hairline/10 bg-cream px-4 py-2.5">
                        <LpLiveDot label="Tutors listed" />
                        <span className="text-[10px] font-bold text-muted">
                          Book a free demo
                        </span>
                      </div>
                      <div className="bg-cream/50">
                        <TutorReel />
                      </div>
                      <div className="flex items-center justify-between gap-2 border-t border-hairline bg-butter/40 px-4 py-2.5">
                        <p className="text-[10px] font-semibold text-muted">
                          Verified profiles · fees stay with the tutor
                        </p>
                        <Link
                          href="/search"
                          className="text-[10px] font-bold text-coral hover:underline"
                        >
                          See all tutors →
                        </Link>
                      </div>
                    </div>
                  </BrowserFrame>
                </div>
              </div>
            </div>
          </div>
        </section>

        {parentReady && (searching || results) ? (
          <section
            id="tutor-results"
            className="scroll-mt-20 border-b border-hairline bg-white"
          >
            <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
              <p className="text-sm font-semibold text-coral">Matches</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink">
                Tutors for you
              </h2>
              {searching ? (
                <p className="mt-4 text-sm text-muted">Finding tutors…</p>
              ) : searchFailed ? (
                <p className="mt-4 text-sm text-ink">
                  Could not load tutors. Try Show tutors again.
                </p>
              ) : results && results.length === 0 ? (
                <div className="mt-4">
                  <p className="text-sm text-ink">No tutors match that yet.</p>
                  <button
                    type="button"
                    className="mt-3 text-sm font-semibold text-coral underline underline-offset-4"
                    onClick={() => {
                      const stored = getParentNeed();
                      if (stored) void showTutors(stored, "all");
                    }}
                  >
                    Include regular tutors too
                  </button>
                </div>
              ) : (
                <ShortlistProvider catalog={catalog}>
                  <div className="mt-4 flex flex-col gap-3">
                    {results?.map((teacher) => (
                      <SearchTeacherCard key={teacher.id} teacher={teacher} />
                    ))}
                  </div>
                </ShortlistProvider>
              )}
            </div>
          </section>
        ) : null}

        <section className="border-b border-hairline bg-white">
          <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
            <p className="text-sm font-semibold text-coral">Direct answer</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              How parents find a tutor on Mentr
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted">
              Mentr is a free tutor finder for parents. Create an account,
              choose subject, class, and city, then book a demo with a verified
              tutor. You can also post a requirement and let tutors pitch. There
              is no commission, and contact stays free. The launch hub is
              Bengaluru, and the same flow works across India and online
              worldwide.
            </p>
          </div>
        </section>

        <section
          aria-label="How parents hire a tutor"
          className="border-b border-hairline bg-cream"
        >
          <div className="mx-auto grid max-w-[1400px] gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6 lg:px-8">
            {HOW.map((step) => (
              <div key={step.title} className="flex gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage-wash text-sage">
                  <Check className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">{step.title}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-muted">
                    {step.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="border-b border-hairline bg-white">
          <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
            <p className="text-sm font-semibold text-coral">Two ways to hire</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Search yourself, or let tutors pitch
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-hairline/10 bg-cream/50 p-5">
                <p className="text-sm font-bold text-ink">Search tutors</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Create a free account, choose subject, class, and city, then
                  book a demo with a verified tutor on this page.
                </p>
              </div>
              <div className="rounded-2xl border border-hairline/10 bg-cream/50 p-5">
                <p className="text-sm font-bold text-ink">Post a requirement</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Tell us what your child needs. Verified tutors pitch with
                  their profile. You accept who fits, then continue on WhatsApp.
                </p>
              </div>
            </div>
          </div>
        </section>

        <ParentTestimonials />

        <section className="border-b border-hairline bg-white">
          <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
            <p className="text-sm font-semibold text-coral">
              Popular parent searches
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Find tutors by subject and city
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Jump into a subject hub, search near you, or look for online
              tutors. Every path stays free for parents.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {POPULAR.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg border border-hairline/10 bg-cream px-3 py-2 text-sm font-bold text-ink transition hover:border-ink/25 hover:bg-cream-band"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-hairline bg-cream">
          <div className="mx-auto flex max-w-[1400px] flex-col gap-5 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Create a free parent account
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
                Search verified tutors, book a demo, or post what your child
                needs. Parents pay the tutor directly.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:items-end">
              <a
                href="#find"
                className="inline-flex h-12 items-center justify-center rounded-lg bg-coral px-6 text-sm font-bold text-white shadow-[0_8px_24px_rgba(26,35,28,0.06)] hover:bg-coral-dark"
              >
                Start on this page
              </a>
              <ParentActionLink
                href="/search"
                className="text-sm font-bold text-coral hover:underline"
              >
                Browse tutors first
              </ParentActionLink>
            </div>
          </div>
        </section>

        <section className="bg-white">
          <div className="mx-auto grid max-w-[1400px] gap-8 px-4 py-12 sm:px-6 sm:py-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-8">
            <div>
              <p className="text-sm font-semibold text-coral">Answers</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Parent questions
              </h2>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
                More questions?{" "}
                <Link href="/faq" className="font-bold text-coral hover:underline">
                  Read the full FAQ
                </Link>
                .
              </p>
            </div>
            <div className="divide-y divide-hairline rounded-2xl border border-hairline/10 bg-cream/40">
              {PARENT_PAGE_FAQS.map((item) => (
                <details key={item.question} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 text-[15px] font-bold text-ink sm:px-5 [&::-webkit-details-marker]:hidden">
                    <h3>{item.question}</h3>
                    <Plus className="h-4 w-4 shrink-0 text-muted transition group-open:rotate-45" />
                  </summary>
                  <p className="px-4 pb-4 text-sm leading-relaxed text-muted sm:px-5">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
