import { PythonErrorGuideArticle } from "@/components/compilers/python-error-guide";
import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";
import { JsonLd, breadcrumbJsonLd, faqJsonLd } from "@/components/seo/json-ld";
import { getCompiler } from "@/lib/compilers";
import {
  PYTHON_ERROR_GUIDES,
  getPythonErrorGuide,
  pythonErrorPath,
} from "@/lib/compilers/python-errors";
import { absoluteUrl, hubOpenGraph, SITE_BRAND } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

const def = getCompiler("python");

export function generateStaticParams() {
  return PYTHON_ERROR_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getPythonErrorGuide(slug);
  if (!guide) return {};
  const path = pythonErrorPath(guide.slug);
  return {
    title: { absolute: `${guide.title} | ${SITE_BRAND}` },
    description: guide.description,
    keywords: [guide.keyword, guide.name, "python error", "online python compiler", ...def.seo.secondaryKeywords.slice(0, 4)],
    alternates: { canonical: path },
    openGraph: hubOpenGraph(guide.title, guide.description, path),
    twitter: { card: "summary_large_image", title: guide.title, description: guide.description },
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  };
}

export default async function PythonErrorGuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = getPythonErrorGuide(slug);
  if (!guide) notFound();

  const related = PYTHON_ERROR_GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 4);
  const path = pythonErrorPath(guide.slug);

  const jsonLd = [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: def.name, path: def.path },
      { name: guide.name, path },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: guide.title,
      description: guide.description,
      url: absoluteUrl(path),
      mainEntityOfPage: absoluteUrl(path),
      about: guide.name,
      keywords: guide.keyword,
      author: { "@type": "Organization", name: SITE_BRAND, url: absoluteUrl("/") },
      isPartOf: { "@type": "WebApplication", name: def.name, url: absoluteUrl(def.path) },
    },
    faqJsonLd([
      { question: `What is a Python ${guide.name}?`, answer: guide.summary },
      { question: `How do I fix ${guide.name}?`, answer: guide.fixes.join(" ") },
    ]),
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <Navbar />
      <main className="bg-cream text-ink">
        <PythonErrorGuideArticle guide={guide} related={related} />
      </main>
      <Footer />
    </>
  );
}
