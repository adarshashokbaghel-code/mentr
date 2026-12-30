import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { theme } from "../theme";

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
};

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
}: ProductStageProps) {
  const frame = useCurrentFrame();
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
  const x = interpolate(frame, [0, 140], [0, panX], { extrapolateRight: "clamp" });
  const y = interpolate(frame, [0, 140], [0, panY], { extrapolateRight: "clamp" });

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
        <OffthreadVideo
          src={staticFile(src)}
          startFrom={startFrom}
          playbackRate={playbackRate}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: fit,
            objectPosition,
          }}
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
  const zoom = interpolate(frame, [0, 90], [zoomFrom, zoomTo], { extrapolateRight: "clamp" });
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
