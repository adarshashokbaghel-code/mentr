"use client";

import { LoopLogo } from "@/components/developer-pro/devpro-mark";
import { loopBtn, loopGhost, loopKicker } from "@/components/developer-pro/loop-ui";
import {
  aptitudeCategoryById,
  aptitudeSolvePath,
  type AptitudeQuestion,
} from "@/lib/developer-pro";
import { DEVELOPER_PRO_APTITUDE_PATH } from "@/lib/developer-pro/aptitude";
import { ArrowLeft, Code2 } from "lucide-react";
import Link from "next/link";

/** Public edutorial for aptitude — browse without auth; solve is gated. */
export function AptitudeEdutorialView({ question }: { question: AptitudeQuestion }) {
  const cat = aptitudeCategoryById(question.categoryId);
  const letters = question.options?.map((opt, i) => ({
    letter: String.fromCharCode(65 + i),
    opt,
    correct: i === question.answerIndex,
  }));

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-rule bg-loop-card/90 px-4 backdrop-blur-md sm:px-6">
        <Link
          href={DEVELOPER_PRO_APTITUDE_PATH}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-quiet transition hover:text-type"
        >
          <ArrowLeft className="h-4 w-4" /> Aptitude
        </Link>
        <div className="mx-auto">
          <LoopLogo className="h-7 w-auto" />
        </div>
        <Link href={aptitudeSolvePath(question.slug)} className={loopBtn + " h-9 px-3 text-[12px]"}>
          <Code2 className="h-3.5 w-3.5" /> Solve
        </Link>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <p className={loopKicker}>
          Edutorial · {cat?.name ?? question.categoryId} · {question.difficulty}
        </p>
        <h1 className="mt-2 font-loop text-[30px] font-medium tracking-[-0.03em] text-type">
          {question.title}
        </h1>
        <p className="mt-5 text-[16px] leading-relaxed text-quiet">{question.blurb}</p>

        <section className="mt-10 rounded-2xl border border-rule bg-loop-card p-5 sm:p-6">
          <h2 className="font-loop text-[18px] font-medium text-type">Approach</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-quiet">
            Translate the stem into a single unknown, write the governing relation, then plug the
            given numbers. For OA aptitude, prefer one clean equation over casework — most stems are
            designed so the algebra collapses in under a minute once the relation is right.
          </p>
          {letters && letters.length > 0 && (
            <div className="mt-6">
              <h3 className="font-loop-mono text-[11px] uppercase tracking-[0.14em] text-faint">Options</h3>
              <ul className="mt-3 space-y-2">
                {letters.map(({ letter, opt, correct }) => (
                  <li
                    key={letter}
                    className={
                      correct
                        ? "rounded-lg border border-emerald-400/50 bg-emerald-50 px-3 py-2.5 text-[14px] text-emerald-900"
                        : "rounded-lg border border-rule px-3 py-2.5 text-[14px] text-quiet"
                    }
                  >
                    <span className="font-loop-mono text-[12px]">{letter}.</span> {opt}
                    {correct ? <span className="ml-2 text-[12px] font-medium">← answer</span> : null}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {!letters && (
            <p className="mt-4 text-[14px] text-quiet">
              This is an input-style item — work the expression by hand, then check against the
              expected closed form in the solve workspace after you sign in.
            </p>
          )}
        </section>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={aptitudeSolvePath(question.slug)} className={loopBtn}>
            <Code2 className="h-4 w-4" /> Solve this question
          </Link>
          <Link href={DEVELOPER_PRO_APTITUDE_PATH} className={loopGhost}>
            Back to Aptitude Ground
          </Link>
        </div>
      </main>
    </div>
  );
}
