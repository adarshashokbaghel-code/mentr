import { Audio, staticFile } from "remotion";

// v2 mix (score + VO + UI sound design), mastered to -14 LUFS / <= -1.5 dBTP.
// The vertical cut still uses its original v1 mix so its timing stays in sync.
export function Soundtrack({ src = "audio/soundtrack.wav" }: { src?: string }) {
  return <Audio src={staticFile(src)} volume={1} />;
}
