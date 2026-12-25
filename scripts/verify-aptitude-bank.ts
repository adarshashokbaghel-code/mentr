import { APTITUDE_BANK, aptitudeMeta, listAptitudeBank } from "../src/lib/developer-pro/aptitude-bank";
import { APTITUDE_COMPANY_PACKS } from "../src/lib/developer-pro/aptitude-packs";

let failed = 0;
const slugs = new Set<string>();

if (APTITUDE_BANK.length < 2000) {
  console.error("Expected at least 2000 aptitude questions, got", APTITUDE_BANK.length);
  failed++;
}

for (const q of APTITUDE_BANK) {
  if (slugs.has(q.slug)) {
    console.error("Duplicate slug", q.slug);
    failed++;
  }
  slugs.add(q.slug);
  if (!q.stem && !q.blurb) {
    console.error("Missing stem", q.slug);
    failed++;
  }
  if (q.kind === "mcq") {
    if (!q.options || q.options.length < 2) {
      console.error("MCQ missing options", q.slug);
      failed++;
    } else if (typeof q.answerIndex !== "number" || !q.options[q.answerIndex]) {
      console.error("MCQ bad answerIndex", q.slug);
      failed++;
    }
  }
  const hay = `${q.title} ${q.tags.join(" ")}`.toLowerCase();
  if (/\b(leetcode|dsa sheet)\b/.test(hay)) {
    console.error("DSA-like tag", q.slug);
    failed++;
  }
}

const meta = aptitudeMeta();
for (const pack of APTITUDE_COMPANY_PACKS) {
  if (!meta.companies[pack.id]) {
    console.error("Company pack has no questions", pack.id);
    failed++;
  }
}

const page = listAptitudeBank({ folder: "math", limit: 40, offset: 0 });
if (page.items.length !== 40) {
  console.error("Math page size", page.items.length);
  failed++;
}
if (page.items.some((item) => "stem" in item || "options" in item || "answerIndex" in item)) {
  console.error("List payload leaked answers");
  failed++;
}

const diffSum = meta.difficulties.Easy + meta.difficulties.Medium + meta.difficulties.Hard;
if (diffSum !== APTITUDE_BANK.length) {
  console.error("Difficulty counts", meta.difficulties, diffSum);
  failed++;
}
if (meta.topics.length < 8) {
  console.error("Too few topic filters", meta.topics.length);
  failed++;
}
if (meta.topics.some((topic) => /aptitude$/i.test(topic.name))) {
  console.error("Company tags leaked into topic filters");
  failed++;
}

const tcsPack = listAptitudeBank({ company: "tcs", tag: "Percentages", limit: 5 });
if (!tcsPack.total) {
  console.error("TCS percentages pack is empty");
  failed++;
}
if (tcsPack.items.some((item) => item.companyId !== "tcs" || !item.tags.includes("Percentages"))) {
  console.error("Company + topic filter leaked");
  failed++;
}

console.log({
  total: APTITUDE_BANK.length,
  math: meta.math,
  logical: meta.logical,
  verbal: meta.verbal,
  companies: Object.keys(meta.companies).length,
  topics: meta.topics.length,
  failed,
});

if (failed) process.exit(1);
