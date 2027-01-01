import { clamp } from "./ease";
import mona from "./mona.json";
import archivo from "./archivo.json";
import encode from "./encode.json";

type Glyph = { o: string; p: number[][]; a: number[] };
type Face = { upm: number; cap: number; xh: number; wght: number[]; wdth: number[] | null; space: number[]; glyphs: Record<string, Glyph>; kern: Record<string, number[]> };
const FACES = Object.fromEntries(Object.entries({ mona, archivo, encode }).map(([k, v]) => [k, [v, v]])) as unknown as Record<string, [Face, Face]>;
/** Add a face made by tools/type_outlines.py under a name of its own. Other kits bring their typefaces this way. */
export const addFace = (name: string, upright: unknown, italic: unknown = upright) => { FACES[name] = [upright as Face, italic as Face]; };

export type Style = {
  size: number;
  /** 400 to 900 */
  wght?: number;
  /** only for faces made with a width axis */
  wdth?: number;
  italic?: boolean;
  /** in em; -0.02 for quiet lines, -0.035 to -0.045 for key words */
  track?: number;
  font?: "mona" | "archivo" | "encode" | (string & {});
  /** extra space in em after a pair, for kerning by eye: { "rd": -0.01 } */
  pairs?: Record<string, number>;
};
export type Placed = { ch: string; i: number; x: number; adv: number; d: string; x0: number; x1: number; y0: number; y1: number };
export type Line = { glyphs: Placed[]; width: number; x0: number; x1: number; top: number; bottom: number; cap: number; xh: number; size: number };

const cache = new Map<string, Line>();
/** Exact outlines and ink edges of one line. x runs from 0, the baseline is y 0, up is negative. */
export const layout = (text: string, s: Style): Line => {
  const key = text + JSON.stringify(s);
  const hit = cache.get(key);
  if (hit) return hit;
  const face = FACES[s.font ?? "mona"]?.[s.italic ? 1 : 0];
  if (!face) throw new Error(`no typeface called "${s.font}"; add it with addFace`);
  const wt = clamp(((s.wght ?? 600) - face.wght[0]!) / (face.wght[1]! - face.wght[0]!));
  const wd = face.wdth ? clamp(((s.wdth ?? 100) - face.wdth[0]!) / (face.wdth[1]! - face.wdth[0]!)) : 0;
  const k = face.wdth ? [(1 - wd) * (1 - wt), (1 - wd) * wt, wd * (1 - wt), wd * wt] : [1 - wt, wt];
  const at = (v: number[]) => v.reduce((sum, n, i) => sum + n * k[i]!, 0);
  const u = s.size / face.upm;
  const glyphs: Placed[] = [];
  let x = 0;
  [...text].forEach((ch, i, all) => {
    const next = all[i + 1] ?? "";
    const gap = (s.track ?? -0.02) * s.size + (s.pairs?.[ch + next] ?? 0) * s.size;
    const g = face.glyphs[ch];
    if (!g) {
      if (ch !== " ") throw new Error(`no outline for "${ch}" in "${text}"; add it to CHARS in tools/type_outlines.py`);
      x += at(face.space) * u + gap;
      return;
    }
    let d = "", n = 0, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const pt = () => {
      const px = k.reduce((sum, w, c) => sum + w * g.p[c]![n]!, 0) * u;
      const py = -k.reduce((sum, w, c) => sum + w * g.p[c]![n + 1]!, 0) * u;
      n += 2;
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      return `${px.toFixed(2)} ${py.toFixed(2)}`;
    };
    for (const op of g.o) d += op === "Z" ? "Z" : op === "Q" ? `Q${pt()} ${pt()}` : op === "C" ? `C${pt()} ${pt()} ${pt()}` : op + pt();
    const adv = at(g.a) * u;
    glyphs.push({ ch, i, x, adv, d, x0: x + x0, x1: x + x1, y0, y1 });
    x += adv + (face.kern[ch + next] ? at(face.kern[ch + next]!) * u : 0) + gap;
  });
  if (!glyphs.length) throw new Error("layout: the text is empty");
  const line: Line = {
    glyphs, size: s.size, width: x, cap: face.cap * u, xh: face.xh * u,
    x0: Math.min(...glyphs.map((g) => g.x0)), x1: Math.max(...glyphs.map((g) => g.x1)),
    top: Math.min(...glyphs.map((g) => g.y0)), bottom: Math.max(...glyphs.map((g) => g.y1)),
  };
  if (cache.size > 4000) cache.clear();
  cache.set(key, line);
  return line;
};

/** Where to start a line so that its ink sits centred (or left, right) on x. Closing punctuation hangs outside the centre. */
export const startX = (l: Line, x: number, align: "c" | "l" | "r" = "c", hang = true) => {
  const last = l.glyphs[l.glyphs.length - 1]!;
  const end = hang && ".,".includes(last.ch) && l.glyphs.length > 1 ? l.glyphs[l.glyphs.length - 2]!.x1 + (last.x1 - last.x0) * 0.5 : l.x1;
  return align === "l" ? x - l.x0 : align === "r" ? x - l.x1 : x - (l.x0 + end) / 2;
};

/** Centre and radius of the round full stop that would follow the text. Lets the stop be an actor of its own. */
export const stopOf = (text: string, s: Style, x: number, y: number, align: "c" | "l" | "r" = "c") => {
  const l = layout(text + ".", s);
  const g = l.glyphs[l.glyphs.length - 1]!;
  const r = ((g.x1 - g.x0) / 2) * 1.04;
  return { x: startX(l, x, align) + (g.x0 + g.x1) / 2, y: y - r + s.size * 0.004, r };
};


/** Size, width and spacing of a word whose ink fills a box exactly: the highest letter touches the top, the lowest (baseline, or the tail of a g, p, y, j) the bottom, first and last ink the sides. `drop` is how far tails go below the baseline, `miss` what is left over in px (0 when it fits). */
export const fitBox = (text: string, w: number, h: number, s: Omit<Style, "size">): { style: Style; line: Line; miss: number; drop: number } => {
  const face = FACES[s.font ?? "mona"]![0], [lo, hi] = face.wdth ? [face.wdth[0]!, face.wdth[1]!] : [100, 100], one = layout(text, { ...s, size: 1000, wdth: 100 });
  const tail = one.bottom > 90 ? one.bottom : 0, size = (1000 * h) / (tail - one.top), at = (wdth: number, track: number) => { const style = { ...s, size, wdth, track }, line = layout(text, style); return { style, line, ink: line.x1 - line.x0 }; };
  const base = s.track ?? -0.02;
  let a = lo, b = hi;
  for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (at(m, base).ink < w) a = m; else b = m; }
  let r = at((a + b) / 2, base);
  const n = Math.max(1, [...text].length - 1), track = base + clamp((w - r.ink) / n / size, -0.025, 0.045);
  r = at(r.style.wdth!, track);
  return { style: r.style, line: r.line, drop: tail ? r.line.bottom : 0, miss: Math.abs(w - r.ink) < 0.6 ? 0 : w - r.ink };
};
/** Sizes for words that shall share one type size: the widest gets `w` px. For `size` in things, to be laid with row(.., { down: true, edge: "start" }): `const [a, b] = sizes(["The", "wing"], 900, { font: "mona", wght: 700 })` */
export const sizes = (words: string[], w: number, s: Omit<Style, "size">): [number, number][] => { const l = words.map((t) => layout(t, { ...s, size: 1000 })), k = w / Math.max(...l.map((q) => q.x1 - q.x0)); return l.map((q) => [(q.x1 - q.x0) * k, ((q.bottom > 90 ? q.bottom : 0) - q.top) * k]); };
/** Print lines that all run over the same width, for `say`: `say: block(["Free mein", "start karo."], 804, { font: "archivo", wght: 780 })` on a thing whose print area is at least that wide. */
export const block = (lines: string[], w: number, s: Omit<Style, "size">) => lines.map((t) => { const l = layout(t, { track: -0.02, wdth: 100, ...s, size: 100 }); return { t, size: (100 * w) / (l.x1 - l.x0), wght: s.wght, align: "l" as const }; });
