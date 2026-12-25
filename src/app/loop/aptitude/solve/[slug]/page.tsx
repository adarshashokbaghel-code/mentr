import { LoopSolveGate } from "@/components/developer-pro/auth/loop-solve-gate";
import { AptitudeSolveWorkspace } from "@/components/developer-pro/aptitude/aptitude-solve-workspace";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/json-ld";
import {
  DEVELOPER_PRO_APTITUDE_PATH,
  aptitudeCategoryById,
  aptitudeCompanyPackById,
  aptitudeListPath,
  aptitudeSolvePath,
  type AptitudeDeskQuery,
} from "@/lib/developer-pro/aptitude";
import { aptitudeBankBySlug, aptitudeNeighbors } from "@/lib/developer-pro/aptitude-bank";
import { hubOpenGraph } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Search = {
  cat?: string | string[];
  company?: string | string[];
  tag?: string | string[];
  diff?: string | string[];
};

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Search>;
};

export const dynamicParams = true;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parseNav(search: Search): AptitudeDeskQuery {
  const catRaw = first(search.cat);
  const companyRaw = first(search.company);
  const company =
    (companyRaw && aptitudeCompanyPackById(companyRaw) ? companyRaw : undefined) ??
    (catRaw && aptitudeCompanyPackById(catRaw) ? catRaw : undefined);
  const cat =
    catRaw && aptitudeCategoryById(catRaw) && catRaw !== "company-apt" ? catRaw : undefined;
  const tag = first(search.tag)?.trim() || undefined;
  const diffRaw = first(search.diff);
  const diff = diffRaw === "Easy" || diffRaw === "Medium" || diffRaw === "Hard" ? diffRaw : undefined;
  return { cat, company, tag, diff };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const question = aptitudeBankBySlug(slug);
  if (!question) return { title: "Aptitude solve not found" };
  const path = aptitudeSolvePath(slug);
  const title = `Solve ${question.title} — Loop aptitude`;
  return {
    title: { absolute: title },
    description: question.blurb,
    alternates: { canonical: path },
    openGraph: hubOpenGraph(title, question.blurb, path),
    robots: { index: false, follow: true },
  };
}

export default async function AptitudeSolvePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const question = aptitudeBankBySlug(slug);
  if (!question) notFound();
  const nav = parseNav(await searchParams);
  const neighbors = aptitudeNeighbors(slug, {
    folder: nav.cat ?? "all",
    company: nav.company,
    tag: nav.tag,
    difficulty: nav.diff,
  });

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Loop", path: "/loop" },
          { name: "Aptitude", path: DEVELOPER_PRO_APTITUDE_PATH },
          { name: question.title, path: aptitudeSolvePath(slug) },
        ])}
      />
      <LoopSolveGate escapeTo={aptitudeListPath(nav)}>
        <main id="main-content" className="loop-ground font-loop text-type antialiased">
          <AptitudeSolveWorkspace
            question={question}
            prevSlug={neighbors.prevSlug}
            nextSlug={neighbors.nextSlug}
            index={neighbors.index}
            total={neighbors.total}
            nav={nav}
          />
        </main>
      </LoopSolveGate>
    </>
  );
}
