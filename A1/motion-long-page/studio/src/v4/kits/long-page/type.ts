import { clamp } from "./ease";
import garamond from "./faces/garamond.json";
import playfair from "./faces/playfair.json";
import sourceserif from "./faces/sourceserif.json";

type Glyph = { o: string; p: number[][]; a: number[] };
type Cut = { space: number[]; glyphs: Record<string, Glyph>; kern: Record<string, number[]> };
export type Face = { name: string; upm: number; cap: number; xh: number; wght: number[]; opsz: boolean; roman: Cut; italic: Cut; caps: Cut };
const FACES: Record<string, Face> = { garamond: garamond as unknown as Face, playfair: playfair as unknown as Face, sourceserif: sourceserif as unknown as Face };
/** A face made by tools/type_cuts.py, under a name of its own: addFace("spectral", json) before the film is laid out. */
export const addFace = (name: string, face: unknown) => { FACES[name] = face as Face; };
export const faceOf = (name: string): Face => { const f = FACES[name]; if (!f) throw new Error(`no typeface called "${name}"; there are ${Object.keys(FACES).join(", ")}, others come in with addFace`); return f; };

export type Style = {
  font: string;
  size: number;
  /** 400 to 800 */
  wght: number;
  /** 0 the sturdy cut for text, 1 the fine cut for headlines */
  cut: number;
  slope: "roman" | "italic" | "caps";
  /** space between letters in em */
  track: number;
  /** kerning by eye, in em: { "Wo": -0.02 } */
  pairs?: Record<string, number>;
};
export type Sign = { ch: string; x: number; adv: number; d: string; x0: number; x1: number; y0: number; y1: number };
const LIGA: [string, string][] = [["ffi", "\ufb03"], ["ffl", "\ufb04"], ["ff", "\ufb00"], ["fi", "\ufb01"], ["fl", "\ufb02"]];
const blend = (face: Face, s: Style) => { const w = clamp((s.wght - face.wght[0]!) / (face.wght[1]! - face.wght[0]!)); const c = clamp(s.cut); return face.opsz ? [(1 - c) * (1 - w), (1 - c) * w, c * (1 - w), c * w] : [1 - w, w]; };
const at = (v: number[], k: number[]) => { let n = 0; for (let i = 0; i < k.length; i++) n += v[i]! * k[i]!; return n; };
export const spaceOf = (s: Style) => { const f = faceOf(s.font); return (at(f[s.slope].space, blend(f, s)) / f.upm + s.track) * s.size; };
export const capOf = (s: Pick<Style, "font" | "size">) => { const f = faceOf(s.font); return (f.cap / f.upm) * s.size; };
export const xOf = (s: Pick<Style, "font" | "size">) => { const f = faceOf(s.font); return (f.xh / f.upm) * s.size; };

const cache = new Map<string, { signs: Sign[]; adv: number }>();
/** Outlines of one unbroken string. x from 0, baseline at y 0, up is negative. */
export const signs = (text: string, s: Style): { signs: Sign[]; adv: number } => {
  const key = `${text}|${s.font}|${s.size}|${s.wght}|${s.cut}|${s.slope}|${s.track}|${s.pairs ? JSON.stringify(s.pairs) : ""}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const face = faceOf(s.font), cut = face[s.slope], k = blend(face, s), u = s.size / face.upm;
  let t = text;
  if (s.slope !== "caps" && s.track <= 0.01) for (const [a, b] of LIGA) if (cut.glyphs[b]) t = t.split(a).join(b);
  const all = [...t], out: Sign[] = [];
  let x = 0;
  all.forEach((ch, i) => {
    const g = cut.glyphs[ch], next = all[i + 1] ?? "";
    if (!g) throw new Error(`"${s.font}" has no sign "${ch}" (in "${text}", ${s.slope}); add it to MORE in tools/type_cuts.py if the font has it`);
    let d = "", n = 0, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const pt = () => {
      let px = 0, py = 0;
      for (let c = 0; c < k.length; c++) { px += k[c]! * g.p[c]![n]!; py -= k[c]! * g.p[c]![n + 1]!; }
      px *= u; py *= u; n += 2;
      if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
      return `${px.toFixed(3)} ${py.toFixed(3)}`;
    };
    for (const op of g.o) d += op === "Z" ? "Z" : op === "Q" ? `Q${pt()} ${pt()}` : op === "C" ? `C${pt()} ${pt()} ${pt()}` : op + pt();
    const adv = at(g.a, k) * u, kern = cut.kern[ch + next];
    out.push({ ch, x, adv, d, x0: x + x0, x1: x + x1, y0, y1 });
    x += adv + (kern ? at(kern, k) * u : 0) + (s.track + (s.pairs?.[ch + next] ?? 0)) * s.size;
  });
  const r = { signs: out, adv: x };
  if (cache.size > 6000) cache.clear();
  cache.set(key, r);
  return r;
};
