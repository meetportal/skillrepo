import { FC } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { arrive, Block, both, dotOf, drop, fallHit, fitRow, Flood, glide, Ground, growIn, hand, hop, keepStem, leaveRow, Look, mix, Morph, nudge, PartWord, Scene, setRow, soft, Stage, stemOf, swell, track, wait, wave, Word } from "../kits/living-type";

/** Eleven seconds that show each part of the kit once. Change the face, the two colours and the words first. */
const PAPER = "#EFE9DC", INK = "#1B1A2E", HOT = "#F0532D";
const key: Look = { face: "roboto", size: 250, wght: 640, wdth: 90, track: -0.012 };
const line: Look = { face: "roboto", size: 84, wght: 500, wdth: 100, track: -0.008 };
const X = 540, Y = 900;

/** 0: a word waits, one letter taps, the last one leaves. */
const Wait: FC<{ f: number }> = ({ f }) => (
  <Scene name="wait">
    <Word f={f} text="wait" x={X} y={Y} {...key} fill={INK} act={(i) => (i === 2 ? wait(f, 6, 3, 9, 7) : i === 3 ? leaveRow(f, 40, 900) : undefined)} />
  </Scene>
);
/** 60: a wave of weight goes through a line; the outer edges stay because fitRow finds the width again in every frame. */
const Wave: FC<{ f: number }> = ({ f }) => {
  const pos = mix(-4, 13, hand(f, 60, 112));
  const { row } = fitRow("one by one", { ...line, size: 170, wght: 260 }, 860, { per: (i) => ({ wght: mix(260, 900, wave(i, pos, 3.6)) }) });
  return <Scene name="wave"><Word f={f} text="one by one" row={row} size={170} face="roboto" x={X} y={Y} fill={INK} /></Scene>;
};
/** 114: the packed block. Rows trade height, letters trade width, the outer edge never moves. */
const BOX = { x: 90, y: 420, w: 900, h: 860 };
const Pack: FC<{ f: number }> = ({ f }) => {
  const [a, b, c, o] = track(f, [{ at: 114, v: [1, 1, 1, 1] }, { at: 126, v: [1.9, 0.72, 0.72, 1], len: 14 }, { at: 150, v: [0.72, 0.72, 1.9, 2.6], len: 14 }]) as [number, number, number, number];
  return (
    <Scene name="block">
      <Block f={f} rows={[{ text: "WAIT", h: a }, { text: "YOUR", h: b, open: [1, 2.2, 1, 1], fill: HOT }, { text: "TURN", h: c, open: [1, o, 1, 1] }]} box={BOX} look={{ face: "roboto", track: -0.01 }} stem={58} fill={INK} />
    </Scene>
  );
};
/** 178: letters from parts. */
const Built: FC<{ f: number }> = ({ f }) => {
  const g = growIn(f, 178, 4, 5);
  return <Scene name="parts"><PartWord text="online" x={X} y={Y} size={150} stroke={36} color={INK} move={(k) => (k.dot ? { ...drop(f, 190, 700), grow: 1 } : g(k))} /></Scene>;
};
/** 222: one letter flows into the next. */
const Flow: FC<{ f: number }> = ({ f }) => {
  const big: Look = { ...key, size: 620, wght: 700 };
  return (
    <Scene name="morph">
      {f < 240 ? <Morph f={f} from="n" to="o" t={hand(f, 226, 238)} x={X} y={1080} a={big} fill={INK} /> : <Morph f={f} from="o" to="w" t={hand(f, 244, 256)} via="stop" x={X} y={1080} a={big} fill={INK} />}
    </Scene>
  );
};
/** 266: a word comes from the side, a letter is pushed, one swells, the stop falls, becomes the ground and the last word stands on it. */
const Now: FC<{ f: number }> = ({ f }) => {
  const end = setRow("now.", key), stop = dotOf(end, 3, X, Y);
  const fat = swell(f, 282, 12), px = stemOf(key);
  return (
    <Scene name="now">
      <Word f={f} text="now." x={X} y={Y} {...key} fill={INK} ink={(i) => (i === 3 ? HOT : undefined)}
        per={(i) => (i === 1 ? { ...keepStem({ ...key, wdth: mix(90, 130, fat) }, px) } : undefined)}
        act={(i) => (i === 3 ? drop(f, 280, 640) : i === 0 ? nudge(f, 276, -26, 290) : i === 2 ? both(arrive(f, 266, 700), hop(f, fallHit(280, 640), 9, 30)) : arrive(f, 266, 700))} />
      <Flood f={f} at={308} x={stop.x} y={stop.y} r={stop.r} color={HOT} len={14}>
        <Word f={f} text="go" x={X} y={Y} {...key} size={mix(230, 250, glide(f, 312))} wght={mix(300, 800, soft(f, 312, 12))} fill={PAPER} />
      </Flood>
    </Scene>
  );
};

export const Starter: FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Ground f={f} cuts={[[0, PAPER]]} />
      <Stage>
        {f < 60 ? <Wait f={f} /> : f < 114 ? <Wave f={f} /> : f < 176 ? <Pack f={f} /> : f < 222 ? <Built f={f} /> : f < 264 ? <Flow f={f} /> : <Now f={f} />}
      </Stage>
    </AbsoluteFill>
  );
};
