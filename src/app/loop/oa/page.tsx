import { DeveloperProShell } from "@/components/developer-pro/developer-pro-shell";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/json-ld";
import {
  DEVELOPER_PRO_OA_PATH,
  DEVELOPER_PRO_PATH,
  DEVELOPER_PRO_SHEET_PATH,
  DEVPRO_COMPANIES,
} from "@/lib/developer-pro";
import { hubOpenGraph } from "@/lib/seo";
import { loopGhost, loopPanel } from "@/components/developer-pro/loop-ui";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

const TITLE = "Placement Lab — timed company OA practice | Loop by Mentr";
const DESCRIPTION =
  "Timed company-style online assessments in Loop’s browser Python IDE. Company packs, auto-check, and OA practice for campus or off-campus hiring.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: DEVELOPER_PRO_OA_PATH },
  openGraph: hubOpenGraph(TITLE, DESCRIPTION, DEVELOPER_PRO_OA_PATH),
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
};

const ROADMAP = [
  { step: "01", title: "Company packs", text: "TCS, Infosys, Capgemini-style Python patterns — original problems, not leaked papers." },
  { step: "02", title: "Timed shell", text: "Fullscreen countdown, autosave, one-click submit with run log + /c/ share link." },
  { step: "03", title: "Pro history", text: "Attempt timeline for your placement season — export PDF for mentors or TPO." },
] as const;

export default function DeveloperProOaPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Loop by Mentr", path: DEVELOPER_PRO_PATH },
          { name: "Placement Lab", path: DEVELOPER_PRO_OA_PATH },
        ])}
      />
      <main id="main-content">
        <DeveloperProShell
          kicker="Placement Lab [building]"
          title="Timed OA practice that runs in your browser"
          intro="Until mocks ship, use the free Python compiler for scripts and Doom Arena for live interviews. Request the companies you need — we prioritise packs by demand."
        >
          <ul className="grid gap-3 sm:grid-cols-2">
            {DEVPRO_COMPANIES.map((company) => (
              <li key={company.name}>
                <Link href={DEVELOPER_PRO_SHEET_PATH} className={cn(loopPanel, "block p-5 transition hover:border-type/15")}>
                  <p className="loop-blossom-text w-fit font-loop text-[15px] font-semibold">{company.name}</p>
                  <h2 className="mt-2 text-lg font-medium">{company.question}</h2>
                  <p className="mt-1 text-[14px] leading-relaxed text-quiet">{company.pattern}</p>
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-10 space-y-4">
            {ROADMAP.map((r) => (
              <li key={r.step} className={cn(loopPanel, "p-5")}>
                <span className="font-loop-mono text-[11px] text-cobalt-500">{r.step}</span>
                <h2 className="mt-2 text-lg font-medium">{r.title}</h2>
                <p className="mt-1 text-[14px] leading-relaxed text-quiet">{r.text}</p>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/openpythoncompiler"
              className="loop-blossom-bg inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[13px] font-medium transition"
            >
              Practice in compiler <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/request-feature" className={loopGhost}>
              Request company pack
            </Link>
          </div>
        </DeveloperProShell>
      </main>
    </>
  );
}