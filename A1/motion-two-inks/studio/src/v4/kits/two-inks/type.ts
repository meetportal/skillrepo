import { clamp } from "./ease";
import bitter from "./bitter.json";
import epilogue from "./epilogue.json";
import gabarito from "./gabarito.json";
import shoulders from "./shoulders.json";

type Glyph = { o: string; p: number[][]; a: number[] };
type Face = { upm: number; cap: number; xh: number; wght: number[]; wdth: number[] | null; space: number[]; glyphs: Record<string, Glyph>; kern: Record<string, number[]> };
const FACES = Object.fromEntries(Object.entries({ gabarito, epilogue, bitter, shoulders }).map(([k, v]) => [k, [v, v]])) as unknown as Record<string, [Face, Face]>;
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
  font?: "gabarito" | "epilogue" | "bitter" | "shoulders" | (string & {});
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
  const face = FACES[s.font ?? "gabarito"]?.[s.italic ? 1 : 0];
  if (!face) throw new Error(`no typeface called "${s.font}"; add it with addFace`);
  const wt = clamp(((s.wght ?? 800) - face.wght[0]!) / (face.wght[1]! - face.wght[0]!));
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

/** The ink width of a line. A centred word ends at x + widthOf / 2, a left one at x + widthOf. */
export const widthOf = (text: string, s: Style) => { const l = layout(text, s); return l.x1 - l.x0; };
/** The size at which a line is exactly `width` pixels of ink wide, at most `max`. */
export const fit = (text: string, width: number, max = 600, s: Omit<Style, "size"> = {}) => { const l = layout(text, { ...s, size: 100 }); return Math.min(max, (100 * width) / (l.x1 - l.x0)); };
/** Boxes on the straight left stems of a set line (n m i r p h l ...), from the point where the line stands. Cut them out of the word on one plate and print them on the other: the name needs both.
 *  `at` are places in the text, `bar` the width of the stem as part of the size; without it that of the letter i. */
export const stemsOf = (text: string, s: Style, x: number, y: number, at: number[], o: { align?: "c" | "l" | "r"; bar?: number } = {}) => {
  const l = layout(text, s), x0 = startX(l, x, o.align ?? "c");
  return at.map((i) => { const g = l.glyphs.find((q) => q.i === i); if (!g) throw new Error(`stemsOf: "${text}" has no letter at ${i}`); const w = o.bar === undefined ? widthOf("ı", s) : o.bar * s.size; return { x: x0 + g.x0 + w / 2, y: y - l.xh / 2, w, h: l.xh }; });
};
