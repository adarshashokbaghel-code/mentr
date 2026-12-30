import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type TransitionKind = "dissolve" | "zoom" | "slide" | "none";

const ease = Easing.bezier(0.65, 0, 0.35, 1);

/**
 * Wraps a shot with an enter and exit transition. Sequences overlap by `len`
 * frames, so the incoming shot (rendered on top) resolves over the outgoing one:
 *  - dissolve: clean cross-dissolve
 *  - zoom:     zoom-through (outgoing pushes in + blurs, incoming settles from 1.08x)
 *  - slide:    lateral push with a soft dissolve
 */
export function Shot({
  children,
  enter = "dissolve",
  exit = "none",
  len = 14,
}: {
  children: ReactNode;
  enter?: TransitionKind;
  exit?: TransitionKind;
  len?: number;
}) {
  const frame = useCurrentFrame();
  const { durationInFrames, width } = useVideoConfig();
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

  const pin = enter === "none" ? 1 : interpolate(frame, [0, len], [0, 1], { ...clamp, easing: ease });
  const pout = exit === "none" ? 0 : interpolate(frame, [durationInFrames - len, durationInFrames], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });

  let opacity = 1;
  let scale = 1;
  let tx = 0;
  let blur = 0;

  if (enter === "dissolve") opacity = pin;
  if (enter === "zoom") {
    opacity = interpolate(pin, [0, 0.6], [0, 1], clamp);
    scale *= interpolate(pin, [0, 1], [1.08, 1]);
    blur += interpolate(pin, [0, 1], [10, 0]);
  }
  if (enter === "slide") {
    opacity = interpolate(pin, [0, 0.5], [0, 1], clamp);
    tx += interpolate(pin, [0, 1], [width * 0.06, 0]);
  }

  if (exit === "zoom") {
    scale *= interpolate(pout, [0, 1], [1, 1.12]);
    blur += interpolate(pout, [0, 1], [0, 12]);
  }
  if (exit === "slide") tx -= interpolate(pout, [0, 1], [0, width * 0.05]);
  if (exit === "dissolve") opacity *= 1 - pout;

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: `translateX(${tx}px) scale(${scale})`,
        filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
}
