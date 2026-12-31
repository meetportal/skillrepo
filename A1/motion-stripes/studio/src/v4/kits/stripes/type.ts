import { clamp } from "./ease";
import anybody from "./anybody.json";
import archivo from "./archivo.json";
import encode from "./encode.json";

type Glyph = { o: string; p: number[][]; a: number[] };
type Face = { upm: number; cap: number; xh: number; wght: number[]; wdth: number[] | null; space: number[]; glyphs: Record<string, Glyph>; kern: Record<string, number[]> };
const FACES = Object.fromEntries(Object.entries({ archivo, anybody, encode }).map(([k, v]) => [k, [v, v]])) as unknown as Record<string, [Face, Face]>;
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
  font?: "archivo" | "anybody" | "encode" | (string & {});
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
  const face = FACES[s.font ?? "archivo"]?.[s.italic ? 1 : 0];
  if (!face) throw new Error(`no typeface called "${s.font}", there are ${Object.keys(FACES).join(", ")}; add another with addFace`);
  const wt = clamp(((s.wght ?? 600) - face.wght[0]!) / (face.wght[1]! - face.wght[0]!));
  // widths lie on a list of drawn masters: blend between the two neighbours
  const W = face.wdth ?? [100], want = clamp(s.wdth ?? 100, W[0]!, W[W.length - 1]!);
  let j = 0;
  while (j < W.length - 2 && want > W[j + 1]!) j++;
  const wd = W.length > 1 ? (want - W[j]!) / (W[j + 1]! - W[j]!) : 0;
  const k = W.flatMap((_, i) => { const m = i === j ? 1 - wd : i === j + 1 ? wd : 0; return [m * (1 - wt), m * wt]; });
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

/** Narrowest and widest setting of a face. */
export const widthsOf = (font = "archivo"): [number, number] => { const w = FACES[font]?.[0].wdth ?? [100]; return [w[0]!, w[w.length - 1]!]; };
export const inkWidth = (text: string, s: Style) => { const l = layout(text, s); return l.x1 - l.x0; };
/** The width setting at which a text is exactly `width` px wide. It stops at the ends of the face: look at `ok`. */
export const widen = (text: string, width: number, s: Style): { wdth: number; ok: boolean } => {
  let [lo, hi] = widthsOf(s.font);
  if (inkWidth(text, { ...s, wdth: lo }) >= width) return { wdth: lo, ok: false };
  if (inkWidth(text, { ...s, wdth: hi }) <= width) return { wdth: hi, ok: false };
  for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (inkWidth(text, { ...s, wdth: m }) < width) lo = m; else hi = m; }
  return { wdth: (lo + hi) / 2, ok: true };
};
/** The size at which a text is exactly `width` px wide, not larger than `max`. */
export const fit = (text: string, width: number, s: Omit<Style, "size"> & { size?: number } = {}, max = 900) => Math.min(max, (100 * width) / inkWidth(text, { ...s, size: 100 }));

/** Where to start a line so that its ink sits centred (or left, right) on x. Closing punctuation hangs outside the centre. */
export const startX = (l: Line, x: number, align: "c" | "l" | "r" = "c", hang = true) => {
  const last = l.glyphs[l.glyphs.length - 1]!;
  const end = hang && ".,".includes(last.ch) && l.glyphs.length > 1 ? l.glyphs[l.glyphs.length - 2]!.x1 + (last.x1 - last.x0) * 0.5 : l.x1;
  return align === "l" ? x - l.x0 : align === "r" ? x - l.x1 : x - (l.x0 + end) / 2;
};

export type Stem = { ch: string; i: number; x: number; y: number; w: number; h: number };
/** The first upright stroke of every letter that has one, in frame pixels: x, y top left. Bands can shrink into them. The dot of i and j is left out. */
export const stems = (text: string, s: Style, x: number, y: number, align: "c" | "l" | "r" = "l"): Stem[] => {
  const l = layout(text, s), at = startX(l, x, align), out: Stem[] = [];
  for (const g of l.glyphs) {
    const nums = g.d.match(/[MLQC]|Z|-?[\d.]+/g) ?? [];
    const sides: { x: number; a: number; b: number }[] = [];
    let p: [number, number] = [0, 0], first: [number, number] = [0, 0], i = 0;
    const line = (q: [number, number]) => { if (Math.abs(q[0] - p[0]) < s.size * 0.004 && Math.abs(q[1] - p[1]) > l.xh * 0.42) sides.push({ x: (p[0] + q[0]) / 2, a: Math.min(p[1], q[1]), b: Math.max(p[1], q[1]) }); p = q; };
    while (i < nums.length) {
      const op = nums[i++]!;
      const n = (k: number): [number, number] => [Number(nums[i + k]), Number(nums[i + k + 1])];
      if (op === "M") { p = first = n(0); i += 2; } else if (op === "L") { line(n(0)); i += 2; } else if (op === "Q") { p = n(2); i += 4; } else if (op === "C") { p = n(4); i += 6; } else line(first);
    }
    sides.sort((q, r) => q.x - r.x);
    const left = sides[0], right = left && sides.find((q) => q.x > left.x + s.size * 0.03);
    if (!left || !right) continue;
    // the stroke runs as far as its longest side, a side that a curve joins is shorter
    const same = sides.filter((q) => Math.abs(q.x - left.x) < 1 || Math.abs(q.x - right.x) < 1);
    const top = Math.min(...same.map((q) => q.a)), end = Math.max(...same.map((q) => q.b));
    out.push({ ch: g.ch, i: g.i, x: at + g.x + left.x, y: y + top, w: right.x - left.x, h: end - top });
  }
  return out;
};
/** The dots of i and j in a text, in frame pixels: x, y top left. Set the word with "ı" and let something else become the dot. */
export const dots = (text: string, s: Style, x: number, y: number, align: "c" | "l" | "r" = "l"): Stem[] => {
  const l = layout(text, s), at = startX(l, x, align);
  return l.glyphs.filter((g) => "ij".includes(g.ch)).map((g) => {
    const part = g.d.split("Z").filter(Boolean).map((d) => { const n = (d.match(/-?[0-9.]+/g) ?? []).map(Number), xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2); return { x: Math.min(...xs), y: Math.min(...ys), r: Math.max(...xs), b: Math.max(...ys) }; }).sort((a, b) => a.y - b.y)[0]!;
    return { ch: g.ch, i: g.i, x: at + g.x + part.x, y: y + part.y, w: part.r - part.x, h: part.b - part.y };
  });
};
