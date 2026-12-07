import { loopDisplay, loopKicker, loopPage } from "@/components/developer-pro/loop-ui";
import { DEVELOPER_PRO_PATH } from "@/lib/developer-pro";
import { cn } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export function DeveloperProShell({
  kicker,
  title,
  intro,
  children,
}: {
  kicker: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <div className={loopPage}>
      <div className="border-b border-rule px-5 py-12 sm:px-8">
        <div className="mx-auto max-w-[840px]">
          <Link
            href={DEVELOPER_PRO_PATH}
            className="inline-flex items-center gap-1.5 font-loop-mono text-[11px] uppercase tracking-wider text-quiet hover:text-cobalt-500"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Loop
          </Link>
          <p className={cn("mt-6", loopKicker)}>{kicker}</p>
          <h1 className={cn("mt-3 text-3xl sm:text-4xl", loopDisplay)}>{title}</h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-quiet">{intro}</p>
        </div>
      </div>
      <div className="mx-auto max-w-[840px] px-5 py-12 sm:px-8">{children}</div>
    </div>
  );
}
