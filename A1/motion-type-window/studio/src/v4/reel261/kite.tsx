import React from "react";

type P = [number, number];
export const YELLOW = "#FFD02E", SHADE = "#F6BC14", LINE = "#FFF8E4";

/** A patang: a square on its corner, one half in shade, a small tail. s = half its width. `plain` 1 = only its yellow. */
export const Kite: React.FC<{ x: number; y: number; s: number; rot?: number; plain?: number; tail?: number }> = ({ x, y, s, rot = 0, plain = 0, tail = 1 }) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
  {tail > 0 && <path d={`M0 .9L${0.3 * tail} ${1 + 0.36 * tail}L${-0.3 * tail} ${1 + 0.36 * tail}Z`} fill={SHADE} />}
  <path d="M0 -1L1 0L0 1L-1 0Z" fill={YELLOW} />
  {plain < 1 && <path d="M0 -1L1 0L0 1Z" fill={SHADE} opacity={1 - plain} />}
</g>;

/** The string: a line from hand to kite that hangs through by `sag` px. */
export const Dor: React.FC<{ a: P; b: P; sag?: number; w?: number; color?: string; cap?: "round" | "butt" }> = ({ a, b, sag = 0, w = 9, color = LINE, cap = "round" }) => <path d={`M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2 + sag * 0.3} ${(a[1] + b[1]) / 2 + sag} ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap={cap} />;
