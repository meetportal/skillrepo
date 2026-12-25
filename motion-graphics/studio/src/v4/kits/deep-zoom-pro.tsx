import React from "react";
import { Img, random, staticFile } from "remotion";
import { EASE, FONT, P, settle, tween, typeTimes } from "./premium";

export const FW = 1080;
export const FH = 1920;

export type Win = { x: number; y: number; a: number };
export type Aperture = { x: number; y: number; w: number; h: number; r?: number };
export type Ctx = { f: number; scale: number };
export type Family = { render: (c: Ctx) => React.ReactNode; win?: Win; aperture?: Aperture; over?: (c: Ctx) => React.ReactNode };
export type ViewKey = { at: number; fam: number; x: number; y: number; s: number };
export type Cam = { S: number; cx: number; cy: number };

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export const chain = (fams: Family[]) => {
  const O = [{ x: 0, y: 0 }];
  const A = [1];
  for (let i = 1; i < fams.length; i++) {
    const w = fams[i]!.win ?? { x: 0, y: 0, a: 1 };
    const o = O[i - 1]!;
    const a = A[i - 1]!;
    O.push({ x: o.x + a * w.x, y: o.y + a * w.y });
    A.push(a * w.a);
  }
  return { O, A };
};

const pchip = (ts: number[], ys: number[], t: number) => {
  const n = ts.length;
  if (n < 2 || t <= ts[0]!) return { y: ys[0]!, k: 0 };
  if (t >= ts[n - 1]!) return { y: ys[n - 1]!, k: n - 2 };
  const h: number[] = [];
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    h.push(ts[i + 1]! - ts[i]!);
    d.push((ys[i + 1]! - ys[i]!) / h[i]!);
  }
  const m: number[] = [d[0]!];
  for (let i = 1; i < n - 1; i++) {
    const a = d[i - 1]!;
    const b = d[i]!;
    if (a * b <= 0) m.push(0);
    else {
      const w1 = 2 * h[i]! + h[i - 1]!;
      const w2 = h[i]! + 2 * h[i - 1]!;
      m.push((w1 + w2) / (w1 / a + w2 / b));
    }
  }
  m.push(d[n - 2]!);
  let k = 0;
  while (t > ts[k + 1]!) k++;
  const u = (t - ts[k]!) / h[k]!;
  const u2 = u * u;
  const u3 = u2 * u;
  const y = (2 * u3 - 3 * u2 + 1) * ys[k]! + (u3 - 2 * u2 + u) * h[k]! * m[k]! + (-2 * u3 + 3 * u2) * ys[k + 1]! + (u3 - u2) * h[k]! * m[k + 1]!;
  return { y, k };
};

export const cameraAt = (f: number, fams: Family[], keys: ViewKey[]): Cam => {
  const { O, A } = chain(fams);
  const roots = keys.map((k) => {
    const a = A[k.fam]!;
    const o = O[k.fam]!;
    return { S: k.s / a, x: o.x + a * k.x, y: o.y + a * k.y };
  });
  const first = roots[0]!;
  const last = roots[roots.length - 1]!;
  if (f <= keys[0]!.at) return { S: first.S, cx: first.x, cy: first.y };
  if (f >= keys[keys.length - 1]!.at) return { S: last.S, cx: last.x, cy: last.y };
  const lam = roots.map((r) => Math.log(r.S));
  const { y, k } = pchip(
    keys.map((q) => q.at),
    lam,
    f,
  );
  const S = Math.exp(y);
  const r0 = roots[k]!;
  const r1 = roots[k + 1]!;
  if (Math.abs(lam[k + 1]! - lam[k]!) < 1e-4) {
    const p = EASE.inOut((f - keys[k]!.at) / (keys[k + 1]!.at - keys[k]!.at));
    return { S, cx: r0.x + (r1.x - r0.x) * p, cy: r0.y + (r1.y - r0.y) * p };
  }
  const fx = (r1.S * r1.x - r0.S * r0.x) / (r1.S - r0.S);
  const fy = (r1.S * r1.y - r0.S * r0.y) / (r1.S - r0.S);
  const q = r0.S / S;
  return { S, cx: fx + (r0.x - fx) * q, cy: fy + (r0.y - fy) * q };
};

const apertureOf = (fam: Family): Aperture => {
  const w = fam.win ?? { x: 0, y: 0, a: 1 };
  return fam.aperture ?? { x: w.x, y: w.y, w: FW * w.a, h: FH * w.a };
};

export const famScale = (cam: Cam, fams: Family[], fam: number) => cam.S * chain(fams).A[fam]!;

export const project = (cam: Cam, fams: Family[], fam: number, x: number, y: number) => {
  const { O, A } = chain(fams);
  const a = A[fam]!;
  const o = O[fam]!;
  return { x: cam.S * (o.x + a * x - cam.cx) + FW / 2, y: cam.S * (o.y + a * y - cam.cy) + FH / 2, s: cam.S * a };
};

export const topFamily = (cam: Cam, fams: Family[]) => {
  const { O, A } = chain(fams);
  for (let i = fams.length - 1; i >= 1; i--) {
    const ap = apertureOf(fams[i]!);
    const K = cam.S * A[i - 1]!;
    const tx = cam.S * (O[i - 1]!.x - cam.cx) + FW / 2;
    const ty = cam.S * (O[i - 1]!.y - cam.cy) + FH / 2;
    const x0 = tx + K * ap.x;
    const y0 = ty + K * ap.y;
    const x1 = x0 + K * ap.w;
    const y1 = y0 + K * ap.h;
    if (x0 <= 0.75 && y0 <= 0.75 && x1 >= FW - 0.75 && y1 >= FH - 0.75) return i;
  }
  return 0;
};

const Nest: React.FC<{ fams: Family[]; i: number; f: number; scale: number }> = ({ fams, i, f, scale }) => {
  const fam = fams[i]!;
  const child = fams[i + 1];
  let inner: React.ReactNode = null;
  if (child && child.win && scale * child.win.a * FW > 2) {
    const w = child.win;
    const ap = apertureOf(child);
    const open = clamp((ap.h * scale - FH * 0.55) / (FH * 0.45));
    const r = (ap.r ?? 0) * (1 - open);
    inner = (
      <>
        <div style={{ position: "absolute", left: ap.x, top: ap.y, width: ap.w, height: ap.h, overflow: "hidden", borderRadius: r }}>
          <div style={{ position: "absolute", left: w.x - ap.x, top: w.y - ap.y, width: FW, height: FH, transformOrigin: "0 0", transform: `scale(${w.a})` }}>
            <Nest fams={fams} i={i + 1} f={f} scale={scale * w.a} />
          </div>
        </div>
        {child.over ? child.over({ f, scale }) : null}
      </>
    );
  }
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: FW, height: FH }}>
      {fam.render({ f, scale })}
      {inner}
    </div>
  );
};

export const DeepZoom: React.FC<{ f: number; fams: Family[]; cam: Cam }> = ({ f, fams, cam }) => {
  const { O, A } = chain(fams);
  const top = topFamily(cam, fams);
  const K = cam.S * A[top]!;
  const tx = cam.S * (O[top]!.x - cam.cx) + FW / 2;
  const ty = cam.S * (O[top]!.y - cam.cy) + FH / 2;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: FW, height: FH, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: FW, height: FH, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${K})` }}>
        <Nest fams={fams} i={top} f={f} scale={K} />
      </div>
    </div>
  );
};

const rgb = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)] as const;

export const mix = (a: string, b: string, t: number) => {
  const x = rgb(a);
  const y = rgb(b);
  const k = clamp(t);
  return `rgb(${Math.round(x[0] + (y[0] - x[0]) * k)}, ${Math.round(x[1] + (y[1] - x[1]) * k)}, ${Math.round(x[2] + (y[2] - x[2]) * k)})`;
};

export const DZ = {
  brick: "#B5583D",
  brickNight: "#5C2F2C",
  trim: "#F1E1C4",
  trimNight: "#8E8178",
  glow: "#FFD27E",
  glowHot: "#FFE7B0",
  dark: "#3A3346",
  wood: "#C98A55",
  woodDark: "#8C5A35",
  steel: "#2A2C33",
  alu: "#CDD0D7",
  red: "#D63B3B",
  green: "#1E9A5F",
  amber: "#E89A2C",
  blue: "#2F6FD0",
  paint: "#16397A",
  cream: "#FFF3D9",
  gold: "#FFCF4D",
};

export const Envelope: React.FC<{ x: number; y: number; w: number; rot?: number; color?: string; flap?: string; opacity?: number }> = ({ x, y, w, rot = 0, color = "#FFFFFF", flap = "#C9C2B8", opacity = 1 }) => {
  const h = w * 0.66;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={opacity}>
      <rect x={-w / 2 + w * 0.05} y={-h / 2 + h * 0.1} width={w} height={h} rx={w * 0.06} fill="rgba(30,20,40,0.22)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.06} fill={color} />
      <path d={`M ${-w / 2 + w * 0.05} ${-h / 2 + h * 0.08} L 0 ${h * 0.1} L ${w / 2 - w * 0.05} ${-h / 2 + h * 0.08}`} fill="none" stroke={flap} strokeWidth={w * 0.06} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
};

export const EnvelopeFlock: React.FC<{
  f: number;
  x: number;
  y: number;
  from: number;
  to: number;
  every: number;
  seed: string;
  size: number;
  speed: number;
  angle: [number, number];
  grow?: number;
  life?: number;
  gravity?: number;
  alpha?: number;
}> = ({ f, x, y, from, to, every, seed, size, speed, angle, grow = 1.2, life = 70, gravity = 0, alpha = 1 }) => {
  if (alpha <= 0.001) return null;
  const items: React.ReactNode[] = [];
  for (let i = 0; from + i * every <= to; i++) {
    const t0 = from + i * every + random(`${seed}-o-${i}`) * every * 0.6;
    const age = f - t0;
    if (age < 0 || age > life) continue;
    const a = ((angle[0] + (angle[1] - angle[0]) * random(`${seed}-a-${i}`)) * Math.PI) / 180;
    const v = speed * (0.75 + random(`${seed}-v-${i}`) * 0.5);
    const px = x + Math.cos(a) * v * age;
    const py = y + Math.sin(a) * v * age + gravity * age * age;
    const sc = 1 + (grow * age) / life;
    const rot = (random(`${seed}-r-${i}`) - 0.5) * 40 + Math.sin(age * 0.2 + i) * 8;
    const op = alpha * clamp(age / 4) * (1 - clamp((age - life + 12) / 12));
    items.push(<Envelope key={i} x={px} y={py} w={size * sc} rot={rot} opacity={op} />);
  }
  return (
    <svg width={FW} height={FH} viewBox={`0 0 ${FW} ${FH}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      {items}
    </svg>
  );
};

export type BuildingSpec = { x: number; w: number; top: number; base: number; color: string; seed: string; cols: number; rows: number };

const Building: React.FC<{ b: BuildingSpec; night: number; lit: number; depth?: number }> = ({ b, night, lit, depth = 22 }) => {
  const wins: React.ReactNode[] = [];
  const padX = b.w * 0.12;
  const padY = 22;
  const cw = (b.w - padX * 2) / b.cols;
  const rh = (b.base - b.top - padY * 2) / b.rows;
  for (let r = 0; r < b.rows; r++) {
    for (let c = 0; c < b.cols; c++) {
      const on = random(`${b.seed}-${r}-${c}`) < lit;
      wins.push(<rect key={`${r}-${c}`} x={b.x + padX + c * cw + cw * 0.18} y={b.top + padY + r * rh + rh * 0.2} width={cw * 0.64} height={rh * 0.58} rx={1.5} fill={on ? DZ.glow : mix("#4C4660", "#1A1B2C", night)} opacity={on ? 0.75 + 0.25 * night : 0.9} />);
    }
  }
  return (
    <g>
      <polygon points={`${b.x + b.w},${b.top} ${b.x + b.w + depth * 0.8},${b.top - depth} ${b.x + b.w + depth * 0.8},${b.base - depth} ${b.x + b.w},${b.base}`} fill="rgba(10,6,24,0.32)" />
      <polygon points={`${b.x},${b.top} ${b.x + b.w},${b.top} ${b.x + b.w + depth * 0.8},${b.top - depth} ${b.x + depth * 0.8},${b.top - depth}`} fill={b.color} />
      <polygon points={`${b.x},${b.top} ${b.x + b.w},${b.top} ${b.x + b.w + depth * 0.8},${b.top - depth} ${b.x + depth * 0.8},${b.top - depth}`} fill="rgba(255,236,210,0.22)" />
      <rect x={b.x} y={b.top} width={b.w} height={b.base - b.top} fill={b.color} />
      <rect x={b.x + b.w * 0.62} y={b.top} width={b.w * 0.38} height={b.base - b.top} fill="rgba(12,8,28,0.14)" />
      {wins}
    </g>
  );
};

export const Tree: React.FC<{ x: number; y: number; r: number; night: number; seed: string }> = ({ x, y, r, night, seed }) => {
  const base = mix("#3F6B45", "#16261F", night);
  const hi = mix("#6E9A56", "#24382C", night);
  return (
    <g>
      <ellipse cx={x + r * 0.35} cy={y + r * 0.95} rx={r * 0.9} ry={r * 0.28} fill="rgba(10,6,20,0.25)" />
      <rect x={x - r * 0.08} y={y} width={r * 0.16} height={r * 0.9} fill={mix("#5A3B2A", "#1E1612", night)} />
      {[0, 1, 2, 3, 4].map((k) => (
        <circle key={k} cx={x + (random(`${seed}-x${k}`) - 0.5) * r * 1.1} cy={y - r * 0.2 + (random(`${seed}-y${k}`) - 0.5) * r * 0.8} r={r * (0.45 + random(`${seed}-r${k}`) * 0.25)} fill={base} />
      ))}
      <circle cx={x - r * 0.25} cy={y - r * 0.45} r={r * 0.35} fill={hi} />
    </g>
  );
};

export const Car: React.FC<{ x: number; y: number; w: number; color: string; dir: 1 | -1; night: number }> = ({ x, y, w, color, dir, night }) => {
  const h = w * 0.42;
  return (
    <g transform={`translate(${x} ${y}) scale(${dir} 1)`}>
      <ellipse cx={w * 0.08} cy={h * 0.62} rx={w * 0.56} ry={h * 0.22} fill="rgba(5,4,15,0.35)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.35} fill={color} />
      <rect x={-w * 0.22} y={-h * 0.42} width={w * 0.42} height={h * 0.84} rx={h * 0.25} fill="rgba(255,255,255,0.2)" />
      <rect x={-w * 0.18} y={-h * 0.34} width={w * 0.12} height={h * 0.68} rx={3} fill="rgba(30,40,70,0.75)" />
      <rect x={w * 0.1} y={-h * 0.34} width={w * 0.1} height={h * 0.68} rx={3} fill="rgba(30,40,70,0.75)" />
      <circle cx={w * 0.47} cy={-h * 0.25} r={h * 0.11} fill={DZ.glowHot} />
      <circle cx={w * 0.47} cy={h * 0.25} r={h * 0.11} fill={DZ.glowHot} />
      <path d={`M ${w * 0.5} ${-h * 0.3} L ${w * 1.6} ${-h * 0.9} L ${w * 1.6} ${h * 0.9} L ${w * 0.5} ${h * 0.3} Z`} fill={DZ.glowHot} opacity={0.08 + 0.18 * night} />
    </g>
  );
};

export const StreetLamp: React.FC<{ x: number; y: number; h: number; night: number }> = ({ x, y, h, night }) => (
  <g>
    <circle cx={x} cy={y - h} r={h * 0.5} fill={DZ.glow} opacity={0.08 + 0.16 * night} />
    <circle cx={x} cy={y - h} r={h * 0.22} fill={DZ.glow} opacity={0.16 + 0.24 * night} />
    <rect x={x - 1.6} y={y - h} width={3.2} height={h} fill={mix("#2E2A38", "#14131E", night)} />
    <rect x={x - 6} y={y - h - 4} width={12} height={6} rx={3} fill={mix("#2E2A38", "#14131E", night)} />
    <circle cx={x} cy={y - h + 3} r={3.4} fill={DZ.glowHot} />
  </g>
);

export type CityProps = {
  f: number;
  night: number;
  hero: Aperture;
  sign: React.ReactNode;
  lift?: number;
};

const ROW_A: BuildingSpec[] = [
  { x: -40, w: 130, top: 640, base: 900, color: "#7E6386", seed: "a0", cols: 3, rows: 6 },
  { x: 92, w: 110, top: 600, base: 900, color: "#8D6C7C", seed: "a1", cols: 3, rows: 7 },
  { x: 205, w: 150, top: 668, base: 900, color: "#6F6488", seed: "a2", cols: 4, rows: 5 },
  { x: 360, w: 120, top: 616, base: 900, color: "#93727B", seed: "a3", cols: 3, rows: 7 },
  { x: 485, w: 140, top: 650, base: 900, color: "#7A6A8E", seed: "a4", cols: 4, rows: 6 },
  { x: 630, w: 110, top: 590, base: 900, color: "#8A6476", seed: "a5", cols: 3, rows: 8 },
  { x: 745, w: 150, top: 660, base: 900, color: "#6E5F84", seed: "a6", cols: 4, rows: 5 },
  { x: 900, w: 120, top: 620, base: 900, color: "#906F80", seed: "a7", cols: 3, rows: 7 },
  { x: 1025, w: 110, top: 650, base: 900, color: "#7A6388", seed: "a8", cols: 3, rows: 6 },
];

const ROW_B: BuildingSpec[] = [
  { x: -30, w: 175, top: 930, base: 1300, color: "#6C7A96", seed: "b0", cols: 4, rows: 7 },
  { x: 150, w: 232, top: 878, base: 1300, color: "#8C7F94", seed: "b1", cols: 5, rows: 8 },
  { x: 698, w: 228, top: 900, base: 1300, color: "#B49270", seed: "b2", cols: 5, rows: 7 },
  { x: 930, w: 180, top: 862, base: 1300, color: "#6F7F8F", seed: "b3", cols: 4, rows: 8 },
];

const ROOFS = [
  { x: -30, w: 390, color: "#8C766C" },
  { x: 372, w: 350, color: "#7D6C70" },
  { x: 734, w: 380, color: "#8A7A6A" },
];

export const City: React.FC<CityProps> = ({ f, night, hero, sign, lift = 0 }) => {
  const n = night;
  const sky = (k: number, dusk: string, nite: string) => <stop offset={k} stopColor={mix(dusk, nite, n)} />;
  const stars = Array.from({ length: 46 }, (_, i) => ({ x: random(`st-x${i}`) * 1080, y: random(`st-y${i}`) * 470, r: 0.8 + random(`st-r${i}`) * 1.6, p: random(`st-p${i}`) * 6 }));
  const brick = mix(DZ.brick, DZ.brickNight, n);
  const trim = mix(DZ.trim, DZ.trimNight, n);
  const dim = mix("#4A3F58", "#1C1B2A", n);
  const bx = 390;
  const bw = 300;
  const top = 960;
  const base = 1300;
  const facadeWin = (x: number, y: number, w: number, h: number, seed: string, lit: boolean) => (
    <g key={seed}>
      <rect x={x - 3} y={y - 3} width={w + 6} height={h + 6} fill={trim} />
      <rect x={x} y={y} width={w} height={h} fill={lit ? DZ.glow : dim} />
      {lit ? <rect x={x} y={y + h * 0.55} width={w} height={h * 0.45} fill="rgba(160,80,40,0.25)" /> : null}
      <rect x={x + w / 2 - 1} y={y} width={2} height={h} fill={trim} />
      <rect x={x} y={y + h * 0.48} width={w} height={2} fill={trim} />
      <rect x={x - 5} y={y + h + 2} width={w + 10} height={4} fill={mix("#D9C4A4", "#6E655F", n)} />
    </g>
  );
  const carLanes = [
    { y: 1362, v: 1.6, dir: 1 as const, list: [0, 420, 860], colors: ["#E2C25A", "#5B8FC9", "#D46A5A"] },
    { y: 1432, v: -1.25, dir: -1 as const, list: [200, 640, 1080], colors: ["#EDEDED", "#4F6B57", "#B9799F"] },
  ];
  return (
    <div style={{ position: "absolute", left: 0, top: -lift, width: FW, height: FH }}>
      <svg width={FW} height={FH} viewBox={`0 0 ${FW} ${FH}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="dzSky" x1="0" y1="0" x2="0" y2="1">
            {sky(0, "#2B2858", "#060A1C")}
            {sky(0.45, "#7B4A7E", "#121A40")}
            {sky(0.78, "#E8845E", "#1F2B58")}
            {sky(1, "#FFC98C", "#2F3B6A")}
          </linearGradient>
          <radialGradient id="dzSun" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FFF0C8" stopOpacity="1" />
            <stop offset="0.35" stopColor="#FFD08A" stopOpacity="0.6" />
            <stop offset="1" stopColor="#FFB070" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="dzStreet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mix("#5A4E5E", "#1C1E2E", n)} />
            <stop offset="1" stopColor={mix("#4A4252", "#171927", n)} />
          </linearGradient>
          <pattern id="dzBrick" width="16" height="8" patternUnits="userSpaceOnUse">
            <rect width="16" height="8" fill={brick} />
            <path d="M 0 7.5 H 16 M 4 0 V 3.6 M 12 3.6 V 7.6 M 0 3.6 H 16" stroke="rgba(40,14,10,0.22)" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect x={-200} y={-600} width={1480} height={1200} fill="url(#dzSky)" />
        <circle cx={790} cy={452} r={230} fill="url(#dzSun)" opacity={1 - n} />
        <circle cx={790} cy={456} r={58} fill="#FFE7B2" opacity={1 - n} />
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#FFF6E0" opacity={n * (0.45 + 0.55 * Math.abs(Math.sin(f / 18 + s.p)))} />
        ))}
        <circle cx={846} cy={178} r={42} fill="#F6EED6" opacity={n} />
        <circle cx={832} cy={170} r={9} fill="#E2D8BC" opacity={n} />
        <circle cx={860} cy={192} r={6} fill="#E2D8BC" opacity={n} />
        {[
          { x: 170, y: 230, k: 1.1, o: 0.55 },
          { x: 760, y: 170, k: 0.9, o: 0.5 },
          { x: 470, y: 330, k: 1.3, o: 0.4 },
          { x: 960, y: 360, k: 0.8, o: 0.35 },
        ].map((c, i) => {
          const dx = c.x + Math.sin(f / 120 + i) * 10 + f * 0.05;
          const col = mix("#F7B79E", "#2A3566", n);
          return (
            <g key={i} opacity={c.o} transform={`translate(${dx} ${c.y}) scale(${c.k})`}>
              <rect x={-110} y={-8} width={220} height={30} rx={15} fill={col} />
              <circle cx={-56} cy={-10} r={28} fill={col} />
              <circle cx={-6} cy={-26} r={38} fill={col} />
              <circle cx={48} cy={-12} r={30} fill={col} />
              <rect x={-110} y={10} width={220} height={12} rx={6} fill={mix("#C97A8A", "#1C2550", n)} opacity={0.6} />
            </g>
          );
        })}
        <path
          d="M -100 600 L -100 470 L -40 470 L -40 430 L 20 430 L 20 500 L 70 500 L 70 400 L 120 400 L 120 380 L 150 380 L 150 470 L 210 470 L 210 440 L 270 440 L 270 520 L 330 520 L 330 420 L 360 420 L 360 360 L 400 360 L 400 470 L 470 470 L 470 450 L 520 450 L 520 500 L 580 500 L 580 410 L 640 410 L 640 470 L 700 470 L 700 390 L 730 390 L 730 350 L 760 350 L 760 440 L 820 440 L 820 500 L 880 500 L 880 430 L 940 430 L 940 470 L 1000 470 L 1000 400 L 1060 400 L 1060 480 L 1180 480 L 1180 600 Z"
          fill={mix("#5D3F70", "#10163A", n)}
        />
        {Array.from({ length: 60 }, (_, i) => (
          <rect key={i} x={random(`sk-x${i}`) * 1080} y={400 + random(`sk-y${i}`) * 180} width={3} height={4} fill={DZ.glow} opacity={(0.25 + 0.6 * n) * (random(`sk-o${i}`) > 0.4 ? 1 : 0)} />
        ))}
        <rect x={-200} y={560} width={1480} height={1800} fill={mix("#6A5568", "#1A1B2C", n)} />
        {ROW_A.map((b) => (
          <Building key={b.seed} b={{ ...b, color: mix(b.color, "#262842", n * 0.85) }} night={n} lit={0.25 + 0.2 * n} depth={16} />
        ))}
        <rect x={-200} y={890} width={1480} height={40} fill={mix("#55485A", "#1A1A28", n)} />
        {ROW_B.map((b) => (
          <Building key={b.seed} b={{ ...b, color: mix(b.color, "#272A40", n * 0.85) }} night={n} lit={0.3 + 0.4 * n} depth={24} />
        ))}
        <polygon points={`${bx + bw},${top} ${bx + bw + 24},${top - 26} ${bx + bw + 24},${base - 26} ${bx + bw},${base}`} fill={mix("#7E3A2A", "#3A1E1E", n)} />
        <polygon points={`${bx},${top} ${bx + bw},${top} ${bx + bw + 24},${top - 26} ${bx + 24},${top - 26}`} fill={mix("#D08A6C", "#5A3A44", n)} />
        <polygon points={`${bx + 6},${top - 3} ${bx + bw - 4},${top - 3} ${bx + bw + 18},${top - 23} ${bx + 28},${top - 23}`} fill={mix("#B9765C", "#4A303A", n)} />
        <rect x={bx + 228} y={top - 40} width={34} height={26} fill={mix("#9AA0A8", "#3A3E4C", n)} />
        <rect x={bx + 228} y={top - 44} width={34} height={6} fill={mix("#B8BDC4", "#4A4E5C", n)} />
        <rect x={bx} y={top} width={bw} height={base - top} fill="url(#dzBrick)" />
        <rect x={bx + bw * 0.7} y={top} width={bw * 0.3} height={base - top} fill="rgba(30,10,10,0.1)" />
        <rect x={bx - 4} y={top} width={bw + 8} height={16} fill={trim} />
        <rect x={bx - 4} y={top + 14} width={bw + 8} height={3} fill="rgba(40,20,10,0.25)" />
        <rect x={bx} y={1052} width={bw} height={6} fill={trim} />
        <rect x={bx} y={1188} width={bw} height={7} fill={trim} />
        {[409, 465, 522, 579, 635].map((x, i) => facadeWin(x, 990, 36, 52, `tw${i}`, n > 0.5 || i % 2 === 0))}
        {[403, 452, 588, 637].map((x, i) => facadeWin(x, 1068, 40, 100, `sw${i}`, n > 0.5 || i !== 1))}
        <rect x={hero.x - 7} y={hero.y - 7} width={hero.w + 14} height={hero.h + 14} fill={trim} />
        <rect x={hero.x - 7} y={hero.y - 7} width={hero.w + 14} height={hero.h + 14} fill="none" stroke="rgba(40,20,10,0.25)" strokeWidth={1} />
        <rect x={hero.x} y={hero.y} width={hero.w} height={hero.h} fill={DZ.glow} />
        <rect x={hero.x - 11} y={hero.y + hero.h + 5} width={hero.w + 22} height={7} fill={mix("#E4CFAE", "#7A6E66", n)} />
        <rect x={hero.x - 8} y={hero.y + hero.h + 12} width={hero.w + 16} height={10} rx={2} fill={mix("#6E4A32", "#2C1E16", n)} />
        {[0, 1, 2, 3, 4, 5, 6].map((k) => (
          <circle key={k} cx={hero.x - 4 + k * ((hero.w + 8) / 6)} cy={hero.y + hero.h + 12} r={4.2} fill={k % 2 ? mix("#E46B6B", "#7A3A44", n) : mix("#7DB35E", "#2E4A30", n)} />
        ))}
        <rect x={400} y={1198} width={104} height={4} fill={trim} />
        {[0, 1].map((side) => {
          const x0 = side ? 576 : 400;
          return (
            <g key={side}>
              <rect x={x0} y={1214} width={104} height={74} fill={DZ.glow} opacity={0.92} />
              <rect x={x0} y={1250} width={104} height={38} fill="rgba(150,70,40,0.25)" />
              <circle cx={x0 + 22} cy={1272} r={10} fill={mix("#3F6B45", "#1A2A20", n)} />
              <circle cx={x0 + 82} cy={1268} r={13} fill={mix("#3F6B45", "#1A2A20", n)} />
              <rect x={x0 - 2} y={1212} width={108} height={3} fill={trim} />
              {Array.from({ length: 8 }, (_, k) => (
                <polygon key={k} points={`${x0 - 4 + k * 14},1200 ${x0 + 10 + k * 14},1200 ${x0 + 12 + k * 14},1216 ${x0 - 2 + k * 14},1216`} fill={k % 2 ? mix("#F3E6CF", "#7E766E", n) : mix("#C9503E", "#5A2A26", n)} />
              ))}
            </g>
          );
        })}
        <rect x={518} y={1214} width={44} height={86} fill={trim} />
        <rect x={522} y={1218} width={36} height={82} fill={mix("#6A4430", "#2A1C16", n)} />
        <rect x={526} y={1222} width={28} height={30} fill={DZ.glow} opacity={0.75} />
        <circle cx={552} cy={1264} r={2} fill="#E9C77A" />
        {[446, 534, 622].map((x) => (
          <g key={x}>
            <path d={`M ${x} 772 Q ${x} 742 ${x + 10} 738`} fill="none" stroke={mix("#2E2A30", "#121118", n)} strokeWidth={3} />
            <path d={`M ${x + 4} 734 L ${x + 22} 734 L ${x + 18} 744 L ${x + 8} 744 Z`} fill={mix("#2E2A30", "#121118", n)} />
            <path d={`M ${x + 8} 744 L ${x + 18} 744 L ${x + 58} 900 L ${x - 32} 900 Z`} fill={DZ.glowHot} opacity={0.05 + 0.16 * n} />
          </g>
        ))}
        <rect x={446} y={900} width={7} height={52} fill={mix("#3A3436", "#18161C", n)} />
        <rect x={626} y={900} width={7} height={52} fill={mix("#3A3436", "#18161C", n)} />
        <path d="M 449 912 L 630 942 M 449 942 L 630 912" stroke={mix("#3A3436", "#18161C", n)} strokeWidth={3} />
        <rect x={-200} y={1300} width={1480} height={32} fill={mix("#C6A68E", "#4A4A5E", n)} />
        <rect x={-200} y={1330} width={1480} height={142} fill="url(#dzStreet)" />
        {Array.from({ length: 14 }, (_, i) => (
          <rect key={i} x={-40 + i * 90} y={1396} width={46} height={5} rx={2} fill={mix("#F1E0C6", "#8A8698", n)} opacity={0.8} />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <rect key={i} x={830 + i * 16} y={1336} width={9} height={130} fill={mix("#F1E0C6", "#8A8698", n)} opacity={0.6} />
        ))}
        {carLanes.map((lane) =>
          lane.list.map((x0, i) => {
            const span = 1320;
            const x = ((((x0 + lane.v * f) % span) + span) % span) - 120;
            return <Car key={`${lane.y}-${i}`} x={x} y={lane.y} w={58} color={mix(lane.colors[i]!, "#2A2C3A", n * 0.5)} dir={lane.dir} night={n} />;
          }),
        )}
        <rect x={-200} y={1470} width={1480} height={34} fill={mix("#BFA08A", "#44445A", n)} />
        {[90, 330, 760, 1000].map((x, i) => (
          <Tree key={x} x={x} y={1292} r={30} night={n} seed={`tb${i}`} />
        ))}
        {[40, 290, 520, 790, 1040].map((x) => (
          <StreetLamp key={x} x={x} y={1318} h={86} night={n} />
        ))}
        {ROOFS.map((r, i) => (
          <g key={i}>
            <rect x={r.x} y={1500} width={r.w} height={760} fill={mix(r.color, "#22222F", n * 0.85)} />
            <rect x={r.x} y={1500} width={r.w} height={14} fill={mix("#A89084", "#30303E", n)} />
            <rect x={r.x + r.w - 12} y={1500} width={12} height={760} fill="rgba(10,6,20,0.2)" />
          </g>
        ))}
        <rect x={14} y={1556} width={320} height={250} rx={4} fill={mix("#B07A50", "#3A2A24", n)} />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={14} y={1556 + i * 21} width={320} height={2} fill="rgba(60,30,10,0.25)" />
        ))}
        <path d="M 20 1560 Q 100 1600 180 1566 T 330 1572" fill="none" stroke={mix("#4A3424", "#18120E", n)} strokeWidth={2} />
        {Array.from({ length: 9 }, (_, i) => {
          const u = i / 8;
          const x = 20 + u * 310;
          const y = 1563 + Math.sin(u * Math.PI * 2) * 18 + 16 * Math.sin(u * Math.PI);
          return (
            <g key={i}>
              <circle cx={x} cy={y + 6} r={14} fill={DZ.glow} opacity={0.18 + 0.3 * n} />
              <circle cx={x} cy={y + 6} r={4.5} fill={i % 2 ? "#FFE3A0" : "#FFC6A0"} />
            </g>
          );
        })}
        <ellipse cx={136} cy={1700} rx={64} ry={20} fill="rgba(10,6,20,0.25)" />
        <circle cx={120} cy={1672} r={62} fill={mix("#E4574A", "#6A2A2C", n)} />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <path key={k} d={`M 120 1672 L ${120 + Math.cos((k * Math.PI) / 3) * 62} ${1672 + Math.sin((k * Math.PI) / 3) * 62} A 62 62 0 0 1 ${120 + Math.cos(((k + 0.5) * Math.PI) / 3) * 62} ${1672 + Math.sin(((k + 0.5) * Math.PI) / 3) * 62} Z`} fill={mix("#F6E8D0", "#7E766E", n)} />
        ))}
        <circle cx={120} cy={1672} r={6} fill={mix("#8A6A4A", "#2A2018", n)} />
        <rect x={220} y={1690} width={86} height={50} rx={6} fill={mix("#E9DFCC", "#5E5A56", n)} />
        <rect x={232} y={1700} width={62} height={30} rx={4} fill={mix("#C9B79A", "#4A4642", n)} />
        {[30, 70, 290, 320, 40, 300].map((x, i) => (
          <g key={i}>
            <rect x={x - 14} y={i < 4 ? 1768 : 1600} width={28} height={22} rx={4} fill="#B8653E" />
            <circle cx={x} cy={i < 4 ? 1762 : 1594} r={18} fill={mix(i % 2 ? "#5E8E4E" : "#4A7A44", "#1E3026", n)} />
          </g>
        ))}
        {Array.from({ length: 3 }, (_, r) =>
          Array.from({ length: 4 }, (_, c) => (
            <g key={`${r}-${c}`}>
              <rect x={406 + c * 76 + 6} y={1566 + r * 70 + 8} width={68} height={58} rx={3} fill="rgba(10,6,20,0.28)" />
              <rect x={406 + c * 76} y={1566 + r * 70} width={68} height={58} rx={3} fill={mix("#3E5E9A", "#1A2648", n)} />
              <path d={`M ${406 + c * 76 + 22} ${1566 + r * 70} V ${1566 + r * 70 + 58} M ${406 + c * 76 + 45} ${1566 + r * 70} V ${1566 + r * 70 + 58} M ${406 + c * 76} ${1566 + r * 70 + 29} H ${406 + c * 76 + 68}`} stroke="rgba(200,220,255,0.35)" strokeWidth={1.4} />
              <path d={`M ${406 + c * 76 + 4} ${1566 + r * 70 + 52} L ${406 + c * 76 + 40} ${1566 + r * 70 + 6}`} stroke="rgba(255,255,255,0.28)" strokeWidth={5} />
            </g>
          )),
        )}
        <rect x={420} y={1800} width={110} height={70} rx={6} fill={mix("#B8B2AC", "#3E3E4E", n)} />
        <circle cx={455} cy={1835} r={22} fill={mix("#8F8A86", "#2C2C3A", n)} />
        <rect x={490} y={1812} width={28} height={46} rx={3} fill={mix("#9C968F", "#343444", n)} />
        <rect x={590} y={1790} width={100} height={110} rx={4} fill={mix("#9E8A7E", "#34303C", n)} />
        <rect x={590} y={1790} width={100} height={14} fill={mix("#B8A496", "#403A46", n)} />
        <rect x={612} y={1830} width={34} height={70} rx={2} fill={mix("#6A4A36", "#221A16", n)} />
        <rect x={612} y={1834} width={34} height={22} fill={DZ.glow} opacity={0.2 + 0.6 * n} />
        {[836, 960].map((x) => (
          <rect key={x} x={x} y={1640} width={6} height={150} fill={mix("#5A4636", "#1C1612", n)} />
        ))}
        <path d="M 839 1700 L 963 1760 M 963 1700 L 839 1760" stroke={mix("#5A4636", "#1C1612", n)} strokeWidth={4} />
        <ellipse cx={912} cy={1806} rx={86} ry={20} fill="rgba(10,6,20,0.25)" />
        <rect x={830} y={1560} width={140} height={110} fill={mix("#A9774E", "#3E2A20", n)} />
        {Array.from({ length: 7 }, (_, i) => (
          <rect key={i} x={830 + i * 20} y={1560} width={2} height={110} fill="rgba(60,30,10,0.3)" />
        ))}
        <rect x={826} y={1594} width={148} height={5} fill={mix("#4A3424", "#18120E", n)} />
        <rect x={826} y={1636} width={148} height={5} fill={mix("#4A3424", "#18120E", n)} />
        <ellipse cx={900} cy={1560} rx={70} ry={14} fill={mix("#B98A62", "#4A3428", n)} />
        <path d="M 828 1560 L 900 1514 L 972 1560 Z" fill={mix("#6E4A34", "#2A1C16", n)} />
        <rect x={760} y={1810} width={130} height={80} rx={6} fill={mix("#B8B2AC", "#3E3E4E", n)} />
        <circle cx={800} cy={1850} r={26} fill={mix("#8F8A86", "#2C2C3A", n)} />
        <rect x={840} y={1822} width={36} height={56} rx={3} fill={mix("#9C968F", "#343444", n)} />
        <rect x={1000} y={1640} width={90} height={60} rx={6} fill={mix("#B8B2AC", "#3E3E4E", n)} />
        <circle cx={1030} cy={1670} r={20} fill={mix("#8F8A86", "#2C2C3A", n)} />
      </svg>
      {sign}
    </div>
  );
};

export type SignLine = { text: string; size: number; color: string; at: number; dur: number; top: number; weight?: number; family?: string; tracking?: string };

export const RooftopSign: React.FC<{
  f: number;
  night: number;
  x: number;
  y: number;
  w: number;
  h: number;
  coatAt: number;
  oldText: string;
  lines: SignLine[];
}> = ({ f, night, x, y, w, h, coatAt, oldText, lines }) => {
  const coat = tween(f, coatAt, coatAt + 16, EASE.inOut);
  const edge = (p: number, seed: string, k = 0.06) => {
    const pts: string[] = [];
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const yy = (i / steps) * 100;
      const jitter = (random(`${seed}-${i}`) - 0.5) * k * 100;
      pts.push(`${clamp(p * (100 + k * 100) - k * 50 + jitter, -2, 102)}% ${yy}%`);
    }
    return `polygon(0% 0%, ${pts.join(", ")}, 0% 100%)`;
  };
  const lampGlow = 0.12 + 0.5 * night;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      <div style={{ position: "absolute", left: -5, top: -5, width: w + 10, height: h + 10, borderRadius: 3, background: mix("#E9DABD", "#8E8476", night), boxShadow: "3px 5px 8px rgba(10,6,20,0.35)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, background: mix("#2F5D4A", "#1E3A32", night), overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: h * 0.3, letterSpacing: "0.06em", color: mix("#F3E3C0", "#B8AA90", night) }}>{oldText}</div>
        <div style={{ position: "absolute", inset: 0, background: DZ.paint, clipPath: edge(coat, "coat", 0.08) }} />
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 2px, rgba(0,0,0,0.04) 2px, rgba(0,0,0,0.04) 5px)", opacity: coat }} />
        {lines.map((l, i) => {
          const p = tween(f, l.at, l.at + l.dur, EASE.inOut);
          return (
            <div key={i} style={{ position: "absolute", left: 0, right: 0, top: l.top, textAlign: "center", whiteSpace: "nowrap", fontFamily: l.family ?? FONT.display, fontWeight: l.weight ?? 720, fontSize: l.size, letterSpacing: l.tracking ?? "-0.035em", lineHeight: 1, color: l.color, clipPath: edge(p, `ln${i}`, 0.05) }}>
              {l.text}
            </div>
          );
        })}
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 60% 70% at 50% 0%, rgba(255,232,180,${lampGlow * 0.5}), rgba(255,232,180,0) 70%)` }} />
      </div>
    </div>
  );
};

export type Look = { skin: string; hair: string; shirt: string; style: "curly" | "bun" | "short" | "bob" };
export type Pose = "cheer" | "fists" | "clap";

export const Person: React.FC<{ x: number; y: number; s?: number; look: Look; pose: Pose; f: number; seed: string; energy?: number }> = ({ x, y, s = 1, look, pose, f, seed, energy = 1 }) => {
  const ph = random(seed) * 6.28;
  const t = f / 30;
  const e = energy;
  const bob = -Math.abs(Math.sin(t * 4.4 + ph)) * 18 * e;
  const pump = Math.sin(t * 8.8 + ph) * 22 * e;
  const hands: [number, number, number, number] =
    pose === "cheer"
      ? [-118 - pump * 0.3, -236 + pump, 118 + pump * 0.3, -236 - pump * 0.6]
      : pose === "fists"
        ? [-74, -206 + pump, 74, -206 + pump]
        : [-10 - Math.abs(Math.sin(t * 10 + ph)) * 26 * e, 120, 10 + Math.abs(Math.sin(t * 10 + ph)) * 26 * e, 120];
  const skinDark = mix(look.skin, "#3A1E10", 0.2);
  const arm = (sx: number, sy: number, hx: number, hy: number, k: string) => {
    const dx = hx - sx;
    const dy = hy - sy;
    const len = Math.hypot(dx, dy);
    const ang = (Math.atan2(dy, dx) * 180) / Math.PI - 90;
    return (
      <g key={k} transform={`translate(${sx} ${sy}) rotate(${ang})`}>
        <rect x={-21} y={-8} width={42} height={len + 8} rx={21} fill={look.shirt} />
        <rect x={6} y={-8} width={15} height={len + 8} rx={8} fill="rgba(0,0,0,0.12)" />
        <circle cx={0} cy={len} r={23} fill={look.skin} />
      </g>
    );
  };
  const arms = [arm(-64, 8, hands[0], hands[1], "l"), arm(64, 8, hands[2], hands[3], "r")];
  const hair = (() => {
    if (look.style === "curly")
      return (
        <g fill={look.hair}>
          {Array.from({ length: 11 }, (_, i) => {
            const a = ((-200 + i * 22) * Math.PI) / 180;
            return <circle key={i} cx={Math.cos(a) * 54} cy={-120 + Math.sin(a) * 54} r={22} />;
          })}
          <ellipse cx={0} cy={-150} rx={50} ry={32} />
        </g>
      );
    if (look.style === "bun")
      return (
        <g fill={look.hair}>
          <path d="M -60 -104 Q -64 -176 0 -178 Q 64 -176 60 -104 Q 44 -142 0 -142 Q -40 -142 -60 -104 Z" />
          <circle cx={0} cy={-186} r={26} />
        </g>
      );
    if (look.style === "bob")
      return <path d="M -66 -60 Q -74 -182 0 -180 Q 74 -182 66 -60 L 48 -60 Q 52 -128 0 -132 Q -48 -128 -48 -60 Z" fill={look.hair} />;
    return <path d="M -59 -110 Q -62 -178 0 -178 Q 62 -178 59 -110 Q 44 -150 0 -148 Q -36 -150 -59 -110 Z" fill={look.hair} />;
  })();
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
      {pose !== "clap" ? arms : null}
      <path d="M -82 22 Q -82 -12 -50 -16 L 50 -16 Q 82 -12 82 22 L 92 360 L -92 360 Z" fill={look.shirt} />
      <path d="M 22 -16 L 50 -16 Q 82 -12 82 22 L 92 360 L 34 360 Z" fill="rgba(0,0,0,0.13)" />
      <rect x={-16} y={-52} width={32} height={44} fill={skinDark} />
      <path d="M -22 -16 L 0 10 L 22 -16 Z" fill={skinDark} />
      {pose === "clap" ? arms : null}
      <circle cx={-55} cy={-108} r={12} fill={look.skin} />
      <circle cx={55} cy={-108} r={12} fill={look.skin} />
      <circle cx={0} cy={-112} r={57} fill={look.skin} />
      <path d="M 20 -164 A 57 57 0 0 1 20 -60 A 70 70 0 0 0 20 -164 Z" fill="rgba(0,0,0,0.07)" />
      <path d="M -29 -108 Q -20 -120 -11 -108" fill="none" stroke="#2A1A16" strokeWidth={5} strokeLinecap="round" />
      <path d="M 11 -108 Q 20 -120 29 -108" fill="none" stroke="#2A1A16" strokeWidth={5} strokeLinecap="round" />
      <path d="M -20 -86 Q 0 -60 20 -86 Z" fill="#7A2A2E" />
      <path d="M -12 -84 Q 0 -78 12 -84 L 10 -80 Q 0 -76 -10 -80 Z" fill="#FFFFFF" />
      <circle cx={-34} cy={-90} r={9} fill="#F08A80" opacity={0.35} />
      <circle cx={34} cy={-90} r={9} fill="#F08A80" opacity={0.35} />
      {hair}
    </g>
  );
};

export type OfficeProps = {
  f: number;
  night: number;
  team: { x: number; y: number; s: number; look: Look; pose: Pose; seed: string }[];
  energy: number;
  screen: React.ReactNode;
  poster: string;
};

export const LAPTOP = { lid: { x: 290, y: 900, w: 500, h: 325 }, screen: { x: 304, y: 914, w: 472, h: 297 } };

export const Office: React.FC<OfficeProps> = ({ f, night, team, energy, screen, poster }) => {
  const n = night;
  const bulbs = Array.from({ length: 15 }, (_, i) => {
    const u = i / 14;
    return { x: -60 + u * 1200, y: 118 + Math.sin(u * Math.PI) * 70 + 10 * Math.sin(u * Math.PI * 3) };
  });
  const L = LAPTOP;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: FW, height: FH }}>
      <svg width={FW} height={FH} viewBox={`0 0 ${FW} ${FH}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="dzWall" x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor={mix("#E9B88E", "#2B2944", n)} />
            <stop offset="1" stopColor={mix("#D49468", "#3B3150", n)} />
          </linearGradient>
          <linearGradient id="dzWinSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mix("#6A4C86", "#070B22", n)} />
            <stop offset="0.6" stopColor={mix("#EE8C62", "#16204A", n)} />
            <stop offset="1" stopColor={mix("#FFCB8E", "#26315E", n)} />
          </linearGradient>
          <linearGradient id="dzDesk" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor={mix("#D9A06A", "#7A5038", n)} />
            <stop offset="1" stopColor={mix("#B47646", "#5A3826", n)} />
          </linearGradient>
          <linearGradient id="dzScreen" x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0" stopColor={mix("#F6A36C", "#22306A", n)} />
            <stop offset="1" stopColor={mix("#8A5FA0", "#3A2A62", n)} />
          </linearGradient>
          <radialGradient id="dzLamp" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FFE2A6" stopOpacity="0.9" />
            <stop offset="1" stopColor="#FFC870" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x={-120} y={-120} width={1320} height={1220} fill="url(#dzWall)" />
        <polygon points="430,180 760,180 980,1040 600,1040" fill="#FFD9A0" opacity={(1 - n) * 0.28} />
        <circle cx={300} cy={420} r={420} fill="url(#dzLamp)" opacity={0.18 + 0.32 * n} />
        <circle cx={790} cy={420} r={420} fill="url(#dzLamp)" opacity={0.14 + 0.32 * n} />
        <rect x={56} y={186} width={388} height={588} rx={8} fill={mix("#F4E4C8", "#6E6476", n)} />
        <rect x={70} y={200} width={360} height={560} fill="url(#dzWinSky)" />
        {Array.from({ length: 20 }, (_, i) => (
          <circle key={i} cx={80 + random(`iw-x${i}`) * 340} cy={210 + random(`iw-y${i}`) * 300} r={1.2 + random(`iw-r${i}`) * 1.6} fill="#FFF6E0" opacity={n * (0.5 + 0.5 * Math.abs(Math.sin(f / 15 + i)))} />
        ))}
        <circle cx={360} cy={290} r={30} fill="#F6EED6" opacity={n} />
        <circle cx={330} cy={640} r={44} fill="#FFE2A8" opacity={1 - n} />
        <path d="M 70 760 L 70 640 L 110 640 L 110 600 L 150 600 L 150 660 L 200 660 L 200 580 L 240 580 L 240 650 L 300 650 L 300 610 L 350 610 L 350 680 L 430 680 L 430 760 Z" fill={mix("#7A4A72", "#10163A", n)} />
        {Array.from({ length: 16 }, (_, i) => (
          <rect key={i} x={80 + random(`iws-x${i}`) * 340} y={620 + random(`iws-y${i}`) * 120} width={5} height={6} fill={DZ.glow} opacity={0.3 + 0.6 * n} />
        ))}
        <rect x={245} y={200} width={10} height={560} fill={mix("#F4E4C8", "#6E6476", n)} />
        <rect x={70} y={470} width={360} height={10} fill={mix("#F4E4C8", "#6E6476", n)} />
        <rect x={44} y={768} width={412} height={16} rx={4} fill={mix("#EAD6B6", "#5E5668", n)} />
        <rect x={84} y={712} width={50} height={56} rx={6} fill="#C8603E" />
        {[0, 1, 2, 3, 4].map((k) => (
          <ellipse key={k} cx={109 + (k - 2) * 12} cy={690 - Math.abs(k - 2) * -6} rx={12} ry={28} fill={mix("#4E8A50", "#24402C", n)} transform={`rotate(${(k - 2) * 18} ${109 + (k - 2) * 12} ${700})`} />
        ))}
        <path d={`M ${bulbs.map((b) => `${b.x} ${b.y}`).join(" L ")}`} fill="none" stroke={mix("#5A4030", "#1E1820", n)} strokeWidth={3} />
        {bulbs.map((b, i) => (
          <g key={i}>
            <circle cx={b.x} cy={b.y + 12} r={26} fill={DZ.glow} opacity={(0.18 + 0.3 * n) * (0.85 + 0.15 * Math.sin(f / 9 + i * 1.7))} />
            <circle cx={b.x} cy={b.y + 12} r={8} fill={i % 3 === 0 ? "#FFE3A0" : i % 3 === 1 ? "#FFC6A0" : "#FFF0C8"} />
          </g>
        ))}
        {[300, 790].map((x) => (
          <g key={x}>
            <rect x={x - 2} y={-120} width={4} height={360} fill={mix("#3A2E2A", "#141218", n)} />
            <path d={`M ${x - 70} 300 L ${x - 34} 236 L ${x + 34} 236 L ${x + 70} 300 Z`} fill={mix("#2E5E5A", "#1E3836", n)} />
            <ellipse cx={x} cy={300} rx={70} ry={10} fill={mix("#F7D9A0", "#FFE7B0", n)} opacity={0.7 + 0.3 * n} />
            <polygon points={`${x - 66},302 ${x + 66},302 ${x + 260},1040 ${x - 260},1040`} fill="#FFE6B0" opacity={0.04 + 0.12 * n} />
          </g>
        ))}
        <rect x={640} y={330} width={380} height={14} rx={3} fill={mix("#8A5A3A", "#3A2820", n)} />
        <rect x={640} y={520} width={380} height={14} rx={3} fill={mix("#8A5A3A", "#3A2820", n)} />
        {[
          ["#C94F43", 40, 92],
          ["#2F6F86", 30, 104],
          ["#E2B04A", 36, 86],
          ["#5A7A4E", 26, 98],
          ["#8A5A9A", 34, 108],
          ["#D97A54", 28, 90],
        ].map(([c, w0, h0], i) => (
          <rect key={i} x={660 + i * 40} y={330 - (h0 as number)} width={(w0 as number) - 4} height={h0 as number} rx={3} fill={mix(c as string, "#2A2838", n * 0.6)} />
        ))}
        <rect x={930} y={250} width={56} height={80} rx={8} fill="#B8653E" />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <ellipse key={k} cx={958 + (k - 2.5) * 12} cy={226} rx={14} ry={38} fill={mix("#3E7A4E", "#1E3A28", n)} transform={`rotate(${(k - 2.5) * 20} ${958 + (k - 2.5) * 12} 250)`} />
        ))}
        <rect x={670} y={410} width={150} height={110} rx={4} fill={mix("#F4EAD8", "#7E7686", n)} />
        <rect x={682} y={422} width={126} height={86} fill={mix("#7FB2C8", "#2A3E62", n)} />
        <Envelope x={745} y={466} w={58} />
        {[0, 1, 2].map((k) => (
          <rect key={k} x={860 + k * 46} y={520 - 70 - k * 8} width={36} height={70 + k * 8} rx={3} fill={mix(["#E2B04A", "#4E7FA8", "#C9603E"][k]!, "#2A2838", n * 0.6)} />
        ))}
        <rect x={470} y={300} width={150} height={190} fill={mix("#FFF8E8", "#9A9088", n)} transform="rotate(-3 545 395)" />
        <circle cx={545} cy={312} r={7} fill="#D63B3B" />
        <text x={545} y={380} textAnchor="middle" fontFamily={FONT.hand} fontWeight={700} fontSize={34} fill={mix("#2A2420", "#3A3430", n)} transform="rotate(-3 545 395)">
          {poster.split(" ")[0]}
        </text>
        <text x={545} y={424} textAnchor="middle" fontFamily={FONT.hand} fontWeight={700} fontSize={34} fill="#D63B3B" transform="rotate(-3 545 395)">
          {poster.split(" ").slice(1).join(" ")}
        </text>
        {team.map((m) => (
          <Person key={m.seed} {...m} f={f} energy={energy} />
        ))}
        <rect x={-120} y={1034} width={1320} height={560} fill="url(#dzDesk)" />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M -120 ${1070 + i * 58} Q 300 ${1062 + i * 58 + (i % 3) * 6} 600 ${1074 + i * 58} T 1200 ${1066 + i * 58}`} fill="none" stroke="rgba(90,50,20,0.14)" strokeWidth={3} />
        ))}
        <rect x={-120} y={1034} width={1320} height={8} fill="rgba(255,240,210,0.25)" />
        <rect x={-120} y={1590} width={1320} height={56} fill={mix("#8C5A35", "#3E2618", n)} />
        <rect x={-120} y={1644} width={1320} height={400} fill={mix("#3E2A22", "#16100E", n)} />
        <path d="M 20 1720 Q 20 1690 60 1690 L 300 1690 Q 340 1690 340 1730 L 340 2040 L 20 2040 Z" fill={mix("#2E2C36", "#0E0E14", n)} />
        <path d="M 40 1708 Q 40 1700 70 1700 L 290 1700" stroke="rgba(255,255,255,0.12)" strokeWidth={6} fill="none" />
        <ellipse cx={560} cy={1318} rx={330} ry={26} fill="rgba(40,20,10,0.28)" />
        <rect x={L.lid.x} y={L.lid.y} width={L.lid.w} height={L.lid.h} rx={18} fill={DZ.steel} />
        <rect x={L.lid.x + 3} y={L.lid.y + 3} width={L.lid.w - 6} height={3} rx={2} fill="rgba(255,255,255,0.14)" />
        <rect x={L.screen.x} y={L.screen.y} width={L.screen.w} height={L.screen.h} rx={5} fill="url(#dzScreen)" />
        <path d={`M ${L.screen.x} ${L.screen.y + 220} Q ${L.screen.x + 140} ${L.screen.y + 170} ${L.screen.x + 260} ${L.screen.y + 210} T ${L.screen.x + L.screen.w} ${L.screen.y + 190} L ${L.screen.x + L.screen.w} ${L.screen.y + L.screen.h} L ${L.screen.x} ${L.screen.y + L.screen.h} Z`} fill={mix("#7A4A86", "#1A2450", n)} opacity={0.7} />
        <circle cx={L.lid.x + L.lid.w / 2} cy={L.lid.y + 7} r={2.4} fill="#111" />
        <polygon points={`${L.lid.x - 26},${L.lid.y + L.lid.h} ${L.lid.x + L.lid.w + 26},${L.lid.y + L.lid.h} ${L.lid.x + L.lid.w + 56},${L.lid.y + L.lid.h + 80} ${L.lid.x - 56},${L.lid.y + L.lid.h + 80}`} fill={mix(DZ.alu, "#8A8E9A", n)} />
        {Array.from({ length: 4 }, (_, r) =>
          Array.from({ length: 14 }, (_, c) => {
            const yy = L.lid.y + L.lid.h + 8 + r * 12;
            const inset = 20 - r * 5;
            const x0 = L.lid.x - inset + 6;
            const span = L.lid.w + inset * 2 - 12;
            return <rect key={`${r}-${c}`} x={x0 + c * (span / 14) + 1} y={yy} width={span / 14 - 3} height={8} rx={2} fill={mix("#3A3C44", "#2A2C34", n)} />;
          }),
        )}
        <rect x={L.lid.x + L.lid.w / 2 - 60} y={L.lid.y + L.lid.h + 58} width={120} height={16} rx={4} fill={mix("#B8BCC4", "#787C88", n)} />
        <rect x={L.lid.x - 56} y={L.lid.y + L.lid.h + 78} width={L.lid.w + 112} height={6} rx={3} fill={mix("#9CA0AA", "#5A5E6A", n)} />
        <ellipse cx={150} cy={1396} rx={64} ry={14} fill="rgba(40,20,10,0.3)" />
        <rect x={96} y={1290} width={100} height={110} rx={10} fill={mix("#F2EDE4", "#8E8A86", n)} />
        <ellipse cx={146} cy={1290} rx={50} ry={14} fill={mix("#E2DBD0", "#7A7672", n)} />
        <ellipse cx={146} cy={1292} rx={40} ry={9} fill="#5A3420" />
        <path d="M 196 1316 Q 236 1320 230 1350 Q 224 1376 196 1372" fill="none" stroke={mix("#F2EDE4", "#8E8A86", n)} strokeWidth={10} />
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M ${126 + k * 20} 1270 q -10 -26 0 -46 q 10 -20 0 -40`} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={4} strokeLinecap="round" opacity={0.35 + 0.35 * Math.sin(f / 10 + k)} transform={`translate(0 ${-((f * 0.6 + k * 12) % 20)})`} />
        ))}
        <g transform="rotate(9 910 1380)">
          <rect x={812} y={1312} width={196} height={140} rx={8} fill="rgba(40,20,10,0.25)" transform="translate(8 10)" />
          <rect x={812} y={1312} width={196} height={140} rx={8} fill={mix("#2F5D8A", "#1E3450", n)} />
          <rect x={822} y={1312} width={8} height={140} fill="rgba(0,0,0,0.2)" />
          <rect x={846} y={1338} width={130} height={10} rx={5} fill="rgba(255,255,255,0.35)" />
          <rect x={830} y={1470} width={150} height={10} rx={5} fill="#E2B04A" />
        </g>
        <rect x={120} y={1470} width={130} height={64} rx={12} fill={mix("#23252C", "#111216", n)} transform="rotate(-12 185 1502)" />
        <rect x={870} y={1060} width={170} height={120} fill={mix("#FBF6EC", "#9A948C", n)} transform="rotate(6 955 1120)" />
        <rect x={880} y={1052} width={170} height={120} fill={mix("#FFFFFF", "#A8A29A", n)} transform="rotate(-3 965 1112)" />
        <rect x={930} y={990} width={80} height={78} rx={8} fill="#C8603E" />
        {[0, 1, 2, 3, 4, 5, 6].map((k) => (
          <ellipse key={k} cx={970 + (k - 3) * 14} cy={950} rx={16} ry={52} fill={mix(k % 2 ? "#4E8A50" : "#3B7444", "#1E3A28", n)} transform={`rotate(${(k - 3) * 16} ${970 + (k - 3) * 14} 990)`} />
        ))}
      </svg>
      {screen}
    </div>
  );
};

export const ScreenGlare: React.FC<{ x: number; y: number; w: number; h: number; opacity: number }> = ({ x, y, w, h, opacity }) =>
  opacity <= 0.001 ? null : (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", pointerEvents: "none", opacity }}>
      <div style={{ position: "absolute", left: -w * 0.2, top: -h, width: w * 0.35, height: h * 3, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.22), rgba(255,255,255,0))", transform: "rotate(28deg)" }} />
      <div style={{ position: "absolute", left: w * 0.45, top: -h, width: w * 0.12, height: h * 3, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.14), rgba(255,255,255,0))", transform: "rotate(28deg)" }} />
    </div>
  );

export const Pill: React.FC<{ text: string; bg: string; fg?: string; size: number; style?: React.CSSProperties }> = ({ text, bg, fg = "#FFFFFF", size, style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: size * 0.4, background: bg, color: fg, fontFamily: FONT.ui, fontWeight: 700, fontSize: size, lineHeight: 1, padding: `${size * 0.42}px ${size * 0.72}px`, borderRadius: size * 2, whiteSpace: "nowrap", ...style }}>{text}</div>
);

export const Avatar: React.FC<{ letter: string; color: string; size: number; style?: React.CSSProperties }> = ({ letter, color, size, style }) => (
  <div style={{ width: size, height: size, borderRadius: size, background: color, color: "#FFFFFF", fontFamily: FONT.ui, fontWeight: 700, fontSize: size * 0.42, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, ...style }}>{letter}</div>
);

export const AddressLine: React.FC<{
  f: number;
  user: string;
  from: string;
  to: string;
  size: number;
  markAt: number;
  swapAt: number;
  note?: { text: string; at: number };
  color?: string;
}> = ({ f, user, from, to, size, markAt, swapAt, note, color = P.ink }) => {
  const mark = tween(f, markAt, markAt + 12, EASE.inOut);
  const markFade = 1 - tween(f, swapAt, swapAt + 10);
  const typeAt = swapAt + 15;
  const times = typeTimes(to, typeAt, 26, "dz-addr");
  let n = 0;
  while (n < times.length && times[n]! <= f) n++;
  const typedEnd = times[times.length - 1] ?? typeAt;
  const newMark = tween(f, typedEnd + 2, typedEnd + 14, EASE.inOut);
  const caretOn = f >= swapAt + 6 && f < typedEnd + 26 && (f < typedEnd || Math.floor(f / 8) % 2 === 0);
  const notePop = note ? settle(f, note.at) : 0;
  const noteOut = 1 - tween(f, swapAt, swapAt + 8);
  const band = (c: string, p: number) => ({ backgroundImage: `linear-gradient(transparent 10%, ${c} 10%, ${c} 92%, transparent 92%)`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: "no-repeat" as const });
  return (
    <div style={{ whiteSpace: "nowrap", fontFamily: FONT.ui, fontSize: size, fontWeight: 560, letterSpacing: "-0.012em", color, lineHeight: 1.2 }}>
      <span>{user}@</span>
      <span style={{ position: "relative", display: "inline-block", verticalAlign: "top", minHeight: size * 1.2, minWidth: 1 }}>
        {f < swapAt + 40 ? (
          <span style={{ position: "absolute", left: 0, top: 0, display: "inline-block", ...band(`rgba(255,212,64,${markFade})`, mark) }}>
            {from.split("").map((c, i) => {
              const t0 = swapAt + i * 1.4;
              const p = clamp((f - t0) / 16);
              const fall = p * p * size * 2.6;
              const rot = p * (random(`dz-fall-${i}`) - 0.3) * 80;
              return (
                <span key={i} style={{ display: "inline-block", transform: `translate(${p * (random(`dz-fx-${i}`) - 0.5) * size * 0.6}px, ${fall}px) rotate(${rot}deg)`, opacity: 1 - clamp((f - t0 - 9) / 7) }}>
                  {c}
                </span>
              );
            })}
            {note && notePop > 0.001 ? (
              <span style={{ position: "absolute", left: 0, top: size * 1.22, fontFamily: FONT.hand, fontWeight: 700, fontSize: size * 0.68, color: DZ.red, opacity: noteOut * Math.min(1, notePop * 1.4), transform: `translateY(${(1 - notePop) * 10}px)`, whiteSpace: "nowrap" }}>
                <svg width={size * 5.2} height={size * 0.34} viewBox="0 0 100 10" preserveAspectRatio="none" style={{ position: "absolute", left: 0, top: -size * 0.24 }}>
                  <path d="M 1 6 Q 30 1 60 5 T 99 4" fill="none" stroke={DZ.red} strokeWidth={2.2} strokeLinecap="round" strokeDasharray={120} strokeDashoffset={120 * (1 - clamp(notePop))} />
                </svg>
                {note.text}
              </span>
            ) : null}
          </span>
        ) : null}
        <span style={{ color: n === to.length && f > typedEnd ? "#0E6B40" : color, ...band("rgba(110,214,150,0.55)", newMark) }}>{to.slice(0, n)}</span>
        {caretOn ? <span style={{ display: "inline-block", width: size * 0.07, height: size * 1.0, background: P.ink, verticalAlign: "middle", marginLeft: 2, transform: `translateY(-${size * 0.06}px)` }} /> : null}
      </span>
    </div>
  );
};

export const Thermometer: React.FC<{ fill: number; w: number; h: number; ticks?: number }> = ({ fill, w, h, ticks = 6 }) => {
  const tube = w * 0.34;
  const bulb = w * 0.3;
  const top = tube / 2 + 2;
  const bottom = h - bulb * 2 + bulb * 0.6;
  const level = bottom - (bottom - top) * clamp(fill);
  const col = mix("#6FA8E8", "#F0702E", clamp(fill * 1.1));
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block", overflow: "visible" }}>
      <rect x={w / 2 - tube / 2 - 3} y={0} width={tube + 6} height={h - bulb} rx={(tube + 6) / 2} fill="#E9E5DE" />
      <circle cx={w / 2} cy={h - bulb} r={bulb + 3} fill="#E9E5DE" />
      <rect x={w / 2 - tube / 2 + 3} y={level} width={tube - 6} height={h - bulb - level} rx={(tube - 6) / 2} fill={col} />
      <circle cx={w / 2} cy={h - bulb} r={bulb - 3} fill={col} />
      <rect x={w / 2 - tube / 2 + 5} y={level + 4} width={(tube - 6) * 0.26} height={Math.max(0, h - bulb - level - 10)} rx={3} fill="rgba(255,255,255,0.4)" />
      {Array.from({ length: ticks }, (_, i) => {
        const yy = top + ((bottom - top) * i) / (ticks - 1);
        return <rect key={i} x={w / 2 + tube / 2 + 6} y={yy - 1.2} width={i % 2 ? w * 0.08 : w * 0.14} height={2.4} rx={1.2} fill="#A8A39A" />;
      })}
    </svg>
  );
};

export const PaceDial: React.FC<{ value: number; r: number }> = ({ value, r }) => {
  const arc = (a0: number, a1: number) => {
    const p0 = { x: r + Math.cos(Math.PI + a0 * Math.PI) * r * 0.82, y: r + Math.sin(Math.PI + a0 * Math.PI) * r * 0.82 };
    const p1 = { x: r + Math.cos(Math.PI + a1 * Math.PI) * r * 0.82, y: r + Math.sin(Math.PI + a1 * Math.PI) * r * 0.82 };
    return `M ${p0.x} ${p0.y} A ${r * 0.82} ${r * 0.82} 0 0 1 ${p1.x} ${p1.y}`;
  };
  const a = Math.PI + clamp(value) * Math.PI;
  return (
    <svg width={r * 2} height={r * 1.18} viewBox={`0 0 ${r * 2} ${r * 1.18}`} style={{ display: "block", overflow: "visible" }}>
      <path d={arc(0, 0.5)} stroke="#2FB673" strokeWidth={r * 0.16} fill="none" strokeLinecap="round" />
      <path d={arc(0.53, 0.76)} stroke="#F2B33D" strokeWidth={r * 0.16} fill="none" />
      <path d={arc(0.79, 1)} stroke="#E0533F" strokeWidth={r * 0.16} fill="none" strokeLinecap="round" />
      {Array.from({ length: 11 }, (_, i) => {
        const t = Math.PI + (i / 10) * Math.PI;
        return <line key={i} x1={r + Math.cos(t) * r * 0.58} y1={r + Math.sin(t) * r * 0.58} x2={r + Math.cos(t) * r * (i % 5 === 0 ? 0.68 : 0.64)} y2={r + Math.sin(t) * r * (i % 5 === 0 ? 0.68 : 0.64)} stroke="#B8B2A8" strokeWidth={r * 0.03} strokeLinecap="round" />;
      })}
      <line x1={r} y1={r} x2={r + Math.cos(a) * r * 0.74} y2={r + Math.sin(a) * r * 0.74} stroke={P.ink} strokeWidth={r * 0.07} strokeLinecap="round" />
      <circle cx={r} cy={r} r={r * 0.1} fill={P.ink} />
    </svg>
  );
};

export const TypingDots: React.FC<{ f: number; size: number; color?: string }> = ({ f, size, color = "#8E8A84" }) => (
  <div style={{ display: "flex", gap: size * 0.6, alignItems: "center" }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ width: size, height: size, borderRadius: size, background: color, transform: `translateY(${-Math.max(0, Math.sin((f - i * 4) / 4)) * size * 0.6}px)`, opacity: 0.55 + 0.45 * Math.max(0, Math.sin((f - i * 4) / 4)) }} />
    ))}
  </div>
);

export const LogoMark: React.FC<{ width: number; variant?: "color" | "white" }> = ({ width, variant = "color" }) => <Img src={staticFile(`logos/mailinfra-logo-${variant}.svg`)} style={{ width, height: "auto", display: "block" }} />;

export const Preload: React.FC<{ srcs: string[] }> = ({ srcs }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
    {srcs.map((s) => (
      <Img key={s} src={staticFile(s)} style={{ width: 1, height: 1 }} />
    ))}
  </div>
);
