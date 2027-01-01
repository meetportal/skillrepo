/** Exact outlines. One glyph at a time, so that a text can be taken apart and put together letter by letter. */
import { clamp } from "./ease";
import bricolage from "./bricolage.json";
import literata from "./literata.json";
import newsreader from "./newsreader.json";
import newsreaderItalic from "./newsreader-italic.json";
import rethink from "./rethink.json";

type Glyph = { o: string; p: number[][]; a: number[] };
type Face = { upm: number; cap: number; xh: number; wght: number[]; space: number[]; glyphs: Record<string, Glyph>; kern: Record<string, number[]> };
const FACES = { newsreader: [newsreader, newsreaderItalic], literata: [literata, literata], rethink: [rethink, rethink], bricolage: [bricolage, bricolage] } as unknown as Record<string, [Face, Face]>;
/** Add a face made by tools/type_outlines.py under a name of its own. */
export const addFace = (name: string, upright: unknown, italic: unknown = upright) => { FACES[name] = [upright as Face, italic as Face]; };

export type FaceStyle = { font: string; size: number; wght: number; italic?: boolean; track?: number; pairs?: Record<string, number> };
export type Drawn = { d: string; adv: number; x0: number; x1: number; y0: number; y1: number };
const faceOf = (s: FaceStyle) => {
  const face = FACES[s.font]?.[s.italic ? 1 : 0];
  if (!face) throw new Error(`no typeface called "${s.font}"; there are ${Object.keys(FACES).join(", ")}, or add one with addFace`);
  const t = clamp((s.wght - face.wght[0]!) / (face.wght[1]! - face.wght[0]!));
  return { face, at: (v: number[]) => v[0]! * (1 - t) + v[1]! * t, u: s.size / face.upm };
};
export const metrics = (s: FaceStyle) => { const { face, u } = faceOf(s); return { cap: face.cap * u, xh: face.xh * u }; };
const cache = new Map<string, Drawn>();
export const glyph = (ch: string, s: FaceStyle): Drawn => {
  const key = `${ch}|${s.font}|${s.size}|${s.wght}|${s.italic ? 1 : 0}|${s.track ?? 0}`, hit = cache.get(key);
  if (hit) return hit;
  const { face, at, u } = faceOf(s), extra = (s.track ?? 0) * s.size, g = face.glyphs[ch];
  let out: Drawn;
  if (ch === " " || ch === "\n") out = { d: "", adv: ch === " " ? at(face.space) * u + extra : 0, x0: 0, x1: 0, y0: 0, y1: 0 };
  else {
    if (!g) throw new Error(`no outline for "${ch}" in ${s.font}; add it to CHARS in tools/type_outlines.py`);
    let d = "", n = 0, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const pt = () => {
      const x = at([g.p[0]![n]!, g.p[1]![n]!]) * u, y = -at([g.p[0]![n + 1]!, g.p[1]![n + 1]!]) * u;
      n += 2; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      return `${x.toFixed(2)} ${y.toFixed(2)}`;
    };
    for (const op of g.o) d += op === "Z" ? "Z" : op === "Q" ? `Q${pt()} ${pt()}` : op === "C" ? `C${pt()} ${pt()} ${pt()}` : op + pt();
    out = { d, adv: at(g.a) * u + extra, x0, x1, y0, y1 };
  }
  cache.set(key, out);
  return out;
};
export const kern = (a: string, b: string, s: FaceStyle) => {
  const { face, at, u } = faceOf(s), k = face.kern[a + b];
  return (k ? at(k) * u : 0) + (s.pairs?.[a + b] ?? 0) * s.size;
};
/** Width of a line and the start of every letter. */
export const measure = (text: string, s: FaceStyle) => {
  let x = 0;
  const at = [...text].map((ch, i, all) => { const from = x; x += glyph(ch, s).adv + (all[i + 1] ? kern(ch, all[i + 1]!, s) : 0); return from; });
  return { width: x, at };
};
