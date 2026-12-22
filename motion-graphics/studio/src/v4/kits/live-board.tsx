import { getLength, getPointAtLength } from "@remotion/paths";
import React from "react";
import { random } from "remotion";
import { EASE, FONT } from "./premium";

export const BW = 2200;
export const BH = 3830;
export const FRAME_W = 34;
export const TRAY_H = 120;

export const INK = { black: "#1D1F26", red: "#C42F2B", blue: "#2C5DB2", green: "#1E8549" };
export type InkName = keyof typeof INK;

const CAP: Record<InkName, [string, string, string]> = {
  black: ["#4A4D57", "#23252C", "#0E0F13"],
  red: ["#F0645C", "#C8302C", "#7E1714"],
  blue: ["#6C9BE6", "#2D60B6", "#16346C"],
  green: ["#5FC48B", "#1F8A4C", "#0D4A27"],
};

export type Pt = [number, number];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const jit = (seed: string, i: number) => random(`${seed}-${i}`) * 2 - 1;

export const smooth = (pts: Pt[]) => {
  if (pts.length < 3) return `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L")}`;
  const first = pts[0]!;
  let d = `M${first[0].toFixed(1)} ${first[1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i]!;
    const q = pts[i + 1]!;
    d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`;
  }
  const last = pts[pts.length - 1]!;
  return `${d} L${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
};

export const sharp = (pts: Pt[]) => `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L")}`;

const LOOSE = 1.25;

export const wobble = (pts: Pt[], seed: string, tight = 3, step = 44): Pt[] => {
  const amp = tight * LOOSE;
  const out: Pt[] = [];
  let k = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]!;
    const b = pts[i + 1]!;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const n = Math.max(1, Math.round(len / step));
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    for (let j = 0; j < n; j++) {
      const u = j / n;
      const w = jit(seed, k++) * amp * (i === 0 && j === 0 ? 0 : 1);
      out.push([a[0] + (b[0] - a[0]) * u + nx * w, a[1] + (b[1] - a[1]) * u + ny * w]);
    }
  }
  out.push(pts[pts.length - 1]!);
  return out;
};

export const roughLine = (pts: Pt[], seed: string, amp = 3, step = 44) => smooth(wobble(pts, seed, amp, step));

export const arcPts = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, seed: string, n = 24, amp = 0.012): Pt[] => {
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const a = a0 + (a1 - a0) * u;
    const j = 1 + jit(seed, i) * amp;
    pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]);
  }
  return pts;
};

export const roughEllipse = (cx: number, cy: number, rx: number, ry: number, seed: string, start = Math.PI * 0.92, over = 0.07) =>
  smooth(arcPts(cx, cy, rx, ry, start, start + Math.PI * 2 * (1 + over), seed, 34, 0.014));

export type Bucket = { cx: number; rimY: number; rx: number; ry: number; botY: number; rx2: number; ry2: number; seed: string };

export const halfWidth = (b: Bucket, y: number) => {
  if (y <= b.rimY) return b.rx;
  if (y >= b.botY) return b.rx2;
  return b.rx + ((b.rx2 - b.rx) * (y - b.rimY)) / (b.botY - b.rimY);
};

export const bucketParts = (b: Bucket) => {
  const { cx, rimY, rx, ry, botY, rx2, ry2, seed } = b;
  const rim = roughEllipse(cx, rimY, rx, ry, `${seed}-rim`);
  const left = wobble(
    [
      [cx - rx + 2, rimY + 6],
      [cx - rx2, botY],
    ],
    `${seed}-l`,
    2.5,
    60,
  );
  const bottom = arcPts(cx, botY, rx2, ry2, Math.PI, 0, `${seed}-b`, 16, 0.01);
  const right = wobble(
    [
      [cx + rx2, botY],
      [cx + rx - 2, rimY + 6],
    ],
    `${seed}-r`,
    2.5,
    60,
  );
  const body = smooth([...left, ...bottom.slice(1), ...right.slice(1)]);
  const band = smooth(arcPts(cx, rimY + ry * 0.32, rx * 0.985, ry, Math.PI * 0.97, Math.PI * 0.03, `${seed}-band`, 18, 0.01));
  const clip = `M${cx - rx} ${rimY} A${rx} ${ry} 0 0 1 ${cx + rx} ${rimY} L${cx + rx2} ${botY} A${rx2} ${ry2} 0 0 1 ${cx - rx2} ${botY} Z`;
  return { rim, body, band, clip };
};

export const hatchPath = (b: Bucket, top: number, gap: number, seed: string, pad = 16) => {
  const pts: Pt[] = [];
  let y = b.botY + b.ry2 + gap * 0.3;
  let side = -1;
  let i = 0;
  while (y > top) {
    const yy = side < 0 ? y : y - gap * (0.4 + random(`${seed}-r${i}`) * 0.3);
    const hw = halfWidth(b, yy) + pad + jit(seed, i) * 16;
    pts.push([b.cx + side * hw, yy + jit(seed, i + 500) * 4]);
    if (side > 0) y -= gap * (0.7 + random(`${seed}-g${i}`) * 0.6);
    side = -side;
    i++;
  }
  pts.push([b.cx + side * (halfWidth(b, top) + pad), top]);
  const first = pts[0]!;
  let d = `M${first[0].toFixed(1)} ${first[1].toFixed(1)}`;
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1]!;
    const c = pts[k]!;
    const bow = 5 + random(`${seed}-b${k}`) * 9;
    d += ` Q${((a[0] + c[0]) / 2).toFixed(1)} ${((a[1] + c[1]) / 2 + bow).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return d;
};

export const dripPath = (pts: Pt[], seed: string) => roughLine(pts, seed, 2.2, 26);

export const envelopePath = (x: number, y: number, w: number, h: number, seed: string) =>
  roughLine(
    [
      [x, y],
      [x + w, y + 2],
      [x + w - 2, y + h],
      [x + 2, y + h - 1],
      [x - 1, y + 4],
      [x + w * 0.5, y + h * 0.56],
      [x + w + 3, y + 3],
    ],
    seed,
    2,
    40,
  );

export const arrowPaths = (from: Pt, to: Pt, seed: string, bend = 0.18, head = 34) => {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const ctrl: Pt = [(from[0] + to[0]) / 2 - dy * bend, (from[1] + to[1]) / 2 + dx * bend];
  const pts: Pt[] = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    pts.push([(1 - u) * (1 - u) * from[0] + 2 * (1 - u) * u * ctrl[0] + u * u * to[0], (1 - u) * (1 - u) * from[1] + 2 * (1 - u) * u * ctrl[1] + u * u * to[1]]);
  }
  const end = pts[14]!;
  const prev = pts[12]!;
  const ang = Math.atan2(end[1] - prev[1], end[0] - prev[0]);
  const h1: Pt = [end[0] - Math.cos(ang - 0.48) * head, end[1] - Math.sin(ang - 0.48) * head];
  const h2: Pt = [end[0] - Math.cos(ang + 0.48) * head, end[1] - Math.sin(ang + 0.48) * head];
  return { shaft: smooth(wobble(pts, seed, 1.5, 30)), head: sharp([h1, end, h2]) };
};

export const tickPath = (x: number, y: number, size: number) =>
  smooth([
    [x - size * 0.5, y - size * 0.05],
    [x - size * 0.28, y + size * 0.2],
    [x - size * 0.12, y + size * 0.42],
    [x + size * 0.18, y - size * 0.05],
    [x + size * 0.55, y - size * 0.55],
  ]);

const measureCache = new Map<string, number>();
export const measure = (text: string, size: number, weight = 700) => {
  const key = `${weight}|${size}|${text}`;
  const hit = measureCache.get(key);
  if (hit !== undefined) return hit;
  if (typeof document === "undefined") return text.length * size * 0.48;
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return text.length * size * 0.48;
  const font = `${weight} ${size}px ${FONT.hand}`;
  ctx.font = font;
  const w = ctx.measureText(text).width;
  if (document.fonts.check(font)) measureCache.set(key, w);
  return w;
};

type Base = { id: string; at: number; dur: number; ink: InkName; group?: string };
export type LineMark = Base & { kind: "line"; d: string; w?: number; layer?: "under" | "over"; dash?: string; clip?: string; mask?: string };
export type TextMark = Base & { kind: "text"; text: string; x: number; y: number; size: number; anchor?: "start" | "middle" };
export type Mark = LineMark | TextMark;

const lenCache = new Map<string, number>();
const pathLen = (d: string) => {
  const hit = lenCache.get(d);
  if (hit !== undefined) return hit;
  const l = getLength(d);
  lenCache.set(d, l);
  return l;
};

export const progress = (f: number, m: Mark) => {
  const u = clamp01((f - m.at) / Math.max(1, m.dur));
  if (m.kind === "text") return u;
  return EASE.inOut(u) * 0.6 + u * 0.4;
};

const textBox = (m: TextMark) => {
  const w = measure(m.text, m.size);
  const x0 = m.anchor === "middle" ? m.x - w / 2 : m.x;
  return { w, x0 };
};

export const tipOf = (m: Mark, k: number): Pt => {
  if (m.kind === "text") {
    const { w, x0 } = textBox(m);
    const n = Math.max(1, m.text.replace(/ /g, "").length);
    return [x0 + w * k, m.y - m.size * 0.3 + Math.sin(k * n * Math.PI * 2) * m.size * 0.2];
  }
  const d = m.d;
  const p = getPointAtLength(d, pathLen(d) * clamp01(k));
  return p ? [p.x, p.y] : [0, 0];
};

export type MarkerState = { x: number; y: number; lift: number; ink: InkName; lean: number; visible: boolean };

const SWAP = 7;

type Ctx = { marks: Mark[]; cam: (t: number) => CamState; aways: [number, number][] };

const offFrame = (t: number, from: Pt, ctx: Ctx): Pt => {
  const c = ctx.cam(t);
  const sy = Math.max(300, Math.min(1900, (from[1] - c.y) * c.s + 960 + 320));
  return [c.x + (1300 - 540) / c.s, c.y + (sy - 960) / c.s];
};

const stateAt = (f: number, ctx: Ctx): MarkerState => {
  const sorted = [...ctx.marks].sort((a, b) => a.at - b.at);
  const active = sorted.filter((m) => m.at <= f && f < m.at + m.dur).pop();
  if (active) {
    const [x, y] = tipOf(active, progress(f, active));
    return { x, y, lift: 0, ink: active.ink, lean: 0, visible: true };
  }
  const prev = sorted.filter((m) => m.at + m.dur <= f).sort((a, b) => a.at + a.dur - (b.at + b.dur)).pop();
  const next = sorted.find((m) => m.at > f);
  if (!prev && !next) return { x: 0, y: 0, lift: 0, ink: "black", lean: 0, visible: false };
  if (!prev && next) {
    const start = tipOf(next, 0);
    const o = offFrame(f, start, ctx);
    const e = EASE.out(clamp01((f - (next.at - SWAP)) / SWAP));
    return { x: o[0] + (start[0] - o[0]) * e, y: o[1] + (start[1] - o[1]) * e, lift: 60 * (1 - e), ink: next.ink, lean: 0, visible: true };
  }
  const p = prev as Mark;
  const end = p.at + p.dur;
  const [ex, ey] = tipOf(p, 1);
  const rest = 54;
  const hover: Pt = [ex + 26, ey - 18];
  const up = EASE.out(clamp01((f - end) / 10));
  const hx = ex + (hover[0] - ex) * up;
  const hy = ey + (hover[1] - ey) * up;
  if (next) {
    const [nx, ny] = tipOf(next, 0);
    const gap = next.at - end;
    const wins = ctx.aways.filter(([a, b]) => a < next.at && b > end);
    const away = next.ink !== p.ink || wins.length > 0;
    if (away) {
      const half = Math.min(SWAP, gap / 2);
      const outAt = Math.max(end, wins.length ? Math.min(...wins.map(([a]) => a)) - half : next.at - 2 * half - 2);
      if (f < outAt) {
        const drift = Math.sin((f - end) / 23) * 4;
        return { x: hx + drift, y: hy + drift * 0.6, lift: rest * up, ink: p.ink, lean: 0, visible: true };
      }
      if (f < outAt + half) {
        const e = EASE.in(clamp01((f - outAt) / half));
        const sx = outAt > end ? hx : ex;
        const sy = outAt > end ? hy : ey;
        const o = offFrame(f, [sx, sy], ctx);
        return { x: sx + (o[0] - sx) * e, y: sy + (o[1] - sy) * e, lift: (outAt > end ? rest : 0) + (70 - (outAt > end ? rest : 0)) * e, ink: p.ink, lean: 1, visible: true };
      }
      if (f < next.at - half) {
        const o = offFrame(f, [nx, ny], ctx);
        return { x: o[0], y: o[1], lift: 70, ink: next.ink, lean: 0, visible: false };
      }
      const e = EASE.out(clamp01((f - (next.at - half)) / half));
      const o = offFrame(f, [nx, ny], ctx);
      return { x: o[0] + (nx - o[0]) * e, y: o[1] + (ny - o[1]) * e, lift: 70 * (1 - e), ink: next.ink, lean: -1, visible: true };
    }
    const dist = Math.hypot(nx - ex, ny - ey);
    const travel = Math.min(gap, Math.max(6, Math.min(26, dist * 0.035)));
    const t0 = next.at - travel;
    if (f >= t0) {
      const u = clamp01((f - t0) / travel);
      const e = EASE.inOut(u);
      const fromLift = gap <= travel ? 0 : rest * up;
      const peak = Math.min(90, 18 + dist * 0.06);
      const fx = gap <= travel ? ex : hx;
      const fy = gap <= travel ? ey : hy;
      return {
        x: fx + (nx - fx) * e,
        y: fy + (ny - fy) * e,
        lift: fromLift * (1 - e) + Math.sin(Math.PI * u) * peak * (gap <= travel ? 1 : 0.5),
        ink: p.ink,
        lean: Math.max(-1, Math.min(1, (nx - fx) / 600)),
        visible: true,
      };
    }
  }
  const drift = Math.sin((f - end) / 23) * 4;
  return { x: hx + drift, y: hy + drift * 0.6, lift: rest * up + Math.sin((f - end) / 17) * 3 * up, ink: p.ink, lean: 0, visible: true };
};

export type Rest = { at: number; x: number; y: number; dur?: number };

export const markerAt = (f: number, marks: Mark[], cam: (t: number) => CamState, aways: [number, number][] = [], rests: Rest[] = []): MarkerState => {
  const ctx: Ctx = { marks, cam, aways };
  const resolve = (t: number) => {
    const st = stateAt(t, ctx);
    const rest = rests.filter((r) => r.at <= t).pop();
    if (!rest) return st;
    const u = EASE.inOut(clamp01((t - rest.at) / (rest.dur ?? 30)));
    const hover = Math.sin(t / 19) * 3;
    return { ...st, x: st.x + (rest.x - st.x) * u + hover, y: st.y + (rest.y - st.y) * u + hover * 0.5, lift: st.lift + (70 - st.lift) * u + Math.sin(Math.PI * u) * 30 };
  };
  const s = resolve(f);
  const b = resolve(f - 1);
  return { ...s, lean: s.lean + Math.max(-1, Math.min(1, (s.x - b.x) / 40)) };
};

export const Eraser: React.FC<{ x: number; y: number; lift?: number; tilt?: number }> = ({ x, y, lift = 0, tilt = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <defs>
      <filter id="lb-eshadow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation={10 + lift * 0.1} />
      </filter>
      <linearGradient id="lb-ebody" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5A5F6B" />
        <stop offset="0.25" stopColor="#3A3E48" />
        <stop offset="1" stopColor="#1E2026" />
      </linearGradient>
    </defs>
    <rect x={-120 + 26 + lift * 0.5} y={-30 + 36 + lift * 0.7} width={250} height={80} rx={14} fill="rgba(25,28,40,0.3)" filter="url(#lb-eshadow)" />
    <g transform={`translate(${lift * 0.3} ${-lift * 0.2}) rotate(${tilt}) scale(${1 + lift * 0.0015})`}>
      <rect x={-125} y={-40} width={250} height={62} rx={14} fill="url(#lb-ebody)" />
      <rect x={-118} y={-38} width={236} height={10} rx={5} fill="rgba(255,255,255,0.18)" />
      <rect x={-120} y={18} width={240} height={26} rx={5} fill="#9A958D" />
      <rect x={-120} y={38} width={240} height={6} fill="#76716A" />
    </g>
  </svg>
);

export const InkDefs: React.FC = () => (
  <defs>
    <filter id="lb-ink" filterUnits="userSpaceOnUse" x={-400} y={-400} width={BW + 800} height={BH + 800} colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves={2} seed={7} result="warp" />
      <feDisplacementMap in="SourceGraphic" in2="warp" scale={4.5} xChannelSelector="R" yChannelSelector="G" result="rough" />
      <feTurbulence type="fractalNoise" baseFrequency="0.42 0.11" numOctaves={2} seed={3} result="grain" />
      <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.55 1.28" result="grainA" />
      <feComposite in="rough" in2="grainA" operator="in" result="body" />
      <feMorphology in="rough" operator="erode" radius={1.8} result="core" />
      <feComposite in="rough" in2="core" operator="out" result="rim" />
      <feColorMatrix in="rim" type="matrix" values="0.55 0 0 0 0  0 0.55 0 0 0  0 0 0.55 0 0  0 0 0 0.6 0" result="rimDark" />
      <feMerge>
        <feMergeNode in="body" />
        <feMergeNode in="rimDark" />
      </feMerge>
    </filter>
    <filter id="lb-ghost" filterUnits="userSpaceOnUse" x={-400} y={-400} width={BW + 800} height={BH + 800}>
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={21} result="warp" />
      <feDisplacementMap in="SourceGraphic" in2="warp" scale={14} xChannelSelector="R" yChannelSelector="G" result="smear" />
      <feGaussianBlur in="smear" stdDeviation="9 2.5" />
    </filter>
  </defs>
);

const NIB = [-1, -0.33, 0.33, 1];

export const InkLine: React.FC<{ m: LineMark; k: number }> = ({ m, k }) => {
  if (k <= 0) return null;
  const w = m.w ?? 13;
  const color = INK[m.ink];
  const nx = Math.cos(-0.7) * w * 0.26;
  const ny = Math.sin(-0.7) * w * 0.26;
  const full = k >= 0.999;
  const body = (
    <g opacity={0.94}>
      {NIB.map((t) => (
        <path
          key={t}
          d={m.d}
          transform={`translate(${(nx * t).toFixed(2)} ${(ny * t).toFixed(2)})`}
          fill="none"
          stroke={color}
          strokeWidth={w * 0.72}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={full ? undefined : "1 1"}
          strokeDashoffset={full ? undefined : 1 - k}
        />
      ))}
    </g>
  );
  if (!m.dash) {
    const clipped = m.clip ? <g clipPath={`url(#${m.clip})`}>{body}</g> : body;
    return m.mask ? <g mask={`url(#${m.mask})`}>{clipped}</g> : clipped;
  }
  return (
    <g>
      <mask id={`lb-dash-${m.id}`} maskUnits="userSpaceOnUse" x={-400} y={-400} width={BW + 800} height={BH + 800}>
        <path d={m.d} fill="none" stroke="#fff" strokeWidth={w * 3} strokeLinecap="round" pathLength={1} strokeDasharray={full ? undefined : "1 1"} strokeDashoffset={full ? undefined : 1 - k} />
      </mask>
      <g mask={`url(#lb-dash-${m.id})`}>
        <path d={m.d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={m.dash} opacity={0.94} />
      </g>
    </g>
  );
};

export const InkText: React.FC<{ m: TextMark; k: number }> = ({ m, k }) => {
  if (k <= 0) return null;
  const { w, x0 } = textBox(m);
  const clipId = `lb-tc-${m.id}`;
  return (
    <g>
      <clipPath id={clipId}>
        <rect x={x0 - m.size * 0.3} y={m.y - m.size * 1.3} width={k >= 0.999 ? w + m.size * 0.8 : m.size * 0.3 + w * k} height={m.size * 1.9} />
      </clipPath>
      <g clipPath={`url(#${clipId})`} fontFamily={FONT.hand} fontWeight={700} fill={INK[m.ink]} opacity={0.95}>
        {[...m.text].map((ch, i) => {
          const gx = x0 + [...m.text.slice(0, i)].reduce((sum, c) => sum + measure(c, m.size), 0) + jit(`${m.id}-x`, i) * m.size * 0.012;
          const gy = m.y + (jit(`${m.id}-y`, i) * 0.028 + Math.sin(i * 0.9 + random(m.id) * 6) * 0.018) * m.size;
          return (
            <text key={i} x={0} y={0} fontSize={m.size} transform={`translate(${gx.toFixed(2)} ${gy.toFixed(2)}) rotate(${(jit(`${m.id}-r`, i) * 4.2).toFixed(2)}) scale(${(1 + jit(`${m.id}-w`, i) * 0.035).toFixed(3)} ${(1 + jit(`${m.id}-h`, i) * 0.07).toFixed(3)})`}>
              {ch}
            </text>
          );
        })}
      </g>
    </g>
  );
};

export const InkMark: React.FC<{ m: Mark; f: number }> = ({ m, f }) => {
  const k = progress(f, m);
  return m.kind === "text" ? <InkText m={m} k={k} /> : <InkLine m={m} k={k} />;
};

export const MarkerBody: React.FC<{ ink: InkName; capped?: boolean; id: string }> = ({ ink, capped = false, id }) => {
  const [hi, mid, lo] = CAP[ink];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-cap`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mid} />
          <stop offset="0.22" stopColor={hi} />
          <stop offset="0.55" stopColor={mid} />
          <stop offset="1" stopColor={lo} />
        </linearGradient>
        <linearGradient id={`${id}-bar`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C9CBD0" />
          <stop offset="0.22" stopColor="#FFFFFF" />
          <stop offset="0.6" stopColor="#E3E4E8" />
          <stop offset="1" stopColor="#8D9098" />
        </linearGradient>
        <linearGradient id={`${id}-nose`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9EA1A8" />
          <stop offset="0.25" stopColor="#E8E9EC" />
          <stop offset="1" stopColor="#5E616A" />
        </linearGradient>
      </defs>
      {capped ? null : <path d="M0 -3.5 Q-2 0 0 3.5 L17 7.5 L17 -7.5 Z" fill={lo} />}
      {capped ? null : <path d="M15 -9 L50 -19 L50 19 L15 9 Z" fill={`url(#${id}-nose)`} />}
      <rect x={46} y={-20.5} width={190} height={41} rx={5} fill={`url(#${id}-bar)`} />
      <rect x={78} y={-20.5} width={120} height={41} fill={`url(#${id}-cap)`} opacity={0.92} />
      <rect x={84} y={-4} width={108} height={3} fill="rgba(255,255,255,0.55)" />
      {capped ? (
        <g>
          <rect x={-2} y={-22.5} width={70} height={45} rx={10} fill={`url(#${id}-cap)`} />
          <rect x={52} y={-22.5} width={6} height={45} fill="rgba(0,0,0,0.18)" />
          <rect x={6} y={-27} width={44} height={6} rx={3} fill={lo} />
        </g>
      ) : (
        <g>
          <rect x={220} y={-22.5} width={82} height={45} rx={12} fill={`url(#${id}-cap)`} />
          <rect x={220} y={-22.5} width={6} height={45} fill="rgba(0,0,0,0.2)" />
          <rect x={236} y={-28} width={52} height={7} rx={3.5} fill={lo} />
        </g>
      )}
      {capped ? <rect x={232} y={-20.5} width={6} height={41} fill="rgba(0,0,0,0.15)" /> : null}
    </g>
  );
};

export const Marker: React.FC<{ s: MarkerState }> = ({ s }) => {
  if (!s.visible) return null;
  const angle = -54 + s.lean * 6;
  const lift = s.lift;
  const ox = lift * 0.32;
  const oy = -lift * 0.22;
  const sc = 1 + lift * 0.0016;
  const rad = (angle * Math.PI) / 180;
  const L = 300;
  const back: Pt = [Math.cos(rad) * L, Math.sin(rad) * L];
  const sh0: Pt = [lift * 0.55, lift * 0.75];
  const sh1: Pt = [back[0] + 70 + lift * 0.55, back[1] + 96 + lift * 0.75];
  const perp: Pt = [-Math.sin(rad), Math.cos(rad)];
  const wA = 7;
  const wB = 24;
  const shadow = [
    [sh0[0] + perp[0] * wA, sh0[1] + perp[1] * wA],
    [sh1[0] + perp[0] * wB, sh1[1] + perp[1] * wB],
    [sh1[0] - perp[0] * wB, sh1[1] - perp[1] * wB],
    [sh0[0] - perp[0] * wA, sh0[1] - perp[1] * wA],
  ]
    .map((p) => p.map((v) => v.toFixed(1)).join(" "))
    .join(" L");
  return (
    <svg style={{ position: "absolute", left: s.x, top: s.y, overflow: "visible" }} width={1} height={1}>
      <defs>
        <filter id="lb-mshadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={7 + lift * 0.12} />
        </filter>
      </defs>
      <path d={`M${shadow} Z`} fill="rgba(25,28,40,1)" opacity={0.2 - Math.min(0.08, lift * 0.0012)} filter="url(#lb-mshadow)" />
      <g transform={`translate(${ox} ${oy}) scale(${sc}) rotate(${angle})`}>
        <MarkerBody ink={s.ink} id="lb-live" />
      </g>
    </svg>
  );
};

const wallNoise = (
  <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
    <filter id="lb-wall">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={5} />
      <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.32  0 0 0 0 0.28  0 0 0 0.22 0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#lb-wall)" />
  </svg>
);

export type Ghost = { kind: "text"; text: string; x: number; y: number; size: number; rot?: number; o?: number } | { kind: "line"; d: string; w?: number; o?: number };

export const Board: React.FC<{ ghosts: Ghost[]; view: { x0: number; y0: number; w: number; h: number }; children?: React.ReactNode }> = ({ ghosts, view, children }) => {
  const pad = 2600;
  return (
    <>
      <div style={{ position: "absolute", left: -pad, top: -pad, width: BW + pad * 2, height: BH + pad * 2, background: "#D8D3CA", overflow: "hidden" }}>
        {wallNoise}
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 40% 30% at 38% 40%, rgba(255,250,240,0.35), rgba(0,0,0,0) 70%)" }} />
      </div>
      <div
        style={{
          position: "absolute",
          left: -FRAME_W,
          top: -FRAME_W,
          width: BW + FRAME_W * 2,
          height: BH + FRAME_W * 2,
          boxShadow: "26px 40px 60px rgba(40,34,26,0.32), 6px 10px 14px rgba(40,34,26,0.22)",
          borderRadius: 6,
          background: "linear-gradient(135deg, #F4F5F6 0%, #C9CCD1 18%, #E9EBEE 42%, #A8ACB3 70%, #D6D8DC 100%)",
        }}
      >
        <div style={{ position: "absolute", inset: 3, borderRadius: 4, boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.7), inset 0 0 0 5px rgba(120,124,132,0.25)" }} />
        {[
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
        ].map(([cx, cy]) => (
          <div
            key={`${cx}${cy}`}
            style={{
              position: "absolute",
              left: cx ? undefined : -6,
              right: cx ? -6 : undefined,
              top: cy ? undefined : -6,
              bottom: cy ? -6 : undefined,
              width: 74,
              height: 74,
              borderRadius: 14,
              background: "linear-gradient(140deg, #9A9DA4, #5F626A)",
              boxShadow: "inset 2px 2px 0 rgba(255,255,255,0.35), 3px 5px 8px rgba(0,0,0,0.25)",
            }}
          />
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: BW, height: BH, background: "#F1F2F0", overflow: "hidden", boxShadow: "inset 2px 3px 6px rgba(60,64,72,0.35)" }}>
        <svg width={BW} height={BH} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <filter id="lb-mottle" filterUnits="userSpaceOnUse" x={0} y={0} width={BW} height={BH}>
              <feTurbulence type="fractalNoise" baseFrequency="0.0016 0.004" numOctaves={3} seed={17} />
              <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.47  0 0 0 0 0.5  0 0 0 0.16 -0.02" />
            </filter>
            <filter id="lb-streak" filterUnits="userSpaceOnUse" x={0} y={0} width={BW} height={BH}>
              <feTurbulence type="fractalNoise" baseFrequency="0.0025 0.04" numOctaves={2} seed={29} />
              <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.52  0 0 0 0 0.56  0 0 0 0.12 -0.035" />
            </filter>
          </defs>
          <rect width={BW} height={BH} filter="url(#lb-mottle)" />
          <rect width={BW} height={BH} filter="url(#lb-streak)" opacity={0.9} />
          <g filter="url(#lb-ghost)">
            {ghosts.map((g, i) =>
              g.kind === "text" ? (
                <text key={i} x={g.x} y={g.y} fontFamily={FONT.hand} fontWeight={700} fontSize={g.size} fill="#59606E" opacity={g.o ?? 0.085} transform={g.rot ? `rotate(${g.rot} ${g.x} ${g.y})` : undefined}>
                  {g.text}
                </text>
              ) : (
                <path key={i} d={g.d} fill="none" stroke="#59606E" strokeWidth={g.w ?? 12} strokeLinecap="round" opacity={g.o ?? 0.08} />
              ),
            )}
          </g>
        </svg>
        {children}
        <div
          style={{
            position: "absolute",
            left: view.x0,
            top: view.y0,
            width: view.w,
            height: view.h,
            pointerEvents: "none",
            background:
              "radial-gradient(ellipse 85% 48% at 8% 4%, rgba(236,244,252,0.42) 0%, rgba(236,244,252,0.13) 42%, rgba(236,244,252,0) 70%), linear-gradient(118deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.32) 38%, rgba(255,255,255,0) 47%), linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(70,74,84,0.07) 100%)",
          }}
        />
      </div>
    </>
  );
};

export const Tray: React.FC<{ markers: { ink: InkName; x: number; rot?: number }[]; eraserX: number; hideEraser?: boolean }> = ({ markers, eraserX, hideEraser = false }) => {
  const top = BH + FRAME_W - 8;
  return (
    <div style={{ position: "absolute", left: -FRAME_W - 10, top, width: BW + FRAME_W * 2 + 20, height: TRAY_H }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 30, background: "linear-gradient(180deg, #6E727A, #9DA1A8)" }} />
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
        <defs>
          <filter id="lb-tshadow" x="-20%" y="-100%" width="140%" height="300%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
        </defs>
        {markers.map((m, i) => (
          <g key={i} transform={`translate(${m.x} ${24}) rotate(${m.rot ?? 0})`}>
            <rect x={10} y={2} width={300} height={34} rx={16} fill="rgba(20,20,30,0.45)" filter="url(#lb-tshadow)" transform="translate(10 8)" />
            <MarkerBody ink={m.ink} capped id={`lb-tray-${i}`} />
          </g>
        ))}
        <g transform={`translate(${eraserX} ${-6})`} opacity={hideEraser ? 0 : 1}>
          <rect x={14} y={14} width={250} height={58} rx={10} fill="rgba(20,20,30,0.45)" filter="url(#lb-tshadow)" />
          <rect x={0} y={0} width={250} height={46} rx={12} fill="#2B2E36" />
          <rect x={0} y={0} width={250} height={14} rx={7} fill="#4A4E58" />
          <rect x={6} y={40} width={238} height={22} rx={4} fill="#8E8A84" />
          <rect x={6} y={56} width={238} height={6} fill="#6D6963" />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 34,
          height: TRAY_H - 34,
          borderRadius: "4px 4px 10px 10px",
          background: "linear-gradient(180deg, #F3F4F6 0%, #C4C7CD 14%, #DCDEE2 40%, #A9ADB4 78%, #80848C 100%)",
          boxShadow: "0 22px 34px rgba(40,34,26,0.34), 0 6px 8px rgba(40,34,26,0.2), inset 0 2px 0 rgba(255,255,255,0.9)",
        }}
      />
    </div>
  );
};

export type CamKey = { at: number; dur?: number; s: number; x: number; y: number; cut?: boolean; drift?: [number, number, number] };
export type CamState = { s: number; x: number; y: number };

const held = (k: CamKey, t: number): CamState => {
  const since = Math.max(0, t - (k.at + (k.cut ? 0 : k.dur ?? 60)));
  const [ds, dx, dy] = k.drift ?? [0.00011, 0, 0];
  return { s: k.s * (1 + ds * since), x: k.x + dx * since, y: k.y + dy * since };
};

const evalCam = (keys: CamKey[], i: number, t: number): CamState => {
  const k = keys[i]!;
  if (i === 0 || k.cut) return held(k, t);
  const start = evalCam(keys, i - 1, k.at);
  const p = EASE.inOut(clamp01((t - k.at) / (k.dur ?? 60)));
  const end = held(k, t);
  const logS = Math.log(start.s) + (Math.log(end.s) - Math.log(start.s)) * p;
  return { s: Math.exp(logS), x: start.x + (end.x - start.x) * p, y: start.y + (end.y - start.y) * p };
};

export const boardCam = (f: number, keys: CamKey[]): CamState => {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1]!.at <= f) i++;
  return evalCam(keys, i, f);
};

export const camTransform = (c: CamState) => `translate(540px, 960px) scale(${c.s}) translate(${-c.x}px, ${-c.y}px)`;

export const camView = (c: CamState) => ({ x0: c.x - 540 / c.s, y0: c.y - 960 / c.s, w: 1080 / c.s, h: 1920 / c.s });
