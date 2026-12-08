import type { SheetProblem } from "@/lib/developer-pro/sheet";
import { cn } from "@/lib/utils";
import { FileText, Flame, Play } from "lucide-react";
import Link from "next/link";

export function SheetRow({ problem }: { problem: SheetProblem }) {
  const n = String(problem.number).padStart(2, "0");
  const hot = problem.popularity === "Hot" || problem.popularity === "Very Hot";

  return (
    <li className="border-b border-rule transition-colors hover:bg-field/80">
      <div className="-mx-3 grid grid-cols-[2.25rem_minmax(0,1fr)] items-start gap-3 px-3 py-4 sm:mx-0 sm:grid-cols-[3rem_minmax(0,1fr)_5.5rem_auto] sm:items-center sm:gap-5 sm:px-4 sm:py-5">
        <span className="pt-1 font-loop-mono text-[13px] tabular-nums text-faint sm:pt-0">{n}</span>

        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            {problem.oaMeta ? (
              <p className="font-loop-mono text-[10px] uppercase tracking-[0.14em] text-cobalt-500">
                {problem.oaMeta}
              </p>
            ) : null}
            {hot ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-ember-50 px-1.5 py-0.5 font-loop text-[10px] font-medium text-ember-600">
                <Flame className="h-3 w-3" />
                {problem.popularity === "Very Hot" ? "Very hot" : "Hot"}
              </span>
            ) : null}
          </div>
          <p className="font-loop text-[clamp(17px,1.8vw,22px)] font-medium leading-snug tracking-[-0.025em] text-type">
            {problem.title}
          </p>
          <p className="mt-1.5 font-loop text-[13px] leading-5 text-quiet">
            {problem.pattern}
            <span className="text-faint"> · </span>
            {problem.tags.join(", ")}
          </p>
          {problem.blurb ? (
            <p className="mt-1 max-w-xl font-loop text-[12.5px] leading-5 text-faint line-clamp-2">
              {problem.blurb}
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-2 sm:hidden">
            <Link href={problem.editorialHref} className={readBtn}>
              <FileText className="h-4 w-4" strokeWidth={2} />
              Read
            </Link>
            <Link href={problem.solveHref} className={solveBtn}>
              <Play className="h-3.5 w-3.5 text-white" fill="currentColor" strokeWidth={0} />
              Solve
            </Link>
            <span
              className={cn(
                "inline-flex items-center rounded px-2 py-0.5 font-loop text-[12px] font-medium",
                problem.difficulty === "Easy" && "bg-cobalt-50 text-cobalt-600",
                problem.difficulty === "Medium" && "bg-cobalt-100 text-cobalt-600",
                problem.difficulty === "Hard" && "bg-ember-50 text-ember-600",
              )}
            >
              {problem.difficulty}
            </span>
          </div>
        </div>

        <span
          className={cn(
            "hidden w-fit rounded px-2 py-0.5 font-loop text-[12px] font-medium sm:inline-flex",
            problem.difficulty === "Easy" && "bg-cobalt-50 text-cobalt-600",
            problem.difficulty === "Medium" && "bg-cobalt-100 text-cobalt-600",
            problem.difficulty === "Hard" && "bg-ember-50 text-ember-600",
          )}
        >
          {problem.difficulty}
        </span>

        <div className="hidden items-center gap-2 sm:flex">
          <Link href={problem.editorialHref} className={readBtn}>
            <FileText className="h-4 w-4" strokeWidth={2} />
            Read
          </Link>
          <Link href={problem.solveHref} className={solveBtn}>
            <Play className="h-3.5 w-3.5 text-white" fill="currentColor" strokeWidth={0} />
            Solve
          </Link>
        </div>
      </div>
    </li>
  );
}

const readBtn =
  "inline-flex h-9 items-center gap-1.5 rounded-[6px] bg-type px-3 font-loop text-[13px] font-medium text-field transition hover:bg-type/90";

const solveBtn =
  "inline-flex h-9 items-center gap-1.5 rounded-[6px] bg-cobalt-600 px-3 font-loop text-[13px] font-medium text-white transition hover:bg-cobalt-600/90";
