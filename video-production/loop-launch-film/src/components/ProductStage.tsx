import type { CSSProperties } from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../theme";

/**
 * Camera keyframe in SOURCE pixels of the 1920x1080 capture.
 * x/y = focal point that ends up in the centre of the frame, z = zoom.
 * `at` is the local frame the camera arrives at this key; the move from the
 * previous key uses `ease` (defaults to a cinematic ease-in-out bezier).
 */
export type CameraKey = {
  at: number;
  x: number;
  y: number;
  z: number;
  ease?: (t: number) => number;
};

/** Rectangle (source px) to softly paint out, e.g. a "Tap to explore" hint. */
export type Patch = { x: number; y: number; w: number; h: number; color?: string; blur?: number; until?: number };

export const CINE = Easing.bezier(0.65, 0, 0.35, 1);
export const GLIDE = Easing.bezier(0.33, 0, 0.15, 1);

const SRC_W = 1920;
const SRC_H = 1080;

export function cameraAt(keys: CameraKey[], frame: number) {
  if (keys.length === 1 || frame <= keys[0].at) return { ...keys[0] };
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1];
    const b = keys[i];
    if (frame <= b.at) {
      const p = (b.at === a.at ? 1 : (frame - a.at) / (b.at - a.at));
      const e = (b.ease ?? CINE)(Math.min(1, Math.max(0, p)));
      // Interpolate zoom in log space so push-ins feel linear to the eye.
      const z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * e);
      return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, z, at: frame };
    }
  }
  return { ...keys[keys.length - 1] };
}

type ProductStageProps = {
  src: string;
  startFrom?: number;
  zoomFrom?: number;
  zoomTo?: number;
  panX?: number;
  panY?: number;
  inset?: number;
  appear?: boolean;
  framed?: boolean;
  objectPosition?: string;
  playbackRate?: number;
  origin?: string;
  fit?: "cover" | "contain";
  /** Eased camera path. When set, the shot is full-bleed and driven by these keys. */
  camera?: CameraKey[];
  patches?: Patch[];
  /** Subtle handheld drift in px (0 to disable). */
  drift?: number;
};

function Media({
  src,
  startFrom,
  playbackRate,
  style,
}: {
  src: string;
  startFrom: number;
  playbackRate: number;
  style: CSSProperties;
}) {
  if (/\.(png|jpe?g|webp)$/i.test(src)) {
    return <Img src={staticFile(src)} style={style} />;
  }
  return (
    <OffthreadVideo
      src={staticFile(src)}
      startFrom={startFrom}
      playbackRate={playbackRate}
      muted
      style={style}
    />
  );
}

export function ProductStage({
  src,
  startFrom = 0,
  zoomFrom = 1,
  zoomTo = 1.03,
  panX = 0,
  panY = 0,
  inset = 40,
  appear = true,
  framed = true,
  objectPosition = "50% 0%",
  playbackRate = 1,
  origin = "50% 0%",
  fit = "cover",
  camera,
  patches = [],
  drift = 1.6,
}: ProductStageProps) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  if (camera && camera.length > 0) {
    const cam = cameraAt(camera, frame);
    // Map source px to output px (the capture is 16:9 like the comp).
    const k = width / SRC_W;
    const z = Math.max(1, cam.z);
    const halfW = SRC_W / (2 * z);
    const halfH = SRC_H / (2 * z);
    const fx = Math.min(SRC_W - halfW, Math.max(halfW, cam.x));
    const fy = Math.min(SRC_H - halfH, Math.max(halfH, cam.y));
    const dx = drift * Math.sin(frame / 37) + drift * 0.6 * Math.sin(frame / 23 + 1.3);
    const dy = drift * 0.7 * Math.cos(frame / 41 + 0.4);
    const tx = width / 2 - fx * k * z + dx;
    const ty = height / 2 - fy * k * z + dy;

    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: theme.bg }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width,
            height,
            transformOrigin: "0 0",
            transform: `translate3d(${tx}px, ${ty}px, 0) scale(${z})`,
            willChange: "transform",
          }}
        >
          <Media
            src={src}
            startFrom={startFrom}
            playbackRate={playbackRate}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 50%" }}
          />
          {patches.map((p, i) => (
            <div
              key={i}
              style={{
                opacity:
                  p.until === undefined
                    ? 1
                    : interpolate(frame, [p.until - 3, p.until], [1, 0], {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                      }),
                position: "absolute",
                left: p.x * k,
                top: p.y * k,
                width: p.w * k,
                height: p.h * k,
                background: p.color ?? "rgba(11,12,13,0.96)",
                filter: `blur(${p.blur ?? 10}px)`,
                borderRadius: 999,
              }}
            />
          ))}
        </div>
        {/* Lens vignette keeps the eye on the focal area when we push in. */}
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background:
              "radial-gradient(ellipse 75% 70% at 50% 50%, transparent 55%, rgba(4,4,3,0.38) 100%)",
          }}
        />
      </AbsoluteFill>
    );
  }

  // Legacy framed / slow-zoom presentation (kept for compatibility).
  const enter = appear
    ? interpolate(frame, [0, 16], [0.92, 1], {
        easing: Easing.out(Easing.cubic),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;
  const zoom = interpolate(frame, [0, 140], [zoomFrom, zoomTo], {
    easing: Easing.inOut(Easing.quad),
    extrapolateRight: "clamp",
  });
  const x = interpolate(frame, [0, 140], [0, panX], { extrapolateRight: "clamp", easing: CINE });
  const y = interpolate(frame, [0, 140], [0, panY], { extrapolateRight: "clamp", easing: CINE });

  return (
    <AbsoluteFill
      style={{
        padding: framed ? inset : 0,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 10}px) scale(${0.985 + enter * 0.015})`,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: framed ? 16 : 0,
          overflow: "hidden",
          border: framed ? `1px solid ${theme.line}` : "none",
          boxShadow: framed
            ? "0 40px 120px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.03)"
            : "none",
          background: "#0c0b0a",
          position: "relative",
          transform: `translate(${x}px, ${y}px) scale(${zoom})`,
          transformOrigin: origin,
        }}
      >
        <Media
          src={src}
          startFrom={startFrom}
          playbackRate={playbackRate}
          style={{ width: "100%", height: "100%", objectFit: fit, objectPosition }}
        />
      </div>
    </AbsoluteFill>
  );
}

export function ProductStill({
  src,
  zoomFrom = 1.02,
  zoomTo = 1.08,
  objectPosition = "50% 40%",
}: {
  src: string;
  zoomFrom?: number;
  zoomTo?: number;
  objectPosition?: string;
}) {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 90], [zoomFrom, zoomTo], { extrapolateRight: "clamp", easing: CINE });
  return (
    <AbsoluteFill style={{ padding: 64 }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 18,
          overflow: "hidden",
          border: `1px solid ${theme.line}`,
          boxShadow: "0 40px 120px rgba(0,0,0,0.55)",
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition,
            transform: `scale(${zoom})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
}
