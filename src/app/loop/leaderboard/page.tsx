import { LoopLeaderboardView } from "@/components/developer-pro/profile/loop-leaderboard-view";
import { LOOP_KEYWORDS } from "@/lib/developer-pro";
import { hubOpenGraph } from "@/lib/seo";
import type { Metadata } from "next";

const TITLE = "Loop ranking — overall solved questions";
const DESCRIPTION = "See Loop solvers ranked by unique DSA and aptitude questions solved.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [...LOOP_KEYWORDS],
  alternates: { canonical: "/loop/leaderboard" },
  openGraph: hubOpenGraph(TITLE, DESCRIPTION, "/loop/leaderboard"),
};

export default function LoopLeaderboardPage() {
  return <LoopLeaderboardView />;
}
