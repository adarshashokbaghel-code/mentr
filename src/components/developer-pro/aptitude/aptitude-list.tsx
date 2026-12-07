import {
  aptitudeCategoryById,
  type AptitudeDifficulty,
  type AptitudeQuestion,
} from "@/lib/developer-pro";
import { cn } from "@/lib/utils";
import { BookOpen } from "lucide-react";
import Link from "next/link";

export const DIFF_CLASS: Record<AptitudeDifficulty, string> = {
  Easy: "text-emerald-600",
  Medium: "text-amber-600",
  Hard: "text-ember-600",
};

export function AptitudeTableHeader() {
  return (
    <div className="hidden grid-cols-[2.5rem_minmax(0,1fr)_4.5rem_5rem_4.5rem] items-center gap-4 border-b border-rule px-3 pb-2 font-loop-mono text-[10px] uppercase tracking-[0.14em] text-faint sm:grid sm:px-4">
      <span>#</span>
      <span>Title</span>
      <span>Kind</span>
      <span>Difficulty</span>
      <span className="text-right">Status</span>
    </div>
  );
}

export function AptitudeProblemRow({
  question,
  href,
}: {
  question: AptitudeQuestion;
  href?: string;
}) {
  const n = String(question.number).padStart(2, "0");
  const cat = aptitudeCategoryById(question.categoryId);
  const inner = (
    <>
      <span className="font-loop-mono text-[13px] tabular-nums text-faint">{n}</span>
      <span className="min-w-0">
        <span className="block font-loop text-[15px] font-medium leading-5 tracking-[-0.02em] text-type transition group-hover:text-cobalt-600">
          {question.title}
        </span>
        <span className="mt-1 block truncate font-loop text-[12px] leading-4 text-quiet">
          {cat?.name ?? question.categoryId}
          <span className="text-faint"> · </span>
          {question.tags.join(", ")}
        </span>
      </span>
      <span className="hidden font-loop-mono text-[11px] uppercase tracking-[0.1em] text-quiet sm:inline">
        {question.kind}
      </span>
      <span
        className={cn(
          "hidden font-loop text-[13px] font-medium sm:inline",
          DIFF_CLASS[question.difficulty],
        )}
      >
        {question.difficulty}
      </span>
      <span className="hidden justify-end sm:flex">
        <span className="inline-flex h-7 items-center gap-1 rounded-[6px] border border-rule bg-loop-card px-2 font-loop text-[11px] text-quiet">
          <BookOpen className="h-3 w-3" />
          Soon
        </span>
      </span>
    </>
  );

  const className =
    "group -mx-3 grid grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-3 rounded-lg px-3 py-3.5 transition hover:bg-loop-card sm:mx-0 sm:grid-cols-[2.5rem_minmax(0,1fr)_4.5rem_5rem_4.5rem] sm:gap-4 sm:px-4 sm:py-3.5";

  return (
    <li className="border-b border-rule">
      {href ? (
        <Link href={href} className={className}>
          {inner}
        </Link>
      ) : (
        <div className={className}>{inner}</div>
      )}
    </li>
  );
}
