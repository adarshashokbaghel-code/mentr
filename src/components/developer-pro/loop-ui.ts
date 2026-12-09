/** Shared Tailwind classes for Loop inner pages. Colors live in the theme, not in custom CSS. */
export const loopPage =
  "loop-ground min-h-screen min-w-0 overflow-x-clip font-loop text-type antialiased";

/** Sisyphus inset: 80px from each side, held to 1512px on very wide screens. */
export const loopFrame = "mx-auto w-full max-w-[1512px] px-4 min-[1025px]:px-20";

export const loopKicker =
  "font-loop-mono text-[11px] uppercase tracking-[0.28em] text-cobalt-500";

export const loopDisplay = "font-loop font-medium tracking-[-0.03em] text-type";

export const loopPanel =
  "rounded-xl border border-rule bg-loop-card shadow-[0_8px_28px_rgba(23,22,26,0.04)]";

export const loopBtn =
  "inline-flex items-center gap-2 rounded-lg bg-type px-4 py-2.5 text-[13px] font-medium text-white transition hover:bg-type/90";

/** Edutorial skeleton CTAs — black fill, white type (every problem page). */
export const edutorialBtn =
  "inline-flex items-center justify-center gap-2 rounded-[6px] bg-type font-loop font-medium text-white transition hover:bg-type/90";

export const loopGhost =
  "inline-flex items-center gap-2 rounded-lg border border-rule bg-loop-card/80 px-4 py-2.5 text-[13px] font-medium text-quiet transition hover:border-type/15 hover:text-type";
