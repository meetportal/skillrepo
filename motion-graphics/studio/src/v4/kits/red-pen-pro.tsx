import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, P } from "./premium";

export const RED = "#CB1822";
export const RED_DEEP = "#9C1019";
export const TONER = "#1B1918";
export const GREEN = P.inbox;
const TEX = "vo/70-english-red-pen";

export type Pt = [number, number];

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const jit = (seed: string, i: number) => random(`${seed}-${i}`) * 2 - 1;

const wave = (seed: string, s: number) => {
  const i = Math.floor(s);
  const u = s - i;
  const e = u * u * (3 - 2 * u);
  return jit(seed, i) * (1 - e) + jit(seed, i + 1) * e;
};

const widthCache = new Map<string, number>();
export const measure = (text: string, size: number, weight = 700, family = FONT.hand, tracking = 0) => {
  const key = `${family}|${weight}|${text}`;
  let unit = widthCache.get(key);
  if (unit === undefined) {
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return text.length * size * 0.5;
    const font = `${weight} 100px "${family}"`;
    ctx.font = font;
    unit = ctx.measureText(text).width / 100;
    if (document.fonts.check(font)) widthCache.set(key, unit);
  }
  return unit * size + tracking * size * text.length;
};

export const fit = (text: string, width: number, weight = 700) => (width / measure(text, 100, weight)) * 100;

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

type Base = { id: string; at: number; dur: number; layer: string };
export type Stroke = Base & { kind: "stroke"; pts: Pt[]; w: number; len: number[]; flick: boolean };
export type Script = Base & { kind: "script"; text: string; x: number; y: number; size: number; weight: number; rot: number };
export type Mark = Stroke | Script;

export const stroke = (id: string, layer: string, at: number, dur: number, raw: Pt[], w = 12, flick = false): Stroke => {
  const pts = spline(raw).map(([x, y], i): Pt => [x + wave(`${id}x`, i / 9) * 1.6, y + wave(`${id}y`, i / 9) * 1.6]);
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  return { kind: "stroke", id, layer, at, dur, pts, w, len, flick };
};

export const script = (id: string, layer: string, at: number, dur: number, text: string, x: number, y: number, size: number, rot = -2, weight = 700): Script => ({ kind: "script", id, layer, at, dur, text, x, y, size, weight, rot });

export const loopPts = (cx: number, cy: number, rx: number, ry: number, seed: string, turns = 1.12, start = Math.PI * 1.32, shrink = 0.075): Pt[] => {
  const n = Math.round(22 * turns);
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const u = i / n;
    const a = start - Math.PI * 2 * turns * u;
    const spiral = 1 + shrink * (0.47 - u) + jit(seed, i) * 0.007;
    return [cx + Math.cos(a) * rx * spiral + u * 12, cy + Math.sin(a) * ry * (spiral + 0.03 * Math.sin(u * 9)) - u * 5];
  });
};

export const linePts = (x0: number, y0: number, x1: number, y1: number, seed: string, bow = 8): Pt[] =>
  Array.from({ length: 6 }, (_, i): Pt => {
    const u = i / 5;
    return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * bow + jit(seed, i) * 3];
  });

export const tickPts = (x: number, y: number, size: number): Pt[] => [
  [x - size * 0.46, y + size * 0.02],
  [x - size * 0.3, y + size * 0.16],
  [x - size * 0.15, y + size * 0.42],
  [x - size * 0.06, y + size * 0.3],
  [x + size * 0.2, y - size * 0.16],
  [x + size * 0.62, y - size * 0.62],
];

export const progress = (f: number, m: Mark) => {
  const u = clamp01((f - m.at) / Math.max(1, m.dur));
  return m.kind === "script" ? u : EASE.inOut(u) * 0.55 + u * 0.45;
};

const at = (m: Stroke, k: number): { i: number; p: Pt } => {
  const target = m.len[m.len.length - 1]! * clamp01(k);
  let i = 1;
  while (i < m.len.length - 1 && m.len[i]! < target) i++;
  const a = m.pts[i - 1]!;
  const b = m.pts[i]!;
  const u = clamp01((target - m.len[i - 1]!) / Math.max(0.001, m.len[i]! - m.len[i - 1]!));
  return { i, p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u] };
};

export const tipOf = (m: Mark, k: number): Pt => {
  if (m.kind === "stroke") return at(m, k).p;
  const w = measure(m.text, m.size, m.weight);
  const n = m.text.replace(/ /gu, "").length;
  const lx = w * k;
  const ly = -m.size * 0.28 + Math.sin(k * n * Math.PI * 2) * m.size * 0.22;
  const a = (m.rot * Math.PI) / 180;
  return [m.x + lx * Math.cos(a) - ly * Math.sin(a), m.y + lx * Math.sin(a) + ly * Math.cos(a)];
};

const outline = (m: Stroke, k: number) => {
  const { i, p } = at(m, k);
  const pts = [...m.pts.slice(0, i), p];
  if (pts.length < 2) return "";
  const total = m.len[m.len.length - 1]!;
  const left: string[] = [];
  const right: string[] = [];
  for (let j = 0; j < pts.length; j++) {
    const a = pts[Math.max(0, j - 1)]!;
    const b = pts[Math.min(pts.length - 1, j + 1)]!;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l;
    const ny = (b[0] - a[0]) / l;
    const s = m.len[Math.min(j, m.len.length - 1)]!;
    const lead = 0.62 + 0.38 * clamp01(s / 26);
    const tail = 1 - (m.flick ? 0.78 : 0.45) * clamp01((s - total * (m.flick ? 0.5 : 0.86)) / (total * (m.flick ? 0.5 : 0.14)));
    const w = (m.w / 2) * lead * tail * (1 + wave(`${m.id}w`, s / 70) * 0.17 + wave(`${m.id}v`, s / 13) * 0.05);
    const c = pts[j]!;
    left.push(`${(c[0] + nx * w).toFixed(1)} ${(c[1] + ny * w).toFixed(1)}`);
    right.unshift(`${(c[0] - nx * w).toFixed(1)} ${(c[1] - ny * w).toFixed(1)}`);
  }
  const r = (m.w * 0.3).toFixed(1);
  return `M${left.join(" L")} A${r} ${r} 0 0 1 ${right[0]} L${right.slice(1).join(" L")} A${r} ${r} 0 0 1 ${left[0]} Z`;
};

const StrokeInk: React.FC<{ m: Stroke; k: number }> = ({ m, k }) => {
  const s = m.pts[0]!;
  const e = m.pts[m.pts.length - 1]!;
  return (
    <g>
      <path d={outline(m, k)} fill={RED} fillRule="nonzero" />
      <circle cx={s[0]} cy={s[1]} r={m.w * 0.34} fill={RED} />
      {k >= 1 && !m.flick ? <circle cx={e[0]} cy={e[1]} r={m.w * 0.29} fill={RED} /> : null}
    </g>
  );
};

const ScriptInk: React.FC<{ m: Script; k: number }> = ({ m, k }) => {
  const w = measure(m.text, m.size, m.weight);
  const id = `rp-c-${m.id}`;
  const edge = k >= 1 ? w + m.size : w * k;
  return (
    <g transform={`translate(${m.x} ${m.y}) rotate(${m.rot})`}>
      <clipPath id={id}>
        <path d={`M${-m.size} ${-m.size * 1.4} L${edge + m.size * 0.14} ${-m.size * 1.4} L${edge - m.size * 0.08} ${m.size * 0.6} L${-m.size} ${m.size * 0.6} Z`} />
      </clipPath>
      <g clipPath={`url(#${id})`} fontFamily={FONT.hand} fontWeight={m.weight} fill={RED}>
        {[...m.text].map((ch, i) => {
          const gx = [...m.text.slice(0, i)].reduce((sum, c) => sum + measure(c, m.size, m.weight), 0) + jit(`${m.id}x`, i) * m.size * 0.01;
          const gy = (jit(`${m.id}y`, i) * 0.024 + Math.sin(i * 0.8 + random(m.id) * 6) * 0.018) * m.size;
          return (
            <text key={i} fontSize={m.size} transform={`translate(${gx.toFixed(2)} ${gy.toFixed(2)}) rotate(${(jit(`${m.id}r`, i) * 3.6).toFixed(2)}) scale(${(1 + jit(`${m.id}s`, i) * 0.03).toFixed(3)} ${(1 + jit(`${m.id}h`, i) * 0.06).toFixed(3)})`}>
              {ch}
            </text>
          );
        })}
      </g>
    </g>
  );
};

const FULL: React.CSSProperties = { position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" };

export const Ink: React.FC<{ f: number; marks: Mark[]; layer: string }> = ({ f, marks, layer }) => (
  <svg width={1} height={1} style={{ ...FULL, opacity: 0.94 }}>
    {marks
      .filter((m) => m.layer === layer && f >= m.at)
      .map((m) => {
        const k = progress(f, m);
        if (k <= 0) return null;
        return m.kind === "stroke" ? <StrokeInk key={m.id} m={m} k={k} /> : <ScriptInk key={m.id} m={m} k={k} />;
      })}
  </svg>
);

export type PenPose = { x: number; y: number; lift: number; lean: number };
export type Tap = { at: number; x: number; y: number };
export type Rest = { from: number; to: number; x: number; y: number };

const raw = (f: number, marks: Mark[], rests: Rest[]): PenPose => {
  const active = marks.filter((m) => m.at <= f && f < m.at + m.dur).pop();
  if (active) {
    const [x, y] = tipOf(active, progress(f, active));
    const bob = active.kind === "script" ? Math.max(0, Math.sin(progress(f, active) * active.text.length * Math.PI * 2)) * 4 : 0;
    return { x, y, lift: bob, lean: 0 };
  }
  const prev = marks.filter((m) => m.at + m.dur <= f).sort((a, b) => a.at + a.dur - b.at - b.dur).pop();
  const next = marks.filter((m) => m.at > f).sort((a, b) => a.at - b.at)[0];
  const rest = rests.find((r) => f >= r.from && f < r.to);
  const from: Pt = prev ? tipOf(prev, 1) : [0, 0];
  const end = prev ? prev.at + prev.dur : 0;
  const up = EASE.out(clamp01((f - end) / 9));
  let pose: PenPose = { x: from[0] + 46 * up, y: from[1] + 26 * up, lift: 58 * up, lean: 0 };
  if (rest) {
    const u = EASE.inOut(clamp01((f - rest.from) / 22));
    pose = { x: pose.x + (rest.x - pose.x) * u, y: pose.y + (rest.y - pose.y) * u, lift: pose.lift + (78 - pose.lift) * u + Math.sin(u * Math.PI) * 40, lean: 0 };
  }
  if (next) {
    const n = tipOf(next, 0);
    const start = rest && rest.to > next.at - 40 ? rest : undefined;
    const dist = Math.hypot(n[0] - pose.x, n[1] - pose.y);
    const travel = Math.min(next.at - Math.max(end, start?.from ?? end), Math.max(6, Math.min(26, dist * 0.03)));
    const u = clamp01((f - (next.at - travel)) / Math.max(1, travel));
    const e = EASE.inOut(u);
    pose = { x: pose.x + (n[0] - pose.x) * e, y: pose.y + (n[1] - pose.y) * e, lift: pose.lift * (1 - e) + Math.sin(u * Math.PI) * Math.min(60, dist * 0.05), lean: 0 };
  }
  return pose;
};

export const penAt = (f: number, marks: Mark[], rests: Rest[] = []): PenPose => {
  const a = raw(f, marks, rests);
  const b = raw(f - 1.5, marks, rests);
  const idle = clamp01(a.lift / 50);
  return { x: a.x + Math.sin(f / 17) * 5 * idle, y: a.y + Math.sin(f / 13 + 1) * 4 * idle, lift: a.lift, lean: Math.max(-1, Math.min(1, (a.x - b.x) / 90)) };
};

const PEN_LEN = 700;

export const Pen: React.FC<{ s: PenPose; angle?: number }> = ({ s, angle = 27 }) => {
  const deg = angle + s.lean * 7;
  const rad = (deg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const h = s.lift;
  const near: Pt = [h * 0.5, h * 0.62];
  const far: Pt = [cos * PEN_LEN * 0.97 + 150 + h * 0.5, sin * PEN_LEN * 0.97 + 215 + h * 0.62];
  const mid: Pt = [cos * 60 + 9 + h * 0.5, sin * 60 + 15 + h * 0.62];
  const nx = -sin;
  const ny = cos;
  const quad = (a: Pt, wa: number, b: Pt, wb: number) => `M${a[0] + nx * wa} ${a[1] + ny * wa} L${b[0] + nx * wb} ${b[1] + ny * wb} L${b[0] - nx * wb} ${b[1] - ny * wb} L${a[0] - nx * wa} ${a[1] - ny * wa} Z`;
  return (
    <svg width={1} height={1} style={{ ...FULL, left: s.x, top: s.y }}>
      <defs>
        <filter id="rp-ps" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={11 + h * 0.1} />
        </filter>
        <filter id="rp-pc" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation={3 + h * 0.09} />
        </filter>
        <linearGradient id="rp-red" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8E0D16" />
          <stop offset="0.13" stopColor="#E23540" />
          <stop offset="0.22" stopColor="#FFB9B2" />
          <stop offset="0.3" stopColor="#E02B36" />
          <stop offset="0.62" stopColor="#B7131E" />
          <stop offset="0.88" stopColor="#5E060C" />
          <stop offset="1" stopColor="#8A1A20" />
        </linearGradient>
        <linearGradient id="rp-steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#77736D" />
          <stop offset="0.2" stopColor="#FFFDF6" />
          <stop offset="0.42" stopColor="#C9C4BA" />
          <stop offset="0.74" stopColor="#5B5751" />
          <stop offset="1" stopColor="#A39C90" />
        </linearGradient>
        <linearGradient id="rp-grip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1A1A1C" />
          <stop offset="0.2" stopColor="#66666B" />
          <stop offset="0.36" stopColor="#2C2C2F" />
          <stop offset="1" stopColor="#0A0A0B" />
        </linearGradient>
      </defs>
      <path d={quad(near, 5, far, 34)} fill="#1A0D05" opacity={0.36} filter="url(#rp-ps)" />
      <path d={quad([near[0], near[1]], 3, mid, 13)} fill="#1A0D05" opacity={Math.max(0.12, 0.5 - h * 0.006)} filter="url(#rp-pc)" />
      <g transform={`translate(${h * 0.1} ${-h * 0.35}) rotate(${deg}) scale(${1 + h * 0.0009})`}>
        <circle cx={3} cy={0} r={4.2} fill={RED_DEEP} />
        <path d="M4 -3.6 L20 -6.5 L20 6.5 L4 3.6 Z" fill="url(#rp-steel)" />
        <path d="M20 -8 L74 -21 L74 21 L20 8 Z" fill="url(#rp-steel)" />
        <rect x={74} y={-23} width={10} height={46} rx={2} fill="#3D3A36" />
        <path d="M84 -23 Q160 -29 250 -25.5 L250 25.5 Q160 29 84 23 Z" fill="url(#rp-grip)" />
        {Array.from({ length: 11 }, (_, i) => (
          <rect key={i} x={98 + i * 13} y={-26.5} width={4} height={53} fill="#000" opacity={0.42} />
        ))}
        <rect x={250} y={-27} width={16} height={54} rx={2} fill="url(#rp-steel)" />
        <rect x={266} y={-25.5} width={372} height={51} fill="url(#rp-red)" />
        <rect x={430} y={-27.5} width={10} height={55} fill="url(#rp-steel)" />
        <path d="M446 -31 L624 -33 Q636 -33 636 -22 L636 -14 L454 -20 Q440 -22 446 -31 Z" fill="#2B0205" opacity={0.45} transform="translate(5 11)" />
        <path d="M446 -31 L624 -33 Q636 -33 636 -22 L636 -14 L454 -20 Q440 -22 446 -31 Z" fill="url(#rp-steel)" />
        <rect x={638} y={-22} width={12} height={44} fill="url(#rp-steel)" />
        <rect x={650} y={-16} width={46} height={32} rx={8} fill="url(#rp-steel)" />
      </g>
    </svg>
  );
};

export type CamKey = { at: number; dur?: number; s: number; x: number; y: number; r: number; cut?: boolean; push?: number };
export type Cam = { s: number; x: number; y: number; r: number };

const held = (k: CamKey, t: number): Cam => {
  const since = Math.max(0, t - k.at - (k.cut ? 0 : (k.dur ?? 40) * 0.8));
  return { s: k.s * (1 + (k.push ?? 0.00018) * since), x: k.x, y: k.y, r: k.r + since * 0.0025 };
};

const evalCam = (cams: CamKey[], i: number, t: number): Cam => {
  const k = cams[i]!;
  const end = held(k, t);
  if (i === 0 || k.cut) return end;
  const start = evalCam(cams, i - 1, t);
  const p = EASE.inOut(clamp01((t - k.at) / (k.dur ?? 40)));
  return { s: start.s * (end.s / start.s) ** p, x: start.x + (end.x - start.x) * p, y: start.y + (end.y - start.y) * p, r: start.r + (end.r - start.r) * p };
};

export const camAt = (t: number, cams: CamKey[]): Cam => {
  let i = 0;
  while (i + 1 < cams.length && cams[i + 1]!.at <= t) i++;
  return evalCam(cams, i, t);
};

export const camCss = (c: Cam, sx = 0, sy = 0) => `translate(${540 + sx}px, ${960 + sy}px) scale(${c.s}) rotate(${c.r}deg) translate(${-c.x}px, ${-c.y}px)`;


export const Smear: React.FC<{ vx: number; vy: number; children: React.ReactNode }> = ({ vx, vy, children }) => {
  const bx = Math.max(0, Math.abs(vx) - 14) * 0.2;
  const by = Math.max(0, Math.abs(vy) - 14) * 0.2;
  const on = bx > 0.5 || by > 0.5;
  return (
    <AbsoluteFill style={{ filter: on ? "url(#rp-smear)" : undefined, overflow: "hidden" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="rp-smear" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${bx.toFixed(1)} ${by.toFixed(1)}`} edgeMode="duplicate" />
        </filter>
      </svg>
      {children}
    </AbsoluteFill>
  );
};

export const Desk: React.FC = () => (
  <div style={{ position: "absolute", left: -2000, top: -2600, width: 5200, height: 9400, backgroundColor: "#1B332C", backgroundImage: `url(${staticFile(`${TEX}/leather.jpg`)})`, backgroundSize: "560px 560px" }} />
);

const STACK = "3px 4px 5px rgba(16,8,2,0.42), 16px 24px 34px rgba(16,8,2,0.42), 44px 64px 90px rgba(10,5,0,0.4)";

export const Paper: React.FC<{ x: number; y: number; w: number; h: number; tint?: string; shadow?: string; radius?: number; folds?: number[]; children?: React.ReactNode }> = ({ x, y, w, h, tint = "#FFFFFF", shadow = STACK, radius = 3, folds = [], children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: radius, boxShadow: shadow }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: radius, overflow: "hidden", backgroundColor: tint, backgroundImage: `url(${staticFile(`${TEX}/paper.jpg`)})`, backgroundSize: "900px 900px", backgroundBlendMode: "multiply" }}>
      {folds.map((fy) => (
        <div
          key={fy}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: fy - 170,
            height: 340,
            background: "linear-gradient(180deg, rgba(90,60,25,0) 0%, rgba(90,60,25,0.075) 48.6%, rgba(70,45,20,0.2) 49.8%, rgba(255,255,255,0.75) 50.3%, rgba(255,255,255,0.28) 52%, rgba(255,255,255,0) 82%)",
          }}
        />
      ))}
      <div style={{ position: "absolute", inset: 0, borderRadius: radius, boxShadow: "inset 1.5px 1.5px 0 rgba(255,255,255,0.8), inset -1.5px -1.5px 0 rgba(120,90,50,0.22)" }} />
    </div>
    {children}
  </div>
);

export const Print: React.FC<{ x: number; y: number; size: number; weight?: number; tracking?: number; fill?: string; anchor?: "start" | "end"; children: string }> = ({ x, y, size, weight = 450, tracking = -0.02, fill = TONER, anchor = "start", children }) => (
  <text x={x} y={y} fontFamily={FONT.ui} fontSize={size} fontWeight={weight} fill={fill} textAnchor={anchor} style={{ letterSpacing: `${tracking}em` }}>
    {children}
  </text>
);

export const Sheet: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1} height={1} style={FULL}>
    {children}
  </svg>
);

export const Rule: React.FC<{ x0: number; x1: number; y: number; o?: number }> = ({ x0, x1, y, o = 0.32 }) => <line x1={x0} x2={x1} y1={y} y2={y} stroke={TONER} strokeWidth={2.5} opacity={o} />;

export const Moved: React.FC<{ x?: number; y?: number; r?: number; s?: number; ox: number; oy: number; children: React.ReactNode }> = ({ x = 0, y = 0, r = 0, s = 1, ox, oy, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transform: `translate(${ox + x}px, ${oy + y}px) rotate(${r}deg) scale(${s}) translate(${-ox}px, ${-oy}px)`, transformOrigin: "0 0" }}>{children}</div>
);

const wire = (d: string, w: number) => (
  <>
    <path d={d} fill="none" stroke="#5E5A53" strokeWidth={w} strokeLinecap="round" />
    <path d={d} fill="none" stroke="#C9C4B8" strokeWidth={w * 0.66} strokeLinecap="round" transform="translate(-0.8 -1)" />
    <path d={d} fill="none" stroke="#FFFDF4" strokeWidth={w * 0.24} strokeLinecap="round" transform="translate(-1.6 -2.2)" />
  </>
);

export const PaperClip: React.FC<{ x: number; y: number; r: number; slide?: number }> = ({ x, y, r, slide = 0 }) => {
  const front = "M26 34 L-148 34 A34 34 0 0 1 -148 -34 L22 -34";
  const wrap = "M22 -34 A27 27 0 0 1 22 20 L0 20 M26 34 A8 8 0 0 0 30 20";
  return (
    <svg width={1} height={1} style={{ ...FULL, left: x, top: y }}>
      <defs>
        <filter id="rp-clip" x="-30%" y="-60%" width="160%" height="260%">
          <feGaussianBlur stdDeviation={3.5} />
        </filter>
      </defs>
      <g transform={`rotate(${r}) translate(${slide} 0)`}>
        <path d={front} fill="none" stroke="#1A0D05" strokeWidth={11} opacity={0.42} filter="url(#rp-clip)" transform={`rotate(${-r}) translate(6 9) rotate(${r})`} />
        {wire(wrap, 10)}
        {wire(front, 10)}
      </g>
    </svg>
  );
};

export const Logo: React.FC<{ x: number; y: number; h: number }> = ({ x, y, h }) => <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ position: "absolute", left: x, top: y, height: h }} />;

export const Pill: React.FC<{ x: number; y: number; w: number; h: number; size: number; children: string }> = ({ x, y, w, h, size, children }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={GREEN} />
    <text x={x + w / 2} y={y + h / 2 + size * 0.36} textAnchor="middle" fontFamily={FONT.ui} fontWeight={700} fontSize={size} fill="#FFFFFF" style={{ letterSpacing: "-0.01em" }}>
      {children}
    </text>
  </g>
);

export const Stamp: React.FC<{ f: number; at: number; cx: number; cy: number; rot: number; text: string }> = ({ f, at: hit, cx, cy, rot, text }) => {
  if (f < hit - 4) return null;
  const down = clamp01((f - hit + 4) / 4);
  const s = 1 + (1 - EASE.in(down)) * 0.75;
  const w = 900;
  const h = 244;
  const mask = `url(${staticFile(`${TEX}/stamp.png`)})`;
  return (
    <div
      style={{
        position: "absolute",
        left: cx - w / 2,
        top: cy - h / 2,
        width: w,
        height: h,
        transform: `rotate(${rot}deg) scale(${s})`,
        opacity: 0.25 + down * 0.71,
        filter: down < 1 ? `blur(${(1 - down) * 7}px)` : undefined,
      }}
    >
      <div style={{ position: "absolute", inset: 0, WebkitMaskImage: mask, maskImage: mask, WebkitMaskSize: "768px 768px", maskSize: "768px 768px", boxSizing: "border-box", border: `17px solid ${GREEN}`, borderRadius: 34, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", inset: 11, border: `5px solid ${GREEN}`, borderRadius: 14 }} />
        <span style={{ fontFamily: FONT.ui, fontWeight: 900, fontSize: 186, letterSpacing: "-0.025em", color: GREEN, lineHeight: 1 }}>{text}</span>
      </div>
    </div>
  );
};

export const Lamp: React.FC<{ f: number }> = ({ f }) => {
  const x = 38 + Math.sin(f / 71) * 0.8;
  const y = 33 + Math.sin(f / 97 + 1) * 0.6;
  return (
    <>
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "multiply", background: `radial-gradient(ellipse 104% 66% at ${x}% ${y}%, #FFFFFF 0%, #FFFBF3 40%, #F5ECDC 62%, #BCA98E 82%, #65523F 102%, #32261B 128%)` }} />
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "soft-light", background: `radial-gradient(ellipse 70% 42% at ${x - 4}% ${y - 8}%, rgba(255,246,226,0.5) 0%, rgba(255,240,205,0) 100%)` }} />
    </>
  );
};
