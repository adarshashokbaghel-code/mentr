import { Types } from "mongoose";
import { APTITUDE_BANK as APTITUDE_QUESTIONS } from "../../src/lib/developer-pro/aptitude-bank";
import {
  SHEET_COMPANIES,
  SHEET_PROBLEMS,
} from "../../src/lib/developer-pro/sheet";
import { User, type ILoop, type IUser } from "../models/User";

const HEATMAP_DAYS = 371;
const LEADERBOARD_LIMIT = 50;

type DifficultyKey = "Easy" | "Medium" | "Hard";

export type LoopProfileSolve = {
  kind: "dsa" | "aptitude";
  slug: string;
  title: string;
  difficulty: string;
  companyId: string | null;
  companyName: string | null;
  href: string;
};

export type LoopProfilePayload = {
  id: string;
  name: string;
  imageUrl: string | null;
  role: string;
  rank: number | null;
  rankedUsers: number;
  streak: number;
  bestStreak: number;
  daysActive: number;
  firstVisitAt: string | null;
  lastVisitAt: string | null;
  counts: {
    dsaSolved: number;
    dsaTotal: number;
    aptitudeSolved: number;
    aptitudeTotal: number;
    totalSolved: number;
    dsaAttempts: number;
    aptitudeAttempts: number;
    visits: number;
  };
  difficulty: Record<DifficultyKey, { solved: number; total: number }>;
  aptitudeDifficulty: Record<DifficultyKey, { solved: number; total: number }>;
  companies: Array<{
    id: string;
    name: string;
    logo: string;
    solved: number;
    total: number;
  }>;
  heatmap: Array<{ day: string; solves: number; active: boolean }>;
  solved: LoopProfileSolve[];
  recent: Array<{
    kind: "dsa" | "aptitude";
    slug: string;
    title: string;
    solved: boolean;
    difficulty: string | null;
    lang: string | null;
    passed: number | null;
    total: number | null;
    at: string;
    href: string;
  }>;
};

export type LoopLeaderboardRow = {
  rank: number;
  id: string;
  name: string;
  imageUrl: string | null;
  dsaSolved: number;
  aptitudeSolved: number;
  totalSolved: number;
  streak: number;
};

export type LoopLeaderboardMe = {
  id: string;
  name: string;
  imageUrl: string | null;
  rank: number | null;
  dsaSolved: number;
  aptitudeSolved: number;
  totalSolved: number;
  streak: number;
  tied: boolean;
  next: {
    id: string;
    name: string;
    totalSolved: number;
    gap: number;
  } | null;
};

export type LoopLeaderboardPayload = {
  rankedUsers: number;
  catalog: {
    dsaTotal: number;
    aptitudeTotal: number;
    questionTotal: number;
  };
  rows: LoopLeaderboardRow[];
  me: LoopLeaderboardMe | null;
};

function utcDay(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

function shiftUtcDay(day: string, delta: number) {
  const [y, m, d] = day.split("-").map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + delta));
  return next.toISOString().slice(0, 10);
}

function streakFor(days: string[], today = utcDay()): number {
  const set = new Set(days);
  let cursor = set.has(today) ? today : shiftUtcDay(today, -1);
  let n = 0;
  while (set.has(cursor)) {
    n += 1;
    cursor = shiftUtcDay(cursor, -1);
  }
  return n;
}

function bestStreakFor(days: string[]): number {
  const sorted = [...new Set(days)].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const day of sorted) {
    run = prev && shiftUtcDay(prev, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    prev = day;
  }
  return best;
}

function displayName(user: IUser) {
  return (
    user.profile?.name?.trim() ||
    user.parentProfile?.name?.trim() ||
    user.loopName?.trim() ||
    "Loop solver"
  );
}

function imageUrl(user: IUser) {
  return user.profileImageUrl || null;
}

function emptyLoop(): ILoop {
  return {
    visited: false,
    joinedFromLoop: false,
    days: [],
    dsaSolved: [],
    aptitudeSolved: [],
    attempts: [],
    solveDays: [],
    counts: {
      visits: 0,
      dsaAttempts: 0,
      dsaSolved: 0,
      aptitudeAttempts: 0,
      aptitudeSolved: 0,
    },
  };
}

function loopOf(user: IUser): ILoop {
  return user.loop ?? emptyLoop();
}

function solvedScore(loop: ILoop) {
  return (loop.dsaSolved?.length ?? 0) + (loop.aptitudeSolved?.length ?? 0);
}

const dsaBySlug = new Map<string, typeof SHEET_PROBLEMS>();
for (const problem of SHEET_PROBLEMS) {
  const list = dsaBySlug.get(problem.slug);
  if (list) list.push(problem);
  else dsaBySlug.set(problem.slug, [problem]);
}
const aptitudeBySlug = new Map(APTITUDE_QUESTIONS.map((q) => [q.slug, q]));
const companyById = new Map(SHEET_COMPANIES.map((c) => [c.id, c]));

function problemsForSlug(slug: string) {
  return dsaBySlug.get(slug) ?? [];
}

function dsaTotals() {
  const difficulty: Record<DifficultyKey, number> = { Easy: 0, Medium: 0, Hard: 0 };
  const companies = new Map<string, number>();
  for (const problem of SHEET_PROBLEMS) {
    difficulty[problem.difficulty] += 1;
    companies.set(problem.companyId, (companies.get(problem.companyId) ?? 0) + 1);
  }
  return { difficulty, companies, total: SHEET_PROBLEMS.length };
}

function aptitudeTotals() {
  const difficulty: Record<DifficultyKey, number> = { Easy: 0, Medium: 0, Hard: 0 };
  for (const question of APTITUDE_QUESTIONS) {
    difficulty[question.difficulty] += 1;
  }
  return { difficulty, total: APTITUDE_QUESTIONS.length };
}

const TOTALS = dsaTotals();
const APTITUDE_TOTALS = aptitudeTotals();
const DSA_UNIQUE = new Set(SHEET_PROBLEMS.map((problem) => problem.slug)).size;
const APTITUDE_UNIQUE = new Set(APTITUDE_QUESTIONS.map((question) => question.slug)).size;

const SCORE_EXPR = {
  $add: [
    { $size: { $ifNull: ["$loop.dsaSolved", []] } },
    { $size: { $ifNull: ["$loop.aptitudeSolved", []] } },
  ],
};

function heatmapFor(loop: ILoop) {
  const solves = new Map<string, number>();
  for (const row of loop.solveDays ?? []) {
    solves.set(row.day, (solves.get(row.day) ?? 0) + (row.count ?? 0));
  }
  if (solves.size === 0) {
    for (const attempt of loop.attempts ?? []) {
      if (!attempt.solved || !attempt.at) continue;
      const day = utcDay(new Date(attempt.at));
      solves.set(day, (solves.get(day) ?? 0) + 1);
    }
  }
  const active = new Set(loop.days ?? []);
  const today = utcDay();
  const start = shiftUtcDay(today, -(HEATMAP_DAYS - 1));
  const out: LoopProfilePayload["heatmap"] = [];
  for (let day = start; day <= today; day = shiftUtcDay(day, 1)) {
    out.push({
      day,
      solves: solves.get(day) ?? 0,
      active: active.has(day) || (solves.get(day) ?? 0) > 0,
    });
  }
  return out;
}

function solvedList(loop: ILoop): LoopProfileSolve[] {
  const dsa = (loop.dsaSolved ?? []).map((slug) => {
    const matches = problemsForSlug(slug);
    const problem = matches[0];
    const companyNames = matches
      .map((row) => companyById.get(row.companyId)?.name)
      .filter((name): name is string => Boolean(name));
    return {
      kind: "dsa" as const,
      slug,
      title: problem?.title ?? slug,
      difficulty: problem?.difficulty ?? "Medium",
      companyId: problem?.companyId ?? null,
      companyName: companyNames.length ? companyNames.join(" · ") : null,
      href: `/loop/solve/${slug}`,
    };
  });
  const aptitude = (loop.aptitudeSolved ?? []).map((slug) => {
    const question = aptitudeBySlug.get(slug);
    return {
      kind: "aptitude" as const,
      slug,
      title: question?.title ?? slug,
      difficulty: question?.difficulty ?? "Medium",
      companyId: question?.companyId ?? null,
      companyName: question?.company ?? null,
      href: `/loop/aptitude/solve/${slug}`,
    };
  });
  return [...dsa, ...aptitude];
}

async function rankFor(userId: string, score: number) {
  const rankedUsers = await User.countDocuments({
    $expr: {
      $gt: [
        {
          $add: [
            { $size: { $ifNull: ["$loop.dsaSolved", []] } },
            { $size: { $ifNull: ["$loop.aptitudeSolved", []] } },
          ],
        },
        0,
      ],
    },
  });
  if (score <= 0) return { rank: null, rankedUsers };
  const better = await User.countDocuments({
    $expr: {
      $gt: [
        {
          $add: [
            { $size: { $ifNull: ["$loop.dsaSolved", []] } },
            { $size: { $ifNull: ["$loop.aptitudeSolved", []] } },
          ],
        },
        score,
      ],
    },
  });
  return { rank: better + 1, rankedUsers };
}

export async function getLoopProfile(userId: string): Promise<LoopProfilePayload> {
  if (!Types.ObjectId.isValid(userId)) {
    throw Object.assign(new Error("Profile not found"), { status: 404 });
  }
  const user = await User.findById(userId);
  if (!user) {
    throw Object.assign(new Error("Profile not found"), { status: 404 });
  }

  const loop = loopOf(user);
  const solved = solvedList(loop);
  const dsaSolved = loop.dsaSolved ?? [];
  const aptitudeSolved = loop.aptitudeSolved ?? [];
  const score = dsaSolved.length + aptitudeSolved.length;
  const { rank, rankedUsers } = await rankFor(userId, score);

  const difficulty: LoopProfilePayload["difficulty"] = {
    Easy: { solved: 0, total: TOTALS.difficulty.Easy },
    Medium: { solved: 0, total: TOTALS.difficulty.Medium },
    Hard: { solved: 0, total: TOTALS.difficulty.Hard },
  };
  const aptitudeDifficulty: LoopProfilePayload["aptitudeDifficulty"] = {
    Easy: { solved: 0, total: APTITUDE_TOTALS.difficulty.Easy },
    Medium: { solved: 0, total: APTITUDE_TOTALS.difficulty.Medium },
    Hard: { solved: 0, total: APTITUDE_TOTALS.difficulty.Hard },
  };
  const companySolved = new Map<string, number>();
  for (const slug of dsaSolved) {
    const matches = problemsForSlug(slug);
    const problem = matches[0];
    if (!problem) continue;
    difficulty[problem.difficulty].solved += 1;
    for (const row of matches) {
      companySolved.set(row.companyId, (companySolved.get(row.companyId) ?? 0) + 1);
    }
  }
  for (const slug of aptitudeSolved) {
    const question = aptitudeBySlug.get(slug);
    if (!question) continue;
    aptitudeDifficulty[question.difficulty].solved += 1;
  }

  const companies = SHEET_COMPANIES.map((company) => ({
    id: company.id,
    name: company.name,
    logo: company.logo,
    solved: companySolved.get(company.id) ?? 0,
    total: TOTALS.companies.get(company.id) ?? 0,
  })).sort((a, b) => b.solved - a.solved || a.name.localeCompare(b.name));

  return {
    id: String(user._id),
    name: displayName(user),
    imageUrl: imageUrl(user),
    role: user.role,
    rank,
    rankedUsers,
    streak: streakFor(loop.days ?? []),
    bestStreak: bestStreakFor(loop.days ?? []),
    daysActive: loop.days?.length ?? 0,
    firstVisitAt: loop.firstVisitAt ? new Date(loop.firstVisitAt).toISOString() : null,
    lastVisitAt: loop.lastVisitAt ? new Date(loop.lastVisitAt).toISOString() : null,
    counts: {
      dsaSolved: dsaSolved.length,
      dsaTotal: TOTALS.total,
      aptitudeSolved: aptitudeSolved.length,
      aptitudeTotal: APTITUDE_QUESTIONS.length,
      totalSolved: score,
      dsaAttempts: loop.counts?.dsaAttempts ?? 0,
      aptitudeAttempts: loop.counts?.aptitudeAttempts ?? 0,
      visits: loop.counts?.visits ?? 0,
    },
    difficulty,
    aptitudeDifficulty,
    companies,
    heatmap: heatmapFor(loop),
    solved,
    recent: (loop.attempts ?? []).slice(0, 20).map((attempt) => ({
      kind: attempt.kind,
      slug: attempt.slug,
      title: attempt.title || attempt.slug,
      solved: Boolean(attempt.solved),
      difficulty: attempt.difficulty ?? null,
      lang: attempt.lang ?? null,
      passed: typeof attempt.passed === "number" ? attempt.passed : null,
      total: typeof attempt.total === "number" ? attempt.total : null,
      at: new Date(attempt.at).toISOString(),
      href:
        attempt.kind === "aptitude"
          ? `/loop/aptitude/solve/${attempt.slug}`
          : `/loop/solve/${attempt.slug}`,
    })),
  };
}

type LeaderboardUser = {
  _id: Types.ObjectId;
  profile?: { name?: string };
  parentProfile?: { name?: string };
  profileImageUrl?: string;
  loop?: ILoop;
  totalSolved: number;
};

function boardName(user: {
  profile?: { name?: string };
  parentProfile?: { name?: string };
}) {
  return user.profile?.name?.trim() || user.parentProfile?.name?.trim() || "Loop solver";
}

function toBoardRow(user: LeaderboardUser, rank: number): LoopLeaderboardRow {
  const loop = user.loop ?? emptyLoop();
  return {
    rank,
    id: String(user._id),
    name: boardName(user),
    imageUrl: user.profileImageUrl || null,
    dsaSolved: loop.dsaSolved?.length ?? 0,
    aptitudeSolved: loop.aptitudeSolved?.length ?? 0,
    totalSolved: user.totalSolved,
    streak: streakFor(loop.days ?? []),
  };
}

async function rankedUserCount() {
  return User.countDocuments({
    $expr: { $gt: [SCORE_EXPR, 0] },
  });
}

async function meOnBoard(userId: string): Promise<LoopLeaderboardMe | null> {
  if (!Types.ObjectId.isValid(userId)) return null;
  const user = await User.findById(userId);
  if (!user) return null;

  const loop = loopOf(user);
  const totalSolved = solvedScore(loop);
  const { rank } = await rankFor(userId, totalSolved);
  const tied =
    totalSolved > 0
      ? (await User.countDocuments({ $expr: { $eq: [SCORE_EXPR, totalSolved] } })) > 1
      : false;

  let next: LoopLeaderboardMe["next"] = null;
  if (totalSolved > 0) {
    const ahead = await User.aggregate<LeaderboardUser>([
      { $addFields: { totalSolved: SCORE_EXPR } },
      { $match: { totalSolved: { $gt: totalSolved } } },
      { $sort: { totalSolved: 1, "loop.lastVisitAt": 1 } },
      { $limit: 1 },
      {
        $project: {
          profile: 1,
          parentProfile: 1,
          profileImageUrl: 1,
          loop: 1,
          totalSolved: 1,
        },
      },
    ]);
    const rival = ahead[0];
    if (rival) {
      next = {
        id: String(rival._id),
        name: boardName(rival),
        totalSolved: rival.totalSolved,
        gap: rival.totalSolved - totalSolved,
      };
    }
  }

  return {
    id: String(user._id),
    name: displayName(user),
    imageUrl: imageUrl(user),
    rank,
    dsaSolved: loop.dsaSolved?.length ?? 0,
    aptitudeSolved: loop.aptitudeSolved?.length ?? 0,
    totalSolved,
    streak: streakFor(loop.days ?? []),
    tied,
    next,
  };
}

export async function getLoopLeaderboard(
  limit = LEADERBOARD_LIMIT,
  userId?: string,
): Promise<LoopLeaderboardPayload> {
  const cap = Math.min(Math.max(limit, 1), 100);
  const users = await User.aggregate<LeaderboardUser>([
    { $addFields: { totalSolved: SCORE_EXPR } },
    { $match: { totalSolved: { $gt: 0 } } },
    { $sort: { totalSolved: -1, "loop.lastVisitAt": -1 } },
    { $limit: cap },
    {
      $project: {
        profile: 1,
        parentProfile: 1,
        profileImageUrl: 1,
        loop: 1,
        totalSolved: 1,
      },
    },
  ]);

  let prevScore = -1;
  let prevRank = 0;
  const rows: LoopLeaderboardRow[] = users.map((user, index) => {
    const rank = user.totalSolved === prevScore ? prevRank : index + 1;
    prevScore = user.totalSolved;
    prevRank = rank;
    return toBoardRow(user, rank);
  });

  return {
    rankedUsers: await rankedUserCount(),
    catalog: {
      dsaTotal: DSA_UNIQUE,
      aptitudeTotal: APTITUDE_UNIQUE,
      questionTotal: DSA_UNIQUE + APTITUDE_UNIQUE,
    },
    rows,
    me: userId ? await meOnBoard(userId) : null,
  };
}
