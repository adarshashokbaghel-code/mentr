import {
  defaultUtmFor,
  parseAcquisitionFromUrl,
  sanitizeMarketingSlug,
  withUtm,
  type MarketingKind,
} from "@/lib/marketing-utm";

const VISITOR_KEY = "mentr_vid";
const ATTR_KEY = "mentr_utm";
const ATTR_TTL_MS = 14 * 24 * 60 * 60 * 1000;

export type StoredAttribution = {
  slug: string;
  kind: MarketingKind;
  path: string;
  href?: string;
  registrationSource: string;
  capturedAt: number;
};

function randomVisitorId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getVisitorId(): string {
  if (typeof window === "undefined") return "";
  try {
    const existing = localStorage.getItem(VISITOR_KEY);
    if (existing && existing.length <= 64) return existing;
    const id = randomVisitorId();
    localStorage.setItem(VISITOR_KEY, id);
    return id;
  } catch {
    return randomVisitorId();
  }
}

export function getStoredAttribution(): StoredAttribution | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = localStorage.getItem(ATTR_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as StoredAttribution;
    if (!parsed?.slug || !parsed.capturedAt) return undefined;
    if (Date.now() - parsed.capturedAt > ATTR_TTL_MS) {
      localStorage.removeItem(ATTR_KEY);
      return undefined;
    }
    return parsed;
  } catch {
    return undefined;
  }
}

export function persistAttribution(touch: {
  slug: string;
  kind: MarketingKind;
  path: string;
  href?: string;
}): StoredAttribution | undefined {
  if (typeof window === "undefined") return undefined;
  const slug = sanitizeMarketingSlug(touch.slug);
  if (!slug) return undefined;

  const utm = defaultUtmFor(touch.kind, slug);
  const registrationSource = withUtm(
    touch.href || window.location.href,
    utm,
  );
  const stored: StoredAttribution = {
    slug,
    kind: touch.kind,
    path: touch.path,
    href: touch.href,
    registrationSource: registrationSource.startsWith("http")
      ? registrationSource
      : `${window.location.origin}${registrationSource.startsWith("/") ? "" : "/"}${registrationSource}`,
    capturedAt: Date.now(),
  };

  try {
    localStorage.setItem(ATTR_KEY, JSON.stringify(stored));
  } catch {
    /* ignore quota */
  }
  return stored;
}

const PY_STARTED_KEY = "mentr_py_started";

/** Arrived via the /learnpython page and hasn't opened the course in this browser yet. */
export function pendingLearnPythonHandoff(): boolean {
  if (typeof window === "undefined") return false;
  if (getStoredAttribution()?.slug !== "learnpython") return false;
  try {
    return !localStorage.getItem(PY_STARTED_KEY);
  } catch {
    return false;
  }
}

export function markLearnPythonStarted(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PY_STARTED_KEY, "1");
  } catch {
    /* ignore quota */
  }
}

const LOOP_JOINED_KEY = "mentr_loop_joined";

/** Persist Loop as acquisition so Admin can filter “joined from Loop”. */
export function markLoopJoined(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOOP_JOINED_KEY, "1");
  } catch {
    /* ignore quota */
  }
  persistAttribution({
    slug: "loop",
    kind: "page",
    path: "/loop",
    href: `${window.location.origin}/loop?utm_source=loop&utm_campaign=loop`,
  });
}

/** Prefer Loop attribution when signing up from the Loop OTP sheet. */
export function resolveLoopAcquisition(): {
  registrationSource?: string;
  acquisitionSlug?: string;
  acquisitionKind?: MarketingKind;
} {
  if (typeof window === "undefined") {
    return { acquisitionSlug: "loop", acquisitionKind: "page" };
  }
  const loopHref = `${window.location.origin}/loop?utm_source=loop&utm_campaign=loop&utm_medium=auth_sheet`;
  persistAttribution({
    slug: "loop",
    kind: "page",
    path: window.location.pathname || "/loop",
    href: loopHref,
  });
  const base = resolveAcquisition();
  return {
    registrationSource: loopHref,
    acquisitionSlug: "loop",
    acquisitionKind: base.acquisitionKind === "ads" ? "ads" : "page",
  };
}

function rememberAttribution(stored: StoredAttribution): StoredAttribution {
  try {
    localStorage.setItem(ATTR_KEY, JSON.stringify(stored));
  } catch {
    /* ignore quota */
  }
  return stored;
}

/** True when this page load itself is a Google Ads click, not a later page in the visit. */
export function isPaidAdsLanding(): boolean {
  if (typeof window === "undefined") return false;
  return parseAcquisitionFromUrl(window.location.href).kind === "ads";
}

/** Capture UTM already on the current URL (shared links, ads, blog CTAs). */
export function captureUrlAttribution(): StoredAttribution | undefined {
  if (typeof window === "undefined") return undefined;
  const parsed = parseAcquisitionFromUrl(window.location.href);
  if (parsed.kind === "ads" && parsed.slug) {
    const href = window.location.href.split("#")[0];
    return rememberAttribution({
      slug: parsed.slug,
      kind: "ads",
      path: window.location.pathname,
      href,
      registrationSource: href,
      capturedAt: Date.now(),
    });
  }
  if (parsed.kind === "referral" || !parsed.slug || !parsed.kind) {
    return getStoredAttribution();
  }
  if (
    parsed.kind !== "blog" &&
    parsed.kind !== "page" &&
    parsed.kind !== "social"
  ) {
    return getStoredAttribution();
  }
  return persistAttribution({
    slug: parsed.slug,
    kind: parsed.kind,
    path: window.location.pathname,
    href: window.location.href,
  });
}

const LANDING_KEY = "mentr_landing";

/** First page of the visit plus external referrer, for signups with no UTM. */
export function captureLandingTouch(): void {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(LANDING_KEY);
    if (raw) {
      const prev = JSON.parse(raw) as { capturedAt?: number };
      if (prev.capturedAt && Date.now() - prev.capturedAt < ATTR_TTL_MS) return;
    }
    const url = new URL(window.location.href);
    url.hash = "";
    let referrerHost = "";
    try {
      if (document.referrer) {
        const ref = new URL(document.referrer);
        if (ref.host !== window.location.host) referrerHost = ref.host;
      }
    } catch {
      /* malformed referrer */
    }
    url.searchParams.set("landing_ref", referrerHost || "direct");
    localStorage.setItem(
      LANDING_KEY,
      JSON.stringify({ href: url.toString(), capturedAt: Date.now() }),
    );
  } catch {
    /* ignore quota */
  }
}

function getLandingTouch(): string | undefined {
  try {
    const raw = localStorage.getItem(LANDING_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as { href?: string; capturedAt?: number };
    if (!parsed.href || !parsed.capturedAt) return undefined;
    if (Date.now() - parsed.capturedAt > ATTR_TTL_MS) return undefined;
    return parsed.href;
  } catch {
    return undefined;
  }
}

/** Signup source: current UTM/ref URL, else last blog/page touch, else landing page. */
export function resolveRegistrationSource(): string | undefined {
  if (typeof window === "undefined") return undefined;
  const url = new URL(window.location.href);
  const hasTrackable = [...url.searchParams.keys()].some(
    (key) =>
      key.startsWith("utm_") ||
      key === "ref" ||
      key === "gclid" ||
      key === "gbraid" ||
      key === "wbraid",
  );
  if (hasTrackable) return url.toString();
  return getStoredAttribution()?.registrationSource ?? getLandingTouch();
}

export function resolveAcquisition(): {
  registrationSource?: string;
  acquisitionSlug?: string;
  acquisitionKind?: MarketingKind;
} {
  const registrationSource = resolveRegistrationSource();
  const parsed = parseAcquisitionFromUrl(registrationSource);
  const stored = getStoredAttribution();
  const slug = parsed.slug || stored?.slug;
  const kind =
    parsed.kind === "blog" ||
    parsed.kind === "page" ||
    parsed.kind === "social" ||
    parsed.kind === "ads"
      ? parsed.kind
      : stored?.kind;

  return {
    registrationSource,
    acquisitionSlug: slug,
    acquisitionKind: kind,
  };
}

export async function trackMarketingEvent(payload: {
  type: "view" | "redirect";
  slug: string;
  kind: MarketingKind;
  path: string;
  href?: string;
}): Promise<void> {
  const slug = sanitizeMarketingSlug(payload.slug);
  if (!slug || typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/admin")) return;

  const body = JSON.stringify({
    type: payload.type,
    slug,
    kind: payload.kind,
    path: payload.path.slice(0, 200),
    href: payload.href?.slice(0, 500),
    // Server keys uniqueness by IP hash; client id is unused for uniqueness.
  });

  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      const ok = navigator.sendBeacon("/api/marketing/event", blob);
      if (ok) return;
    }
    await fetch("/api/marketing/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
      credentials: "omit",
    });
  } catch {
    /* tracking must never block navigation */
  }
}
