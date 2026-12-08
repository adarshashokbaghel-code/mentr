"use client";

import type { SheetCompany, SheetProblem } from "@/lib/developer-pro/sheet";
import { DEVELOPER_PRO_OA_PATH } from "@/lib/developer-pro";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useState, type ReactNode } from "react";

/**
 * Six distinct LeetCode-style promo tiles.
 * Art is background-only; copy is HTML so it can move to admin later.
 */
export function SheetStudyCards({
  company,
  hotCount,
  featured,
  onShowHot,
}: {
  company: SheetCompany;
  hotCount: number;
  featured: SheetProblem | null;
  onShowHot: () => void;
}) {
  const editorialHref = featured?.editorialHref;
  const solveHref = featured?.solveHref;

  return (
    <div className="relative overflow-visible">
      <div
        className={cn(
          "flex gap-3 overflow-x-auto overflow-y-visible py-1 pb-2",
          "snap-x snap-mandatory scroll-smooth",
          "[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        )}
      >
        <PromoCard
          href={DEVELOPER_PRO_OA_PATH}
          art="/loop/sheet-cards/01-cream.jpg"
          theme="cream"
          kicker="Placement Lab"
          title="Timed OA drive"
          sub={`${company.name} · browser sitting`}
        />

        <PromoCard
          as="button"
          onClick={onShowHot}
          art="/loop/sheet-cards/05-ember.jpg"
          theme="ember"
          kicker={`${hotCount} trending`}
          title={`Hot in ${company.name}`}
          sub="High-signal pack picks"
        />

        <PromoCard
          href={editorialHref ?? "#main-content"}
          art="/loop/sheet-cards/03-forest.jpg"
          theme="forest"
          kicker="Interview crash course"
          title={featured?.title ?? "Editorial walkthrough"}
          sub="Pattern · samples · optimal"
        />

        <PromoCard
          href="#main-content"
          art="/loop/sheet-cards/04-indigo.jpg"
          theme="indigo"
          kicker="Loop crash course"
          title="Data structures & algorithms"
          sub={company.focus}
        />

        <PromoCard
          href={solveHref ?? "#main-content"}
          art="/loop/sheet-cards/02-navy.jpg"
          theme="navy"
          kicker="Practice anywhere"
          title="Loop at your fingertips"
          sub={featured?.pattern ?? "Open the editor"}
        />

        <PromoCard
          href="#main-content"
          art="/loop/sheet-cards/06-cobalt.jpg"
          theme="cobalt"
          kicker="This pack"
          title={company.name}
          sub={company.focus}
        />
      </div>
    </div>
  );
}

type PromoTheme = "cream" | "navy" | "forest" | "indigo" | "ember" | "cobalt";

function PromoCard({
  art,
  theme,
  kicker,
  title,
  sub,
  href,
  as,
  onClick,
}: {
  art: string;
  theme: PromoTheme;
  kicker: string;
  title: string;
  sub: string;
  href?: string;
  as?: "button";
  onClick?: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const body: ReactNode = (
    <>
      {!loaded && !failed ? <span className="sheet-promo-skel" aria-hidden /> : null}
      {!failed ? (
        <img
          src={art}
          alt=""
          className={cn("sheet-promo-art", loaded && "is-loaded")}
          draggable={false}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => {
            setFailed(true);
            setLoaded(true);
          }}
        />
      ) : null}
      <div className={cn("sheet-promo-shade", `sheet-promo-shade--${theme}`)} />
      <div className={cn("sheet-promo-copy font-loop", `sheet-promo-copy--${theme}`)}>
        <p className="sheet-promo-kicker">{kicker}</p>
        <p className="sheet-promo-title line-clamp-2">{title}</p>
        <p className="sheet-promo-sub line-clamp-1">{sub}</p>
      </div>
    </>
  );

  if (as === "button") {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn("sheet-promo snap-start group text-left", `sheet-promo--${theme}`)}
      >
        {body}
      </button>
    );
  }

  return (
    <Link
      href={href ?? "#"}
      className={cn("sheet-promo snap-start group", `sheet-promo--${theme}`)}
    >
      {body}
    </Link>
  );
}
