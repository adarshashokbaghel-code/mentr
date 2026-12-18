import { formatCount } from "@/lib/format-count";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp } from "lucide-react";
import type { ComponentType } from "react";

export { formatCount };

export function AdminStatCard({
  label,
  value,
  sub,
  accent = "default",
  icon: Icon,
  onClick,
  delta,
}: {
  label: string;
  value: string | number;
  sub?: string;
  accent?: "default" | "coral" | "sage" | "butter" | "premium";
  icon?: ComponentType<{ className?: string }>;
  onClick?: () => void;
  /** Last 7 days against the 7 days before. Shown only on the card. */
  delta?: { current: number; previous: number };
}) {
  const filled = accent !== "default";
  const accents = {
    default: "bg-white text-ink border-ink/15",
    coral: "bg-[#e85d04] text-white border-[#e85d04]",
    sage: "bg-[#1f6b45] text-white border-[#1f6b45]",
    butter: "bg-[#e6b325] text-ink border-[#e6b325]",
    premium: "bg-[#1c241f] text-[#f6e27a] border-[#1c241f]",
  };
  const iconTone = {
    default: "bg-ink text-white",
    coral: "bg-white/20 text-white",
    sage: "bg-white/20 text-white",
    butter: "bg-ink/10 text-ink",
    premium: "bg-white/10 text-[#f6e27a]",
  };
  const shown = typeof value === "number" ? formatCount(value) : value;

  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p
          className={cn(
            "text-[10px] font-bold uppercase tracking-[0.14em]",
            filled ? "text-current/80" : "text-muted",
          )}
        >
          {label}
        </p>
        {Icon ? (
          <span
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center",
              iconTone[accent],
            )}
            aria-hidden
          >
            <Icon className="h-3.5 w-3.5" />
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-[1.65rem] font-bold leading-none tabular-nums">{shown}</p>
      {delta ? <WeekDelta current={delta.current} previous={delta.previous} ink={filled} /> : null}
      {sub && (
        <p className={cn("mt-1.5 text-[11px]", filled ? "text-current/75" : "text-muted")}>
          {sub}
        </p>
      )}
    </>
  );

  const className = cn("border px-4 py-3 text-left", accents[accent]);

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cn(className, "w-full")}>
        {body}
      </button>
    );
  }

  return <div className={className}>{body}</div>;
}

function WeekDelta({
  current,
  previous,
  ink,
}: {
  current: number;
  previous: number;
  ink?: boolean;
}) {
  const diff = current - previous;
  if (diff === 0) {
    return (
      <p className={cn("mt-1 text-[11px] font-semibold", ink ? "text-current/70" : "text-muted")}>
        Flat vs the prior 7 days
      </p>
    );
  }
  const up = diff > 0;
  const pct = previous > 0 ? Math.round((Math.abs(diff) / previous) * 100) : null;
  const label = pct === null ? formatCount(Math.abs(diff)) : `${pct}%`;
  const Icon = up ? ArrowUp : ArrowDown;
  return (
    <p
      className={cn(
        "mt-1 flex items-center gap-1 text-[11px] font-semibold",
        ink ? "text-current" : up ? "text-[#1f7a4d]" : "text-[#c2410c]",
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
      <span>
        {up ? "+" : "−"}
        {label}
      </span>
      <span className="font-medium text-muted">vs prior 7 days</span>
    </p>
  );
}

export function AdminSection({
  id,
  title,
  description,
  children,
  actions,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-ink">{title}</h2>
          {description && (
            <p className="mt-0.5 text-xs text-muted">{description}</p>
          )}
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}

export function AdminBarList({
  items,
  emptyLabel = "No data",
}: {
  items: { label: string; value: number }[];
  emptyLabel?: string;
}) {
  if (items.length === 0) {
    return <p className="text-xs text-muted">{emptyLabel}</p>;
  }

  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item.label}>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="truncate font-medium text-ink">{item.label}</span>
            <span className="shrink-0 tabular-nums text-muted">{formatCount(item.value)}</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden bg-ink/10">
            <div
              className="h-full bg-ink"
              style={{ width: `${(item.value / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export type { AdminTrendPoint, AdminTrendSegment } from "./admin-trend-chart";
export { AdminTrendChart } from "./admin-trend-chart";
