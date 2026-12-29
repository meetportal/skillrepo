import { FC } from "react";
import { clamp, leave, lin, mix, soft } from "./ease";
import hanken from "./hanken.json";
import hankenItalic from "./hanken-italic.json";
import instrument from "./instrument.json";
import instrumentItalic from "./instrument-italic.json";

type Glyph = { o: string; p: number[][]; a: number[] };
type Face = { upm: number; cap: number; xh: number; wght: number[]; wdth: number[] | null; space: number[]; glyphs: Record<string, Glyph>; kern: Record<string, number[]> };
const FACES = { instrument: [instrument, instrumentItalic], hanken: [hanken, hankenItalic] } as unknown as Record<string, [Face, Face]>;
/** Another typeface from tools/type_outlines.py under a name of its own: `addFace("figtree", json)`. Without an italic file the upright is used. */
export const addFace = (name: string, upright: unknown, italic: unknown = upright) => {
  FACES[name] = [upright as Face, italic as Face];
};

export type Style = {
  size: number;
  /** instrument 400 to 700, hanken 300 to 800 */
  wght?: number;
  /** instrument only, 75 to 100 */
  wdth?: number;
  italic?: boolean;
  /** in em; -0.02 for quiet lines, -0.035 to -0.045 for key words */
  track?: number;
  /** instrument, hanken, or a name given to `addFace` */
  font?: string;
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
  const family = FACES[s.font ?? "instrument"];
  if (!family) throw new Error(`no typeface called "${s.font}"; load it with addFace`);
  const face = family[s.italic ? 1 : 0];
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

export type Bend = (x: number) => { y: number; a: number };
export type LetterMove = { dx?: number; dy?: number; rot?: number; s?: number; o?: number };
export type TypeProps = Style & {
  f: number;
  text: string;
  x: number;
  y: number;
  align?: "c" | "l" | "r";
  fill: string;
  /** letter: one after the other. word: whole words rise. at may be a list, one frame per word, taken from the voice. */
  in?: { at: number | number[]; kind?: "letter" | "word" | "none"; step?: number; rise?: number };
  out?: { at: number; kind?: "fade" | "up" | "cut"; len?: number };
  /** text that takes up room but is not drawn, by index in the string; for a letter or stop played by something else */
  hide?: number[];
  /** the baseline as a function of x, for a curve or a line the word stands on */
  bend?: Bend;
  letter?: (i: number, ch: string) => LetterMove;
  /** set the text as if it ended in a full stop that is drawn elsewhere */
  ghostStop?: boolean;
};

export const Type: FC<TypeProps> = (p) => {
  const { f, text, x, y, fill } = p;
  const full = p.ghostStop ? text + "." : text;
  const l = layout(full, p);
  const left = startX(l, x, p.align ?? "c");
  const word = (i: number) => (text.slice(0, i).match(/ /g) ?? []).length;
  const outT = p.out ? (p.out.kind === "cut" ? (f >= p.out.at ? 1 : 0) : leave(f, p.out.at, p.out.len ?? 7)) : 0;
  if (outT >= 1) return null;
  const kind = p.in?.kind ?? "word";
  return (
    <g transform={`translate(${left} ${y - (p.out?.kind === "up" ? outT * p.size * 0.5 : 0)})`} fill={fill} opacity={1 - outT}>
      {l.glyphs.map((g) => {
        if (g.i >= text.length || p.hide?.includes(g.i)) return null;
        let o = 1, dy = 0;
        if (p.in && kind !== "none") {
          const w = word(g.i);
          const base = Array.isArray(p.in.at) ? p.in.at[Math.min(w, p.in.at.length - 1)]! : p.in.at + (kind === "word" ? w * (p.in.step ?? 3) : 0);
          const at = kind === "letter" ? base + g.i * (p.in.step ?? 1.5) : base;
          if (f < at) return null;
          o = lin(f, at - 1, at + 4);
          dy = (1 - soft(f, at, 12)) * (p.in.rise ?? 0.32) * p.size;
        }
        const m = p.letter?.(g.i, g.ch) ?? {};
        const cx = (g.x0 + g.x1) / 2;
        const b = p.bend?.(left + cx - x);
        const rot = (b?.a ?? 0) + (m.rot ?? 0);
        return (
          <path
            key={g.i}
            d={g.d}
            opacity={o * (m.o ?? 1)}
            transform={`translate(${cx + (m.dx ?? 0)} ${dy + (b?.y ?? 0) + (m.dy ?? 0)}) rotate(${rot}) scale(${m.s ?? 1}) translate(${g.x - cx} 0)`}
          />
        );
      })}
    </g>
  );
};

/** A smile: the baseline hangs down by `sag` in the middle and climbs at the ends of a word `width` wide. */
export const smile = (sag: number, width: number): Bend => (dx) => {
  const t = clamp(dx / (width / 2), -1.2, 1.2);
  return { y: sag * (1 - t * t), a: (Math.atan((-2 * sag * t) / (width / 2)) * 180) / Math.PI };
};
export const between = mix;
