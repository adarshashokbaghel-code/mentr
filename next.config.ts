import type { NextConfig } from "next";
import path from "path";
import dotenv from "dotenv";
import { COMPILER_PATHS } from "./src/lib/compilers/paths";
import { RETIRED_BLOG_PATHS } from "./src/lib/retired-blog-paths";

dotenv.config({
  path: path.resolve(/* turbopackIgnore: true */ process.cwd(), ".env"),
});

const backendPort = process.env.BACKEND_PORT || "5000";

const nextConfig: NextConfig = {
  serverExternalPackages: ["mongoose", "onnxruntime-node"],
  // Keep large local assets out of the /api serverless file trace.
  outputFileTracingExcludes: {
    "/api/**": [
      "./public/ncert/**",
      "./public/models/**",
      "./public/ort/**",
      "./public/pyodide/**",
      "./videos/**",
      "./.cache/**",
      "./docs/**",
      "./scripts/**",
      "./eng.traineddata",
    ],
    "/api/[[...all]]": [
      "./public/pyodide/**",
      "./public/ncert/**",
      "./public/models/**",
      "./public/ort/**",
      "./videos/**",
      "./.cache/**",
      "./docs/**",
      "./scripts/**",
      "./eng.traineddata",
    ],
    "/api/teachers/public/**": [
      "./public/ncert/**",
      "./public/models/**",
      "./public/ort/**",
      "./videos/**",
      "./.cache/**",
    ],
  },
  transpilePackages: ["blockly", "worstcase", "three", "@react-three/fiber", "@react-three/drei", "camera-controls"],
  turbopack: {
    // Parent ~/package-lock.json was being picked as the workspace root,
    // breaking PostCSS/Tailwind resolution and hanging page loads.
    root: path.resolve(/* turbopackIgnore: true */ process.cwd()),
  },
  // Transformers.js / ORT Web — ignore Node-only bindings in the browser bundle.
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      sharp$: false,
      "onnxruntime-node$": false,
    };
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "api.dicebear.com",
      },
      {
        protocol: "https",
        hostname: "cdn.jsdelivr.net",
      },
      {
        protocol: "https",
        hostname: "mxozthpttmuyusnrmhog.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
    ],
  },
  async headers() {
    // AdSense crawler expects a plain static ads.txt at the site root.
    return [
      {
        source: "/ads.txt",
        headers: [
          { key: "Content-Type", value: "text/plain; charset=utf-8" },
          { key: "Cache-Control", value: "public, max-age=86400" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
      ...[
        "/favicon.ico",
        "/icon.png",
        "/icon.jpg",
        "/icon-48.png",
        "/icon-96.png",
        "/icon-192.png",
        "/logo.png",
        "/logo.jpg",
        "/logo-1200.png",
        "/apple-icon.png",
        "/apple-touch-icon.png",
        "/apple-touch-icon-precomposed.png",
      ].map((source) => ({
        source,
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Access-Control-Allow-Origin", value: "*" },
        ],
      })),
      {
        source: "/models/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
      {
        // Versioned path (/pyodide/v<version>/…), so contents never change.
        source: "/pyodide/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
        ],
      },
      {
        source: "/py-worker.js",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
          { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
        ],
      },
      {
        // Cross-origin isolation unlocks SharedArrayBuffer, so input() can pause and read from the console.
        source: "/learnpython/lms/compiler",
        headers: [
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
        ],
      },
      ...Object.values(COMPILER_PATHS).map((source) => ({
        source,
        headers: [
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
        ],
      })),
      {
        source: "/c/:path*",
        headers: [
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
        ],
      },
      {
        source: "/learnpython/lms/final",
        headers: [
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
        ],
      },
      {
        source: "/learnpython/lms/final/:path*",
        headers: [
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
        ],
      },
      {
        source: "/ort/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
  async rewrites() {
    // If public/logo.png is not in the deploy, the schema URL still returns the icon.
    // A real file in public/ wins over this rewrite.
    const logoFallback = [
      { source: "/logo.png", destination: "/icon.png" },
      { source: "/logo.jpg", destination: "/icon.png" },
      { source: "/logo-1200.png", destination: "/icon.png" },
    ];

    // Local dev: proxy /api to the standalone Express process (tsx watch).
    // Production (Vercel): /api is served by pages/api/[[...all]].ts.
    if (process.env.NODE_ENV !== "development") {
      return logoFallback;
    }

    return [
      ...logoFallback,
      {
        source: "/api/:path*",
        destination: `http://localhost:${backendPort}/api/:path*`,
      },
      {
        source: "/ws/:path*",
        destination: `http://localhost:${backendPort}/ws/:path*`,
      },
    ];
  },
  async redirects() {
    // Do NOT redirect www ↔ apex here. Vercel Domains already owns that
    // (primary host). App-level redirects fighting Vercel cause ERR_TOO_MANY_REDIRECTS.
    return [
      {
        source: "/learn",
        destination: "/learnpython",
        permanent: true,
      },
      {
        source: "/learn/start",
        destination: "/learnpython",
        permanent: true,
      },
      {
        source: "/learn/syllabus",
        destination: "/learnpython",
        permanent: true,
      },
      {
        source: "/learn/app/:path*",
        destination: "/learnpython",
        permanent: true,
      },
      {
        source: "/learn/:path*",
        destination: "/learnpython",
        permanent: true,
      },
      {
        source: "/snapandgrade",
        destination: "/",
        permanent: true,
      },
      {
        source: "/snapandgrade/:path*",
        destination: "/",
        permanent: true,
      },
      ...RETIRED_BLOG_PATHS.map((source) => ({
        source,
        destination: "/blog",
        permanent: true,
      })),
      {
        source: "/instant-connect",
        destination: "/search?tier=regular",
        permanent: true,
      },
      {
        source: "/blog/instant-connect-find-tutor-fast-parents",
        destination: "/search?tier=regular",
        permanent: true,
      },
      {
        source: "/find-tutor",
        destination: "/search?tier=regular",
        permanent: true,
      },
      {
        source: "/online-compiler/python-programming",
        destination: "/openpythoncompiler",
        permanent: true,
      },
      {
        source: "/online-compiler/python",
        destination: "/openpythoncompiler",
        permanent: true,
      },
      {
        source: "/free-python-compiler",
        destination: "/openpythoncompiler",
        permanent: true,
      },
      {
        source: "/python-compiler",
        destination: "/openpythoncompiler",
        permanent: true,
      },
      {
        source: "/online-python-compiler",
        destination: "/openpythoncompiler",
        permanent: true,
      },
      {
        source: "/mentr-developer-pro",
        destination: "/loop",
        permanent: true,
      },
      // Legacy /developer-pro app routes only — do NOT catch static files under
      // public/developer-pro/ (sheet-cards, aptitude art, asymptote.py, heroes).
      {
        source: "/developer-pro",
        destination: "/loop",
        permanent: true,
      },
      {
        source: "/developer-pro/sheet",
        destination: "/loop/sheet",
        permanent: true,
      },
      // Retired Loop surfaces → company sheet (only /loop, /sheet, /edutorial, /solve remain)
      {
        source: "/loop/oa",
        destination: "/loop/sheet",
        permanent: true,
      },
      {
        source: "/loop/oa/:path*",
        destination: "/loop/sheet",
        permanent: true,
      },
      {
        source: "/loop/blog",
        destination: "/loop/sheet",
        permanent: true,
      },
      {
        source: "/loop/blog/:path*",
        destination: "/loop/sheet",
        permanent: true,
      },
      {
        source: "/developer-pro/oa",
        destination: "/loop/sheet",
        permanent: true,
      },
      {
        source: "/developer-pro/oa/:path*",
        destination: "/loop/sheet",
        permanent: true,
      },
      {
        source: "/developer-pro/blog",
        destination: "/loop/sheet",
        permanent: true,
      },
      {
        source: "/developer-pro/blog/:path*",
        destination: "/loop/sheet",
        permanent: true,
      },
      {
        source: "/developer-pro/solve/:path*",
        destination: "/loop/solve/:path*",
        permanent: true,
      },
      {
        source: "/developer-pro/edutorial/:path*",
        destination: "/loop/edutorial/:path*",
        permanent: true,
      },
      {
        source: "/developer-pro/aptitude",
        destination: "/loop/aptitude",
        permanent: true,
      },
      {
        source: "/developer-pro/aptitude/:path*",
        destination: "/loop/aptitude/:path*",
        permanent: true,
      },
      {
        source: "/become-a-mentor-bengaluru",
        destination: "/for-faculty",
        permanent: true,
      },
      {
        source: "/parents/bengaluru",
        destination: "/parents",
        permanent: true,
      },
      {
        source: "/blog/who-created-mentr-adarsh-singh",
        destination: "/about",
        permanent: true,
      },
      {
        source: "/blog/find-online-tutors-verified-free",
        destination: "/find-verified-online-tutors",
        permanent: true,
      },
      {
        source: "/blog/find-mentors-near-me-online",
        destination: "/find-mentors-near-me",
        permanent: true,
      },
      {
        source: "/blog/online-tutor-jobs-from-home",
        destination: "/online-tutor-jobs",
        permanent: true,
      },
      {
        source: "/blog/find-maths-tutor-online-verified",
        destination: "/blog/find-a-maths-tutor-online",
        permanent: true,
      },
      {
        source: "/mentrpremium",
        destination: "/pricing",
        permanent: true,
      },
      // Parent-friendly short subject URLs → canonical hub paths
      {
        source: "/tutors/:city/maths",
        destination: "/tutors/:city/mathematics-tutors",
        permanent: true,
      },
      {
        source: "/tutors/:city/math",
        destination: "/tutors/:city/mathematics-tutors",
        permanent: true,
      },
      {
        source: "/tutors/:city/physics",
        destination: "/tutors/:city/physics-tutors",
        permanent: true,
      },
      {
        source: "/tutors/:city/chemistry",
        destination: "/tutors/:city/chemistry-tutors",
        permanent: true,
      },
      {
        source: "/tutors/:city/english",
        destination: "/tutors/:city/english-tutors",
        permanent: true,
      },
      {
        source: "/tutors/:city/coding",
        destination: "/tutors/:city/coding-tutors",
        permanent: true,
      },
      {
        source: "/tutors/:city/biology",
        destination: "/tutors/:city/biology-tutors",
        permanent: true,
      },
      // Legacy WordPress sitemaps (2021) → current Next.js sitemap index
      {
        source: "/sitemap_:segment(\\d+)_:segment2(\\d+).xml",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        source: "/sitemapa_:segment(\\d+)_:segment2(\\d+).xml",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        source: "/wp-sitemap.xml",
        destination: "/sitemap.xml",
        permanent: true,
      },
      // Retired incomplete classroom generators → tools hub
      {
        source: "/tools/worksheet-generator",
        destination: "/tools",
        permanent: true,
      },
      {
        source: "/tools/question-paper-generator",
        destination: "/tools",
        permanent: true,
      },
      {
        source: "/tools/answer-key-generator",
        destination: "/tools",
        permanent: true,
      },
      {
        source: "/tools/lesson-plan-generator",
        destination: "/tools",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
