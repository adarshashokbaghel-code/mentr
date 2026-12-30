import type { ArticleContent } from "./types";
import { FOR_STUDENTS_ARTICLES } from "./for-students";
import { FOR_TUTORS_ARTICLES } from "./for-tutors";
import { TRUST_SAFETY_ARTICLES } from "./trust-safety";
import { TOOLS_SEO_BATCH } from "./tools-seo-batch";
import { OPEN_SOURCE_SEO_ARTICLES } from "./open-source-seo";
import { DEMO_BOOKING_OCT2026 } from "./demo-booking-oct2026";
import { COMPILER_SEO_OCT2026 } from "./compiler-seo-oct2026";
import { COMPILER_SEO_NOV2026 } from "./compiler-seo-nov2026";
import { LEARN_PYTHON_SEO_OCT2026 } from "./learn-python-seo-oct2026";
import { AI_ANSWER_GUIDES } from "./ai-answer-guides";
import { PARENT_ACQUISITION_SEP2026 } from "./parent-acquisition-sep2026";
import { GEO_KEYWORD_NOV2026 } from "./geo-keyword-nov2026";
import { LOOP_SEO_ARTICLES } from "./loop-seo";
import { LOOP_SEO_DEC2026 } from "./loop-seo-dec2026";
import { RESTORED_GUIDES } from "./restored-guides";

const ALL_ARTICLES: Record<string, ArticleContent> = {
  ...FOR_STUDENTS_ARTICLES,
  ...FOR_TUTORS_ARTICLES,
  ...TRUST_SAFETY_ARTICLES,
  ...TOOLS_SEO_BATCH,
  ...OPEN_SOURCE_SEO_ARTICLES,
  ...AI_ANSWER_GUIDES,
  ...PARENT_ACQUISITION_SEP2026,
  ...DEMO_BOOKING_OCT2026,
  ...COMPILER_SEO_OCT2026,
  ...COMPILER_SEO_NOV2026,
  ...LEARN_PYTHON_SEO_OCT2026,
  ...GEO_KEYWORD_NOV2026,
  ...LOOP_SEO_ARTICLES,
  ...LOOP_SEO_DEC2026,
  ...RESTORED_GUIDES,
};

export function getArticleContent(slug: string): ArticleContent {
  const article = ALL_ARTICLES[slug];
  if (!article) {
    throw new Error(`Missing article content for slug: ${slug}`);
  }
  return article;
}

export function hasArticleContent(slug: string): boolean {
  return slug in ALL_ARTICLES;
}
