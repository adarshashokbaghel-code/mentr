"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { LoopStartSheet } from "@/components/developer-pro/auth/loop-start-sheet";
import { LoopAvatar } from "@/components/developer-pro/profile/loop-avatar";
import { LoopCompanyProgress } from "@/components/developer-pro/profile/loop-company-progress";
import {
  fetchLoopLeaderboard,
  fetchLoopProfile,
  type LoopLeaderboardPayload,
  type LoopLeaderboardRow,
  type LoopProfilePayload,
} from "@/lib/developer-pro/loop-client";
import {
  SHEET_COMPANIES,
  SHEET_PROBLEMS,
  companyProblemCount,
} from "@/lib/developer-pro/sheet";
import { Flame, Search, Trophy } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import "@/components/developer-pro/profile/loop-profile.css";
import "@/components/developer-pro/profile/loop-leaderboard.css";

const GUEST_COMPANIES = SHEET_COMPANIES.map((company) => ({
  id: company.id,
  name: company.name,
  logo: company.logo,
  solved: 0,
  total: companyProblemCount(SHEET_PROBLEMS, company.id),
}));

function climbCopy(board: LoopLeaderboardPayload) {
  const me = board.me;
  if (!me) {
    return "Sign in, solve one unique question, and your place appears on this board.";
  }
  if (!me.rank) {
    return board.rankedUsers === 0
      ? "No one is ranked yet. The first accepted solve takes #1."
      : "One accepted solve puts you on the ranking.";
  }
  if (me.rank === 1 && !me.tied) {
    return "You are holding #1. Keep solving to stay ahead.";
  }
  if (me.rank === 1 && me.tied) {
    return "You are tied for #1. One more unique solve takes the lead alone.";
  }
  if (me.next) {
    const solves = me.next.gap === 1 ? "solve" : "solves";
    return `${me.next.gap} more unique ${solves} to pass ${me.next.name}.`;
  }
  if (me.tied) {
    return "You are tied at this score. One more unique solve moves you up.";
  }
  return "Keep solving unique questions to climb.";
}

function Podium({
  rows,
  youId,
}: {
  rows: LoopLeaderboardRow[];
  youId?: string;
}) {
  const top = rows.slice(0, 3);
  if (top.length === 0) return null;

  return (
    <div className="loop-profile-card">
      <div className="loop-board-podium">
        {top.map((row, index) => (
          <Link
            key={row.id}
            href={`/loop/profile/${row.id}`}
            className="loop-board-podium-card"
            data-place={String(index + 1)}
            data-self={row.id === youId ? "true" : undefined}
          >
            <span
              className="loop-profile-rank-badge"
              data-place={row.rank <= 3 ? String(row.rank) : undefined}
            >
              #{row.rank}
            </span>
            <span className="mt-3">
              <LoopAvatar
                userId={row.id}
                name={row.name}
                imageUrl={row.imageUrl}
                size={index === 0 ? 56 : 46}
              />
            </span>
            <p className="mt-2 w-full truncate font-loop text-[14px] font-medium text-type">
              {row.id === youId ? "You" : row.name}
            </p>
            <p className="mt-1 font-loop-mono text-[12px] text-quiet">
              {row.totalSolved} solved
            </p>
            <p className="mt-1 font-loop text-[11px] text-faint">
              {row.dsaSolved} DSA · {row.aptitudeSolved} aptitude · {row.streak}d
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}

function BoardSkeleton() {
  return (
    <div className="loop-profile-card mt-4 overflow-hidden" aria-hidden>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 border-b border-rule px-4 py-3 last:border-0">
          <span className="loop-board-skel w-8" />
          <span className="loop-board-skel w-8 rounded-full" style={{ height: 32, width: 32 }} />
          <span className="loop-board-skel flex-1" />
          <span className="loop-board-skel w-10" />
        </div>
      ))}
    </div>
  );
}

export function LoopLeaderboardView() {
  const { user, loading: authLoading } = useAuth();
  const [board, setBoard] = useState<LoopLeaderboardPayload | null>(null);
  const [profile, setProfile] = useState<LoopProfilePayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    void fetchLoopLeaderboard()
      .then((data) => {
        if (!cancelled) setBoard(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setBoard(null);
          setError(err instanceof Error ? err.message : "Could not load ranking");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey, user?.id]);

  useEffect(() => {
    let cancelled = false;
    if (!user) {
      setProfile(null);
      return;
    }
    void fetchLoopProfile()
      .then((data) => {
        if (!cancelled) setProfile(data);
      })
      .catch(() => {
        if (!cancelled) setProfile(null);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const youId = board?.me?.id ?? user?.id;
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!board) return [];
    if (!q) return board.rows;
    return board.rows.filter((row) => row.name.toLowerCase().includes(q));
  }, [board, query]);

  const companies = profile?.companies ?? GUEST_COMPANIES;
  const companyNote = user
    ? undefined
    : "Sign in to track solved questions in each company pack.";

  return (
    <main id="main-content" className="loop-profile pb-20 pt-24 min-[1025px]:pt-28">
      <div className="loop-profile-shell">
        <p className="mb-4 font-loop text-[13px] text-quiet">
          <Link href="/loop" className="hover:text-type">
            Loop
          </Link>
          <span className="px-1.5 text-faint">/</span>
          Ranking
        </p>

        <div className="loop-board-hero">
          <div>
            <p className="loop-profile-kicker">Overall board</p>
            <h1 className="mt-1 inline-flex items-center gap-2.5 font-loop text-[32px] font-medium tracking-[-0.04em] text-type">
              <Trophy className="h-7 w-7 text-cobalt-500" />
              Loop ranking
            </h1>
            <p className="mt-2 max-w-[46ch] font-loop text-[14px] leading-6 text-quiet">
              Ranked by unique questions solved across DSA packs and aptitude.
              First accepted solve counts. Ties go to the more recently active solver.
            </p>
          </div>
          <div className="loop-board-actions">
            <Link href="/loop/sheet" className="loop-board-btn loop-board-btn-primary">
              Open the sheet
            </Link>
            {user ? (
              <Link href="/loop/profile" className="loop-board-btn loop-board-btn-ghost">
                Your profile
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="loop-board-btn loop-board-btn-ghost"
              >
                Sign in to compete
              </button>
            )}
          </div>
        </div>

        {board ? (
          <div className="loop-board-stats">
            <div className="loop-board-stat">
              <strong>{board.rankedUsers}</strong>
              <span>Ranked solvers</span>
            </div>
            <div className="loop-board-stat">
              <strong>{board.catalog.questionTotal}</strong>
              <span>
                Questions · {board.catalog.dsaTotal} DSA · {board.catalog.aptitudeTotal} aptitude
              </span>
            </div>
            <div className="loop-board-stat">
              <strong>{board.me?.rank ? `#${board.me.rank}` : "—"}</strong>
              <span>{board.me?.rank ? "Your rank" : user ? "Unranked" : "Sign in to rank"}</span>
            </div>
          </div>
        ) : null}

        <section className="loop-profile-card loop-board-you mt-4">
          {authLoading || (!board && !error) ? (
            <p className="font-loop text-[14px] text-quiet">Loading your place…</p>
          ) : (
            <>
              <div className="loop-board-you-top">
                <div className="flex min-w-0 items-center gap-3">
                  {board?.me ? (
                    <LoopAvatar
                      userId={board.me.id}
                      name={board.me.name}
                      imageUrl={board.me.imageUrl}
                      size={48}
                    />
                  ) : (
                    <span className="loop-profile-metric-icon !h-12 !w-12">
                      <Trophy className="h-5 w-5 text-cobalt-500" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="loop-profile-kicker">Your place</p>
                    <h2 className="mt-1 truncate font-loop text-[20px] font-medium tracking-[-0.03em] text-type">
                      {board?.me
                        ? board.me.rank
                          ? `#${board.me.rank} of ${board.rankedUsers}`
                          : "Not ranked yet"
                        : "Join the ranking"}
                    </h2>
                    <p className="mt-1 font-loop text-[13px] leading-5 text-quiet">
                      {board ? climbCopy(board) : "See where you stand after you sign in."}
                    </p>
                  </div>
                </div>
                <div className="loop-board-actions">
                  {user ? (
                    <Link href="/loop/sheet" className="loop-board-btn loop-board-btn-primary">
                      {board?.me?.rank ? "Keep solving" : "Solve to enter"}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAuthOpen(true)}
                      className="loop-board-btn loop-board-btn-primary"
                    >
                      Sign in
                    </button>
                  )}
                </div>
              </div>
              {board?.me ? (
                <div className="loop-board-you-metrics font-loop text-[13px] text-quiet">
                  <span>
                    <strong className="text-type">{board.me.totalSolved}</strong> solved
                  </span>
                  <span>
                    <strong className="text-type">{board.me.dsaSolved}</strong> DSA
                  </span>
                  <span>
                    <strong className="text-type">{board.me.aptitudeSolved}</strong> aptitude
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Flame className="h-3.5 w-3.5 text-ember-600" />
                    <strong className="text-type">{board.me.streak}</strong> day streak
                  </span>
                </div>
              ) : null}
            </>
          )}
        </section>

        {error ? (
          <div className="loop-profile-card mt-4 px-5 py-8 text-center">
            <p className="font-loop text-[14px] text-quiet">{error}</p>
            <button
              type="button"
              onClick={() => setReloadKey((n) => n + 1)}
              className="loop-board-btn loop-board-btn-primary mt-4"
            >
              Try again
            </button>
          </div>
        ) : null}

        <div className="loop-board-main mt-4">
            {!board && !error ? <BoardSkeleton /> : null}

            {board ? (
              <>
                {!query.trim() ? <Podium rows={board.rows} youId={youId} /> : null}

                <section className="loop-profile-card mt-4 overflow-hidden">
                  <div className="loop-board-toolbar">
                    <div>
                      <h2 className="loop-profile-title">All solvers</h2>
                      <p className="mt-0.5 font-loop text-[12px] text-quiet">
                        Top {board.rows.length} of {board.rankedUsers} ranked
                      </p>
                    </div>
                    <label className="relative">
                      <span className="loop-board-sr">Search solvers</span>
                      <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-faint" />
                      <input
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search solvers"
                        className="loop-board-search pl-8"
                      />
                    </label>
                  </div>

                  <div className="loop-board-head">
                    <span>Rank</span>
                    <span>Solver</span>
                    <span>Solved</span>
                    <span>DSA</span>
                    <span>Aptitude</span>
                    <span>Streak</span>
                  </div>

                  {board.rows.length === 0 ? (
                    <div className="px-4 py-12 text-center">
                      <p className="font-loop text-[15px] text-type">No ranked solvers yet.</p>
                      <p className="mt-1 font-loop text-[13px] text-quiet">
                        Solve the first question and take #1.
                      </p>
                      <Link href="/loop/sheet" className="loop-board-btn loop-board-btn-primary mt-4">
                        Open the sheet
                      </Link>
                    </div>
                  ) : filtered.length === 0 ? (
                    <p className="px-4 py-10 text-center font-loop text-[14px] text-quiet">
                      No solver matches “{query.trim()}”.
                    </p>
                  ) : (
                    <ol>
                      {filtered.map((row) => (
                        <li key={row.id}>
                          <Link
                            href={`/loop/profile/${row.id}`}
                            className="loop-board-row"
                            data-self={row.id === youId ? "true" : undefined}
                          >
                            <span
                              className="loop-profile-rank-badge"
                              data-place={row.rank <= 3 ? String(row.rank) : undefined}
                            >
                              #{row.rank}
                            </span>
                            <span className="flex min-w-0 items-center gap-2.5">
                              <LoopAvatar
                                userId={row.id}
                                name={row.name}
                                imageUrl={row.imageUrl}
                                size={34}
                              />
                              <span className="min-w-0">
                                <span className="flex items-center gap-2">
                                  <span className="truncate font-loop text-[14px] text-type">
                                    {row.name}
                                  </span>
                                  {row.id === youId ? (
                                    <span className="loop-profile-rank-chip !h-5 !px-1.5 text-[10px]">
                                      You
                                    </span>
                                  ) : null}
                                </span>
                                <span className="loop-board-sub">
                                  <span>{row.dsaSolved} DSA</span>
                                  <span>{row.aptitudeSolved} aptitude</span>
                                  <span className="inline-flex items-center gap-1">
                                    <Flame className="h-3 w-3 text-ember-600" />
                                    {row.streak}d
                                  </span>
                                </span>
                              </span>
                            </span>
                            <span className="loop-board-solved">{row.totalSolved}</span>
                            <span className="loop-board-col hidden min-[720px]:inline">
                              {row.dsaSolved}
                            </span>
                            <span className="loop-board-col hidden min-[720px]:inline">
                              {row.aptitudeSolved}
                            </span>
                            <span className="loop-board-col hidden items-center gap-1 min-[720px]:inline-flex">
                              <Flame className="h-3.5 w-3.5 text-ember-600" />
                              {row.streak}d
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ol>
                  )}
                </section>
              </>
            ) : null}
        </div>

        <div className="loop-board-below">
          <section className="loop-profile-card p-5">
            <h2 className="loop-profile-title">How ranking works</h2>
            <ul className="mt-3 space-y-2 font-loop text-[13px] leading-5 text-quiet">
              <li>Each unique DSA or aptitude question counts once, after the first accepted solve.</li>
              <li>DSA and aptitude add together. Repeating a question does not raise your rank.</li>
              <li>Solvers with the same score share a rank. Display order then uses latest activity.</li>
              <li>You need at least one solve to appear on the board.</li>
            </ul>
            <div className="loop-board-actions mt-4">
              <Link href="/loop/sheet" className="loop-board-btn loop-board-btn-primary">
                Climb by solving
              </Link>
            </div>
          </section>
          <aside className="loop-board-rail">
            <LoopCompanyProgress companies={companies} note={companyNote} />
          </aside>
        </div>
      </div>

      <LoopStartSheet
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSignedIn={() => {
          setAuthOpen(false);
          setReloadKey((n) => n + 1);
        }}
      />
    </main>
  );
}
