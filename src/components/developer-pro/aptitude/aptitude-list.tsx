import {
  aptitudeCategoryById,
  aptitudeCompanyPackById,
  aptitudeSolvePath,
  aptitudeTopicTags,
  type AptitudeDeskQuery,
  type AptitudeDifficulty,
  type AptitudeListItem,
} from "@/lib/developer-pro/aptitude";
import { cn } from "@/lib/utils";
import { Play } from "lucide-react";
import Link from "next/link";

export const DIFF_CLASS: Record<AptitudeDifficulty, string> = {
  Easy: "bg-cobalt-50 text-cobalt-600",
  Medium: "bg-cobalt-100 text-cobalt-600",
  Hard: "bg-ember-50 text-ember-600",
};

const solveBtn =
  "inline-flex h-9 items-center gap-1.5 rounded-[6px] bg-cobalt-600 px-3 font-loop text-[13px] font-medium text-white transition hover:bg-cobalt-600/90";

const mobileActionBtn = "max-[390px]:h-8 max-[390px]:gap-1 max-[390px]:px-2.5 max-[390px]:text-[12px]";

export function AptitudeTableHeader() {
  return (
    <div className="mt-5 hidden border-b border-rule sm:grid sm:grid-cols-[3rem_minmax(0,1fr)_5.5rem_auto] sm:gap-5 sm:px-4 sm:py-3">
      <span className="font-loop-mono text-[10px] uppercase tracking-[0.16em] text-faint">#</span>
      <span className="font-loop-mono text-[10px] uppercase tracking-[0.16em] text-faint">Title</span>
      <span className="font-loop-mono text-[10px] uppercase tracking-[0.16em] text-faint">Diff</span>
      <span className="font-loop-mono text-[10px] uppercase tracking-[0.16em] text-faint">Open</span>
    </div>
  );
}

export function AptitudeProblemRow({
  question,
  displayNumber,
  solved = false,
  nav,
}: {
  question: AptitudeListItem;
  displayNumber: number;
  solved?: boolean;
  nav?: AptitudeDeskQuery;
}) {
  const n = String(displayNumber).padStart(2, "0");
  const cat = aptitudeCategoryById(question.categoryId);
  const pack = question.companyId ? aptitudeCompanyPackById(question.companyId) : undefined;
  const pattern = question.section ?? cat?.name ?? question.categoryId;
  const topics = [
    ...new Set(
      aptitudeTopicTags(question.tags).filter(
        (topic) => !pattern.toLowerCase().includes(topic.toLowerCase()),
      ),
    ),
  ];
  const solveHref = aptitudeSolvePath(question.slug, nav);
  const meta = [pack ? `${pack.name} OA` : cat?.name, question.section].filter(Boolean).join(" · ");

  return (
    <li className="border-b border-rule transition-colors hover:bg-field/80">
      <div className="grid grid-cols-[1.75rem_minmax(0,1fr)] items-start gap-2 px-0 py-3 sm:mx-0 sm:grid-cols-[3rem_minmax(0,1fr)_5.5rem_auto] sm:items-center sm:gap-5 sm:px-4 sm:py-4">
        <span className="pt-0.5 font-loop-mono text-[11px] tabular-nums text-faint sm:pt-0 sm:text-[13px]">
          {n}
        </span>

        <div className="min-w-0">
          {meta ? (
            <div className="mb-1 flex flex-wrap items-center gap-1.5">
              <p className="line-clamp-1 font-loop-mono text-[9px] uppercase tracking-[0.12em] text-cobalt-500 sm:text-[10px]">
                {meta}
              </p>
            </div>
          ) : null}
          <p className="font-loop text-[clamp(15px,4vw,20px)] font-medium leading-snug tracking-[-0.025em] text-type">
            {question.title}
            {solved ? (
              <span className="ml-2 inline-flex align-middle rounded-full bg-cobalt-50 px-1.5 py-0.5 font-loop text-[10px] font-medium text-cobalt-600">
                Solved
              </span>
            ) : null}
          </p>
          <p className="mt-1 line-clamp-2 font-loop text-[12px] leading-4 text-quiet sm:mt-1.5 sm:line-clamp-none sm:text-[13px] sm:leading-5">
            {pattern}
            {topics.length ? (
              <>
                <span className="text-faint"> · </span>
                {topics.join(", ")}
              </>
            ) : null}
          </p>
          {question.blurb ? (
            <p className="mt-1 max-w-xl font-loop text-[12px] leading-4 text-faint line-clamp-2 sm:text-[12.5px] sm:leading-5">
              {question.blurb}
            </p>
          ) : null}
          <div className="mt-2.5 flex max-w-full flex-wrap gap-1.5 sm:hidden max-[390px]:gap-1">
            <Link href={solveHref} className={cn(solveBtn, mobileActionBtn)}>
              <Play
                className="h-3.5 w-3.5 text-white max-[390px]:h-3 max-[390px]:w-3"
                fill="currentColor"
                strokeWidth={0}
              />
              Solve
            </Link>
            <span
              className={cn(
                "inline-flex items-center rounded px-2 py-0.5 font-loop text-[12px] font-medium",
                DIFF_CLASS[question.difficulty],
              )}
            >
              {question.difficulty}
            </span>
          </div>
        </div>

        <span
          className={cn(
            "hidden w-fit rounded px-2 py-0.5 font-loop text-[12px] font-medium sm:inline-flex",
            DIFF_CLASS[question.difficulty],
          )}
        >
          {question.difficulty}
        </span>

        <div className="hidden items-center gap-2 sm:flex">
          <Link href={solveHref} className={solveBtn}>
            <Play className="h-3.5 w-3.5 text-white" fill="currentColor" strokeWidth={0} />
            Solve
          </Link>
        </div>
      </div>
    </li>
  );
}
