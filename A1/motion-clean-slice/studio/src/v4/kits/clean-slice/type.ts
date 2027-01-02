import { Solid, boxOf, flatten, shift } from "./geom";
import franklin from "./franklin.json";
import geologica from "./geologica.json";
import unbounded from "./unbounded.json";

type Face = { upm: number; cap: number; xh: number; space: number; glyphs: Record<string, { o: string; p: number[]; a: number }>; kern: Record<string, number> };
const FACES: Record<string, Face> = { franklin, geologica, unbounded } as never;
/** A typeface made by tools/type_outlines.py, under a name of its own: addFace("sora", sora). */
export const addFace = (name: string, face: unknown) => { FACES[name] = face as Face; };
export const faceOf = (name: string) => { const f = FACES[name]; if (!f) throw new Error(`no typeface called "${name}"; there are ${Object.keys(FACES).join(", ")}, more with addFace`); return f; };

export type Glyph = { ch: string; i: number; solid: Solid; x0: number; x1: number };
/** A set word. 0,0 is the base line in the middle of the ink (or its left or right end). `size` is the height of a capital. */
export type Set = { glyphs: Glyph[]; x0: number; x1: number; y0: number; y1: number; cap: number; xh: number };
const cache = new Map<string, Set>();
export const setWord = (text: string, face: string, size: number, o: { track?: number; align?: "c" | "l" | "r"; lead?: number; pairs?: Record<string, number> } = {}): Set => {
  const key = JSON.stringify([text, face, size, o]); const hit = cache.get(key); if (hit) return hit;
  const F = faceOf(face), k = size / F.cap, all: Glyph[] = []; let i = 0;
  text.split("\n").forEach((line, row) => {
    const gs: Glyph[] = []; let x = 0;
    [...line].forEach((ch, n, chars) => {
      const g = F.glyphs[ch], next = chars[n + 1] ?? "", gap = ((o.track ?? -0.02) + (o.pairs?.[ch + next] ?? 0)) * size;
      if (g) { const solid = flatten(g.o, g.p, k, x, 0), b = boxOf(solid); gs.push({ ch, i: i++, solid, x0: b.x0, x1: b.x1 }); }
      else if (ch !== " ") throw new Error(`"${text}": ${face} has no sign "${ch}"`);
      x += (g ? g.a : F.space) * k + (F.kern[ch + next] ?? 0) * k + gap;
    });
    if (!gs.length) throw new Error(`"${text}" has an empty line`);
    const last = gs[gs.length - 1]!, x0 = Math.min(...gs.map((g) => g.x0)); let x1 = Math.max(...gs.map((g) => g.x1));
    if (".,".includes(last.ch) && gs.length > 1 && (o.align ?? "c") === "c") x1 -= (last.x1 - last.x0) * 0.6;   // a full stop hangs
    const dx = o.align === "l" ? -x0 : o.align === "r" ? -x1 : -(x0 + x1) / 2, dy = row * size * (o.lead ?? 1.45);
    for (const g of gs) all.push({ ...g, solid: shift(g.solid, dx, dy), x0: g.x0 + dx, x1: g.x1 + dx });
  });
  const b = boxOf(all.flatMap((g) => g.solid));
  const out: Set = { glyphs: all, ...b, cap: size, xh: F.xh * k };
  cache.set(key, out); return out;
};
/** The size at which a word is so wide. */
export const fit = (text: string, width: number, face = "franklin", track = -0.02) => { const s = setWord(text, face, 100, { track }); return Math.floor((100 * width) / (s.x1 - s.x0)); };
export const widthOf = (text: string, size: number, face = "franklin", track = -0.02) => { const s = setWord(text, face, size, { track }); return s.x1 - s.x0; };
