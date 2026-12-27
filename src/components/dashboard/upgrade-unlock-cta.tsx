import { cn } from "@/lib/utils";
import { Lock } from "lucide-react";

export const upgradeUnlockButtonClass =
  "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-coral px-3.5 text-[13px] font-bold text-white shadow-[0_8px_20px_rgba(255,154,77,0.28)] transition hover:bg-coral-dark active:scale-[0.98]";

export function UpgradeUnlockCta({
  className,
  label = "Upgrade to unlock",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span className={cn(upgradeUnlockButtonClass, className)}>
      <Lock className="h-3.5 w-3.5" />
      {label}
    </span>
  );
}
