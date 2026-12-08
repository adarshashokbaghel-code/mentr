import { SheetSkeleton } from "@/components/developer-pro/sheet/sheet-skeleton";
import { SheetView } from "@/components/developer-pro/sheet/sheet-view";
import { loopPage } from "@/components/developer-pro/loop-ui";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/json-ld";
import {
  DEVELOPER_PRO,
  DEVELOPER_PRO_PATH,
  DEVELOPER_PRO_SHEET_PATH,
  SHEET_COMPANIES,
  SHEET_PROBLEMS,
} from "@/lib/developer-pro";
import { hubOpenGraph } from "@/lib/seo";
import type { Metadata } from "next";
import { Suspense } from "react";

const TITLE = "Company-specific DSA preparation — Loop by Mentr";
const DESCRIPTION =
  "Company packs with interview focus, difficulty bands, and a filtered problem sheet. Start with Google Two Sum in the Loop theme.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: DEVELOPER_PRO_SHEET_PATH },
  openGraph: hubOpenGraph(TITLE, DESCRIPTION, DEVELOPER_PRO_SHEET_PATH),
  robots: { index: true, follow: true },
};

export default function DeveloperProSheetPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: DEVELOPER_PRO.name, path: DEVELOPER_PRO_PATH },
          { name: "DSA sheet", path: DEVELOPER_PRO_SHEET_PATH },
        ])}
      />
      <main id="main-content" className={loopPage}>
        <Suspense fallback={<SheetSkeleton />}>
          <SheetView problems={SHEET_PROBLEMS} companies={SHEET_COMPANIES} />
        </Suspense>
      </main>
    </>
  );
}
