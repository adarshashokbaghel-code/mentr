import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { geist, geistMono } from "./fonts";
import { theme } from "../theme";

export function Eyebrow({ children }: { children: string }) {
  return (
    <div
      style={{
        fontFamily: geistMono.fontFamily,
        fontSize: 15,
        letterSpacing: "0.22em",
        textTransform: "uppercase",
        color: theme.quiet,
      }}
    >
      {children}
    </div>
  );
}

export function Headline({
  children,
  size = 72,
  delay = 0,
  instant = false,
}: {
  children: string;
  size?: number;
  delay?: number;
  instant?: boolean;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = spring({ frame: frame - delay, fps, config: { damping: 18, mass: 0.7, stiffness: 90 } });
  const opacity = instant ? 1 : interpolate(t, [0, 1], [0.2, 1]);
  const y = instant ? 0 : interpolate(t, [0, 1], [10, 0]);

  return (
    <div
      style={{
        fontFamily: geist.fontFamily,
        fontWeight: 500,
        fontSize: size,
        lineHeight: 1.05,
        letterSpacing: "-0.04em",
        color: theme.cream,
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      {children}
    </div>
  );
}

export function Support({ children, delay = 8 }: { children: string; delay?: number }) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [delay, delay + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        fontFamily: geist.fontFamily,
        fontSize: 24,
        lineHeight: 1.4,
        color: theme.quiet,
        opacity,
        maxWidth: 720,
      }}
    >
      {children}
    </div>
  );
}
