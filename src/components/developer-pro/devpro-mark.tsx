import { cn } from "@/lib/utils";
import "./devpro-mark.css";

/** AI glass Loop mark: ink word, glass o, blue and orange bloom. */
export function LoopLogo({
  className,
  priority,
}: {
  className?: string;
  priority?: boolean;
  /** Kept so existing call sites compile. The glass mark is always used. */
  plain?: boolean;
}) {
  const tight =
    className?.includes("loop-mark--lockup") ||
    className?.includes("loop-mark--mini") ||
    className?.includes("loop-mark--rail") ||
    className?.includes("loop-mark--bar");
  return (
    <img
      src={tight ? "/loop-logo-bar.png" : "/loop-logo-ai.png"}
      alt="Loop"
      width={750}
      height={tight ? 370 : 592}
      draggable={false}
      fetchPriority={priority ? "high" : "auto"}
      className={cn("loop-mark", className)}
    />
  );
}
