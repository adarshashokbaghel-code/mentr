import { AptitudeSkeleton } from "@/components/developer-pro/aptitude/aptitude-skeleton";
import { AptitudeView } from "@/components/developer-pro/aptitude/aptitude-view";
import { loopPage } from "@/components/developer-pro/loop-ui";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/json-ld";
import {
  DEVELOPER_PRO_APTITUDE_PATH,
  DEVELOPER_PRO_PATH,
  LOOP_BRAND,
  LOOP_KEYWORDS,
} from "@/lib/developer-pro";
import { hubOpenGraph } from "@/lib/seo";
import type { Metadata } from "next";
import { Suspense } from "react";

const TITLE = "Aptitude Ground — Loop by Mentr";
const DESCRIPTION =
  "Practice company OA aptitude on Loop — math, logical reasoning, verbal, and company packs. Filter by company, topic, and difficulty, then solve on the inner ground.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [...LOOP_KEYWORDS],
  alternates: { canonical: DEVELOPER_PRO_APTITUDE_PATH },
  openGraph: hubOpenGraph(TITLE, DESCRIPTION, DEVELOPER_PRO_APTITUDE_PATH),
  robots: { index: true, follow: true },
};

type Props = { searchParams: Promise<{ cat?: string | string[] }> };

export default async function AptitudePage({ searchParams }: Props) {
  const raw = (await searchParams).cat;
  const cat = Array.isArray(raw) ? raw[0] : raw;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: LOOP_BRAND, path: DEVELOPER_PRO_PATH },
          { name: "Aptitude Ground", path: DEVELOPER_PRO_APTITUDE_PATH },
        ])}
      />
      <main id="main-content" className={loopPage}>
        <Suspense fallback={<AptitudeSkeleton />}>
          <AptitudeView initialCategoryId={cat ?? "all"} />
        </Suspense>
      </main>
    </>
  );
}
