"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { BookDemoButton } from "@/components/demo/book-demo-button";
import { Footer } from "@/components/landing/footer";
import {
  hardShadowSm,
  LpBlob,
  LpGridBg,
  LpLiveDot,
} from "@/components/landing/lp/shared";
import { Navbar } from "@/components/landing/navbar";
import { PostRequirementButton } from "@/components/requirements/post-requirement-cta";
import { BrowserFrame } from "@/components/ui/browser-frame";
import { Button } from "@/components/ui/button";
import { MentorPhoto } from "@/components/ui/mentor-photo";
import { PremiumMentorBadge } from "@/components/ui/mentor-status-badges";
import {
  fetchPremiumTeachers,
  modeLabels,
  SUBJECTS,
  type Teacher,
} from "@/lib/teachers";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  Globe2,
  GraduationCap,
  Home,
  Languages,
  MapPin,
  Plus,
  Search,
  Star,
  X,
} from "lucide-react";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

const SIGNUP_HREF =
  "/parent/signup?next=" + encodeURIComponent("/premiummentors");

const FAQS = [
  {
    q: "What makes a tutor Premium?",
    a: "They've verified their identity with us, filled in a complete profile with fees and availability, and we've checked it by hand. Only then do they show up on this page.",
  },
  {
    q: "Do I pay anything to connect?",
    a: "No. Searching and connecting is free. You pay the tutor directly for classes once you decide to go ahead.",
  },
  {
    q: "Do I need an account?",
    a: "You can browse Premium tutors without signing in. Booking a demo uses a free parent account so you can track replies in one place.",
  },
  {
    q: "How is this different from regular tutors?",
    a: "Anyone can list on Mentr for free. Premium tutors have gone through extra checks and tend to respond faster, so they're a good place to start if you want a quick, serious match.",
  },
];

const TRUST = [
  {
    title: "Identity checked",
    body: "Each tutor on this page has verified ID. Incomplete profiles stay off the list.",
  },
  {
    title: "Fees on the card",
    body: "Hourly rates are listed up front. You pay the tutor directly after you decide.",
  },
  {
    title: "Free demo first",
    body: "Book a class, talk to the tutor, then choose. Searching stays free for parents.",
  },
] as const;

const HOW_IT_WORKS = [
  {
    title: "Compare",
    body: "Compare verified tutors by subject, fee and experience — no sign-up to browse.",
  },
  {
    title: "Book a demo",
    body: "Create a free parent account and book a demo class.",
  },
  {
    title: "Pay the tutor",
    body: "Connect on WhatsApp once the tutor accepts, and pay them directly.",
  },
] as const;

type ModeFilter = "any" | "online" | "home";
type PriceFilter = "any" | "under500" | "500to1000" | "over1000";
type SortKey = "recommended" | "priceLow" | "priceHigh" | "experience";

const MODE_OPTIONS: { value: ModeFilter; label: string }[] = [
  { value: "any", label: "Online & home" },
  { value: "online", label: "Online" },
  { value: "home", label: "Home tuition" },
];

const PRICE_OPTIONS: { value: PriceFilter; label: string }[] = [
  { value: "any", label: "Any fee" },
  { value: "under500", label: "Under ₹500/hr" },
  { value: "500to1000", label: "₹500 – ₹1000/hr" },
  { value: "over1000", label: "₹1000+/hr" },
];

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "recommended", label: "Recommended" },
  { value: "priceLow", label: "Fee: low to high" },
  { value: "priceHigh", label: "Fee: high to low" },
  { value: "experience", label: "Most experienced" },
];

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

function titleCase(s: string): string {
  return s.replace(/\b\w/g, (c) => c.toUpperCase());
}

function validRate(rate: number | null | undefined): number | null {
  return rate != null && Number.isFinite(rate) && rate > 0 ? rate : null;
}

function matchesPrice(rate: number | null | undefined, price: PriceFilter) {
  if (price === "any") return true;
  const r = validRate(rate);
  if (r == null) return false;
  if (price === "under500") return r < 500;
  if (price === "500to1000") return r >= 500 && r <= 1000;
  return r > 1000;
}

function matchesMode(teacher: Teacher, mode: ModeFilter) {
  if (mode === "any") return true;
  const modes = teacher.modes || [];
  if (mode === "online") return modes.includes("online");
  return modes.includes("student_home") || modes.includes("tutor_home");
}

function FilterSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  defaultValue,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  defaultValue: T;
}) {
  const active = value !== defaultValue;
  return (
    <label
      className={cn(
        "relative inline-flex h-10 shrink-0 items-center rounded-lg border text-[13px] font-bold transition",
        active
          ? "border-ink bg-ink text-white"
          : "border-ink/10 bg-cream text-ink hover:border-ink/25",
      )}
    >
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="h-full cursor-pointer appearance-none bg-transparent pl-3 pr-8 outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="text-ink">
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className={cn(
          "pointer-events-none absolute right-2.5 h-4 w-4",
          active ? "text-white/70" : "text-muted",
        )}
      />
    </label>
  );
}

function PreviewRow({ teacher }: { teacher: Teacher }) {
  const name = displayName(teacher.name);
  const subject = primarySubject(teacher);
  const rate = validRate(teacher.hourlyRate);
  const place = titleCase(teacher.locality || teacher.area || "");

  return (
    <Link
      href={`/teachers/${teacher.id}`}
      className="flex items-center justify-between gap-3 rounded-xl border border-hairline/10 bg-white p-3 transition hover:border-ink/30 hover:shadow-[0_4px_12px_rgba(26,35,28,0.06)]"
    >
      <div className="flex min-w-0 items-center gap-3">
        <MentorPhoto
          name={name}
          initials={teacher.initials}
          kind={teacher.kind}
          imageUrl={teacher.imageUrl}
          size="sm"
          rounded="lg"
          showInitials
          alt=""
        />
        <div className="min-w-0">
          <p className="flex items-center gap-1 truncate text-sm font-bold text-ink">
            {name}
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-sage" />
          </p>
          <p className="truncate text-xs text-muted">
            {subject}
            {place ? ` · ${place}` : ""}
          </p>
        </div>
      </div>
      <span className="shrink-0 text-xs font-bold tabular-nums text-ink">
        {rate ? `₹${Math.round(rate)}/hr` : "Fee on request"}
      </span>
    </Link>
  );
}

function MentorCard({
  teacher,
  priority,
}: {
  teacher: Teacher;
  priority?: boolean;
}) {
  const name = displayName(teacher.name);
  const subject = primarySubject(teacher);
  const otherSubjects = teacher.subjects.slice(1, 3);
  const rate = validRate(teacher.hourlyRate);
  const profileHref = `/teachers/${teacher.id}`;
  const bio = teacher.bio.replace(/\s+/g, " ").trim();
  const hasRating = teacher.reviewCount > 0 && teacher.rating > 0;
  const place = titleCase(teacher.locality || teacher.area || "");
  const modes = modeLabels(teacher);
  const languages = (teacher.languages || []).slice(0, 3);

  return (
    <article className="overflow-hidden rounded-2xl border border-hairline/10 bg-white transition duration-200 hover:border-ink/25 hover:shadow-[0_12px_32px_rgba(28,26,23,0.08)]">
      <div className="flex flex-col sm:flex-row">
        <Link
          href={profileHref}
          aria-label={`View ${name}'s profile`}
          className="relative block aspect-[16/10] w-full shrink-0 overflow-hidden bg-cream-band sm:aspect-auto sm:min-h-[220px] sm:w-[168px] lg:w-[188px]"
        >
          <MentorPhoto
            name={name}
            initials={teacher.initials}
            kind={teacher.kind}
            imageUrl={teacher.imageUrl}
            size="fill"
            rounded="xl"
            className="!absolute !inset-0 !h-full !w-full !rounded-none object-cover object-top sm:object-[center_18%]"
            showInitials
            alt={`${name}, ${subject} tutor`}
            priority={priority}
          />
          <span className="absolute left-2.5 top-2.5">
            <PremiumMentorBadge size="sm" />
          </span>
        </Link>

        <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h3 className="text-lg font-bold tracking-tight text-ink sm:text-xl">
                  <Link href={profileHref} className="hover:text-coral">
                    {name}
                  </Link>
                </h3>
                <BadgeCheck
                  aria-label="Verified"
                  className="h-4 w-4 shrink-0 text-sage"
                />
              </div>
              <p className="mt-1 text-sm font-semibold text-coral">
                {subject} tutor
                {otherSubjects.length > 0 ? (
                  <span className="font-medium text-muted">
                    {" "}
                    · also {otherSubjects.join(", ")}
                  </span>
                ) : null}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 text-[13px] text-muted">
                {hasRating ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-ink">
                    <Star className="h-3.5 w-3.5 fill-coral text-coral" />
                    {teacher.rating.toFixed(1)}
                    <span className="font-normal text-muted">
                      ({teacher.reviewCount})
                    </span>
                  </span>
                ) : null}
                {teacher.experienceYears > 0 ? (
                  <span>{teacher.experienceYears}+ yrs experience</span>
                ) : null}
              </div>
            </div>

            <p className="shrink-0 text-right">
              {rate ? (
                <>
                  <span className="block text-xl font-bold tabular-nums leading-none text-ink">
                    ₹{Math.round(rate)}
                  </span>
                  <span className="text-[11px] font-medium text-muted">
                    per hour
                  </span>
                </>
              ) : (
                <span className="text-xs font-semibold text-muted">
                  Fee on request
                </span>
              )}
            </p>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {teacher.qualification ? (
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-cream px-2 py-1 text-[12px] font-medium text-ink/80">
                <GraduationCap className="h-3.5 w-3.5 shrink-0 text-muted" />
                <span className="truncate">{teacher.qualification}</span>
              </span>
            ) : null}
            {place ? (
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-cream px-2 py-1 text-[12px] font-medium text-ink/80">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-muted" />
                <span className="truncate">{place}</span>
              </span>
            ) : null}
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-cream px-2 py-1 text-[12px] font-medium text-ink/80">
              {modes.includes("Online") ? (
                <Globe2 className="h-3.5 w-3.5 shrink-0 text-muted" />
              ) : (
                <Home className="h-3.5 w-3.5 shrink-0 text-muted" />
              )}
              {modes.map((m) => (m === "Home" ? "Home tuition" : m)).join(" · ")}
            </span>
            {languages.length > 0 ? (
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-cream px-2 py-1 text-[12px] font-medium text-ink/80">
                <Languages className="h-3.5 w-3.5 shrink-0 text-muted" />
                <span className="truncate">{languages.join(", ")}</span>
              </span>
            ) : null}
          </div>

          {bio ? (
            <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">
              {bio}
            </p>
          ) : null}

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
            <BookDemoButton
              teacher={{
                id: teacher.id,
                name: teacher.name,
                subjects: teacher.subjects,
              }}
              label="Book free demo"
              className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-coral px-5 text-sm font-bold text-white shadow-[0_8px_24px_rgba(26,35,28,0.06)] transition hover:bg-coral-dark sm:w-auto"
            />
            <Link
              href={profileHref}
              className="inline-flex h-11 items-center justify-center rounded-lg border border-hairline/10 bg-cream px-4 text-sm font-bold text-ink transition hover:border-ink/25 hover:bg-cream-band"
            >
              View profile
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-hairline/10 bg-white">
      <div className="flex flex-col sm:flex-row">
        <div className="aspect-[16/10] w-full animate-pulse bg-cream-band sm:aspect-auto sm:h-[220px] sm:w-[168px]" />
        <div className="flex-1 space-y-3 p-5">
          <div className="h-6 w-1/2 animate-pulse rounded bg-cream-band" />
          <div className="h-4 w-1/3 animate-pulse rounded bg-cream-band" />
          <div className="h-4 w-full animate-pulse rounded bg-cream-band" />
          <div className="h-11 w-40 animate-pulse rounded-lg bg-cream-band" />
        </div>
      </div>
    </div>
  );
}

export function PremiumMentorsLanding({
  initialMentors,
}: {
  initialMentors: Teacher[];
}) {
  const { user, openRoleChooser } = useAuth();
  const [mentors, setMentors] = useState<Teacher[]>(initialMentors);
  const [loading, setLoading] = useState(initialMentors.length === 0);
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("All");
  const [mode, setMode] = useState<ModeFilter>("any");
  const [price, setPrice] = useState<PriceFilter>("any");
  const [sort, setSort] = useState<SortKey>("recommended");

  useEffect(() => {
    let cancelled = false;
    void fetchPremiumTeachers().then(({ teachers, failed }) => {
      if (cancelled) return;
      if (!failed && teachers.length > 0) setMentors(teachers);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const recommended = useMemo(
    () =>
      [...mentors].sort(
        (a, b) => Number(!!b.imageUrl) - Number(!!a.imageUrl),
      ),
    [mentors],
  );

  const subjectCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of mentors) {
      for (const s of SUBJECTS) {
        if (t.subjects.some((ts) => ts.includes(s))) {
          counts.set(s, (counts.get(s) ?? 0) + 1);
        }
      }
    }
    return counts;
  }, [mentors]);

  const subjectTabs = useMemo(() => {
    return [
      "All",
      ...[...subjectCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([s]) => s),
    ];
  }, [subjectCounts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = recommended.filter((t) => {
      if (subject !== "All" && !t.subjects.some((s) => s.includes(subject))) {
        return false;
      }
      if (!matchesMode(t, mode)) return false;
      if (!matchesPrice(t.hourlyRate, price)) return false;
      if (q) {
        const hay = [
          t.name,
          t.subjectLine,
          t.subjects.join(" "),
          t.area,
          t.locality,
          t.bio.slice(0, 200),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === "priceLow") {
      list.sort(
        (a, b) =>
          (validRate(a.hourlyRate) ?? Infinity) -
          (validRate(b.hourlyRate) ?? Infinity),
      );
    } else if (sort === "priceHigh") {
      list.sort(
        (a, b) =>
          (validRate(b.hourlyRate) ?? -1) - (validRate(a.hourlyRate) ?? -1),
      );
    } else if (sort === "experience") {
      list.sort((a, b) => b.experienceYears - a.experienceYears);
    }
    return list;
  }, [recommended, query, subject, mode, price, sort]);

  const hasFilters =
    !!query || subject !== "All" || mode !== "any" || price !== "any";

  const clearAll = () => {
    setQuery("");
    setSubject("All");
    setMode("any");
    setPrice("any");
  };

  const scrollToGrid = () => {
    document
      .getElementById("premium-grid")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const onSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    scrollToGrid();
  };

  const isGuest = !user;
  const count = filtered.length;
  const preview = recommended.slice(0, 3);
  const previewFaces = recommended.slice(0, 4);

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      <main id="main-content" style={{ overflowX: "visible" }}>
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

          <div className="relative mx-auto w-full max-w-[1400px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
            <div className="grid w-full min-w-0 items-center gap-8 sm:gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
              <div className="min-w-0 w-full max-w-full space-y-5 text-center sm:space-y-6 lg:text-left">
                <p className="text-sm font-semibold text-coral">
                  Premium tutors · Mentr
                </p>
                <h1 className="text-[1.75rem] font-bold leading-[1.08] tracking-tight text-balance text-ink sm:text-4xl lg:text-[48px] lg:leading-[1.05]">
                  Verified home &amp; online tutors,
                  <br className="hidden sm:block" /> checked one by one.
                  <span className="mt-2.5 block text-lg font-semibold leading-snug text-coral sm:text-xl lg:text-[1.7rem]">
                    Free for parents. No commission.
                  </span>
                </h1>

                <p className="mx-auto max-w-md text-base leading-relaxed text-pretty text-muted lg:mx-0 sm:text-[17px]">
                  Hire ID-verified tutors for Maths, Science, English and more.
                  Compare fees and experience, then book a free demo class — no
                  sign-up needed to browse.
                </p>

                <form
                  onSubmit={onSearchSubmit}
                  role="search"
                  className="mx-auto max-w-xl lg:mx-0"
                >
                  <label className="relative block">
                    <span className="sr-only">Search Premium tutors</span>
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Subject, tutor name or area"
                      className="h-12 w-full rounded-lg border border-hairline/10 bg-white pl-10 pr-10 text-[15px] font-medium text-ink outline-none transition placeholder:text-muted/70 focus:border-ink/30 focus:ring-2 focus:ring-coral/20 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:appearance-none"
                    />
                    {query ? (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => setQuery("")}
                        className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-muted hover:text-ink"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    ) : null}
                  </label>
                </form>

                <div className="flex w-full max-w-full flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:justify-start">
                  <Button
                    type="button"
                    size="lg"
                    onClick={scrollToGrid}
                    className="h-13 w-full max-w-full gap-2 px-5 text-base shadow-[0_8px_24px_rgba(26,35,28,0.06)] sm:w-auto sm:px-8"
                  >
                    <Search className="h-4 w-4 shrink-0" />
                    Browse tutors
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </Button>
                  <PostRequirementButton
                    label="Tell us what you need"
                    size="lg"
                    variant="secondary"
                    className="h-13 w-full max-w-full border border-hairline px-5 shadow-[0_8px_24px_rgba(26,35,28,0.06)] sm:w-auto sm:px-8"
                  />
                </div>

                <div className="flex items-center justify-center gap-3 pt-0.5 lg:justify-start">
                  <div className="flex -space-x-2">
                    {previewFaces.length === 0
                      ? [0, 1, 2, 3].map((i) => (
                          <span
                            key={i}
                            className="h-8 w-8 rounded-full border border-cream bg-cream-band"
                          />
                        ))
                      : previewFaces.map((t) => (
                          <span
                            key={t.id}
                            title={displayName(t.name)}
                            className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-cream bg-lavender text-[10px] font-bold text-ink"
                          >
                            {t.imageUrl ? (
                              <MentorPhoto
                                name={displayName(t.name)}
                                initials={t.initials}
                                kind={t.kind}
                                imageUrl={t.imageUrl}
                                size="xs"
                                rounded="full"
                                showInitials
                                alt=""
                                className="!h-8 !w-8"
                              />
                            ) : (
                              t.initials
                            )}
                          </span>
                        ))}
                  </div>
                  <p className="text-left text-xs leading-snug text-muted">
                    {loading && mentors.length === 0 ? (
                      <>Loading Premium tutors…</>
                    ) : (
                      <>
                        <span className="font-bold text-ink">
                          {mentors.length} checked{" "}
                          {mentors.length === 1 ? "tutor" : "tutors"}
                        </span>{" "}
                        on this page
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="min-w-0 w-full max-w-full">
                <div className={cn("overflow-hidden rounded-lg", hardShadowSm)}>
                  <BrowserFrame
                    url="mentr.in / premiummentors"
                    headerClassName="bg-white"
                    className="border border-hairline shadow-none"
                  >
                    <div className="bg-white">
                      <div className="flex items-center justify-between border-b border-hairline/10 bg-cream px-4 py-2.5">
                        <LpLiveDot label="Premium listed" />
                        <span className="text-[10px] font-bold text-muted">
                          {loading && mentors.length === 0
                            ? "…"
                            : `${mentors.length} verified`}
                        </span>
                      </div>
                      <div className="space-y-2 bg-cream/50 p-3">
                        {loading && mentors.length === 0 ? (
                          <>
                            <div className="h-[62px] animate-pulse rounded-xl bg-white" />
                            <div className="h-[62px] animate-pulse rounded-xl bg-white" />
                            <div className="h-[62px] animate-pulse rounded-xl bg-white" />
                          </>
                        ) : preview.length === 0 ? (
                          <p className="py-8 text-center text-sm text-muted">
                            Premium tutors will show up here.
                          </p>
                        ) : (
                          preview.map((t) => (
                            <PreviewRow key={t.id} teacher={t} />
                          ))
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2 border-t border-hairline bg-butter/40 px-4 py-2.5">
                        <p className="text-[10px] font-semibold text-muted">
                          Book a free demo · pay the tutor directly
                        </p>
                        <button
                          type="button"
                          onClick={scrollToGrid}
                          className="text-[10px] font-bold text-coral hover:underline"
                        >
                          See all tutors →
                        </button>
                      </div>
                    </div>
                  </BrowserFrame>
                </div>
                <p className="mt-3 text-center text-xs text-muted lg:text-left">
                  Identity-checked profiles, with fees listed up front.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-label="What Premium means"
          className="border-b border-hairline bg-white"
        >
          <div className="mx-auto grid max-w-[1400px] gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8">
            {TRUST.map((item) => (
              <div key={item.title} className="flex gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage-wash text-sage">
                  <Check className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">{item.title}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-muted">
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          id="premium-grid"
          aria-labelledby="premium-results-heading"
          className="scroll-mt-28 bg-cream"
        >
          <div className="sticky top-12 z-40 border-b border-hairline bg-cream/95 short:top-11 sm:top-14 short:sm:top-12 lg:top-16">
            <nav
              aria-label="Filter by subject"
              className="mx-auto flex max-w-[1400px] min-w-0 gap-1.5 overflow-x-auto px-4 py-3 [scrollbar-width:none] sm:px-6 lg:px-8 [&::-webkit-scrollbar]:hidden"
            >
              {subjectTabs.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setSubject(name)}
                  aria-pressed={subject === name}
                  className={cn(
                    "shrink-0 rounded-lg border px-3 py-1.5 text-xs font-bold transition sm:text-sm",
                    subject === name
                      ? "border-ink bg-ink text-white shadow-[0_4px_12px_rgba(26,35,28,0.06)]"
                      : "border-transparent bg-white text-muted hover:bg-cream-band hover:text-ink",
                  )}
                >
                  {name}
                  {name !== "All" ? (
                    <span
                      className={cn(
                        "ml-1.5 tabular-nums",
                        subject === name ? "text-white/70" : "text-muted/70",
                      )}
                    >
                      {subjectCounts.get(name) ?? 0}
                    </span>
                  ) : null}
                </button>
              ))}
            </nav>
          </div>

          <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-coral">
                  Tutors on this page
                </p>
                <h2
                  id="premium-results-heading"
                  className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl"
                >
                  {loading && mentors.length === 0 ? (
                    "Loading tutors…"
                  ) : (
                    <>
                      {count} verified{" "}
                      {subject !== "All" ? `${subject} ` : ""}
                      {count === 1 ? "tutor" : "tutors"}
                      {query ? (
                        <span className="font-semibold text-muted">
                          {" "}
                          for “{query.trim()}”
                        </span>
                      ) : null}
                    </>
                  )}
                </h2>
              </div>
              <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
                <FilterSelect
                  label="Teaching mode"
                  value={mode}
                  options={MODE_OPTIONS}
                  onChange={setMode}
                  defaultValue="any"
                />
                <FilterSelect
                  label="Fee per hour"
                  value={price}
                  options={PRICE_OPTIONS}
                  onChange={setPrice}
                  defaultValue="any"
                />
                <FilterSelect
                  label="Sort by"
                  value={sort}
                  options={SORT_OPTIONS}
                  onChange={setSort}
                  defaultValue="recommended"
                />
                {hasFilters ? (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="h-10 shrink-0 px-2 text-[13px] font-bold text-coral hover:underline"
                  >
                    Clear
                  </button>
                ) : null}
              </div>
            </div>

            {loading && mentors.length === 0 ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <CardSkeleton key={i} />
                ))}
              </div>
            ) : count === 0 ? (
              <div className="rounded-2xl border border-hairline/10 bg-white px-6 py-12 text-center">
                <p className="font-bold text-ink">
                  No Premium tutors match these filters.
                </p>
                <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted">
                  Try another subject or fee range, or browse every tutor on
                  Mentr.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={clearAll}
                    className="h-11 rounded-lg border border-hairline/10 bg-cream px-4 text-sm font-bold text-ink hover:border-ink/25"
                  >
                    Clear filters
                  </button>
                  <Link
                    href="/search"
                    className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-coral px-4 text-sm font-bold text-white shadow-[0_8px_24px_rgba(26,35,28,0.06)] hover:bg-coral-dark"
                  >
                    See all tutors
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((t, i) => (
                  <MentorCard key={t.id} teacher={t} priority={i < 2} />
                ))}
              </div>
            )}

            {isGuest ? (
              <p className="mt-6 text-sm text-muted">
                Want to track replies in one place?{" "}
                <Link
                  href={SIGNUP_HREF}
                  className="font-bold text-coral hover:underline"
                >
                  Create a free parent account
                </Link>{" "}
                or{" "}
                <button
                  type="button"
                  onClick={() => openRoleChooser("/premiummentors")}
                  className="font-bold text-coral hover:underline"
                >
                  log in
                </button>
                .
              </p>
            ) : null}
          </div>
        </section>

        <section
          aria-label="How booking works"
          className="border-y border-hairline bg-white"
        >
          <div className="mx-auto grid max-w-[1400px] gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6 lg:px-8">
            {HOW_IT_WORKS.map((step) => (
              <div key={step.title}>
                <p className="text-sm font-semibold text-coral">{step.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-b border-hairline bg-cream">
          <div className="mx-auto flex max-w-[1400px] flex-col gap-5 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Can&apos;t find the right tutor?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
                Post your child&apos;s subject, class and area — tutors will
                reach out to you. Or browse every tutor on Mentr, Premium and
                regular.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:items-end">
              <PostRequirementButton
                label="Post a tuition requirement"
                size="lg"
                className="h-12 shadow-[0_8px_24px_rgba(26,35,28,0.06)]"
              />
              <Link
                href="/search"
                className="inline-flex items-center gap-1 text-sm font-bold text-coral hover:underline"
              >
                Browse all tutors
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>

        <section className="bg-white">
          <div className="mx-auto grid max-w-[1400px] gap-8 px-4 py-12 sm:px-6 sm:py-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-8">
            <div>
              <p className="text-sm font-semibold text-coral">Answers</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Premium tutors: FAQs
              </h2>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
                More questions?{" "}
                <Link
                  href="/faq"
                  className="font-bold text-coral hover:underline"
                >
                  Read the full FAQ
                </Link>
                .
              </p>
            </div>
            <div className="divide-y divide-hairline rounded-2xl border border-hairline/10 bg-cream/40">
              {FAQS.map((item) => (
                <details key={item.q} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 text-[15px] font-bold text-ink sm:px-5 [&::-webkit-details-marker]:hidden">
                    <h3>{item.q}</h3>
                    <Plus className="h-4 w-4 shrink-0 text-muted transition group-open:rotate-45" />
                  </summary>
                  <p className="px-4 pb-4 text-sm leading-relaxed text-muted sm:px-5">
                    {item.a}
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
