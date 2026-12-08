import { DeveloperProLanding } from "@/components/developer-pro/developer-pro-landing";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/json-ld";
import {
  DEVELOPER_PRO,
  DEVELOPER_PRO_PATH,
  LOOP_BRAND,
  loopFaqJsonLd,
  loopHubItemListJsonLd,
  loopSoftwareJsonLd,
  loopWebPageJsonLd,
} from "@/lib/developer-pro";
import { hubOpenGraph } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: DEVELOPER_PRO.title },
  description: DEVELOPER_PRO.description,
  keywords: [...DEVELOPER_PRO.keywords],
  alternates: { canonical: DEVELOPER_PRO_PATH },
  openGraph: hubOpenGraph(DEVELOPER_PRO.title, DEVELOPER_PRO.description, DEVELOPER_PRO_PATH),
  twitter: {
    card: "summary_large_image",
    title: DEVELOPER_PRO.title,
    description: DEVELOPER_PRO.description,
  },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
};

export default function DeveloperProPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: LOOP_BRAND, path: DEVELOPER_PRO_PATH },
          ]),
          loopWebPageJsonLd(),
          loopSoftwareJsonLd(),
          loopFaqJsonLd(),
          loopHubItemListJsonLd(),
        ]}
      />
      <main id="main-content">
        <DeveloperProLanding />
      </main>
    </>
  );
}
