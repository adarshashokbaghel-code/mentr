"use client";

import { LoopLogo } from "@/components/developer-pro/devpro-mark";
import { loopBtn, loopGhost, loopKicker } from "@/components/developer-pro/loop-ui";
import {
  aptitudeCategoryById,
  aptitudeEdutorialPath,
  aptitudeStem,
  type AptitudeQuestion,
} from "@/lib/developer-pro";
import { DEVELOPER_PRO_APTITUDE_PATH } from "@/lib/developer-pro/aptitude";
import { recordLoopAttempt } from "@/lib/developer-pro/loop-client";
import { cn } from "@/lib/utils";
import { ArrowLeft, BookOpen, Check, Loader2, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const DIFF = {
  Easy: "text-emerald-600 dark:text-emerald-400",
  Medium: "text-amber-600 dark:text-amber-400",
  Hard: "text-ember-600 dark:text-orange-400",
} as const;

export function AptitudeSolveWorkspace({ question }: { question: AptitudeQuestion }) {
  const cat = aptitudeCategoryById(question.categoryId);
  const [selected, setSelected] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<"idle" | "correct" | "wrong" | "submitted">("idle");
  const [busy, setBusy] = useState(false);

  const isMcq = question.kind === "mcq" && (question.options?.length ?? 0) > 0;
  const canGrade = isMcq && typeof question.answerIndex === "number";
  const stem = aptitudeStem(question);
  const backHref = question.companyId
    ? `${DEVELOPER_PRO_APTITUDE_PATH}?cat=${question.companyId}`
    : `${DEVELOPER_PRO_APTITUDE_PATH}?cat=${question.categoryId}`;

  async function submit() {
    if (busy) return;
    if (isMcq && selected === null) return;
    if (!isMcq && !input.trim()) return;

    setBusy(true);
    let solved = false;
    if (canGrade && selected !== null) {
      solved = selected === question.answerIndex;
      setStatus(solved ? "correct" : "wrong");
    } else {
      setStatus("submitted");
      solved = false;
    }

    try {
      await recordLoopAttempt({
        kind: "aptitude",
        slug: question.slug,
        title: question.title,
        solved,
        selectedIndex: selected ?? undefined,
        categoryId: question.categoryId,
        difficulty: question.difficulty,
      });
    } catch {
      /* tracking must not block UX */
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="loop-ground flex min-h-dvh flex-col bg-cream text-type">
      <header className="sticky top-0 z-20 flex h-12 items-center gap-3 border-b border-black/20 bg-[#1f2933] px-4 text-white sm:px-6">
        <Link
          href={backHref}
          className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-medium text-white/80 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <div className="mx-auto flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-center font-loop-mono text-[11px] uppercase tracking-[0.08em] text-white/75">
          {question.company ? <span>{question.company}</span> : null}
          {question.section ? <span className="truncate">{question.section}</span> : null}
          {question.marks != null ? (
            <span>
              {question.marks} mark{question.marks === 1 ? "" : "s"}
            </span>
          ) : null}
        </div>
        <Link
          href={aptitudeEdutorialPath(question.slug)}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-white/10 px-3 text-[12px] font-medium text-white hover:bg-white/15"
        >
          <BookOpen className="h-3.5 w-3.5" /> Read
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-8 sm:px-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <LoopLogo className="h-7 w-auto" />
          <p className={cn("text-[13px] font-medium", DIFF[question.difficulty])}>
            {question.difficulty} · {question.kind.toUpperCase()}
          </p>
        </div>

        <p className={loopKicker}>
          {cat?.index ?? "—"} · {cat?.name ?? question.categoryId}
          {question.company ? ` · ${question.company}` : ""}
        </p>
        <h1 className="mt-2 font-loop text-[26px] font-medium tracking-[-0.03em] text-type sm:text-[30px]">
          {question.title}
        </h1>
        <p className="mt-5 whitespace-pre-wrap text-[16px] leading-relaxed text-type/90">{stem}</p>

        {isMcq ? (
          <ul className="mt-8 space-y-2.5">
            {question.options!.map((opt, i) => {
              const active = selected === i;
              const showCorrect = status !== "idle" && i === question.answerIndex;
              const showWrong = status === "wrong" && active;
              return (
                <li key={opt}>
                  <button
                    type="button"
                    disabled={status !== "idle"}
                    onClick={() => setSelected(i)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg border px-4 py-3.5 text-left text-[15px] transition",
                      active
                        ? "border-cobalt-500 bg-cobalt-500/10 text-type"
                        : "border-rule bg-loop-card text-quiet hover:border-type/20 hover:text-type",
                      showCorrect &&
                        "border-emerald-500 bg-emerald-500/10 text-type",
                      showWrong && "border-ember-500 bg-ember-500/10 text-type",
                    )}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current/20 font-loop-mono text-[12px]">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="flex-1">{opt}</span>
                    {showCorrect ? <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> : null}
                    {showWrong ? <X className="h-4 w-4 text-ember-600 dark:text-orange-400" /> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <label className="mt-8 block">
            <span className="font-loop-mono text-[11px] uppercase tracking-[0.14em] text-faint">
              Your answer
            </span>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={status !== "idle"}
              placeholder="Type your answer"
              className="mt-2 h-12 w-full rounded-lg border border-rule bg-loop-card px-4 text-[16px] text-type outline-none transition placeholder:text-faint focus:border-cobalt-500"
            />
          </label>
        )}

        {status === "correct" ? (
          <p className="mt-4 text-[14px] font-medium text-emerald-700 dark:text-emerald-400">
            Correct — saved to your Loop progress.
          </p>
        ) : null}
        {status === "wrong" ? (
          <p className="mt-4 text-[14px] font-medium text-ember-600 dark:text-orange-400">
            Not quite — attempt recorded. Open Read for the walkthrough.
          </p>
        ) : null}
        {status === "submitted" ? (
          <p className="mt-4 text-[14px] font-medium text-quiet">Answer saved.</p>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          {status === "idle" ? (
            <button
              type="button"
              onClick={() => void submit()}
              disabled={busy || (isMcq ? selected === null : !input.trim())}
              className={cn(loopBtn, "disabled:opacity-50")}
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit answer"}
            </button>
          ) : (
            <Link href={aptitudeEdutorialPath(question.slug)} className={loopBtn}>
              <BookOpen className="h-4 w-4" /> Read explanation
            </Link>
          )}
          <Link href={backHref} className={loopGhost}>
            Back to folder
          </Link>
        </div>
      </main>
    </div>
  );
}
