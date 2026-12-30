import { Audio, staticFile } from "remotion";

export function Soundtrack() {
  return <Audio src={staticFile("audio/soundtrack.wav")} volume={1} />;
}
