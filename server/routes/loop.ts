import { Router, type Response } from "express";
import { AuthenticatedRequest, optionalAuth, requireAuth } from "../middleware/auth";
import { ensureDb } from "../middleware/ensure-db";
import { User } from "../models/User";
import { getLoopProgress, recordLoopAttempt, touchLoopVisit } from "../services/loop";
import { createCollab, endCollab, leaveCollab, syncCollab } from "../services/loop-collab";
import { getLoopLeaderboard, getLoopProfile } from "../services/loop-profile";
import { serializeUser } from "./auth";
import {
  aptitudeBankBySlug,
  aptitudeMeta,
  aptitudeSampleQuestion,
  countAptitudeSolved,
  listAptitudeBank,
} from "../../src/lib/developer-pro/aptitude-bank";

const router = Router();

/** Public catalog — no DB, paginated so the desk never downloads the full bank. */
router.get("/aptitude/meta", (req, res) => {
  const folder = typeof req.query.folder === "string" ? req.query.folder : "all";
  const company = typeof req.query.company === "string" ? req.query.company : undefined;
  const q = typeof req.query.q === "string" ? req.query.q : undefined;
  res.setHeader("Cache-Control", "public, max-age=60");
  res.json(aptitudeMeta({ folder, company, q }));
});

router.get("/aptitude/sample", (_req, res) => {
  const question = aptitudeSampleQuestion();
  if (!question) {
    res.status(404).json({ error: "No sample question" });
    return;
  }
  res.setHeader("Cache-Control", "public, max-age=60");
  res.json(question);
});

router.get("/aptitude/item/:slug", (req, res) => {
  const question = aptitudeBankBySlug(req.params.slug);
  if (!question) {
    res.status(404).json({ error: "Question not found" });
    return;
  }
  res.setHeader("Cache-Control", "public, max-age=60");
  res.json(question);
});

router.get("/aptitude", (req, res) => {
  const folder = typeof req.query.folder === "string" ? req.query.folder : "all";
  const company = typeof req.query.company === "string" ? req.query.company : undefined;
  const q = typeof req.query.q === "string" ? req.query.q : undefined;
  const difficulty = typeof req.query.difficulty === "string" ? req.query.difficulty : undefined;
  const tag = typeof req.query.tag === "string" ? req.query.tag : undefined;
  const sort = typeof req.query.sort === "string" ? req.query.sort : undefined;
  const offset = typeof req.query.offset === "string" ? Number(req.query.offset) : 0;
  const limit = typeof req.query.limit === "string" ? Number(req.query.limit) : 40;
  res.setHeader("Cache-Control", "public, max-age=30");
  res.json(
    listAptitudeBank({
      folder,
      company,
      q,
      difficulty,
      tag,
      sort,
      offset: Number.isFinite(offset) ? offset : 0,
      limit: Number.isFinite(limit) ? limit : 40,
    }),
  );
});

router.use(ensureDb);

function fail(res: Response, err: unknown, fallback: string) {
  const status = (err as { status?: number }).status || 500;
  if (status >= 500) console.error(`Loop: ${fallback}`, err);
  res.status(status).json({ error: err instanceof Error ? err.message : fallback });
}

router.get("/leaderboard", optionalAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const raw = typeof req.query.limit === "string" ? Number(req.query.limit) : 50;
    res.json(await getLoopLeaderboard(Number.isFinite(raw) ? raw : 50, req.auth?.sub));
  } catch (err) {
    fail(res, err, "Failed to load Loop leaderboard");
  }
});

router.get("/u/:id", async (req, res) => {
  try {
    res.json(await getLoopProfile(req.params.id));
  } catch (err) {
    fail(res, err, "Failed to load Loop profile");
  }
});

router.use(requireAuth);

router.post("/visit", async (req: AuthenticatedRequest, res) => {
  try {
    const body = (req.body ?? {}) as { fromLoopSheet?: unknown };
    res.json(
      await touchLoopVisit(req.auth!.sub, {
        fromLoopSheet: body.fromLoopSheet === true || body.fromLoopSheet === undefined,
      }),
    );
  } catch (err) {
    fail(res, err, "Failed to record Loop visit");
  }
});

router.post("/name", async (req: AuthenticatedRequest, res) => {
  try {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    if (name.length < 2 || name.length > 60) {
      res.status(400).json({ error: "Enter a name between 2 and 60 characters" });
      return;
    }

    const user = await User.findById(req.auth!.sub);
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const existing =
      user.profile?.name?.trim() || user.parentProfile?.name?.trim() || user.loopName?.trim() || "";
    if (existing) {
      res.json({ user: serializeUser(user) });
      return;
    }

    user.loopName = name;
    if (user.parentProfile) {
      user.parentProfile.name = name;
      user.markModified("parentProfile");
    }
    if (user.profile) {
      user.profile.name = name;
      user.markModified("profile");
    }
    await user.save();
    res.json({ user: serializeUser(user) });
  } catch (err) {
    fail(res, err, "Failed to save name");
  }
});

router.post("/attempt", async (req: AuthenticatedRequest, res) => {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const kind = body.kind === "aptitude" ? "aptitude" : body.kind === "dsa" ? "dsa" : null;
    const slug = typeof body.slug === "string" ? body.slug : "";
    if (!kind || !slug) {
      res.status(400).json({ error: "kind and slug required" });
      return;
    }
    res.json(
      await recordLoopAttempt(req.auth!.sub, {
        kind,
        slug,
        title: typeof body.title === "string" ? body.title : undefined,
        solved: Boolean(body.solved),
        lang: typeof body.lang === "string" ? body.lang : undefined,
        passed: typeof body.passed === "number" ? body.passed : undefined,
        total: typeof body.total === "number" ? body.total : undefined,
        selectedIndex: typeof body.selectedIndex === "number" ? body.selectedIndex : undefined,
        categoryId: typeof body.categoryId === "string" ? body.categoryId : undefined,
        difficulty: typeof body.difficulty === "string" ? body.difficulty : undefined,
        fromLoopSheet: true,
      }),
    );
  } catch (err) {
    fail(res, err, "Failed to record Loop attempt");
  }
});

router.get("/progress", async (req: AuthenticatedRequest, res) => {
  try {
    res.json(await getLoopProgress(req.auth!.sub));
  } catch (err) {
    fail(res, err, "Failed to load Loop progress");
  }
});

router.get("/aptitude/solved", async (req: AuthenticatedRequest, res) => {
  try {
    const folder = typeof req.query.folder === "string" ? req.query.folder : "all";
    const company = typeof req.query.company === "string" ? req.query.company : undefined;
    const q = typeof req.query.q === "string" ? req.query.q : undefined;
    const progress = await getLoopProgress(req.auth!.sub);
    const query = { folder, company, q };
    res.json({
      solved: countAptitudeSolved(progress.aptitudeSolved, query),
      total: listAptitudeBank({ ...query, offset: 0, limit: 1 }).total,
    });
  } catch (err) {
    fail(res, err, "Failed to load aptitude progress");
  }
});

router.get("/profile", async (req: AuthenticatedRequest, res) => {
  try {
    res.json(await getLoopProfile(req.auth!.sub));
  } catch (err) {
    fail(res, err, "Failed to load Loop profile");
  }
});

function collabRoute(
  path: string,
  fallback: string,
  handler: (userId: string, id: unknown, body: Record<string, unknown>) => Promise<unknown>,
) {
  router.post(path, async (req: AuthenticatedRequest, res) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      res.json(await handler(req.auth!.sub, req.params.id, (req.body ?? {}) as Record<string, unknown>));
    } catch (err) {
      fail(res, err, fallback);
    }
  });
}

collabRoute("/collab", "Failed to start collaboration", (userId, _id, body) => createCollab(userId, body));
collabRoute("/collab/:id/sync", "Failed to sync collaboration", syncCollab);
collabRoute("/collab/:id/leave", "Failed to leave collaboration", leaveCollab);
collabRoute("/collab/:id/end", "Failed to end collaboration", (userId, id) => endCollab(userId, id));

export default router;
