import { LoopSolveGate } from "@/components/developer-pro/auth/loop-solve-gate";
import { SolveWorkspace } from "@/components/developer-pro/solve/solve-workspace";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/json-ld";
import { sheetProblemPath } from "@/lib/developer-pro";
import {
  editorialBySlug,
  editorialSlugs,
  edutorialPath,
  solvePath,
} from "@/lib/developer-pro/editorials";
import { hubOpenGraph } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return editorialSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const problem = editorialBySlug(slug);
  if (!problem) return { title: "Solve not found" };
  const path = solvePath(slug);
  const title = `Solve ${problem.title} — Loop editor`;
  const description = `Practice ${problem.title} in the Loop JS/Python editor with browser test cases. ${problem.description}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: hubOpenGraph(title, description, path),
    robots: { index: false, follow: true },
  };
}

export default async function SolvePage({ params }: Props) {
  const { slug } = await params;
  const problem = editorialBySlug(slug);
  if (!problem) notFound();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Loop", path: "/loop" },
          { name: problem.title, path: edutorialPath(slug) },
          { name: "Solve", path: solvePath(slug) },
        ])}
      />
      <LoopSolveGate
        escapeTo={sheetProblemPath({
          companyId: problem.companyId,
          slug: problem.slug,
        })}
      >
        <main id="main-content" className="loop-ground font-loop text-type antialiased">
          <SolveWorkspace problem={problem} />
        </main>
      </LoopSolveGate>
    </>
  );
}
