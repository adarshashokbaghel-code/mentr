import type { ReactNode } from "react";
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { BrandMark } from "./components/BrandMark";
import { FilmBackground } from "./components/FilmBackground";
import { ProductStage } from "./components/ProductStage";
import { Soundtrack } from "./components/Soundtrack";
import { TitleCard } from "./components/TitleCard";
import { Eyebrow, Headline, Support } from "./components/Type";
import { geist } from "./components/fonts";
import { theme } from "./theme";

function Fade({
  children,
  inFrames = 10,
  outAt,
}: {
  children: ReactNode;
  inFrames?: number;
  outAt?: number;
}) {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, inFrames], [0.82, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut =
    outAt === undefined
      ? 1
      : interpolate(frame, [outAt, outAt + 12], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  return <AbsoluteFill style={{ opacity: fadeIn * fadeOut }}>{children}</AbsoluteFill>;
}

function Opening() {
  const frame = useCurrentFrame();
  const mark = interpolate(frame, [8, 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const line = interpolate(frame, [36, 54], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const by = interpolate(frame, [50, 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sweep = interpolate(frame, [112, 168], [-40, 140], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const out = interpolate(frame, [168, 186], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: out }}>
      <FilmBackground glow={0.72} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <BrandMark width={280} opacity={mark} y={(1 - mark) * 12} />
        <div
          style={{
            marginTop: 28,
            fontFamily: geist.fontFamily,
            fontSize: 26,
            letterSpacing: `${0.48 - line * 0.08}em`,
            color: theme.cream,
            opacity: line,
          }}
        >
          LOOP
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: geist.fontFamily,
            fontSize: 18,
            color: theme.quiet,
            opacity: by,
          }}
        >
          by Mentr
        </div>
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `linear-gradient(105deg, transparent ${sweep - 18}%, rgba(245,242,234,0.14) ${sweep}%, transparent ${sweep + 16}%)`,
          mixBlendMode: "screen",
        }}
      />
    </AbsoluteFill>
  );
}

function ProductScene({
  clip,
  startFrom = 0,
  zoomFrom = 1,
  zoomTo = 1.025,
  panX = 0,
  panY = 0,
  objectPosition = "50% 0%",
  framed = false,
  playbackRate = 1,
  origin = "50% 0%",
  fit = "cover",
  inset = 40,
}: {
  clip: string;
  startFrom?: number;
  zoomFrom?: number;
  zoomTo?: number;
  panX?: number;
  panY?: number;
  objectPosition?: string;
  framed?: boolean;
  playbackRate?: number;
  origin?: string;
  fit?: "cover" | "contain";
  inset?: number;
}) {
  return (
    <Fade>
      <FilmBackground />
      <ProductStage
        src={clip}
        startFrom={startFrom}
        zoomFrom={zoomFrom}
        zoomTo={zoomTo}
        panX={panX}
        panY={panY}
        objectPosition={objectPosition}
        framed={framed}
        playbackRate={playbackRate}
        origin={origin}
        fit={fit}
        inset={inset}
      />
    </Fade>
  );
}

function Close() {
  const frame = useCurrentFrame();
  const mark = interpolate(frame, [6, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <FilmBackground glow={0.9} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <BrandMark width={228} opacity={mark} y={(1 - mark) * 8} />
        <div style={{ height: 26 }} />
        <Headline size={52} delay={14} instant>
          LOOP by Mentr
        </Headline>
        <div style={{ height: 14 }} />
        <Support delay={22}>Free company OA practice in the browser</Support>
        <div
          style={{
            marginTop: 28,
            fontFamily: geist.fontFamily,
            fontSize: 24,
            color: theme.cream,
            opacity: interpolate(frame, [38, 52], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          Start your loop.
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: geist.fontFamily,
            fontSize: 18,
            letterSpacing: "0.08em",
            color: theme.cobalt,
            opacity: interpolate(frame, [48, 62], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          mentr.in/loop
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

export function LoopLaunchFilm16x9() {
  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      <Soundtrack />

      <Sequence from={0} durationInFrames={186}>
        <Opening />
      </Sequence>

      <Sequence from={174} durationInFrames={216}>
        <ProductScene
          clip="recordings/01-splash.mp4"
          framed={false}
          zoomTo={1.02}
          startFrom={42}
          playbackRate={1.58}
        />
      </Sequence>

      <Sequence from={390} durationInFrames={72}>
        <TitleCard
          kicker="Loop by Mentr"
          title="Solve any Company Specific DSA/OA Questions."
          support="Timed Python practice for company OAs."
        />
      </Sequence>

      <Sequence from={462} durationInFrames={54}>
        <ProductScene
          clip="recordings/02-landing.mp4"
          startFrom={400}
          framed
          inset={28}
          zoomFrom={1}
          zoomTo={1.01}
          fit="contain"
          objectPosition="50% 0%"
        />
      </Sequence>

      <Sequence from={516} durationInFrames={84}>
        <ProductScene
          clip="recordings/02-landing.mp4"
          startFrom={516}
          playbackRate={0.88}
          framed
          inset={28}
          zoomFrom={1}
          zoomTo={1.012}
          fit="contain"
          objectPosition="50% 18%"
        />
      </Sequence>

      <Sequence from={600} durationInFrames={90}>
        <ProductScene clip="recordings/03-sheet.mp4" startFrom={24} zoomTo={1.02} />
      </Sequence>

      <Sequence from={690} durationInFrames={66}>
        <TitleCard kicker="Edutorial" title="Understand the idea." support="Then make it yours." />
      </Sequence>

      <Sequence from={756} durationInFrames={144}>
        <ProductScene
          clip="recordings/04-edutorial.mp4"
          startFrom={78}
          zoomTo={1.04}
          panY={-8}
          objectPosition="50% 8%"
        />
      </Sequence>

      <Sequence from={900} durationInFrames={66}>
        <TitleCard kicker="Solve" title="Put it to the test." support="Think. Experiment. Solve." />
      </Sequence>

      <Sequence from={966} durationInFrames={282}>
        <ProductScene
          clip="recordings/05-solve.mp4"
          startFrom={174}
          playbackRate={0.8}
          zoomTo={1.02}
          objectPosition="50% 20%"
        />
      </Sequence>

      <Sequence from={1248} durationInFrames={54}>
        <ProductScene clip="recordings/06-aptitude.mp4" startFrom={18} zoomTo={1.02} />
      </Sequence>

      <Sequence from={1302} durationInFrames={108}>
        <ProductScene
          clip="recordings/07-aptitude-solve.mp4"
          startFrom={42}
          zoomFrom={1}
          zoomTo={1}
          origin="50% 50%"
          objectPosition="50% 50%"
        />
      </Sequence>

      <Sequence from={1410} durationInFrames={66}>
        <TitleCard kicker="Progress" title="Every step counts." support="See how far you've come." />
      </Sequence>

      <Sequence from={1476} durationInFrames={138}>
        <ProductScene
          clip="recordings/08-profile.mp4"
          startFrom={48}
          framed
          inset={24}
          objectPosition="3% 0%"
          origin="0% 0%"
          zoomFrom={1.64}
          zoomTo={1.68}
        />
      </Sequence>

      <Sequence from={1614} durationInFrames={114}>
        <ProductScene
          clip="recordings/08-profile.mp4"
          startFrom={120}
          framed
          inset={24}
          zoomFrom={1.66}
          zoomTo={1.7}
          origin="0% 10%"
          objectPosition="3% 16%"
        />
      </Sequence>

      <Sequence from={1728} durationInFrames={252}>
        <Close />
      </Sequence>
    </AbsoluteFill>
  );
}

export function LoopLaunchThumbnail() {
  return (
    <AbsoluteFill>
      <FilmBackground />
      <div
        style={{
          position: "absolute",
          left: 56,
          top: 72,
          width: 430,
        }}
      >
        <BrandMark width={156} />
        <div style={{ height: 28 }} />
        <Eyebrow>Loop by Mentr</Eyebrow>
        <div style={{ height: 14 }} />
        <div
          style={{
            fontFamily: geist.fontFamily,
            fontWeight: 500,
            fontSize: 42,
            lineHeight: 1.05,
            letterSpacing: "-0.04em",
            color: theme.cream,
          }}
        >
          Solve company OA questions.
        </div>
        <div style={{ height: 14 }} />
        <div style={{ fontFamily: geist.fontFamily, fontSize: 22, lineHeight: 1.4, color: theme.quiet }}>
          Free. Timed Python. In the browser.
        </div>
        <div style={{ marginTop: 28, fontFamily: geist.fontFamily, color: theme.cobalt, fontSize: 20 }}>
          mentr.in/loop
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 48,
          top: 78,
          width: 700,
          height: 564,
          borderRadius: 18,
          overflow: "hidden",
          border: `1px solid ${theme.line}`,
          boxShadow: "0 40px 120px rgba(0,0,0,0.55)",
        }}
      >
        <Img
          src={staticFile("screenshots/landing.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "42% 36%",
          }}
        />
      </div>
    </AbsoluteFill>
  );
}
