import { interpolate, useCurrentFrame } from "remotion";
import { geist } from "./fonts";
import { Eyebrow } from "./Type";
import { theme } from "../theme";

export function CaptionBar({
  kicker,
  title,
}: {
  kicker: string;
  title: string;
}) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [10, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y = interpolate(frame, [10, 24], [8, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        bottom: 42,
        opacity,
        transform: `translateY(${y}px)`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "inline-flex",
          flexDirection: "column",
          gap: 6,
          padding: "12px 16px 13px",
          background: "linear-gradient(90deg, rgba(7,7,6,0.72), rgba(7,7,6,0.18))",
        }}
      >
        <Eyebrow>{kicker}</Eyebrow>
        <div
          style={{
            fontFamily: geist.fontFamily,
            fontSize: 26,
            letterSpacing: "-0.03em",
            color: theme.cream,
            fontWeight: 500,
          }}
        >
          {title}
        </div>
      </div>
    </div>
  );
}
