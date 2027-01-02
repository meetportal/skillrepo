/** Exact outlines in units of the type size (1 = the size). */
import { clamp } from "./ease";
import golos from "./golos.json";
import hanken from "./hanken.json";
import instrument from "./instrument.json";
import madefor from "./madefor.json";

type Glyph = { o: string; p: number[][]; a: number[] };
type Face = { upm: number; cap: number; xh: number; wght: number[]; space: number[]; glyphs: Record<string, Glyph>; kern: Record<string, number[]> };
const FACES = { golos, hanken, instrument, madefor } as unknown as Record<string, Face>;
/** Add a face made by tools/type_outlines.py under a name of its own. */
export const addFace = (name: string, face: unknown) => { FACES[name] = face as Face; };
export type Style = { font: string; wght: number; track: number };
export type Word = { text: string; d: string; x: number; w: number; x0: number; x1: number; y0: number; y1: number };
export const faceOf = (s: Style) => {
  const face = FACES[s.font];
  if (!face) throw new Error(`no typeface called "${s.font}"; there are ${Object.keys(FACES).join(", ")}, or add one with addFace`);
  const t = clamp((s.wght - face.wght[0]!) / (face.wght[1]! - face.wght[0]!));
  return { face, at: (v: number[]) => (v[0]! * (1 - t) + v[1]! * t) / face.upm, cap: face.cap / face.upm, xh: face.xh / face.upm };
};
const cache = new Map<string, Word[]>();
/** One line of text as its words. "|" cuts a word in two without a gap: "Mail|box" are two pieces that can come and go one by one. x is the left edge of a word, and the ink of the first letter stands exactly on 0. */
export const line = (text: string, s: Style): Word[] => {
  const key = `${s.font}|${s.wght}|${s.track}|${text}`, hit = cache.get(key);
  if (hit) return hit;
  const { face, at } = faceOf(s), out: Word[] = [], all: string[] = [], cuts = new Set<number>();
  for (const ch of text) if (ch === "|") cuts.add(all.length); else all.push(ch);
  let x = 0, w: Word | null = null, lead = 0, first = true;
  all.forEach((ch, i) => {
    const g = face.glyphs[ch], next = all[i + 1], k = next ? face.kern[ch + next] : undefined;
    if (ch === " ") { w = null; x += at(face.space) + s.track + (k ? at(k) : 0); return; }
    if (cuts.has(i)) w = null;
    if (!g) throw new Error(`the face "${s.font}" has no sign "${ch}" (in "${text}")`);
    if (!w) { w = { text: "", d: "", x, w: 0, x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity }; out.push(w); }
    const v = w, from = x - v.x; let n = 0;
    const pt = () => { const px = from + at([g.p[0]![n]!, g.p[1]![n]!]), py = -at([g.p[0]![n + 1]!, g.p[1]![n + 1]!]); n += 2; v.x0 = Math.min(v.x0, px); v.x1 = Math.max(v.x1, px); v.y0 = Math.min(v.y0, py); v.y1 = Math.max(v.y1, py); return `${(px * 1000).toFixed(1)} ${(py * 1000).toFixed(1)}`; };
    for (const op of g.o) v.d += op === "Z" ? "Z" : op === "Q" ? `Q${pt()} ${pt()}` : op === "C" ? `C${pt()} ${pt()} ${pt()}` : op + pt();
    if (first) { lead = v.x0; first = false; }
    v.text += ch; x += at(g.a) + s.track + (k ? at(k) : 0); v.w = x - v.x;
  });
  for (const q of out) q.x -= lead;
  cache.set(key, out);
  return out;
};
/** Width of a line of text at this size, ink to ink. */
export const widthOf = (text: string, size: number, s: Style) => { const l = line(text, s), q = l[l.length - 1]; return q ? (q.x + q.x1) * size : 0; };
/** The size at which a line of text is this wide. */
export const fit = (text: string, width: number, s: Style) => width / widthOf(text, 1, s);
