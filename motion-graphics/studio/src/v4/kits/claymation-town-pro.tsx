import React, { useId } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { chunkWords, FONT, type Word } from "./premium";

export const TEX = "claymation-town";
export const dof = (b: 2 | 4 | 7 | 11) => `url(#cl-dof${b})`;
export type Pt = [number, number];
const TAU = Math.PI * 2;

export const on2 = (f: number) => f - (((f % 2) + 2) % 2);
export const drawingOf = (f: number) => Math.floor(on2(f) / 2);

export const CLAY = {
  cream: "#F2E4C6",
  flap: "#E3CB9E",
  seam: "#D8BD8C",
  ink: "#3A2A22",
  white: "#F8F1E4",
  pupil: "#2C211C",
  cheek: "#E98F84",
  mouth: "#7B2F2B",
  tongue: "#E57C72",
  terracotta: "#C9573F",
  brick: "#BE5640",
  brickDark: "#93402F",
  stone: "#D9C7A4",
  mustard: "#E3A63A",
  teal: "#2F8F83",
  tealDark: "#24706A",
  plum: "#6E3F63",
  moss: "#7D9B4B",
  leaf: "#5F8A3E",
  pink: "#E79A8C",
  sky: "#9CC9E2",
  skyLow: "#F0DDB8",
  felt: "#6F8D55",
  feltFar: "#5F7B4A",
  road: "#DCBC8A",
  grey: "#B7B1A6",
  steel: "#8FA6B2",
  red: "#C9402F",
  blue: "#2F4FD6",
  wood: "#9A6A43",
  rim: "#BFE0FA",
  glass: "#F7D88E",
};

const parse = (hex: string) => {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)] as const;
};
export const mix = (a: string, b: string, t: number) => {
  const x = parse(a);
  const y = parse(b);
  const c = (i: 0 | 1 | 2) => Math.round(x[i] + (y[i] - x[i]) * t).toString(16).padStart(2, "0");
  return `#${c(0)}${c(1)}${c(2)}`;
};
export const lighten = (c: string, t: number) => mix(c, "#FFF7E8", t);
export const darken = (c: string, t: number) => mix(c, "#1E130C", t);

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const ramp = (f: number, a: number, b: number, ease = easeOut) => ease((on2(f) - a) / Math.max(1, b - a));
export const keyed = (f: number, pts: [number, number][], ease = easeInOut) => {
  const t = on2(f);
  if (!pts.length) return 0;
  if (t <= pts[0]![0]) return pts[0]![1];
  for (let i = 1; i < pts.length; i++) {
    const [a, va] = pts[i - 1]!;
    const [b, vb] = pts[i]!;
    if (t <= b) return va + (vb - va) * ease((t - a) / Math.max(1, b - a));
  }
  return pts[pts.length - 1]![1];
};

export const pop = (f: number, at: number, dur = 10) => {
  const t = on2(f) - at;
  if (t < 0) return 0;
  if (t >= dur + 4) return 1;
  return keyed(at + t, [[at, 0], [at + dur * 0.55, 1.18], [at + dur, 0.93], [at + dur + 4, 1]], easeOut);
};

export const squashT = (s: number) => {
  if (s < 0.6) return `scale(${s.toFixed(3)})`;
  return `scale(${(1 / Math.sqrt(s)).toFixed(3)},${s.toFixed(3)})`;
};

export const hopY = (f: number, at: number, dur = 14, h = 120) => {
  const t = on2(f) - at;
  if (t < 0 || t > dur) return { y: 0, s: 1 };
  const antic = 4;
  if (t < antic) return { y: 0, s: 1 - 0.18 * Math.sin((t / antic) * Math.PI * 0.5) };
  const air = dur - antic - 4;
  if (t < antic + air) {
    const u = (t - antic) / air;
    return { y: -h * 4 * u * (1 - u), s: 1 + 0.14 * Math.sin(u * Math.PI) };
  }
  const v = (t - antic - air) / 4;
  return { y: 0, s: 0.78 + 0.22 * v };
};

export const jit = (seed: number, d: number, amp = 1) => ({
  x: (random(`jx${seed}-${d}`) - 0.5) * 1.8 * amp,
  y: (random(`jy${seed}-${d}`) - 0.5) * 1.4 * amp,
  r: (random(`jr${seed}-${d}`) - 0.5) * 0.5 * amp,
});

export const superellipse = (w: number, h: number, n = 4, N = 56, cx = 0, cy = 0): Pt[] =>
  Array.from({ length: N }, (_, i) => {
    const a = (i / N) * TAU;
    const c = Math.cos(a);
    const s = Math.sin(a);
    return [cx + (w / 2) * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), cy + (h / 2) * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)] as Pt;
  });

export const ellipse = (rx: number, ry: number, N = 40, cx = 0, cy = 0): Pt[] => Array.from({ length: N }, (_, i) => [cx + rx * Math.cos((i / N) * TAU), cy + ry * Math.sin((i / N) * TAU)] as Pt);

export const chaikin = (poly: Pt[], iters = 3): Pt[] => {
  let p = poly;
  for (let k = 0; k < iters; k++) {
    const q: Pt[] = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i]!;
      const b = p[(i + 1) % p.length]!;
      q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    p = q;
  }
  return p;
};

export const quad = (a: Pt, c: Pt, b: Pt, n = 16): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]] as Pt;
  });

export const sausage = (line: Pt[], r: number | ((t: number) => number), cap = 8): Pt[] => {
  const n = line.length;
  const rad = (i: number) => (typeof r === "number" ? r : r(i / Math.max(1, n - 1)));
  const norm = (i: number): Pt => {
    const a = line[Math.max(0, i - 1)]!;
    const b = line[Math.min(n - 1, i + 1)]!;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  };
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const p = line[i]!;
    const m = norm(i);
    const rr = rad(i);
    left.push([p[0] + m[0] * rr, p[1] + m[1] * rr]);
    right.push([p[0] - m[0] * rr, p[1] - m[1] * rr]);
  }
  const capPts = (i: number, dir: 1 | -1): Pt[] => {
    const p = line[i]!;
    const m = norm(i);
    const rr = rad(i);
    const base = Math.atan2(m[1], m[0]);
    return Array.from({ length: cap - 1 }, (_, k) => {
      const a = base - dir * (((k + 1) / cap) * Math.PI);
      return [p[0] + Math.cos(a) * rr, p[1] + Math.sin(a) * rr] as Pt;
    });
  };
  return [...left, ...capPts(n - 1, 1), ...right.reverse(), ...capPts(0, -1)];
};

export const crescent = (R: number, N = 64): Pt[] => {
  const ic: Pt = [R * 0.48, -R * 0.12];
  const ir = R * 0.84;
  const outer: Pt[] = [];
  for (let i = 0; i < N * 2; i++) {
    const a = (i / (N * 2)) * TAU;
    const p: Pt = [R * Math.cos(a), R * Math.sin(a)];
    if (Math.hypot(p[0] - ic[0], p[1] - ic[1]) > ir) outer.push(p);
  }
  outer.sort((p, q) => Math.atan2(-p[1], -p[0]) - Math.atan2(-q[1], -q[0]));
  const inner: Pt[] = [];
  for (let i = 0; i < N * 2; i++) {
    const a = (i / (N * 2)) * TAU;
    const p: Pt = [ic[0] + ir * Math.cos(a), ic[1] + ir * Math.sin(a)];
    if (Math.hypot(p[0], p[1]) < R) inner.push(p);
  }
  inner.sort((p, q) => Math.atan2(-q[1] + ic[1], -q[0] + ic[0]) - Math.atan2(-p[1] + ic[1], -p[0] + ic[0]));
  return [...outer.filter((_, i) => i % 2 === 0), ...inner.filter((_, i) => i % 2 === 0)];
};

export const wobble = (pts: Pt[], seed: number, d: number, lump = 0.025, boil = 1.1): Pt[] => {
  const n = pts.length;
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const p of pts) {
    x0 = Math.min(x0, p[0]);
    x1 = Math.max(x1, p[0]);
    y0 = Math.min(y0, p[1]);
    y1 = Math.max(y1, p[1]);
  }
  const size = Math.min(Math.max(x1 - x0, y1 - y0), 900);
  const L = lump * size;
  const lp = [2, 3, 4, 5, 7].map((k) => ({ k, ph: random(`lp${seed}-${k}`) * TAU, a: (0.4 + random(`la${seed}-${k}`)) / k }));
  const bs = ((d % 3) + 3) % 3;
  const bp = [5, 7, 9, 12].map((k) => ({ k, ph: random(`bp${seed}-${bs}-${k}`) * TAU, a: 0.5 + random(`ba${seed}-${bs}-${k}`) * 0.6 }));
  return pts.map((p, i) => {
    const t = i / n;
    let off = 0;
    for (const h of lp) off += L * h.a * Math.sin(TAU * h.k * t + h.ph);
    for (const h of bp) off += (boil / 2) * h.a * Math.sin(TAU * h.k * t + h.ph);
    const a = pts[(i - 1 + n) % n]!;
    const b = pts[(i + 1) % n]!;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    return [p[0] + (-dy / l) * off, p[1] + (dx / l) * off] as Pt;
  });
};

const r1 = (v: number) => Math.round(v * 10) / 10;
export const smooth = (p: Pt[]) => {
  const n = p.length;
  if (n < 3) return "";
  let s = `M${r1(p[0]![0])} ${r1(p[0]![1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = p[(i - 1 + n) % n]!;
    const p1 = p[i]!;
    const p2 = p[(i + 1) % n]!;
    const p3 = p[(i + 2) % n]!;
    s += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return `${s}Z`;
};

const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "");

const GRADS = new Map<string, { color: string; light: [number, number] }>();
const gradId = (color: string, light: [number, number]) => {
  const id = `cg${color.slice(1)}${Math.round(light[0] * 100)}${Math.round(light[1] * 100)}`;
  if (!GRADS.has(id)) GRADS.set(id, { color, light });
  return id;
};

export const ClayGradients: React.FC = () => (
  <defs>
    {[...GRADS].map(([id, { color, light }]) => (
      <radialGradient key={id} id={id} cx={light[0] + 0.06} cy={light[1] + 0.08} r={0.82} fx={light[0]} fy={light[1]}>
        <stop offset="0" stopColor={lighten(color, 0.36)} />
        <stop offset="0.3" stopColor={lighten(color, 0.12)} />
        <stop offset="0.66" stopColor={color} />
        <stop offset="1" stopColor={darken(color, 0.4)} />
      </radialGradient>
    ))}
  </defs>
);

export type ClayProps = {
  pts: Pt[];
  color: string;
  d: number;
  seed: number;
  lump?: number;
  boil?: number;
  prints?: number;
  rim?: number;
  ao?: number;
  gloss?: number;
  light?: [number, number];
  opacity?: number;
};

export const Clay: React.FC<ClayProps> = ({ pts, color, d, seed, lump = 0.022, boil = 1.1, prints = 0.42, rim = 0.5, ao = 0.3, gloss = 0.22, light = [0.34, 0.26], opacity = 1 }) => {
  const id = useUid();
  const wp = wobble(pts, seed, d, lump, boil);
  const path = smooth(wp);
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const p of pts) {
    x0 = Math.min(x0, p[0]);
    x1 = Math.max(x1, p[0]);
    y0 = Math.min(y0, p[1]);
    y1 = Math.max(y1, p[1]);
  }
  const w = x1 - x0;
  const h = y1 - y0;
  const m = Math.min(w, h);
  const needClip = m >= 44 && (rim > 0 || ao > 0 || gloss > 0);
  const aoW = Math.max(3, Math.min(16, m * 0.06));
  const rimW = Math.max(2, Math.min(7, m * 0.028));
  const frame = `M${r1(x0 - 60)} ${r1(y0 - 60)}H${r1(x1 + 60)}V${r1(y1 + 60)}H${r1(x0 - 60)}Z`;
  const hole = (dx: number, dy: number) => `${frame}${smooth(wp.map((p) => [p[0] + dx, p[1] + dy] as Pt))}`;
  return (
    <g opacity={opacity}>
      <defs>
        {needClip ? (
          <clipPath id={`c${id}`}>
            <path d={path} />
          </clipPath>
        ) : null}
      </defs>
      <path d={path} fill={`url(#${gradId(color, light)})`} />
      {prints > 0 && m >= 120 ? <path d={path} fill={`url(#cl-pr${seed % 4})`} opacity={prints} /> : null}
      {needClip ? (
        <g clipPath={`url(#c${id})`}>
          {ao > 0 ? (
            <>
              <path d={hole(-aoW * 1.6, -aoW * 2)} fillRule="evenodd" fill={darken(color, 0.5)} opacity={ao * 0.45} />
              <path d={hole(-aoW * 0.7, -aoW * 0.9)} fillRule="evenodd" fill={darken(color, 0.55)} opacity={ao * 0.6} />
            </>
          ) : null}
          {rim > 0 ? <path d={hole(-rimW, rimW * 0.8)} fillRule="evenodd" fill={CLAY.rim} opacity={rim * 0.6} /> : null}
          {gloss > 0 ? <ellipse cx={x0 + w * light[0]} cy={y0 + h * light[1]} rx={w * 0.2} ry={h * 0.13} fill="url(#cl-gloss)" opacity={gloss * 2} /> : null}
        </g>
      ) : null}
    </g>
  );
};

export const Rope: React.FC<{ line: Pt[]; r: number | ((t: number) => number); color: string; d: number; seed: number; prints?: number; rim?: number; ao?: number; gloss?: number; boil?: number }> = ({ line, r, color, d, seed, prints = 0.3, rim = 0.35, ao = 0.25, gloss = 0.15, boil = 0.8 }) => (
  <Clay pts={sausage(line, r)} color={color} d={d} seed={seed} lump={0.01} boil={boil} prints={prints} rim={rim} ao={ao} gloss={gloss} />
);

export const ContactShadow: React.FC<{ x: number; y: number; rx: number; ry?: number; opacity?: number }> = ({ x, y, rx, ry, opacity = 0.55 }) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry ?? rx * 0.22} fill="url(#cl-cs)" opacity={opacity} />
);

let measureCtx: CanvasRenderingContext2D | null = null;
export const measure = (text: string, size: number, weight = 800, family = FONT.display) => {
  if (typeof document === "undefined") return text.length * size * 0.58;
  if (!measureCtx) measureCtx = document.createElement("canvas").getContext("2d");
  if (!measureCtx) return text.length * size * 0.58;
  measureCtx.font = `${weight} ${size}px ${family}`;
  return measureCtx.measureText(text).width;
};
export const fitSize = (text: string, maxW: number, size: number, weight = 800) => Math.min(size, (size * maxW) / Math.max(1, measure(text, size, weight)));

export type ClayTextProps = {
  text: string;
  x: number;
  y: number;
  size: number;
  color: string;
  d: number;
  seed: number;
  anchor?: "start" | "middle" | "end";
  weight?: number;
  tilt?: number;
  depth?: number;
  family?: string;
  boil?: boolean;
  prints?: number;
  jitter?: number;
  spacing?: number;
};

export const ClayText: React.FC<ClayTextProps> = ({ text, x, y, size, color, d, seed, anchor = "middle", weight = 700, tilt = 0, depth, family = FONT.display, boil = false, prints = 0.35, jitter = 1, spacing = 0.03 }) => {
  const id = useUid();
  const chars = Array.from(text);
  const rot = chars.map((_, i) => r1((random(`tr${seed}-${i}-${d % 3}`) - 0.5) * 3.2 * jitter + (random(`tb${seed}-${i}`) - 0.5) * 3 * jitter)).join(" ");
  const offs = chars.map((_, i) => (random(`ty${seed}-${i}-${d % 3}`) - 0.5) * size * 0.025 * jitter + (random(`tc${seed}-${i}`) - 0.5) * size * 0.03 * jitter);
  const dy = offs.map((o, i) => r1(o - (i ? offs[i - 1]! : 0))).join(" ");
  const sw = size * 0.012;
  const dp = depth ?? size * 0.035;
  const common = { x: 0, y: 0, dy, rotate: rot, fontFamily: family, fontWeight: weight, fontSize: size, textAnchor: anchor, letterSpacing: `${spacing}em`, strokeLinejoin: "round" as const, strokeLinecap: "round" as const, style: { whiteSpace: "pre" as const } };
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) rotate(${tilt})`}>
      <defs>
        <linearGradient id={`t${id}`} x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0" stopColor={lighten(color, 0.28)} />
          <stop offset="0.5" stopColor={color} />
          <stop offset="1" stopColor={darken(color, 0.18)} />
        </linearGradient>
      </defs>
      <g filter={boil ? `url(#cl-boil${((d % 3) + 3) % 3})` : undefined}>
        <text {...common} fill="rgba(36,22,12,0.18)" stroke="rgba(36,22,12,0.18)" strokeWidth={sw * 1.6} transform={`translate(${r1(dp * 0.6)} ${r1(dp * 1.25)})`}>
          {text}
        </text>
        <text {...common} fill={darken(color, 0.38)} stroke={darken(color, 0.38)} strokeWidth={sw} transform={`translate(${r1(dp * 0.25)} ${r1(dp)})`}>
          {text}
        </text>
        <text {...common} fill={lighten(color, 0.5)} stroke={lighten(color, 0.5)} strokeWidth={sw} transform={`translate(${r1(-size * 0.014)} ${r1(-size * 0.02)})`}>
          {text}
        </text>
        <text {...common} fill={`url(#t${id})`} stroke={`url(#t${id})`} strokeWidth={sw}>
          {text}
        </text>
        {prints > 0 && size >= 100 ? (
          <text {...common} fill={`url(#cl-pr${seed % 4})`} stroke={`url(#cl-pr${seed % 4})`} strokeWidth={sw} opacity={prints}>
            {text}
          </text>
        ) : null}
      </g>
    </g>
  );
};

export type PlateProps = {
  text: string;
  x: number;
  y: number;
  size: number;
  d: number;
  seed: number;
  plate?: string;
  ink?: string;
  pad?: number;
  tilt?: number;
  minW?: number;
  maxW?: number;
  hang?: number;
  posts?: number;
  postColor?: string;
  s?: number;
};

export const Plate: React.FC<PlateProps> = ({ text, x, y, size: size0, d, seed, plate = CLAY.cream, ink = CLAY.ink, pad, tilt = 0, minW = 0, maxW = 980, hang = 0, posts = 0, postColor = CLAY.wood, s = 1 }) => {
  const p = pad ?? size0 * 0.55;
  const size = fitSize(text, maxW - p * 2, size0);
  const tw = measure(text, size);
  const w = Math.max(minW, tw + p * 2);
  const h = size * 1.55;
  const j = jit(seed, d, 1.2);
  return (
    <g transform={`translate(${r1(x + j.x)} ${r1(y + j.y)}) rotate(${tilt + j.r}) scale(${s})`}>
      {hang > 0 ? (
        <>
          <Rope line={[[-w * 0.32, -h * 0.4], [-w * 0.3, -h * 0.5 - hang]]} r={4} color={CLAY.wood} d={d} seed={seed + 3} prints={0} rim={0.2} ao={0} gloss={0} />
          <Rope line={[[w * 0.32, -h * 0.4], [w * 0.3, -h * 0.5 - hang]]} r={4} color={CLAY.wood} d={d} seed={seed + 4} prints={0} rim={0.2} ao={0} gloss={0} />
        </>
      ) : null}
      {posts > 0 ? (
        <>
          <Rope line={[[-w * 0.3, 0], [-w * 0.3, posts]]} r={size * 0.12} color={postColor} d={d} seed={seed + 5} />
          <Rope line={[[w * 0.3, 0], [w * 0.3, posts]]} r={size * 0.12} color={postColor} d={d} seed={seed + 6} />
        </>
      ) : null}
      <Clay pts={superellipse(w, h, 5, 64, 7, 10)} color="#3A2A1C" d={d} seed={seed + 1} prints={0} rim={0} ao={0} gloss={0} opacity={0.3} />
      <Clay pts={superellipse(w, h, 5, 64)} color={darken(plate, 0.16)} d={d} seed={seed + 2} prints={0.2} rim={0} ao={0} gloss={0} />
      <Clay pts={superellipse(w - 8, h - 12, 5, 64, -2, -4)} color={plate} d={d} seed={seed} prints={0.38} rim={0.35} ao={0.2} gloss={0.3} />
      <ClayText text={text} x={0} y={size * 0.33} size={size} color={ink} d={d} seed={seed + 9} />
    </g>
  );
};

export const ClayDefs: React.FC = () => (
  <defs>
    {[0, 1, 2, 3].map((k) => (
      <pattern key={k} id={`cl-pr${k}`} patternUnits="userSpaceOnUse" width={380} height={380} patternTransform={`rotate(${k * 90 + 17}) translate(${k * 97} ${k * 61})`}>
        <image href={staticFile(`${TEX}/prints.png`)} width={380} height={380} />
      </pattern>
    ))}
    <pattern id="cl-felt" patternUnits="userSpaceOnUse" width={420} height={420}>
      <image href={staticFile(`${TEX}/felt.png`)} width={420} height={420} />
    </pattern>
    <radialGradient id="cl-cs">
      <stop offset="0" stopColor="#1C120A" stopOpacity="0.75" />
      <stop offset="0.55" stopColor="#1C120A" stopOpacity="0.35" />
      <stop offset="1" stopColor="#1C120A" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="cl-gloss">
      <stop offset="0" stopColor="#FFFDF6" stopOpacity="0.9" />
      <stop offset="1" stopColor="#FFFDF6" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="cl-glow">
      <stop offset="0" stopColor="#FFE7A8" stopOpacity="0.85" />
      <stop offset="1" stopColor="#FFE7A8" stopOpacity="0" />
    </radialGradient>
    {[0, 1, 2].map((k) => (
      <filter key={k} id={`cl-boil${k}`} x="-5%" y="-20%" width="110%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves={2} seed={k * 7 + 3} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={3.2} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    ))}
    {[2, 4, 7, 11].map((b) => (
      <filter key={b} id={`cl-dof${b}`} x="-6%" y="-15%" width="112%" height="130%">
        <feGaussianBlur stdDeviation={b} />
      </filter>
    ))}
    <linearGradient id="cl-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#86BCDB" />
      <stop offset="0.55" stopColor="#BFD9DF" />
      <stop offset="1" stopColor={CLAY.skyLow} />
    </linearGradient>
    <linearGradient id="cl-night" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#2C3A63" />
      <stop offset="1" stopColor="#5B5F86" />
    </linearGradient>
    <linearGradient id="cl-feltdepth" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#24301C" stopOpacity="0.45" />
      <stop offset="0.35" stopColor="#24301C" stopOpacity="0.1" />
      <stop offset="1" stopColor="#24301C" stopOpacity="0" />
    </linearGradient>
    <radialGradient id="cl-key" cx="0.18" cy="0.12" r="0.95">
      <stop offset="0" stopColor="#FFD9A0" stopOpacity="0.14" />
      <stop offset="0.6" stopColor="#FFD9A0" stopOpacity="0.03" />
      <stop offset="1" stopColor="#FFD9A0" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="cl-cool" x1="1" y1="0" x2="0.55" y2="0">
      <stop offset="0" stopColor="#9CC8F0" stopOpacity="0.16" />
      <stop offset="1" stopColor="#9CC8F0" stopOpacity="0" />
    </linearGradient>
  </defs>
);

export const Preload: React.FC<{ extra?: string[] }> = ({ extra = [] }) => (
  <div style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
    {[...Array.from({ length: 6 }, (_, i) => `r6/grain-${i}.png`), `${TEX}/prints.png`, `${TEX}/felt.png`, "logos/mailinfra-logo-color.svg", ...extra].map((src) => (
      <Img key={src} src={staticFile(src)} style={{ width: 1, height: 1 }} />
    ))}
  </div>
);

export const Backdrop: React.FC<{ d: number; horizon: number; night?: number; children?: React.ReactNode }> = ({ d, horizon, night = 0, children }) => (
  <g>
    <rect x={-100} y={-100} width={1280} height={horizon + 140} fill="url(#cl-sky)" />
    {night > 0 ? <rect x={-100} y={-100} width={1280} height={horizon + 140} fill="url(#cl-night)" opacity={night} /> : null}
    {children}
  </g>
);

export const Felt: React.FC<{ horizon: number; color?: string; d: number }> = ({ horizon, color = CLAY.felt, d }) => {
  const id = useUid();
  const edge = Array.from({ length: 18 }, (_, i) => [-100 + i * 76, horizon + (random(`fe${i}-${d % 3}`) - 0.5) * 3] as Pt);
  const path = `M${edge.map((p) => `${r1(p[0])} ${r1(p[1])}`).join(" L")} L1192 2040 L-100 2040 Z`;
  return (
    <g>
      <defs>
        <linearGradient id={`f${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={darken(color, 0.12)} />
          <stop offset="0.4" stopColor={color} />
          <stop offset="1" stopColor={lighten(color, 0.06)} />
        </linearGradient>
      </defs>
      <path d={path} fill={`url(#f${id})`} />
      <path d={path} fill="url(#cl-felt)" opacity={0.85} />
      <rect x={-100} y={horizon} width={1292} height={520} fill="url(#cl-feltdepth)" />
    </g>
  );
};

export const Lights: React.FC<{ d: number; flicker?: number }> = ({ d, flicker = 0.018 }) => (
  <g pointerEvents="none">
    <rect x={0} y={0} width={1080} height={1920} fill="url(#cl-key)" />
    <rect x={0} y={0} width={1080} height={1920} fill="url(#cl-cool)" />
    <rect x={0} y={0} width={1080} height={1920} fill={random(`fl${d}`) > 0.5 ? "#FFF4E0" : "#160D06"} opacity={random(`fo${d}`) * flicker} />
  </g>
);

export const Cloud: React.FC<{ x: number; y: number; s?: number; d: number; seed: number }> = ({ x, y, s = 1, d, seed }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[[-90, 10, 62], [-20, -24, 80], [70, -4, 66], [130, 22, 46], [10, 26, 70]].map(([cx, cy, r], i) => (
      <Clay key={i} pts={ellipse(r!, r! * 0.82, 32, cx, cy)} color="#F7F0E4" d={d} seed={seed + i} prints={0.25} rim={0.2} ao={0.2} gloss={0.1} />
    ))}
  </g>
);

export const Hill: React.FC<{ x: number; y: number; w: number; h: number; color: string; d: number; seed: number }> = ({ x, y, w, h, color, d, seed }) => (
  <Clay pts={superellipse(w, h * 2, 2.4, 64, x, y + h)} color={color} d={d} seed={seed} lump={0.012} prints={0.3} rim={0.25} ao={0.15} gloss={0.1} />
);

export const Tree: React.FC<{ x: number; y: number; s?: number; d: number; seed: number; color?: string }> = ({ x, y, s = 1, d, seed, color = CLAY.leaf }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ContactShadow x={10} y={0} rx={70} opacity={0.5} />
    <Rope line={[[0, 0], [2, -90], [-2, -170]]} r={(t) => 17 - t * 5} color={CLAY.wood} d={d} seed={seed} />
    <Clay pts={ellipse(92, 104, 40, 0, -240)} color={color} d={d} seed={seed + 1} lump={0.04} />
    <Clay pts={ellipse(56, 58, 32, 40, -200)} color={lighten(color, 0.08)} d={d} seed={seed + 2} lump={0.05} />
  </g>
);

export const Tuft: React.FC<{ x: number; y: number; s?: number; d: number; seed: number; color?: string }> = ({ x, y, s = 1, d, seed, color = CLAY.moss }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-26, -10, 6, 22].map((bx, i) => (
      <Rope key={i} line={quad([bx, 0], [bx + (i - 1.5) * 6, -36], [bx + (i - 1.5) * 16, -64 - (i % 2) * 14])} r={(t) => 8 * (1 - t) + 2} color={i % 2 ? color : lighten(color, 0.12)} d={d} seed={seed + i} prints={0.15} rim={0.3} ao={0.1} gloss={0} />
    ))}
  </g>
);

export const Pebble: React.FC<{ x: number; y: number; r: number; d: number; seed: number; color?: string }> = ({ x, y, r, d, seed, color = "#B8A78E" }) => (
  <g>
    <ContactShadow x={x + r * 0.2} y={y + r * 0.45} rx={r * 1.25} ry={r * 0.4} opacity={0.5} />
    <Clay pts={ellipse(r, r * 0.68, 28, x, y)} color={color} d={d} seed={seed} lump={0.06} />
  </g>
);

export const Flower: React.FC<{ x: number; y: number; s?: number; d: number; seed: number; color?: string }> = ({ x, y, s = 1, d, seed, color = CLAY.pink }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Rope line={quad([0, 0], [6, -30], [0, -62])} r={5} color={CLAY.leaf} d={d} seed={seed} prints={0} />
    {[0, 1, 2, 3, 4].map((k) => (
      <Clay key={k} pts={ellipse(14, 14, 18, Math.cos((k / 5) * TAU) * 15, -66 + Math.sin((k / 5) * TAU) * 15)} color={color} d={d} seed={seed + k + 1} prints={0.1} ao={0.15} />
    ))}
    <Clay pts={ellipse(11, 11, 16, 0, -66)} color={CLAY.mustard} d={d} seed={seed + 9} prints={0} />
  </g>
);

export type Face = "happy" | "smile" | "shock" | "sad" | "grumpy" | "proud" | "calm" | "worried";

export const Eyes: React.FC<{ d: number; seed: number; cx?: number; cy: number; gap: number; r: number; look?: [number, number]; blink?: boolean; face?: Face; brows?: boolean; detail?: boolean }> = ({ d, seed, cx = 0, cy, gap, r, look = [0, 0], blink = false, face = "happy", brows = true, detail = true }) => (
  <g>
    {[-1, 1].map((side) => {
      const ex = cx + side * gap;
      const browTilt = face === "grumpy" ? side * -0.32 : face === "sad" || face === "worried" ? side * 0.3 : face === "shock" ? 0 : side * 0.06;
      const browY = cy - r * (face === "shock" ? 1.55 : face === "proud" ? 1.45 : 1.28);
      return (
        <g key={side}>
          {blink ? (
            <Rope line={quad([ex - r * 0.8, cy], [ex, cy + r * 0.45], [ex + r * 0.8, cy])} r={r * 0.13} color={CLAY.pupil} d={d} seed={seed + side + 5} prints={0} rim={0} ao={0} gloss={0} />
          ) : (
            <>
              <Clay pts={ellipse(r * 0.92, r * (face === "shock" ? 1.12 : 1.02), 32, ex, cy)} color={CLAY.white} d={d} seed={seed + side + 1} lump={0.02} boil={0.8} prints={detail ? 0.18 : 0} rim={0} ao={detail ? 0.3 : 0} gloss={detail ? 0.25 : 0} />
              <Clay pts={ellipse(r * 0.5, r * 0.54, 24, ex + look[0] * r * 0.32, cy + look[1] * r * 0.3 + r * 0.06)} color={CLAY.pupil} d={d} seed={seed + side + 3} lump={0.02} boil={0.6} prints={0} rim={0} ao={0} gloss={0} />
              <circle cx={ex + look[0] * r * 0.32 - r * 0.17} cy={cy + look[1] * r * 0.3 - r * 0.14} r={r * 0.16} fill="#FFFDF5" />
              {face === "grumpy" ? <Clay pts={sausage([[ex - r * 1.0, cy - r * 0.62 - side * r * 0.25], [ex + r * 1.0, cy - r * 0.62 + side * r * 0.25]], r * 0.42)} color={CLAY.cream} d={d} seed={seed + side + 9} prints={0.2} rim={0} ao={0.2} gloss={0.1} /> : null}
            </>
          )}
          {brows && face !== "happy" && face !== "calm" && face !== "smile" ? (
            <Rope line={[[ex - r * 0.75, browY - browTilt * r * 1.4], [ex + r * 0.75, browY + browTilt * r * 1.4]]} r={r * 0.16} color={darken(CLAY.wood, 0.3)} d={d} seed={seed + side + 7} prints={0} rim={0.1} ao={0} gloss={0} />
          ) : null}
        </g>
      );
    })}
  </g>
);

export const Mouth: React.FC<{ d: number; seed: number; x?: number; y: number; w: number; face: Face; open?: number }> = ({ d, seed, x = 0, y, w, face, open = 0 }) => {
  const rr = Math.max(3, w * 0.09);
  if (face === "shock") return <Clay pts={ellipse(w * 0.3, w * 0.38 * (0.7 + open * 0.3), 28, x, y)} color={CLAY.mouth} d={d} seed={seed} prints={0} rim={0} ao={0.4} gloss={0.1} />;
  if (face === "smile" || face === "proud") {
    const hw = w * 0.5;
    const hh = w * (0.34 + open * 0.12);
    const pts: Pt[] = [...Array.from({ length: 18 }, (_, i) => [x - hw + (i / 17) * hw * 2, y - w * 0.06] as Pt), ...Array.from({ length: 22 }, (_, i) => {
      const a = (i / 21) * Math.PI;
      return [x + Math.cos(a) * hw, y - w * 0.06 + Math.sin(a) * hh] as Pt;
    })];
    return (
      <g>
        <Clay pts={chaikin(pts, 2)} color={CLAY.mouth} d={d} seed={seed} lump={0.01} prints={0} rim={0} ao={0.35} gloss={0.05} />
        <Clay pts={ellipse(hw * 0.5, hh * 0.32, 20, x + hw * 0.08, y + hh * 0.62)} color={CLAY.tongue} d={d} seed={seed + 1} prints={0} rim={0} ao={0.1} gloss={0.15} />
      </g>
    );
  }
  if (face === "grumpy") return <Rope line={[[x - w * 0.42, y + w * 0.08], [x - w * 0.15, y - w * 0.02], [x + w * 0.15, y + w * 0.04], [x + w * 0.42, y + w * 0.12]]} r={rr} color={CLAY.mouth} d={d} seed={seed} prints={0} rim={0} ao={0} gloss={0} />;
  if (face === "sad" || face === "worried") return <Rope line={quad([x - w * 0.36, y + w * 0.14], [x, y - w * 0.16], [x + w * 0.36, y + w * 0.14])} r={rr} color={CLAY.mouth} d={d} seed={seed} prints={0} rim={0} ao={0} gloss={0} />;
  return <Rope line={quad([x - w * 0.4, y - w * 0.08], [x, y + w * 0.3], [x + w * 0.4, y - w * 0.08])} r={rr} color={CLAY.mouth} d={d} seed={seed} prints={0} rim={0} ao={0} gloss={0} />;
};

export type EnvelopeProps = {
  f: number;
  x: number;
  y: number;
  s?: number;
  seed?: number;
  body?: string;
  flapColor?: string;
  face?: Face;
  look?: [number, number];
  blink?: boolean;
  armL?: number;
  armR?: number;
  arms?: boolean;
  legs?: boolean;
  walk?: number | null;
  hat?: boolean;
  cheeks?: boolean;
  squash?: number;
  flip?: boolean;
  tag?: string;
  tagSwing?: number;
  tear?: number;
  hold?: React.ReactNode;
  crowd?: boolean;
  rot?: number;
  shadow?: boolean;
  boots?: string;
  open?: number;
};

export const Envelope: React.FC<EnvelopeProps> = ({ f, x, y, s = 1, seed = 1, body = CLAY.cream, flapColor, face = "happy", look = [0, 0], blink = false, armL = 20, armR = 20, arms = true, legs = true, walk = null, hat = false, cheeks = true, squash = 1, flip = false, tag, tagSwing = 0, tear = 0, hold, crowd = false, rot = 0, shadow = true, boots = CLAY.terracotta, open = 0 }) => {
  const d = drawingOf(f);
  const j = jit(seed, d, crowd ? 0.8 : 1);
  const W = 300;
  const H = 210;
  const lift = legs ? 44 : 6;
  const phase = walk ?? 0;
  const bob = walk === null ? 0 : Math.abs(Math.sin(phase)) * 10;
  const cy = -lift - H / 2 - bob;
  const top = cy - H / 2;
  const flap = flapColor ?? darken(body, 0.07);
  const legLift = (side: number) => (walk === null ? 0 : Math.max(0, Math.sin(phase + (side > 0 ? 0 : Math.PI))) * 18);
  const shoulder = (side: number): Pt => [side * (W / 2 - 6), cy + 10];
  const arm = (side: number, a: number, front: boolean) => {
    const [sx, sy] = shoulder(side);
    const ang = -side * a;
    return (
      <g key={`${side}${front}`} transform={`translate(${sx} ${sy}) rotate(${ang})`}>
        <Rope line={[[0, 0], [side * 4, 40], [0, 76]]} r={(t) => 21 - t * 3} color={body} d={d} seed={seed + 40 + side} />
        <Clay pts={ellipse(25, 24, 28, 0, 84)} color={lighten(body, 0.02)} d={d} seed={seed + 44 + side} />
        {front && side > 0 && hold ? <g transform={`translate(0 92) rotate(${-ang})`}>{hold}</g> : null}
      </g>
    );
  };
  return (
    <g transform={`translate(${r1(x + j.x * s)} ${r1(y + j.y * s)})`}>
      {shadow ? <ContactShadow x={8} y={0} rx={W * 0.62 * s} ry={W * 0.11 * s} opacity={crowd ? 0.45 : 0.6} /> : null}
      <g transform={`scale(${flip ? -s : s} ${s}) rotate(${rot + j.r}) ${squashT(squash)}`}>
        {legs
          ? [-1, 1].map((side) => (
              <g key={side} transform={`translate(0 ${-legLift(side)})`}>
                <Rope line={[[side * 62, -lift - 10], [side * 62, -18]]} r={20} color={darken(body, 0.05)} d={d} seed={seed + 30 + side} prints={0.2} />
                <Clay pts={superellipse(70, 36, 3, 36, side * 68, -16)} color={boots} d={d} seed={seed + 33 + side} />
              </g>
            ))
          : null}
        {arms && !crowd ? arm(-1, armL, false) : null}
        <Clay pts={superellipse(W, H, 5, 72, 0, cy)} color={body} d={d} seed={seed} lump={0.02} boil={crowd ? 1.4 : 1.2} prints={crowd ? 0 : 0.5} rim={crowd ? 0 : 0.55} ao={0.32} gloss={crowd ? 0 : 0.25} />
        {open > 0 ? (
          <Clay pts={chaikin([[-W / 2 + 14, top + 8], [W / 2 - 14, top + 8], [0, top + 8 - 150 * open]], 3)} color={lighten(flap, 0.04)} d={d} seed={seed + 3} lump={0.01} prints={0.35} rim={0.4} ao={0.2} gloss={0.2} />
        ) : null}
        {crowd ? null : (
          <>
            <Rope line={[[-W / 2 + 18, cy + H / 2 - 14], [-W / 2 + 66, cy + H / 2 - 44]]} r={4} color={darken(body, 0.13)} d={d} seed={seed + 5} prints={0} rim={0} ao={0} gloss={0} />
            <Rope line={[[W / 2 - 18, cy + H / 2 - 14], [W / 2 - 66, cy + H / 2 - 44]]} r={4} color={darken(body, 0.13)} d={d} seed={seed + 6} prints={0} rim={0} ao={0} gloss={0} />
          </>
        )}
        {open > 0 ? null : <Clay pts={chaikin([[-W / 2 + 12, top + 10], [W / 2 - 12, top + 10], [0, top + 112]], 3)} color={flap} d={d} seed={seed + 2} lump={0.012} prints={crowd ? 0 : 0.45} rim={crowd ? 0 : 0.45} ao={crowd ? 0 : 0.38} gloss={crowd ? 0 : 0.2} />}
        {crowd ? (
          <>
            <Eyes d={d} seed={seed + 10} cy={cy + 22} gap={50} r={27} look={look} blink={blink} face={face} brows={false} detail={false} />
            <Mouth d={d} seed={seed + 20} y={cy + 66} w={56} face={face} />
          </>
        ) : (
          <>
            <Eyes d={d} seed={seed + 10} cy={cy + 12} gap={62} r={36} look={look} blink={blink} face={face} />
            {cheeks ? (
              <>
                <Clay pts={ellipse(24, 15, 24, -108, cy + 52)} color={CLAY.cheek} d={d} seed={seed + 14} prints={0.1} rim={0} ao={0.1} gloss={0.25} />
                <Clay pts={ellipse(24, 15, 24, 108, cy + 52)} color={CLAY.cheek} d={d} seed={seed + 15} prints={0.1} rim={0} ao={0.1} gloss={0.25} />
              </>
            ) : null}
            <Mouth d={d} seed={seed + 20} y={cy + 64} w={74} face={face} />
            {tear > 0 ? <Clay pts={chaikin([[-62, cy + 44], [-52, cy + 72], [-72, cy + 72]], 3).map(([px, py]) => [px, py + tear * 30] as Pt)} color="#8CC4E8" d={d} seed={seed + 16} prints={0} rim={0.4} ao={0.1} gloss={0.5} /> : null}
          </>
        )}
        {hat ? (
          <g transform={`translate(34 ${top - 40}) rotate(-11)`}>
            <Clay pts={scallop(112, 124, 12)} color="#D9583E" d={d} seed={seed + 60} lump={0.006} boil={0.6} prints={0.4} rim={0} ao={0.3} />
            <Clay pts={superellipse(78, 88, 6, 40)} color="#F4E6CC" d={d} seed={seed + 61} prints={0.3} rim={0.2} ao={0.25} />
            <Clay pts={chaikin([[-26, 24], [-6, -12], [8, 8], [18, -4], [30, 24]], 2)} color={CLAY.teal} d={d} seed={seed + 62} prints={0.2} rim={0.2} ao={0.2} />
            <Clay pts={ellipse(9, 9, 16, 14, -24)} color={CLAY.mustard} d={d} seed={seed + 63} prints={0} />
          </g>
        ) : null}
        {arms && !crowd ? arm(1, armR, true) : null}
        {tag ? (
          <g transform={`translate(${W / 2 - 24} ${top + 22}) rotate(${-14 + tagSwing})`}>
            <Rope line={quad([0, 0], [30, 30], [40, 74])} r={3.5} color={CLAY.wood} d={d} seed={seed + 70} prints={0} rim={0} ao={0} gloss={0} />
            <Plate text={tag} x={44} y={118} size={50} d={d} seed={seed + 71} plate="#F6E9CF" ink={CLAY.red} tilt={10} />
          </g>
        ) : null}
      </g>
    </g>
  );
};

export const scallop = (w: number, h: number, k: number): Pt[] => {
  const base = superellipse(w, h, 8, k * 3);
  return base.map((p, i) => {
    const bump = 1 + 0.04 * Math.cos((i / (k * 3)) * TAU * k);
    return [p[0] * bump, p[1] * bump] as Pt;
  });
};

export const Person: React.FC<{ f: number; x: number; y: number; s?: number; seed: number; skin: string; hair: string; shirt: string; wave?: number; face?: Face }> = ({ f, x, y, s = 1, seed, skin, hair, shirt, wave = 0, face = "happy" }) => {
  const d = drawingOf(f);
  const j = jit(seed, d);
  return (
    <g transform={`translate(${r1(x + j.x)} ${r1(y + j.y)}) scale(${s}) rotate(${j.r})`}>
      <Clay pts={superellipse(150, 130, 3, 48, 0, -10)} color={shirt} d={d} seed={seed} />
      <g transform={`translate(66 -40) rotate(${-120 - wave * 30})`}>
        <Rope line={[[0, 0], [0, 60]]} r={15} color={shirt} d={d} seed={seed + 1} />
        <Clay pts={ellipse(17, 17, 20, 0, 66)} color={skin} d={d} seed={seed + 2} />
      </g>
      <Clay pts={ellipse(78, 80, 40, 0, -130)} color={skin} d={d} seed={seed + 3} />
      <Clay pts={chaikin([[-80, -140], [-70, -200], [0, -222], [72, -196], [82, -140], [40, -176], [-30, -178]], 3)} color={hair} d={d} seed={seed + 4} lump={0.03} />
      <Eyes d={d} seed={seed + 10} cy={-126} gap={28} r={14} face={face} brows={false} detail={false} />
      <Clay pts={ellipse(12, 8, 16, -46, -98)} color={CLAY.cheek} d={d} seed={seed + 12} prints={0} ao={0} rim={0} />
      <Clay pts={ellipse(12, 8, 16, 46, -98)} color={CLAY.cheek} d={d} seed={seed + 13} prints={0} ao={0} rim={0} />
      <Mouth d={d} seed={seed + 14} y={-96} w={36} face={face} />
    </g>
  );
};

export const ThoughtBubble: React.FC<{ f: number; x: number; y: number; w: number; h: number; tail: Pt; s?: number; seed: number; children?: React.ReactNode }> = ({ f, x, y, w, h, tail, s = 1, seed, children }) => {
  const d = drawingOf(f);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0.3, 0.55].map((t, i) => (
        <Clay key={i} pts={ellipse(16 + i * 12, 14 + i * 10, 24, tail[0] * (1 - t), tail[1] * (1 - t) + (h / 2) * t)} color={CLAY.white} d={d} seed={seed + 20 + i} prints={0.2} />
      ))}
      <Clay pts={chaikin(Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * TAU;
        const rr = 1 + (i % 2 ? 0.08 : -0.02);
        return [Math.cos(a) * (w / 2) * rr, Math.sin(a) * (h / 2) * rr] as Pt;
      }), 3)} color={CLAY.white} d={d} seed={seed} lump={0.02} prints={0.3} rim={0.4} ao={0.3} />
      {children}
    </g>
  );
};

export type OfficeProps = { f: number; x: number; y: number; s?: number; door?: number; sign?: string; peek?: number; peekFace?: Face; rattle?: number; small?: number; smallText?: string; seed?: number; signPulse?: number };

export const Office: React.FC<OfficeProps> = ({ f, x, y, s = 1, door = 0, sign = "willowrig.co", peek = 0, peekFace = "shock", rattle = 0, small = 0, smallText = "sirf invoices", seed = 300, signPulse = 0 }) => {
  const d = drawingOf(f);
  const W = 640;
  const H = 860;
  const shake = rattle > 0 ? (random(`rt${d}`) - 0.5) * 8 * rattle : 0;
  const wins: Pt[] = [];
  for (const wy of [-720, -555, -390]) for (const wx of [-200, 0, 200]) wins.push([wx, wy]);
  const peekOrder = [4, 0, 8, 2, 6, 1, 7, 3, 5];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ContactShadow x={20} y={0} rx={W * 0.62} ry={44} opacity={0.6} />
      <Clay pts={superellipse(W, H, 9, 96, 0, -H / 2)} color={CLAY.brick} d={d} seed={seed} lump={0.008} prints={0.45} rim={0.45} ao={0.3} gloss={0.12} />
      {[-640, -470, -305, -140].map((by, i) => (
        <Rope key={i} line={[[-W / 2 + 24, by], [W / 2 - 24, by + (i % 2 ? 2 : -2)]]} r={5} color={darken(CLAY.brick, 0.12)} d={d} seed={seed + 80 + i} prints={0} rim={0.2} ao={0} gloss={0} />
      ))}
      {wins.map(([wx, wy], i) => {
        const peekOn = peekOrder.indexOf(i) < Math.round(peek * 9);
        return (
          <g key={i} transform={`translate(${wx} ${wy})`}>
            <Clay pts={superellipse(150, 128, 5, 40)} color={CLAY.brickDark} d={d} seed={seed + 10 + i} prints={0.3} rim={0.2} ao={0.2} gloss={0} />
            <Clay pts={superellipse(116, 94, 5, 40)} color={CLAY.glass} d={d} seed={seed + 30 + i} prints={0.15} rim={0} ao={0.35} gloss={0.35} />
            {peekOn ? (
              <g transform="translate(0 34) scale(0.4)">
                <Clay pts={superellipse(270, 200, 5, 48, 0, -70)} color={i % 3 === 0 ? CLAY.grey : CLAY.cream} d={d} seed={seed + 120 + i} prints={0.2} rim={0.2} ao={0.2} />
                <Eyes d={d} seed={seed + 140 + i} cy={-96} gap={58} r={40} face={peekFace} brows={false} detail={false} />
                <Mouth d={d} seed={seed + 160 + i} y={-34} w={50} face={peekFace} />
              </g>
            ) : null}
            <Rope line={[[0, -46], [0, 46]]} r={5} color={CLAY.stone} d={d} seed={seed + 50 + i} prints={0} rim={0.2} ao={0} gloss={0} />
            <Rope line={[[-56, 0], [56, 0]]} r={5} color={CLAY.stone} d={d} seed={seed + 60 + i} prints={0} rim={0.2} ao={0} gloss={0} />
            <Clay pts={superellipse(168, 22, 4, 28, 0, 68)} color={CLAY.stone} d={d} seed={seed + 70 + i} prints={0.25} rim={0.3} ao={0.2} gloss={0} />
          </g>
        );
      })}
      <Clay pts={superellipse(W + 60, 70, 6, 56, 0, -H - 6)} color={CLAY.stone} d={d} seed={seed + 2} prints={0.4} rim={0.4} ao={0.3} />
      <Clay pts={superellipse(W + 40, 54, 6, 56, 0, -24)} color={darken(CLAY.stone, 0.06)} d={d} seed={seed + 3} prints={0.4} rim={0.3} ao={0.3} />
      <g transform={`translate(${shake} 0)`}>
        <Clay pts={superellipse(236, 300, 4, 56, 0, -190)} color={CLAY.stone} d={d} seed={seed + 4} prints={0.35} rim={0.3} ao={0.3} />
        <Clay pts={superellipse(196, 264, 4, 48, 0, -178)} color="#2E1D18" d={d} seed={seed + 5} prints={0} rim={0} ao={0} gloss={0} />
        <g transform={`translate(-98 0) scale(${1 - 0.86 * door} 1) translate(98 0)`}>
          <Clay pts={superellipse(196, 264, 4, 48, 0, -178)} color={CLAY.teal} d={d} seed={seed + 6} prints={0.4} rim={0.35} ao={0.3} />
          <Clay pts={superellipse(120, 70, 5, 32, 0, -250)} color={CLAY.tealDark} d={d} seed={seed + 7} prints={0.2} rim={0} ao={0.3} gloss={0} />
          <Clay pts={superellipse(120, 70, 5, 32, 0, -150)} color={CLAY.tealDark} d={d} seed={seed + 8} prints={0.2} rim={0} ao={0.3} gloss={0} />
          <Clay pts={ellipse(13, 13, 18, 64, -170)} color={CLAY.mustard} d={d} seed={seed + 9} prints={0} />
        </g>
        <Clay pts={superellipse(290, 52, 5, 48, 0, -340)} color={CLAY.mustard} d={d} seed={seed + 99} prints={0.4} rim={0.4} ao={0.3} />
      </g>
      <g transform={`translate(0 ${-H - 120}) scale(${1 + signPulse * 0.08})`}>
        <Plate text={sign} x={0} y={0} size={78} d={d} seed={seed + 200} plate="#F4E5C6" ink={CLAY.ink} posts={84} postColor={CLAY.brickDark} />
      </g>
      {small > 0 ? (
        <g transform={`translate(${-W / 2 + 60} -250) ${squashT(Math.max(0.01, small))}`}>
          <Rope line={[[0, 0], [0, 270]]} r={9} color={CLAY.wood} d={d} seed={seed + 210} />
          <Plate text={smallText} x={0} y={-36} size={54} d={d} seed={seed + 211} plate={CLAY.teal} ink="#FFF3DC" tilt={-4} />
        </g>
      ) : null}
    </g>
  );
};

export type MachineProps = { f: number; x: number; y: number; s?: number; mood?: number; look?: [number, number]; seed?: number; chomp?: number; label?: string; blink?: boolean };

export const FilterMachine: React.FC<MachineProps> = ({ f, x, y, s = 1, mood = 0, look = [0, 0], seed = 500, chomp = 0, label = "spam filter", blink = false }) => {
  const d = drawingOf(f);
  const face: Face = mood > 0.5 ? "smile" : "grumpy";
  const bodyC = mix("#D98E3A", CLAY.mustard, mood);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ContactShadow x={24} y={0} rx={330} ry={46} opacity={0.6} />
      {[-1, 1].map((side) => (
        <Clay key={side} pts={superellipse(120, 70, 4, 32, side * 170, -30)} color={darken(CLAY.steel, 0.25)} d={d} seed={seed + side} />
      ))}
      <Clay pts={superellipse(580, 540, 5, 80, 0, -310)} color={bodyC} d={d} seed={seed + 2} lump={0.012} prints={0.5} rim={0.5} ao={0.32} gloss={0.2} />
      <Clay pts={chaikin([[-300, -640], [300, -640], [210, -560], [-210, -560]], 2)} color={CLAY.steel} d={d} seed={seed + 3} lump={0.01} prints={0.35} rim={0.45} ao={0.35} />
      {Array.from({ length: 13 }, (_, i) => {
        const row = i < 7 ? 0 : 1;
        const k = row ? i - 7 : i;
        const n = row ? 6 : 7;
        const span = row ? 300 : 380;
        return <ellipse key={i} cx={-span / 2 + (k / (n - 1)) * span} cy={row ? -582 : -614} rx={11} ry={7} fill={darken(CLAY.steel, 0.55)} opacity={0.85} />;
      })}
      <Clay pts={superellipse(640, 44, 6, 60, 0, -650)} color={lighten(CLAY.steel, 0.12)} d={d} seed={seed + 4} prints={0.3} rim={0.4} ao={0.3} />
      <Plate text={label} x={0} y={-512} size={54} d={d} seed={seed + 40} plate="#F6E8CC" ink={CLAY.ink} />
      <Eyes d={d} seed={seed + 20} cy={-345} gap={118} r={60} look={look} face={face} blink={blink} />
      <Mouth d={d} seed={seed + 30} y={-200} w={170} face={face} open={chomp} />
      {mood > 0.5 ? (
        <>
          <Clay pts={ellipse(40, 24, 24, -205, -255)} color={CLAY.cheek} d={d} seed={seed + 31} prints={0.1} rim={0} ao={0.1} />
          <Clay pts={ellipse(40, 24, 24, 205, -255)} color={CLAY.cheek} d={d} seed={seed + 32} prints={0.1} rim={0} ao={0.1} />
        </>
      ) : null}
    </g>
  );
};

export const Gate: React.FC<{ f: number; x: number; y: number; s?: number; open: number; seed?: number; len?: number; flip?: boolean }> = ({ f, x, y, s = 1, open, seed = 560, len = 520, flip = false }) => {
  const d = drawingOf(f);
  const segs = 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ContactShadow x={10} y={0} rx={80} opacity={0.55} />
      <g transform={`translate(0 -190) rotate(${-82 * open})`}>
        {Array.from({ length: segs }, (_, i) => (
          <Clay key={i} pts={superellipse(len / segs + 6, 58, 4, 32, 40 + (i + 0.5) * (len / segs), 0)} color={i % 2 ? "#F4E6CC" : CLAY.red} d={d} seed={seed + i} prints={0.35} rim={0.4} ao={0.3} />
        ))}
      </g>
      <Rope line={[[0, 0], [0, -230]]} r={30} color={darken(CLAY.steel, 0.1)} d={d} seed={seed + 10} />
      <Clay pts={ellipse(46, 46, 28, 0, -200)} color={CLAY.mustard} d={d} seed={seed + 11} />
    </g>
  );
};

export type BoxProps = { f: number; x: number; y: number; s?: number; lid?: number; lidRot?: number; squash?: number; label?: string; labelY?: number; labelSize?: number; seed?: number; children?: React.ReactNode };

export const SpamBox: React.FC<BoxProps> = ({ f, x, y, s = 1, lid = 0, lidRot = 0, squash = 1, label = "SPAM", labelY = -180, labelSize = 124, seed = 600, children }) => {
  const d = drawingOf(f);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ContactShadow x={20} y={0} rx={400} ry={50} opacity={0.65} />
      <g transform={squashT(squash)}>
        <Clay pts={superellipse(600, 80, 4, 48, 0, -400)} color={darken(CLAY.plum, 0.35)} d={d} seed={seed + 1} prints={0.2} rim={0} ao={0} gloss={0} />
        {children}
        <Clay pts={superellipse(640, 420, 7, 88, 0, -210)} color={CLAY.plum} d={d} seed={seed} lump={0.01} prints={0.5} rim={0.5} ao={0.32} gloss={0.18} />
        <Rope line={[[-290, -300], [290, -302]]} r={6} color={darken(CLAY.plum, 0.15)} d={d} seed={seed + 5} prints={0} rim={0.2} ao={0} gloss={0} />
        <Plate text={label} x={0} y={labelY} size={labelSize} d={d} seed={seed + 2} plate="#F4E3C4" ink={CLAY.red} minW={420} />
        <g transform={`translate(0 ${-430 - lid * 260}) rotate(${lidRot})`}>
          <Clay pts={superellipse(690, 80, 5, 64, 0, 0)} color={lighten(CLAY.plum, 0.06)} d={d} seed={seed + 3} prints={0.45} rim={0.5} ao={0.3} />
          <Clay pts={superellipse(130, 50, 4, 32, 0, -50)} color={darken(CLAY.plum, 0.1)} d={d} seed={seed + 4} prints={0.3} rim={0.3} ao={0.2} />
        </g>
      </g>
    </g>
  );
};

export type CottageProps = { f: number; x: number; y: number; s?: number; wall: string; roof: string; door?: string; seed: number; squash?: number; lit?: number; smoke?: boolean; doorOpen?: number };

export const Cottage: React.FC<CottageProps> = ({ f, x, y, s = 1, wall, roof, door = CLAY.teal, seed, squash = 1, lit = 1, smoke = true, doorOpen = 0 }) => {
  const d = drawingOf(f);
  if (squash <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ContactShadow x={14} y={0} rx={220} ry={32} opacity={0.6} />
      <g transform={squashT(squash)}>
        <Clay pts={superellipse(56, 110, 4, 32, 96, -350)} color={darken(roof, 0.15)} d={d} seed={seed + 1} />
        {smoke
          ? [0, 1, 2].map((k) => {
              const t = ((drawingOf(f) + k * 9) % 27) / 27;
              return <Clay key={k} pts={ellipse(18 + t * 22, 16 + t * 20, 24, 104 + t * 40, -420 - t * 140)} color="#EDE6DA" d={d} seed={seed + 90 + k} prints={0.15} rim={0.2} ao={0.1} opacity={0.9 * (1 - t)} />;
            })
          : null}
        <Clay pts={superellipse(310, 236, 6, 64, 0, -118)} color={wall} d={d} seed={seed} lump={0.015} />
        <Clay pts={chaikin([[-198, -214], [198, -214], [0, -404]], 3)} color={roof} d={d} seed={seed + 2} lump={0.015} />
        {[-1, 1].map((side) => (
          <g key={side}>
            <Clay pts={superellipse(70, 64, 5, 32, side * 98, -132)} color={darken(wall, 0.25)} d={d} seed={seed + 3 + side} prints={0.2} />
            <Clay pts={superellipse(52, 46, 5, 32, side * 98, -132)} color={mix(darken(wall, 0.5), CLAY.glass, lit)} d={d} seed={seed + 6 + side} prints={0.1} rim={0} ao={0.3} gloss={0.3} />
          </g>
        ))}
        <Clay pts={superellipse(92, 140, 3.4, 40, 0, -72)} color="#2E1D18" d={d} seed={seed + 9} prints={0} rim={0} ao={0} gloss={0} />
        <g transform={`translate(-46 0) scale(${1 - 0.85 * doorOpen} 1) translate(46 0)`}>
          <Clay pts={superellipse(92, 140, 3.4, 40, 0, -72)} color={door} d={d} seed={seed + 10} />
          <Clay pts={ellipse(8, 8, 14, 26, -70)} color={CLAY.mustard} d={d} seed={seed + 11} prints={0} />
        </g>
      </g>
    </g>
  );
};

export const Sun: React.FC<{ f: number; x: number; y: number; r?: number; seed?: number; wire?: boolean }> = ({ f, x, y, r = 80, seed = 700, wire = true }) => {
  const d = drawingOf(f);
  return (
    <g transform={`translate(${x} ${y})`}>
      {wire ? <line x1={0} y1={-r} x2={0} y2={-1400} stroke="rgba(60,50,40,0.45)" strokeWidth={2} /> : null}
      <circle r={r * 2.2} fill="url(#cl-glow)" opacity={0.55} />
      {Array.from({ length: 10 }, (_, k) => {
        const a = (k / 10) * TAU + d * 0.02;
        return <Clay key={k} pts={ellipse(r * 0.2, r * 0.2, 18, Math.cos(a) * r * 1.38, Math.sin(a) * r * 1.38)} color="#F0B640" d={d} seed={seed + k} prints={0.2} rim={0.2} ao={0.2} />;
      })}
      <Clay pts={ellipse(r, r, 44)} color="#F2B83E" d={d} seed={seed + 20} prints={0.45} rim={0.3} ao={0.25} gloss={0.3} />
      <Eyes d={d} seed={seed + 30} cy={-r * 0.12} gap={r * 0.36} r={r * 0.16} face="happy" brows={false} detail={false} blink />
      <Mouth d={d} seed={seed + 40} y={r * 0.3} w={r * 0.5} face="happy" />
    </g>
  );
};

export const Moon: React.FC<{ f: number; x: number; y: number; r?: number; seed?: number }> = ({ f, x, y, r = 84, seed = 760 }) => {
  const d = drawingOf(f);
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1={0} y1={-r} x2={0} y2={-1400} stroke="rgba(220,220,240,0.4)" strokeWidth={2} />
      <circle r={r * 2} fill="url(#cl-glow)" opacity={0.3} />
      <Clay pts={crescent(r)} color="#F3E7C2" d={d} seed={seed} prints={0.45} rim={0.4} ao={0.25} gloss={0.25} />
      <Rope line={quad([-r * 0.62, -r * 0.1], [-r * 0.5, r * 0.04], [-r * 0.36, -r * 0.1])} r={4} color={CLAY.pupil} d={d} seed={seed + 1} prints={0} rim={0} ao={0} gloss={0} />
      {[[-r * 2.2, -r * 0.6], [r * 1.6, r * 0.4], [-r * 1.4, r * 1.1]].map(([sx, sy], k) => (
        <Clay key={k} pts={chaikin(Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * TAU - Math.PI / 2;
          const rr = i % 2 ? 9 : 22;
          return [sx! + Math.cos(a) * rr, sy! + Math.sin(a) * rr] as Pt;
        }), 1)} color="#F6E2A0" d={d} seed={seed + 10 + k} prints={0} rim={0.2} ao={0.1} />
      ))}
    </g>
  );
};

export const CounterFlag: React.FC<{ f: number; x: number; y: number; s?: number; value: string; at: number; color?: string; seed?: number; pole?: number }> = ({ f, x, y, s = 1, value, at, color = CLAY.red, seed = 800, pole = 460 }) => {
  const d = drawingOf(f);
  const ps = at >= 0 ? pop(f, at, 8) : 1;
  const wave = Math.sin(d * 0.9) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ContactShadow x={10} y={0} rx={60} opacity={0.5} />
      <Rope line={[[0, 0], [0, -pole]]} r={12} color={CLAY.wood} d={d} seed={seed} />
      <Clay pts={ellipse(20, 20, 20, 0, -pole - 10)} color={CLAY.mustard} d={d} seed={seed + 1} />
      <Clay pts={chaikin([[8, -pole + 6], [300, -pole + 18 + wave], [292, -pole + 196 - wave], [8, -pole + 186]], 3)} color={color} d={d} seed={seed + 2} lump={0.015} prints={0.45} rim={0.45} ao={0.3} />
      <g transform={`translate(150 ${-pole + 102}) ${squashT(Math.max(0.01, ps))}`}>
        <ClayText text={value} x={0} y={46} size={132} color="#FFF1D6" d={d} seed={seed + 10 + value.length} />
      </g>
    </g>
  );
};

export const Road: React.FC<{ d: number; line: Pt[]; width: (t: number) => number; reveal?: number; seed?: number; color?: string }> = ({ d, line, width, reveal = 1, seed = 900, color = CLAY.road }) => {
  const n = Math.max(2, Math.round(line.length * clamp01(reveal)));
  if (reveal <= 0.01) return null;
  const part = line.slice(0, n);
  const ww = (t: number) => width((t * (n - 1)) / Math.max(1, line.length - 1));
  return (
    <g>
      <Clay pts={sausage(part, (t) => ww(t) * 1.06 + 6, 10).map(([px, py]) => [px + 8, py + 12] as Pt)} color="#3D3020" d={d} seed={seed + 1} prints={0} rim={0} ao={0} gloss={0} opacity={0.28} />
      <Clay pts={sausage(part, (t) => ww(t), 10)} color={color} d={d} seed={seed} lump={0.004} boil={1.4} prints={0.5} rim={0.35} ao={0.25} gloss={0.1} />
      {part.map((p, i) => (i % 3 === 1 && i < n - 1 ? <Clay key={i} pts={ellipse(ww(i / (n - 1)) * 0.16, ww(i / (n - 1)) * 0.06, 20, p[0], p[1])} color="#F6E7C8" d={d} seed={seed + 10 + i} prints={0} rim={0} ao={0.2} gloss={0.1} /> : null))}
    </g>
  );
};

export const ReplyCard: React.FC<{ f: number; x: number; y: number; s?: number; rot?: number; name: string; initials: string; subject: string; lines: string[]; seed?: number }> = ({ f, x, y, s = 1, rot = 0, name, initials, subject, lines, seed = 1000 }) => {
  const d = drawingOf(f);
  const j = jit(seed, d);
  const W = 860;
  const H = 520;
  return (
    <g transform={`translate(${r1(x + j.x)} ${r1(y + j.y)}) rotate(${rot + j.r}) scale(${s})`}>
      <ContactShadow x={24} y={H / 2 + 20} rx={W * 0.55} ry={40} opacity={0.4} />
      <Clay pts={superellipse(W, H, 6, 80, 12, 18)} color="#4A3826" d={d} seed={seed + 1} prints={0} rim={0} ao={0} gloss={0} opacity={0.35} />
      <Clay pts={superellipse(W, H, 6, 80)} color="#F7ECD6" d={d} seed={seed} lump={0.01} prints={0.4} rim={0.45} ao={0.25} gloss={0.25} />
      <Clay pts={ellipse(58, 58, 36, -W / 2 + 110, -H / 2 + 104)} color={CLAY.pink} d={d} seed={seed + 2} />
      <ClayText text={initials} x={-W / 2 + 110} y={-H / 2 + 120} size={46} color="#FFF4E2" d={d} seed={seed + 3} depth={2} />
      <ClayText text={name} x={-W / 2 + 196} y={-H / 2 + 104} size={58} color={CLAY.ink} d={d} seed={seed + 4} anchor="start" depth={3} />
      <ClayText text={subject} x={-W / 2 + 198} y={-H / 2 + 160} size={42} color="#7A6352" d={d} seed={seed + 5} anchor="start" weight={650} depth={2} prints={0.2} />
      <Rope line={[[-W / 2 + 60, -H / 2 + 206], [W / 2 - 60, -H / 2 + 204]]} r={3.5} color="#D9C6A2" d={d} seed={seed + 6} prints={0} rim={0} ao={0} gloss={0} />
      {lines.map((ln, i) => (
        <ClayText key={i} text={ln} x={-W / 2 + 62} y={-H / 2 + 310 + i * 104} size={82} color={CLAY.ink} d={d} seed={seed + 10 + i} anchor="start" depth={4} />
      ))}
    </g>
  );
};

export const ClayCaption: React.FC<{ f: number; words: Word[]; voAt: number; hide?: [number, number][]; top?: number; max?: number }> = ({ f, words, voAt, hide = [], top = 270, max = 4 }) => {
  if (hide.some(([a, b]) => f >= a && f < b)) return null;
  const t = on2(f) / 30 - voAt;
  const chunks = chunkWords(words, max);
  const cur = chunks.find((c, k) => t >= c.words[0]!.start - 0.08 && (k === chunks.length - 1 ? t <= c.words[c.words.length - 1]!.end + 0.6 : t < chunks[k + 1]!.words[0]!.start - 0.08));
  if (!cur) return null;
  const startF = Math.round((cur.words[0]!.start - 0.08 + voAt) * 30);
  const sq = pop(f, startF, 6);
  const d = drawingOf(f);
  const rad = Array.from({ length: 8 }, (_, i) => Math.round(30 + random(`cr${i}-${d % 3}`) * 18));
  const tilt = (random(`ct${d % 3}`) - 0.5) * 1.2;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          transform: `rotate(${tilt}deg) ${sq < 0.6 ? `scale(${sq})` : `scale(${1 / Math.sqrt(sq)}, ${sq})`}`,
          transformOrigin: "50% 100%",
          padding: "16px 34px 20px",
          borderRadius: `${rad[0]}px ${rad[1]}px ${rad[2]}px ${rad[3]}px / ${rad[4]}px ${rad[5]}px ${rad[6]}px ${rad[7]}px`,
          backgroundColor: "#F3E5C7",
          backgroundImage: `url(${staticFile(`${TEX}/prints.png`)}), radial-gradient(ellipse at 30% 20%, #FFF6E2 0%, #F3E5C7 50%, #DCC59C 100%)`,
          backgroundSize: "300px 300px, 100% 100%",
          backgroundPosition: `${(d % 3) * 3}px ${(d % 3) * 2}px, 0 0`,
          boxShadow: "0 8px 0 #C7AE86, 0 16px 26px rgba(40,22,10,0.38), inset 0 -8px 14px rgba(140,96,50,0.28), inset 0 6px 10px rgba(255,255,255,0.55)",
          maxWidth: 930,
          textAlign: "center",
          fontFamily: FONT.display,
          fontWeight: 800,
          fontSize: 60,
          lineHeight: 1.12,
          letterSpacing: "-0.02em",
        }}
      >
        {cur.words.map((w, k) => (
          <span key={k} style={{ color: t >= w.start - 0.03 ? CLAY.ink : "rgba(58,42,34,0.33)", textShadow: t >= w.start - 0.03 ? "0 2px 0 rgba(255,250,235,0.6), 0 -1px 0 rgba(60,30,10,0.25)" : "none" }}>
            {w.text}
            {k < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

export const ClayStage: React.FC<{ f: number; cam: { s: number; x: number; y: number }; shake?: number; children: React.ReactNode; overlay?: React.ReactNode; bg?: string }> = ({ f, cam, shake = 0, children, overlay, bg = "#6F8D55" }) => {
  const d = drawingOf(f);
  const sx = shake ? (random(`sx${d}`) - 0.5) * 18 * shake : 0;
  const sy = shake ? (random(`sy${d}`) - 0.5) * 14 * shake : 0;
  return (
    <AbsoluteFill style={{ background: bg }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <ClayDefs />
        <g transform={`translate(${r1(540 + sx)} ${r1(960 + sy)}) scale(${cam.s.toFixed(4)}) translate(${r1(-cam.x)} ${r1(-cam.y)})`}>{children}</g>
        <Lights d={d} />
        <ClayGradients />
      </svg>
      {overlay}
    </AbsoluteFill>
  );
};

export const Heart: React.FC<{ f: number; x: number; y: number; s?: number; seed?: number; color?: string }> = ({ f, x, y, s = 1, seed = 950, color = CLAY.red }) => {
  const d = drawingOf(f);
  const pts: Pt[] = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * TAU;
    return [16 * Math.pow(Math.sin(a), 3) * 4, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 4] as Pt;
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.max(0.01, s)})`}>
      <Clay pts={pts} color={color} d={d} seed={seed} prints={0.35} rim={0.4} ao={0.25} gloss={0.35} />
    </g>
  );
};

export const Mailbox: React.FC<{ f: number; x: number; y: number; s?: number; label?: string; flag?: number; seed?: number }> = ({ f, x, y, s = 1, label = "INBOX", flag = 0, seed = 980 }) => {
  const d = drawingOf(f);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ContactShadow x={10} y={0} rx={120} opacity={0.55} />
      <Rope line={[[0, 0], [0, -300]]} r={22} color={CLAY.wood} d={d} seed={seed} />
      <g transform={`translate(110 -420) rotate(${-90 * flag})`}>
        <Rope line={[[0, 0], [0, -120]]} r={9} color={darken(CLAY.steel, 0.2)} d={d} seed={seed + 1} prints={0} />
        <Clay pts={superellipse(80, 56, 4, 32, 40, -100)} color={CLAY.red} d={d} seed={seed + 2} />
      </g>
      <Clay pts={chaikin([[-170, -300], [170, -300], [170, -460], [120, -520], [-120, -520], [-170, -460]], 3)} color={CLAY.teal} d={d} seed={seed + 3} lump={0.01} />
      <Clay pts={superellipse(200, 150, 4, 40, -40, -405)} color={CLAY.tealDark} d={d} seed={seed + 4} prints={0.2} rim={0} ao={0.3} gloss={0} />
      <Plate text={label} x={0} y={-180} size={62} d={d} seed={seed + 5} plate="#F6E8CA" ink={CLAY.tealDark} />
    </g>
  );
};

export const MailinfraMark: React.FC<{ f: number; x: number; y: number; s?: number; seed?: number; color?: string }> = ({ f, x, y, s = 1, seed = 990, color = CLAY.blue }) => {
  const d = drawingOf(f);
  const w = 150;
  const h = 118;
  const r = 13;
  const box: Pt[] = [[-w / 2 + 16, -h / 2], [w / 2 - 16, -h / 2], [w / 2, -h / 2 + 16], [w / 2, h / 2 - 16], [w / 2 - 16, h / 2], [-w / 2 + 16, h / 2], [-w / 2, h / 2 - 16], [-w / 2, -h / 2 + 16], [-w / 2 + 16, -h / 2]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {box.slice(0, -1).map((p, i) => (
        <Rope key={i} line={[p, box[i + 1]!]} r={r} color={color} d={d} seed={seed + i} prints={0.3} />
      ))}
      <Rope line={[[-w / 2 + 14, -h / 2 + 16], [-20, 8], [0, 16], [20, 8], [w / 2 - 14, -h / 2 + 16]]} r={r} color={color} d={d} seed={seed + 20} prints={0.3} />
    </g>
  );
};

export const Scoop: React.FC<{ f: number; from: Pt; x: number; y: number; r: number; seed?: number; children?: React.ReactNode }> = ({ f, from, x, y, r, seed = 540, children }) => {
  const d = drawingOf(f);
  const mid: Pt = [(from[0] + x) / 2 - 50, (from[1] + y) / 2 - 70];
  const bowl: Pt[] = chaikin([[-160, -44], [160, -44], [138, 34], [74, 76], [-74, 76], [-138, 34]], 3);
  return (
    <g>
      <Rope line={quad(from, mid, [x, y - 44], 14)} r={(u) => 32 - u * 10} color={CLAY.steel} d={d} seed={seed} />
      <Clay pts={ellipse(40, 40, 28, from[0], from[1])} color={darken(CLAY.steel, 0.18)} d={d} seed={seed + 3} />
      <g transform={`translate(${x} ${y}) rotate(${r})`}>
        {children}
        <Clay pts={bowl} color="#7E95A1" d={d} seed={seed + 1} lump={0.01} />
        <Clay pts={superellipse(336, 36, 4, 40, 0, -46)} color="#A9BCC6" d={d} seed={seed + 2} />
      </g>
    </g>
  );
};
