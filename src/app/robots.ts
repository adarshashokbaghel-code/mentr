import { absoluteUrl } from "@/lib/seo";
import type { MetadataRoute } from "next";

/**
 * App routes that must not be indexed (auth, dashboards, gated flows).
 * Use `/parent/` (trailing slash) — `/parent` also matches the public `/parents` page.
 */
const PRIVATE_PATHS = [
  "/api/",
  "/dashboard",
  "/profiling",
  "/parent/",
  "/faculty",
  "/board",
  "/admin/",
  "/login",
  "/tmp-wa-preview",
  "/learnpython/lms",
  "/parentslist",
  "/looking/",
];

/** Answer engines and AI crawlers may read public pages. Private app routes stay closed. */
const ANSWER_ENGINE_BOTS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Amazonbot",
  "DuckAssistBot",
  "YouBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: [
          "Mediapartners-Google",
          "AdsBot-Google",
          "AdsBot-Google-Mobile",
        ],
        allow: "/",
        disallow: PRIVATE_PATHS,
      },
      {
        // Search favicon crawl: Googlebot reads the homepage, Googlebot-Image fetches the file.
        userAgent: ["Googlebot", "Googlebot-Image"],
        allow: [
          "/",
          "/favicon.ico",
          "/icon-192.png",
          "/icon.png",
          "/logo.png",
          "/apple-icon.png",
        ],
        disallow: PRIVATE_PATHS,
      },
      {
        userAgent: ANSWER_ENGINE_BOTS,
        allow: [
          "/",
          "/llms.txt",
          "/blog",
          "/ads.txt",
          "/learnpython",
          "/loop",
          "/openpythoncompiler",
        ],
        disallow: PRIVATE_PATHS,
      },
      {
        userAgent: "*",
        allow: [
          "/",
          "/ads.txt",
          "/llms.txt",
          "/favicon.ico",
          "/logo.png",
          "/logo.jpg",
          "/logo-1200.png",
          "/icon.png",
          "/icon-48.png",
          "/icon-96.png",
          "/icon-192.png",
          "/apple-touch-icon.png",
          "/apple-icon.png",
        ],
        disallow: PRIVATE_PATHS,
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
