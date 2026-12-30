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

const SOURCE_SET = new Set<string>(PREMIUM_FUNNEL_SOURCES);

/** Keep known funnel ids; allow old pathname sources so historical rows still group. */
export function sanitizePremiumFunnelSource(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const value = raw.trim().slice(0, 200);
  if (!value) return undefined;
  if (SOURCE_SET.has(value)) return value;
  if (value === "webhook") return "webhook";
  if (/^\/[A-Za-z0-9/_-]{0,198}$/.test(value)) return value;
  return "unknown";
}

export function sanitizePremiumFunnelPath(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const value = raw.trim().slice(0, 200);
  if (!value.startsWith("/")) return undefined;
  return value;
}

export function premiumFunnelLabel(source: string | null | undefined): string {
  if (!source) return "Unknown";
  if (SOURCE_SET.has(source)) {
    return PREMIUM_FUNNEL_SOURCE_LABEL[source as PremiumFunnelSource];
  }
  if (source === "webhook") return "Payment webhook";
  if (source.startsWith("/")) return `Earlier tracking · ${source}`;
  return source;
}

export const CLIENT_FUNNEL_EVENTS = [
  "offer_shown",
  "offer_dismissed",
  "offer_upgrade",
  "opened",
  "dismissed",
] as const;
