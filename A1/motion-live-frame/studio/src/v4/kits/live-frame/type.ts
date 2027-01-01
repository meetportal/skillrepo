// Type from true outlines: every letter is a form in the world, its edges are known to the pixel.
import { FACES } from "./faces";
import type { Box } from "./shapes";
export type Face = { name: string; x: number; desc: number; adv: Record<string, number>; kern: Record<string, number>; path: Record<string, string[]> };
export type Word = { text: string; box: Box; glyphs: { c: string; x: number; y: number }[] };
export type Set = { words: Word[]; box: Box; k: number; width: number; lines: Box[] };
export const faceOf = (name: string): Face => { const f = (FACES as unknown as Record<string, Face>)[name]; if (!f) throw new Error(`face "${name}" does not exist. There are: ${Object.keys(FACES).join(", ")}. Make one with tools/make_face.py`); return f; };
const seen = new Map<string, Box>();
export const contourBox = (d: string): Box => { const v = (d.match(/-?[\d.]+/g) ?? []).map(Number), x = v.filter((_, i) => i % 2 === 0), y = v.filter((_, i) => i % 2); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
const glyphBox = (face: Face, c: string): Box | null => { const key = face.name + c; if (!seen.has(key)) { const p = face.path[c] ?? []; seen.set(key, p.length ? union(p.map(contourBox)) : [0, 0, 0, 0]); } const b = seen.get(key)!; return b[2] > b[0] ? b : null; };
export const union = (b: Box[]): Box => [Math.min(...b.map((q) => q[0])), Math.min(...b.map((q) => q[1])), Math.max(...b.map((q) => q[2])), Math.max(...b.map((q) => q[3]))];
const cache = new Map<string, Set>();
/** Sets a text: `size` is the height of a capital in px, `track` thousandths of it, "\n" breaks the line, `leading` lines apart in sizes. 0,0 is on the first base line; the ink itself is aligned, not the advance. */
export const setText = (say: string, size: number, face: string, o: { align?: "l" | "c" | "r"; track?: number; leading?: number } = {}): Set => {
  const key = [say, size, face, o.align, o.track, o.leading].join("|"), old = cache.get(key); if (old) return old;
  const F = faceOf(face), k = size / 1000, words: Word[] = [], lines: Box[] = [], space = F.adv[" "] ?? 300;
  say.split("\n").forEach((line, n) => {
    const y = n * size * (o.leading ?? 1.5), row: Word[] = []; let x = 0, prev = "";
    for (const text of line.split(" ").filter(Boolean)) {
      if (row.length) { x += space + (o.track ?? 0); prev = ""; }
      const glyphs: Word["glyphs"] = [], boxes: Box[] = [];
      for (const c of text) {
        if (F.adv[c] === undefined) throw new Error(`"${say}": the face "${face}" has no sign "${c}". Make it again with tools/make_face.py --add "${c}"`);
        x += prev ? (F.kern[prev + c] ?? 0) + (o.track ?? 0) : 0; glyphs.push({ c, x: x * k, y });
        const b = glyphBox(F, c); if (b) boxes.push([x * k + b[0] * k, y + b[1] * k, x * k + b[2] * k, y + b[3] * k]);
        x += F.adv[c]!; prev = c;
      }
      if (boxes.length) row.push({ text, glyphs, box: union(boxes) });
    }
    if (!row.length) return;
    const b = union(row.map((w) => w.box)), dx = o.align === "l" ? -b[0] : o.align === "r" ? -b[2] : -(b[0] + b[2]) / 2;
    for (const w of row) { w.glyphs.forEach((g) => (g.x += dx)); w.box = [w.box[0] + dx, w.box[1], w.box[2] + dx, w.box[3]]; }
    words.push(...row); lines.push(union(row.map((w) => w.box)));
  });
  const box: Box = words.length ? union(words.map((w) => w.box)) : [0, 0, 0, 0], out = { words, box, k, lines, width: box[2] - box[0] };
  cache.set(key, out); return out;
};
/** The size at which a text is `width` px wide (its ink). */
export const fit = (say: string, width: number, face: string, track = 0) => (1000 * width) / setText(say, 1000, face, { track }).width;
export const widthOf = (say: string, size: number, face: string, track = 0) => setText(say, size, face, { track }).width;
