"use client";

import type { PremiumPaymentRow } from "@/lib/api";
import {
  downloadReceiptPdf,
  planLength,
  RECEIPT_DISCLAIMER,
  receiptDay,
  receiptLines,
  receiptMethod,
  receiptTotal,
} from "@/lib/premium-receipt";
import { cn } from "@/lib/utils";
import { Check, Download, Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const label = "text-[10px] font-bold uppercase tracking-wide text-muted";

function ReceiptCard({
  payment,
  mentorName,
  mentorEmail,
}: {
  payment: PremiumPaymentRow;
  mentorName: string;
  mentorEmail: string;
}) {
  const r = receiptLines(payment);
  const details = [
    ["Coverage", `${receiptDay(payment.periodStart)} – ${receiptDay(payment.periodEnd)}`],
    ["Billing", "One-time, no auto-renewal"],
    ["Payment ID", payment.razorpayPaymentId || "—"],
    ["Order ID", payment.razorpayOrderId],
  ];
  return (
    <article className="overflow-hidden rounded-lg border border-hairline bg-white">
      <div className="bg-ink px-5 py-4 text-white">
        <div className="flex items-center justify-between gap-3">
          <p className="text-lg font-extrabold tracking-tight">
            mentr<span className="text-[#e8c36a]">.</span>
          </p>
          <span className="inline-flex items-center gap-1 rounded border border-[#e8c36a]/50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#e8c36a]">
            <Check className="h-3 w-3" />
            Paid
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3">
          <h3 className="text-sm font-semibold">Payment receipt</h3>
          <p className="font-mono text-[11px] text-white/70">{payment.receiptNumber}</p>
        </div>
      </div>

      <div className="px-5 py-4 text-sm">
        <div className="flex justify-between gap-4">
          <div className="min-w-0">
            <p className={label}>Billed to</p>
            <p className="mt-0.5 truncate font-semibold text-ink">{mentorName}</p>
            <p className="truncate text-xs text-muted">{mentorEmail}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className={label}>Paid on</p>
            <p className="mt-0.5 font-semibold text-ink">{receiptDay(payment.paidAt)}</p>
            <p className="text-xs text-muted">{receiptMethod(payment.method)}</p>
          </div>
        </div>

        <dl className="mt-4 space-y-2 border-t border-hairline pt-4">
          {r.lines.map((l) => (
            <div key={l.label} className={cn("flex justify-between gap-3", l.discount ? "text-[#22805a]" : "text-ink")}>
              <dt className="min-w-0 break-words">
                {l.label}
                {l.detail ? <span className="block text-xs text-muted">{l.detail}</span> : null}
              </dt>
              <dd className="shrink-0 font-medium tabular-nums">{l.amount}</dd>
            </div>
          ))}
          <div className="flex items-baseline justify-between gap-3 border-t border-dashed border-hairline pt-3">
            <dt className="font-bold text-ink">Amount paid</dt>
            <dd className="text-lg font-bold tabular-nums text-ink">{r.total}</dd>
          </div>
        </dl>
        <p className="mt-1 text-[11px] text-muted">
          {r.saved ? <span className="font-semibold text-[#22805a]">You saved {r.saved}. </span> : null}
          {r.note}
        </p>

        <dl className="mt-4 space-y-1.5 rounded-md bg-cream px-3 py-2.5 text-xs">
          {details.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3">
              <dt className="shrink-0 text-muted">{k}</dt>
              <dd className="min-w-0 break-all text-right font-medium text-ink">{v}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-4 text-[10px] leading-relaxed text-muted">{RECEIPT_DISCLAIMER}</p>
      </div>
    </article>
  );
}

export function PremiumHistorySidebar({
  open,
  onClose,
  payments,
  mentorName,
  mentorEmail,
}: {
  open: boolean;
  onClose: () => void;
  payments: PremiumPaymentRow[];
  mentorName: string;
  mentorEmail: string;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const selected = payments.find((p) => p.id === selectedId) ?? payments[0];

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  async function download() {
    if (!selected) return;
    setSaving(true);
    setError("");
    try {
      await downloadReceiptPdf(selected, { name: mentorName, email: mentorEmail });
    } catch {
      setError("Couldn't create the PDF. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[180] flex justify-end">
      <button
        type="button"
        className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
        aria-label="Close history"
        onClick={onClose}
      />
      <aside
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-cream shadow-2xl animate-in slide-in-from-right duration-200"
        role="dialog"
        aria-modal="true"
        aria-label="Premium payment history"
      >
        <header className="flex items-center justify-between gap-3 border-b border-hairline bg-white px-4 py-3">
          <h2 className="text-base font-bold text-ink">Payments &amp; receipts</h2>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="flex h-9 w-9 items-center justify-center rounded-md text-muted transition hover:bg-cream hover:text-ink"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4" data-lenis-prevent>
          {!selected ? (
            <p className="rounded-lg border border-dashed border-hairline bg-white px-4 py-10 text-center text-sm text-muted">
              No successful payments yet.
            </p>
          ) : (
            <>
              {payments.length > 1 ? (
                <ul className="shrink-0 divide-y divide-hairline overflow-hidden rounded-lg border border-hairline bg-white">
                  {payments.map((p) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        aria-pressed={selected.id === p.id}
                        onClick={() => setSelectedId(p.id)}
                        className={cn(
                          "flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition",
                          selected.id === p.id ? "bg-cream-band" : "hover:bg-cream",
                        )}
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-ink">
                            {planLength(p.months)} · {receiptTotal(p)}
                          </span>
                          <span className="block text-xs text-muted">{formatDate(p.paidAt)}</span>
                        </span>
                        {selected.id === p.id ? <Check className="h-4 w-4 shrink-0 text-ink" /> : null}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="shrink-0">
                <ReceiptCard payment={selected} mentorName={mentorName} mentorEmail={mentorEmail} />
              </div>
            </>
          )}
        </div>

        {selected ? (
          <footer className="border-t border-hairline bg-white p-4">
            {error ? <p className="mb-2 text-xs font-medium text-coral-dark">{error}</p> : null}
            <button
              type="button"
              onClick={download}
              disabled={saving}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-ink text-sm font-semibold text-white transition hover:bg-ink/85 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              Download receipt (PDF)
            </button>
          </footer>
        ) : null}
      </aside>
    </div>,
    document.body,
  );
}
