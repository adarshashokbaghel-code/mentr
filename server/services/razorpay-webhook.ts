import crypto from "crypto";
import type { Request, Response } from "express";
import { config } from "../config";

function verifyWebhookSignature(
  rawBody: Buffer | string,
  signature: string | undefined,
): boolean {
  const secret = config.razorpay.webhookSecret;
  if (!secret || !signature) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(typeof rawBody === "string" ? rawBody : rawBody)
    .digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}

/**
 * Razorpay payment.captured / order.paid.
 * Premium Mentor orders are applied here. Other purposes are acknowledged and ignored.
 */
export async function razorpayWebhook(req: Request, res: Response): Promise<void> {
  try {
    const signature = req.headers["x-razorpay-signature"] as string | undefined;
    const raw =
      (req as Request & { rawBody?: Buffer }).rawBody ||
      (Buffer.isBuffer(req.body)
        ? req.body
        : Buffer.from(
            typeof req.body === "string" ? req.body : JSON.stringify(req.body || {}),
          ));

    if (!config.razorpay.webhookSecret) {
      res.json({ ok: true, ignored: true, reason: "webhook_disabled" });
      return;
    }

    if (!verifyWebhookSignature(raw, signature)) {
      res.status(400).json({ error: "Invalid webhook signature" });
      return;
    }

    const payload =
      typeof req.body === "object" && !Buffer.isBuffer(req.body)
        ? (req.body as {
            event?: string;
            payload?: {
              payment?: {
                entity?: {
                  id?: string;
                  order_id?: string;
                  notes?: { userId?: string; purpose?: string };
                };
              };
            };
          })
        : (JSON.parse(raw.toString("utf8")) as {
            event?: string;
            payload?: {
              payment?: {
                entity?: {
                  id?: string;
                  order_id?: string;
                  notes?: { userId?: string; purpose?: string };
                };
              };
            };
          });

    const event = String(payload.event || "");
    if (event !== "payment.captured" && event !== "order.paid") {
      res.json({ ok: true, ignored: true });
      return;
    }

    const payment = payload.payload?.payment?.entity;
    const orderId = String(payment?.order_id || "");
    const paymentId = String(payment?.id || "");
    if (!orderId || !paymentId) {
      res.json({ ok: false, error: "Malformed webhook" });
      return;
    }

    if (payment?.notes?.purpose !== "premium_mentor") {
      res.json({ ok: true, ignored: true });
      return;
    }

    const { applyPremiumPaymentFromWebhook } = await import("./premium-mentor-billing");
    const result = await applyPremiumPaymentFromWebhook({
      userId: payment.notes.userId,
      orderId,
      paymentId,
    });
    if ("error" in result) {
      console.warn("[razorpay webhook]", result);
      res.json({ ok: false, ...result });
      return;
    }
    res.json({ ok: true, premiumApplied: true, alreadyApplied: result.alreadyApplied });
  } catch (err) {
    console.error("razorpay webhook error:", err);
    res.status(500).json({ error: "Webhook failed" });
  }
}
