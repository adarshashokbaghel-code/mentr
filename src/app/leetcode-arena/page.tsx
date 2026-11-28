import { ArenaShell } from "@/components/leetcode-arena/arena-shell";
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
  title: "Arena room — LeetCode live | Mentr",
  description: "Create or join a LeetCode Arena room with video and screen share.",
  robots: { index: false, follow: false },
};

export default function LeetcodeArenaPage() {
  return (
    <div className={`${syne.variable} ${dmSans.variable} font-[family-name:var(--font-arena-body)]`}>
      <ArenaShell />
    </div>
  );
}
