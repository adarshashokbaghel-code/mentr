import { AptitudeView } from "@/components/developer-pro/aptitude/aptitude-view";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/json-ld";
import {
  DEVELOPER_PRO,
  DEVELOPER_PRO_APTITUDE_PATH,
  DEVELOPER_PRO_PATH,
} from "@/lib/developer-pro";
import { hubOpenGraph } from "@/lib/seo";
import type { Metadata } from "next";

const TITLE = "Aptitude Ground — math, logical & verbal practice | Loop by Mentr";
const DESCRIPTION =
  "Non-coding company OA practice: mathematical ability, logical reasoning, and verbal aptitude — campus or off-campus. Listing ground now — MCQ solve and edutorial next.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: DEVELOPER_PRO_APTITUDE_PATH },
  openGraph: hubOpenGraph(TITLE, DESCRIPTION, DEVELOPER_PRO_APTITUDE_PATH),
  robots: { index: true, follow: true },
};

export default async function DeveloperProAptitudePage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>;
}) {
  const params = await searchParams;
  const initialCategoryId = params.cat ?? "all";

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: DEVELOPER_PRO.name, path: DEVELOPER_PRO_PATH },
          { name: "Aptitude Ground", path: DEVELOPER_PRO_APTITUDE_PATH },
        ])}
      />
      <main id="main-content" className="h-dvh overflow-hidden font-loop text-type antialiased">
        <AptitudeView initialCategoryId={initialCategoryId} />
      </main>
    </>
  );
}
