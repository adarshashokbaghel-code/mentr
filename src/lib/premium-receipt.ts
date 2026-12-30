import type { PremiumPaymentRow } from "@/lib/api";

export const RECEIPT_DISCLAIMER =
  "Payment confirmation only — not a GST tax invoice. Processed via Razorpay on an individual merchant account. Subject to Mentr Terms of service and Privacy policy (mentr.in/terms · mentr.in/privacy). hello@mentr.in";

export function planLength(months: number) {
  return months === 1 ? "1 month" : `${months} months`;
}

export function receiptDay(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

const METHODS: Record<string, string> = {
  upi: "UPI",
  card: "Card",
  netbanking: "Netbanking",
  wallet: "Wallet",
  emi: "EMI",
  paylater: "Pay Later",
};

export function receiptMethod(method: string | null) {
  if (!method) return "Razorpay";
  return METHODS[method.toLowerCase()] ?? method.charAt(0).toUpperCase() + method.slice(1);
}

function isUsd(p: PremiumPaymentRow) {
  return p.currency === "USD";
}

function paidAmount(p: PremiumPaymentRow) {
  return isUsd(p) ? p.amountCharged : (p.amountCharged ?? p.amountInr);
}

function money(p: PremiumPaymentRow, n: number, pdf = false) {
  if (isUsd(p)) return `$${n.toFixed(2)}`;
  const digits = Number.isInteger(n) ? 0 : 2;
  const value = n.toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return `${pdf ? "Rs. " : "₹"}${value}`;
}

export function receiptTotal(p: PremiumPaymentRow) {
  return money(p, paidAmount(p));
}

export type ReceiptLine = { label: string; detail?: string; amount: string; discount?: boolean };

/** Built from the stored payment, so receipts for older prices stay accurate. */
export function receiptLines(p: PremiumPaymentRow, pdf = false) {
  const paid = paidAmount(p);
  const coupon = isUsd(p) ? 0 : p.couponDiscountInr || 0;
  const storedList = isUsd(p) ? p.listUsd : p.listInr;
  const list = Math.max(storedList || 0, paid + coupon);
  const planDiscount = Math.round((list - paid - coupon) * 100) / 100;
  const perMonth = p.months > 1 ? list / p.months : 0;
  const minus = pdf ? "- " : "−";

  const lines: ReceiptLine[] = [
    {
      label: `Premium Mentor · ${planLength(p.months)}`,
      detail:
        perMonth && (isUsd(p) || Number.isInteger(perMonth))
          ? `${money(p, perMonth, pdf)} × ${planLength(p.months)}`
          : undefined,
      amount: money(p, list, pdf),
    },
  ];
  if (planDiscount > 0) {
    lines.push({
      label: `Discount for ${planLength(p.months)}${p.discountPercent ? ` (${p.discountPercent}%)` : ""}`,
      amount: `${minus}${money(p, planDiscount, pdf)}`,
      discount: true,
    });
  }
  if (coupon > 0) {
    lines.push({
      label: p.couponCode ? `Coupon ${p.couponCode}` : "Coupon",
      amount: `${minus}${money(p, coupon, pdf)}`,
      discount: true,
    });
  }
  const saved = planDiscount + coupon;
  return {
    lines,
    total: money(p, paid, pdf),
    saved: saved > 0 ? money(p, saved, pdf) : null,
    note: isUsd(p)
      ? `Charged in USD${p.billingCountry ? ` (${p.billingCountry})` : ""}. No tax collected on this charge.`
      : "Charged in INR. No GST collected on this charge.",
  };
}

export async function downloadReceiptPdf(p: PremiumPaymentRow, mentor: { name: string; email: string }) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.create();
  doc.setTitle(`Mentr receipt ${p.receiptNumber}`);
  doc.setAuthor("Mentr by Paprly");
  const W = 595;
  const H = 842;
  const M = 56;
  const R = W - M;
  const page = doc.addPage([W, H]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.1, 0.137, 0.11);
  const muted = rgb(0.42, 0.46, 0.43);
  const line = rgb(0.9, 0.867, 0.824);
  const green = rgb(0.13, 0.5, 0.34);
  const gold = rgb(0.91, 0.765, 0.416);
  const white = rgb(1, 1, 1);

  // Standard PDF fonts cover Latin-1 only.
  const safe = (t: string) =>
    [...t.replace(/—/g, "-").replace(/[−–]/g, "-")]
      .filter((ch) => {
        try {
          font.encodeText(ch);
          return true;
        } catch {
          return false;
        }
      })
      .join("")
      .trim();
  type Opts = { size?: number; b?: boolean; color?: typeof ink; right?: boolean };
  const text = (t: string, x: number, y: number, o: Opts = {}) => {
    const f = o.b ? bold : font;
    const size = o.size ?? 11;
    const s = safe(t);
    page.drawText(s, { x: o.right ? x - f.widthOfTextAtSize(s, size) : x, y, size, font: f, color: o.color ?? ink });
  };
  const rule = (y: number) => page.drawLine({ start: { x: M, y }, end: { x: R, y }, thickness: 1, color: line });

  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: white });
  page.drawRectangle({ x: 0, y: H - 130, width: W, height: 130, color: ink });
  text("mentr", M, H - 56, { size: 22, b: true, color: white });
  text(".", M + bold.widthOfTextAtSize("mentr", 22), H - 56, { size: 22, b: true, color: gold });
  text("Payment receipt", M, H - 96, { size: 16, b: true, color: white });
  text(p.receiptNumber, R, H - 56, { size: 11, color: white, right: true });
  text("PAID", R, H - 96, { size: 12, b: true, color: gold, right: true });

  let y = H - 176;
  text("BILLED TO", M, y, { size: 9, b: true, color: muted });
  text("PAID ON", R, y, { size: 9, b: true, color: muted, right: true });
  const name = safe(mentor.name);
  text(name || mentor.email, M, y - 20, { size: 12, b: true });
  if (name) text(mentor.email, M, y - 36, { color: muted });
  text(receiptDay(p.paidAt), R, y - 20, { size: 12, b: true, right: true });
  text(receiptMethod(p.method), R, y - 36, { color: muted, right: true });

  const r = receiptLines(p, true);
  y -= 76;
  rule(y);
  y -= 28;
  for (const l of r.lines) {
    const color = l.discount ? green : ink;
    text(l.label, M, y, { size: 12, color });
    text(l.amount, R, y, { size: 12, color, right: true });
    if (l.detail) {
      y -= 16;
      text(l.detail, M, y, { size: 10, color: muted });
    }
    y -= 28;
  }
  rule(y + 10);
  y -= 16;
  text("Amount paid", M, y, { size: 14, b: true });
  text(r.total, R, y, { size: 16, b: true, right: true });
  y -= 22;
  text(r.saved ? `You saved ${r.saved}. ${r.note}` : r.note, M, y, { size: 10, color: muted });

  y -= 44;
  const details: [string, string][] = [
    ["Coverage", `${receiptDay(p.periodStart)} to ${receiptDay(p.periodEnd)}`],
    ["Billing", "One-time payment, no auto-renewal"],
    ["Payment ID", p.razorpayPaymentId || "-"],
    ["Order ID", p.razorpayOrderId],
  ];
  page.drawRectangle({ x: M, y: y - 96, width: R - M, height: 120, color: rgb(0.98, 0.965, 0.94) });
  for (const [k, v] of details) {
    text(k, M + 18, y, { color: muted });
    text(v, R - 18, y, { b: true, right: true });
    y -= 24;
  }

  let row = "";
  let fy = 96;
  for (const word of safe(RECEIPT_DISCLAIMER).split(" ")) {
    const next = row ? `${row} ${word}` : word;
    if (font.widthOfTextAtSize(next, 9) > R - M) {
      text(row, M, fy, { size: 9, color: muted });
      fy -= 13;
      row = word;
    } else row = next;
  }
  text(row, M, fy, { size: 9, color: muted });

  const bytes = await doc.save();
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `mentr-receipt-${p.receiptNumber}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
