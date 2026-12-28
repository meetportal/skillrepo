import React from "react";
import { bodyOf, dotOf, full, setWord, Type, Word } from "./type";

export type Pal = { bg: string; fg: string; ac: string };
export const BUTTER = "#F6E39A", PLUM = "#2C0B1E", RASP = "#DE225D";
export const DAY: Pal = { bg: BUTTER, fg: PLUM, ac: RASP };
export const NIGHT: Pal = { bg: PLUM, fg: BUTTER, ac: RASP };
export const HOT: Pal = { bg: RASP, fg: BUTTER, ac: PLUM };

const c01 = (v: number) => Math.max(0, Math.min(1, v));
/** 0 to 1. Fast arrival, long quiet settle: what is left shrinks by a fixed share each frame. */
export const soft = (t: number, n = 14) => (t <= 0 ? 0 : t >= n ? 1 : (1 - 0.71 ** t) / (1 - 0.71 ** n));
export const glide = (t: number, n = 22) => (t <= 0 ? 0 : t >= n ? 1 : (1 - 0.8 ** t) / (1 - 0.8 ** n));
export const ease = (t: number, n: number) => { const x = c01(t / n); return x * x * x * (x * (6 * x - 15) + 10); };
export const leave = (t: number, n = 7) => c01(t / n) ** 3;
export const line = (t: number, n: number) => c01(t / n);
/** Arrival of a thing with weight: one overshoot of about five percent, no second swing. */
export const weigh = (t: number, n = 9) => { if (t <= 0) return 0; if (t < n * 0.55) return 1.05 * Math.sin((t / (n * 0.55)) * Math.PI / 2); return 1 + 0.05 * (1 - ease(t - n * 0.55, n * 0.7)); };
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export const Bg: React.FC<{ c: string }> = ({ c }) => <rect width={1080} height={1920} fill={c} />;

/** Size at which the ink of a line is `width` wide. */
export const fit = (text: string, width: number, o: Parameters<typeof setWord>[2] = {}) => { const w = setWord(text, 100, o); return (100 * width) / (w.ink.x1 - w.ink.x0); };

/** A hexagonal pencil lying along x with its point at 0,0. `len` is the painted part, `name` is printed on it and ends at the cut. */
export const Pencil: React.FC<{ h: number; len: number; name?: { word: Word; right: number; y: number; flip?: boolean }; id: string; lead?: string }> = ({ h, len, name, id, lead: leadC = PLUM }) => {
  const cone = h * 1.28, a = h / 2, s = h * 0.25;
  const cut = `M${-cone - len} ${-a}H${-cone} q${s * 0.9} ${s * 0.5} 0 ${s} q${s * 1.15} ${s} 0 ${s * 2} q${s * 0.9} ${s * 0.5} 0 ${s} H${-cone - len}Z`;
  const at = (x: number) => (a * -x) / cone;
  const lead = cone * 0.27;
  return (
    <g>
      <path d={`M${-cone} ${-a}L0 0L${-cone} ${a}Z`} fill="#E9C48B" />
      <path d={`M${-cone} ${a * 0.3}L0 0L${-cone} ${a}Z`} fill="#D3A768" />
      <path d={`M${-lead} ${-at(-lead)}L-3 -2.5Q2 0 -3 2.5L${-lead} ${at(-lead)}Q${-lead - 8} 0 ${-lead} ${-at(-lead)}Z`} fill={leadC} />
      <clipPath id={id}><path d={cut} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={-cone - len} y={-a} width={len + h} height={h} fill={RASP} />
        <rect x={-cone - len} y={-a} width={len + h} height={s} fill="#EE5580" />
        <rect x={-cone - len} y={a - s} width={len + h} height={s} fill="#AD1546" />
        {name && <g transform={name.flip ? `rotate(180 ${name.right + (name.word.ink.x1 - name.word.ink.x0) / 2} 0)` : undefined}><Type word={name.word} x={name.right} from="left" y={name.y} fill={BUTTER} /></g>}
      </g>
    </g>
  );
};

/** Pocket sharpener seen from above. The hole is on the left at 0,0. */
export const Sharpener: React.FC<{ h: number }> = ({ h }) => {
  const w = h * 1.7, a = h * 0.78;
  return (
    <g>
      <path d={`M0 ${-a}H${w}V${a}H0Q${h * 0.07} ${a * 0.55} ${h * 0.07} 0Q${h * 0.07} ${-a * 0.55} 0 ${-a}Z`} fill={PLUM} />
      {[0.12, 0.2, 0.28].map((x) => <path key={x} d={`M${w * (0.72 + x)} ${-a}V${a}`} stroke="#4A1C35" strokeWidth={5} />)}
      <path d={`M${w * 0.12} ${-a * 0.6}L${w * 0.7} ${-a * 0.24}V${a * 0.3}L${w * 0.12} ${-a * 0.02}Z`} fill="#FBF3CF" />
      <path d={`M${w * 0.12} ${-a * 0.02}L${w * 0.7} ${a * 0.3}V${a * 0.4}L${w * 0.12} ${a * 0.08}Z`} fill="#CBB46A" />
      <circle cx={w * 0.45} cy={-a * 0.12} r={h * 0.115} fill={PLUM} />
      <path d={`M${w * 0.45 - h * 0.07} ${-a * 0.12 - h * 0.04}L${w * 0.45 + h * 0.07} ${-a * 0.12 + h * 0.04}`} stroke="#CBB46A" strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};

/** One curl of wood with a painted, scalloped rim. */
export const Shaving: React.FC<{ s: number }> = ({ s }) => {
  const n = 7, a0 = -2.5, a1 = 1.15, R = s, r = s * 0.42, pt = (q: number, a: number) => `${(q * Math.cos(a)).toFixed(1)} ${(q * Math.sin(a)).toFixed(1)}`;
  let rim = `M${pt(R, a0)}`;
  for (let i = 0; i < n; i++) { const m = mix(a0, a1, (i + 0.5) / n), e = mix(a0, a1, (i + 1) / n); rim += `Q${pt(R * 1.2, m)} ${pt(R, e)}`; }
  return (
    <g>
      <path d={`${rim}L${pt(r, a1)}A${r} ${r} 0 1 0 ${pt(r, a0)}Z`} fill={RASP} />
      <path d={`M${pt(R * 0.93, a0)}A${R * 0.93} ${R * 0.93} 0 1 1 ${pt(R * 0.93, a1)}L${pt(r, a1)}A${r} ${r} 0 1 0 ${pt(r, a0)}Z`} fill="#E9C48B" />
      {[-1.9, -1.1, -0.3, 0.5].map((a) => <path key={a} d={`M${pt(r * 1.1, a)}L${pt(R * 0.86, a + 0.12)}`} stroke="#D3A768" strokeWidth={s * 0.035} />)}
    </g>
  );
};

/** Dot of an i moved by dx, dy and squashed by `sy` around its own centre. */
export const DottedLetter: React.FC<{ l: Word["letters"][number]; dy?: number; sy?: number; s?: number; fill: string; dotFill?: string }> = ({ l, dy = 0, sy = 1, s = 1, fill, dotFill }) => {
  const d = dotOf(l), cx = (d.ink.x0 + d.ink.x1) / 2, cy = (d.ink.y0 + d.ink.y1) / 2;
  return <><path d={bodyOf(l)} fill={fill} /><path d={d.d} fill={dotFill ?? fill} transform={`translate(${cx} ${cy + dy}) scale(${s} ${s * sy}) translate(${-cx} ${-cy})`} /></>;
};

/** Text set round a circle, clockwise, starting at angle `a0` (radians, 0 is right). */
export const Ring: React.FC<{ text: string; r: number; size: number; a0: number; fill: string; span?: number }> = ({ text, r, size, a0, fill, span = Math.PI * 2 }) => {
  const w = setWord(text, size, { w: 0.75, track: 60 });
  const k = span / (w.ink.x1 - w.ink.x0 + size * 0.5);
  return <g fill={fill}>{w.letters.map((l, i) => { const c = l.x + (l.ink.x0 + l.ink.x1) / 2, a = a0 + c * k; return <path key={i} d={full(l)} transform={`rotate(${(a * 180) / Math.PI + 90}) translate(${-(l.ink.x0 + l.ink.x1) / 2} ${-r})`} />; })}</g>;
};

/** "whatever" as one pen stroke, x-height 100, baseline 0. */
export const SCRIPT = "M0 -90C5 -40 10 0 35 0C60 0 68 -50 70 -95C68 -40 75 0 100 0C130 0 140 -60 138 -100C140 -80 155 -78 175 -85C215 -100 254 -190 244 -225C234 -252 212 -225 210 -170L207 0C212 -50 230 -100 255 -98C280 -96 268 -30 275 -8C280 5 300 0 315 -25C335 -60 350 -96 388 -96C352 -106 325 -70 328 -35C330 5 365 10 386 -40L393 -98C385 -50 385 0 405 0C425 0 435 -20 445 -45C460 -90 475 -150 481 -196C470 -120 462 -50 468 -20C474 8 500 0 515 -25C545 -35 585 -60 580 -85C574 -110 540 -95 538 -50C536 5 575 8 610 -25C625 -50 630 -100 642 -95C655 -90 650 0 668 0C690 0 710 -60 708 -100C710 -82 725 -75 745 -72C765 -68 794 -66 792 -86C788 -108 752 -98 750 -50C748 5 790 8 825 -25C840 -55 848 -100 855 -114C862 -95 885 -98 898 -92C885 -60 880 0 905 0C925 0 940 -15 958 -38";
export const CROSS = "M438 -128L528 -138";
