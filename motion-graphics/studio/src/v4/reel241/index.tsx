import { FC } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Block, counterOf, dotOf, fitRow, Ground, hand, inkOf, lin, Look, mix, morphPath, packBlock, Scene, setRow, shapeOf, soft, Stage, swell, wave, Word } from "../kits/living-type";
import { FRAMES, T } from "./timing";

const LOUD = "#FF5C8A", QUIET = "#F9E3E6", INK = "#38091F", HOT = "#D81B60";
const L = 98, W = 884;
const small: Look = { face: "roboto", size: 92, wght: 330, wdth: 100, track: -0.004 };
/** Volume of a quiet word: up from the hairline, down to it again. */
const vol = (f: number, at: number, w: number, until = 9999, len = 14) => mix(100, w, soft(f, at, len) * (1 - hand(f, until - 9, until)));
const seen = (f: number, at: number, until = 9999) => lin(f, at - 1, at + 3) * (1 - lin(f, until - 5, until));
const Quiet: FC<{ f: number; at: number; until?: number; text: string; y: number; look: Look; x?: number; align?: "l" | "c" | "r"; fill?: string; dot?: string; row?: ReturnType<typeof setRow> }> = ({ f, at, until, text, y, look, x = L, align = "l", fill = INK, dot, row }) =>
  f < at || (until && f >= until) ? null : (
    <g opacity={seen(f, at, until)}>
      <Word f={f} text={text} row={row} {...look} wght={vol(f, at, look.wght!, until)} x={x} y={y} align={align} fill={fill} ink={dot ? (_, c) => (c === "." ? dot : undefined) : undefined} />
    </g>
  );

/* ---- 1: the shout ---- */
const ROWS = ["EMAIL", "EVERY", "BODY", "NOW"];
const hush: Look = { ...small, size: 128, wght: 400 };
const NOBODY = "nobody heard.", NY = 800;
const speck = dotOf(setRow(NOBODY, hush), NOBODY.length - 1, L, NY, "l");
/** Ink on every side at the second shout; at the third it closes everything but one hole. */
const RUN = 15, WALL = T.loud[2]! + 17;
const Shout: FC<{ f: number }> = ({ f }) => {
  const come = T.rows.map((at, n) => (n ? (f < at ? 0 : mix([1, 0.62, 0.78, 0.96][n]!, 1, soft(f, at, 8))) : 1)), now = soft(f, T.trade, 11);
  const a = soft(f, T.loud[0]!, 11), b = soft(f, T.loud[1]!, 11), c = hand(f, T.loud[2]! - 3, WALL);
  // rows are as high as they can be; every new one takes its room below and pushes the others up
  const h = [mix(200, 330, soft(f, 1, 12)), 250, 250, 250].map((v, n) => mix(v, n === 3 ? 474 : 178, now) * (n === 0 ? mix(1, 250 / 330, come[1]! * (1 - now)) : 1) * come[n]!);
  h[0] = mix(mix(mix(200, 330, soft(f, 1, 12)), 250, come[1]!), 178, now);
  const live = h.filter((v) => v > 6), gap = mix(20, 10, a), sum = live.reduce((s, v) => s + v, 0) + gap * (live.length - 1);
  const g = a * 60, box = { x: 70 - g * 1.6, y: 785 - sum / 2 - g * 2.2, w: 940 + g * 3.2, h: sum + g * 4.4 };
  const rows = ROWS.slice(0, live.length).map((text, n) => ({ text, h: h[n]! / 250 }));
  const stem = mix(mix(62, 78, now), 96, a), look = { face: "roboto" as const, track: -0.012, pairs: { EV: 0.02 } };
  const o = packBlock(rows, box, look, { gap, stem }).find((r) => r.text === "BODY");
  const hole = f >= T.loud[1]! && o ? counterOf(o.row, 1, o.x, o.y, "l") : null;
  // louder: nearer and fatter at once, round the hole of the O
  const s = 1 + 0.32 * b + 1.5 * c, spread = RUN * b + 120 * c;
  const tx = hole ? mix(hole.cx, speck.x, c) : 0, ty = hole ? mix(hole.cy, speck.y, c) : 0;
  const dot = shapeOf(".", hush), t = Math.pow(c, 0.7);
  return (
    <Scene name="shout">
      <g transform={hole ? `translate(${tx} ${ty}) scale(${s}) translate(${-hole.cx} ${-hole.cy})` : undefined}>
        <Block f={f} rows={rows} box={box} look={look} fill={INK} gap={gap} stem={stem} spread={spread} touch={f >= T.loud[0]!} set={f >= T.loud[0]!} />
      </g>
      {hole && c > 0 && (
        <>
          {/* a stroke this wide leaves slivers in tight curves: close the hole itself, then draw the speck */}
          <path fill={INK} transform={`translate(${tx} ${ty})`} d={place(hole.d, hole.dx - hole.cx, hole.dy - hole.cy, s)} />
          <path fill={LOUD} stroke={INK} strokeWidth={2 * RUN * s * (1 - t)} transform={`translate(${tx} ${ty})`}
            d={morphPath(place(hole.d, hole.dx - hole.cx, hole.dy - hole.cy, s), place(dot.d, -(dot.x0 + dot.x1) / 2, -(dot.y0 + dot.y1) / 2, 1), t)} />
        </>
      )}
    </Scene>
  );
};
const place = (d: string, dx: number, dy: number, s: number) => d.replace(/([MLQC])([^MLQCZ]*)/g, (_, op: string, v: string) => op + v.trim().split(/[ ,]+/).map((q, i) => ((Number(q) + (i % 2 ? dy : dx)) * s).toFixed(2)).join(" "));

/* ---- 2: what came of it ---- */
const Nobody: FC<{ f: number }> = ({ f }) => (
  <Scene name="nobody">
    <Word f={f} text={NOBODY} {...hush} x={L} y={NY} align="l" fill={LOUD} in={{ at: [T.nobody, T.nobody + 9], kind: "fade" }} hide={[NOBODY.length - 1]} />
    <Word f={f} text={NOBODY} {...hush} x={L} y={NY} align="l" fill={LOUD} hide={[...NOBODY.slice(0, -1)].map((_, i) => i)} set />
    <Word f={f} text="except the filter." {...hush} x={L} y={NY + 156} align="l" fill={LOUD} in={{ at: T.except, kind: "fade" }} />
  </Scene>
);

/* ---- 3: the wall was the ink of an i ---- */
const Quieter: FC<{ f: number }> = ({ f }) => {
  const t = hand(f, T.quieter - 4, T.quieter + 28), out = T.ask - 6;
  const look: Look = { ...small, size: 150, wght: f < T.quieter + 34 ? mix(1000, 300, hand(f, T.quieter + 6, T.quieter + 32)) : vol(f, 0, 300, out), wdth: 100 };
  const row = setRow("quieter.", look), i = inkOf(row, 2, L, NY, "l"), s = Math.pow(34, 1 - t);
  const px = i.cx, py = NY - row.xh / 2;
  return (
    <Scene name="quieter">
      <g opacity={1 - lin(f, out - 5, out)} transform={`translate(${mix(540, px, 1 - Math.pow(1 - t, 2))} ${mix(960, py, 1 - Math.pow(1 - t, 2))}) scale(${s}) translate(${-px} ${-py})`}>
        <Word f={f} text="quieter." row={row} {...look} x={L} y={NY} align="l" fill={INK} set={t < 1} />
      </g>
    </Scene>
  );
};

/* ---- 4: question, silence, answer ---- */
const ask: Look = { ...small, size: 88, wght: 360 };
const go: Look = { face: "roboto", size: 300, wght: 560, wdth: 104, track: -0.02 };
/** Every letter grows heavy on its final seat, nobody is pushed. */
const goRow = setRow("go on.", go);
const seat = (now: typeof goRow, end: typeof goRow): typeof goRow => {
  const glyphs = now.glyphs.map((g, n) => { const e = end.glyphs[n]!, d = (e.x0 + e.x1 - g.x0 - g.x1) / 2; return { ...g, x: g.x + d, x0: g.x0 + d, x1: g.x1 + d }; });
  return { ...end, glyphs };
};
const Ask: FC<{ f: number }> = ({ f }) => (
  <Scene name="ask">
    <g opacity={1 - lin(f, 455, 460)}>
      <Word f={f} text="can I ask you something?" {...ask} x={L} y={620} align="l" fill={INK} in={{ at: [0, 6, 12, 18, 27].map((d) => T.ask + d), kind: "fade" }} />
    </g>
    {f >= T.answer && f < 460 && (
      <g opacity={1 - lin(f, 455, 460)}>
        <Word f={f} text="go on." {...go} x={L + W} y={960} align="r" fill={HOT} in={{ at: [T.answer, T.answer + 9], kind: "fade" }}
          row={seat(setRow("go on.", go, (i) => ({ wght: vol(f, T.answer + (i > 2 ? 9 : 0), 560) })), goRow)} />
      </g>
    )}
  </Scene>
);

/* ---- 5: this volume ---- */
const say: Look = { ...small, size: 128, wght: 340, track: -0.012 };
const Cold: FC<{ f: number }> = ({ f }) => {
  const up = (i: number) => swell(f, T.again + i * 1.5, 14, 5), out = 560;
  return (
    <Scene name="cold">
      <Quiet f={f} at={T.cold} until={out} text="Cold email" y={680} look={say} />
      <Quiet f={f} at={T.cold + 9} until={out} text="works at" y={830} look={say} />
      <Quiet f={f} at={T.cold + 18} until={out} text="this volume." y={980} look={say}
        row={f >= T.again && f < T.again + 36 ? setRow("this volume.", say, (i) => (i > 4 && i < 11 ? { wght: mix(340, 1000, up(i - 5)), size: mix(128, 156, up(i - 5)) } : undefined)) : undefined} />
    </Scene>
  );
};

/* ---- 6: the block again, with air ---- */
const STEPS: [string, number, number, number][] = [["From separate domains,", 90, 310, 512], ["a few emails,", 150, 340, 680], ["a little louder", 150, 480, 852], ["each day.", 220, 680, 1070]];
const Steps: FC<{ f: number }> = ({ f }) => (
  <Scene name="steps">
    {STEPS.map(([text, size, wght, y], n) => {
      const at = T.steps[n]!, until = 681 - (3 - n) * 2;
      if (f < at || f >= until) return null;
      const { row } = fitRow(text, { face: "roboto", size, wght: vol(f, at, wght, until), track: -0.008 }, W);
      return <g key={text} opacity={seen(f, at, until)}><Word f={f} text={text} row={row} face="roboto" size={size} x={L} y={y} align="l" fill={INK} /></g>;
    })}
  </Scene>
);

/* ---- 7: the name ---- */
const NAME = "Mailinfra.", NSIZE = 204;
/** A quiet row as wide as the name. */
const Under: FC<{ f: number; at: number; until?: number; text: string; y: number; size: number; wght: number }> = ({ f, at, until, text, y, size, wght }) =>
  f < at || (until && f >= until) ? null : (
    <g opacity={seen(f, at, until)}><Word f={f} text={text} row={fitRow(text, { face: "roboto", size, wght: vol(f, at, wght, until) }, W).row} face="roboto" size={size} x={L} y={y} align="l" fill={INK} /></g>
  );
const Name: FC<{ f: number }> = ({ f }) => {
  const pos = mix(-4, 14, hand(f, 794, 830)), base = vol(f, T.name, 600);
  const { row } = fitRow(NAME, { face: "roboto", size: NSIZE, wght: base, track: -0.02 }, W, { per: (i) => ({ wght: mix(base, 820, wave(i, pos, 3.4)) }) });
  return (
    <Scene name="name">
      <g opacity={seen(f, T.name)}><Word f={f} text={NAME} row={row} face="roboto" size={NSIZE} x={L} y={790} align="l" fill={INK} ink={(i) => (i === 9 ? HOT : undefined)} /></g>
      <Under f={f} at={T.sets} until={T.start - 2} text="sets the volume." y={934} size={124} wght={380} />
      <Under f={f} at={T.start} text="Start free at mailinfra.co" y={914} size={88} wght={430} />
      <Under f={f} at={T.pay} text="Pay only when it works." y={1024} size={88} wght={300} />
    </Scene>
  );
};

export const Film: FC = () => {
  const f = Math.min(useCurrentFrame(), FRAMES);
  return (
    <AbsoluteFill>
      <Ground f={f} cuts={[[0, LOUD], [WALL, INK], [T.quieter - 4, QUIET]]} />
      <Stage>
        {f < WALL && <Shout f={f} />}
        {f >= WALL && f < T.quieter - 4 && <Nobody f={f} />}
        {f >= T.quieter - 4 && f < T.ask - 6 && <Quieter f={f} />}
        {f >= T.ask && f < 460 && <Ask f={f} />}
        {f >= T.cold && f < 560 && <Cold f={f} />}
        {f >= T.steps[0]! && f < 681 && <Steps f={f} />}
        {f >= T.name && <Name f={f} />}
      </Stage>
    </AbsoluteFill>
  );
};
