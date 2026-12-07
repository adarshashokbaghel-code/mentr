/**
 * Where third-party ads / AdSense script may load.
 *
 * Keep ads and analytics off auth/dashboard surfaces.
 */

const NO_ADS_PREFIXES = [
  "/dashboard",
  "/profiling",
  "/parent/",
  "/faculty",
  "/board",
  "/login",
  "/admin",
  "/admintestingistrueonlyman134hsydsudy4",
  "/tmp-wa-preview",
  "/api/",
] as const;

const NO_ANALYTICS_PREFIXES = [
  "/admin",
  "/admintestingistrueonlyman134hsydsudy4",
  "/tmp-wa-preview",
  "/api/",
] as const;

/**
 * GA4 runs on account + checkout pages too (signup → payment funnel),
 * but never on admin surfaces.
 */
export function isAnalyticsBlockedPath(
  pathname: string | null | undefined,
): boolean {
  if (!pathname) return true;
  return NO_ANALYTICS_PREFIXES.some((prefix) => {
    if (prefix.endsWith("/")) {
      return pathname === prefix.slice(0, -1) || pathname.startsWith(prefix);
    }
    return pathname === prefix || pathname.startsWith(`${prefix}/`);
  });
}

/** True when AdSense / advertising tags must not run. */
export function isAdSenseBlockedPath(pathname: string | null | undefined): boolean {
  if (!pathname) return true;
  if (pathname === "/parent") return true;
  return NO_ADS_PREFIXES.some((prefix) => {
    if (prefix.endsWith("/")) {
      return pathname === prefix.slice(0, -1) || pathname.startsWith(prefix);
    }
    return pathname === prefix || pathname.startsWith(`${prefix}/`);
  });
}
