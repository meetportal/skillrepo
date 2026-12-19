import React, { useId } from "react";
import { useCurrentFrame } from "remotion";

type Curve = (p: number) => number;

export const bezier = (x1: number, y1: number, x2: number, y2: number): Curve => {
  const at = (t: number, a: number, b: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (p) => {
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (at(mid, x1, x2) < p) lo = mid;
      else hi = mid;
    }
    return at((lo + hi) / 2, y1, y2);
  };
};

const power = (k: number): [Curve, Curve, Curve] => [
  (p) => p ** k,
  (p) => 1 - (1 - p) ** k,
  (p) => (p < 0.5 ? 2 ** (k - 1) * p ** k : 1 - (-2 * p + 2) ** k / 2),
];
const [quadIn, quadOut, quadInOut] = power(2);
const [cubicIn, cubicOut, cubicInOut] = power(3);
const [quartIn, quartOut, quartInOut] = power(4);
const [quintIn, quintOut, quintInOut] = power(5);

export const EASES = {
  linear: (p: number) => p,
  quadIn, quadOut, quadInOut,
  cubicIn, cubicOut, cubicInOut,
  quartIn, quartOut, quartInOut,
  quintIn, quintOut, quintInOut,
  sineIn: (p: number) => 1 - Math.cos((p * Math.PI) / 2),
  sineOut: (p: number) => Math.sin((p * Math.PI) / 2),
  sineInOut: (p: number) => (1 - Math.cos(Math.PI * p)) / 2,
  expoIn: (p: number) => (p <= 0 ? 0 : 2 ** (10 * p - 10)),
  expoOut: (p: number) => (p >= 1 ? 1 : 1 - 2 ** (-10 * p)),
  expoInOut: (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : p < 0.5 ? 2 ** (20 * p - 10) / 2 : (2 - 2 ** (-20 * p + 10)) / 2),
  circIn: (p: number) => 1 - Math.sqrt(Math.max(0, 1 - p * p)),
  circOut: (p: number) => Math.sqrt(Math.max(0, 1 - (p - 1) ** 2)),
  backOut: (p: number) => 1 + 2.70158 * (p - 1) ** 3 + 1.70158 * (p - 1) ** 2,
  ease: bezier(0.25, 0.1, 0.25, 1),
  easeInOut: bezier(0.42, 0, 0.58, 1),
  easyEase: bezier(1 / 3, 0, 2 / 3, 1),
  emphasized: bezier(0.05, 0.7, 0.1, 1),
  standard: bezier(0.2, 0, 0, 1),
} satisfies Record<string, Curve>;

export type EaseName = keyof typeof EASES;
type CurveLike = EaseName | Curve | [number, number, number, number];

const curveOf = (c: CurveLike): Curve => (typeof c === "function" ? c : Array.isArray(c) ? bezier(...c) : EASES[c]);

export const ramp = (f: number, a: number, b: number, from: number, to: number, curve: CurveLike = "cubicInOut") => {
  const p = b === a ? (f >= b ? 1 : 0) : Math.min(1, Math.max(0, (f - a) / (b - a)));
  return from + (to - from) * curveOf(curve)(p);
};

export const keys = (f: number, list: Array<[number, number, CurveLike?]>) => {
  const first = list[0];
  const last = list[list.length - 1];
  if (!first || !last) return 0;
  if (f <= first[0]) return first[1];
  for (let i = 0; i < list.length - 1; i++) {
    const cur = list[i];
    const next = list[i + 1];
    if (cur && next && f <= next[0]) return ramp(f, cur[0], next[0], cur[1], next[1], cur[2] ?? "linear");
  }
  return last[1];
};

export const springProgress = (t: number, zeta: number, w: number) => {
  if (t <= 0) return 0;
  if (zeta >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const wd = w * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
};

export const settle = (f: number, a: number, from: number, to: number, { zeta = 0.5, w = 0.3 } = {}) =>
  from + (to - from) * springProgress(f - a, zeta, w);

export const track = (points: Array<[number, number]>) => {
  const pts = [...points].sort((p, q) => p[0] - q[0]);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const n = pts.length;
  const d = xs.slice(0, -1).map((x, i) => ((ys[i + 1] ?? 0) - (ys[i] ?? 0)) / ((xs[i + 1] ?? x + 1) - x));
  const m = ys.map((_, i) => {
    if (i === 0) return d[0] ?? 0;
    if (i === n - 1) return d[n - 2] ?? 0;
    const l = d[i - 1] ?? 0;
    const r = d[i] ?? 0;
    return l * r <= 0 ? 0 : (2 * l * r) / (l + r);
  });
  return (x: number) => {
    if (n === 0) return 0;
    if (x <= (xs[0] ?? 0)) return ys[0] ?? 0;
    if (x >= (xs[n - 1] ?? 0)) return ys[n - 1] ?? 0;
    let i = 0;
    while (i < n - 2 && x > (xs[i + 1] ?? 0)) i++;
    const x0 = xs[i] ?? 0;
    const h = (xs[i + 1] ?? x0 + 1) - x0;
    const t = (x - x0) / h;
    const y0 = ys[i] ?? 0;
    const y1 = ys[i + 1] ?? 0;
    return (2 * t ** 3 - 3 * t ** 2 + 1) * y0 + (t ** 3 - 2 * t ** 2 + t) * h * (m[i] ?? 0) + (-2 * t ** 3 + 3 * t ** 2) * y1 + (t ** 3 - t ** 2) * h * (m[i + 1] ?? 0);
  };
};

export const Span: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  return f >= from && f <= to ? <>{children}</> : null;
};

export const speed = (fn: (f: number) => number, f: number) => fn(f + 0.5) - fn(f - 0.5);

export const speedBlur = (pxPerFrame: number, max = 12) => {
  const v = Math.abs(pxPerFrame);
  return v < 2 ? 0 : Math.min(max, 0.17 * v);
};

export const DirBlur: React.FC<{ x?: number; y?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x = 0, y = 0, style, children }) => {
  const id = `dirblur${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const box: React.CSSProperties = { position: "absolute", inset: 0, ...style };
  if (x < 0.05 && y < 0.05) return <div style={box}>{children}</div>;
  return (
    <>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${x} ${y}`} />
        </filter>
      </svg>
      <div style={{ ...box, filter: `url(#${id})` }}>{children}</div>
    </>
  );
};

export const Todo: React.FC<{ scene: number; from: number; to: number; background: string }> = ({ scene, from, to, background }) => {
  const f = useCurrentFrame();
  const dark = parseInt(background.slice(1, 3), 16) + parseInt(background.slice(3, 5), 16) + parseInt(background.slice(5, 7), 16) < 384;
  return (
    <div style={{ position: "absolute", inset: 0, background }}>
      <div style={{ position: "absolute", left: 60, right: 60, top: 900, textAlign: "center", whiteSpace: "pre", fontFamily: "Poppins", fontWeight: 700, fontSize: 48, color: dark ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.35)" }}>
        {`SCENE ${scene}  F${from}-F${to}\nnot built yet  F${f}`}
      </div>
    </div>
  );
};
