"use client";

import { DeleteAccountSection } from "@/components/account/delete-account-section";
import { Navbar } from "@/components/landing/navbar";
import { Footer } from "@/components/landing/footer";
import { WhoViewedCard } from "@/components/dashboard/widgets";
import { MentorPhoto } from "@/components/ui/mentor-photo";
import { PremiumCheckoutDialog } from "@/components/dashboard/premium-checkout-dialog";
import { TutorDemos } from "@/components/dashboard/tutor-demos";
import { PitchesSection } from "@/components/requirements/pitches-section";
import { PhotoNudgeDialog } from "@/components/dashboard/photo-nudge-dialog";
import { PremiumUpgradePopup } from "@/components/dashboard/premium-upgrade-popup";
import { WhatsappGroupCard } from "@/components/dashboard/whatsapp-group-card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth/auth-provider";
import {
  profileApi,
  type AvailabilitySlot,
  type ProfileViewsResponse,
} from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  CalendarDays,
  Crown,
  Video,
  Loader2,
  Plus,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

const DAY_SHORT: Record<AvailabilitySlot["day"], string> = {
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
  sunday: "Sun",
};

const DAYS = Object.keys(DAY_SHORT) as AvailabilitySlot["day"][];

const DAY_LABEL: Record<AvailabilitySlot["day"], string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

/** 06:00 → 22:30 in 30-minute steps */
const TIME_OPTIONS: string[] = (() => {
  const out: string[] = [];
  for (let h = 6; h <= 22; h++) {
    out.push(`${String(h).padStart(2, "0")}:00`);
    out.push(`${String(h).padStart(2, "0")}:30`);
  }
  return out;
})();

function toMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function formatTime(t: string, fmt: "12h" | "24h"): string {
  if (fmt === "24h") return t;
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0
    ? `${hour12} ${suffix}`
    : `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
}

function slotLabel(s: AvailabilitySlot, fmt: "12h" | "24h"): string {
  return `${DAY_SHORT[s.day]} ${formatTime(s.start, fmt)}–${formatTime(s.end, fmt)}`;
}

export default function DashboardPage() {
  const { user, loading, setUser } = useAuth();
  const router = useRouter();
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [slotsError, setSlotsError] = useState("");

  // Add-slot modal
  const [addOpen, setAddOpen] = useState(false);
  const [newDay, setNewDay] = useState<AvailabilitySlot["day"]>("monday");
  const [newStart, setNewStart] = useState("16:00");
  const [newEnd, setNewEnd] = useState("18:00");
  const [addError, setAddError] = useState("");
  const [adding, setAdding] = useState(false);

  // Who saw my profile + notifications data
  const [views, setViews] = useState<ProfileViewsResponse | null>(null);
  const [viewsLoading, setViewsLoading] = useState(true);

  const [photoNudgeOpen, setPhotoNudgeOpen] = useState(false);
  const photoNudgeDismissed = useRef(false);
  const [premiumUpgradeOpen, setPremiumUpgradeOpen] = useState(false);
  const premiumUpgradeDismissed = useRef(false);
  const [upgradeCheckoutOpen, setUpgradeCheckoutOpen] = useState(false);
  const [dashTab, setDashTab] = useState<"demos" | "schedule" | "grow">(
    "demos",
  );
  const [demoAttention, setDemoAttention] = useState(0);
  const [parentListCheckoutOpen, setParentListCheckoutOpen] = useState(false);

  useEffect(() => {
    setSlots(user?.profile?.availability ?? []);
  }, [user]);

  const reloadViews = useCallback(() => {
    profileApi
      .views()
      .then(setViews)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user || user.role === "parent") return;
    let cancelled = false;
    profileApi
      .views()
      .then((data) => {
        if (!cancelled) setViews(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setViewsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (!addOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAddOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [addOpen]);

  async function toggleSlot(index: number) {
    const nextSlots = slots.map((s, i) =>
      i === index ? { ...s, booked: !s.booked } : s,
    );
    setSlots(nextSlots);
    setSlotsError("");
    try {
      const { user: saved } = await profileApi.updateAvailability(nextSlots);
      setUser(saved);
    } catch {
      setSlots(slots);
      setSlotsError("Couldn't save — try again.");
    }
  }

  function openAddSlot() {
    setAddError("");
    setAddOpen(true);
  }

  async function handleAddSlot() {
    if (toMinutes(newStart) >= toMinutes(newEnd)) {
      setAddError("End time must be after start time");
      return;
    }
    if (
      slots.some(
        (s) => s.day === newDay && s.start === newStart && s.end === newEnd,
      )
    ) {
      setAddError("You already have this slot");
      return;
    }
    setAddError("");
    setAdding(true);
    const nextSlots = [
      ...slots,
      { day: newDay, start: newStart, end: newEnd, booked: false },
    ].sort(
      (a, b) =>
        DAYS.indexOf(a.day) - DAYS.indexOf(b.day) ||
        toMinutes(a.start) - toMinutes(b.start),
    );
    try {
      const { user: saved } = await profileApi.updateAvailability(nextSlots);
      setUser(saved);
      setAddOpen(false);
    } catch {
      setAddError("Couldn't save — try again.");
    } finally {
      setAdding(false);
    }
  }

  useEffect(() => {
    if (loading) return;
    if (!user) {
      const { pathname, search, hash } = window.location;
      router.replace(
        `/faculty?next=${encodeURIComponent(pathname + search + hash)}`,
      );
      return;
    }
    // Dashboard is faculty-only; parents go straight to search
    if (user.role === "parent") {
      router.replace("/search");
      return;
    }
    if (!user.profileCompleted) {
      const { pathname, search, hash } = window.location;
      router.replace(
        `/profiling?next=${encodeURIComponent(pathname + search + hash)}`,
      );
      return;
    }
    const premiumExp = user.mentrPremium?.expiresAt;
    const isPremium = premiumExp
      ? user.mentrPremium?.type === "premium" &&
        new Date(premiumExp).getTime() > Date.now()
      : user.premiumMentorStatus === "verified" &&
        user.mentrPremium?.type !== "premium";

    const openedFromDemo =
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).has("demo");
    if (!isPremium && !premiumUpgradeDismissed.current && !openedFromDemo) {
      setPhotoNudgeOpen(false);
      const timer = window.setTimeout(() => setPremiumUpgradeOpen(true), 700);
      return () => window.clearTimeout(timer);
    }

    const hasPhoto = Boolean(
      user.profileImageUrl || user.profile?.profileImageUrl,
    );
    if (hasPhoto || openedFromDemo) {
      setPhotoNudgeOpen(false);
      return;
    }
    if (!photoNudgeDismissed.current) setPhotoNudgeOpen(true);
  }, [loading, user, router]);

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-[1400px] px-4 py-12 sm:py-20 text-center text-muted">
          Loading…
        </main>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-md px-4 py-12 sm:py-20 text-center">
          <h1 className="text-2xl font-bold">Faculty dashboard</h1>
          <p className="mt-2 text-muted">
            Sign in with your email OTP to manage your profile and slots.
          </p>
          <Link href="/faculty">
            <Button className="mt-6">Faculty login</Button>
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  const name = user.profile?.name || "Faculty";
  const firstName =
    name
      .trim()
      .split(/\s+/)
      .find((part) => !/^(dr|mr|mrs|ms|prof|smt)\.?$/i.test(part)) ||
    name.split(" ")[0];
  const timeFormat = user.profile?.timeFormat || "12h";
  const openCount = slots.filter((s) => !s.booked).length;
  const bookedCount = slots.length - openCount;
  const photoUrl = user.profileImageUrl || user.profile?.profileImageUrl;
  const weekViews = views?.weekCount ?? 0;
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  // Credibility checklist — optional extras that make parents pick a tutor
  const p = user.profile;
  const hasSocials = Object.values(p?.socials ?? {}).some(Boolean);
  const strengthItems = [
    {
      label: "Profile photo",
      done: Boolean(user.profileImageUrl || p?.profileImageUrl),
      hint: "A clear headshot makes parents far more likely to reach out.",
      href: "/profiling?step=about",
    },
    {
      label: "Detailed bio (100+ characters)",
      done: (p?.bio?.length ?? 0) >= 100,
      hint: "Say who you teach, how, and what results to expect.",
      href: "/profiling?step=review",
    },
    {
      label: "Workplace / institution",
      done: Boolean(p?.workplace),
      hint: "Where you currently teach or work.",
      href: "/profiling?step=links",
    },
    {
      label: "Certifications",
      done: (p?.certifications?.length ?? 0) > 0,
      hint: "CTET, B.Ed, degrees — anything parents can verify.",
      href: "/profiling?step=links",
    },
    {
      label: "Achievements & results",
      done: (p?.achievements?.length ?? 0) > 0,
      hint: "e.g. \u201C12 students scored 95%+ in boards\u201D.",
      href: "/profiling?step=links",
    },
    {
      label: "Intro video",
      done: Boolean(p?.introVideo),
      hint: "A 1–2 min clip of you teaching builds instant trust.",
      href: "/profiling?step=links",
    },
    {
      label: "Social / web links",
      done: hasSocials,
      hint: "LinkedIn, YouTube or a website parents can look up.",
      href: "/profiling?step=links",
    },
    {
      label: "Hourly rate shown",
      done: p?.hourlyRate != null,
      hint: "Listings with a rate get fewer dead-end chats.",
      href: "/profiling?step=teaching",
    },
    {
      label: "3+ weekly slots",
      done: slots.length >= 3,
      hint: "More open windows means more parents reach out.",
      href: null, // handled by the Add-slot modal right here
    },
  ];
  const strengthDone = strengthItems.filter((i) => i.done).length;
  const strengthPct = Math.round((strengthDone / strengthItems.length) * 100);
  const premiumExp = user.mentrPremium?.expiresAt;
  const premiumActive = premiumExp
    ? user.mentrPremium?.type === "premium" &&
      new Date(premiumExp).getTime() > Date.now()
    : user.premiumMentorStatus === "verified" &&
      user.mentrPremium?.type !== "premium";

  function openParentList() {
    if (premiumActive) {
      router.push("/parentslist");
      return;
    }
    setParentListCheckoutOpen(true);
  }

  return (
    <>
      <Navbar />
      {premiumUpgradeOpen && !upgradeCheckoutOpen ? (
      <PremiumUpgradePopup
        variant="dashboard"
        onClose={() => {
          premiumUpgradeDismissed.current = true;
          setPremiumUpgradeOpen(false);
          const hasPhoto = Boolean(
            user.profileImageUrl || user.profile?.profileImageUrl,
          );
          if (!hasPhoto && !photoNudgeDismissed.current) {
            setPhotoNudgeOpen(true);
          }
        }}
        onUpgrade={() => {
          premiumUpgradeDismissed.current = true;
          setPremiumUpgradeOpen(false);
          setUpgradeCheckoutOpen(true);
        }}
      />
      ) : null}
      <PhotoNudgeDialog
        open={photoNudgeOpen && !premiumUpgradeOpen}
        name={name}
        onIgnore={() => {
          photoNudgeDismissed.current = true;
          setPhotoNudgeOpen(false);
        }}
      />
      <main className="min-h-screen bg-cream pb-16">
        <div className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
          <section className="rounded-2xl border border-hairline bg-white p-4 shadow-[0_8px_24px_rgba(26,35,28,0.05)] sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <MentorPhoto
                  name={name}
                  imageUrl={photoUrl}
                  size="lg"
                  rounded="2xl"
                  showInitials
                />
                <div className="min-w-0">
                  <h1 className="truncate text-[24px] font-semibold tracking-tight text-ink sm:text-[28px]">
                    {greeting}, {firstName}
                  </h1>
                  <p className="mt-1 truncate text-sm text-muted">
                    {premiumActive ? "Premium · " : ""}
                    {user.profile?.designation}
                    {user.profile?.area ? ` · ${user.profile.area}` : ""}
                  </p>
                </div>
              </div>
              <Link
                href="/board"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-coral px-4 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(255,154,77,0.22)] transition hover:bg-coral-dark"
              >
                <Send className="h-3.5 w-3.5" />
                View parent requirements
              </Link>
            </div>
          </section>

          <div className="mt-4 grid grid-cols-3 overflow-hidden rounded-2xl border border-hairline bg-white shadow-[0_8px_24px_rgba(26,35,28,0.05)]">
            <div className="relative min-h-[108px] px-3 py-3 text-left sm:min-h-[118px] sm:px-4 sm:py-4">
              <button
                type="button"
                onClick={() => setDashTab("demos")}
                className="block w-full text-left"
                aria-label={
                  demoAttention > 0
                    ? `Parent looking, ${demoAttention} demo booked`
                    : "Parent looking"
                }
              >
                <p className="text-[11px] font-semibold text-muted">Parent looking</p>
                {demoAttention > 0 ? (
                  <div className="mt-1 flex items-center gap-2">
                    <p
                      className={cn(
                        "text-2xl font-semibold tabular-nums text-ink sm:text-[28px]",
                        !premiumActive && "select-none blur-[7px]",
                      )}
                      aria-hidden={!premiumActive}
                    >
                      {demoAttention}
                    </p>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="relative flex h-2.5 w-2.5 shrink-0">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-80 motion-reduce:animate-none" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.9)]" />
                      </span>
                      <span className="text-[11px] font-bold leading-tight text-red-600">
                        Demo booked
                      </span>
                    </span>
                  </div>
                ) : null}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setDashTab("schedule")}
              className="min-h-[108px] border-l border-hairline px-3 py-3 text-left transition hover:bg-cream/70 sm:min-h-[118px] sm:px-4 sm:py-4"
            >
              <p className="text-[11px] font-semibold text-muted">Open hours</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-ink sm:text-[28px]">
                {openCount}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-muted">
                {bookedCount ? `${bookedCount} booked` : "Parents can book"}
              </p>
            </button>
            <button
              type="button"
              onClick={openParentList}
              className="min-h-[108px] border-l border-hairline px-3 py-3 text-left transition hover:bg-cream/70 sm:min-h-[118px] sm:px-4 sm:py-4"
            >
              <p className="text-[11px] font-semibold text-muted">Profile views</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-ink sm:text-[28px]">
                {viewsLoading ? "—" : weekViews}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-muted">Last 7 days</p>
            </button>
          </div>

          {demoAttention > 0 ? (
            <button
              type="button"
              onClick={() => setDashTab("demos")}
              className="mt-3 flex w-full items-center justify-between rounded-2xl bg-coral px-4 py-3 text-left text-white shadow-sm"
            >
              <span className="text-sm font-bold">
                {premiumActive
                  ? `${demoAttention} parent ${demoAttention === 1 ? "request is" : "requests are"} waiting`
                  : `${demoAttention} parent${demoAttention === 1 ? "" : "s"} requested a demo. Upgrade to see who and reply.`}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : slots.length === 0 ? (
            <button
              type="button"
              onClick={() => {
                setDashTab("schedule");
                openAddSlot();
              }}
              className="mt-3 flex w-full items-center justify-between rounded-2xl bg-coral px-4 py-3 text-left text-white shadow-sm"
            >
              <span>
                <span className="block text-sm font-bold">Add hours so parents can book</span>
                <span className="mt-0.5 block text-[12px] text-white/80">
                  Open slots show on your listing.
                </span>
              </span>
              <Plus className="h-4 w-4" />
            </button>
          ) : null}

          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(260px,0.9fr)] lg:items-start">
            <div className="min-w-0">
              <div
                role="tablist"
                aria-label="Dashboard sections"
                className="flex gap-1 rounded-2xl border border-hairline bg-white p-1 shadow-[0_8px_24px_rgba(26,35,28,0.05)]"
              >
                {(
                  [
                    {
                      id: "demos" as const,
                      label: "Requests",
                      Icon: Video,
                      count: demoAttention || undefined,
                    },
                    {
                      id: "schedule" as const,
                      label: "My hours",
                      Icon: CalendarDays,
                      count: undefined,
                    },
                    {
                      id: "grow" as const,
                      label: "Find parents",
                      Icon: Send,
                      count: undefined,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={dashTab === tab.id}
                    onClick={() => setDashTab(tab.id)}
                    className={cn(
                      "relative flex flex-1 items-center justify-center gap-1 rounded-lg px-2 py-2.5 text-[12px] font-bold leading-tight transition sm:gap-1.5 sm:px-3 sm:text-[13px]",
                      dashTab === tab.id
                        ? "bg-coral text-white shadow-sm"
                        : "text-muted hover:bg-cream hover:text-ink",
                    )}
                  >
                    <tab.Icon className="h-3.5 w-3.5 shrink-0 opacity-90" />
                    {tab.label}
                    {tab.count ? (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums",
                          dashTab === tab.id
                            ? "bg-white text-coral-dark"
                            : "bg-coral-wash text-coral-dark",
                        )}
                      >
                        {tab.count}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>

              <div className="mt-4 space-y-5">
                <div className={dashTab === "demos" ? "" : "hidden"}>
                  <Suspense fallback={null}>
                    <TutorDemos
                      onAttentionChange={setDemoAttention}
                      premiumActive={premiumActive}
                    />
                  </Suspense>
                </div>

                {dashTab === "schedule" ? (
                  <section className="rounded-2xl border border-hairline bg-white p-4 shadow-[0_8px_24px_rgba(26,35,28,0.05)] sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-semibold">Weekly slots</h2>
                        <p className="mt-0.5 text-xs text-muted">
                          Toggle booked after a WhatsApp confirmation.
                        </p>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="shrink-0 whitespace-nowrap"
                        onClick={openAddSlot}
                      >
                        <Plus className="h-4 w-4" />
                        Add slot
                      </Button>
                    </div>
                    {slotsError ? (
                      <p className="mt-3 text-sm font-medium text-coral-dark">
                        {slotsError}
                      </p>
                    ) : null}
                    {slots.length === 0 ? (
                      <div className="mt-4 rounded-xl border border-dashed border-hairline bg-white px-4 py-6 text-center">
                        <p className="text-sm text-muted">
                          No slots yet — add when you&apos;re free.
                        </p>
                        <Button
                          variant="secondary"
                          size="sm"
                          className="mt-3"
                          onClick={openAddSlot}
                        >
                          <Plus className="h-4 w-4" />
                          Add availability
                        </Button>
                      </div>
                    ) : (
                      <ul className="mt-4 divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-white">
                        {slots.map((slot, i) => {
                          const available = !slot.booked;
                          return (
                            <li
                              key={`${slot.day}-${slot.start}-${slot.end}`}
                              className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5"
                            >
                              <span className="font-medium text-ink">
                                {slotLabel(slot, timeFormat)}
                                <span
                                  className={cn(
                                    "ml-2 rounded-md px-1.5 py-0.5 text-[11px] font-semibold",
                                    available
                                      ? "bg-sage-wash text-sage"
                                      : "bg-cream-band text-muted",
                                  )}
                                >
                                  {available ? "Open" : "Booked"}
                                </span>
                              </span>
                              <button
                                type="button"
                                role="switch"
                                aria-checked={available}
                                onClick={() => toggleSlot(i)}
                                className={cn(
                                  "relative h-8 w-14 rounded-full transition-colors duration-150",
                                  available ? "bg-sage" : "bg-cream-band",
                                )}
                              >
                                <span
                                  className={cn(
                                    "absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-transform duration-150",
                                    available ? "left-7" : "left-1",
                                  )}
                                />
                                <span className="sr-only">
                                  {available ? "Available" : "Booked"}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </section>
                ) : null}

                {dashTab === "grow" ? (
                  <>
                    <section className="rounded-2xl border border-hairline bg-white p-4 shadow-[0_8px_24px_rgba(26,35,28,0.05)]">
                      <h2 className="text-base font-bold text-ink">
                        Find parents yourself
                      </h2>
                      <p className="mt-1 text-sm leading-relaxed text-muted">
                        {premiumActive
                          ? "Pitch as many parent posts as you like, and open the parent directory."
                          : "You can pitch 2 parent posts a day. If a parent accepts, their name stays hidden until Premium."}
                      </p>
                      <div className="mt-4 grid gap-2 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={openParentList}
                          className="rounded-xl border border-hairline bg-cream px-3.5 py-3 text-left transition hover:border-ink/20"
                        >
                          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-ink">
                            <Crown className="h-3.5 w-3.5" />
                            Parent directory
                          </p>
                          <p className="mt-1 text-sm font-semibold text-ink">
                            Browse parents and reach out
                          </p>
                        </button>
                        <Link
                          href="/board"
                          className="rounded-xl border border-hairline bg-cream px-3.5 py-3 text-left transition hover:border-ink/20"
                        >
                          <p className="text-[11px] font-bold uppercase tracking-wide text-ink">
                            Requirements board
                          </p>
                          <p className="mt-1 text-sm font-semibold text-ink">
                            Pitch open parent posts
                          </p>
                        </Link>
                      </div>
                    </section>
                    <PitchesSection />
                  </>
                ) : null}
              </div>
            </div>

            {/* --------------------------- right column --------------------------- */}
            <aside>
              <section className="overflow-hidden rounded-2xl border border-hairline bg-white shadow-[0_8px_24px_rgba(26,35,28,0.05)]">
              {strengthPct < 100 ? (
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="flex items-center gap-1.5 text-sm font-bold text-ink">
                      <ShieldCheck className="h-4 w-4 text-sage" />
                      Complete your listing
                    </h2>
                    <span
                      className={cn(
                        "rounded-md px-2 py-0.5 text-xs font-bold",
                        strengthPct >= 75
                          ? "bg-sage-wash text-sage"
                          : strengthPct >= 40
                            ? "bg-butter/70 text-ink"
                            : "bg-coral-wash text-coral-dark",
                      )}
                    >
                      {strengthPct}%
                    </span>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-cream-band">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        strengthPct >= 75 ? "bg-sage" : "bg-coral",
                      )}
                      style={{ width: `${strengthPct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-muted">
                    Parents trust a complete listing. Add these next.
                  </p>
                  <ul className="mt-3 space-y-1">
                    {strengthItems
                      .filter((i) => !i.done)
                      .slice(0, 3)
                      .map((item) => {
                        const inner = (
                          <>
                            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-hairline bg-white" />
                            <span className="min-w-0 flex-1 text-[13px] font-medium text-ink">
                              {item.label}
                            </span>
                            <span className="rounded bg-cream px-1.5 py-0.5 text-[10px] font-bold text-coral-dark">
                              ADD
                            </span>
                          </>
                        );
                        const itemCls =
                          "flex w-full items-start gap-2 rounded-md px-1 py-1.5 text-left transition hover:bg-cream";
                        return (
                          <li key={item.label}>
                            {item.href ? (
                              <Link href={item.href} className={itemCls}>
                                {inner}
                              </Link>
                            ) : (
                              <button
                                type="button"
                                onClick={openAddSlot}
                                className={itemCls}
                              >
                                {inner}
                              </button>
                            )}
                          </li>
                        );
                      })}
                  </ul>
                  <Link
                    href="/profiling?step=links"
                    className="mt-3 flex h-9 items-center justify-center rounded-md bg-ink text-[13px] font-semibold text-white transition hover:bg-ink/85"
                  >
                    Improve profile
                  </Link>
                </div>
              ) : null}

              <div className={strengthPct < 100 ? "border-t border-hairline" : undefined}>
                <WhoViewedCard
                  data={views}
                  loading={viewsLoading}
                  onRefresh={reloadViews}
                  premiumActive={premiumActive}
                  embedded
                />
              </div>
              </section>
            </aside>
          </div>
          <WhatsappGroupCard
            className="mt-6"
            description="Join the official mentor WhatsApp group to get updates and notifications on new parent posts, demo requests, and product news."
          />
          <DeleteAccountSection />
        </div>
      </main>
      <Footer />

      {addOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-slot-title"
        >
          <button
            type="button"
            className="absolute inset-0 bg-ink/40"
            aria-label="Close dialog"
            onClick={() => setAddOpen(false)}
          />
          <div className="relative z-10 w-full max-w-sm rounded-t-xl border border-hairline bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-xl sm:rounded-xl sm:p-6 sm:pb-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 id="add-slot-title" className="text-lg font-bold text-ink">
                  Add a weekly slot
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  Saves instantly and shows on your public listing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-cream"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {addError && (
              <p className="mt-3 rounded-md border border-coral/40 bg-coral-wash px-3 py-2 text-[13px] font-medium text-coral-dark">
                {addError}
              </p>
            )}

            <div className="mt-4 space-y-3">
              <label className="block">
                <span className="mb-1.5 block text-[13px] font-semibold text-ink">
                  Day
                </span>
                <select
                  value={newDay}
                  onChange={(e) =>
                    setNewDay(e.target.value as AvailabilitySlot["day"])
                  }
                  className="h-11 w-full appearance-none rounded-md border border-hairline bg-white px-3 text-[15px] text-ink outline-none transition focus:border-ink/40"
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {DAY_LABEL[d]}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-semibold text-ink">
                    From
                  </span>
                  <select
                    value={newStart}
                    onChange={(e) => setNewStart(e.target.value)}
                    className="h-11 w-full appearance-none rounded-md border border-hairline bg-white px-3 text-[15px] text-ink outline-none transition focus:border-ink/40"
                  >
                    {TIME_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {formatTime(t, timeFormat)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-semibold text-ink">
                    To
                  </span>
                  <select
                    value={newEnd}
                    onChange={(e) => setNewEnd(e.target.value)}
                    className="h-11 w-full appearance-none rounded-md border border-hairline bg-white px-3 text-[15px] text-ink outline-none transition focus:border-ink/40"
                  >
                    {TIME_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {formatTime(t, timeFormat)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                disabled={adding}
                className="flex h-11 flex-1 items-center justify-center rounded-md border border-hairline bg-white text-sm font-semibold text-ink transition hover:bg-cream disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddSlot}
                disabled={adding}
                className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-md bg-coral text-sm font-semibold text-white transition hover:bg-coral-dark disabled:opacity-60"
              >
                {adding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                {adding ? "Saving…" : "Add slot"}
              </button>
            </div>
          </div>
        </div>
      )}

      <PremiumCheckoutDialog
        open={parentListCheckoutOpen}
        intent="parent-list"
        source="dashboard_parent_list"
        onOpenChange={setParentListCheckoutOpen}
        onSuccess={() => {
          setParentListCheckoutOpen(false);
          router.push("/parentslist");
        }}
      />
      <PremiumCheckoutDialog
        open={upgradeCheckoutOpen}
        source="dashboard_upgrade_popup"
        onOpenChange={setUpgradeCheckoutOpen}
        onSuccess={() => {
          setUpgradeCheckoutOpen(false);
        }}
      />
    </>
  );
}
