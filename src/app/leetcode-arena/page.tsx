import { ArenaShell } from "@/components/leetcode-arena/arena-shell";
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
  title: "Doom Arena room — live | Mentr",
  description: "Create or join a Doom Arena room with video and screen share.",
  robots: { index: false, follow: false },
};

export default function LeetcodeArenaPage() {
  return (
    <div className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <ArenaShell />
    </div>
  );
}
