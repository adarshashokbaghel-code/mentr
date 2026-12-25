"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { useLoopNameGate } from "@/components/developer-pro/loop-name-dialog";
import { LoopLogo } from "@/components/developer-pro/devpro-mark";
import { LoopAvatar } from "@/components/developer-pro/profile/loop-avatar";
import { CompanyMark } from "@/components/developer-pro/sheet/company-mark";
import { DEVELOPER_PRO_PATH } from "@/lib/developer-pro";
import {
  aptitudeCategoryById,
  aptitudeCompanyPackById,
  aptitudeListPath,
  aptitudeSolvePath,
  aptitudeStem,
  aptitudeTopicTags,
  type AptitudeDeskQuery,
  type AptitudeQuestion,
} from "@/lib/developer-pro/aptitude";
import { recordLoopAttempt } from "@/lib/developer-pro/loop-client";
import { cn } from "@/lib/utils";
import { Check, ChevronLeft, ChevronRight, Loader2, RotateCcw, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const DIFF = {
  Easy: "text-cobalt-600",
  Medium: "text-cobalt-600",
  Hard: "text-ember-600",
} as const;

export function AptitudeSolveWorkspace({
  question,
  prevSlug,
  nextSlug,
  index,
  total,
  nav,
}: {
  question: AptitudeQuestion;
  prevSlug?: string;
  nextSlug?: string;
  index?: number;
  total?: number;
  nav?: AptitudeDeskQuery;
}) {
  const { user } = useAuth();
  const { guard, dialog } = useLoopNameGate();
  const cat = aptitudeCategoryById(question.categoryId);
  const pack = question.companyId ? aptitudeCompanyPackById(question.companyId) : undefined;
  const [selected, setSelected] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<"idle" | "correct" | "wrong" | "submitted">("idle");
  const [busy, setBusy] = useState(false);
  const [activeSlug, setActiveSlug] = useState(question.slug);

  if (activeSlug !== question.slug) {
    setActiveSlug(question.slug);
    setSelected(null);
    setInput("");
    setStatus("idle");
    setBusy(false);
  }

  const isMcq = question.kind === "mcq" && (question.options?.length ?? 0) > 0;
  const canGrade = isMcq && typeof question.answerIndex === "number";
  const stem = aptitudeStem(question);
  const topics = aptitudeTopicTags(question.tags);
  const backHref = aptitudeListPath(
    nav ?? {
      cat: question.companyId ? undefined : question.categoryId,
      company: question.companyId,
    },
  );
  const prevHref = prevSlug ? aptitudeSolvePath(prevSlug, nav) : undefined;
  const nextHref = nextSlug ? aptitudeSolvePath(nextSlug, nav) : undefined;

  async function submit() {
    if (busy) return;
    if (isMcq && selected === null) return;
    if (!isMcq && !input.trim()) return;
    guard(() => {
      void gradeAndSave();
    });
  }

  async function gradeAndSave() {
    if (busy) return;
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

  function retry() {
    setSelected(null);
    setInput("");
    setStatus("idle");
  }

  return (
    <div
      className="flex h-dvh max-h-dvh flex-col overflow-hidden bg-field text-type supports-[height:100svh]:h-svh supports-[height:100svh]:max-h-svh"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {dialog}
      <header className="flex min-h-12 shrink-0 items-center gap-2 border-b border-rule bg-loop-card px-2.5 pt-[env(safe-area-inset-top)] sm:min-h-14 sm:gap-3 sm:px-4">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 font-loop text-[12px] text-quiet transition hover:bg-field-2 hover:text-type"
          aria-label="Back to aptitude"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="sm:hidden">List</span>
          <span className="hidden sm:inline">Back to list</span>
        </Link>
        <div className="hidden h-4 w-px bg-rule sm:block" />
        <Link href={DEVELOPER_PRO_PATH} className="hidden sm:inline-flex" aria-label="Loop home">
          <LoopLogo plain className="loop-mark--lockup scale-90" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate font-loop text-[13px] font-medium tracking-[-0.02em] text-type sm:text-[14px]">
            {index && total ? `${index} of ${total}` : `Q${String(question.number).padStart(2, "0")}`}
            <span className="text-faint"> · </span>
            {question.title}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {prevHref ? (
            <Link
              href={prevHref}
              className="inline-flex h-8 items-center gap-0.5 rounded-md px-2 font-loop text-[12px] text-quiet transition hover:bg-field-2 hover:text-type"
              aria-label="Previous question"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Prev</span>
            </Link>
          ) : (
            <span className="inline-flex h-8 items-center px-2 font-loop text-[12px] text-faint">Prev</span>
          )}
          {nextHref ? (
            <Link
              href={nextHref}
              className="inline-flex h-8 items-center gap-0.5 rounded-md px-2 font-loop text-[12px] text-quiet transition hover:bg-field-2 hover:text-type"
              aria-label="Next question"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          ) : (
            <span className="inline-flex h-8 items-center px-2 font-loop text-[12px] text-faint">Next</span>
          )}
        </div>
        <Link
          href="/loop/profile"
          aria-label="Open Loop profile"
          title="Profile"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-rule transition hover:ring-cobalt-500"
        >
          {user ? (
            <LoopAvatar
              userId={user.id}
              name={user.parentProfile?.name || user.profile?.name || user.email}
              imageUrl={user.profileImageUrl || user.profile?.profileImageUrl || null}
              size={32}
            />
          ) : (
            <span className="font-loop text-[11px] text-quiet">Me</span>
          )}
        </Link>
      </header>

      <div className="flex min-h-0 flex-1 flex-col min-[900px]:flex-row">
        <section className="min-h-0 flex-[1.15] overflow-y-auto border-rule bg-loop-card px-4 py-5 sm:px-7 min-[900px]:border-r">
          <div className="flex flex-wrap items-center gap-2">
            {pack ? <CompanyMark src={pack.logo} name={pack.name} size="sm" variant="tile" /> : null}
            <p className="font-loop-mono text-[10px] uppercase tracking-[0.18em] text-cobalt-500">
              {cat?.index ?? "—"} · {cat?.name ?? question.categoryId}
              {question.company ? ` · ${question.company}` : ""}
              {question.section ? ` · ${question.section}` : ""}
            </p>
          </div>
          <h1 className="mt-3 font-loop text-[22px] font-medium tracking-[-0.03em] text-type sm:text-[28px]">
            {question.title}
          </h1>
          <p className={cn("mt-2 font-loop text-[13px] font-medium", DIFF[question.difficulty])}>
            {question.difficulty} · {question.kind.toUpperCase()}
            {question.marks != null ? ` · ${question.marks} mark${question.marks === 1 ? "" : "s"}` : ""}
          </p>
          {topics.length ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {topics.map((topic) => (
                <span
                  key={topic}
                  className="rounded-full bg-field px-2.5 py-1 font-loop text-[12px] text-quiet"
                >
                  {topic}
                </span>
              ))}
            </div>
          ) : null}
          <p className="mt-6 max-w-3xl whitespace-pre-wrap font-loop text-[16px] leading-7 text-type sm:text-[17px]">
            {stem}
          </p>

          {status !== "idle" ? (
            <div className="mt-8 max-w-3xl rounded-xl border border-rule bg-field px-4 py-4 sm:px-5">
              <p className="font-loop-mono text-[10px] uppercase tracking-[0.16em] text-cobalt-500">
                Explanation
              </p>
              {canGrade && typeof question.answerIndex === "number" && question.options ? (
                <p className="mt-2 font-loop text-[14px] font-medium text-type">
                  Answer · {String.fromCharCode(65 + question.answerIndex)}. {question.options[question.answerIndex]}
                </p>
              ) : null}
              <p className="mt-2 whitespace-pre-wrap font-loop text-[15px] leading-7 text-type/90">
                {question.explanation?.trim() || question.blurb}
              </p>
            </div>
          ) : (
            <p className="mt-8 max-w-3xl font-loop text-[13px] text-faint">
              Choose an option, then submit. The explanation opens here after you answer.
            </p>
          )}
        </section>

        <aside className="flex max-h-[52dvh] shrink-0 flex-col border-t border-rule bg-field min-[900px]:max-h-none min-[900px]:w-[min(460px,40%)] min-[900px]:border-l min-[900px]:border-t-0">
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
            <p className="font-loop-mono text-[10px] uppercase tracking-[0.16em] text-faint">
              {isMcq ? "Choose one" : "Your answer"}
            </p>
            {isMcq ? (
              <ul className="mt-3 space-y-2.5">
                {question.options!.map((opt, i) => {
                  const active = selected === i;
                  const showCorrect = status !== "idle" && i === question.answerIndex;
                  const showWrong = status === "wrong" && active;
                  return (
                    <li key={`${question.id}-${i}`}>
                      <button
                        type="button"
                        disabled={status !== "idle"}
                        onClick={() => setSelected(i)}
                        className={cn(
                          "flex min-h-14 w-full items-center gap-3 rounded-xl border px-3.5 py-3.5 text-left text-[15px] transition sm:text-[16px]",
                          active
                            ? "border-cobalt-500 bg-cobalt-500/10 text-type"
                            : "border-rule bg-loop-card text-quiet hover:border-type/20 hover:text-type",
                          showCorrect && "border-emerald-500 bg-emerald-500/10 text-type",
                          showWrong && "border-ember-500 bg-ember-500/10 text-type",
                        )}
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-current/20 font-loop-mono text-[12px]">
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span className="flex-1">{opt}</span>
                        {showCorrect ? <Check className="h-4 w-4 text-emerald-600" /> : null}
                        {showWrong ? <X className="h-4 w-4 text-ember-600" /> : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <label className="mt-3 block">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={status !== "idle"}
                  placeholder="Type your answer"
                  className="h-12 w-full rounded-lg border border-rule bg-loop-card px-4 text-[16px] text-type outline-none transition placeholder:text-faint focus:border-cobalt-500"
                />
              </label>
            )}

            {status === "correct" ? (
              <p className="mt-4 text-[13px] font-medium text-emerald-700">
                Correct — saved to your Loop progress.
              </p>
            ) : null}
            {status === "wrong" ? (
              <p className="mt-4 text-[13px] font-medium text-ember-600">
                Not quite — the explanation is on the left. Try again or move to the next question.
              </p>
            ) : null}
            {status === "submitted" ? (
              <p className="mt-4 text-[13px] font-medium text-quiet">Answer saved. Check the explanation on the left.</p>
            ) : null}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-rule bg-loop-card px-3 py-3 sm:px-4">
            {prevHref ? (
              <Link
                href={prevHref}
                className="inline-flex h-10 items-center justify-center rounded-[6px] border border-rule bg-loop-card px-3 font-loop text-[13px] font-medium text-type"
              >
                Previous
              </Link>
            ) : null}
            {status === "idle" ? (
              <button
                type="button"
                onClick={() => void submit()}
                disabled={busy || (isMcq ? selected === null : !input.trim())}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-[6px] bg-cobalt-600 px-4 font-loop text-[13px] font-medium text-white transition hover:bg-cobalt-600/90 disabled:opacity-50 sm:flex-none"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit answer"}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={retry}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[6px] border border-rule bg-loop-card px-3 font-loop text-[13px] font-medium text-type"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Try again
                </button>
                {nextHref ? (
                  <Link
                    href={nextHref}
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-[6px] bg-cobalt-600 px-4 font-loop text-[13px] font-medium text-white sm:flex-none"
                  >
                    Next question
                  </Link>
                ) : (
                  <Link
                    href={backHref}
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-[6px] bg-type px-4 font-loop text-[13px] font-medium text-field sm:flex-none"
                  >
                    Back to list
                  </Link>
                )}
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
