import { Composition } from "remotion";
import { LoopLaunchFilm16x9, LoopLaunchThumbnail } from "./LoopLaunchFilm";
import { LoopLaunchFilmVertical } from "./LoopLaunchFilmVertical";
import {
  DURATION_FRAMES,
  FPS,
  HEIGHT,
  VERTICAL_HEIGHT,
  VERTICAL_WIDTH,
  WIDTH,
} from "./theme";

export function RemotionRoot() {
  return (
    <>
      <Composition
        id="LoopLaunchFilm16x9"
        component={LoopLaunchFilm16x9}
        durationInFrames={DURATION_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="LoopLaunchFilmVertical"
        component={LoopLaunchFilmVertical}
        durationInFrames={DURATION_FRAMES}
        fps={FPS}
        width={VERTICAL_WIDTH}
        height={VERTICAL_HEIGHT}
      />
      <Composition
        id="LoopLaunchThumbnail"
        component={LoopLaunchThumbnail}
        durationInFrames={1}
        fps={FPS}
        width={1280}
        height={720}
      />
    </>
  );
}
