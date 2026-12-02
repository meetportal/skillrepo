import type { ReactNode } from "react";
import { SANS, SERIF } from "../../lib/brand";
import { clamp, expoOut, inOut } from "../../v3/motion";

export type P = [number, number];
export type Pts = P[];

export const INK = "#EAF2FF";
export const PENCIL = "#9DBCF0";
export const DIM = "#86AEEF";
export const RED = "#F05468";
export const GREEN = "#30C898";
export const AMBER = "#F4C424";
export const WARM = "#F09C48";

export const length = (pts: Pts) => {
  let s = 0;
  for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]);
  return s;
};

export const partial = (pts: Pts, p: number): Pts => {
  if (p >= 1) return pts;
  if (p <= 0) return [pts[0]!];
  const target = length(pts) * p;
  const out: Pts = [pts[0]!];
  let s = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (s + d >= target) {
      const k = d === 0 ? 0 : (target - s) / d;
      out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
      return out;
    }
    out.push(b);
    s += d;
  }
  return out;
};

export const tip = (pts: Pts, p: number): P => {
  const q = partial(pts, p);
  return q[q.length - 1]!;
};

export const rect = (x: number, y: number, w: number, h: number): Pts => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
  [x, y],
];

export const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 64): Pts =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as P;
  });

export const circle = (cx: number, cy: number, r: number, n = 96) => arc(cx, cy, r, -Math.PI / 2, Math.PI * 1.5, n);

export const extend = (a: P, b: P, d: number): Pts => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const ux = (b[0] - a[0]) / l;
  const uy = (b[1] - a[1]) / l;
  return [
    [a[0] - ux * d, a[1] - uy * d],
    [b[0] + ux * d, b[1] + uy * d],
  ];
};

export const cloud = (cx: number, cy: number, rx: number, ry: number, bumps: number): Pts => {
  const out: Pts = [];
  for (let k = 0; k < bumps; k++) {
    const a0 = (k / bumps) * Math.PI * 2;
    const a1 = ((k + 1) / bumps) * Math.PI * 2;
    for (let j = 0; j <= 10; j++) {
      const s = j / 10;
      const a = a0 + (a1 - a0) * s;
      const bulge = 1 + 0.09 * Math.sin(Math.PI * s);
      out.push([cx + Math.cos(a) * rx * bulge, cy + Math.sin(a) * ry * bulge]);
    }
  }
  return out;
};

export const toPoints = (pts: Pts) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

export type StrokeProps = {
  pts: Pts;
  f: number;
  at: number;
  dur?: number;
  w?: number;
  color?: string;
  pencil?: boolean;
  dash?: string;
  opacity?: number;
  fill?: string;
  fillAt?: number;
  fillOpacity?: number;
  ease?: (t: number) => number;
};

export const Stroke = ({ pts, f, at, dur = 12, w = 3, color = INK, pencil = false, dash, opacity = 1, fill, fillAt, fillOpacity = 0.25, ease = inOut }: StrokeProps) => {
  if (f < at) return null;
  const p = ease(clamp((f - at) / dur));
  const q = partial(pts, p);
  const base = pencil ? 0.42 * (1 - 0.45 * clamp((f - at - dur - 20) / 30)) : 1;
  const fp = fill && fillAt !== undefined ? clamp((f - fillAt) / 10) : 0;
  return (
    <g opacity={opacity}>
      {fp > 0 && <polygon points={toPoints(pts)} fill={fill} opacity={fp * fillOpacity} />}
      <polyline points={toPoints(q)} fill="none" stroke={color} strokeWidth={pencil ? Math.min(w, 1.8) : w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} opacity={base} />
    </g>
  );
};

export const Head = ({ at, dir, f, start, size = 22, color = INK }: { at: P; dir: P; f: number; start: number; size?: number; color?: string }) => {
  const p = expoOut(clamp((f - start) / 6));
  if (p <= 0) return null;
  const l = Math.hypot(dir[0], dir[1]) || 1;
  const ux = dir[0] / l;
  const uy = dir[1] / l;
  const s = size * p;
  const a: P = [at[0] - ux * s - uy * s * 0.32, at[1] - uy * s + ux * s * 0.32];
  const b: P = [at[0] - ux * s + uy * s * 0.32, at[1] - uy * s - ux * s * 0.32];
  return <polygon points={toPoints([at, a, b])} fill={color} />;
};

export const Arrow = ({ a, b, f, at, dur = 10, w = 3, color = INK, size = 24 }: { a: P; b: P; f: number; at: number; dur?: number; w?: number; color?: string; size?: number }) => (
  <g>
    <Stroke pts={[a, b]} f={f} at={at} dur={dur} w={w} color={color} />
    <Head at={b} dir={[b[0] - a[0], b[1] - a[1]]} f={f} start={at + dur - 2} size={size} color={color} />
  </g>
);

export type TextProps = {
  f: number;
  at: number;
  x: number;
  y: number;
  text: string;
  size: number;
  weight?: number;
  serif?: boolean;
  anchor?: "start" | "middle" | "end";
  color?: string;
  dur?: number;
  outline?: boolean;
  track?: number;
  rotate?: number;
  hold?: number;
};

const textId = (text: string, x: number, y: number, at: number) => `dt${Math.round(x)}_${Math.round(y)}_${Math.round(at)}_${text.replace(/[^A-Za-z0-9]/g, "")}`;

export const DText = ({ f, at, x, y, text, size, weight = 800, serif = false, anchor = "middle", color = INK, dur = 18, outline = false, track = -0.01, rotate = 0 }: TextProps) => {
  if (f < at) return null;
  const d = Math.min(dur, 12);
  const p = expoOut(clamp((f - at) / d));
  const w = text.length * size * (serif ? 0.56 : 0.72) * (1 + Math.max(0, track)) + size * 0.4;
  const left = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x - size * 0.2;
  const id = textId(text, x, y, at);
  const edge = left + w * p;
  return (
    <g transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}>
      <clipPath id={id} clipPathUnits="userSpaceOnUse">
        <rect x={left - size * 0.3} y={y - size * 1.2} width={(w + size * 0.3) * p + 1} height={size * 1.7} />
      </clipPath>
      <text
        x={x}
        y={y}
        clipPath={p < 1 ? `url(#${id})` : undefined}
        fontFamily={serif ? SERIF : SANS}
        fontStyle={serif ? "italic" : "normal"}
        fontWeight={serif ? 600 : weight}
        fontSize={size}
        letterSpacing={`${track}em`}
        textAnchor={anchor}
        fill={outline ? "none" : color}
        stroke={outline ? color : "none"}
        strokeWidth={outline ? Math.max(2, size * 0.018) : 0}
        strokeLinejoin="round"
      >
        {text}
      </text>
      {p < 0.98 && <line x1={edge} y1={y - size * 0.95} x2={edge} y2={y + size * 0.22} stroke={color} strokeWidth={Math.max(2, size * 0.03)} strokeLinecap="round" opacity={0.85 * (1 - p)} />}
    </g>
  );
};

export const Type = ({ f, at, x, y, text, size, weight = 600, serif = false, anchor = "start", color = INK, cps = 1.6 }: { f: number; at: number; x: number; y: number; text: string; size: number; weight?: number; serif?: boolean; anchor?: "start" | "middle" | "end"; color?: string; cps?: number }) => {
  if (f < at) return null;
  const n = Math.min(text.length, Math.floor((f - at) * cps) + 1);
  return (
    <text x={x} y={y} fontFamily={serif ? SERIF : SANS} fontStyle={serif ? "italic" : "normal"} fontWeight={weight} fontSize={size} textAnchor={anchor} fill={color}>
      {text.slice(0, n)}
    </text>
  );
};

export const Dim = ({ a, b, off, f, at, label, size = 42, color = DIM }: { a: P; b: P; off: number; f: number; at: number; label?: string; size?: number; color?: string }) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const ux = (b[0] - a[0]) / l;
  const uy = (b[1] - a[1]) / l;
  const nx = -uy;
  const ny = ux;
  const a2: P = [a[0] + nx * off, a[1] + ny * off];
  const b2: P = [b[0] + nx * off, b[1] + ny * off];
  const m: P = [(a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2];
  const sgn = Math.sign(off) || 1;
  const ext = (p: P, q: P): Pts => [
    [p[0] + nx * sgn * 10, p[1] + ny * sgn * 10],
    [q[0] + nx * sgn * 18, q[1] + ny * sgn * 18],
  ];
  const angle = (Math.atan2(uy, ux) * 180) / Math.PI;
  const flip = angle > 90 || angle < -90 ? 180 : 0;
  return (
    <g>
      <Stroke pts={ext(a, a2)} f={f} at={at} dur={6} w={1.8} color={color} />
      <Stroke pts={ext(b, b2)} f={f} at={at} dur={6} w={1.8} color={color} />
      <Stroke pts={[m, a2]} f={f} at={at + 4} dur={10} w={2} color={color} />
      <Stroke pts={[m, b2]} f={f} at={at + 4} dur={10} w={2} color={color} />
      <Head at={a2} dir={[a2[0] - m[0], a2[1] - m[1]]} f={f} start={at + 12} size={20} color={color} />
      <Head at={b2} dir={[b2[0] - m[0], b2[1] - m[1]]} f={f} start={at + 12} size={20} color={color} />
      {label && (
        <g transform={`translate(${m[0] + nx * sgn * (size * 0.45)} ${m[1] + ny * sgn * (size * 0.45)}) rotate(${angle + flip})`}>
          <DText f={f} at={at + 8} x={0} y={sgn > 0 === (flip === 0) ? size * 0.75 : -size * 0.2} text={label} size={size} serif color={color} dur={14} />
        </g>
      )}
    </g>
  );
};

export const Callout = ({ from, to, f, at, text, size = 46, color = INK, anchor = "start", lines }: { from: P; to: P; f: number; at: number; text: string; size?: number; color?: string; anchor?: "start" | "end"; lines?: string[] }) => {
  const shoulder: P = [to[0] + (anchor === "start" ? -40 : 40), to[1]];
  const dot = expoOut(clamp((f - at) / 6));
  const rows = lines ?? [text];
  return (
    <g>
      {dot > 0 && <circle cx={from[0]} cy={from[1]} r={7 * dot} fill={color} />}
      <Stroke pts={[from, shoulder, to]} f={f} at={at + 2} dur={10} w={2} color={color} />
      {rows.map((r, i) => (
        <DText key={r} f={f} at={at + 8 + i * 4} x={to[0] + (anchor === "start" ? 12 : -12)} y={to[1] + size * 0.32 + i * size * 1.1} text={r} size={size} serif anchor={anchor} color={color} dur={14} />
      ))}
    </g>
  );
};

export const Hatch = ({ x, y, w, h, gap = 22, f, at, dur = 16, color = INK, opacity = 0.45 }: { x: number; y: number; w: number; h: number; gap?: number; f: number; at: number; dur?: number; color?: string; opacity?: number }) => {
  const segs: Pts[] = [];
  for (let c = gap; c < w + h; c += gap) {
    const a: P = [x + Math.max(0, c - h), y + Math.min(h, c)];
    const b: P = [x + Math.min(w, c), y + Math.max(0, c - w)];
    segs.push([a, b]);
  }
  return (
    <g opacity={opacity}>
      {segs.map((s, i) => (
        <Stroke key={i} pts={s} f={f} at={at + (i / segs.length) * dur} dur={5} w={1.6} color={color} />
      ))}
    </g>
  );
};

export const envelope = (x: number, y: number, w: number, h: number): Pts[] => [
  rect(x, y, w, h),
  [
    [x, y],
    [x + w / 2, y + h * 0.58],
    [x + w, y],
  ],
];

export const Envelope = ({ x, y, w, h, f, at, dur = 8, w0 = 2.6, color = INK, fill, fillAt }: { x: number; y: number; w: number; h: number; f: number; at: number; dur?: number; w0?: number; color?: string; fill?: string; fillAt?: number }) => {
  const [box, flap] = envelope(x, y, w, h);
  return (
    <g>
      <Stroke pts={box!} f={f} at={at} dur={dur} w={w0} color={color} fill={fill} fillAt={fillAt} fillOpacity={0.55} />
      <Stroke pts={flap!} f={f} at={at + dur * 0.6} dur={dur * 0.7} w={w0} color={color} />
    </g>
  );
};

export const Group = ({ children, transform, opacity }: { children: ReactNode; transform?: string; opacity?: number }) => (
  <g transform={transform} opacity={opacity}>
    {children}
  </g>
);
