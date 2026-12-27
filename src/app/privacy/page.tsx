import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";
import { LEGAL_LAST_UPDATED_LABEL } from "@/lib/legal";
import { ADSENSE_CLIENT_ID } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "How Mentr collects, uses, and shares data for parents, students, and mentors — including Free vs Premium visibility of parent contact details.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: "Privacy policy",
    description:
      "How Mentr collects, uses, and shares data for parents, students, and mentors.",
    url: "/privacy",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Privacy policy",
    description:
      "How Mentr collects, uses, and shares data for parents, students, and mentors.",
  },
};

const sections = [
  {
    title: "Who this applies to",
    body: [
      "Mentr (mentr.in) is operated by Paprly (Bengaluru, Karnataka, India). This policy covers everyone who uses the product: parents and adult students looking for tutors, faculty/mentors listing themselves, Premium mentors using the parent directory, and visitors to public pages.",
      "Primary audience: parents, guardians, adult students, and tutors/mentors. Mentr is not a social network or entertainment site for children.",
      "On Mentr, “parent” accounts are also used by guardians or adult students arranging tutoring. References to parents below include those student/guardian users unless we say otherwise.",
      "By creating an account you confirm you have read this Privacy policy and our Terms of service. We record the date and version of that acceptance at signup.",
    ],
  },
  {
    title: "Children under 13",
    body: [
      "Mentr accounts (parent and faculty) are for adults. You must be old enough to enter a binding contract in your country (generally 18+) to create an account.",
      "If a child uses Learn Python or other learning tools, a parent or guardian should supervise. Progress and certificates are tied to the adult account that signed in.",
      "We do not knowingly collect personal information directly from children under 13 for marketing or advertising.",
      "If you believe a child under 13 created an account or submitted data without parental consent, email hello@mentr.in and we will delete it promptly.",
    ],
  },
  {
    title: "What we collect — parents & students",
    body: [
      "Account: email address (verified with a one-time password / OTP), role, and login activity.",
      "Profile you provide: name, mobile/WhatsApp number, country, city, and area.",
      "Hiring activity: tutoring requirements you post, demo bookings you send, pitches you receive or accept, shortlists, and dashboard actions.",
      "Optional products: Learn Python progress and certificates if you use that course, and Loop practice if you use that.",
      "If you send a requirement without logging in (guest form), we collect the name, email, phone, and message you submit so we can notify matching mentors and show the lead in product inboxes.",
      "Parent interest records may also come from multiple lawful sources beyond a Mentr login — for example when a parent or student has enquired about tutoring, mentoring, coaching, or related education services on other websites or partners, and that enquiry is shared with us (including as a paid or partner lead where the enquiry is marked high-intent). We do not publicly name those source portals in this policy. Fields typically include name, phone, email, location signals, and enquiry context needed to offer connectivity.",
    ],
  },
  {
    title: "What we collect — faculty & mentors",
    body: [
      "Account: email (OTP-verified), role, and login activity.",
      "Public teaching profile: name, photo, bio, subjects, levels, languages, qualifications, experience, teaching modes, rates (if shared), availability, city/area, WhatsApp number, and optional credentials or links you add.",
      "Platform activity: demo bookings, board pitches, profile views, and Premium subscription / payment records (processed via Razorpay — we do not store full card numbers).",
      "Approximate location derived from profile address or login IP may be used to place you on maps and improve local search — not to track you continuously.",
    ],
  },
  {
    title: "Why we collect it (purposes)",
    body: [
      "To operate Mentr: accounts, search, demo bookings, the requirements board, dashboards, and support.",
      "To offer connectivity between people interested in tutoring/mentoring and mentors — including Premium directory tools for eligible mentors.",
      "To verify email ownership (for Mentr accounts), reduce spam and abuse, and investigate safety reports.",
      "To send transactional messages (OTP, important account notices). Marketing emails, if any, will follow applicable law and opt-out options.",
      "To improve the product using aggregated analytics (Google Analytics) on public pages and logged-in product pages except admin surfaces. When ads are enabled, public pages may also show Google AdSense ads, as described below.",
    ],
  },
  {
    title: "Where Premium parent / enquiry data comes from",
    body: [
      "The Premium parent directory and related outreach tools may include contacts from more than one place:",
      "(1) Parents or students who registered or filled a profile on Mentr.",
      "(2) People who submitted a guest or in-product enquiry on Mentr.",
      "(3) People who enquired about tutoring, mentoring, coaching, or related education services on other websites or through partners — including high-intent (“hot”) enquiries shared with us under paid or partner lead arrangements. We do not name those third-party portals in this policy.",
      "A listing means someone showed interest in tutoring or mentoring connectivity. It does not mean Mentr employs them, that they asked for you personally, or that they will hire anyone.",
      "Mentr-registered emails are OTP-verified. Partner-sourced phones and emails depend on what the source provided; Mentr does not independently guarantee every contact is current or authentic.",
      "Wrong listing? Email hello@mentr.in and we will review correction or removal as required by law.",
    ],
  },
  {
    title: "Free and Premium for tutors",
    body: [
      "Parents, guardians, and adult students never pay Mentr to search, post a requirement, or book a demo.",
      "A tutor may list a profile on the Free plan at ₹0. Free tutors can appear in search, keep a live listing, and pitch up to 2 parent posts a day, unless a different fair-use cap is shown in the product.",
      "Premium is an optional prepaid plan for tutors, priced in Indian rupees: ₹199 for 1 month, ₹499 for 3 months, or ₹1,499 for 12 months. The displayed price is the amount charged. Mentr does not add GST on top of that displayed price. Payment is processed by Razorpay. Mentr does not store full card numbers.",
      "Premium is prepaid for the months selected. It does not auto-renew. When the paid period ends, Premium tools stop and the tutor returns to Free rules. A tutor who already paid keeps Premium until the expiry already recorded on the account. We do not shorten a paid term that is still running.",
      "What Premium includes: seeing the parent’s name, phone, email, and WhatsApp on inbound requests (demo bookings, accepted pitches, and similar parent-to-tutor requests); accepting or replying to those requests; unlimited board pitches; the parent directory and related outbound reveal tools; and the other Premium listing perks shown at checkout (badge, featured placement, and SPOC where offered).",
      "What Premium is not: a placement agency, a staffing service, a guaranteed-hire product, or a promise of students, replies, trials, fees, or income. Mentr sells access to the tools described at purchase.",
      "Directory and requirements-board outbound reveals remain a separate Premium tool from inbound requests. An inbound parent who already asked for a Premium tutor stays visible for that tutor while Premium is active, and that inbound view does not consume the daily directory reveal cap. Outbound directory reveals currently share a daily cap of 5 parent contacts and an unlock window of about two hours, resetting at midnight IST, unless the product later changes those limits with notice on this page or in the product.",
    ],
  },
  {
    title: "When your phone number and email are visible",
    body: [
      "Contacts are never a public open list for anonymous website visitors. Visibility depends on the situation:",
      "Inbound requests: if a parent books a demo, accepts a pitch, or otherwise asks for a tutor, a Free tutor can see that a request exists. The product keeps the request locked on Free: the tutor does not see the parent’s name, phone, email, WhatsApp, or free-text notes, and cannot accept, call, or WhatsApp until Premium is active. Premium shows the parent so the tutor can reply.",
      "Tutor contact shown to parents: a tutor’s public listing may show the details the tutor chose to publish. After a tutor with Premium accepts a demo or a parent accepts a Premium tutor’s pitch, the parties can use the contact details the product then shows, as described in the dashboard.",
      "Premium directory and outbound board reveals: directory entries (from Mentr signup or multi-source enquiries above) may show name, area/city, and interest signals with contact masked. A Premium mentor may use a daily reveal to see phone and/or email for a limited unlock window. Reveal parent on the requirements board counts toward the same daily cap. These outbound tools are separate from inbound requests a parent already sent to that tutor.",
      "Guest requirement forms: what you submit may go to the mentors you chose and to Mentr admins for delivery and abuse control. A Free mentor still does not receive the parent’s name or phone from that inbound flow until Premium is active.",
      "Admins may access data to run the service, payments, and safety — not to sell contacts as a data-broker product.",
    ],
  },
  {
    title: "If you are a parent or student on Mentr",
    body: [
      "Booking, searching, and posting stay free for you. You do not pay Mentr to contact a tutor.",
      "By registering (or if your enquiry was lawfully shared with us for tutoring/mentoring connectivity), you understand name, location, and contact details may be used so tutors can be matched and so a tutor with active Premium can reply to a request you sent — under the visibility rules above.",
      "If you request a Free tutor, that tutor can see that a request arrived. Mentr does not show them your name or number until they have Premium. Your dashboard is the place to track the request.",
      "We may also show internal seed/backfill directory rows for product density; those are not a substitute for rules on real or partner-sourced records.",
      "Edit your Mentr profile in the dashboard. For deletion or correction, email hello@mentr.in (we aim for 7 days, subject to legal retention such as payments).",
    ],
  },
  {
    title: "What we do not do",
    body: [
      "We do not sell your personal data to data brokers as a standalone product.",
      "We do not take a platform commission on tutoring fees you agree privately with a mentor.",
      "We do not guarantee that Premium (or any feature) will produce hires, replies, or income.",
      "Mentors must not scrape, bulk-export, resell, or spam contacts from Mentr — that breaks our Terms.",
    ],
  },
  {
    title: "Cookies & sessions",
    body: [
      "We use a session cookie / token to keep you signed in.",
      "We use Google Analytics (gtag.js) on public pages and on logged-in product pages, including dashboards and checkout, to understand traffic and the signup-to-payment funnel. Analytics may set cookies such as _ga. We do not load Google Analytics on admin surfaces.",
      "When advertising is switched on, public marketing and guide pages aimed at parents and tutors may load Google AdSense. Google and partners may then use cookies for ads, including personalised ads where applicable. We do not load AdSense on logged-in dashboards. Ads are not loaded unless advertising is switched on in the product.",
      "You can manage ad personalisation in Google Ad Settings and control cookies in your browser. See also our Cookie policy.",
    ],
  },
  {
    title: "Your controls",
    body: [
      "Edit profile details anytime from your dashboard.",
      "Delete your account from the bottom of your dashboard. You must type delete to confirm. You can also email hello@mentr.in from your registered address. Razorpay may keep the payment record for a charge that already went through.",
      "Public pages show a cookie notice; dismissing it stores that preference on your device. That notice does not currently switch Google Analytics or AdSense on or off.",
    ],
  },
  {
    title: "Privacy rights in India",
    body: [
      "Mentr is operated from Bengaluru, India. Depending on applicable law, including the Digital Personal Data Protection Act, 2023 and rules notified under it, you may have rights to access, correct, or erase personal data we hold about you, and to raise a grievance.",
      "To make a request, email hello@mentr.in from your registered address, or with enough information for us to find your record. We review access, correction, and deletion requests. Account deletion is also available from the dashboard. Payment records may be retained where a charge already went through.",
      "This section describes how requests are handled in the product today. It is not legal advice. Counsel should confirm DPDP duties, notices, consent for partner-sourced leads, and grievance-officer requirements before this page is treated as a complete compliance statement.",
      "We do not currently publish a separate named grievance officer on this page. Privacy requests go to hello@mentr.in.",
    ],
  },
  {
    title: "Changes",
    body: [
      "Material changes will be noted on this page with an updated date. Continued use after changes means you accept the updated policy where permitted by law. Significant changes may also be flagged at next login or by email.",
      `Last substantive update: ${LEGAL_LAST_UPDATED_LABEL} — inbound parent identity is shown to a tutor only while that tutor has active Premium. Free request cards stay locked. Existing paid Premium remains active until its recorded expiry.`,
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen">
        <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-coral">
            Legal
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Privacy policy
          </h1>
          <p className="mt-3 text-sm font-semibold text-muted">
            Last updated: {LEGAL_LAST_UPDATED_LABEL}
          </p>
          <p className="mt-5 text-base leading-relaxed text-muted">
            This policy explains what Mentr collects from parents, students, and
            mentors, why we collect it, and exactly when phone numbers and emails
            become visible. Read it together with our{" "}
            <Link
              href="/terms"
              className="font-semibold text-coral underline-offset-2 hover:underline"
            >
              Terms of service
            </Link>
            .
          </p>

          <div className="mt-10 space-y-10">
            {sections.map((s) => (
              <section key={s.title}>
                <h2 className="text-lg font-bold text-ink">{s.title}</h2>
                <ul className="mt-3 space-y-2.5">
                  {s.body.map((line) => (
                    <li
                      key={line.slice(0, 48)}
                      className="flex gap-2.5 text-[15px] leading-relaxed text-muted"
                    >
                      <span
                        aria-hidden
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-coral"
                      />
                      {line}
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            <section>
              <h2 className="text-lg font-bold text-ink">
                Advertising & third-party services
              </h2>
              <ul className="mt-3 space-y-2.5">
                <li className="flex gap-2.5 text-[15px] leading-relaxed text-muted">
                  <span
                    aria-hidden
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-coral"
                  />
                  Public pages for parents and tutors (home, blog, guides, FAQ, and similar) may show
                  ads served by Google AdSense (publisher ID {ADSENSE_CLIENT_ID}
                  ). We do not place AdSense on logged-in dashboards.
                </li>
                <li className="flex gap-2.5 text-[15px] leading-relaxed text-muted">
                  <span
                    aria-hidden
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-coral"
                  />
                  Google may collect device and usage data for ad delivery and
                  measurement. See{" "}
                  <a
                    href="https://policies.google.com/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-coral underline-offset-2 hover:underline"
                  >
                    Google&apos;s Privacy Policy
                  </a>{" "}
                  and{" "}
                  <a
                    href="https://policies.google.com/technologies/ads"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-coral underline-offset-2 hover:underline"
                  >
                    How Google uses data in advertising
                  </a>
                  .
                </li>
                <li className="flex gap-2.5 text-[15px] leading-relaxed text-muted">
                  <span
                    aria-hidden
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-coral"
                  />
                  Manage personalised ads at{" "}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-coral underline-offset-2 hover:underline"
                  >
                    Google Ad Settings
                  </a>
                  . EU/UK users can also visit{" "}
                  <a
                    href="https://www.youronlinechoices.eu"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-coral underline-offset-2 hover:underline"
                  >
                    Your Online Choices
                  </a>
                  .
                </li>
                <li className="flex gap-2.5 text-[15px] leading-relaxed text-muted">
                  <span
                    aria-hidden
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-coral"
                  />
                  Logged-in dashboard and account pages are not monetised with
                  third-party ads. Our ads.txt file at{" "}
                  <Link
                    href="/ads.txt"
                    className="font-semibold text-coral underline-offset-2 hover:underline"
                  >
                    mentr.in/ads.txt
                  </Link>{" "}
                  lists authorised ad sellers. See also our{" "}
                  <Link
                    href="/cookie-policy"
                    className="font-semibold text-coral underline-offset-2 hover:underline"
                  >
                    Cookie policy
                  </Link>
                  .
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-bold text-ink">Contact</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                Operator: Paprly · Product: Mentr · Location: Bengaluru,
                Karnataka, India. Privacy questions, deletion requests, and
                safety concerns:{" "}
                <a
                  href="mailto:hello@mentr.in"
                  className="font-semibold text-coral underline-offset-2 hover:underline"
                >
                  hello@mentr.in
                </a>
                .
              </p>
            </section>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
