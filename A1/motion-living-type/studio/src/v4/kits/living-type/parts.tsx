import { FC } from "react";
import { getLength } from "@remotion/paths";
import { clamp, soft } from "../gradient-flow/ease";

/** Letters from plain parts, all with one stroke and round ends. Unit: x-height 1, baseline 0, up is negative. `w` is the width between the outer stroke centres. */
type Part = { d: string; dot?: boolean };
const K = 0.5523;
const bowl = (r = 0.5): Part[] => [
  { d: `M0 ${-r} C0 ${-r + r * K} ${r - r * K} 0 ${r} 0 C${r + r * K} 0 ${2 * r} ${-r + r * K} ${2 * r} ${-r}` },
  { d: `M${2 * r} ${-r} C${2 * r} ${-r - r * K} ${r + r * K} ${-2 * r} ${r} ${-2 * r} C${r - r * K} ${-2 * r} 0 ${-r - r * K} 0 ${-r}` },
];
const bar = (x: number, y0: number, y1: number): Part => ({ d: `M${x} ${y0} L${x} ${y1}` });
const arch = (x: number, w = 0.82, up = 1): Part => ({ d: `M${x} ${-up + w / 2} C${x} ${-up + (w / 2) * (1 - K)} ${x + (w / 2) * (1 - K)} ${-up} ${x + w / 2} ${-up} C${x + (w / 2) * (1 + K)} ${-up} ${x + w} ${-up + (w / 2) * (1 - K)} ${x + w} ${-up + w / 2} L${x + w} 0` });
export const PARTS: Record<string, { w: number; parts: Part[]; round: [boolean, boolean] }> = {
  a: { w: 1, parts: [...bowl(), bar(1, -1, 0)], round: [true, false] },
  b: { w: 1, parts: [bar(0, -1.55, 0), ...bowl()], round: [false, true] },
  c: { w: 0.86, parts: [{ d: `M0 -0.5 C0 ${-0.5 + 0.5 * K} ${0.5 - 0.5 * K} 0 0.5 0 C0.64 0 0.77 -0.055 0.86 -0.15` }, { d: `M0.86 -0.85 C0.77 -0.945 0.64 -1 0.5 -1 C${0.5 - 0.5 * K} -1 0 ${-0.5 - 0.5 * K} 0 -0.5` }], round: [true, true] },
  d: { w: 1, parts: [...bowl(), bar(1, -1.55, 0)], round: [true, false] },
  e: { w: 1, parts: [{ d: "M0 -0.5 L1 -0.5" }, bowl()[1]!, { d: `M0 -0.5 C0 ${-0.5 + 0.5 * K} ${0.5 - 0.5 * K} 0 0.5 0 C0.68 0 0.82 -0.07 0.91 -0.2` }], round: [true, true] },
  h: { w: 0.82, parts: [bar(0, -1.55, 0), arch(0)], round: [false, false] },
  i: { w: 0, parts: [bar(0, -1, 0), { d: "M0 -1.46 L0 -1.459", dot: true }], round: [false, false] },
  l: { w: 0, parts: [bar(0, -1.55, 0)], round: [false, false] },
  m: { w: 1.36, parts: [bar(0, -1, 0), arch(0, 0.68), arch(0.68, 0.68)], round: [false, false] },
  n: { w: 0.82, parts: [bar(0, -1, 0), arch(0)], round: [false, false] },
  o: { w: 1, parts: bowl(), round: [true, true] },
  p: { w: 1, parts: [bar(0, -1, 0.52), ...bowl()], round: [false, true] },
  q: { w: 1, parts: [...bowl(), bar(1, -1, 0.52)], round: [true, false] },
  r: { w: 0.5, parts: [bar(0, -1, 0), { d: "M0 -0.55 C0 -0.82 0.18 -1 0.5 -1" }], round: [false, false] },
  t: { w: 0.56, parts: [bar(0.2, -1.4, 0), { d: "M-0.08 -1 L0.56 -1" }], round: [false, false] },
  u: { w: 0.82, parts: [{ d: `M0 -1 L0 -0.41 C0 ${-0.41 * (1 - K)} ${0.41 * (1 - K)} 0 0.41 0 C${0.41 * (1 + K)} 0 0.82 ${-0.41 * (1 - K)} 0.82 -0.41` }, bar(0.82, -1, 0)], round: [false, false] },
  ".": { w: 0, parts: [{ d: "M0 0 L0 0.001", dot: true }], round: [false, false] },
};
export type PartKey = { letter: number; part: number; ch: string; dot?: boolean };
/** Where each letter of a part word stands: x of its left stroke centre, for a word starting at 0, in px. */
export const partRow = (text: string, size: number, stroke: number, track = 0) => {
  let x = 0;
  const out = [...text].map((ch, i, all) => {
    const g = PARTS[ch];
    if (!g) throw new Error(`no parts for "${ch}"; there are ${Object.keys(PARTS).join(" ")}`);
    const at = x, n = PARTS[all[i + 1] ?? ""];
    if (n) x += g.w * size + stroke + size * (0.3 - (g.round[1] ? 0.07 : 0) - (n.round[0] ? 0.07 : 0) + track);
    return { ch, i, x: at };
  });
  const last = out[out.length - 1]!;
  return { letters: out, width: last.x + PARTS[last.ch]!.w * size };
};
/** A word built from bars, bowls and dots. `size` is the x-height in px. `move` says for each part how far it is drawn (grow 0 to 1) and where it still is (dx, dy, rot). */
export const PartWord: FC<{ text: string; x: number; y: number; size: number; stroke: number; color: string; track?: number; align?: "c" | "l"; move?: (k: PartKey) => { grow?: number; dx?: number; dy?: number; rot?: number; color?: string } }> = ({ text, x, y, size, stroke, color, track, align = "c", move }) => {
  const r = partRow(text, size, stroke, track), left = align === "c" ? x - r.width / 2 : x + stroke / 2;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {r.letters.flatMap(({ ch, i, x: lx }) => PARTS[ch]!.parts.map((p, n) => {
        const m = move?.({ letter: i, part: n, ch, dot: p.dot }) ?? {}, grow = m.grow ?? 1;
        if (grow <= 0.001) return null;
        const len = getLength(p.d), cx = (PARTS[ch]!.w * size) / 2;
        return (
          <g key={`${i}-${n}`} transform={`translate(${left + lx + (m.dx ?? 0)} ${y - stroke / 2 + (m.dy ?? 0)}) rotate(${m.rot ?? 0} ${cx} ${-size / 2}) scale(${size})`}>
            <path d={p.d} stroke={m.color ?? color} strokeWidth={(stroke / size) * (p.dot ? 1.12 * Math.min(1, grow) : 1)} strokeDasharray={p.dot || grow >= 1 ? undefined : `${clamp(grow) * len} ${len * 2}`} />
          </g>
        );
      }))}
    </g>
  );
};
/** Parts grow one after the other: at, then `step` frames between parts and `gap` between letters. */
export const growIn = (f: number, at: number, step = 4, gap = 3, len = 12) => (k: PartKey) => ({ grow: soft(f, at + k.letter * gap + k.part * step, len) });
