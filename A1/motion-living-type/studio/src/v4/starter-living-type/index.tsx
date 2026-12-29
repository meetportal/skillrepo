import { FC } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { arrive, Block, both, Carry, clamp, dotOf, drop, fall, fallHit, fitRow, Flood, glide, Ground, growIn, hand, holeRow, hop, inkOf, keepStem, leave, leaveRow, Look, mix, Morph, nudge, PartWord, Scene, setRow, soft, Stage, standRow, stemOf, swell, track, wait, wave, Word } from "../kits/living-type";

/** Sixteen seconds that show each part of the kit once. Change the face, the two colours and the words first. */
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

/** 330: a small word falls out of its sentence, the big one opens right under it and closes again. */
const Hole: FC<{ f: number }> = ({ f }) => {
  const say: Look = { ...line, size: 93 }, top = setRow("please let it in", say), a = inkOf(top, 11, 90, 640, "l"), b = inkOf(top, 12, 90, 640, "l"), at = (a.x0 + b.x1) / 2;
  const open = soft(f, 340, 7) * (1 - hand(f, 364, 371)), big: Look = { face: "roboto", size: 330, track: -0.01 };
  const { row } = holeRow("room", big, 90, 900, { after: 1, at, gap: open * (b.x1 - a.x0 + 60), stem: 46 });
  return (
    <Scene name="hole">
      <Word f={f} text="please let it in" {...say} x={90} y={640} align="l" fill={INK} hide={[11, 12]} />
      <Word f={f} text="room" row={row} {...big} x={90} y={900} align="l" fill={INK} />
      <Word f={f} text="it" {...say} x={a.x0} y={640} align="l" fill={HOT} floor={260} set act={() => ({ dy: (fall(f, 336, 260, { g: 5 }).dy ?? 0) + 160 * leave(f, 361, 6) })} />
    </Scene>
  );
};
/** 378: two words share letters. The s drops out, t, e, a and m walk over and are redrawn on the way. Letters that differ would flow into each other. */
const Share: FC<{ f: number }> = ({ f }) => {
  const a = fitRow("steam", { face: "roboto", size: 300 }, 900, { stem: 60 }).row, b = fitRow("team", { face: "roboto", size: 400 }, 900, { stem: 60 }).row, go = f >= 392;
  return (
    <Scene name="share">
      <Word f={f} text="steam" row={a} size={300} x={90} y={Y} align="l" fill={INK} hide={go ? [1, 2, 3, 4] : []} act={(i) => (i === 0 ? fall(f, 390, 1300, { g: 6 }) : undefined)} set={go} />
      {go && <Carry f={f} a={{ row: a, x: 90, y: Y }} b={{ row: b, x: 90, y: Y + 60 }} pairs={[1, 2, 3, 4].map((i) => ({ from: i, to: i - 1, t: soft(f, 392 + i * 2, 14) }))} fill={INK} />}
    </Scene>
  );
};
/** 424: a load comes down, the word under it is pressed flat and stands up again: always as wide, always the same stem. */
const Press: FC<{ f: number }> = ({ f }) => {
  const hit = fallHit(424, 700, 6), t = soft(f, hit, 7) * (1 - hand(f, 452, 466)), h = mix(250, 184, t), foot = 1000;
  const under = standRow("hold", { face: "roboto" }, 560, h, 26);
  const above = clamp(fall(f, 424, 700, { g: 6, bounce: 0 }).dy ?? 0, 0, 700) - 700;
  return (
    <Scene name="press">
      <Word f={f} text="hold" in={{ at: 424, kind: "rise", step: 1 }} row={under.row} size={under.size} x={260} y={foot} align="l" fill={INK} />
      <Word f={f} text="tons" row={fitRow("tons", { face: "roboto", size: 330 }, 720, { stem: 86 }).row} size={330} x={180} y={foot - h - 24 + (f < hit ? above : 0)} align="l" fill={INK} />
    </Scene>
  );
};

export const Starter: FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Ground f={f} cuts={[[0, PAPER]]} />
      <Stage>
        {f < 60 ? <Wait f={f} /> : f < 114 ? <Wave f={f} /> : f < 176 ? <Pack f={f} /> : f < 222 ? <Built f={f} /> : f < 264 ? <Flow f={f} /> : f < 330 ? <Now f={f} /> : f < 378 ? <Hole f={f} /> : f < 424 ? <Share f={f} /> : <Press f={f} />}
      </Stage>
    </AbsoluteFill>
  );
};
