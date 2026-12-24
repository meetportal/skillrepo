import React from "react";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT } from "./premium";

export const XW = {
  paper: "#EFE9DC",
  paperDeep: "#E1D8C6",
  print: "#1A1917",
  printSoft: "#4A4741",
  printFaint: "#8F897E",
  block: "#23211D",
  red: "#C21F26",
  blue: "#1B2B66",
  green: "#13774A",
  wood: "#8C5B35",
  woodDeep: "#5B371E",
  coffee: "#4A2C17",
  crema: "#B98652",
  brand: "#2870BC",
  brandSoft: "#E4EDF7",
};

export const DOMAIN = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

export type Pt = [number, number];
export type Dir = "A" | "D";
export type Entry = { word: string; r: number; c: number; dir: Dir };
export type Geo = { x: number; y: number; cell: number; rows: number; cols: number };

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const jit = (seed: string, i: number) => random(`${seed}-${i}`) * 2 - 1;
export const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

const key = (r: number, c: number) => `${r}:${c}`;

export const cellsOf = (e: Entry) => [...e.word].map((ch, i) => ({ r: e.r + (e.dir === "D" ? i : 0), c: e.c + (e.dir === "A" ? i : 0), ch }));

export const solve = (geo: Geo, entries: Entry[]) => {
  const letters = new Map<string, string>();
  for (const e of entries) for (const k of cellsOf(e)) letters.set(key(k.r, k.c), k.ch);
  const white = (r: number, c: number) => letters.has(key(r, c));
  const numbers = new Map<string, number>();
  let n = 0;
  for (let r = 0; r < geo.rows; r++) {
    for (let c = 0; c < geo.cols; c++) {
      if (!white(r, c)) continue;
      const across = !white(r, c - 1) && white(r, c + 1);
      const down = !white(r - 1, c) && white(r + 1, c);
      if (across || down) numbers.set(key(r, c), ++n);
    }
  }
  return { letters, numbers, white };
};

export const numberOf = (geo: Geo, entries: Entry[], e: Entry) => solve(geo, entries).numbers.get(key(e.r, e.c)) ?? 0;

export const cellBox = (geo: Geo, r: number, c: number) => ({ x: geo.x + c * geo.cell, y: geo.y + r * geo.cell, cx: geo.x + (c + 0.5) * geo.cell, cy: geo.y + (r + 0.5) * geo.cell });

const widthCache = new Map<string, number>();
export const measure = (text: string, size: number, weight = 700, family = FONT.hand) => {
  const k = `${family}|${weight}|${text}`;
  let unit = widthCache.get(k);
  if (unit === undefined) {
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return text.length * size * 0.5;
    const font = `${weight} 100px "${family}"`;
    ctx.font = font;
    unit = ctx.measureText(text).width / 100;
    if (document.fonts.check(font)) widthCache.set(k, unit);
  }
  return unit * size;
};

const spline = (pts: Pt[], step = 7): Pt[] => {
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

type Base = { id: string; at: number; dur: number; color: string };
export type CellMark = Base & { kind: "cell"; ch: string; x: number; y: number; size: number; rot: number };
export type StrokeMark = Base & { kind: "stroke"; pts: Pt[]; len: number[]; w: number };
export type ScriptMark = Base & { kind: "script"; text: string; x: number; y: number; size: number; rot: number };
export type Mark = CellMark | StrokeMark | ScriptMark;

export const stroke = (id: string, at: number, dur: number, raw: Pt[], w: number, color: string): StrokeMark => {
  const pts = spline(raw);
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  return { kind: "stroke", id, at, dur, pts, len, w, color };
};

export const script = (id: string, at: number, dur: number, text: string, x: number, y: number, size: number, color: string, rot = -2): ScriptMark => ({ kind: "script", id, at, dur, text, x, y, size, color, rot });

export const inkEntry = (geo: Geo, e: Entry, at: number, step: number, color: string, done: Set<string>, size = geo.cell * 0.78) => {
  const marks: CellMark[] = [];
  let t = at;
  cellsOf(e).forEach((k, i) => {
    if (done.has(key(k.r, k.c))) return;
    done.add(key(k.r, k.c));
    const b = cellBox(geo, k.r, k.c);
    marks.push({ kind: "cell", id: `${e.word}-${i}`, at: t, dur: Math.max(3, step - 1), color, ch: k.ch, x: b.cx + jit(`${e.word}x`, i) * 3, y: b.cy + jit(`${e.word}y`, i) * 3, size, rot: jit(`${e.word}r`, i) * 4 });
    t += step;
  });
  return marks;
};

export const linePts = (x0: number, y0: number, x1: number, y1: number, seed: string, bow = 6): Pt[] =>
  Array.from({ length: 6 }, (_, i): Pt => {
    const u = i / 5;
    return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * bow + jit(seed, i) * 2.4];
  });

export const loopPts = (cx: number, cy: number, rx: number, ry: number, seed: string, turns = 1.1): Pt[] => {
  const n = Math.round(24 * turns);
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const u = i / n;
    const a = Math.PI * 1.25 - Math.PI * 2 * turns * u;
    const s = 1 + 0.06 * (0.5 - u) + jit(seed, i) * 0.01;
    return [cx + Math.cos(a) * rx * s, cy + Math.sin(a) * ry * s];
  });
};

export const tickPts = (x: number, y: number, s: number): Pt[] => [
  [x - s * 0.45, y],
  [x - s * 0.28, y + s * 0.18],
  [x - s * 0.12, y + s * 0.4],
  [x + s * 0.15, y - s * 0.1],
  [x + s * 0.55, y - s * 0.6],
];

export const progress = (f: number, m: Mark) => {
  const u = clamp01((f - m.at) / Math.max(1, m.dur));
  return m.kind === "stroke" ? EASE.inOut(u) * 0.5 + u * 0.5 : u;
};

const along = (m: StrokeMark, k: number): { i: number; p: Pt } => {
  const target = m.len[m.len.length - 1]! * clamp01(k);
  let i = 1;
  while (i < m.len.length - 1 && m.len[i]! < target) i++;
  const a = m.pts[i - 1]!;
  const b = m.pts[i]!;
  const u = clamp01((target - m.len[i - 1]!) / Math.max(0.001, m.len[i]! - m.len[i - 1]!));
  return { i, p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u] };
};

const scriptWidth = (m: ScriptMark) => [...m.text].reduce((s, ch) => s + measure(ch, m.size), 0);

export const tipOf = (m: Mark, k: number): Pt => {
  if (m.kind === "stroke") return along(m, k).p;
  if (m.kind === "cell") return [m.x + (-0.3 + 0.6 * k) * m.size * 0.7, m.y + Math.sin(k * Math.PI * 3) * m.size * 0.3];
  const w = scriptWidth(m);
  const n = Math.max(1, m.text.replace(/ /gu, "").length);
  const lx = w * k;
  const ly = -m.size * 0.28 + Math.sin(k * n * Math.PI * 2) * m.size * 0.2;
  const a = (m.rot * Math.PI) / 180;
  return [m.x + lx * Math.cos(a) - ly * Math.sin(a), m.y + lx * Math.sin(a) + ly * Math.cos(a)];
};

const strokePath = (m: StrokeMark, k: number) => {
  const { i, p } = along(m, k);
  const pts = [...m.pts.slice(0, i), p];
  return pts.map((q, j) => `${j ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" ");
};

const CellInk: React.FC<{ m: CellMark; k: number }> = ({ m, k }) => {
  const s = m.size;
  const id = `xw-c-${m.id}`;
  return (
    <g transform={`translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) rotate(${m.rot.toFixed(2)})`}>
      <clipPath id={id}>
        <rect x={-s * 0.75} y={-s} width={s * 1.5 * (k >= 1 ? 1 : k)} height={s * 2} />
      </clipPath>
      <text clipPath={`url(#${id})`} textAnchor="middle" y={s * 0.36} fontFamily={FONT.hand} fontWeight={700} fontSize={s} fill={m.color}>
        {m.ch}
      </text>
    </g>
  );
};

const StrokeInk: React.FC<{ m: StrokeMark; k: number }> = ({ m, k }) => (
  <g>
    <path d={strokePath(m, k)} fill="none" stroke={m.color} strokeWidth={m.w} strokeLinecap="round" strokeLinejoin="round" />
    <path d={strokePath(m, k)} fill="none" stroke={m.color} strokeWidth={m.w * 0.45} strokeLinecap="round" strokeLinejoin="round" opacity={0.5} transform="translate(0.8 -0.6)" />
  </g>
);

const ScriptInk: React.FC<{ m: ScriptMark; k: number }> = ({ m, k }) => {
  const w = scriptWidth(m);
  const id = `xw-s-${m.id}`;
  const edge = k >= 1 ? w + m.size : w * k;
  let gx = 0;
  return (
    <g transform={`translate(${m.x} ${m.y}) rotate(${m.rot})`}>
      <clipPath id={id}>
        <path d={`M${-m.size} ${-m.size * 1.4} L${edge + m.size * 0.12} ${-m.size * 1.4} L${edge - m.size * 0.08} ${m.size * 0.6} L${-m.size} ${m.size * 0.6} Z`} />
      </clipPath>
      <g clipPath={`url(#${id})`} fontFamily={FONT.hand} fontWeight={700} fill={m.color}>
        {[...m.text].map((ch, i) => {
          const x = gx + jit(`${m.id}x`, i) * m.size * 0.01;
          gx += measure(ch, m.size);
          const y = (jit(`${m.id}y`, i) * 0.024 + Math.sin(i * 0.8 + random(m.id) * 6) * 0.016) * m.size;
          return (
            <text key={i} fontSize={m.size} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(jit(`${m.id}r`, i) * 3).toFixed(2)})`}>
              {ch}
            </text>
          );
        })}
      </g>
    </g>
  );
};

const FULL: CSSProperties = { position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" };

export const InkLayer: React.FC<{ f: number; marks: Mark[] }> = ({ f, marks }) => (
  <svg width={1} height={1} style={{ ...FULL, opacity: 0.95 }}>
    {marks
      .filter((m) => f >= m.at)
      .map((m) => {
        const k = progress(f, m);
        if (k <= 0) return null;
        if (m.kind === "cell") return <CellInk key={m.id} m={m} k={k} />;
        if (m.kind === "stroke") return <StrokeInk key={m.id} m={m} k={k} />;
        return <ScriptInk key={m.id} m={m} k={k} />;
      })}
  </svg>
);

export type PenPose = { x: number; y: number; lift: number; lean: number };
export type Rest = { from: number; to: number; x: number; y: number };

const rawPose = (f: number, marks: Mark[], rests: Rest[]): PenPose => {
  const active = marks.filter((m) => m.at <= f && f < m.at + m.dur).pop();
  if (active) {
    const k = progress(f, active);
    const [x, y] = tipOf(active, k);
    const bob = active.kind === "stroke" ? 0 : Math.max(0, Math.sin(k * Math.PI * (active.kind === "cell" ? 2 : active.text.length * 2))) * 5;
    return { x, y, lift: bob, lean: 0 };
  }
  const prev = marks.filter((m) => m.at + m.dur <= f).sort((a, b) => a.at + a.dur - (b.at + b.dur)).pop();
  const next = marks.filter((m) => m.at > f).sort((a, b) => a.at - b.at)[0];
  const rest = rests.find((r) => f >= r.from && f < r.to);
  const from: Pt = prev ? tipOf(prev, 1) : next ? tipOf(next, 0) : [0, 0];
  const end = prev ? prev.at + prev.dur : 0;
  const up = EASE.out(clamp01((f - end) / 8));
  let pose: PenPose = { x: from[0] + 36 * up, y: from[1] + 22 * up, lift: 46 * up, lean: 0 };
  if (rest) {
    const u = EASE.inOut(clamp01((f - rest.from) / 20));
    pose = { x: pose.x + (rest.x - pose.x) * u, y: pose.y + (rest.y - pose.y) * u, lift: pose.lift + (70 - pose.lift) * u, lean: 0 };
  }
  if (next) {
    const n = tipOf(next, 0);
    const dist = Math.hypot(n[0] - pose.x, n[1] - pose.y);
    const gap = next.at - Math.max(end, rest && rest.to <= next.at ? rest.from : end);
    const travel = Math.max(4, Math.min(gap, Math.min(24, 5 + dist * 0.02)));
    const u = clamp01((f - (next.at - travel)) / travel);
    const e = EASE.inOut(u);
    pose = { x: pose.x + (n[0] - pose.x) * e, y: pose.y + (n[1] - pose.y) * e, lift: pose.lift * (1 - e) + Math.sin(u * Math.PI) * Math.min(70, dist * 0.05), lean: 0 };
  }
  return pose;
};

export const penAt = (f: number, marks: Mark[], rests: Rest[] = []): PenPose => {
  const a = rawPose(f, marks, rests);
  const b = rawPose(f - 1.5, marks, rests);
  const idle = clamp01(a.lift / 40);
  return { x: a.x + Math.sin(f / 17) * 4 * idle, y: a.y + Math.sin(f / 13 + 1) * 3 * idle, lift: a.lift, lean: Math.max(-1, Math.min(1, (a.x - b.x) / 80)) };
};

export const FountainPen: React.FC<{ s: PenPose; angle?: number; scale?: number }> = ({ s, angle = 30, scale = 1 }) => {
  const deg = angle + s.lean * 6;
  const rad = (deg * Math.PI) / 180;
  const h = s.lift;
  const len = 760 * scale;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const near: Pt = [h * 0.55, h * 0.7];
  const far: Pt = [cos * len + 120 + h * 0.55, sin * len + 170 + h * 0.7];
  const nx = -sin;
  const ny = cos;
  const quad = (a: Pt, wa: number, b: Pt, wb: number) => `M${a[0] + nx * wa} ${a[1] + ny * wa} L${b[0] + nx * wb} ${b[1] + ny * wb} L${b[0] - nx * wb} ${b[1] - ny * wb} L${a[0] - nx * wa} ${a[1] - ny * wa} Z`;
  return (
    <svg width={1} height={1} style={{ ...FULL, left: s.x, top: s.y }}>
      <defs>
        <filter id="xw-ps" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={10 + h * 0.12} />
        </filter>
        <linearGradient id="xw-lac" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B1F1A" />
          <stop offset="0.16" stopColor="#2F5A4E" />
          <stop offset="0.27" stopColor="#B9D6CB" />
          <stop offset="0.36" stopColor="#1E4239" />
          <stop offset="0.7" stopColor="#0C221C" />
          <stop offset="1" stopColor="#1A3a31" />
        </linearGradient>
        <linearGradient id="xw-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7A5418" />
          <stop offset="0.22" stopColor="#FFF0B8" />
          <stop offset="0.45" stopColor="#D6A73E" />
          <stop offset="0.8" stopColor="#8A5E1B" />
          <stop offset="1" stopColor="#C08F35" />
        </linearGradient>
        <linearGradient id="xw-grip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0E0E0F" />
          <stop offset="0.25" stopColor="#5A5A5E" />
          <stop offset="0.4" stopColor="#1B1B1D" />
          <stop offset="1" stopColor="#060607" />
        </linearGradient>
      </defs>
      <path d={quad(near, 4, far, 36 * scale)} fill="#2A1606" opacity={0.34} filter="url(#xw-ps)" />
      <g transform={`translate(${h * 0.1} ${-h * 0.4}) rotate(${deg}) scale(${scale * (1 + h * 0.0009)})`}>
        <path d="M0 0 L16 -7 Q48 -19 78 -19 L78 19 Q48 19 16 7 Z" fill="url(#xw-gold)" />
        <path d="M2 0 L44 0" stroke="#4A320C" strokeWidth={2.2} />
        <circle cx={46} cy={0} r={4.2} fill="#4A320C" />
        <path d="M30 -10 Q52 -15 70 -14 M30 10 Q52 15 70 14" stroke="#9C7224" strokeWidth={1.6} fill="none" opacity={0.7} />
        <path d="M78 -21 L148 -24 L148 24 L78 21 Z" fill="url(#xw-grip)" />
        <rect x={148} y={-27} width={12} height={54} rx={2} fill="url(#xw-gold)" />
        <path d="M160 -28 L560 -30 L560 30 L160 28 Z" fill="url(#xw-lac)" />
        <rect x={420} y={-30.5} width={7} height={61} fill="url(#xw-gold)" />
        <rect x={432} y={-30.5} width={3} height={61} fill="url(#xw-gold)" />
        <path d="M560 -31 L740 -29 Q764 -27 764 0 Q764 27 740 29 L560 31 Z" fill="url(#xw-lac)" />
        <rect x={560} y={-32} width={10} height={64} fill="url(#xw-gold)" />
        <path d="M586 -36 L742 -37 Q752 -37 752 -30 L752 -24 L594 -27 Q582 -29 586 -36 Z" fill="#000" opacity={0.35} transform="translate(5 12)" />
        <path d="M586 -36 L742 -37 Q752 -37 752 -30 L752 -24 L594 -27 Q582 -29 586 -36 Z" fill="url(#xw-gold)" />
        <circle cx={752} cy={0} r={9} fill="url(#xw-gold)" />
      </g>
    </svg>
  );
};

export type Shot = { at: number; dur?: number; x: number; y: number; z: number; cut?: boolean; push?: number };
export type Cam = { x: number; y: number; z: number };

const held = (k: Shot, t: number): Cam => {
  const since = Math.max(0, t - k.at - (k.cut ? 0 : (k.dur ?? 40) * 0.8));
  return { x: k.x, y: k.y, z: k.z * (1 + (k.push ?? 0.0002) * since) };
};

const evalCam = (shots: Shot[], i: number, t: number): Cam => {
  const k = shots[i]!;
  const end = held(k, t);
  if (i === 0 || k.cut) return end;
  const start = evalCam(shots, i - 1, t);
  const p = EASE.inOut(clamp01((t - k.at) / (k.dur ?? 40)));
  return { x: start.x + (end.x - start.x) * p, y: start.y + (end.y - start.y) * p, z: start.z * (end.z / start.z) ** p };
};

export const camAt = (t: number, shots: Shot[]): Cam => {
  let i = 0;
  while (i + 1 < shots.length && shots[i + 1]!.at <= t) i++;
  return evalCam(shots, i, t);
};

export const World: React.FC<{ cam: Cam; shake?: Pt; children?: ReactNode }> = ({ cam, shake = [0, 0], children }) => (
  <AbsoluteFill style={{ background: XW.woodDeep, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0", transform: `translate(${540 + shake[0]}px, ${960 + shake[1]}px) scale(${cam.z}) translate(${-cam.x}px, ${-cam.y}px)` }}>{children}</div>
  </AbsoluteFill>
);

export const Table: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <div
    style={abs(x, y, w, h, {
      background: `repeating-linear-gradient(94deg, rgba(40,20,8,0) 0px, rgba(40,20,8,0.16) 9px, rgba(40,20,8,0) 22px, rgba(255,220,170,0.06) 40px, rgba(40,20,8,0) 61px), repeating-linear-gradient(92deg, ${XW.wood} 0px, #9A6840 140px, #7E4F2C 260px, ${XW.wood} 400px)`,
    })}
  />
);

export const Newsprint: React.FC<{ x: number; y: number; w: number; h: number; crease?: number[]; children?: ReactNode }> = ({ x, y, w, h, crease = [], children }) => (
  <div style={abs(x, y, w, h)}>
    <div style={abs(14, 26, w, h, { background: "rgba(30,14,4,0.45)", filter: "blur(26px)" })} />
    <div
      style={abs(0, 0, w, h, {
        background: XW.paper,
        backgroundImage:
          "radial-gradient(circle at 20% 30%, rgba(120,100,70,0.08) 0 1.5px, rgba(0,0,0,0) 2.5px), radial-gradient(circle at 70% 60%, rgba(120,100,70,0.07) 0 1.2px, rgba(0,0,0,0) 2.2px), linear-gradient(180deg, rgba(255,255,255,0.18), rgba(0,0,0,0.03))",
        backgroundSize: "37px 41px, 53px 47px, 100% 100%",
        overflow: "hidden",
      })}
    >
      {children}
      {crease.map((cx, i) => (
        <div key={i} style={abs(cx - 40, 0, 80, h, { background: "linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(80,60,30,0.07) 46%, rgba(255,255,255,0.35) 52%, rgba(0,0,0,0) 100%)" })} />
      ))}
    </div>
  </div>
);

export const MorningLight: React.FC<{ x: number; y: number; w: number; h: number; f: number }> = ({ x, y, w, h, f }) => {
  const sway = Math.sin(f / 70) * 18;
  return (
    <>
      <div style={abs(x, y, w, h, { background: "radial-gradient(ellipse 70% 55% at 18% 12%, rgba(255,232,190,0.34) 0%, rgba(255,232,190,0) 70%)", mixBlendMode: "soft-light", pointerEvents: "none" })} />
      <div
        style={abs(x, y, w, h, {
          backgroundImage: "repeating-linear-gradient(118deg, rgba(70,45,20,0) 0px, rgba(70,45,20,0) 520px, rgba(70,45,20,0.085) 600px, rgba(70,45,20,0.085) 690px, rgba(70,45,20,0) 770px, rgba(70,45,20,0) 1180px)",
          backgroundPosition: `${sway}px 0px`,
          mixBlendMode: "multiply",
          pointerEvents: "none",
        })}
      />
      <div style={abs(x, y, w, h, { background: "linear-gradient(150deg, rgba(255,240,215,0) 40%, rgba(60,40,20,0.12) 100%)", mixBlendMode: "multiply", pointerEvents: "none" })} />
    </>
  );
};

export const Grid: React.FC<{ geo: Geo; entries: Entry[] }> = ({ geo, entries }) => {
  const { numbers, white } = solve(geo, entries);
  const { cell, rows, cols } = geo;
  const W = cols * cell;
  const H = rows * cell;
  const blocks: ReactNode[] = [];
  const nums: ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!white(r, c)) blocks.push(<rect key={`b${r}-${c}`} x={c * cell} y={r * cell} width={cell} height={cell} fill="url(#xw-blk)" />);
      const n = numbers.get(key(r, c));
      if (n)
        nums.push(
          <text key={`n${r}-${c}`} x={c * cell + 9} y={r * cell + 30} fontFamily={FONT.ui} fontWeight={650} fontSize={26} fill={XW.print}>
            {n}
          </text>,
        );
    }
  }
  return (
    <svg width={W + 20} height={H + 20} viewBox={`-10 -10 ${W + 20} ${H + 20}`} style={{ position: "absolute", left: geo.x - 10, top: geo.y - 10, overflow: "visible" }}>
      <defs>
        <pattern id="xw-blk" width="9" height="9" patternUnits="userSpaceOnUse">
          <rect width="9" height="9" fill={XW.block} />
          <circle cx="4.5" cy="4.5" r="1.6" fill="#5A544A" opacity="0.35" />
        </pattern>
        <pattern id="xw-dots" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="3.5" cy="3.5" r="1.1" fill="#000" opacity="0.5" />
        </pattern>
      </defs>
      <rect x={0} y={0} width={W} height={H} fill="#F5F0E4" />
      {blocks}
      <rect x={0} y={0} width={W} height={H} fill="url(#xw-dots)" opacity={0.05} />
      {Array.from({ length: cols - 1 }, (_, i) => (
        <line key={`v${i}`} x1={(i + 1) * cell} x2={(i + 1) * cell} y1={0} y2={H} stroke={XW.print} strokeWidth={3} />
      ))}
      {Array.from({ length: rows - 1 }, (_, i) => (
        <line key={`h${i}`} x1={0} x2={W} y1={(i + 1) * cell} y2={(i + 1) * cell} stroke={XW.print} strokeWidth={3} />
      ))}
      <rect x={0} y={0} width={W} height={H} fill="none" stroke={XW.print} strokeWidth={8} />
      {nums}
    </svg>
  );
};

export type Clue = { n: number; lines: string[] };
export type ClueSection = { title: string; clues: Clue[] };
export type ClueLine = { n: number; i: number; x0: number; x1: number; y: number };
export type ClueSpec = { x: number; y: number; w: number; size?: number; lead?: number; gap?: number; sections: ClueSection[] };

export const clueLayout = (spec: ClueSpec) => {
  const size = spec.size ?? 44;
  const lead = spec.lead ?? size * 1.3;
  const gap = spec.gap ?? 22;
  const indent = size * 1.5;
  const heads: { title: string; y: number }[] = [];
  const lines: (ClueLine & { text: string; section: number })[] = [];
  let y = spec.y;
  spec.sections.forEach((s, si) => {
    heads.push({ title: s.title, y });
    y += size * 1.55;
    s.clues.forEach((c) => {
      c.lines.forEach((text, i) => {
        const x0 = spec.x + indent;
        lines.push({ n: c.n, i, x0, x1: x0 + measure(text, size, 500, FONT.ui), y: y + size, text, section: si });
        y += lead;
      });
      y += gap;
    });
    y += size * 0.7;
  });
  return { heads, lines, size, indent, bottom: y };
};

export const ClueColumn: React.FC<{ spec: ClueSpec }> = ({ spec }) => {
  const { heads, lines, size } = clueLayout(spec);
  return (
    <>
      {heads.map((h, i) => (
        <div key={i} style={abs(spec.x, h.y, spec.w, size * 1.3, { fontFamily: FONT.ui, fontWeight: 800, fontSize: size * 0.95, letterSpacing: "0.06em", color: XW.print, borderBottom: `4px solid ${XW.print}` })}>
          {h.title}
        </div>
      ))}
      {lines.map((l, i) => (
        <React.Fragment key={i}>
          {l.i === 0 ? <div style={abs(spec.x, l.y - size, size * 1.4, size * 1.2, { fontFamily: FONT.ui, fontWeight: 800, fontSize: size, lineHeight: `${size * 1.2}px`, color: XW.print })}>{l.n}</div> : null}
          <div style={abs(l.x0, l.y - size, spec.w, size * 1.2, { fontFamily: FONT.ui, fontWeight: 500, fontSize: size, lineHeight: `${size * 1.2}px`, letterSpacing: "-0.01em", color: XW.print, whiteSpace: "nowrap" })}>{l.text}</div>
        </React.Fragment>
      ))}
    </>
  );
};

export const PuzzleHeader: React.FC<{ x: number; y: number; w: number; kicker: string; title: string; size?: number; side?: string; level?: number; levelAt?: number }> = ({ x, y, w, kicker, title, size = 180, side = "Crossword", level = 4, levelAt = 900 }) => (
  <>
    <div style={abs(x, y, w, 0, { borderTop: `6px solid ${XW.print}` })} />
    <div style={abs(x, y + 12, w, 0, { borderTop: `2px solid ${XW.print}` })} />
    <div style={abs(x, y + 30, w, 56, { fontFamily: FONT.ui, fontWeight: 700, fontSize: 44, letterSpacing: "0.01em", color: XW.printSoft })}>{kicker}</div>
    <div style={abs(x - 6, y + 70, w, size * 1.05, { fontFamily: FONT.ui, fontWeight: 850, fontSize: size, lineHeight: `${size * 1.05}px`, letterSpacing: "-0.055em", color: XW.print })}>{title}</div>
    <div style={abs(x + w - 520, y + 34, 520, 50, { fontFamily: FONT.ui, fontWeight: 700, fontSize: 40, color: XW.printSoft, textAlign: "right" })}>{side}</div>
    <div style={abs(x + levelAt - 520, y + 32, 520, 50, { display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 14, fontFamily: FONT.ui, fontWeight: 800, fontSize: 44, color: XW.red })}>
      <span style={{ marginRight: 6 }}>Hard</span>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} style={{ width: 28, height: 28, borderRadius: 14, background: i < level ? XW.red : "rgba(0,0,0,0)", border: `3px solid ${XW.red}`, boxSizing: "border-box" }} />
      ))}
    </div>
  </>
);

export const BrandLogo: React.FC<{ height: number }> = ({ height }) => <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ height, display: "block" }} />;

export type PanelRow = { text: string };
export const panelBoxes = (x: number, y: number, rows: number, rowH = 74, top = 200) => Array.from({ length: rows }, (_, i) => ({ x: x + 40, y: y + top + i * rowH, s: 50 }));

export const SponsorPanel: React.FC<{ x: number; y: number; w: number; h: number; headline: string; rows: PanelRow[]; rowH?: number; top?: number }> = ({ x, y, w, h, headline, rows, rowH = 74, top = 200 }) => {
  const boxes = panelBoxes(x, y, rows.length, rowH, top);
  return (
    <>
      <div style={abs(x, y, w, h, { background: XW.brandSoft, border: `5px solid ${XW.brand}`, boxSizing: "border-box" })} />
      <div style={abs(x + 36, y + 34, w - 72, 62)}>
        <BrandLogo height={62} />
      </div>
      <div style={abs(x + 36, y + 112, w - 60, 60, { fontFamily: FONT.ui, fontWeight: 800, fontSize: 46, letterSpacing: "-0.02em", color: XW.print, whiteSpace: "nowrap" })}>{headline}</div>
      {rows.map((r, i) => {
        const b = boxes[i]!;
        return (
          <React.Fragment key={i}>
            <div style={abs(b.x, b.y, b.s, b.s, { border: `4px solid ${XW.print}`, boxSizing: "border-box", background: "#FBF8F1" })} />
            <div style={abs(b.x + b.s + 22, b.y + 2, w - 160, 50, { fontFamily: FONT.ui, fontWeight: 600, fontSize: 40, color: XW.print, whiteSpace: "nowrap" })}>{r.text}</div>
          </React.Fragment>
        );
      })}
    </>
  );
};

export const ColumnText: React.FC<{ x: number; y: number; w: number; head: string; body: string; lines: number; size?: number }> = ({ x, y, w, head, body, lines, size = 30 }) => (
  <>
    <div style={abs(x, y, w, size * 2, { fontFamily: FONT.ui, fontWeight: 800, fontSize: size * 1.5, letterSpacing: "-0.02em", color: XW.print })}>{head}</div>
    <div style={abs(x, y + size * 2.2, w, lines * size * 1.42, { fontFamily: FONT.ui, fontWeight: 450, fontSize: size, lineHeight: `${size * 1.42}px`, color: XW.printSoft, overflow: "hidden", textAlign: "justify" })}>{body}</div>
  </>
);

export const CoffeeRing: React.FC<{ x: number; y: number; r: number; seed: string; o?: number }> = ({ x, y, r, seed, o = 1 }) => (
  <svg width={r * 2 + 40} height={r * 2 + 40} style={{ position: "absolute", left: x - r - 20, top: y - r - 20, overflow: "visible", mixBlendMode: "multiply", opacity: o }}>
    {Array.from({ length: 5 }, (_, i) => {
      const c = 2 * Math.PI * r;
      const a = c * (0.25 + random(`${seed}a${i}`) * 0.4);
      return <circle key={i} cx={r + 20} cy={r + 20} r={r + i * 2 - 4} fill="none" stroke="#8A5A2E" strokeWidth={3 + random(`${seed}w${i}`) * 6} strokeDasharray={`${a} ${c * 0.18}`} strokeDashoffset={random(`${seed}o${i}`) * c} opacity={0.14 + random(`${seed}p${i}`) * 0.12} strokeLinecap="round" />;
    })}
    <circle cx={r + 20} cy={r + 20} r={r - 8} fill="#9B6A3A" opacity={0.05} />
  </svg>
);

export const CoffeeCup: React.FC<{ x: number; y: number; r: number; f: number }> = ({ x, y, r, f }) => {
  const s = r / 270;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
      <svg width={1} height={1} style={{ ...FULL, transform: `scale(${s})`, transformOrigin: "0 0" }}>
        <defs>
          <radialGradient id="xw-sau" cx="0.38" cy="0.34" r="0.75">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.7" stopColor="#EDE9E2" />
            <stop offset="1" stopColor="#C9C2B6" />
          </radialGradient>
          <radialGradient id="xw-cof" cx="0.45" cy="0.42" r="0.7">
            <stop offset="0" stopColor="#7A4A26" />
            <stop offset="0.6" stopColor={XW.coffee} />
            <stop offset="1" stopColor="#2A170A" />
          </radialGradient>
          <filter id="xw-cs" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={18} />
          </filter>
        </defs>
        <circle cx={30} cy={44} r={270} fill="#2A1606" opacity={0.42} filter="url(#xw-cs)" />
        <circle cx={0} cy={0} r={270} fill="url(#xw-sau)" />
        <circle cx={0} cy={0} r={196} fill="none" stroke="#D8D1C5" strokeWidth={6} />
        <path d="M150 40 Q260 30 262 80 Q262 128 150 120" fill="none" stroke="#2A1606" strokeOpacity={0.25} strokeWidth={46} filter="url(#xw-cs)" />
        <path d="M150 30 Q250 22 252 70 Q252 116 150 108" fill="none" stroke="#F4F1EC" strokeWidth={40} strokeLinecap="round" />
        <circle cx={14} cy={24} r={186} fill="#2A1606" opacity={0.3} filter="url(#xw-cs)" />
        <circle cx={0} cy={0} r={182} fill="#FAF8F4" />
        <circle cx={0} cy={0} r={182} fill="none" stroke="#D9D3C9" strokeWidth={4} />
        <circle cx={0} cy={0} r={150} fill="url(#xw-cof)" />
        <circle cx={0} cy={0} r={150} fill="none" stroke={XW.crema} strokeWidth={14} opacity={0.75} />
        <path d="M-60 -20 Q-10 -70 50 -30 Q90 0 40 40 Q0 70 -40 30" fill="none" stroke={XW.crema} strokeWidth={10} opacity={0.5} />
        <ellipse cx={-70} cy={-80} rx={44} ry={16} fill="#FFFFFF" opacity={0.28} transform="rotate(-30 -70 -80)" />
        {[0, 1, 2].map((i) => {
          const t = (f / 90 + i / 3) % 1;
          const o = Math.sin(t * Math.PI) * 0.22;
          const dy = -t * 260;
          const dx = Math.sin(t * 5 + i) * 30;
          return <path key={i} d={`M${-40 + i * 40 + dx} ${-40 + dy} q30 -40 0 -80 q-30 -40 0 -80`} fill="none" stroke="#FFFFFF" strokeWidth={22} strokeLinecap="round" opacity={o} />;
        })}
      </svg>
    </div>
  );
};

export type Notice = { name: string; initials: string; subject: string; body: string };

const NoticeCard: React.FC<{ notice: Notice; p: number; s: number; w: number; top: number }> = ({ notice, p, s, w, top }) => (
  <div
    style={abs(16 * s, top * s, w - 60 * s, 236 * s, {
      borderRadius: 34 * s,
      background: "rgba(248,248,250,0.95)",
      opacity: Math.min(1, p * 2),
      transform: `translateY(${(1 - p) * -60 * s}px) scale(${0.94 + 0.06 * Math.min(1, p)})`,
      boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
      padding: `${22 * s}px ${24 * s}px`,
      boxSizing: "border-box",
      fontFamily: FONT.ui,
    })}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 14 * s }}>
      <div style={{ width: 54 * s, height: 54 * s, borderRadius: 27 * s, background: XW.green, color: "#fff", fontWeight: 750, fontSize: 23 * s, display: "flex", alignItems: "center", justifyContent: "center" }}>{notice.initials}</div>
      <div style={{ fontWeight: 760, fontSize: 30 * s, color: "#111", letterSpacing: "-0.01em" }}>{notice.name}</div>
      <div style={{ marginLeft: "auto", fontWeight: 500, fontSize: 22 * s, color: "#6A6D75" }}>now</div>
    </div>
    <div style={{ marginTop: 12 * s, fontWeight: 650, fontSize: 24 * s, color: "#1A1B1F", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{notice.subject}</div>
    <div style={{ marginTop: 4 * s, fontWeight: 500, fontSize: 29 * s, color: "#2A2C31", lineHeight: 1.22 }}>{notice.body}</div>
  </div>
);

export const PhoneFlat: React.FC<{ x: number; y: number; w: number; rot: number; lit: number; cards: { notice: Notice; p: number }[]; buzz?: number }> = ({ x, y, w, rot, lit, cards, buzz = 0 }) => {
  const h = w * 2.06;
  const s = w / 470;
  const shown = cards.filter((c) => c.p > 0);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `translate(${buzz}px, 0px) rotate(${rot}deg)` }}>
      <div style={abs(18, 34, w, h, { borderRadius: 70 * s, background: "rgba(20,10,4,0.5)", filter: "blur(22px)" })} />
      <div style={abs(0, 0, w, h, { borderRadius: 70 * s, background: "linear-gradient(135deg, #3A3B40, #121316 40%, #232428)", boxShadow: "inset 0 0 0 3px #5A5B60" })} />
      <div style={abs(14 * s, 14 * s, w - 28 * s, h - 28 * s, { borderRadius: 58 * s, overflow: "hidden", background: "#07080A" })}>
        <div style={abs(0, 0, w, h, { opacity: lit, background: "linear-gradient(170deg, #F2B66B 0%, #E07A4F 38%, #8C4A6A 70%, #3A2E5C 100%)" })} />
        <div style={abs(-40 * s, h * 0.55, w * 1.3, h * 0.6, { opacity: lit * 0.55, borderRadius: "50%", background: "radial-gradient(ellipse at 50% 0%, #FFD9A0 0%, rgba(255,217,160,0) 60%)" })} />
        <div style={abs(0, h * 0.68, w, h * 0.4, { opacity: lit * 0.8, background: "linear-gradient(180deg, rgba(40,30,60,0) 0%, #2A2244 60%)", clipPath: "polygon(0 40%, 18% 22%, 34% 34%, 55% 12%, 74% 30%, 100% 18%, 100% 100%, 0 100%)" })} />
        <div style={abs(0, 0, w, h, { background: "linear-gradient(125deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 35%)" })} />
        <div style={abs((w - 28 * s) / 2 - 60 * s, 22 * s, 120 * s, 34 * s, { borderRadius: 20 * s, background: "#000" })} />
        {shown.map((c, i) => (
          <NoticeCard key={c.notice.name} notice={c.notice} p={c.p} s={s} w={w} top={110 + (shown.length - 1 - i) * 252} />
        ))}
      </div>
    </div>
  );
};

export const Napkin: React.FC<{ x: number; y: number; w: number; h: number; rot: number }> = ({ x, y, w, h, rot }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg)` }}>
    <div style={abs(12, 22, w, h, { background: "rgba(40,20,6,0.32)", filter: "blur(16px)" })} />
    <div style={abs(0, 0, w, h, { backgroundColor: "#F6F4EF", backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.025) 0 2px, rgba(0,0,0,0) 2px 9px), linear-gradient(135deg, #FFFFFF 0%, #F3F1EC 60%, #E6E2D9 100%)" })} />
    <div style={abs(w / 2 - 2, 0, 4, h, { background: "linear-gradient(90deg, rgba(0,0,0,0.06), rgba(255,255,255,0.7))" })} />
    <div style={abs(0, h / 2 - 2, w, 4, { background: "linear-gradient(180deg, rgba(0,0,0,0.06), rgba(255,255,255,0.7))" })} />
  </div>
);

export const Screen: React.FC<{ children: ReactNode }> = ({ children }) => <AbsoluteFill style={{ pointerEvents: "none" }}>{children}</AbsoluteFill>;
