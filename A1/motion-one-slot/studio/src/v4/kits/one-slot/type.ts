import { FACES } from "./faces";

export type FaceName = keyof typeof FACES;
type Raw = { upm: number; space: number; cap: number; xh: number; asc: number; desc: number; glyphs: Record<string, [number, string, number, number, number, number, number]>; kern: Record<string, number> };
export const faceOf = (n: string) => { const f = (FACES as unknown as Record<string, Raw>)[n]; if (!f) throw new Error(`there is no face "${n}". Faces: ${Object.keys(FACES).join(" ")}`); return f; };
/** One letter: outline in units of the face, left edge in em, box in em (x0, top, x1, bottom; y down). */
export type Glyph = { c: string; d: string; x: number; adv: number; box: [number, number, number, number] };
export type Word = { text: string; glyphs: Glyph[]; w: number; missing: string[] };
const cache = new Map<string, Word>();
/** Sets a text with exact kerning. Everything in em: multiply by the size. `before` is the sign that stands before it, for the kerning at the joint. */
export const setWord = (text: string, face: string, track = 0, before = ""): Word => {
  const key = `${face}|${track}|${before}|${text}`, had = cache.get(key); if (had) return had;
  const F = faceOf(face), U = F.upm, glyphs: Glyph[] = [], missing: string[] = []; let x = 0, last = before;
  for (const c of text) {
    x += ((F.kern[last + c] ?? 0) / U); last = c;
    if (c === " ") { x += F.space / U + track; continue; }
    const g = F.glyphs[c]; if (!g) { missing.push(c); continue; }
    glyphs.push({ c, d: g[1], x, adv: g[0] / U, box: [x + g[3] / U, g[4] / U, x + g[5] / U, g[6] / U] }); x += g[0] / U + track;
  }
  const w: Word = { text, glyphs, w: x, missing }; cache.set(key, w); return w;
};
/** Width of a text in px at a size. */
export const widthOf = (text: string, size: number, face = "dmsans", track = -0.02) => setWord(text, face, track).w * size;
/** The size at which a text is so many px wide, measured on its ink. */
export const fitSize = (text: string, px: number, face = "dmsans", track = -0.02) => { const g = setWord(text, face, track).glyphs; return px / (g[g.length - 1]!.box[2] - g[0]!.box[0]); };
