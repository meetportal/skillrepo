// Text as outlines from the faces: measured here, drawn from the same numbers, so the check sees what the film shows.
import { FACES } from "./faces";

const numbers = /-?\d+\.?\d*/g;
const spans = new Map<string, number[]>();
const span = (font: string, c: string) => { const k = font + c; let v = spans.get(k); if (!v) { const n = (FACES[font]!.glyphs[c]?.[1].match(numbers) ?? []).map(Number), x = n.filter((_, i) => i % 2 === 0), y = n.filter((_, i) => i % 2 === 1); spans.set(k, (v = x.length ? [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)] : [0, 0, 0, 0])); } return v; };
export type Set = { glyphs: { c: string; x: number; d: string; word: number }[]; words: { text: string; x0: number; x1: number }[]; width: number; box: [number, number, number, number]; k: number };
/** One line of text. x0 of the ink is 0, so left edges align optically. `track` in thousandths of the size. */
export const setLine = (say: string, font: string, size: number, track = 0): Set => {
  const face = FACES[font]; if (!face) throw new Error(`no face called "${font}". Faces: ${Object.keys(FACES).join(", ")}; make one with tools/make_face.py`);
  const k = size / 1000, glyphs: Set["glyphs"] = [], words: Set["words"] = []; let x = 0, word = 0, last = "", box: Set["box"] = [Infinity, Infinity, -Infinity, -Infinity], off: number | null = null;
  for (const c of say) {
    const g = face.glyphs[c]; if (!g) throw new Error(`the face "${font}" has no "${c}"${/\d/.test(c) ? ": write numbers as words" : ""}`);
    x += face.kern[last + c] ?? 0; last = c;
    if (c === " ") { x += g[0] + track; word++; continue; }
    const s = span(font, c); off ??= s[0]!; const x0 = (x + s[0]! - off) * k, x1 = (x + s[2]! - off) * k;
    glyphs.push({ c, x: (x - off) * k, d: g[1], word });
    const w = (words[word] ??= { text: "", x0, x1 }); w.text += c; w.x1 = x1;
    box = [Math.min(box[0], x0), Math.min(box[1], s[1]! * k), Math.max(box[2], x1), Math.max(box[3], s[3]! * k)];
    x += g[0] + track;
  }
  return { glyphs, words, width: box[2], box, k };
};
/** Size at which a line of text is `width` px wide. */
export const fit = (say: string, width: number, font = "jost", track = 0) => (1000 * width) / setLine(say, font, 1000, track).width;
export const widthOf = (say: string, font: string, size: number, track = 0) => setLine(say, font, size, track).width;
