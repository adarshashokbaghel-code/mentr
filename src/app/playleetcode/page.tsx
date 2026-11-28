import { PlayLeetcodeLanding } from "@/components/leetcode-arena/play-landing";
import { JsonLd } from "@/components/seo/json-ld";
import type { Metadata } from "next";
import { Syne, DM_Sans } from "next/font/google";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-arena-display",
  weight: ["600", "700", "800"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-arena-body",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "LeetCode Arena — Pair grind with live video | Mentr",
  description:
    "Create a shareable room, join with a 6-character code, get a random LeetCode problem, and solve together over video and screen share.",
  alternates: { canonical: "/playleetcode" },
  openGraph: {
    title: "LeetCode Arena | Mentr",
    description: "Meet-style rooms for grinding LeetCode together.",
    url: "/playleetcode",
  },
};

export default function PlayLeetcodePage() {
  return (
    <div className={`${syne.variable} ${dmSans.variable} font-[family-name:var(--font-arena-body)]`}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Mentr LeetCode Arena",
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
