"use client";

import "@/components/developer-pro/edutorial/edutorial.css";
import { CodeWalkthrough } from "@/components/developer-pro/edutorial/code-walkthrough";
import { EdutorialHeroVideo } from "@/components/developer-pro/edutorial/edutorial-hero-video";
import {
  AmazonBoxesDiagram,
  AmazonLagDiagram,
  AmazonMemoryDiagram,
  AmazonMexDiagram,
  AmazonParcelsDiagram,
  AmazonPowerDiagram,
  AmazonRewardsDiagram,
  AmazonWinnersDiagram,
  ExtremumSubarrayDiagram,
  GoogleBinaryRootDiagram,
  GoogleBwRootDiagram,
  GoogleRbwRootDiagram,
  KnapsackMitmDiagram,
  LayerBreachDiagram,
  GcdPartitionDiagram,
  GrossValueDiagram,
  HighLoadWindowDiagram,
  MsDollarSepDiagram,
  MsSameSumDiagram,
  NetworkRecoveryDiagram,
  PathDsuDiagram,
  SpecialSubseqDiagram,
  StringSwapDiagram,
  XorTrieDiagram,
} from "@/components/developer-pro/edutorial/edutorial-diagrams";
import { loopFrame } from "@/components/developer-pro/loop-ui";
import {
  EDUTORIAL_TOC,
  type EditorialApproach,
  type EditorialLang,
  type EditorialProblem,
  solvePath,
} from "@/lib/developer-pro/editorials";
import { sheetProblemPath } from "@/lib/developer-pro";
import { cn } from "@/lib/utils";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

export function EdutorialView({ problem }: { problem: EditorialProblem }) {
  const [lang, setLang] = useState<EditorialLang>("python");
  const [activeId, setActiveId] = useState<string>(EDUTORIAL_TOC[0].id);
  const brute = problem.approaches[0];
  const optimal = problem.approaches[1];

  useEffect(() => {
    const ids = EDUTORIAL_TOC.map((t) => t.id);
    const update = () => {
      const marker = window.scrollY + Math.min(160, window.innerHeight * 0.22);
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.offsetTop <= marker) current = id;
      }
      setActiveId(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [problem.slug]);

  return (
    <div className="edutorial-page w-full pb-20 sm:pb-24">
      <header className="edutorial-chrome">
        <div className={cn(loopFrame, "py-5 sm:py-7 min-[1025px]:py-9")}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={sheetProblemPath({
                companyId: problem.companyId,
                slug: problem.slug,
              })}
              className="inline-flex items-center gap-2 font-loop text-[12px] text-[var(--edu-mute)] transition hover:text-[var(--edu-ink)] sm:text-[13px]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to sheet
            </Link>
            <Link href={solvePath(problem.slug)} className="edutorial-btn">
              Solve in editor
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <p className="edutorial-label edutorial-label--cobalt mt-5 sm:mt-7">
            {problem.sittingLabel
              ? `${problem.company} · ${problem.role} · ${problem.sittingLabel}`
              : `${problem.company} · ${problem.role} · ${problem.place}`}
          </p>

          <h1 className="edutorial-title mt-2 max-w-4xl font-loop text-[clamp(24px,6vw,48px)] leading-[1.12] sm:mt-3">
            {problem.title}
          </h1>

          <p className="mt-4 max-w-2xl font-loop text-[16px] leading-7 text-[color-mix(in_srgb,var(--edu-ink)_72%,transparent)]">
            {problem.promise}
          </p>
          <p className="mt-2 max-w-2xl font-loop text-[15px] leading-7 text-[var(--edu-mute)]">
            {problem.description}
          </p>

          <EdutorialHeroVideo
            youtubeId={problem.youtubeId}
            title={problem.title}
            company={problem.company}
          />

          <div className="mt-5 flex flex-wrap gap-2">
            {problem.tags.map((tag) => (
              <span key={tag} className="edutorial-tag">
                {tag}
              </span>
            ))}
            <span className="edutorial-tag">{problem.difficulty}</span>
            <span className="edutorial-tag">{problem.pattern}</span>
          </div>

          <dl className="edutorial-meta mt-8">
            <SoftFact label="Time" value={problem.timeLimit} />
            <SoftFact label="Score" value={problem.maxScore} />
            <SoftFact label="Difficulty" value={problem.difficulty} />
            <SoftFact label="Pattern" value={problem.pattern} />
          </dl>
        </div>
      </header>

      <div className={cn(loopFrame, "mt-10")}>
        <nav aria-label="On this page" className="mb-8 min-[1100px]:hidden">
          <div className="edutorial-toc-mobile touch-pan-x" data-lenis-prevent>
            {EDUTORIAL_TOC.map((item, i) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                data-active={activeId === item.id}
                className="edutorial-toc-chip"
              >
                [{String(i + 1).padStart(2, "0")}] {item.label}
              </a>
            ))}
          </div>
        </nav>

        <div className="grid gap-12 min-[1100px]:grid-cols-[200px_minmax(0,1fr)] min-[1100px]:gap-16">
          <aside className="hidden min-[1100px]:block">
            <nav aria-label="Reading path" className="edutorial-toc sticky top-[118px] self-start">
              <p className="edutorial-label">Editorial path</p>
              <ol className="mt-5">
                {EDUTORIAL_TOC.map((item, i) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      data-active={activeId === item.id}
                      className="edutorial-toc-link font-loop text-[14px] leading-5"
                    >
                      <span className="edutorial-toc-idx">[{String(i + 1).padStart(2, "0")}]</span>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ol>
              <Link href={solvePath(problem.slug)} className="edutorial-btn edutorial-btn--ink mt-8 w-full text-[13px]">
                Open editor
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </nav>
          </aside>

          <article className="edutorial-article">
            <Block id="background" step="01" title="Background">
              {problem.background.map((p) => (
                <p key={p} className="edutorial-prose mt-3 first:mt-0">
                  {p}
                </p>
              ))}
            </Block>

            <Block id="problem" step="02" title="The problem">
              {problem.statement.map((p) => (
                <p key={p} className="edutorial-prose edutorial-prose-ink mt-3 first:mt-0">
                  {p}
                </p>
              ))}
              <div className="edutorial-rule-block mt-7">
                <p className="edutorial-label edutorial-label--cobalt">In plain words</p>
                {problem.plainTalk.map((p) => (
                  <p key={p} className="mt-2 font-loop text-[15px] leading-7 text-[var(--edu-ink)]">
                    {p}
                  </p>
                ))}
              </div>
            </Block>

            <Block id="io" step="03" title="Input, output, and limits">
              <div className="edutorial-io">
                <div className="edutorial-io-grid">
                  <IoCol title="Input" items={problem.inputFormat} />
                  <IoCol title="Output" items={problem.outputFormat} />
                  <IoCol title="Constraints" items={problem.constraints} mono />
                </div>
                <div className="edutorial-sample">
                  <p className="edutorial-label" style={{ color: "rgba(255,255,255,0.45)" }}>
                    {problem.examples[0]?.title ?? "Sample"}
                  </p>
                  <pre className="edutorial-sample-pre">
                    {problem.examples[0]
                      ? `Input:\n${problem.examples[0].input}\n\nOutput:\n${problem.examples[0].output}`
                      : ""}
                  </pre>
                  {problem.examples[0]?.note && (
                    <p className="mt-3 font-loop text-[13px] leading-6 text-[var(--edu-on-dark)]">
                      {problem.examples[0].note}
                    </p>
                  )}
                </div>
              </div>
            </Block>

            <Block id="intuition" step="04" title="Intuition">
              <p className="edutorial-prose">
                Before code, steal the one idea that makes the problem feel small.
              </p>
              <ol className="mt-5">
                {problem.intuition.map((line, i) => (
                  <li key={line} className="edutorial-row">
                    <span className="edutorial-idx">[{String(i + 1).padStart(2, "0")}]</span>
                    <p className="font-loop text-[15px] leading-7 text-[var(--edu-ink)]">{line}</p>
                  </li>
                ))}
              </ol>
            </Block>

            <Block id="picture" step="05" title="Picture it">
              <p className="edutorial-prose">{problem.pictureCaption}</p>
              <div className="edutorial-board-frame mt-5">
                <div className="border-b border-[var(--edu-line)] px-4 py-2.5">
                  <p className="edutorial-label">Whiteboard</p>
                </div>
                <Diagram diagram={problem.diagram} />
              </div>
            </Block>

            {brute && <ApproachBlock step="06" approach={brute} lang={lang} onLangChange={setLang} />}
            {optimal && (
              <ApproachBlock step="07" approach={optimal} lang={lang} onLangChange={setLang} optimal />
            )}

            <Block id="wrap" step="08" title="Wrap-up">
              <div className="grid gap-10 min-[800px]:grid-cols-2">
                <div>
                  <p className="edutorial-label" style={{ color: "#b45309" }}>
                    Easy mistakes
                  </p>
                  <ul className="mt-4 space-y-3">
                    {problem.pitfalls.map((p) => (
                      <li key={p} className="font-loop text-[14px] leading-6 text-[color-mix(in_srgb,var(--edu-ink)_75%,transparent)]">
                        — {p}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="edutorial-label edutorial-label--cobalt">Before you submit</p>
                  <ul className="mt-4 space-y-3">
                    {problem.checklist.map((p, i) => (
                      <li key={p} className="flex gap-3 font-loop text-[14px] leading-6 text-[var(--edu-ink)]">
                        <span className="edutorial-idx">[{String(i + 1).padStart(2, "0")}]</span>
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="edutorial-footer-cta">
                <div className="min-w-0 max-w-xl">
                  <p className="edutorial-label">Source</p>
                  <p className="mt-2 font-loop text-[14px] leading-6 text-[color-mix(in_srgb,var(--edu-ink)_72%,transparent)]">
                    {problem.sourceNote}
                  </p>
                </div>
                <Link href={solvePath(problem.slug)} className="edutorial-btn shrink-0">
                  Solve in editor
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Block>
          </article>
        </div>
      </div>
    </div>
  );
}

function Diagram({ diagram }: { diagram: EditorialProblem["diagram"] }) {
  if (diagram === "path-dsu") return <PathDsuDiagram />;
  if (diagram === "xor-trie") return <XorTrieDiagram />;
  if (diagram === "string-swap") return <StringSwapDiagram />;
  if (diagram === "gcd-partition") return <GcdPartitionDiagram />;
  if (diagram === "special-subseq") return <SpecialSubseqDiagram />;
  if (diagram === "network-recovery") return <NetworkRecoveryDiagram />;
  if (diagram === "gross-value") return <GrossValueDiagram />;
  if (diagram === "amazon-memory") return <AmazonMemoryDiagram />;
  if (diagram === "amazon-parcels") return <AmazonParcelsDiagram />;
  if (diagram === "amazon-boxes") return <AmazonBoxesDiagram />;
  if (diagram === "amazon-winners") return <AmazonWinnersDiagram />;
  if (diagram === "amazon-power") return <AmazonPowerDiagram />;
  if (diagram === "amazon-rewards") return <AmazonRewardsDiagram />;
  if (diagram === "amazon-lag") return <AmazonLagDiagram />;
  if (diagram === "amazon-mex") return <AmazonMexDiagram />;
  if (diagram === "extremum-subarray") return <ExtremumSubarrayDiagram />;
  if (diagram === "knapsack-mitm") return <KnapsackMitmDiagram />;
  if (diagram === "layer-breach") return <LayerBreachDiagram />;
  if (diagram === "google-binary-root") return <GoogleBinaryRootDiagram />;
  if (diagram === "google-bw-root") return <GoogleBwRootDiagram />;
  if (diagram === "google-rbw-root") return <GoogleRbwRootDiagram />;
  if (diagram === "ms-dollar-sep") return <MsDollarSepDiagram />;
  if (diagram === "ms-same-sum") return <MsSameSumDiagram />;
  return <HighLoadWindowDiagram />;
}

function ApproachBlock({
  step,
  approach,
  lang,
  onLangChange,
  optimal,
}: {
  step: string;
  approach: EditorialApproach;
  lang: EditorialLang;
  onLangChange: (lang: EditorialLang) => void;
  optimal?: boolean;
}) {
  const lines = approach.code[lang];
  const filename = optimal
    ? lang === "python"
      ? "optimal.py"
      : "optimal.js"
    : lang === "python"
      ? "brute.py"
      : "brute.js";

  return (
    <Block id={approach.id} step={step} title={approach.title}>
      <div className={cn("edutorial-approach", optimal && "edutorial-approach--optimal")}>
        <div className="edutorial-approach-head">
          <span className={cn("edutorial-label", optimal ? "edutorial-label--cobalt" : undefined)}>
            {approach.badge}
          </span>
          <span className="font-loop text-[13px] text-[var(--edu-mute)]">{approach.vibe}</span>
        </div>

        <div className="edutorial-approach-body">
          <p className="edutorial-prose">{approach.whyTry}</p>

          <div className="mt-6">
            <p className="edutorial-label">Algorithm</p>
            <ol className="mt-3">
              {approach.steps.map((s, i) => (
                <li key={s} className="edutorial-row">
                  <span className="edutorial-idx">[{String(i + 1).padStart(2, "0")}]</span>
                  <p className="font-loop text-[14px] leading-6 text-[var(--edu-ink)]">{s}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="edutorial-stats">
            <Mini note="Works when" body={approach.worksWhen} />
            <Mini note="Breaks when" body={approach.breaksWhen} />
            <Mini note="Complexity" body={approach.complexity} />
          </div>

          {approach.complexityProblem && approach.complexityProblem.length > 0 && (
            <div className="edutorial-warn">
              <p className="edutorial-label">Why this fails in an OA</p>
              <ul className="mt-3 space-y-2">
                {approach.complexityProblem.map((line) => (
                  <li key={line} className="font-loop text-[14px] leading-6 text-[var(--edu-ink)]">
                    — {line}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {approach.interviewFix && approach.interviewFix.length > 0 && (
            <div className="mt-6 border-t border-[var(--edu-line)] pt-5">
              <p className="edutorial-label edutorial-label--cobalt">Interview walkthrough</p>
              <ol className="mt-3">
                {approach.interviewFix.map((line, i) => (
                  <li key={line} className="edutorial-row">
                    <span className="edutorial-idx">[{String(i + 1).padStart(2, "0")}]</span>
                    <p className="font-loop text-[14px] leading-6 text-[var(--edu-ink)]">{line}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4">
        <CodeWalkthrough lines={lines} filename={filename} lang={lang} onLangChange={onLangChange} />
      </div>
    </Block>
  );
}

function Block({
  id,
  step,
  title,
  children,
}: {
  id: string;
  step: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="edutorial-section">
      <div className="edutorial-section-h">
        <span className="edutorial-idx">[{step}]</span>
        <h2 className="font-loop text-[clamp(24px,2.4vw,32px)] font-normal tracking-[-0.02em] text-[var(--edu-ink)]">
          {title}
        </h2>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function SoftFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="edutorial-meta-cell">
      <dt className="edutorial-label">{label}</dt>
      <dd className="mt-2 font-loop text-[14px] leading-5 text-[var(--edu-ink)]">{value}</dd>
    </div>
  );
}

function IoCol({
  title,
  items,
  mono,
}: {
  title: string;
  items: string[];
  mono?: boolean;
}) {
  return (
    <div className="edutorial-io-col">
      <p className="edutorial-label">{title}</p>
      <ul
        className={cn(
          "mt-3 space-y-2 text-[color-mix(in_srgb,var(--edu-ink)_78%,transparent)]",
          mono ? "font-loop-mono text-[12px] leading-5" : "font-loop text-[13px] leading-5",
        )}
      >
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function Mini({ note, body }: { note: string; body: string }) {
  return (
    <div className="edutorial-stat">
      <p className="edutorial-label">{note}</p>
      <p className="mt-2 font-loop text-[13px] leading-5 text-[var(--edu-ink)]">{body}</p>
    </div>
  );
}
