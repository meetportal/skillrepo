import epilogue from "./epilogue.json";
import flux from "./flux.json";
import parkin from "./parkin.json";
import spartan from "./spartan.json";

type Face = { upm: number; cap: number; xh: number; space: number; glyphs: Record<string, { o: string; p: number[]; a: number }>; kern: Record<string, number> };
const FACES: Record<string, Face> = { spartan, parkin, epilogue, flux } as never;
/** A typeface made by tools/type_outlines.py, under a name of its own: addFace("sora", sora). */
export const addFace = (name: string, face: unknown) => { FACES[name] = face as Face; };
export const faceOf = (name: string) => { const f = FACES[name]; if (!f) throw new Error(`no typeface called "${name}"; there are ${Object.keys(FACES).join(", ")}, more with addFace`); return f; };
export type Pt = [number, number];
/** One letter: `d` its outline, `pts` the same as points, box in px; 0,0 is the base line at the anchor of the word. */
export type Glyph = { ch: string; i: number; d: string; pts: Pt[]; x0: number; x1: number; y0: number; y1: number };
export type SetWord = { glyphs: Glyph[]; x0: number; x1: number; y0: number; y1: number };
const cache = new Map<string, SetWord>();
/** A word set in one line. `size` is the font size in px. `track` is a share of the size (-0.02 by itself). A full stop or comma at the end hangs when centred. */
export const setWord = (say: string, face: string, size: number, o: { track?: number; align?: "c" | "l" | "r"; pairs?: Record<string, number> } = {}): SetWord => {
  const key = JSON.stringify([say, face, size, o]), hit = cache.get(key); if (hit) return hit;
  const F = faceOf(face), k = size / F.upm, gs: Glyph[] = []; let x = 0;
  [...say].forEach((ch, n, chars) => {
    const g = F.glyphs[ch], next = chars[n + 1] ?? "";
    if (g) {
      let d = "", q = 0; const pts: Pt[] = []; let cur: Pt = [0, 0];
      const P = (j: number): Pt => [g.p[j]! * k + x, -g.p[j + 1]! * k], s = (p: Pt) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
      for (const op of g.o) {
        if (op === "M" || op === "L") { const p = P(q); q += 2; d += op + s(p); pts.push(p); cur = p; }
        else if (op === "Q") { const a = P(q), b = P(q + 2); q += 4; d += `Q${s(a)} ${s(b)}`; for (let u = 1; u <= 8; u++) { const t = u / 8, r = 1 - t; pts.push([r * r * cur[0] + 2 * r * t * a[0] + t * t * b[0], r * r * cur[1] + 2 * r * t * a[1] + t * t * b[1]]); } cur = b; }
        else if (op === "C") { const a = P(q), b = P(q + 2), c = P(q + 4); q += 6; d += `C${s(a)} ${s(b)} ${s(c)}`; for (let u = 1; u <= 10; u++) { const t = u / 10, r = 1 - t; pts.push([0, 1].map((i) => r ** 3 * cur[i]! + 3 * r * r * t * a[i]! + 3 * r * t * t * b[i]! + t ** 3 * c[i]!) as Pt); } cur = c; }
        else d += "Z";
      }
      gs.push({ ch, i: gs.length, d, pts, x0: Math.min(...pts.map((p) => p[0])), x1: Math.max(...pts.map((p) => p[0])), y0: Math.min(...pts.map((p) => p[1])), y1: Math.max(...pts.map((p) => p[1])) });
    } else if (ch !== " ") throw new Error(`"${say}": ${face} has no sign "${ch}"`);
    x += (g ? g.a : F.space) * k + (F.kern[ch + next] ?? 0) * k + ((o.track ?? -0.02) + (o.pairs?.[ch + next] ?? 0)) * size;
  });
  if (!gs.length) throw new Error("a word without letters");
  const last = gs[gs.length - 1]!, x0 = Math.min(...gs.map((g) => g.x0)), x1 = Math.max(...gs.map((g) => g.x1));
  const r = ".,".includes(last.ch) && gs.length > 1 && (o.align ?? "c") === "c" ? x1 - (last.x1 - last.x0) * 0.6 : x1;
  const dx = o.align === "l" ? -x0 : o.align === "r" ? -x1 : -(x0 + r) / 2;
  const move = (g: Glyph): Glyph => { const pts = g.pts.map(([a, b]): Pt => [a + dx, b]); return { ...g, pts, x0: g.x0 + dx, x1: g.x1 + dx, d: g.d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${(Number(a) + dx).toFixed(2)} ${b}`) }; };
  const all = gs.map(move), out = { glyphs: all, x0: x0 + dx, x1: x1 + dx, y0: Math.min(...all.map((g) => g.y0)), y1: Math.max(...all.map((g) => g.y1)) };
  cache.set(key, out); return out;
};
/** The size at which a word is so wide. */
export const fit = (say: string, width: number, face = "spartan", track = -0.02) => { const s = setWord(say, face, 1000, { track }); return Math.floor((1000 * width) / (s.x1 - s.x0)); };
export const widthOf = (say: string, size: number, face = "spartan", track = -0.02) => { const s = setWord(say, face, size, { track }); return s.x1 - s.x0; };
/** Height of the ink above the base line, and below it. */
export const topOf = (say: string, size: number, face = "spartan") => -setWord(say, face, size).y0;
export const tailOf = (say: string, size: number, face = "spartan") => Math.max(0, setWord(say, face, size).y1);
