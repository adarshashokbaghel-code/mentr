import { premiumMentorApi } from "@/lib/api";

/** Stable funnel sources — one id per popup / CTA so conversion can be compared. */
export const PREMIUM_FUNNEL_SOURCES = [
  "dashboard_upgrade_popup",
  "board_upgrade_popup",
  "dashboard_parent_list",
  "dashboard_parent_looking",
  "tutor_demos",
  "who_viewed",
  "board_unlock",
  "dashboard_pitches",
  "premium_card",
  "pricing",
  "profiling",
  "home_popup",
  "unknown",
] as const;

export type PremiumFunnelSource = (typeof PREMIUM_FUNNEL_SOURCES)[number];

export const PREMIUM_FUNNEL_CLIENT_EVENTS = [
  "offer_shown",
  "offer_dismissed",
  "offer_upgrade",
  "opened",
  "dismissed",
] as const;

export type PremiumFunnelClientEvent =
  (typeof PREMIUM_FUNNEL_CLIENT_EVENTS)[number];

export const PREMIUM_FUNNEL_SOURCE_LABEL: Record<PremiumFunnelSource, string> = {
  dashboard_upgrade_popup: "Dashboard Premium popup",
  board_upgrade_popup: "Board Premium popup",
  dashboard_parent_list: "Dashboard parent list",
  dashboard_parent_looking: "Dashboard Parent looking card",
  tutor_demos: "Dashboard demo requests",
  who_viewed: "Who viewed you",
  board_unlock: "Board unlock posts",
  dashboard_pitches: "Dashboard pitches",
  premium_card: "Premium card / renew",
  pricing: "Pricing page",
  profiling: "Onboarding",
  home_popup: "Home instant-tutor popup",
  unknown: "Unknown",
};

type GtagFn = (...args: unknown[]) => void;

function gtagSafe(...args: unknown[]) {
  if (typeof window === "undefined") return;
  try {
    const w = window as Window & { gtag?: GtagFn; dataLayer?: unknown[] };
    if (typeof w.gtag === "function") {
      w.gtag(...args);
      return;
    }
    w.dataLayer = w.dataLayer || [];
    w.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
    w.gtag(...args);
  } catch {
    /* ignore */
  }
}

export function isPremiumFunnelSource(
  value: unknown,
): value is PremiumFunnelSource {
  return (
    typeof value === "string" &&
    (PREMIUM_FUNNEL_SOURCES as readonly string[]).includes(value)
  );
}

export function premiumFunnelLabel(source: string | null | undefined): string {
  if (!source) return "Unknown";
  if (isPremiumFunnelSource(source)) return PREMIUM_FUNNEL_SOURCE_LABEL[source];
  if (source.startsWith("/")) return source;
  return source;
}

/** Fire GA4 + (when signed in) the server funnel. Never throws. */
export function trackPremiumFunnel(
  event: PremiumFunnelClientEvent,
  source: PremiumFunnelSource,
  extra?: { months?: number; currency?: string },
) {
  if (typeof window === "undefined") return;
  const path = window.location.pathname.slice(0, 200);
  gtagSafe("event", "premium_funnel", {
    funnel_event: event,
    funnel_source: source,
    page_path: path,
    ...(extra?.months ? { months: extra.months } : {}),
    ...(extra?.currency ? { currency: extra.currency } : {}),
  });
  const token = localStorage.getItem("champs_token");
  if (!token) return;
  void premiumMentorApi
    .trackCheckout({
      event,
      source,
      path,
      months: extra?.months,
      currency: extra?.currency as "INR" | "USD" | undefined,
    })
    .catch(() => {});
}
