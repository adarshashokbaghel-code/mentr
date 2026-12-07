import { AptitudeEdutorialView } from "@/components/developer-pro/aptitude/aptitude-edutorial-view";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/json-ld";
import {
  aptitudeBySlug,
  aptitudeEdutorialPath,
  aptitudeSlugs,
  DEVELOPER_PRO_APTITUDE_PATH,
} from "@/lib/developer-pro";
import { hubOpenGraph } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return aptitudeSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const question = aptitudeBySlug(slug);
  if (!question) return { title: "Aptitude edutorial not found" };
  const path = aptitudeEdutorialPath(slug);
  const title = `${question.title} — Loop aptitude edutorial`;
  const description = `Walkthrough for ${question.title}. ${question.blurb}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: hubOpenGraph(title, description, path),
    robots: { index: true, follow: true },
  };
}

/** Public — no auth gate (matches DSA edutorial). */
export default async function AptitudeEdutorialPage({ params }: Props) {
  const { slug } = await params;
  const question = aptitudeBySlug(slug);
  if (!question) notFound();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Loop", path: "/loop" },
          { name: "Aptitude", path: DEVELOPER_PRO_APTITUDE_PATH },
          { name: question.title, path: aptitudeEdutorialPath(slug) },
        ])}
      />
      <main id="main-content" className="loop-ground font-loop text-type antialiased">
        <AptitudeEdutorialView question={question} />
      </main>
    </>
  );
}
