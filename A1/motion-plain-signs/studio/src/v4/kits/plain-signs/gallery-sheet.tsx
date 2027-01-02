import type { FC } from "react";
import { useCurrentFrame } from "remotion";
import { haloAt, morph, pathOf, SIGNS, sign, type Sign } from ".";
import { line } from "./type";
const Y = "#F2C230", K = "#15130E", names = Object.keys(SIGNS);
const Say: FC<{ t: string; x: number; y: number; s?: number }> = ({ t, x, y, s = 20 }) => <g transform={`translate(${x} ${y}) scale(${s / 1000})`} fill={K}>{line(t, { font: "atkinson", wght: 600, track: 0 }).map((w, i) => <path key={i} d={w.d} transform={`translate(${w.x * 1000} 0)`} />)}</g>;
const col = { ink: K, ground: Y, paper: "#FFFFFF", accent: "#E8502A" };
const One: FC<{ s: Sign; x: number; y: number; z: number }> = ({ s, x, y, z }) => <g transform={`translate(${x} ${y}) scale(${z / 32})`}>{Object.entries(s).map(([k, q]) => <path key={k} d={pathOf(q.p, q.hole)} fill={col[q.ink ?? "ink"]} />)}</g>;
/** Every change worth showing: from, to. */
export const CHANGES: [string, string][] = [["arrow", "arrow:left"], ["arrow:down", "letter"], ["letter", "mark"], ["block", "posts"], ["posts", "stairs"], ["letter", "letter:open"], ["folder", "folder:open"], ["clock", "clock:late"], ["sun", "sun:set"], ["house", "letter"], ["bridge", "bridge:out"], ["wait", "go"], ["train", "case"], ["bin", "bin:open"], ["scales", "scales:left"], ["disc", "ring"], ["umbrella", "umbrella:shut"], ["case", "window"]];
/** Frames 0, 1, 2: the signs, 30 a page. From frame 10: the changes in seven steps, 9 a page. */
export const Gallery: FC = () => {
  const f = useCurrentFrame();
  if (f < 10) return <svg viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill={Y} />{names.slice(f * 30, f * 30 + 30).map((n, i) => <g key={n}><One s={sign(n)} x={118 + (i % 5) * 211} y={150 + Math.floor(i / 5) * 312} z={196} /><Say t={n} x={32 + (i % 5) * 211} y={285 + Math.floor(i / 5) * 312} s={25} /></g>)}</svg>;
  return <svg viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill={Y} />{CHANGES.slice((f - 10) * 9, (f - 9) * 9).map(([a, b], i) => <g key={i}>{[0, 0.2, 0.4, 0.5, 0.6, 0.8, 1].map((t, j) => <g key={j} transform={`translate(${86 + j * 151} ${110 + i * 212}) scale(${138 / 32})`}>{morph(sign(a), sign(b)).map((q) => <path key={q.key} d={pathOf(q.at(t), q.hole?.(t))} stroke={q.ink === "ground" ? undefined : Y} strokeWidth={2 * haloAt(t)} paintOrder="stroke" fill={col[q.ink ?? "ink"]} />)}</g>)}<Say t={`${a} > ${b}`} x={24} y={202 + i * 212} /></g>)}</svg>;
};
