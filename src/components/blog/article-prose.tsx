import type { ArticleBlock, ArticleSection } from "@/lib/blog-content/types";
import { hardShadowSm } from "@/components/landing/lp/shared";
import { TrackedLink } from "@/components/marketing/tracked-link";
import { cn } from "@/lib/utils";
import Link from "next/link";

export function sectionHeadingId(heading: string) {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function Block({ block }: { block: ArticleBlock }) {
  if (block.type === "paragraph") {
    return <p>{block.text}</p>;
  }
  if (block.type === "code") {
    return (
      <pre className="not-prose my-5 overflow-x-auto rounded-xl border border-hairline/80 bg-[#0f1411] px-4 py-3 font-mono text-[13px] leading-[1.7] text-[#e8ece9]">
        <code>{block.code}</code>
      </pre>
    );
  }
  if (block.type === "list") {
    const Tag = block.ordered ? "ol" : "ul";
    return (
      <Tag className={block.ordered ? "list-decimal" : "list-disc"}>
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </Tag>
    );
  }
  if (block.type === "cta") {
    return (
      <aside
        className={cn(
          "my-7 rounded-2xl border border-hairline bg-butter/60 px-4 py-4 sm:px-5",
          hardShadowSm,
        )}
      >
        <div className="text-base font-bold text-ink">{block.title}</div>
        <div className="mt-1 text-sm leading-relaxed text-ink/80">{block.text}</div>
        <Link
          href={block.href}
          className="mt-3 inline-flex min-h-11 items-center justify-center rounded-xl border border-hairline bg-coral px-5 text-sm font-bold text-white no-underline touch-manipulation hover:bg-coral-dark"
        >
          {block.label} →
        </Link>
      </aside>
    );
  }
  if (block.type === "table") {
    return (
      <div className="my-6 overflow-x-auto rounded-xl border border-hairline/80 bg-white">
        <table className="w-full min-w-[560px] border-collapse text-left text-sm">
          <caption className="sr-only">{block.caption}</caption>
          <thead>
            <tr className="border-b border-hairline/80 bg-cream-band">
              {block.headers.map((h) => (
                <th key={h} scope="col" className="px-3 py-2.5 text-xs font-bold uppercase tracking-wide text-ink">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {block.rows.map((row) => (
              <tr key={row[0]} className="align-top">
                {row.map((cell, i) =>
                  i === 0 ? (
                    <th key={i} scope="row" className="px-3 py-2.5 font-semibold text-ink">
                      {cell}
                    </th>
                  ) : (
                    <td key={i} className="px-3 py-2.5 leading-snug text-ink/85">
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (block.type === "image") {
    return (
      <figure className="not-prose my-7 overflow-hidden rounded-2xl border border-hairline/80 bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={block.src} alt={block.alt} className="h-auto w-full object-cover" loading="lazy" />
        {block.caption ? (
          <figcaption className="border-t border-hairline px-4 py-2.5 text-sm leading-snug text-muted">
            {block.caption}
          </figcaption>
        ) : null}
      </figure>
    );
  }
  return (
    <aside className="blog-callout">
      <p className="blog-callout-title">{block.title}</p>
      <p className="mt-1">{block.text}</p>
    </aside>
  );
}

export function ArticleProse({
  intro,
  sections,
}: {
  intro: string;
  sections: ArticleSection[];
}) {
  return (
    <div className="blog-prose">
      <p className="blog-lead">{intro}</p>
      {sections.map((section) => (
        <section key={section.heading} id={sectionHeadingId(section.heading)}>
          <h2>{section.heading}</h2>
          {section.blocks.map((block, i) => (
            <Block key={`${section.heading}-${i}`} block={block} />
          ))}
        </section>
      ))}
    </div>
  );
}

export function ArticleFaqSection({
  faqs,
}: {
  faqs: { question: string; answer: string }[];
}) {
  return (
    <section className="mt-10 border-t border-hairline/10 pt-8 sm:mt-12 sm:pt-10">
      <h2 className="text-lg font-bold text-ink sm:text-xl">Common questions</h2>
      <dl className="mt-5 space-y-5 sm:mt-6 sm:space-y-6">
        {faqs.map((faq) => (
          <div key={faq.question}>
            <dt className="text-[15px] font-semibold leading-snug text-ink sm:text-base">
              {faq.question}
            </dt>
            <dd className="mt-2 text-sm leading-relaxed text-muted sm:text-[15px]">
              {faq.answer}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function ArticleCta({
  label,
  href,
  text,
  slug,
}: {
  label: string;
  href: string;
  text: string;
  slug?: string;
}) {
  const linkClass = cn(
    "mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-hairline bg-coral px-5 text-sm font-bold text-white touch-manipulation active:scale-[0.98] hover:bg-coral-dark sm:w-auto",
    hardShadowSm,
  );

  return (
    <aside
      className={cn(
        "my-8 rounded-2xl border border-hairline bg-cream-band px-4 py-4 sm:my-10 sm:px-6 sm:py-5",
        hardShadowSm,
      )}
    >
      <p className="text-sm leading-relaxed text-ink sm:text-[15px]">{text}</p>
      {slug ? (
        <TrackedLink href={href} slug={slug} kind="blog" content="cta" className={linkClass}>
          {label} →
        </TrackedLink>
      ) : (
        <Link href={href} className={linkClass}>
          {label} →
        </Link>
      )}
    </aside>
  );
}

export function ArticleBreadcrumb({
  items,
}: {
  items: { label: string; href?: string }[];
}) {
  const last = items[items.length - 1];

  return (
    <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted sm:mb-6">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {items.slice(0, -1).map((item, i) => (
          <li key={item.label} className="flex shrink-0 items-center gap-1.5">
            {i > 0 && <span aria-hidden className="text-hairline">/</span>}
            {item.href ? (
              <Link
                href={item.href}
                className="inline-flex min-h-11 items-center font-medium touch-manipulation hover:text-coral active:text-coral"
              >
                {item.label}
              </Link>
            ) : (
              <span>{item.label}</span>
            )}
          </li>
        ))}
      </ol>
      {last && !last.href && (
        <p className="mt-2 line-clamp-2 text-xs font-medium text-ink/70 sm:line-clamp-none sm:text-sm">
          {last.label}
        </p>
      )}
    </nav>
  );
}
