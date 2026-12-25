import type { EditorialCodeLine, EditorialProblem } from "@/lib/developer-pro/editorials";
import { edutorialPath, solvePath } from "@/lib/developer-pro/loop-paths";
import {
  OA_BANK_COMPANIES,
  OA_BANK_TARGET,
  OA_HARD_BANK_EXTRA,
  OA_SOURCE_NOTE,
} from "@/lib/developer-pro/oa-bank/companies";
import { OA_ENGINES } from "@/lib/developer-pro/oa-bank/engines";
import { OA_HARD_ENGINES } from "@/lib/developer-pro/oa-bank/engines-hard";
import type { OaEngine } from "@/lib/developer-pro/oa-bank/types";
import type { SheetPopularity, SheetProblem } from "@/lib/developer-pro/sheet";
import { SEED_SHEET_PROBLEMS } from "@/lib/developer-pro/sheet-seed";

type SeedLike = Pick<SheetProblem, "companyId" | "number" | "slug">;

function hash32(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function codeLines(src: string): EditorialCodeLine[] {
  return src.replace(/\t/g, "    ").split("\n").map((code) => ({ code }));
}

function exampleIO(engine: OaEngine, args: unknown[], expected: unknown) {
  const input = engine.paramNames
    .map((name, i) => `${name} = ${JSON.stringify(args[i])}`)
    .join("\n");
  return { input, output: JSON.stringify(expected) };
}

function popularityFor(engine: OaEngine, companyId: string): SheetPopularity {
  if (engine.popularity === "Very Hot") return "Very Hot";
  return hash32(companyId + engine.id) % 5 === 0 ? "Warm" : engine.popularity;
}

function expandEditorial(
  engine: OaEngine,
  company: (typeof OA_BANK_COMPANIES)[number],
  slug: string,
  title: string,
  hardWave = false,
): EditorialProblem {
  const samples = engine.cases.filter((c) => !c.hidden).slice(0, 2);
  const tests = engine.cases.map((c, i) => {
    const expected = engine.solve(...(c.args as never[]));
    return {
      id: `${slug}-${i + 1}`,
      label: c.label,
      args: structuredClone(c.args),
      expected,
      hidden: Boolean(c.hidden),
    };
  });

  return {
    slug,
    title,
    companyId: company.id,
    company: company.name,
    role: company.role,
    place: company.place,
    timeLimit: "OA timed sitting (~45–90 min)",
    maxScore: "Shared sitting",
    difficulty: engine.difficulty,
    tags: hardWave
      ? [...engine.tags, company.name, `${company.name} OA`, "hard OA questions"]
      : [...engine.tags, company.name],
    pattern: engine.pattern,
    sourceNote: OA_SOURCE_NOTE,
    description: hardWave
      ? `${company.name} OA ${engine.titleStem}: ${engine.statement[0]} Practice this popular hard ${engine.pattern} pattern with brute force and optimal Python walkthroughs on Loop.`
      : `${company.scene}: ${engine.statement[0]}`,
    promise: "We go end to end: story, I/O, brute force, optimal code, pitfalls, then the in-browser judge.",
    background: hardWave
      ? [
          `${company.name} OA and interview write-ups keep returning to ${engine.titleStem.toLowerCase()} (${engine.pattern.toLowerCase()}). Public pattern lists — not leaked papers — are the source of the tag.`,
          `This is an original Loop hard OA prompt for ${company.name}: same reasoning as the sitting, original statement, full tutorial.`,
          "Read the brute force first. Then watch why OA limits force the optimal structure and the claimed complexity.",
        ]
      : [
          `${company.sitting} reports keep returning to ${engine.pattern.toLowerCase()}. Pattern prep beats memorizing one leaked screenshot.`,
          `This Loop prompt wraps that pattern in a ${company.name} OA scene (${company.scene.toLowerCase()}) so you practise the same reasoning the real sitting wants.`,
          "Read the brute force first. Then watch why the OA limits force the optimal structure.",
        ],
    statement: [
      `${company.name} OA framing: you are working on a ${company.scene.toLowerCase()} pipeline.`,
      ...engine.statement,
    ],
    plainTalk: engine.plainTalk,
    inputFormat: engine.inputFormat,
    outputFormat: engine.outputFormat,
    constraints: engine.constraints,
    examples: samples.map((c, i) => {
      const expected = engine.solve(...(c.args as never[]));
      const io = exampleIO(engine, c.args, expected);
      return {
        title: `Sample ${i + 1}`,
        input: io.input,
        output: io.output,
        note: c.label,
      };
    }),
    intuition: engine.intuition,
    pictureCaption: engine.pictureCaption,
    approaches: [
      {
        id: "brute",
        badge: "Brute force",
        title: engine.bruteTitle,
        vibe: engine.bruteVibe,
        whyTry: "This is the first correct idea most people write under time pressure.",
        steps: engine.bruteSteps,
        worksWhen: engine.bruteWorks,
        breaksWhen: engine.bruteBreaks,
        complexity: `${engine.timeBrute} time, ${engine.spaceBrute} space.`,
        timeComplexity: engine.timeBrute,
        spaceComplexity: engine.spaceBrute,
        complexityProblem: [
          `Brute force costs ${engine.timeBrute}.`,
          "Interview: name the bottleneck, then the structure that removes it.",
        ],
        code: { python: codeLines(engine.brutePy), javascript: codeLines(engine.bruteJs) },
      },
      {
        id: "optimal",
        badge: "Optimal solution",
        title: engine.optTitle,
        vibe: engine.optVibe,
        whyTry: "This is the OA-ready version: same answer, limits that fit the sitting.",
        steps: engine.optSteps,
        worksWhen: engine.optWorks,
        breaksWhen: engine.optBreaks,
        complexity: `${engine.timeOpt} time, ${engine.spaceOpt} space.`,
        timeComplexity: engine.timeOpt,
        spaceComplexity: engine.spaceOpt,
        interviewFix: [
          `Start from ${engine.bruteTitle.toLowerCase()}.`,
          `Replace the bottleneck with ${engine.pattern.toLowerCase()}.`,
          `State ${engine.timeOpt} time and ${engine.spaceOpt} space.`,
        ],
        code: { python: codeLines(engine.optPy), javascript: codeLines(engine.optJs) },
      },
    ],
    entryFn: engine.entryFn,
    entryFnPy: engine.entryFnPy,
    paramNames: engine.paramNames,
    starterCode: engine.starterJs,
    starterCodePy: engine.starterPy,
    testCases: tests,
    hints: engine.hints,
    pitfalls: engine.pitfalls,
    checklist: engine.checklist,
    sittingLabel: company.sitting,
  };
}

function expandSheet(
  editorial: EditorialProblem,
  number: number,
  engine: OaEngine,
): SheetProblem {
  return {
    id: `${editorial.companyId}-${editorial.slug}`,
    number,
    title: editorial.title,
    slug: editorial.slug,
    companyId: editorial.companyId,
    tags: editorial.tags,
    difficulty: editorial.difficulty,
    popularity: popularityFor(engine, editorial.companyId),
    pattern: editorial.pattern,
    blurb: editorial.description,
    editorialHref: edutorialPath(editorial.slug),
    solveHref: solvePath(editorial.slug),
    oaMeta: `${editorial.company} OA · ${engine.pattern}`,
  };
}

type BuiltBank = {
  editorials: EditorialProblem[];
  sheet: SheetProblem[];
};

let cached: BuiltBank | null = null;

export function buildOaBank(seed: SeedLike[] = SEED_SHEET_PROBLEMS): BuiltBank {
  if (cached && seed === SEED_SHEET_PROBLEMS) return cached;

  const usedSlugs = new Set(seed.map((p) => p.slug));
  const nextNumber = new Map<string, number>();
  for (const company of OA_BANK_COMPANIES) nextNumber.set(company.id, 1);
  for (const p of seed) {
    nextNumber.set(p.companyId, Math.max(nextNumber.get(p.companyId) ?? 1, p.number + 1));
  }

  const need = Math.max(0, OA_BANK_TARGET - seed.length);
  const editorials: EditorialProblem[] = [];
  const sheet: SheetProblem[] = [];

  const queues = OA_BANK_COMPANIES.map((company) => {
    const engines = [...OA_ENGINES].sort(
      (a, b) => hash32(company.id + a.id) - hash32(company.id + b.id),
    );
    return { company, engines, cursor: 0 };
  });

  let qi = 0;
  while (editorials.length < need) {
    const slot = queues[qi % queues.length];
    qi++;
    if (slot.cursor >= slot.engines.length) {
      if (queues.every((q) => q.cursor >= q.engines.length)) break;
      continue;
    }
    const engine = slot.engines[slot.cursor++];
    const slug = `${slot.company.id}-${engine.id}`;
    if (usedSlugs.has(slug)) continue;
    usedSlugs.add(slug);
    const title = `${slot.company.scene} ${engine.titleStem}`;
    const editorial = expandEditorial(engine, slot.company, slug, title);
    const number = nextNumber.get(slot.company.id) ?? 1;
    nextNumber.set(slot.company.id, number + 1);
    editorials.push(editorial);
    sheet.push(expandSheet(editorial, number, engine));
  }

  const hardQueues = OA_BANK_COMPANIES.map((company) => {
    const engines = [...OA_HARD_ENGINES].sort(
      (a, b) => hash32(company.id + "hard" + a.id) - hash32(company.id + "hard" + b.id),
    );
    return { company, engines, cursor: 0 };
  });

  let hardAdded = 0;
  let hi = 0;
  while (hardAdded < OA_HARD_BANK_EXTRA) {
    const slot = hardQueues[hi % hardQueues.length];
    hi++;
    if (slot.cursor >= slot.engines.length) {
      if (hardQueues.every((q) => q.cursor >= q.engines.length)) break;
      continue;
    }
    const engine = slot.engines[slot.cursor++];
    const slug = `${slot.company.id}-hard-${engine.id}`;
    if (usedSlugs.has(slug)) continue;
    usedSlugs.add(slug);
    const title = `${slot.company.name} OA ${engine.titleStem}`;
    const editorial = expandEditorial(engine, slot.company, slug, title, true);
    const number = nextNumber.get(slot.company.id) ?? 1;
    nextNumber.set(slot.company.id, number + 1);
    editorials.push(editorial);
    sheet.push(expandSheet(editorial, number, engine));
    hardAdded++;
  }

  const built = { editorials, sheet };
  if (seed === SEED_SHEET_PROBLEMS) cached = built;
  return built;
}

export function buildOaBankSheetProblems(seed: SeedLike[] = SEED_SHEET_PROBLEMS) {
  return buildOaBank(seed).sheet;
}

export function buildOaBankEditorials(seed: SeedLike[] = SEED_SHEET_PROBLEMS) {
  return buildOaBank(seed).editorials;
}
