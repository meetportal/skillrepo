import { FC, ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  Box, boxOf, Camera, clamp, Cursor, Field, FlowLine, glide, hand, land, layout, leave, lin, mix, mixBox, onLine, Pill, pointer, press, reach, Select, smile, soft, Stage, startX, stopOf, Style, track, Type,
} from "../kits/gradient-flow";
import { CARD, CARD_FILL, DOT, END, HOPS, INK, PALETTE, REPLY, V, WHITE, WRITE } from "./timing";

type P = { x: number; y: number; r: number };
const Dot: FC<P & { sx?: number; sy?: number }> = ({ x, y, r, sx = 1, sy = 1 }) => <ellipse cx={x} cy={y} rx={r * sx} ry={r * sy} fill={DOT} />;
const quiet: Style = { size: 90, wght: 500, track: -0.022 };

/* One: a cursor edits the words */
const KEY_Y = 880;
const WORDS: Style = { size: 292, wght: 700, italic: true, track: -0.045, pairs: { "s.": 0.03 } };
const SHORT: Style = { size: 224, wght: 650, track: -0.04 };
const FRIEND: Style = { size: 192, wght: 650, track: -0.038 };
const JOKE: Style = { size: 182, wght: 650, track: -0.038 };
const JOKE_TEXT = "Add a ȷoke";

const Edit: FC<{ f: number }> = ({ f }) => {
  const squeeze = hand(f, V.shorter + 1, V.shorter + 17);
  const short: Style = { ...SHORT, wdth: mix(100, 75, squeeze), track: mix(-0.03, -0.045, squeeze) };
  const sag = 92 * (f < 156 ? hand(f, V.friendlier + 4, V.friendlier + 18) : 1 - soft(f, 156, 9));
  const wB = boxOf("words.", WORDS, 540, KEY_Y, 30);
  const sB = boxOf("Shorter.", short, 540, KEY_Y);
  const fB = boxOf("Friendlier.", FRIEND, 540, KEY_Y);
  const jB = boxOf("Add a joke.", JOKE, 540, KEY_Y);
  const draw = hand(f, 40, 66);
  const box: Box = f < 95 ? { ...wB, x1: mix(wB.x0, wB.x1, draw), y1: mix(wB.y0, wB.y1, draw) }
    : f < 124 ? mixBox(wB, sB, soft(f, 95, 10))
    : f < 157 ? mixBox(boxOf("Shorter.", { ...SHORT, wdth: 75, track: -0.045 }, 540, KEY_Y), fB, soft(f, 124, 10))
    : mixBox(fB, jB, soft(f, 157, 10));
  const mid = (box.x0 + box.x1) / 2;
  const free = pointer(f, [
    { at: 0, x: 930, y: 1420 },
    { at: 36, x: wB.x0, y: wB.y0, len: 34, arc: -110 },
    { at: 200, x: 800, y: 1290, len: 26, arc: 40 },
  ]);
  const hold = f < 40 ? free : f < 84 ? { x: box.x1, y: box.y1 } : f < 96 ? { x: box.x1, y: mix(box.y1, (box.y0 + box.y1) / 2, hand(f, 84, 96)) }
    : f < 118 ? { x: box.x1, y: (box.y0 + box.y1) / 2 }
    : f < 131 ? { x: mix(box.x1, mid, hand(f, 118, 131)), y: mix((box.y0 + box.y1) / 2, box.y1, hand(f, 118, 131)) }
    : f < 172 ? { x: mid, y: box.y1 + sag }
    : { x: mix(mid, 830, hand(f, 172, 190)), y: mix(box.y1, 1270, hand(f, 172, 190)) };
  const roll = (inAt: number, outAt: number) => ({ up: (1 - soft(f, inAt, 10)) * 250 - leave(f, outAt, 5) * 250, on: f >= inAt && f < outAt + 5 });
  const a = roll(-20, 93), b = roll(96, 122), c = roll(125, 154), d = roll(157, 999);
  const stops = {
    words: stopOf("words", WORDS, 540, KEY_Y),
    short: stopOf("Shorter", short, 540, KEY_Y),
    friend: stopOf("Friendlier", FRIEND, 540, KEY_Y),
    joke: stopOf(JOKE_TEXT, JOKE, 540, KEY_Y),
  };
  const bend = smile(sag, fB.x1 - fB.x0);
  const jl = layout(JOKE_TEXT + ".", JOKE), jx = startX(jl, 540);
  const top = (ch: string) => {
    const g = [...jl.glyphs].reverse().find((q) => q.ch === ch)!;
    return { x: jx + (g.x0 + g.x1) / 2, y: KEY_Y + g.y0 };
  };
  const jr = stops.joke.r * 1.06;
  const jDot = layout("j", JOKE).glyphs[0]!;
  const spots = [stops.joke, { x: top("k").x - 16, y: top("k").y - jr }, { x: top("o").x, y: top("o").y - jr }, { x: top("ȷ").x + 14, y: KEY_Y + jDot.y0 + jr }];
  const from = [HOPS[0]! - 9, ...HOPS];
  let dot: P & { sx?: number; sy?: number } = { ...stops.joke, r: jr };
  for (let i = 0; i < 3; i++) {
    const t = lin(f, from[i]!, from[i + 1]!);
    if (t <= 0) break;
    const p = spots[i]!, q = spots[i + 1]!, h = [120, 74, 150][i]!;
    dot = { x: mix(p.x, q.x, t), y: mix(p.y, q.y, t) - 4 * h * t * (1 - t), r: jr };
  }
  const hit = HOPS.findIndex((h) => Math.abs(f - h) <= 1);
  if (hit >= 0 && hit < 2) dot = { ...dot, sx: 1.14, sy: 0.84, y: dot.y + jr * 0.16 };
  const knock = (ch: string) => {
    const i = ["k", "o", "ȷ"].indexOf(ch);
    return i < 0 ? 0 : 9 * Math.sin(Math.PI * lin(f, HOPS[i]!, HOPS[i]! + 6));
  };
  const nudge = leave(f, 91, 6);
  const clip = `M-100 ${box.y0 + 3} L${box.x0} ${box.y0 + 3} Q${mid} ${box.y0 + 2 * sag + 3} ${box.x1} ${box.y0 + 3} L1200 ${box.y0 + 3} L1200 ${box.y1 - 3} L${box.x1} ${box.y1 - 3} Q${mid} ${box.y1 + 2 * sag - 3} ${box.x0} ${box.y1 - 3} L-100 ${box.y1 - 3} Z`;
  const rolling = (f > 92 && f < 107) || (f > 121 && f < 136) || (f > 153 && f < 168);
  const boxGone = lin(f, 178, 184);
  return (
    <Stage>
      <defs><clipPath id="edit"><path d={clip} /></clipPath></defs>
      <Type f={f} text="Most cold email" x={540} y={452 - nudge * 40} {...quiet} fill={WHITE} in={{ at: [4, 17, 25] }} out={{ at: 91, len: 6 }} />
      <Type f={f} text="advice is about" x={540} y={556 - nudge * 40} {...quiet} fill={WHITE} in={{ at: [36, 52, 58] }} out={{ at: 91, len: 6 }} />
      <g clipPath={rolling ? "url(#edit)" : undefined}>
        {a.on && <g transform={`translate(0 ${a.up})`}><Type f={f} text="words" ghostStop x={540} y={KEY_Y} {...WORDS} fill={WHITE} /><Dot {...stops.words} /></g>}
        {b.on && <g transform={`translate(0 ${b.up})`}><Type f={f} text="Shorter" ghostStop x={540} y={KEY_Y} {...short} fill={WHITE} /><Dot {...stops.short} /></g>}
        {c.on && <g transform={`translate(0 ${c.up})`}><Type f={f} text="Friendlier" ghostStop x={540} y={KEY_Y} {...FRIEND} fill={WHITE} bend={bend} /><Dot {...stops.friend} y={stops.friend.y + bend(stops.friend.x - 540).y} /></g>}
        {d.on && <g transform={`translate(0 ${d.up})`}><Type f={f} text={JOKE_TEXT} ghostStop x={540} y={KEY_Y} {...JOKE} fill={WHITE} letter={(_, ch) => ({ dy: knock(ch) })} /></g>}
      </g>
      {d.on && <g clipPath={rolling ? "url(#edit)" : undefined}><g transform={`translate(0 ${d.up})`}><Dot {...dot} /></g></g>}
      {f >= 40 && boxGone < 1 && <Select box={box} color={WHITE} sag={sag} handles={soft(f, 62, 8) * (f < 62 ? 0 : 1)} o={1 - boxGone} />}
      <Cursor f={f} {...hold} clicks={[40, V.shorter, V.friendlier + 3]} ink={INK} />
    </Stage>
  );
};

/* Two: one long space, from "Fine." along the line to the sun */
const FINE: Style = { size: 66, wght: 500, track: -0.02 };
const fineStop = stopOf("Fine", FINE, 540, 820);
const ARRIVE: Style = { size: 268, wght: 700, italic: true, track: -0.045, pairs: { "e.": 0.035 } };
const BASE = 900;
const arriveStop = stopOf("arrive", ARRIVE, 2700, BASE - 14);
const AT = { x: 3780, y: 910 };
const at = (dx: number, dy: number) => `${AT.x + dx} ${AT.y + dy}`;
const T = { x: 300 * Math.cos((55 * Math.PI) / 180), y: 300 * Math.sin((55 * Math.PI) / 180) };
const ROAD = `M${fineStop.x} ${fineStop.y} C${fineStop.x + 260} ${fineStop.y} 900 1130 1250 1130 S1750 1010 1960 1010 S2200 ${BASE} 2380 ${BASE} L3060 ${BASE}`;
const TURN = `${ROAD} C3260 ${BASE} 3260 ${AT.y + 420} ${at(-240, 420)} L${at(150, 420)} C${at(470, 420)} ${at(T.x + 150, T.y - 105)} ${at(T.x, T.y)}`;
const SIGN = `M${at(T.x, T.y)} A300 300 0 1 1 ${at(300, 0)} C${at(300, 190)} ${at(128, 175)} ${at(128, 0)} A128 128 0 1 0 ${at(-128, 0)} A128 128 0 1 0 ${at(128, 0)}`;
const tArrive = reach(ROAD, arriveStop.x);
const EDGE = 2116;
const DOWN = 1240;
const HORIZON = DOWN + 1010;
const SUN = 300;

const ROW_Y = 850;
const MAIN: Style = { size: 96, wght: 650, track: -0.03 };
const CALM: Style = { size: 96, wght: 420, track: -0.025 };
const inkW = (t: string, s: Style) => { const l = layout(t, s); return l.x1 - l.x0; };
const mainW = inkW("main domain", MAIN) + 116, calmW = inkW("a quiet one", CALM) + 116;
const SMALL = 0.37;
const rowX = (w: number) => {
  const a = 300 * SMALL * 2 + 14, all = a + 34 + w;
  return { at: AT.x - all / 2 + a / 2, pill: AT.x + all / 2 - w / 2 };
};

const roadCam = (f: number) => {
  const [x, y] = track(f, [
    { at: 0, v: [540, 960] },
    { at: 235, v: [1570, 960], len: 22, ease: "hand" },
    { at: 293, v: [2700, 960], len: 17 },
    { at: 319, v: [AT.x, 960], len: 13, ease: "hand" },
    { at: 444, v: [AT.x, 960 + DOWN], len: 21, ease: "hand" },
  ]);
  return [x!, y!, 1];
};

const Road: FC<{ f: number }> = ({ f }) => {
  const cam = roadCam(f);
  const edge = 540 + EDGE - cam[0]!;
  const pen = f < 296 ? tArrive * (0.5 * hand(f, 234, 264) + 0.24 * hand(f, 256, 300)) : mix(tArrive * (0.5 + 0.24 * hand(296, 256, 300)), tArrive, soft(f, 296, 16));
  const lineTo = f < 319 ? pen : 1;
  const turnT = hand(f, 319, 337), signT = hand(f, 334, 362);
  const tail = glide(f, 338, 24);
  const roadPart = 0.86;
  const fat = mix(9, 54, hand(f, 356, 369));
  const shrink = hand(f, 367, 381);
  const row = rowX(mainW), row2 = rowX(calmW);
  const swap = soft(f, V.quiet - 2, 12);
  const ax = mix(AT.x, mix(row.at, row2.at, swap), shrink), ay = mix(AT.y, ROW_Y, shrink), as = mix(1, SMALL, shrink);
  const mark = (x: number, y: number) => ({ x: ax + (x - AT.x) * as, y: ay + (y - AT.y) * as });

  let dot: P;
  const pr = 15;
  if (f < 236) dot = { ...fineStop };
  else if (f < 319) {
    const p = onLine(ROAD, pen);
    const settle = soft(f, 298, 12);
    dot = { x: p.x, y: mix(p.y, arriveStop.y, settle), r: mix(mix(fineStop.r, pr, lin(f, 238, 250)), arriveStop.r, settle) };
  } else if (f < 336) {
    const p = onLine(TURN, mix(tArrive * roadFrac, 1, turnT));
    const go = lin(f, 319, 324);
    dot = { x: p.x, y: mix(arriveStop.y, p.y, go), r: mix(arriveStop.r, pr, go) };
  } else {
    const p = onLine(SIGN, signT), q = mark(p.x, p.y);
    dot = { ...q, r: mix(pr, 46, hand(f, 356, 369)) * as + 6 * shrink };
  }
  const drop = lin(f, 443, 461);
  if (f >= 443) dot = { x: mix(dot.x, AT.x, hand(f, 443, 459)), y: mix(dot.y, HORIZON, drop * drop), r: mix(dot.r, 26, drop) };

  const grab = pointer(f, [
    { at: 370, x: AT.x + 420, y: 1500 },
    { at: 396, x: row.pill + 120, y: ROW_Y + 26, len: 24, arc: 60 },
    { at: 415, x: row.pill + 900, y: ROW_Y + 380, len: 13, arc: 40 },
  ]);
  const pull = { x: grab.x - (row.pill + 120), y: grab.y - (ROW_Y + 26) };
  const taken = f >= 402;
  const rise = glide(f, 462, 30);
  const sunY = HORIZON + SUN * 1.05 * (1 - rise);
  const lift = 125 * Math.pow(lin(f, 509, 517), 2), melt = lin(f, 510, 517);
  const wall = (onCard: boolean): ReactNode => {
    const c = onCard ? INK : WHITE;
    return (
      <>
        <Type f={f} text="Fine" ghostStop x={540} y={820} {...FINE} fill={c} />
        <Type f={f} text="But the words" x={1570} y={640} {...quiet} size={96} fill={c} in={{ at: [246, 250, 256] }} />
        <Type f={f} text="only matter" x={1570} y={752} {...quiet} size={96} fill={c} in={{ at: [265, 273] }} />
        <Type f={f} text="if they" x={1570} y={864} {...quiet} size={96} fill={c} in={{ at: [279, 283] }} />
        <FlowLine d={ROAD} from={f < 319 ? 0 : 1} to={lineTo} color={c} w={9} />
        <FlowLine d={TURN} from={f < 319 ? 1 : mix(0, 1, tail)} to={f < 319 ? 0 : mix(tArrive * roadFrac, 1, turnT)} color={c} w={9} />
        {!onCard && <Type
          f={f} text="arrive" ghostStop x={2700} y={BASE - 14} {...ARRIVE} fill={c}
          letter={(i) => {
            const t = soft(f, 292 + (5 - i) * 1.1, 12);
            const dx = -(1 - t) * 1000;
            const l = layout("arrive.", ARRIVE), g = l.glyphs[i]!, x = startX(l, 2700) + (g.x0 + g.x1) / 2 + dx;
            const q = onLine(ROAD, reach(ROAD, x));
            return { dx, dy: q.y - BASE, rot: q.a * (1 - t), o: f < 293 ? 0 : 1 };
          }}
        />}
      </>
    );
  };
  return (
    <>
      {f < 320 && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: clamp(edge, 0, 1080), background: CARD_FILL }} />}
      <Stage>
        <defs>
          <clipPath id="card"><rect x={0} y={-400} width={EDGE} height={4000} /></clipPath>
          <clipPath id="open"><rect x={EDGE} y={-400} width={6000} height={5000} /></clipPath>
          <clipPath id="sky"><rect x={AT.x - 540} y={HORIZON - 900} width={1080} height={900} /></clipPath>
          <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFC06A" /><stop offset="0.5" stopColor="#FF9A3D" stopOpacity={0.94} /></linearGradient>
        </defs>
        <Camera f={f} at={roadCam} blur={0.16}>
          {f < 330 && <g clipPath="url(#card)">{wall(true)}</g>}
          {f < 372 && <g clipPath="url(#open)">{wall(false)}</g>}
          <Type f={f} text="Where it’s" x={AT.x} y={392} {...quiet} size={96} fill={WHITE} in={{ at: [328, 335] }} out={{ at: 366, kind: "up", len: 6 }} />
          <Type f={f} text="sent from." x={AT.x} y={500} {...quiet} size={96} fill={WHITE} in={{ at: [344, 353] }} out={{ at: 366, kind: "up", len: 6 }} />
          {f >= 334 && <g transform={`translate(${ax} ${ay}) scale(${as}) translate(${-AT.x} ${-AT.y})`}><FlowLine d={SIGN} to={signT} color={WHITE} w={fat} /></g>}
          <Type f={f} text="Not your" align="l" x={row.pill - mainW / 2 + 58} y={672} {...quiet} size={96} fill={WHITE} in={{ at: [374, 380] }} out={{ at: 406, kind: "up" }} />
          {f >= 400 && f < 436 && <Pill f={f} text="" kind="slot" x={mix(row.pill, row2.pill, swap)} y={ROW_Y} w={mix(mainW, calmW, swap)} h={196} type={MAIN} o={lin(f, 402, 406) * (1 - lin(f, 420, 426))} />}
          {f >= 380 && f < 418 && (
            <Pill f={f} text="main domain" x={row.pill + (taken ? pull.x : 0)} y={ROW_Y + (taken ? pull.y : 0)} rot={taken ? clamp(pull.x / 40, 0, 11) : 0} w={mainW} h={196} type={MAIN} ink={INK} s={(0.82 + 0.18 * land(f, 382, 12)) * press(f, 401, 0.05)} o={lin(f, 381, 385)} />
          )}
          {f >= 414 && <Pill f={f} text="a quiet one" kind="glass" x={row2.pill} y={ROW_Y + (1 - soft(f, V.quiet - 4, 16)) * 420} w={calmW} h={196} type={CALM} ink={WHITE} o={lin(f, 415, 421)} />}
          {f >= 384 && f < 420 && <Cursor f={f} {...grab} clicks={[401]} ink={INK} />}

          <Type f={f} text="Warmed up" x={AT.x} y={DOWN + 580} size={180} track={-0.042} wght={mix(400, 700, hand(f, 466, 498))} fill={WHITE} in={{ at: [457, 469] }} />
          {f >= 458 && <g clipPath="url(#sky)"><circle cx={AT.x} cy={sunY - lift} r={SUN} fill="url(#sun)" /></g>}
          <g opacity={1 - melt}>
          {f >= 460 && <FlowLine d={`M${AT.x} ${HORIZON} L${AT.x + 700} ${HORIZON}`} to={glide(f, 461, 16)} color={WHITE} w={7} />}
          {f >= 460 && <FlowLine d={`M${AT.x} ${HORIZON} L${AT.x - 700} ${HORIZON}`} to={glide(f, 461, 16)} color={WHITE} w={7} />}
          <Type f={f} text="before it says" x={AT.x} y={HORIZON + 136} {...quiet} size={88} fill={WHITE} in={{ at: [472, 480, 485] }} />
          <Type f={f} text="anything." x={AT.x} y={HORIZON + 238} {...quiet} size={88} fill={WHITE} in={{ at: 492 }} />
          </g>
          {melt > 0 && <circle cx={AT.x} cy={sunY - lift} r={SUN} fill="#FFB457" opacity={melt} />}
          {f < 462 && <Dot {...dot} />}
        </Camera>
        {f >= 517 && <circle cx={540} cy={HORIZON - DOWN - 125} r={mix(SUN, 1500, Math.pow(lin(f, 516, WRITE), 1.7))} fill={mixHex("#FFB457", CARD_FILL, lin(f, 517, WRITE))} />}
      </Stage>
    </>
  );
};
const roadFrac = (() => { const p = reach(TURN.slice(0, TURN.length), 3060); return p / 1; })();
const hexes = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixHex = (a: string, b: string, t: number) => `rgb(${hexes(a).map((v, i) => Math.round(mix(v, hexes(b)[i]!, t))).join(",")})`;

/* Three: the card folds into the reply, the reply into the address */
const WHAT: Style = { size: 206, wght: 650, track: -0.04 };
const YOU: Style = { size: 262, wght: 650, wdth: 75, track: -0.045 };
const LIKE: Style = { size: 236, wght: 650, track: -0.04 };
const likeX = 540, likeY = 1190;
const likeStop = stopOf("lıke", LIKE, likeX, likeY);
const likeL = layout("lıke", LIKE);
const likeI = (() => {
  const g = likeL.glyphs[1]!, j = layout("i", LIKE).glyphs[0]!;
  return { x: startX(likeL, likeX) + (g.x0 + g.x1) / 2, y: likeY + j.y0 + likeStop.r, r: likeStop.r };
})();
const ADDRESS: Style = { size: 116, wght: 650, track: -0.03, pairs: { "a.": 0.05, ".c": 0.05, nf: 0.02, ra: 0.02 } };
const ADDR = "maılınfra.co";
const addrL = layout(ADDR, ADDRESS);
const PILL_Y = 905;
const BUBBLE = { w: 460, h: 232, y: 800 };
const addrW = addrL.x1 - addrL.x0 + 140;

const Reply: FC<{ f: number }> = ({ f }) => {
  const fold = glide(f, REPLY - 4, 20);
  const grow = glide(f, END, 20);
  const w = mix(mix(1080, BUBBLE.w, fold), addrW, grow), h = mix(mix(1920, BUBBLE.h, fold), 212, grow);
  const cy = mix(mix(960, BUBBLE.y, fold), PILL_Y, grow);
  const click = 702;
  const s = press(f, click, 0.05);
  const typing = (i: number) => {
    const n = f - 595 - i * 4;
    return n > 0 && n < 27 && Math.floor(n / 9) % 2 === 0 ? -30 * Math.sin((Math.PI * (n % 9)) / 9) : 0;
  };
  const spot = (i: number) => ({ x: 540 + (i - 1) * 104, y: BUBBLE.y + typing(i), r: 30 });
  const cap = (addrL.xh * 0.45 + addrL.cap * 0.55) / 2;
  const seat = (i: number): P => {
    const g = addrL.glyphs[[2, 4, 9][i]!]!, x = startX(addrL, 540) + (g.x0 + g.x1) / 2;
    const p = addrL.glyphs[9]!, r0 = (p.x1 - p.x0) / 2, r = r0 * (i === 2 ? 1.42 : 1.12);
    return i === 2 ? { x, y: PILL_Y + cap - r + 1, r } : { x, y: PILL_Y + cap + layout("i", ADDRESS).glyphs[0]!.y0 + r, r };
  };
  const fly = (i: number): P => {
    const t = glide(f, END + (2 - i) * 2, 20), q = { x: 540 + (i - 1) * 104, y: BUBBLE.y, r: 30 }, e = seat(i);
    return { x: mix(q.x, e.x, t), y: mix(q.y, e.y, t), r: mix(q.r, e.r, t) };
  };
  let dot: P = { ...likeI, y: likeI.y + (1 - soft(f, 559, 12)) * 0.2 * LIKE.size };
  if (f >= REPLY - 4) { const t = glide(f, REPLY - 4, 16), q = spot(2); dot = { x: mix(likeI.x, q.x, t), y: mix(likeI.y, q.y, t), r: mix(likeI.r, q.r, t) }; }
  if (f >= END) dot = fly(2);
  const breath = f > 735 ? 1 + 0.16 * Math.max(0, Math.sin(((f - 735) / 44) * Math.PI)) ** 6 : 1;
  const textOut = { at: REPLY - 6, len: 5 };
  const grin = smile(44, 830);
  const cur = pointer(f, [
    { at: 672, x: 1010, y: 1560 },
    { at: 698, x: 806, y: PILL_Y + 74, len: 25, arc: 70 },
    { at: 724, x: 1190, y: 1500, len: 18, arc: -60 },
  ]);
  const NAME: Style = { size: 214, wght: 700, track: -0.045, pairs: { nf: 0.033, ra: 0.033, ai: 0.014 } };
  return (
    <Stage>
      <g transform={`translate(540 ${cy}) scale(${s})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={Math.min(h / 2, mix(0, 116, clamp(fold * 1.4)))} fill={CARD_FILL} /></g>
      <Type f={f} text="Then write" x={540} y={470} {...quiet} size={96} fill={INK} in={{ at: [527, 533] }} out={textOut} />
      <Type f={f} text="whatever" bend={grin} x={540} y={676} {...WHAT} fill={INK} in={{ at: 538, rise: 0.2 }} out={textOut} />
      <Type f={f} text="you" x={540} y={935} {...YOU} fill={INK} in={{ at: 551, rise: 0.2 }} out={textOut} />
      <Type f={f} text="lıke" x={likeX} y={likeY} {...LIKE} fill={INK} in={{ at: 559, rise: 0.2 }} out={textOut} />
      <Type f={f} text="Someone’s typing" x={540} y={1070} {...quiet} size={96} fill={WHITE} in={{ at: [586, 602] }} out={{ at: 625, len: 6 }} />
      
      <Type f={f} text="Mailinfra" x={540} y={560} {...NAME} fill={WHITE} in={{ at: 663, rise: 0.12 }} />
      <Type f={f} text="Start free at" x={540} y={736} {...quiet} size={84} fill={WHITE} in={{ at: [635, 648, 659] }} />
      <g transform={`translate(540 ${PILL_Y}) scale(${s}) translate(-540 ${-PILL_Y})`}>
        <Type f={f} text={ADDR} x={540} y={PILL_Y + cap} {...ADDRESS} fill={INK} hide={[9]} in={{ at: 642, kind: "letter", step: 1.6, rise: 0.2 }} />
        {[0, 1].map((i) => {
          const at = 588 + (1 - i) * 4, p = f < END ? spot(i) : fly(i);
          return f >= at && <circle key={i} cx={p.x} cy={p.y} r={p.r * land(f, at, 9)} fill={INK} />;
        })}
        {f >= 559 && <g opacity={lin(f, 558, 563)}><Dot {...dot} r={dot.r * breath} /></g>}
      </g>
      <Type f={f} text="Only pay when it works." x={540} y={1172} {...quiet} size={70} fill={WHITE} in={{ at: [718, 730, 738, 744, 749] }} />
      {f >= 673 && f < 726 && <Cursor f={f} {...cur} clicks={[click]} ink={INK} />}
    </Stage>
  );
};

export const GradientFlow: FC = () => {
  const f = useCurrentFrame();
  const sun = clamp(lin(f, 462, 500));
  const late = f >= REPLY - 4;
  const flow = 0.6 + f * 0.0135 + 0.35 * glide(f, 92, 40) + 0.4 * hand(f, 291, 345) + 0.45 * hand(f, 447, 500);
  const light = track(f, [{ at: 0, v: [0.02] }, { at: 84, v: [0.05], len: 20 }, { at: 176, v: [0] }, { at: 360, v: [-0.1], len: 40 }, { at: 450, v: [-0.13], len: 40 }, { at: 640, v: [-0.3], len: 70, ease: "hand" }]);
  return (
    <AbsoluteFill style={{ background: PALETTE.deep, overflow: "hidden" }}>
      <Field f={f} palette={PALETTE} t={flow} seed={2.3} lift={light[0]!} warm={late ? 0.8 * (1 - hand(f, 628, 700)) : hand(f, 460, 502) * 0.9}
        sun={late ? [540, 2010, 640] : [540, HORIZON - 960 + 960 - DOWN + 20, 560 * (0.4 + 0.6 * sun)]} floor={late ? undefined : [HORIZON - DOWN, 0.38 + 0.62 * lin(f, 510, 518)]} calm={[540, 800, 560, 420]} />
      {f < CARD ? <Edit f={f} /> : f < WRITE ? <Road f={f} /> : <Reply f={f} />}
    </AbsoluteFill>
  );
};
