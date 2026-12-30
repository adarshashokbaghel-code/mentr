"use client";

import { cn } from "@/lib/utils";
import { ArrowRight, Check, ClipboardList, Crown, Lock, UsersRound } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

function CardBody({
  Icon,
  tone,
  title,
  tag,
  body,
  points,
  cta,
  premium,
  primary,
}: {
  Icon: typeof Lock;
  tone: string;
  title: string;
  tag: ReactNode;
  body: string;
  points: string[];
  cta: string;
  premium: boolean;
  primary?: boolean;
}) {
  return (
    <>
      <span className="flex items-start justify-between gap-3">
        <span className={cn("flex h-10 w-10 items-center justify-center rounded-lg", premium ? "bg-ink text-[#e8c36a]" : tone)}>
          <Icon className="h-5 w-5" />
        </span>
        {tag}
      </span>
      <span className="mt-4 block text-base font-semibold text-ink">{title}</span>
      <span className="mt-1 block text-sm leading-relaxed text-muted">{body}</span>
      <span className="mt-3 mb-5 block space-y-1.5">
        {points.map((p) => (
          <span key={p} className="flex items-start gap-2 text-[13px] text-ink/80">
            <Check className={cn("mt-0.5 h-3.5 w-3.5 shrink-0", premium ? "text-[#a87a1c]" : "text-sage")} strokeWidth={2.5} />
            {p}
          </span>
        ))}
      </span>
      <span
        className={cn(
          "mt-auto flex h-10 w-full items-center justify-center gap-2 rounded-md text-[13px] font-semibold transition",
          primary
            ? premium
              ? "bg-ink text-[#e8c36a] group-hover:bg-ink/90"
              : "bg-coral text-white group-hover:bg-coral-dark"
            : "border border-hairline bg-white text-ink group-hover:border-ink/30",
        )}
      >
        {cta}
        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
      </span>
    </>
  );
}

const tagCls = "inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold";

export function FindParentsSection({ premium, onDirectory }: { premium: boolean; onDirectory: () => void }) {
  const card = cn(
    "group flex flex-col rounded-lg border bg-white p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral sm:p-5",
    premium ? "border-[#e6d7b0] hover:border-[#c9a24a]" : "border-hairline hover:border-ink/25 hover:shadow-[0_8px_20px_rgba(26,35,28,0.06)]",
  );
  return (
    <section className="rounded-xl border border-hairline bg-white p-4 shadow-[0_8px_24px_rgba(26,35,28,0.05)] sm:p-5">
      <h2 className="text-lg font-semibold tracking-tight text-ink">Find parents yourself</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        {premium
          ? "Pitch as many parent posts as you like, or reach out from the parent directory."
          : "You can pitch 2 parent posts a day. If a parent accepts, their name stays hidden until Premium."}
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Link href="/board" className={card}>
          <CardBody
            Icon={ClipboardList}
            tone="bg-coral-wash text-coral-dark"
            title="Requirements board"
            tag={
              <span className={cn(tagCls, premium ? "bg-[#fbf1dc] text-[#8a6112]" : "bg-sage-wash text-[#22805a]")}>
                {premium ? "Unlimited pitches" : "2 pitches a day"}
              </span>
            }
            body="See what parents are looking for and send a pitch to the ones that fit you."
            points={premium ? ["Every parent post is open", "See the parent once they accept"] : ["Browse the newest open posts", "Pitch with a short message"]}
            cta="Open the board"
            premium={premium}
            primary={!premium}
          />
        </Link>
        <button type="button" onClick={onDirectory} className={card}>
          <CardBody
            Icon={UsersRound}
            tone="bg-lavender text-[#5b4a9e]"
            title="Parent directory"
            tag={
              premium ? (
                <span className={cn(tagCls, "bg-[#fbf1dc] text-[#8a6112]")}>5 reveals a day</span>
              ) : (
                <span className={cn(tagCls, "bg-ink text-[#e8c36a]")}>
                  <Lock className="h-3 w-3" />
                  Premium
                </span>
              )
            }
            body="Browse parents who joined Mentr and reach out to them directly."
            points={["Search and filter by board", "Contact stays open for 2 hours"]}
            cta={premium ? "Browse parents" : "Unlock with Premium"}
            premium={premium}
            primary={premium}
          />
        </button>
      </div>
      {premium ? (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
          <Crown className="h-3.5 w-3.5 shrink-0 text-[#a87a1c]" />
          Your 5 daily reveals are shared between the board and the directory.
        </p>
      ) : null}
    </section>
  );
}
