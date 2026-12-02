import { Audio } from "@remotion/media";
import { interpolate, Sequence, staticFile, useVideoConfig } from "remotion";

export type Sfx = { at: number; name: string; volume?: number; frames?: number };

export const SoundTrack: React.FC<{ vo: string; music: string; voEndFrame: number; sfx: Sfx[]; musicStart?: number }> = ({
  vo,
  music,
  voEndFrame,
  sfx,
  musicStart = 0,
}) => {
  const { durationInFrames, fps } = useVideoConfig();
  const musicVolume = (f: number) =>
    interpolate(
      f,
      [0, 8, voEndFrame, voEndFrame + 12, durationInFrames - 18, durationInFrames - 1],
      [0, 0.11, 0.11, 0.3, 0.3, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
  return (
    <>
      <Sequence from={6} layout="none">
        <Audio src={staticFile(vo)} volume={1} />
      </Sequence>
      <Audio src={staticFile(music)} volume={musicVolume} trimBefore={Math.round(musicStart * fps)} />
      {sfx.map((s) => (
        <Sequence key={`${s.name}-${s.at}`} from={s.at} durationInFrames={s.frames} layout="none">
          <Audio src={staticFile(`sfx/${s.name}.wav`)} volume={s.volume ?? 0.4} />
        </Sequence>
      ))}
    </>
  );
};
