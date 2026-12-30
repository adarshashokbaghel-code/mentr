import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../theme";

export function FilmBackground({ glow = 1 }: { glow?: number }) {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 180], [0, 18], { extrapolateRight: "extend" });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(ellipse 48% 36% at ${12 + drift * 0.15}% 8%, rgba(61,142,239,${0.16 * glow}), transparent 70%),
            radial-gradient(ellipse 40% 32% at ${92 - drift * 0.1}% 14%, rgba(239,138,52,${0.12 * glow}), transparent 72%),
            radial-gradient(ellipse 55% 42% at 70% 100%, rgba(40,28,18,0.45), transparent 70%),
            linear-gradient(165deg, #090908 0%, #0d0c0b 48%, #110e0b 100%)
          `,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: 0.08,
          backgroundImage:
            "linear-gradient(rgba(245,242,234,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(245,242,234,0.06) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(ellipse at center, black 20%, transparent 78%)",
        }}
      />
    </AbsoluteFill>
  );
}
