import { Img, staticFile } from "remotion";

export function BrandMark({
  width,
  opacity = 1,
  y = 0,
}: {
  width: number;
  opacity?: number;
  y?: number;
}) {
  return (
    <Img
      src={staticFile("brand/loop-logo-mark.png")}
      style={{
        width,
        opacity,
        transform: `translateY(${y}px)`,
        filter: "drop-shadow(0 18px 48px rgba(90,163,245,0.18))",
      }}
    />
  );
}
