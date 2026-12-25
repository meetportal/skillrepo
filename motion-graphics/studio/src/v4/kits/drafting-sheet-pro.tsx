import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { chunkWords, EASE, FONT, type Word } from "./premium";

export const BP = {
  paper: "#0C5A7C",
  paperHi: "#12729A",
  paperLo: "#08435E",
  paperB: "#0E6489",
  ink: "#F3FAFF",
  inkSoft: "rgba(236,248,255,0.72)",
  pencil: "rgba(214,238,255,0.34)",
  grid: "rgba(220,242,255,0.07)",
  red: "#FF5B4F",
  redDeep: "#D8342B",
  warm: "#FFC765",
  warmCore: "#FFF1C9",
  hot: "#FF9A3D",
  dead: "rgba(150,186,204,0.5)",
  live: "#BFF3FF",
  green: "#6FF0A2",
  greenDeep: "#1E9A5F",
  navy: "#06283A",
  desk: "#3B2414",
};

export const TEX = "vo/120-english-blueprint";

export type Pt = [number, number];

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const jit = (seed: string, i: number) => random(`${seed}-${i}`) * 2 - 1;

const widthCache = new Map<string, number>();
export const measure = (text: string, size: number, weight = 600, family = FONT.display, tracking = 0) => {
  const key = `${family}|${weight}|${text}`;
  let unit = widthCache.get(key);
  if (unit === undefined) {
    const ctx = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
    if (!ctx) return text.length * size * 0.6;
    const font = `${weight} 100px "${family}"`;
    ctx.font = font;
    unit = ctx.measureText(text).width / 100;
    if (document.fonts.check(font)) widthCache.set(key, unit);
  }
  return unit * size + tracking * size * text.length;
};

export const spline = (pts: Pt[], step = 8): Pt[] => {
  if (pts.length < 3) return pts;
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[Math.min(pts.length - 1, i + 2)]!;
    const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const at = (k: 0 | 1) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t);
      out.push([at(0), at(1)]);
    }
  }
  out.push(pts[pts.length - 1]!);
  return out;
};

export type Tool = "pen" | "pencil" | "none";
export type Tone = { color: string; glow?: number; glowColor?: string; opacity?: number };
type Base = { id: string; at: number; dur: number; tool: Tool };
export type LineMark = Base & { kind: "line"; pts: Pt[]; len: number[]; w: number; color: string; dash?: string; opacity: number; tone?: (f: number) => Tone; fadeAt?: number };
export type TextMark = Base & { kind: "text"; text: string; x: number; y: number; size: number; family: string; weight: number; color: string; tracking: number; anchor: "start" | "middle" | "end"; rot: number; hand: boolean; tone?: (f: number) => Tone };
export type FillMark = Base & { kind: "fill"; d: string; color: string; opacity: number; tone?: (f: number) => Tone };
export type Mark = LineMark | TextMark | FillMark;

const lengths = (pts: Pt[]) => {
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  return len;
};

export type LineOpts = { w?: number; color?: string; dash?: string; opacity?: number; tool?: Tool; tone?: (f: number) => Tone; smooth?: boolean; wobble?: number; fadeAt?: number };

export const line = (id: string, at: number, dur: number, raw: Pt[], o: LineOpts = {}): LineMark => {
  const base = o.smooth ? spline(raw) : raw;
  const wob = o.wobble ?? 0;
  const pts = wob ? base.map(([x, y], i): Pt => [x + jit(`${id}x`, i) * wob, y + jit(`${id}y`, i) * wob]) : base;
  return { kind: "line", id, at, dur, pts, len: lengths(pts), w: o.w ?? 3.2, color: o.color ?? BP.ink, dash: o.dash, opacity: o.opacity ?? 1, tool: o.tool ?? "pen", tone: o.tone, fadeAt: o.fadeAt };
};

export const pencil = (id: string, at: number, dur: number, raw: Pt[], fadeAt?: number) => {
  const [a, b] = [raw[0]!, raw[raw.length - 1]!];
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  const over = 18;
  const ext: Pt[] = raw.length === 2 ? [[a[0] - (dx / l) * over, a[1] - (dy / l) * over], [b[0] + (dx / l) * over, b[1] + (dy / l) * over]] : raw;
  return line(id, at, dur, ext, { w: 1.6, color: BP.pencil, tool: "none", fadeAt });
};

export type TextOpts = { size?: number; family?: string; weight?: number; color?: string; tracking?: number; anchor?: "start" | "middle" | "end"; rot?: number; tool?: Tool; hand?: boolean; tone?: (f: number) => Tone };

export const text = (id: string, at: number, dur: number, s: string, x: number, y: number, o: TextOpts = {}): TextMark => ({
  kind: "text",
  id,
  at,
  dur,
  text: s,
  x,
  y,
  size: o.size ?? 56,
  family: o.family ?? FONT.display,
  weight: o.weight ?? 620,
  color: o.color ?? BP.ink,
  tracking: o.tracking ?? 0.04,
  anchor: o.anchor ?? "start",
  rot: o.rot ?? 0,
  hand: o.hand ?? false,
  tool: o.tool ?? "pen",
  tone: o.tone,
});

export const fill = (id: string, at: number, dur: number, d: string, color: string, opacity = 1, tone?: (f: number) => Tone): FillMark => ({ kind: "fill", id, at, dur, d, color, opacity, tool: "none", tone });

export const rectPts = (x: number, y: number, w: number, h: number): Pt[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
  [x, y - 1.6],
];

export const rect = (id: string, at: number, dur: number, x: number, y: number, w: number, h: number, o: LineOpts = {}) => line(id, at, dur, rectPts(x, y, w, h), o);

export const circlePts = (cx: number, cy: number, r: number, start = -Math.PI / 2, turns = 1, n = 36): Pt[] =>
  Array.from({ length: Math.round(n * turns) + 1 }, (_, i): Pt => {
    const a = start + (i / Math.round(n * turns)) * Math.PI * 2 * turns;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });

export const hatch = (id: string, at: number, dur: number, x: number, y: number, w: number, h: number, gap = 16, o: LineOpts = {}): LineMark[] => {
  const out: LineMark[] = [];
  const n = Math.ceil((w + h) / gap);
  for (let i = 1; i < n; i++) {
    const d = i * gap;
    const a: Pt = d <= h ? [x, y + d] : [x + d - h, y + h];
    const b: Pt = d <= w ? [x + d, y] : [x + w, y + d - w];
    out.push(line(`${id}-${i}`, at + (i / n) * dur * 0.7, Math.max(2, dur * 0.3), [a, b], { w: 1.5, opacity: 0.6, tool: "none", ...o }));
  }
  return out;
};

export const cloudPts = (cx: number, cy: number, rx: number, ry: number, bumps = 12, seed = "c"): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i < bumps; i++) {
    const a0 = (i / bumps) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / bumps) * Math.PI * 2 - Math.PI / 2;
    const p0: Pt = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    const p1: Pt = [cx + Math.cos(a1) * rx, cy + Math.sin(a1) * ry];
    const mx = (p0[0] + p1[0]) / 2;
    const my = (p0[1] + p1[1]) / 2;
    const ox = mx - cx;
    const oy = my - cy;
    const ol = Math.hypot(ox, oy) || 1;
    const bulge = (Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 2) * (0.85 + jit(seed, i) * 0.15);
    for (let j = 0; j <= 8; j++) {
      const t = j / 8;
      const bx = p0[0] + (p1[0] - p0[0]) * t;
      const by = p0[1] + (p1[1] - p0[1]) * t;
      const b = Math.sin(t * Math.PI) * bulge;
      out.push([bx + (ox / ol) * b, by + (oy / ol) * b]);
    }
  }
  return out;
};

export const arrowHead = (id: string, at: number, tip: Pt, from: Pt, size = 22, color: string = BP.ink): FillMark => {
  const dx = tip[0] - from[0];
  const dy = tip[1] - from[1];
  const l = Math.hypot(dx, dy) || 1;
  const ux = dx / l;
  const uy = dy / l;
  const bx = tip[0] - ux * size;
  const by = tip[1] - uy * size;
  const nx = -uy * size * 0.34;
  const ny = ux * size * 0.34;
  return fill(id, at, 4, `M${tip[0]} ${tip[1]} L${bx + nx} ${by + ny} L${bx - nx} ${by - ny} Z`, color);
};

export const dim = (id: string, at: number, a: Pt, b: Pt, off: number, label: string, o: { size?: number; color?: string } = {}): Mark[] => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l;
  const ny = dx / l;
  const A: Pt = [a[0] + nx * off, a[1] + ny * off];
  const B: Pt = [b[0] + nx * off, b[1] + ny * off];
  const color = o.color ?? BP.inkSoft;
  const size = o.size ?? 38;
  const rot = (Math.atan2(dy, dx) * 180) / Math.PI;
  const mx = (A[0] + B[0]) / 2 + nx * -14;
  const my = (A[1] + B[1]) / 2 + ny * -14;
  return [
    line(`${id}-e1`, at, 6, [[a[0] + nx * 8, a[1] + ny * 8], [a[0] + nx * (off + 14), a[1] + ny * (off + 14)]], { w: 1.8, color, tool: "none" }),
    line(`${id}-e2`, at + 2, 6, [[b[0] + nx * 8, b[1] + ny * 8], [b[0] + nx * (off + 14), b[1] + ny * (off + 14)]], { w: 1.8, color, tool: "none" }),
    line(`${id}-d`, at + 4, 14, [A, B], { w: 2, color }),
    arrowHead(`${id}-h1`, at + 6, A, B, 20, color),
    arrowHead(`${id}-h2`, at + 16, B, A, 20, color),
    text(`${id}-t`, at + 12, 12, label, mx, my, { size, anchor: "middle", rot, color, weight: 560, tracking: 0.08, tool: "none" }),
  ];
};

export const callout = (id: string, at: number, from: Pt, elbow: Pt, label: string, o: { size?: number; color?: string; tool?: Tool; hand?: boolean; weight?: number; dur?: number } = {}): Mark[] => {
  const color = o.color ?? BP.ink;
  const size = o.size ?? 48;
  const right = elbow[0] >= from[0];
  const shoulder: Pt = [elbow[0] + (right ? 46 : -46), elbow[1]];
  const tool = o.tool ?? "pen";
  return [
    fill(`${id}-dot`, at, 3, `M${from[0] + 7} ${from[1]} A7 7 0 1 0 ${from[0] - 7} ${from[1]} A7 7 0 1 0 ${from[0] + 7} ${from[1]} Z`, color),
    line(`${id}-l`, at + 1, 12, [from, elbow, shoulder], { w: o.hand ? 4.5 : 2.6, color, tool, wobble: o.hand ? 1.2 : 0 }),
    text(`${id}-t`, at + 13, o.dur ?? 16, label, shoulder[0] + (right ? 14 : -14), elbow[1] + size * 0.34, { size, color, anchor: right ? "start" : "end", tool, family: o.hand ? FONT.hand : FONT.display, weight: o.weight ?? (o.hand ? 700 : 640), tracking: o.hand ? 0.02 : 0.05, hand: o.hand }),
  ];
};

export const progress = (f: number, m: Mark) => {
  const u = clamp01((f - m.at) / Math.max(1, m.dur));
  if (m.kind === "text") return u;
  if (m.kind === "fill") return EASE.out(u);
  return EASE.inOut(u) * 0.6 + u * 0.4;
};

const pointAt = (m: LineMark, k: number): { i: number; p: Pt } => {
  const total = m.len[m.len.length - 1]!;
  const target = total * clamp01(k);
  let i = 1;
  while (i < m.len.length - 1 && m.len[i]! < target) i++;
  const a = m.pts[i - 1]!;
  const b = m.pts[i] ?? a;
  const u = clamp01((target - m.len[i - 1]!) / Math.max(0.001, m.len[i]! - m.len[i - 1]!));
  return { i, p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u] };
};

const textWidth = (m: TextMark) => measure(m.text, m.size, m.weight, m.family, m.tracking);

const textLeft = (m: TextMark) => {
  const w = textWidth(m);
  return m.anchor === "middle" ? -w / 2 : m.anchor === "end" ? -w : 0;
};

export const tipOf = (m: Mark, k: number): Pt => {
  if (m.kind === "line") return pointAt(m, k).p;
  if (m.kind === "fill") return [0, 0];
  const w = textWidth(m);
  const n = Math.max(1, m.text.replace(/ /gu, "").length);
  const lx = textLeft(m) + w * k;
  const ly = -m.size * 0.3 + Math.sin(k * n * Math.PI * 2) * m.size * 0.24;
  const a = (m.rot * Math.PI) / 180;
  return [m.x + lx * Math.cos(a) - ly * Math.sin(a), m.y + lx * Math.sin(a) + ly * Math.cos(a)];
};

const partial = (m: LineMark, k: number) => {
  if (k >= 1) return `M${m.pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L")}`;
  const { i, p } = pointAt(m, k);
  const pts = [...m.pts.slice(0, i), p];
  if (pts.length < 2) return "";
  return `M${pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L")}`;
};

const LineInk: React.FC<{ m: LineMark; k: number; f: number }> = ({ m, k, f }) => {
  const d = partial(m, k);
  if (!d) return null;
  const tone = m.tone?.(f);
  const color = tone?.color ?? m.color;
  const glow = tone?.glow ?? 0;
  const fade = m.fadeAt === undefined ? 1 : 1 - clamp01((f - m.fadeAt) / 18);
  if (fade <= 0) return null;
  const op = m.opacity * (tone?.opacity ?? 1) * fade;
  return (
    <g opacity={op}>
      {glow > 0 ? <path d={d} fill="none" stroke={tone?.glowColor ?? color} strokeWidth={m.w * 3.2} strokeLinecap="round" strokeLinejoin="round" opacity={0.22 * glow} /> : null}
      <path d={d} fill="none" stroke={color} strokeWidth={m.w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={m.dash} />
    </g>
  );
};

const letterX = (m: TextMark) => {
  const xs: number[] = [];
  let x = 0;
  for (const ch of m.text) {
    xs.push(x);
    x += measure(ch, m.size, m.weight, m.family) + m.tracking * m.size;
  }
  return xs;
};

const TextInk: React.FC<{ m: TextMark; k: number; f: number }> = ({ m, k, f }) => {
  const w = textWidth(m);
  const left = textLeft(m);
  const edge = k >= 1 ? w + m.size : w * k;
  const id = `ds-c-${m.id}`;
  const tone = m.tone?.(f);
  const color = tone?.color ?? m.color;
  const op = tone?.opacity ?? 1;
  const xs = m.hand ? letterX(m) : [];
  return (
    <g transform={`translate(${m.x} ${m.y}) rotate(${m.rot})`} opacity={op}>
      {k < 1 ? (
        <clipPath id={id}>
          <path d={`M${left - m.size} ${-m.size * 1.5} L${left + edge + m.size * 0.12} ${-m.size * 1.5} L${left + edge - m.size * 0.06} ${m.size * 0.7} L${left - m.size} ${m.size * 0.7} Z`} />
        </clipPath>
      ) : null}
      <g clipPath={k < 1 ? `url(#${id})` : undefined} fill={color} fontFamily={m.family} fontWeight={m.weight}>
        {m.hand ? (
          [...m.text].map((ch, i) => (
            <text
              key={i}
              fontSize={m.size}
              transform={`translate(${(left + xs[i]! + jit(`${m.id}x`, i) * m.size * 0.012).toFixed(2)} ${(jit(`${m.id}y`, i) * m.size * 0.03).toFixed(2)}) rotate(${(jit(`${m.id}r`, i) * 3).toFixed(2)})`}
            >
              {ch}
            </text>
          ))
        ) : (
          <text fontSize={m.size} x={left} y={0} style={{ letterSpacing: `${m.tracking}em` }}>
            {m.text}
          </text>
        )}
      </g>
    </g>
  );
};

const FillInk: React.FC<{ m: FillMark; k: number; f: number }> = ({ m, k, f }) => {
  const tone = m.tone?.(f);
  return <path d={m.d} fill={tone?.color ?? m.color} opacity={m.opacity * k * (tone?.opacity ?? 1)} />;
};

export const Ink: React.FC<{ f: number; marks: Mark[] }> = ({ f, marks }) => (
  <g>
    {marks.map((m) => {
      if (f < m.at) return null;
      const k = progress(f, m);
      if (k <= 0) return null;
      if (m.kind === "line") return <LineInk key={m.id} m={m} k={k} f={f} />;
      if (m.kind === "text") return <TextInk key={m.id} m={m} k={k} f={f} />;
      return <FillInk key={m.id} m={m} k={k} f={f} />;
    })}
  </g>
);

export type Pose = { x: number; y: number; lift: number; lean: number; show: number };
export type Rest = { from: number; to: number; x: number; y: number };

const rawPose = (f: number, marks: Mark[], home: Pt): Omit<Pose, "lean" | "show"> => {
  const active = marks.filter((m) => m.at <= f && f < m.at + m.dur).pop();
  if (active) {
    const [x, y] = tipOf(active, progress(f, active));
    const bob = active.kind === "text" ? Math.max(0, Math.sin(progress(f, active) * active.text.length * Math.PI * 2)) * 5 : 0;
    return { x, y, lift: bob };
  }
  const prev = marks.filter((m) => m.at + m.dur <= f).sort((a, b) => a.at + a.dur - (b.at + b.dur)).pop();
  const next = marks.filter((m) => m.at > f).sort((a, b) => a.at - b.at)[0];
  const from: Pt = prev ? tipOf(prev, 1) : home;
  const end = prev ? prev.at + prev.dur : -999;
  const up = EASE.out(clamp01((f - end) / 9));
  let pose = { x: from[0] + 40 * up, y: from[1] + 30 * up, lift: 60 * up };
  if (prev && f - end > 50) {
    const u = EASE.inOut(clamp01((f - end - 50) / 30));
    pose = { x: pose.x + (home[0] - pose.x) * u, y: pose.y + (home[1] - pose.y) * u, lift: pose.lift + (90 - pose.lift) * u };
  }
  if (next) {
    const n = tipOf(next, 0);
    const dist = Math.hypot(n[0] - pose.x, n[1] - pose.y);
    const travel = Math.min(next.at - Math.max(end, f - 200), Math.max(6, Math.min(24, dist * 0.03)));
    const u = clamp01((f - (next.at - travel)) / Math.max(1, travel));
    const e = EASE.inOut(u);
    pose = { x: pose.x + (n[0] - pose.x) * e, y: pose.y + (n[1] - pose.y) * e, lift: pose.lift * (1 - e) + Math.sin(u * Math.PI) * Math.min(60, dist * 0.06) };
  }
  return pose;
};

export const poseAt = (f: number, marks: Mark[], tool: Tool, home: Pt, windows: [number, number][]): Pose => {
  const own = marks.filter((m) => m.tool === tool);
  const a = rawPose(f, own, home);
  const b = rawPose(f - 1.5, own, home);
  const idle = clamp01(a.lift / 50);
  let show = 0;
  for (const [s, e] of windows) show = Math.max(show, Math.min(clamp01((f - s) / 10), clamp01((e - f) / 10)));
  return { x: a.x + Math.sin(f / 17) * 4 * idle, y: a.y + Math.sin(f / 13 + 1) * 3 * idle, lift: a.lift, lean: Math.max(-1, Math.min(1, (a.x - b.x) / 80)), show: EASE.inOut(show) };
};

const FULL: React.CSSProperties = { position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" };

const toolShadow = (h: number, len: number, angle: number) => {
  const rad = (angle * Math.PI) / 180;
  const near: Pt = [h * 0.55, h * 0.7];
  const far: Pt = [Math.cos(rad) * len + 120 + h * 0.55, Math.sin(rad) * len + 170 + h * 0.7];
  const nx = -Math.sin(rad);
  const ny = Math.cos(rad);
  return `M${near[0] + nx * 4} ${near[1] + ny * 4} L${far[0] + nx * 26} ${far[1] + ny * 26} L${far[0] - nx * 26} ${far[1] - ny * 26} L${near[0] - nx * 4} ${near[1] - ny * 4} Z`;
};

export const TechPen: React.FC<{ s: Pose; angle?: number; scale?: number }> = ({ s, angle = 30, scale = 1 }) => {
  if (s.show <= 0.001) return null;
  const deg = angle + s.lean * 6;
  const h = s.lift;
  const slide = (1 - s.show) * 900;
  return (
    <svg width={1} height={1} style={{ ...FULL, left: s.x + slide * 0.8, top: s.y + slide * 0.6, opacity: Math.min(1, s.show * 2) }}>
      <defs>
        <filter id="ds-pen-s" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={9 + h * 0.1} />
        </filter>
        <linearGradient id="ds-barrel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B0C0E" />
          <stop offset="0.18" stopColor="#5D6168" />
          <stop offset="0.3" stopColor="#24262A" />
          <stop offset="0.75" stopColor="#0A0A0C" />
          <stop offset="1" stopColor="#2A2C30" />
        </linearGradient>
        <linearGradient id="ds-chrome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6E737A" />
          <stop offset="0.22" stopColor="#FFFFFF" />
          <stop offset="0.45" stopColor="#B9BEC4" />
          <stop offset="0.78" stopColor="#4C5056" />
          <stop offset="1" stopColor="#9FA4AA" />
        </linearGradient>
        <linearGradient id="ds-band" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7A1410" />
          <stop offset="0.25" stopColor="#F2655A" />
          <stop offset="1" stopColor="#5E0E0A" />
        </linearGradient>
      </defs>
      <g transform={`scale(${scale})`}>
        <path d={toolShadow(h, 640, deg)} fill="#020B12" opacity={0.42 - h * 0.002} filter="url(#ds-pen-s)" />
        <g transform={`translate(${h * 0.1} ${-h * 0.35}) rotate(${deg}) scale(${1 + h * 0.0008})`}>
          <rect x={0} y={-1.4} width={16} height={2.8} fill="#D9DDE2" />
          <path d="M16 -3 L40 -6 L40 6 L16 3 Z" fill="url(#ds-chrome)" />
          <path d="M40 -7 L92 -17 L92 17 L40 7 Z" fill="url(#ds-chrome)" />
          <rect x={92} y={-19} width={14} height={38} rx={2} fill="url(#ds-chrome)" />
          <path d="M106 -21 L330 -24 L330 24 L106 21 Z" fill="url(#ds-barrel)" />
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={118 + i * 11} y={-22.5} width={3.5} height={45} fill="#000" opacity={0.5} />
          ))}
          <rect x={330} y={-25} width={22} height={50} fill="url(#ds-band)" />
          <path d="M352 -25 L640 -27 Q652 -27 652 -16 L652 16 Q652 27 640 27 L352 25 Z" fill="url(#ds-barrel)" />
          <path d="M380 -30 L600 -32 Q610 -32 610 -24 L610 -20 L388 -22 Q378 -23 380 -30 Z" fill="url(#ds-chrome)" />
        </g>
      </g>
    </svg>
  );
};

export const RedPencil: React.FC<{ s: Pose; angle?: number }> = ({ s, angle = 34 }) => {
  if (s.show <= 0.001) return null;
  const deg = angle + s.lean * 6;
  const h = s.lift;
  const slide = (1 - s.show) * 900;
  return (
    <svg width={1} height={1} style={{ ...FULL, left: s.x + slide * 0.8, top: s.y + slide * 0.6, opacity: Math.min(1, s.show * 2) }}>
      <defs>
        <filter id="ds-pc-s" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={9 + h * 0.1} />
        </filter>
        <linearGradient id="ds-pc-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7E0F0B" />
          <stop offset="0.2" stopColor="#F0453A" />
          <stop offset="0.34" stopColor="#FF8C80" />
          <stop offset="0.42" stopColor="#D92A20" />
          <stop offset="0.7" stopColor="#A9170F" />
          <stop offset="1" stopColor="#5B0906" />
        </linearGradient>
        <linearGradient id="ds-pc-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B98A5A" />
          <stop offset="0.3" stopColor="#F2D3A8" />
          <stop offset="1" stopColor="#9C6E42" />
        </linearGradient>
      </defs>
      <path d={toolShadow(h, 620, deg)} fill="#020B12" opacity={0.42 - h * 0.002} filter="url(#ds-pc-s)" />
      <g transform={`translate(${h * 0.1} ${-h * 0.35}) rotate(${deg}) scale(${1 + h * 0.0008})`}>
        <path d="M0 0 L14 -4 L14 4 Z" fill={BP.redDeep} />
        <path d="M14 -4 L70 -19 L70 19 L14 4 Z" fill="url(#ds-pc-wood)" />
        <path d="M14 -4 L22 -6 L22 6 L14 4 Z" fill={BP.red} />
        <rect x={70} y={-19} width={540} height={38} fill="url(#ds-pc-body)" />
        <rect x={70} y={-7} width={540} height={2} fill="#000" opacity={0.18} />
        <rect x={70} y={7} width={540} height={2} fill="#000" opacity={0.22} />
        <text x={150} y={6} fontFamily={FONT.display} fontWeight={700} fontSize={17} fill="#FFE7A8" opacity={0.9} style={{ letterSpacing: "0.2em" }}>
          DRAFTING RED
        </text>
        <rect x={610} y={-20} width={18} height={40} fill="#1C1C1C" />
      </g>
    </svg>
  );
};

export const Desk: React.FC = () => (
  <div style={{ position: "absolute", left: -3000, top: -3000, width: 8000, height: 9000, backgroundColor: BP.desk, backgroundImage: `url(${staticFile(`${TEX}/desk.jpg`)})`, backgroundSize: "900px 900px" }} />
);

export const SheetPaper: React.FC<{ x: number; y: number; w: number; h: number; tint?: string; edgeShadow?: number; children?: React.ReactNode }> = ({ x, y, w, h, tint = BP.paper, edgeShadow = 1, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      boxShadow: `${6 * edgeShadow}px ${9 * edgeShadow}px ${14 * edgeShadow}px rgba(0,8,14,0.45), ${30 * edgeShadow}px ${44 * edgeShadow}px ${70 * edgeShadow}px rgba(0,8,14,0.4)`,
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: tint,
        backgroundImage: `url(${staticFile(`${TEX}/sheet.jpg`)}), linear-gradient(170deg, ${BP.paperHi} 0%, ${tint} 38%, ${BP.paperLo} 100%)`,
        backgroundSize: "760px 760px, 100% 100%",
        backgroundBlendMode: "overlay, normal",
      }}
    />
    <div style={{ position: "absolute", inset: 0, boxShadow: "inset 2px 2px 0 rgba(255,255,255,0.12), inset -2px -2px 0 rgba(0,0,0,0.25)" }} />
    {children}
  </div>
);

export const Grid: React.FC<{ x: number; y: number; w: number; h: number; id: string; step?: number }> = ({ x, y, w, h, id, step = 50 }) => (
  <g>
    <defs>
      <pattern id={`${id}-g`} width={step * 5} height={step * 5} patternUnits="userSpaceOnUse" x={x} y={y}>
        {Array.from({ length: 5 }, (_, i) => (
          <React.Fragment key={i}>
            <line x1={i * step} x2={i * step} y1={0} y2={step * 5} stroke={BP.grid} strokeWidth={i === 0 ? 2 : 1} />
            <line y1={i * step} y2={i * step} x1={0} x2={step * 5} stroke={BP.grid} strokeWidth={i === 0 ? 2 : 1} />
          </React.Fragment>
        ))}
      </pattern>
    </defs>
    <rect x={x} y={y} width={w} height={h} fill={`url(#${id}-g)`} />
  </g>
);

export const Border: React.FC<{ x: number; y: number; w: number; h: number; zones?: string }> = ({ x, y, w, h, zones = "ABCDEFGH" }) => {
  const n = zones.length;
  return (
    <g fill="none" stroke={BP.ink}>
      <rect x={x} y={y} width={w} height={h} strokeWidth={4} opacity={0.85} />
      <rect x={x + 22} y={y + 22} width={w - 44} height={h - 44} strokeWidth={1.6} opacity={0.55} />
      {Array.from({ length: n - 1 }, (_, i) => {
        const yy = y + ((i + 1) / n) * h;
        return (
          <g key={i} opacity={0.55}>
            <line x1={x} x2={x + 22} y1={yy} y2={yy} strokeWidth={1.6} />
            <line x1={x + w - 22} x2={x + w} y1={yy} y2={yy} strokeWidth={1.6} />
          </g>
        );
      })}
      {[...zones].map((z, i) => (
        <text key={z} x={x + w - 11} y={y + ((i + 0.5) / n) * h + 7} fill={BP.inkSoft} stroke="none" fontFamily={FONT.display} fontWeight={600} fontSize={18} textAnchor="middle">
          {z}
        </text>
      ))}
    </g>
  );
};

export type BulbState = { on: number; flicker?: number; dead?: number };

export const bulbMarks = (id: string, at: number, cx: number, cy: number, r: number, o: LineOpts = {}): Mark[] => [
  line(`${id}-glass`, at, 10, circlePts(cx, cy, r, -Math.PI / 2 + 0.5, 0.86), { w: 3, ...o }),
  line(`${id}-neck`, at + 8, 5, [[cx - r * 0.42, cy - r * 0.9], [cx - r * 0.42, cy - r * 1.32], [cx + r * 0.42, cy - r * 1.32], [cx + r * 0.42, cy - r * 0.9]], { w: 3, tool: "none", ...o }),
  line(`${id}-fil`, at + 10, 6, [[cx - r * 0.36, cy - r * 0.62], [cx - r * 0.3, cy + r * 0.05], [cx - r * 0.12, cy - r * 0.18], [cx + r * 0.05, cy + r * 0.12], [cx + r * 0.2, cy - r * 0.18], [cx + r * 0.3, cy + r * 0.05], [cx + r * 0.36, cy - r * 0.62]], { w: 2, tool: "none", ...o }),
];

export const BulbGlow: React.FC<{ cx: number; cy: number; r: number; s: BulbState; f: number; seed: string; pool?: { w: number; h: number } }> = ({ cx, cy, r, s, f, seed, pool }) => {
  const fl = s.flicker ?? 0;
  const n = fl > 0 ? Math.max(0, 1 - fl * (random(`${seed}-${Math.floor(f / 2)}`) > 0.55 ? 0.85 : 0.1)) : 1;
  const on = clamp01(s.on) * n;
  if (on <= 0.01) return null;
  return (
    <g>
      {pool ? <ellipse cx={cx} cy={cy + pool.h * 0.42} rx={pool.w / 2} ry={pool.h / 2} fill="url(#ds-pool)" opacity={0.75 * on} /> : null}
      <circle cx={cx} cy={cy} r={r * 6.4} fill="url(#ds-halo)" opacity={on} />
      <circle cx={cx} cy={cy} r={r * 0.92} fill={BP.warm} opacity={0.92 * on} />
      <circle cx={cx - r * 0.1} cy={cy - r * 0.18} r={r * 0.5} fill={BP.warmCore} opacity={on} />
    </g>
  );
};

export const GlowDefs: React.FC = () => (
  <defs>
    <radialGradient id="ds-halo">
      <stop offset="0" stopColor="#FFEBB5" stopOpacity={1} />
      <stop offset="0.18" stopColor="#FFCB6B" stopOpacity={0.62} />
      <stop offset="0.55" stopColor="#FFB347" stopOpacity={0.18} />
      <stop offset="1" stopColor="#FFB347" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="ds-pool">
      <stop offset="0" stopColor="#FFD58A" stopOpacity={0.45} />
      <stop offset="0.55" stopColor="#FFB85C" stopOpacity={0.18} />
      <stop offset="1" stopColor="#FFB85C" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="ds-spark">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
      <stop offset="0.3" stopColor="#FFD08A" stopOpacity={0.8} />
      <stop offset="1" stopColor="#FF6A3D" stopOpacity={0} />
    </radialGradient>
  </defs>
);

export const breakerMarks = (id: string, at: number, x: number, y: number, w: number, h: number, o: LineOpts = {}): Mark[] => {
  const sx = x + w * 0.3;
  const sw = w * 0.4;
  const sy = y + h * 0.16;
  const sh = h * 0.52;
  return [
    rect(`${id}-box`, at, 14, x, y, w, h, { w: 3.4, ...o }),
    rect(`${id}-inner`, at + 10, 8, x + 12, y + 12, w - 24, h - 24, { w: 1.6, opacity: 0.6, tool: "none", ...o }),
    rect(`${id}-slot`, at + 14, 8, sx, sy, sw, sh, { w: 2.6, ...o }),
    ...[0, 1].map((i) => fill(`${id}-screw${i}`, at + 18, 4, `M${x + 24 + i * (w - 48) + 5} ${y + 24} A5 5 0 1 0 ${x + 24 + i * (w - 48) - 5} ${y + 24} A5 5 0 1 0 ${x + 24 + i * (w - 48) + 5} ${y + 24} Z`, o.color ?? BP.ink, 0.7)),
  ];
};

export const BreakerHandle: React.FC<{ x: number; y: number; w: number; h: number; tripped: number; appear: number; color?: string; tripColor?: string }> = ({ x, y, w, h, tripped, appear, color = BP.ink, tripColor = BP.red }) => {
  if (appear <= 0) return null;
  const sx = x + w * 0.3;
  const sw = w * 0.4;
  const sy = y + h * 0.16;
  const sh = h * 0.52;
  const t = clamp01(tripped);
  const flip = Math.abs(1 - 2 * t);
  const upper = t < 0.5;
  const hh = sh * 0.46;
  const hy = upper ? sy + 6 : sy + sh - 6 - hh;
  const c = t > 0.5 ? tripColor : color;
  return (
    <g opacity={appear}>
      <g transform={`translate(0 ${upper ? hy + hh : hy}) scale(1 ${Math.max(0.08, flip)}) translate(0 ${upper ? -(hy + hh) : -hy})`}>
        <rect x={sx + 8} y={hy} width={sw - 16} height={hh} rx={6} fill={c} opacity={0.95} />
        <rect x={sx + 14} y={upper ? hy + 8 : hy + hh - 16} width={sw - 28} height={8} rx={3} fill={BP.navy} opacity={0.35} />
      </g>
    </g>
  );
};

export const Spark: React.FC<{ x: number; y: number; f: number; at: number; size?: number }> = ({ x, y, f, at, size = 70 }) => {
  const u = (f - at) / 14;
  if (u < 0 || u > 1) return null;
  const k = 1 - u;
  return (
    <g>
      <circle cx={x} cy={y} r={size * (0.5 + u)} fill="url(#ds-spark)" opacity={k} />
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2 + random(`sp-${at}-${i}`) * 0.6;
        const r0 = size * 0.25 + u * size * 0.6;
        const r1 = r0 + size * (0.35 + random(`sl-${at}-${i}`) * 0.4) * k;
        return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={i % 3 ? "#FFE2A6" : "#FFFFFF"} strokeWidth={4 * k + 1} strokeLinecap="round" />;
      })}
    </g>
  );
};

export const Tag: React.FC<{ x: number; y: number; w: number; h: number; label: string; appear: number; swing: number; size?: number; color?: string; ink?: string; family?: string; rot?: number }> = ({ x, y, w, h, label, appear, swing, size = 38, color = "#FFF6DF", ink = BP.redDeep, family = FONT.display, rot = -6 }) => {
  if (appear <= 0) return null;
  const r = rot + swing;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${0.7 + 0.3 * appear})`} opacity={clamp01(appear * 1.5)}>
      <line x1={-26} y1={-14} x2={h * 0.08} y2={h * 0.5} stroke="#F4E9CF" strokeWidth={2.4} />
      <path d={`M${h * 0.32} 0 L${w} 0 L${w} ${h} L${h * 0.32} ${h} L0 ${h / 2} Z`} fill="#020B12" opacity={0.3} transform="translate(5 8)" />
      <path d={`M${h * 0.32} 0 L${w} 0 L${w} ${h} L${h * 0.32} ${h} L0 ${h / 2} Z`} fill={color} />
      <circle cx={h * 0.36} cy={h / 2} r={5.5} fill={BP.navy} opacity={0.75} />
      <text x={h * 0.36 + (w - h * 0.36) / 2 + 4} y={h / 2 + size * 0.35} textAnchor="middle" fontFamily={family} fontWeight={family === FONT.hand ? 700 : 720} fontSize={size} fill={ink} style={{ letterSpacing: family === FONT.hand ? "0" : "0.08em" }}>
        {label}
      </text>
    </g>
  );
};

export const StickyNote: React.FC<{ x: number; y: number; w: number; h: number; rot: number; drop: number; from: string; body: string[]; size?: number }> = ({ x, y, w, h, rot, drop, from, body, size = 50 }) => {
  if (drop <= 0) return null;
  const k = EASE.out(clamp01(drop));
  const lift = (1 - k) * 60;
  const s = 1 + (1 - k) * 0.08;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `translateY(${-lift}px) rotate(${rot + (1 - k) * 6}deg) scale(${s})`, opacity: clamp01(drop * 2.5) }}>
      <div style={{ position: "absolute", left: 18, top: 26, right: -14, bottom: -22, background: "rgba(0,8,14,0.42)", filter: `blur(${10 + lift * 0.3}px)`, borderRadius: 4 }} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#FFE27A",
          backgroundImage: `url(${staticFile(`${TEX}/sheet.jpg`)}), linear-gradient(160deg, #FFF0A6 0%, #FFE07A 55%, #F2C94E 100%)`,
          backgroundSize: "520px 520px, 100% 100%",
          backgroundBlendMode: "multiply, normal",
          clipPath: "polygon(0 0, 100% 0, 100% 90%, 92% 100%, 0 100%)",
        }}
      />
      <div style={{ position: "absolute", right: 0, bottom: 0, width: w * 0.08, height: h * 0.1, background: "linear-gradient(135deg, #C9A43A 0%, #E9C95E 50%, rgba(0,0,0,0) 51%)" }} />
      <div style={{ position: "absolute", left: 48, top: 66, right: 40, fontFamily: FONT.hand, color: "#1B2A44" }}>
        <div style={{ fontSize: size * 0.78, fontWeight: 700, color: "#B5261E", lineHeight: 1.1 }}>{from}</div>
        <div style={{ marginTop: 18, fontSize: size, fontWeight: 700, lineHeight: 1.18 }}>
          {body.map((l) => (
            <div key={l}>{l}</div>
          ))}
        </div>
      </div>
      <Pin x={w / 2 - 22} y={-10} pop={clamp01((drop - 0.75) * 4)} />
    </div>
  );
};

export const Pin: React.FC<{ x: number; y: number; pop?: number; color?: string }> = ({ x, y, pop = 1, color = "#D8342B" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 44, height: 44, transform: `scale(${0.6 + 0.4 * pop})`, opacity: pop }}>
    <div style={{ position: "absolute", left: 14, top: 18, width: 34, height: 34, borderRadius: "50%", background: "rgba(0,8,14,0.45)", filter: "blur(5px)" }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(circle at 34% 30%, #FFFFFF 0%, ${color} 26%, #7E1410 100%)` }} />
  </div>
);

export const Tape: React.FC<{ x: number; y: number; w: number; rot: number }> = ({ x, y, w, rot }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: 60, transform: `rotate(${rot}deg)`, background: "linear-gradient(180deg, rgba(250,244,222,0.62), rgba(236,226,196,0.5))", boxShadow: "1px 2px 3px rgba(0,8,14,0.25)" }} />
);

export const Stamp: React.FC<{ f: number; at: number; cx: number; cy: number; rot: number; label: string; w?: number; h?: number; size?: number; color?: string }> = ({ f, at, cx, cy, rot, label, w = 560, h = 160, size = 112, color = "#E5322A" }) => {
  if (f < at - 4) return null;
  const down = clamp01((f - at + 4) / 4);
  const s = 1 + (1 - EASE.in(down)) * 0.7;
  const mask = `url(${staticFile(`${TEX}/stamp.png`)})`;
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, transform: `rotate(${rot}deg) scale(${s})`, opacity: 0.2 + down * 0.72 }}>
      <div style={{ position: "absolute", inset: 0, WebkitMaskImage: mask, maskImage: mask, WebkitMaskSize: "620px 620px", maskSize: "620px 620px", boxSizing: "border-box", border: `12px solid ${color}`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", inset: 9, border: `4px solid ${color}`, borderRadius: 8 }} />
        <span style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: size, letterSpacing: "0.06em", color, lineHeight: 1 }}>{label}</span>
      </div>
    </div>
  );
};

export const Straightedge: React.FC<{ x: number; y: number; w: number; rot?: number }> = ({ x, y, w, rot = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: 96, transform: `rotate(${rot}deg)` }}>
    <div style={{ position: "absolute", left: 10, top: 22, width: w, height: 96, background: "rgba(0,8,14,0.4)", filter: "blur(12px)" }} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(225,242,250,0.42) 0%, rgba(200,225,238,0.22) 40%, rgba(170,205,222,0.3) 100%)", borderTop: "2px solid rgba(255,255,255,0.75)", borderBottom: "3px solid rgba(20,40,50,0.45)" }} />
    {Array.from({ length: Math.floor(w / 40) }, (_, i) => (
      <div key={i} style={{ position: "absolute", left: i * 40 + 20, top: 4, width: 2, height: i % 5 === 0 ? 26 : 14, background: "rgba(10,30,40,0.55)" }} />
    ))}
    <div style={{ position: "absolute", left: -40, top: -6, width: 70, height: 108, borderRadius: 8, background: "linear-gradient(90deg, #8A9096, #E9EDF0 40%, #6C7278)" }} />
    <div style={{ position: "absolute", right: -40, top: -6, width: 70, height: 108, borderRadius: 8, background: "linear-gradient(90deg, #6C7278, #E9EDF0 60%, #8A9096)" }} />
  </div>
);

export const SetSquare: React.FC<{ x: number; y: number; size: number; rot?: number }> = ({ x, y, size, rot = 0 }) => (
  <svg width={1} height={1} style={{ ...FULL, left: x, top: y, transform: `rotate(${rot}deg)`, transformOrigin: "0 0" }}>
    <defs>
      <filter id="ds-sq-s" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation={10} />
      </filter>
    </defs>
    <path d={`M14 22 L${size + 14} 22 L14 ${size + 22} Z M${size * 0.3 + 14} ${size * 0.3 + 22} L${size * 0.3 + 14} ${size * 0.55 + 22} L${size * 0.55 + 14} ${size * 0.3 + 22} Z`} fill="#000A10" opacity={0.35} fillRule="evenodd" filter="url(#ds-sq-s)" />
    <path d={`M0 0 L${size} 0 L0 ${size} Z M${size * 0.22} ${size * 0.22} L${size * 0.22} ${size * 0.5} L${size * 0.5} ${size * 0.22} Z`} fill="rgba(255,140,90,0.2)" fillRule="evenodd" stroke="rgba(255,220,200,0.7)" strokeWidth={3} />
    <path d={`M6 6 L${size - 20} 6`} stroke="rgba(255,255,255,0.6)" strokeWidth={2} />
  </svg>
);

export const LampLight: React.FC<{ f: number; cool: number; dim?: number }> = ({ f, cool, dim = 0 }) => {
  const x = 26 + Math.sin(f / 71) * 0.6;
  const y = 18 + Math.sin(f / 97 + 1) * 0.5;
  const c = clamp01(cool);
  return (
    <>
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "soft-light", opacity: 1 - c, background: `radial-gradient(ellipse 95% 70% at ${x}% ${y}%, rgba(255,214,150,0.85) 0%, rgba(255,196,120,0.35) 45%, rgba(255,180,100,0) 80%)` }} />
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "multiply", background: `radial-gradient(ellipse 120% 90% at ${x}% ${y}%, rgba(255,255,255,1) 30%, rgba(170,170,190,1) 100%)`, opacity: 0.75 }} />
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "multiply", background: "linear-gradient(170deg, #9DB4D6 0%, #5F7A9E 100%)", opacity: c * 0.55 + dim }} />
    </>
  );
};

export const Preload: React.FC<{ extra?: string[] }> = ({ extra = [] }) => (
  <div style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
    {[`${TEX}/sheet.jpg`, `${TEX}/desk.jpg`, `${TEX}/stamp.png`, ...Array.from({ length: 6 }, (_, i) => `r6/grain-${i}.png`), ...extra].map((src) => (
      <Img key={src} src={staticFile(src)} style={{ width: 1, height: 1 }} />
    ))}
  </div>
);

export type CamKey = { at: number; dur?: number; s: number; x: number; y: number; r?: number; drift?: number };
export type Cam = { s: number; x: number; y: number; r: number };

const held = (k: CamKey, t: number): Cam => {
  const since = Math.max(0, t - k.at - (k.dur ?? 50));
  return { s: k.s * (1 + (k.drift ?? 0.00016) * since), x: k.x, y: k.y, r: (k.r ?? 0) + since * 0.0016 };
};

const evalCam = (cams: CamKey[], i: number, t: number): Cam => {
  const k = cams[i]!;
  const end = held(k, t);
  if (i === 0 || (k.dur ?? 50) <= 0) return end;
  const start = evalCam(cams, i - 1, Math.min(t, k.at));
  const p = EASE.inOut(clamp01((t - k.at) / (k.dur ?? 50)));
  return { s: start.s * (end.s / start.s) ** p, x: start.x + (end.x - start.x) * p, y: start.y + (end.y - start.y) * p, r: start.r + (end.r - start.r) * p };
};

export const camAt = (t: number, cams: CamKey[]): Cam => {
  let i = 0;
  while (i + 1 < cams.length && cams[i + 1]!.at <= t) i++;
  return evalCam(cams, i, t);
};

export const camCss = (c: Cam) => `translate(540px, 960px) scale(${c.s}) rotate(${c.r}deg) translate(${-c.x}px, ${-c.y}px)`;

export const SheetCaption: React.FC<{ f: number; words: Word[]; voAt: number; skip?: number[]; y?: number; size?: number; hide?: [number, number][] }> = ({ f, words, voAt, skip = [], y = 1250, size = 54, hide = [] }) => {
  if (hide.some(([a, b]) => f >= a && f < b)) return null;
  const t = f / 30 - voAt;
  const chunks = chunkWords(words, 4);
  const k = chunks.findIndex((c, i) => t >= c.words[0]!.start - 0.08 && (i === chunks.length - 1 ? t <= c.words[c.words.length - 1]!.end + 0.6 : t < chunks[i + 1]!.words[0]!.start - 0.08));
  const cur = chunks[k];
  if (!cur) return null;
  if (cur.words.some((_, j) => skip.includes(cur.i0 + j))) return null;
  const startF = Math.round((cur.words[0]!.start - 0.08 + voAt) * 30);
  const p = clamp01((f - startF) / 5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ fontFamily: FONT.display, fontWeight: 640, fontSize: size, letterSpacing: "-0.015em", lineHeight: 1.15, padding: "14px 30px 16px", borderRadius: 14, background: "rgba(4,30,44,0.92)", border: "2px solid rgba(220,242,255,0.5)", boxShadow: "0 10px 24px rgba(0,8,14,0.35)", maxWidth: 940, textAlign: "center" }}>
        {cur.words.map((w, j) => (
          <span key={j} style={{ color: t >= w.start - 0.03 ? "#F3FAFF" : "rgba(243,250,255,0.38)" }}>
            {w.text}
            {j < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};
