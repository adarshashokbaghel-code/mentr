import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FilmBackground } from "./FilmBackground";
import { geist } from "./fonts";
import { Eyebrow, Headline, Support } from "./Type";
import { theme } from "../theme";

export function TitleCard({
  kicker,
  title,
  support,
}: {
  kicker: string;
  title: string;
  support?: string;
}) {
  const frame = useCurrentFrame();
  const textIn = interpolate(frame, [0, 6], [0.78, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textOut = interpolate(frame, [58, 70], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <FilmBackground glow={0.8} />
      <AbsoluteFill
        style={{
          alignItems: "flex-start",
          justifyContent: "center",
          paddingLeft: 148,
          paddingRight: 148,
          opacity: textIn * textOut,
        }}
      >
        <Eyebrow>{kicker}</Eyebrow>
        <div style={{ height: 18 }} />
        <Headline size={64} instant>
          {title}
        </Headline>
        {support ? (
          <>
            <div style={{ height: 18 }} />
            <Support delay={0}>{support}</Support>
          </>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

export function LowerThird({
  kicker,
  title,
}: {
  kicker: string;
  title: string;
}) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [8, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y = interpolate(frame, [8, 22], [10, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        bottom: 48,
        opacity,
        transform: `translateY(${y}px)`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 6,
          padding: "12px 16px 14px",
          background: "linear-gradient(180deg, rgba(7,7,6,0.08), rgba(7,7,6,0.62))",
        }}
      >
        <Eyebrow>{kicker}</Eyebrow>
        <div
          style={{
            fontFamily: geist.fontFamily,
            fontSize: 28,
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
