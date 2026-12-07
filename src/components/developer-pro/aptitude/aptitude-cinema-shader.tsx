"use client";

import { MeshGradient } from "@paper-design/shaders-react";
import { cn } from "@/lib/utils";

type AptitudeCinemaShaderTone = "cinema" | "light";

/**
 * Paper MeshGradient bed.
 * `cinema` — film plate behind the typed line.
 * `light` — soft wash for the Aptitude stage (replaces hardcoded aurora blobs).
 */
export function AptitudeCinemaShader({
  className,
  tone = "cinema",
}: {
  className?: string;
  tone?: AptitudeCinemaShaderTone;
}) {
  const light = tone === "light";

  return (
    <div className={cn("overflow-hidden", className)} aria-hidden>
      <MeshGradient
        className="h-full w-full"
        width="100%"
        height="100%"
        colors={
          light
            ? [
                "#f7fbff",
                "#dcecff",
                "#9ec5ff",
                "#6aa8f5",
                "#ffd7b8",
                "#fd9a4a",
                "#fff8f2",
              ]
            : [
                "#e8f1ff",
                "#9ec5ff",
                "#0076ff",
                "#1659b8",
                "#ffc896",
                "#fd882f",
                "#fff6ef",
              ]
        }
        speed={light ? 0.55 : 1.05}
        distortion={light ? 0.55 : 0.95}
        swirl={light ? 0.28 : 0.55}
        grainMixer={light ? 0.18 : 0.35}
        grainOverlay={light ? 0.14 : 0.32}
        scale={light ? 1.08 : 1.12}
      />
    </div>
  );
}
