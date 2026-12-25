import { ViewAllAptitudeCta } from "@/components/developer-pro/view-all-aptitude-cta";
import {
  APTITUDE_CATEGORIES,
  DEVELOPER_PRO_APTITUDE_PATH,
  aptitudeSolvePath,
} from "@/lib/developer-pro/aptitude";
import { aptitudeMeta, listAptitudeBank } from "@/lib/developer-pro/aptitude-bank";
import { Play } from "lucide-react";
import Link from "next/link";

/** Landing [02] — light aptitude section. Solve lives on the inner ground. */
export function AptitudeBand() {
  const meta = aptitudeMeta();
  const landing = listAptitudeBank({ folder: "all", limit: 5, offset: 0 }).items;
  const firstSolve = aptitudeSolvePath(landing[0]?.slug ?? "ratio-mixture-final-concentration");
  const counts: Record<string, number> = {
    math: meta.math,
    logical: meta.logical,
    verbal: meta.verbal,
    "company-apt": Object.values(meta.companies).reduce((sum, n) => sum + n, 0),
  };

  return (
    <section className="border-t border-rule" aria-labelledby="aptitude-band-title">
      <div className="mx-auto w-full max-w-[1512px] px-4 py-6 sm:py-10 min-[1025px]:px-20 min-[1025px]:py-16">
        <div className="grid items-end gap-3 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:justify-between lg:gap-12">
          <div className="min-w-0">
            <p className="font-loop-mono text-[10px] uppercase tracking-[0.22em] text-cobalt-500 sm:text-[11px]">
              [02] Aptitude Ground · Math · logic · verbal
            </p>
            <h2
              id="aptitude-band-title"
              className="mt-1.5 text-balance font-loop text-[clamp(20px,5.2vw,42px)] font-medium leading-[1.12] tracking-[-0.03em] text-type sm:mt-2"
            >
              Company OA{" "}
              <span className="loop-blossom-text loop-blossom-text--deep">aptitude</span>{" "}
              questions
            </h2>
          
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ViewAllAptitudeCta />
            <Link
              href={firstSolve}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-[6px] bg-cobalt-600 px-4 font-loop text-[13px] font-medium text-white transition hover:bg-cobalt-600/90 sm:px-5 sm:text-[15px]"
            >
              <Play className="h-3.5 w-3.5 text-white" fill="currentColor" strokeWidth={0} />
              Start solving
            </Link>
          </div>
        </div>

        <ul className="mt-6 flex flex-wrap gap-2 sm:mt-8">
          {APTITUDE_CATEGORIES.map((cat) => (
            <li key={cat.id}>
              <Link
                href={`${DEVELOPER_PRO_APTITUDE_PATH}?cat=${cat.id}`}
                className="inline-flex h-9 items-center gap-2 rounded-full border border-rule bg-loop-card px-3 font-loop text-[12px] text-quiet transition hover:border-type/15 hover:text-type sm:text-[13px]"
              >
                <span className="font-loop-mono text-[10px] text-faint">{cat.index}</span>
                {cat.name}
                <span className="tabular-nums text-faint">{counts[cat.id] ?? 0}</span>
              </Link>
            </li>
          ))}
        </ul>

        <ul className="mt-6 border-t border-rule sm:mt-10">
          {landing.map((question) => {
            const index = String(question.number).padStart(2, "0");
            return (
              <li key={question.id} className="border-b border-rule">
                <div className="grid grid-cols-[1.75rem_minmax(0,1fr)] items-start gap-2 py-3 sm:grid-cols-[2.75rem_minmax(0,1fr)_auto] sm:items-center sm:gap-5 sm:py-5">
                  <span className="pt-0.5 font-loop-mono text-[10px] tabular-nums text-faint sm:pt-0 sm:text-[12px]">
                    {index}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-loop text-[10px] leading-4 text-quiet sm:text-[12px] sm:leading-5">
                      {question.company ?? question.tags[0] ?? "Aptitude"}
                    </span>
                    <span className="mt-0.5 block text-balance font-loop text-[clamp(15px,4.2vw,26px)] font-medium leading-[1.15] tracking-[-0.03em] text-type sm:mt-1">
                      {question.title}
                    </span>
                    <span className="mt-0.5 block truncate font-loop text-[11px] leading-4 text-quiet sm:mt-1.5 sm:text-[13px] sm:leading-5">
                      {question.blurb}
                    </span>
                    <span className="mt-2.5 flex sm:hidden">
                      <Link
                        href={aptitudeSolvePath(question.slug)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-[6px] bg-cobalt-600 px-2.5 font-loop text-[12px] font-medium text-white"
                      >
                        <Play className="h-3 w-3 text-white" fill="currentColor" strokeWidth={0} />
                        Solve
                      </Link>
                    </span>
                  </span>
                  <Link
                    href={aptitudeSolvePath(question.slug)}
                    className="hidden h-9 items-center gap-1.5 rounded-[6px] bg-cobalt-600 px-3 font-loop text-[13px] font-medium text-white transition hover:bg-cobalt-600/90 sm:inline-flex"
                  >
                    <Play className="h-3.5 w-3.5 text-white" fill="currentColor" strokeWidth={0} />
                    Solve
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
