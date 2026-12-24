import type React from "react";
import type { ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, keys, settle, snap, tween } from "./premium";

export const N = {
  night: "#120C10",
  bar: "#050304",
  skyTop: "#2A1A2E",
  skyMid: "#A2443A",
  skyLow: "#EE9446",
  skyHorizon: "#FFD88A",
  sun: "#FFF5D6",
  glow: "#FFB55A",
  hillFar: "#D99460",
  hillMid: "#B66B3E",
  hillNear: "#8C4C2B",
  tree: "#3A2117",
  grass: "#DCA54E",
  grassLight: "#F0C670",
  grassDeep: "#AE6E2E",
  grassShade: "#6E401D",
  grassDark: "#3A2211",
  ground: "#C68A44",
  rim: "#FFE2A4",
  env: "#F7EAD2",
  envShade: "#D9C29C",
  envLine: "#AF8857",
  leg: "#6A462A",
  hoof: "#2E1E14",
  elder: "#E4D6BE",
  elderShade: "#BCA889",
  horn: "#4A3020",
  cat: "#2B313C",
  catLight: "#5A6574",
  catBelly: "#3F4754",
  catSpot: "#1A1E26",
  lens: "#0C0E12",
  metal: "#7D8794",
  red: "#E2403A",
  redDeep: "#A8231F",
  green: "#1E9A5F",
  greenLit: "#4BE08F",
  water: "#6C8C98",
  waterDeep: "#3D5A68",
  ink: "#1A120C",
  paper: "#FBF6EC",
  paperLine: "rgba(26,18,12,0.12)",
  gold: "#F6C55C",
  white: "#FFF8EC",
  brand: "#2870BC",
  silhouette: "#2A160F",
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] as const;
export const mix = (a: string, b: string, t: number) => {
  const x = hex(a);
  const y = hex(b);
  const k = clamp01(t);
  const c = (i: 0 | 1 | 2) => Math.round(x[i] + (y[i] - x[i]) * k).toString(16).padStart(2, "0");
  return `#${c(0)}${c(1)}${c(2)}`;
};

export type Cam = { x: number; y: number; s: number };

export const track = (f: number, pts: [number, Cam][], ease = EASE.inOut): Cam => ({
  x: keys(f, pts.map(([t, c]) => [t, c.x] as [number, number]), ease),
  y: keys(f, pts.map(([t, c]) => [t, c.y] as [number, number]), ease),
  s: keys(f, pts.map(([t, c]) => [t, c.s] as [number, number]), ease),
});

const layerOf = (cam: Cam, d: number) => ({ s: 1 + (cam.s - 1) * d, x: 540 + (cam.x - 540) * d, y: 960 + (cam.y - 960) * d });

export const toScreen = (cam: Cam, x: number, y: number, d = 1) => {
  const l = layerOf(cam, d);
  return { x: 540 + (x - l.x) * l.s, y: 960 + (y - l.y) * l.s, s: l.s };
};

export const Layer: React.FC<{ cam: Cam; d?: number; children: ReactNode; filter?: string; opacity?: number }> = ({ cam, d = 1, children, filter, opacity }) => {
  const l = layerOf(cam, d);
  return (
    <g transform={`translate(540 960) scale(${l.s}) translate(${-l.x} ${-l.y})`} filter={filter} opacity={opacity}>
      {children}
    </g>
  );
};

export const Stage: React.FC<{ f: number; children: ReactNode; shake?: { x: number; y: number } }> = ({ f, children, shake = { x: 0, y: 0 } }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, transform: `translate(${shake.x}px, ${shake.y}px) scale(${shake.x || shake.y ? 1.03 : 1})` }}>
    <defs>
      <filter id="nd-shimmer" x="-10%" y="-30%" width="120%" height="160%">
        <feTurbulence type="fractalNoise" baseFrequency="0.0025 0.05" numOctaves={1} seed={Math.floor(f / 2) % 40} />
        <feDisplacementMap in="SourceGraphic" scale={8} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="nd-blur-s" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation={3} />
      </filter>
      <filter id="nd-blur-m" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation={7} />
      </filter>
      <filter id="nd-blur-l" x="-15%" y="-15%" width="130%" height="130%">
        <feGaussianBlur stdDeviation={14} />
      </filter>
      <linearGradient id="nd-env" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stopColor="#FFF6E2" />
        <stop offset="0.6" stopColor={N.env} />
        <stop offset="1" stopColor={N.envShade} />
      </linearGradient>
      <linearGradient id="nd-elder" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stopColor="#F4EAD8" />
        <stop offset="0.6" stopColor={N.elder} />
        <stop offset="1" stopColor={N.elderShade} />
      </linearGradient>
      <linearGradient id="nd-cat" x1="0" y1="0" x2="0.2" y2="1">
        <stop offset="0" stopColor={N.catLight} />
        <stop offset="0.45" stopColor={N.cat} />
        <stop offset="1" stopColor="#1C2028" />
      </linearGradient>
      <radialGradient id="nd-iris-red" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFB09A" />
        <stop offset="0.35" stopColor={N.red} />
        <stop offset="1" stopColor="#3A0A0A" />
      </radialGradient>
      <radialGradient id="nd-iris-green" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#C8FFD9" />
        <stop offset="0.35" stopColor={N.greenLit} />
        <stop offset="1" stopColor="#06301A" />
      </radialGradient>
      <linearGradient id="nd-metal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#C9D0D8" />
        <stop offset="0.5" stopColor="#59616C" />
        <stop offset="1" stopColor="#23272E" />
      </linearGradient>
    </defs>
    {children}
  </svg>
);

export type SkyTone = { dusk?: number; night?: number };

export const skyColors = ({ dusk = 0, night = 0 }: SkyTone) => {
  const top = mix(mix(N.skyTop, "#1E1330", dusk), "#070A1C", night);
  const mid = mix(mix(N.skyMid, "#8A2E3E", dusk), "#18203E", night);
  const low = mix(mix(N.skyLow, "#E0663A", dusk), "#2E3558", night);
  const hor = mix(mix(N.skyHorizon, "#FFB36A", dusk), "#4A4A6A", night);
  return { top, mid, low, hor };
};

export const Sky: React.FC<{ horizon: number; sun: { x: number; y: number; r: number }; tone?: SkyTone; id?: string; sunUp?: number }> = ({ horizon, sun, tone = {}, id = "sky", sunUp = 1 }) => {
  const c = skyColors(tone);
  const night = tone.night ?? 0;
  return (
    <g>
      <defs>
        <linearGradient id={`nd-${id}`} gradientUnits="userSpaceOnUse" x1="0" y1={horizon - 1300} x2="0" y2={horizon + 40}>
          <stop offset="0" stopColor={c.top} />
          <stop offset="0.45" stopColor={c.mid} />
          <stop offset="0.8" stopColor={c.low} />
          <stop offset="1" stopColor={c.hor} />
        </linearGradient>
        <radialGradient id={`nd-${id}-glow`} gradientUnits="userSpaceOnUse" cx={sun.x} cy={sun.y} r={sun.r * 4.2}>
          <stop offset="0" stopColor="#FFE7AE" stopOpacity={0.85 * sunUp * (1 - night)} />
          <stop offset="0.3" stopColor={N.glow} stopOpacity={0.45 * sunUp * (1 - night)} />
          <stop offset="1" stopColor={N.glow} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-1400} y={horizon - 2600} width={3900} height={2600 + 500} fill={`url(#nd-${id})`} />
      <rect x={-1400} y={horizon - 2600} width={3900} height={2600 + 500} fill={`url(#nd-${id}-glow)`} />
      <g opacity={sunUp * (1 - night)}>
        <circle cx={sun.x} cy={sun.y} r={sun.r * 1.18} fill="#FFE2A0" opacity={0.35} />
        <circle cx={sun.x} cy={sun.y} r={sun.r} fill={N.sun} />
        {[0.38, 0.56, 0.7, 0.82].map((k, i) => (
          <rect key={i} x={sun.x - sun.r * 1.6} y={sun.y + sun.r * k} width={sun.r * 3.2} height={sun.r * (0.05 + i * 0.012)} fill={c.low} opacity={0.32 + i * 0.08} />
        ))}
      </g>
      <g opacity={night}>
        {Array.from({ length: 60 }, (_, i) => (
          <circle key={i} cx={-200 + random(`st${i}`) * 1500} cy={horizon - 1100 + random(`sy${i}`) * 900} r={1.5 + random(`sr${i}`) * 2.5} fill="#FFFFFF" opacity={0.6} />
        ))}
      </g>
    </g>
  );
};

const ridge = (seed: string, y: number, amp: number, x0: number, x1: number, step: number, bottom: number) => {
  let d = `M ${x0} ${bottom} L ${x0} ${y}`;
  let prev = y;
  for (let x = x0 + step; x <= x1 + step; x += step) {
    const ny = y - amp * (0.35 + 0.65 * random(`${seed}-${x}`)) * (0.6 + 0.4 * Math.sin(x * 0.004 + random(seed) * 6));
    d += ` Q ${x - step / 2} ${prev} ${x} ${ny}`;
    prev = ny;
  }
  return `${d} L ${x1 + step} ${bottom} Z`;
};

export const Hills: React.FC<{ seed: string; y: number; amp: number; color: string; x0?: number; x1?: number; step?: number; bottom?: number; opacity?: number }> = ({ seed, y, amp, color, x0 = -1200, x1 = 2300, step = 140, bottom = 2600, opacity = 1 }) => (
  <path d={ridge(seed, y, amp, x0, x1, step, bottom)} fill={color} opacity={opacity} />
);

export const Ground: React.FC<{ y: number; top: string; bottom: string; id: string; streaks?: string }> = ({ y, top, bottom, id, streaks }) => (
  <g>
    <defs>
      <linearGradient id={`nd-g-${id}`} gradientUnits="userSpaceOnUse" x1="0" y1={y} x2="0" y2={y + 1400}>
        <stop offset="0" stopColor={top} />
        <stop offset="1" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect x={-1400} y={y} width={3900} height={2600} fill={`url(#nd-g-${id})`} />
    {streaks
      ? Array.from({ length: 26 }, (_, i) => {
          const k = random(`${id}-k${i}`);
          const yy = y + Math.pow(k, 1.6) * 1300 + 10;
          return <ellipse key={i} cx={-300 + random(`${id}-x${i}`) * 1700} cy={yy} rx={120 + 400 * k} ry={4 + 14 * k} fill={streaks} opacity={0.18 + 0.12 * random(`${id}-o${i}`)} />;
        })
      : null}
  </g>
);

export const Acacia: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = N.tree }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
    <path d="M -9 0 C -8 -70 -24 -130 -58 -188 L -46 -196 C -20 -156 -2 -118 3 -88 C 12 -128 40 -168 84 -202 L 94 -192 C 52 -152 24 -100 13 0 Z" />
    <ellipse cx={-70} cy={-206} rx={118} ry={24} />
    <ellipse cx={46} cy={-216} rx={150} ry={28} />
    <ellipse cx={-8} cy={-236} rx={124} ry={26} />
    <ellipse cx={120} cy={-202} rx={78} ry={18} />
    <ellipse cx={-150} cy={-196} rx={66} ry={16} />
  </g>
);

type Blade = { x: number; y: number; h: number; w: number; lean: number; c: string; ph: number; rim: boolean };

const bladeCache = new Map<string, Blade[]>();

const bladesFor = (seed: string, n: number, x0: number, x1: number, y0: number, y1: number, h: [number, number], w: [number, number], colors: string[], lean: number) => {
  const key = `${seed}|${n}|${x0}|${x1}|${y0}|${y1}|${h.join()}|${w.join()}|${colors.join()}|${lean}`;
  const hit = bladeCache.get(key);
  if (hit) return hit;
  const list: Blade[] = Array.from({ length: n }, (_, i) => {
    const ky = random(`${seed}y${i}`);
    const y = y0 + ky * (y1 - y0);
    const depth = 0.55 + 0.45 * ky;
    return {
      x: x0 + random(`${seed}x${i}`) * (x1 - x0),
      y,
      h: (h[0] + random(`${seed}h${i}`) * (h[1] - h[0])) * depth,
      w: (w[0] + random(`${seed}w${i}`) * (w[1] - w[0])) * depth,
      lean: (random(`${seed}l${i}`) - 0.5) * 2 * lean,
      c: colors[Math.floor(random(`${seed}c${i}`) * colors.length)] ?? colors[0]!,
      ph: random(`${seed}p${i}`) * 6.28,
      rim: random(`${seed}r${i}`) > 0.55,
    };
  }).sort((a, b) => a.y - b.y);
  bladeCache.set(key, list);
  return list;
};

export const Grass: React.FC<{
  f: number;
  seed: string;
  n: number;
  y0: number;
  y1: number;
  h: [number, number];
  colors: string[];
  x0?: number;
  x1?: number;
  w?: [number, number];
  lean?: number;
  sway?: number;
  rim?: string;
  rimOpacity?: number;
  part?: (x: number) => number;
  tall?: (x: number) => number;
}> = ({ f, seed, n, y0, y1, h, colors, x0 = -200, x1 = 1280, w = [8, 18], lean = 30, sway = 10, rim, rimOpacity = 0.55, part, tall }) => {
  const list = bladesFor(seed, n, x0, x1, y0, y1, h, w, colors, lean);
  return (
    <g>
      {list.map((b, i) => {
        const push = part ? part(b.x) : 0;
        const sw = Math.sin(f * 0.045 + b.ph + b.x * 0.004) * sway * (b.h / 200) + push;
        const bh = b.h * (tall ? tall(b.x) : 1);
        const tx = b.x + b.lean + sw;
        const ty = b.y - bh;
        const d = `M ${b.x - b.w / 2} ${b.y} Q ${b.x - b.w * 0.15 + (b.lean + sw) * 0.35} ${b.y - bh * 0.55} ${tx} ${ty} Q ${b.x + b.w * 0.35 + (b.lean + sw) * 0.45} ${b.y - bh * 0.5} ${b.x + b.w / 2} ${b.y} Z`;
        return (
          <g key={i}>
            <path d={d} fill={b.c} />
            {rim && b.rim ? <path d={`M ${b.x - b.w / 2} ${b.y} Q ${b.x - b.w * 0.15 + (b.lean + sw) * 0.35} ${b.y - bh * 0.55} ${tx} ${ty}`} stroke={rim} strokeWidth={Math.max(1.5, b.w * 0.18)} fill="none" opacity={rimOpacity} /> : null}
          </g>
        );
      })}
    </g>
  );
};

export const Shadow: React.FC<{ x: number; y: number; w: number; o?: number }> = ({ x, y, w, o = 0.32 }) => <ellipse cx={x + w * 0.16} cy={y + 2} rx={w / 2} ry={w * 0.075} fill="#2A140A" opacity={o} />;

export type GrazerMode = "walk" | "run" | "stand" | "rest" | "prance";

const legPath = (hx: number, hy: number, a1: number, a2: number, l1: number, l2: number) => {
  const kx = hx + l1 * Math.sin(a1);
  const ky = hy + l1 * Math.cos(a1);
  const fx = kx + l2 * Math.sin(a1 + a2);
  const fy = ky + l2 * Math.cos(a1 + a2);
  return { d: `M ${hx} ${hy} L ${kx} ${ky} L ${fx} ${fy}`, fx, fy, a: a1 + a2 };
};

const Hoof: React.FC<{ x: number; y: number; a: number; color: string }> = ({ x, y, a, color }) => (
  <ellipse cx={x + Math.sin(a) * 4} cy={y + 3} rx={9} ry={6} fill={color} transform={`rotate(${(-a * 180) / Math.PI} ${x} ${y})`} />
);

export type Pack = { count: number; invoice?: boolean; tint?: string };

const PackStack: React.FC<{ pack: Pack; mono?: string }> = ({ pack, mono }) => {
  const items = Array.from({ length: pack.count }, (_, i) => i);
  return (
    <g>
      {items.map((i) => {
        const inv = pack.invoice && i === Math.floor(pack.count / 2);
        const fill = mono ?? (inv ? N.gold : i % 2 ? "#FFFDF6" : "#F1E4CB");
        const r = (random(`pk${i}`) - 0.5) * 10;
        return (
          <g key={i} transform={`translate(${-6 + (random(`pkx${i}`) - 0.5) * 16} ${-282 - i * 21}) rotate(${r})`}>
            <rect x={-74} y={-20} width={148} height={40} rx={5} fill={fill} stroke={mono ? "none" : "rgba(80,50,20,0.35)"} strokeWidth={2} />
            {mono ? null : <path d="M -74 -20 L 0 6 L 74 -20" stroke={inv ? "#B9831F" : N.envLine} strokeWidth={3} fill="none" />}
          </g>
        );
      })}
      {pack.count > 0 ? <path d={`M -40 -150 L -40 ${-276 - pack.count * 21} M 36 -150 L 36 ${-276 - pack.count * 21}`} stroke={mono ?? "#7B4A24"} strokeWidth={7} opacity={0.9} /> : null}
    </g>
  );
};

const GrazerBody: React.FC<{ phase: number; mode: GrazerMode; elder: boolean; head: number; mono?: string; seal?: string; pack?: Pack; blink: number }> = ({ phase, mode, elder, head, mono, seal, pack, blink }) => {
  const bodyFill = mono ?? (elder ? "url(#nd-elder)" : "url(#nd-env)");
  const line = mono ?? N.envLine;
  const legC = mono ?? N.leg;
  const legFar = mono ?? mix(N.leg, "#2A1A10", 0.4);
  const hoofC = mono ?? N.hoof;
  const rest = mode === "rest";
  const amp = mode === "run" ? 0.95 : mode === "walk" ? 0.3 : mode === "prance" ? 0.55 : 0.03;
  const bend = mode === "run" ? 1.2 : mode === "walk" ? 0.6 : mode === "prance" ? 1.4 : 0.05;
  const bob = rest ? 0 : mode === "run" ? -22 * Math.abs(Math.sin(phase)) : mode === "prance" ? -60 * Math.max(0, Math.sin(phase)) : mode === "walk" ? -5 * Math.abs(Math.sin(phase * 2)) : -2 * Math.sin(phase * 0.5);
  const pitch = mode === "run" ? 6 * Math.sin(phase) : mode === "prance" ? -8 * Math.max(0, Math.sin(phase)) : 0;
  const lower = rest ? 112 : 0;
  const offs = mode === "walk" ? [0, Math.PI, Math.PI / 2, (3 * Math.PI) / 2] : [0, 0.6, Math.PI, Math.PI + 0.6];
  const front = (o: number) => {
    const s = Math.sin(phase + o);
    const lift = Math.max(0, Math.sin(phase + o + Math.PI / 2));
    return legPath(0, 0, amp * s + (mode === "prance" ? 0.5 * lift : 0), -bend * lift, 64, 72);
  };
  const back = (o: number) => {
    const s = Math.sin(phase + o);
    const lift = Math.max(0, Math.sin(phase + o + Math.PI / 2));
    return legPath(0, 0, 0.22 + amp * s, -0.42 - bend * 0.7 * lift, 60, 76);
  };
  const legs = (far: boolean) => {
    const fl = front(offs[far ? 1 : 0]!);
    const bl = back(offs[far ? 3 : 2]!);
    const c = far ? legFar : legC;
    return (
      <g>
        <g transform={`translate(${far ? 92 : 76} -142)`}>
          <path d={fl.d} stroke={c} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Hoof x={fl.fx} y={fl.fy} a={fl.a} color={hoofC} />
        </g>
        <g transform={`translate(${far ? -70 : -88} -142)`}>
          <path d={bl.d} stroke={c} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Hoof x={bl.fx} y={bl.fy} a={bl.a} color={hoofC} />
        </g>
      </g>
    );
  };
  const folded = (
    <g stroke={legC} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d="M 80 -40 L 136 -10 L 70 -6" />
      <path d="M -86 -40 L -30 -10 L -118 -6" />
    </g>
  );
  const hx = lerp(170, 205, head);
  const hy = lerp(-334, -150, head) + lower;
  const tilt = lerp(0, 52, head);
  const swish = Math.sin(phase * 0.7) * 10;
  return (
    <g transform={`translate(0 ${bob}) rotate(${pitch} 0 -200)`}>
      {rest ? null : legs(true)}
      <path d={`M -116 ${-246 + lower} C -138 ${-232 + lower} ${-150 + swish} ${-206 + lower} ${-148 + swish} ${-184 + lower}`} stroke={mono ?? N.leg} strokeWidth={8} fill="none" strokeLinecap="round" />
      <ellipse cx={-148 + swish} cy={-178 + lower} rx={9} ry={15} fill={mono ?? N.horn} />
      <path d={`M 92 ${-252 + lower} Q ${hx - 40} ${(hy + -252 + lower) / 2 - 10} ${hx - 14} ${hy + 6}`} stroke={mono ?? (elder ? N.elderShade : N.envShade)} strokeWidth={40} strokeLinecap="round" fill="none" />
      <g transform={`translate(0 ${lower})`}>
        <rect x={-122} y={-272} width={244} height={134} rx={18} fill={bodyFill} />
        {mono ? null : (
          <g>
            <path d="M -122 -138 L -34 -206 M 122 -138 L 34 -206" stroke={line} strokeWidth={3} opacity={0.5} fill="none" />
            <path d="M -116 -268 L 0 -196 L 116 -268" stroke={line} strokeWidth={5} fill="none" strokeLinejoin="round" />
            <path d="M -112 -266 L 110 -266" stroke={N.rim} strokeWidth={4} opacity={0.8} strokeLinecap="round" />
            {seal ? <circle cx={0} cy={-198} r={17} fill={seal} stroke="rgba(0,0,0,0.18)" strokeWidth={3} /> : null}
          </g>
        )}
        {pack ? <PackStack pack={pack} mono={mono} /> : null}
      </g>
      {rest ? folded : legs(false)}
      <g transform={`translate(${hx} ${hy}) rotate(${tilt})`}>
        {elder ? (
          <g stroke={mono ?? N.horn} strokeWidth={10} fill="none" strokeLinecap="round">
            <path d="M -4 -24 C -4 -84 -40 -124 -86 -122" />
            <path d="M 8 -26 C 10 -80 -18 -118 -60 -126" opacity={0.85} />
          </g>
        ) : (
          <g stroke={mono ?? N.horn} strokeWidth={9} fill="none" strokeLinecap="round">
            <path d="M -6 -24 C -8 -46 -16 -58 -28 -64" />
            <path d="M 6 -26 C 6 -46 0 -58 -10 -66" opacity={0.85} />
          </g>
        )}
        <path d="M -18 -18 C -34 -46 -56 -50 -66 -42 C -54 -30 -38 -18 -24 -8 Z" fill={mono ?? (elder ? N.elderShade : N.envShade)} />
        <path d="M -32 -18 C -12 -36 30 -32 52 -8 C 60 2 54 15 40 17 C 20 22 -20 22 -36 8 C -44 0 -42 -10 -32 -18 Z" fill={mono ?? (elder ? N.elder : N.env)} />
        {mono ? null : (
          <g>
            <path d="M -28 -16 C -10 -30 24 -28 44 -10" stroke={N.rim} strokeWidth={4} fill="none" opacity={0.8} strokeLinecap="round" />
            <ellipse cx={14} cy={-6} rx={6.5} ry={6.5 * (1 - blink * 0.9)} fill={N.ink} />
            <circle cx={12} cy={-8} r={2} fill="#FFFFFF" opacity={1 - blink} />
            <circle cx={46} cy={6} r={3} fill={N.ink} opacity={0.6} />
          </g>
        )}
      </g>
    </g>
  );
};

export const Grazer: React.FC<{
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  phase?: number;
  mode?: GrazerMode;
  elder?: boolean;
  head?: number;
  rot?: number;
  shade?: number;
  seal?: string;
  pack?: Pack;
  blink?: number;
  shadow?: boolean;
}> = ({ x, y, s = 1, flip = false, phase = 0, mode = "stand", elder = false, head = 0, rot = 0, shade = 0, seal, pack, blink = 0, shadow = true }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {shadow && shade < 0.9 ? <Shadow x={0} y={0} w={mode === "rest" ? 360 : 300} o={0.3 * (1 - shade)} /> : null}
    <g transform={`rotate(${rot} 0 -200)`}>
    {shade < 1 ? <GrazerBody phase={phase} mode={mode} elder={elder} head={head} seal={seal} pack={pack} blink={blink} /> : null}
    {shade > 0 ? (
      <g opacity={shade}>
        <GrazerBody phase={phase} mode={mode} elder={elder} head={head} mono={N.silhouette} pack={pack} blink={0} />
      </g>
    ) : null}
    </g>
  </g>
);

export type CatPose = {
  hx: number;
  hy: number;
  sx: number;
  sy: number;
  hdx: number;
  hdy: number;
  tilt: number;
  fn: [number, number];
  ff: [number, number];
  bn: [number, number];
  bf: [number, number];
  tail: [number, number, number, number];
  eye: number;
};

export const CAT: Record<"stand" | "stalk" | "crouch" | "leap" | "pounce" | "rest", CatPose> = {
  stand: { hx: -180, hy: -215, sx: 150, sy: -215, hdx: 96, hdy: -40, tilt: 0, fn: [0.05, -0.05], ff: [-0.1, 0.05], bn: [0.45, -1.0], bf: [0.35, -0.9], tail: [-140, 40, -240, -60], eye: 1 },
  stalk: { hx: -180, hy: -205, sx: 150, sy: -175, hdx: 112, hdy: -6, tilt: 6, fn: [0.15, -0.2], ff: [-0.2, 0.1], bn: [0.5, -1.05], bf: [0.35, -0.95], tail: [-160, 60, -300, 40], eye: 1 },
  crouch: { hx: -170, hy: -160, sx: 140, sy: -140, hdx: 116, hdy: -4, tilt: 4, fn: [-1.0, 1.6], ff: [-0.8, 1.4], bn: [1.25, -2.2], bf: [1.15, -2.1], tail: [-150, 20, -290, -10], eye: 1 },
  leap: { hx: -180, hy: -340, sx: 160, sy: -372, hdx: 118, hdy: -10, tilt: -6, fn: [1.65, 0.15], ff: [1.4, 0.4], bn: [-1.35, -0.35], bf: [-1.15, -0.55], tail: [-150, -20, -320, 30], eye: 1 },
  pounce: { hx: -170, hy: -400, sx: 150, sy: -270, hdx: 118, hdy: 20, tilt: 22, fn: [0.6, 0.3], ff: [0.9, 0.15], bn: [-1.3, -0.5], bf: [-1.1, -0.6], tail: [-230, 60, -250, -190], eye: 1 },
  rest: { hx: -180, hy: -90, sx: 140, sy: -98, hdx: 138, hdy: -10, tilt: 4, fn: [1.55, 0.05], ff: [1.45, 0.1], bn: [1.4, -2.7], bf: [1.3, -2.6], tail: [-120, 60, -300, 70], eye: 0 },
};

export const mixCat = (a: CatPose, b: CatPose, t: number): CatPose => {
  const m = (x: number, y: number) => lerp(x, y, t);
  const m2 = (x: [number, number], y: [number, number]): [number, number] => [m(x[0], y[0]), m(x[1], y[1])];
  return {
    hx: m(a.hx, b.hx),
    hy: m(a.hy, b.hy),
    sx: m(a.sx, b.sx),
    sy: m(a.sy, b.sy),
    hdx: m(a.hdx, b.hdx),
    hdy: m(a.hdy, b.hdy),
    tilt: m(a.tilt, b.tilt),
    fn: m2(a.fn, b.fn),
    ff: m2(a.ff, b.ff),
    bn: m2(a.bn, b.bn),
    bf: m2(a.bf, b.bf),
    tail: [m(a.tail[0], b.tail[0]), m(a.tail[1], b.tail[1]), m(a.tail[2], b.tail[2]), m(a.tail[3], b.tail[3])],
    eye: m(a.eye, b.eye),
  };
};

export const stalkCycle = (p: CatPose, phase: number, amt = 1): CatPose => {
  const s = (o: number) => Math.sin(phase + o) * amt;
  const lift = (o: number) => Math.max(0, Math.sin(phase + o + Math.PI / 2)) * amt;
  return {
    ...p,
    sy: p.sy - 4 * Math.abs(Math.sin(phase)) * amt,
    hy: p.hy - 3 * Math.abs(Math.sin(phase + 1)) * amt,
    fn: [p.fn[0] + 0.32 * s(0), p.fn[1] - 0.7 * lift(0)],
    ff: [p.ff[0] + 0.32 * s(Math.PI), p.ff[1] - 0.7 * lift(Math.PI)],
    bn: [p.bn[0] + 0.3 * s(Math.PI / 2), p.bn[1] - 0.4 * lift(Math.PI / 2)],
    bf: [p.bf[0] + 0.3 * s((3 * Math.PI) / 2), p.bf[1] - 0.4 * lift((3 * Math.PI) / 2)],
  };
};

export const LensEye: React.FC<{ x: number; y: number; r: number; glow?: number; focus?: number; open?: number; calm?: boolean }> = ({ x, y, r, glow = 1, focus = 0.5, open = 1, calm = false }) => {
  if (open <= 0.05)
    return <path d={`M ${x - r * 0.9} ${y} Q ${x} ${y + r * 0.45} ${x + r * 0.9} ${y}`} stroke={N.lens} strokeWidth={r * 0.22} fill="none" strokeLinecap="round" />;
  const ap = r * (0.2 + 0.32 * (1 - focus));
  const hexPts = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 + focus * 0.9;
    return `${x + Math.cos(a) * ap},${y + Math.sin(a) * ap}`;
  }).join(" ");
  return (
    <g transform={`translate(${x} ${y}) scale(1 ${open}) translate(${-x} ${-y})`}>
      <circle cx={x} cy={y} r={r * 1.5} fill={calm ? N.greenLit : N.red} opacity={0.16 * glow} />
      <circle cx={x} cy={y} r={r} fill={N.lens} />
      <circle cx={x} cy={y} r={r * 0.88} fill="none" stroke="url(#nd-metal)" strokeWidth={r * 0.1} />
      <circle cx={x} cy={y} r={r * 0.7} fill={calm ? "url(#nd-iris-green)" : "url(#nd-iris-red)"} opacity={0.35 + 0.65 * glow} />
      <circle cx={x} cy={y} r={r * 0.7} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={r * 0.03} />
      <polygon points={hexPts} fill="#07080A" />
      <circle cx={x - r * 0.32} cy={y - r * 0.34} r={r * 0.16} fill="#FFFFFF" opacity={0.9} />
      <circle cx={x + r * 0.28} cy={y + r * 0.3} r={r * 0.07} fill="#FFFFFF" opacity={0.6} />
    </g>
  );
};

const catLeg = (x: number, y: number, a: [number, number], l1: number, l2: number, w1: number, w2: number, color: string) => {
  const p = legPath(x, y, a[0], a[1], l1, l2);
  const kx = x + l1 * Math.sin(a[0]);
  const ky = y + l1 * Math.cos(a[0]);
  return (
    <g>
      <path d={`M ${x} ${y} L ${kx} ${ky}`} stroke={color} strokeWidth={w1} strokeLinecap="round" />
      <path d={`M ${kx} ${ky} L ${p.fx} ${p.fy}`} stroke={color} strokeWidth={w2} strokeLinecap="round" />
      <ellipse cx={p.fx + Math.sin(p.a + 1.2) * 10} cy={p.fy + 4} rx={w2 * 0.85} ry={w2 * 0.5} fill={color} transform={`rotate(${(-p.a * 180) / Math.PI + 90} ${p.fx} ${p.fy})`} />
    </g>
  );
};

export const Filter: React.FC<{ x: number; y: number; s?: number; pose: CatPose; flip?: boolean; glow?: number; focus?: number; calm?: boolean; shadow?: boolean; f?: number; mono?: string }> = ({ x, y, s = 1, pose, flip = false, glow = 1, focus = 0.5, calm = false, shadow = true, f = 0, mono }) => {
  const H = { x: pose.hx, y: pose.hy };
  const S = { x: pose.sx, y: pose.sy };
  const dx = S.x - H.x;
  const dy = S.y - H.y;
  const len = Math.hypot(dx, dy);
  const d = { x: dx / len, y: dy / len };
  const u = { x: d.y, y: -d.x };
  const M = { x: (H.x + S.x) / 2, y: (H.y + S.y) / 2 };
  const at = (p: { x: number; y: number }, k: number, j = 0) => `${p.x + u.x * k + d.x * j} ${p.y + u.y * k + d.y * j}`;
  const body = `M ${at(H, 74)} Q ${at(M, 88)} ${at(S, 74)} Q ${at(S, 14, 112)} ${at(S, -92)} Q ${at(M, -50)} ${at(H, -72)} Q ${at(H, 0, -112)} ${at(H, 74)} Z`;
  const fill = mono ?? "url(#nd-cat)";
  const far = mono ?? "#1B1F27";
  const near = mono ?? N.cat;
  const Hd = { x: S.x + pose.hdx, y: S.y + pose.hdy };
  const tw = Math.sin(f * 0.12) * 18;
  const tail = `M ${at(H, 26, -70)} C ${H.x + pose.tail[0]} ${H.y + pose.tail[1]} ${H.x + pose.tail[2] + 40} ${H.y + pose.tail[3] + 10 + tw} ${H.x + pose.tail[2]} ${H.y + pose.tail[3] + tw}`;
  const bodyBottom = Math.max(H.y + 60, S.y + 80);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {shadow ? <ellipse cx={(H.x + S.x) / 2 + 70} cy={4} rx={340 * (1 - Math.min(0.5, -bodyBottom / 900))} ry={30} fill="#1E0E06" opacity={0.32 * (1 - Math.min(0.8, Math.max(0, -bodyBottom - 60) / 300))} /> : null}
      {catLeg(S.x + 20, S.y + 34, pose.ff, 84, 84, 42, 30, far)}
      {catLeg(H.x + 26, H.y + 18, pose.bf, 100, 108, 60, 32, far)}
      <path d={tail} stroke={near} strokeWidth={26} fill="none" strokeLinecap="round" />
      <path d={`M ${H.x + pose.tail[2] + 4} ${H.y + pose.tail[3] + tw} l -26 6`} stroke={mono ?? N.catSpot} strokeWidth={24} strokeLinecap="round" />
      <path d={body} fill={fill} />
      <ellipse cx={H.x} cy={H.y + 4} rx={104} ry={90} fill={fill} transform={`rotate(${(Math.atan2(d.y, d.x) * 180) / Math.PI} ${H.x} ${H.y})`} />
      {mono ? null : (
        <g>
          <path d={`M ${at(H, 74)} Q ${at(M, 88)} ${at(S, 74)}`} stroke={N.catLight} strokeWidth={8} fill="none" opacity={0.9} strokeLinecap="round" />
          <path d={`M ${at(H, 76, -10)} Q ${at(M, 91)} ${at(S, 76)}`} stroke="#FFD9A0" strokeWidth={3} fill="none" opacity={0.55} strokeLinecap="round" />
          {[0.15, 0.3, 0.45, 0.6, 0.75, 0.24, 0.52, 0.68].map((k, i) => {
            const px = H.x + dx * k + u.x * (i > 4 ? 6 : 30);
            const py = H.y + dy * k + u.y * (i > 4 ? 6 : 30);
            return <ellipse key={i} cx={px} cy={py} rx={13} ry={9} fill={N.catSpot} opacity={0.55} />;
          })}
        </g>
      )}
      {catLeg(H.x + 40, H.y + 22, pose.bn, 100, 108, 66, 36, near)}
      {catLeg(S.x + 34, S.y + 40, pose.fn, 84, 84, 46, 32, near)}
      <path d={`M ${at(S, 48)} Q ${(S.x + Hd.x) / 2} ${Hd.y - 60} ${Hd.x - 30} ${Hd.y - 30} L ${Hd.x - 10} ${Hd.y + 34} Q ${(S.x + Hd.x) / 2} ${Hd.y + 50} ${at(S, -50)} Z`} fill={mono ?? N.cat} />
      <g transform={`translate(${Hd.x} ${Hd.y}) rotate(${pose.tilt}) scale(1.3)`}>
        <path d="M -36 -38 L -26 -84 L -2 -48 Z" fill={near} />
        <path d="M -28 -46 L -24 -70 L -10 -50 Z" fill={mono ?? "#4E5866"} />
        <path d="M -56 -8 C -52 -50 8 -60 44 -36 C 62 -24 74 -2 72 14 C 68 32 40 42 10 42 C -30 42 -60 24 -56 -8 Z" fill={mono ?? "url(#nd-cat)"} />
        {mono ? null : (
          <g>
            <ellipse cx={50} cy={20} rx={26} ry={17} fill={N.catBelly} />
            <path d="M 66 6 L 76 10 L 68 18 Z" fill={N.catSpot} />
            <path d="M -46 -22 C -30 -44 10 -52 40 -36" stroke={N.catLight} strokeWidth={5} fill="none" opacity={0.9} strokeLinecap="round" />
            <path d="M 8 -36 L 38 -28" stroke={N.catSpot} strokeWidth={6} strokeLinecap="round" />
            <path d="M 52 28 L 96 22 M 52 32 L 98 36" stroke="#9AA3AE" strokeWidth={2} opacity={0.7} />
            <LensEye x={24} y={-12} r={17} glow={glow} focus={focus} open={pose.eye} calm={calm} />
          </g>
        )}
      </g>
    </g>
  );
};

export const FilterFace: React.FC<{ x: number; y: number; s?: number; glow?: number; focus?: number; open?: number; calm?: boolean }> = ({ x, y, s = 1, glow = 1, focus = 0.5, open = 1, calm = false }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -206 -116 L -240 -300 L -96 -208 Z" fill={N.cat} />
    <path d="M -196 -146 L -218 -258 L -128 -200 Z" fill="#4A5462" />
    <path d="M 206 -116 L 240 -300 L 96 -208 Z" fill={N.cat} />
    <path d="M 196 -146 L 218 -258 L 128 -200 Z" fill="#3E4754" />
    <path d="M -236 -30 C -236 -170 -118 -232 0 -232 C 118 -232 236 -170 236 -30 C 236 90 150 196 0 214 C -150 196 -236 90 -236 -30 Z" fill="url(#nd-cat)" />
    <path d="M -226 -60 C -214 -170 -110 -224 0 -226" stroke={N.catLight} strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M -222 -70 C -208 -176 -108 -228 -10 -230" stroke="#FFD9A0" strokeWidth={4} fill="none" opacity={0.6} strokeLinecap="round" />
    {[
      [-120, -170, 18],
      [-70, -196, 14],
      [0, -186, 16],
      [70, -196, 14],
      [120, -170, 18],
      [-34, -140, 11],
      [34, -140, 11],
      [-176, -60, 14],
      [176, -60, 14],
    ].map(([cx, cy, r], i) => (
      <ellipse key={i} cx={cx} cy={cy} rx={r} ry={r! * 0.7} fill={N.catSpot} opacity={0.6} />
    ))}
    <ellipse cx={0} cy={112} rx={118} ry={84} fill={N.catBelly} />
    <path d="M -34 62 L 34 62 L 0 98 Z" fill={N.catSpot} />
    <path d="M 0 98 L 0 122 M -46 140 Q 0 118 46 140" stroke={N.catSpot} strokeWidth={7} fill="none" strokeLinecap="round" />
    <path d="M -168 -92 L -40 -64 M 168 -92 L 40 -64" stroke={N.catSpot} strokeWidth={16} strokeLinecap="round" />
    {[-1, 1].map((k) => (
      <g key={k} stroke="#AAB2BC" strokeWidth={3} opacity={0.6}>
        <path d={`M ${k * 80} 120 L ${k * 230} 96`} />
        <path d={`M ${k * 82} 134 L ${k * 236} 140`} />
      </g>
    ))}
    <LensEye x={-100} y={-24} r={58} glow={glow} focus={focus} open={open} calm={calm} />
    <LensEye x={100} y={-24} r={58} glow={glow} focus={focus} open={open} calm={calm} />
  </g>
);

export const Letter: React.FC<{ x: number; y: number; s?: number; r?: number; fill?: string; flap?: string; opacity?: number }> = ({ x, y, s = 1, r = 0, fill = "#FFFDF6", flap = N.envLine, opacity = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={opacity}>
    <rect x={-34} y={-22} width={68} height={44} rx={4} fill={fill} />
    <path d="M -34 -22 L 0 4 L 34 -22" stroke={flap} strokeWidth={3} fill="none" />
    <path d="M -34 -22 L 34 -22" stroke="#FFFFFF" strokeWidth={2} opacity={0.7} />
  </g>
);

export const Kestrel: React.FC<{ x: number; y: number; s?: number; flap: number; flip?: boolean; perch?: number; card?: boolean }> = ({ x, y, s = 1, flap, flip = false, perch = 0, card = false }) => {
  const wing = perch > 0.5 ? -60 : -28 + 52 * Math.sin(flap);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M -70 6 L -132 -8 L -128 22 Z" fill="#8E4A26" />
      <path d="M -120 -4 L -128 18" stroke="#2A1810" strokeWidth={4} />
      <g transform={`rotate(${wing} -6 -8)`}>
        <path d="M -6 -8 C -30 -60 -90 -112 -150 -128 C -120 -90 -70 -40 -30 6 Z" fill="#B6612F" />
        <path d="M -150 -128 C -128 -104 -110 -86 -92 -70 L -108 -60 C -122 -80 -138 -100 -150 -128 Z" fill="#2E1C14" />
      </g>
      <ellipse cx={-10} cy={6} rx={74} ry={30} fill="#C46B35" />
      <ellipse cx={0} cy={18} rx={54} ry={18} fill="#F1D8B4" />
      {[-24, -4, 16].map((k) => (
        <circle key={k} cx={k} cy={18} r={3.5} fill="#5A3420" />
      ))}
      <circle cx={62} cy={-12} r={28} fill="#8C98A6" />
      <path d="M 60 4 C 64 -4 72 -2 74 8" stroke="#2A1E1A" strokeWidth={5} fill="none" />
      <circle cx={72} cy={-18} r={6} fill="#1A120C" />
      <circle cx={70} cy={-20} r={2} fill="#FFFFFF" />
      <path d="M 88 -14 L 104 -6 L 88 0 Z" fill="#E9B44C" />
      <g transform={`rotate(${-wing * 0.85} -6 -8)`} opacity={0.92}>
        <path d="M -6 -8 C -20 -54 -60 -92 -104 -110 C -86 -78 -54 -40 -24 0 Z" fill="#A4562A" />
      </g>
      <path d="M -6 34 L -10 52 M 14 34 L 18 52" stroke="#E9B44C" strokeWidth={5} strokeLinecap="round" />
      {card ? (
        <g transform="translate(4 70) rotate(-6)">
          <rect x={-58} y={-30} width={116} height={68} rx={8} fill={N.paper} />
          <path d="M -58 -30 L 0 6 L 58 -30" stroke={N.green} strokeWidth={4} fill="none" />
        </g>
      ) : null}
    </g>
  );
};

export const Reed: React.FC<{ x: number; y: number; h: number; f: number; color?: string; seed?: number }> = ({ x, y, h, f, color = "#4A3016", seed = 0 }) => {
  const sw = Math.sin(f * 0.04 + seed) * 8;
  return (
    <g>
      <path d={`M ${x} ${y} Q ${x + sw * 0.4} ${y - h * 0.6} ${x + sw} ${y - h}`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" />
      <ellipse cx={x + sw * 0.95} cy={y - h * 0.86} rx={10} ry={36} fill="#5C3A1A" transform={`rotate(${sw * 0.6} ${x + sw} ${y - h * 0.86})`} />
    </g>
  );
};

export const Water: React.FC<{ f: number; x: number; y: number; w: number; h: number; sunX: number; id: string; tone?: SkyTone }> = ({ f, x, y, w, h, sunX, id, tone = {} }) => {
  const c = skyColors(tone);
  return (
    <g>
      <defs>
        <linearGradient id={`nd-w-${id}`} gradientUnits="userSpaceOnUse" x1="0" y1={y} x2="0" y2={y + h}>
          <stop offset="0" stopColor={mix(c.hor, N.water, 0.25)} />
          <stop offset="0.45" stopColor={mix(c.low, N.water, 0.5)} />
          <stop offset="1" stopColor={mix(c.mid, N.waterDeep, 0.6)} />
        </linearGradient>
        <clipPath id={`nd-wc-${id}`}>
          <ellipse cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} />
        </clipPath>
      </defs>
      <ellipse cx={x + w / 2 + 14} cy={y + h / 2 + 12} rx={w / 2 + 30} ry={h / 2 + 22} fill="#6A4020" opacity={0.6} />
      <ellipse cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} fill={`url(#nd-w-${id})`} />
      <g clipPath={`url(#nd-wc-${id})`}>
        {Array.from({ length: 22 }, (_, i) => {
          const yy = y + 20 + i * (h / 22);
          const spread = 40 + i * 14;
          const off = Math.sin(f * 0.08 + i * 1.7) * 18;
          return <rect key={i} x={sunX - spread / 2 + off} y={yy} width={spread} height={4 + i * 0.3} rx={2} fill="#FFF0C0" opacity={0.75 - i * 0.025} />;
        })}
        {Array.from({ length: 10 }, (_, i) => (
          <path key={`r${i}`} d={`M ${x + 40 + random(`wr${id}${i}`) * (w - 120)} ${y + 30 + random(`wy${id}${i}`) * (h - 60)} q 30 -6 60 0`} stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={0.25 + 0.2 * Math.sin(f * 0.1 + i)} />
        ))}
      </g>
    </g>
  );
};

export const Haze: React.FC<{ x: number; y: number; strength?: number }> = ({ x, y, strength = 0.32 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", background: `radial-gradient(circle at ${x}px ${y}px, rgba(255,196,120,${strength}) 0%, rgba(255,170,90,${strength * 0.4}) 30%, rgba(255,150,80,0) 62%)` }} />
);

export const Letterbox: React.FC<{ h?: number }> = ({ h = 60 }) => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h, background: N.bar }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: h, background: N.bar }} />
  </>
);

export const LowerThird: React.FC<{ f: number; at: number; outAt: number; title: string; sub: string; x?: number; y?: number; titleSize?: number }> = ({ f, at, outAt, title, sub, x = 70, y = 300, titleSize = 84 }) => {
  if (f < at || f >= outAt) return null;
  const p = settle(f, at);
  const q = settle(f, at + 5);
  const out = tween(f, outAt - 8, outAt, EASE.in);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: 1 - out, transform: `translateX(${-out * 30}px)` }}>
      <div style={{ display: "flex", gap: 24, alignItems: "stretch", background: "rgba(22,14,10,0.9)", borderRadius: 22, padding: "22px 34px 26px 26px", boxShadow: "10px 16px 34px rgba(20,8,0,0.35)", clipPath: `inset(0 ${(1 - p) * 100}% 0 0 round 22px)` }}>
        <div style={{ width: 9, borderRadius: 5, background: N.gold, transform: `scaleY(${p})`, transformOrigin: "top" }} />
        <div>
          <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: titleSize, letterSpacing: "-0.04em", color: N.white, lineHeight: 1.02 }}>{title}</div>
          <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: titleSize * 0.74, color: N.gold, lineHeight: 1.1, marginTop: 6, opacity: q, transform: `translateY(${(1 - q) * 14}px)` }}>{sub}</div>
        </div>
      </div>
    </div>
  );
};

export const DocTag: React.FC<{ f: number; at: number; outAt?: number; text: string; x: number; y: number; tx: number; ty: number; color?: string; size?: number; part?: "line" | "box" | "both" }> = ({ f, at, outAt = 1e9, text, x, y, tx, ty, color = N.white, size = 50, part = "both" }) => {
  if (f < at || f >= outAt) return null;
  const p = snap(f, at);
  const line = tween(f, at, at + 10);
  const out = tween(f, outAt - 6, outAt, EASE.in);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: 1 - out, pointerEvents: "none" }}>
      {part === "box" ? null : <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={tx} y1={ty} x2={lerp(tx, x, line)} y2={lerp(ty, y, line)} stroke={N.white} strokeWidth={size * 0.08} />
        <circle cx={tx} cy={ty} r={size * 0.2 * Math.min(1, p)} fill={N.white} />
        <circle cx={tx} cy={ty} r={size * 0.36 * Math.min(1, p)} fill="none" stroke={N.white} strokeWidth={size * 0.06} opacity={0.6} />
      </svg>}
      {part === "line" ? null : <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -100%) scale(${Math.min(1.06, p)})`, transformOrigin: "50% 100%", background: "rgba(22,14,10,0.92)", color, borderRadius: size * 0.3, padding: `${size * 0.16}px ${size * 0.42}px ${size * 0.24}px`, fontFamily: FONT.display, fontWeight: 680, fontSize: size, letterSpacing: "-0.04em", whiteSpace: "nowrap", boxShadow: "8px 12px 24px rgba(20,8,0,0.35)" }}>
        {text}
      </div>}
    </div>
  );
};

export const SlowTag: React.FC<{ f: number; at: number; outAt: number; text?: string; x?: number; y?: number }> = ({ f, at, outAt, text = "Slow motion", x = 70, y = 300 }) => {
  if (f < at || f >= outAt) return null;
  const p = settle(f, at);
  const blink = Math.floor((f - at) / 15) % 2 === 0 ? 1 : 0.35;
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: p, display: "flex", alignItems: "center", gap: 18, background: "rgba(22,14,10,0.9)", borderRadius: 18, padding: "14px 28px 16px 22px" }}>
      <div style={{ width: 24, height: 24, borderRadius: 12, background: N.red, opacity: blink }} />
      <div style={{ fontFamily: FONT.display, fontWeight: 650, fontSize: 52, color: N.white, letterSpacing: "-0.03em" }}>{text}</div>
    </div>
  );
};

export const DayTitle: React.FC<{ f: number; days: { at: number; text: string }[]; outAt: number; x?: number; y?: number }> = ({ f, days, outAt, x = 70, y = 290 }) => {
  const cur = [...days].reverse().find((d) => f >= d.at);
  if (!cur || f >= outAt) return null;
  const p = snap(f, cur.at);
  const idx = days.indexOf(cur);
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 26, background: "rgba(22,14,10,0.9)", borderRadius: 22, padding: "16px 36px 22px 26px" }}>
      <div style={{ display: "flex", gap: 10 }}>
        {days.map((d, i) => (
          <div key={d.text} style={{ width: 26, height: 26, borderRadius: 13, background: i <= idx ? N.gold : "rgba(255,255,255,0.18)" }} />
        ))}
      </div>
      <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: 100, color: N.white, lineHeight: 1, transform: `translateY(${(1 - Math.min(1, p)) * 20}px)` }}>{cur.text}</div>
    </div>
  );
};

export type CaptionWord = { text: string; at: number };
export type CaptionLine = { from: number; to: number; words: CaptionWord[] };

export const DocCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1192 }) => {
  const line = lines.find((l) => f >= l.from && f < l.to);
  if (!line) return null;
  const p = tween(f, line.from, line.from + 5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ maxWidth: 900, textAlign: "center", background: "rgba(16,10,7,0.9)", borderRadius: 22, padding: "12px 30px 16px", fontFamily: FONT.display, fontWeight: 620, fontSize: 56, letterSpacing: "-0.025em", lineHeight: 1.16, boxShadow: "8px 12px 26px rgba(10,4,0,0.4)" }}>
        {line.words.map((w, i) => (
          <span key={i} style={{ color: f >= w.at - 1 ? N.white : "rgba(255,248,236,0.4)" }}>
            {w.text}
            {i < line.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

export const InvoiceSheet: React.FC<{ f: number; x: number; y: number; s?: number; r?: number; claw: number; stamp: number; to?: string; from?: string }> = ({ f, x, y, s = 1, r = 0, claw, stamp, to = "Priya Nair, Kestrel", from = "sam@willowrig.co" }) => {
  const st = Math.min(1.08, stamp);
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <rect x={-372} y={-472} width={760} height={960} rx={14} fill="#2A1408" opacity={0.28} />
      <rect x={-380} y={-480} width={760} height={960} rx={14} fill={N.paper} />
      <rect x={-380} y={-480} width={760} height={26} rx={10} fill={N.gold} />
      <text x={-320} y={-330} fontFamily={FONT.display} fontWeight={720} fontSize={112} letterSpacing="-4" fill={N.ink}>
        Invoice
      </text>
      <text x={-320} y={-236} fontFamily={FONT.display} fontWeight={520} fontSize={44} fill="#7A6A58">
        To
      </text>
      <text x={-240} y={-236} fontFamily={FONT.display} fontWeight={650} fontSize={46} fill={N.ink}>
        {to}
      </text>
      <text x={-320} y={-166} fontFamily={FONT.display} fontWeight={520} fontSize={44} fill="#7A6A58">
        From
      </text>
      <text x={-196} y={-166} fontFamily={FONT.display} fontWeight={650} fontSize={46} fill={N.ink}>
        {from}
      </text>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={-320} y={-80 + i * 86} width={300 + (i % 2) * 90} height={22} rx={11} fill="#D9CDB8" />
          <rect x={170} y={-80 + i * 86} width={150} height={22} rx={11} fill="#D9CDB8" />
          <line x1={-320} y1={-30 + i * 86} x2={320} y2={-30 + i * 86} stroke={N.paperLine} strokeWidth={3} />
        </g>
      ))}
      <text x={-320} y={340} fontFamily={FONT.display} fontWeight={700} fontSize={54} fill={N.ink}>
        Due Friday
      </text>
      <rect x={110} y={300} width={210} height={52} rx={26} fill={N.ink} />
      {[0, 1, 2].map((i) => {
        const k = clamp01(claw * 3 - i * 0.6);
        const x0 = -300 + i * 110;
        return <path key={i} d={`M ${x0 + 60} -110 C ${x0 + 140} 20 ${x0 + 240} 200 ${x0 + 300} 420`} stroke={N.red} strokeWidth={26 - i * 3} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} opacity={0.92} />;
      })}
      {stamp > 0 ? (
        <g transform={`translate(30 120) rotate(-12) scale(${2.2 - 1.2 * st})`} opacity={Math.min(1, stamp * 1.6)}>
          <rect x={-250} y={-100} width={500} height={200} rx={22} fill={N.red} />
          <rect x={-232} y={-82} width={464} height={164} rx={14} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.85} />
          <text x={0} y={52} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={150} letterSpacing="-6" fill="#FFFFFF">
            SPAM
          </text>
        </g>
      ) : null}
      <rect x={-380} y={-480} width={760} height={960} rx={14} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth={2} />
      <path d={`M -380 ${470 - Math.sin(f * 0.1) * 4} L 380 470`} stroke="rgba(0,0,0,0.05)" strokeWidth={2} />
    </g>
  );
};

export const ReplyCard: React.FC<{ f: number; at: number; x: number; y: number; name: string; org: string; subject: string; body: string; tickAt: number }> = ({ f, at, x, y, name, org, subject, body, tickAt }) => {
  if (f < at) return null;
  const p = settle(f, at);
  const tick = snap(f, tickAt);
  const sway = Math.sin((f - at) * 0.05) * 0.6;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 940, transform: `translateY(${(1 - p) * 140}px) scale(${0.7 + 0.3 * p}) rotate(${-1.5 + sway}deg)`, transformOrigin: "50% 100%", opacity: Math.min(1, p * 2) }}>
      <div style={{ background: N.paper, borderRadius: 30, padding: "34px 40px 38px", boxShadow: "14px 22px 46px rgba(30,12,0,0.45), 2px 3px 6px rgba(30,12,0,0.2)", borderTop: `14px solid ${N.green}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 104, height: 104, borderRadius: 52, background: "#B6612F", color: N.white, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: 46 }}>PN</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 58, color: N.ink, letterSpacing: "-0.035em", lineHeight: 1.05 }}>{name}</div>
            <div style={{ fontFamily: FONT.display, fontWeight: 520, fontSize: 42, color: "#7A6A58", letterSpacing: "-0.02em" }}>{org}</div>
          </div>
          <div style={{ transform: `scale(${Math.min(1.1, tick)})`, background: N.green, color: N.white, borderRadius: 999, padding: "10px 28px 14px", fontFamily: FONT.display, fontWeight: 700, fontSize: 42 }}>Replied</div>
        </div>
        <div style={{ fontFamily: FONT.display, fontWeight: 560, fontSize: 42, color: "#6E5E4C", marginTop: 26, letterSpacing: "-0.02em" }}>{subject}</div>
        <div style={{ fontFamily: FONT.display, fontWeight: 680, fontSize: 82, color: N.ink, marginTop: 10, letterSpacing: "-0.045em", lineHeight: 1.04 }}>{body}</div>
      </div>
    </div>
  );
};

export const FieldCard: React.FC<{ f: number; at: number; x?: number; y?: number; rows: { name: string; at: number }[]; warmAt: number; mainAt: number; title?: string }> = ({ f, at, x = 70, y = 290, rows, warmAt, mainAt, title = "Keeps the herd together" }) => {
  if (f < at) return null;
  const p = settle(f, at);
  const rowStyle: React.CSSProperties = { display: "flex", alignItems: "center", justifyContent: "space-between", height: 94, borderBottom: `2px solid ${N.paperLine}` };
  const nameStyle: React.CSSProperties = { fontFamily: FONT.display, fontWeight: 620, fontSize: 46, color: N.ink, letterSpacing: "-0.03em" };
  const pill = (text: string, color: string, k: number) => (
    <div style={{ transform: `scale(${Math.min(1.08, k)})`, background: color, color: N.white, borderRadius: 999, padding: "8px 26px 12px", fontFamily: FONT.display, fontWeight: 700, fontSize: 40 }}>{text}</div>
  );
  const warm = tween(f, warmAt, warmAt + 6, EASE.inOut);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 940, transform: `translateY(${(1 - p) * 80}px)`, opacity: Math.min(1, p * 1.6) }}>
      <div style={{ background: N.paper, borderRadius: 30, padding: "34px 42px 26px", boxShadow: "14px 22px 46px rgba(30,12,0,0.45)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 320 }} />
          <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: 52, color: "#8A6A3A" }}>field notes</div>
        </div>
        <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 66, color: N.ink, letterSpacing: "-0.045em", lineHeight: 1.05, marginTop: 18 }}>{title}</div>
        <div style={{ marginTop: 10 }}>
          {rows.map((r) => (
            <div key={r.name} style={rowStyle}>
              <div style={nameStyle}>{r.name}</div>
              {f >= r.at ? pill("Healthy", N.green, snap(f, r.at)) : <div style={{ width: 60, height: 14, borderRadius: 7, background: "#E4DACA" }} />}
            </div>
          ))}
          <div style={rowStyle}>
            <div style={nameStyle}>Warm-up</div>
            <div style={{ width: 128, height: 70, borderRadius: 35, background: mix("#CFC4B2", N.brand, warm), position: "relative" }}>
              <div style={{ position: "absolute", top: 7, left: 7 + warm * 58, width: 56, height: 56, borderRadius: 28, background: "#FFFFFF", boxShadow: "2px 3px 6px rgba(0,0,0,0.25)" }} />
            </div>
          </div>
          <div style={{ ...rowStyle, borderBottom: "none" }}>
            <div style={nameStyle}>willowrig.co</div>
            {f >= mainAt ? pill("Resting, safe", N.ink, snap(f, mainAt)) : <div style={{ width: 60, height: 14, borderRadius: 7, background: "#E4DACA" }} />}
          </div>
        </div>
      </div>
    </div>
  );
};

export const EndTitle: React.FC<{ f: number; at: number; startAt: number; urlAt: number; payAt: number; y?: number; kicker?: string }> = ({ f, at, startAt, urlAt, payAt, y = 330, kicker = "The herd" }) => {
  if (f < at) return null;
  const k = settle(f, at);
  const a = settle(f, startAt);
  const b = snap(f, urlAt);
  const c = settle(f, payAt);
  const rule = tween(f, at, at + 24);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 26, opacity: k }}>
        <div style={{ width: 150 * rule, height: 3, background: N.gold }} />
        <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: 64, color: N.gold }}>{kicker}</div>
        <div style={{ width: 150 * rule, height: 3, background: N.gold }} />
      </div>
      <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 196, letterSpacing: "-0.055em", color: N.white, lineHeight: 1, marginTop: 26, opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 50}px)`, textShadow: "6px 10px 30px rgba(20,6,0,0.45)" }}>Start free</div>
      <div style={{ marginTop: 34, transform: `scale(${Math.min(1.06, b)})`, opacity: Math.min(1, b * 2), background: N.gold, color: N.ink, borderRadius: 26, padding: "16px 44px 24px", fontFamily: FONT.display, fontWeight: 720, fontSize: 96, letterSpacing: "-0.045em", boxShadow: "10px 16px 34px rgba(20,6,0,0.4)" }}>mailinfra.co</div>
      <div style={{ marginTop: 40, opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 40}px)`, fontFamily: FONT.display, fontWeight: 660, fontSize: 104, letterSpacing: "-0.05em", color: N.white, lineHeight: 1.05, textShadow: "6px 10px 30px rgba(20,6,0,0.45)" }}>
        Pay once it <span style={{ fontFamily: FONT.serif, fontStyle: "italic", fontWeight: 400, fontSize: 116, letterSpacing: "-0.01em", color: N.white }}>works.</span>
      </div>
    </div>
  );
};

export const shakeAt = (f: number, list: { at: number; amp: number }[]) => {
  let x = 0;
  let y = 0;
  list.forEach(({ at, amp }) => {
    const k = f - at;
    if (k < 0 || k > 24) return;
    const a = amp * Math.exp(-k / 4);
    x += a * Math.sin(k * 2.3 + 0.6);
    y += a * Math.cos(k * 2.9);
  });
  return { x, y };
};
