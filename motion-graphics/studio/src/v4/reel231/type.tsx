import React from "react";
import data from "./glyphs.json";

export type Face = "sans" | "serif";
type G = { c: string[]; l: number[][]; h: number[][]; a: number[] };
const D = data as unknown as Record<Face, { space: number[]; k: Record<string, number[]>; g: Record<string, G> }>;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Hand kerning on top of the font's own, in thousandths of an em. */
const EXTRA: Record<Face, Record<string, number>> = { sans: { rr: 6, ri: 8, rt: 4, rm: 6, ra: -4, li: 8, il: 8, dl: 6, "a.": -22, ".c": -22 }, serif: {} };

export type Ink = { x0: number; y0: number; x1: number; y1: number };
export type Letter = { ch: string; x: number; a: number; parts: { d: string; ink: Ink }[]; ink: Ink };
export type Word = { letters: Letter[]; ink: Ink; size: number };

const box = (list: Ink[]): Ink => ({ x0: Math.min(...list.map((i) => i.x0)), y0: Math.min(...list.map((i) => i.y0)), x1: Math.max(...list.map((i) => i.x1)), y1: Math.max(...list.map((i) => i.y1)) });

/** Outlines of a line of type. `w` runs from 0 (lightest) to 1 (heaviest). Every letter sits at its own origin; `x` is where it goes. */
export const setWord = (text: string, size: number, o: { face?: Face; w?: number; track?: number } = {}): Word => {
  const face = o.face ?? "sans";
  const w = o.w ?? (face === "sans" ? 0.93 : 0.45);
  const track = (o.track ?? (face === "sans" ? -34 : -12)) * size / 1000;
  const f = D[face], k = size / 1000;
  let x = 0;
  const letters: Letter[] = [];
  [...text].forEach((ch, i) => {
    if (i) {
      const p = text[i - 1] + ch, kn = f.k[p];
      x += ((kn ? mix(kn[0]!, kn[1]!, w) : 0) + (EXTRA[face][p] ?? 0)) * k + track;
    }
    if (ch === " ") { x += mix(f.space[0]!, f.space[1]!, w) * k; return; }
    const g = f.g[ch];
    if (!g) throw new Error("no glyph " + ch);
    const parts = g.c.map((cmd, c) => {
      const n = g.l[c]!.map((v, j) => mix(v, g.h[c]![j]!, w) * k);
      let d = "", j = 0;
      for (const q of cmd) { const m = q === "C" ? 6 : q === "Q" ? 4 : 2; d += q + n.slice(j, j + m).map((v) => v.toFixed(2)).join(" "); j += m; }
      const xs = n.filter((_, z) => z % 2 === 0), ys = n.filter((_, z) => z % 2 === 1);
      return { d: d + "Z", ink: { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) } };
    });
    letters.push({ ch, x, a: mix(g.a[0]!, g.a[1]!, w) * k, parts, ink: box(parts.map((p) => p.ink)) });
    x += mix(g.a[0]!, g.a[1]!, w) * k;
  });
  return { letters, size, ink: box(letters.map((l) => ({ ...l.ink, x0: l.ink.x0 + l.x, x1: l.ink.x1 + l.x }))) };
};

export const full = (l: Letter) => l.parts.map((p) => p.d).join("");
/** The dot of an i or j is the part that ends highest. */
export const dotOf = (l: Letter) => l.parts.reduce((a, b) => (b.ink.y1 < a.ink.y1 ? b : a));
export const bodyOf = (l: Letter) => l.parts.filter((p) => p !== dotOf(l)).map((p) => p.d).join("");
export const mid = (w: Word) => (w.ink.x0 + w.ink.x1) / 2;

/** A line of type, centred on its ink at `x` (or starting there), baseline at `y`. `each` moves single letters. */
export const Type: React.FC<{ word: Word; x?: number; y: number; from?: "centre" | "left" | "right"; fill: string; each?: (i: number, l: Letter) => { x?: number; y?: number; o?: number; r?: number; s?: number; hide?: boolean } }> = ({ word, x = 540, y, from = "centre", fill, each }) => {
  const x0 = x - (from === "centre" ? mid(word) : from === "left" ? word.ink.x0 : word.ink.x1);
  return (
    <g fill={fill}>
      {word.letters.map((l, i) => {
        const e = each?.(i, l) ?? {};
        if (e.hide || e.o === 0) return null;
        const cx = (l.ink.x0 + l.ink.x1) / 2;
        return <path key={i} d={full(l)} opacity={e.o ?? 1} transform={`translate(${x0 + l.x + (e.x ?? 0)} ${y + (e.y ?? 0)}) translate(${cx} 0) rotate(${e.r ?? 0}) scale(${e.s ?? 1}) translate(${-cx} 0)`} />;
      })}
    </g>
  );
};
