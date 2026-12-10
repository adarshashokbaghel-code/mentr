import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/json-ld";
import { getCompiler } from "@/lib/compilers";
import { PYTHON_ERROR_GUIDES, pythonErrorPath } from "@/lib/compilers/python-errors";
import { absoluteUrl, hubOpenGraph, SITE_BRAND } from "@/lib/seo";
import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

const def = getCompiler("python");
const path = `${def.path}/errors`;

export const metadata: Metadata = {
  title: { absolute: `Python Error Guides — Fix EOFError, IndentationError & More | ${SITE_BRAND}` },
  description:
    "Beginner Python error guides with broken and fixed examples you can run in Mentr’s free online Python compiler — EOFError, IndentationError, NameError, and more.",
  alternates: { canonical: path },
  openGraph: hubOpenGraph(
    "Python error guides for beginners",
    "Fix common Python errors with runnable examples in the browser.",
    path,
  ),
  robots: { index: true, follow: true },
};

export default function PythonErrorsIndexPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: def.name, path: def.path },
            { name: "Error guides", path },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Python error guides",
            url: absoluteUrl(path),
            description: "Beginner guides for common Python errors with runnable examples.",
            hasPart: PYTHON_ERROR_GUIDES.map((g) => ({
              "@type": "TechArticle",
              name: g.title,
              url: absoluteUrl(pythonErrorPath(g.slug)),
            })),
          },
        ]}
      />
      <Navbar />
      <main className="bg-cream text-ink">
        <article className="mx-auto w-full max-w-[920px] px-4 pb-20 pt-12 sm:px-6">
          <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-coral">Python errors</p>
          <h1 className="mt-2 text-[30px] font-extrabold leading-[1.12] tracking-tight sm:text-[40px]">
            Fix common Python errors online
          </h1>
          <p className="mt-4 text-[17px] leading-relaxed text-muted">
            Each guide explains why the error happens, how to fix it, and links a broken + fixed example into the free Python compiler.
          </p>
          <ul className="mt-10 grid gap-3 sm:grid-cols-2">
            {PYTHON_ERROR_GUIDES.map((g) => (
              <li key={g.slug}>
                <Link
                  href={pythonErrorPath(g.slug)}
                  className="block h-full border border-hairline bg-white px-5 py-4 transition hover:border-ink"
                >
                  <p className="text-[15.5px] font-bold leading-snug">{g.name}</p>
                  <p className="mt-1 line-clamp-2 text-[13.5px] leading-snug text-muted">{g.summary}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-[#3d84c6]">
                    Read guide <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={def.path}
            className="mt-10 inline-flex items-center gap-2 bg-[#3d84c6] px-5 py-3 text-[15px] font-bold text-white transition hover:bg-[#2f6fad]"
          >
            Open the Python compiler <ArrowRight className="h-4 w-4" />
          </Link>
        </article>
      </main>
      <Footer />
    </>
  );
}
