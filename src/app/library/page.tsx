import { LibraryStage } from "@/components/developer-pro/library/library-stage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Content library",
  description: "Walk the screening room. Click a cassette, sit down, and watch the film on the screen.",
  alternates: { canonical: "/library" },
  robots: { index: true, follow: true },
};

export default function LibraryPage() {
  return (
    <main id="main-content">
      <LibraryStage />
    </main>
  );
}
