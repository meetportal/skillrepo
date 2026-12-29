import { FC } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Block, counterOf, dotOf, fitRow, Flood, Ground, hand, inkOf, lin, Look, mix, morphPath, packBlock, Scene, setRow, shapeOf, soft, Stage, Stop, swell, Word } from "../kits/living-type";
import { FRAMES, T } from "./timing";

const LOUD = "#FF5C8A", QUIET = "#F9E3E6", INK = "#38091F", HOT = "#D81B60";
const L = 98, W = 884;
const small: Look = { face: "roboto", size: 92, wght: 330, wdth: 100, track: -0.004 };
/** The light cut sets its word spaces tight: open them a little. */
const airy = (size: number) => (_: number, ch: string) => (ch === " " ? { gap: size * 0.05 } : undefined);
/** Volume of a quiet word: up from the hairline, down to it again. */
const vol = (f: number, at: number, w: number, until = 9999, len = 14) => mix(100, w, soft(f, at, len) * (1 - hand(f, until - 11, until - 2)));
const seen = (f: number, at: number, until = 9999) => lin(f, at - 1, at + 3) * (1 - lin(f, until - 3, until));
const Quiet: FC<{ f: number; at: number; until?: number; text: string; y: number; look: Look; x?: number; align?: "l" | "c" | "r"; fill?: string; dot?: string; row?: ReturnType<typeof setRow> }> = ({ f, at, until, text, y, look, x = L, align = "l", fill = INK, dot, row }) =>
  f < at || (until && f >= until) ? null : (
    <g opacity={seen(f, at, until)}>
      <Word f={f} text={text} row={row} per={airy(look.size)} {...look} wght={vol(f, at, look.wght!, until)} x={x} y={y} align={align} fill={fill} ink={dot ? (_, c) => (c === "." ? dot : undefined) : undefined} />
    </g>
  );

/* ---- 1: the shout ---- */
const ROWS = ["EMAIL", "EVERY", "BODY", "NOW"];
const hush: Look = { ...small, size: 128, wght: 400 };
const NOBODY = "nobody heard.", NY = 800;
const speck = dotOf(setRow(NOBODY, hush, airy(hush.size)), NOBODY.length - 1, L, NY, "l");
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
    <Word f={f} text={NOBODY} {...hush} per={airy(hush.size)} x={L} y={NY} align="l" fill={LOUD} in={{ at: [T.nobody, T.nobody + 9], kind: "fade" }} hide={[NOBODY.length - 1]} />
    <Word f={f} text={NOBODY} {...hush} per={airy(hush.size)} x={L} y={NY} align="l" fill={LOUD} hide={[...NOBODY.slice(0, -1)].map((_, i) => i)} set />
    <Word f={f} text="except the filter." {...hush} per={airy(hush.size)} x={L} y={NY + 156} align="l" fill={LOUD} in={{ at: T.except, kind: "fade" }} />
  </Scene>
);

/* ---- 3: the wall was the ink of an i ---- */
const QY = 1130, R = L + W;
const soft3: Look = { ...small, size: 150, wght: 300 };
const quieter = setRow("quieter.", soft3);
const Quieter: FC<{ f: number }> = ({ f }) => {
  const t = hand(f, T.quieter - 4, T.quieter + 28), out = T.ask - 6;
  const look: Look = { ...soft3, wght: f < T.quieter + 34 ? mix(1000, 300, hand(f, T.quieter + 6, T.quieter + 32)) : vol(f, 0, 300, out) };
  const row = setRow("quieter.", look), i = inkOf(row, 2, R, QY, "r"), s = Math.pow(34, 1 - t), u = 1 - Math.pow(1 - t, 2);
  const px = i.cx, py = QY - row.xh / 2;
  return (
    <Scene name="quieter">
      <g opacity={1 - lin(f, out - 3, out)} transform={`translate(${mix(540, px, u)} ${mix(960, py, u)}) scale(${s}) translate(${-px} ${-py})`}>
        <Word f={f} text="quieter." row={row} {...look} x={R} y={QY} align="r" fill={INK} set={t < 1} hide={f >= T.quieter + 34 ? [7] : []} />
      </g>
    </Scene>
  );
};

/* ---- 4: question, silence, answer ---- */
const QUESTION = "can I ask you something?";
const askLook: Look = { ...small, size: 96, wght: 420 };
const ask = setRow(QUESTION, askLook, airy(askLook.size));
const go: Look = { face: "roboto", size: 340, wght: 620, track: -0.02 };
const goFit = fitRow("go on.", go, W), goRow = goFit.row, GY = 1010;
/** Every letter grows heavy on its final seat, nobody is pushed. */
const seat = (now: typeof goRow, end: typeof goRow): typeof goRow => {
  const glyphs = now.glyphs.map((g, n) => { const e = end.glyphs[n]!, d = (e.x0 + e.x1 - g.x0 - g.x1) / 2; return { ...g, x: g.x + d, x0: g.x0 + d, x1: g.x1 + d }; });
  return { ...end, glyphs };
};
const Ask: FC<{ f: number }> = ({ f }) => (
  <Scene name="ask">
    <g opacity={1 - lin(f, T.askOut - 3, T.askOut)}>
      <Word f={f} text={QUESTION} row={f > T.askOut - 12 ? seat(setRow(QUESTION, { ...askLook, wght: vol(f, 0, 420, T.askOut) }, airy(askLook.size)), ask) : ask} {...askLook} x={L} y={600} align="l" fill={INK} in={{ at: [0, 6, 12, 18, 27].map((d) => T.ask + d), kind: "fade" }} dot={() => ({ o: f >= DOT[0]! + 16 ? 1 : 0 })} />
      {f >= T.answer && (
        <Word f={f} text="go on." {...go} x={L} y={GY} align="l" fill={HOT} in={{ at: [T.answer, T.answer + 9], kind: "fade" }} hide={[5]}
          row={seat(setRow("go on.", goFit.look, (i) => ({ ...goFit.per(i, ""), wght: vol(f, T.answer + (i > 2 ? 9 : 0), 620, T.askOut) })), goRow)} />
      )}
    </g>
  </Scene>
);

/* ---- 5: this volume, no, this ---- */
const say: Look = { ...small, size: 140, wght: 360, track: -0.012, pairs: { "e.": 0.03 } };
const VY = [610, 774];
/** The word comes up to its line as it gets smaller, so the three lines end evenly spaced. */
const volY = (f: number) => mix(1022, 938, hand(f, T.down, T.down + 29));
const VOLUME = "volume.";
/** Fills the measure when it comes, then every letter turns itself down to the volume of the sentence. */
const LOUDEST: Look = { ...say, size: 262, wght: 900, track: 0.004 };
const full = fitRow(VOLUME, LOUDEST, W);
const volume = (f: number) => setRow(VOLUME, { ...say, wght: vol(f, T.cold + 18, 360, T.coldOut) }, (i) => {
  const k = 1 - hand(f, T.down + i * 2, T.down + 17 + i * 2);
  if (k <= 0) return undefined;
  const a = full.per(i, "")!, up = soft(f, T.cold + 17, 7);
  return { wght: mix(360, mix(420, 900, up), k), size: mix(say.size, a.size!, k), wdth: mix(100, a.wdth!, k), track: mix(say.track!, full.look.track!, k) };
});
const Cold: FC<{ f: number }> = ({ f }) => (
  <Scene name="cold">
    <Quiet f={f} at={T.cold} until={T.coldOut} text="Cold email" y={VY[0]!} look={say} />
    <Quiet f={f} at={T.cold + 9} until={T.coldOut} text="works at this" y={VY[1]!} look={say} />
    {f >= T.cold + 18 && <g opacity={seen(f, T.cold + 18, T.coldOut)}><Word f={f} text={VOLUME} row={volume(f)} {...say} x={L} y={volY(f)} align="l" fill={INK} hide={[6]} /></g>}
  </Scene>
);

/* ---- 6: the block again, inside its margins: louder each day ---- */
const STEPS: [string, number, number, number][] = [["From separate domains,", 92, 340, 336], ["a few emails,", 138, 430, 468], ["a little louder", 134, 540, 600], ["each", 350, 560, 888], ["day.", 405, 560, 1200]];
/** One step up on every beat, only in weight: the edges hold. */
const louder = (f: number) => 560 + T.days.reduce((s, at, n) => s + [70, 90, 110, 140][n]! * soft(f, at, 9), 0);
const step = (f: number, n: number) => {
  const [text, size, wght] = STEPS[n]!, big = n > 2;
  return fitRow(text, { face: "roboto", size, wght: vol(f, T.steps[n]!, big ? louder(f) : wght), track: big ? -0.02 : -0.008 }, W).row;
};
const Steps: FC<{ f: number }> = ({ f }) => (
  <Scene name="steps">
    {STEPS.map(([text, size, , y], n) => f < T.steps[n]! ? null : (
      <g key={text} opacity={seen(f, T.steps[n]!)}><Word f={f} text={text} row={step(f, n)} face="roboto" size={size} x={L} y={y} align="l" fill={INK} hide={n === 4 ? [3] : []} /></g>
    ))}
  </Scene>
);

/* ---- 7: the name ---- */
const NAME = "Mailinfra.", NSIZE = 204, NAMEY = 760;
/** It comes in too loud and is turned down while the line under it says so. */
const nameRow = (f: number) => { const t = hand(f, T.sets, T.sets + 16); return fitRow(NAME, { face: "roboto", size: NSIZE, wght: mix(840, 600, t) + 150 * swell(f, 800, 16), track: mix(0.03, -0.02, t) }, W).row; };
/** A quiet row as wide as the name. */
const Under: FC<{ f: number; at: number; until?: number; text: string; y: number; size: number; wght: number }> = ({ f, at, until, text, y, size, wght }) =>
  f < at || (until && f >= until) ? null : (
    <g opacity={seen(f, at, until)}><Word f={f} text={text} row={fitRow(text, { face: "roboto", size, wght: vol(f, at, wght, until) }, W).row} face="roboto" size={size} x={L} y={y} align="l" fill={QUIET} /></g>
  );
const Name: FC<{ f: number }> = ({ f }) => (
  <Scene name="name">
    <Word f={f} text={NAME} row={nameRow(f)} face="roboto" size={NSIZE} x={L} y={NAMEY} align="l" fill={QUIET} dot={(i) => (i === 9 ? { fill: INK } : undefined)} />
    <Under f={f} at={T.sets} until={T.start - 1} text="sets the volume." y={908} size={124} wght={400} />
    <Under f={f} at={T.start} text="Start free at mailinfra.co" y={934} size={90} wght={600} />
    <Quiet f={f} at={T.pay} text="Pay only when it works." y={1064} look={{ ...small, size: 82, wght: 440 }} fill={QUIET} />
  </Scene>
);

/* ---- the stop: it leaves every sentence last and is first at the next ---- */
const DOT = [T.ask - 12, T.askOut - 6, T.coldOut - 7];
type Seat = { x: number; y: number; r: number };
const mixSeat = (a: Seat, b: Seat, t: number): Seat => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), r: mix(a.r, b.r, t) });
const one: Look = { face: "roboto", size: 300, wght: 600 };
const oneR = dotOf(setRow(".", one), 0, 0, 0).r;
const Thread: FC<{ f: number }> = ({ f }) => {
  let s: Seat, fill = HOT;
  if (f < T.quieter + 34 || (f >= DOT[0]! + 16 && f < T.answer + 9)) return null;
  if (f < T.answer) { s = mixSeat(dotOf(quieter, 7, R, QY, "r"), dotOf(ask, QUESTION.length - 1, L, 600, "l"), hand(f, DOT[0]!, DOT[0]! + 16)); fill = INK; }
  else {
    s = dotOf(goRow, 5, L, GY, "l"); s = { ...s, r: s.r * soft(f, T.answer + 9, 10) };
    if (f >= DOT[1]!) s = mixSeat(s, dotOf(volume(Math.min(Math.max(f, T.cold + 32), T.coldOut - 14)), 6, L, volY(f), "l"), hand(f, DOT[1]!, DOT[1]! + 18));
    if (f >= DOT[2]!) s = mixSeat(s, dotOf(step(Math.max(f, T.steps[4]! + 14), 4), 3, L, STEPS[4]![3], "l"), hand(f, DOT[2]!, DOT[2]! + 20));
  }
  const more = Math.max(0, (fill === HOT ? 13 * soft(f, T.answer + 9, 10) : 0) - s.r); // on its way it must stay visible, with its foot on the line
  s = { x: s.x + more, y: s.y - more, r: s.r + more };
  // the answer gets as loud as the shout was, and this time it is wanted
  if (f >= T.flood) return <Flood f={f} at={T.flood} x={s.x} y={s.y} r={s.r} color={HOT} len={13}><Name f={f} /></Flood>;
  return <Stop x={s.x} y={s.y} look={one} s={s.r / oneR} fill={fill} />;
};

export const Film: FC = () => {
  const f = Math.min(useCurrentFrame(), FRAMES);
  return (
    <AbsoluteFill>
      <Ground f={f} cuts={[[0, LOUD], [WALL, INK], [T.quieter - 4, QUIET], [T.name, HOT]]} />
      <Stage>
        {f < WALL && <Shout f={f} />}
        {f >= WALL && f < T.quieter - 4 && <Nobody f={f} />}
        {f >= T.quieter - 4 && f < T.ask - 6 && <Quieter f={f} />}
        {f >= T.ask && f < T.askOut && <Ask f={f} />}
        {f >= T.cold && f < T.coldOut && <Cold f={f} />}
        {f >= T.steps[0]! && f < T.name && <Steps f={f} />}
        {f >= T.name && <Name f={f} />}
        {f < T.name && <Thread f={f} />}
      </Stage>
    </AbsoluteFill>
  );
};
