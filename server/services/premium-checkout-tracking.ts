import {
  premiumFunnelLabel,
  sanitizePremiumFunnelPath,
  sanitizePremiumFunnelSource,
} from "../lib/premium-funnel";
import {
  PREMIUM_CHECKOUT_EVENTS,
  PremiumCheckoutEvent,
  type PremiumCheckoutEventType,
} from "../models/PremiumCheckoutEvent";
import { User } from "../models/User";

export function parseCheckoutEvent(raw: unknown): PremiumCheckoutEventType | null {
  const v = String(raw || "");
  return (PREMIUM_CHECKOUT_EVENTS as readonly string[]).includes(v)
    ? (v as PremiumCheckoutEventType)
    : null;
}

async function lastAttributedSource(opts: {
  userId: string;
  orderId?: string;
}): Promise<string | undefined> {
  const query: Record<string, unknown> = {
    user: opts.userId,
    source: { $exists: true, $nin: [null, "", "webhook"] },
  };
  if (opts.orderId) {
    const byOrder = await PremiumCheckoutEvent.findOne({
      ...query,
      orderId: opts.orderId,
    })
      .sort({ createdAt: -1 })
      .select("source")
      .lean<{ source?: string }>();
    if (byOrder?.source) return byOrder.source;
  }
  const latest = await PremiumCheckoutEvent.findOne({
    ...query,
    event: { $in: ["pay_clicked", "opened", "offer_upgrade"] },
  })
    .sort({ createdAt: -1 })
    .select("source")
    .lean<{ source?: string }>();
  return latest?.source;
}

/** Best-effort — never throws, so tracking can't break checkout. */
export async function recordPremiumCheckoutEvent(opts: {
  userId: string;
  event: PremiumCheckoutEventType;
  months?: number;
  currency?: string;
  orderId?: string;
  source?: string;
  path?: string;
}) {
  try {
    const user = await User.findById(opts.userId)
      .select("role email profile.name profile.phoneNumber")
      .lean<{
        role?: string;
        email?: string;
        profile?: { name?: string; phoneNumber?: string };
      }>();
    if (!user) return;
    const months = Number(opts.months);
    let source = sanitizePremiumFunnelSource(opts.source);
    if (
      (opts.event === "paid" || opts.event === "failed" || opts.event === "dismissed") &&
      (!source || source === "webhook" || source === "unknown")
    ) {
      source =
        (await lastAttributedSource({
          userId: opts.userId,
          orderId: opts.orderId,
        })) || source;
    }
    await PremiumCheckoutEvent.create({
      user: opts.userId,
      event: opts.event,
      role: user.role || "unknown",
      name: user.profile?.name || undefined,
      email: user.email || undefined,
      phone: user.profile?.phoneNumber || undefined,
      months: Number.isFinite(months) && months >= 1 && months <= 12 ? months : undefined,
      currency: opts.currency ? String(opts.currency).slice(0, 8) : undefined,
      orderId: opts.orderId ? String(opts.orderId).slice(0, 64) : undefined,
      source,
      path: sanitizePremiumFunnelPath(opts.path),
    });
  } catch (err) {
    console.error("[premium-checkout] track failed:", err);
  }
}

const STAGE_RANK: Record<PremiumCheckoutEventType, number> = {
  offer_shown: 1,
  offer_dismissed: 2,
  offer_upgrade: 3,
  opened: 4,
  dismissed: 5,
  pay_clicked: 6,
  failed: 7,
  paid: 8,
};

function pct(part: number, whole: number): number | null {
  if (!whole) return null;
  return Math.round((part / whole) * 1000) / 10;
}

type SourceBucket = {
  source: string;
  label: string;
  offerShown: Set<string>;
  offerUpgrade: Set<string>;
  checkoutOpened: Set<string>;
  payClicked: Set<string>;
  paid: Set<string>;
};

/** One row per user: furthest stage reached, last activity, open count. */
export async function listPremiumCheckoutLeads(opts: { days: number }) {
  const since = new Date(Date.now() - opts.days * 24 * 60 * 60 * 1000);
  const events = await PremiumCheckoutEvent.find({ createdAt: { $gte: since } })
    .sort({ createdAt: 1 })
    .lean<
      Array<{
        user: { toString(): string };
        event: PremiumCheckoutEventType;
        role: string;
        name?: string;
        email?: string;
        phone?: string;
        months?: number;
        currency?: string;
        source?: string;
        path?: string;
        createdAt: Date;
      }>
    >();

  type Lead = {
    userId: string;
    name: string | null;
    email: string | null;
    phone: string | null;
    role: string;
    offerShows: number;
    opens: number;
    payClicks: number;
    furthestStage: PremiumCheckoutEventType;
    lastEvent: PremiumCheckoutEventType;
    firstSeenAt: string;
    lastSeenAt: string;
    lastMonths: number | null;
    lastCurrency: string | null;
    lastSource: string | null;
    lastPath: string | null;
    paid: boolean;
  };

  const byUser = new Map<string, Lead>();
  const bySource = new Map<string, SourceBucket>();

  function bucketFor(source: string | undefined): SourceBucket {
    const key = source || "unknown";
    const existing = bySource.get(key);
    if (existing) return existing;
    const created: SourceBucket = {
      source: key,
      label: premiumFunnelLabel(key),
      offerShown: new Set(),
      offerUpgrade: new Set(),
      checkoutOpened: new Set(),
      payClicked: new Set(),
      paid: new Set(),
    };
    bySource.set(key, created);
    return created;
  }

  for (const e of events) {
    const id = e.user.toString();
    const at = e.createdAt.toISOString();
    const lead =
      byUser.get(id) ??
      ({
        userId: id,
        name: null,
        email: null,
        phone: null,
        role: e.role,
        offerShows: 0,
        opens: 0,
        payClicks: 0,
        furthestStage: e.event,
        lastEvent: e.event,
        firstSeenAt: at,
        lastSeenAt: at,
        lastMonths: null,
        lastCurrency: null,
        lastSource: null,
        lastPath: null,
        paid: false,
      } satisfies Lead);
    lead.name = e.name || lead.name;
    lead.email = e.email || lead.email;
    lead.phone = e.phone || lead.phone;
    lead.role = e.role || lead.role;
    if (e.event === "offer_shown") lead.offerShows += 1;
    if (e.event === "opened") lead.opens += 1;
    if (e.event === "pay_clicked") lead.payClicks += 1;
    if (e.event === "paid") lead.paid = true;
    if (STAGE_RANK[e.event] > STAGE_RANK[lead.furthestStage]) {
      lead.furthestStage = e.event;
    }
    lead.lastEvent = e.event;
    lead.lastSeenAt = at;
    if (e.months) lead.lastMonths = e.months;
    if (e.currency) lead.lastCurrency = e.currency;
    if (e.source && e.source !== "webhook") lead.lastSource = e.source;
    if (e.path) lead.lastPath = e.path;
    byUser.set(id, lead);

    const bucket = bucketFor(e.source);
    if (e.event === "offer_shown") bucket.offerShown.add(id);
    if (e.event === "offer_upgrade") bucket.offerUpgrade.add(id);
    if (e.event === "opened") bucket.checkoutOpened.add(id);
    if (e.event === "pay_clicked") bucket.payClicked.add(id);
    if (e.event === "paid") bucket.paid.add(id);
  }

  // Latest contact details from the profile (phone may be added after the event).
  const ids = [...byUser.keys()];
  if (ids.length) {
    const users = await User.find({ _id: { $in: ids } })
      .select("email profile.name profile.phoneNumber")
      .lean<
        Array<{
          _id: { toString(): string };
          email?: string;
          profile?: { name?: string; phoneNumber?: string };
        }>
      >();
    for (const u of users) {
      const lead = byUser.get(u._id.toString());
      if (!lead) continue;
      lead.name = u.profile?.name || lead.name;
      lead.email = u.email || lead.email;
      lead.phone = u.profile?.phoneNumber || lead.phone;
    }
  }

  const leads = [...byUser.values()].sort((a, b) =>
    b.lastSeenAt.localeCompare(a.lastSeenAt),
  );
  const sources = [...bySource.values()]
    .filter(
      (b) =>
        b.offerShown.size ||
        b.offerUpgrade.size ||
        b.checkoutOpened.size ||
        b.payClicked.size ||
        b.paid.size,
    )
    .map((b) => {
      const offerShown = b.offerShown.size;
      const checkoutOpened = b.checkoutOpened.size;
      const paid = b.paid.size;
      return {
        source: b.source,
        label: b.label,
        offerShown,
        offerUpgrade: b.offerUpgrade.size,
        checkoutOpened,
        payClicked: b.payClicked.size,
        paid,
        offerToPaidPct: pct(paid, offerShown || checkoutOpened),
        checkoutToPaidPct: pct(paid, checkoutOpened),
      };
    })
    .sort(
      (a, b) =>
        b.paid - a.paid ||
        b.checkoutOpened - a.checkoutOpened ||
        b.offerShown - a.offerShown,
    );

  return {
    leads,
    sources,
    stats: {
      users: leads.length,
      offerShown: leads.filter((l) => l.offerShows > 0).length,
      opened: leads.filter((l) => l.opens > 0).length,
      payClicked: leads.filter((l) => l.payClicks > 0).length,
      paid: leads.filter((l) => l.paid).length,
      abandoned: leads.filter((l) => !l.paid).length,
    },
  };
}
