import { Router, type Response } from "express";
import { connectDb } from "../db";
import { devPremiumPayment, isDevPremium } from "../lib/dev-premium";
import { parseParentBoard } from "../lib/parent-board";
import { optionalAuth, type AuthenticatedRequest } from "../middleware/auth";
import { User } from "../models/User";
import { serializeMentrPremiumState, serializePremiumPayment } from "../services/premium-mentor-billing";
import { serializeUser } from "./auth";

/**
 * In-memory Premium playground for DEV_PREMIUM_EMAILS accounts. Every parent,
 * post, demo, and action here is sample data held in process memory, so
 * nothing reaches the database or a real parent. Mounted by the local server only.
 */

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const REVEALS = 5;
const iso = (offset = 0) => new Date(Date.now() + offset).toISOString();
const day = (offset: number) => new Date(Date.now() + offset * DAY + 5.5 * HOUR).toISOString().slice(0, 10);
const oid = (kind: number, i: number) => `de${kind}${String(i).padStart(21, "0")}`;

const SEED = [
  ["Asha Sample", "Indiranagar", "Mathematics", "Class 6–8", "CBSE", "Improve school marks", "immediately", "Needs help with algebra word problems before the unit test."],
  ["Ravi Sample", "Koramangala", "Physics", "Class 9–10", "CBSE", "Board exam prep", "within_week", "Looking for a patient tutor for Class 10 board revision."],
  ["Meera Sample", "HSR Layout", "English", "Spoken English", "IGCSE", "Spoken / language", "flexible", "Wants to build reading confidence and spoken English."],
  ["Kiran Sample", "Whitefield", "Chemistry", "Class 11–12", "CBSE", "JEE / NEET prep", "within_month", "Organic chemistry practice ahead of JEE."],
  ["Neha Sample", "Jayanagar", "Science", "Class 6–8", "IGCSE", "Homework help", "flexible", "Weekly homework support and doubt clearing."],
  ["Arjun Sample", "Bellandur", "Mathematics", "Class 9–10", "CBSE", "Board exam prep", "within_week", "Geometry and trigonometry practice three times a week."],
  ["Divya Sample", "Hebbal", "", "", "CBSE", "", "", ""],
] as const;

type Demo = ReturnType<typeof makeDemo>;
type Pitch = { id: string; parentId: string; postId: string | null; status: "pending" | "accepted"; message: string; sentAt: string; respondedAt: string | null };

const parents = SEED.map(([name, area, subject, classLevel, board, goal, startTimeline, details], i) => ({
  i,
  id: oid(1, i),
  name,
  area,
  city: "Bengaluru",
  board,
  phone: `91000000000${i}`,
  email: `sample.parent${i + 1}@example.com`,
  joinedAt: iso(-(i + 1) * 2 * DAY),
  post: subject
    ? {
        id: oid(2, i),
        subject,
        classLevel,
        city: "Bengaluru",
        area,
        modes: i % 2 ? ["online"] : ["online", "student_home"],
        budgetMin: 400 + i * 50,
        budgetMax: 700 + i * 50,
        details: `Sample post. ${details}`,
        startTimeline: startTimeline as string,
        board: board as string,
        goal: goal as string,
        classesPerWeek: "3–4",
        preferredTime: "Evenings",
        status: "open",
        interestCount: i % 3,
        postedAt: iso(-(i + 1) * 5 * HOUR),
        expiresAt: iso(7 * DAY),
      }
    : null,
}));
type Parent = (typeof parents)[number];

function makeDemo(p: Parent, i: number) {
  const preferredDate = day(i + 1);
  const preferredTime = i ? "6:00 PM" : "5:00 PM";
  const sentAt = iso(-(i + 2) * HOUR);
  return {
    fromPost: null,
    id: oid(3, i),
    contactLocked: false,
    parentName: p.name,
    parentPhone: p.phone,
    parentEmail: p.email,
    parentCity: p.city,
    parentArea: p.area,
    subject: p.post!.subject,
    classLevel: p.post!.classLevel,
    board: p.board,
    preferredDate,
    preferredTime,
    note: "Sample request for testing.",
    status: "pending",
    tutorNote: null as string | null,
    sentAt,
    respondedAt: null as string | null,
    proposedDate: null as string | null,
    proposedTime: null as string | null,
    declinedBy: null as string | null,
    confirmedAt: null as string | null,
    history: [{ by: "parent", action: "requested", date: preferredDate, time: preferredTime, note: null as string | null, at: sentAt }],
  };
}

function freshState() {
  const demos: Demo[] = [makeDemo(parents[0], 0), makeDemo(parents[1], 1)];
  const accepted = parents[5];
  return {
    demos,
    reveals: new Map<string, string>(),
    pitches: [
      { id: oid(4, 0), parentId: accepted.id, postId: accepted.post!.id, status: "accepted", message: "Sample pitch that the parent accepted.", sentAt: iso(-DAY), respondedAt: iso(-3 * HOUR) },
    ] as Pitch[],
    notes: [
      { id: oid(5, 0), type: "demo_request", title: `${demos[0].parentName} requested a demo`, body: "Sample notification for testing.", href: `/dashboard?demo=${demos[0].id}`, meta: { demoId: demos[0].id }, read: false, createdAt: demos[0].sentAt },
    ],
    availability: null as unknown[] | null,
  };
}
const states = new Map<string, ReturnType<typeof freshState>>();
type State = ReturnType<typeof freshState>;
const stateOf = (req: AuthenticatedRequest) => {
  const id = req.auth!.sub;
  if (!states.has(id)) states.set(id, freshState());
  return states.get(id)!;
};
const parentById = (id: string) => parents.find((p) => p.id === id);
const wa = (p: Parent) => `https://wa.me/${p.phone}`;

function quota(s: State) {
  const used = s.reveals.size;
  return { dailyLimit: REVEALS, usedToday: used, remaining: Math.max(0, REVEALS - used), bonusCredits: 0 };
}
function reveal(s: State, p: Parent) {
  return {
    id: oid(6, p.i), parentId: p.id, parentName: p.name, parentPhone: p.phone, parentEmail: p.email,
    parentCity: p.city, parentArea: p.area, hasPosted: Boolean(p.post), openPostsAtReveal: p.post ? 1 : 0,
    revealedAt: s.reveals.get(p.id)!, whatsappUrl: wa(p),
  };
}
function messageError(m: string) {
  if (m.length < 10) return "Add a short message (at least 10 characters)";
  if (m.length > 500) return "Keep your message under 500 characters";
  return "";
}
const fail = (res: Response, status: number, error: string, extra = {}) => void res.status(status).json({ error, ...extra });

async function loadUser(req: AuthenticatedRequest) {
  await connectDb();
  const user = await User.findById(req.auth!.sub);
  if (!user) throw new Error("Test account not found");
  return user;
}
async function sessionUser(req: AuthenticatedRequest) {
  const user = serializeUser(await loadUser(req));
  const slots = stateOf(req).availability;
  if (slots && user.profile) (user.profile as { availability?: unknown }).availability = slots;
  return user;
}
async function premiumState(req: AuthenticatedRequest) {
  const sample = devPremiumPayment();
  const at = sample.createdAt.toISOString();
  return {
    ...serializeMentrPremiumState(await loadUser(req)),
    mentrType: "premium", premiumActive: true, canPurchase: false,
    firstRechargedAt: at, lastPurchasedAt: at, expiresAt: sample.periodEnd!.toISOString(),
    currentPlanMonths: sample.months, lastReceiptNumber: sample.receiptNumber,
    payments: [serializePremiumPayment(sample)],
  };
}

const router = Router();
router.use(optionalAuth);
router.use((req: AuthenticatedRequest, _res, next) => next(isDevPremium(req.auth) ? undefined : "router"));

router.get("/auth/me", async (req: AuthenticatedRequest, res) => void res.json({ user: await sessionUser(req) }));
router.get("/premium-mentor/me", async (req: AuthenticatedRequest, res) =>
  void res.json({ user: await sessionUser(req), premium: await premiumState(req) }));
router.post("/premium-mentor/choose-free", async (req: AuthenticatedRequest, res) =>
  void res.json({ alreadyPremium: true, user: await sessionUser(req), premium: await premiumState(req) }));
router.post(["/premium-mentor/checkout-event", "/premium-mentor/cancel", "/marketing/event"], (_req, res) => void res.json({ ok: true }));
router.post("/premium-mentor/order", (_req, res) => fail(res, 409, "Premium is already active.", { code: "ALREADY_ACTIVE" }));

router.get("/premium-mentor/parents", (req: AuthenticatedRequest, res) => {
  const s = stateOf(req);
  const q = String(req.query.q || "").trim().toLowerCase();
  const board = parseParentBoard(req.query.board);
  const list = parents
    .filter((p) => (!q || `${p.area} ${p.city} india`.toLowerCase().includes(q)) && (!board || p.board === board) && (req.query.posted !== "1" || p.post))
    .map((p) => {
      const at = s.reveals.get(p.id) ?? null;
      return {
        id: p.id, name: at ? p.name : null, initials: at ? `${p.name[0]}S` : "", imageUrl: null,
        city: p.city, area: p.area, country: "India", board: p.board, overseas: false, detailsPending: false,
        hasPosted: Boolean(p.post), openPosts: p.post ? 1 : 0, totalPosts: p.post ? 1 : 0,
        latestPost: p.post ? { subject: p.post.subject, classLevel: p.post.classLevel, area: p.area, status: "open", createdAt: p.post.postedAt } : null,
        joinedAt: p.joinedAt, contactRevealed: Boolean(at), previouslyRevealed: Boolean(at), isNewJoin: true,
        phone: at ? p.phone : "", email: at ? p.email : null, whatsappUrl: at ? wa(p) : null, revealedAt: at,
      };
    });
  res.json({ parents: list, quota: quota(s), premiumActive: true });
});
router.post("/premium-mentor/parents/:id/reveal", (req: AuthenticatedRequest, res) => {
  const s = stateOf(req);
  const p = parentById(String(req.params.id));
  if (!p) return fail(res, 404, "Parent not found", { code: "NOT_FOUND" });
  const alreadyRevealed = s.reveals.has(p.id);
  if (!alreadyRevealed) {
    if (!quota(s).remaining) return fail(res, 429, `Daily limit reached — you can reveal ${REVEALS} parent contacts per day.`, { code: "DAILY_LIMIT", quota: quota(s) });
    s.reveals.set(p.id, iso());
  }
  res.json({ alreadyRevealed, reveal: reveal(s, p), quota: quota(s) });
});
router.get("/premium-mentor/reveals", (req: AuthenticatedRequest, res) => {
  const s = stateOf(req);
  res.json({ reveals: [...s.reveals.keys()].reverse().map((id) => reveal(s, parentById(id)!)), quota: quota(s), premiumActive: true });
});

const usedToday = (s: State) => s.pitches.filter((p) => p.postId && Date.now() - Date.parse(p.sentAt) < 12 * HOUR).length;
router.get("/requirements/board", (req: AuthenticatedRequest, res) => {
  const s = stateOf(req);
  res.json({
    requirements: parents.filter((p) => p.post).map((p) => ({
      ...p.post, parentId: p.id, locked: false,
      myInterestStatus: s.pitches.find((x) => x.postId === p.post!.id)?.status ?? null,
    })),
    premiumMentor: true, revealQuota: quota(s), dailyLimit: null, usedToday: usedToday(s), unlimitedPitches: true,
  });
});
router.get("/requirements/pitches", (req: AuthenticatedRequest, res) => {
  res.json({
    pitches: stateOf(req).pitches.map((x) => {
      const p = parentById(x.parentId)!;
      const ok = x.status === "accepted";
      const r = x.postId ? p.post : null;
      return {
        id: x.id, status: x.status, message: x.message, sentAt: x.sentAt, respondedAt: x.respondedAt, contactLocked: false,
        parentName: ok ? p.name : null, parentPhone: ok ? p.phone : null, parentArea: p.area,
        requirement: r ? { subject: r.subject, classLevel: r.classLevel, area: r.area, city: r.city, startTimeline: r.startTimeline, open: true } : null,
      };
    }),
  });
});
function addPitch(req: AuthenticatedRequest, res: Response, p: Parent | undefined, postId: string | null) {
  const s = stateOf(req);
  const message = String(req.body?.message || "").trim();
  if (!p) return fail(res, 404, "Not found");
  const err = messageError(message);
  if (err) return fail(res, 400, err);
  if (s.pitches.some((x) => x.parentId === p.id)) return fail(res, 409, "You already reached out to this parent", { code: "ALREADY_PENDING" });
  const pitch: Pitch = { id: oid(4, s.pitches.length), parentId: p.id, postId, status: "pending", message, sentAt: iso(), respondedAt: null };
  s.pitches.unshift(pitch);
  return pitch;
}
router.post("/requirements/:id/interest", (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  if (!addPitch(req, res, parents.find((p) => p.post?.id === id), id)) return;
  res.status(201).json({ message: "Test pitch saved in memory. No parent was notified.", usedToday: usedToday(stateOf(req)), dailyLimit: null, unlimitedPitches: true, alreadyConnected: false });
});
router.post("/connections/outreach", (req: AuthenticatedRequest, res) => {
  const p = parentById(String(req.body?.parentId || ""));
  const x = addPitch(req, res, p, null);
  if (!x || !p) return;
  res.status(201).json({
    outreach: { parentId: p.id, parentName: p.name, parentArea: p.area, message: x.message, status: x.status, sentAt: x.sentAt },
    message: "Test message saved in memory. No parent was notified.",
  });
});
router.get("/connections/requests", (_req, res) => void res.json({ pendingCount: 0, requests: [] }));

router.get("/profile/views", (req: AuthenticatedRequest, res) => {
  const s = stateOf(req);
  const views = parents.slice(1, 5).map((p, i) => {
    const x = s.pitches.find((y) => y.parentId === p.id);
    return {
      id: p.id, name: p.name, area: p.area, count: (i % 2) + 1, lastViewedAt: iso(-(i * 9 + 1) * HOUR),
      connectionStatus: x?.status ?? "none", connectionId: x?.id ?? null, requestedBy: x ? "teacher" : null, canReachOut: !x,
    };
  });
  res.json({ totalViewers: views.length, weekCount: views.length, views });
});
router.patch("/profile/availability", async (req: AuthenticatedRequest, res) => {
  const slots = req.body?.availability;
  if (!Array.isArray(slots) || !slots.length || slots.length > 40) return fail(res, 400, "Add at least one availability slot");
  stateOf(req).availability = slots;
  res.json({ user: await sessionUser(req), message: "Availability updated" });
});

router.get("/demo-requests/inbox", (req: AuthenticatedRequest, res) => void res.json({ demos: stateOf(req).demos }));
router.post("/demo-requests/:id/respond", (req: AuthenticatedRequest, res) => {
  const d = stateOf(req).demos.find((x) => x.id === req.params.id);
  if (!d) return fail(res, 404, "Demo request not found");
  const { action, tutorNote, proposedDate, proposedTime } = req.body ?? {};
  if (!["accept", "decline", "propose"].includes(action)) return fail(res, 400, "Choose accept, decline, or propose a time");
  if (!(d.status === "pending" || (d.status === "proposed" && action !== "accept"))) return void res.json({ demo: d, message: "This demo was already answered" });
  const propose = action === "propose";
  if (propose && (!proposedDate || !proposedTime)) return fail(res, 400, "Pick a day and time");
  const now = iso();
  d.status = propose ? "proposed" : action === "accept" ? "accepted" : "declined";
  d.proposedDate = propose ? String(proposedDate) : null;
  d.proposedTime = propose ? String(proposedTime) : null;
  if (action === "accept") d.confirmedAt = now;
  if (action === "decline") d.declinedBy = "tutor";
  d.tutorNote = String(tutorNote || "").slice(0, 500) || null;
  d.respondedAt = now;
  d.history.push({ by: "tutor", action: d.status, date: d.proposedDate ?? d.preferredDate, time: d.proposedTime ?? d.preferredTime, note: d.tutorNote, at: now });
  res.json({ demo: d, message: "Saved in test mode. No parent was notified." });
});

const unread = (s: State) => s.notes.filter((n) => !n.read).length;
router.get("/notifications", (req: AuthenticatedRequest, res) => {
  const s = stateOf(req);
  res.json({ notifications: s.notes, unreadCount: unread(s) });
});
router.post("/notifications/read-all", (req: AuthenticatedRequest, res) => {
  stateOf(req).notes.forEach((n) => (n.read = true));
  res.json({ message: "All notifications marked read", unreadCount: 0 });
});
router.post("/notifications/:id/read", (req: AuthenticatedRequest, res) => {
  const s = stateOf(req);
  const n = s.notes.find((x) => x.id === req.params.id);
  if (!n) return fail(res, 404, "Notification not found");
  n.read = true;
  res.json({ notification: n, unreadCount: unread(s) });
});

// Anything else that would write to the database is refused for the test account.
router.use(["/premium-mentor", "/requirements", "/connections", "/demo-requests", "/profile", "/feedback", "/auth/delete-account"], (req, res, next) => {
  if (req.method === "GET") return next();
  fail(res, 403, "This is turned off for the test Premium account, so nothing is saved.", { code: "TEST_MODE" });
});

export default router;
