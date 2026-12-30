import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { BrandMark } from "./components/BrandMark";
import { FilmBackground } from "./components/FilmBackground";
import { Soundtrack } from "./components/Soundtrack";
import { Eyebrow, Headline, Support } from "./components/Type";
import { geist } from "./components/fonts";
import { theme } from "./theme";

function VerticalPlate({
  clip,
  kicker,
  title,
  startFrom = 0,
  playbackRate = 1,
  crop = 1,
  objectPosition = "50% 40%",
  plateHeight,
}: {
  clip: string;
  kicker: string;
  title: string;
  startFrom?: number;
  playbackRate?: number;
  crop?: number;
  objectPosition?: string;
  plateHeight?: number;
}) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 10], [0.88, 1], { extrapolateRight: "clamp" });
  const zoom = interpolate(frame, [0, 140], [1, 1.02], { extrapolateRight: "clamp" });
  const width = 1008;
  const height = plateHeight ?? Math.round(width * (9 / 16));
  const top = plateHeight ? 300 : 312;

  return (
    <AbsoluteFill style={{ opacity }}>
      <FilmBackground />
      <div style={{ position: "absolute", top: 96, left: 56, right: 56 }}>
        <Eyebrow>{kicker}</Eyebrow>
        <div style={{ height: 14 }} />
        <Headline size={46} instant>
          {title}
        </Headline>
      </div>
      <div
        style={{
          position: "absolute",
          left: 36,
          top,
          width,
          height,
          borderRadius: 24,
          overflow: "hidden",
          border: `1px solid ${theme.line}`,
          boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
          background: "#0c0b0a",
        }}
      >
        <OffthreadVideo
          src={staticFile(clip)}
          startFrom={startFrom}
          playbackRate={playbackRate}
          muted
          style={{
            width: `${100 / crop}%`,
            height: "100%",
            objectFit: crop < 1 ? "cover" : "contain",
            objectPosition,
            transform: `scale(${zoom})`,
            transformOrigin: objectPosition,
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 72,
          left: 56,
          fontFamily: geist.fontFamily,
          color: theme.quiet,
          fontSize: 22,
        }}
      >
        mentr.in/loop
      </div>
    </AbsoluteFill>
  );
}

function VerticalOpen() {
  const frame = useCurrentFrame();
  const mark = interpolate(frame, [8, 28], [0, 1], { extrapolateRight: "clamp" });
  const out = interpolate(frame, [168, 186], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <FilmBackground />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <BrandMark width={240} opacity={mark} />
        <div style={{ height: 28 }} />
        <Headline size={48} instant>
          LOOP
        </Headline>
        <Support delay={10}>by Mentr</Support>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

function VerticalTitle({ kicker, title }: { kicker: string; title: string }) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 6], [0.78, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill>
      <FilmBackground />
      <AbsoluteFill style={{ justifyContent: "center", padding: 64, opacity }}>
        <Eyebrow>{kicker}</Eyebrow>
        <div style={{ height: 18 }} />
        <Headline size={52} instant>
          {title}
        </Headline>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

function VerticalClose() {
  return (
    <AbsoluteFill>
      <FilmBackground />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: 64 }}>
        <BrandMark width={210} />
        <div style={{ height: 28 }} />
        <Headline size={46} instant>
          LOOP by Mentr
        </Headline>
        <div style={{ height: 14 }} />
        <Support delay={8}>Free company OA practice in the browser</Support>
        <div style={{ height: 28 }} />
        <div style={{ fontFamily: geist.fontFamily, fontSize: 24, color: theme.cream }}>
          Start your loop.
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: geist.fontFamily,
            fontSize: 20,
            color: theme.cobalt,
          }}
        >
          mentr.in/loop
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

export function LoopLaunchFilmVertical() {
  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      <Soundtrack src="audio/soundtrack-v1.wav" />

      <Sequence from={0} durationInFrames={186}>
        <VerticalOpen />
      </Sequence>
      <Sequence from={174} durationInFrames={216}>
        <VerticalPlate
          clip="recordings/01-splash.mp4"
          kicker="Loop"
          title="Free company OA practice."
          startFrom={42}
          playbackRate={1.58}
        />
      </Sequence>
      <Sequence from={390} durationInFrames={72}>
        <VerticalTitle kicker="Loop by Mentr" title="Solve company OA questions." />
      </Sequence>
      <Sequence from={462} durationInFrames={54}>
        <VerticalPlate
          clip="recordings/02-landing.mp4"
          kicker="Company OA practice"
          title="Solve in the browser."
          startFrom={400}
        />
      </Sequence>
      <Sequence from={516} durationInFrames={84}>
        <VerticalPlate
          clip="recordings/02-landing.mp4"
          kicker="Company packs"
          title="DSA and aptitude."
          startFrom={516}
          playbackRate={0.88}
          objectPosition="50% 55%"
        />
      </Sequence>
      <Sequence from={600} durationInFrames={90}>
        <VerticalPlate
          clip="recordings/03-sheet.mp4"
          kicker="DSA sheet"
          title="Company packs."
          startFrom={24}
        />
      </Sequence>
      <Sequence from={690} durationInFrames={66}>
        <VerticalTitle kicker="Edutorial" title="Understand the idea." />
      </Sequence>
      <Sequence from={756} durationInFrames={144}>
        <VerticalPlate
          clip="recordings/04-edutorial.mp4"
          kicker="Edutorial"
          title="Explore it."
          startFrom={78}
        />
      </Sequence>
      <Sequence from={900} durationInFrames={66}>
        <VerticalTitle kicker="Solve" title="Put it to the test." />
      </Sequence>
      <Sequence from={966} durationInFrames={282}>
        <VerticalPlate
          clip="recordings/05-solve.mp4"
          kicker="Python"
          title="Run the samples."
          startFrom={174}
          playbackRate={0.8}
        />
      </Sequence>
      <Sequence from={1248} durationInFrames={54}>
        <VerticalPlate
          clip="recordings/06-aptitude.mp4"
          kicker="Aptitude"
          title="Company OA aptitude."
          startFrom={18}
        />
      </Sequence>
      <Sequence from={1302} durationInFrames={108}>
        <VerticalPlate
          clip="recordings/07-aptitude-solve.mp4"
          kicker="Aptitude"
          title="Choose. Submit."
          startFrom={42}
        />
      </Sequence>
      <Sequence from={1410} durationInFrames={66}>
        <VerticalTitle kicker="Progress" title="Every step counts." />
      </Sequence>
      <Sequence from={1476} durationInFrames={138}>
        <VerticalPlate
          clip="recordings/08-profile.mp4"
          kicker="Profile"
          title="Your journey."
          startFrom={48}
          crop={0.58}
          objectPosition="2% 0%"
          plateHeight={1040}
        />
      </Sequence>
      <Sequence from={1614} durationInFrames={114}>
        <VerticalPlate
          clip="recordings/08-profile.mp4"
          kicker="Profile"
          title="Your Loop."
          startFrom={120}
          crop={0.58}
          objectPosition="2% 18%"
          plateHeight={1040}
        />
      </Sequence>
      <Sequence from={1728} durationInFrames={252}>
        <VerticalClose />
      </Sequence>
    </AbsoluteFill>
  );
}
