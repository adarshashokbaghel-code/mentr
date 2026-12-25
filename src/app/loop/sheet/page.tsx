import { SheetSkeleton } from "@/components/developer-pro/sheet/sheet-skeleton";
import { SheetView } from "@/components/developer-pro/sheet/sheet-view";
import { loopPage } from "@/components/developer-pro/loop-ui";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/json-ld";
import {
  DEVELOPER_PRO_PATH,
  DEVELOPER_PRO_SHEET_PATH,
  LOOP_BRAND,
  LOOP_KEYWORDS,
  SHEET_COMPANIES,
  SHEET_PROBLEMS,
  loopSheetCollectionJsonLd,
} from "@/lib/developer-pro";
import { hubOpenGraph } from "@/lib/seo";
import type { Metadata } from "next";
import { Suspense } from "react";

const TITLE = "Free company DSA / OA sheet — Loop by Mentr";
const DESCRIPTION =
  "Company-specific DSA and OA practice packs on Loop — 700 tagged problems including 200 hard OA patterns, edutorials, and timed Python rounds. Free for campus and off-campus hiring.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [...LOOP_KEYWORDS],
  alternates: { canonical: DEVELOPER_PRO_SHEET_PATH },
  openGraph: hubOpenGraph(TITLE, DESCRIPTION, DEVELOPER_PRO_SHEET_PATH),
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
};

export default function DeveloperProSheetPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: LOOP_BRAND, path: DEVELOPER_PRO_PATH },
            { name: "DSA sheet", path: DEVELOPER_PRO_SHEET_PATH },
          ]),
          loopSheetCollectionJsonLd(),
        ]}
      />
      <main id="main-content" className={loopPage}>
        <Suspense fallback={<SheetSkeleton />}>
          <SheetView problems={SHEET_PROBLEMS} companies={SHEET_COMPANIES} />
        </Suspense>
      </main>
    </>
  );
}
