import type { ReactNode } from "react";
import { AbsoluteFill, Img, random, spring, staticFile } from "remotion";
import { chunkWords, EASE, FONT, tween, type Word } from "./premium";

export const TEX = "puppet-theatre";
export const STAGE = { x0: 60, x1: 1020, y0: 340, y1: 1500 };
export const SW = STAGE.x1 - STAGE.x0;
export const SH = STAGE.y1 - STAGE.y0;
export const FLOOR = 1250;
export const INK = "#150904";
export const GLOW = "#FFE3A6";
export const GOLD = "#D7A646";
export const GOLD_DEEP = "#8E5E1E";
export const VELVET = "#8E1626";
export const CREAM = "#F4E4C1";
export const PAINT_RED = "#9E1F24";
export const PAINT_INK = "#2A140A";
export const SET_TONE = 0.68;

const r2 = (n: number) => Math.round(n * 100) / 100;

export const circ = (cx: number, cy: number, r: number) => `M${r2(cx - r)} ${r2(cy)}a${r2(r)} ${r2(r)} 0 1 0 ${r2(2 * r)} 0a${r2(r)} ${r2(r)} 0 1 0 ${r2(-2 * r)} 0Z`;

export const rect = (x: number, y: number, w: number, h: number) => `M${r2(x)} ${r2(y)}h${r2(w)}v${r2(h)}h${r2(-w)}Z`;

export const diamond = (cx: number, cy: number, rx: number, ry = rx) => `M${r2(cx)} ${r2(cy - ry)}L${r2(cx + rx)} ${r2(cy)}L${r2(cx)} ${r2(cy + ry)}L${r2(cx - rx)} ${r2(cy)}Z`;

export const archHole = (cx: number, base: number, w: number, h: number) => {
  const r = w / 2;
  return `M${r2(cx - r)} ${r2(base)}V${r2(base - h + r)}A${r2(r)} ${r2(r)} 0 0 1 ${r2(cx + r)} ${r2(base - h + r)}V${r2(base)}Z`;
};

export const swing = (f: number, at: number, amp = 1, freq = 0.32, damp = 0.06) => {
  const t = f - at;
  if (t < 0) return 0;
  return amp * Math.cos(t * freq) * Math.exp(-t * damp);
};

export const drop = (f: number, at: number) => spring({ frame: f - at, fps: 30, config: { damping: 11, stiffness: 120, mass: 0.9 } });

export const pop = (f: number, at: number) => spring({ frame: f - at, fps: 30, config: { damping: 13, stiffness: 190, mass: 0.7 } });

export const lampAt = (f: number) => 0.965 + 0.022 * Math.sin(f * 0.37) + 0.016 * Math.sin(f * 1.13 + 1.7) + 0.012 * (random(`lamp${Math.floor(f / 3)}`) - 0.5);

export const shake = (f: number, at: number, amp = 9, len = 18) => {
  const t = f - at;
  if (t < 0 || t > len) return { x: 0, y: 0 };
  const k = amp * Math.pow(1 - t / len, 2);
  return { x: k * Math.sin(t * 2.1), y: k * 0.7 * Math.cos(t * 2.7 + 0.6) };
};

export const textW = (text: string, size: number, k = 0.54) => text.length * size * k;

export const Preload: React.FC<{ extra?: string[] }> = ({ extra = [] }) => (
  <div style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
    {[...Array.from({ length: 6 }, (_, i) => `r6/grain-${i}.png`), `${TEX}/screen.jpg`, `${TEX}/wood.jpg`, "logos/mailinfra-logo-color.svg", ...extra].map((src) => (
      <Img key={src} src={staticFile(src)} style={{ width: 1, height: 1 }} />
    ))}
  </div>
);

export const Rod: React.FC<{ x: number; y: number; x2?: number; y2?: number; w?: number }> = ({ x, y, x2, y2 = STAGE.y1 + 40, w = 4.5 }) => (
  <line x1={x} y1={y} x2={x2 ?? x} y2={y2} stroke={INK} strokeWidth={w} strokeLinecap="round" opacity={0.62} />
);

export type EnvelopeProps = {
  x: number;
  y?: number;
  s?: number;
  flip?: boolean;
  phase?: number;
  walking?: number;
  cape?: boolean;
  cap?: boolean;
  label?: string;
  face?: "happy" | "sad" | "shock" | "none";
  arm?: number;
  backArm?: number;
  tilt?: number;
  seed?: number;
  f?: number;
  rods?: boolean;
  opacity?: number;
  hold?: ReactNode;
};

const ENV = { w: 190, top: -250, bottom: -95 };

export const Envelope: React.FC<EnvelopeProps> = ({ x, y = FLOOR, s = 1, flip = false, phase = 0, walking = 0, cape = false, cap = false, label, face = "happy", arm = 20, backArm = -10, tilt = 0, seed = 0, f = 0, rods = true, opacity = 1, hold }) => {
  const dir = flip ? -1 : 1;
  const swingA = Math.sin(phase) * 30 * walking;
  const kneeA = Math.max(0, Math.cos(phase)) * 26 * walking;
  const kneeB = Math.max(0, -Math.cos(phase)) * 26 * walking;
  const bob = -Math.abs(Math.sin(phase)) * 9 * walking;
  const wob = Math.sin(f * 0.11 + seed * 2.3) * 1.3 + tilt;
  const hw = ENV.w / 2;
  const bodyH = ENV.bottom - ENV.top;
  const labelSize = label ? Math.min(60, (ENV.w - 14) / (label.length * 0.5)) : 0;
  const holes: string[] = [];
  for (let i = 0; i < 9; i++) holes.push(circ(-76 + i * 19, -108, 3.4));
  const faceHoles = face === "none" || label ? [] : [circ(36, -152, face === "shock" ? 8 : 6.5), circ(64, -152, face === "shock" ? 8 : 6.5)];
  const body = [rect(-hw, ENV.top, ENV.w, bodyH), ...holes, ...faceHoles].join("");
  const shoulder: [number, number] = [hw - 22, -178];
  const a = (arm * Math.PI) / 180;
  const upper = 54;
  const fore = 48;
  const elbow = [shoulder[0] + Math.sin(a) * upper, shoulder[1] + Math.cos(a) * upper];
  const a2 = a + 0.35;
  const hand = [elbow[0]! + Math.sin(a2) * fore, elbow[1]! + Math.cos(a2) * fore];
  const leg = (hx: number, sw: number, knee: number, key: string) => (
    <g key={key} transform={`translate(${hx} ${ENV.bottom - 2}) rotate(${-sw})`}>
      <path d="M-9 0 L9 0 L7 50 L-7 50 Z" fill={INK} />
      <g transform={`translate(0 48) rotate(${knee})`}>
        <path d="M-7 0 L7 0 L6 42 L30 44 Q38 50 30 56 L-8 56 Z" fill={INK} />
        <circle cx={0} cy={0} r={3.2} fill={GLOW} />
      </g>
      <circle cx={0} cy={2} r={3.2} fill={GLOW} />
    </g>
  );
  const flutter = Math.sin(f * 0.21 + seed) * 10 + walking * 14;
  return (
    <g opacity={opacity} transform={`translate(${x} ${y + bob * s}) scale(${s * dir} ${s}) rotate(${wob} 0 -170)`}>
      {rods ? (
        <>
          <Rod x={0} y={ENV.bottom} y2={(STAGE.y1 + 40 - y) / s} w={4.5 / s} />
          <Rod x={hand[0]!} y={hand[1]!} x2={hand[0]! + 30} y2={(STAGE.y1 + 40 - y) / s} w={3.5 / s} />
        </>
      ) : null}
      {cape ? (
        <g>
          <path d={`M-70 -246 Q-150 -228 ${-190 - flutter} -118 L${-150 - flutter * 0.6} -96 Q-118 -150 -50 -206 Z`} fill={INK} />
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={-104 - i * 18 - flutter * (i / 6)} cy={-196 + i * 24} r={4} fill={GLOW} />
          ))}
        </g>
      ) : null}
      <g transform={`translate(${-hw + 24} -178) rotate(${-backArm})`}>
        <path d="M-7 0 L7 0 L5 70 L-5 70 Z" fill={INK} />
        <circle cx={0} cy={74} r={9} fill={INK} />
      </g>
      {leg(-36, -swingA, kneeB, "lb")}
      {leg(36, swingA, kneeA, "lf")}
      <path d={body} fill={INK} fillRule="evenodd" />
      <path d={`M${-hw + 12} ${ENV.top + 10} L0 -172 L${hw - 12} ${ENV.top + 10}`} stroke={GLOW} strokeWidth={4.5} fill="none" strokeLinejoin="round" />
      {label ? (
        <text x={0} y={-118} transform={`scale(${dir} 1)`} textAnchor="middle" fontFamily={FONT.display} fontWeight={760} fontSize={labelSize} letterSpacing="-0.02em" fill={GLOW}>
          {label}
        </text>
      ) : face === "happy" ? (
        <path d="M34 -128 Q50 -116 66 -128" stroke={GLOW} strokeWidth={4.5} fill="none" strokeLinecap="round" />
      ) : face === "sad" ? (
        <path d="M34 -120 Q50 -132 66 -120" stroke={GLOW} strokeWidth={4.5} fill="none" strokeLinecap="round" />
      ) : face === "shock" ? (
        <ellipse cx={50} cy={-124} rx={8} ry={10} fill={GLOW} />
      ) : null}
      {cap ? (
        <g>
          <path d="M-10 -248 Q30 -300 78 -248 Z" fill={INK} />
          <path d="M20 -282 Q-30 -330 -66 -300 Q-30 -306 14 -272 Z" fill={INK} />
          <path d="M8 -284 Q-24 -306 -52 -302" stroke={GLOW} strokeWidth={2.5} fill="none" />
        </g>
      ) : null}
      <g transform={`translate(${shoulder[0]} ${shoulder[1]})`}>
        <path d={`M0 0 L${elbow[0]! - shoulder[0]} ${elbow[1]! - shoulder[1]} L${hand[0]! - shoulder[0]} ${hand[1]! - shoulder[1]}`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={hand[0]! - shoulder[0]} cy={hand[1]! - shoulder[1]} r={12} fill={INK} />
        <circle cx={elbow[0]! - shoulder[0]} cy={elbow[1]! - shoulder[1]} r={3.2} fill={GLOW} />
        <circle cx={0} cy={0} r={3.6} fill={GLOW} />
        {hold ? <g transform={`translate(${hand[0]! - shoulder[0]} ${hand[1]! - shoulder[1]})`}>{hold}</g> : null}
      </g>
    </g>
  );
};

export const Key: React.FC<{ turn?: number }> = ({ turn = 0 }) => {
  const bow = [circ(0, -150, 56), circ(0, -150, 30), circ(0, -196, 11), circ(0, -104, 11), circ(-46, -150, 11), circ(46, -150, 11)].join("");
  return (
    <g transform={`rotate(${turn})`}>
      <path d={bow} fill={INK} fillRule="evenodd" />
      <path d={`${rect(-10, -96, 20, 300)}${rect(10, 150, 40, 18)}${rect(10, 180, 52, 20)}`} fill={INK} />
      <circle cx={0} cy={-40} r={4} fill={GLOW} />
      <circle cx={0} cy={40} r={4} fill={GLOW} />
    </g>
  );
};

export const Gatekeeper: React.FC<{ x: number; y?: number; s?: number; flip?: boolean; nod?: number; keyTurn?: number; keyArm?: number; raise?: number; f?: number; rods?: boolean; mood?: "stern" | "calm" }> = ({ x, y = FLOOR, s = 1, flip = false, nod = 0, keyTurn = 0, keyArm = 40, raise = 0, f = 0, rods = true, mood = "stern" }) => {
  const dir = flip ? -1 : 1;
  const wob = Math.sin(f * 0.07) * 0.8;
  const robeHoles: string[] = [];
  for (let i = -5; i <= 5; i++) robeHoles.push(archHole(i * 24, -54, 13, 34));
  for (let i = -4; i <= 4; i++) robeHoles.push(diamond(i * 27 + 13, -122, 7, 11));
  for (let k = 0; k < 5; k++) robeHoles.push(circ(22, -470 + k * 46, 6));
  robeHoles.push(rect(-92, -338, 184, 7));
  const robe = [`M-78 -545 L78 -545 L152 -36 Q0 -18 -152 -36 Z`, ...robeHoles].join("");
  const ka = (keyArm * Math.PI) / 180;
  const ks: [number, number] = [58, -500];
  const kElbow: [number, number] = [ks[0] + Math.sin(ka) * 150, ks[1] + Math.cos(ka) * 150];
  const ka2 = ka + 1.75;
  const kHand: [number, number] = [kElbow[0] + Math.sin(ka2) * 130, kElbow[1] + Math.cos(ka2) * 130];
  const ra = ((8 + 142 * raise) * Math.PI) / 180;
  const bs: [number, number] = [-52, -500];
  const bElbow: [number, number] = [bs[0] + Math.sin(ra) * 140, bs[1] + Math.cos(ra) * 140];
  const ra2 = ra - 0.25 * raise;
  const bHand: [number, number] = [bElbow[0] + Math.sin(ra2) * 120, bElbow[1] + Math.cos(ra2) * 120];
  const headHoles = [`M8 -652 Q28 -666 44 -650 Q28 -638 8 -652 Z`, `M-30 -640 Q-40 -620 -30 -600 Q-22 -620 -30 -640 Z`].join("");
  const head = `${circ(0, -628, 58)}${headHoles}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s}) rotate(${wob} 0 -400)`}>
      {rods ? (
        <>
          <Rod x={0} y={-40} y2={(STAGE.y1 + 40 - y) / s} w={5 / s} />
          <Rod x={kHand[0]} y={kHand[1]} x2={kHand[0] + 40} y2={(STAGE.y1 + 40 - y) / s} w={4 / s} />
          <Rod x={bHand[0]} y={bHand[1]} x2={bHand[0] - 30} y2={(STAGE.y1 + 40 - y) / s} w={4 / s} />
        </>
      ) : null}
      <path d={`M${bs[0]} ${bs[1]} L${bElbow[0]} ${bElbow[1]} L${bHand[0]} ${bHand[1]}`} stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <g transform={`translate(${bHand[0]} ${bHand[1]}) rotate(${(-ra2 * 180) / Math.PI})`}>
        <path d="M-18 -6 L18 -6 L20 30 L14 52 L8 30 L4 56 L-2 30 L-8 54 L-12 30 L-20 44 L-22 14 Z" fill={INK} />
      </g>
      <circle cx={bElbow[0]} cy={bElbow[1]} r={4} fill={GLOW} />
      <path d="M10 -4 L118 -4 Q136 -14 112 -30 L10 -30 Z" fill={INK} />
      <path d="M-10 -4 L-108 -4 Q-126 -14 -102 -30 L-10 -30 Z" fill={INK} />
      <path d={robe} fill={INK} fillRule="evenodd" />
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={-64 + i * 16} cy={-548} r={12} fill={INK} />
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={`h${i}`} cx={-64 + i * 16} cy={-548} r={3} fill={GLOW} />
      ))}
      <path d="M-16 -590 L16 -590 L18 -545 L-18 -545 Z" fill={INK} />
      <g transform={`rotate(${nod} 0 -575)`}>
        <path d={head} fill={INK} fillRule="evenodd" />
        <path d="M48 -654 L104 -618 L50 -602 Z" fill={INK} />
        <path d={mood === "stern" ? "M6 -676 L46 -668" : "M8 -672 Q26 -682 46 -672"} stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <path d="M-6 -590 Q30 -520 80 -540 Q60 -566 52 -596 Z" fill={INK} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${14 + i * 14} -578 L${24 + i * 14} -552`} stroke={GLOW} strokeWidth={3} />
        ))}
        <path d={`M-70 -676 L70 -676 L60 -690 L-60 -690 Z`} fill={INK} />
        <path d={`${`M-50 -688 L50 -688 L42 -830 L-42 -830 Z`}${diamond(-24, -720, 8, 12)}${diamond(0, -720, 8, 12)}${diamond(24, -720, 8, 12)}${circ(0, -790, 9)}`} fill={INK} fillRule="evenodd" />
        <path d="M-30 -826 Q-90 -930 -170 -900 Q-120 -880 -60 -820 Z" fill={INK} />
        <path d="M-44 -838 Q-96 -900 -150 -898" stroke={GLOW} strokeWidth={3} fill="none" />
      </g>
      <path d={`M${ks[0]} ${ks[1]} L${kElbow[0]} ${kElbow[1]} L${kHand[0]} ${kHand[1]}`} stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={kElbow[0]} cy={kElbow[1]} r={4} fill={GLOW} />
      <circle cx={ks[0]} cy={ks[1]} r={4.5} fill={GLOW} />
      <g transform={`translate(${kHand[0]} ${kHand[1]})`}>
        <Key turn={keyTurn} />
        <circle cx={0} cy={0} r={22} fill={INK} />
      </g>
    </g>
  );
};

export const Banner: React.FC<{ x: number; y: number; text: string; size: number; tail?: boolean; padX?: number; swing?: number; k?: number }> = ({ x, y, text, size, tail = true, padX = 34, swing: sw = 0, k = 0.54 }) => {
  const w = textW(text, size, k) + padX * 2;
  const h = size * 1.5;
  const t = tail ? size * 0.42 : 0;
  const d = tail ? `M${-w / 2} 0 H${w / 2} V${h + t} L${w / 2 - t * 1.4} ${h} H${-w / 2 + t * 1.4} L${-w / 2} ${h + t} Z` : rect(-w / 2, 0, w, h);
  return (
    <g transform={`translate(${x} ${y}) rotate(${sw})`}>
      <path d={d} fill={INK} />
      <rect x={-w / 2 + 9} y={9} width={w - 18} height={h - 18} rx={4} fill="none" stroke={GLOW} strokeWidth={3.5} />
      <text x={0} y={h / 2 + size * 0.36} textAnchor="middle" fontFamily={FONT.display} fontWeight={720} fontSize={size} letterSpacing="-0.025em" fill={GLOW}>
        {text}
      </text>
    </g>
  );
};

export const HangSign: React.FC<{ x: number; y: number; text: string; size: number; chain?: number; swing?: number; k?: number }> = ({ x, y, text, size, chain = 34, swing: sw = 0, k = 0.54 }) => {
  const w = textW(text, size, k) + 52;
  const h = size * 1.42;
  return (
    <g transform={`translate(${x} ${y}) rotate(${sw})`}>
      <path d={`M${-w / 2 + 30} ${chain} L${-w / 2 + 40} 0 M${w / 2 - 30} ${chain} L${w / 2 - 40} 0`} stroke={INK} strokeWidth={5} strokeDasharray="7 5" />
      <rect x={-w / 2} y={chain} width={w} height={h} rx={10} fill={INK} />
      <rect x={-w / 2 + 8} y={chain + 8} width={w - 16} height={h - 16} rx={6} fill="none" stroke={GLOW} strokeWidth={3} />
      <text x={0} y={chain + h / 2 + size * 0.35} textAnchor="middle" fontFamily={FONT.display} fontWeight={720} fontSize={size} letterSpacing="-0.025em" fill={GLOW}>
        {text}
      </text>
    </g>
  );
};

export const Castle: React.FC<{ id: string; x: number; y?: number; s?: number; f: number; banner?: string; bannerSize?: number; sign?: number; signAt?: number; signText?: string; gateGlow?: number }> = ({ id, x, y = FLOOR, s = 1, f, banner, bannerSize = 64, sign = 0, signAt = 0, signText = "invoices only" }) => {
  const merlons = (x0: number, x1: number, top: number, n: number) => {
    const out: string[] = [];
    const step = (x1 - x0) / n;
    for (let i = 0; i < n; i += 2) out.push(rect(x0 + i * step, top - 34, step, 36));
    return out.join("");
  };
  const flag = (px: number, py: number, len: number, seed: number) => {
    const wv = Math.sin(f * 0.18 + seed) * 10;
    return `M${px} ${py} L${px} ${py - 80} L${px} ${py - 80} Q${px + len * 0.5} ${py - 92 + wv} ${px + len} ${py - 70 + wv * 0.6} Q${px + len * 0.5} ${py - 62 - wv} ${px} ${py - 50} Z`;
  };
  const structure = [
    rect(-330, -700, 120, 700),
    rect(210, -700, 120, 700),
    merlons(-330, -210, -700, 5),
    merlons(210, 330, -700, 5),
    `M-350 -700 L-270 -880 L-190 -700 Z`,
    `M190 -700 L270 -880 L350 -700 Z`,
    rect(-210, -520, 420, 520),
    merlons(-210, 210, -520, 13),
    rect(-92, -730, 184, 212),
    merlons(-92, 92, -730, 5),
    `M-108 -730 L0 -860 L108 -730 Z`,
    rect(-273, -940, 6, 70),
    rect(267, -940, 6, 70),
    rect(-3, -930, 6, 80),
  ].join("");
  const holes = [
    archHole(0, 2, 180, 260),
    archHole(-270, -430, 34, 90),
    archHole(270, -430, 34, 90),
    archHole(-270, -250, 34, 90),
    archHole(270, -250, 34, 90),
    archHole(-140, -330, 46, 100),
    archHole(140, -330, 46, 100),
    circ(0, -640, 30),
    ...Array.from({ length: 6 }, (_, i) => diamond(-150 + i * 60, -470, 8, 12)),
  ].join("");
  const swingSign = sign > 0 ? swing(f, signAt, 10, 0.3, 0.05) : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <mask id={`castle-${id}`} maskUnits="userSpaceOnUse" x={-400} y={-1000} width={800} height={1100}>
          <path d={structure} fill="white" />
          <path d={holes} fill="black" />
        </mask>
      </defs>
      <rect x={-400} y={-1000} width={800} height={1100} fill={INK} mask={`url(#castle-${id})`} opacity={SET_TONE} />
      <path d={`${flag(-270, -870, 90, 0)}${flag(270, -870, 90, 1.6)}${flag(0, -850, 120, 3.1)}`} fill={INK} opacity={SET_TONE} />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={-180 + i * 60} y={-200 + (i % 2) * 40} width={26} height={8} fill={GLOW} opacity={0.75} />
      ))}
      {banner ? <Banner x={0} y={-524} text={banner} size={bannerSize} swing={Math.sin(f * 0.05) * 0.8} /> : null}
      {sign > 0 ? (
        <g transform={`translate(0 ${-524 + bannerSize * 1.5 + bannerSize * 0.42 - 8 - (1 - sign) * 160})`}>
          <HangSign x={0} y={0} text={signText} size={50} chain={26} swing={swingSign} />
        </g>
      ) : null}
    </g>
  );
};

export const InboxGate: React.FC<{ id: string; x: number; y?: number; s?: number; f: number; drop: number; banner?: string; bannerSize?: number; light?: number; shakeY?: number }> = ({ id, x, y = FLOOR, s = 1, f, drop: d, banner = "Inbox", bannerSize = 96, light = 0 }) => {
  const merl = (x0: number, x1: number, top: number, n: number) => {
    const out: string[] = [];
    const step = (x1 - x0) / n;
    for (let i = 0; i < n; i += 2) out.push(rect(x0 + i * step, top - 34, step, 36));
    return out.join("");
  };
  const structure = [
    rect(-215, -780, 95, 780),
    rect(120, -780, 95, 780),
    merl(-215, -120, -780, 3),
    merl(120, 215, -780, 3),
    `M-230 -812 L-167 -900 L-104 -812 Z`,
    `M104 -812 L167 -900 L230 -812 Z`,
    rect(-120, -650, 240, 650),
    merl(-120, 120, -650, 7),
  ].join("");
  const holes = [archHole(0, 2, 220, 420), archHole(-167, -560, 26, 80), archHole(167, -560, 26, 80), archHole(-167, -300, 26, 80), archHole(167, -300, 26, 80)].join("");
  const portTop = -440 - (1 - d) * 420;
  const bars: string[] = [];
  for (let i = -4; i <= 4; i++) bars.push(rect(i * 26 - 5, portTop, 10, 440));
  for (let j = 0; j < 7; j++) bars.push(rect(-118, portTop + 30 + j * 60, 236, 9));
  for (let i = -4; i <= 4; i++) bars.push(`M${i * 26 - 7} ${portTop + 440} L${i * 26} ${portTop + 466} L${i * 26 + 7} ${portTop + 440} Z`);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id={`gl-${id}`} cx="50%" cy="60%" r="50%">
          <stop offset="0%" stopColor="#FFFBEA" stopOpacity={1} />
          <stop offset="60%" stopColor="#FFE6B0" stopOpacity={0.7} />
          <stop offset="100%" stopColor="#FFD58A" stopOpacity={0} />
        </radialGradient>
        <mask id={`gate-${id}`} maskUnits="userSpaceOnUse" x={-260} y={-960} width={520} height={1000}>
          <path d={structure} fill="white" />
          <path d={holes} fill="black" />
        </mask>
        <clipPath id={`arch-${id}`}>
          <path d={archHole(0, 2, 220, 420)} />
        </clipPath>
      </defs>
      {light > 0 ? <ellipse cx={0} cy={-200} rx={190} ry={300} fill={`url(#gl-${id})`} opacity={light} /> : null}
      <g clipPath={`url(#arch-${id})`}>
        <path d={bars.join("")} fill={INK} opacity={0.9} />
      </g>
      <rect x={-260} y={-960} width={520} height={1000} fill={INK} mask={`url(#gate-${id})`} opacity={SET_TONE} />
      <Banner x={0} y={-640} text={banner} size={bannerSize} swing={Math.sin(f * 0.05 + 1) * 0.7} />
    </g>
  );
};

export const Cottage: React.FC<{ id: string; x: number; y?: number; s?: number; f: number; sign?: string; signSize?: number; signSide?: "left" | "right"; signIn?: number; signAt?: number; door?: number; squash?: number; smoke?: boolean; part?: "all" | "body" | "sign" }> = ({ id, x, y = FLOOR, s = 1, f, sign, signSize = 56, signSide = "right", signIn = 1, signAt = 0, door = 0, squash = 0, smoke = true, part = "all" }) => {
  const thatch: string[] = [];
  for (let i = 0; i < 9; i++) thatch.push(circ(-150 + i * 37.5, -205, 20));
  const structure = [rect(-120, -215, 240, 215), `M-168 -205 L0 -400 L168 -205 Z`, ...thatch, rect(62, -380, 40, 120)].join("");
  const holes = [archHole(-40, 2, 76, 130), rect(44, -175, 56, 56), circ(0, -300, 22), ...Array.from({ length: 6 }, (_, i) => diamond(-100 + i * 40, -232, 6, 9))].join("");
  const sideX = signSide === "right" ? 1 : -1;
  const sw = swing(f, signAt, 9, 0.3, 0.055) + Math.sin(f * 0.06) * 1.2;
  const signLift = (1 - signIn) * -900;
  const signW = sign ? textW(sign, signSize) + 52 : 0;
  const armLen = signW / 2 + 24;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (1 + squash * 0.06)} ${s * (1 - squash * 0.08)})`}>
      <defs>
        <mask id={`cot-${id}`} maskUnits="userSpaceOnUse" x={-200} y={-440} width={400} height={460}>
          <path d={structure} fill="white" />
          <path d={holes} fill="black" />
          <rect x={70} y={-175} width={7} height={56} fill="white" />
          <rect x={44} y={-151} width={56} height={7} fill="white" />
        </mask>
      </defs>
      {part !== "sign" && smoke
        ? [0, 1, 2, 3].map((i) => {
            const t = ((f * 0.9 + i * 22) % 88) / 88;
            return <circle key={i} cx={82 + Math.sin(t * 6 + i) * 14 + t * 30} cy={-400 - t * 150} r={12 + t * 22} fill={INK} opacity={0.55 * (1 - t)} />;
          })
        : null}
      {part !== "sign" ? (
        <>
          <rect x={-200} y={-440} width={400} height={460} fill={INK} mask={`url(#cot-${id})`} opacity={SET_TONE} />
          <g transform={`translate(-78 0) scale(${1 - door * 0.8} 1) translate(78 0)`}>
            <path d={archHole(-40, 2, 76, 130)} fill={INK} opacity={SET_TONE} />
          </g>
        </>
      ) : null}
      {sign && part !== "body" ? (
        <g>
          <path d={`M${sideX * 120} -226 H${sideX * (120 + armLen + 30)}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <path d={`M${sideX * 120} -190 L${sideX * 170} -226`} stroke={INK} strokeWidth={7} />
          {signIn > 0.01 ? <HangSign x={sideX * (120 + armLen)} y={-226 + signLift} text={sign} size={signSize} chain={22} swing={sw} /> : null}
        </g>
      ) : null}
    </g>
  );
};

export const CutCard: React.FC<{ x: number; y: number; w: number; h: number; lines: string[]; size: number; rise?: number; rot?: number; serif?: boolean }> = ({ x, y, w, h, lines, size, rise = 1, rot = 0, serif = false }) => {
  if (rise <= 0.02) return null;
  const dy = (1 - rise) * 1100;
  const sc: string[] = [];
  const n = Math.round(w / 40);
  for (let i = 0; i <= n; i++) {
    sc.push(circ(-w / 2 + (i * w) / n, -h / 2, 14));
    sc.push(circ(-w / 2 + (i * w) / n, h / 2, 14));
  }
  return (
    <g transform={`translate(${x} ${y + dy}) rotate(${rot})`}>
      <Rod x={0} y={h / 2} y2={STAGE.y1 + 60 - y - dy} w={6} />
      <path d={[rect(-w / 2, -h / 2, w, h), ...sc].join("")} fill={INK} />
      <rect x={-w / 2 + 14} y={-h / 2 + 14} width={w - 28} height={h - 28} rx={8} fill="none" stroke={GLOW} strokeWidth={4} />
      {lines.map((line, i) => (
        <text key={i} x={0} y={-((lines.length - 1) * size * 1.05) / 2 + i * size * 1.05 + size * 0.35} textAnchor="middle" fontFamily={serif ? FONT.serif : FONT.display} fontWeight={serif ? 400 : 760} fontSize={size} letterSpacing={serif ? "0em" : "-0.035em"} fill={GLOW}>
          {line}
        </text>
      ))}
    </g>
  );
};

export const Sun: React.FC<{ x: number; y: number; r?: number; f: number }> = ({ x, y, r = 46, f }) => {
  const rays: string[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + f * 0.02;
    const a1 = a - 0.13;
    const a2 = a + 0.13;
    rays.push(`M${r2(Math.cos(a1) * r * 1.05)} ${r2(Math.sin(a1) * r * 1.05)} L${r2(Math.cos(a) * r * 1.7)} ${r2(Math.sin(a) * r * 1.7)} L${r2(Math.cos(a2) * r * 1.05)} ${r2(Math.sin(a2) * r * 1.05)} Z`);
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <Rod x={0} y={r} y2={STAGE.y1 + 60 - y} w={4} />
      <path d={`${circ(0, 0, r)}${circ(-15, -8, 6)}${circ(15, -8, 6)}`} fill={INK} fillRule="evenodd" />
      <path d={rays.join("")} fill={INK} />
      <path d={`M-16 12 Q0 24 16 12`} stroke={GLOW} strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  );
};

export const Moon: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 46 }) => (
  <g transform={`translate(${x} ${y})`}>
    <Rod x={0} y={r * 0.6} y2={STAGE.y1 + 60 - y} w={4} />
    <mask id={`moon-${Math.round(x)}-${Math.round(y)}`} maskUnits="userSpaceOnUse" x={-r * 2} y={-r * 2} width={r * 4} height={r * 4}>
      <circle cx={0} cy={0} r={r} fill="white" />
      <circle cx={r * 0.48} cy={-r * 0.22} r={r * 0.86} fill="black" />
      <circle cx={-r * 0.45} cy={0} r={5} fill="black" />
    </mask>
    <rect x={-r * 2} y={-r * 2} width={r * 4} height={r * 4} fill={INK} mask={`url(#moon-${Math.round(x)}-${Math.round(y)})`} />
    <path d={`${diamond(r * 0.9, -r * 0.9, 7, 12)}${diamond(r * 1.4, r * 0.1, 5, 9)}`} fill={INK} />
  </g>
);

export const Ground: React.FC<{ v?: number; y?: number }> = ({ v = 0, y = FLOOR }) => {
  const period = 160;
  const start = Math.floor((STAGE.x0 + v - 200) / period) * period;
  const parts: string[] = [];
  const holes: string[] = [];
  for (let gx = start; gx < STAGE.x1 + v + 200; gx += period) {
    const x0 = gx - v;
    parts.push(`M${x0} ${y + 6} Q${x0 + 20} ${y - 18} ${x0 + 34} ${y + 2} Q${x0 + 44} ${y - 26} ${x0 + 58} ${y + 2} Q${x0 + 90} ${y - 10} ${x0 + 112} ${y + 4} Q${x0 + 126} ${y - 22} ${x0 + 140} ${y + 2} Q${x0 + 150} ${y - 8} ${x0 + period} ${y + 6} V${y + 30} H${x0} Z`);
    holes.push(circ(x0 + 40, y + 62, 12), circ(x0 + 40, y + 62, 4));
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      holes.push(circ(x0 + 40 + Math.cos(a) * 20, y + 62 + Math.sin(a) * 20, 5));
    }
    holes.push(diamond(x0 + 120, y + 62, 10, 16), circ(x0 + 92, y + 62, 4), circ(x0 + 148, y + 62, 4));
  }
  return (
    <g>
      <path d={parts.join("")} fill={INK} />
      <path d={[rect(STAGE.x0 - 10, y + 24, SW + 20, 84), ...holes].join("")} fill={INK} fillRule="evenodd" />
      <rect x={STAGE.x0 - 10} y={y + 104} width={SW + 20} height={8} fill={INK} />
    </g>
  );
};

export const FarHills: React.FC<{ v?: number; y?: number; castle?: number }> = ({ v = 0, y = 980, castle }) => {
  const k = v * 0.35;
  const hills: string[] = [];
  for (let i = -2; i < 8; i++) {
    const x0 = i * 300 - (k % 300);
    hills.push(`M${x0} ${y} Q${x0 + 80} ${y - 90 - (i % 3) * 30} ${x0 + 170} ${y - 40} Q${x0 + 240} ${y - 120 + (i % 2) * 40} ${x0 + 300} ${y} Z`);
  }
  const trees: string[] = [];
  for (let i = -2; i < 10; i++) {
    const tx = i * 190 + 60 - (k % 190);
    const th = 70 + (i % 3) * 26;
    trees.push(`M${tx} ${y - 40} L${tx + 18} ${y - 40 - th} L${tx + 36} ${y - 40} Z`, rect(tx + 15, y - 44, 6, 30));
  }
  return (
    <g>
      <path d={hills.join("")} fill={INK} />
      <path d={trees.join("")} fill={INK} />
      <rect x={STAGE.x0 - 20} y={y - 2} width={SW + 40} height={STAGE.y1 - y + 4} fill={INK} />
      {castle !== undefined ? (
        <path
          d={[rect(castle - 90, y - 300, 60, 300), rect(castle + 30, y - 300, 60, 300), rect(castle - 30, y - 230, 60, 230), `M${castle - 100} ${y - 300} L${castle - 60} ${y - 380} L${castle - 20} ${y - 300} Z`, `M${castle + 20} ${y - 300} L${castle + 60} ${y - 380} L${castle + 100} ${y - 300} Z`].join("")}
          fill={INK}
        />
      ) : null}
    </g>
  );
};

export const Branch: React.FC<{ x: number; y: number; s?: number; flip?: boolean; f: number }> = ({ x, y, s = 1, flip = false, f }) => {
  const sw = Math.sin(f * 0.04) * 2;
  const leaves: string[] = [];
  for (let i = 0; i < 9; i++) {
    const lx = 40 + i * 38;
    const ly = 30 + Math.sin(i * 1.7) * 26 + i * 8;
    leaves.push(`M${lx} ${ly} Q${lx + 30} ${ly + 30} ${lx + 6} ${ly + 70} Q${lx - 22} ${ly + 30} ${lx} ${ly} Z`);
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${sw})`}>
      <path d="M-40 -20 Q160 40 380 120" stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" />
      <path d={leaves.join("")} fill={INK} />
    </g>
  );
};

export const Puff: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  if (t <= 0 || t >= 1) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={(1 - t) * 0.8}>
      {[-1, -0.4, 0.3, 1].map((k, i) => (
        <circle key={i} cx={k * 60 * (0.4 + t)} cy={-20 - t * 40 - (i % 2) * 14} r={14 + t * 26} fill={INK} />
      ))}
    </g>
  );
};

export const FlyingLetter: React.FC<{ x: number; y: number; s?: number; rot?: number; flap: number; open?: number }> = ({ x, y, s = 1, rot = 0, flap, open = 0 }) => {
  const wing = (side: number) => `M0 -10 Q${side * 70} ${-90 - flap * 30} ${side * 140} ${-50 - flap * 60} Q${side * 90} ${-30} ${side * 40} 10 Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
      {open < 0.5 ? (
        <g>
          <path d={wing(-1)} fill={INK} transform={`scale(1 ${1 - flap * 0.5})`} />
          <path d={wing(1)} fill={INK} transform={`scale(1 ${1 - flap * 0.5})`} />
        </g>
      ) : null}
      <path d={[rect(-85, -55, 170, 110), circ(0, 8, 13)].join("")} fill={INK} fillRule="evenodd" />
      <path d="M-76 -46 L0 8 L76 -46" stroke={GLOW} strokeWidth={4.5} fill="none" />
      <g transform={`translate(0 -55) scale(1 ${1 - 2 * Math.min(1, open)})`}>
        <path d="M-85 0 L0 60 L85 0 Z" fill={INK} opacity={open > 0 ? 1 : 0} />
      </g>
    </g>
  );
};

export const Hammer: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <Rod x={0} y={60} x2={20} y2={STAGE.y1 + 60 - y} w={4} />
    <path d={`${rect(-6, -10, 12, 120)}M-40 -40 H40 V-6 H-40 Z`} fill={INK} />
    <circle cx={0} cy={-23} r={4} fill={GLOW} />
  </g>
);

export const ReplyCard: React.FC<{ x: number; y: number; s?: number; name: string; subject: string; lines: string[] }> = ({ x, y, s = 1, name, subject, lines }) => {
  const w = 860;
  const h = 640;
  const sc: string[] = [];
  const nx = 18;
  const ny = 13;
  for (let i = 0; i <= nx; i++) {
    sc.push(circ(-w / 2 + (i * w) / nx, -h / 2, 18), circ(-w / 2 + (i * w) / nx, h / 2, 18));
  }
  for (let j = 1; j < ny; j++) {
    sc.push(circ(-w / 2, -h / 2 + (j * h) / ny, 18), circ(w / 2, -h / 2 + (j * h) / ny, 18));
  }
  const frame = `${rect(-w / 2, -h / 2, w, h)}${rect(-w / 2 + 40, -h / 2 + 40, w - 80, h - 80)}`;
  const gid = `rc-${Math.round(x)}-${Math.round(y)}`;
  const holes: string[] = [];
  for (let i = 0; i < 16; i++) holes.push(circ(-w / 2 + 70 + i * ((w - 140) / 15), -h / 2 + 20, 0));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={sc.join("")} fill={INK} />
      <defs>
        <radialGradient id={gid} cx="38%" cy="34%" r="80%">
          <stop offset="0%" stopColor="#FFF1CC" />
          <stop offset="70%" stopColor="#FAD592" />
          <stop offset="100%" stopColor="#EDB566" />
        </radialGradient>
      </defs>
      <rect x={-w / 2 + 30} y={-h / 2 + 30} width={w - 60} height={h - 60} fill={`url(#${gid})`} />
      <path d={frame} fill={INK} fillRule="evenodd" />
      {[0, 1, 2, 3].map((k) => {
        const cx = k % 2 ? w / 2 - 20 : -w / 2 + 20;
        const cy = k < 2 ? -h / 2 + 20 : h / 2 - 20;
        return <path key={k} d={`${circ(cx, cy, 30)}${diamond(cx, cy, 10, 10)}`} fill={INK} fillRule="evenodd" />;
      })}
      <g transform={`translate(${-w / 2 + 76} ${-h / 2 + 86})`}>
        <path d={[rect(0, 0, 72, 50), circ(36, 30, 0)].join("")} fill={INK} />
        <path d="M6 6 L36 30 L66 6" stroke={GLOW} strokeWidth={4} fill="none" />
        <text x={96} y={44} fontFamily={FONT.display} fontWeight={740} fontSize={58} letterSpacing="-0.035em" fill={INK}>
          {name}
        </text>
        <text x={0} y={112} fontFamily={FONT.display} fontWeight={540} fontSize={40} letterSpacing="-0.02em" fill={INK} opacity={0.82}>
          {subject}
        </text>
        <rect x={0} y={138} width={w - 152} height={5} fill={INK} />
        {lines.map((line, i) => (
          <text key={i} x={0} y={236 + i * 92} fontFamily={FONT.serif} fontSize={90} letterSpacing="-0.01em" fill={INK}>
            {line}
          </text>
        ))}
      </g>
    </g>
  );
};

export const ShadowLayer: React.FC<{ children: ReactNode; blur?: number; opacity?: number }> = ({ children, blur = 0, opacity = 1 }) => (
  <svg width={SW} height={SH} viewBox={`${STAGE.x0} ${STAGE.y0} ${SW} ${SH}`} style={{ position: "absolute", left: 0, top: 0, overflow: "hidden", opacity, filter: blur > 0 ? `blur(${blur}px)` : undefined }}>
    {children}
  </svg>
);

export const PaperScreen: React.FC<{ f: number; lamp: number; dim?: number; children: ReactNode }> = ({ f, lamp, dim = 0, children }) => {
  const hot = 0.5 + 0.5 * Math.sin(f * 0.05);
  return (
    <div style={{ position: "absolute", left: STAGE.x0, top: STAGE.y0, width: SW, height: SH, overflow: "hidden", background: "#B8642A", boxShadow: "0 0 140px 40px rgba(255,160,70,0.22)" }}>
      <Img src={staticFile(`${TEX}/screen.jpg`)} style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH }} />
      <div style={{ position: "absolute", left: SW * 0.44 - 420, top: SH * 0.4 - 460 + hot * 16, width: 840, height: 920, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,250,225,0.5), rgba(255,240,200,0.18) 55%, rgba(255,230,180,0) 100%)", opacity: 0.55 + 0.45 * lamp }} />
      {children}
      <div style={{ position: "absolute", inset: 0, background: `rgba(40,14,2,${Math.min(0.92, (1 - lamp) * 1.4 + dim)})` }} />
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 90px 18px rgba(70,22,4,0.55), inset 0 26px 40px -10px rgba(40,10,0,0.55)" }} />
    </div>
  );
};

const curtainPath = (w: number, h: number, open: number, side: 1 | -1) => {
  const tieY = h * 0.66;
  const pinch = w * (1 - 0.48 * open);
  const flare = w * (1 - 0.18 * open);
  const outer = side === 1 ? 0 : w;
  const inner = (v: number) => (side === 1 ? v : w - v);
  return `path("M${outer} 0 L${inner(w)} 0 C${inner(w)} ${tieY * 0.5} ${inner(pinch)} ${tieY * 0.8} ${inner(pinch)} ${tieY} C${inner(pinch)} ${tieY + 80} ${inner(flare)} ${h - 120} ${inner(flare)} ${h} L${outer} ${h} Z")`;
};

export const Curtains: React.FC<{ f: number; open: number }> = ({ f, open }) => {
  const top = 338;
  const h = 1585 - top;
  const wOpen = 108;
  const wShut = 548;
  const w = wShut + (wOpen - wShut) * open;
  const sway = Math.sin(f * 0.05) * 3 * (1 - open * 0.6);
  const folds = 7;
  const period = w / folds;
  const bg = `linear-gradient(180deg, rgba(20,0,4,0.55) 0%, rgba(20,0,4,0) 16%, rgba(20,0,4,0) 72%, rgba(20,0,4,0.5) 100%), repeating-linear-gradient(90deg, #3E0610 0px, #7E1322 ${period * 0.22}px, #C02B3B ${period * 0.42}px, #D2475A ${period * 0.5}px, #9A1A2B ${period * 0.68}px, #3E0610 ${period}px)`;
  const tie = (side: 1 | -1) => {
    const pinch = w * (1 - 0.48 * open);
    const cx = side === 1 ? pinch : 1080 - pinch;
    return (
      <div style={{ position: "absolute", left: cx - 30, top: top + h * 0.66 - 18, width: 60, height: 120, opacity: open > 0.6 ? 1 : 0 }}>
        <div style={{ position: "absolute", left: 6, top: 0, width: 48, height: 22, borderRadius: 11, background: `linear-gradient(180deg, #F3CF7A, ${GOLD} 50%, ${GOLD_DEEP})`, boxShadow: "2px 4px 6px rgba(0,0,0,0.5)" }} />
        <div style={{ position: "absolute", left: 22, top: 18, width: 16, height: 30, background: GOLD_DEEP }} />
        <div style={{ position: "absolute", left: 12, top: 44, width: 36, height: 56, borderRadius: "40% 40% 20% 20%", background: `repeating-linear-gradient(90deg, ${GOLD} 0 3px, ${GOLD_DEEP} 3px 5px)`, boxShadow: "2px 5px 6px rgba(0,0,0,0.45)" }} />
      </div>
    );
  };
  return (
    <>
      <div style={{ position: "absolute", left: 0, top, width: w + 4, height: h, clipPath: curtainPath(w + 4, h, open, 1), background: bg, transform: `skewX(${sway * 0.2}deg)`, transformOrigin: "0 0", filter: "drop-shadow(10px 0 18px rgba(0,0,0,0.55))" }} />
      <div style={{ position: "absolute", left: 1080 - w - 4, top, width: w + 4, height: h, clipPath: curtainPath(w + 4, h, open, -1), background: bg, transform: `skewX(${-sway * 0.2}deg)`, transformOrigin: "100% 0" }} />
      {tie(1)}
      {tie(-1)}
    </>
  );
};

export const Valance: React.FC = () => {
  const swags = [0, 1, 2, 3];
  const sw = 1080 / swags.length;
  const d = swags.map((i) => `M${i * sw} 330 Q${i * sw + sw / 2} 470 ${(i + 1) * sw} 330`).join(" ");
  return (
    <svg width={1080} height={520} style={{ position: "absolute", left: 0, top: 18 }}>
      <defs>
        <linearGradient id="val-v" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5A0A16" />
          <stop offset="60%" stopColor="#A51F30" />
          <stop offset="100%" stopColor="#5A0A16" />
        </linearGradient>
        <linearGradient id="val-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F6D488" />
          <stop offset="100%" stopColor={GOLD_DEEP} />
        </linearGradient>
      </defs>
      <path d={`M0 320 H1080 V340 ${swags.map((i) => `Q${(swags.length - i - 0.5) * sw} 470 ${(swags.length - i - 1) * sw} 340`).join(" ")} Z`} fill="url(#val-v)" />
      {swags.map((i) => (
        <g key={i}>
          <path d={`M${i * sw + 20} 346 Q${i * sw + sw / 2} 430 ${(i + 1) * sw - 20} 346`} stroke="rgba(30,0,6,0.45)" strokeWidth={5} fill="none" />
          <path d={`M${i * sw + 40} 352 Q${i * sw + sw / 2} 402 ${(i + 1) * sw - 40} 352`} stroke="rgba(255,120,130,0.22)" strokeWidth={4} fill="none" />
        </g>
      ))}
      <path d={d} stroke="url(#val-g)" strokeWidth={12} fill="none" />
      <path d={d} stroke="rgba(60,30,0,0.6)" strokeWidth={3} fill="none" strokeDasharray="2 6" transform="translate(0 9)" />
      {swags.slice(1).map((i) => (
        <g key={`t${i}`} transform={`translate(${i * sw} 330)`}>
          <path d="M-14 0 H14 L10 18 H-10 Z" fill="url(#val-g)" />
          <path d="M-12 18 Q0 14 12 18 L16 84 Q0 92 -16 84 Z" fill="url(#val-g)" />
          <path d="M-12 30 V80 M-6 30 V84 M0 30 V86 M6 30 V84 M12 30 V80" stroke="rgba(70,40,0,0.55)" strokeWidth={2} />
        </g>
      ))}
    </svg>
  );
};

const Rosette: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: 8 }, (_, i) => (
      <ellipse key={i} cx={0} cy={-r * 0.55} rx={r * 0.26} ry={r * 0.5} transform={`rotate(${i * 45})`} fill="url(#pc-gold)" stroke="rgba(50,22,0,0.6)" strokeWidth={1.5} />
    ))}
    <circle cx={0} cy={0} r={r * 0.28} fill="#6E4413" stroke="url(#pc-gold)" strokeWidth={3} />
  </g>
);

export const Proscenium: React.FC = () => (
  <>
    <Img src={staticFile(`${TEX}/wood.jpg`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(10,3,0,0.5) 0%, rgba(10,3,0,0.05) 18%, rgba(10,3,0,0) 70%, rgba(10,3,0,0.55) 100%)" }} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="pc-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FBE3A0" />
          <stop offset="45%" stopColor={GOLD} />
          <stop offset="100%" stopColor="#6E4413" />
        </linearGradient>
      </defs>
      <path d="M40 300 C40 120 300 70 540 70 C780 70 1040 120 1040 300" stroke="url(#pc-gold)" strokeWidth={10} fill="none" />
      <path d="M58 300 C58 140 310 92 540 92 C770 92 1022 140 1022 300" stroke="rgba(30,10,0,0.7)" strokeWidth={4} fill="none" />
      <g transform="translate(540 128)">
        <path d="M-150 60 Q-150 -60 0 -78 Q150 -60 150 60 Z" fill="#3A1A08" stroke="url(#pc-gold)" strokeWidth={8} />
        <circle cx={0} cy={8} r={44} fill="none" stroke="url(#pc-gold)" strokeWidth={6} />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M0 -56 L7 -74 L-7 -74 Z" transform={`rotate(${i * 30 - 90 + 15}) translate(0 0)`} fill="url(#pc-gold)" />
        ))}
        <path d="M-18 0 Q0 -30 18 0 Q0 30 -18 0 Z" fill="url(#pc-gold)" />
      </g>
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${540 + side * 300} 170) scale(${side} 1)`}>
          <path d="M0 0 C60 -60 160 -40 170 20 C176 70 120 90 96 60 C80 40 100 14 122 26" stroke="url(#pc-gold)" strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M0 0 C-30 40 10 80 60 70" stroke="url(#pc-gold)" strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M40 -26 Q70 -70 120 -60" stroke="url(#pc-gold)" strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      ))}
      <Rosette x={96} y={200} r={40} />
      <Rosette x={984} y={200} r={40} />
      <rect x={104} y={250} width={872} height={86} rx={10} fill="#1C0B04" stroke="url(#pc-gold)" strokeWidth={5} />
      <rect x={114} y={259} width={852} height={68} rx={6} fill="none" stroke="rgba(0,0,0,0.6)" strokeWidth={3} />
      <rect x={STAGE.x0 - 14} y={STAGE.y0 - 14} width={SW + 28} height={SH + 28} fill="none" stroke="url(#pc-gold)" strokeWidth={10} />
      <rect x={STAGE.x0 - 24} y={STAGE.y0 - 24} width={SW + 48} height={SH + 48} fill="none" stroke="rgba(25,8,0,0.8)" strokeWidth={6} />
      <rect x={0} y={1512} width={1080} height={62} fill="#3B1C0A" />
      <rect x={0} y={1512} width={1080} height={10} fill="url(#pc-gold)" />
      <rect x={0} y={1566} width={1080} height={8} fill="url(#pc-gold)" />
      {Array.from({ length: 11 }, (_, i) => (
        <Rosette key={i} x={50 + i * 98} y={1543} r={17} />
      ))}
    </svg>
  </>
);

export const Footlights: React.FC<{ f: number }> = ({ f }) => (
  <>
    {[150, 345, 540, 735, 930].map((x, i) => {
      const fl = 1 + 0.08 * Math.sin(f * 0.9 + i * 1.7) + 0.05 * Math.sin(f * 2.3 + i);
      return (
        <div key={x} style={{ position: "absolute", left: x - 60, top: 1520, width: 120, height: 170 }}>
          <div style={{ position: "absolute", left: -40, top: -70, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,190,90,0.45), rgba(255,160,60,0.12) 60%, rgba(255,150,50,0) 100%)", opacity: 0.8 * fl }} />
          <div style={{ position: "absolute", left: 50, top: 8, width: 20, height: 40 * fl, borderRadius: "50% 50% 45% 45% / 70% 70% 30% 30%", background: "radial-gradient(ellipse at 50% 75%, #FFFBE6 0%, #FFD36A 45%, #F08A20 80%, rgba(240,120,20,0) 100%)", transform: `translateY(${-(fl - 1) * 30}px) rotate(${Math.sin(f * 0.6 + i) * 4}deg)`, transformOrigin: "50% 100%" }} />
          <div style={{ position: "absolute", left: 24, top: 46, width: 72, height: 26, borderRadius: "0 0 40px 40px", background: `linear-gradient(180deg, #F3D07E, ${GOLD} 40%, #5E3A10)`, boxShadow: "3px 6px 8px rgba(0,0,0,0.55)" }} />
          <div style={{ position: "absolute", left: 50, top: 70, width: 20, height: 40, background: `linear-gradient(90deg, #6E4413, ${GOLD}, #6E4413)` }} />
          <div style={{ position: "absolute", left: 30, top: 106, width: 60, height: 14, borderRadius: 7, background: `linear-gradient(180deg, ${GOLD}, #5E3A10)` }} />
        </div>
      );
    })}
  </>
);

export const Audience: React.FC<{ f: number }> = ({ f }) => {
  const heads = [
    { x: 60, y: 1790, r: 70 },
    { x: 230, y: 1760, r: 62 },
    { x: 400, y: 1800, r: 74, hat: true },
    { x: 590, y: 1770, r: 64 },
    { x: 770, y: 1795, r: 72 },
    { x: 950, y: 1765, r: 66, hat: true },
    { x: 1080, y: 1800, r: 70 },
  ];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="aud-apron" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5B0C18" />
          <stop offset="100%" stopColor="#1E0306" />
        </linearGradient>
      </defs>
      <path d={`M0 1574 H1080 V1700 ${Array.from({ length: 9 }, (_, i) => `Q${1080 - i * 120 - 60} 1740 ${1080 - (i + 1) * 120} 1700`).join(" ")} Z`} fill="url(#aud-apron)" />
      <path d={Array.from({ length: 9 }, (_, i) => `M${i * 120} 1700 Q${i * 120 + 60} 1740 ${(i + 1) * 120} 1700`).join(" ")} stroke={GOLD} strokeWidth={6} fill="none" />
      {heads.map((h, i) => {
        const bob = Math.sin(f * 0.05 + i * 1.3) * 3;
        return (
          <g key={i} transform={`translate(${h.x} ${h.y + bob})`}>
            <path d={`M${-h.r * 2.1} 200 Q${-h.r * 1.9} ${h.r * 0.9} 0 ${h.r * 0.8} Q${h.r * 1.9} ${h.r * 0.9} ${h.r * 2.1} 200 Z`} fill="#0A0402" />
            <ellipse cx={0} cy={0} rx={h.r * 0.82} ry={h.r} fill="#0A0402" />
            <path d={`M${-h.r * 0.7} ${-h.r * 0.5} Q0 ${-h.r * 1.18} ${h.r * 0.7} ${-h.r * 0.5}`} stroke="rgba(255,170,80,0.35)" strokeWidth={4} fill="none" />
            {h.hat ? <path d={`M${-h.r * 1.4} ${-h.r * 0.55} H${h.r * 1.4} L${h.r * 0.8} ${-h.r * 0.75} L${h.r * 0.7} ${-h.r * 1.5} H${-h.r * 0.7} L${-h.r * 0.8} ${-h.r * 0.75} Z`} fill="#0A0402" /> : null}
          </g>
        );
      })}
    </svg>
  );
};

export const Surtitle: React.FC<{ f: number; words: Word[]; voAt: number; hide: [number, number][] }> = ({ f, words, voAt, hide }) => {
  const idle = (
    <div style={{ position: "absolute", left: 114, top: 259, width: 852, height: 68, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
      <div style={{ width: 220, height: 3, background: `linear-gradient(90deg, rgba(215,166,70,0), ${GOLD})` }} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 16, height: 16, transform: "rotate(45deg)", background: GOLD, opacity: i === 1 ? 1 : 0.7 }} />
      ))}
      <div style={{ width: 220, height: 3, background: `linear-gradient(90deg, ${GOLD}, rgba(215,166,70,0))` }} />
    </div>
  );
  if (hide.some(([a, b]) => f >= a && f < b)) return idle;
  const t = f / 30 - voAt;
  const chunks = chunkWords(words, 5);
  const cur = chunks.find((c, k) => t >= c.words[0]!.start - 0.08 && (k === chunks.length - 1 ? t <= c.words[c.words.length - 1]!.end + 0.6 : t < chunks[k + 1]!.words[0]!.start - 0.08));
  if (!cur) return idle;
  const startF = Math.round((cur.words[0]!.start - 0.08 + voAt) * 30);
  const p = tween(f, startF, startF + 5);
  const text = cur.words.map((w) => w.text).join(" ");
  const size = Math.min(54, Math.floor(820 / (text.length * 0.5)));
  return (
    <div style={{ position: "absolute", left: 114, top: 259, width: 852, height: 68, display: "flex", alignItems: "center", justifyContent: "center", opacity: p, overflow: "hidden" }}>
      <div style={{ fontFamily: FONT.display, fontWeight: 620, fontSize: Math.max(46, size), letterSpacing: "-0.02em", whiteSpace: "nowrap", transform: `translateY(${(1 - p) * 8}px)` }}>
        {cur.words.map((w, k) => (
          <span key={k} style={{ color: t >= w.start - 0.03 ? "#FCE7BC" : "rgba(252,231,188,0.38)" }}>
            {w.text.replace(/=.*$/u, "")}
            {k < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

export const PaintedBoard: React.FC<{ f: number; x: number; y: number; w: number; h: number; down: number; children: ReactNode; ropeTop?: number; swayAt?: number }> = ({ f, x, y, w, h, down, children, ropeTop = 240, swayAt = 0 }) => {
  if (down <= 0.001) return null;
  const off = (1 - down) * -(y + h + 80);
  const sway = swing(f, swayAt, 1.6, 0.22, 0.05) + Math.sin(f * 0.045) * 0.5;
  const ropeLen = y - ropeTop;
  return (
    <div style={{ position: "absolute", left: x, top: y + off, width: w, height: h, transform: `rotate(${sway}deg)`, transformOrigin: `50% ${-ropeLen}px` }}>
      {[0.16, 0.84].map((k) => (
        <div key={k} style={{ position: "absolute", left: w * k - 5, top: -ropeLen - 400, width: 10, height: ropeLen + 412, background: "repeating-linear-gradient(170deg, #C9A46A 0 6px, #7A5A2E 6px 10px)", boxShadow: "3px 0 4px rgba(0,0,0,0.35)" }} />
      ))}
      <div style={{ position: "absolute", inset: 0, borderRadius: 14, backgroundImage: `url(${staticFile(`${TEX}/wood.jpg`)})`, backgroundSize: "1080px 1920px", boxShadow: "14px 22px 30px rgba(20,6,0,0.55), inset 0 0 0 3px rgba(0,0,0,0.4)" }} />
      <div style={{ position: "absolute", inset: 16, borderRadius: 8, border: `6px solid ${GOLD}`, boxShadow: "inset 0 0 0 2px rgba(80,40,0,0.6), 0 0 0 2px rgba(60,30,0,0.6)" }} />
      <div style={{ position: "absolute", inset: 28, borderRadius: 4, background: `radial-gradient(ellipse 90% 80% at 35% 30%, #FBF0D6 0%, ${CREAM} 55%, #DCC499 100%)`, overflow: "hidden" }}>{children}</div>
    </div>
  );
};

export const TheatreStage: React.FC<{ f: number; curtain: number; cam: { s: number; x: number; y: number }; jolt?: { x: number; y: number }; screen: ReactNode; front?: ReactNode; caption?: ReactNode }> = ({ f, curtain, cam, jolt = { x: 0, y: 0 }, screen, front, caption }) => (
  <AbsoluteFill style={{ background: "#1A0904", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${540 + jolt.x}px, ${960 + jolt.y}px) scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)` }}>
      <Proscenium />
      {screen}
      <Footlights f={f} />
      <Audience f={f} />
      <Curtains f={f} open={curtain} />
      <Valance />
      {caption}
      {front}
    </div>
  </AbsoluteFill>
);

export const ease = (f: number, a: number, b: number) => tween(f, a, b, EASE.inOut);
