import type { CSSProperties, ReactNode } from "react";
import { Img, random, staticFile } from "remotion";
import { EASE, FONT, keys, snap, tween } from "./premium";

export type Vec = [number, number];

export const FG = {
  ink: "#120F1C",
  paper: "#F6EDD8",
  paperShade: "#D9C8A6",
  paperFlap: "#EADBB9",
  gold: "#F7C948",
  goldDeep: "#B9821B",
  bar: "#FFD23F",
  barLow: "#FF3B30",
  trail: "#FFF4E0",
  spam: "#E8322B",
  spamHot: "#FF5A48",
  good: "#2EE08A",
  goodDeep: "#12955A",
  steel: "#4B5468",
  steelShade: "#2D3343",
  steelLight: "#7D89A3",
  visor: "#FF3B30",
  calm: "#45F0A0",
  hudPanel: "#0F0C1B",
  teal: "#19C6B4",
  amber: "#FFAE1F",
  violet: "#9D6BFF",
  red: "#E8453C",
};

export const DISPLAY = `"${FONT.display}"`;
export const UI = `"${FONT.ui}"`;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export type HitStop = [number, number];

export const frozen = (f: number, stops: HitStop[]) => {
  for (const [at, len] of stops) if (f >= at && f < at + len) return at;
  return f;
};

export type Shake = { at: number; amp: number; len: number };

export const shakeAt = (f: number, shakes: Shake[]): Vec => {
  let x = 0;
  let y = 0;
  for (const s of shakes) {
    const t = f - s.at;
    if (t < 0 || t > s.len) continue;
    const k = s.amp * (1 - t / s.len) ** 2;
    x += (random(`sx${s.at}-${f}`) - 0.5) * 2 * k;
    y += (random(`sy${s.at}-${f}`) - 0.5) * 2 * k;
  }
  return [x, y];
};

export type Face = "fierce" | "strain" | "hurt" | "ko" | "happy" | "calm" | "worried";

export type BrawlerPose = { bx: number; by: number; rot: number; sx: number; sy: number; fg: Vec; bg: Vec; ff: Vec; bf: Vec };

export const POSE: Record<string, BrawlerPose> = {
  stance: { bx: 0, by: -238, rot: 5, sx: 1, sy: 1, fg: [150, -12], bg: [88, -62], ff: [62, 0], bf: [-74, 0] },
  guard: { bx: -6, by: -232, rot: 2, sx: 1, sy: 1, fg: [118, -54], bg: [84, -86], ff: [64, 0], bf: [-78, 0] },
  charge: { bx: -26, by: -200, rot: -10, sx: 1.04, sy: 0.95, fg: [70, 74], bg: [-36, 64], ff: [96, 0], bf: [-104, 0] },
  thrust: { bx: 34, by: -226, rot: 12, sx: 1.02, sy: 0.98, fg: [238, -26], bg: [218, 22], ff: [126, 0], bf: [-118, 0] },
  jab: { bx: 22, by: -236, rot: 9, sx: 1, sy: 1, fg: [252, -34], bg: [86, -66], ff: [92, 0], bf: [-80, 0] },
  hurt: { bx: -34, by: -222, rot: -20, sx: 1, sy: 1, fg: [54, -96], bg: [-28, -74], ff: [44, 0], bf: [-96, 0] },
  fly: { bx: 0, by: -230, rot: -34, sx: 1, sy: 1, fg: [-120, -150], bg: [-60, 130], ff: [120, -60], bf: [40, -30] },
  splat: { bx: 0, by: -230, rot: 0, sx: 1.12, sy: 0.9, fg: [176, -126], bg: [-176, -112], ff: [96, 10], bf: [-96, 10] },
  ko: { bx: 0, by: -120, rot: -14, sx: 1.04, sy: 0.92, fg: [130, 92], bg: [-130, 98], ff: [120, 0], bf: [-70, 0] },
  win: { bx: 0, by: -248, rot: -3, sx: 1, sy: 1, fg: [56, -238], bg: [-96, -30], ff: [58, 0], bf: [-66, 0] },
  cheer: { bx: 0, by: -252, rot: 0, sx: 1, sy: 1, fg: [104, -226], bg: [-104, -226], ff: [64, 0], bf: [-64, 0] },
  sit: { bx: 0, by: -196, rot: -4, sx: 1, sy: 1, fg: [96, 40], bg: [-80, 50], ff: [96, 0], bf: [-40, 0] },
  thumb: { bx: 0, by: -196, rot: -2, sx: 1, sy: 1, fg: [118, -96], bg: [-80, 50], ff: [96, 0], bf: [-40, 0] },
  bow: { bx: 10, by: -214, rot: 22, sx: 1, sy: 1, fg: [96, 40], bg: [30, 50], ff: [60, 0], bf: [-70, 0] },
  rest: { bx: 0, by: -236, rot: 0, sx: 1, sy: 1, fg: [64, 36], bg: [-64, 40], ff: [58, 0], bf: [-58, 0] },
};

const mixVec = (a: Vec, b: Vec, t: number): Vec => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

export const mixPose = (a: BrawlerPose, b: BrawlerPose, t: number): BrawlerPose => ({
  bx: lerp(a.bx, b.bx, t),
  by: lerp(a.by, b.by, t),
  rot: lerp(a.rot, b.rot, t),
  sx: lerp(a.sx, b.sx, t),
  sy: lerp(a.sy, b.sy, t),
  fg: mixVec(a.fg, b.fg, t),
  bg: mixVec(a.bg, b.bg, t),
  ff: mixVec(a.ff, b.ff, t),
  bf: mixVec(a.bf, b.bf, t),
});

export type PoseKey = [number, keyof typeof POSE | BrawlerPose, number?];

export const poseAt = (g: number, ks: PoseKey[], ease = EASE.out): BrawlerPose => {
  const get = (k: PoseKey) => (typeof k[1] === "string" ? POSE[k[1]]! : k[1]);
  if (g <= ks[0]![0]) return get(ks[0]!);
  for (let i = 1; i < ks.length; i++) {
    const k = ks[i]!;
    if (g < k[0]) {
      const dur = k[2] ?? 8;
      const t = clamp01((g - (k[0] - dur)) / dur);
      return g < k[0] - dur ? get(ks[i - 1]!) : mixPose(get(ks[i - 1]!), get(k), ease(t));
    }
  }
  return get(ks[ks.length - 1]!);
};

export const breathe = (p: BrawlerPose, g: number, amt = 1, seed = 0): BrawlerPose => {
  const s = Math.sin(((g + seed) / 15) * Math.PI) * amt;
  return { ...p, by: p.by + s * 5, fg: [p.fg[0], p.fg[1] + s * 6], bg: [p.bg[0], p.bg[1] + s * 4] };
};

const rot = ([x, y]: Vec, deg: number): Vec => {
  const r = (deg * Math.PI) / 180;
  return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
};

const limb = (a: Vec, b: Vec, bend: number) => {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const cx = mx + (-dy / len) * bend * len * 0.28;
  const cy = my + (dx / len) * bend * len * 0.28;
  return `M${a[0]} ${a[1]} Q${cx} ${cy} ${b[0]} ${b[1]}`;
};

const Limb: React.FC<{ a: Vec; b: Vec; bend: number; w: number; color: string }> = ({ a, b, bend, w, color }) => {
  const d = limb(a, b, bend);
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={FG.ink} strokeWidth={w + 13} />
      <path d={d} stroke={color} strokeWidth={w} />
    </g>
  );
};

const Glove: React.FC<{ at: Vec; from: Vec; color: string; shade: string; size?: number }> = ({ at, from, color, shade, size = 1 }) => {
  const ang = (Math.atan2(at[1] - from[1], at[0] - from[0]) * 180) / Math.PI;
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${ang}) scale(${size})`}>
      <rect x={-46} y={-30} width={22} height={60} rx={8} fill="#FFFFFF" stroke={FG.ink} strokeWidth={7} />
      <ellipse cx={8} cy={0} rx={48} ry={44} fill={shade} stroke={FG.ink} strokeWidth={7} />
      <ellipse cx={3} cy={-6} rx={40} ry={34} fill={color} />
      <ellipse cx={-6} cy={-18} rx={15} ry={9} fill="#FFFFFF" opacity={0.55} />
      <ellipse cx={-6} cy={30} rx={20} ry={14} fill={color} stroke={FG.ink} strokeWidth={6} />
      <ellipse cx={8} cy={0} rx={48} ry={44} fill="none" stroke={FG.ink} strokeWidth={7} />
    </g>
  );
};

const Shoe: React.FC<{ at: Vec; color: string }> = ({ at, color }) => (
  <g transform={`translate(${at[0]} ${at[1]})`}>
    <path d="M-42 -2 Q-44 -40 -6 -42 Q30 -42 52 -18 Q62 -4 56 4 L-40 4 Z" fill={color} stroke={FG.ink} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-40 -6 L56 -6" stroke="#FFFFFF" strokeWidth={8} opacity={0.9} />
  </g>
);

const Eyes: React.FC<{ face: Face; blink: number; look: number }> = ({ face, blink, look }) => {
  const open = face === "ko" ? 0 : 1 - blink;
  const eye = (cx: number) => {
    if (face === "ko")
      return (
        <g key={cx} stroke={FG.ink} strokeWidth={8} strokeLinecap="round">
          <path d={`M${cx - 13} ${-13} L${cx + 13} ${13} M${cx + 13} ${-13} L${cx - 13} ${13}`} />
        </g>
      );
    if (face === "happy")
      return <path key={cx} d={`M${cx - 18} 6 Q${cx} -16 ${cx + 18} 6`} fill="none" stroke={FG.ink} strokeWidth={8} strokeLinecap="round" />;
    return (
      <g key={cx}>
        <ellipse cx={cx} cy={0} rx={17} ry={22 * Math.max(0.08, open)} fill="#FFFFFF" stroke={FG.ink} strokeWidth={6} />
        {open > 0.3 && <circle cx={cx + 5 + look * 4} cy={face === "hurt" || face === "worried" ? -2 : 3} r={9} fill={FG.ink} />}
      </g>
    );
  };
  const brow = (cx: number, side: 1 | -1) => {
    const tilt = face === "fierce" || face === "strain" ? 12 : face === "hurt" || face === "worried" ? -10 : face === "calm" ? 0 : -4;
    if (face === "ko") return null;
    return <path key={`b${cx}`} d={`M${cx - 20} ${-34 - tilt * side * 0.5} L${cx + 20} ${-34 + tilt * side * 0.5}`} stroke={FG.ink} strokeWidth={9} strokeLinecap="round" />;
  };
  const mouth =
    face === "happy" ? (
      <path d="M8 40 Q38 70 68 40 Z" fill="#7A1F2A" stroke={FG.ink} strokeWidth={6} strokeLinejoin="round" />
    ) : face === "strain" ? (
      <g>
        <rect x={10} y={36} width={56} height={22} rx={6} fill="#FFFFFF" stroke={FG.ink} strokeWidth={6} />
        <path d="M24 36 V58 M38 36 V58 M52 36 V58" stroke={FG.ink} strokeWidth={4} />
      </g>
    ) : face === "hurt" || face === "ko" ? (
      <ellipse cx={40} cy={48} rx={14} ry={16} fill="#7A1F2A" stroke={FG.ink} strokeWidth={6} />
    ) : face === "worried" ? (
      <path d="M16 52 Q30 40 40 50 Q52 60 64 48" fill="none" stroke={FG.ink} strokeWidth={7} strokeLinecap="round" />
    ) : face === "calm" ? (
      <path d="M22 46 Q40 56 58 46" fill="none" stroke={FG.ink} strokeWidth={7} strokeLinecap="round" />
    ) : (
      <path d="M18 48 L60 44" stroke={FG.ink} strokeWidth={8} strokeLinecap="round" />
    );
  return (
    <g>
      {eye(0)}
      {eye(62)}
      {brow(0, -1)}
      {brow(62, 1)}
      {mouth}
    </g>
  );
};

export type BrawlerLook = { glove: string; gloveShade: string; shoe: string; flap: string; stamp: string; seal?: string };

export const LOOKS: Record<string, BrawlerLook> = {
  main: { glove: FG.red, gloveShade: "#A92A25", shoe: "#2B3A67", flap: FG.paperFlap, stamp: "#2F6BD8", seal: "#C0262B" },
  teal: { glove: FG.teal, gloveShade: "#0D8075", shoe: "#183B44", flap: "#7FE3D8", stamp: FG.teal },
  amber: { glove: FG.amber, gloveShade: "#B9700A", shoe: "#4A2A12", flap: "#FFD487", stamp: FG.amber },
  violet: { glove: FG.violet, gloveShade: "#5E3BB8", shoe: "#2C1D57", flap: "#C9B2FF", stamp: FG.violet },
};

export const Brawler: React.FC<{
  x: number;
  y: number;
  scale?: number;
  pose: BrawlerPose;
  look: BrawlerLook;
  face: Face;
  blink?: number;
  flip?: boolean;
  flapOpen?: number;
  bandage?: boolean;
  spin?: number;
  tint?: string;
  tintAmt?: number;
  children?: ReactNode;
}> = ({ x, y, scale = 1, pose, look, face, blink = 0, flip = false, flapOpen = 0, bandage = false, spin = 0, tint, tintAmt = 0, children }) => {
  const W = 262;
  const H = 194;
  const body: Vec = [pose.bx, pose.by];
  const r = pose.rot + spin;
  const at = (p: Vec): Vec => {
    const q = rot([p[0] * pose.sx, p[1] * pose.sy], r);
    return [body[0] + q[0], body[1] + q[1]];
  };
  const shF = at([96, 26]);
  const shB = at([-98, 20]);
  const hipF = at([52, 84]);
  const hipB = at([-56, 84]);
  const gF: Vec = [body[0] + pose.fg[0], body[1] + pose.fg[1]];
  const gB: Vec = [body[0] + pose.bg[0], body[1] + pose.bg[1]];
  const legC = FG.paper;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <Limb a={shB} b={gB} bend={-0.6} w={20} color={FG.paperShade} />
      <Glove at={gB} from={shB} color={look.gloveShade} shade={look.gloveShade} size={0.94} />
      <Limb a={hipB} b={[pose.bf[0], pose.bf[1] - 30]} bend={0.3} w={22} color={FG.paperShade} />
      <Shoe at={pose.bf} color={look.shoe} />
      <g transform={`translate(${body[0]} ${body[1]}) rotate(${r}) scale(${pose.sx} ${pose.sy})`}>
        <rect x={-W / 2 + 8} y={-H / 2 + 10} width={W} height={H} rx={24} fill="rgba(10,6,20,0.35)" />
        <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={24} fill={FG.paperShade} stroke={FG.ink} strokeWidth={8} />
        <path d={`M${-W / 2 + 4} ${-H / 2 + 20} Q${-W / 2 + 4} ${-H / 2 + 4} ${-W / 2 + 24} ${-H / 2 + 4} L${W / 2 - 30} ${-H / 2 + 4} L${W / 2 - 46} ${H / 2 - 22} L${-W / 2 + 4} ${H / 2 - 16} Z`} fill={FG.paper} />
        <path d={`M${-W / 2 + 16} ${H / 2 - 8} L-30 ${30} M${W / 2 - 16} ${H / 2 - 8} L40 ${30}`} stroke={FG.paperShade} strokeWidth={6} strokeLinecap="round" />
        <g transform={`translate(0 ${-H / 2}) scale(1 ${1 - flapOpen * 2})`}>
          <path d={`M${-W / 2 + 6} 6 L6 ${H * 0.44} L${W / 2 - 6} 6 Z`} fill={look.flap} stroke={FG.ink} strokeWidth={7} strokeLinejoin="round" />
          <path d={`M${-W / 2 + 22} 14 L6 ${H * 0.4}`} stroke="#FFFFFF" strokeWidth={5} opacity={0.6} strokeLinecap="round" />
        </g>
        {look.seal && flapOpen < 0.3 && (
          <g transform={`translate(6 ${-H / 2 + H * 0.4})`}>
            <path d="M-22 -4 Q-24 -22 -4 -24 Q18 -26 22 -6 Q26 14 6 22 Q-20 24 -22 -4 Z" fill={look.seal} stroke={FG.ink} strokeWidth={5} />
            <path d="M-8 -8 L0 6 L8 -8" fill="none" stroke="#FFD9C9" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
        <g transform={`translate(${W / 2 - 66} ${H / 2 - 70})`}>
          <rect x={0} y={0} width={44} height={52} rx={4} fill="#FFFFFF" stroke={FG.ink} strokeWidth={5} />
          <rect x={7} y={7} width={30} height={38} rx={2} fill={look.stamp} />
          <circle cx={22} cy={22} r={8} fill="#FFFFFF" opacity={0.7} />
        </g>
        <g transform="translate(2 26)">
          <Eyes face={face} blink={blink} look={face === "calm" ? 0 : 1} />
        </g>
        {bandage && (
          <g transform="translate(-74 -6) rotate(-18)">
            <rect x={-30} y={-12} width={60} height={24} rx={8} fill="#F2D3B0" stroke={FG.ink} strokeWidth={5} />
            <path d="M-8 -12 V12 M8 -12 V12" stroke="#C9A27C" strokeWidth={3} />
          </g>
        )}
        {tint && tintAmt > 0 && <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={24} fill={tint} opacity={tintAmt} />}
        {children}
      </g>
      <Limb a={hipF} b={[pose.ff[0], pose.ff[1] - 30]} bend={-0.3} w={22} color={FG.paper} />
      <Shoe at={pose.ff} color={look.shoe} />
      <Limb a={shF} b={gF} bend={0.55} w={20} color={legC} />
      <Glove at={gF} from={shF} color={look.glove} shade={look.gloveShade} />
    </g>
  );
};

export type BotPose = { lean: number; dx: number; dy: number; shield: Vec; shieldRot: number; fist: Vec; crouch: number };

export const BOT: Record<string, BotPose> = {
  idle: { lean: 0, dx: 0, dy: 0, shield: [-250, -430], shieldRot: -4, fist: [210, -380], crouch: 0 },
  block: { lean: -6, dx: -10, dy: 6, shield: [-268, -470], shieldRot: 0, fist: [170, -430], crouch: 10 },
  braced: { lean: -10, dx: -24, dy: 16, shield: [-262, -456], shieldRot: 4, fist: [150, -420], crouch: 24 },
  windup: { lean: 8, dx: 30, dy: 10, shield: [-150, -440], shieldRot: -10, fist: [250, -440], crouch: 18 },
  bash: { lean: -16, dx: -120, dy: 0, shield: [-420, -450], shieldRot: 8, fist: [110, -420], crouch: 0 },
  lowered: { lean: 2, dx: 0, dy: 0, shield: [-196, -250], shieldRot: -14, fist: [200, -330], crouch: 0 },
  open: { lean: 4, dx: 0, dy: 0, shield: [-196, -236], shieldRot: -18, fist: [220, -300], crouch: 0 },
  kneel: { lean: 6, dx: 0, dy: 60, shield: [-200, -150], shieldRot: -40, fist: [210, -220], crouch: 60 },
};

export const botAt = (g: number, ks: [number, keyof typeof BOT, number?][], ease = EASE.out): BotPose => {
  if (g <= ks[0]![0]) return BOT[ks[0]![1]]!;
  for (let i = 1; i < ks.length; i++) {
    const [at, name, dur = 8] = ks[i]!;
    if (g < at) {
      const a = BOT[ks[i - 1]![1]]!;
      const b = BOT[name]!;
      const t = g < at - dur ? 0 : ease(clamp01((g - (at - dur)) / dur));
      return {
        lean: lerp(a.lean, b.lean, t),
        dx: lerp(a.dx, b.dx, t),
        dy: lerp(a.dy, b.dy, t),
        shield: mixVec(a.shield, b.shield, t),
        shieldRot: lerp(a.shieldRot, b.shieldRot, t),
        fist: mixVec(a.fist, b.fist, t),
        crouch: lerp(a.crouch, b.crouch, t),
      };
    }
  }
  return BOT[ks[ks.length - 1]![1]]!;
};

const holes = (x: number, y: number, cols: number, rows: number, gap: number, r: number, color: string) => {
  const out: ReactNode[] = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) out.push(<circle key={`${i}-${j}`} cx={x + i * gap + (j % 2) * (gap / 2)} cy={y + j * gap * 0.86} r={r} fill={color} />);
  return out;
};

export const ShieldBot: React.FC<{
  x: number;
  y: number;
  scale?: number;
  pose: BotPose;
  visor: string;
  narrow?: number;
  slot?: number;
  glow?: number;
  breath?: number;
  rim?: string;
}> = ({ x, y, scale = 1, pose, visor, narrow = 0, slot = 0, glow = 1, breath = 0, rim = "#8FD6FF" }) => {
  const c = pose.crouch;
  const by = -c + breath * 4;
  const torso = `translate(${pose.dx} ${pose.dy + by}) rotate(${pose.lean} 0 -320)`;
  const shoulderF: Vec = [pose.dx - 196, pose.dy + by - 560];
  const shoulderB: Vec = [pose.dx + 200, pose.dy + by - 556];
  const shield: Vec = [pose.shield[0] + pose.dx, pose.shield[1] + pose.dy + by];
  const fist: Vec = [pose.fist[0] + pose.dx, pose.fist[1] + pose.dy + by];
  const vh = 30 * (1 - narrow * 0.7);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={pose.dx * 0.5} cy={6} rx={250} ry={26} fill="rgba(0,0,0,0.45)" />
      <Limb a={[pose.dx + 260, pose.dy + by - 520]} b={[fist[0], fist[1]]} bend={0.4} w={62} color={FG.steelShade} />
      <g transform={`translate(${fist[0]} ${fist[1]})`}>
        <rect x={-66} y={-62} width={132} height={124} rx={30} fill={FG.steelShade} stroke={FG.ink} strokeWidth={9} />
        <path d="M-40 -60 V-20 M-4 -62 V-20 M32 -60 V-20" stroke={FG.ink} strokeWidth={6} />
      </g>
      {[-1, 1].map((s) => {
        const hip: Vec = [pose.dx + s * 72, pose.dy + by - 300];
        const knee: Vec = [pose.dx * 0.6 + s * 96, -150 - c * 0.3];
        const foot: Vec = [pose.dx * 0.4 + s * 104, -46];
        return (
          <g key={s}>
            <Limb a={hip} b={knee} bend={0} w={88} color={s < 0 ? FG.steel : FG.steelShade} />
            <Limb a={knee} b={foot} bend={0} w={76} color={s < 0 ? FG.steel : FG.steelShade} />
            <circle cx={knee[0]} cy={knee[1]} r={40} fill={FG.steelLight} stroke={FG.ink} strokeWidth={8} />
            <path d={`M${foot[0] - 96} 0 L${foot[0] - 80} -66 L${foot[0] + 70} -66 L${foot[0] + 92} 0 Z`} fill={s < 0 ? FG.steel : FG.steelShade} stroke={FG.ink} strokeWidth={9} strokeLinejoin="round" />
            <path d={`M${foot[0] - 90} -16 L${foot[0] + 88} -16`} stroke="#F2B630" strokeWidth={8} />
          </g>
        );
      })}
      <g transform={torso}>
        <rect x={-132} y={-338} width={264} height={70} rx={16} fill={FG.steelShade} stroke={FG.ink} strokeWidth={9} />
        <path d="M-236 -668 L236 -668 Q250 -668 246 -650 L166 -340 L-166 -340 L-246 -650 Q-250 -668 -236 -668 Z" fill={FG.steel} stroke={FG.ink} strokeWidth={10} strokeLinejoin="round" />
        <path d="M120 -668 L236 -668 Q250 -668 246 -650 L166 -340 L80 -340 Z" fill={FG.steelShade} />
        <path d="M-222 -652 L-150 -652 L-190 -470 Z" fill={FG.steelLight} opacity={0.55} />
        <path d="M246 -650 L166 -340" stroke={rim} strokeWidth={6} opacity={0.75} />
        <rect x={-136} y={-590} width={272} height={196} rx={26} fill="#1B2030" stroke={FG.ink} strokeWidth={8} />
        {holes(-112, -566, 8, 7, 32, 9, "#0A0C14")}
        <rect x={-104} y={-506} width={208} height={36} rx={10} fill={slot > 0 ? FG.calm : "#05060A"} opacity={slot > 0 ? 0.25 + slot * 0.75 : 1} stroke={FG.ink} strokeWidth={6} />
        <path d="M-152 -372 L152 -372" stroke="#F2B630" strokeWidth={22} />
        <path d="M-140 -372 l18 -11 m22 22 l36 -22 m22 22 l36 -22 m22 22 l36 -22 m22 22 l36 -22 m22 22 l36 -22 m22 22 l36 -22" stroke={FG.ink} strokeWidth={9} />
        {[-210, 210].map((rx) => [-640, -360].map((ry) => <circle key={`${rx}${ry}`} cx={rx * (ry < -500 ? 1 : 0.7)} cy={ry} r={8} fill={FG.steelLight} stroke={FG.ink} strokeWidth={4} />))}
        <g transform="translate(-14 -720)">
          <rect x={-104} y={-84} width={208} height={140} rx={30} fill={FG.steel} stroke={FG.ink} strokeWidth={9} />
          <path d="M40 -84 L74 -84 Q104 -84 104 -54 L104 26 Q104 56 74 56 L40 56 Z" fill={FG.steelShade} />
          <rect x={-90} y={-30 - vh / 2} width={150} height={vh} rx={vh / 2} fill={visor} stroke={FG.ink} strokeWidth={6} />
          <rect x={-104} y={-30 - vh / 2 - 14} width={180} height={vh + 28} rx={20} fill={visor} opacity={0.16 * glow} />
          <rect x={-70} y={-30 - vh / 4} width={40} height={vh / 3} rx={4} fill="#FFFFFF" opacity={0.7} />
          <path d="M30 -84 L44 -138" stroke={FG.ink} strokeWidth={10} strokeLinecap="round" />
          <circle cx={46} cy={-144} r={13} fill={visor} stroke={FG.ink} strokeWidth={5} />
        </g>
        <g transform="translate(208 -600)">
          <path d="M-70 -54 Q0 -110 82 -40 Q96 30 40 52 L-60 40 Z" fill={FG.steelShade} stroke={FG.ink} strokeWidth={9} strokeLinejoin="round" />
        </g>
      </g>
      <Limb a={shoulderF} b={[shield[0] + 60, shield[1]]} bend={-0.3} w={66} color={FG.steel} />
      <g transform={`translate(${shoulderF[0]} ${shoulderF[1]})`}>
        <path d="M-90 -40 Q-10 -120 86 -50 Q100 30 50 56 L-74 46 Z" fill={FG.steel} stroke={FG.ink} strokeWidth={9} strokeLinejoin="round" />
        <path d="M-66 -40 Q-10 -96 54 -60" stroke={FG.steelLight} strokeWidth={10} fill="none" strokeLinecap="round" />
      </g>
      <g transform={`translate(${shield[0]} ${shield[1]}) rotate(${pose.shieldRot})`}>
        <rect x={-150} y={-250} width={300} height={500} rx={54} fill={FG.steelShade} stroke={FG.ink} strokeWidth={11} />
        <rect x={-124} y={-224} width={248} height={448} rx={38} fill="#20263A" stroke={FG.ink} strokeWidth={6} />
        {holes(-96, -190, 6, 9, 38, 10, "#0B0E18")}
        <g transform="translate(0 -20)">
          <circle cx={0} cy={0} r={96} fill={FG.spam} stroke={FG.ink} strokeWidth={9} />
          <path d="M-58 -42 L58 -42 L14 12 L14 54 L-14 68 L-14 12 Z" fill="#FFF1E8" stroke={FG.ink} strokeWidth={7} strokeLinejoin="round" />
        </g>
        <path d="M-124 170 L124 170" stroke="#F2B630" strokeWidth={34} />
        <path d="M-112 170 l20 -15 m30 30 l40 -30 m30 30 l40 -30 m30 30 l40 -30 m30 30 l26 -20" stroke={FG.ink} strokeWidth={10} />
        <path d="M-136 -200 Q-136 -236 -100 -236 L40 -236" stroke={FG.steelLight} strokeWidth={12} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

export const Spark: React.FC<{ f: number; at: number; x: number; y: number; size?: number; color?: string; core?: string; seed?: string }> = ({ f, at, x, y, size = 1, color = "#5BD2FF", core = "#FFFFFF", seed = "s" }) => {
  const t = f - at;
  if (t < 0 || t > 16) return null;
  const grow = EASE.out(Math.min(1, t / 4));
  const fade = clamp01((t - 5) / 9);
  const rays = 9;
  const spikes: ReactNode[] = [];
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2 + random(`${seed}a`) * 2 + random(`${seed}j${i}`) * 0.3;
    const len = (170 + random(`${seed}${i}`) * 120) * grow * (1 - fade * 0.6);
    const wid = 30 * (1 - fade);
    const tip: Vec = [Math.cos(a) * len, Math.sin(a) * len];
    const l: Vec = [Math.cos(a + Math.PI / 2) * wid, Math.sin(a + Math.PI / 2) * wid];
    if (wid > 1) spikes.push(<polygon key={i} points={`${l[0]},${l[1]} ${tip[0]},${tip[1]} ${-l[0]},${-l[1]}`} fill={i % 2 ? core : color} stroke={FG.ink} strokeWidth={4} strokeLinejoin="round" />);
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={1 - Math.max(0, (t - 11) / 5)}>
      <circle r={150 * grow} fill={color} opacity={0.35 * (1 - fade)} />
      {spikes}
      <circle r={74 * grow * (1 - fade)} fill={core} stroke={color} strokeWidth={10 * (1 - fade)} />
      <circle r={110 + 140 * EASE.out(clamp01(t / 14))} fill="none" stroke={core} strokeWidth={12 * (1 - clamp01(t / 14))} />
      {Array.from({ length: 10 }, (_, i) => {
        const a = random(`${seed}d${i}`) * Math.PI * 2;
        const d = (130 + random(`${seed}e${i}`) * 230) * EASE.out(clamp01(t / 16));
        return <rect key={i} x={Math.cos(a) * d - 7} y={Math.sin(a) * d + (t / 16) ** 2 * 90 - 7} width={14 * (1 - fade)} height={14 * (1 - fade)} transform={`rotate(45 ${Math.cos(a) * d} ${Math.sin(a) * d + (t / 16) ** 2 * 90})`} fill={color} stroke={FG.ink} strokeWidth={3} />;
      })}
    </g>
  );
};

export const SpeedLines: React.FC<{ f: number; cx: number; cy: number; amount: number; color?: string; inner?: number }> = ({ f, cx, cy, amount, color = "#FFFFFF", inner = 360 }) => {
  if (amount <= 0.01) return null;
  const n = 46;
  return (
    <g opacity={amount}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + random(`sl${i}-${Math.floor(f / 2)}`) * 0.12;
        const r0 = inner + random(`sr${i}-${Math.floor(f / 2)}`) * 260;
        const r1 = 1600;
        const w = 4 + random(`sw${i}`) * 10;
        const a1 = a + w / r0 / 2;
        const a2 = a - w / r0 / 2;
        return <polygon key={i} points={`${cx + Math.cos(a1) * r0},${cy + Math.sin(a1) * r0} ${cx + Math.cos(a) * r1 + 20},${cy + Math.sin(a) * r1} ${cx + Math.cos(a2) * r0},${cy + Math.sin(a2) * r0}`} fill={color} />;
      })}
    </g>
  );
};

export const MiniLetter: React.FC<{ x: number; y: number; s?: number; r?: number; color?: string; tag?: string }> = ({ x, y, s = 1, r = 0, color = FG.paper, tag }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-34} y={-23} width={68} height={46} rx={6} fill={color} stroke={FG.ink} strokeWidth={5} />
    <path d="M-30 -18 L0 4 L30 -18" fill="none" stroke={FG.ink} strokeWidth={4} strokeLinejoin="round" />
    {tag && <rect x={14} y={6} width={14} height={11} fill={tag} />}
  </g>
);

export const Swarm: React.FC<{ f: number; x: number; y: number; count: number; radius: number; spin: number; heat: number; burst?: number; seed?: string }> = ({ f, x, y, count, radius, spin, heat, burst = 0, seed = "w" }) => {
  const items = Array.from({ length: count }, (_, i) => {
    const a = random(`${seed}a${i}`) * Math.PI * 2 + spin * (0.6 + random(`${seed}v${i}`) * 0.8);
    const rr = radius * Math.sqrt(random(`${seed}r${i}`)) * (1 + burst * (2 + random(`${seed}b${i}`) * 4));
    const z = random(`${seed}z${i}`);
    return { i, a, rr, z };
  }).sort((p, q) => p.z - q.z);
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={radius * 1.15} fill={heat > 0.5 ? FG.spam : "#FFB347"} opacity={0.18 + heat * 0.12} />
      <circle r={radius * 0.8} fill="#FFE9B0" opacity={0.16} />
      {items.map(({ i, a, rr, z }) => (
        <MiniLetter
          key={i}
          x={Math.cos(a) * rr}
          y={Math.sin(a) * rr * 0.86 + burst * burst * 300 * random(`${seed}g${i}`)}
          s={0.62 + z * 0.6}
          r={(a * 180) / Math.PI + f * (2 + z * 3) * (random(`${seed}s${i}`) > 0.5 ? 1 : -1)}
          color={heat > 0.3 && random(`${seed}c${i}`) < heat * 0.5 ? "#FFD7CC" : FG.paper}
          tag={random(`${seed}t${i}`) > 0.6 ? FG.red : undefined}
        />
      ))}
    </g>
  );
};

export const Invoice: React.FC<{ x: number; y: number; s?: number; r?: number; stamp?: number }> = ({ x, y, s = 1, r = 0, stamp = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-128} y={-160} width={256} height={320} rx={10} fill="#FFFDF6" stroke={FG.ink} strokeWidth={7} />
    <path d="M-128 -110 L128 -110" stroke={FG.ink} strokeWidth={4} />
    <text x={-104} y={-126} fontFamily={DISPLAY} fontWeight={800} fontSize={46} fill={FG.ink} letterSpacing="-1">
      Invoice
    </text>
    {[-70, -38, -6, 26].map((yy, i) => (
      <g key={yy}>
        <rect x={-104} y={yy} width={i % 2 ? 120 : 150} height={12} rx={6} fill="#CFC6B4" />
        <rect x={64} y={yy} width={40} height={12} rx={6} fill="#CFC6B4" />
      </g>
    ))}
    <rect x={-104} y={74} width={208} height={40} rx={8} fill="#E9E2D2" />
    {stamp > 0 && (
      <g transform={`rotate(-14) scale(${1 + (1 - stamp) * 1.6})`} opacity={Math.min(1, stamp * 1.4)}>
        <rect x={-122} y={-46} width={244} height={92} rx={12} fill="none" stroke={FG.spam} strokeWidth={12} />
        <text x={0} y={30} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={78} fill={FG.spam} letterSpacing="2">
          SPAM
        </text>
      </g>
    )}
  </g>
);

export const ReplyCard: React.FC<{ x: number; y: number; s?: number; r?: number; open?: number }> = ({ x, y, s = 1, r = 0, open = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-340} y={-118} width={680} height={236} rx={26} fill="#FFFDF6" stroke={FG.ink} strokeWidth={8} />
    <rect x={-340} y={-118} width={680} height={60} rx={26} fill={FG.good} stroke={FG.ink} strokeWidth={8} />
    <rect x={-336} y={-84} width={672} height={24} fill={FG.good} />
    <text x={-310} y={-74} fontFamily={DISPLAY} fontWeight={800} fontSize={40} fill={FG.ink}>
      Reply
    </text>
    <text x={310} y={-74} textAnchor="end" fontFamily={UI} fontWeight={650} fontSize={34} fill={FG.ink}>
      Priya Nair
    </text>
    <g opacity={open}>
      <text x={-310} y={10} fontFamily={UI} fontWeight={600} fontSize={34} fill="#5B5566">
        Re: quick question about onboarding
      </text>
      <text x={-310} y={80} fontFamily={DISPLAY} fontWeight={720} fontSize={56} fill={FG.ink} letterSpacing="-1.5">
        You win. Let's talk!
      </text>
    </g>
  </g>
);

const ARCADE_SHADOW = (c: string, depth = 9) =>
  Array.from({ length: depth }, (_, i) => `${i + 1}px ${i + 1}px 0 ${c}`).join(", ") + `, ${depth + 4}px ${depth + 8}px 18px rgba(0,0,0,0.5)`;

export const ArcadeText: React.FC<{ children: ReactNode; size: number; color?: string; depth?: string; stroke?: number; style?: CSSProperties; weight?: number; skew?: number; track?: string }> = ({
  children,
  size,
  color = "#FFF6DA",
  depth = "#A0201B",
  stroke,
  style,
  weight = 900,
  skew = -9,
  track = "-0.03em",
}) => (
  <div
    style={{
      fontFamily: DISPLAY,
      fontWeight: weight,
      fontSize: size,
      lineHeight: 0.95,
      letterSpacing: track,
      color,
      WebkitTextStroke: `${stroke ?? Math.max(6, size * 0.06)}px ${FG.ink}`,
      paintOrder: "stroke fill",
      textShadow: ARCADE_SHADOW(depth, Math.round(size / 18)),
      transform: `skewX(${skew}deg)`,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

export const Banner: React.FC<{ f: number; at: number; outAt: number; text: string; sub?: string; y?: number; size?: number; color?: string; depth?: string; band?: string; slam?: boolean }> = ({
  f,
  at,
  outAt,
  text,
  sub,
  y = 760,
  size = 190,
  color,
  depth,
  band = "rgba(12,8,24,0.88)",
  slam = true,
}) => {
  if (f < at || f >= outAt + 8) return null;
  const inP = slam ? snap(f, at) : tween(f, at, at + 10);
  const out = tween(f, outAt, outAt + 8, EASE.in);
  const bandP = tween(f, at - 2, at + 7);
  const sc = slam ? 1.8 - 0.8 * inP : 1;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y - size * 0.75, height: size * 1.5 + (sub ? 90 : 0), opacity: 1 - out }}>
      {band !== "none" && <div style={{ position: "absolute", left: 0, right: 0, top: size * 0.12, bottom: size * 0.12, background: band, transform: `scaleX(${bandP}) skewY(-4deg)`, borderTop: `6px solid ${FG.gold}`, borderBottom: `6px solid ${FG.gold}` }} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: size * 0.22, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${sc}) translateX(${out * -160}px)`, opacity: Math.min(1, 0.7 + inP) }}>
        <ArcadeText size={size} color={color} depth={depth}>
          {text}
        </ArcadeText>
        {sub && (
          <ArcadeText size={size * 0.3} color={FG.gold} depth="#3A250A" skew={-9} weight={800} style={{ marginTop: 14 }}>
            {sub}
          </ArcadeText>
        )}
      </div>
    </div>
  );
};

export const MoveCard: React.FC<{ f: number; at: number; outAt: number; label: string; title: string; color?: string; y?: number; x?: number; align?: "left" | "right" }> = ({ f, at, outAt, label, title, color = FG.red, y = 470, x = 70, align = "left" }) => {
  if (f < at || f >= outAt + 8) return null;
  const p = tween(f, at, at + 9);
  const out = tween(f, outAt, outAt + 8, EASE.in);
  const dir = align === "left" ? -1 : 1;
  return (
    <div style={{ position: "absolute", top: y, [align]: x, transform: `translateX(${dir * (1 - p + out) * 700}px) skewX(-10deg)`, display: "flex", flexDirection: "column", alignItems: align === "left" ? "flex-start" : "flex-end" }}>
      <div style={{ background: color, color: "#FFFFFF", fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, letterSpacing: "0.06em", padding: "4px 22px", border: `5px solid ${FG.ink}`, borderBottom: "none" }}>{label}</div>
      <div style={{ background: FG.hudPanel, border: `5px solid ${FG.ink}`, outline: `4px solid ${color}`, outlineOffset: -12, padding: "10px 28px 14px", fontFamily: DISPLAY, fontWeight: 900, fontSize: 84, letterSpacing: "-0.03em", color: "#FFF6DA", whiteSpace: "nowrap" }}>{title}</div>
    </div>
  );
};

export const HealthBar: React.FC<{ f: number; x: number; y: number; w: number; h?: number; value: number; trail: number; side: "left" | "right"; color?: string; label?: string; labelInside?: boolean; flash?: number; frame?: string }> = ({
  f,
  x,
  y,
  w,
  h = 54,
  value,
  trail,
  side,
  color,
  label,
  labelInside = false,
  flash = 0,
  frame = FG.gold,
}) => {
  const fill = color ?? (value < 0.3 ? FG.barLow : FG.bar);
  const pulse = value < 0.3 && value > 0 ? 0.5 + 0.5 * Math.sin(f * 0.7) : 0;
  const anchor: CSSProperties = side === "left" ? { left: 0 } : { right: 0 };
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `skewX(${side === "left" ? -14 : 14}deg)` }}>
      <div style={{ position: "absolute", inset: 0, background: "#1A0E14", border: `5px solid ${FG.ink}`, outline: `4px solid ${frame}`, boxShadow: "6px 9px 0 rgba(0,0,0,0.45)" }} />
      <div style={{ position: "absolute", top: 5, bottom: 5, ...anchor, marginLeft: side === "left" ? 5 : 0, marginRight: side === "right" ? 5 : 0, width: `calc(${clamp01(trail) * 100}% - 10px)`, background: FG.trail }} />
      <div style={{ position: "absolute", top: 5, bottom: 5, ...anchor, marginLeft: side === "left" ? 5 : 0, marginRight: side === "right" ? 5 : 0, width: `calc(${clamp01(value) * 100}% - 10px)`, background: fill, boxShadow: `inset 0 ${h * 0.22}px 0 rgba(255,255,255,0.35), inset 0 -${h * 0.18}px 0 rgba(0,0,0,0.22)`, opacity: 1 - pulse * 0.35 }} />
      {flash > 0 && <div style={{ position: "absolute", inset: 5, background: "#FFFFFF", opacity: flash }} />}
      {label && labelInside && (
        <div style={{ position: "absolute", top: 0, bottom: 0, [side === "left" ? "left" : "right"]: 18, display: "flex", alignItems: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: h * 0.74, letterSpacing: "-0.02em", color: FG.ink, transform: `skewX(${side === "left" ? 14 : -14}deg)` }}>{label}</div>
      )}
    </div>
  );
};

export const NamePlate: React.FC<{ x: number; y: number; text: string; side: "left" | "right"; size?: number; color?: string; flash?: number }> = ({ x, y, text, side, size = 46, color = "#FFF6DA", flash = 0 }) => (
  <div
    style={{
      position: "absolute",
      top: y,
      [side]: x,
      fontFamily: DISPLAY,
      fontWeight: 800,
      fontSize: size,
      letterSpacing: "-0.02em",
      color: flash > 0.5 ? FG.gold : color,
      WebkitTextStroke: `7px ${FG.ink}`,
      paintOrder: "stroke fill",
      transform: `skewX(-9deg) scale(${1 + flash * 0.12})`,
      transformOrigin: side === "left" ? "left center" : "right center",
      whiteSpace: "nowrap",
      textShadow: "4px 5px 0 rgba(0,0,0,0.55)",
    }}
  >
    {text}
  </div>
);

export const DayDial: React.FC<{ x: number; y: number; r?: number; turn: number; glow?: number; tint?: string }> = ({ x, y, r = 64, turn, glow = 0, tint = FG.gold }) => (
  <div style={{ position: "absolute", left: x - r - 10, top: y - r - 10, width: (r + 10) * 2, height: (r + 10) * 2 }}>
    <svg width={(r + 10) * 2} height={(r + 10) * 2} viewBox={`${-r - 10} ${-r - 10} ${(r + 10) * 2} ${(r + 10) * 2}`}>
      <circle r={r + 6} fill={FG.ink} />
      <circle r={r + 2} fill={tint} />
      <circle r={r - 6} fill={FG.hudPanel} />
      <clipPath id="dial-clip">
        <circle r={r - 10} />
      </clipPath>
      <g clipPath="url(#dial-clip)">
        <g transform={`rotate(${turn * 360})`}>
          <rect x={-r} y={-r} width={r * 2} height={r} fill="#5CC2FF" />
          <rect x={-r} y={0} width={r * 2} height={r} fill="#1B1F4A" />
          <circle cx={0} cy={-r * 0.46} r={r * 0.24} fill="#FFD23F" stroke={FG.ink} strokeWidth={4} />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <path key={i} d={`M${Math.cos(a) * r * 0.32} ${-r * 0.46 + Math.sin(a) * r * 0.32} L${Math.cos(a) * r * 0.42} ${-r * 0.46 + Math.sin(a) * r * 0.42}`} stroke="#FFD23F" strokeWidth={4} strokeLinecap="round" />;
          })}
          <g transform={`translate(0 ${r * 0.46}) rotate(180)`}>
            <circle r={r * 0.22} fill="#F4F1E4" />
            <circle cx={r * 0.1} cy={-r * 0.06} r={r * 0.19} fill="#1B1F4A" />
          </g>
          <path d={`M${-r} 0 L${r} 0`} stroke={FG.ink} strokeWidth={4} />
        </g>
      </g>
      <path d={`M0 ${-r - 4} L-9 ${-r + 12} L9 ${-r + 12} Z`} fill={FG.ink} />
      {glow > 0 && <circle r={r + 4} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={glow} />}
    </svg>
  </div>
);

export const Plate: React.FC<{ f: number; at: number; outAt?: number; text: string; x: number; y: number; color?: string; size?: number; from?: "left" | "right" | "top" }> = ({ f, at, outAt = 1e9, text, x, y, color = FG.good, size = 44, from = "top" }) => {
  if (f < at || f >= outAt + 8) return null;
  const p = snap(f, at);
  const out = tween(f, outAt, outAt + 8, EASE.in);
  const off = (1 - p) * 60;
  const tr = from === "left" ? `translateX(${-off * 3}px)` : from === "right" ? `translateX(${off * 3}px)` : `translateY(${-off}px)`;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translateX(-50%) ${tr} skewX(-10deg)`, opacity: Math.min(1, p * 2) * (1 - out) }}>
      <div style={{ background: color, border: `5px solid ${FG.ink}`, boxShadow: "6px 8px 0 rgba(0,0,0,0.45)", padding: "6px 22px 8px", fontFamily: DISPLAY, fontWeight: 850, fontSize: size, letterSpacing: "0.02em", color: FG.ink, whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

export type CapWord = { text: string; start: number; end: number };

export const FightCaptions: React.FC<{ f: number; words: CapWord[]; voAt: number; y?: number; hide: [number, number][]; max?: number }> = ({ f, words, voAt, y = 1228, hide, max = 4 }) => {
  if (hide.some(([a, b]) => f >= a && f < b)) return null;
  const t = f / 30 - voAt;
  const chunks: { words: CapWord[] }[] = [];
  let cur: CapWord[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const brk = /[.,?!:;]$/.test(w.text) || cur.length >= max || (words[i + 1] && words[i + 1]!.start - w.end > 0.35);
    if (brk) {
      chunks.push({ words: cur });
      cur = [];
    }
  });
  if (cur.length) chunks.push({ words: cur });
  const k = chunks.findIndex((c, i) => t >= c.words[0]!.start - 0.08 && (i === chunks.length - 1 ? t <= c.words[c.words.length - 1]!.end + 0.6 : t < chunks[i + 1]!.words[0]!.start - 0.08));
  const c = chunks[k];
  if (!c) return null;
  const startF = Math.round((c.words[0]!.start - 0.08 + voAt) * 30);
  const p = tween(f, startF, startF + 5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 56, letterSpacing: "-0.01em", lineHeight: 1.15, padding: "12px 30px 14px", background: FG.hudPanel, border: `4px solid ${FG.ink}`, boxShadow: `0 0 0 3px ${FG.gold}, 6px 9px 0 rgba(0,0,0,0.5)`, borderRadius: 14, maxWidth: 940, textAlign: "center" }}>
        {c.words.map((w, i) => (
          <span key={i} style={{ color: t >= w.start - 0.03 ? "#FFF6DA" : "rgba(255,246,218,0.38)" }}>
            {w.text}
            {i < c.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

export const Logo: React.FC<{ x: number; y: number; width: number; opacity?: number; variant?: "on-dark" | "white" | "color" }> = ({ x, y, width, opacity = 1, variant = "on-dark" }) => (
  <Img src={staticFile(`logos/mailinfra-logo-${variant}.svg`)} style={{ position: "absolute", left: x, top: y, width, opacity }} />
);

export const TrainerCard: React.FC<{ f: number; at: number; x?: number; y?: number; rows: { name: string; color: string }[]; outAt?: number; scale?: number }> = ({ f, at, x = 90, y = 480, rows, outAt = 1e9, scale = 1 }) => {
  if (f < at || f >= outAt + 8) return null;
  const p = snap(f, at);
  const out = tween(f, outAt, outAt + 8, EASE.in);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 900, transform: `translateY(${(1 - p) * 80 + out * 60}px) scale(${scale})`, transformOrigin: "left top", opacity: Math.min(1, p * 2) * (1 - out) }}>
      <div style={{ background: "#F7F2E6", border: `6px solid ${FG.ink}`, borderRadius: 26, boxShadow: `0 0 0 5px ${FG.gold}, 12px 16px 0 rgba(0,0,0,0.45)`, padding: "26px 34px 30px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 300 }} />
          <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, color: FG.ink, background: FG.gold, border: `4px solid ${FG.ink}`, padding: "2px 18px", transform: "skewX(-10deg)" }}>TRAINER</div>
        </div>
        {rows.map((r, i) => {
          const q = tween(f, at + 6 + i * 5, at + 16 + i * 5);
          return (
            <div key={r.name} style={{ display: "flex", alignItems: "center", gap: 18, padding: "12px 0", borderTop: "3px solid rgba(18,15,28,0.12)", opacity: q, transform: `translateX(${(1 - q) * 40}px)` }}>
              <div style={{ width: 22, height: 44, background: r.color, border: `4px solid ${FG.ink}`, transform: "skewX(-10deg)" }} />
              <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 42, color: FG.ink, flex: 1, letterSpacing: "-0.01em" }}>{r.name}</div>
              <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 34, color: "#FFFFFF", background: FG.goodDeep, borderRadius: 999, padding: "4px 18px" }}>Healthy</div>
            </div>
          );
        })}
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 10, fontFamily: UI, fontWeight: 650, fontSize: 38, color: FG.ink }}>
          <div style={{ width: 80, height: 44, borderRadius: 999, background: FG.goodDeep, position: "relative", border: `4px solid ${FG.ink}` }}>
            <div style={{ position: "absolute", right: 4, top: 4, width: 28, height: 28, borderRadius: 999, background: "#FFFFFF" }} />
          </div>
          Warm-up on
          <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            {[0, 1, 2, 3, 4].map((k) => (
              <div key={k} style={{ width: 22, height: 22 + k * 6, alignSelf: "flex-end", background: k < 3 ? FG.goodDeep : "rgba(18,15,28,0.15)", borderRadius: 4 }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const Flash: React.FC<{ f: number; at: number; len?: number; color?: string; peak?: number }> = ({ f, at, len = 6, color = "#FFFFFF", peak = 0.9 }) => {
  const t = f - at;
  if (t < 0 || t >= len) return null;
  return <div style={{ position: "absolute", inset: 0, background: color, opacity: peak * (1 - t / len) }} />;
};

export const pulseAt = (f: number, at: number, len = 10) => {
  const t = f - at;
  return t < 0 || t > len ? 0 : 1 - t / len;
};

export const dayTurn = (f: number, turns: [number, number][]) => keys(f, turns);

export const FLOOR = 1170;

export type Cam = { x: number; y: number; s: number };

export const layer = (cam: Cam, k: number) => {
  const s = 1 + (cam.s - 1) * k;
  const cx = 540 + (cam.x - 540) * k;
  const cy = 960 + (cam.y - 960) * k;
  return `translate(540 960) scale(${s}) translate(${-cx} ${-cy})`;
};

export const camFloor = (x: number, s: number, floorOnScreen = 1180): Cam => ({ x, s, y: FLOOR - (floorOnScreen - 960) / s });

const mixHex = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (sh: number) => Math.round(lerp((pa >> sh) & 255, (pb >> sh) & 255, t));
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
};

export const tone = (night: string, dawn: string, mood: number) => (mood <= 0 ? night : mood >= 1 ? dawn : mixHex(night, dawn, mood));

const buildings = (seed: string, x0: number, x1: number, minH: number, maxH: number, minW: number, maxW: number) => {
  const out: { x: number; w: number; h: number; roof: number; i: number }[] = [];
  let x = x0;
  let i = 0;
  while (x < x1) {
    const w = minW + random(`${seed}w${i}`) * (maxW - minW);
    const h = minH + random(`${seed}h${i}`) * (maxH - minH);
    out.push({ x, w, h, roof: Math.floor(random(`${seed}r${i}`) * 4), i });
    x += w + random(`${seed}g${i}`) * 12;
    i++;
  }
  return out;
};

const FAR = buildings("far", -900, 2000, 160, 420, 90, 190);
const NEAR = buildings("near", -1000, 2200, 240, 560, 130, 260);

export const Sky: React.FC<{ mood: number; f: number }> = ({ mood, f }) => {
  const top = tone("#07061A", "#2B2E6B", mood);
  const mid = tone("#1E1440", "#B9557A", mood);
  const low = tone("#4A1F52", "#FFB173", mood);
  return (
    <g>
      <defs>
        <linearGradient id="fg-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.55" stopColor={mid} />
          <stop offset="1" stopColor={low} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#fg-sky)" />
      <g opacity={1 - mood}>
        {Array.from({ length: 90 }, (_, i) => (
          <circle key={i} cx={random(`st${i}`) * 1080} cy={random(`sy${i}`) * 900} r={1 + random(`sr${i}`) * 2.4} fill="#FFFFFF" opacity={0.35 + 0.5 * Math.abs(Math.sin(f * 0.05 + i))} />
        ))}
      </g>
    </g>
  );
};

export const Moon: React.FC<{ mood: number }> = ({ mood }) => (
  <g>
    <g opacity={1 - mood}>
      <circle cx={250} cy={560} r={230} fill="#C9C3FF" opacity={0.08} />
      <circle cx={250} cy={560} r={160} fill="#C9C3FF" opacity={0.1} />
      <circle cx={250} cy={560} r={112} fill="#F4F0FF" />
      <circle cx={214} cy={530} r={22} fill="#DCD6F2" />
      <circle cx={282} cy={592} r={30} fill="#DCD6F2" />
      <circle cx={276} cy={520} r={12} fill="#DCD6F2" />
    </g>
    <g opacity={mood}>
      <circle cx={260} cy={900} r={320} fill="#FFD08A" opacity={0.18} />
      <circle cx={260} cy={900} r={200} fill="#FFE3A8" opacity={0.25} />
      <circle cx={260} cy={900} r={130} fill="#FFF0C8" />
    </g>
  </g>
);

export const Skyline: React.FC<{ mood: number; f: number; near?: boolean }> = ({ mood, f, near = false }) => {
  const list = near ? NEAR : FAR;
  const base = near ? 1010 : 980;
  const col = near ? tone("#100C22", "#5A3A66", mood) : tone("#221A44", "#8A5A86", mood);
  const edge = near ? tone("#2B2357", "#F2A47E", mood) : tone("#3A2E66", "#FFC497", mood);
  const win = tone("#FFC861", "#FFE6B0", mood);
  return (
    <g>
      {list.map((b) => {
        const top = base - b.h;
        const cols = Math.floor((b.w - 20) / 26);
        const rows = Math.floor((b.h - 40) / 36);
        return (
          <g key={b.i}>
            <rect x={b.x} y={top} width={b.w} height={b.h + 400} fill={col} />
            <rect x={b.x} y={top} width={5} height={b.h} fill={edge} opacity={0.7} />
            {b.roof === 1 && <rect x={b.x + b.w * 0.3} y={top - 40} width={b.w * 0.3} height={40} fill={col} />}
            {b.roof === 2 && near && (
              <g>
                <rect x={b.x + b.w * 0.25} y={top - 120} width={64} height={70} rx={10} fill={col} />
                <path d={`M${b.x + b.w * 0.25 + 8} ${top - 50} L${b.x + b.w * 0.25 + 4} ${top} M${b.x + b.w * 0.25 + 56} ${top - 50} L${b.x + b.w * 0.25 + 60} ${top}`} stroke={col} strokeWidth={8} />
                <path d={`M${b.x + b.w * 0.25 - 4} ${top - 120} L${b.x + b.w * 0.25 + 32} ${top - 150} L${b.x + b.w * 0.25 + 68} ${top - 120} Z`} fill={col} />
              </g>
            )}
            {b.roof === 3 && (
              <g>
                <path d={`M${b.x + b.w / 2} ${top} L${b.x + b.w / 2} ${top - 110}`} stroke={col} strokeWidth={6} />
                <circle cx={b.x + b.w / 2} cy={top - 112} r={7} fill="#FF4A3D" opacity={(Math.floor((f + b.i * 7) / 20) % 2) * (1 - mood * 0.6)} />
              </g>
            )}
            {Array.from({ length: rows * cols }, (_, k) => {
              const cx = k % cols;
              const cy = Math.floor(k / cols);
              const lit = random(`win${near ? "n" : "f"}${b.i}-${k}`) > (near ? 0.72 : 0.82);
              if (!lit) return null;
              return <rect key={k} x={b.x + 12 + cx * 26} y={top + 24 + cy * 36} width={near ? 14 : 10} height={near ? 20 : 14} fill={win} opacity={(near ? 0.85 : 0.5) * (1 - mood * 0.55)} />;
            })}
          </g>
        );
      })}
    </g>
  );
};

const bricks = (x0: number, y0: number, x1: number, y1: number, seed: string, col: string, mortar: string) => {
  const out: ReactNode[] = [];
  const bw = 96;
  const bh = 44;
  for (let r = 0; r * bh < y1 - y0; r++) {
    const off = r % 2 ? bw / 2 : 0;
    for (let c = -1; c * bw < x1 - x0; c++) {
      const x = x0 + c * bw + off;
      const v = random(`${seed}${r}-${c}`);
      out.push(<rect key={`${r}-${c}`} x={Math.max(x0, x) + 3} y={y0 + r * bh + 3} width={Math.min(x + bw, x1) - Math.max(x0, x) - 6} height={bh - 6} rx={3} fill={col} opacity={0.75 + v * 0.25} />);
    }
  }
  return (
    <g>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={mortar} />
      {out}
    </g>
  );
};

export const SpamWall: React.FC<{ f: number; x0?: number; x1?: number; top?: number; glow: number; crack: number; mood: number; dent?: Vec; signY?: number }> = ({ f, x0 = -900, x1 = 110, top = 260, glow, crack, mood, dent = [-300, 820], signY = 210 }) => {
  const flick = glow > 0 && glow < 1 ? (random(`fl${Math.floor(f / 2)}`) > 0.35 ? 1 : 0.45) : 1;
  const on = glow * flick;
  const tube = on > 0.05 ? FG.spamHot : "#4A1E26";
  const bodyCol = tone("#3A1F2B", "#7A4552", mood);
  const mortar = tone("#1A0E16", "#3E2530", mood);
  const cracks = [
    [0, -170, -60, -260, -40, -330],
    [0, 120, 140, 210, 260],
    [0, 160, 30, 260, -40],
    [0, -150, 80, -250, 140, -320, 120],
    [0, 180, -60, 270, -20],
  ];
  return (
    <g>
      {bricks(x0, top, x1, FLOOR, "bw", bodyCol, mortar)}
      <rect x={x1 - 26} y={top} width={26} height={FLOOR - top} fill={tone("#1A0E16", "#3E2530", mood)} />
      <rect x={x0} y={top} width={x1 - x0} height={FLOOR - top} fill={FG.spam} opacity={on * 0.22} />
      <g transform={`translate(${dent[0]} ${top + signY})`}>
        <rect x={-380} y={-150} width={760} height={270} rx={24} fill="#160A10" stroke={FG.ink} strokeWidth={10} />
        <path d="M-330 -150 L-330 -260 M330 -150 L330 -260" stroke="#2A2030" strokeWidth={10} />
        {on > 0.05 && <text x={0} y={70} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={250} letterSpacing="10" fill="none" stroke={FG.spamHot} strokeWidth={46} opacity={on * 0.25}>SPAM</text>}
        {on > 0.05 && <text x={0} y={70} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={250} letterSpacing="10" fill="none" stroke={FG.spamHot} strokeWidth={22} opacity={on * 0.45}>SPAM</text>}
        <text x={0} y={70} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={250} letterSpacing="10" fill="none" stroke={tube} strokeWidth={11}>
          SPAM
        </text>
        <text x={0} y={70} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={250} letterSpacing="10" fill="none" stroke={on > 0.05 ? "#FFE3DC" : "#5A2A33"} strokeWidth={3.5}>
          SPAM
        </text>
      </g>
      {crack > 0 && (
        <g transform={`translate(${dent[0]} ${dent[1]})`}>
          <ellipse rx={170 * Math.min(1, crack * 2)} ry={130 * Math.min(1, crack * 2)} fill="rgba(10,4,8,0.5)" />
          {cracks.map((c, i) => {
            const a = (i / cracks.length) * Math.PI * 2 + 0.4;
            const pts = c.map((d, k) => {
              const dist = Math.abs(d) * Math.min(1, crack * 1.6);
              const aa = a + (k % 2 ? 0.25 : -0.15);
              return `${Math.cos(aa) * dist},${Math.sin(aa) * dist}`;
            });
            return <polyline key={i} points={pts.join(" ")} fill="none" stroke={FG.ink} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />;
          })}
        </g>
      )}
      <rect x={x0} y={FLOOR - 60} width={x1 - x0} height={60} fill="rgba(0,0,0,0.3)" />
    </g>
  );
};

export const Parapet: React.FC<{ mood: number; f: number; x0?: number; x1?: number }> = ({ mood, f, x0 = 100, x1 = 2100 }) => {
  const wall = tone("#2A2440", "#6E5068", mood);
  const ledge = tone("#3D3560", "#A07A86", mood);
  const bulbs = Array.from({ length: 28 }, (_, i) => x0 + 40 + i * 70);
  return (
    <g>
      <rect x={x0} y={960} width={x1 - x0} height={FLOOR - 960} fill={wall} />
      <rect x={x0} y={944} width={x1 - x0} height={26} fill={ledge} />
      <rect x={x0} y={968} width={x1 - x0} height={10} fill="rgba(0,0,0,0.3)" />
      {Array.from({ length: 22 }, (_, i) => (
        <rect key={i} x={x0 + i * 96} y={980} width={2} height={FLOOR - 980} fill="rgba(0,0,0,0.25)" />
      ))}
      <g>
        <rect x={360} y={850} width={170} height={110} rx={8} fill={tone("#3A3358", "#8C6C80", mood)} stroke={FG.ink} strokeWidth={5} />
        <circle cx={445} cy={905} r={38} fill="rgba(0,0,0,0.35)" />
        <path d={`M445 905 L${445 + Math.cos(f * 0.5) * 34} ${905 + Math.sin(f * 0.5) * 34}`} stroke="rgba(255,255,255,0.25)" strokeWidth={8} />
      </g>
      {[180, 1180, 1880].map((px) => (
        <rect key={px} x={px} y={700} width={10} height={260} fill={tone("#1C1830", "#4A3446", mood)} />
      ))}
      <path d={`M185 712 Q680 800 1185 712 Q1530 790 1885 712`} fill="none" stroke={tone("#1C1830", "#4A3446", mood)} strokeWidth={4} />
      {bulbs.map((bx, i) => {
        const seg = bx < 1185 ? (bx - 185) / 1000 : (bx - 1185) / 700;
        const sag = bx < 1185 ? 88 : 78;
        const by = 712 + 4 * sag * seg * (1 - seg) + 10;
        if (bx < 185 || bx > 1885) return null;
        const warm = tone("#FFC861", "#FFE9B8", mood);
        const tw = 0.75 + 0.25 * Math.sin(f * 0.15 + i * 1.7);
        return (
          <g key={i}>
            <circle cx={bx} cy={by} r={22} fill={warm} opacity={0.14 * tw} />
            <circle cx={bx} cy={by} r={7} fill={warm} opacity={tw} />
          </g>
        );
      })}
    </g>
  );
};

export const Corner: React.FC<{ mood: number; x?: number }> = ({ mood, x = 1520 }) => {
  const wood = tone("#5A3A2A", "#8A5A3E", mood);
  return (
    <g transform={`translate(${x} 0)`}>
      <path d={`M-190 760 L210 760 L250 830 L-230 830 Z`} fill={FG.goodDeep} stroke={FG.ink} strokeWidth={8} strokeLinejoin="round" />
      {[-150, -70, 10, 90, 170].map((sx) => (
        <path key={sx} d={`M${sx} 760 L${sx + 14} 830`} stroke="#FFFFFF" strokeWidth={16} opacity={0.85} />
      ))}
      <rect x={-200} y={830} width={12} height={340} fill="#2A2438" />
      <rect x={200} y={830} width={12} height={340} fill="#2A2438" />
      <rect x={-170} y={1036} width={340} height={30} rx={6} fill={wood} stroke={FG.ink} strokeWidth={6} />
      <rect x={-150} y={1066} width={16} height={104} fill={wood} stroke={FG.ink} strokeWidth={5} />
      <rect x={134} y={1066} width={16} height={104} fill={wood} stroke={FG.ink} strokeWidth={5} />
      <g transform="translate(250 1110)">
        <rect x={-46} y={-60} width={92} height={120} rx={14} fill="#2F6BD8" stroke={FG.ink} strokeWidth={6} />
        <rect x={-46} y={-60} width={92} height={30} rx={10} fill="#F6EDD8" stroke={FG.ink} strokeWidth={6} />
      </g>
    </g>
  );
};

export const Floor: React.FC<{ mood: number; glowRed?: number; x0?: number; x1?: number }> = ({ mood, glowRed = 0, x0 = -1200, x1 = 2400 }) => {
  const top = tone("#2A2342", "#6A4A63", mood);
  const deep = tone("#0E0B18", "#2E2033", mood);
  const vp = 540;
  return (
    <g>
      <defs>
        <linearGradient id="fg-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={deep} />
        </linearGradient>
      </defs>
      <rect x={x0} y={FLOOR} width={x1 - x0} height={1400} fill="url(#fg-floor)" />
      {Array.from({ length: 44 }, (_, i) => {
        const x = x0 + i * 82;
        return <path key={i} d={`M${x} ${FLOOR} L${vp + (x - vp) * 3.2} ${FLOOR + 1300}`} stroke="rgba(0,0,0,0.28)" strokeWidth={4} />;
      })}
      {[26, 70, 140, 240, 380, 560].map((d, i) => (
        <rect key={d} x={x0} y={FLOOR + d} width={x1 - x0} height={3 + i} fill="rgba(0,0,0,0.25)" />
      ))}
      <rect x={x0} y={FLOOR} width={x1 - x0} height={10} fill="rgba(255,255,255,0.08)" />
      {glowRed > 0 && <ellipse cx={-320} cy={FLOOR + 80} rx={900} ry={260} fill={FG.spam} opacity={glowRed * 0.22} />}
    </g>
  );
};

export const Reflect: React.FC<{ children: ReactNode; opacity?: number }> = ({ children, opacity = 0.22 }) => (
  <g transform={`translate(0 ${FLOOR * 2}) scale(1 -1)`} opacity={opacity}>
    {children}
  </g>
);

export const Crowd: React.FC<{ f: number; mood: number; cheer?: number; y?: number }> = ({ f, mood, cheer = 0, y = 1600 }) => {
  const body = tone("#0A0715", "#22152A", mood);
  const head = tone("#161027", "#3A2540", mood);
  const rim = tone("#9C8CFF", "#FFC08A", mood);
  const fans = Array.from({ length: 13 }, (_, i) => ({ x: -30 + (i % 7) * 182 + (i >= 7 ? 91 : 0), row: i >= 7 ? 1 : 0, s: i >= 7 ? 0.95 : 0.78 }));
  return (
    <g>
      {fans.map((fan, i) => {
        const ph = random(`cp${i}`) * 15;
        const bob = Math.abs(Math.sin(((f + ph) / 15) * Math.PI)) * (4 + cheer * 22);
        const yy = y + fan.row * 150 - bob;
        const armUp = cheer > 0.2 ? i % 3 !== 1 : i % 4 === 0;
        const stick = i % 3 === 0 ? FG.teal : i % 3 === 1 ? FG.amber : FG.violet;
        const sw = Math.sin((f + ph) * 0.18) * 14;
        return (
          <g key={i} transform={`translate(${fan.x} ${yy}) scale(${fan.s})`}>
            {armUp && (
              <g transform={`translate(${i % 2 ? -80 : 80} 80) rotate(${sw + (i % 2 ? -14 : 14)})`}>
                <path d="M0 0 L0 -150" stroke={body} strokeWidth={34} strokeLinecap="round" />
                <rect x={-20} y={-270} width={40} height={140} rx={20} fill={stick} opacity={0.3} />
                <rect x={-10} y={-260} width={20} height={120} rx={10} fill={stick} />
              </g>
            )}
            <path d="M-130 520 L-130 140 Q-130 70 -60 70 L60 70 Q130 70 130 140 L130 520 Z" fill={body} />
            <path d="M-130 150 Q-130 70 -60 70" fill="none" stroke={rim} strokeWidth={6} opacity={0.55} />
            <rect x={-92} y={-60} width={184} height={126} rx={20} fill={head} />
            <path d="M-84 -52 L0 8 L84 -52" fill="none" stroke={rim} strokeWidth={5} opacity={0.45} />
            <path d="M-92 -24 Q-92 -60 -56 -60 L50 -60" fill="none" stroke={rim} strokeWidth={6} opacity={0.9} />
          </g>
        );
      })}
    </g>
  );
};

export const FloorFade: React.FC<{ mood: number; x0?: number; x1?: number }> = ({ mood, x0 = -1200, x1 = 2400 }) => (
  <g>
    <defs>
      <linearGradient id="fg-fade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={tone("#1A1530", "#4A3248", mood)} stopOpacity={0} />
        <stop offset="1" stopColor={tone("#0E0B18", "#2E2033", mood)} stopOpacity={1} />
      </linearGradient>
    </defs>
    <rect x={x0} y={FLOOR} width={x1 - x0} height={520} fill="url(#fg-fade)" />
  </g>
);
