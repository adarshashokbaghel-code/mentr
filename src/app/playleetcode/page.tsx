import { PlayLeetcodeLanding } from "@/components/leetcode-arena/play-landing";
import { JsonLd } from "@/components/seo/json-ld";
import type { Metadata } from "next";
import { Space_Grotesk, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-arena-display",
  weight: ["500", "600", "700"],
});

const body = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-arena-body",
  weight: ["400", "500", "600", "700"],
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-arena-mono",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Doom Arena — Live LeetCode grind | Mentr",
  description:
    "Latveria-green pair rooms: join with a code, countdown, generate a LeetCode problem, share screens, solve live.",
  alternates: { canonical: "/playleetcode" },
  openGraph: {
    title: "Doom Arena | Mentr",
    description: "HackerRank grit. Live cams. One problem. No mercy.",
    url: "/playleetcode",
  },
};

export default function PlayLeetcodePage() {
  return (
    <div className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Mentr Doom Arena",
          applicationCategory: "EducationalApplication",
          offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
          description:
            "Live video rooms where friends share a random LeetCode problem and solve it together with screen share.",
          url: "https://mentr.in/playleetcode",
        }}
      />
      <PlayLeetcodeLanding />
    </div>
  );
}
