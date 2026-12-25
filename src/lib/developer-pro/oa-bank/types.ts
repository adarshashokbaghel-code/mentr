import type { SheetDifficulty, SheetPopularity } from "@/lib/developer-pro/sheet";

export type OaCase = {
  label: string;
  args: unknown[];
  hidden?: boolean;
};

export type OaEngine = {
  id: string;
  titleStem: string;
  tags: string[];
  pattern: string;
  difficulty: SheetDifficulty;
  popularity: SheetPopularity;
  entryFn: string;
  entryFnPy: string;
  paramNames: string[];
  constraints: string[];
  inputFormat: string[];
  outputFormat: string[];
  statement: string[];
  plainTalk: string[];
  intuition: string[];
  pictureCaption: string;
  bruteTitle: string;
  bruteVibe: string;
  bruteSteps: string[];
  bruteWorks: string;
  bruteBreaks: string;
  optTitle: string;
  optVibe: string;
  optSteps: string[];
  optWorks: string;
  optBreaks: string;
  timeBrute: string;
  spaceBrute: string;
  timeOpt: string;
  spaceOpt: string;
  brutePy: string;
  bruteJs: string;
  optPy: string;
  optJs: string;
  starterPy: string;
  starterJs: string;
  hints: string[];
  pitfalls: string[];
  checklist: string[];
  cases: OaCase[];
  solve: (...args: never[]) => unknown;
};

export type OaCompanyFlavor = {
  id: string;
  name: string;
  role: string;
  place: string;
  sitting: string;
  scene: string;
};
