import React from "react";
import { Img, random, staticFile } from "remotion";
import { EASE, FONT, settle, tween } from "./premium";

export const BT = {
  skyTop: "#0E1236",
  skyHigh: "#26245A",
  skyMid: "#5A2F6E",
  skyLow: "#C24F6C",
  horizon: "#F7965C",
  sun: "#FFE2B0",
  far: "#3A2C5E",
  farLit: "#FFB070",
  block: "#221B3E",
  blockSide: "#171230",
  blockTop: "#3A2F5C",
  window: "#FFC774",
  windowCool: "#A9D2FF",
  street: "#100C22",
  paper: "#F8F3EA",
  spam: "#FF3348",
  spamDeep: "#8E0B22",
  inbox: "#4DF0A6",
  inboxDeep: "#0B7A4C",
  ice: "#D6EBFF",
  brand: "#2870BC",
  airRed: "#D93A3A",
  airBlue: "#2A5DB0",
  ink: "#15141C",
  amber: "#FFB547",
};

export type V3 = [number, number, number];

export type Cam = { yaw: number; pitch: number; dist: number; x: number; y: number; z: number; f: number; ox: number; oy: number; roll: number };

export type CamKey = { at: number; dur?: number } & Partial<Cam>;

const CAM0: Cam = { yaw: 0, pitch: 0, dist: 1500, x: 0, y: 0, z: 0, f: 1500, ox: 0, oy: 0, roll: 0 };

const FIELDS = ["yaw", "pitch", "dist", "x", "y", "z", "f", "ox", "oy", "roll"] as const;

export const camAt = (fr: number, ks: CamKey[], dur = 60): Cam => {
  let cur: Cam = { ...CAM0 };
  for (const k of ks) {
    if (fr < k.at) break;
    const prev = cur;
    const target: Cam = { ...prev };
    for (const key of FIELDS) {
      const v = k[key];
      if (v !== undefined) target[key] = v;
    }
    const d = k.dur ?? dur;
    const p = d <= 0 ? 1 : EASE.inOut(Math.min(1, (fr - k.at) / d));
    const next: Cam = { ...prev };
    for (const key of FIELDS) next[key] = prev[key] + (target[key] - prev[key]) * p;
    cur = next;
  }
  return cur;
};

const RAD = Math.PI / 180;

export const toCam = (c: Cam, p: V3): V3 => {
  const dx = p[0] - c.x;
  const dy = p[1] - c.y;
  const dz = p[2] - c.z;
  const a = c.yaw * RAD;
  const b = c.pitch * RAD;
  const x1 = dx * Math.cos(a) - dz * Math.sin(a);
  const z1 = dx * Math.sin(a) + dz * Math.cos(a);
  const y2 = dy * Math.cos(b) - z1 * Math.sin(b);
  const z2 = dy * Math.sin(b) + z1 * Math.cos(b);
  return [x1, y2, z2 + c.dist];
};

export type Pt = { x: number; y: number; s: number; depth: number };

export const fromCam = (c: Cam, q: V3): Pt => {
  const depth = Math.max(60, q[2]);
  const s = c.f / depth;
  const r = c.roll * RAD;
  const x = q[0] * s;
  const y = q[1] * s;
  return { x: 540 + c.ox + x * Math.cos(r) - y * Math.sin(r), y: 960 + c.oy + x * Math.sin(r) + y * Math.cos(r), s, depth };
};

export const project = (c: Cam, p: V3): Pt => fromCam(c, toCam(c, p));

export const horizonY = (c: Cam) => project(c, [c.x, c.y, c.z + 1e6]).y;

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const v3 = { sub, add, mul, dot, cross, norm };

const poly = (pts: Pt[]) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

const LIGHT = norm([-0.5, -0.8, -0.45]);

const shadeHex = (hex: string, k: number, tint?: [string, number]) => {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  r *= k;
  g *= k;
  b *= k;
  if (tint && tint[1] > 0) {
    const t = parseInt(tint[0].slice(1), 16);
    r += (((t >> 16) & 255) - r) * tint[1];
    g += (((t >> 8) & 255) - g) * tint[1];
    b += ((t & 255) - b) * tint[1];
  }
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${c(r)},${c(g)},${c(b)})`;
};

export type Plane = { pos: V3; yaw: number; pitch: number; roll: number; size: number };

const MESH: Record<string, V3> = {
  N: [0.55, 0, 0],
  T: [-0.45, 0, 0],
  B: [-0.45, 0.21, 0],
  LM: [-0.45, -0.03, -0.17],
  L: [-0.45, -0.15, -0.42],
  RM: [-0.45, -0.03, 0.17],
  R: [-0.45, -0.15, 0.42],
};

const rotLocal = (pl: Plane, v: V3): V3 => {
  const r = pl.roll * RAD;
  const p = pl.pitch * RAD;
  const y = pl.yaw * RAD;
  const a: V3 = [v[0], v[1] * Math.cos(r) - v[2] * Math.sin(r), v[1] * Math.sin(r) + v[2] * Math.cos(r)];
  const b: V3 = [a[0] * Math.cos(p) - a[1] * Math.sin(p), a[0] * Math.sin(p) + a[1] * Math.cos(p), a[2]];
  return [b[0] * Math.cos(y) + b[2] * Math.sin(y), b[1], -b[0] * Math.sin(y) + b[2] * Math.cos(y)];
};

export const planeWorld = (pl: Plane, v: V3): V3 => add(pl.pos, mul(rotLocal(pl, v), pl.size));

export const planeForward = (pl: Plane): V3 => norm(rotLocal(pl, [1, 0, 0]));

export const headingTo = (from: V3, to: V3) => {
  const d = sub(to, from);
  const yaw = Math.atan2(-d[2], d[0]) / RAD;
  const pitch = Math.atan2(d[1], Math.hypot(d[0], d[2])) / RAD;
  return { yaw, pitch };
};

const WING_W = 1000;
const WING_H = 430;

export const wingPoint = (pl: Plane, side: "L" | "R", u: number, v: number): V3 => {
  const T = planeWorld(pl, MESH.T!);
  const N = planeWorld(pl, MESH.N!);
  const S = planeWorld(pl, MESH[side]!);
  return add(T, add(mul(sub(N, T), u / WING_W), mul(sub(S, T), v / WING_H)));
};

export const planeBox = (c: Cam, pl: Plane) => {
  const pts = Object.values(MESH).map((v) => project(c, planeWorld(pl, v)));
  return { x0: Math.min(...pts.map((p) => p.x)), x1: Math.max(...pts.map((p) => p.x)), y0: Math.min(...pts.map((p) => p.y)), y1: Math.max(...pts.map((p) => p.y)) };
};

export const planeAnchor = (c: Cam, pl: Plane, side: "L" | "R", u: number, v: number) => project(c, wingPoint(pl, side, u, v));

export type Livery = { stamp: string; stampColor?: string; lines?: boolean; stripe?: [string, string]; tint?: [string, number]; glow?: number };

const WingSkin: React.FC<{ c: Cam; pl: Plane; side: "L" | "R"; livery: Livery; id: string }> = ({ c, pl, side, livery, id }) => {
  const sT = project(c, planeWorld(pl, MESH.T!));
  const sN = project(c, planeWorld(pl, MESH.N!));
  const sS = project(c, planeWorld(pl, MESH[side]!));
  const a = (sN.x - sT.x) / WING_W;
  const b = (sN.y - sT.y) / WING_W;
  const cc = (sS.x - sT.x) / WING_H;
  const d = (sS.y - sT.y) / WING_H;
  const area = Math.abs(a * d - b * cc) * WING_W * WING_H;
  if (area < 1500) return null;
  const [s1, s2] = livery.stripe ?? [BT.airRed, BT.airBlue];
  const stripes: React.ReactNode[] = [];
  for (let i = 0; i < 9; i++) {
    const v0 = i * 48;
    stripes.push(<polygon key={i} points={`0,${v0} 34,${v0 + 14} 34,${v0 + 38} 0,${v0 + 24}`} fill={i % 2 ? s2 : s1} />);
  }
  const len = Math.hypot(sN.x - sT.x, sN.y - sT.y) || 1;
  let ux = (sN.x - sT.x) / len;
  let uy = (sN.y - sT.y) / len;
  let flip = false;
  if (ux < 0) {
    ux = -ux;
    uy = -uy;
    flip = true;
  }
  const k = len / WING_W;
  let vx = cc;
  let vy = d;
  if (ux * vy - uy * vx < 0) {
    vx = -vx;
    vy = -vy;
  }
  const at = wingAt(sT, sN, sS, flip ? 640 : 90, 52);
  const lines = livery.lines !== false;
  return (
    <g>
      <clipPath id={`clip-${id}`}>
        <polygon points={`0,0 ${WING_W},0 0,${WING_H}`} />
      </clipPath>
      <g transform={`matrix(${a} ${b} ${cc} ${d} ${sT.x} ${sT.y})`} clipPath={`url(#clip-${id})`}>
        {stripes}
        {lines ? (
          <g fill="#2B2A36" opacity={0.55}>
            <rect x={90} y={150} width={430} height={22} rx={8} />
            <rect x={90} y={200} width={360} height={12} rx={6} opacity={0.7} />
            <rect x={90} y={232} width={300} height={12} rx={6} opacity={0.7} />
            <rect x={90} y={264} width={230} height={12} rx={6} opacity={0.7} />
            <path d="M92 318 q20 -26 38 0 t38 0 t38 0" stroke="#2B2A36" strokeWidth={8} fill="none" opacity={0.7} />
          </g>
        ) : null}
      </g>
      <g transform={`matrix(${ux * k} ${uy * k} ${vx} ${vy} ${at.x} ${at.y})`}>
        <rect x={-10} y={-50} width={livery.stamp.length * 33 + 36} height={66} rx={12} fill="none" stroke={livery.stampColor ?? BT.airRed} strokeWidth={5} opacity={0.9} />
        <text x={8} y={2} fontFamily={FONT.display} fontWeight={760} fontSize={50} letterSpacing={-1} fill={livery.stampColor ?? BT.airRed}>
          {livery.stamp}
        </text>
      </g>
    </g>
  );
};

const wingAt = (sT: Pt, sN: Pt, sS: Pt, u: number, v: number) => ({
  x: sT.x + ((sN.x - sT.x) * u) / WING_W + ((sS.x - sT.x) * v) / WING_H,
  y: sT.y + ((sN.y - sT.y) * u) / WING_W + ((sS.y - sT.y) * v) / WING_H,
});

const PARTS: { name: string; faces: string[][]; skin?: "L" | "R" }[] = [
  { name: "keelL", faces: [["N", "T", "B"]] },
  { name: "keelR", faces: [["N", "B", "T"]] },
  { name: "wingL", faces: [["N", "LM", "T"], ["N", "L", "LM"]], skin: "L" },
  { name: "wingR", faces: [["N", "T", "RM"], ["N", "RM", "R"]], skin: "R" },
];

export const PaperPlane: React.FC<{ c: Cam; pl: Plane; livery: Livery; id: string; fringe?: number; rim?: number; rimColor?: string; opacity?: number }> = ({ c, pl, livery, id, fringe = 0, rim = 0, rimColor = BT.spam, opacity = 1 }) => {
  const cv: Record<string, V3> = {};
  const sv: Record<string, Pt> = {};
  for (const [k, v] of Object.entries(MESH)) {
    cv[k] = toCam(c, planeWorld(pl, v));
    sv[k] = fromCam(c, cv[k]!);
  }
  if (Object.values(cv).some((q) => q[2] < 120)) return null;
  const rimDir = norm([0.55, 0.55, -0.3]);
  const parts = PARTS.map((part) => {
    const depth = part.faces.flat().reduce((m, k) => m + cv[k]![2], 0) / part.faces.flat().length;
    const faces = part.faces.map((fc, i) => {
      const p0 = cv[fc[0]!]!;
      const p1 = cv[fc[1]!]!;
      const p2 = cv[fc[2]!]!;
      let n = norm(cross(sub(p1, p0), sub(p2, p0)));
      const view = norm(mul(add(p0, add(p1, p2)), -1 / 3));
      if (dot(n, view) < 0) n = mul(n, -1);
      const diff = Math.max(0, dot(n, LIGHT));
      const r = Math.max(0, dot(n, rimDir)) * rim;
      const base = part.name.startsWith("keel") ? 0.7 : 0.8;
      const k = Math.min(1.06, base + 0.34 * diff + (i === 0 ? 0.04 : 0));
      const fill = shadeHex(BT.paper, k, r > 0.01 ? [rimColor, Math.min(0.28, r * 0.35)] : livery.tint);
      return <polygon key={i} points={poly(fc.map((q) => sv[q]!))} fill={fill} stroke={shadeHex(BT.paper, k * 0.9)} strokeWidth={1} strokeLinejoin="round" />;
    });
    return { depth, part, faces };
  });
  parts.sort((a, b) => b.depth - a.depth);
  const outline = PARTS.flatMap((p) => p.faces).map((fc) => poly(fc.map((q) => sv[q]!)));
  return (
    <g opacity={opacity}>
      {livery.glow ? (
        <g opacity={livery.glow}>
          {outline.map((pts, i) => (
            <polygon key={i} points={pts} fill="none" stroke={BT.inbox} strokeWidth={14} strokeLinejoin="round" opacity={0.35} />
          ))}
        </g>
      ) : null}
      {fringe > 0 ? (
        <g>
          <g transform={`translate(${-5 * fringe} ${-1 * fringe})`} opacity={0.5}>
            {outline.map((pts, i) => (
              <polygon key={i} points={pts} fill="#22C8FF" />
            ))}
          </g>
          <g transform={`translate(${5 * fringe} ${1 * fringe})`} opacity={0.5}>
            {outline.map((pts, i) => (
              <polygon key={i} points={pts} fill="#FF2A55" />
            ))}
          </g>
        </g>
      ) : null}
      {parts.map(({ part, faces }) => (
        <g key={part.name}>
          {faces}
          {part.skin ? <WingSkin c={c} pl={pl} side={part.skin} livery={livery} id={`${id}-${part.name}`} /> : null}
        </g>
      ))}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {outline.map((pts, i) => (
          <polygon key={i} points={pts} stroke="rgba(38,28,64,0.55)" strokeWidth={Math.max(1.2, 2.6 * sv.N!.s * (pl.size / 600))} />
        ))}
        <line x1={sv.N!.x} y1={sv.N!.y} x2={sv.T!.x} y2={sv.T!.y} stroke="rgba(255,255,255,0.9)" strokeWidth={Math.max(1, 2.4 * sv.N!.s * (pl.size / 600))} />
        <line x1={sv.N!.x} y1={sv.N!.y} x2={sv.LM!.x} y2={sv.LM!.y} stroke="rgba(60,48,90,0.35)" strokeWidth={Math.max(1, 1.8 * sv.N!.s * (pl.size / 600))} />
        <line x1={sv.N!.x} y1={sv.N!.y} x2={sv.RM!.x} y2={sv.RM!.y} stroke="rgba(60,48,90,0.35)" strokeWidth={Math.max(1, 1.8 * sv.N!.s * (pl.size / 600))} />
      </g>
    </g>
  );
};

export const Streaks: React.FC<{ c: Cam; pl: Plane; len: number; opacity?: number; color?: string; seed: string; reverse?: boolean; count?: number }> = ({ c, pl, len, opacity = 1, color = "#FFF4E6", seed, reverse = false, count = 11 }) => {
  if (len <= 1 || opacity <= 0) return null;
  const fwd = planeForward(pl);
  const dir = reverse ? fwd : mul(fwd, -1);
  const roots: V3[] = [];
  const anchors: V3[] = reverse ? [MESH.N!, MESH.L!, MESH.R!, MESH.N!] : [MESH.L!, MESH.R!, MESH.T!, MESH.B!, MESH.LM!, MESH.RM!];
  for (let i = 0; i < count; i++) {
    const a = anchors[i % anchors.length]!;
    const j: V3 = [a[0] + (reverse ? 0.05 : -0.02), a[1] + (random(`${seed}y${i}`) - 0.5) * 0.4, a[2] + (random(`${seed}z${i}`) - 0.5) * 0.5];
    roots.push(planeWorld(pl, j));
  }
  return (
    <g>
      {roots.map((r, i) => {
        const l = len * (0.45 + random(`${seed}l${i}`) * 0.75);
        const segs = 5;
        const out: React.ReactNode[] = [];
        for (let k = 0; k < segs; k++) {
          const p0 = project(c, add(r, mul(dir, (l * k) / segs)));
          const p1 = project(c, add(r, mul(dir, (l * (k + 1)) / segs)));
          const wdt = Math.max(1, (i % 3 === 0 ? 26 : 6) * p0.s * (1 - (0.7 * k) / segs) * (pl.size / 600));
          out.push(<line key={k} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={color} strokeWidth={wdt} strokeLinecap="round" opacity={opacity * (i % 3 === 0 ? 0.14 : 0.5) * (1 - k / segs) ** 1.6} />);
        }
        return <g key={i}>{out}</g>;
      })}
    </g>
  );
};

export const Motes: React.FC<{ c: Cam; t: number; n?: number; seed: string; center: V3; spread: V3; color?: string; opacity?: number; flow?: V3 }> = ({ c, t, n = 70, seed, center, spread, color = "#FFE4B8", opacity = 1, flow = [0, 0, 0] }) => {
  const items: { p: Pt; r: number; a: number }[] = [];
  for (let i = 0; i < n; i++) {
    const base: V3 = [center[0] + (random(`${seed}x${i}`) - 0.5) * spread[0], center[1] + (random(`${seed}y${i}`) - 0.5) * spread[1], center[2] + (random(`${seed}z${i}`) - 0.5) * spread[2]];
    const ph = random(`${seed}p${i}`) * 6.28;
    const bob: V3 = [Math.sin(t * 0.6 + ph) * 14, Math.cos(t * 0.5 + ph) * 10, 0];
    const p = project(c, add(add(base, bob), mul(flow, t)));
    if (p.depth < 140) continue;
    const big = random(`${seed}b${i}`) > 0.86;
    items.push({ p, r: (big ? 12 : 3.4 + random(`${seed}r${i}`) * 3) * p.s, a: big ? 0.32 : 0.55 + random(`${seed}a${i}`) * 0.45 });
  }
  return (
    <g opacity={opacity}>
      {items.map(({ p, r, a }, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={r * 2.4} fill={color} opacity={a * 0.18} />
          <circle cx={p.x} cy={p.y} r={r} fill={color} opacity={a} />
        </g>
      ))}
    </g>
  );
};

export const SkyDusk: React.FC<{ c: Cam; warmth?: number; sunX?: number }> = ({ c, warmth = 1, sunX = 300 }) => {
  const h = horizonY(c);
  const shift = -c.yaw * 9;
  const sx = sunX + shift;
  return (
    <g>
      <defs>
        <linearGradient id="bt-sky" x1={0} y1={h - 1500} x2={0} y2={h + 40} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={BT.skyTop} />
          <stop offset="0.38" stopColor={BT.skyHigh} />
          <stop offset="0.66" stopColor={BT.skyMid} />
          <stop offset="0.86" stopColor={BT.skyLow} />
          <stop offset="1" stopColor={BT.horizon} />
        </linearGradient>
        <radialGradient id="bt-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={BT.sun} stopOpacity={1} />
          <stop offset="0.18" stopColor={BT.sun} stopOpacity={0.95} />
          <stop offset="0.24" stopColor="#FFB77A" stopOpacity={0.55} />
          <stop offset="1" stopColor="#FF8A5C" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill="url(#bt-sky)" />
      <rect x={-200} y={h + 40} width={1480} height={2400} fill={BT.horizon} />
      <circle cx={sx} cy={h - 60} r={520} fill="url(#bt-sun)" opacity={0.85 * warmth + 0.15} />
      {[0, 1, 2, 3, 4].map((i) => {
        const y = h - 280 - i * 170 - random(`cl${i}`) * 60;
        const x = ((random(`cx${i}`) * 1600 + shift * (0.6 + i * 0.1)) % 2200) - 500;
        const wdt = 600 + random(`cw${i}`) * 700;
        return <rect key={i} x={x} y={y} width={wdt} height={14 + random(`ch${i}`) * 18} rx={14} fill={i < 2 ? "#FFB08A" : "#B5629A"} opacity={0.35 - i * 0.04} />;
      })}
    </g>
  );
};

type Bld = { x: number; w: number; h: number; lit: number; spire: number; tank: number };

const skylineData = (seed: string, span: number, minH: number, maxH: number, minW: number, maxW: number) => {
  const out: Bld[] = [];
  let x = -span;
  let i = 0;
  while (x < span) {
    const w = minW + random(`${seed}w${i}`) * (maxW - minW);
    const h = minH + random(`${seed}h${i}`) ** 1.6 * (maxH - minH);
    out.push({ x, w, h, lit: random(`${seed}l${i}`), spire: random(`${seed}s${i}`), tank: random(`${seed}t${i}`) });
    x += w + random(`${seed}g${i}`) * minW * 0.3;
    i++;
  }
  return out;
};

const memo = new Map<string, Bld[]>();

export const Skyline: React.FC<{ c: Cam; z: number; ground: number; seed: string; span?: number; minH: number; maxH: number; minW?: number; maxW?: number; color: string; lit?: string; windows?: boolean; haze?: number; blink?: number }> = ({
  c,
  z,
  ground,
  seed,
  span = 9000,
  minH,
  maxH,
  minW = 160,
  maxW = 420,
  color,
  lit = BT.window,
  windows = true,
  haze = 0,
  blink = 1,
}) => {
  const key = `${seed}-${span}-${minH}-${maxH}-${minW}-${maxW}`;
  let data = memo.get(key);
  if (!data) {
    data = skylineData(seed, span, minH, maxH, minW, maxW);
    memo.set(key, data);
  }
  const a = project(c, [0, ground, z]);
  const s = a.s;
  const vis = data.filter((b) => a.x + (b.x + b.w) * s > -40 && a.x + b.x * s < 1120);
  return (
    <g transform={`translate(${a.x} ${a.y}) scale(${s})`}>
      {vis.map((b, i) => {
        const warm: string[] = [];
        const cool: string[] = [];
        if (windows) {
          const cols = Math.max(2, Math.floor(b.w / 46));
          const rows = Math.floor(b.h / 70);
          for (let r = 1; r < rows; r++) {
            for (let k = 0; k < cols; k++) {
              const on = random(`${seed}${i}-${r}-${k}`) < 0.18 + b.lit * 0.35;
              if (!on) continue;
              const ww = (b.w - 32) / cols - 14;
              const seg = `M${(b.x + 16 + k * ((b.w - 32) / cols)).toFixed(0)} ${(-b.h + r * 70).toFixed(0)}h${ww.toFixed(0)}v34h${(-ww).toFixed(0)}z`;
              (random(`${seed}c${i}-${r}-${k}`) > 0.85 ? cool : warm).push(seg);
            }
          }
        }
        return (
          <g key={i}>
            <rect x={b.x} y={-b.h} width={b.w} height={b.h + 3000} fill={color} />
            {b.tank > 0.7 ? <rect x={b.x + b.w * 0.25} y={-b.h - 60} width={b.w * 0.28} height={60} rx={10} fill={color} /> : null}
            {b.spire > 0.82 ? (
              <g>
                <rect x={b.x + b.w * 0.5 - 5} y={-b.h - 220} width={10} height={220} fill={color} />
                <circle cx={b.x + b.w * 0.5} cy={-b.h - 224} r={11} fill="#FF4D5E" opacity={blink} />
                <circle cx={b.x + b.w * 0.5} cy={-b.h - 224} r={34} fill="#FF4D5E" opacity={0.25 * blink} />
              </g>
            ) : null}
            {warm.length ? <path d={warm.join("")} fill={lit} opacity={0.8} /> : null}
            {cool.length ? <path d={cool.join("")} fill={BT.windowCool} opacity={0.8} /> : null}
          </g>
        );
      })}
      {haze > 0 ? <rect x={-span} y={-maxH - 300} width={span * 2} height={maxH + 3300} fill={BT.skyLow} opacity={haze} /> : null}
    </g>
  );
};

export type Box = { x: number; z: number; w: number; d: number; top: number; ground: number; seed: string; color?: string; lit?: number };

export const boxDepth = (c: Cam, b: Box) => toCam(c, [b.x + b.w / 2, b.top, b.z + b.d / 2])[2];

export const Block: React.FC<{ c: Cam; b: Box; glow?: [string, number]; roof?: React.ReactNode }> = ({ c, b, glow, roof }) => {
  const x0 = b.x;
  const x1 = b.x + b.w;
  const z0 = b.z;
  const z1 = b.z + b.d;
  const yt = b.top;
  const yb = b.ground;
  const faces: { pts: V3[]; n: V3; kind: "top" | "side"; u: V3; v: V3; o: V3; uw: number; vh: number }[] = [
    { pts: [[x0, yt, z0], [x1, yt, z0], [x1, yb, z0], [x0, yb, z0]], n: [0, 0, -1], kind: "side", o: [x0, yt, z0], u: [1, 0, 0], v: [0, 1, 0], uw: b.w, vh: yb - yt },
    { pts: [[x1, yt, z1], [x0, yt, z1], [x0, yb, z1], [x1, yb, z1]], n: [0, 0, 1], kind: "side", o: [x1, yt, z1], u: [-1, 0, 0], v: [0, 1, 0], uw: b.w, vh: yb - yt },
    { pts: [[x0, yt, z1], [x0, yt, z0], [x0, yb, z0], [x0, yb, z1]], n: [-1, 0, 0], kind: "side", o: [x0, yt, z1], u: [0, 0, -1], v: [0, 1, 0], uw: b.d, vh: yb - yt },
    { pts: [[x1, yt, z0], [x1, yt, z1], [x1, yb, z1], [x1, yb, z0]], n: [1, 0, 0], kind: "side", o: [x1, yt, z0], u: [0, 0, 1], v: [0, 1, 0], uw: b.d, vh: yb - yt },
    { pts: [[x0, yt, z1], [x1, yt, z1], [x1, yt, z0], [x0, yt, z0]], n: [0, -1, 0], kind: "top", o: [x0, yt, z0], u: [1, 0, 0], v: [0, 0, 1], uw: b.w, vh: b.d },
  ];
  const camPos = (() => {
    const a = c.yaw * RAD;
    const bb = c.pitch * RAD;
    const zc = -c.dist;
    const y1 = zc * Math.sin(bb);
    const z1c = zc * Math.cos(bb);
    return [c.x + z1c * Math.sin(a), c.y + y1, c.z + z1c * Math.cos(a)] as V3;
  })();
  const visible = faces.filter((fc) => dot(fc.n, sub(camPos, fc.pts[0]!)) > 0 && fc.pts.every((p) => toCam(c, p)[2] > 90));
  const base = b.color ?? BT.block;
  return (
    <g>
      {visible.map((fc, i) => {
        const sp = fc.pts.map((p) => project(c, p));
        const diff = Math.max(0, dot(fc.n, [0.45, -0.75, -0.48]));
        const fill = fc.kind === "top" ? shadeHex(BT.blockTop, 0.9 + diff * 0.3, glow) : shadeHex(base, 0.75 + diff * 0.55, glow ? [glow[0], glow[1] * 0.6] : undefined);
        const warmW: string[] = [];
        const coolW: string[] = [];
        if (fc.kind === "side") {
          const cols = Math.max(2, Math.floor(fc.uw / 70));
          const rows = Math.min(12, Math.floor(fc.vh / 90));
          for (let r = 0; r < rows; r++) {
            for (let k = 0; k < cols; k++) {
              const on = random(`${b.seed}${i}-${r}-${k}`) < (b.lit ?? 0.45);
              if (!on) continue;
              const cw = fc.uw / cols;
              const q = [
                add(fc.o, add(mul(fc.u, k * cw + cw * 0.2), mul(fc.v, 60 + r * 90))),
                add(fc.o, add(mul(fc.u, k * cw + cw * 0.8), mul(fc.v, 60 + r * 90))),
                add(fc.o, add(mul(fc.u, k * cw + cw * 0.8), mul(fc.v, 60 + r * 90 + 46))),
                add(fc.o, add(mul(fc.u, k * cw + cw * 0.2), mul(fc.v, 60 + r * 90 + 46))),
              ].map((p) => project(c, add(p, mul(fc.n, 1))));
              (random(`${b.seed}c${r}${k}`) > 0.8 ? coolW : warmW).push(`M${q.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L")}z`);
            }
          }
        }
        return (
          <g key={i}>
            <polygon points={poly(sp)} fill={fill} stroke="rgba(255,190,150,0.16)" strokeWidth={1.5} strokeLinejoin="round" />
            {warmW.length ? <path d={warmW.join("")} fill={BT.window} opacity={0.85} /> : null}
            {coolW.length ? <path d={coolW.join("")} fill={BT.windowCool} opacity={0.85} /> : null}
          </g>
        );
      })}
      {roof}
    </g>
  );
};

export const ringPoints = (c: Cam, center: V3, r: number, n = 40, ry = r) => {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    out.push(project(c, [center[0] + Math.cos(a) * r, center[1], center[2] + Math.sin(a) * ry]));
  }
  return out;
};

export const Drain: React.FC<{ c: Cam; pos: V3; r: number; glow: number; t: number; sign?: boolean; signLift?: number; signSize?: number; signDx?: number }> = ({ c, pos, r, glow, t, sign = true, signLift = 420, signSize = 220, signDx = 0 }) => {
  if (toCam(c, pos)[2] < 250) return null;
  const rim = ringPoints(c, pos, r * 1.18);
  const hole = ringPoints(c, pos, r);
  const inner = ringPoints(c, [pos[0], pos[1] + r * 0.25, pos[2]], r * 0.7);
  const cp = project(c, pos);
  const bars: React.ReactNode[] = [];
  for (let i = -3; i <= 3; i++) {
    const zz = (i / 3.6) * r;
    const half = Math.sqrt(Math.max(0, r * r - zz * zz));
    const a = project(c, [pos[0] - half, pos[1] - 2, pos[2] + zz]);
    const b = project(c, [pos[0] + half, pos[1] - 2, pos[2] + zz]);
    bars.push(<line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#2A0A12" strokeWidth={Math.max(2, 16 * cp.s)} strokeLinecap="round" />);
  }
  const swirl: React.ReactNode[] = [];
  for (let k = 0; k < 4; k++) {
    const pts: Pt[] = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const ang = k * 1.57 + u * 4.2 + t * 0.8;
      const rr = r * (0.95 - u * 0.8);
      pts.push(project(c, [pos[0] + Math.cos(ang) * rr, pos[1] + 3 + u * r * 0.3, pos[2] + Math.sin(ang) * rr]));
    }
    swirl.push(<polyline key={k} points={poly(pts)} fill="none" stroke="#FF8A8A" strokeWidth={Math.max(2, 9 * cp.s)} strokeLinecap="round" opacity={0.55 * glow} />);
  }
  const top = project(c, [pos[0] + signDx, pos[1] - signLift, pos[2]]);
  const ss = top.s * signSize;
  return (
    <g>
      <ellipse cx={cp.x} cy={cp.y - 200 * cp.s} rx={r * 2.4 * cp.s} ry={r * 1.7 * cp.s} fill="url(#bt-redglow)" opacity={glow} />
      <polygon points={poly(rim)} fill="#4A3A52" stroke="#7E6A80" strokeWidth={Math.max(1, 4 * cp.s)} />
      <polygon points={poly(hole)} fill={BT.spamDeep} />
      <polygon points={poly(inner)} fill={BT.spam} opacity={0.55 + 0.45 * glow} />
      {swirl}
      {bars}
      <polygon points={poly(hole)} fill="none" stroke="#FF6B78" strokeWidth={Math.max(1.5, 6 * cp.s)} opacity={glow} />
      <rect x={cp.x - r * 0.75 * cp.s} y={cp.y - 900 * cp.s} width={r * 1.5 * cp.s} height={900 * cp.s} fill="url(#bt-redbeam)" opacity={0.6 * glow} />
      {sign ? (
        <g transform={`translate(${top.x} ${top.y})`}>
          <rect x={-ss * 1.42} y={-ss * 0.62} width={ss * 2.84} height={ss * 1.18} rx={ss * 0.16} fill="#1A0710" stroke={BT.spam} strokeWidth={ss * 0.05} />
          <rect x={-ss * 1.42} y={-ss * 0.62} width={ss * 2.84} height={ss * 1.18} rx={ss * 0.16} fill="none" stroke={BT.spam} strokeWidth={ss * 0.2} opacity={0.22 * glow + 0.08} />
          <text x={0} y={ss * 0.3} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={ss * 0.95} letterSpacing={-ss * 0.02} fill="none" stroke={BT.spam} strokeWidth={ss * 0.16} opacity={0.35 * glow + 0.1}>
            SPAM
          </text>
          <text x={0} y={ss * 0.3} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={ss * 0.95} letterSpacing={-ss * 0.02} fill="#FFE3E6">
            SPAM
          </text>
        </g>
      ) : null}
    </g>
  );
};

export const GlowDefs: React.FC = () => (
  <defs>
    <radialGradient id="bt-redglow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor={BT.spam} stopOpacity={0.7} />
      <stop offset="0.45" stopColor={BT.spam} stopOpacity={0.22} />
      <stop offset="1" stopColor={BT.spam} stopOpacity={0} />
    </radialGradient>
    <radialGradient id="bt-greenglow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor={BT.inbox} stopOpacity={0.75} />
      <stop offset="0.45" stopColor={BT.inbox} stopOpacity={0.22} />
      <stop offset="1" stopColor={BT.inbox} stopOpacity={0} />
    </radialGradient>
    <linearGradient id="bt-redbeam" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stopColor={BT.spam} stopOpacity={0.8} />
      <stop offset="1" stopColor={BT.spam} stopOpacity={0} />
    </linearGradient>
    <linearGradient id="bt-greenbeam" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stopColor={BT.inbox} stopOpacity={0.85} />
      <stop offset="1" stopColor={BT.inbox} stopOpacity={0} />
    </linearGradient>
  </defs>
);

export const Tray: React.FC<{ c: Cam; pos: V3; w: number; d: number; h: number; glow: number; label: string; sub?: string; pulse?: number; signSize?: number; signLift?: number }> = ({ c, pos, w, d, h, glow, label, sub: subLabel, pulse = 0, signSize = 150, signLift = 330 }) => {
  const [x, y, z] = pos;
  if (toCam(c, pos)[2] < 400) return null;
  const P = (dx: number, dy: number, dz: number) => project(c, [x + dx, y + dy, z + dz]);
  const hw = w / 2;
  const hd = d / 2;
  const fl = [P(-hw, 0, -hd), P(hw, 0, -hd), P(hw, 0, hd), P(-hw, 0, hd)];
  const tp = [P(-hw * 1.08, -h, -hd * 1.08), P(hw * 1.08, -h, -hd * 1.08), P(hw * 1.08, -h, hd * 1.08), P(-hw * 1.08, -h, hd * 1.08)];
  const cp = P(0, 0, 0);
  const front = [tp[0]!, tp[1]!, fl[1]!, fl[0]!];
  const back = [tp[3]!, tp[2]!, fl[2]!, fl[3]!];
  const left = [tp[3]!, tp[0]!, fl[0]!, fl[3]!];
  const right = [tp[1]!, tp[2]!, fl[2]!, fl[1]!];
  const fw = Math.hypot(front[1]!.x - front[0]!.x, front[1]!.y - front[0]!.y);
  const fh = Math.abs(front[2]!.y - front[1]!.y);
  const mid = { x: (front[0]!.x + front[1]!.x + front[2]!.x + front[3]!.x) / 4, y: (front[0]!.y + front[1]!.y + front[2]!.y + front[3]!.y) / 4 };
  const ang = (Math.atan2(front[1]!.y - front[0]!.y, front[1]!.x - front[0]!.x) * 180) / Math.PI;
  return (
    <g>
      <ellipse cx={cp.x} cy={cp.y - 120 * cp.s} rx={w * 1.25 * cp.s} ry={w * 0.9 * cp.s} fill="url(#bt-greenglow)" opacity={glow * (0.85 + pulse * 0.3)} />
      <rect x={cp.x - hw * 0.9 * cp.s} y={cp.y - 1100 * cp.s} width={w * 0.9 * cp.s} height={1100 * cp.s} fill="url(#bt-greenbeam)" opacity={0.45 * glow} />
      <polygon points={poly(back)} fill="#CFEFE0" />
      <polygon points={poly(fl)} fill="#E9FFF4" />
      <polygon points={poly(left)} fill="#BFE6D3" />
      <polygon points={poly(right)} fill="#A9DCC4" />
      <polygon points={poly(fl)} fill={BT.inbox} opacity={0.25 + glow * 0.35} />
      <polygon points={poly(front)} fill="#F4FFF9" stroke={BT.inbox} strokeWidth={Math.max(2, 8 * cp.s)} strokeLinejoin="round" />
      <g transform={`translate(${mid.x} ${mid.y}) rotate(${ang})`} opacity={0.5}>
        <rect x={-fw * 0.3} y={-fh * 0.12} width={fw * 0.6} height={fh * 0.24} rx={fh * 0.1} fill={BT.inbox} />
      </g>
      {(() => {
        const sp = P(0, -h - signLift, hd);
        const ss = sp.s * signSize;
        const tw = Math.max(label.length * ss * 0.66, subLabel ? subLabel.length * ss * 0.3 : 0) + ss * 0.9;
        const th = subLabel ? ss * 1.5 : ss * 1.1;
        return (
          <g transform={`translate(${sp.x} ${sp.y})`}>
            <line x1={-tw * 0.3} y1={0} x2={-tw * 0.3} y2={(signLift - 20) * sp.s} stroke="#1E2A33" strokeWidth={ss * 0.08} />
            <line x1={tw * 0.3} y1={0} x2={tw * 0.3} y2={(signLift - 20) * sp.s} stroke="#1E2A33" strokeWidth={ss * 0.08} />
            <rect x={-tw / 2} y={-th / 2} width={tw} height={th} rx={ss * 0.18} fill="#06261A" stroke={BT.inbox} strokeWidth={ss * 0.06} />
            <rect x={-tw / 2} y={-th / 2} width={tw} height={th} rx={ss * 0.18} fill="none" stroke={BT.inbox} strokeWidth={ss * 0.22} opacity={0.18 + 0.2 * glow} />
            <text x={0} y={subLabel ? -ss * 0.02 : ss * 0.3} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={ss * 0.86} letterSpacing={-ss * 0.02} fill="#E6FFF2">
              {label}
            </text>
            {subLabel ? (
              <text x={0} y={ss * 0.52} textAnchor="middle" fontFamily={FONT.ui} fontWeight={700} fontSize={ss * 0.36} fill={BT.inbox}>
                {subLabel}
              </text>
            ) : null}
          </g>
        );
      })()}
    </g>
  );
};

export const Runway: React.FC<{ c: Cam; pos: V3; len: number; w: number; lights: number; label: string; labelColor?: string; signLift?: number; signSize?: number; signAt?: number; dim?: number }> = ({ c, pos, len, w, lights, label, labelColor = BT.inbox, signLift = 260, signSize = 120, signAt = 0.42, dim = 0 }) => {
  const [x, y, z] = pos;
  if (toCam(c, pos)[2] < 200 || toCam(c, [x + len, y, z])[2] < 200) return null;
  const P = (dx: number, dz: number, dy = 0) => project(c, [x + dx, y + dy, z + dz]);
  const strip = [P(0, -w / 2), P(len, -w / 2), P(len, w / 2), P(0, w / 2)];
  const dashes: React.ReactNode[] = [];
  for (let i = 0; i < 9; i++) {
    const a = P(len * (0.06 + i * 0.105), 0, -1);
    const b = P(len * (0.06 + i * 0.105 + 0.055), 0, -1);
    dashes.push(<line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#F3EEDF" strokeWidth={Math.max(2, 10 * a.s)} strokeLinecap="round" opacity={0.85 - dim * 0.5} />);
  }
  const lamps: React.ReactNode[] = [];
  const n = 8;
  for (let i = 0; i < n; i++) {
    for (const side of [-1, 1]) {
      const p = P(len * (i / (n - 1)), (side * w) / 2 + side * 14, -4);
      const on = Math.max(0, Math.min(1, lights * n - i));
      lamps.push(
        <g key={`${i}${side}`}>
          <circle cx={p.x} cy={p.y} r={Math.max(3, 34 * p.s)} fill={BT.amber} opacity={0.3 * on} />
          <circle cx={p.x} cy={p.y} r={Math.max(2, 11 * p.s)} fill={on > 0.5 ? "#FFE3A0" : "#5A4A60"} />
        </g>,
      );
    }
  }
  const sp = P(len * signAt, w / 2 + 90, -signLift);
  const ss = sp.s * signSize;
  const tw = label.length * ss * 0.56 + ss * 0.8;
  return (
    <g>
      <polygon points={poly(strip)} fill="#2A2440" stroke="#4A4166" strokeWidth={2} />
      {dashes}
      {lamps}
      <g transform={`translate(${sp.x} ${sp.y})`}>
        <line x1={ss * 0.4} y1={0} x2={ss * 0.4} y2={ss * 2.2} stroke="#2D2645" strokeWidth={ss * 0.12} />
        <line x1={tw - ss * 0.4} y1={0} x2={tw - ss * 0.4} y2={ss * 2.2} stroke="#2D2645" strokeWidth={ss * 0.12} />
        <rect x={0} y={-ss * 0.62} width={tw} height={ss * 1.06} rx={ss * 0.18} fill="#14102A" stroke={labelColor} strokeWidth={ss * 0.06} />
        <text x={tw / 2} y={ss * 0.18} textAnchor="middle" fontFamily={FONT.display} fontWeight={740} fontSize={ss * 0.74} letterSpacing={-ss * 0.02} fill={labelColor}>
          {label}
        </text>
      </g>
    </g>
  );
};

export const Tether: React.FC<{ a: Pt; b: Pt; snap?: number; color?: string; width?: number; pulse?: number }> = ({ a, b, snap = 0, color = "#FFD0C8", width = 4, pulse = 0 }) => {
  if (snap >= 1) return null;
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const sag = Math.hypot(b.x - a.x, b.y - a.y) * 0.06;
  if (snap <= 0) {
    const d = `M${a.x} ${a.y} Q${mx} ${my + sag} ${b.x} ${b.y}`;
    return (
      <g>
        <path d={d} fill="none" stroke={color} strokeWidth={width * 3.2} opacity={0.18 + pulse * 0.2} strokeLinecap="round" />
        <path d={d} fill="none" stroke={color} strokeWidth={width} opacity={0.9} strokeLinecap="round" strokeDasharray={`${width * 4} ${width * 2.4}`} />
      </g>
    );
  }
  const drop = snap * 260;
  const k = 1 - snap;
  const ha = { x: a.x + (mx - a.x) * k, y: a.y + (my - a.y) * k + drop };
  const hb = { x: b.x + (mx - b.x) * k, y: b.y + (my - b.y) * k + drop };
  const op = 1 - snap;
  return (
    <g opacity={op}>
      <path d={`M${a.x} ${a.y} Q${(a.x + ha.x) / 2} ${(a.y + ha.y) / 2 + sag + drop * 0.4} ${ha.x} ${ha.y}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
      <path d={`M${b.x} ${b.y} Q${(b.x + hb.x) / 2} ${(b.y + hb.y) / 2 + sag + drop * 0.4} ${hb.x} ${hb.y}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
      <circle cx={mx} cy={my + sag * 0.5} r={30 * (1 - snap) + 6} fill="#FFF2D8" opacity={Math.max(0, 1 - snap * 3)} />
    </g>
  );
};

export const LightTrails: React.FC<{ c: Cam; ground: number; z0: number; z1: number; xs: number[]; t: number; frozen: number }> = ({ c, ground, z0, z1, xs, t, frozen }) => (
  <g>
    {xs.map((x, i) => {
      const out: React.ReactNode[] = [];
      for (let k = 0; k < 5; k++) {
        const ph = (random(`lt${i}${k}`) + t * 0.08 * (1 - frozen)) % 1;
        const za = z0 + (z1 - z0) * ph;
        const zb = za + 500 + random(`ll${i}${k}`) * 600;
        const a = project(c, [x + (k % 2 ? 26 : -26), ground - 4, za]);
        const b = project(c, [x + (k % 2 ? 26 : -26), ground - 4, Math.min(z1, zb)]);
        out.push(<line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={k % 2 ? "#FF4A5A" : "#FFF0C8"} strokeWidth={Math.max(1.5, 14 * a.s)} strokeLinecap="round" opacity={0.75} />);
      }
      return <g key={i}>{out}</g>;
    })}
  </g>
);

export const Annotation: React.FC<{ f: number; at: number; outAt?: number; anchor: { x: number; y: number }; x: number; y: number; w: number; kicker: string; text: string; tone?: string; side?: "left" | "right" }> = ({ f, at, outAt, anchor, x, y, w, kicker, text, tone = BT.inbox, side = "left" }) => {
  const p = settle(f, at);
  const draw = tween(f, at, at + 12);
  const out = outAt === undefined ? 0 : tween(f, outAt, outAt + 8, EASE.in);
  if (f < at || out >= 1) return null;
  const cy = y + 62;
  const ex = side === "left" ? x + w : x;
  const elbowX = ex + (anchor.x - ex) * 0.35;
  const len = Math.hypot(elbowX - ex, 0) + Math.hypot(anchor.x - elbowX, anchor.y - cy);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - out }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={`M${ex} ${cy} L${elbowX} ${cy} L${anchor.x} ${anchor.y}`} fill="none" stroke="#FFFFFF" strokeWidth={3.5} strokeDasharray={len} strokeDashoffset={len * (1 - draw)} opacity={0.95} />
        <circle cx={anchor.x} cy={anchor.y} r={13 * draw} fill="none" stroke="#FFFFFF" strokeWidth={3.5} />
        <circle cx={anchor.x} cy={anchor.y} r={5 * draw} fill="#FFFFFF" />
      </svg>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          padding: "20px 28px 24px",
          borderRadius: 22,
          background: "rgba(14,12,32,0.86)",
          border: "2px solid rgba(255,255,255,0.22)",
          boxShadow: "8px 16px 36px rgba(5,4,20,0.45)",
          transform: `translateY(${(1 - p) * 26}px)`,
          opacity: p,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT.ui, fontWeight: 750, fontSize: 40, letterSpacing: "0.12em", color: tone, textTransform: "uppercase" }}>
          <svg width={40} height={40} viewBox="0 0 24 24">
            <circle cx={12} cy={12} r={11} fill={tone} />
            <path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#0B1A12" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {kicker}
        </div>
        <div style={{ marginTop: 8, fontFamily: FONT.ui, fontWeight: 680, fontSize: 56, lineHeight: 1.1, letterSpacing: "-0.015em", color: "#FFFFFF" }}>{text}</div>
      </div>
    </div>
  );
};

export type TagPlace = "top" | "bottomLeft" | "leftMid";

export const tagWidth = (text: string, subText?: string) => Math.max(text.length * 28, (subText ?? "").length * 21) + 54;

export const Tag: React.FC<{ at: { x: number; y: number }; text: string; sub?: string; tone?: string; scale?: number; opacity?: number; place?: TagPlace }> = ({ at, text, sub: subText, tone = BT.spam, scale = 1, opacity = 1, place = "top" }) => {
  const box = (
    <div style={{ padding: "12px 24px 14px", borderRadius: 18, background: "rgba(14,12,32,0.92)", border: `4px solid ${tone}`, whiteSpace: "nowrap", textAlign: place === "top" ? "center" : "left", boxShadow: "6px 12px 26px rgba(5,4,20,0.45)" }}>
      <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 52, letterSpacing: "-0.03em", color: "#FFFFFF", lineHeight: 1.02 }}>{text}</div>
      {subText ? <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 38, color: tone, marginTop: 4 }}>{subText}</div> : null}
    </div>
  );
  if (place === "top") {
    return (
      <div style={{ position: "absolute", left: at.x, top: at.y, transform: `translate(-50%, -100%) scale(${scale})`, transformOrigin: "50% 100%", opacity }}>
        {box}
        <div style={{ width: 4, height: 34, background: tone, margin: "0 auto" }} />
      </div>
    );
  }
  const tf = place === "bottomLeft" ? `translate(0, -100%) scale(${scale})` : `translate(-100%, -50%) scale(${scale})`;
  return (
    <div style={{ position: "absolute", left: at.x, top: at.y, transform: tf, transformOrigin: place === "bottomLeft" ? "0 100%" : "100% 50%", opacity }}>
      {box}
    </div>
  );
};

export type Mode = "paused" | "rewind" | "play";

const ModeIcon: React.FC<{ mode: Mode; color: string; size: number }> = ({ mode, color, size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    {mode === "paused" ? (
      <g fill={color}>
        <rect x={5} y={4} width={5} height={16} rx={1.5} />
        <rect x={14} y={4} width={5} height={16} rx={1.5} />
      </g>
    ) : mode === "rewind" ? (
      <g fill={color}>
        <path d="M12 5 3 12l9 7z" />
        <path d="M21 5l-9 7 9 7z" />
      </g>
    ) : (
      <path d="M6 4 20 12 6 20Z" fill={color} />
    )}
  </svg>
);

export const Hud: React.FC<{ f: number; mode: Mode; since: number; progress: number; right?: number; y?: number }> = ({ f, mode, since, progress, right = 70, y = 290 }) => {
  const color = mode === "paused" ? BT.ice : mode === "rewind" ? BT.amber : BT.inbox;
  const label = mode === "paused" ? "PAUSED" : mode === "rewind" ? "REWIND" : "PLAY";
  const pop = settle(f, since);
  const blink = mode === "paused" ? (Math.floor(f / 18) % 2 === 0 ? 1 : 0.5) : 1;
  const p = Math.max(0, Math.min(1, progress));
  return (
    <div style={{ position: "absolute", right, top: y, display: "flex", alignItems: "center", gap: 16, padding: "14px 26px 14px 20px", borderRadius: 999, background: "rgba(10,9,26,0.8)", border: `3px solid ${color}`, transform: `scale(${0.85 + 0.15 * pop})`, transformOrigin: "right center" }}>
      <div style={{ opacity: blink }}>
        <ModeIcon mode={mode} color={color} size={40} />
      </div>
      <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 44, letterSpacing: "0.12em", color, minWidth: 196 }}>{label}</div>
      <div style={{ position: "relative", width: 110, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.22)" }}>
        <div style={{ position: "absolute", left: 0, top: 0, height: 8, width: `${p * 100}%`, borderRadius: 4, background: color }} />
        <div style={{ position: "absolute", left: `${p * 100}%`, top: -8, width: 24, height: 24, marginLeft: -12, borderRadius: 12, background: "#FFFFFF", boxShadow: `0 0 14px ${color}` }} />
      </div>
    </div>
  );
};

export const Brackets: React.FC<{ color?: string; inset?: number; opacity?: number }> = ({ color = "rgba(255,255,255,0.7)", inset = 44, opacity = 1 }) => {
  const L = 90;
  const s = { position: "absolute" as const, width: L, height: L, borderColor: color, borderStyle: "solid" as const, opacity };
  return (
    <>
      <div style={{ ...s, left: inset, top: inset + 180, borderWidth: "5px 0 0 5px" }} />
      <div style={{ ...s, right: inset, top: inset + 180, borderWidth: "5px 5px 0 0" }} />
      <div style={{ ...s, left: inset, bottom: inset, borderWidth: "0 0 5px 5px" }} />
      <div style={{ ...s, right: inset, bottom: inset, borderWidth: "0 5px 5px 0" }} />
    </>
  );
};

export const WarmGauge: React.FC<{ p: number; size?: number }> = ({ p, size = 170 }) => {
  const r = size * 0.4;
  const cx = size / 2;
  const cy = size * 0.56;
  const arc = (a0: number, a1: number) => {
    const p0 = { x: cx + Math.cos(a0) * r, y: cy + Math.sin(a0) * r };
    const p1 = { x: cx + Math.cos(a1) * r, y: cy + Math.sin(a1) * r };
    return `M${p0.x} ${p0.y} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p1.x} ${p1.y}`;
  };
  const a0 = Math.PI * 0.85;
  const a1 = Math.PI * 2.15;
  const ap = a0 + (a1 - a0) * Math.max(0.001, p);
  const color = p < 0.5 ? BT.amber : BT.inbox;
  return (
    <svg width={size} height={size * 0.86}>
      <path d={arc(a0, a1)} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={size * 0.1} strokeLinecap="round" />
      <path d={arc(a0, ap)} fill="none" stroke={color} strokeWidth={size * 0.1} strokeLinecap="round" />
      {Array.from({ length: 9 }, (_, i) => {
        const a = a0 + ((a1 - a0) * i) / 8;
        return <line key={i} x1={cx + Math.cos(a) * r * 0.62} y1={cy + Math.sin(a) * r * 0.62} x2={cx + Math.cos(a) * r * 0.74} y2={cy + Math.sin(a) * r * 0.74} stroke="rgba(255,255,255,0.5)" strokeWidth={3} strokeLinecap="round" />;
      })}
      <line x1={cx} y1={cy} x2={cx + Math.cos(ap) * r * 0.82} y2={cy + Math.sin(ap) * r * 0.82} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={10} fill="#FFFFFF" />
    </svg>
  );
};

export const MailPanel: React.FC<{ f: number; at: number; domain: string; warm: number; ready: boolean; x?: number; y?: number; w?: number; outAt?: number }> = ({ f, at, domain, warm, ready, x = 70, y = 1010, w = 940, outAt }) => {
  const p = settle(f, at);
  const out = outAt === undefined ? 0 : tween(f, outAt, outAt + 10, EASE.in);
  if (f < at || out >= 1) return null;
  const state = warm < 0.05 ? "Cold" : warm < 0.98 ? "Warming up" : "Warm";
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, padding: "26px 32px", borderRadius: 30, background: "rgba(250,248,244,0.97)", boxShadow: "10px 20px 50px rgba(6,4,24,0.5)", transform: `translateY(${(1 - p) * 60 + out * 40}px)`, opacity: p * (1 - out), display: "flex", alignItems: "center", gap: 28 }}>
      <div style={{ flex: 1 }}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 250, display: "block" }} />
        <div style={{ marginTop: 18, fontFamily: FONT.ui, fontWeight: 700, fontSize: 44, color: BT.ink, letterSpacing: "-0.02em" }}>{domain}</div>
        <div style={{ marginTop: 12, display: "flex", gap: 14 }}>
          <span style={{ padding: "8px 18px", borderRadius: 999, background: ready ? "#1E9A5F" : "#E8E3EE", color: ready ? "#FFFFFF" : "#5C5C66", fontFamily: FONT.ui, fontWeight: 700, fontSize: 32 }}>{ready ? "Healthy" : "Setting up"}</span>
          <span style={{ padding: "8px 18px", borderRadius: 999, background: "#EAF2FB", color: BT.brand, fontFamily: FONT.ui, fontWeight: 700, fontSize: 32 }}>Own domain</span>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ background: BT.ink, borderRadius: 24, padding: "10px 12px 2px" }}>
          <WarmGauge p={warm} size={190} />
        </div>
        <div style={{ marginTop: 10, fontFamily: FONT.ui, fontWeight: 700, fontSize: 32, color: warm >= 0.98 ? "#1E9A5F" : "#B06A10" }}>{state}</div>
      </div>
    </div>
  );
};

export const Banner: React.FC<{ f: number; x: number; y: number; w: number; h: number; tow: { x: number; y: number }; unfurl: number; children: React.ReactNode }> = ({ f, x, y, w, h, tow, unfurl, children }) => {
  const ww = w * Math.max(0.02, unfurl);
  const x0 = x + w - ww;
  const right = x + w;
  const wave = (u: number) => Math.sin(u * 5.2 + f * 0.16) * 16 * (1 - u) + Math.sin(u * 11 + f * 0.23) * 4 * (1 - u * 0.6);
  const N = 28;
  const top: string[] = [];
  const bot: string[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const px = x0 + u * ww;
    const uu = (px - x) / w;
    top.push(`${px.toFixed(1)},${(y + wave(uu)).toFixed(1)}`);
    bot.push(`${px.toFixed(1)},${(y + h + wave(uu) * 1.1).toFixed(1)}`);
  }
  const outline = [...top, ...[...bot].reverse()].join(" ");
  const shade: React.ReactNode[] = [];
  for (let i = 0; i < N; i++) {
    const uu = (x0 + ((i + 0.5) / N) * ww - x) / w;
    const slope = wave(uu + 0.02) - wave(uu - 0.02);
    shade.push(<rect key={i} x={x0 + (i / N) * ww} y={y - 40} width={ww / N + 1} height={h + 80} fill={slope > 0 ? "#000" : "#FFF"} opacity={Math.min(0.14, Math.abs(slope) * 0.05)} />);
  }
  const ey = y + wave(1);
  const offsetFor = (px: number) => wave((px - x) / w);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="bt-banner">
            <polygon points={outline} />
          </clipPath>
        </defs>
        <polygon points={outline} fill="#0A0618" transform="translate(16 26)" opacity={0.3} />
        <line x1={tow.x} y1={tow.y} x2={right + 6} y2={ey} stroke="#EDE6DA" strokeWidth={4} />
        <line x1={tow.x} y1={tow.y} x2={right + 6} y2={ey + h} stroke="#EDE6DA" strokeWidth={4} />
        <g clipPath="url(#bt-banner)">
          <rect x={x0} y={y - 40} width={ww} height={h + 80} fill="#FBF8F2" />
          <rect x={x0} y={y - 40} width={ww} height={64} fill={BT.inboxDeep} />
          <rect x={x0} y={y + h - 24} width={ww} height={64} fill={BT.inboxDeep} />
          {shade}
        </g>
        <rect x={right - 2} y={ey - 22} width={16} height={h + 44} rx={6} fill="#5A4636" />
      </svg>
      <div style={{ position: "absolute", left: x, top: y + offsetFor(x + w * 0.5) * 0.6, width: w, height: h, overflow: "hidden", clipPath: `inset(0 0 0 ${w - ww}px)` }}>{children}</div>
    </div>
  );
};

export const Preload: React.FC<{ srcs: string[] }> = ({ srcs }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
    {srcs.map((s) => (
      <Img key={s} src={staticFile(s)} style={{ width: 1, height: 1 }} />
    ))}
  </div>
);

export const Flash: React.FC<{ f: number; at: number; color?: string; len?: number }> = ({ f, at, color = "#FFFFFF", len = 10 }) => {
  if (f < at || f > at + len) return null;
  const o = 1 - (f - at) / len;
  return <div style={{ position: "absolute", inset: 0, background: color, opacity: o * 0.6 }} />;
};

export const Grade: React.FC<{ freeze: number; rewind: number }> = ({ freeze, rewind }) => (
  <>
    {freeze > 0 ? <div style={{ position: "absolute", inset: 0, background: "#7FA8E8", opacity: 0.08 * freeze }} /> : null}
    {rewind > 0 ? <div style={{ position: "absolute", inset: 0, background: "#FFB15C", opacity: 0.08 * rewind }} /> : null}
  </>
);

export const RewindLines: React.FC<{ f: number; on: number }> = ({ f, on }) => {
  if (on <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: on }}>
      {Array.from({ length: 26 }, (_, i) => {
        const y = 120 + random(`rw${i}`) * 1700;
        const speed = 60 + random(`rs${i}`) * 90;
        const len = 160 + random(`rl${i}`) * 420;
        const x = 1300 - ((f * speed + random(`rx${i}`) * 3000) % 2600);
        return <line key={i} x1={x} y1={y} x2={x + len} y2={y} stroke={i % 4 === 0 ? "#FFD08A" : "#FFFFFF"} strokeWidth={i % 5 === 0 ? 5 : 2.5} strokeLinecap="round" opacity={0.25 + random(`ro${i}`) * 0.4} />;
      })}
    </svg>
  );
};
