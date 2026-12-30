import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FilmBackground } from "./FilmBackground";
import { geist, geistMono } from "./fonts";
import { theme } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * Branded chapter card: indexed kicker with a growing blossom rule, word-by-word
 * headline reveal (spring + de-blur), gradient-highlighted key words, drifting
 * accent glow and a chapter progress hairline. Exit is handled by <Shot>.
 */
export function TitleCard({
  kicker,
  title,
  support,
  index,
  highlight = [],
  size,
}: {
  kicker: string;
  title: string;
  support?: string;
  index?: string;
  highlight?: string[];
  size?: number;
}) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const words = title.split(" ");
  const fontSize = size ?? (title.length > 34 ? 82 : 104);

  const rule = spring({ frame: frame - 2, fps, config: { damping: 22, stiffness: 120 } });
  const kick = interpolate(frame, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sup = interpolate(frame, [14 + words.length * 2, 28 + words.length * 2], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const drift = interpolate(frame, [0, durationInFrames], [0, 1]);
  const glowPulse = 0.85 + 0.15 * Math.sin(frame / 9);
  const progress = interpolate(frame, [0, durationInFrames], [0, 1], clamp);

  return (
    <AbsoluteFill>
      <FilmBackground glow={1.05} />
      {/* Accent glow orbs */}
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          left: 980 + drift * 60,
          top: -120 + drift * 40,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(61,142,239,0.28) 0%, rgba(61,142,239,0) 62%)",
          filter: "blur(30px)",
          opacity: glowPulse,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 760,
          height: 760,
          left: 1180 - drift * 50,
          top: 420 - drift * 30,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(239,138,52,0.22) 0%, rgba(239,138,52,0) 62%)",
          filter: "blur(30px)",
        }}
      />
      {/* Big outline chapter numeral */}
      {index ? (
        <div
          style={{
            position: "absolute",
            right: 120 - drift * 30,
            bottom: 40,
            fontFamily: geist.fontFamily,
            fontWeight: 600,
            fontSize: 520,
            lineHeight: 1,
            letterSpacing: "-0.06em",
            color: "transparent",
            WebkitTextStroke: "2px rgba(245,242,234,0.07)",
            opacity: kick,
          }}
        >
          {index}
        </div>
      ) : null}

      <AbsoluteFill
        style={{
          alignItems: "flex-start",
          justifyContent: "center",
          paddingLeft: 160,
          paddingRight: 220,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: kick, transform: `translateY(${(1 - kick) * 8}px)` }}>
          {index ? (
            <div style={{ fontFamily: geistMono.fontFamily, fontSize: 18, letterSpacing: "0.18em", color: theme.ember }}>
              {index}
            </div>
          ) : null}
          <div
            style={{
              height: 2,
              width: 96 * rule,
              background: theme.blossom,
              borderRadius: 2,
              boxShadow: "0 0 18px rgba(142,196,250,0.55)",
            }}
          />
          <div
            style={{
              fontFamily: geistMono.fontFamily,
              fontSize: 18,
              letterSpacing: "0.26em",
              textTransform: "uppercase",
              color: theme.quiet,
            }}
          >
            {kicker}
          </div>
        </div>
        <div style={{ height: 30 }} />
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            columnGap: fontSize * 0.26,
            rowGap: 4,
            maxWidth: 1400,
            fontFamily: geist.fontFamily,
            fontWeight: 500,
            fontSize,
            lineHeight: 1.04,
            letterSpacing: "-0.045em",
            position: "relative",
          }}
        >
          {words.map((w, i) => {
            const t = spring({ frame: frame - 3 - i * 2.2, fps, config: { damping: 16, mass: 0.6, stiffness: 120 } });
            const clean = w.replace(/[.,]/g, "");
            const hot = highlight.includes(clean);
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  opacity: interpolate(t, [0, 0.6], [0, 1], clamp),
                  transform: `translateY(${(1 - t) * 46}px)`,
                  filter: `blur(${(1 - t) * 10}px)`,
                  color: hot ? undefined : theme.cream,
                  background: hot ? theme.blossom : undefined,
                  WebkitBackgroundClip: hot ? "text" : undefined,
                  backgroundClip: hot ? "text" : undefined,
                  WebkitTextFillColor: hot ? "transparent" : undefined,
                  paddingBottom: 6,
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
        {support ? (
          <div
            style={{
              marginTop: 30,
              fontFamily: geist.fontFamily,
              fontSize: 32,
              lineHeight: 1.35,
              color: theme.quiet,
              opacity: sup,
              transform: `translateY(${(1 - sup) * 12}px)`,
              maxWidth: 980,
            }}
          >
            {support}
          </div>
        ) : null}
      </AbsoluteFill>

      {/* Chapter progress hairline */}
      <div style={{ position: "absolute", left: 160, right: 160, bottom: 84, height: 1, background: "rgba(245,242,234,0.08)" }}>
        <div style={{ width: `${progress * 100}%`, height: 1, background: theme.blossom, opacity: 0.7 }} />
      </div>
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
  const opacity = interpolate(frame, [8, 22], [0, 1], clamp);
  const y = interpolate(frame, [8, 22], [10, 0], clamp);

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
        <div style={{ fontFamily: geistMono.fontFamily, fontSize: 15, letterSpacing: "0.22em", textTransform: "uppercase", color: theme.quiet }}>
          {kicker}
        </div>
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
