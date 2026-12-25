"use client";

import { CompanyMark } from "@/components/developer-pro/sheet/company-mark";
import Link from "next/link";

export type LoopCompanyProgressItem = {
  id: string;
  name: string;
  logo: string;
  solved: number;
  total: number;
};

export function LoopCompanyProgress({
  companies,
  note,
}: {
  companies: LoopCompanyProgressItem[];
  note?: string;
}) {
  const visible = [...companies]
    .filter((company) => company.total > 0)
    .sort((a, b) => b.solved - a.solved || a.name.localeCompare(b.name));

  return (
    <article className="loop-profile-card p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="loop-profile-title">Company progress</h2>
        <Link href="/loop/sheet" className="font-loop text-[13px] text-cobalt-500">
          Open sheet
        </Link>
      </div>
      {note ? <p className="mb-3 font-loop text-[12px] leading-5 text-quiet">{note}</p> : null}
      <div className="loop-profile-company-list" data-lenis-prevent>
        {visible.map((company) => {
          const pct = company.total ? Math.round((company.solved / company.total) * 100) : 0;
          return (
            <Link
              key={company.id}
              href={`/loop/sheet?company=${company.id}`}
              className="loop-profile-company"
            >
              <div className="flex items-center gap-2">
                <CompanyMark src={company.logo} name={company.name} size="sm" variant="plain" />
                <span className="min-w-0 truncate font-loop text-[13px] text-type">
                  {company.name}
                </span>
              </div>
              <div className="flex items-center justify-between font-loop-mono text-[11px] text-quiet">
                <span>
                  {company.solved}/{company.total}
                </span>
                <span>{pct}%</span>
              </div>
              <div className="loop-profile-bar">
                <span style={{ width: `${pct}%` }} />
              </div>
            </Link>
          );
        })}
      </div>
    </article>
  );
}
