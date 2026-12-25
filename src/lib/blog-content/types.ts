export type ArticleBlock =
  | { type: "paragraph"; text: string }
  | { type: "code"; code: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "callout"; title: string; text: string }
  | { type: "cta"; title: string; text: string; label: string; href: string }
  | { type: "table"; caption: string; headers: string[]; rows: string[][] }
  | { type: "image"; src: string; alt: string; caption?: string };

export type ArticleSection = {
  heading: string;
  blocks: ArticleBlock[];
};

export type ArticleFaq = {
  question: string;
  answer: string;
};

export type ArticleHowTo = {
  name: string;
  description: string;
  steps: { name: string; text: string }[];
};

export type ArticleContent = {
  slug: string;
  publishedAt: string;
  updatedAt: string;
  readTimeMinutes: number;
  author: string;
  intro: string;
  sections: ArticleSection[];
  faqs: ArticleFaq[];
  relatedLinks: { label: string; href: string }[];
  howTo?: ArticleHowTo;
};
