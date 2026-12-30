import type { IPremiumMentorPayment } from "../models/User";
import {
  getPremiumPlan,
  PREMIUM_USD_PER_MONTH,
  PREMIUM_USD_TO_INR,
  usdDisplayForMonths,
} from "./premium-mentor-plans";

let enabled = false;

/** Called only by the standalone local server, so deployed builds never enable this. */
export function enableDevPremium() {
  enabled = !process.env.VERCEL;
}

export function isDevPremiumEnabled() {
  return enabled && Boolean(process.env.DEV_PREMIUM_EMAILS);
}

/**
 * Local-only Premium preview for checking the mentor experience.
 * Set DEV_PREMIUM_EMAILS in .env. Nothing is stored, and public listings ignore it.
 */
export function isDevPremium(user: { email?: string | null; role?: string } | null | undefined): boolean {
  const list = process.env.DEV_PREMIUM_EMAILS;
  if (!enabled || !list) return false;
  if (!user?.email || (user.role && user.role !== "faculty")) return false;
  const email = user.email.toLowerCase();
  return list.split(",").some((e) => e.trim().toLowerCase() === email);
}

/** A sample paid order covering the current month. */
export function devPremiumPayment(now = new Date()): IPremiumMentorPayment {
  const plan = getPremiumPlan(1)!;
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 6));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1, 6));
  return {
    receiptNumber: "MP-TEST-SAMPLE",
    razorpayOrderId: "order_TESTSAMPLE",
    razorpayPaymentId: "pay_TESTSAMPLE",
    status: "paid",
    months: plan.months,
    listInr: plan.listInr,
    discountPercent: plan.discountPercent,
    discountInr: plan.listInr - plan.payInr,
    amountInr: plan.payInr,
    amountPaise: plan.payInr * 100,
    currency: "INR",
    amountMinor: plan.payInr * 100,
    usdPerMonth: PREMIUM_USD_PER_MONTH,
    listUsd: usdDisplayForMonths(plan.months),
    usdToInr: PREMIUM_USD_TO_INR,
    periodStart: start,
    periodEnd: end,
    method: "upi",
    createdAt: start,
    paidAt: start,
  };
}
