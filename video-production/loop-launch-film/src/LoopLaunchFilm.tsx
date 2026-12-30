import type { ReactNode } from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BrandMark } from "./components/BrandMark";
import { FilmBackground } from "./components/FilmBackground";
import { CINE, GLIDE, ProductStage, type CameraKey, type Patch } from "./components/ProductStage";
import { Soundtrack } from "./components/Soundtrack";
import { TitleCard } from "./components/TitleCard";
import { Shot, type TransitionKind } from "./components/Transition";
import { Eyebrow } from "./components/Type";
import { geist, geistMono } from "./components/fonts";
import { theme } from "./theme";

/*
 * v2 edit. The score runs at 112.5 BPM = 16 frames per beat / 64 per bar, and every
 * cut below sits on that grid (see scripts/generate-score.py). Shots overlap by
 * OVERLAP frames so transitions are real dissolves / zoom-throughs, never hard cuts.
 * Camera keys are in source pixels of the 1920x1080 captures.
 */
const OVERLAP = 14;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Cut points (frames). Bar = 64 frames.
const CUT = {
  splash: 176,
  title1: 384, // bar 6, score drops
  landingCode: 464,
  landingPacks: 528,
  sheet: 608,
  title2: 704,
  edutorial: 768,
  title3: 912,
  solve: 976,
  aptitude: 1248,
  aptitudeSolve: 1312,
  title4: 1408, // bar 22, breakdown
  profile: 1472,
  close: 1728, // bar 27, final chord
  end: 1980,
} as const;

function Clip({
  from,
  to,
  enter = "dissolve",
  exit = "none",
  last = false,
  children,
}: {
  from: number;
  to: number;
  enter?: TransitionKind;
  exit?: TransitionKind;
  last?: boolean;
  children: ReactNode;
}) {
  const duration = to - from + (last ? 0 : OVERLAP);
  return (
    <Sequence from={from} durationInFrames={duration}>
      <Shot enter={enter} exit={exit} len={OVERLAP}>
        {children}
      </Shot>
    </Sequence>
  );
}

function Product({
  src,
  startFrom = 0,
  playbackRate = 1,
  camera,
  patches,
}: {
  src: string;
  startFrom?: number;
  playbackRate?: number;
  camera: CameraKey[];
  patches?: Patch[];
}) {
  return (
    <AbsoluteFill>
      <FilmBackground />
      <ProductStage src={src} startFrom={startFrom} playbackRate={playbackRate} camera={camera} patches={patches} />
    </AbsoluteFill>
  );
}

function Opening() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mark = spring({ frame: frame - 6, fps, config: { damping: 14, mass: 0.8, stiffness: 90 } });
  const ring = interpolate(frame, [6, 60], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const line = interpolate(frame, [30, 52], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const by = interpolate(frame, [44, 64], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const tag = interpolate(frame, [70, 92], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sweep = interpolate(frame, [96, 150], [-40, 140], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const push = interpolate(frame, [0, 190], [1, 1.06]);

  return (
    <AbsoluteFill>
      <FilmBackground glow={0.6 + ring * 0.4} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${push})` }}>
        <div
          style={{
            position: "absolute",
            width: 520 + ring * 260,
            height: 520 + ring * 260,
            borderRadius: "50%",
            border: "1px solid rgba(142,196,250,0.35)",
            opacity: (1 - ring) * 0.9,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 640,
            height: 640,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(90,163,245,0.20) 0%, rgba(239,138,52,0.08) 40%, transparent 68%)",
            filter: "blur(20px)",
            opacity: mark,
          }}
        />
        <BrandMark width={300} opacity={Math.min(1, mark * 1.4)} y={(1 - mark) * 24} />
        <div
          style={{
            marginTop: 30,
            fontFamily: geist.fontFamily,
            fontWeight: 500,
            fontSize: 30,
            letterSpacing: `${0.6 - line * 0.18}em`,
            color: theme.cream,
            opacity: line,
          }}
        >
          LOOP
        </div>
        <div style={{ marginTop: 12, fontFamily: geistMono.fontFamily, fontSize: 18, letterSpacing: "0.2em", color: theme.quiet, opacity: by }}>
          BY MENTR
        </div>
        <div
          style={{
            marginTop: 34,
            fontFamily: geist.fontFamily,
            fontSize: 26,
            color: theme.quiet,
            opacity: tag,
            transform: `translateY(${(1 - tag) * 10}px)`,
          }}
        >
          Company OA practice, built for the clock.
        </div>
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `linear-gradient(105deg, transparent ${sweep - 18}%, rgba(245,242,234,0.12) ${sweep}%, transparent ${sweep + 16}%)`,
          mixBlendMode: "screen",
        }}
      />
    </AbsoluteFill>
  );
}

function Close() {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  // Frame 0 here is the score's final downbeat.
  const mark = spring({ frame, fps, config: { damping: 13, mass: 0.7, stiffness: 110 } });
  const burst = interpolate(frame, [0, 40], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const head = interpolate(frame, [10, 28], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sup = interpolate(frame, [20, 38], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const cta = spring({ frame: frame - 30, fps, config: { damping: 16, stiffness: 120 } });
  const url = interpolate(frame, [44, 60], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sweep = interpolate(frame, [56, 110], [-30, 130], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const out = interpolate(frame, [durationInFrames - 18, durationInFrames], [1, 0], clamp);
  const breathe = 1 + 0.012 * Math.sin(frame / 20);

  return (
    <AbsoluteFill style={{ opacity: out }}>
      <FilmBackground glow={1.1} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            position: "absolute",
            width: 300 + burst * 700,
            height: 300 + burst * 700,
            borderRadius: "50%",
            border: "1.5px solid rgba(245,168,106,0.45)",
            opacity: (1 - burst) * 0.9,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 900,
            height: 900,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(90,163,245,0.22) 0%, rgba(239,138,52,0.10) 38%, transparent 66%)",
            filter: "blur(24px)",
            transform: `scale(${breathe})`,
          }}
        />
        <div style={{ transform: `scale(${0.86 + mark * 0.14})` }}>
          <BrandMark width={240} opacity={Math.min(1, mark * 1.3)} y={(1 - mark) * 14} />
        </div>
        <div
          style={{
            marginTop: 30,
            fontFamily: geist.fontFamily,
            fontWeight: 500,
            fontSize: 64,
            letterSpacing: "-0.04em",
            color: theme.cream,
            opacity: head,
            transform: `translateY(${(1 - head) * 14}px)`,
          }}
        >
          Loop by Mentr
        </div>
        <div style={{ marginTop: 12, fontFamily: geist.fontFamily, fontSize: 28, color: theme.quiet, opacity: sup }}>
          Free company OA practice, right in your browser.
        </div>
        <div
          style={{
            marginTop: 40,
            padding: 2,
            borderRadius: 999,
            background: theme.blossom,
            opacity: Math.min(1, cta * 1.2),
            transform: `translateY(${(1 - cta) * 16}px) scale(${0.94 + cta * 0.06})`,
            boxShadow: "0 0 50px rgba(142,196,250,0.25)",
          }}
        >
          <div
            style={{
              position: "relative",
              overflow: "hidden",
              borderRadius: 999,
              background: "#0d0c0b",
              padding: "18px 40px",
              display: "flex",
              alignItems: "center",
              gap: 18,
              fontFamily: geist.fontFamily,
              fontSize: 30,
              fontWeight: 500,
              color: theme.cream,
            }}
          >
            Start your loop
            <span style={{ fontFamily: geistMono.fontFamily, fontSize: 24, color: theme.cobalt, opacity: url }}>
              mentr.in/loop →
            </span>
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `linear-gradient(105deg, transparent ${sweep - 14}%, rgba(255,255,255,0.18) ${sweep}%, transparent ${sweep + 12}%)`,
              }}
            />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

export function LoopLaunchFilm16x9() {
  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      <Soundtrack />

      <Clip from={0} to={CUT.splash} enter="none" exit="zoom">
        <Opening />
      </Clip>

      {/* 3D product grid -> landing hero. "Tap to explore" (a website hint) is painted out. */}
      <Clip from={CUT.splash} to={CUT.title1} enter="zoom" exit="zoom">
        <Product
          src="recordings/01-splash.mp4"
          startFrom={42}
          playbackRate={1.58}
          patches={[{ x: 890, y: 620, w: 140, h: 62, color: "rgb(11,11,12)", blur: 9, until: 160 }]}
          camera={[
            { at: 0, x: 960, y: 560, z: 1.0 },
            { at: 150, x: 960, y: 520, z: 1.16, ease: GLIDE },
            { at: 162, x: 960, y: 540, z: 1.0, ease: CINE },
            { at: 222, x: 1080, y: 580, z: 1.24, ease: GLIDE },
          ]}
        />
      </Clip>

      <Clip from={CUT.title1} to={CUT.landingCode} enter="zoom" exit="zoom">
        <TitleCard
          index="01"
          kicker="Loop by Mentr"
          title="Solve any company-specific DSA / OA question."
          highlight={["company-specific"]}
          support="Free, timed practice, right in your browser."
        />
      </Clip>

      {/* Code window typing, framed tight enough to read on a phone. */}
      <Clip from={CUT.landingCode} to={CUT.landingPacks} enter="zoom" exit="slide">
        <Product
          src="recordings/02-landing.mp4"
          startFrom={360}
          camera={[
            { at: 0, x: 1180, y: 560, z: 1.45 },
            { at: 78, x: 1150, y: 590, z: 1.78, ease: GLIDE },
          ]}
        />
      </Clip>

      <Clip from={CUT.landingPacks} to={CUT.sheet} enter="slide" exit="slide">
        <Product
          src="recordings/02-landing.mp4"
          startFrom={500}
          playbackRate={0.88}
          camera={[
            { at: 0, x: 980, y: 470, z: 1.32 },
            { at: 94, x: 980, y: 560, z: 1.42, ease: GLIDE },
          ]}
        />
      </Clip>

      {/* Google sheet: settle, then push in on the row and its Solve button. */}
      <Clip from={CUT.sheet} to={CUT.title2} enter="slide" exit="zoom">
        <Product
          src="recordings/03-sheet.mp4"
          startFrom={24}
          camera={[
            { at: 0, x: 980, y: 560, z: 1.14 },
            { at: 40, x: 1045, y: 500, z: 1.4 },
            { at: 64, x: 1045, y: 500, z: 1.44, ease: GLIDE },
            { at: 98, x: 1560, y: 495, z: 1.95 },
          ]}
        />
      </Clip>

      <Clip from={CUT.title2} to={CUT.edutorial} enter="zoom" exit="zoom">
        <TitleCard index="02" kicker="Edutorial" title="Understand the idea." highlight={["idea"]} support="Then make it yours." />
      </Clip>

      <Clip from={CUT.edutorial} to={CUT.title3} enter="zoom" exit="zoom">
        <Product
          src="recordings/04-edutorial.mp4"
          startFrom={78}
          camera={[
            { at: 0, x: 990, y: 470, z: 1.48 },
            { at: 158, x: 990, y: 520, z: 1.64, ease: GLIDE },
          ]}
        />
      </Clip>

      <Clip from={CUT.title3} to={CUT.solve} enter="zoom" exit="zoom">
        <TitleCard index="03" kicker="Solve" title="Put it to the test." highlight={["test"]} support="Timed coding rounds, in Python." />
      </Clip>

      {/* Editor: code -> Run -> Accepted -> Submit -> Accepted modal, all framed close. */}
      <Clip from={CUT.solve} to={CUT.aptitude} enter="zoom" exit="slide">
        <Product
          src="recordings/05-solve.mp4"
          startFrom={135}
          playbackRate={0.95}
          camera={[
            { at: 0, x: 900, y: 420, z: 1.3 },
            { at: 22, x: 820, y: 360, z: 1.72 },
            { at: 62, x: 840, y: 380, z: 1.76, ease: GLIDE },
            { at: 80, x: 1440, y: 270, z: 2.0 },
            { at: 102, x: 900, y: 690, z: 1.75 },
            { at: 128, x: 920, y: 690, z: 1.8, ease: GLIDE },
            { at: 146, x: 1440, y: 270, z: 2.0 },
            { at: 154, x: 1440, y: 270, z: 2.0, ease: GLIDE },
            { at: 174, x: 960, y: 420, z: 1.7 },
            { at: 228, x: 960, y: 560, z: 1.32 },
            { at: 286, x: 960, y: 560, z: 1.37, ease: GLIDE },
          ]}
        />
      </Clip>

      <Clip from={CUT.aptitude} to={CUT.aptitudeSolve} enter="slide" exit="zoom">
        <Product
          src="recordings/06-aptitude.mp4"
          startFrom={16}
          playbackRate={0.85}
          camera={[
            { at: 0, x: 1000, y: 560, z: 1.18 },
            { at: 72, x: 1050, y: 480, z: 1.42, ease: GLIDE },
          ]}
        />
      </Clip>

      <Clip from={CUT.aptitudeSolve} to={CUT.title4} enter="zoom" exit="zoom">
        <Product
          src="recordings/07-aptitude-solve.mp4"
          startFrom={42}
          camera={[
            { at: 0, x: 560, y: 250, z: 1.9 },
            { at: 32, x: 600, y: 260, z: 1.85, ease: GLIDE },
            { at: 60, x: 1500, y: 300, z: 1.8 },
            { at: 80, x: 1500, y: 300, z: 1.8, ease: GLIDE },
            { at: 104, x: 960, y: 360, z: 1.3 },
          ]}
        />
      </Clip>

      <Clip from={CUT.title4} to={CUT.profile} enter="zoom" exit="zoom">
        <TitleCard index="04" kicker="Progress" title="Every step counts." highlight={["counts"]} support="See how far you've come." />
      </Clip>

      {/* Profile: one smooth pan over the high-res capture (no scroll jerk). */}
      <Clip from={CUT.profile} to={CUT.close} enter="zoom" exit="zoom">
        <Product
          src="screenshots/profile.png"
          camera={[
            { at: 0, x: 760, y: 250, z: 1.8 },
            { at: 60, x: 780, y: 270, z: 1.74, ease: GLIDE },
            { at: 118, x: 1050, y: 640, z: 1.46 },
            { at: 172, x: 1060, y: 640, z: 1.42, ease: GLIDE },
            { at: 226, x: 1420, y: 560, z: 1.46 },
            { at: 270, x: 1340, y: 560, z: 1.34, ease: GLIDE },
          ]}
        />
      </Clip>

      <Clip from={CUT.close} to={CUT.end} enter="zoom" last>
        <Close />
      </Clip>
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
