"use client";

import { trackPremiumFunnel, type PremiumFunnelSource } from "@/lib/premium-funnel";
import { cn } from "@/lib/utils";
import { Check, Crown, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const LOCK_MS = 5000;

export type PremiumUpgradePopupVariant = "dashboard" | "board";

type CompareRow = {
  feature: string;
  free: string;
  premium: string;
};

const DASHBOARD_ROWS: CompareRow[] = [
  {
    feature: "Parent’s name, phone, and WhatsApp",
    free: "Hidden",
    premium: "You can see them",
  },
  {
    feature: "Accept the demo and reply",
    free: "Locked",
    premium: "You can accept",
  },
  {
    feature: "Direct contact with the parent",
    free: "Not on Free",
    premium: "Call or WhatsApp",
  },
  {
    feature: "Parent list",
    free: "Not on Free",
    premium: "Full list",
  },
  {
    feature: "Parent posts on the board",
    free: "3 posts",
    premium: "Every post",
  },
  {
    feature: "Pitches",
    free: "2 a day",
    premium: "Unlimited",
  },
];

const BOARD_ROWS: CompareRow[] = [
  {
    feature: "View parent posts",
    free: "3 posts",
    premium: "Every post",
  },
  {
    feature: "Pitch parent posts",
    free: "2 a day",
    premium: "Unlimited",
  },
  {
    feature: "Parent’s name, phone, and WhatsApp",
    free: "Hidden",
    premium: "You can see them",
  },
  {
    feature: "Direct contact with the parent",
    free: "Not on Free",
    premium: "Call or WhatsApp",
  },
  {
    feature: "Accept the demo and reply",
    free: "Locked",
    premium: "You can accept",
  },
  {
    feature: "Parent list",
    free: "Not on Free",
    premium: "Full list",
  },
];

const COPY: Record<
  PremiumUpgradePopupVariant,
  { title: string; body: string; rows: CompareRow[] }
> = {
  dashboard: {
    title: "Upgrade to Premium",
    body: "A parent already asked for a tutor. On Free you cannot see who it is. Premium shows the parent so you can reply today.",
    rows: DASHBOARD_ROWS,
  },
  board: {
    title: "View every post. Pitch unlimited.",
    body: "On Free you can read 3 parent posts and pitch 2 times a day. Premium opens the full board so you can view and pitch without a daily cap.",
    rows: BOARD_ROWS,
  },
};

type PremiumUpgradePopupProps = {
  variant?: PremiumUpgradePopupVariant;
  /** Set when the tutor opened the popup themselves: tracks that source and allows closing at once. */
  openedFrom?: PremiumFunnelSource;
  onClose: () => void;
  onUpgrade: () => void;
};

function CompareMark({
  tone,
  label,
}: {
  tone: "free" | "premium";
  label: string;
}) {
  const locked = tone === "free";
  return (
    <span
      className={cn(
        "inline-flex items-start gap-1.5 text-[12px] leading-snug sm:text-[13px]",
        locked ? "text-muted" : "font-semibold text-ink",
      )}
    >
      {locked ? (
        <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-coral" strokeWidth={2.4} />
      ) : (
        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" strokeWidth={2.4} />
      )}
      <span>{label}</span>
    </span>
  );
}

export function PremiumUpgradePopup({
  variant = "dashboard",
  openedFrom,
  onClose,
  onUpgrade,
}: PremiumUpgradePopupProps) {
  const [canClose, setCanClose] = useState(Boolean(openedFrom));
  const [secondsLeft, setSecondsLeft] = useState(5);
  const copy = COPY[variant];
  const source: PremiumFunnelSource =
    openedFrom ??
    (variant === "board" ? "board_upgrade_popup" : "dashboard_upgrade_popup");
  const trackedShow = useRef(false);

  const tryClose = useCallback(() => {
    if (!canClose) return;
    trackPremiumFunnel("offer_dismissed", source);
    onClose();
  }, [canClose, onClose, source]);

  useEffect(() => {
    if (trackedShow.current) return;
    trackedShow.current = true;
    trackPremiumFunnel("offer_shown", source);
  }, [source]);

  useEffect(() => {
    if (openedFrom) return;
    const startedAt = Date.now();

    const tick = window.setInterval(() => {
      const left = Math.max(
        0,
        Math.ceil((LOCK_MS - (Date.now() - startedAt)) / 1000),
      );
      setSecondsLeft(left);
      if (left <= 0) setCanClose(true);
    }, 200);

    const unlock = window.setTimeout(() => {
      setCanClose(true);
      setSecondsLeft(0);
    }, LOCK_MS);

    return () => {
      window.clearInterval(tick);
      window.clearTimeout(unlock);
    };
  }, [openedFrom]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") tryClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [tryClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[210] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
        aria-label={canClose ? "Close" : "Please wait"}
        onClick={tryClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="premium-upgrade-popup-title"
        className={cn(
          "champs-pop relative z-10 flex max-h-[min(94dvh,920px)] w-full max-w-[820px] flex-col overflow-hidden",
          "rounded-t-2xl border border-hairline bg-cream",
          "shadow-[0_24px_60px_rgba(26,35,28,0.22)] sm:rounded-2xl",
        )}
      >
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-3 pt-4 sm:px-8 sm:pb-4 sm:pt-6">
          <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink">
            <Crown className="h-3.5 w-3.5" />
            Premium
          </p>

          <h2
            id="premium-upgrade-popup-title"
            className="mt-2 max-w-[24ch] text-[1.35rem] font-semibold leading-[1.12] tracking-tight text-ink sm:text-[1.85rem]"
          >
            {copy.title}
          </h2>

          <p className="mt-2 max-w-[56ch] text-[13.5px] leading-relaxed text-muted sm:text-[15px]">
            {copy.body}
          </p>

          <div className="mt-4 rounded-2xl border border-hairline bg-white px-4 py-3.5 sm:px-5">
            <p className="text-[12px] font-medium text-muted">Offer price</p>
            <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-wrap items-end gap-x-2.5 gap-y-1">
                <span className="text-[1.15rem] font-semibold text-muted line-through decoration-muted/70 sm:text-[1.35rem]">
                  ₹899
                </span>
                <span className="text-[1.85rem] font-bold tracking-tight text-ink sm:text-[2.2rem]">
                  ₹199
                </span>
                <span className="pb-1 text-sm font-semibold text-muted">
                  / month
                </span>
              </div>
              <p className="max-w-[24ch] text-[12px] leading-snug text-muted sm:text-right sm:text-[13px]">
                Pay ₹199 for 1 month. This does not renew by itself.
              </p>
            </div>
            <p className="mt-2.5 text-[12.5px] leading-relaxed text-muted sm:text-[13px]">
              Premium also adds the badge, featured listing, and a dedicated SPOC.
            </p>
          </div>

          <div className="mt-4 overflow-hidden rounded-2xl border border-hairline bg-white">
            <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,0.85fr)_minmax(0,1fr)] bg-cream-band px-3 py-2.5 sm:px-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
                What you get
              </p>
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
                Free
              </p>
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink">
                Premium
              </p>
            </div>
            <ul>
              {copy.rows.map((row, index) => (
                <li
                  key={row.feature}
                  className={cn(
                    "grid grid-cols-[minmax(0,1.3fr)_minmax(0,0.85fr)_minmax(0,1fr)] items-start gap-2 px-3 py-2 sm:px-4 sm:py-2.5",
                    index > 0 && "border-t border-hairline",
                  )}
                >
                  <p className="pr-1 text-[12.5px] font-medium leading-snug text-ink sm:text-[13.5px]">
                    {row.feature}
                  </p>
                  <CompareMark tone="free" label={row.free} />
                  <CompareMark tone="premium" label={row.premium} />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-hairline bg-cream px-4 py-3 sm:px-8 sm:py-4">
          <button
            type="button"
            onClick={() => {
              trackPremiumFunnel("offer_upgrade", source);
              onUpgrade();
            }}
            className="flex h-12 w-full items-center justify-center rounded-lg bg-coral text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(255,154,77,0.22)] transition hover:bg-coral-dark sm:text-base"
          >
            Upgrade to Premium · ₹199
          </button>

          {canClose ? (
            <button
              type="button"
              onClick={() => {
                trackPremiumFunnel("offer_dismissed", source);
                onClose();
              }}
              className="mt-3 flex h-10 w-full items-center justify-center text-sm font-medium text-muted transition hover:text-ink"
            >
              Not now
            </button>
          ) : (
            <p className="mt-3 text-center text-[13px] font-medium text-muted">
              You can close this in {secondsLeft} second
              {secondsLeft === 1 ? "" : "s"}
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
