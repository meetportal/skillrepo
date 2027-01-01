import { clamp } from "./ease";
import anybody from "./anybody.json";
import mona from "./mona.json";
import rubik from "./rubik.json";

type Glyph = { o: string; p: number[][]; a: number[] };
type Face = { upm: number; cap: number; xh: number; wght: number[]; wdth: number[] | null; space: number[]; glyphs: Record<string, Glyph>; kern: Record<string, number[]> };
const FACES = Object.fromEntries(Object.entries({ mona, anybody, rubik }).map(([k, v]) => [k, [v, v]])) as unknown as Record<string, [Face, Face]>;
/** Add a face made by tools/type_outlines.py under a name of its own. Other kits bring their typefaces this way. */
export const addFace = (name: string, upright: unknown, italic: unknown = upright) => { FACES[name] = [upright as Face, italic as Face]; };

export type Style = {
  size: number;
  /** 600 to 900 (mona, anybody), 500 to 900 (rubik); windows want 900 */
  wght?: number;
  /** mona 75 to 125, anybody 50 to 150, rubik has none */
  wdth?: number;
  italic?: boolean;
  /** in em; -0.02 for quiet lines, -0.035 to -0.045 for key words */
  track?: number;
  font?: "mona" | "anybody" | "rubik" | (string & {});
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
  const wt = clamp(((s.wght ?? 900) - face.wght[0]!) / (face.wght[1]! - face.wght[0]!));
  const wd = face.wdth ? clamp(((s.wdth ?? 100) - face.wdth[0]!) / (face.wdth[1]! - face.wdth[0]!)) : 0;
  const k = face.wdth ? [(1 - wd) * (1 - wt), (1 - wd) * wt, wd * (1 - wt), wd * wt] : [1 - wt, wt];
  const at = (v: number[]) => v.reduce((sum, n, i) => sum + n * k[i]!, 0);
  const u = s.size / face.upm;
  const glyphs: Placed[] = [];
  let x = 0;
  [...text].forEach((ch, i, all) => {
    const next = all[i + 1] ?? "";
    const gap = (s.track ?? -0.01) * s.size + (s.pairs?.[ch + next] ?? 0) * s.size;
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


/** The range of the width axis of a face, or null. */
export const widths = (font = "mona") => FACES[font]?.[0].wdth ?? null;

/** Size and letter width that make the ink of a line exactly w wide with capitals h high. Give one of the two and the other follows. `short` is what is left over in px when the face cannot reach w (its axis ends): change h. */
export const fill = (text: string, o: { w?: number; h?: number } & Omit<Style, "size">): { style: Style; line: Line; short: number } => {
  const face = FACES[o.font ?? "mona"]?.[0];
  if (!face) throw new Error(`no typeface called "${o.font}"; there are ${Object.keys(FACES).join(", ")}, more with addFace`);
  const { w, h, ...rest } = o;
  const make = (size: number, wdth?: number) => { const style = { ...rest, size, ...(wdth === undefined ? {} : { wdth }) }; const line = layout(text, style); return { style, line, ink: line.x1 - line.x0 }; };
  if (!h) {
    if (!w) throw new Error(`"${text}" needs w (ink width), h (cap height) or both`);
    const one = make(100, rest.wdth);
    const m = make((100 * w) / one.ink, rest.wdth);
    return { ...m, short: 0 };
  }
  const size = (h * face.upm) / face.cap;
  if (!w) return { ...make(size, rest.wdth), short: 0 };
  if (!face.wdth || rest.wdth !== undefined) { const m = make(size, rest.wdth); return { ...m, short: w - m.ink }; }
  let [lo, hi] = face.wdth as [number, number];
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (make(size, mid).ink < w) lo = mid; else hi = mid; }
  const m = make(size, Math.round(((lo + hi) / 2) * 100) / 100);
  return { ...m, short: Math.abs(w - m.ink) < 1 ? 0 : w - m.ink };
};
