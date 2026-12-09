"use client";

import { LoopLogo } from "@/components/developer-pro/devpro-mark";
import { loopBtn, loopGhost, loopKicker } from "@/components/developer-pro/loop-ui";
import {
  aptitudeCategoryById,
  aptitudeSolvePath,
  aptitudeStem,
  type AptitudeQuestion,
} from "@/lib/developer-pro";
import { DEVELOPER_PRO_APTITUDE_PATH } from "@/lib/developer-pro/aptitude";
import { cn } from "@/lib/utils";
import { ArrowLeft, Code2 } from "lucide-react";
import Link from "next/link";

/** Public edutorial for aptitude — browse without auth; solve is gated. */
export function AptitudeEdutorialView({ question }: { question: AptitudeQuestion }) {
  const cat = aptitudeCategoryById(question.categoryId);
  const stem = aptitudeStem(question);
  const letters = question.options?.map((opt, i) => ({
    letter: String.fromCharCode(65 + i),
    opt,
    correct: i === question.answerIndex,
  }));
  const backHref = question.companyId
    ? `${DEVELOPER_PRO_APTITUDE_PATH}?cat=${question.companyId}`
    : `${DEVELOPER_PRO_APTITUDE_PATH}?cat=${question.categoryId}`;

  return (
    <div className="loop-ground flex min-h-dvh flex-col bg-cream text-type">
      <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-rule bg-loop-card/95 px-4 backdrop-blur-md sm:px-6">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-quiet transition hover:text-type"
        >
          <ArrowLeft className="h-4 w-4" /> Aptitude
        </Link>
        <div className="mx-auto">
          <LoopLogo className="h-7 w-auto" />
        </div>
        <Link href={aptitudeSolvePath(question.slug)} className={cn(loopBtn, "h-9 px-3 text-[12px]")}>
          <Code2 className="h-3.5 w-3.5" /> Solve
        </Link>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <p className={loopKicker}>
          Read · {question.company ?? cat?.name ?? question.categoryId}
          {question.section ? ` · ${question.section}` : ""}
          {question.marks != null ? ` · ${question.marks} mark${question.marks === 1 ? "" : "s"}` : ""}
          {" · "}
          {question.difficulty}
        </p>
        <h1 className="mt-2 font-loop text-[28px] font-medium tracking-[-0.03em] text-type sm:text-[32px]">
          {question.title}
        </h1>
        <p className="mt-5 whitespace-pre-wrap text-[16px] leading-relaxed text-type/90">{stem}</p>

        <section className="mt-10 rounded-2xl border border-rule bg-loop-card p-5 shadow-[0_8px_28px_rgba(23,22,26,0.04)] sm:p-6">
          <h2 className="font-loop text-[18px] font-medium text-type">Approach</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-quiet">
            {question.explanation ??
              "Translate the stem into a single unknown, write the governing relation, then plug the given numbers. For OA aptitude, prefer one clean equation over casework."}
          </p>
          {letters && letters.length > 0 ? (
            <div className="mt-6">
              <h3 className="font-loop-mono text-[11px] uppercase tracking-[0.14em] text-faint">
                Options
              </h3>
              <ul className="mt-3 space-y-2">
                {letters.map(({ letter, opt, correct }) => (
                  <li
                    key={letter}
                    className={cn(
                      "rounded-lg border px-3 py-2.5 text-[14px]",
                      correct
                        ? "border-emerald-500/40 bg-emerald-500/10 text-type"
                        : "border-rule bg-cream/40 text-quiet",
                    )}
                  >
                    <span className="font-loop-mono text-[12px] text-faint">{letter}.</span> {opt}
                    {correct ? (
                      <span className="ml-2 text-[12px] font-medium text-emerald-700 dark:text-emerald-400">
                        ← answer
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-4 text-[14px] text-quiet">
              Input-style item — work it by hand, then check on Solve after you sign in.
            </p>
          )}
        </section>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={aptitudeSolvePath(question.slug)} className={loopBtn}>
            <Code2 className="h-4 w-4" /> Solve this question
          </Link>
          <Link href={backHref} className={loopGhost}>
            Back to Aptitude Ground
          </Link>
        </div>
      </main>
    </div>
  );
}
