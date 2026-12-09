import { EdutorialView } from "@/components/developer-pro/edutorial/edutorial-view";
import { loopPage } from "@/components/developer-pro/loop-ui";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/json-ld";
import {
  editorialBreadcrumb,
  editorialBySlug,
  editorialSlugs,
  edutorialPath,
} from "@/lib/developer-pro/editorials";
import { absoluteUrl, hubOpenGraph } from "@/lib/seo";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return editorialSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const problem = editorialBySlug(slug);
  if (!problem) return { title: "Editorial not found" };
  const path = edutorialPath(slug);
  const title = `${problem.title} — ${problem.company} OA editorial | Loop`;
  return {
    title: { absolute: title },
    description: problem.description,
    alternates: { canonical: path },
    openGraph: hubOpenGraph(title, problem.description, path),
    robots: { index: true, follow: true },
  };
}

export default async function EdutorialPage({ params }: Props) {
  const { slug } = await params;
  const problem = editorialBySlug(slug);
  if (!problem) notFound();

  const path = edutorialPath(slug);
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: problem.title,
    description: problem.description,
    url: absoluteUrl(path),
    author: { "@type": "Organization", name: "Loop by Mentr" },
    about: {
      "@type": "Thing",
      name: `${problem.company} ${problem.role} online assessment`,
    },
    keywords: [problem.company, ...problem.tags, problem.pattern].join(", "),
    educationalLevel: problem.difficulty,
  };

  return (
    <>
      <JsonLd data={[breadcrumbJsonLd(editorialBreadcrumb(problem)), articleLd]} />
      <main id="main-content" className={cn(loopPage, "edutorial-shell")}>
        <div className="border-t border-rule/80 pt-[calc(6.25rem+env(safe-area-inset-top))] sm:pt-[calc(7.25rem+env(safe-area-inset-top))] min-[1025px]:pt-[calc(7.25rem+env(safe-area-inset-top))]">
          <EdutorialView problem={problem} />
        </div>
      </main>
    </>
  );
}
