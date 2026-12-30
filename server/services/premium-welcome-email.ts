import { config } from "../config";
import { sendAdminEmail } from "./mail";

const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
/** Checkout waits on this, so a slow mail server must not hold up activation. */
const SEND_BUDGET_MS = 6_000;

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function link(path: string) {
  return `${config.publicSiteUrl}${path}?utm_source=email&utm_medium=transactional&utm_campaign=premium_welcome`;
}

export function renderPremiumWelcomeEmail(input: { name?: string; months: number; expiresAt: Date }) {
  const first =
    (input.name || "").trim().split(/\s+/).find((p) => p && !/^(dr|mr|mrs|ms|prof|smt)\.?$/i.test(p)) || "";
  const until = input.expiresAt.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
  const plan = input.months === 1 ? "1 month" : `${input.months} months`;
  const dashboard = link("/dashboard");
  const board = link("/board");
  const parents = link("/parentslist");

  const features: { title: string; body: string; cta?: { label: string; href: string } }[] = [
    {
      title: "See who asked and reply",
      body: "Every demo request now shows the parent's name, phone, and WhatsApp. Accept it and reach out directly.",
      cta: { label: "View requests", href: dashboard },
    },
    {
      title: "Unlimited pitches",
      body: "The 2-a-day cap is gone, and every post on the requirements board is open to you.",
      cta: { label: "Open the board", href: board },
    },
    {
      title: "Parent directory",
      body: "Browse parents who joined Mentr. You can reveal 5 contacts a day, shared with the board, and each stays open for 2 hours.",
      cta: { label: "Browse parents", href: parents },
    },
    {
      title: "Premium badge and featured listing",
      body: "Your profile carries the Premium badge and gets featured placement on the Mentr home page.",
    },
    {
      title: "A dedicated point of contact",
      body: "A real person on the Mentr team helps with onboarding, process, and product issues. Just reply to this email.",
    },
  ];

  const subject = first ? `Congratulations ${first}, you're now a Premium mentor` : "Congratulations, you're now a Premium mentor";
  const heading = first ? `Congratulations, ${first}!` : "Congratulations!";
  const intro = "You've upgraded to Mentr Premium. Everything below is unlocked on your account right now.";
  const terms = "This is a one-time payment and does not renew automatically. Your receipt is available to download from your dashboard.";
  const privacy = "Please use parent contact details only to arrange tutoring.";

  const text = [
    heading,
    "",
    intro,
    `Plan: ${plan}, active until ${until}.`,
    "",
    `Open your dashboard: ${dashboard}`,
    "",
    "What's included",
    ...features.flatMap((f) => ["", `- ${f.title}: ${f.body}`, ...(f.cta ? [`  ${f.cta.label}: ${f.cta.href}`] : [])]),
    "",
    terms,
    privacy,
    `Terms: ${config.publicSiteUrl}/terms`,
    "",
    "Team Mentr",
  ].join("\n");

  const rows = features
    .map(
      (f, i) => `<tr>
        <td valign="top" width="34" style="padding:14px 0;${i ? "border-top:1px solid #eee7de;" : ""}">
          <div style="width:22px;height:22px;line-height:22px;border-radius:6px;background:#fbf1dc;color:#9a6a12;text-align:center;font-family:${SANS};font-size:13px;font-weight:700;">&#10003;</div>
        </td>
        <td valign="top" style="padding:14px 0;font-family:${SANS};${i ? "border-top:1px solid #eee7de;" : ""}">
          <p style="margin:0;font-size:15px;line-height:22px;font-weight:700;color:#1a231c;">${esc(f.title)}</p>
          <p style="margin:3px 0 0;font-size:14px;line-height:1.55;color:#5f665f;">${esc(f.body)}</p>
          ${f.cta ? `<p style="margin:6px 0 0;font-size:14px;"><a href="${esc(f.cta.href)}" style="color:#c85f17;font-weight:700;text-decoration:none;">${esc(f.cta.label)} &rarr;</a></p>` : ""}
        </td>
      </tr>`,
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#f6f1ea;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">Your Premium plan is active until ${esc(until)}. Here's what you've unlocked.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f1ea;">
    <tr><td align="center" style="padding:28px 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
        <tr><td style="background:#1a231c;border-radius:12px 12px 0 0;padding:28px 28px 30px;font-family:${SANS};">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
            <td style="font-family:${SANS};font-size:18px;font-weight:800;color:#ffffff;">mentr<span style="color:#ff9a4d;">.</span></td>
            <td align="right"><span style="display:inline-block;padding:4px 10px;border:1px solid #b8923f;border-radius:6px;font-family:${SANS};font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#e8c36a;">Premium</span></td>
          </tr></table>
          <h1 style="margin:28px 0 8px;font-size:28px;line-height:1.2;color:#ffffff;">${esc(heading)}</h1>
          <p style="margin:0;font-size:15px;line-height:1.55;color:#cfd5d0;">${esc(intro)}</p>
          <p style="margin:16px 0 0;font-size:13px;color:#e8c36a;font-weight:600;">${esc(plan)} plan &middot; Active until ${esc(until)}</p>
          <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:22px;"><tr>
            <td style="border-radius:8px;background:#e8c36a;"><a href="${esc(dashboard)}" style="display:inline-block;padding:12px 22px;font-family:${SANS};font-size:15px;font-weight:700;color:#1a231c;text-decoration:none;">Go to your dashboard</a></td>
          </tr></table>
        </td></tr>
        <tr><td style="background:#ffffff;border:1px solid #e6ddd2;border-top:0;border-radius:0 0 12px 12px;padding:24px 28px;font-family:${SANS};">
          <p style="margin:0 0 4px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#6b756e;">What's included</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
          <p style="margin:10px 0 0;padding:12px 14px;background:#faf6f0;border-radius:8px;font-size:13px;line-height:1.55;color:#5f665f;">${esc(terms)} ${esc(privacy)}</p>
          <p style="margin:18px 0 0;font-size:14px;line-height:1.55;color:#1a231c;">Happy teaching,<br /><strong>Team Mentr</strong></p>
        </td></tr>
        <tr><td align="center" style="padding:16px 8px 0;font-family:${SANS};font-size:12px;line-height:1.6;color:#8a847a;">
          Mentr by Paprly &middot; <a href="${config.publicSiteUrl}/terms" style="color:#8a847a;">Terms</a> &middot; <a href="${config.publicSiteUrl}/privacy" style="color:#8a847a;">Privacy</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  return { subject, text, html };
}

/** Never throws: a failed email must not fail a captured payment. */
export async function sendPremiumWelcomeEmail(input: {
  email: string;
  name?: string;
  months: number;
  expiresAt: Date;
}): Promise<void> {
  if (!input.email) return;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const mail = renderPremiumWelcomeEmail(input);
    await Promise.race([
      sendAdminEmail(input.email, mail.subject, mail.text, mail.html),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("send timed out")), SEND_BUDGET_MS);
      }),
    ]);
  } catch (err) {
    console.error("[premium-mentor] welcome email failed:", err);
  } finally {
    clearTimeout(timer);
  }
}
