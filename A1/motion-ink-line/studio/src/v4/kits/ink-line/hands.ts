import { chain, Knot, Line, place, through } from "./curve";

/**
 * Our own single line alphabets. A letter is the way of a pen, not an outline: knots in writing order on a grid
 * where the small letters are 100 high, y up, before the slant.
 *   "x,y"  "x,y>90" heading in degrees   "x,y!" sharp turn   "^x,y" pen lifted before it   after "+" strokes that come when the word is done (dots, bars)
 * first knot = where the joining line arrives, last knot = where it leaves. `end`: out "low" (base line), "top", "loop" (from below), "stop" (does not join on).
 */
type End = "low" | "top" | "loop" | "stop";
type Start = "oval" | "stem" | "tall" | "e" | "s" | "cap";
type Glyph = { k: string; end: End; start: Start; tail?: string; w?: number };
export type HandName = "letter" | "note" | "caps";
type Hand = { slant: number; wide: number; cap: number; glyphs: Record<string, Glyph>; gap: Record<Exclude<End, "stop">, Record<Exclude<Start, "cap">, number>>; space: number; after: number; joinTall: boolean };

const g = (k: string, start: Start, end: End, tail?: string, w?: number): Glyph => ({ k, start, end, tail, w });
const OVAL = "78,88>-28! 40,101>180 0,48>-90 34,0>0 74,56>74";
const small: Record<string, Glyph> = {
  a: g(`${OVAL} 80,100! 80,28>-90 104,0>0`, "oval", "low"),
  c: g("72,82>-35! 40,101>180 0,48>-90 38,0>0 58,5>22", "oval", "low"),
  d: g(`${OVAL} 80,212! 80,28>-90 104,0>0`, "oval", "low"),
  e: g("6,40>28 64,76>90 40,101>180 0,48>-90 42,0>0", "e", "low"),
  i: g("0,100>62! 0,28>-90 24,0>0 + ^8,150 9,146", "stem", "low"),
  m: g("0,100>62! 0,0! 2,46>84 32,100>0 54,68>-90 54,0! 56,46>84 86,100>0 108,68>-90 108,28>-90 132,0>0", "stem", "low"),
  n: g("0,100>62! 0,0! 2,46>84 34,100>0 58,68>-90 58,28>-90 82,0>0", "stem", "low"),
  o: g("76,88>-28! 40,101>180 0,48>-90 38,0>0 78,54>90 46,101>180 40,84>-60 98,92>18", "oval", "top"),
  p: g("0,100>62! 0,-112! 0,40>90 36,100>0 74,50>-90 36,0>180 4,16>140! 40,0>0 62,2>12", "stem", "low"),
  q: g(`${OVAL} 80,100! 80,-104>-90 96,-116>30 108,-60>95 82,-4>140! 108,14>45`, "oval", "loop"),
  r: g("0,100>62! 0,0! 2,46>84 32,99>12 58,90>-20", "stem", "top", "64,82>-60"),
  s: g("34,112>58! 38,72>-50 52,32>-90 24,0>180 -6,16>130! 22,0>0 50,2>10", "s", "low"),
  t: g("0,164>72! 0,28>-90 24,0>0 + ^-34,104>4 48,108>2", "stem", "low"),
  u: g("0,100>62! 0,30>-90 30,0>0 62,56>80 66,100! 66,28>-90 90,0>0", "stem", "low"),
  v: g("0,98>60! 22,16>-74 32,0>0 42,16>72 66,84>80 96,92>5", "stem", "top"),
  w: g("0,98>60! 18,16>-76 27,0>0 36,16>74 56,96>74! 72,16>-76 81,0>0 90,16>72 112,84>80 142,92>5", "stem", "top"),
  x: g("0,84>50 16,100>0 40,50>-66 66,0>0 78,3>18 + ^68,98 -4,2", "stem", "low"),
  z: g("0,84>50! 6,98>10 66,98! 0,2>-120! 30,8>4 62,0>-4", "stem", "low"),
};
const looped: Record<string, Glyph> = {
  ...small,
  b: g("20,62>62 47,196>90 30,228>180 0,166>-91 0,30>-90 32,0>0 66,50>90 50,96>140 60,82>-20 96,92>18", "tall", "top"),
  f: g("20,62>62 47,196>90 30,228>180 4,160>-91 0,-70>-90 18,-114>0 38,-74>92 4,4>150! 44,2>4", "tall", "low"),
  g: g(`${OVAL} 80,100! 78,-66>-92 46,-116>180 18,-84>90 104,16>42`, "oval", "loop"),
  h: g("20,62>62 47,196>90 30,228>180 0,166>-91 0,0! 2,46>84 34,100>0 58,68>-90 58,28>-90 82,0>0", "tall", "low"),
  j: g("0,100>62! -2,-66>-92 -34,-116>180 -62,-84>90 24,16>42 + ^8,150 9,146", "stem", "loop"),
  k: g("20,62>62 47,196>90 30,228>180 0,166>-91 0,0! 2,42>84 34,100>10 54,78>-90 10,50>184! 34,30>-50 76,0>0", "tall", "low"),
  l: g("20,62>62 47,196>90 30,228>180 0,166>-91 0,30>-90 24,0>0", "tall", "low"),
  y: g("0,100>62! 0,30>-90 30,0>0 62,56>80 66,100! 64,-66>-92 32,-116>180 4,-84>90 90,16>42", "stem", "loop"),
};
const plain: Record<string, Glyph> = {
  ...small,
  b: g("0,216! 0,28>-90 32,0>0 72,50>90 36,100>180 2,66>-100", "tall", "stop", undefined, 72),
  f: g("62,196>110 40,216>180 6,160>-90 4,0 + ^-26,100>2 48,103>2", "tall", "stop", undefined, 40),
  g: g(`${OVAL} 80,100! 79,-62>-91 42,-112>180 4,-88>140`, "oval", "stop", undefined, 80),
  h: g("0,216! 0,0! 2,46>84 34,100>0 60,68>-90 60,28>-90 84,0>0", "tall", "low"),
  j: g("0,100>62! -1,-66>-91 -30,-110>180 -52,-98>150 + ^1,150 2,146", "stem", "stop", undefined, 4),
  k: g("0,216! 0,0! ^58,98! 4,40! 24,56! 50,10>-60 74,0>0", "tall", "low"),
  l: g("0,216! 0,28>-90 24,0>0", "tall", "low"),
  y: g("0,100>62! 0,30>-90 30,0>0 62,56>80 66,100! 65,-62>-91 28,-112>180 -8,-90>140", "stem", "stop", undefined, 66),
};
// capitals of the slanted hand: a small hook to start, one sweep, few extras
const swash: Record<string, Glyph> = {
  A: g("-26,34>-90 -6,2>0 62,96>58 118,220! 122,30>-90 146,0>0 + ^30,72>4 138,80>4", "cap", "low"),
  B: g("30,196>-90! 30,0! 30,160>88 78,220>0 118,170>-90 50,118>180! 132,60>-90 64,0>180 6,22>120", "cap", "stop", undefined, 132),
  C: g("120,176! 136,206>100 92,222>180 10,96>-90 74,0>0 142,48>50", "cap", "low"),
  D: g("44,200>-90 40,20! 22,2>180 10,14>60 52,4>-8 142,112>90 66,220>180 -2,184>-120", "cap", "stop", undefined, 146),
  E: g("112,186! 116,210>120 78,222>180 30,170>-90 74,120>0! 8,56>-90 66,0>0 122,40>48", "cap", "low"),
  F: g("50,196>-90 36,30>-100 8,2>180 -14,22>100 + ^-8,186>70 30,212>10 140,218>14 ^20,112 96,116", "cap", "stop", undefined, 104),
  G: g("122,176! 138,206>100 94,222>180 10,96>-90 66,4>0 122,70>75 128,104! 124,-50>-92 84,-112>180 58,-80>90 150,16>42", "cap", "loop"),
  H: g("-10,196>40 18,214! 14,0! ^112,216! 110,28>-90 134,0>0 + ^10,112 112,114", "cap", "low"),
  I: g("6,150>-90 0,186>85 44,220>0 62,196>-90 40,150>-100 32,40>-92 0,2>180 -30,26>90", "cap", "stop", undefined, 40),
  J: g("6,150>-90 0,186>85 44,220>0 62,196>-90 42,120>-96 34,-66>-92 0,-116>180 -26,-84>90 62,16>42", "cap", "loop"),
  K: g("-10,196>40 18,214! 14,0! ^124,212>-150 24,96! 48,112! 92,20>-62 126,0>0", "cap", "low"),
  L: g("76,176! 92,204>100 62,222>180 34,168>-90 30,40>-100 6,2>180 2,20>30 60,4>-8 118,18>30", "cap", "low"),
  M: g("-24,30>-90 -4,2>0 64,218>70! 92,4! 156,218! 160,28>-90 184,0>0", "cap", "low"),
  N: g("-24,30>-90 -4,2>0 56,218>73! 128,4! 140,150>84 172,222>10", "cap", "stop", undefined, 146),
  O: g("90,220>180 4,104>-90 68,0>0 142,116>90 84,220>180 56,186>-90 104,168>12 168,196>40", "cap", "stop", undefined, 150),
  P: g("34,200>-90 28,0! 30,150>88 80,220>0 124,164>-90 74,104>180 34,120>140", "cap", "stop", undefined, 112),
  Q: g("90,220>180 4,104>-90 68,0>0 142,116>90 84,220>180 44,190>-120 ^66,52>-20 110,10>-50 156,-8>10", "cap", "stop", undefined, 158),
  R: g("34,200>-90 28,0! 30,150>88 80,220>0 122,168>-90 42,112>180! 72,96>-40 112,16>-62 140,0>0", "cap", "low"),
  S: g("112,180! 116,206>110 82,222>180 34,176>-90 72,112>-40 104,54>-90 52,0>180 -2,30>90", "cap", "stop", undefined, 112),
  T: g("74,200>-92 60,30>-98 30,2>180 8,20>90 + ^-6,182>70 34,212>8 150,220>14", "cap", "stop", undefined, 104),
  U: g("-12,190>50 14,212>0 20,170>-92 14,48>-92 58,0>0 112,80>84 116,216! 114,28>-90 138,0>0", "cap", "low"),
  V: g("-14,188>50 12,212>0 30,150>-84 56,2>-80! 104,150>70 148,220>20", "cap", "stop", undefined, 116),
  W: g("-14,188>50 12,212>0 26,150>-86 44,2>-82! 96,200>72! 116,2>-82! 166,150>70 204,220>20", "cap", "stop", undefined, 172),
  X: g("-6,186>50 24,212>0 60,110>-66 104,2>-10 128,16>50 ^132,214>-150 60,110>-128 -10,4>-140", "cap", "stop", undefined, 124),
  Y: g("-12,190>50 12,212>0 16,170>-90 14,130>-90 52,96>0 104,150>80 110,216! 104,-60>-92 70,-114>180 44,-82>90 132,16>42", "cap", "loop"),
  Z: g("2,180>70 30,212>0 128,214! 2,4! 60,10>-4 130,14>30", "cap", "low"),
};
// plain capitals for the caps hand and as capitals of the upright hand
const roman: Record<string, Glyph> = {
  A: g("62,220! 0,0! ^62,220! 124,0! ^22,78 102,78", "cap", "stop", undefined, 124),
  B: g("0,220! 0,0! ^0,220! 44,220>0 86,168>-90 40,118>180! 0,118! 46,118>0 98,58>-90 46,0>180 0,0", "cap", "stop", undefined, 98),
  C: g("132,184>130 82,222>180 0,110>-90 82,-2>0 134,36>50", "cap", "stop", undefined, 130),
  D: g("0,220! 0,0! ^0,220! 44,220>0 134,110>-90 44,0>180 0,0", "cap", "stop", undefined, 134),
  E: g("0,220! 0,0! 92,0! ^0,220 90,220 ^0,114 76,114", "cap", "stop", undefined, 90),
  F: g("0,220! 0,0! ^0,220 88,220 ^0,112 72,112", "cap", "stop", undefined, 80),
  G: g("134,184>130 84,222>180 0,110>-90 84,-2>0 138,30>40 138,100! 86,100", "cap", "stop", undefined, 138),
  H: g("0,220! 0,0! ^118,220! 118,0! ^0,112 118,112", "cap", "stop", undefined, 118),
  I: g("0,220 0,0", "cap", "stop", undefined, 0),
  J: g("52,220! 52,50>-90 18,-2>180 -8,14>140", "cap", "stop", undefined, 52),
  K: g("0,220! 0,0! ^102,220! 2,96! ^34,128! 108,0", "cap", "stop", undefined, 104),
  L: g("0,220! 0,0! 86,0", "cap", "stop", undefined, 82),
  M: g("0,0! 14,220! 78,30! 142,220! 156,0", "cap", "stop", undefined, 156),
  N: g("0,0! 0,220! 122,0! 122,220", "cap", "stop", undefined, 122),
  O: g("80,222>180 0,110>-90 80,-2>0 160,110>90 80,222>180", "cap", "stop", undefined, 160),
  P: g("0,220! 0,0! ^0,220! 46,220>0 94,162>-90 46,104>180 0,104", "cap", "stop", undefined, 92),
  Q: g("80,222>180 0,110>-90 80,-2>0 160,110>90 80,222>180 ^96,50 160,-18", "cap", "stop", undefined, 160),
  R: g("0,220! 0,0! ^0,220! 46,220>0 92,164>-90 46,108>180 0,108! ^48,108! 104,0", "cap", "stop", undefined, 100),
  S: g("92,188>130 48,222>180 4,168>-90 50,112>-24 98,54>-90 48,-2>180 0,34>125", "cap", "stop", undefined, 98),
  T: g("58,220! 58,0! ^-6,220 122,220", "cap", "stop", undefined, 114),
  U: g("0,220! 0,70>-90 56,-2>0 112,70>90 112,220", "cap", "stop", undefined, 112),
  V: g("0,220! 60,0! 120,220", "cap", "stop", undefined, 120),
  W: g("0,220! 46,0! 94,200! 142,0! 188,220", "cap", "stop", undefined, 188),
  X: g("0,220! 112,0! ^110,220! -4,0", "cap", "stop", undefined, 108),
  Y: g("0,220! 56,110! ^114,220! 56,110! 56,0", "cap", "stop", undefined, 112),
  Z: g("0,220! 106,220! -4,0! 110,0", "cap", "stop", undefined, 106),
};
const signs: Record<string, Glyph> = {
  ".": g("2,4 4,1", "cap", "stop", undefined, 6), ",": g("6,6 6,-8>-100 -4,-30", "cap", "stop", undefined, 8), ":": g("2,84 4,81 ^2,4 4,1", "cap", "stop", undefined, 6),
  ";": g("4,84 6,81 ^6,6 6,-8>-100 -4,-30", "cap", "stop", undefined, 8), "!": g("6,216 3,62 ^2,4 4,1", "cap", "stop", undefined, 8),
  "?": g("0,176>70 40,220>0 78,170>-90 40,104>-110 36,62 ^36,4 38,1", "cap", "stop", undefined, 74),
  "'": g("6,218 6,204>-100 -2,180", "cap", "stop", undefined, 8), "-": g("0,56 48,56", "cap", "stop", undefined, 48), "–": g("0,56 96,56", "cap", "stop", undefined, 96),
  "&": g("124,60>-120 48,0>180 0,46>90 50,122>50 76,178>90 48,214>180 26,172>-90 60,90>-60 128,2>-40", "cap", "stop", undefined, 126),
  "/": g("70,226 -10,-20", "cap", "stop", undefined, 64), "(": g("40,236>-140 0,100>-90 40,-40>-40", "cap", "stop", undefined, 40), ")": g("0,236>-40 40,100>-90 0,-40>-140", "cap", "stop", undefined, 40),
  "@": g("112,120>170 82,130>180 44,80>-90 76,40>0 112,120! 118,50>-80 150,60>70 80,196>180 -10,84>-90 80,-24>0 140,0>25", "cap", "stop", undefined, 164), "+": g("0,70 76,70 ^38,108 38,32", "cap", "stop", undefined, 76),
};
const GAP = { low: { oval: 36, stem: 46, tall: 40, e: 34, s: 36 }, top: { oval: 8, stem: 24, tall: 28, e: 52, s: 14 }, loop: { oval: -2, stem: 26, tall: 20, e: 18, s: 10 } };
export const HANDS: Record<HandName, Hand> = {
  letter: { slant: 0.4, wide: 1, cap: 220, glyphs: { ...looped, ...swash, ...signs }, gap: GAP, space: 78, after: 30, joinTall: true },
  note: { slant: 0.06, wide: 1.1, cap: 220, glyphs: { ...plain, ...roman, ...signs }, gap: GAP, space: 66, after: 30, joinTall: false },
  caps: { slant: 0, wide: 1, cap: 220, glyphs: { ...roman, ...signs }, gap: GAP, space: 110, after: 46, joinTall: false },
};

const parse = (s: string): Knot[] => s.trim().split(/\s+/).map((q) => {
  const m = /^(\^?)(-?[\d.]+),(-?[\d.]+)(?:>(-?[\d.]+))?(!?)$/.exec(q);
  if (!m) throw new Error(`hand: cannot read the knot "${q}"`);
  return { x: +m[2]!, y: +m[3]!, lift: !!m[1], dir: m[4] === undefined ? undefined : +m[4], corner: !!m[5] };
});
/** Letters a hand does not have. Empty: all fine. */
export const missing = (say: string, hand: HandName) => [...new Set([...(hand === "caps" ? say.toUpperCase() : say)].filter((c) => !/\s/.test(c) && !HANDS[hand].glyphs[c]))];

/** `main`: samples up to the end of the last letter, before bars and dots. */
export type Word = { text: string; line: Line; x0: number; x1: number; main: number };
/** A text as the way of the pen, one entry a word, base line at y 0, first letter at x 0, capitals `size` high. */
export const handwrite = (say: string, hand: HandName, size: number, track = 0, space?: number): Word[] => {
  const H = HANDS[hand];
  if (!H) throw new Error(`hand "${hand}" does not exist. Use letter, note or caps. (fit(text, width, hand), widthOf(text, hand, size))`);
  const k = size / H.cap, no = missing(say, hand);
  if (no.length) throw new Error(`the hand "${hand}" cannot write ${no.join(" ")} in "${say}". Digits are written as words.`);
  const out: Word[] = [];
  let pen = 0;
  for (const text of (hand === "caps" ? say.toUpperCase() : say).split(/\s+/).filter(Boolean)) {
    const main: Knot[] = [], late: Knot[][] = [];
    let prev: Glyph | null = null, exit = 0;
    const word = [...text];
    word.forEach((c, i) => {
      const G = H.glyphs[c]!, [m, l] = G.k.split("+"), knots = parse(m!);
      const joins = !!prev && prev.end !== "stop" && G.start !== "cap" && (H.joinTall || G.start !== "tall");
      // where this letter's own zero stands
      if (prev) pen = joins ? exit + (H.gap[prev.end as "low"][G.start as "oval"] + track) * H.wide : exit + ((prev.end === "stop" ? H.after : prev.end === "low" ? 34 : 18) + track - (/[.,]/.test(c) ? -16 : 0) + (G.start === "oval" ? -6 : 0)) * H.wide;
      const put = (q: Knot): Knot => ({ ...q, x: pen + q.x * H.wide });
      if (!joins) {
        if (main.length && prev && prev.end !== "stop") main.push(...finish(prev, main[main.length - 1]!, H.wide));
        // the first letter gets a short hair line to come in on
        const a = knots[0]!;
        if (H.slant > 0.2 && G.start !== "cap") main.push({ ...put({ ...a, x: a.x - (G.start === "oval" ? 2 : 30), y: G.start === "oval" ? a.y + 3 : G.start === "tall" || G.start === "e" ? 14 : 52, corner: false, dir: G.start === "oval" ? undefined : 48 }), lift: true }, put({ ...a, dir: a.dir }));
        else main.push({ ...put({ ...a, corner: false, dir: a.corner ? undefined : a.dir }), lift: true });
        main.push(...knots.slice(1).map(put));
      } else {
        // an oval is reached over its top: up along its left side, over, and back on the same way
        if (G.start === "oval") main.push(...(prev!.end === "low" ? [put({ x: 5, y: 72, dir: 60 })] : []), put({ x: 40, y: 101, dir: 0 }));
        // from the top into an e: down first, then up through its eye
        if (G.start === "e" && prev!.end === "top") main.push(...(word[i - 1] === "r" ? [put({ x: -34, y: 58, dir: -78 }), put({ x: -14, y: 30, dir: 6 })] : [put({ x: -12, y: 47, dir: -30 })]), ...knots.map(put).slice(1));
        else main.push(...knots.map(put));
      }
      if (l) l.trim().split("^").filter(Boolean).forEach((q) => {
        // two t side by side share one bar
        if (c === "t" && word[i - 1] === "t" && late.length) { const bar = late[late.length - 1]!, end = parse(q).map(put).pop()!; bar[bar.length - 1] = end; } else late.push(parse(q).map(put));
      });
      exit = G.end === "stop" ? pen + (G.w ?? 60) * H.wide : main[main.length - 1]!.x;
      prev = G;
      if (i === [...text].length - 1 && G.end !== "stop") { main.push(...finish(G, main[main.length - 1]!, H.wide)); exit = main[main.length - 1]!.x; }
    });
    const step = Math.min(5, 2.4 / k), lines = [through(main, step), ...late.map((q) => through(q, step))];
    const flat: Line = chain(...lines), line: Line = { x: flat.x.map((v, i) => (v + flat.y[i]! * H.slant) * k), y: flat.y.map((v) => -v * k), up: flat.up };
    const xs = line.x;
    out.push({ text, line, x0: Math.min(...xs), x1: Math.max(...xs), main: lines[0]!.x.length });
    pen = exit + ((space ?? H.space) + track) * H.wide;
  }
  return out;
};
const finish = (G: Glyph, last: Knot, wide: number): Knot[] => {
  if (G.end === "low") return [{ x: last.x + 30 * wide, y: last.y + 34, dir: 56 }];
  if (G.end === "loop") return [{ x: last.x + 22 * wide, y: last.y + 24, dir: 50 }];
  if (G.tail) return [{ x: last.x + 8 * wide, y: last.y - 10, dir: -60 }];
  return [{ x: last.x + 14 * wide, y: last.y + 4, dir: 10 }];
};
/** Width of a text in pixels when its capitals are `size` high. */
export const widthOf = (say: string, hand: HandName, size: number, track = 0) => { const w = handwrite(say, hand, size, track); return Math.max(...w.map((q) => q.x1)) - Math.min(...w.map((q) => q.x0)); };
/** Largest size at which a text is not wider than `width`. */
export const fit = (say: string, width: number, hand: HandName, max = 600) => Math.min(max, Math.floor((width / widthOf(say, hand, 100)) * 100));
/** Two texts or a text and a form in one breath. */
export const joined = (w: Word[], x = 0, y = 0) => chain(...w.map((q) => place(q.line, x, y)));
