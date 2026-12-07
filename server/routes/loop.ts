import { Router, type Response } from "express";
import { AuthenticatedRequest, requireAuth } from "../middleware/auth";
import { ensureDb } from "../middleware/ensure-db";
import { getLoopProgress, recordLoopAttempt, touchLoopVisit } from "../services/loop";

const router = Router();

router.use(ensureDb);
router.use(requireAuth);

function fail(res: Response, err: unknown, fallback: string) {
  const status = (err as { status?: number }).status || 500;
  if (status >= 500) console.error(`Loop: ${fallback}`, err);
  res.status(status).json({ error: err instanceof Error ? err.message : fallback });
}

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

export default router;
