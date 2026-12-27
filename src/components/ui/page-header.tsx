import { cn } from "@/lib/utils";
import { mentrKicker } from "@/lib/design";
import type { ReactNode } from "react";

export function PageHeader({
  kicker,
  title,
  description,
  className,
}: {
  kicker?: string;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("max-w-2xl", className)}>
      {kicker ? <p className={mentrKicker}>{kicker}</p> : null}
      <h1 className="mt-2 text-[clamp(1.75rem,4vw,2.5rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-ink">
        {title}
      </h1>
      {description ? (
        <p className="mt-3 text-base leading-relaxed text-muted">{description}</p>
      ) : null}
    </header>
  );
}
