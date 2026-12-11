"use client";

import { MeshGradient } from "@paper-design/shaders-react";
import { cn } from "@/lib/utils";

type AptitudeCinemaShaderTone = "cinema" | "light" | "library";

const SHADER = {
  cinema: {
    colors: ["#e8f1ff", "#9ec5ff", "#0076ff", "#1659b8", "#ffc896", "#fd882f", "#fff6ef"],
    speed: 1.05,
    distortion: 0.95,
    swirl: 0.55,
    grainMixer: 0.35,
    grainOverlay: 0.32,
    scale: 1.12,
  },
  light: {
    colors: ["#f7fbff", "#dcecff", "#9ec5ff", "#6aa8f5", "#ffd7b8", "#fd9a4a", "#fff8f2"],
    speed: 0.55,
    distortion: 0.55,
    swirl: 0.28,
    grainMixer: 0.18,
    grainOverlay: 0.14,
    scale: 1.08,
  },
  /** Warm hall: wood, cloth, and the Loop blossom, kept dark enough to sit under type. */
  library: {
    colors: ["#140e0c", "#3a2214", "#1a62c4", "#c45a12", "#5c3d8a", "#e8d6b0", "#102033"],
    speed: 0.38,
    distortion: 0.7,
    swirl: 0.42,
    grainMixer: 0.4,
    grainOverlay: 0.26,
    scale: 1.18,
  },
} as const;

/**
 * Paper MeshGradient bed.
 * `cinema` — film plate behind the typed line.
 * `light` — soft wash for the Aptitude stage (replaces hardcoded aurora blobs).
 * `library` — dark wood and blossom glow behind the library gate.
 */
export function AptitudeCinemaShader({
  className,
  tone = "cinema",
}: {
  className?: string;
  tone?: AptitudeCinemaShaderTone;
}) {
  const shader = SHADER[tone];

  return (
    <div className={cn("overflow-hidden", className)} aria-hidden>
      <MeshGradient
        className="h-full w-full"
        width="100%"
        height="100%"
        colors={[...shader.colors]}
        speed={shader.speed}
        distortion={shader.distortion}
        swirl={shader.swirl}
        grainMixer={shader.grainMixer}
        grainOverlay={shader.grainOverlay}
        scale={shader.scale}
      />
    </div>
  );
}
