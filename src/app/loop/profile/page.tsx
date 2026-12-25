import { LoopProfileView } from "@/components/developer-pro/profile/loop-profile-view";
import { LOOP_KEYWORDS } from "@/lib/developer-pro";
import { hubOpenGraph } from "@/lib/seo";
import type { Metadata } from "next";

const TITLE = "Loop profile — solved questions, streak, ranking";
const DESCRIPTION =
  "Track Loop DSA and aptitude solves, company progress, daily streak, and overall ranking.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [...LOOP_KEYWORDS],
  alternates: { canonical: "/loop/profile" },
  openGraph: hubOpenGraph(TITLE, DESCRIPTION, "/loop/profile"),
  robots: { index: false, follow: true },
};

export default function LoopProfilePage() {
  return <LoopProfileView />;
}