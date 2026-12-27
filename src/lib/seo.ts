/**
 * Central SEO configuration — canonical production URL is always mentr.in (no www).
 * Feeds metadataBase, canonicals, the sitemap and robots.txt.
 */
import type { Metadata } from "next";

/** Hardcoded apex domain — AdSense and SEO require mentr.in, not www. */
export const SITE_URL = "https://mentr.in";

export const SITE_NAME = "Mentr";

/** Full consumer-facing brand — use in titles, metadata, and lockups. */
export const SITE_BRAND = "Mentr by Paprly";

export const PARENT_COMPANY_NAME = "Paprly";
export const PARENT_COMPANY_URL = "https://www.paprly.in";

export const LINKEDIN_URL =
  "https://www.linkedin.com/company/mentrbypaprly/";

/** Primary launch hub — local SEO pages still target this city. */
export const LAUNCH_HUB_CITY = "Bengaluru";

export const SITE_TAGLINE =
  "Find verified tutors and mentors near you or online";

export const SITE_DESCRIPTION =
  "Find verified tutors and mentors on Mentr. Parents search, book a demo, or post a need for free. Tutors list free. Premium is ₹199/month to see who asked and reply. Learn Python and Loop are free.";

/** One sentence for landing subcopy. */
export const GLOBAL_REACH_LINE =
  "Search verified tutors by subject or post what you need. Parents never pay. Tutors list free.";

export const SITE_KEYWORDS = [
  "Mentr by Paprly",
  "Paprly Mentr",
  "Paprly tutors",
  "mentr login",
  "find a mentor online in india",
  "best free platform to find mentors",
  "best free platform to find tutors",
  "parents never pay tutoring platform",
  "free tutor finder",
  "history tutors bangalore",
  "maths tutors bengaluru",
  `tutors in ${LAUNCH_HUB_CITY}`,
  "home tutors Bangalore",
  "online tutors India",
  "private tuition",
  "maths tutor near me",
  "physics tutor online",
  "free mentor finder",
  "UrbanPro free alternative",
  "TeacherOn alternative",
  "tuition teacher",
  "mentor for students free",
  "find online tutors",
  "find tutors online",
  "find online tutors verified",
  "find mentors near me",
  "online tutor jobs",
  "Paprly",
  "Mentr Premium ₹199",
  "tutor finder India",
  "verified tutors Bengaluru",
];

/**
 * Publisher identity for About / Contact / legal footers (AdSense transparency).
 * Use the same postal city you enter in your AdSense payment profile.
 */
export const PUBLISHER_LEGAL_NAME = "Paprly";
export const PUBLISHER_PRODUCT_NAME = "Mentr";
export const PUBLISHER_LOCATION = "Bengaluru, Karnataka, India";
export const PUBLISHER_SUPPORT_EMAIL = "hello@mentr.in";
export const PUBLISHER_SAFETY_EMAIL = PUBLISHER_SUPPORT_EMAIL;
export const PUBLISHER_AUDIENCE =
  "Parents, guardians, adult students, and tutors/mentors (18+). Learning products such as Learn Python are for adult accounts; under-13 use should be parent-supervised.";

/** JSON-LD snippet for schema.org parentOrganization. */
export const PARENT_ORG_JSON_LD = {
  "@type": "Organization" as const,
  name: PARENT_COMPANY_NAME,
  url: PARENT_COMPANY_URL,
};

export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Square wordmark for Organization schema (knowledge panel).
 * `/icon.png` is the same artwork and is what production already serves.
 * `/logo.png` is rewritten to it when the dedicated file is not deployed.
 */
export const SITE_LOGO_PATH = "/logo.png";
export const SITE_LOGO_URL = `${SITE_URL}/logo.png`;
export const SITE_LOGO_WIDTH = 512;
export const SITE_LOGO_HEIGHT = 512;

export const ORGANIZATION_LOGO_JSON_LD = {
  "@type": "ImageObject" as const,
  url: SITE_LOGO_URL,
  contentUrl: SITE_LOGO_URL,
  width: SITE_LOGO_WIDTH,
  height: SITE_LOGO_HEIGHT,
  caption: SITE_BRAND,
};

/** Shared Open Graph fields for programmatic hub pages. */
export function hubOpenGraph(
  title: string,
  description: string,
  path: string,
): Metadata["openGraph"] {
  return {
    title,
    description,
    url: absoluteUrl(path),
    type: "website",
    siteName: SITE_BRAND,
  };
}

/** @deprecated Import from @/components/seo/google-verification */
export {
  ADSENSE_CLIENT_ID,
  ADSENSE_PUBLISHER_ID,
  GOOGLE_SITE_VERIFICATION,
} from "@/components/seo/google-verification";

export { ADSENSE_ENABLED, GA_MEASUREMENT_ID } from "@/lib/site-scripts";
