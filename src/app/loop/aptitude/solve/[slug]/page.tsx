import { LoopSolveGate } from "@/components/developer-pro/auth/loop-solve-gate";
import { AptitudeSolveWorkspace } from "@/components/developer-pro/aptitude/aptitude-solve-workspace";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/json-ld";
import {
  aptitudeBySlug,
  aptitudeEdutorialPath,
  aptitudeSlugs,
  aptitudeSolvePath,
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
  if (!question) return { title: "Aptitude solve not found" };
  const path = aptitudeSolvePath(slug);
  const title = `Solve ${question.title} — Loop aptitude`;
  const description = `Practice ${question.title} on Loop Aptitude Ground. ${question.blurb}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: hubOpenGraph(title, description, path),
    robots: { index: false, follow: true },
  };
}

export default async function AptitudeSolvePage({ params }: Props) {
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
          { name: "Solve", path: aptitudeSolvePath(slug) },
        ])}
      />
      <LoopSolveGate escapeTo={DEVELOPER_PRO_APTITUDE_PATH}>
        <main id="main-content" className="loop-ground font-loop text-type antialiased">
          <AptitudeSolveWorkspace question={question} />
        </main>
      </LoopSolveGate>
    </>
  );
}
