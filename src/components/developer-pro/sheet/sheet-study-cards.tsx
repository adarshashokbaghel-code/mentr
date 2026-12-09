"use client";

import type { SheetCompany, SheetProblem } from "@/lib/developer-pro/sheet";
import { DEVELOPER_PRO_SHEET_PATH } from "@/lib/developer-pro";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useId, useState, type ReactNode } from "react";

type PromoDef = {
  key: string;
  art: string;
  theme: PromoTheme;
  kicker: string;
  title: string;
  sub: string;
  href?: string;
  as?: "button";
  onClick?: () => void;
};

/**
 * Six distinct LeetCode-style promo tiles.
 * Continuous auto-scroll marquee; pauses on hover / focus.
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
  const uid = useId();

  const cards: PromoDef[] = [
    {
      key: "oa",
      href: DEVELOPER_PRO_SHEET_PATH,
      art: "/loop/sheet-cards/01-cream.jpg",
      theme: "cream",
      kicker: "Company pack",
      title: "Timed OA practice",
      sub: `${company.name} · browser sitting`,
    },
    {
      key: "hot",
      as: "button",
      onClick: onShowHot,
      art: "/loop/sheet-cards/05-ember.jpg",
      theme: "ember",
      kicker: `${hotCount} trending`,
      title: `Hot in ${company.name}`,
      sub: "High-signal pack picks",
    },
    {
      key: "editorial",
      href: editorialHref ?? "#main-content",
      art: "/loop/sheet-cards/03-forest.jpg",
      theme: "forest",
      kicker: "Interview crash course",
      title: featured?.title ?? "Editorial walkthrough",
      sub: "Pattern · samples · optimal",
    },
    {
      key: "dsa",
      href: "#main-content",
      art: "/loop/sheet-cards/04-indigo.jpg",
      theme: "indigo",
      kicker: "Loop crash course",
      title: "Data structures & algorithms",
      sub: company.focus,
    },
    {
      key: "practice",
      href: solveHref ?? "#main-content",
      art: "/loop/sheet-cards/02-navy.jpg",
      theme: "navy",
      kicker: "Practice anywhere",
      title: "Loop at your fingertips",
      sub: featured?.pattern ?? "Open the editor",
    },
    {
      key: "pack",
      href: "#main-content",
      art: "/loop/sheet-cards/06-cobalt.jpg",
      theme: "cobalt",
      kicker: "This pack",
      title: company.name,
      sub: company.focus,
    },
  ];

  // Duplicate strip so translateX(-50%) loops seamlessly
  const loop = [...cards, ...cards];

  return (
    <div className="sheet-marquee min-w-0 w-full max-w-full" aria-label="Study shortcuts">
      <div className="sheet-marquee-track flex w-max gap-3 py-1">
        {loop.map((card, i) => (
          <PromoCard
            key={`${uid}-${card.key}-${i}`}
            art={card.art}
            theme={card.theme}
            kicker={card.kicker}
            title={card.title}
            sub={card.sub}
            href={card.href}
            as={card.as}
            onClick={card.onClick}
            ariaHidden={i >= cards.length}
          />
        ))}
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
  ariaHidden,
}: {
  art: string;
  theme: PromoTheme;
  kicker: string;
  title: string;
  sub: string;
  href?: string;
  as?: "button";
  onClick?: () => void;
  ariaHidden?: boolean;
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
        tabIndex={ariaHidden ? -1 : undefined}
        aria-hidden={ariaHidden || undefined}
        className={cn("sheet-promo group text-left", `sheet-promo--${theme}`)}
      >
        {body}
      </button>
    );
  }

  return (
    <Link
      href={href ?? "#"}
      tabIndex={ariaHidden ? -1 : undefined}
      aria-hidden={ariaHidden || undefined}
      className={cn("sheet-promo group", `sheet-promo--${theme}`)}
    >
      {body}
    </Link>
  );
}
