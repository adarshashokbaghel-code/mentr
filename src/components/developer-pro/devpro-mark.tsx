import { cn } from "@/lib/utils";
import "./devpro-mark.css";

/** AI glass Loop mark: ink word (light) / cream word (dark), glass o, blue and orange bloom. */
export function LoopLogo({
  className,
  priority,
  forceLight,
}: {
  className?: string;
  priority?: boolean;
  /** Kept so existing call sites compile. The glass mark is always used. */
  plain?: boolean;
  /** Always use the light (ink) mark — splash stays light regardless of theme. */
  forceLight?: boolean;
}) {
  const tight =
    className?.includes("loop-mark--lockup") ||
    className?.includes("loop-mark--mini") ||
    className?.includes("loop-mark--rail") ||
    className?.includes("loop-mark--bar");
  const lightSrc = tight ? "/loop-logo-bar.png" : "/loop-logo-ai.png";
  const darkSrc = tight ? "/loop-logo-bar-dark.png" : "/loop-logo-ai-dark.png";
  const height = tight ? 370 : 592;

  if (forceLight) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={lightSrc}
        alt="Loop"
        width={750}
        height={height}
        draggable={false}
        fetchPriority={priority ? "high" : "auto"}
        className={cn("loop-mark", className)}
      />
    );
  }

  return (
    <span className={cn("loop-mark-swap", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={lightSrc}
        alt="Loop"
        width={750}
        height={height}
        draggable={false}
        fetchPriority={priority ? "high" : "auto"}
        className="loop-mark loop-mark--lite"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={darkSrc}
        alt=""
        width={750}
        height={height}
        draggable={false}
        aria-hidden
        className="loop-mark loop-mark--nite"
      />
    </span>
  );
}
