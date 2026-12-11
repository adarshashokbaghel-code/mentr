import { AptitudeBand } from "@/components/developer-pro/aptitude/aptitude-band";
import { LibraryGate } from "@/components/developer-pro/library/library-gate";
import { AptitudeCinemaShader } from "@/components/developer-pro/aptitude/aptitude-cinema-shader";
import { DevProFooter } from "@/components/developer-pro/devpro-footer";
import { HeroOaCinema } from "@/components/developer-pro/hero-oa-cinema";
import "@/components/developer-pro/devpro-side.css";
import { SideMotion } from "@/components/developer-pro/devpro-side";
import { ViewAllSheetCta } from "@/components/developer-pro/view-all-sheet-cta";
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

const FEATURED = EDITORIAL_PROBLEMS[0];
const FEATURED_EDUTORIAL = edutorialPath(FEATURED?.slug ?? "existence-of-a-path");
const LANDING_PROBLEMS = landingSheetProblems(5);

/** Split type on the left, one product window on the right. */
export function DevProHero() {
  return (
    <>
      <section className="devpro-hero mx-auto flex w-full max-w-[1512px] flex-col px-4 text-type max-[1024px]:pb-4 min-[1025px]:min-h-[100dvh] min-[1025px]:flex-row min-[1025px]:items-center min-[1025px]:gap-8 min-[1025px]:pb-8 min-[1025px]:pl-16 min-[1025px]:pr-0 min-[1025px]:pt-[102px] min-[1280px]:gap-10 min-[1280px]:pl-20">
        <div className="devpro-hero-copy flex w-full min-w-0 flex-col items-center justify-center gap-3 pb-3 pt-[calc(6.25rem+env(safe-area-inset-top))] text-center font-loop max-[390px]:gap-2.5 max-[390px]:pb-2 sm:gap-4 sm:pb-4 sm:pt-[calc(7.25rem+env(safe-area-inset-top))] min-[1025px]:w-[min(520px,42%)] min-[1025px]:flex-none min-[1025px]:items-start min-[1025px]:gap-5 min-[1025px]:pb-0 min-[1025px]:pt-0 min-[1025px]:text-left">
          <div className="@container flex w-full min-w-0 flex-col items-center gap-2 sm:gap-2.5 min-[1025px]:items-start">
            <p className="flex items-center gap-2 font-loop text-[11px] font-medium leading-4 tracking-[0.2px] text-type sm:text-[13px] sm:leading-5">
              <EyebrowMark />
              <span className="text-balance">Timed Python practice for company OAs</span>
            </p>
            <h1 className="max-w-[16ch] font-loop text-[clamp(22px,6.2vw,40px)] font-medium leading-[1.1] tracking-[-0.03em] text-type sm:max-w-[20ch] min-[1025px]:max-w-none min-[1025px]:text-[clamp(28px,2.8vw,44px)]">
              <span className="devpro-line block text-balance min-[1100px]:whitespace-nowrap">
                Solve any <span className="loop-blossom-text loop-blossom-text--deep">Company Specific</span>
              </span>
              <span className="devpro-line block">DSA/OA Questions</span>
            </h1>
            <p className="max-w-[28rem] font-loop text-[12.5px] leading-[18px] tracking-[-0.02em] text-quiet sm:max-w-[34rem] sm:text-[14px] sm:leading-[21px]">
              Loop is company OA practice — campus or off-campus. Timed Python rounds in the
              browser, with walkthroughs when you need a second look.
            </p>
          </div>

          <div className="flex w-full max-w-sm flex-col gap-2 sm:max-w-none sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-2.5 min-[1025px]:justify-start">
            <Link
              href={FEATURED_EDUTORIAL}
              className="loop-blossom-bg inline-flex h-10 w-full items-center justify-center gap-2 rounded-[6px] px-4 font-loop text-[13px] font-medium leading-5 transition sm:h-10 sm:w-auto sm:px-5 sm:text-[15px]"
            >
              <BookOpen className="h-4 w-4" strokeWidth={2} />
              Read edutorial
            </Link>
            <Link
              href={DEVELOPER_PRO_SHEET_PATH}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[6px] bg-type px-4 font-loop text-[13px] font-medium leading-5 text-white transition hover:bg-type/90 sm:h-10 sm:w-auto sm:px-5 sm:text-[15px]"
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
      <LibraryGate />
      <DevProFooter />
    </>
  );
}

function HeroStage() {
  return (
    <div className="hero-stage relative w-full min-w-0 flex-1 overflow-hidden max-[1024px]:-mx-4 max-[1024px]:mt-1 max-[1024px]:h-[min(58dvh,420px)] max-[1024px]:w-[calc(100%+2rem)] max-[390px]:h-[min(52dvh,380px)] min-[640px]:max-[1024px]:h-[min(56dvh,460px)] min-[1025px]:h-[min(640px,calc(100dvh-7.5rem))] min-[1025px]:min-h-[min(520px,calc(100dvh-8rem))] min-[1280px]:h-[min(680px,calc(100dvh-7rem))]">
      <AptitudeCinemaShader className="hero-stage-shader absolute inset-0 h-full w-full" />
      <div className="aptitude-premium-shader-veil hero-stage-shader-veil pointer-events-none absolute inset-0" aria-hidden />

      <SideMotion
        present
        label="One OA window: Two Sum warm-up morphs into a Google Hard Existence of a Path sitting"
      >
        <div className="hero-board hero-board--cinema">
          <HeroOaCinema />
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
  { name: "Uber", src: "/companies/uber.svg?v=2" },
  { name: "Meta", src: "/companies/meta.svg" },
  { name: "Media.net", src: "/companies/medianet.png?v=2" },
  { name: "Meesho", src: "/companies/meesho.png" },
  { name: "Adobe", src: "/companies/adobe.svg" },
  { name: "PhonePe", src: "/companies/phonepe.svg?v=2" },
  { name: "Razorpay", src: "/companies/razorpay.svg?v=2" },
] as const;

const MARKS: Record<string, string> = {
  ...Object.fromEntries(RAIL.map((company) => [company.name, company.src])),
  Uber: "/companies/uber.svg?v=2",
  Meta: "/companies/meta.svg",
  "Media.net": "/companies/medianet.png?v=2",
  Flipkart: "/companies/flipkart.png?v=3",
  "D. E. Shaw": "/companies/deshaw.png",
  Atlassian: "/companies/atlassian.svg",
  TCS: "/companies/tcs.svg",
  Infosys: "/companies/infosys.svg",
  IBM: "/companies/ibm.svg",
  PhonePe: "/companies/phonepe.svg?v=2",
  Razorpay: "/companies/razorpay.svg?v=2",
  Deloitte: "/companies/deloitte.svg",
  Oracle: "/companies/oracle.svg",
};
function CompanyBand() {
  return (
    <section className="border-t border-rule" aria-labelledby="company-band-title">
      <div className="mx-auto w-full max-w-[1512px] px-4 py-6 sm:py-10 min-[1025px]:px-20 min-[1025px]:py-16">
        <div className="grid items-end gap-3 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:justify-between lg:gap-12">
          <div className="min-w-0">
            <p className="font-loop-mono text-[10px] uppercase tracking-[0.22em] text-cobalt-500 sm:text-[11px]">
              [01] DSA / OA · Company packs
            </p>
            <h2
              id="company-band-title"
              className="mt-1.5 text-balance font-loop text-[clamp(20px,5.2vw,42px)] font-medium leading-[1.12] tracking-[-0.03em] text-type sm:mt-2"
            >
              Company Specific{" "}
              <span className="loop-blossom-text loop-blossom-text--deep">DSA/OA</span>{" "}
              questions
            </h2>
          </div>
          <ViewAllSheetCta />
        </div>

        <ul className="mt-6 border-t border-rule sm:mt-10">
          {LANDING_PROBLEMS.map((problem, i) => {
            const company = sheetCompanyById(problem.companyId);
            const index = String(i + 1).padStart(2, "0");
            const markSrc = company?.logo ?? MARKS[company?.name ?? ""] ?? MARKS[problem.companyId];
            return (
              <li key={problem.id} className="border-b border-rule">
                <Link
                  href={sheetProblemPath(problem)}
                  className="-mx-2 grid grid-cols-[1.75rem_minmax(0,1fr)_3.5rem] items-center gap-2 rounded-lg px-2 py-3 transition hover:bg-loop-card max-[380px]:grid-cols-[1.5rem_minmax(0,1fr)] sm:mx-0 sm:grid-cols-[2.75rem_minmax(0,1fr)_9rem] sm:gap-5 sm:px-3 sm:py-5"
                >
                  <span className="font-loop-mono text-[10px] tabular-nums text-faint sm:text-[12px]">{index}</span>
                  <span className="min-w-0">
                    <span className="block font-loop text-[10px] leading-4 text-quiet sm:text-[12px] sm:leading-5">
                      {company?.name ?? problem.companyId}
                    </span>
                    <span className="mt-0.5 block text-balance font-loop text-[clamp(15px,4.2vw,26px)] font-medium leading-[1.15] tracking-[-0.03em] text-type sm:mt-1">
                      {problem.title}
                    </span>
                    <span className="mt-0.5 block truncate font-loop text-[11px] leading-4 text-quiet sm:mt-1.5 sm:text-[13px] sm:leading-5">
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
