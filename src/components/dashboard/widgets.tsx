"use client";

import { PremiumCheckoutDialog } from "@/components/dashboard/premium-checkout-dialog";
import { UpgradeUnlockCta } from "@/components/dashboard/upgrade-unlock-cta";
import { cn } from "@/lib/utils";
import {
  ApiError,
  connectionsApi,
  type ProfileViewer,
  type ProfileViewsResponse,
} from "@/lib/api";
import {
  Check,
  Eye,
  Loader2,
  Send,
  UserPlus,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const MESSAGE_MIN = 10;
const MESSAGE_MAX = 500;

/* ------------------------------ helpers ------------------------------ */

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

const AVATAR_TONES = [
  "bg-coral text-white",
  "bg-sage text-white",
  "bg-butter-deep text-ink",
  "bg-lavender-deep text-ink",
  "bg-sky text-ink",
];

function LetterAvatar({
  name,
  index,
  className,
}: {
  name: string;
  index: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full text-xs font-bold",
        AVATAR_TONES[index % AVATAR_TONES.length],
        className,
      )}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

/* ------------------------------ stat card ------------------------------ */

/**
 * Standard dashboard KPI card: muted label + tinted icon up top, big
 * tabular number, and a hairline-separated context footer.
 */
export function StatCard({
  label,
  value,
  icon: Icon,
  tone,
  footer,
}: {
  label: string;
  /** null renders a loading skeleton */
  value: number | null;
  icon: LucideIcon;
  tone: string;
  footer?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-hairline bg-white p-4 shadow-[0_1px_3px_rgba(28,26,23,0.05)] transition sm:p-5",
        "hover:border-ink/15 hover:shadow-[0_4px_14px_rgba(28,26,23,0.08)]",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] font-medium text-muted">{label}</p>
        <span
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-lg",
            tone,
          )}
        >
          <Icon className="h-4 w-4" />
        </span>
      </div>

      {value === null ? (
        <span className="mt-4 block h-8 w-14 animate-pulse rounded-md bg-cream-band" />
      ) : (
        <p className="mt-4 text-[32px] font-bold leading-none tracking-tight text-ink tabular-nums">
          {value}
        </p>
      )}

      {footer !== undefined && (
        <div className="mt-4 flex min-h-[26px] items-center border-t border-hairline pt-2.5">
          {typeof footer === "string" ? (
            <span className="truncate text-xs text-muted">{footer}</span>
          ) : (
            footer
          )}
        </div>
      )}
    </div>
  );
}

/* --------------------------- who viewed card --------------------------- */

function ViewerOutreachModal({
  viewer,
  onClose,
  onSent,
}: {
  viewer: ProfileViewer;
  onClose: () => void;
  onSent: () => void;
}) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  async function handleSend() {
    const trimmed = message.trim();
    if (trimmed.length < MESSAGE_MIN) {
      setError(
        `Write at least ${MESSAGE_MIN} characters so ${viewer.name.split(" ")[0]} knows why you're reaching out`,
      );
      return;
    }
    setError("");
    setSending(true);
    try {
      await connectionsApi.outreach(viewer.id, trimmed);
      setSent(true);
      onSent();
    } catch (err) {
      if (err instanceof ApiError && err.data?.code === "ALREADY_PENDING") {
        setSent(true);
        onSent();
      } else {
        setError(
          err instanceof ApiError ? err.message : "Failed to send. Try again.",
        );
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[110] flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="outreach-modal-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-ink/40"
        aria-label="Close"
        onClick={onClose}
      />

      <div className="champs-pop relative z-10 w-full max-w-md rounded-t-xl border border-hairline bg-white p-5 shadow-xl sm:rounded-xl sm:p-6">
        {sent ? (
          <div className="py-4 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage-wash">
              <Check className="h-6 w-6 text-sage" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-ink">Request sent</h2>
            <p className="mx-auto mt-1.5 max-w-[300px] text-sm leading-relaxed text-muted">
              {viewer.name.split(" ")[0]} will review your message. If they
              accept, your WhatsApp number unlocks for them.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 inline-flex h-10 items-center justify-center rounded-md bg-ink px-6 text-sm font-semibold text-white transition hover:bg-ink/85"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="outreach-modal-title"
                  className="text-lg font-bold text-ink"
                >
                  Message {viewer.name.split(" ")[0]}
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  {viewer.area ? `${viewer.area} · ` : ""}
                  viewed your profile
                  {viewer.count > 1 ? ` · ${viewer.count} visits` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-cream"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 rounded-lg bg-butter/40 px-3.5 py-3 text-xs leading-relaxed text-ink/80">
              They looked at your listing but haven&apos;t booked a demo yet. Send a
              short intro — your WhatsApp number is shared only if they accept.
            </p>

            <label className="mt-4 block">
              <span className="mb-1.5 flex items-baseline justify-between text-[13px] font-semibold text-ink">
                Your message
                <span
                  className={cn(
                    "text-[11px] font-medium tabular-nums",
                    message.length > MESSAGE_MAX
                      ? "text-coral-dark"
                      : "text-muted",
                  )}
                >
                  {message.length}/{MESSAGE_MAX}
                </span>
              </span>
              <textarea
                value={message}
                onChange={(e) =>
                  setMessage(e.target.value.slice(0, MESSAGE_MAX))
                }
                rows={4}
                autoFocus
                placeholder={`e.g. Hi — I saw you viewed my profile. I teach Class 9–12 Maths with online and home options in ${viewer.area || "your area"}. Happy to discuss timings if you're still looking.`}
                className="w-full resize-none rounded-md border border-hairline bg-white px-3.5 py-3 text-sm leading-relaxed text-ink outline-none transition placeholder:text-muted/70 focus:border-ink/40"
              />
            </label>

            {error && (
              <p className="mt-3 rounded-md border border-coral/40 bg-coral-wash px-3 py-2 text-[13px] font-medium text-coral-dark">
                {error}
              </p>
            )}

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={sending}
                className="flex h-11 flex-1 items-center justify-center rounded-md border border-hairline bg-white text-sm font-semibold text-ink transition hover:bg-cream disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSend}
                disabled={sending || message.trim().length < MESSAGE_MIN}
                className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-md bg-coral text-sm font-semibold text-white transition hover:bg-coral-dark disabled:opacity-50"
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {sending ? "Sending…" : "Send request"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function WhoViewedCard({
  data,
  loading,
  onRefresh,
  premiumActive = false,
  embedded = false,
}: {
  data: ProfileViewsResponse | null;
  loading: boolean;
  onRefresh?: () => void;
  premiumActive?: boolean;
  embedded?: boolean;
}) {
  const [outreachTarget, setOutreachTarget] = useState<ProfileViewer | null>(
    null,
  );
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutIntent, setCheckoutIntent] = useState<"default" | "parent-list">(
    "default",
  );

  const viewers = data?.views ?? [];
  const locked = !premiumActive && viewers.length > 0;
  const lockedEmpty = !premiumActive && !loading && viewers.length === 0;
  const visible = viewers.slice(0, 4);

  function handleOutreachSent() {
    onRefresh?.();
  }

  return (
    <section
      className={
        embedded
          ? "overflow-hidden bg-white"
          : "overflow-hidden rounded-2xl border border-hairline bg-white shadow-[0_8px_24px_rgba(26,35,28,0.05)]"
      }
    >
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-coral-wash">
            <Eye className="h-4 w-4 text-coral" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">Who viewed</p>
            <p className="text-[11px] text-muted">Last 7 days</p>
          </div>
        </div>
        <p className="text-xl font-semibold tabular-nums text-ink">
          {loading ? "—" : (data?.weekCount ?? 0)}
        </p>
      </div>

      <div className="relative min-h-[168px] border-t border-hairline">
        {loading ? (
          <div className="space-y-3 px-4 py-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="h-9 w-9 animate-pulse rounded-full bg-cream-band" />
                <span className="h-3 flex-1 animate-pulse rounded bg-cream-band" />
              </div>
            ))}
          </div>
        ) : viewers.length === 0 ? (
          <div className="flex min-h-[168px] flex-col items-center justify-center px-4 py-8 text-center">
            <UsersRound className="h-6 w-6 text-hairline" />
            <p className="mt-2 text-sm font-medium text-ink">No views yet</p>
            <p className="mt-1 max-w-[240px] text-xs leading-relaxed text-muted">
              {lockedEmpty
                ? "When a parent opens your listing, they show up here. Premium shows the name and contact."
                : "When a parent opens your listing, they show up here."}
            </p>
          </div>
        ) : (
          <>
            <ul
              className={cn(
                "divide-y divide-hairline",
                locked && "pointer-events-none select-none blur-[10px]",
              )}
              aria-hidden={locked}
            >
              {visible.map((v, i) => (
                <li key={v.id} className="flex items-center gap-3 px-4 py-3">
                  <LetterAvatar
                    name={locked ? "Parent" : v.name}
                    index={i}
                    className="h-9 w-9 text-sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">
                      {locked ? "Parent name" : v.name}
                    </p>
                    <p className="truncate text-xs text-muted">
                      {locked
                        ? "Area · visit"
                        : `${v.area ? `${v.area} · ` : ""}${v.count > 1 ? `${v.count} visits` : "1 visit"}`}
                    </p>
                  </div>
                  {!locked ? (
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <span className="text-[11px] font-medium text-muted">
                        {timeAgo(v.lastViewedAt)}
                      </span>
                      {v.canReachOut ? (
                        <button
                          type="button"
                          onClick={() => setOutreachTarget(v)}
                          className="inline-flex h-7 items-center gap-1 rounded-md bg-coral px-2.5 text-[11px] font-semibold text-white"
                        >
                          <UserPlus className="h-3 w-3" />
                          Message
                        </button>
                      ) : null}
                    </div>
                  ) : (
                    <span className="text-[11px] text-muted">2h ago</span>
                  )}
                </li>
              ))}
            </ul>
            {locked ? (
              <button
                type="button"
                onClick={() => {
                  setCheckoutIntent("parent-list");
                  setCheckoutOpen(true);
                }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <UpgradeUnlockCta />
              </button>
            ) : null}
          </>
        )}
      </div>

      <div className="border-t border-hairline px-4 py-3">
        {premiumActive ? (
          <Link
            href="/parentslist"
            className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-ink text-sm font-semibold text-white"
          >
            Open parent list
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => {
              setCheckoutIntent("parent-list");
              setCheckoutOpen(true);
            }}
            className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-coral text-sm font-semibold text-white"
          >
            Open parent list
          </button>
        )}
      </div>

      {outreachTarget ? (
        <ViewerOutreachModal
          viewer={outreachTarget}
          onClose={() => setOutreachTarget(null)}
          onSent={handleOutreachSent}
        />
      ) : null}

      <PremiumCheckoutDialog
        open={checkoutOpen}
        intent={checkoutIntent}
        source="who_viewed"
        onOpenChange={setCheckoutOpen}
        onSuccess={() => {
          setCheckoutOpen(false);
          onRefresh?.();
        }}
      />
    </section>
  );
}

