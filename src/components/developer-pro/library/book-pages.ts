import { getArticleContent, hasArticleContent } from "@/lib/blog-content";
import type { ArticleBlock, ArticleContent } from "@/lib/blog-content/types";
import type { Volume } from "./volumes";

/** Characters that fit one face once the title and folio are set. */
const PAGE_CHARS = 300;

const pagesByHref = new Map<string, readonly string[]>();

function blockText(block: ArticleBlock) {
  switch (block.type) {
    case "paragraph":
      return block.text;
    case "list":
      return block.items.join(" ");
    case "callout":
    case "cta":
      return `${block.title}. ${block.text}`;
    case "code":
      return block.code;
    case "table":
      return [block.caption, ...block.rows.map((row) => row.join(", "))].filter(Boolean).join(" ");
    case "image":
      return block.caption ?? "";
    default:
      return "";
  }
}

function articleParts(article: ArticleContent) {
  const parts = [article.intro];
  for (const section of article.sections) {
    const body = section.blocks.map(blockText).filter(Boolean).join(" ");
    parts.push(body ? `${section.heading}. ${body}` : section.heading);
  }
  for (const faq of article.faqs) parts.push(`${faq.question} ${faq.answer}`);
  return parts.filter((part) => part.trim().length > 0);
}

function paginate(parts: string[]) {
  const pages: string[] = [];
  let current = "";
  const flush = () => {
    if (!current) return;
    pages.push(current);
    current = "";
  };
  for (const part of parts) {
    for (const word of part.split(/\s+/).filter(Boolean)) {
      const next = current ? `${current} ${word}` : word;
      if (current && next.length > PAGE_CHARS) {
        flush();
        current = word;
      } else {
        current = next;
      }
    }
    flush();
  }
  if (pages.length % 2 === 1) pages.push("End of this volume.");
  return pages;
}

/** Faces shown once the book is open on the table. Blog volumes use the published article. */
export function readingSheets(volume: Volume): readonly string[] {
  const cached = pagesByHref.get(volume.href);
  if (cached) return cached;
  let pages: readonly string[] = volume.sheets;
  if (!volume.videos && volume.kind !== "Post" && volume.href.startsWith("/blog/")) {
    const slug = volume.href.slice("/blog/".length).split(/[?#]/)[0] ?? "";
    if (slug && hasArticleContent(slug)) pages = paginate(articleParts(getArticleContent(slug)));
  }
  pagesByHref.set(volume.href, pages);
  return pages;
}

/** A same-origin page or the playground PDF, drawn across the open spread. */
export function volumeLiveSrc(volume: Volume) {
  if (volume.videos || volume.kind === "Post") return null;
  if (volume.href.endsWith(".pdf")) return `${volume.href}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`;
  if (volume.href.startsWith("/") && !volume.href.startsWith("/blog/")) return volume.href;
  return null;
}
