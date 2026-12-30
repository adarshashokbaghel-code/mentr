import { Router, Request, Response } from "express";
import { randomUUID } from "crypto";
import { config } from "../config";
import { User, USER_ROLES, type IFacultyProfile, type IUser, type UserRole } from "../models/User";
import { OtpSession, type IOtpSession } from "../models/OtpSession";
import {
  generateOtpCode,
  getOtpExpiryDate,
  getOtpPurgeDate,
  hashOtp,
  isValidEmail,
  isValidOtpCode,
  normalizeEmail,
  verifyOtp,
} from "../services/otp";
import { sendOtpEmail } from "../services/mail";
import { notifyPremiumMentorsOfNewParent } from "../services/premium-new-parent-alert";
import { signAuthToken } from "../services/jwt";
import {
  AuthenticatedRequest,
  clearAuthCookie,
  requireAuth,
  setAuthCookie,
} from "../middleware/auth";
import { deleteAdminUser } from "../services/admin-delete-user";
import { ensureDb } from "../middleware/ensure-db";
import { isProfileComplete } from "../lib/profile-complete";
import { devPremiumPayment, isDevPremium } from "../lib/dev-premium";
import {
  parseAcquisitionFromUrl,
  sanitizeMarketingKind,
  sanitizeMarketingSlug,
} from "../lib/marketing-attribution";
import { clientIpFromRequest, geocodeIp } from "../services/geocode";
import { ensureFacultyMapLocation } from "../lib/map-location";
import { LEGAL_DOCS_VERSION } from "../../src/lib/legal";

const router = Router();

// ensureDb is per-route so /me returns 401 instantly when logged out (no Mongo wait).

// ————————————————————————————————————————————————————————————————
// Serialization & validation helpers
// ————————————————————————————————————————————————————————————————

export { isProfileComplete } from "../lib/profile-complete";

export function serializeUser(user: IUser) {
  const rawProfile = user.profile as
    | (IFacultyProfile & { toObject?: () => Record<string, unknown> })
    | undefined
    | null;
  const profileObj = rawProfile
    ? typeof rawProfile.toObject === "function"
      ? rawProfile.toObject()
      : { ...rawProfile }
    : null;
  const devPremium = isDevPremium(user) ? devPremiumPayment() : null;

  return {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
    emailVerified: user.emailVerified,
    profileCompleted: isProfileComplete(user),
    profile: profileObj
      ? {
          ...profileObj,
          profileImageUrl: user.profileImageUrl,
          profileImagePath: user.profileImagePath,
        }
      : profileObj,
    parentProfile: user.parentProfile,
    loopName: user.loopName,
    learn: user.learn
      ? {
          starter: user.learn.starter
            ? {
                courseId: user.learn.starter.courseId,
                courseName: user.learn.starter.courseName,
                tagline: user.learn.starter.tagline,
                track: user.learn.starter.track,
                status: user.learn.starter.status,
                enrolledAt:
                  user.learn.starter.enrolledAt instanceof Date
                    ? user.learn.starter.enrolledAt.toISOString()
                    : String(user.learn.starter.enrolledAt),
                receiptNumber: user.learn.starter.receiptNumber,
                expiry: user.learn.starter.expiry,
                purchase: user.learn.starter.purchase,
                progress: user.learn.starter.progress,
              }
            : undefined,
        }
      : undefined,
    profileImageUrl: user.profileImageUrl,
    profileImagePath: user.profileImagePath,
    premiumMentorStatus: devPremium ? "verified" : user.premiumMentorStatus || "none",
    premiumMentorPaymentSsUrl: user.premiumMentorPaymentSsUrl,
    premiumMentorSubmittedAt: user.premiumMentorSubmittedAt
      ? user.premiumMentorSubmittedAt.toISOString()
      : undefined,
    premiumMentorVerifiedAt: user.premiumMentorVerifiedAt
      ? user.premiumMentorVerifiedAt.toISOString()
      : undefined,
    mentrPremium: devPremium
      ? {
          type: "premium" as const,
          planChosenAt: devPremium.createdAt.toISOString(),
          firstRechargedAt: devPremium.createdAt.toISOString(),
          lastPurchasedAt: devPremium.createdAt.toISOString(),
          expiresAt: devPremium.periodEnd?.toISOString(),
          currentPlanMonths: devPremium.months,
          lastReceiptNumber: devPremium.receiptNumber,
        }
      : user.mentrPremium
      ? {
          type: user.mentrPremium.type || "free",
          planChosenAt: user.mentrPremium.planChosenAt
            ? user.mentrPremium.planChosenAt.toISOString()
            : undefined,
          firstRechargedAt: user.mentrPremium.firstRechargedAt
            ? user.mentrPremium.firstRechargedAt.toISOString()
            : undefined,
          lastPurchasedAt: user.mentrPremium.lastPurchasedAt
            ? user.mentrPremium.lastPurchasedAt.toISOString()
            : undefined,
          expiresAt: user.mentrPremium.expiresAt
            ? user.mentrPremium.expiresAt.toISOString()
            : undefined,
          currentPlanMonths: user.mentrPremium.currentPlanMonths,
          lastReceiptNumber: user.mentrPremium.lastReceiptNumber,
        }
      : { type: "free" as const },
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
  };
}

/** Strict: an unknown role value is a client bug, not a default. */
function parseRole(value: unknown): UserRole | null {
  if (value === undefined || value === null || value === "") return "faculty";
  return USER_ROLES.includes(value as UserRole) ? (value as UserRole) : null;
}

function parseIntent(value: unknown): "login" | "signup" | "" | null {
  if (value === undefined || value === null || value === "") return "";
  return value === "login" || value === "signup" ? value : null;
}

function roleMismatchError(actualRole: UserRole) {
  return {
    error:
      actualRole === "parent"
        ? "This email belongs to a parent account. Use the parent login."
        : "This email belongs to a tutor account. Use the tutor login.",
    code: "ROLE_MISMATCH" as const,
    role: actualRole,
  };
}

// ————————————————————————————————————————————————————————————————
// Per-address rate limiting (in-memory sliding window).
// This is not a global login cap. Each client address has its own
// window, on top of the per-email DB limit. On several server
// instances each process keeps its own window.
// ————————————————————————————————————————————————————————————————

const ipHits = new Map<string, number[]>();

function ipWindowMs() {
  return config.otp.ipWindowMinutes * 60 * 1000;
}

function otpClientIp(req: Request): string {
  return clientIpFromRequest(req) || req.ip || "unknown";
}

function recentIpHits(key: string): number[] {
  const now = Date.now();
  const fresh = (ipHits.get(key) ?? []).filter((t) => now - t < ipWindowMs());
  if (fresh.length === 0) ipHits.delete(key);
  else ipHits.set(key, fresh);
  return fresh;
}

function ipOverLimit(ip: string, kind: "send" | "verify"): boolean {
  const max = kind === "send" ? config.otp.ipMaxSends : config.otp.ipMaxVerifies;
  return recentIpHits(`${kind}:${ip}`).length >= max;
}

function noteIpHit(ip: string, kind: "send" | "verify") {
  const key = `${kind}:${ip}`;
  const hits = recentIpHits(key);
  hits.push(Date.now());
  ipHits.set(key, hits);
}

// Keep the map from growing unbounded
setInterval(() => {
  for (const key of ipHits.keys()) recentIpHits(key);
}, 15 * 60 * 1000).unref();

// ————————————————————————————————————————————————————————————————
// POST /send-otp — { email, intent: "login" | "signup", role: "faculty" | "parent" }
// ————————————————————————————————————————————————————————————————

router.post("/send-otp", ensureDb, async (req: Request, res: Response) => {
  try {
    const clientIp = otpClientIp(req);
    if (ipOverLimit(clientIp, "send")) {
      res.status(429).json({ error: "Too many requests. Try again later." });
      return;
    }

    const email = normalizeEmail(String(req.body.email || ""));
    const intent = parseIntent(req.body.intent);
    const role = parseRole(req.body.role);

    if (!isValidEmail(email)) {
      res.status(400).json({ error: "Enter a valid email address" });
      return;
    }
    if (intent === null || role === null) {
      res.status(400).json({ error: "Invalid request" });
      return;
    }

    const existingUser = await User.findOne({ email });

    // Email is the primary unique key across BOTH roles:
    // a verified account blocks re-signup, for any role.
    if (intent === "signup" && existingUser && existingUser.emailVerified) {
      if (existingUser.role !== role) {
        res.status(409).json(roleMismatchError(existingUser.role));
      } else {
        res.status(409).json({
          error: "An account with this email already exists. Log in instead.",
          code: "EMAIL_EXISTS",
        });
      }
      return;
    }

    // Guests who posted a requirement got an unverified stub that already
    // accepted the Terms; the emailed code is enough to sign them in.
    const guestStub = Boolean(
      existingUser &&
        !existingUser.emailVerified &&
        existingUser.legalAcceptedAt &&
        existingUser.role === role,
    );

    if (
      intent === "login" &&
      (!existingUser || (!existingUser.emailVerified && !guestStub))
    ) {
      res.status(404).json({
        error: "No account found with this email. Create a free account.",
        code: "NO_ACCOUNT",
      });
      return;
    }

    // Logging into the wrong portal: point the user to their real one.
    if (intent === "login" && existingUser && existingUser.role !== role) {
      res.status(409).json(roleMismatchError(existingUser.role));
      return;
    }

    const purpose =
      existingUser && existingUser.emailVerified ? "login" : "signup";

    // Signup requires explicit Terms + Privacy acceptance (checkbox).
    const acceptedLegal = req.body.acceptedLegal === true || guestStub;
    if (purpose === "signup" && !acceptedLegal) {
      res.status(400).json({
        error: "Please accept the Terms of service and Privacy policy to continue.",
        code: "LEGAL_CONSENT_REQUIRED",
      });
      return;
    }

    // Per-email send cap — consumed sessions still count until TTL purge.
    const windowStart = new Date(Date.now() - 60 * 60 * 1000);
    const recentSends = await OtpSession.countDocuments({
      email,
      createdAt: { $gte: windowStart },
    });
    if (recentSends >= config.otp.maxSendsPerHour) {
      res.status(429).json({
        error: "Too many OTP requests. Try again in an hour.",
      });
      return;
    }

    // Resend cooldown against the latest active session
    const activeSession = await OtpSession.findOne({
      email,
      consumed: false,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (activeSession?.mailAccepted) {
      const cooldownMs = config.otp.resendCooldownSeconds * 1000;
      const elapsed = Date.now() - activeSession.createdAt.getTime();
      if (elapsed < cooldownMs) {
        const retryAfter = Math.ceil((cooldownMs - elapsed) / 1000);
        res.status(429).json({
          error: `Wait ${retryAfter}s before requesting a new code`,
          retryAfter,
          sessionId: activeSession.sessionId,
          isNewUser: purpose === "signup",
          purpose,
        });
        return;
      }
    }

    // Supersede any previous active sessions — exactly one live code per email
    await OtpSession.updateMany(
      { email, consumed: false },
      { $set: { consumed: true } },
    );

    const code = generateOtpCode();
    // Local debugging only — SMTP often fails in dev, and NODE_ENV is
    // "production" in .env, so this is gated on not running on Vercel.
    if (process.env.VERCEL !== "1") {
      console.log(`[otp] ${purpose} code for ${email}: ${code}`);
    }
    const otpHash = await hashOtp(code);
    const sessionId = randomUUID();

    const registrationSource =
      typeof req.body.registrationSource === "string" &&
      req.body.registrationSource.trim().length > 0
        ? req.body.registrationSource.trim().slice(0, 2048)
        : undefined;

    const parsed = parseAcquisitionFromUrl(registrationSource);
    const acquisitionSlug =
      sanitizeMarketingSlug(req.body.acquisitionSlug) || parsed.slug;
    const bodyKind = sanitizeMarketingKind(req.body.acquisitionKind);
    const acquisitionKind =
      bodyKind ||
      (parsed.kind === "blog" ||
      parsed.kind === "page" ||
      parsed.kind === "referral" ||
      parsed.kind === "social" ||
      parsed.kind === "ads"
        ? parsed.kind
        : undefined);

    try {
      await sendOtpEmail(email, code, purpose);
    } catch (mailErr) {
      console.error("send-otp mail error:", mailErr);
      res.status(500).json({ error: "Failed to send verification code" });
      return;
    }

    noteIpHit(clientIp, "send");

    await OtpSession.create({
      sessionId,
      email,
      otpHash,
      purpose,
      role,
      registrationSource,
      acquisitionSlug,
      acquisitionKind,
      acceptedLegal: purpose === "signup" ? true : false,
      mailAccepted: true,
      expiresAt: getOtpExpiryDate(),
      purgeAt: getOtpPurgeDate(),
    });

    res.json({
      sessionId,
      isNewUser: purpose === "signup",
      purpose,
      message: "Verification code sent to your email.",
      expiresIn: config.otp.expiryMinutes * 60,
    });
  } catch (error) {
    console.error("send-otp error:", error);
    res.status(500).json({ error: "Failed to send verification code" });
  }
});

// ————————————————————————————————————————————————————————————————
// POST /verify-otp — { email, sessionId, code }
// The role and purpose recorded at send time are authoritative;
// the client cannot switch portals between send and verify.
// ————————————————————————————————————————————————————————————————

router.post("/verify-otp", ensureDb, async (req: Request, res: Response) => {
  try {
    const clientIp = otpClientIp(req);
    if (ipOverLimit(clientIp, "verify")) {
      res.status(429).json({ error: "Too many requests. Try again later." });
      return;
    }
    noteIpHit(clientIp, "verify");

    const email = normalizeEmail(String(req.body.email || ""));
    const sessionId = String(req.body.sessionId || "");
    const code = String(req.body.code || "").trim();

    if (!isValidEmail(email) || !sessionId || sessionId.length > 64) {
      res.status(400).json({ error: "Email and session are required" });
      return;
    }
    if (!isValidOtpCode(code)) {
      res.status(400).json({ error: `Enter a ${config.otp.length}-digit code` });
      return;
    }

    const session = await OtpSession.findOne({
      sessionId,
      email,
      consumed: false,
    }) as IOtpSession | null;

    if (!session) {
      res
        .status(400)
        .json({ error: "Invalid or expired session. Request a new code." });
      return;
    }

    if (session.expiresAt < new Date()) {
      session.consumed = true;
      await session.save();
      res.status(400).json({ error: "Code expired. Request a new one." });
      return;
    }

    if (session.attempts >= config.otp.maxAttempts) {
      session.consumed = true;
      await session.save();
      res.status(429).json({ error: "Too many attempts. Request a new code." });
      return;
    }

    const valid = await verifyOtp(code, session.otpHash);
    if (!valid) {
      session.attempts += 1;
      const burned = session.attempts >= config.otp.maxAttempts;
      if (burned) session.consumed = true;
      await session.save();
      res.status(400).json({
        error: burned
          ? "Too many attempts. Request a new code."
          : "Incorrect code",
        attemptsRemaining: Math.max(config.otp.maxAttempts - session.attempts, 0),
      });
      return;
    }

    // ——— Code is correct. Resolve the account. ———
    let user = await User.findOne({ email });
    const wasVerified = Boolean(user?.emailVerified);

    // Defense in depth: a verified account never changes role, and never
    // logs in through the other portal — even if send-otp was bypassed.
    if (user && user.emailVerified && user.role !== session.role) {
      session.consumed = true;
      await session.save();
      res.status(409).json(roleMismatchError(user.role));
      return;
    }

    const acquisitionFields =
      session.purpose === "signup"
        ? {
            ...(session.registrationSource
              ? { registrationSource: session.registrationSource }
              : {}),
            ...(session.acquisitionSlug
              ? { acquisitionSlug: session.acquisitionSlug }
              : {}),
            ...(session.acquisitionKind
              ? { acquisitionKind: session.acquisitionKind }
              : {}),
          }
        : {};

    if (!user) {
      user = await User.create({
        email,
        role: session.role,
        emailVerified: true,
        lastLoginAt: new Date(),
        ...(session.purpose === "signup" && session.acceptedLegal
          ? {
              legalAcceptedAt: new Date(),
              legalAcceptedVersion: LEGAL_DOCS_VERSION,
            }
          : {}),
        ...acquisitionFields,
      });
    } else {
      // Unverified stubs may still switch portals; verified accounts cannot.
      if (!user.emailVerified) user.role = session.role;
      user.emailVerified = true;
      user.lastLoginAt = new Date();
      if (
        session.purpose === "signup" &&
        session.acceptedLegal &&
        !user.legalAcceptedAt
      ) {
        user.legalAcceptedAt = new Date();
        user.legalAcceptedVersion = LEGAL_DOCS_VERSION;
      }
      if (session.purpose === "signup" && !user.registrationSource) {
        if (acquisitionFields.registrationSource) {
          user.registrationSource = acquisitionFields.registrationSource;
        }
        if (acquisitionFields.acquisitionSlug) {
          user.acquisitionSlug = acquisitionFields.acquisitionSlug;
        }
        if (acquisitionFields.acquisitionKind) {
          user.acquisitionKind = acquisitionFields.acquisitionKind;
        }
      }
    }

    const ipCoords =
      clientIp && clientIp !== "unknown" ? await geocodeIp(clientIp) : null;
    if (ipCoords) {
      user.loginMapLat = ipCoords.lat;
      user.loginMapLng = ipCoords.lng;
      user.loginMapCapturedAt = new Date();
    }
    if (user.role === "faculty" && user.profile?.city) {
      await ensureFacultyMapLocation(user, clientIp);
    }
    await user.save();

    // Consume every outstanding session for this email
    await OtpSession.updateMany(
      { email, consumed: false },
      { $set: { consumed: true } },
    );

    // Awaited (bounded) because Vercel may freeze the function after res.json.
    if (session.purpose === "signup" && !wasVerified) {
      if (user.role === "parent") {
        await notifyPremiumMentorsOfNewParent(user._id.toString());
      }
      try {
        const { sendSignupWelcomeEmail } = await import(
          "../services/signup-welcome-email"
        );
        await sendSignupWelcomeEmail(user);
      } catch (welcomeErr) {
        console.error("signup welcome email error:", welcomeErr);
      }
    }

    const token = signAuthToken(user._id.toString(), user.email, user.role);
    setAuthCookie(res, token);

    const completed = isProfileComplete(user);
    res.json({
      token,
      user: serializeUser(user),
      profileCompleted: completed,
      message: completed
        ? "Welcome back!"
        : user.role === "parent"
          ? "Email verified. Add your details to start searching."
          : "Email verified. Complete your profile to go live.",
    });
  } catch (error) {
    console.error("verify-otp error:", error);
    res.status(500).json({ error: "Verification failed" });
  }
});

// ————————————————————————————————————————————————————————————————
// Session endpoints
// ————————————————————————————————————————————————————————————————

router.get("/me", requireAuth, ensureDb, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await User.findById(req.auth!.sub);
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.json({ user: serializeUser(user) });
  } catch (error) {
    console.error("me error:", error);
    res.status(500).json({ error: "Failed to fetch session" });
  }
});

router.post(
  "/delete-account",
  requireAuth,
  ensureDb,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const confirm = String(req.body?.confirm || "").trim();
      if (confirm !== "delete") {
        res.status(400).json({ error: "Type delete to confirm." });
        return;
      }
      const result = await deleteAdminUser(req.auth!.sub);
      if ("error" in result) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      clearAuthCookie(res);
      res.json({ message: "Account deleted" });
    } catch (error) {
      console.error("delete-account error:", error);
      res.status(500).json({ error: "Could not delete this account" });
    }
  },
);

export default router;
