import React from "react";
import { chance, clamp, curveThrough, cutAt, fall, fill, glide, hand, lin, mix, settle, soft, startX, tint, type Film } from "../kits/type-window";
import { Dor, Kite, LINE, YELLOW } from "./kite";

// "Sankranti ki chhat." The wall is all there is; the sky is seen only through the letters, and one string runs from word to word.
export const WALL = "#A01550", LOW = "#8A0F43", DARK = "#3D0A26", SKY = ["#7FCDE4", "#94D7EA", "#A9E0EF"], CLOUD = "#C9EDF5", TEXT = "#FFF3DC";

/** Frames of the voice, from the waveform. */
export const T = {
  sankranti: 3, ki: 24, chhat: 30, ek: 59, bhai: 69, ko: 78, jaldi: 85, poori: 121, list: 132, one: 152, hi: 161, domain: 168, aur: 203, kat: 234, gayi: 241,
  spam: 271, filter: 286, ka: 296, maanjha: 305, ab: 347, dekho: 354, ustaad: 368, teen: 401, patang: 410, har: 435, har2: 445, har3: 453, apna: 461, sending: 474, dom: 485,
  dor: 517, dheere: 532, dheere2: 544, aur2: 576, yeh: 583, reply: 618, aa: 626, gaya: 630, yeh2: 665, ustaadi: 673, mail: 695, sikhata: 711, hai: 723, free: 743, mein: 752, start: 758, karo: 765, paise: 764, end: 840,
};
/** The line of the maanjha: it cuts the string, the word, and then the wall. */
export const CUT: [[number, number], [number, number]] = [[0, 1050], [1080, 610]];
const SLICE = T.gayi - 2, SPLIT = 263, NET = 314, WALL_UP = 331, PASS1 = 386, AWAY = 569, PASS2 = 647, KITES = 412, LIFT = 742;

type P = [number, number];
/** Middle of the I in DOMAIN: there the one string stands upright. */
const STEM = (() => { const l = fill("DOMAIN", { w: 940, h: 190, font: "anybody", wght: 900, track: -0.004 }).line, g = l.glyphs[4]!; return startX(l, 540) + (g.x0 + g.x1) / 2; })();
const sway = (f: number, n = 1) => Math.sin(f / 13 + n * 2.1) + 0.5 * Math.sin(f / 7.3 + n);
const Sky: React.FC<{ t: number; seed?: number; clear?: boolean }> = ({ t, seed = 1, clear }) => <>
  <rect x={-20} y={-20} width={1120} height={1960} fill={SKY[0]} />
  <rect x={-20} y={760} width={1120} height={1200} fill={SKY[1]} /><rect x={-20} y={1060} width={1120} height={900} fill={SKY[2]} />
  {!clear && [0, 1, 2, 3].map((i) => { const x = ((chance(i, seed) * 1700 + t * (1.2 + i * 0.3)) % 1700) - 300, y = 420 + i * 235; return <g key={i} transform={`translate(${x} ${y})`} fill={CLOUD}><rect x={-210} y={-30} width={420} height={60} rx={30} /><rect x={-100} y={-78} width={210} height={90} rx={39} /></g>; })}
</>;

/** Where the first kite is: it stands in the frame while the wall goes by. */
const first = (f: number): P => {
  const x = mix(mix(215, 534, soft(f, 0, 24)), 250, hand(f, 50, 16)), y = mix(mix(950, 815, soft(f, 0, 24)), 1112, hand(f, 50, 16));
  const go = glide(f, T.jaldi - 1, 13), out = fall(f, T.jaldi + 14, 13);
  return [mix(x, 800, go) + sway(f) * 6 + out * 90, mix(y, 1120, go) - out * 1250 + sway(f, 2) * 6];
};

// One string, the whole list on it.
const ROOT: P[] = [[STEM, 1560], [STEM, 1200], [STEM + 6, 1060]];
const HANG: P[] = [[882, 806], [882, 478], [560, 508], [612, 828], [357, 780], [357, 470], [137, 540], [160, 850]];
const at = ([x, y]: P, i: number, f: number): P => [x + sway(f, i) * 5, y + sway(f, i + 4) * 5];
const train = (f: number) => { const tight = Math.pow(lin(f, 176, T.kat), 1.6); return HANG.map((p, i) => {
  const [x, y] = at(p, i, f), g = clamp(f - (SLICE + 2 + (HANG.length - 1 - i) * 1.4), 0, 60), jit = tight * Math.sin(f * 1.9 + i) * 4;
  return { on: soft(f, 126 + i * 4, 9), x: x + jit + g * (i % 2 ? 5 : -6), y: y - 26 * soft(g, 0, 7) + 1.35 * g * g, rot: sway(f, i) * 7 + g * (i % 2 ? 7 : -8) };
}); };
const List: React.FC<{ f: number }> = ({ f }) => {
  const ks = train(f), hung = ks.map((k) => [k.x, k.y] as P), root = ROOT.map((p, i) => (i ? at(p, i + 9, f) : p)), r = fall(f, SLICE, 10), pen = { fill: "none", stroke: LINE, strokeWidth: 13, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <>
    {f < SLICE ? <path d={curveThrough([...root, ...hung])} {...pen} pathLength={1} strokeDasharray={f < 160 ? `${hand(f, 112, 46)} 2` : undefined} /> : <>
      <path d={curveThrough([...root, [860, 930]].map(([x, y]) => [x! + r * 60, y! + r * 900]))} {...pen} /><path d={curveThrough(hung)} {...pen} /></>}
    {ks.map((k, i) => k.on > 0 && <Kite key={i} x={k.x} y={k.y} s={66 * k.on} rot={k.rot} />)}
  </>;
};
/** The hand of the master: one slow pull, and it stands. */
const rest = (f: number) => mix(430, 0, glide(f, T.ustaad - 16, 26));
const ext = ([a, b]: typeof CUT, k: number): P => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
/** The maanjha itself: coloured like the wall, so where it lies the word is already cut. */
const Maanjha: React.FC<{ f: number }> = ({ f }) => { const k = f < T.kat - 5 ? mix(1.1, 0.84, hand(f, T.aur - 4, 26)) : mix(0.84, -0.1, fall(f, T.kat - 5, SLICE - T.kat + 6)), a = ext(CUT, 1.1), b = ext(CUT, k); return f < T.aur || f > SLICE + 3 ? null : <path d={`M${a}L${b}`} stroke={WALL} strokeWidth={9} />; };

// The filter: more and more of these lines, until there is no sky left.
const NETS: [P, P, number][] = [[[0, 860], [1080, 640], T.filter], [[0, 590], [1080, 800], T.filter + 5], [[260, 400], [430, 1000], T.ka], [[640, 1000], [760, 400], T.ka + 5], [[0, 700], [1080, 930], T.maanjha], [[0, 760], [1080, 520], T.maanjha + 5], [[60, 1000], [230, 400], T.maanjha + 8], [[860, 400], [960, 1000], T.maanjha + 11]];
const Net: React.FC<{ f: number }> = ({ f }) => { if (f >= NET + 18) return <rect width={1080} height={1920} fill={DARK} />; const w = mix(9, 290, fall(f, NET, 18)); return <>{NETS.map(([a, b, at], i) => { const k = soft(f, at, 8), x = (v: number) => mix(a[0], b[0], v), y = (v: number) => mix(a[1], b[1], v); return k > 0 && <path key={i} d={`M${x(-0.2)} ${y(-0.2)}L${x(mix(-0.2, 1.2, k))} ${y(mix(-0.2, 1.2, k))}`} stroke={DARK} strokeWidth={w} />; })}</>; };

// Three kites, each in a window of its own, on a string of its own.
const PITCH = 324, PANE = 292, GAPS = [[T.har, 0], [T.har2, 1], [T.har3, 2]] as const;
const RISE: number[][] = [[30, 190, 350, 530], [30, 110, 190, 300], [30, 150, 270, 415]];
const rise = (after: number, steps: number[]) => [{ at: GAPS.find((g) => g[1] === after)![0] + 6, len: 14 }, { at: T.dor, len: 18 }, { at: T.dheere, len: 14 }, { at: T.dheere2, len: 13 }].map((k, i) => ({ ...k, after, rise: steps[i]!, curve: "glide" as const }));
const Three: React.FC<{ f: number }> = ({ f }) => {
  const c = f >= PASS1 + 26 && f < PASS2 ? cutAt(film, "teen", f) : null;
  if (!c) return null;
  const { m, letters, panes, line } = c.state;
  return <>{[0, 1, 2].map((i) => {
    // first they stand in the stems of T, E, E; then the word opens round them
    const a = letters[i]!, b = letters[i + 1]!, go = soft(f, T.har - 2, 13), x = m.x + m.s * mix(a.box[0] + a.dx + a.box[2] * (i ? 0.32 : 0.5), (a.box[0] + a.box[2] + a.dx + b.box[0] + b.dx) / 2, go) - (c.lens.x - 540), y0 = m.y - (c.lens.y - 960), p = panes.find((q) => q.box[0] > a.box[0] + a.dx && q.box[0] < b.box[0] + b.dx + 60);
    const h = p ? p.box[3] : line!.cap * m.s, up = soft(f, KITES - 4 + i * 3, 10), s = Math.min(104, h * 0.36, p ? 104 : 66), y = mix(y0 + 100, y0 - h + Math.min(150, h * (p ? 0.45 : 0.36 + 0.13 * i)), up);
    return <React.Fragment key={i}><Dor a={[x + 26, y0 + 8]} b={[x, y]} w={11} /><Kite x={x + sway(f, i) * 3} y={y + sway(f, i + 3) * 4} s={s} rot={sway(f, i) * 5} /></React.Fragment>;
  })}</>;
};

const NAME = fill("Mailinfra", { w: 940, h: 168, font: "anybody", track: 0.008, pairs: { li: 0.03 } }), DOTLESS = "Mailınfra", NAME_Y = 880;
/** The dot of the second i, on the screen: it is a kite. */
const DOT = (() => { const l = NAME.line, g = l.glyphs[4]!, v = [...g.d.split("Z")[1]!.matchAll(/-?[\d.]+/g)].map(Number), xs = v.filter((_, i) => i % 2 === 0), ys = v.filter((_, i) => i % 2), x0 = startX(l, 540) + g.x; return { x: x0 + (Math.min(...xs) + Math.max(...xs)) / 2, w: Math.max(...xs) - Math.min(...xs), y0: NAME_Y + Math.min(...ys), y1: NAME_Y + Math.max(...ys), stem: NAME_Y + Math.min(...[...g.d.split("Z")[0]!.matchAll(/-?[\d.]+/g)].map(Number).filter((_, i) => i % 2)) }; })();
/** The three windows draw together and are the three dots of "Aur yeh...". */
export const Shrink: React.FC<{ f: number }> = ({ f }) => {
  if (f < AWAY || f >= AWAY + 18) return null;
  const c = cutAt(film, "teen", AWAY - 1)!;
  return <>{c.state.panes.map((p, i) => {
    const t = soft(f, AWAY + (2 - i) * 2, 14), k = (a: number, b: number) => mix(a, b, t), w = k(p.box[2], 46), h = k(p.box[3], 46), cx = k(c.state.m.x + p.box[0] + p.box[2] / 2, DOTS + i * 72), y = k(c.state.m.y + p.box[1], 528), q = w / 2, b = k(0, 23), x = cx - w / 2;
    return <React.Fragment key={i}><path d={`M${x + b} ${y + h}A${b} ${b} 0 0 1 ${x} ${y + h - b}L${x} ${y + q}A${q} ${q} 0 0 1 ${x + w} ${y + q}L${x + w} ${y + h - b}A${b} ${b} 0 0 1 ${x + w - b} ${y + h}Z`} fill={tint(SKY[2]!, SKY[1]!, t)} />{t < 0.97 && <><Dor a={[cx, y + h - b]} b={[cx, y + q]} w={11 * (1 - t)} /><Kite x={cx} y={y + Math.min(q * 1.03, h / 2)} s={w * 0.355 * (1 - t * 0.5)} /></>}</React.Fragment>;
  })}</>;
};
/** Lies over the wall: the only thing in the film that ever leaves the letters. */
export const Dot: React.FC<{ f: number }> = ({ f }) => {
  const calm = 1 - 0.7 * hand(f, 782, 36);
  if (f < PASS2 + 28) return null;
  const open = soft(f, T.mail - 8 + 8, 10), t = soft(f, LIFT, 8), up = glide(f, LIFT + 6, 40), w = DOT.w, h = DOT.y1 - DOT.y0;
  if (open <= 0) return null;
  const cy = (DOT.y0 + DOT.y1) / 2, x = DOT.x + up * 22 + up * calm * sway(f) * 7, y = mix(cy, 424, up) + up * calm * sway(f, 2) * 6, s = mix(w * 0.72, 140, up), rot = up * (8 + calm * sway(f, 3) * 5), turn = (rot * Math.PI) / 180;
  return <>
    {up > 0 && <><Dor a={[DOT.x, DOT.stem + 1]} b={[x - Math.sin(turn) * s, y + Math.cos(turn) * s]} sag={up * 10} w={10} cap="butt" /></>}
    {t < 1 && <rect x={DOT.x - w / 2} y={DOT.y1 - h * open} width={w} height={h * open} fill={tint(SKY[0]!, YELLOW, t)} opacity={1} transform={`rotate(${t * 45} ${DOT.x} ${cy})`} />}
    {t >= 1 && <Kite x={x} y={y} s={s} rot={rot} tail={up} plain={1 - up} />}
  </>;
};

const size = (say: string, w: number) => fill(say, { w, font: "anybody", wght: 800, wdth: 100, track: -0.004 }).style.size;
const DOTS = 652, X1 = 1080, Y1 = -1500;

export const film: Film = {
  id: "261-hinglish-type-window", frames: T.end,
  look: { font: "anybody", wght: 900, track: -0.004, ink: TEXT },
  worlds: {
    one: { kind: "own", colors: [...SKY, CLOUD], draw: (t, f) => { const [x, y] = first(f); return <><Sky t={t} /><Dor a={[-60, 1500]} b={[x, y]} sag={mix(90, 10, lin(f, 60, 90))} /><Kite x={x} y={y} s={mix(86, 104, lin(f, 50, 66))} rot={mix(22, -8, soft(f, 0, 24)) + sway(f) * 5 + glide(f, T.jaldi - 1, 10) * 30} /></>; } },
    list: { kind: "own", colors: [...SKY, CLOUD], draw: (t, f) => <><Sky t={t} /><rect y={1010} width={1080} height={910} fill={SKY[0]} /><List f={f} /><Maanjha f={f} /></> },
    net: { kind: "own", colors: [...SKY, CLOUD], draw: (t, f) => <><Sky t={t} /><Kite x={760 - (f - 266) * 5} y={470 + 1.1 * Math.max(0, f - 268) ** 2} s={92} rot={(f - 266) * 6} /><Net f={f} /></> },
    calm: { kind: "own", colors: [...SKY, CLOUD], draw: (t, f) => <><Sky t={t} seed={6} /><Dor a={[520, 1500]} b={[506 - rest(f), 704 + rest(f) * 0.12]} sag={0} w={11} /><Kite x={506 - rest(f)} y={704 + rest(f) * 0.12} s={80} rot={rest(f) * 0.06} /></> },
    three: { kind: "own", colors: [SKY[2]!, CLOUD], draw: (t, f) => <><rect width={1080} height={1920} fill={SKY[2]} />{[620, 840].map((y, i) => <g key={y} transform={`translate(${((t * 1.3 + i * 700) % 1500) - 200} ${y})`} fill={CLOUD}><rect x={-210} y={-30} width={420} height={60} rx={30} /><rect x={-100} y={-78} width={210} height={90} rx={39} /></g>)}<Three f={f} /></> },
    // the kite comes to us until nothing else is left in the letters
    near: { kind: "own", colors: [...SKY, CLOUD, YELLOW], draw: (t, f) => { const k = Math.pow(lin(f, T.reply - 8, T.gaya + 14), 2.4), s = mix(120, 2700, k); return <><Sky t={t} seed={4} /><Dor a={[500, 1500]} b={[540, 780]} /><Kite x={540} y={mix(800, 770, k)} s={s} plain={1} /></>; } },
    // it goes by behind the three dots
    dots: { kind: "own", colors: [...SKY, CLOUD], draw: (_, f) => <><rect width={1080} height={1920} fill={SKY[1]} /><Kite x={mix(DOTS - 130, DOTS + 250, lin(f, T.yeh + 4, T.reply - 6))} y={551} s={56} plain={1} tail={0} /></> },
    name: { kind: "own", colors: [...SKY, CLOUD], draw: (t) => <Sky t={t} seed={9} clear /> },
  },
  scenes: [
    { id: "wall", from: 0, to: SPLIT, ground: WALL,
      lens: [{ at: 46, x: 540 + X1, len: 15 }, { at: 106, y: 960 + Y1, len: 18 }],
      sheets: [{ id: "low", color: LOW, box: [-1200, 1392, 4600, 3000] }],
      cuts: [
        { id: "chhat", say: "CHHAT", x: 540, y: 1010, w: 940, h: 326, track: 0.03, world: "one", in: -30, how: "cut" },
        { id: "jaldi", say: "JALDI", x: 540 + X1, y: 1232, w: 940, h: 230, world: "one", in: T.jaldi - 4, how: "blind", from: "left", each: 1, len: 4 },
        { id: "list", say: "LIST", x: 540 + X1, y: 934 + Y1, w: 940, h: 540, world: "list", in: 106, how: "cut", out: T.kat - 2, shut: "cut" },
        { id: "domain", say: "DOMAIN", x: 540 + X1, y: 1290 + Y1, w: 940, h: 190, world: "list", in: 106, how: "cut", out: T.kat - 2, shut: "cut" },
        ...[["kat", "KAT", 768], ["gayi", "GAYI", 1290]].map(([id, say, y]) => ({ id: id as string, say: say as string, x: 540 + X1, y: (y as number) + Y1, w: 940, h: 486, world: "list", in: T.kat - 2, how: "cut" as const,
          slice: [{ at: SLICE, line: CUT.map(([x, v]) => [x + X1, v + Y1]) as typeof CUT, slip: 0, gap: 0, len: 0 }, { at: SLICE, line: CUT.map(([x, v]) => [x + X1, v + Y1]) as typeof CUT, slip: -44, gap: 24, len: 6 }] })),
      ],
      says: [
        { say: "Sankranti ki", x: 72, y: 636, size: 124, in: 2, words: [T.sankranti - 1, T.sankranti + 6], out: 58 },
        { say: "Ek bhai ko", x: 72 + X1, y: 958, size: 124, in: T.ek - 4, words: [T.ek - 4, T.bhai, T.ko], out: 118 },
        { say: "Poori", x: 72 + X1, y: 361 + Y1, size: 106, in: T.poori, words: [T.poori], out: T.kat - 2, how: "cut" },
        { say: "ek hi", x: 72 + X1, y: 1056 + Y1, size: 116, in: T.one, words: [T.one, T.hi], out: T.kat - 2, how: "cut" },
      ] },
    { id: "spam", from: SPLIT, to: PASS1 + 26, ground: DARK,
      sheets: [{ id: "fresh", color: WALL, box: [0, 0, 1080, 3200], keys: [{ at: 0, y: 2000, len: 0 }, { at: WALL_UP, y: 0, len: 18 }] }, { id: "low", color: LOW, box: [-1200, 1392, 4600, 3000], keys: [{ at: 0, y: 3392, len: 0 }, { at: WALL_UP, y: 1392, len: 18 }] }],
      cuts: [
        { id: "spam", say: "SPAM", x: 540, y: 900, w: 940, h: 360, world: "net", in: SPLIT + 4, how: "cut", out: NET + 17, shut: "cut" },
        { id: "ustaad", say: "USTAAD", x: 540, y: 860, w: 940, h: 232, track: 0.004, world: "calm", on: "fresh", in: T.ustaad - 16, each: 1, len: 12 },
      ],
      says: [
        { say: "filter ka", x: 72, y: 1034, size: 124, in: T.filter, words: [T.filter, T.ka], out: WALL_UP + 14 },
        { say: "maanjha.", x: 72, y: 1222, size: 190, in: T.maanjha, out: WALL_UP + 14 },
        { say: "Ab dekho", x: 72, y: 584, size: 124, on: "fresh", in: T.ab, words: [T.ab, T.dekho] },
      ] },
    { id: "own", from: PASS1, to: PASS2 + 28, ground: WALL,
      sheets: [{ id: "low", color: LOW, box: [-1200, 1392, 4600, 3000] }],
      cuts: [
        { id: "teen", say: "TEEN", x: 540, y: 1010, w: 370, h: 181, track: 0.034, world: "three", in: 0, how: "cut", out: AWAY, shut: "cut", keys: [{ at: 0, s: 2.5, x: 540, len: 0 }, { at: T.har - 2, s: 1, x: 562, len: 13, curve: "soft" }],
          letters: [{ at: T.har - 2, n: [0, 1, 2, 3], show: 0, len: 6 }],
          open: [...GAPS.map(([, after]) => ({ at: T.har - 2, after, by: 250, side: 14, top: "arch", len: 13 })), ...GAPS.map(([, after]) => ({ at: T.har + 3, after, side: -15, len: 9 })), ...RISE.flatMap((s, i) => rise(i, s))] as never },
        ...[0, 1, 2].map((i) => ({ id: `domain${i}`, say: "DOMAIN", x: 540 + (i - 1) * PITCH, y: 1116, track: 0.02, w: PANE - 2, h: 66, world: "three", in: T.dom - 4 + i * 6, each: 1, len: 8, out: AWAY, shut: "cut" as const })),
        ...[0, 1, 2].map((i) => ({ id: `dot${i}`, shape: "disc" as const, x: DOTS + i * 72, y: 574, w: 46, h: 46, world: "dots", in: AWAY + 18, how: "cut" as const, set: true })),
        { id: "reply", say: "REPLY", x: 540, y: 960, w: 940, h: 330, world: "near", in: T.reply - 9, each: 1, len: 8 },
      ],
      says: [
        { say: "patang.", x: 72, y: 1212, size: size("patang.", 930), in: T.patang, out: T.har + 3 },
        { say: "Har ek ka", x: 72, y: 548, size: 124, in: T.har, words: [T.har, T.har2, T.har3], out: T.dor - 4 },
        { say: "apna sending", x: 72, y: 692, size: 124, in: T.apna, words: [T.apna, T.sending], out: T.dor - 4 },
        { say: "Dor dheere dheere.", x: 72, y: 1240, size: size("Dor dheere dheere.", 936), in: T.dor, words: [T.dor, T.dheere, T.dheere2], out: AWAY + 2 },
        { say: "Aur yeh", x: 72, y: 574, size: 124, in: T.aur2, words: [T.aur2, T.yeh] },
        { say: "aa gaya!", x: 72, y: 1142, size: 204, in: T.aa, words: [T.aa, T.gaya] },
      ] },
    { id: "end", from: PASS2, to: T.end, ground: WALL,
      sheets: [{ id: "low", color: LOW, box: [-1200, 1392, 4600, 3000] }],
      cuts: [{ id: "name", say: DOTLESS, x: 540, y: NAME_Y, w: 940, h: 168, track: 0.008, pairs: { "lı": 0.03 }, world: "name", in: T.mail - 8, each: 2, len: 10, last: T.mail }],
      says: [
        { say: "Yeh ustaadi", x: 72, y: 640, size: 124, in: T.yeh2, words: [T.yeh2, T.ustaadi], out: LIFT - 6 },
        { say: "sikhata hai.", x: 72, y: 1010, size: 124, in: T.sikhata, words: [T.sikhata, T.hai], out: LIFT - 6 },
        { say: "Free mein start karo.", x: 72, y: 1006, size: size("Free mein start karo.", 936), in: T.free, words: [T.free, T.mein, T.start, T.karo] },
        { say: "Paise tab, jab kaam kare.", x: 72, y: 1096, size: 64, in: T.paise },
        { say: "mailinfra.co", x: 72, y: 1242, size: 104, color: YELLOW, in: T.karo },
      ] },
  ],
  splits: [{ at: SPLIT, len: 13, from: "wall", to: "spam", line: CUT, slip: -200 }],
  passes: [
    { at: PASS1, len: 26, from: "spam", cut: "ustaad", letter: 5, into: "counter", to: "own" },
    { at: PASS2, len: 28, from: "own", cut: "reply", letter: 2, into: "counter", to: "end" },
  ],
  rest_from: T.paise,
  // G: open fifths for the sky, D flat against it when the thread comes, G with its sixth at the end.
  bed: [
    { from: 0, to: 204, chord: ["G2", "D3", "A3"], db: -38, fade: 12, fall: 8 },
    { from: 204, to: SLICE, chord: ["G2", "C#3"], db: -37, fade: 24, fall: 1 },
    { from: 286, to: 331, chord: ["E2", "A#2"], db: -37, fade: 14, fall: 3 },
    { from: 358, to: 562, chord: ["G2", "D3", "B3"], db: -39, fade: 30, fall: 16 },
    { from: 608, to: 656, chord: ["C3", "G3", "E4"], db: -36, fade: 14, fall: 16 },
    { from: 676, to: T.end, chord: ["G2", "D3", "B3", "E4"], db: -36, fade: 24, fall: 34 },
  ],
  sounds: [
    { f: 0, s: "air", len: 18, db: -25 }, { f: 1, s: "draw", note: "G3", to: "D4", len: 20, db: -24 },
    { f: 46, s: "part", note: "G3", len: 15, db: -21 }, { f: 61, s: "tom", note: "D3", db: -24 },
    { f: T.jaldi - 7, s: "swell", note: "D4", len: 10, db: -25 }, { f: T.jaldi - 1, s: "draw", note: "G4", to: "D5", len: 12, db: -20 }, { f: T.jaldi + 14, s: "draw", note: "D5", to: "B5", len: 12, db: -24 },
    { f: 106, s: "part", note: "D3", len: 17, db: -21 }, { f: 122, s: "tom", note: "G2", db: -24 },
    ...["G4", "A4", "B4", "D5", "E5", "G5", "A5", "B5"].map((note, i) => ({ f: 127 + i * 4, s: "pluck", note, db: -29 + i * 0.4 })),
    { f: T.aur, s: "stretch", note: "C#5", to: "D5", len: SLICE - T.aur, db: -22 },
    { f: SLICE, s: "snap", note: "D5", db: -12 }, { f: SLICE + 2, s: "shut", note: "G2", db: -17 }, { f: SLICE + 4, s: "draw", note: "D5", to: "G3", len: 20, db: -23 },
    { f: SPLIT, s: "slab", note: "G2", len: 11, db: -19 },
    ...NETS.map(([, , at], i) => ({ f: at + 1, s: "snap", note: ["E5", "A#4", "E4", "G4", "C#5", "A#4", "E4", "C#4"][i]!, db: -25, pan: i % 2 ? 0.35 : -0.35 })),
    { f: NET + 17, s: "shut", note: "E2", db: -15 },
    { f: WALL_UP, s: "part", note: "D3", len: 17, db: -24 },
    { f: T.ustaad - 15, s: "swell", note: "G3", len: 18, db: -24 },
    { f: PASS1, s: "through", note: "G3", to: "D4", len: 26, db: -21 }, ...["G4", "B4", "D5"].map((note, i) => ({ f: KITES + 1 + i * 3, s: "pluck", note, db: -20 })), { f: T.har - 2, s: "part", note: "G3", len: 13, db: -21 },
    ...GAPS.map(([at], i) => ({ f: at + 8, s: "tap", note: ["G4", "B4", "D5"][i]!, db: -23 })),
    { f: T.dor, s: "draw", note: "G3", to: "A3", len: 18, db: -27 }, { f: T.dheere, s: "draw", note: "A3", to: "B3", len: 18, db: -27 }, { f: T.dheere2, s: "draw", note: "B3", to: "D4", len: 20, db: -26 },
    ...["D4", "B3", "G3"].map((note, i) => ({ f: AWAY + i * 2, s: "draw", note, to: "B4", len: 13, db: -25 })), ...[0, 1, 2].map((i) => ({ f: AWAY + 13 + i * 2, s: "tick", note: "G4", db: -29 })),
    ...["B4", "D5", "E5"].map((note, i) => ({ f: T.yeh + 4 + i * 8, s: "pluck", note, db: -25 + i })),
    { f: T.reply - 8, s: "swell", note: "C4", len: 16, db: -21 }, { f: T.gaya, s: "glass", note: "G4", db: -17 }, { f: T.gaya, s: "deep", note: "C3", db: -20 }, { f: T.gaya + 5, s: "glass", note: "E5", db: -21 },
    { f: PASS2, s: "through", note: "E4", to: "G4", len: 28, db: -22 },
    { f: T.mail - 6, s: "swell", note: "G3", len: 18, db: -24 },
    { f: LIFT + 1, s: "pop", note: "G4", db: -18 }, { f: LIFT + 7, s: "draw", note: "G4", to: "D5", len: 34, db: -22 },
    { f: T.mein, s: "tap", note: "D4", db: -28 }, { f: 772, s: "pluck", note: "G4", db: -25 }, { f: 778, s: "pluck", note: "B4", db: -26 }, { f: 784, s: "pluck", note: "D5", db: -26 },
  ],
};
void settle;
