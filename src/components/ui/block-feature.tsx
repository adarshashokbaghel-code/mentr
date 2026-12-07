"use client";

import type { ReactNode } from "react";

import FeatureBuild from "@/components/ui/block-feature-utils/feature-build";
import FeatureMotion from "@/components/ui/block-feature-utils/feature-motion";
import FigmaOrbitRing from "@/components/ui/block-feature-utils/figma-orbit-ring";
import Tailwind from "@/components/ui/block-feature-utils/tailwind";
import { DEVELOPER_PRO_APTITUDE_PATH } from "@/lib/developer-pro";
import { cn } from "@/lib/utils";
import {
  IconBrandReact,
  IconBrandTypescript,
} from "@tabler/icons-react";
import { BookOpen, Calculator, Puzzle, Sparkle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

// ------------------------------ | PRIMITIVES | ------------------------------ //

function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "relative flex min-h-[288px] flex-col overflow-hidden rounded-[20px] border border-black/[0.06] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]",
        className,
      )}
    >
      {children}
    </article>
  );
}

function Title({ children }: { children: ReactNode }) {
  return (
    <h3 className="px-6 text-center font-loop text-[18px] leading-7 font-medium tracking-[-0.02em] text-type sm:text-[20px]">
      {children}
    </h3>
  );
}

// ------------------------------ | CARD 1 — MATH GRID | ------------------------------ //

function MathGrid() {
  const cols = 5;
  const rows = 3;
  const highlight = 1 * cols + 2;

  return (
    <div className="relative flex-1">
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
        <div
          className="grid [mask-image:radial-gradient(ellipse_75%_75%_at_50%_50%,#000_35%,transparent_88%)]"
          style={{
            gridTemplateColumns: `repeat(${cols}, 72px)`,
            gridTemplateRows: `repeat(${rows}, 72px)`,
          }}
        >
          {Array.from({ length: cols * rows }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "flex size-[72px] items-center justify-center border border-black/[0.09]",
                i === highlight && "bg-[#eef5ff]",
              )}
            >
              {i === highlight ? (
                <Calculator className="size-8 text-cobalt-600" strokeWidth={1.75} />
              ) : null}
            </div>
          ))}
        </div>
      </div>
      <Link
        href={`${DEVELOPER_PRO_APTITUDE_PATH}?cat=math`}
        className="absolute inset-x-0 bottom-4 z-[1] mx-auto w-fit font-loop-mono text-[11px] tracking-[0.14em] text-cobalt-600 uppercase hover:underline"
      >
        Open math →
      </Link>
    </div>
  );
}

// ------------------------------ | CARD 3 — PUZZLE ORBIT | ------------------------------ //

function PuzzleOrbit() {
  return (
    <div className="relative flex-1">
      <div className="absolute inset-0">
        <Image
          src="/developer-pro/aptitude/loop-track-logic.jpg"
          alt=""
          fill
          className="object-cover opacity-90"
          sizes="(max-width: 1024px) 100vw, 33vw"
        />
        <div className="absolute inset-0 bg-white/55 backdrop-blur-[1px]" />
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative h-[122px] w-[229px] shrink-0">
          <FigmaOrbitRing className="absolute top-[13px] left-0 h-[109px] w-[229px] text-type" />
          <div className="absolute top-2 left-1/2 flex h-[80px] w-[64px] -translate-x-1/2 items-center justify-center rounded-2xl border border-black/10 bg-white shadow-md">
            <Puzzle className="size-8 text-cobalt-600" strokeWidth={1.75} />
          </div>
          <Sparkle className="absolute top-[68px] left-[188px] size-[13px] fill-type text-type" />
          <Sparkle className="absolute top-[100px] left-[32px] size-[11px] fill-type text-type" />
        </div>
      </div>
      <Link
        href={`${DEVELOPER_PRO_APTITUDE_PATH}?cat=logical`}
        className="absolute inset-x-0 bottom-4 z-[1] mx-auto w-fit font-loop-mono text-[11px] tracking-[0.14em] text-cobalt-600 uppercase hover:underline"
      >
        Open puzzles →
      </Link>
    </div>
  );
}

// ------------------------------ | CARD 4 — MCQ EDITOR | ------------------------------ //

function McqEditor() {
  const lines: ReactNode[] = [
    <>
      <span className="text-cobalt-600">Stem</span>
      <span className="text-quiet"> · Ratio Mixture</span>
    </>,
    <>
      <span className="text-faint">A</span> <span className="text-type">24%</span>
      <span className="text-faint">   B</span> <span className="text-type">28%</span>
    </>,
    <>
      <span className="text-emerald-600">C</span>{" "}
      <span className="font-medium text-emerald-700">30%</span>
      <span className="text-faint">   D</span> <span className="text-type">32%</span>
    </>,
    <>
      <span className="text-quiet">→ edutorial: why C wins</span>
    </>,
  ];

  return (
    <div className="relative flex-1">
      <div
        aria-hidden
        className="absolute right-6 bottom-2 left-6 h-40 rounded-3xl bg-cobalt-500/15 blur-2xl"
      />
      <div className="absolute right-4 -bottom-6 left-[-14px] overflow-hidden rounded-2xl border border-b-0 border-black/[0.07] bg-white shadow-[0_-8px_30px_rgba(16,24,40,0.06)]">
        <div className="flex items-center justify-between px-4 py-3 pl-6">
          <div className="flex items-center gap-4">
            <div className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-red-400" />
              <span className="size-2.5 rounded-full bg-amber-400" />
              <span className="size-2.5 rounded-full bg-green-400" />
            </div>
            <span className="font-loop text-xs text-quiet">mcq · try one</span>
          </div>
          <span className="font-loop-mono text-[10px] tracking-[0.12em] text-faint uppercase">
            Aptitude
          </span>
        </div>
        <div className="border-t border-black/[0.06]" />
        <pre className="overflow-hidden px-5 py-4 font-loop-mono text-[13px] leading-6 text-type">
          {lines.map((line, i) => (
            <div key={i} className="whitespace-pre">
              {line}
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}

// ------------------------------ | CARD 5 — TRACK BELT | ------------------------------ //

const TECH_BELT_PATH =
  "M-40 172C20 172 55 112 185.5 112C316 112 351 172 411 172";
const TECH_BELT_DURATION = 22;
const TECH_BELT_RIDERS = 6;

const trackIcons = [
  {
    name: "math",
    node: <Calculator className="size-7 text-white" strokeWidth={1.75} />,
    bg: "bg-cobalt-600",
  },
  {
    name: "ts",
    node: <IconBrandTypescript className="size-8 text-white" />,
    bg: "bg-[#3178C6]",
  },
  {
    name: "puzzle",
    node: <Puzzle className="size-7 text-white" strokeWidth={1.75} />,
    bg: "bg-neutral-950",
  },
  {
    name: "react",
    node: <IconBrandReact className="size-8 text-white" />,
    bg: "bg-[#5ED3F0]",
  },
  {
    name: "book",
    node: <BookOpen className="size-7 text-white" strokeWidth={1.75} />,
    bg: "bg-neutral-950",
  },
  {
    name: "tailwind",
    node: <Tailwind className="size-8 text-white" />,
    bg: "bg-[#38BDF8]",
  },
];

function TrackBelt() {
  const step = TECH_BELT_DURATION / TECH_BELT_RIDERS;

  return (
    <div className="relative flex-1">
      <svg
        viewBox="0 0 371 258"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
        className="absolute inset-0 h-full w-full motion-reduce:hidden"
      >
        {Array.from({ length: TECH_BELT_RIDERS }).map((_, i) => {
          const icon = trackIcons[i % trackIcons.length]!;
          return (
            <g key={`${icon.name}-${i}`}>
              <animateMotion
                dur={`${TECH_BELT_DURATION}s`}
                begin={`${-i * step}s`}
                repeatCount="indefinite"
                calcMode="linear"
                rotate="auto"
                path={TECH_BELT_PATH}
              />
              <foreignObject
                x="-30"
                y="-30"
                width="60"
                height="60"
                className="overflow-visible"
              >
                <div
                  className={cn(
                    "flex size-[65px] items-center justify-center rounded-[18px] shadow-[0_16px_32px_rgba(16,24,40,0.22)]",
                    icon.bg,
                  )}
                >
                  {icon.node}
                </div>
              </foreignObject>
            </g>
          );
        })}
      </svg>

      <div
        aria-hidden
        className="absolute inset-0 hidden items-center justify-center gap-3 motion-reduce:flex"
      >
        {trackIcons.map((icon) => (
          <div
            key={icon.name}
            className={cn(
              "flex size-[52px] items-center justify-center rounded-[16px] shadow-md",
              icon.bg,
            )}
          >
            {icon.node}
          </div>
        ))}
      </div>
    </div>
  );
}

// ------------------------------ | FEATURE | ------------------------------ //

export default function Feature() {
  return (
    <section className="w-full">
      <div className="mx-auto flex w-full flex-col gap-5">
        <div className="grid gap-5 lg:grid-cols-[1fr_1.25fr_1fr]">
          <Card className="pt-8">
            <Title>Mathematical ability for timed OAs</Title>
            <MathGrid />
          </Card>

          <Card>
            <h3 className="sr-only">Attempt then edutorial</h3>
            <FeatureBuild className="h-auto w-full" />
          </Card>

          <Card className="pb-10 pt-2">
            <PuzzleOrbit />
            <Title>Logical seating &amp; pseudocode puzzles</Title>
          </Card>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <Card className="min-h-[264px] pt-6">
            <Title>MCQ + input stems. Edutorial next.</Title>
            <McqEditor />
          </Card>

          <Card className="min-h-[264px]">
            <h3 className="sr-only">
              Math, logical, verbal, company packs, and edutorial on Loop
            </h3>
            <TrackBelt />
          </Card>

          <Card className="min-h-[264px]">
            <h3 className="sr-only">Company aptitude packs</h3>
            <FeatureMotion className="h-auto w-full" />
          </Card>
        </div>
      </div>
    </section>
  );
}
