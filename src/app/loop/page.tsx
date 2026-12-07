import { DeveloperProLanding } from "@/components/developer-pro/developer-pro-landing";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/json-ld";
import { DEVELOPER_PRO, DEVELOPER_PRO_PATH } from "@/lib/developer-pro";
import { absoluteUrl, hubOpenGraph, SITE_BRAND } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: DEVELOPER_PRO.title },
  description: DEVELOPER_PRO.description,
  keywords: [...DEVELOPER_PRO.keywords],
  alternates: { canonical: DEVELOPER_PRO_PATH },
  openGraph: hubOpenGraph(DEVELOPER_PRO.title, DEVELOPER_PRO.description, DEVELOPER_PRO_PATH),
  robots: { index: true, follow: true },
};

export default function DeveloperProPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: DEVELOPER_PRO.name, path: DEVELOPER_PRO_PATH },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: DEVELOPER_PRO.name,
            description: DEVELOPER_PRO.description,
            url: absoluteUrl(DEVELOPER_PRO_PATH),
            isPartOf: { "@type": "WebSite", name: SITE_BRAND, url: absoluteUrl("/") },
          },
        ]}
      />
      <main id="main-content">
        <DeveloperProLanding />
      </main>
    </>
  );
}