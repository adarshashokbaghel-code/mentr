"use client";

import { LoopAvatar } from "@/components/developer-pro/profile/loop-avatar";
import { LoopCompanyProgress } from "@/components/developer-pro/profile/loop-company-progress";
import { LOOP_EASY, LOOP_HARD, LOOP_MEDIUM } from "@/components/developer-pro/sheet/pack-progress-ring";
import { LoopStartSheet } from "@/components/developer-pro/auth/loop-start-sheet";
import { useAuth } from "@/components/auth/auth-provider";
import {
  fetchLoopLeaderboard,
  fetchLoopProfile,
  fetchLoopPublicProfile,
  type LoopLeaderboardPayload,
  type LoopProfilePayload,
} from "@/lib/developer-pro/loop-client";
import { cn } from "@/lib/utils";
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Flame,
  Target,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import "@/components/developer-pro/profile/loop-profile.css";

type DiffMap = LoopProfilePayload["difficulty"];

function formatWhen(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function mergeDifficulty(dsa: DiffMap, aptitude?: DiffMap): DiffMap {
  const apt = aptitude ?? {
    Easy: { solved: 0, total: 0 },
    Medium: { solved: 0, total: 0 },
    Hard: { solved: 0, total: 0 },
  };
  return {
    Easy: {
      solved: dsa.Easy.solved + apt.Easy.solved,
      total: dsa.Easy.total + apt.Easy.total,
    },
    Medium: {
      solved: dsa.Medium.solved + apt.Medium.solved,
      total: dsa.Medium.total + apt.Medium.total,
    },
    Hard: {
      solved: dsa.Hard.solved + apt.Hard.solved,
      total: dsa.Hard.total + apt.Hard.total,
    },
  };
}

function heatLevel(solves: number, active: boolean) {
  if (solves >= 4) return 4;
  if (solves === 3) return 3;
  if (solves === 2) return 2;
  if (solves === 1) return 1;
  if (active) return 1;
  return 0;
}

type HeatCell = LoopProfilePayload["heatmap"][number] & { pad?: boolean };

function Heatmap({ days }: { days: LoopProfilePayload["heatmap"] }) {
  const { weeks, months, yearSolves } = useMemo(() => {
    if (days.length === 0) {
      return { weeks: [] as HeatCell[][], months: [] as string[], yearSolves: 0 };
    }
    const first = new Date(`${days[0].day}T00:00:00Z`);
    const pad = first.getUTCDay();
    const cells: HeatCell[] = [
      ...Array.from({ length: pad }, (_, i) => ({
        day: `pad-${i}`,
        solves: 0,
        active: false,
        pad: true,
      })),
      ...days,
    ];
    const cols: HeatCell[][] = [];
    for (let i = 0; i < cells.length; i += 7) cols.push(cells.slice(i, i + 7));
    let lastMonth = "";
    const labels = cols.map((week) => {
      const stamp = week.find((cell) => !cell.pad)?.day;
      if (!stamp) return "";
      const month = new Date(`${stamp}T00:00:00Z`).toLocaleString("en-US", {
        month: "short",
        timeZone: "UTC",
      });
      if (month === lastMonth) return "";
      lastMonth = month;
      return month;
    });
    return {
      weeks: cols,
      months: labels,
      yearSolves: days.reduce((sum, day) => sum + day.solves, 0),
    };
  }, [days]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="loop-profile-title">
            {yearSolves} submission{yearSolves === 1 ? "" : "s"} in the last year
          </p>
          <p className="mt-1 font-loop text-[12px] text-quiet">
            Daily first-time solves across DSA packs and aptitude.
          </p>
        </div>
        <div className="loop-profile-heat-legend font-loop text-[11px] text-faint">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <span
              key={level}
              className="loop-profile-heat-cell"
              data-level={level || undefined}
            />
          ))}
          <span>More</span>
        </div>
      </div>
      <div
        className="loop-profile-heat-board"
        style={{ "--heat-weeks": String(Math.max(weeks.length, 1)) } as CSSProperties}
      >
        <div className="loop-profile-heat">
          {weeks.map((week, wi) => (
            <div key={week[0]?.day ?? wi} className="loop-profile-heat-week">
              {week.map((cell) => (
                <span
                  key={cell.day}
                  title={cell.pad ? undefined : `${cell.day}: ${cell.solves} solved`}
                  className="loop-profile-heat-cell"
                  data-pad={cell.pad ? "true" : undefined}
                  data-level={cell.pad ? undefined : heatLevel(cell.solves, cell.active) || undefined}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="loop-profile-heat mt-2">
          {months.map((label, i) => (
            <span key={`${label}-${i}`} className="loop-profile-heat-month">
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProblemsDonut({ difficulty }: { difficulty: DiffMap }) {
  const easy = difficulty.Easy.solved;
  const medium = difficulty.Medium.solved;
  const hard = difficulty.Hard.solved;
  const solved = easy + medium + hard;
  const total = difficulty.Easy.total + difficulty.Medium.total + difficulty.Hard.total;
  const r = 54;
  const c = 2 * Math.PI * r;
  const filled = total ? (solved / total) * c : 0;
  const parts = [
    { n: easy, color: LOOP_EASY, label: "Easy", total: difficulty.Easy.total },
    { n: medium, color: LOOP_MEDIUM, label: "Medium", total: difficulty.Medium.total },
    { n: hard, color: LOOP_HARD, label: "Hard", total: difficulty.Hard.total },
  ];
  let offset = 0;

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <div className="relative mx-auto loop-profile-donut">
        <svg viewBox="0 0 148 148" className="h-full w-full -rotate-90">
          <circle
            cx="74"
            cy="74"
            r={r}
            fill="none"
            stroke="var(--loop-field-2)"
            strokeWidth="14"
          />
          {solved > 0
            ? parts.map((part) => {
                const len = solved ? (part.n / solved) * filled : 0;
                const dash = `${len} ${c - len}`;
                const node = (
                  <circle
                    key={part.label}
                    cx="74"
                    cy="74"
                    r={r}
                    fill="none"
                    stroke={part.color}
                    strokeWidth="14"
                    strokeDasharray={dash}
                    strokeDashoffset={-offset}
                    strokeLinecap="butt"
                  />
                );
                offset += len;
                return node;
              })
            : null}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="font-loop text-[18px] font-medium leading-none tracking-[-0.04em] text-type tabular-nums">
            {solved}
            <span className="text-[13px] font-normal text-faint">/{total}</span>
          </p>
          <p className="mt-1 font-loop text-[11px] text-quiet">Solved</p>
        </div>
      </div>
      <ul className="min-w-0 flex-1 space-y-2.5">
        {parts.map((part) => (
          <li key={part.label} className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 font-loop text-[13px] text-quiet">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: part.color }} />
              {part.label}
            </span>
            <span className="font-loop-mono text-[13px] tabular-nums text-type">
              {part.n}
              <span className="text-faint">/{part.total}</span>
            </span>
          </li>
        ))}
        <li className="flex items-center justify-between border-t border-rule pt-2.5 font-loop text-[13px]">
          <span className="text-quiet">Sheet coverage</span>
          <span className="font-loop-mono tabular-nums text-type">
            {total ? Math.round((solved / total) * 100) : 0}%
          </span>
        </li>
      </ul>
    </div>
  );
}

function MetricRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="loop-profile-metric">
      <span className="loop-profile-metric-icon">{icon}</span>
      <span className="min-w-0 flex-1 font-loop text-[13px] text-quiet">{label}</span>
      <span className="font-loop text-[18px] font-medium tracking-[-0.03em] text-type">{value}</span>
    </div>
  );
}

function ProgressMeter({
  label,
  solved,
  total,
}: {
  label: string;
  solved: number;
  total: number;
}) {
  const pct = total ? Math.round((solved / total) * 100) : 0;
  return (
    <div className="loop-profile-progress">
      <div className="loop-profile-progress-row">
        <span className="font-loop text-quiet">{label}</span>
        <span className="font-loop-mono tabular-nums text-type">
          {solved}
          <span className="text-faint">/{total}</span>
        </span>
      </div>
      <div className="loop-profile-bar mt-1.5">
        <span style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

type RankRow = LoopLeaderboardPayload["rows"][number];

function RankPodium({
  rows,
  youId,
}: {
  rows: RankRow[];
  youId?: string;
}) {
  const top = rows.filter((row) => row.rank <= 3).slice(0, 3);
  if (top.length < 2) return null;
  return (
    <div className="loop-profile-podium">
      {top.map((row) => (
        <Link
          key={row.id}
          href={`/loop/profile/${row.id}`}
          className="loop-profile-podium-slot"
          data-place={String(row.rank)}
        >
          <span className="loop-profile-podium-avatar">
            <LoopAvatar
              userId={row.id}
              name={row.name}
              imageUrl={row.imageUrl}
              size={row.rank === 1 ? 44 : 36}
              className={row.id === youId ? "ring-2 ring-cobalt-500" : undefined}
            />
            <span className="loop-profile-podium-place" data-place={String(row.rank)}>
              {row.rank}
            </span>
          </span>
          <p className="mt-2 w-full truncate text-center font-loop text-[11px] font-medium text-type">
            {row.id === youId ? "You" : row.name.split(" ")[0]}
          </p>
          <p className="font-loop-mono text-[10px] text-quiet">{row.totalSolved} solved</p>
          <span className="loop-profile-podium-block" data-place={String(row.rank)} />
        </Link>
      ))}
    </div>
  );
}

export function LoopProfileView({ userId }: { userId?: string }) {
  const { user, loading } = useAuth();
  const [profile, setProfile] = useState<LoopProfilePayload | null>(null);
  const [board, setBoard] = useState<LoopLeaderboardPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const own = !userId;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const next = userId
          ? await fetchLoopPublicProfile(userId)
          : await fetchLoopProfile();
        if (!cancelled) {
          setProfile(next);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setProfile(null);
          setError(err instanceof Error ? err.message : "Could not load profile");
        }
      }
    }
    if (own && (loading || !user)) return;
    void load();
    void fetchLoopLeaderboard()
      .then((data) => {
        if (!cancelled) setBoard(data);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [own, userId, user, loading]);

  if (own && loading) {
    return (
      <main id="main-content" className="loop-profile py-16">
        <div className="loop-profile-shell">
          <p className="font-loop text-[14px] text-quiet">Loading profile…</p>
        </div>
      </main>
    );
  }

  if (own && !user) {
    return (
      <main id="main-content" className="loop-profile py-16">
        <div className="loop-profile-shell">
          <div className="loop-profile-card mx-auto max-w-lg px-6 py-10 text-center">
            <h1 className="font-loop text-[28px] font-medium tracking-[-0.03em] text-type">
              Your Loop profile
            </h1>
            <p className="mt-2 font-loop text-[14px] text-quiet">
              Sign in to see solved questions, company progress, streak, and ranking.
            </p>
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="mt-6 inline-flex h-10 items-center rounded-md bg-[#1a62c4] px-5 font-loop text-[14px] font-medium text-white"
            >
              Sign in
            </button>
          </div>
        </div>
        <LoopStartSheet
          open={authOpen}
          onClose={() => setAuthOpen(false)}
          onSignedIn={() => setAuthOpen(false)}
        />
      </main>
    );
  }

  if (error) {
    return (
      <main id="main-content" className="loop-profile py-16">
        <div className="loop-profile-shell">
          <p className="font-loop text-[14px] text-quiet">{error}</p>
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main id="main-content" className="loop-profile py-16">
        <div className="loop-profile-shell">
          <p className="font-loop text-[14px] text-quiet">Loading profile…</p>
        </div>
      </main>
    );
  }

  const difficulty = mergeDifficulty(profile.difficulty, profile.aptitudeDifficulty);
  const companies = [...profile.companies]
    .filter((c) => c.total > 0)
    .sort((a, b) => b.solved - a.solved || a.name.localeCompare(b.name));
  const attempts = profile.counts.dsaAttempts + profile.counts.aptitudeAttempts;
  const catalogTotal = profile.counts.dsaTotal + profile.counts.aptitudeTotal;

  return (
    <main id="main-content" className="loop-profile pb-20 pt-24 min-[1025px]:pt-28">
      <div className="loop-profile-shell">
        <p className="mb-4 font-loop text-[13px] text-quiet">
          <Link href="/loop" className="hover:text-type">
            Loop
          </Link>
          <span className="px-1.5 text-faint">/</span>
          Profile
        </p>

        <div className="loop-profile-layout">
        <div className="loop-profile-main">
        <section className="loop-profile-card loop-profile-identity mb-4">
          <div className="loop-profile-identity-body">
            <div className="loop-profile-identity-top">
              <div className="flex min-w-0 items-center gap-3">
                <LoopAvatar
                  userId={profile.id}
                  name={profile.name}
                  imageUrl={profile.imageUrl}
                  size={72}
                  className="loop-profile-avatar-hero"
                />
                <div className="min-w-0">
                  <p className="loop-profile-kicker">Loop solver</p>
                  <h1 className="mt-1 truncate font-loop text-[26px] font-medium tracking-[-0.04em] text-type">
                    {profile.name}
                  </h1>
                  <p className="mt-1 font-loop text-[13px] text-quiet">
                    {profile.rank
                      ? `Rank #${profile.rank} of ${profile.rankedUsers}`
                      : "Unranked until the first solve"}
                    {profile.lastVisitAt ? ` · last active ${formatWhen(profile.lastVisitAt)}` : ""}
                  </p>
                </div>
              </div>
              <span className="loop-profile-rank-chip">
                <Trophy className="h-3.5 w-3.5 text-cobalt-500" />
                {profile.rank ? `#${profile.rank}` : "Unranked"}
              </span>
            </div>
            <div className="loop-profile-meta">
              <span className="loop-profile-meta-item">
                <CheckCircle2 className="h-3.5 w-3.5 text-cobalt-500" />
                <strong>
                  {profile.counts.totalSolved}/{catalogTotal}
                </strong>
                Solved
              </span>
              <span className="loop-profile-meta-item">
                <Flame className="h-3.5 w-3.5 text-ember-600" />
                <strong>{profile.streak}</strong>
                Day streak
              </span>
              <span className="loop-profile-meta-item">
                <CalendarDays className="h-3.5 w-3.5 text-cobalt-500" />
                <strong>{profile.daysActive}</strong>
                Active days
              </span>
              <span className="loop-profile-meta-item">
                <Building2 className="h-3.5 w-3.5 text-ember-600" />
                <strong>
                  {companies.filter((c) => c.solved > 0).length}/{companies.length}
                </strong>
                Companies
              </span>
            </div>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr] lg:items-stretch">
          <article className="loop-profile-card flex h-full flex-col p-5">
            <h2 className="loop-profile-title mb-4">Problems overview</h2>
            <ProblemsDonut difficulty={difficulty} />
            <ProgressMeter
              label="DSA"
              solved={profile.counts.dsaSolved}
              total={profile.counts.dsaTotal}
            />
            <ProgressMeter
              label="Aptitude"
              solved={profile.counts.aptitudeSolved}
              total={profile.counts.aptitudeTotal}
            />
            <div className="mt-5 border-t border-rule pt-4">
              <h3 className="loop-profile-title">Recent submissions</h3>
              {profile.recent.length === 0 ? (
                <p className="mt-4 font-loop text-[13px] text-quiet">No submissions yet.</p>
              ) : (
                <ul className="mt-3 divide-y divide-rule">
                  {profile.recent.map((row, i) => (
                    <li key={`${row.slug}-${row.at}-${i}`} className="flex items-center gap-3 py-2.5">
                      <span
                        className={cn(
                          "h-2 w-2 shrink-0 rounded-full",
                          row.solved ? "bg-cobalt-500" : "bg-ember-600",
                        )}
                      />
                      <div className="min-w-0 flex-1">
                        <Link
                          href={row.href}
                          className="block truncate font-loop text-[13px] text-type hover:text-cobalt-500"
                        >
                          {row.title}
                        </Link>
                        <p className="font-loop text-[11px] text-faint">
                          {row.solved ? "Accepted" : "Attempted"}
                          {row.passed != null && row.total != null ? ` · ${row.passed}/${row.total}` : ""}
                          {` · ${formatWhen(row.at)}`}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>

          <div className="grid gap-4">
            <article className="loop-profile-card overflow-hidden">
              <div className="loop-profile-streak-hero">
                <p className="inline-flex items-center gap-1.5 font-loop text-[13px] text-quiet">
                  <Flame className="h-4 w-4 text-ember-600" />
                  Current streak
                </p>
                <p className="mt-2 font-loop text-[28px] font-medium tracking-[-0.04em] text-type">
                  {profile.streak} Day{profile.streak === 1 ? "" : "s"}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 px-5 py-4">
                <div>
                  <p className="font-loop text-[12px] text-quiet">Longest streak</p>
                  <p className="mt-1 font-loop text-[20px] font-medium tracking-[-0.03em] text-type">
                    {profile.bestStreak} Day{profile.bestStreak === 1 ? "" : "s"}
                  </p>
                </div>
                <div>
                  <p className="font-loop text-[12px] text-quiet">Attempts</p>
                  <p className="mt-1 font-loop text-[20px] font-medium tracking-[-0.03em] text-type">
                    {attempts}
                  </p>
                </div>
              </div>
            </article>
            <article className="loop-profile-card px-5 py-2">
              <MetricRow
                icon={<CheckCircle2 className="h-4 w-4 text-cobalt-500" />}
                label="Solved"
                value={`${profile.counts.totalSolved}/${catalogTotal}`}
              />
              <MetricRow
                icon={<Target className="h-4 w-4 text-cobalt-500" />}
                label="DSA solved"
                value={`${profile.counts.dsaSolved}/${profile.counts.dsaTotal}`}
              />
              <MetricRow
                icon={<CalendarDays className="h-4 w-4 text-cobalt-500" />}
                label="Aptitude solved"
                value={`${profile.counts.aptitudeSolved}/${profile.counts.aptitudeTotal}`}
              />
              <MetricRow
                icon={<Trophy className="h-4 w-4 text-cobalt-500" />}
                label="Overall rank"
                value={profile.rank ? `#${profile.rank}` : "—"}
              />
            </article>
          </div>
        </section>

        <section className="loop-profile-card mt-4 p-5">
          <Heatmap days={profile.heatmap} />
        </section>
        </div>

        <aside className="loop-profile-rail">
          <article className="loop-profile-card p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="loop-profile-title inline-flex items-center gap-2">
                <span className="loop-profile-metric-icon !h-8 !w-8">
                  <Trophy className="h-4 w-4 text-cobalt-500" />
                </span>
                Overall ranking
              </h2>
              <Link href="/loop/leaderboard" className="font-loop text-[13px] text-cobalt-500">
                View all
              </Link>
            </div>
            {board?.rows.length ? (
              <>
                <RankPodium rows={board.rows} youId={own ? profile.id : undefined} />
                <ol className="space-y-0.5">
                  {board.rows.slice(0, 8).map((row) => (
                    <li key={row.id}>
                      <Link
                        href={`/loop/profile/${row.id}`}
                        className="loop-profile-rank-row"
                        data-self={row.id === profile.id ? "true" : undefined}
                      >
                        <span
                          className="loop-profile-rank-badge"
                          data-place={row.rank <= 3 ? String(row.rank) : undefined}
                        >
                          #{row.rank}
                        </span>
                        <LoopAvatar
                          userId={row.id}
                          name={row.name}
                          imageUrl={row.imageUrl}
                          size={32}
                        />
                        <span className="min-w-0 flex-1 truncate font-loop text-[13px] text-type">
                          {row.name}
                        </span>
                        <span className="loop-profile-rank-count">
                          <CheckCircle2 className="h-3.5 w-3.5 text-cobalt-500" />
                          {row.totalSolved}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </>
            ) : (
              <p className="py-8 text-center font-loop text-[13px] text-quiet">No ranked solvers yet.</p>
            )}
          </article>
          <div className="mt-4">
            <LoopCompanyProgress companies={companies} />
          </div>
        </aside>
        </div>
      </div>
    </main>
  );
}
