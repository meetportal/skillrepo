import type { FC, ReactNode } from "react";
import { random, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const K = {
  skyTop: "#E27E52",
  skyMid: "#F2AE6C",
  skyLow: "#FAD39A",
  haze: "#F7CD98",
  ink: "#1E1A2E",
  night: "#1C140E",
  paper: "#FFFDF7",
  sub: "#5A606E",
  red: "#D7262B",
  main: "#2F44B4",
  redDeep: "#9C1519",
  filter: "#17131C",
  filterEdge: "#D2232D",
  green: "#1C9A4F",
  greenDeep: "#137A3C",
  try: "#F0782E",
  get: "#7A4FD0",
  email: "#0E9C8C",
  amber: "#F2A20C",
  brand: "#2870BC",
  bamboo: "#7A4C22",
  wood: "#B27843",
  woodDark: "#6E4325",
  woodLite: "#D9A468",
  skin: "#B97A50",
  skinDark: "#8E5533",
  skinLite: "#D39A6E",
  bhai: "#F1B51C",
  bhaiDark: "#B98607",
  ustaad: "#7E2B3A",
  ustaadDark: "#561B27",
  tank: "#26262C",
  tankLite: "#4C4C58",
  lime: "#F1E4C8",
  limeShade: "#D6C29C",
  limeDark: "#B9A47C",
  floor: "#C9A27A",
  floorDark: "#A88058",
  marigold: "#F59A0C",
  marigoldDeep: "#D9700A",
  leaf: "#3E8B3A",
};

export const WALLS = ["#F2B3AE", "#BFE3CF", "#F5DC8E", "#B7D2EE", "#E6C4EC", "#F6C597", "#CDE7A8"];

export type Pt = { x: number; y: number };
export type Cam = { x: number; y: number; z: number };
export type CamMove = { at: number; dur: number; cam: Partial<Cam>; ease?: (t: number) => number };

export const rig = (f: number, base: Cam, moves: CamMove[]): Cam => {
  let cur = { ...base };
  for (const m of moves) {
    if (f < m.at) break;
    const t = (m.ease ?? EASE.inOut)(Math.min(1, (f - m.at) / Math.max(1, m.dur)));
    const to = { ...cur, ...m.cam };
    cur = { x: cur.x + (to.x - cur.x) * t, y: cur.y + (to.y - cur.y) * t, z: cur.z + (to.z - cur.z) * t };
  }
  return cur;
};

export const depthCam = (cam: Cam, home: Cam, d: number): Cam => ({ x: home.x + (cam.x - home.x) * d, y: home.y + (cam.y - home.y) * d, z: home.z + (cam.z - home.z) * d });

export const shakeAt = (f: number, at: number, amp: number, len = 14): Pt => {
  if (f < at || f > at + len) return { x: 0, y: 0 };
  const t = f - at;
  const k = Math.exp(-t / (len / 3));
  return { x: Math.sin(t * 2.1) * amp * k, y: Math.cos(t * 2.7) * amp * 0.6 * k };
};

export const World: FC<{ cam: Cam; shake?: Pt; children: ReactNode }> = ({ cam, shake = { x: 0, y: 0 }, children }) => (
  <g transform={`translate(${540 + shake.x} ${960 + shake.y}) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>{children}</g>
);

let measureCtx: CanvasRenderingContext2D | null = null;
const measured = new Map<string, number>();
export const textW = (text: string, size: number, weight = 700, family = FONT.display) => {
  const key = `${text}|${size}|${weight}|${family}`;
  const hit = measured.get(key);
  if (hit !== undefined) return hit;
  if (!measureCtx && typeof document !== "undefined") measureCtx = document.createElement("canvas").getContext("2d");
  let wv = text.length * size * 0.56;
  if (measureCtx) {
    measureCtx.font = `${weight} ${size}px "${family}"`;
    wv = measureCtx.measureText(text).width;
  }
  measured.set(key, wv);
  return wv;
};

export const fitSize = (text: string, size: number, max: number, weight = 700, family = FONT.display) => Math.min(size, (size * max) / textW(text, size, weight, family));

const hex = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)] as const;
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  const m = (i: 0 | 1 | 2) => Math.round(A[i] + (B[i] - A[i]) * t);
  return `rgb(${m(0)},${m(1)},${m(2)})`;
};

export const lerpPt = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

export const KiteDefs: FC = () => (
  <defs>
    <linearGradient id="kf-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={K.skyTop} />
      <stop offset="0.55" stopColor={K.skyMid} />
      <stop offset="1" stopColor={K.skyLow} />
    </linearGradient>
    <radialGradient id="kf-sun" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#FFF8DE" stopOpacity={1} />
      <stop offset="0.14" stopColor="#FFEDB8" stopOpacity={0.95} />
      <stop offset="0.42" stopColor="#FFD892" stopOpacity={0.4} />
      <stop offset="1" stopColor="#FFD892" stopOpacity={0} />
    </radialGradient>
    <linearGradient id="kf-paper" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.34} />
      <stop offset="0.42" stopColor="#FFFFFF" stopOpacity={0.04} />
      <stop offset="1" stopColor="#2A0A00" stopOpacity={0.2} />
    </linearGradient>
    <linearGradient id="kf-tank" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#5A5A66" />
      <stop offset="0.3" stopColor="#3A3A44" />
      <stop offset="1" stopColor="#151519" />
    </linearGradient>
    <linearGradient id="kf-redtank" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#F0534A" />
      <stop offset="0.32" stopColor="#D2262A" />
      <stop offset="1" stopColor="#80100F" />
    </linearGradient>
    <linearGradient id="kf-drum" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.4} />
      <stop offset="0.3" stopColor="#FFFFFF" stopOpacity={0.05} />
      <stop offset="0.7" stopColor="#000000" stopOpacity={0.08} />
      <stop offset="1" stopColor="#000000" stopOpacity={0.42} />
    </linearGradient>
    <linearGradient id="kf-woodbar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={K.woodLite} />
      <stop offset="0.5" stopColor={K.wood} />
      <stop offset="1" stopColor={K.woodDark} />
    </linearGradient>
    <linearGradient id="kf-wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFF6E2" stopOpacity={0.5} />
      <stop offset="0.35" stopColor="#FFF6E2" stopOpacity={0} />
      <stop offset="1" stopColor="#3A1E06" stopOpacity={0.16} />
    </linearGradient>
  </defs>
);

export const Sky: FC<{ f: number; sun?: Pt }> = ({ f, sun = { x: 70, y: 150 } }) => (
  <g>
    <rect width={1080} height={1920} fill="url(#kf-sky)" />
    <circle cx={sun.x} cy={sun.y} r={560} fill="url(#kf-sun)" />
    {[0, 1, 2, 3, 4].map((i) => {
      const y = 240 + i * 330 + random(`cl${i}`) * 80;
      const x = ((random(`cx${i}`) * 1400 + f * (0.25 + i * 0.06)) % 1700) - 300;
      return <ellipse key={i} cx={x} cy={y} rx={300 + random(`cr${i}`) * 200} ry={16 + random(`cy${i}`) * 12} fill="#FFE6BE" opacity={0.42} />;
    })}
  </g>
);

export type KiteLook = {
  body: string;
  second?: string;
  pattern?: "plain" | "split" | "chaand" | "half" | "border" | "stripe";
  band?: string;
  label?: string;
  labelInk?: string;
  sub?: string;
  subInk?: string;
};

export type KiteState = { x: number; y: number; size: number; rot: number; flip?: number; flex?: number };

export const kiteH = (W: number) => W * 1.04;

export const kitePoint = (st: KiteState, local: Pt): Pt => {
  const fx = (st.flex ?? 1) * (st.flip === undefined ? 1 : Math.cos(st.flip * Math.PI * 2));
  const a = (st.rot * Math.PI) / 180;
  const lx = local.x * fx;
  return { x: st.x + lx * Math.cos(a) - local.y * Math.sin(a), y: st.y + lx * Math.sin(a) + local.y * Math.cos(a) };
};

export const bridle = (st: KiteState): Pt => kitePoint(st, { x: 0, y: kiteH(st.size) * 0.12 });
export const kiteTail = (st: KiteState): Pt => kitePoint(st, { x: 0, y: kiteH(st.size) * 0.62 });
export const kiteCorner = (st: KiteState, side: 1 | -1): Pt => kitePoint(st, { x: (side * st.size) / 2, y: -kiteH(st.size) * 0.06 });

export const flutter = (f: number, seed: string, amp = 1) => {
  const ph = random(seed) * 100;
  return {
    rot: (Math.sin(f / 14 + ph) * 3 + Math.sin(f / 5.9 + ph * 2) * 0.9) * amp,
    dx: Math.sin(f / 23 + ph) * 7 * amp,
    dy: Math.cos(f / 17 + ph) * 9 * amp,
    flex: 1 + Math.sin(f / 6.4 + ph) * 0.03 * amp,
  };
};

export const Patang: FC<{ id: string; st: KiteState; look: KiteLook; shadow?: boolean; children?: ReactNode }> = ({ id, st, look, shadow = true, children }) => {
  const W = st.size;
  const H = kiteH(W);
  const fx = (st.flex ?? 1) * (st.flip === undefined ? 1 : Math.cos(st.flip * Math.PI * 2));
  const back = fx < 0;
  const body = `M0 ${-H / 2} L${W / 2} ${-H * 0.06} L0 ${H / 2} L${-W / 2} ${-H * 0.06} Z`;
  const tail = `M0 ${H / 2 - H * 0.05} L${-W * 0.13} ${H / 2 + H * 0.13} L${W * 0.13} ${H / 2 + H * 0.13} Z`;
  const sec = look.second ?? look.body;
  const pattern = () => {
    switch (look.pattern) {
      case "split":
        return <rect x={0} y={-H} width={W} height={H * 2} fill={sec} />;
      case "chaand":
        return <circle cx={0} cy={-H * 0.04} r={W * 0.2} fill={sec} />;
      case "half":
        return <rect x={-W} y={-H} width={W * 2} height={H * 0.94} fill={sec} />;
      case "stripe":
        return (
          <g>
            <rect x={-W} y={-H * 0.3} width={W * 2} height={H * 0.08} fill={sec} />
            <rect x={-W} y={H * 0.2} width={W * 2} height={H * 0.08} fill={sec} />
          </g>
        );
      case "border":
        return <path d={`M0 ${-H * 0.38} L${W * 0.38} ${-H * 0.05} L0 ${H * 0.38} L${-W * 0.38} ${-H * 0.05} Z`} fill="none" stroke={sec} strokeWidth={W * 0.045} />;
      default:
        return null;
    }
  };
  const bandTop = -H * 0.1;
  const bandH = H * 0.24;
  const labelSize = look.label ? fitSize(look.label, W * 0.16, W * 0.7, 780) : 0;
  const subSize = look.sub ? fitSize(look.sub, W * 0.085, W * 0.5, 650, FONT.ui) : 0;
  return (
    <g transform={`translate(${st.x.toFixed(2)} ${st.y.toFixed(2)}) rotate(${st.rot.toFixed(2)})`}>
      {shadow ? (
        <g transform={`translate(${W * 0.035} ${W * 0.05}) scale(${fx.toFixed(4)} 1)`}>
          <path d={body} fill="rgba(70,24,0,0.16)" />
        </g>
      ) : null}
      <g transform={`scale(${fx.toFixed(4)} 1)`}>
        <path d={tail} fill={sec} stroke="rgba(40,20,10,0.4)" strokeWidth={W * 0.006} />
        <clipPath id={`kc-${id}`}>
          <path d={body} />
        </clipPath>
        <g clipPath={`url(#kc-${id})`}>
          <rect x={-W} y={-H} width={W * 2} height={H * 2} fill={look.body} />
          {pattern()}
          {look.band ? <rect x={-W} y={bandTop} width={W * 2} height={bandH} fill={look.band} /> : null}
          <rect x={-W} y={-H} width={W * 2} height={H * 2} fill="url(#kf-paper)" />
          {back ? <rect x={-W} y={-H} width={W * 2} height={H * 2} fill="rgba(40,14,0,0.18)" /> : null}
        </g>
        <path d={body} fill="none" stroke="rgba(40,20,10,0.55)" strokeWidth={W * 0.008} />
        <line x1={0} y1={-H / 2} x2={0} y2={H / 2} stroke={K.bamboo} strokeWidth={W * 0.016} strokeLinecap="round" />
        <path d={`M${-W / 2} ${-H * 0.06} Q0 ${-H * 0.46} ${W / 2} ${-H * 0.06}`} fill="none" stroke={K.bamboo} strokeWidth={W * 0.018} strokeLinecap="round" />
      </g>
      {look.label && !back ? (
        <text x={0} y={bandTop + bandH * 0.5 + labelSize * 0.36} fontFamily={FONT.display} fontWeight={780} fontSize={labelSize} letterSpacing="-0.04em" fill={look.labelInk ?? K.ink} textAnchor="middle">
          {look.label}
        </text>
      ) : null}
      {look.sub && !back ? (
        <text x={0} y={bandTop + bandH + subSize * 1.15} fontFamily={FONT.ui} fontWeight={650} fontSize={subSize} fill={look.subInk ?? "#FFFFFF"} textAnchor="middle">
          {look.sub}
        </text>
      ) : null}
      {children}
    </g>
  );
};

export const qPt = (a: Pt, c: Pt, b: Pt, t: number): Pt => ({
  x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x,
  y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y,
});

export const sagCtrl = (a: Pt, b: Pt, sag: number): Pt => ({ x: (a.x + b.x) / 2 + sag * 0.35, y: (a.y + b.y) / 2 + sag });

export const Manjha: FC<{ a: Pt; b: Pt; sag?: number; via?: Pt; color: string; width?: number; glass?: number; f?: number; glint?: number }> = ({ a, b, sag = 40, via, color, width = 4, glass = 0, f = 0, glint = -1 }) => {
  const c = via ?? sagCtrl(a, b, sag);
  const d = `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${c.x.toFixed(1)} ${c.y.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  return (
    <g>
      <path d={d} fill="none" stroke="rgba(60,20,0,0.18)" strokeWidth={width} transform="translate(5 7)" />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
      <path d={d} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={Math.max(1, width * 0.3)} transform="translate(-0.8 -0.8)" />
      {glass > 0
        ? Array.from({ length: 22 }, (_, i) => {
            const t = (i / 22 + random(`gl${i}`) * 0.03 + f * 0.0025) % 1;
            const p = qPt(a, c, b, t);
            const o = glass * (0.55 + 0.45 * Math.sin(f / 9 + i * 1.7));
            const r = width * (0.9 + random(`gr${i}`) * 0.6);
            return <path key={i} d={`M${p.x} ${p.y - r * 1.6} L${p.x + r} ${p.y} L${p.x} ${p.y + r * 1.6} L${p.x - r} ${p.y} Z`} fill="#FFFFFF" opacity={o} />;
          })
        : null}
      {glint >= 0 && glint <= 1
        ? (() => {
            const p = qPt(a, c, b, glint);
            return (
              <g opacity={Math.sin(glint * Math.PI)}>
                <circle cx={p.x} cy={p.y} r={width * 9} fill="#FFFBEA" opacity={0.35} />
                <circle cx={p.x} cy={p.y} r={width * 3.5} fill="#FFFFFF" opacity={0.9} />
                <path d={`M${p.x - width * 12} ${p.y} L${p.x + width * 12} ${p.y} M${p.x} ${p.y - width * 12} L${p.x} ${p.y + width * 12}`} stroke="#FFFFFF" strokeWidth={width * 0.8} strokeLinecap="round" />
              </g>
            );
          })()
        : null}
    </g>
  );
};

export const Envelope: FC<{ x: number; y: number; rot?: number; s?: number; tint?: string; mark?: string }> = ({ x, y, rot = 0, s = 1, tint = "#FFFFFF", mark }) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s})`}>
    <rect x={-62 + 8} y={-42 + 11} width={124} height={84} rx={7} fill="rgba(50,18,2,0.26)" />
    <rect x={-62} y={-42} width={124} height={84} rx={7} fill={tint} />
    <path d="M-62 -37 L0 9 L62 -37" fill="none" stroke="#C9BFAE" strokeWidth={5} strokeLinejoin="round" />
    <path d="M-62 42 L-17 3 M62 42 L17 3" fill="none" stroke="#E2DACB" strokeWidth={3.5} />
    {mark ? <circle cx={40} cy={-22} r={11} fill={mark} /> : null}
    <rect x={-62} y={-42} width={124} height={84} rx={7} fill="none" stroke="rgba(30,18,8,0.28)" strokeWidth={2} />
  </g>
);

export const tailChain = (anchor: Pt, n: number, gap: number, f: number, wind = 0.35, sway = 1): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => ({
    x: anchor.x + i * gap * wind + Math.sin(f / 9 - i * 0.7) * i * 5 * sway,
    y: anchor.y + i * gap * (1 - Math.abs(wind) * 0.25),
  }));

export const EnvelopeTail: FC<{ pts: Pt[]; shown: number[]; s?: number }> = ({ pts, shown, s = 1 }) => {
  if (pts.length < 2) return null;
  const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  return (
    <g>
      <path d={d} fill="none" stroke="rgba(40,20,10,0.7)" strokeWidth={3.5} strokeLinejoin="round" />
      {pts.slice(1).map((p, i) => {
        const k = shown[i] ?? 0;
        if (k <= 0) return null;
        const prev = pts[i]!;
        const ang = (Math.atan2(p.x - prev.x, p.y - prev.y) * -180) / Math.PI;
        return <Envelope key={i} x={p.x} y={p.y} rot={ang * 0.7} s={s * Math.min(1.08, k)} />;
      })}
    </g>
  );
};

const Fist: FC<{ sleeve: string; sleeveDark: string; kada?: boolean; flipX?: boolean }> = ({ sleeve, sleeveDark, kada, flipX }) => (
  <g transform={flipX ? "scale(-1 1)" : undefined}>
    <path d="M-62 40 L62 40 L150 980 L-120 980 Z" fill={sleeve} />
    <path d="M10 40 L62 40 L150 980 L60 980 Z" fill={sleeveDark} opacity={0.55} />
    <path d="M-52 30 Q-40 150 -60 260 L60 260 Q70 150 56 30 Z" fill={K.skin} />
    <path d="M14 30 Q30 150 22 260 L60 260 Q70 150 56 30 Z" fill={K.skinDark} opacity={0.4} />
    {kada ? <rect x={-62} y={200} width={128} height={26} rx={10} fill="#C9CDD4" stroke="#8C9099" strokeWidth={4} /> : null}
    <rect x={-74} y={250} width={150} height={60} rx={20} fill={sleeveDark} />
    <ellipse cx={0} cy={-6} rx={84} ry={70} fill={K.skin} />
    <path d="M-80 -30 Q-60 -70 -10 -72 Q40 -74 74 -40" fill="none" stroke={K.skinDark} strokeWidth={6} strokeLinecap="round" opacity={0.6} />
    {[-50, -16, 18, 50].map((x) => (
      <path key={x} d={`M${x} -66 Q${x + 8} -20 ${x} 22`} fill="none" stroke={K.skinDark} strokeWidth={5} strokeLinecap="round" opacity={0.55} />
    ))}
    <path d="M-84 -20 Q-110 -60 -70 -86 Q-36 -96 -18 -70" fill={K.skinLite} stroke={K.skinDark} strokeWidth={4} />
    <ellipse cx={-30} cy={-30} rx={40} ry={18} fill="#FFFFFF" opacity={0.12} />
  </g>
);

export const spoolExit = (x: number, y: number, s: number, rot: number): Pt => {
  const a = (rot * Math.PI) / 180;
  const lx = 40 * s;
  const ly = -120 * s;
  return { x: x + lx * Math.cos(a) - ly * Math.sin(a), y: y + lx * Math.sin(a) + ly * Math.cos(a) };
};

export const Spool: FC<{ x: number; y: number; s?: number; rot?: number; spin: number; blur?: number; string: string; hands?: "bhai" | "ustaad" | null; stand?: boolean }> = ({ x, y, s = 1, rot = 0, spin, blur = 0, string, hands = null, stand = false }) => {
  const rods = Array.from({ length: 8 }, (_, j) => spin + (j * Math.PI * 2) / 8);
  const winds = Array.from({ length: 20 }, (_, j) => spin * 1.0 + (j * Math.PI * 2) / 20);
  const sleeve = hands === "bhai" ? K.bhai : K.ustaad;
  const sleeveDark = hands === "bhai" ? K.bhaiDark : K.ustaadDark;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {stand ? (
        <g>
          <rect x={-220} y={120} width={440} height={40} rx={10} fill={K.woodDark} />
          <rect x={-200} y={-10} width={36} height={150} rx={8} fill="url(#kf-woodbar)" />
          <rect x={164} y={-10} width={36} height={150} rx={8} fill="url(#kf-woodbar)" />
          <rect x={-210} y={150} width={460} height={18} fill="rgba(40,16,2,0.28)" transform="translate(18 10)" />
        </g>
      ) : null}
      <g transform="translate(24 34)" opacity={0.3}>
        <rect x={-170} y={-140} width={340} height={280} rx={60} fill="#2A0E00" />
      </g>
      <rect x={-300} y={-12} width={600} height={24} rx={10} fill={K.woodDark} />
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <rect x={sd > 0 ? 232 : -332} y={-34} width={100} height={68} rx={30} fill="url(#kf-woodbar)" stroke="rgba(50,22,4,0.5)" strokeWidth={3} />
          <rect x={sd > 0 ? 250 : -314} y={-26} width={64} height={10} rx={5} fill="#FFFFFF" opacity={0.25} />
        </g>
      ))}
      <ellipse cx={-150} cy={0} rx={34} ry={150} fill={K.woodDark} />
      <rect x={-146} y={-112} width={292} height={224} rx={36} fill={string} />
      {winds.map((a, j) => {
        const c = Math.cos(a);
        if (c <= 0) return null;
        const yy = -104 * Math.sin(a);
        return <line key={j} x1={-140} y1={yy - 6} x2={140} y2={yy + 6} stroke="rgba(30,10,0,0.35)" strokeWidth={2.2} opacity={c * (1 - blur)} />;
      })}
      <rect x={-146} y={-112} width={292} height={224} rx={36} fill="url(#kf-drum)" />
      {blur > 0 ? <rect x={-150} y={-128} width={300} height={256} rx={30} fill={K.wood} opacity={blur * 0.3} /> : null}
      {rods.map((a, j) => {
        const c = Math.cos(a);
        if (c <= 0.05) return null;
        const yy = 124 * Math.sin(a);
        return <rect key={j} x={-152} y={yy - 7 - 6 * c} width={304} height={14 + 12 * c} rx={7} fill={mix(K.woodDark, K.woodLite, c)} opacity={1 - blur * 0.75} />;
      })}
      <ellipse cx={150} cy={0} rx={36} ry={152} fill={K.wood} stroke={K.woodDark} strokeWidth={6} />
      <ellipse cx={150} cy={0} rx={16} ry={26} fill={K.woodDark} />
      <ellipse cx={142} cy={-60} rx={8} ry={50} fill="#FFFFFF" opacity={0.2} />
      {hands ? (
        <g>
          <g transform="translate(-282 6) rotate(14)">
            <Fist sleeve={sleeve} sleeveDark={sleeveDark} kada={hands === "ustaad"} flipX />
          </g>
          <g transform="translate(282 6) rotate(-14)">
            <Fist sleeve={sleeve} sleeveDark={sleeveDark} />
          </g>
        </g>
      ) : null}
    </g>
  );
};

type Bldg = { x: number; w: number; top: number; color: string; tank: boolean; antenna: boolean; room: boolean; seed: string };

const buildRow = (seed: string, x0: number, x1: number, base: number, s: number, haze: number): Bldg[] => {
  const out: Bldg[] = [];
  let x = x0 - random(`${seed}o`) * 200 * s;
  let i = 0;
  while (x < x1) {
    const k = `${seed}${i}`;
    const w = (180 + random(`${k}w`) * 220) * s;
    const top = base - (random(`${k}h`) * 110 + 20) * s;
    const col = WALLS[Math.floor(random(`${k}c`) * WALLS.length)]!;
    out.push({ x, w, top, color: mix(col, K.haze, haze), tank: random(`${k}t`) > 0.35, antenna: random(`${k}a`) > 0.6, room: random(`${k}r`) > 0.7, seed: k });
    x += w + (random(`${k}g`) > 0.8 ? 30 * s : -4);
    i++;
  }
  return out;
};

export const WaterTank: FC<{ x: number; y: number; w: number; h?: number; red?: boolean; label?: string }> = ({ x, y, w, h = w * 0.9, red, label }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2 + w * 0.08} y={-h + w * 0.1} width={w} height={h} rx={w * 0.12} fill="rgba(40,14,0,0.28)" />
    <rect x={-w / 2} y={-h} width={w} height={h} rx={w * 0.1} fill={red ? "url(#kf-redtank)" : "url(#kf-tank)"} />
    {[0.25, 0.5, 0.75].map((t) => (
      <rect key={t} x={-w / 2} y={-h + h * t} width={w} height={Math.max(2, w * 0.025)} fill="rgba(0,0,0,0.28)" />
    ))}
    <ellipse cx={0} cy={-h} rx={w / 2} ry={w * 0.09} fill={red ? "#E8423E" : "#4A4A55"} />
    <ellipse cx={0} cy={-h - w * 0.03} rx={w * 0.16} ry={w * 0.045} fill={red ? "#A8191A" : "#1E1E24"} />
    {label ? (
      <text x={0} y={-h * 0.38} fontFamily={FONT.display} fontWeight={820} fontSize={fitSize(label, w * 0.34, w * 0.84, 820)} letterSpacing="-0.03em" fill="#FFFFFF" textAnchor="middle">
        {label}
      </text>
    ) : null}
  </g>
);

export const Antenna: FC<{ x: number; y: number; h: number; s?: number }> = ({ x, y, h, s = 1 }) => (
  <g transform={`translate(${x} ${y})`} stroke="#3A3440" strokeLinecap="round" fill="none">
    <line x1={0} y1={0} x2={0} y2={-h} strokeWidth={7 * s} />
    {[0.62, 0.76, 0.9].map((t, i) => (
      <line key={t} x1={-(70 - i * 14) * s} y1={-h * t} x2={(70 - i * 14) * s} y2={-h * t - 8 * s} strokeWidth={5 * s} />
    ))}
    <line x1={0} y1={-h * 0.4} x2={-60 * s} y2={0} strokeWidth={3 * s} opacity={0.7} />
  </g>
);

export const RoofScape: FC<{ x0: number; x1: number; horizon: number; bottom: number; rows?: number; seed: string; step?: number }> = ({ x0, x1, horizon, bottom, rows = 4, seed, step = 90 }) => (
  <g>
    {Array.from({ length: rows }, (_, r) => {
      const t = rows === 1 ? 1 : r / (rows - 1);
      const s = 0.42 + 0.58 * t;
      const haze = 0.62 * (1 - t) + 0.05;
      const row = buildRow(`${seed}r${r}`, x0, x1, horizon + r * step * (0.6 + t * 0.7), s, haze);
      return (
        <g key={r}>
          {row.map((b) => (
            <g key={b.seed}>
              <rect x={b.x} y={b.top} width={b.w} height={bottom - b.top} fill={b.color} />
              <rect x={b.x + b.w * 0.8} y={b.top} width={b.w * 0.2} height={bottom - b.top} fill="rgba(80,30,10,0.14)" />
              <rect x={b.x - 4 * s} y={b.top - 12 * s} width={b.w + 8 * s} height={14 * s} fill={mix(b.color, "#FFFFFF", 0.35)} />
              <rect x={b.x - 4 * s} y={b.top + 2 * s} width={b.w + 8 * s} height={6 * s} fill="rgba(60,20,0,0.18)" />
              {Array.from({ length: Math.max(1, Math.floor(b.w / (110 * s))) }, (_, k) => (
                <g key={k}>
                  <rect x={b.x + 30 * s + k * 110 * s} y={b.top + 60 * s} width={46 * s} height={62 * s} rx={4 * s} fill={mix("#3A2A3A", K.haze, haze * 0.9)} />
                  <rect x={b.x + 30 * s + k * 110 * s} y={b.top + 190 * s} width={46 * s} height={62 * s} rx={4 * s} fill={mix("#3A2A3A", K.haze, haze * 0.9)} />
                </g>
              ))}
              {b.room ? <rect x={b.x + b.w * 0.15} y={b.top - 100 * s} width={120 * s} height={100 * s} fill={mix(b.color, "#000000", 0.06)} /> : null}
              {b.room ? <rect x={b.x + b.w * 0.15 + 36 * s} y={b.top - 72 * s} width={44 * s} height={72 * s} fill={mix("#5A3A2A", K.haze, haze)} /> : null}
              {b.tank ? (
                <g opacity={1 - haze * 0.6}>
                  <WaterTank x={b.x + b.w * 0.68} y={b.top - 12 * s} w={74 * s} />
                </g>
              ) : null}
              {b.antenna ? (
                <g opacity={1 - haze * 0.5}>
                  <Antenna x={b.x + b.w * 0.3} y={b.top - 12 * s} h={150 * s} s={s} />
                </g>
              ) : null}
            </g>
          ))}
        </g>
      );
    })}
  </g>
);

export const Parapet: FC<{ x0: number; x1: number; top: number; bottom: number; garland?: boolean; color?: string }> = ({ x0, x1, top, bottom, garland = true, color = K.lime }) => {
  const span = x1 - x0;
  return (
    <g>
      <rect x={x0} y={top} width={span} height={bottom - top} fill={color} />
      <rect x={x0} y={top} width={span} height={bottom - top} fill="url(#kf-wall)" />
      {Array.from({ length: Math.ceil(span / 180) }, (_, i) => (
        <ellipse key={i} cx={x0 + i * 180 + random(`st${i}`) * 120} cy={top + 120 + random(`sy${i}`) * (bottom - top - 160)} rx={30 + random(`sr${i}`) * 60} ry={14 + random(`sq${i}`) * 26} fill={K.limeShade} opacity={0.4} />
      ))}
      <rect x={x0} y={top + 70} width={span} height={26} fill="#C2552E" opacity={0.85} />
      <rect x={x0} y={top + 104} width={span} height={8} fill="#C2552E" opacity={0.6} />
      <rect x={x0} y={bottom - 60} width={span} height={60} fill="rgba(60,90,40,0.12)" />
      <rect x={x0 - 10} y={top - 30} width={span + 20} height={38} fill="#FFF6E0" />
      <rect x={x0 - 10} y={top + 8} width={span + 20} height={16} fill="rgba(70,40,10,0.22)" />
      {garland
        ? Array.from({ length: Math.ceil(span / 240) }, (_, i) => {
            const a = x0 + i * 240;
            return (
              <g key={i}>
                {Array.from({ length: 11 }, (_, k) => {
                  const t = k / 10;
                  const gx = a + t * 240;
                  const gy = top + 26 + Math.sin(t * Math.PI) * 70;
                  return <circle key={k} cx={gx} cy={gy} r={15} fill={k % 2 ? K.marigold : K.marigoldDeep} />;
                })}
                <path d={`M${a + 240} ${top + 26} q-8 30 0 60 q8 20 -4 44`} stroke={K.leaf} strokeWidth={7} fill="none" />
              </g>
            );
          })
        : null}
    </g>
  );
};

export const Floor: FC<{ x0: number; x1: number; top: number; bottom: number }> = ({ x0, x1, top, bottom }) => (
  <g>
    <rect x={x0} y={top} width={x1 - x0} height={bottom - top} fill={K.floor} />
    {Array.from({ length: Math.ceil((bottom - top) / 90) }, (_, r) => (
      <line key={r} x1={x0} y1={top + r * 90} x2={x1} y2={top + r * 90} stroke={K.floorDark} strokeWidth={4} opacity={0.5} />
    ))}
    {Array.from({ length: Math.ceil((x1 - x0) / 160) }, (_, c) => (
      <line key={c} x1={x0 + c * 160} y1={top} x2={x0 + c * 160 - 120} y2={bottom} stroke={K.floorDark} strokeWidth={3} opacity={0.35} />
    ))}
    <rect x={x0} y={top} width={x1 - x0} height={40} fill="rgba(50,20,0,0.25)" />
  </g>
);

export const Mumty: FC<{ x: number; y: number; w: number; h: number; children?: ReactNode }> = ({ x, y, w, h, children }) => (
  <g>
    <rect x={x + 30} y={y + 40} width={w} height={h} fill="rgba(40,16,0,0.25)" />
    <rect x={x} y={y} width={w} height={h} fill="#F4D7A8" />
    <rect x={x} y={y} width={w} height={h} fill="url(#kf-wall)" />
    <rect x={x - 16} y={y - 34} width={w + 32} height={40} fill="#FFF2D6" />
    <rect x={x - 16} y={y + 6} width={w + 32} height={16} fill="rgba(70,40,10,0.22)" />
    <WaterTank x={x + w * 0.62} y={y - 34} w={240} />
    <g transform={`translate(${x + w - 250} ${y + h - 640})`}>
      <rect x={-14} y={-14} width={228} height={654} fill="#7A5A3A" />
      <rect x={0} y={0} width={200} height={640} fill="#2F7D6A" />
      <rect x={100} y={0} width={4} height={640} fill="#1E5446" />
      {[60, 330].map((yy) => (
        <g key={yy}>
          <rect x={18} y={yy} width={66} height={220} rx={6} fill="none" stroke="#1E5446" strokeWidth={6} />
          <rect x={120} y={yy} width={66} height={220} rx={6} fill="none" stroke="#1E5446" strokeWidth={6} />
        </g>
      ))}
      <circle cx={84} cy={330} r={10} fill="#D8B650" />
      <circle cx={120} cy={330} r={10} fill="#D8B650" />
      <rect x={0} y={0} width={200} height={640} fill="url(#kf-wall)" />
    </g>
    {children}
  </g>
);

export const DayChip: FC<{ x: number; y: number; text: string; p: number; sun?: number; pop?: number }> = ({ x, y, text, p, sun = 0, pop = 0 }) => {
  if (p <= 0) return null;
  const size = 56;
  const w = textW(text, size, 720) + 150;
  const s = (0.85 + 0.15 * Math.min(1, p)) * (1 + 0.08 * Math.sin(Math.min(1, pop) * Math.PI));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, p * 2)}>
      <rect x={10} y={14} width={w} height={96} rx={48} fill="rgba(60,20,0,0.3)" />
      <rect x={0} y={0} width={w} height={96} rx={48} fill={K.paper} />
      <g transform={`translate(52 48) rotate(${sun * 40})`}>
        <circle r={20} fill={K.amber} />
        {Array.from({ length: 8 }, (_, i) => (
          <line key={i} x1={0} y1={-27} x2={0} y2={-36} stroke={K.amber} strokeWidth={6} strokeLinecap="round" transform={`rotate(${i * 45})`} />
        ))}
      </g>
      <text x={98} y={67} fontFamily={FONT.display} fontWeight={720} fontSize={size} letterSpacing="-0.03em" fill={K.ink}>
        {text}
      </text>
    </g>
  );
};

export const LimitLine: FC<{ x0: number; x1: number; y: number; p: number; label: string; labelX?: number; below?: boolean }> = ({ x0, x1, y, p, label, labelX = 80, below = false }) => {
  if (p <= 0) return null;
  const w = textW(label, 46, 720) + 56;
  return (
    <g opacity={Math.min(1, p * 2)}>
      <line x1={x0} y1={y + 4} x2={x0 + (x1 - x0) * Math.min(1, p)} y2={y + 4} stroke="rgba(60,20,0,0.25)" strokeWidth={8} strokeDasharray="34 22" />
      <line x1={x0} y1={y} x2={x0 + (x1 - x0) * Math.min(1, p)} y2={y} stroke="#FFFFFF" strokeWidth={8} strokeDasharray="34 22" strokeLinecap="round" />
      <g transform={`translate(${labelX} ${below ? y + 22 : y - 96})`}>
        <rect x={8} y={10} width={w} height={74} rx={18} fill="rgba(60,20,0,0.28)" />
        <rect x={0} y={0} width={w} height={74} rx={18} fill={K.green} />
        <text x={28} y={53} fontFamily={FONT.display} fontWeight={720} fontSize={46} letterSpacing="-0.03em" fill="#FFFFFF">
          {label}
        </text>
      </g>
    </g>
  );
};

export const KiteFlag: FC<{ from: Pt; x: number; y: number; text: string; color: string; p: number; side: 1 | -1; f: number }> = ({ from, x, y, text, color, p, side, f }) => {
  if (p <= 0) return null;
  const size = fitSize(text, 48, 400, 760);
  const w = textW(text, size, 760) + 54;
  const h = 84;
  const ax = side > 0 ? x : x - w;
  const s = 0.6 + 0.4 * Math.min(1.06, p);
  const wob = Math.sin(f / 8) * 1.5;
  return (
    <g opacity={Math.min(1, p * 2.5)}>
      <path d={`M${from.x} ${from.y} Q${(from.x + x) / 2} ${(from.y + y) / 2 + 30} ${x} ${y}`} fill="none" stroke="rgba(40,20,10,0.7)" strokeWidth={3} />
      <g transform={`translate(${x} ${y}) rotate(${wob}) scale(${s}) translate(${-x} ${-y})`}>
        <rect x={ax + 8} y={y - h / 2 + 12} width={w} height={h} rx={16} fill="rgba(60,20,0,0.3)" />
        <rect x={ax} y={y - h / 2} width={w} height={h} rx={16} fill={color} />
        <rect x={ax + 6} y={y - h / 2 + 6} width={w - 12} height={h - 12} rx={12} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={3} />
        <text x={ax + w / 2} y={y + size * 0.36} fontFamily={FONT.display} fontWeight={760} fontSize={size} letterSpacing="-0.03em" fill="#FFFFFF" textAnchor="middle">
          {text}
        </text>
      </g>
    </g>
  );
};

export const CutSpark: FC<{ x: number; y: number; p: number }> = ({ x, y, p }) => {
  if (p <= 0 || p >= 1) return null;
  const e = EASE.out(p);
  return (
    <g opacity={1 - p}>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + random(`sp${i}`) * 0.4;
        const r0 = 20 + e * 40;
        const r1 = 40 + e * (110 + random(`sl${i}`) * 60);
        return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={i % 2 ? "#FFFFFF" : "#FFE08A"} strokeWidth={7 * (1 - p) + 2} strokeLinecap="round" />;
      })}
      <circle cx={x} cy={y} r={26 * (1 - p) + 6} fill="#FFFFFF" />
    </g>
  );
};

export const Bird: FC<{ x: number; y: number; s?: number; f: number; seed: string }> = ({ x, y, s = 1, f, seed }) => {
  const a = Math.sin(f / 4.5 + random(seed) * 10) * 14;
  return (
    <path
      d={`M${x - 30 * s} ${y + a * s * 0.4} Q${x - 14 * s} ${y - 10 * s - a * s * 0.3} ${x} ${y} Q${x + 14 * s} ${y - 10 * s - a * s * 0.3} ${x + 30 * s} ${y + a * s * 0.4}`}
      fill="none"
      stroke="#4A2A2A"
      strokeWidth={5 * s}
      strokeLinecap="round"
    />
  );
};

export const SafeTag: FC<{ x: number; y: number; rot?: number; p: number; text: string }> = ({ x, y, rot = -6, p, text }) => {
  if (p <= 0) return null;
  const s = 1 + (1 - Math.min(1, p)) * 0.5;
  const w = textW(text, 110) + 190;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={Math.min(1, p * 2)}>
      <rect x={-w / 2 + 14} y={-80 + 20} width={w} height={160} rx={80} fill="rgba(20,10,2,0.35)" />
      <rect x={-w / 2} y={-80} width={w} height={160} rx={80} fill={K.green} />
      <rect x={-w / 2 + 8} y={-72} width={w - 16} height={144} rx={72} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={4} />
      <g transform={`translate(${-w / 2 + 92} 0)`}>
        <path d="M0 -50 L42 -34 L42 6 Q42 38 0 56 Q-42 38 -42 6 L-42 -34 Z" fill="#FFFFFF" />
        <path d="M-18 2 L-4 16 L20 -12" fill="none" stroke={K.green} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <text x={-w / 2 + 160} y={38} fontFamily={FONT.display} fontWeight={720} fontSize={110} letterSpacing="-0.04em" fill="#FFFFFF">
        {text}
      </text>
    </g>
  );
};

export const ReplyNote: FC<{ x: number; y: number; rot?: number; p: number; name: string; initials: string; color: string; subject: string; text: string; w?: number }> = ({ x, y, rot = -3, p, name, initials, color, subject, text, w = 880 }) => {
  if (p <= 0) return null;
  const k = Math.min(1, p);
  const h = 350;
  const ts = fitSize(text, 70, w - 110, 760, FONT.ui);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot * k}) scale(${0.55 + 0.45 * p})`} opacity={Math.min(1, p * 3)}>
      <rect x={-w / 2 + 24 + (1 - k) * 20} y={-h / 2 + 34 + (1 - k) * 30} width={w} height={h} rx={26} fill="rgba(40,14,2,0.34)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill="#FFFFFF" />
      <rect x={-w / 2} y={-h / 2} width={22} height={h} rx={11} fill={K.green} />
      <circle cx={-w / 2 + 108} cy={-h / 2 + 92} r={54} fill={color} />
      <text x={-w / 2 + 108} y={-h / 2 + 110} fontFamily={FONT.display} fontWeight={700} fontSize={46} fill="#FFFFFF" textAnchor="middle">
        {initials}
      </text>
      <text x={-w / 2 + 188} y={-h / 2 + 88} fontFamily={FONT.ui} fontWeight={760} fontSize={52} fill={K.night}>
        {name}
      </text>
      <text x={-w / 2 + 188} y={-h / 2 + 138} fontFamily={FONT.ui} fontWeight={540} fontSize={40} fill={K.sub}>
        {subject}
      </text>
      <text x={-w / 2 + 58} y={-h / 2 + 274} fontFamily={FONT.ui} fontWeight={760} fontSize={ts} letterSpacing="-0.02em" fill={K.night}>
        {text}
      </text>
      <g transform={`translate(${w / 2 - 80} ${-h / 2 + 92}) scale(${Math.max(0, Math.min(1.1, (p - 0.6) * 2.5))})`}>
        <circle cx={0} cy={0} r={46} fill={K.green} />
        <path d="M-20 2 L-6 16 L21 -13" fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
};

export type PanelRow = { dom: string; color: string; p: number };

export const MailinfraCard: FC<{ x: number; y: number; rot?: number; p: number; rows: PanelRow[]; warm: number; w?: number }> = ({ x, y, rot = -2, p, rows, warm, w = 860 }) => {
  if (p <= 0) return null;
  const h = 620;
  return (
    <g transform={`translate(${x} ${y + (1 - Math.min(1, p)) * 1000}) rotate(${rot})`}>
      <rect x={-w / 2 + 24} y={-h / 2 + 32} width={w} height={h} rx={22} fill="rgba(40,14,2,0.36)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill="#FFFFFF" />
      <rect x={-w / 2} y={-h / 2} width={w} height={12} rx={6} fill={K.brand} />
      <image href={staticFile("logos/mailinfra-logo-color.svg")} x={-w / 2 + 48} y={-h / 2 + 48} width={340} height={76} />
      {rows.map((r, i) => {
        const ry = -h / 2 + 210 + i * 104;
        return (
          <g key={r.dom} opacity={Math.min(1, r.p * 2)}>
            <path d={`M${-w / 2 + 62} ${ry - 52} l16 18 l-16 18 l-16 -18 Z`} fill={r.color} />
            <text x={-w / 2 + 100} y={ry - 18} fontFamily={FONT.ui} fontWeight={640} fontSize={46} fill={K.night}>
              {r.dom}
            </text>
            <g transform={`translate(${w / 2 - 128} ${ry - 32}) scale(${Math.min(1.06, r.p)})`}>
              <rect x={-88} y={-34} width={176} height={68} rx={34} fill={K.green} />
              <text x={0} y={14} fontFamily={FONT.ui} fontWeight={720} fontSize={38} fill="#FFFFFF" textAnchor="middle">
                Healthy
              </text>
            </g>
            <line x1={-w / 2 + 48} y1={ry + 22} x2={w / 2 - 48} y2={ry + 22} stroke="#ECE7DD" strokeWidth={3} />
          </g>
        );
      })}
      <g opacity={Math.min(1, warm * 2)}>
        <text x={-w / 2 + 48} y={h / 2 - 60} fontFamily={FONT.ui} fontWeight={640} fontSize={46} fill={K.night}>
          Warm-up
        </text>
        <rect x={w / 2 - 188} y={h / 2 - 106} width={132} height={66} rx={33} fill={warm > 0.5 ? K.brand : "#CFCAC0"} />
        <circle cx={w / 2 - 155 + 66 * Math.min(1, warm)} cy={h / 2 - 73} r={26} fill="#FFFFFF" />
      </g>
    </g>
  );
};

export type PaintLine = { text: string; size: number; color: string; y: number; reveal: number; weight?: number; underline?: boolean; family?: string };

export const PaintedWall: FC<{ x0: number; x1: number; top: number; bottom: number; lines: PaintLine[]; cx?: number; frame?: { x: number; y: number; w: number; h: number; color: string } }> = ({ x0, x1, top, bottom, lines, cx = 540, frame }) => (
  <g>
    <rect x={x0} y={top} width={x1 - x0} height={bottom - top} fill={K.lime} />
    {Array.from({ length: Math.ceil((bottom - top) / 60) }, (_, r) => (
      <g key={r}>
        {Array.from({ length: Math.ceil((x1 - x0) / 140) + 1 }, (_, c) => (
          <rect key={c} x={x0 + c * 140 - (r % 2) * 70} y={top + r * 60} width={136} height={56} fill="none" stroke={K.limeShade} strokeWidth={2} opacity={0.25 + random(`br${r}-${c}`) * 0.2} />
        ))}
      </g>
    ))}
    {Array.from({ length: 14 }, (_, i) => (
      <ellipse key={i} cx={x0 + random(`ws${i}`) * (x1 - x0)} cy={top + random(`wy${i}`) * (bottom - top)} rx={40 + random(`wr${i}`) * 90} ry={18 + random(`wq${i}`) * 30} fill={K.limeShade} opacity={0.3} />
    ))}
    <rect x={x0} y={top} width={x1 - x0} height={bottom - top} fill="url(#kf-wall)" />
    {frame ? (
      <g>
        <rect x={frame.x} y={frame.y} width={frame.w} height={frame.h} rx={28} fill="#FFF8EA" opacity={0.75} />
        <rect x={frame.x} y={frame.y} width={frame.w} height={frame.h} rx={28} fill="none" stroke={frame.color} strokeWidth={22} />
        <rect x={frame.x + 26} y={frame.y + 26} width={frame.w - 52} height={frame.h - 52} rx={16} fill="none" stroke={frame.color} strokeWidth={6} opacity={0.7} />
        {[
          [frame.x, frame.y],
          [frame.x + frame.w, frame.y],
          [frame.x, frame.y + frame.h],
          [frame.x + frame.w, frame.y + frame.h],
        ].map(([x, y], k) => (
          <path key={k} d={`M${x} ${y! - 34} L${x! + 30} ${y} L${x} ${y! + 34} L${x! - 30} ${y} Z`} fill={K.marigold} stroke={frame.color} strokeWidth={5} />
        ))}
      </g>
    ) : null}
    {lines.map((l, i) => {
      const fam = l.family ?? FONT.display;
      const wt = l.weight ?? 800;
      const size = fitSize(l.text, l.size, x1 - x0 - 160 > 880 ? 900 : x1 - x0 - 160, wt, fam);
      const tw = textW(l.text, size, wt, fam);
      const rv = Math.max(0, Math.min(1, l.reveal));
      if (rv <= 0) return null;
      const left = cx - tw / 2;
      const edge = left - 20 + (tw + 50) * rv;
      return (
        <g key={l.text}>
          <clipPath id={`pw-${i}`}>
            <path d={`M${left - 30} ${l.y - size * 1.1} L${edge} ${l.y - size * 1.1} Q${edge + 18} ${l.y - size * 0.5} ${edge} ${l.y + size * 0.6} L${left - 30} ${l.y + size * 0.6} Z`} />
          </clipPath>
          <g clipPath={`url(#pw-${i})`}>
            <text x={cx + 4} y={l.y + 5} fontFamily={fam} fontWeight={wt} fontSize={size} letterSpacing="-0.035em" fill="rgba(60,30,0,0.16)" textAnchor="middle">
              {l.text}
            </text>
            <text x={cx} y={l.y} fontFamily={fam} fontWeight={wt} fontSize={size} letterSpacing="-0.035em" fill={l.color} textAnchor="middle">
              {l.text}
            </text>
            {l.underline ? <path d={`M${left} ${l.y + size * 0.16} Q${cx} ${l.y + size * 0.1} ${left + tw} ${l.y + size * 0.18}`} fill="none" stroke={l.color} strokeWidth={Math.max(10, size * 0.075)} strokeLinecap="round" /> : null}
          </g>
        </g>
      );
    })}
  </g>
);

export const PaintTin: FC<{ x: number; y: number; color: string }> = ({ x, y, color }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={20} cy={8} rx={120} ry={26} fill="rgba(40,16,0,0.3)" />
    <rect x={-100} y={-170} width={200} height={170} rx={10} fill="#B8BEC6" />
    <rect x={-100} y={-170} width={60} height={170} fill="#FFFFFF" opacity={0.25} />
    <rect x={-100} y={-120} width={200} height={70} fill={color} />
    <ellipse cx={0} cy={-170} rx={100} ry={22} fill={color} />
    <path d="M-98 -168 q20 30 6 60" stroke={color} strokeWidth={12} fill="none" strokeLinecap="round" />
    <g transform="translate(60 -190) rotate(28)">
      <rect x={-12} y={-210} width={24} height={170} rx={8} fill={K.wood} />
      <rect x={-20} y={-44} width={40} height={30} fill="#9AA0A8" />
      <path d="M-22 -14 L22 -14 L18 34 Q0 44 -18 34 Z" fill={color} />
    </g>
  </g>
);

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const KiteCaptions: FC<{ f: number; lines: CaptionLine[]; y?: number; hidden?: [number, number][] }> = ({ f, lines, y = 1310, hidden = [] }) => {
  if (hidden.some(([a, b]) => f >= a && f < b)) return null;
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ background: "rgba(36,18,30,0.93)", borderRadius: 20, padding: "10px 32px 14px", boxShadow: "10px 16px 30px rgba(50,16,0,0.42)", borderTop: `6px solid ${K.marigold}` }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 640, fontSize: 62, lineHeight: 1.16, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? "#FFF6E2" : "rgba(255,246,226,0.4)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
