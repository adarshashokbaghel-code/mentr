import { AptitudeBand } from "@/components/developer-pro/aptitude/aptitude-band";
import { AptitudeCinemaShader } from "@/components/developer-pro/aptitude/aptitude-cinema-shader";
import { DevProFooter } from "@/components/developer-pro/devpro-footer";
import "@/components/developer-pro/devpro-side.css";
import { SideMotion } from "@/components/developer-pro/devpro-side";
import { BlockWire } from "@/components/developer-pro/devpro-wire";
import {
  DEVELOPER_PRO_SHEET_PATH,
  EDITORIAL_PROBLEMS,
  landingSheetProblems,
  sheetCompanyById,
  sheetProblemPath,
  edutorialPath,
} from "@/lib/developer-pro";
import { BookOpen, Code2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

const FEATURED = EDITORIAL_PROBLEMS[0];
const FEATURED_EDUTORIAL = edutorialPath(FEATURED?.slug ?? "existence-of-a-path");
const LANDING_PROBLEMS = landingSheetProblems(5);

/** Split type on the left, one product window on the right. */
export function DevProHero() {
  return (
    <>
      <section className="mx-auto flex w-full max-w-[1512px] flex-col px-4 text-type max-[1024px]:min-h-[100dvh] min-[1025px]:h-auto min-[1025px]:flex-row min-[1025px]:items-center min-[1025px]:gap-10 min-[1025px]:pb-10 min-[1025px]:pl-20 min-[1025px]:pr-0 min-[1025px]:pt-[102px]">
        <div className="devpro-hero-copy flex w-full min-w-0 flex-col items-center justify-center gap-5 pb-10 pt-20 text-center font-loop max-[390px]:pt-16 sm:pt-24 min-[1025px]:w-[min(560px,44%)] min-[1025px]:flex-none min-[1025px]:items-start min-[1025px]:gap-6 min-[1025px]:pb-0 min-[1025px]:pt-0 min-[1025px]:text-left">
          <div className="@container flex w-full min-w-0 flex-col items-center gap-3 min-[1025px]:items-start">
            <p className="flex items-center gap-2 font-loop text-[13px] font-medium leading-5 tracking-[0.2px] text-type sm:text-[14px]">
              <EyebrowMark />
              <span className="text-balance">Timed Python practice for campus drives</span>
            </p>
            <h1 className="max-w-[20ch] font-loop text-[clamp(28px,7.2vw,46px)] font-medium leading-[1.12] tracking-[-0.03em] text-type sm:max-w-none">
              <span className="devpro-line block text-balance sm:whitespace-nowrap">
                Solve any <span className="loop-blossom-text loop-blossom-text--deep">Company Specific</span>
              </span>
              <span className="devpro-line block">DSA/OA Questions</span>
            </h1>
            <p className="max-w-[36rem] font-loop text-[14px] leading-[22px] tracking-[-0.02em] text-quiet sm:text-[15px]">
              Solve real company DSA/OA questions in a timed environment. Practice, read, and repeat.
              70 minutes, Python in the browser, then a reading of your code.
            </p>
          </div>

          <div className="flex w-full max-w-sm flex-col gap-2.5 sm:max-w-none sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-3 min-[1025px]:justify-start">
            <Link
              href={FEATURED_EDUTORIAL}
              className="loop-blossom-bg inline-flex h-11 w-full items-center justify-center gap-2 rounded-[6px] px-6 font-loop text-[15px] font-medium leading-6 transition sm:h-10 sm:w-auto sm:text-[16px]"
            >
              <BookOpen className="h-4 w-4" strokeWidth={2} />
              Read edutorial
            </Link>
            <Link
              href={DEVELOPER_PRO_SHEET_PATH}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[6px] bg-type px-6 font-loop text-[15px] font-medium leading-6 text-white transition hover:bg-type/90 sm:h-10 sm:w-auto sm:text-[16px]"
            >
              <Code2 className="h-4 w-4" strokeWidth={2} />
              Solve now
            </Link>
          </div>
        </div>

        <HeroStage />
      </section>
      <CompanyBand />
      <AptitudeBand />
      {/* Scroll room after the pinned Mac — cool footer keeps going */}
      <DevProFooter />
    </>
  );
}

function HeroStage() {
  return (
    <div className="relative h-[min(70dvh,560px)] w-full min-w-0 overflow-hidden max-[1024px]:-mx-4 max-[1024px]:w-[calc(100%+2rem)] sm:h-[78dvh] min-[1025px]:h-[600px] min-[1025px]:flex-1 min-[1280px]:h-[660px]">
      {/* Exact same MeshGradient stack as the Mac section bg */}
      <AptitudeCinemaShader className="hero-stage-shader absolute inset-0 h-full w-full" />
      <div className="aptitude-premium-shader-veil hero-stage-shader-veil pointer-events-none absolute inset-0" aria-hidden />

      <SideMotion label="A company OA on Two Sum, with the sitting clock and this run">
        <div className="hero-board">
          <article className="side-card hero-sheet d2 rounded-[12px] border">
            <BlockWire className="side-wire d2" />
            <div className="hero-drift flex h-full min-h-0 flex-col px-5 py-5 sm:px-6 sm:py-6">
              <div className="flex items-center justify-between gap-3">
                <p className="font-loop-mono text-[10px] uppercase tracking-[0.16em] text-faint">Company OA · Python</p>
                <span className="rounded bg-cobalt-50 px-2 py-0.5 font-loop text-[12px] font-medium text-cobalt-600">Easy</span>
              </div>
              <h2 className="mt-3 font-loop text-[clamp(28px,2.4vw,34px)] font-medium leading-none tracking-[-0.03em] text-type">
                Two Sum
              </h2>
              <p className="mt-4 max-w-[42rem] font-loop text-[14px] leading-6 text-quiet">
                Given an array of integers <Code>nums</Code> and an integer <Code>target</Code>, return the indices of the two
                numbers that add up to <Code>target</Code>. Exactly one answer. Do not use the same element twice.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Example n="1" input="[2, 7, 11, 15], 9" output="[0, 1]" note="2 + 7 = 9" />
                <Example n="2" input="[3, 2, 4], 6" output="[1, 2]" note="2 + 4 = 6" />
              </div>
              <p className="mt-4 font-loop text-[12.5px] leading-5 text-quiet">
                <span className="font-loop-mono text-[10px] uppercase tracking-[0.14em] text-faint">Constraints </span>
                2 ≤ nums.length ≤ 10⁴. One valid pair.
              </p>
              <div className="mt-5 flex min-h-0 flex-1 flex-col overflow-hidden rounded-md border border-rule bg-field">
                <div className="flex shrink-0 items-center justify-between border-b border-rule bg-loop-card px-3 py-2">
                  <span className="font-loop-mono text-[12px] text-quiet">two_sum.py</span>
                  <span className="rounded bg-cobalt-500 px-2.5 py-0.5 font-loop text-[12px] font-medium text-white">Run</span>
                </div>
                <div className="min-h-0 flex-1 overflow-auto px-3 py-2.5 font-loop-mono text-[12.5px] leading-[1.6] text-type">
                  <CodeLine n="1"><span className="text-cobalt-500">def</span>{" two_sum(nums, target):"}</CodeLine>
                  <CodeLine n="2">{"    seen = {}"}</CodeLine>
                  <CodeLine n="3">{"    "}<span className="text-cobalt-500">for</span>{" i, n "}<span className="text-cobalt-500">in</span>{" enumerate(nums):"}</CodeLine>
                  <CodeLine n="4">{"        "}<span className="text-cobalt-500">if</span>{" target - n "}<span className="text-cobalt-500">in</span>{" seen:"}</CodeLine>
                  <CodeLine n="5">{"            "}<span className="text-cobalt-500">return</span>{" [seen[target - n], i]"}</CodeLine>
                  <CodeLine n="6">{"        seen[n] = i"}<span className="code-caret" /></CodeLine>
                </div>
              </div>
              <p className="mt-4 flex shrink-0 items-center justify-between gap-3 font-loop-mono text-[11px] text-quiet">
                <span className="min-w-0 truncate">in [2, 7, 11, 15], 9 <span className="text-faint">→</span> [0, 1]</span>
                <span className="shrink-0 font-semibold text-ember-600">2 passed</span>
              </p>
            </div>
          </article>

          <div className="hero-side">
            <aside className="side-card hero-clock d3 flex shrink-0 flex-col overflow-hidden rounded-[12px] border">
              <BlockWire className="side-wire d3" />
              <div className="hero-drift hero-sit-clock flex min-h-0 flex-1 flex-col items-center px-3 py-4">
                <p className="font-loop-mono text-[10px] uppercase tracking-[0.2em] text-faint">One sitting</p>
                <div className="hero-sit-ring mt-3" aria-hidden>
                  <svg viewBox="0 0 96 96" className="hero-sit-ring-svg">
                    <defs>
                      <linearGradient id="hero-sit-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#1659b8" />
                        <stop offset="45%" stopColor="#2f78d6" />
                        <stop offset="100%" stopColor="#e07a28" />
                      </linearGradient>
                    </defs>
                    <circle className="hero-sit-ring-track" cx="48" cy="48" r="40" />
                    <circle className="hero-sit-ring-prog clock-fill" cx="48" cy="48" r="40" />
                  </svg>
                  <div className="hero-sit-ring-core">
                    <p className="font-loop text-[26px] font-medium leading-none tracking-[-0.04em] text-type tabular-nums">
                      26:41
                    </p>
                    <p className="mt-1 font-loop-mono text-[9px] uppercase tracking-[0.14em] text-quiet">
                      / 70:00
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-center font-loop text-[11px] leading-4 text-quiet">
                  left of full sitting
                </p>
              </div>
            </aside>

            <aside className="side-card hero-elbow-stem d4 flex flex-col overflow-hidden rounded-[12px] border">
              <BlockWire className="side-wire d4" />
              <div className="hero-drift hero-sit-run flex h-full min-h-0 flex-1 flex-col px-3.5 py-3.5">
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <p className="font-loop-mono text-[10px] uppercase tracking-[0.18em] text-faint">This run</p>
                    <p className="mt-1.5 font-loop text-[22px] font-medium leading-none tracking-[-0.04em] text-type">
                      <span className="loop-blossom-text loop-blossom-text--deep tabular-nums">2</span>
                      <span className="ml-1.5 text-[13px] font-medium text-quiet">passed</span>
                    </p>
                  </div>
                  <span className="hero-sit-pill">live</span>
                </div>

                <ol className="hero-sit-steps mt-4 flex min-h-0 flex-1 flex-col">
                  <li className="hero-sit-step">
                    <span className="hero-sit-dot" aria-hidden />
                    <div>
                      <p className="font-loop-mono text-[10px] uppercase tracking-[0.12em] text-faint">i = 0</p>
                      <p className="mt-0.5 font-loop text-[12.5px] font-medium leading-4 text-type">
                        n = 2, need 7
                      </p>
                      <p className="mt-0.5 font-loop text-[11px] leading-4 text-quiet">
                        Not in seen. Store 2 at 0.
                      </p>
                    </div>
                  </li>
                  <li className="hero-sit-step hero-sit-step--hit">
                    <span className="hero-sit-dot" aria-hidden />
                    <div>
                      <p className="font-loop-mono text-[10px] uppercase tracking-[0.12em] text-ember-600">
                        i = 1
                      </p>
                      <p className="mt-0.5 font-loop text-[12.5px] font-medium leading-4 text-type">
                        n = 7, need 2
                      </p>
                      <p className="mt-0.5 font-loop text-[11px] leading-4 text-quiet">
                        Found at 0. Return [0, 1].
                      </p>
                    </div>
                  </li>
                </ol>

                <div className="hero-sit-footer mt-auto">
                  <div>
                    <p className="font-loop-mono text-[9px] uppercase tracking-[0.14em] text-faint">Seen</p>
                    <p className="mt-1 font-loop-mono text-[12px] leading-4 text-type">{"{2: 0}"}</p>
                  </div>
                  <p className="font-loop text-[11px] font-medium text-ember-600">One pass → [0, 1]</p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </SideMotion>
    </div>
  );
}

const RAIL = [
  { name: "Microsoft", src: "/companies/microsoft.svg" },
  { name: "LinkedIn", src: "/companies/linkedin.svg" },
  { name: "Google", src: "/companies/google.svg" },
  { name: "Amazon", src: "/companies/amazon.svg" },
  { name: "Flipkart", src: "/companies/flipkart.png?v=3" },
  { name: "D. E. Shaw", src: "/companies/deshaw.png" },
  { name: "Uber", src: "/companies/uber.svg" },
  { name: "Meta", src: "/companies/meta.svg" },
  { name: "Media.net", src: "/companies/medianet.svg" },
  { name: "Meesho", src: "/companies/meesho.png" },
  { name: "Adobe", src: "/companies/adobe.svg" },
] as const;

const MARKS: Record<string, string> = {
  ...Object.fromEntries(RAIL.map((company) => [company.name, company.src])),
  Uber: "/companies/uber.svg",
  Meta: "/companies/meta.svg",
  "Media.net": "/companies/medianet.svg",
  Flipkart: "/companies/flipkart.png?v=3",
  "D. E. Shaw": "/companies/deshaw.png",
  Atlassian: "/companies/atlassian.svg",
  TCS: "/companies/tcs.svg",
  Infosys: "/companies/infosys.svg",
  IBM: "/companies/ibm.svg",
};
const SITTING = [
  { value: "70:00", label: "One sitting" },
  { value: "10", label: "Company packs" },
  { value: "Python", label: "In the browser" },
] as const;

function CompanyBand() {
  return (
    <section className="border-t border-rule" aria-labelledby="company-band-title">
      <div className="mx-auto w-full max-w-[1512px] px-4 py-12 sm:py-16 min-[1025px]:px-20 min-[1025px]:py-24">
        <div className="grid items-end gap-6 sm:gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:justify-between lg:gap-16">
          <div className="min-w-0">
            <p className="font-loop-mono text-[11px] uppercase tracking-[0.28em] text-cobalt-500">
              [01] DSA / OA · Company packs
            </p>
            <h2
              id="company-band-title"
              className="mt-3 text-balance font-loop text-[clamp(26px,6.5vw,56px)] font-medium leading-[1.12] tracking-[-0.03em] text-type"
            >
              Company Specific{" "}
              <span className="loop-blossom-text loop-blossom-text--deep">DSA/OA</span>{" "}
              questions
            </h2>
          </div>
          <Link
            href={DEVELOPER_PRO_SHEET_PATH}
            className="inline-flex h-10 w-full shrink-0 items-center justify-center rounded-[6px] border border-rule bg-loop-card px-5 font-loop text-[14px] font-medium text-type transition hover:border-type/20 hover:bg-field sm:w-auto"
          >
            View all
          </Link>
        </div>

        <ul className="mt-14 border-t border-rule">
          {LANDING_PROBLEMS.map((problem, i) => {
            const company = sheetCompanyById(problem.companyId);
            const index = String(i + 1).padStart(2, "0");
            const markSrc = company?.logo ?? MARKS[company?.name ?? ""] ?? MARKS[problem.companyId];
            return (
              <li key={problem.id} className="border-b border-rule">
                <Link
                  href={sheetProblemPath(problem)}
                  className="-mx-3 grid grid-cols-[2rem_minmax(0,1fr)_4.5rem] items-center gap-2 rounded-lg px-3 py-5 transition hover:bg-loop-card max-[380px]:grid-cols-[1.75rem_minmax(0,1fr)] sm:mx-0 sm:grid-cols-[3.25rem_minmax(0,1fr)_10.5rem] sm:gap-6 sm:px-4 sm:py-7"
                >
                  <span className="font-loop-mono text-[12px] tabular-nums text-faint sm:text-[13px]">{index}</span>
                  <span className="min-w-0">
                    <span className="block font-loop text-[12px] leading-5 text-quiet sm:text-[13px]">
                      {company?.name ?? problem.companyId}
                    </span>
                    <span className="mt-1 block text-balance font-loop text-[clamp(20px,5.5vw,34px)] font-medium leading-[1.15] tracking-[-0.03em] text-type">
                      {problem.title}
                    </span>
                    <span className="mt-2 block font-loop text-[13px] leading-5 text-quiet sm:text-[14px]">
                      {problem.pattern}
                    </span>
                  </span>
                  <span className="max-[380px]:hidden">
                    <CompanyMark name={company?.name ?? problem.companyId} src={markSrc} />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function CompanyMark({ name, src }: { name: string; src?: string }) {
  if (src) {
    return (
      <span className="flex h-12 min-w-0 items-center justify-end">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" className="max-h-8 w-full object-contain object-right" />
      </span>
    );
  }
  return (
    <span className="flex h-12 items-center justify-end">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-rule bg-loop-card font-loop text-[13px] font-medium text-type">
        {name.slice(0, 1)}
      </span>
    </span>
  );
}

function Example({ n, input, output, note }: { n: string; input: string; output: string; note: string }) {
  return (
    <div className="rounded-md border border-rule bg-field px-3 py-2">
      <p className="font-loop-mono text-[10px] uppercase tracking-[0.14em] text-faint">Example {n}</p>
      <p className="mt-1 font-loop-mono text-[12px] leading-5 text-type">in {input}</p>
      <p className="font-loop-mono text-[12px] leading-5 text-type">
        out {output} <span className="text-quiet">· {note}</span>
      </p>
    </div>
  );
}

function Code({ children }: { children: ReactNode }) {
  return <code className="font-loop-mono text-[12.5px] text-type">{children}</code>;
}

function CodeLine({ n, children }: { n: string; children: ReactNode }) {
  return (
    <p className="whitespace-pre">
      <span className="mr-2 inline-block w-3 text-right text-faint">{n}</span>
      {children}
    </p>
  );
}

function EyebrowMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden className="shrink-0 text-type">
      <path d="M8 1.6 14 4.2v7.6L8 14.4 2 11.8V4.2L8 1.6Z" fill="currentColor" opacity="0.22" />
      <path
        d="M8 1.6 14 4.2v7.6L8 14.4 2 11.8V4.2L8 1.6Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M8 1.8v12.4M2.2 4.4 8 7l5.8-2.6" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
