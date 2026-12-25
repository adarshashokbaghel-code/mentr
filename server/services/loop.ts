import { User, type ILoop, type ILoopAttempt } from "../models/User";

const MAX_ATTEMPTS = 80;
const MAX_DAYS = 400;
const MAX_SOLVE_DAYS = 400;

function todayKey(d = new Date()) {
  return d.toISOString().slice(0, 10);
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

function ensureLoop(user: { loop?: ILoop | null }): ILoop {
  if (!user.loop) user.loop = emptyLoop();
  if (!user.loop.counts) {
    user.loop.counts = {
      visits: 0,
      dsaAttempts: 0,
      dsaSolved: 0,
      aptitudeAttempts: 0,
      aptitudeSolved: 0,
    };
  }
  if (!Array.isArray(user.loop.days)) user.loop.days = [];
  if (!Array.isArray(user.loop.dsaSolved)) user.loop.dsaSolved = [];
  if (!Array.isArray(user.loop.aptitudeSolved)) user.loop.aptitudeSolved = [];
  if (!Array.isArray(user.loop.attempts)) user.loop.attempts = [];
  if (!Array.isArray(user.loop.solveDays)) user.loop.solveDays = [];
  return user.loop;
}

function bumpSolveDay(loop: ILoop, day: string) {
  const existing = loop.solveDays.find((row) => row.day === day);
  if (existing) existing.count += 1;
  else loop.solveDays.push({ day, count: 1 });
  if (loop.solveDays.length > MAX_SOLVE_DAYS) {
    loop.solveDays = loop.solveDays
      .slice()
      .sort((a, b) => a.day.localeCompare(b.day))
      .slice(-MAX_SOLVE_DAYS);
  }
}

function serialize(loop: ILoop) {
  return {
    visited: Boolean(loop.visited),
    firstVisitAt: loop.firstVisitAt ? new Date(loop.firstVisitAt).toISOString() : null,
    lastVisitAt: loop.lastVisitAt ? new Date(loop.lastVisitAt).toISOString() : null,
    joinedFromLoop: Boolean(loop.joinedFromLoop),
    daysActive: loop.days?.length ?? 0,
    counts: {
      visits: loop.counts?.visits ?? 0,
      dsaAttempts: loop.counts?.dsaAttempts ?? 0,
      dsaSolved: loop.counts?.dsaSolved ?? 0,
      aptitudeAttempts: loop.counts?.aptitudeAttempts ?? 0,
      aptitudeSolved: loop.counts?.aptitudeSolved ?? 0,
    },
    dsaSolved: [...(loop.dsaSolved ?? [])],
    aptitudeSolved: [...(loop.aptitudeSolved ?? [])],
  };
}

export type LoopAttemptInput = {
  kind: "dsa" | "aptitude";
  slug: string;
  title?: string;
  solved: boolean;
  lang?: string;
  passed?: number;
  total?: number;
  selectedIndex?: number;
  categoryId?: string;
  difficulty?: string;
  /** Mark acquisition / joinedFromLoop when coming from Loop sheet. */
  fromLoopSheet?: boolean;
};

async function loadUser(userId: string) {
  const user = await User.findById(userId);
  if (!user) {
    throw Object.assign(new Error("User not found"), { status: 404 });
  }
  return user;
}

export async function touchLoopVisit(userId: string, opts?: { fromLoopSheet?: boolean }) {
  const user = await loadUser(userId);
  const loop = ensureLoop(user);
  const now = new Date();
  const day = todayKey(now);

  if (!loop.visited) {
    loop.visited = true;
    loop.firstVisitAt = now;
  }
  loop.lastVisitAt = now;
  loop.counts.visits = (loop.counts.visits ?? 0) + 1;
  if (opts?.fromLoopSheet) loop.joinedFromLoop = true;

  if (!loop.days.includes(day)) {
    loop.days.push(day);
    if (loop.days.length > MAX_DAYS) loop.days = loop.days.slice(-MAX_DAYS);
  }

  /* Also tag acquisition when they join from Loop and have no slug yet */
  if (opts?.fromLoopSheet && !user.acquisitionSlug) {
    user.acquisitionSlug = "loop";
    user.acquisitionKind = "page";
  }

  user.markModified("loop");
  await user.save();
  return serialize(loop);
}

export async function recordLoopAttempt(userId: string, input: LoopAttemptInput) {
  const slug = String(input.slug || "")
    .trim()
    .slice(0, 160);
  if (!slug || (input.kind !== "dsa" && input.kind !== "aptitude")) {
    throw Object.assign(new Error("kind and slug required"), { status: 400 });
  }

  const user = await loadUser(userId);
  const loop = ensureLoop(user);
  const now = new Date();
  const day = todayKey(now);

  if (!loop.visited) {
    loop.visited = true;
    loop.firstVisitAt = now;
  }
  loop.lastVisitAt = now;
  if (input.fromLoopSheet) loop.joinedFromLoop = true;
  if (!loop.days.includes(day)) {
    loop.days.push(day);
    if (loop.days.length > MAX_DAYS) loop.days = loop.days.slice(-MAX_DAYS);
  }

  const attempt: ILoopAttempt = {
    kind: input.kind,
    slug,
    title: input.title?.trim().slice(0, 200),
    solved: Boolean(input.solved),
    lang: input.lang?.trim().slice(0, 32),
    passed: typeof input.passed === "number" ? input.passed : undefined,
    total: typeof input.total === "number" ? input.total : undefined,
    selectedIndex: typeof input.selectedIndex === "number" ? input.selectedIndex : undefined,
    categoryId: input.categoryId?.trim().slice(0, 64),
    difficulty: input.difficulty?.trim().slice(0, 32),
    at: now,
  };

  loop.attempts.unshift(attempt);
  if (loop.attempts.length > MAX_ATTEMPTS) loop.attempts = loop.attempts.slice(0, MAX_ATTEMPTS);

  if (input.kind === "dsa") {
    loop.counts.dsaAttempts = (loop.counts.dsaAttempts ?? 0) + 1;
    if (input.solved && !loop.dsaSolved.includes(slug)) {
      loop.dsaSolved.push(slug);
      loop.counts.dsaSolved = loop.dsaSolved.length;
      bumpSolveDay(loop, day);
    }
  } else {
    loop.counts.aptitudeAttempts = (loop.counts.aptitudeAttempts ?? 0) + 1;
    if (input.solved && !loop.aptitudeSolved.includes(slug)) {
      loop.aptitudeSolved.push(slug);
      loop.counts.aptitudeSolved = loop.aptitudeSolved.length;
      bumpSolveDay(loop, day);
    }
  }

  user.markModified("loop");
  await user.save();
  return serialize(loop);
}

export async function getLoopProgress(userId: string) {
  const user = await loadUser(userId);
  return serialize(ensureLoop(user));
}
