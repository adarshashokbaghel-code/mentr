import {
  ArticleBreadcrumb,
  ArticleCta,
  ArticleFaqSection,
  ArticleProse,
  sectionHeadingId,
} from "@/components/blog/article-prose";
import { MarketplaceArticleCta } from "@/components/blog/marketplace-article-cta";
import { BlogPostCard } from "@/components/blog/blog-post-card";
import { BlogShell } from "@/components/blog/blog-shell";
import { hardShadowSm } from "@/components/landing/lp/shared";
import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";
import { cn } from "@/lib/utils";
import { getArticleContent } from "@/lib/blog-content";
import { compilerForHref, compilerKeywords } from "@/lib/compilers";
import { formatBlogDate } from "@/lib/blog-utils";
import {
  BLOG_POSTS,
  getBlogPost,
  getPillar,
  postsByPillar,
} from "@/lib/blog-posts";
import { absoluteUrl, SITE_LOGO_URL, SITE_NAME } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

function isLoopBlogPost(post: { slug: string; ctaHref: string }) {
  return (
    post.ctaHref.startsWith("/loop") ||
    post.slug.includes("loop") ||
    post.slug.includes("company-oa") ||
    post.slug.includes("oa-")
  );
}

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};

  const content = getArticleContent(slug);
  const isLoopPost = isLoopBlogPost(post);
  const title = isLoopPost
    ? post.title
    : post.title.length > 52
      ? `${post.title.slice(0, 49)}…`
      : post.title;

  const cover = content.sections
    .flatMap((section) => section.blocks)
    .find((block) => block.type === "image");
  const coverUrl = cover && cover.type === "image" ? absoluteUrl(cover.src) : SITE_LOGO_URL;

  const compiler = compilerForHref(post.ctaHref);
  const keywords = compiler
    ? [post.keyword, ...compilerKeywords(compiler).slice(0, 8)]
    : isLoopPost
      ? [
          post.keyword,
          "Loop by Mentr",
          "Loop Mentr",
          "free company OA practice",
          "company OA practice",
          "DSA OA practice",
          "solve DSA OA problems",
          "company OA questions",
          "campus placement OA",
        ]
      : [post.keyword, "Mentr", "home tutor", "tutor guide"];

  return {
    title: `${title} — Mentr Blog`,
    description: post.description.slice(0, 155),
    keywords,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.description,
      url: absoluteUrl(`/blog/${post.slug}`),
      type: "article",
      publishedTime: content.publishedAt,
      modifiedTime: content.updatedAt,
      authors: [content.author],
      images: [{ url: coverUrl, alt: cover && cover.type === "image" ? cover.alt : post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [coverUrl],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const content = getArticleContent(slug);
  const isLoopPost = isLoopBlogPost(post);
  const pillar = getPillar(post.pillar);
  const related = postsByPillar(post.pillar)
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  const date = formatBlogDate(content.publishedAt, "long");
  const updated =
    content.updatedAt && content.updatedAt !== content.publishedAt
      ? formatBlogDate(content.updatedAt, "long")
      : null;

  const city = [
    "Mumbai",
    "Delhi",
    "Hyderabad",
    "Pune",
    "Chennai",
    "Kolkata",
    "Bengaluru",
    "Bangalore",
  ].find((name) =>
    `${post.title} ${post.keyword} ${post.slug}`
      .toLowerCase()
      .includes(name.toLowerCase()),
  );

  const cover = content.sections
    .flatMap((section) => section.blocks)
    .find((block) => block.type === "image");
  const coverUrl = cover && cover.type === "image" ? absoluteUrl(cover.src) : SITE_LOGO_URL;

  const aboutEntities = [
    ...(city
      ? [{ "@type": "City" as const, name: city === "Bangalore" ? "Bengaluru" : city }]
      : []),
    ...(post.ctaHref.startsWith("/openpythoncompiler")
      ? [
          {
            "@type": "SoftwareApplication" as const,
            name: "Mentr Online Python Compiler",
            applicationCategory: "DeveloperApplication",
            operatingSystem: "Web browser",
            offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
            url: absoluteUrl("/openpythoncompiler"),
          },
        ]
      : []),
    ...(isLoopPost
      ? [
          {
            "@type": "SoftwareApplication" as const,
            name: "Loop by Mentr",
            alternateName: ["Loop", "Loop Mentr"],
            applicationCategory: "EducationalApplication",
            operatingSystem: "Web browser",
            offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
            url: absoluteUrl("/loop"),
          },
        ]
      : []),
  ];

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    keywords: isLoopPost
      ? [post.keyword, "Loop by Mentr", "DSA OA practice", "solve DSA OA problems"]
      : post.keyword,
    image: coverUrl,
    url: absoluteUrl(`/blog/${post.slug}`),
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
    datePublished: content.publishedAt,
    dateModified: content.updatedAt,
    author: {
      "@type": "Organization",
      name: content.author,
      url: absoluteUrl("/"),
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: absoluteUrl("/"),
      logo: {
        "@type": "ImageObject",
        url: SITE_LOGO_URL,
      },
    },
    isPartOf: { "@type": "Blog", name: "Mentr Blog", url: absoluteUrl("/blog") },
    articleSection: pillar.label,
    ...(aboutEntities.length === 1
      ? { about: aboutEntities[0] }
      : aboutEntities.length > 1
        ? { about: aboutEntities }
        : {}),
    ...(city
      ? {
          contentLocation: {
            "@type": "Place",
            name: city === "Bangalore" ? "Bengaluru" : city,
            address: { "@type": "PostalAddress", addressCountry: "IN" },
          },
        }
      : {}),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Blog", item: absoluteUrl("/blog") },
      {
        "@type": "ListItem",
        position: 3,
        name: pillar.label,
        item: absoluteUrl(`/blog/category/${pillar.id}`),
      },
      {
        "@type": "ListItem",
        position: 4,
        name: post.title,
        item: absoluteUrl(`/blog/${post.slug}`),
      },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: content.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  const howToJsonLd = content.howTo
    ? {
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: content.howTo.name,
        description: content.howTo.description,
        step: content.howTo.steps.map((step, i) => ({
          "@type": "HowToStep",
          position: i + 1,
          name: step.name,
          text: step.text,
        })),
      }
    : null;

  const jsonLd = [
    articleJsonLd,
    breadcrumbJsonLd,
    ...(content.faqs.length ? [faqJsonLd] : []),
    ...(howToJsonLd ? [howToJsonLd] : []),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd),
        }}
      />
      <Navbar />

      <main className="min-h-screen bg-cream">
        <BlogShell hideSidebar variant="article">
          <ArticleBreadcrumb
            items={[
              { label: "Blog", href: "/blog" },
              { label: pillar.shortLabel, href: `/blog/category/${pillar.id}` },
              { label: post.title },
            ]}
          />

          <header className="border-b border-hairline/10 pb-6 sm:pb-8">
            <Link
              href={`/blog/category/${pillar.id}`}
              className="inline-flex min-h-11 items-center text-sm font-semibold text-coral touch-manipulation hover:underline active:opacity-80"
            >
              {pillar.label}
            </Link>
            <h1 className="mt-2 text-2xl font-bold leading-tight tracking-tight text-ink sm:mt-3 sm:text-3xl lg:text-4xl">
              {post.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-muted sm:mt-4 sm:text-lg">
              {post.description}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted sm:mt-5 sm:text-sm">
              <span>{content.author}</span>
              <span aria-hidden>·</span>
              <time dateTime={content.publishedAt}>{date}</time>
              {updated ? (
                <>
                  <span aria-hidden>·</span>
                  <span>
                    Updated{" "}
                    <time dateTime={content.updatedAt}>{updated}</time>
                  </span>
                </>
              ) : null}
              <span aria-hidden>·</span>
              <span>{content.readTimeMinutes} min read</span>
            </div>
          </header>

          {content.sections.length >= 3 ? (
            <nav
              aria-label="Table of contents"
              className="mt-6 rounded-2xl border border-hairline bg-white p-4 sm:p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-coral">
                On this page
              </p>
              <ol className="mt-3 space-y-1.5 text-sm">
                {content.sections.map((section) => (
                  <li key={section.heading}>
                    <a
                      href={`#${sectionHeadingId(section.heading)}`}
                      className="text-muted hover:text-ink hover:underline"
                    >
                      {section.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}

          <div className="py-6 sm:py-8">
            <ArticleCta
              label={post.cta}
              href={post.ctaHref}
              slug={post.slug}
              text={
                compilerForHref(post.ctaHref)
                  ? "Follow along in Mentr's free online compiler: it runs in your browser, on phone or desktop, with nothing to install."
                  : post.pillar === "for-tutors"
                  ? "Ready to grow your tutoring practice? List your profile on Mentr for free — no lead fees, no commission."
                  : post.pillar === "for-students"
                    ? "Need a tutor or mentor? Search on Mentr for free — connect on WhatsApp once they accept. No platform fees, ever."
                    : "Looking for a verified tutor? Search on Mentr for free. WhatsApp opens after the tutor accepts."
              }
            />

            <ArticleProse intro={content.intro} sections={content.sections} />

            {content.relatedLinks.length > 0 && (
              <aside
                className={cn(
                  "my-8 rounded-2xl border border-hairline bg-white p-4 sm:my-10 sm:p-5",
                  hardShadowSm,
                )}
              >
                <p className="text-sm font-semibold text-ink">Related links</p>
                <ul className="mt-3 space-y-2">
                  {content.relatedLinks.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-11 items-center text-sm font-semibold text-coral touch-manipulation hover:underline active:opacity-80"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </aside>
            )}

            <MarketplaceArticleCta post={post} />

            <ArticleCta
              label={post.cta}
              href={post.ctaHref}
              slug={post.slug}
              text="Take the next step. Parents never pay. Tutors list free. Premium is ₹199/month when a tutor wants to see who asked and reply."
            />

            <ArticleFaqSection faqs={content.faqs} />
          </div>
        </BlogShell>

        {related.length > 0 && (
          <section className="w-full border-t border-hairline/10 bg-white">
            <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
              <h2 className="text-lg font-bold text-ink sm:text-xl">
                More in {pillar.shortLabel}
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:mt-6 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                {related.map((rel) => (
                  <BlogPostCard key={rel.slug} post={rel} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}
