import type { CSSProperties, ReactNode } from "react";
import { SANS, SERIF } from "../../lib/brand";
import { clamp, expoOut, inOut, ramp } from "../../v3/motion";

export const BOARD = "#F8F8F5";
export const INKM = "#1E2A4C";
export const BLUE = "#2870BC";
export const REDM = "#DD3A55";
export const GREENM = "#15A374";
export const ORANGEM = "#E27526";
export const STICKY = "#F9DD72";

export type Pt = [number, number];

export const noise = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const smooth = (pts: Pt[]) => {
  if (pts.length < 3) return `M${pts.map((p) => p.join(" ")).join(" L")}`;
  let d = `M${pts[0]![0].toFixed(1)} ${pts[0]![1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i]!;
    const q = pts[i + 1]!;
    const mx = (p[0] + q[0]) / 2;
    const my = (p[1] + q[1]) / 2;
    d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const last = pts[pts.length - 1]!;
  d += ` L${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
  return d;
};

export const roughLine = (pts: Pt[], seed: number, amp = 3, step = 40) => {
  const out: Pt[] = [];
  let k = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]!;
    const b = pts[i + 1]!;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(2, Math.round(len / step));
    const nx = -(b[1] - a[1]) / (len || 1);
    const ny = (b[0] - a[0]) / (len || 1);
    for (let j = 0; j < n; j++) {
      const u = j / n;
      const w = (noise(seed * 13 + k++) - 0.5) * 2 * amp * Math.sin(Math.PI * Math.min(1, u * 4 + 0.15));
      out.push([a[0] + (b[0] - a[0]) * u + nx * w, a[1] + (b[1] - a[1]) * u + ny * w]);
    }
  }
  out.push(pts[pts.length - 1]!);
  return smooth(out);
};

export const roughEllipse = (cx: number, cy: number, rx: number, ry: number, seed: number, overshoot = 0.18) => {
  const n = 28;
  const a0 = -Math.PI / 2 - 0.4 + noise(seed) * 0.6;
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const a = a0 + u * Math.PI * 2 * (1 + overshoot);
    const j = 1 + (noise(seed * 7 + i) - 0.5) * 0.05 + u * 0.04;
    pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]);
  }
  return smooth(pts);
};

export const roughRect = (x: number, y: number, w: number, h: number, seed: number) => {
  const o = 14;
  return roughLine(
    [
      [x - o * 0.4, y + 2],
      [x + w + o, y - 3],
      [x + w + 2, y + h + o * 0.6],
      [x - 4, y + h + 1],
      [x + 3, y - o],
    ],
    seed,
    3,
    60,
  );
};

export const Stroke: React.FC<{ d: string; f: number; at: number; dur: number; color: string; width?: number; opacity?: number; min?: number }> = ({ d, f, at, dur, color, width = 12, opacity = 0.94, min = 0 }) => {
  const k = Math.max(min, ramp(f, at, at + dur, (x) => inOut(x) * 0.85 + x * 0.15));
  if (k <= 0) return null;
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />;
};

export const Dashed: React.FC<{ d: string; f: number; at: number; dur: number; color: string; width?: number }> = ({ d, f, at, dur, color, width = 9 }) => {
  const k = ramp(f, at, at + dur, inOut);
  if (k <= 0) return null;
  return (
    <g>
      <mask id={`dm-${at}`}>
        <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={width + 6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />
      </mask>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="30 26" mask={`url(#dm-${at})`} />
    </g>
  );
};

export const Arrow: React.FC<{ from: Pt; to: Pt; f: number; at: number; dur: number; color: string; width?: number; bend?: number; seed: number; head?: number; min?: number }> = ({ from, to, f, at, dur, color, width = 11, bend = 0.15, seed, head = 44, min = 0 }) => {
  const mx = (from[0] + to[0]) / 2;
  const my = (from[1] + to[1]) / 2;
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const ctrl: Pt = [mx - dy * bend, my + dx * bend];
  const pts: Pt[] = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12;
    pts.push([(1 - u) * (1 - u) * from[0] + 2 * (1 - u) * u * ctrl[0] + u * u * to[0], (1 - u) * (1 - u) * from[1] + 2 * (1 - u) * u * ctrl[1] + u * u * to[1]]);
  }
  const end = pts[12]!;
  const prev = pts[10]!;
  const ang = Math.atan2(end[1] - prev[1], end[0] - prev[0]);
  const h1: Pt = [end[0] - Math.cos(ang - 0.5) * head, end[1] - Math.sin(ang - 0.5) * head];
  const h2: Pt = [end[0] - Math.cos(ang + 0.5) * head, end[1] - Math.sin(ang + 0.5) * head];
  return (
    <g>
      <Stroke d={roughLine(pts, seed, 2, 50)} f={f} at={at} dur={dur} color={color} width={width} min={min} />
      <Stroke d={`M${h1[0]} ${h1[1]} L${end[0]} ${end[1]} L${h2[0]} ${h2[1]}`} f={f} at={at + dur} dur={4} color={color} width={width} min={min} />
    </g>
  );
};

export const Cross: React.FC<{ cx: number; cy: number; r: number; f: number; at: number; color?: string; width?: number; seed: number; min?: number }> = ({ cx, cy, r, f, at, color = REDM, width = 18, seed, min = 0 }) => (
  <g>
    <Stroke d={roughLine([[cx - r, cy - r * 0.9], [cx + r, cy + r]], seed, 4, 60)} f={f} at={at} dur={5} color={color} width={width} min={min} />
    <Stroke d={roughLine([[cx + r * 0.95, cy - r], [cx - r, cy + r * 0.9]], seed + 3, 4, 60)} f={f} at={at + 5} dur={5} color={color} width={width} min={min} />
  </g>
);

export const Tick: React.FC<{ x: number; y: number; s: number; f: number; at: number; color?: string; width?: number; seed: number }> = ({ x, y, s, f, at, color = GREENM, width = 14, seed }) => (
  <Stroke d={roughLine([[x - s * 0.5, y], [x - s * 0.12, y + s * 0.42], [x + s * 0.6, y - s * 0.55]], seed, 2, 30)} f={f} at={at} dur={7} color={color} width={width} />
);

export const Hand: React.FC<{ text: string; f: number; at: number; dur?: number; x: number; y: number; size: number; color: string; serif?: boolean; weight?: number; rotate?: number; seed?: number; style?: CSSProperties; min?: number }> = ({ text, f, at, dur, x, y, size, color, serif, weight = 800, rotate = 0, seed = 1, style, min = 0 }) => {
  const chars = [...text];
  const per = (dur ?? Math.max(6, chars.length * 1.2)) / chars.length;
  const floor = Math.floor(min * chars.length + 0.001);
  if (f < at && floor <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rotate}deg)`, transformOrigin: "0 50%", whiteSpace: "pre", fontFamily: serif ? SERIF : SANS, fontStyle: serif ? "italic" : "normal", fontWeight: serif ? 700 : weight, fontSize: size, lineHeight: 1.1, color, letterSpacing: serif ? "0" : "-0.01em", ...style }}>
      {chars.map((ch, i) => {
        const k = i < floor ? 1 : clamp((f - at - i * per) / 2);
        const r = (noise(seed * 31 + i) - 0.5) * 5;
        const dy = (noise(seed * 17 + i) - 0.5) * size * 0.05;
        return (
          <span key={i} style={{ display: "inline-block", opacity: k > 0 ? 1 : 0, transform: `translateY(${dy}px) rotate(${r}deg) scale(${0.9 + 0.1 * expoOut(k)})`, transformOrigin: "50% 80%" }}>
            {ch === " " ? " " : ch}
          </span>
        );
      })}
    </div>
  );
};

export const Sticky: React.FC<{ x: number; y: number; w: number; h: number; rot: number; f: number; at: number; children?: ReactNode; free?: boolean }> = ({ x, y, w, h, rot, f, at, children, free }) => {
  const local = f - at;
  if (local < -6) return null;
  const fall = clamp((local + 6) / 6);
  const s = local < 0 ? 1.35 - 0.35 * fall * fall : 1 + 0.04 * Math.exp(-local / 3) * Math.sin(local * 1.6);
  const lift = local < 0 ? 1 - fall : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${rot + lift * 8}deg) scale(${s})`, opacity: clamp((local + 6) / 2) }}>
      <div style={{ position: "absolute", inset: 0, background: STICKY, boxShadow: `0 ${6 + lift * 30}px ${12 + lift * 30}px rgba(40,40,30,${0.22 - lift * 0.08})`, clipPath: "polygon(0 0, 100% 0, 100% 88%, 90% 100%, 0 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 30, background: "rgba(0,0,0,0.05)" }} />
      <div style={{ position: "absolute", right: 0, bottom: 0, width: "10%", height: "12%", background: "linear-gradient(135deg, #E9C95A 0%, #F4E39C 100%)", clipPath: "polygon(0 0, 100% 0, 0 100%)" }} />
      {free ? children : <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>}
    </div>
  );
};

export const ghostMarks = (seed: number, count: number, w: number, h: number) =>
  Array.from({ length: count }, (_, i) => {
    const x = noise(seed + i * 3) * w;
    const y = noise(seed + i * 5 + 1) * h;
    const pts: Pt[] = Array.from({ length: 5 }, (_, j) => [x + j * (60 + noise(i * 9 + j) * 80), y + (noise(i * 11 + j) - 0.5) * 70]);
    return roughLine(pts, seed + i, 8, 40);
  });

export { clamp, expoOut, inOut, ramp };
