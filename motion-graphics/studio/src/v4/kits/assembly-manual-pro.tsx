import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { EASE, FONT, settle, snap, tween } from "./premium";

export const M = {
  floor: "#B48A58",
  floorDeep: "#7E5C35",
  paper: "#F7F4ED",
  paperBack: "#EAE5DA",
  paperEdge: "#D8D0C1",
  ink: "#19191D",
  inkSoft: "#5D5D66",
  g1: "#EFEDE8",
  g2: "#D6D3CC",
  g3: "#ABA79F",
  red: "#D8312A",
  redDeep: "#A3211B",
  green: "#1E9A57",
  greenDeep: "#147041",
  amber: "#F2A12A",
  amberDeep: "#C8741A",
  hat: "#F6C945",
  blue: "#1638D6",
  steel: "#B9BEC6",
  steelDark: "#6F7682",
  steelLight: "#EEF1F4",
  white: "#FFFFFF",
};

export type Kind = "main" | "try" | "get" | "email";
export const DOMAIN: Record<Kind, string> = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

export const PAGE = { x: 64, y: 96, w: 968, h: 1760 };

export type Cam = { x: number; y: number; zoom: number };
export type CamKey = { at: number; dur?: number; ease?: (t: number) => number; cam: Partial<Cam> };

export const rig = (f: number, start: Cam, list: CamKey[]): Cam => {
  let cur = start;
  for (const k of list) {
    if (f < k.at) break;
    const prev = cur;
    const target = { ...cur, ...k.cam };
    const d = k.dur ?? 45;
    const p = d <= 0 ? 1 : (k.ease ?? EASE.inOut)(Math.min(1, (f - k.at) / d));
    cur = { x: prev.x + (target.x - prev.x) * p, y: prev.y + (target.y - prev.y) * p, zoom: prev.zoom + (target.zoom - prev.zoom) * p };
  }
  return cur;
};

export const World: React.FC<{ cam: Cam; shake?: { x: number; y: number; r: number }; children?: ReactNode }> = ({ cam, shake = { x: 0, y: 0, r: 0 }, children }) => (
  <AbsoluteFill style={{ background: M.floor, overflow: "hidden" }}>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        transformOrigin: "0 0",
        transform: `translate(${540 + shake.x}px, ${960 + shake.y}px) rotate(${shake.r}deg) scale(${cam.zoom}) translate(${-cam.x}px, ${-cam.y}px)`,
      }}
    >
      {children}
    </div>
  </AbsoluteFill>
);

export const shakeAt = (f: number, t: number, amp: number, len = 16) => {
  if (f < t || f > t + len) return { x: 0, y: 0, r: 0 };
  const k = Math.exp(-(f - t) / (len / 3));
  return { x: Math.sin((f - t) * 2.3) * amp * k, y: Math.cos((f - t) * 2.9) * amp * 0.7 * k, r: Math.sin((f - t) * 1.7) * amp * 0.03 * k };
};

export const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

const cache = new Map<string, string>();

const texture = (key: string, w: number, h: number, pixel: (x: number, y: number) => [number, number, number]) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const [r, g, b] = pixel(x, y);
      img.data[i] = r;
      img.data[i + 1] = g;
      img.data[i + 2] = b;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const url = c.toDataURL("image/jpeg", 0.92);
  cache.set(key, url);
  return url;
};

const hash = (x: number, y: number, s: number) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const smooth = (x: number, y: number, px: number, py: number, s: number) => {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const mx = (n: number) => ((n % px) + px) % px;
  const my = (n: number) => ((n % py) + py) % py;
  const a = hash(mx(x0), my(y0), s);
  const b = hash(mx(x0 + 1), my(y0), s);
  const c = hash(mx(x0), my(y0 + 1), s);
  const d = hash(mx(x0 + 1), my(y0 + 1), s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

const plywoodURL = () =>
  texture("am-ply", 512, 512, (x, y) => {
    const warp = smooth((x / 512) * 3, (y / 512) * 3, 3, 3, 4) * 26;
    const band = smooth((x / 512) * 2, ((y + warp) / 512) * 46, 2, 46, 7);
    const fine = smooth((x / 512) * 24, ((y + warp) / 512) * 180, 24, 180, 9);
    const knot = smooth((x / 512) * 5, (y / 512) * 5, 5, 5, 2);
    const g = hash(x, y, 3) - 0.5;
    const t = 0.86 + band * 0.16 + fine * 0.07 + (knot > 0.78 ? -(knot - 0.78) * 0.9 : 0) + g * 0.05;
    return [184 * t, 140 * t, 92 * t];
  });

const paperURL = () =>
  texture("am-paper", 256, 256, (x, y) => {
    const g = hash(x, y, 21) - 0.5;
    const fib = smooth((x / 256) * 64, (y / 256) * 10, 64, 10, 5) - 0.5;
    const cloud = smooth((x / 256) * 6, (y / 256) * 6, 6, 6, 8) - 0.5;
    const t = 0.99 + g * 0.035 + fib * 0.025 + cloud * 0.03;
    return [247 * t, 244 * t, 237 * t];
  });

export const Floor: React.FC = () => (
  <>
    <div style={abs(-2400, -2400, 6000, 7000, { backgroundColor: M.floor, backgroundImage: `url(${plywoodURL()})`, backgroundSize: "720px 720px" })} />
    <div style={abs(-2400, -2400, 6000, 7000, { background: "radial-gradient(ellipse 1500px 1900px at 2600px 2900px, rgba(255,236,200,0.22) 0%, rgba(0,0,0,0) 60%, rgba(30,18,6,0.28) 100%)" })} />
    {Array.from({ length: 90 }, (_, i) => {
      const x = -300 + hash(i, 1, 77) * 1700;
      const y = -200 + hash(i, 2, 77) * 2400;
      const r = 2 + hash(i, 3, 77) * 5;
      return <div key={i} style={abs(x, y, r * 2.2, r, { background: "rgba(236,214,170,0.75)", borderRadius: r, transform: `rotate(${hash(i, 4, 77) * 180}deg)` })} />;
    })}
  </>
);

export const Pencil: React.FC<{ x: number; y: number; rot?: number; len?: number }> = ({ x, y, rot = 0, len = 520 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: len, height: 34, transform: `rotate(${rot}deg)`, transformOrigin: "0 50%" }}>
    <div style={abs(10, 16, len, 34, { background: "rgba(40,24,8,0.4)", filter: "blur(8px)", borderRadius: 10 })} />
    <div style={abs(0, 0, 60, 34, { background: "linear-gradient(180deg, #E9C9A0, #C79E6C)", clipPath: "polygon(0 50%, 100% 0, 100% 100%)" })} />
    <div style={abs(0, 11, 16, 12, { background: M.ink, clipPath: "polygon(0 50%, 100% 0, 100% 100%)" })} />
    <div style={abs(60, 0, len - 120, 34, { background: "linear-gradient(180deg, #FFD255 0%, #F2B51E 45%, #D99A12 55%, #F5C232 100%)" })} />
    <div style={abs(len - 60, 0, 34, 34, { background: "linear-gradient(180deg, #E4E6EA, #9AA0A8 60%, #D3D6DB)" })} />
    <div style={abs(len - 26, 1, 26, 32, { background: "linear-gradient(180deg, #F2A3A0, #D9716D)", borderRadius: "0 10px 10px 0" })} />
  </div>
);

export const HexKey: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <svg width={360} height={200} viewBox="0 0 360 200" style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: "0 0", overflow: "visible" }}>
    <defs>
      <linearGradient id="hexk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5A6270" />
        <stop offset="0.45" stopColor="#C4CAD3" />
        <stop offset="0.6" stopColor="#3A404A" />
        <stop offset="1" stopColor="#272B32" />
      </linearGradient>
    </defs>
    <path d="M 30 40 L 300 40 Q 330 40 330 70 L 330 170" fill="none" stroke="rgba(30,18,6,0.35)" strokeWidth={26} strokeLinecap="round" transform="translate(10 14)" style={{ filter: "blur(5px)" }} />
    <path d="M 30 40 L 300 40 Q 330 40 330 70 L 330 170" fill="none" stroke="url(#hexk)" strokeWidth={22} strokeLinecap="butt" />
  </svg>
);

const halfPlane = (w: number, h: number, m: [number, number], n: [number, number], sign: number) => {
  const pts: [number, number][] = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const val = (p: [number, number]) => ((p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1]) * sign;
  const out: [number, number][] = [];
  for (let i = 0; i < 4; i++) {
    const a = pts[i]!;
    const b = pts[(i + 1) % 4]!;
    const va = val(a);
    const vb = val(b);
    if (va >= 0) out.push(a);
    if (va >= 0 !== vb >= 0) {
      const k = va / (va - vb);
      out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
    }
  }
  return out.length < 3 ? "polygon(0 0, 0 0, 0 0)" : `polygon(${out.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(", ")})`;
};

const gradientAt = (w: number, h: number, m: [number, number], n: [number, number], stops: [number, string][]) => {
  const ang = (Math.atan2(n[0], -n[1]) * 180) / Math.PI;
  const len = Math.abs(w * n[0]) + Math.abs(h * n[1]);
  const s0 = ((m[0] - w / 2) * n[0] + (m[1] - h / 2) * n[1] + len / 2) / len;
  return `linear-gradient(${ang.toFixed(2)}deg, ${stops.map(([d, c]) => `${c} ${((s0 + d / len) * 100).toFixed(2)}%`).join(", ")})`;
};

export const Leaf: React.FC<{ t: number; over: ReactNode; under: ReactNode; w?: number; h?: number }> = ({ t, over, under, w = PAGE.w, h = PAGE.h }) => {
  if (t <= 0.001) return <>{over}</>;
  if (t >= 0.999) return <>{under}</>;
  const C: [number, number] = [w, h];
  const D: [number, number] = [w - w * 3.17 * t, h - h * 0.773 * t];
  const mid: [number, number] = [(C[0] + D[0]) / 2, (C[1] + D[1]) / 2];
  const dx = C[0] - D[0];
  const dy = C[1] - D[1];
  const L = Math.hypot(dx, dy);
  const n: [number, number] = [dx / L, dy / L];
  const md = mid[0] * n[0] + mid[1] * n[1];
  const a = 1 - 2 * n[0] * n[0];
  const b = -2 * n[0] * n[1];
  const d = 1 - 2 * n[1] * n[1];
  const e = 2 * md * n[0];
  const g = 2 * md * n[1];
  const corner = halfPlane(w, h, mid, n, 1);
  const keep = halfPlane(w, h, mid, n, -1);
  const lift = Math.min(1, t * 6) * Math.min(1, (1 - t) * 6);
  return (
    <>
      <div style={abs(0, 0, w, h)}>{under}</div>
      <div style={abs(0, 0, w, h, { clipPath: corner, background: gradientAt(w, h, mid, n, [[0, `rgba(20,14,6,${0.34 * lift})`], [26, `rgba(20,14,6,${0.16 * lift})`], [110, "rgba(20,14,6,0)"]]) })} />
      <div style={abs(0, 0, w, h, { clipPath: keep })}>{over}</div>
      <div style={abs(0, 0, w, h, { clipPath: keep, background: gradientAt(w, h, mid, n, [[-90 - L * 0.5, "rgba(20,14,6,0)"], [-L * 0.5, `rgba(20,14,6,${0.2 * lift})`], [0, `rgba(20,14,6,${0.06 * lift})`]]) })} />
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, filter: `drop-shadow(${10 * lift}px ${16 * lift}px ${20 * lift}px rgba(20,14,6,${0.32 * lift}))` }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: w,
            height: h,
            transformOrigin: "0 0",
            transform: `matrix(${a}, ${b}, ${b}, ${d}, ${e}, ${g})`,
            clipPath: corner,
            backgroundColor: M.paperBack,
            backgroundImage: `${gradientAt(w, h, mid, n, [[0, "rgba(255,255,255,0.7)"], [40, "rgba(255,255,255,0.15)"], [L * 0.5, "rgba(120,100,70,0.12)"]])}, url(${paperURL()})`,
            backgroundSize: `auto, 256px 256px`,
            backgroundBlendMode: "normal, multiply",
          }}
        />
      </div>
    </>
  );
};

export const Booklet: React.FC<{ rot?: number; children: ReactNode }> = ({ rot = -0.7, children }) => (
  <div style={{ position: "absolute", left: PAGE.x, top: PAGE.y, width: PAGE.w, height: PAGE.h, transform: `rotate(${rot}deg)`, transformOrigin: "50% 50%" }}>
    <div style={abs(-PAGE.w + 20, 26, PAGE.w * 2, PAGE.h + 10, { background: "rgba(36,20,6,0.55)", filter: "blur(30px)" })} />
    {[5, 4, 3, 2, 1].map((k) => (
      <div key={k} style={abs(k * 2.4, k * 3, PAGE.w, PAGE.h, { background: k % 2 ? M.paperEdge : "#E6DFD2", borderRadius: "0 10px 12px 0" })} />
    ))}
    {[5, 4, 3, 2, 1].map((k) => (
      <div key={`l${k}`} style={abs(-PAGE.w - k * 2.4, k * 3, PAGE.w, PAGE.h, { background: k % 2 ? M.paperEdge : "#E6DFD2", borderRadius: "10px 0 0 12px" })} />
    ))}
    <div style={abs(-PAGE.w, 0, PAGE.w, PAGE.h, { backgroundColor: M.paper, backgroundImage: `linear-gradient(90deg, rgba(0,0,0,0) 80%, rgba(40,28,12,0.22) 100%), url(${paperURL()})`, backgroundSize: "auto, 256px 256px", borderRadius: "10px 0 0 10px" })} />
    <div style={abs(0, 0, PAGE.w, PAGE.h, { overflow: "visible" })}>{children}</div>
    <div style={abs(0, 0, 70, PAGE.h, { background: "linear-gradient(90deg, rgba(40,28,12,0.24) 0%, rgba(40,28,12,0.08) 40%, rgba(40,28,12,0) 100%)", pointerEvents: "none" })} />
  </div>
);

export const Page: React.FC<{ children?: ReactNode; tint?: string }> = ({ children, tint }) => (
  <div style={abs(0, 0, PAGE.w, PAGE.h, { overflow: "hidden", borderRadius: "0 8px 10px 0" })}>
    <div style={abs(0, 0, PAGE.w, PAGE.h, { backgroundColor: tint ?? M.paper, backgroundImage: `url(${paperURL()})`, backgroundSize: "256px 256px", backgroundBlendMode: tint ? "multiply" : "normal" })} />
    {children}
    <div style={abs(0, 0, PAGE.w, PAGE.h, { background: "linear-gradient(150deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0) 38%, rgba(60,40,10,0) 70%, rgba(60,40,10,0.07) 100%)", pointerEvents: "none" })} />
  </div>
);

export const Art: React.FC<{ children: ReactNode; w?: number; h?: number }> = ({ children, w = PAGE.w, h = PAGE.h }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {children}
  </svg>
);

const PIP_LAYOUT: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [
    [-1, -1],
    [1, 1],
  ],
  3: [
    [-1, -1],
    [0, 0],
    [1, 1],
  ],
  4: [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ],
};

export const Pips: React.FC<{ x: number; y: number; n: number; size?: number; color?: string; f?: number; at?: number }> = ({ x, y, n, size = 150, color = M.ink, f = 0, at = -99 }) => {
  const pts = PIP_LAYOUT[n] ?? PIP_LAYOUT[1]!;
  const r = size * 0.1;
  const gap = size * 0.26;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={6} y={8} width={size} height={size} rx={size * 0.2} fill="rgba(0,0,0,0.12)" />
      <rect x={0} y={0} width={size} height={size} rx={size * 0.2} fill={color} />
      {pts.map(([px, py], i) => {
        const p = f >= at ? snap(f, at + i * 3) : 1;
        return <circle key={i} cx={size / 2 + px * gap} cy={size / 2 + py * gap} r={r * Math.max(0, p)} fill={M.paper} />;
      })}
    </g>
  );
};

export const StepHead: React.FC<{ f: number; at: number; n: number; title: string[]; size?: number; color?: string; x?: number; y?: number }> = ({ f, at, n, title, size = 128, color = M.ink, x = 70, y = 220 }) => {
  const p = settle(f, at);
  const lineH = size * 0.98;
  return (
    <>
      <Art>
        <Pips x={x} y={y + 6} n={n} f={f} at={at} color={color} />
        <rect x={x} y={y + Math.max(170, title.length * lineH + 26)} width={(PAGE.w - x * 2) * Math.min(1, p * 1.2)} height={6} fill={M.ink} />
      </Art>
      {title.map((line, i) => {
        const q = settle(f, at + 3 + i * 3);
        return (
          <div key={i} style={abs(x + 186, y - size * 0.1 + i * lineH, PAGE.w - x - 200, lineH + 10, { overflow: "hidden" })}>
            <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: size, lineHeight: `${lineH}px`, letterSpacing: "-0.05em", color: M.ink, transform: `translateY(${(1 - q) * 105}%)`, whiteSpace: "nowrap" }}>{line}</div>
          </div>
        );
      })}
    </>
  );
};

export const iso = (d: number) => ({ dx: d * 0.72, dy: d * 0.5 });

export const Board: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  d?: number;
  label?: string;
  size?: number;
  holes?: number[];
  screws?: number[];
  front?: string;
  status?: string;
  o?: number;
}> = ({ x, y, w, h, d = 56, label, size = 50, holes = [], screws = [], front = M.g1, status, o = 1 }) => {
  const { dx, dy } = iso(d);
  return (
    <g opacity={o}>
      <path d={`M ${x + 10} ${y + h + 12} l ${w} 0 l ${dx} ${-dy} l 0 ${-h} l -14 0 Z`} fill="rgba(40,28,12,0.12)" />
      <path d={`M ${x} ${y} L ${x + dx} ${y - dy} L ${x + w + dx} ${y - dy} L ${x + w} ${y} Z`} fill={M.white} stroke={M.ink} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M ${x + w} ${y} L ${x + w + dx} ${y - dy} L ${x + w + dx} ${y + h - dy} L ${x + w} ${y + h} Z`} fill={M.g2} stroke={M.ink} strokeWidth={5} strokeLinejoin="round" />
      <rect x={x} y={y} width={w} height={h} fill={front} stroke={M.ink} strokeWidth={5} strokeLinejoin="round" />
      {holes.map((hx, i) => (
        <g key={i}>
          <ellipse cx={x + hx + dx * 0.5} cy={y - dy * 0.5} rx={17} ry={9} fill={M.ink} />
          {screws.includes(i) ? null : <ellipse cx={x + hx + dx * 0.5 + 3} cy={y - dy * 0.5 + 2} rx={9} ry={4} fill="#3C3C44" />}
        </g>
      ))}
      {label ? (
        <text x={x + 30} y={y + h / 2 + size * 0.36} fontFamily={FONT.ui} fontWeight={680} fontSize={size} letterSpacing="-0.02em" fill={M.ink}>
          {label}
        </text>
      ) : null}
      {status ? <circle cx={x + w - 40} cy={y + h / 2} r={17} fill={status} stroke={M.ink} strokeWidth={4} /> : null}
    </g>
  );
};

export const Arrow: React.FC<{ d: string; head: [number, number, number]; f: number; at: number; dur?: number; color?: string; width?: number }> = ({ d, head, f, at, dur = 10, color = M.ink, width = 7 }) => {
  const p = tween(f, at, at + dur, EASE.out);
  if (p <= 0) return null;
  const hp = tween(f, at + dur * 0.7, at + dur + 3, EASE.out);
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
      <g transform={`translate(${head[0]} ${head[1]}) rotate(${head[2]}) scale(${hp})`}>
        <path d="M 0 0 L -34 -19 L -27 0 L -34 19 Z" fill={color} stroke={color} strokeWidth={4} strokeLinejoin="round" />
      </g>
    </g>
  );
};

export const Measure: React.FC<{ x: number; y1: number; y2: number; f: number; at: number; color?: string }> = ({ x, y1, y2, f, at, color = M.ink }) => {
  const p = tween(f, at, at + 10, EASE.out);
  if (p <= 0) return null;
  const mid = (y1 + y2) / 2;
  const a = mid - (mid - y1) * p;
  const b = mid + (y2 - mid) * p;
  return (
    <g stroke={color} strokeWidth={5} strokeLinecap="round" fill={color}>
      <line x1={x} y1={a + 8} x2={x} y2={b - 8} />
      <path d={`M ${x} ${a} l -12 20 l 24 0 Z`} strokeLinejoin="round" />
      <path d={`M ${x} ${b} l -12 -20 l 24 0 Z`} strokeLinejoin="round" />
      <line x1={x - 26} y1={y1} x2={x + 26} y2={y1} strokeDasharray="6 9" strokeWidth={4} opacity={p} />
      <line x1={x - 26} y1={y2} x2={x + 26} y2={y2} strokeDasharray="6 9" strokeWidth={4} opacity={p} />
    </g>
  );
};

export const BigCross: React.FC<{ x: number; y: number; r: number; f: number; at: number; color?: string; width?: number }> = ({ x, y, r, f, at, color = M.red, width = 30 }) => {
  const a = tween(f, at, at + 6, EASE.out);
  const b = tween(f, at + 6, at + 12, EASE.out);
  if (a <= 0) return null;
  return (
    <g strokeLinecap="round" fill="none">
      <line x1={x - r} y1={y - r} x2={x - r + 2 * r * a} y2={y - r + 2 * r * a} stroke={M.paper} strokeWidth={width + 16} />
      <line x1={x - r} y1={y - r} x2={x - r + 2 * r * a} y2={y - r + 2 * r * a} stroke={color} strokeWidth={width} />
      {b > 0 ? (
        <>
          <line x1={x + r} y1={y - r} x2={x + r - 2 * r * b} y2={y - r + 2 * r * b} stroke={M.paper} strokeWidth={width + 16} />
          <line x1={x + r} y1={y - r} x2={x + r - 2 * r * b} y2={y - r + 2 * r * b} stroke={color} strokeWidth={width} />
        </>
      ) : null}
    </g>
  );
};

export const Warning: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = M.red }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 75 6 L 146 136 L 4 136 Z" fill={color} stroke={color} strokeWidth={16} strokeLinejoin="round" />
    <rect x={67} y={44} width={16} height={56} rx={8} fill={M.paper} />
    <circle cx={75} cy={118} r={10} fill={M.paper} />
  </g>
);

export const Tick: React.FC<{ x: number; y: number; f: number; at: number; s?: number; color?: string; ring?: boolean }> = ({ x, y, f, at, s = 1, color = M.green, ring = true }) => {
  if (f < at) return null;
  const p = snap(f, at);
  const draw = tween(f, at + 2, at + 9, EASE.out);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * p})`}>
      {ring ? <circle r={36} fill={color} /> : null}
      <path d="M -17 1 L -5 13 L 18 -12" fill="none" stroke={ring ? M.white : color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
    </g>
  );
};

export type Pose = {
  lean: number;
  head: number;
  la: [number, number];
  ra: [number, number];
  ll: [number, number];
  rl: [number, number];
  drop?: number;
  mouth?: "smile" | "flat" | "sad" | "o" | "grin";
  eyes?: "open" | "closed";
  hand?: "open" | "key";
};

export const POSE: Record<string, Pose> = {
  stand: { lean: 0, head: 0, la: [-14, -6], ra: [14, 6], ll: [-6, -2], rl: [6, 2] },
  scratch: { lean: -4, head: 10, la: [-14, -8], ra: [150, -110], ll: [-6, -2], rl: [6, 2], mouth: "flat" },
  wave: { lean: 0, head: 6, la: [-14, -6], ra: [150, 170], ll: [-6, -2], rl: [6, 2], mouth: "grin" },
  point: { lean: 4, head: 8, la: [-14, -6], ra: [100, 104], ll: [-6, -2], rl: [8, 4] },
  pointLeft: { lean: -4, head: -8, la: [-100, -104], ra: [14, 6], ll: [-8, -4], rl: [6, 2] },
  carry: { lean: 6, head: 0, la: [60, 120], ra: [80, 120], ll: [-10, -4], rl: [12, 4] },
  press: { lean: 16, head: 14, la: [60, 20], ra: [74, 30], ll: [-14, -6], rl: [10, 2], mouth: "o" },
  cheer: { lean: 0, head: 0, la: [-150, -170], ra: [150, 170], ll: [-10, -4], rl: [10, 4], mouth: "grin" },
  sad: { lean: 6, head: 14, la: [-6, -2], ra: [6, 2], ll: [-4, -2], rl: [4, 2], mouth: "sad" },
  shrug: { lean: 0, head: -8, la: [-70, -150], ra: [70, 150], ll: [-6, -2], rl: [6, 2], mouth: "flat" },
  listen: { lean: -6, head: -12, la: [-14, -6], ra: [140, -150], ll: [-6, -2], rl: [6, 2], mouth: "o" },
  thumbs: { lean: 0, head: 6, la: [-14, -6], ra: [70, 170], ll: [-6, -2], rl: [6, 2], mouth: "grin" },
  sit: { lean: -4, head: 4, la: [40, 80], ra: [50, 90], ll: [86, 6], rl: [94, 0], drop: 0 },
  chin: { lean: 10, head: 16, la: [40, 90], ra: [60, 175], ll: [86, 6], rl: [94, 0], mouth: "flat" },
};

export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
  const m = (x: number, y: number) => x + (y - x) * t;
  const m2 = (x: [number, number], y: [number, number]): [number, number] => [m(x[0], y[0]), m(x[1], y[1])];
  return { ...(t < 0.5 ? a : b), lean: m(a.lean, b.lean), head: m(a.head, b.head), la: m2(a.la, b.la), ra: m2(a.ra, b.ra), ll: m2(a.ll, b.ll), rl: m2(a.rl, b.rl), drop: m(a.drop ?? 0, b.drop ?? 0) };
};

const pt = (x: number, y: number, a: number, l: number): [number, number] => [x + Math.sin((a * Math.PI) / 180) * l, y + Math.cos((a * Math.PI) / 180) * l];

export const Mascot: React.FC<{ x: number; y: number; s?: number; pose?: Pose; f: number; flip?: boolean; lying?: number; hat?: boolean }> = ({ x, y, s = 1, pose = POSE.stand!, f, flip = false, lying = 0, hat = true }) => {
  const breathe = Math.sin(f * 0.09) * 1.6;
  const blink = f % 97 < 4 || pose.eyes === "closed";
  const lean = pose.lean;
  const ux = Math.sin((lean * Math.PI) / 180);
  const uy = -Math.cos((lean * Math.PI) / 180);
  const px = Math.cos((lean * Math.PI) / 180);
  const py = Math.sin((lean * Math.PI) / 180);
  const sh = 88 + breathe;
  const shL: [number, number] = [ux * sh - px * 30, uy * sh - py * 30];
  const shR: [number, number] = [ux * sh + px * 30, uy * sh + py * 30];
  const hd: [number, number] = [ux * (sh + 52), uy * (sh + 52)];
  const limb = (o: [number, number], a: [number, number], l1: number, l2: number) => {
    const k = pt(o[0], o[1], a[0], l1);
    const e = pt(k[0], k[1], a[1], l2);
    return { d: `M ${o[0]} ${o[1]} L ${k[0]} ${k[1]} L ${e[0]} ${e[1]}`, e };
  };
  const armL = limb(shL, pose.la, 48, 44);
  const armR = limb(shR, pose.ra, 48, 44);
  const legL = limb([-17, -4], pose.ll, 56, 54);
  const legR = limb([17, -4], pose.rl, 56, 54);
  const tube = (d: string, key: string) => (
    <g key={key}>
      <path d={d} fill="none" stroke={M.ink} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={M.white} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  const foot = (e: [number, number], dir: number) => <ellipse cx={e[0] + dir * 8} cy={e[1] + 4} rx={22} ry={12} fill={M.ink} />;
  const mouth = pose.mouth ?? "smile";
  return (
    <g transform={`translate(${x} ${y + (pose.drop ?? 0)}) rotate(${lying}) scale(${flip ? -s : s} ${s})`}>
      {lying === 0 ? <ellipse cx={8} cy={114} rx={74} ry={12} fill="rgba(40,28,12,0.12)" /> : null}
      {tube(legL.d, "ll")}
      {tube(legR.d, "rl")}
      {foot(legL.e, -1)}
      {foot(legR.e, 1)}
      <g transform={`rotate(${lean})`}>
        <path d={`M -36 0 Q -40 ${-sh * 0.5} -30 ${-sh + 2} Q 0 ${-sh - 12} 30 ${-sh + 2} Q 40 ${-sh * 0.5} 36 0 Q 0 10 -36 0 Z`} fill={M.white} stroke={M.ink} strokeWidth={6} strokeLinejoin="round" />
        <rect x={-17} y={-sh * 0.62} width={34} height={24} rx={3} fill={M.white} stroke={M.ink} strokeWidth={4} />
        <path d={`M -17 ${-sh * 0.62} L 0 ${-sh * 0.62 + 13} L 17 ${-sh * 0.62}`} fill="none" stroke={M.ink} strokeWidth={4} strokeLinejoin="round" />
      </g>
      {tube(armL.d, "la")}
      {tube(armR.d, "ra")}
      <circle cx={armL.e[0]} cy={armL.e[1]} r={13} fill={M.white} stroke={M.ink} strokeWidth={5} />
      <circle cx={armR.e[0]} cy={armR.e[1]} r={13} fill={M.white} stroke={M.ink} strokeWidth={5} />
      {pose.hand === "key" ? <path d={`M ${armR.e[0] - 4} ${armR.e[1] - 6} l 0 -46 l 26 0`} fill="none" stroke={M.steelDark} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /> : null}
      <g transform={`translate(${hd[0]} ${hd[1]}) rotate(${pose.head})`}>
        <circle r={44} fill={M.white} stroke={M.ink} strokeWidth={6} />
        {blink ? (
          <>
            <path d="M -21 -2 q 7 5 14 0" fill="none" stroke={M.ink} strokeWidth={5} strokeLinecap="round" />
            <path d="M 7 -2 q 7 5 14 0" fill="none" stroke={M.ink} strokeWidth={5} strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx={-14} cy={-3} r={6} fill={M.ink} />
            <circle cx={14} cy={-3} r={6} fill={M.ink} />
          </>
        )}
        {mouth === "smile" ? <path d="M -12 16 Q 0 25 12 16" fill="none" stroke={M.ink} strokeWidth={5} strokeLinecap="round" /> : null}
        {mouth === "grin" ? <path d="M -16 13 Q 0 32 16 13 Z" fill={M.ink} stroke={M.ink} strokeWidth={4} strokeLinejoin="round" /> : null}
        {mouth === "flat" ? <path d="M -10 19 L 10 19" fill="none" stroke={M.ink} strokeWidth={5} strokeLinecap="round" /> : null}
        {mouth === "sad" ? <path d="M -12 23 Q 0 13 12 23" fill="none" stroke={M.ink} strokeWidth={5} strokeLinecap="round" /> : null}
        {mouth === "o" ? <ellipse cx={0} cy={19} rx={6} ry={8} fill={M.ink} /> : null}
        {hat ? (
          <g>
            <path d="M -40 -22 Q -40 -64 0 -66 Q 40 -64 40 -22 Z" fill={M.hat} stroke={M.ink} strokeWidth={5} strokeLinejoin="round" />
            <path d="M -52 -20 L 52 -20" stroke={M.ink} strokeWidth={9} strokeLinecap="round" />
            <path d="M 0 -64 L 0 -26" stroke={M.ink} strokeWidth={4} />
          </g>
        ) : null}
      </g>
    </g>
  );
};

export const Screw: React.FC<{ x: number; y: number; rot?: number; s?: number; sink?: number; spin?: number; lift?: number; shadow?: boolean }> = ({ x, y, rot = 0, s = 1, sink = 0, spin = 0, lift = 0, shadow = true }) => {
  const len = 150 * (1 - sink);
  const slot = Math.sin(spin) * 15;
  const id = `scr${Math.round(x)}${Math.round(y)}`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * (1 + lift * 0.12)})`}>
      <defs>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={M.steelDark} />
          <stop offset="0.35" stopColor={M.steelLight} />
          <stop offset="0.65" stopColor={M.steel} />
          <stop offset="1" stopColor="#4E5560" />
        </linearGradient>
      </defs>
      {shadow ? <path d={`M -28 ${-6} L 28 ${-6} L 10 ${len} L -10 ${len} Z`} fill="rgba(40,28,12,0.3)" transform={`translate(${10 + lift * 26} ${12 + lift * 30})`} style={{ filter: `blur(${4 + lift * 6}px)` }} /> : null}
      {len > 4 ? (
        <g>
          <path d={`M -11 4 L 11 4 L 11 ${len - 26} L 0 ${len} L -11 ${len - 26} Z`} fill={`url(#${id}h)`} stroke="#3A3F48" strokeWidth={2.5} strokeLinejoin="round" />
          {Array.from({ length: Math.max(0, Math.floor((len - 18) / 15)) }, (_, i) => (
            <path key={i} d={`M -13 ${16 + i * 15} L 13 ${10 + i * 15}`} stroke="#4B515B" strokeWidth={3.2} strokeLinecap="round" />
          ))}
        </g>
      ) : null}
      <path d="M -30 6 Q -30 -22 0 -24 Q 30 -22 30 6 Z" fill={`url(#${id}h)`} stroke="#3A3F48" strokeWidth={3} strokeLinejoin="round" />
      <path d={`M ${slot - 4} -22 L ${slot + 4} -22 L ${slot + 3} 2 L ${slot - 3} 2 Z`} fill="#3A3F48" />
      <path d="M -22 -14 Q -10 -21 6 -20" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth={3} strokeLinecap="round" />
    </g>
  );
};

export const ScrewOutline: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} fill="none" stroke={M.ink} strokeWidth={4} strokeDasharray="9 8" strokeLinejoin="round">
    <path d="M -30 6 Q -30 -22 0 -24 Q 30 -22 30 6 Z" />
    <path d="M -11 6 L -11 124 L 0 150 L 11 124 L 11 6" />
  </g>
);

export const PartsBag: React.FC<{ x: number; y: number; w?: number; h?: number; rot?: number; open?: number; wobble?: number; children?: ReactNode; labels?: string[] }> = ({
  x,
  y,
  w = 440,
  h = 360,
  rot = 0,
  open = 0,
  wobble = 0,
  children,
  labels = ["SPF", "DKIM", "DMARC"],
}) => {
  const tear = Math.min(1, open);
  const flat = open > 1 ? Math.min(1, open - 1) : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${rot + wobble}deg) scaleY(${1 - flat * 0.08})`, transformOrigin: "50% 60%" }}>
      <div style={abs(18, 26, w, h, { background: "rgba(40,28,12,0.28)", filter: "blur(16px)", borderRadius: 26 })} />
      <div style={abs(0, 54, w, h - 54, { background: "rgba(236,242,248,0.42)", borderRadius: "10px 10px 26px 26px", border: "3px solid rgba(255,255,255,0.9)", boxShadow: "inset 0 0 0 2px rgba(120,140,160,0.25)", overflow: "hidden" })}>
        <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h - 54, opacity: 1 - flat }}>{children}</div>
        <div style={abs(-40, -20, w * 0.4, h * 1.4, { background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 100%)", transform: "rotate(18deg)" })} />
        <div style={abs(w * 0.62, -20, w * 0.12, h * 1.4, { background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.45) 50%, rgba(255,255,255,0) 100%)", transform: "rotate(18deg)" })} />
        <div style={abs(w - 190, h - 54 - 150, 170, 130, { background: M.white, borderRadius: 10, border: `3px solid ${M.ink}`, boxShadow: "2px 3px 0 rgba(0,0,0,0.12)", display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 16 })}>
          {labels.map((l) => (
            <div key={l} style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 31, lineHeight: "36px", letterSpacing: "0.02em", color: M.ink }}>
              {l}
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: 60, transform: `translate(${tear * 160}px, ${-tear * 140}px) rotate(${tear * 24}deg)`, opacity: 1 - Math.max(0, tear - 0.6) * 2.5, transformOrigin: "100% 100%" }}>
        <div style={abs(0, 0, w, 60, { background: "rgba(236,242,248,0.55)", borderRadius: "10px 10px 0 0", border: "3px solid rgba(255,255,255,0.9)" })} />
        <div style={abs(0, 30, w, 8, { background: M.red, opacity: 0.85 })} />
        <div style={abs(0, 42, w, 5, { background: M.red, opacity: 0.6 })} />
      </div>
      {tear > 0 ? <div style={abs(0, 50, w, 8, { background: "repeating-linear-gradient(90deg, rgba(255,255,255,0.95) 0 10px, rgba(255,255,255,0) 10px 18px)" })} /> : null}
    </div>
  );
};

export const Sun: React.FC<{ x: number; y: number; r?: number; f: number }> = ({ x, y, r = 40, f }) => (
  <g transform={`translate(${x} ${y}) rotate(${f * 0.6})`}>
    {Array.from({ length: 8 }, (_, i) => (
      <line key={i} x1={0} y1={r + 12} x2={0} y2={r + 30} stroke={M.ink} strokeWidth={6} strokeLinecap="round" transform={`rotate(${i * 45})`} />
    ))}
    <circle r={r} fill={M.amber} stroke={M.ink} strokeWidth={6} />
  </g>
);

export const Moon: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 44 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M ${r * 0.2} ${-r} A ${r} ${r} 0 1 0 ${r} ${r * 0.35} A ${r * 0.78} ${r * 0.78} 0 0 1 ${r * 0.2} ${-r} Z`} fill={M.paper} stroke={M.ink} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={r * 1.5} cy={-r * 0.8} r={5} fill={M.ink} />
    <circle cx={r * 1.9} cy={r * 0.1} r={4} fill={M.ink} />
  </g>
);

export const Meter: React.FC<{ x: number; y: number; cells?: number; fill: number; w?: number; h?: number; color?: string; done?: boolean }> = ({ x, y, cells = 5, fill, w = 560, h = 92, color = M.amber, done = false }) => {
  const gap = 12;
  const cw = (w - 24 - gap * (cells - 1)) / cells;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={6} y={8} width={w} height={h} rx={h / 2} fill="rgba(40,28,12,0.12)" />
      <rect x={0} y={0} width={w} height={h} rx={h / 2} fill={M.white} stroke={M.ink} strokeWidth={6} />
      {Array.from({ length: cells }, (_, i) => {
        const k = Math.max(0, Math.min(1, fill - i));
        const cx = 12 + i * (cw + gap);
        const r = i === 0 ? "l" : i === cells - 1 ? "r" : "m";
        const rx = r === "m" ? 8 : (h - 24) / 2;
        return (
          <g key={i}>
            <rect x={cx} y={12} width={cw} height={h - 24} rx={rx} fill={M.g1} stroke={M.g3} strokeWidth={3} />
            {k > 0 ? <rect x={cx} y={12} width={cw * k} height={h - 24} rx={rx} fill={done ? M.green : color} /> : null}
          </g>
        );
      })}
    </g>
  );
};

export const Flame: React.FC<{ x: number; y: number; s?: number; f: number; color?: string }> = ({ x, y, s = 1, f, color = M.amber }) => {
  const k = 1 + Math.sin(f * 0.5) * 0.05 + Math.sin(f * 0.83) * 0.04;
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * k})`}>
      <path d="M 0 0 C -38 -6 -40 -50 -16 -76 C -14 -56 -2 -52 0 -60 C 4 -84 18 -100 22 -112 C 30 -84 44 -66 40 -36 C 38 -14 22 0 0 0 Z" fill={color} stroke={M.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 2 -8 C -14 -10 -16 -30 -4 -42 C 0 -32 8 -38 10 -48 C 18 -36 22 -22 16 -14 C 12 -9 8 -8 2 -8 Z" fill="#FFE08A" />
    </g>
  );
};

export const SendButton: React.FC<{ x: number; y: number; r?: number; press?: number; color?: string }> = ({ x, y, r = 170, press = 0, color = M.green }) => {
  const ry = r * 0.42;
  const lift = 64 * (1 - press * 0.7);
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={16} cy={30} rx={r * 1.28} ry={ry * 1.28} fill="rgba(40,28,12,0.15)" />
      <path d={`M ${-r * 1.25} 0 L ${-r * 1.25} 34 A ${r * 1.25} ${ry * 1.25} 0 0 0 ${r * 1.25} 34 L ${r * 1.25} 0`} fill={M.g2} stroke={M.ink} strokeWidth={6} strokeLinejoin="round" />
      <ellipse cx={0} cy={0} rx={r * 1.25} ry={ry * 1.25} fill={M.g1} stroke={M.ink} strokeWidth={6} />
      <path d={`M ${-r} ${-lift} L ${-r} 0 A ${r} ${ry} 0 0 0 ${r} 0 L ${r} ${-lift}`} fill={M.greenDeep} stroke={M.ink} strokeWidth={6} strokeLinejoin="round" />
      <ellipse cx={0} cy={-lift} rx={r} ry={ry} fill={color} stroke={M.ink} strokeWidth={6} />
      <ellipse cx={-r * 0.35} cy={-lift - ry * 0.35} rx={r * 0.35} ry={ry * 0.2} fill="rgba(255,255,255,0.35)" />
      <g transform={`translate(0 ${-lift}) scale(1 0.42)`}>
        <rect x={-62} y={-44} width={124} height={88} rx={10} fill={M.white} stroke={M.ink} strokeWidth={10} />
        <path d="M -62 -40 L 0 8 L 62 -40" fill="none" stroke={M.ink} strokeWidth={10} strokeLinejoin="round" />
      </g>
    </g>
  );
};

export const Envelope: React.FC<{ x: number; y: number; w?: number; rot?: number; o?: number }> = ({ x, y, w = 160, rot = 0, o = 1 }) => {
  const h = w * 0.66;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      <rect x={-w / 2 + 8} y={-h / 2 + 10} width={w} height={h} rx={10} fill="rgba(40,28,12,0.14)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill={M.white} stroke={M.ink} strokeWidth={6} />
      <path d={`M ${-w / 2 + 4} ${-h / 2 + 4} L 0 ${h * 0.08} L ${w / 2 - 4} ${-h / 2 + 4}`} fill="none" stroke={M.ink} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

export const Sticker: React.FC<{ x: number; y: number; w: number; lines: string[]; size?: number; rot?: number; f: number; at: number; color?: string }> = ({ x, y, w, lines, size = 84, rot = -6, f, at, color = M.hat }) => {
  if (f < at) return null;
  const p = snap(f, at);
  const s = 1.5 - 0.5 * Math.min(1.2, p);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: "50% 50%", opacity: Math.min(1, p * 3) }}>
      <div style={{ position: "absolute", inset: 0, transform: "translate(10px, 14px)", background: "rgba(40,28,12,0.3)", filter: "blur(10px)", borderRadius: 24 }} />
      <div style={{ position: "relative", background: color, border: `7px solid ${M.ink}`, borderRadius: 24, padding: `${size * 0.22}px ${size * 0.36}px ${size * 0.3}px` }}>
        {lines.map((l, i) => (
          <div key={i} style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: size, lineHeight: 1.0, letterSpacing: "-0.045em", color: M.ink }}>
            {l}
          </div>
        ))}
      </div>
    </div>
  );
};

export const ReplyCard: React.FC<{ x: number; y: number; w?: number; rot?: number; name: string; initials: string; role: string; subject: string; body: string; o?: number }> = ({ x, y, w = 920, rot = 0, name, initials, role, subject, body, o = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, transform: `rotate(${rot}deg)`, opacity: o }}>
    <div style={{ position: "absolute", inset: 0, transform: "translate(18px, 26px)", background: "rgba(30,18,6,0.4)", filter: "blur(22px)", borderRadius: 34 }} />
    <div style={{ position: "relative", background: M.white, borderRadius: 34, padding: "40px 46px 48px", border: `5px solid ${M.ink}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ width: 112, height: 112, borderRadius: 56, background: M.ink, color: M.white, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 760, fontSize: 46, letterSpacing: "-0.02em" }}>{initials}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: 52, lineHeight: "60px", letterSpacing: "-0.02em", color: M.ink }}>{name}</div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 520, fontSize: 40, lineHeight: "50px", color: M.inkSoft }}>{role}</div>
        </div>
        <div style={{ background: M.green, color: M.white, borderRadius: 40, padding: "10px 26px 12px", fontFamily: FONT.ui, fontWeight: 760, fontSize: 40 }}>Reply</div>
      </div>
      <div style={{ marginTop: 26, paddingTop: 22, borderTop: `4px solid ${M.g2}`, fontFamily: FONT.ui, fontWeight: 600, fontSize: 40, lineHeight: "50px", color: M.inkSoft, letterSpacing: "-0.01em" }}>{subject}</div>
      <div style={{ marginTop: 14, fontFamily: FONT.ui, fontWeight: 720, fontSize: 84, lineHeight: "92px", letterSpacing: "-0.035em", color: M.ink }}>{body}</div>
    </div>
  </div>
);

export const Logo: React.FC<{ x: number; y: number; w: number; o?: number; s?: number }> = ({ x, y, w, o = 1, s = 1 }) => (
  <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ position: "absolute", left: x, top: y, width: w, opacity: o, transform: `scale(${s})`, transformOrigin: "0 50%" }} />
);

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const ManualCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1176 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ background: M.ink, borderRadius: 20, padding: "8px 30px 14px", boxShadow: "8px 14px 26px rgba(30,18,6,0.35)" }}>
        <div style={{ fontFamily: FONT.ui, fontWeight: 680, fontSize: 56, lineHeight: 1.18, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? M.white : "rgba(255,255,255,0.4)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
