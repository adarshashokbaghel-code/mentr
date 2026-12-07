import { excludeDemoUsersFilter } from "../lib/demo-users";
import { User, type ILoop } from "../models/User";

type LeanUser = {
  _id: unknown;
  email: string;
  role: "parent" | "faculty";
  parentProfile?: { name?: string; phoneNumber?: string; city?: string; country?: string };
  profile?: { name?: string; phoneNumber?: string; city?: string; country?: string };
  lastLoginAt?: Date;
  acquisitionSlug?: string;
  registrationSource?: string;
  loop?: ILoop;
};

function daysAgo(n: number): Date {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000);
}

function contact(u: LeanUser) {
  const p = u.role === "parent" ? u.parentProfile : u.profile;
  return {
    name: p?.name?.trim() || "—",
    phone: p?.phoneNumber || "",
    city: p?.city || "",
    country: p?.country || "",
  };
}

function joinedFromLoop(u: LeanUser) {
  if (u.loop?.joinedFromLoop) return true;
  if (u.acquisitionSlug === "loop" || u.acquisitionSlug === "developer-pro") return true;
  const src = (u.registrationSource || "").toLowerCase();
  return src.includes("/developer-pro") || src.includes("utm_campaign=loop");
}

export async function getAdminLoop() {
  const users = await User.find({
    ...excludeDemoUsersFilter,
    $or: [{ "loop.visited": true }, { acquisitionSlug: { $in: ["loop", "developer-pro"] } }],
  })
    .select(
      "email role parentProfile.name parentProfile.phoneNumber parentProfile.city parentProfile.country profile.name profile.phoneNumber profile.city profile.country lastLoginAt acquisitionSlug registrationSource loop",
    )
    .sort({ "loop.lastVisitAt": -1, lastLoginAt: -1 })
    .limit(2000)
    .lean<LeanUser[]>();

  const d7 = daysAgo(7);
  const byJoinDay = new Map<string, number>();
  const bySolveDay = new Map<string, number>();
  const byActivityDay = new Map<string, number>();
  for (let i = 0; i < 30; i++) {
    const key = daysAgo(29 - i).toISOString().slice(0, 10);
    byJoinDay.set(key, 0);
    bySolveDay.set(key, 0);
    byActivityDay.set(key, 0);
  }

  const problemCounts = new Map<string, { title: string; kind: string; solves: number; attempts: number }>();

  const rows = users.map((u) => {
    const loop = u.loop;
    const fromLoop = joinedFromLoop(u);
    const first = loop?.firstVisitAt ? new Date(loop.firstVisitAt).toISOString() : null;
    const last = loop?.lastVisitAt ? new Date(loop.lastVisitAt).toISOString() : null;
    const joinKey = first?.slice(0, 10);
    if (fromLoop && joinKey && byJoinDay.has(joinKey)) {
      byJoinDay.set(joinKey, (byJoinDay.get(joinKey) || 0) + 1);
    }
    if (last) {
      const lk = last.slice(0, 10);
      if (byActivityDay.has(lk)) byActivityDay.set(lk, (byActivityDay.get(lk) || 0) + 1);
    }

    for (const a of loop?.attempts ?? []) {
      const at = a.at ? new Date(a.at).toISOString().slice(0, 10) : "";
      if (a.solved && at && bySolveDay.has(at)) {
        bySolveDay.set(at, (bySolveDay.get(at) || 0) + 1);
      }
      const key = `${a.kind}:${a.slug}`;
      const cur = problemCounts.get(key) ?? {
        title: a.title || a.slug,
        kind: a.kind,
        solves: 0,
        attempts: 0,
      };
      cur.attempts += 1;
      if (a.solved) cur.solves += 1;
      problemCounts.set(key, cur);
    }

    return {
      userId: String(u._id),
      email: u.email,
      role: u.role,
      ...contact(u),
      joinedFromLoop: fromLoop,
      acquisitionSlug: u.acquisitionSlug || null,
      firstVisitAt: first,
      lastVisitAt: last,
      lastLoginAt: u.lastLoginAt ? new Date(u.lastLoginAt).toISOString() : null,
      daysActive: loop?.days?.length ?? 0,
      dsaSolved: loop?.dsaSolved?.length ?? 0,
      aptitudeSolved: loop?.aptitudeSolved?.length ?? 0,
      dsaAttempts: loop?.counts?.dsaAttempts ?? 0,
      aptitudeAttempts: loop?.counts?.aptitudeAttempts ?? 0,
      visits: loop?.counts?.visits ?? 0,
      recentAttempts: (loop?.attempts ?? []).slice(0, 8).map((a) => ({
        kind: a.kind,
        slug: a.slug,
        title: a.title || a.slug,
        solved: Boolean(a.solved),
        lang: a.lang || null,
        at: a.at ? new Date(a.at).toISOString() : null,
      })),
    };
  });

  const topProblems = Array.from(problemCounts.entries())
    .map(([id, v]) => ({ id, ...v }))
    .sort((a, b) => b.solves - a.solves || b.attempts - a.attempts)
    .slice(0, 15);

  return {
    totals: {
      users: rows.length,
      joinedFromLoop: rows.filter((r) => r.joinedFromLoop).length,
      activeLast7Days: rows.filter((r) => r.lastVisitAt && new Date(r.lastVisitAt) >= d7).length,
      newLast7Days: rows.filter((r) => r.firstVisitAt && new Date(r.firstVisitAt) >= d7).length,
      dsaSolves: rows.reduce((a, r) => a + r.dsaSolved, 0),
      aptitudeSolves: rows.reduce((a, r) => a + r.aptitudeSolved, 0),
      totalAttempts: rows.reduce((a, r) => a + r.dsaAttempts + r.aptitudeAttempts, 0),
    },
    trends: {
      joins: Array.from(byJoinDay.entries()).map(([date, count]) => ({ date, count })),
      activity: Array.from(byActivityDay.entries()).map(([date, count]) => ({ date, count })),
      solves: Array.from(bySolveDay.entries()).map(([date, count]) => ({ date, count })),
    },
    topProblems,
    rows,
  };
}

export async function getAdminLoopDetail(userId: string) {
  const user = await User.findOne({
    ...excludeDemoUsersFilter,
    _id: userId,
    $or: [{ "loop.visited": true }, { acquisitionSlug: { $in: ["loop", "developer-pro"] } }],
  })
    .select(
      "email role parentProfile profile lastLoginAt acquisitionSlug registrationSource loop",
    )
    .lean<LeanUser>();

  if (!user) {
    throw Object.assign(new Error("Loop user not found"), { status: 404 });
  }

  const loop = user.loop;
  return {
    userId: String(user._id),
    email: user.email,
    role: user.role,
    ...contact(user),
    joinedFromLoop: joinedFromLoop(user),
    acquisitionSlug: user.acquisitionSlug || null,
    registrationSource: user.registrationSource || null,
    lastLoginAt: user.lastLoginAt ? new Date(user.lastLoginAt).toISOString() : null,
    firstVisitAt: loop?.firstVisitAt ? new Date(loop.firstVisitAt).toISOString() : null,
    lastVisitAt: loop?.lastVisitAt ? new Date(loop.lastVisitAt).toISOString() : null,
    days: loop?.days ?? [],
    counts: loop?.counts ?? {
      visits: 0,
      dsaAttempts: 0,
      dsaSolved: 0,
      aptitudeAttempts: 0,
      aptitudeSolved: 0,
    },
    dsaSolved: loop?.dsaSolved ?? [],
    aptitudeSolved: loop?.aptitudeSolved ?? [],
    attempts: (loop?.attempts ?? []).map((a) => ({
      kind: a.kind,
      slug: a.slug,
      title: a.title || a.slug,
      solved: Boolean(a.solved),
      lang: a.lang || null,
      passed: a.passed ?? null,
      total: a.total ?? null,
      selectedIndex: a.selectedIndex ?? null,
      categoryId: a.categoryId || null,
      difficulty: a.difficulty || null,
      at: a.at ? new Date(a.at).toISOString() : null,
    })),
  };
}
