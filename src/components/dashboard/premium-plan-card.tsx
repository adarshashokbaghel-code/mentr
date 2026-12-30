"use client";

import { PremiumHistorySidebar } from "@/components/dashboard/premium-history-sidebar";
import { useAuth } from "@/components/auth/auth-provider";
import { trackPurchase } from "@/lib/analytics";
import { premiumMentorApi, type PremiumMentorState } from "@/lib/api";
import { planLength, receiptDay } from "@/lib/premium-receipt";
import { Check, Crown, Receipt } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

const PERKS = [
  "Parent contact on every request",
  "Unlimited pitches",
  "Parent directory, 5 reveals a day",
  "Featured listing and Premium badge",
  "Dedicated point of contact",
];

/** Plan status and receipts. Renders nothing for mentors who never paid. */
export function PremiumPlanCard({ active, onRenew }: { active: boolean; onRenew: () => void }) {
  const { user, setUser } = useAuth();
  const [state, setState] = useState<PremiumMentorState | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const plan = user?.mentrPremium;
  const hasHistory = active || Boolean(plan?.expiresAt || plan?.lastPurchasedAt || plan?.lastReceiptNumber);
  const userId = user?.id;

  const [now] = useState(() => Date.now());

  const load = useCallback(() => {
    premiumMentorApi
      .me()
      .then((res) => setState(res.premium))
      .catch(() => setFailed(true));
  }, []);

  useEffect(() => {
    if (userId && hasHistory) load();
  }, [userId, hasHistory, active, load]);

  // Finish a payment whose verification didn't complete before the page was left.
  useEffect(() => {
    if (!userId) return;
    try {
      const raw = sessionStorage.getItem("mentr_premium_pending_payment");
      if (!raw) return;
      const payload = JSON.parse(raw);
      if (!payload.razorpay_order_id || !payload.razorpay_payment_id) return;
      premiumMentorApi
        .verify(payload)
        .then((res) => {
          setUser(res.user);
          setState(res.premium);
          if (res.payment?.status === "paid") {
            trackPurchase({
              transactionId: res.payment.razorpayPaymentId || payload.razorpay_payment_id,
              months: res.payment.months,
              currency: res.payment.currency,
              value: res.payment.amountCharged,
              source: payload.source,
            });
          }
          sessionStorage.removeItem("mentr_premium_pending_payment");
        })
        .catch(() => {});
    } catch {
      /* ignore malformed data */
    }
  }, [userId, setUser]);

  if (!user || !hasHistory) return null;

  const payments = state?.payments ?? [];
  const expiresAt = state?.expiresAt ?? plan?.expiresAt;
  const months = state?.currentPlanMonths ?? plan?.currentPlanMonths;
  const start = state?.lastPurchasedAt ?? plan?.lastPurchasedAt;
  const end = expiresAt ? new Date(expiresAt).getTime() : 0;
  const daysLeft = Math.max(0, Math.ceil((end - now) / 86_400_000));
  const span = start ? end - new Date(start).getTime() : 0;
  const leftPct = span > 0 ? Math.min(100, Math.max(2, ((end - now) / span) * 100)) : 0;

  const receipts = payments.length ? (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-hairline bg-white text-[13px] font-semibold text-ink transition hover:border-ink/30"
    >
      <Receipt className="h-4 w-4" />
      {payments.length > 1 ? "View receipts" : "View receipt"}
    </button>
  ) : failed ? (
    <button type="button" onClick={() => {
        setFailed(false);
        load();
      }} className="text-xs font-semibold text-coral-dark underline">
      Couldn&apos;t load receipts. Try again
    </button>
  ) : null;

  return (
    <section
      className={
        active
          ? "mb-4 overflow-hidden rounded-xl border border-[#e6d7b0] bg-white shadow-[0_8px_24px_rgba(26,35,28,0.05)]"
          : "mb-4 rounded-xl border border-hairline bg-white p-4 shadow-[0_8px_24px_rgba(26,35,28,0.05)]"
      }
    >
      {active ? (
        <>
          <div className="bg-[#fcf6e8] p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-ink">
                <Crown className="h-4 w-4 text-[#a87a1c]" />
                Your Premium plan
              </h2>
              {months ? <span className="text-xs font-medium text-[#8a6112]">{planLength(months)}</span> : null}
            </div>
            {expiresAt ? (
              <>
                <p className="mt-3 flex items-baseline gap-1.5 text-ink">
                  <span className="text-2xl font-semibold tabular-nums leading-none">{daysLeft}</span>
                  <span className="text-[13px] text-muted">
                    {daysLeft === 1 ? "day" : "days"} left · ends {receiptDay(expiresAt)}
                  </span>
                </p>
                {leftPct ? (
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[#efe3c6]">
                    <div className="h-full rounded-full bg-[#c9a24a]" style={{ width: `${leftPct}%` }} />
                  </div>
                ) : null}
              </>
            ) : null}
          </div>
          <div className="space-y-3.5 border-t border-[#efe3c6] p-4">
            <ul className="space-y-1.5">
              {PERKS.map((perk) => (
                <li key={perk} className="flex items-center gap-2 text-[13px] text-ink/85">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#a87a1c]" strokeWidth={2.5} />
                  {perk}
                </li>
              ))}
            </ul>
            {receipts}
          </div>
        </>
      ) : (
        <>
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-ink">
            <Crown className="h-4 w-4 text-muted" />
            Premium has ended
          </h2>
          {expiresAt ? <p className="mt-1 text-[13px] text-muted">Your plan expired on {receiptDay(expiresAt)}.</p> : null}
          <div className="mt-3 space-y-2">
            <button
              type="button"
              onClick={onRenew}
              className="flex h-9 w-full items-center justify-center rounded-md bg-coral text-[13px] font-semibold text-white transition hover:bg-coral-dark"
            >
              Renew Premium
            </button>
            {receipts}
          </div>
        </>
      )}
      <PremiumHistorySidebar
        open={open}
        onClose={close}
        payments={payments}
        mentorName={user.profile?.name || "Mentor"}
        mentorEmail={user.email}
      />
    </section>
  );
}
