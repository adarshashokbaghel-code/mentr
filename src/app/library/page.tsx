import { LibraryStage } from "@/components/developer-pro/library/library-stage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Content library",
  description: "Walk the Loop library. Open a volume, turn the page, and read the guide inside the book.",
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
