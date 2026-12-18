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
  const rails = {
    default: "bg-ink/20",
    coral: "bg-[#9a4e32]",
    sage: "bg-[#3d5c4a]",
    butter: "bg-[#8a8172]",
    premium: "bg-ink",
  };
  const shown = typeof value === "number" ? formatCount(value) : value;

  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
          {label}
        </p>
        {Icon ? (
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] bg-ink/[0.05] text-ink"
            aria-hidden
          >
            <Icon className="h-3.5 w-3.5" />
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-[1.65rem] font-bold leading-none tabular-nums text-ink">{shown}</p>
      {delta ? <WeekDelta current={delta.current} previous={delta.previous} /> : null}
      {sub && <p className="mt-1.5 text-[11px] text-muted">{sub}</p>}
    </>
  );

  const className = cn(
    "relative overflow-hidden rounded-[2px] border border-ink/10 bg-white px-4 py-3 text-left",
  );
  const rail = <span className={cn("absolute inset-y-0 left-0 w-0.5", rails[accent])} aria-hidden />;

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cn(className, "w-full")}>
        {rail}
        {body}
      </button>
    );
  }

  return (
    <div className={className}>
      {rail}
      {body}
    </div>
  );
}

function WeekDelta({
  current,
  previous,
}: {
  current: number;
  previous: number;
}) {
  const diff = current - previous;
  if (diff === 0) {
    return (
      <p className="mt-1 text-[11px] font-semibold text-muted">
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
        up ? "text-[#2f5d45]" : "text-[#9a4030]",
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
          <div className="mt-1 h-1.5 overflow-hidden rounded-[2px] bg-ink/10">
            <div
              className="h-full rounded-[2px] bg-ink"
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
