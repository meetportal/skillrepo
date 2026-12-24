import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const S = 480;
export const COLS = 5;
export const ROWS = 7;
export const FIN = 1440;
export const BW = COLS * S;
export const BH = FIN + ROWS * S;
export const RIM = 110;

export const C = {
  room: "#1C120B",
  table: "#4A2C18",
  tableDeep: "#2A180C",
  frame: "#5B3519",
  frameHi: "#8A5A2E",
  gold: "#E6B54A",
  goldHi: "#FFE3A0",
  goldDeep: "#9A6A1E",
  cream: "#F1E2C0",
  paper: "#FBF4E4",
  ink: "#22160D",
  red: "#B93A26",
  redHot: "#E5432D",
  redDeep: "#7E1F14",
  ochre: "#D69E3C",
  leaf: "#5F8F4C",
  verm: "#C4553A",
  indigo: "#223660",
  indigoDeep: "#17264A",
  snake: "#4F8C3B",
  snakeDark: "#1F3F1A",
  snakeBelly: "#E8CF6A",
  rail: "#8B5A2F",
  railDark: "#4A2A12",
  teal: "#2C8C86",
  saffron: "#E0862C",
  plum: "#8C4C8E",
  green: "#1E9A5F",
};

export type Pt = { x: number; y: number };

export const cell = (c: number, r: number): Pt => ({ x: c * S + S / 2, y: FIN + (ROWS - 1 - r) * S + S / 2 });

export const pathCell = (i: number): Pt => {
  const r = Math.floor(i / COLS);
  const k = i % COLS;
  return cell(r % 2 === 0 ? k : COLS - 1 - k, r);
};

export type Cam = { x: number; y: number; tilt: number; zoom: number; yaw: number; sy: number };
export type CamKey = { at: number; dur?: number; ease?: (t: number) => number; cam: Partial<Cam> };

export const PERSP = 1750;

export const rig = (f: number, start: Cam, list: CamKey[]): Cam => {
  let cur = start;
  for (const k of list) {
    if (f < k.at) break;
    const prev = cur;
    const target = { ...cur, ...k.cam };
    const d = k.dur ?? 45;
    const p = d <= 0 ? 1 : (k.ease ?? EASE.inOut)(Math.min(1, (f - k.at) / d));
    cur = {
      x: prev.x + (target.x - prev.x) * p,
      y: prev.y + (target.y - prev.y) * p,
      tilt: prev.tilt + (target.tilt - prev.tilt) * p,
      zoom: prev.zoom + (target.zoom - prev.zoom) * p,
      yaw: prev.yaw + (target.yaw - prev.yaw) * p,
      sy: prev.sy + (target.sy - prev.sy) * p,
    };
  }
  return cur;
};

export const project = (cam: Cam, bx: number, by: number, bz = 0) => {
  const a = (cam.yaw * Math.PI) / 180;
  const t = (cam.tilt * Math.PI) / 180;
  const px = bx - cam.x;
  const py = by - cam.y;
  const x2 = (px * Math.cos(a) - py * Math.sin(a)) * cam.zoom;
  const y2 = (px * Math.sin(a) + py * Math.cos(a)) * cam.zoom;
  const z2 = bz * cam.zoom;
  const y3 = y2 * Math.cos(t) - z2 * Math.sin(t);
  const z3 = y2 * Math.sin(t) + z2 * Math.cos(t);
  const k = PERSP / (PERSP - z3);
  return { x: 540 + x2 * k, y: cam.sy + y3 * k, s: cam.zoom * k, z: z3 };
};

export type Curve = { pts: Pt[]; acc: number[]; len: number };

export const curve = (ctrl: Pt[], per = 20): Curve => {
  const pts: Pt[] = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)]!;
    const p1 = ctrl[i]!;
    const p2 = ctrl[i + 1]!;
    const p3 = ctrl[Math.min(ctrl.length - 1, i + 2)]!;
    for (let k = 0; k < per; k++) {
      const t = k / per;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      pts.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) });
    }
  }
  pts.push(ctrl[ctrl.length - 1]!);
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1]! + Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y));
  return { pts, acc, len: acc[acc.length - 1]! };
};

export const along = (c: Curve, u: number) => {
  const d = Math.max(0, Math.min(1, u)) * c.len;
  let i = 1;
  while (i < c.acc.length - 1 && c.acc[i]! < d) i++;
  const a = c.pts[i - 1]!;
  const b = c.pts[i]!;
  const span = c.acc[i]! - c.acc[i - 1]! || 1;
  const k = (d - c.acc[i - 1]!) / span;
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, angle: Math.atan2(b.y - a.y, b.x - a.x) };
};

export const BIG_SNAKE = curve([
  { x: 1310, y: 2600 },
  { x: 1425, y: 2880 },
  { x: 1300, y: 3130 },
  { x: 950, y: 3150 },
  { x: 610, y: 3020 },
  { x: 330, y: 3250 },
  { x: 370, y: 3640 },
  { x: 190, y: 4000 },
  { x: 320, y: 4290 },
  { x: 250, y: 4440 },
]);

export const SMALL_SNAKE = curve([
  { x: 770, y: 1760 },
  { x: 900, y: 1960 },
  { x: 700, y: 2090 },
  { x: 420, y: 2000 },
  { x: 250, y: 2210 },
  { x: 330, y: 2360 },
]);

export type Ladder = { x: number; foot: number; top: number; words: string[]; pips: number };

export const LADDERS: Ladder[] = [
  { ...lad(2, 0, 2), words: ["alag", "domains"], pips: 1 },
  { ...lad(4, 2, 4), words: ["roz thoda", "warm-up"], pips: 2 },
  { ...lad(3, 4, 6), words: ["limit", "se zyada", "nahi"], pips: 3 },
];

function lad(c: number, r0: number, r1: number) {
  return { x: cell(c, r0).x, foot: cell(c, r0).y + 150, top: cell(c, r1).y - 150 };
}

export const RAIL = 185;

export const plankY = (l: Ladder, i: number) => {
  const n = l.words.length;
  const mid = (l.foot + l.top) / 2;
  return mid + (i - (n - 1) / 2) * 230;
};

export const ladderPoint = (l: Ladder, u: number): Pt => ({ x: l.x, y: l.foot + (l.top - l.foot) * u });

export const SPAM_CELL = cell(2, 4);
export const SHURU = cell(0, 0);
export const INBOX = { x: 1930, y: 1300 };
export const TRAY = { x: -920, y: 4380 };

const PALETTE = [C.cream, C.verm, C.ochre, C.leaf];

const wave = (seed: string, x0: number, x1: number, y: number, amp: number) => {
  const n = 8;
  let d = `M ${x0} ${y}`;
  for (let i = 1; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const cy = y + (random(`${seed}-${i}`) - 0.5) * amp * 2;
    d += ` Q ${x - (x1 - x0) / n / 2} ${cy} ${x} ${y + (random(`${seed}-e${i}`) - 0.5) * amp}`;
  }
  return d;
};

const rosette = (x: number, y: number, r: number, color: string, kind: number) => {
  if (kind === 0) {
    return (
      <g transform={`translate(${x} ${y})`} fill={color}>
        {Array.from({ length: 8 }, (_, i) => (
          <ellipse key={i} cx={0} cy={-r * 0.55} rx={r * 0.2} ry={r * 0.45} transform={`rotate(${i * 45})`} />
        ))}
        <circle r={r * 0.22} fill={C.cream} opacity={0.9} />
      </g>
    );
  }
  if (kind === 1) {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const rr = i % 2 ? r * 0.42 : r;
      return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
    }).join(" ");
    return <polygon points={pts} fill={color} />;
  }
  if (kind === 2) {
    return (
      <g fill={color}>
        <circle cx={x - r * 0.5} cy={y - r * 0.5} r={r * 0.22} />
        <circle cx={x} cy={y} r={r * 0.22} />
        <circle cx={x + r * 0.5} cy={y + r * 0.5} r={r * 0.22} />
      </g>
    );
  }
  return <path d={`M ${x} ${y - r} C ${x + r * 0.8} ${y - r * 0.3}, ${x + r * 0.5} ${y + r * 0.6}, ${x} ${y + r} C ${x - r * 0.5} ${y + r * 0.6}, ${x - r * 0.8} ${y - r * 0.3}, ${x} ${y - r} Z`} fill={color} />;
};

const snakeOutline = (c: Curve, wHead: number, wTail: number) => {
  const left: string[] = [];
  const right: string[] = [];
  c.pts.forEach((p, i) => {
    const u = c.acc[i]! / c.len;
    const w = (wTail + (wHead - wTail) * Math.pow(1 - u, 0.85)) / 2;
    const a = c.pts[Math.max(0, i - 1)]!;
    const b = c.pts[Math.min(c.pts.length - 1, i + 1)]!;
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = -(b.y - a.y) / len;
    const ny = (b.x - a.x) / len;
    left.push(`${(p.x + nx * w).toFixed(1)},${(p.y + ny * w).toFixed(1)}`);
    right.unshift(`${(p.x - nx * w).toFixed(1)},${(p.y - ny * w).toFixed(1)}`);
  });
  return `M ${left.join(" L ")} L ${right.join(" L ")} Z`;
};

const SnakeBody: React.FC<{ c: Curve; wHead: number; wTail: number; seed: string; color?: string; dark?: string }> = ({ c, wHead, wTail, seed, color = C.snake, dark = C.snakeDark }) => {
  const outline = snakeOutline(c, wHead, wTail);
  const marks: React.ReactNode[] = [];
  for (let d = 120, i = 0; d < c.len - 40; d += 92, i++) {
    const u = d / c.len;
    const p = along(c, u);
    const w = (wTail + (wHead - wTail) * Math.pow(1 - u, 0.85)) * 0.5;
    const deg = (p.angle * 180) / Math.PI;
    marks.push(
      <g key={`${seed}${i}`} transform={`translate(${p.x} ${p.y}) rotate(${deg})`}>
        {i % 2 === 0 ? (
          <polygon points={`${-w * 0.75},0 0,${-w * 0.62} ${w * 0.75},0 0,${w * 0.62}`} fill={dark} opacity={0.92} />
        ) : (
          <>
            <rect x={-w * 0.16} y={-w * 0.95} width={w * 0.32} height={w * 1.9} rx={w * 0.12} fill={C.snakeBelly} />
            <circle cx={0} cy={0} r={w * 0.16} fill={C.verm} />
          </>
        )}
      </g>,
    );
  }
  const spine = c.pts.map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  return (
    <g>
      <path d={outline} fill="rgba(25,12,4,0.32)" transform="translate(16 22)" />
      <path d={outline} fill={color} stroke={dark} strokeWidth={12} strokeLinejoin="round" />
      {marks}
      <path d={spine} fill="none" stroke="#C9E39A" strokeWidth={wHead * 0.09} strokeLinecap="round" opacity={0.35} transform={`translate(${-wHead * 0.18} ${-wHead * 0.18})`} />
    </g>
  );
};

const plainLadder = (l: Ladder, k: number) => {
  const rungs: React.ReactNode[] = [];
  for (let y = l.foot - 70; y > l.top + 40; y -= 130) {
    rungs.push(<line key={y} x1={l.x - RAIL} x2={l.x + RAIL} y1={y} y2={y} />);
  }
  return (
    <g key={k}>
      <g stroke="rgba(25,12,4,0.3)" strokeWidth={46} strokeLinecap="round" transform="translate(14 20)">
        <line x1={l.x - RAIL} x2={l.x - RAIL} y1={l.foot} y2={l.top} />
        <line x1={l.x + RAIL} x2={l.x + RAIL} y1={l.foot} y2={l.top} />
        {rungs}
      </g>
      <g stroke={C.railDark} strokeWidth={54} strokeLinecap="round">
        <line x1={l.x - RAIL} x2={l.x - RAIL} y1={l.foot} y2={l.top} />
        <line x1={l.x + RAIL} x2={l.x + RAIL} y1={l.foot} y2={l.top} />
        {rungs}
      </g>
      <g stroke={C.rail} strokeWidth={38} strokeLinecap="round">
        <line x1={l.x - RAIL} x2={l.x - RAIL} y1={l.foot} y2={l.top} />
        <line x1={l.x + RAIL} x2={l.x + RAIL} y1={l.foot} y2={l.top} />
        {rungs}
      </g>
      <g stroke="#C8925A" strokeWidth={8} strokeLinecap="round" opacity={0.8}>
        <line x1={l.x - RAIL - 8} x2={l.x - RAIL - 8} y1={l.foot - 10} y2={l.top + 10} />
        <line x1={l.x + RAIL - 8} x2={l.x + RAIL - 8} y1={l.foot - 10} y2={l.top + 10} />
      </g>
      <g transform={`translate(${l.x} ${l.foot + 70})`}>
        <circle r={62} fill={C.cream} stroke={C.ink} strokeWidth={8} />
        {Array.from({ length: l.pips }, (_, i) => (
          <circle key={i} cx={(i - (l.pips - 1) / 2) * 34} cy={0} r={13} fill={C.ink} />
        ))}
      </g>
    </g>
  );
};

const CHIPS = Array.from({ length: 170 }, (_, i) => ({
  x: random(`cx${i}`) * BW,
  y: random(`cy${i}`) * BH,
  rx: 6 + random(`cr${i}`) * 26,
  ry: 3 + random(`cq${i}`) * 9,
  a: random(`ca${i}`) * 180,
  o: 0.25 + random(`co${i}`) * 0.4,
}));

const STARS = Array.from({ length: 26 }, (_, i) => ({
  x: 110 + random(`sx${i}`) * 2180,
  y: 120 + random(`sy${i}`) * 1200,
  r: 10 + random(`sr${i}`) * 22,
  t: random(`st${i}`) * 6,
}));

const BoardArt: React.FC = () => {
  const squares: React.ReactNode[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = cell(c, r);
      const k = (c + r * 3) % 4;
      const fill = PALETTE[k]!;
      squares.push(<rect key={`s${c}${r}`} x={p.x - S / 2} y={p.y - S / 2} width={S} height={S} fill={fill} />);
      squares.push(<React.Fragment key={`m${c}${r}`}>{rosette(p.x + (random(`rx${c}${r}`) - 0.5) * 80, p.y + (random(`ry${c}${r}`) - 0.5) * 80, 70, k === 0 ? C.verm : C.cream, (c * 7 + r * 3) % 4)}</React.Fragment>);
    }
  }
  const grid: React.ReactNode[] = [];
  for (let c = 0; c <= COLS; c++) grid.push(<line key={`gc${c}`} x1={c * S} x2={c * S} y1={FIN} y2={BH} />);
  for (let r = 0; r <= ROWS; r++) grid.push(<line key={`gr${r}`} x1={0} x2={BW} y1={FIN + r * S} y2={FIN + r * S} />);
  const grain = Array.from({ length: 70 }, (_, i) => <path key={i} d={wave(`g${i}`, -RIM, BW + RIM, -RIM + (i + 0.5) * ((BH + 2 * RIM) / 70), 26)} />);
  const shuru = cell(0, 0);
  return (
    <svg width={BW} height={BH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={-RIM + 30 + i * 18} y={-RIM + 50 + i * 24} width={BW + 2 * RIM} height={BH + 2 * RIM} rx={40} fill="rgba(10,4,0,0.16)" />
      ))}
      <rect x={-RIM} y={-RIM} width={BW + 2 * RIM} height={BH + 2 * RIM} rx={34} fill={C.frame} />
      <rect x={-RIM + 10} y={-RIM + 10} width={BW + 2 * RIM - 20} height={BH + 2 * RIM - 20} rx={28} fill="none" stroke={C.frameHi} strokeWidth={10} opacity={0.7} />
      <rect x={-24} y={-24} width={BW + 48} height={BH + 48} fill="none" stroke={C.gold} strokeWidth={12} />
      <rect x={0} y={0} width={BW} height={FIN} fill={C.indigo} />
      <rect x={34} y={34} width={BW - 68} height={FIN - 68} fill="none" stroke={C.gold} strokeWidth={14} />
      <rect x={62} y={62} width={BW - 124} height={FIN - 124} fill="none" stroke={C.gold} strokeWidth={4} opacity={0.8} />
      {STARS.map((s, i) =>
        s.x > 1480 && s.x < 2380 ? null : <React.Fragment key={i}>{rosette(s.x, s.y, s.r, C.gold, 1)}</React.Fragment>,
      )}
      <g transform={`translate(${INBOX.x} 520)`}>
        {Array.from({ length: 16 }, (_, i) => (
          <rect key={i} x={-9} y={-420} width={18} height={150} fill={C.gold} opacity={0.55} transform={`rotate(${i * 22.5})`} />
        ))}
        <rect x={-230} y={-150} width={460} height={300} rx={26} fill={C.cream} stroke={C.gold} strokeWidth={18} />
        <path d="M -212 -128 L 0 40 L 212 -128" fill="none" stroke={C.goldDeep} strokeWidth={18} strokeLinejoin="round" />
      </g>
      <text x={INBOX.x} y={1010} textAnchor="middle" fontFamily={FONT.display} fontWeight={760} fontSize={210} letterSpacing="-6" fill={C.gold} stroke={C.indigoDeep} strokeWidth={10} paintOrder="stroke">
        Inbox
      </text>
      {squares}
      <g stroke="rgba(40,20,8,0.55)" strokeWidth={9}>{grid}</g>
      <text x={shuru.x} y={shuru.y + 175} textAnchor="middle" fontFamily={FONT.display} fontWeight={760} fontSize={120} letterSpacing="-4" fill={C.ink}>
        Shuru
      </text>
      <g fill="none" stroke="rgba(50,25,8,0.12)" strokeWidth={5}>{grain}</g>
      {CHIPS.map((c, i) => (
        <ellipse key={i} cx={c.x} cy={c.y} rx={c.rx} ry={c.ry} transform={`rotate(${c.a} ${c.x} ${c.y})`} fill="#C9A06A" opacity={c.o} />
      ))}
      {LADDERS.map(plainLadder)}
      <SnakeBody c={SMALL_SNAKE} wHead={130} wTail={26} seed="s" color="#5E8F3E" />
    </svg>
  );
};

const BOARD = <BoardArt />;

export const BIG_BODY = (
  <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <SnakeBody c={BIG_SNAKE} wHead={175} wTail={30} seed="b" />
  </svg>
);

const TABLE_GRAIN = Array.from({ length: 60 }, (_, i) => <path key={i} d={wave(`t${i}`, -2600, BW + 2600, -2400 + i * 160, 60)} />);

const TABLE = (
  <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <defs>
      <linearGradient id="tbl" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#6A4124" />
        <stop offset="0.5" stopColor={C.table} />
        <stop offset="1" stopColor={C.tableDeep} />
      </linearGradient>
    </defs>
    <rect x={-2600} y={-2400} width={BW + 5200} height={BH + 4800} fill="url(#tbl)" />
    <g fill="none" stroke="rgba(20,8,2,0.28)" strokeWidth={10}>{TABLE_GRAIN}</g>
  </svg>
);

const CLOTH = (
  <div style={{ position: "absolute", left: -520, top: -700, width: BW + 1040, height: BH + 1900 }}>
    <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, #8C2F22 0px, #8C2F22 150px, #E4CFA6 150px, #E4CFA6 180px, #22355C 180px, #22355C 320px, #E4CFA6 320px, #E4CFA6 350px, #C98A2E 350px, #C98A2E 400px, #E4CFA6 400px, #E4CFA6 430px)" }} />
    <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(90deg, rgba(0,0,0,0.07) 0px, rgba(0,0,0,0.07) 6px, rgba(0,0,0,0) 6px, rgba(0,0,0,0) 22px)" }} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(255,230,190,0.1), rgba(20,8,0,0.3))" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: -90, height: 90, background: "repeating-linear-gradient(90deg, #E4CFA6 0px, #E4CFA6 10px, rgba(0,0,0,0) 10px, rgba(0,0,0,0) 26px)", opacity: 0.85 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: -90, height: 90, background: "repeating-linear-gradient(90deg, #E4CFA6 0px, #E4CFA6 10px, rgba(0,0,0,0) 10px, rgba(0,0,0,0) 26px)", opacity: 0.85 }} />
  </div>
);

export const SnakeHead: React.FC<{ c: Curve; size: number; open: number; eye: number; tongue: number; color?: string; dark?: string }> = ({ c, size, open, eye, tongue, color = C.snake, dark = C.snakeDark }) => {
  const head = c.pts[0]!;
  const back = along(c, 0.03);
  const deg = (Math.atan2(head.y - back.y, head.x - back.x) * 180) / Math.PI;
  const k = size / 300;
  const jaw = open * 24;
  const half = (sign: number) => (
    <g transform={`rotate(${sign * jaw} -40 0)`}>
      <path d={`M -150 0 C -150 ${sign * 120}, 60 ${sign * 150}, 170 ${sign * 50} C 200 ${sign * 20}, 205 0, 200 0 Z`} fill={color} stroke={dark} strokeWidth={12} strokeLinejoin="round" />
      <polygon points={`140,${sign * 6} 160,${sign * 6} 150,${sign * -34}`} fill={C.paper} opacity={open > 0.1 ? 1 : 0} />
      <polygon points={`95,${sign * 4} 112,${sign * 4} 103,${sign * -26}`} fill={C.paper} opacity={open > 0.1 ? 1 : 0} />
      <g transform={`translate(40 ${sign * 70})`}>
        <ellipse rx={40} ry={30} fill={C.snakeBelly} stroke={dark} strokeWidth={8} />
        <ellipse rx={7 + 20 * (1 - eye)} ry={26 * Math.max(0.15, eye)} fill={C.ink} />
        <circle cx={-12} cy={-10} r={7} fill="#FFFBEA" opacity={eye} />
      </g>
      <circle cx={175} cy={sign * 22} r={7} fill={dark} />
    </g>
  );
  const flick = tongue > 0 ? 70 + tongue * 110 : 0;
  return (
    <g transform={`translate(${head.x} ${head.y}) rotate(${deg}) scale(${k})`}>
      <ellipse cx={20} cy={26} rx={200} ry={135} fill="rgba(25,12,4,0.3)" transform="translate(10 0)" />
      <path d={`M -40 0 L 205 ${-open * 95} L 205 ${open * 95} Z`} fill={C.redDeep} />
      <path d={`M -10 0 L 190 ${-open * 70} L 190 ${open * 70} Z`} fill="#D2513E" opacity={open} />
      {flick > 0 ? <path d={`M 150 0 L ${150 + flick} 0 L ${170 + flick} -18 M ${150 + flick} 0 L ${170 + flick} 18`} fill="none" stroke={C.redHot} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /> : null}
      {half(-1)}
      {half(1)}
      <path d={`M -120 -30 C -40 -60, 60 -60, 140 -30`} fill="none" stroke="#C9E39A" strokeWidth={10} strokeLinecap="round" opacity={0.4} />
    </g>
  );
};

export const SpamSquare: React.FC<{ hot: number; pulse: number }> = ({ hot, pulse }) => {
  const p = SPAM_CELL;
  return (
    <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <rect x={p.x - S / 2 + 6} y={p.y - S / 2 + 6} width={S - 12} height={S - 12} fill={C.red} />
      <rect x={p.x - S / 2 + 6} y={p.y - S / 2 + 6} width={S - 12} height={S - 12} fill="#FF5A3C" opacity={hot * (0.6 + 0.4 * pulse)} />
      {hot > 0
        ? [90, 60, 34].map((sw, i) => (
            <rect key={sw} x={p.x - S / 2 - 10} y={p.y - S / 2 - 10} width={S + 20} height={S + 20} rx={20} fill="none" stroke="#FF6A48" strokeWidth={sw} opacity={hot * (0.16 + i * 0.12) * (0.6 + pulse * 0.4)} />
          ))
        : null}
      <text x={p.x - S / 2 + 22} y={p.y + S / 2 - 36} fontFamily={FONT.display} fontWeight={800} fontSize={96} letterSpacing="-2" fill={C.cream} stroke={C.redDeep} strokeWidth={10} paintOrder="stroke">
        SPAM
      </text>
    </svg>
  );
};

export const LadderGlow: React.FC<{ l: Ladder; lit: number; words: number[]; shimmer?: number }> = ({ l, lit, words, shimmer = 0 }) => {
  const rungs: number[] = [];
  for (let y = l.foot - 70; y > l.top + 40; y -= 130) rungs.push(y);
  const sweepY = l.foot + (l.top - l.foot) * shimmer;
  return (
    <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {lit > 0 ? (
        <g opacity={lit}>
          {[150, 100, 70].map((w, i) => (
            <g key={w} stroke={C.goldHi} strokeWidth={w} strokeLinecap="round" opacity={0.12 + i * 0.06}>
              <line x1={l.x - RAIL} x2={l.x - RAIL} y1={l.foot} y2={l.top} />
              <line x1={l.x + RAIL} x2={l.x + RAIL} y1={l.foot} y2={l.top} />
            </g>
          ))}
          <g stroke={C.goldDeep} strokeWidth={56} strokeLinecap="round">
            <line x1={l.x - RAIL} x2={l.x - RAIL} y1={l.foot} y2={l.top} />
            <line x1={l.x + RAIL} x2={l.x + RAIL} y1={l.foot} y2={l.top} />
            {rungs.map((y) => <line key={y} x1={l.x - RAIL} x2={l.x + RAIL} y1={y} y2={y} />)}
          </g>
          <g stroke={C.gold} strokeWidth={40} strokeLinecap="round">
            <line x1={l.x - RAIL} x2={l.x - RAIL} y1={l.foot} y2={l.top} />
            <line x1={l.x + RAIL} x2={l.x + RAIL} y1={l.foot} y2={l.top} />
            {rungs.map((y) => <line key={y} x1={l.x - RAIL} x2={l.x + RAIL} y1={y} y2={y} />)}
          </g>
          <g stroke={C.goldHi} strokeWidth={10} strokeLinecap="round">
            <line x1={l.x - RAIL - 8} x2={l.x - RAIL - 8} y1={l.foot - 10} y2={l.top + 10} />
            <line x1={l.x + RAIL - 8} x2={l.x + RAIL - 8} y1={l.foot - 10} y2={l.top + 10} />
          </g>
          <g transform={`translate(${l.x} ${l.foot + 70})`}>
            <circle r={66} fill={C.gold} stroke={C.ink} strokeWidth={8} />
            {Array.from({ length: l.pips }, (_, i) => (
              <circle key={i} cx={(i - (l.pips - 1) / 2) * 34} cy={0} r={13} fill={C.ink} />
            ))}
          </g>
        </g>
      ) : null}
      {shimmer > 0 && shimmer < 1 ? <rect x={l.x - RAIL - 40} y={sweepY - 60} width={RAIL * 2 + 80} height={120} rx={60} fill={C.goldHi} opacity={0.45 * Math.sin(shimmer * Math.PI)} /> : null}
      {l.words.map((word, i) => {
        const p = words[i] ?? 0;
        if (p <= 0) return null;
        const y = plankY(l, i);
        const w = RAIL * 2 + 150;
        return (
          <g key={word}>
            <rect x={l.x - w / 2 + 12} y={y - 80 + 16} width={w} height={160} rx={22} fill="rgba(25,12,4,0.35)" opacity={p} />
            <rect x={l.x - w / 2} y={y - 80} width={w} height={160} rx={22} fill={C.paper} stroke={C.goldDeep} strokeWidth={12} opacity={Math.min(1, p * 2)} />
            <clipPath id={`clip-${word}`}>
              <rect x={l.x - w / 2} y={y - 90} width={w * p} height={180} />
            </clipPath>
            <text clipPath={`url(#clip-${word})`} x={l.x} y={y + 40} textAnchor="middle" fontFamily={FONT.display} fontWeight={760} fontSize={word.length > 7 ? 108 : 124} letterSpacing="-4" fill={C.ink}>
              {word}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const CtaPaint: React.FC<{ free: number; start: number; url: number; pay: number; kare: number; f: number }> = ({ free, start, url, pay, kare, f }) => {
  const x = 120;
  const line = (text: string, y: number, size: number, p: number, color: string, id: string, w = 1400) =>
    p <= 0 ? null : (
      <g>
        <clipPath id={id}>
          <rect x={x - 20} y={y - size} width={(w + 40) * p} height={size * 1.35} />
        </clipPath>
        <text clipPath={`url(#${id})`} x={x} y={y} fontFamily={FONT.display} fontWeight={780} fontSize={size} letterSpacing={-size * 0.04} fill={color} stroke={C.indigoDeep} strokeWidth={size * 0.06} paintOrder="stroke">
          {text}
        </text>
        {p < 1 ? <circle cx={x + w * p} cy={y - size * 0.35} r={size * 0.2} fill={C.goldHi} opacity={0.7} /> : null}
      </g>
    );
  const plate = Math.min(1, url);
  return (
    <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {line("Free mein", 360, 250, free, C.paper, "cta-a", 1150)}
      {line("start karo", 610, 250, start, C.paper, "cta-b", 1250)}
      {plate > 0 ? (
        <g transform={`translate(${x} 700) scale(${0.9 + 0.1 * plate})`} opacity={plate}>
          <rect x={10} y={14} width={1180} height={210} rx={105} fill="rgba(5,8,20,0.4)" />
          <rect x={0} y={0} width={1180} height={210} rx={105} fill={C.gold} stroke={C.goldHi} strokeWidth={8} />
          <rect x={70} y={62} width={118} height={86} rx={12} fill="none" stroke={C.indigoDeep} strokeWidth={14} />
          <path d="M 76 70 L 129 112 L 182 70" fill="none" stroke={C.indigoDeep} strokeWidth={14} strokeLinejoin="round" />
          <text x={226} y={148} fontFamily={FONT.display} fontWeight={780} fontSize={142} letterSpacing="-5" fill={C.indigoDeep}>
            mailinfra.co
          </text>
        </g>
      ) : null}
      {line("Paise tab,", 1100, 150, pay, C.goldHi, "cta-c", 760)}
      {line("jab kaam kare", 1270, 150, kare, C.goldHi, "cta-d", 1040)}
      {STARS.filter((s) => s.x <= 1480 || s.x >= 2380).map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.5} fill={C.goldHi} opacity={0.15 + 0.25 * Math.max(0, Math.sin(f * 0.12 + s.t))} />
      ))}
    </svg>
  );
};

export const WindowLight: React.FC<{ dusk: number; shift: number }> = ({ dusk, shift }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0 }}>
    <div
      style={{
        position: "absolute",
        left: -2600,
        top: -2400,
        width: BW + 5200,
        height: BH + 4800,
        background: `radial-gradient(ellipse 48% 40% at ${32 + shift * 30}% 36%, rgba(255,214,150,0.26) 0%, rgba(255,200,130,0.08) 55%, rgba(20,8,0,0.34) 100%)`,
      }}
    />
    {[0, 1].map((i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: -1200 + shift * 1800 + i * 1500,
          top: -600,
          width: 260,
          height: BH + 2400,
          transform: "rotate(-32deg)",
          transformOrigin: "50% 50%",
          background: "linear-gradient(90deg, rgba(20,8,0,0) 0%, rgba(20,8,0,0.16) 35%, rgba(20,8,0,0.16) 65%, rgba(20,8,0,0) 100%)",
        }}
      />
    ))}
    <div style={{ position: "absolute", left: -2600, top: -2400, width: BW + 5200, height: BH + 4800, background: "#0B0C24", opacity: dusk * 0.55 }} />
  </div>
);

export type Sprite = { id: string; x: number; y: number; z?: number; node: React.ReactNode; scale?: number; rot?: number };

export const World: React.FC<{ cam: Cam; plane?: React.ReactNode; sprites?: Sprite[]; light?: { dusk: number; shift: number }; shake?: { x: number; y: number; r: number } }> = ({
  cam,
  plane,
  sprites = [],
  light = { dusk: 0, shift: 0 },
  shake = { x: 0, y: 0, r: 0 },
}) => {
  const placed = sprites.map((s) => ({ s, p: project(cam, s.x, s.y, s.z ?? 0) })).sort((a, b) => a.p.z - b.p.z);
  return (
    <AbsoluteFill style={{ background: C.room, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 50% at 12% 0%, rgba(255,205,140,0.5) 0%, rgba(120,70,30,0.2) 45%, rgba(0,0,0,0) 75%)` }} />
      <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y}px) rotate(${shake.r}deg)` }}>
        <AbsoluteFill style={{ perspective: PERSP, perspectiveOrigin: `540px ${cam.sy}px` }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 0,
              height: 0,
              transformOrigin: "0 0",
              transform: `translate(540px, ${cam.sy}px) rotateX(${cam.tilt}deg) scale(${cam.zoom}) rotateZ(${cam.yaw}deg) translate(${-cam.x}px, ${-cam.y}px)`,
            }}
          >
            {TABLE}
            {CLOTH}
            {BOARD}
            {plane}
            <WindowLight dusk={light.dusk} shift={light.shift} />
          </div>
        </AbsoluteFill>
        {placed.map(({ s, p }) => (
          <div key={s.id} style={{ position: "absolute", left: p.x, top: p.y, width: 0, height: 0 }}>
            <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `scale(${p.s * (s.scale ?? 1)}) rotate(${s.rot ?? 0}deg)` }}>
              <div style={{ position: "absolute", left: 0, top: 0, transform: "translate(-50%, -100%)", filter: light.dusk > 0 ? `brightness(${1 - light.dusk * 0.45})` : undefined }}>{s.node}</div>
            </div>
          </div>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Blob: React.FC<{ x: number; y: number; w: number; h?: number; o?: number }> = ({ x, y, w, h = w * 0.45, o = 0.42 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: "50%", background: `radial-gradient(ellipse at center, rgba(15,6,0,${o}) 0%, rgba(15,6,0,${o * 0.5}) 45%, rgba(15,6,0,0) 72%)` }} />
);

export type TokenKind = "main" | "try" | "get" | "email";

const ENAMEL: Record<TokenKind, string> = { main: "", try: C.teal, get: C.saffron, email: C.plum };

export const TOKEN_NAMES: Record<TokenKind, string> = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

export const Token: React.FC<{ kind: TokenKind; glint?: number; squash?: number; mark?: number }> = ({ kind, glint = 0, squash = 0, mark = 0 }) => {
  const main = kind === "main";
  const id = `tk-${kind}`;
  return (
    <div style={{ position: "relative", width: 340, height: 480 }}>
      <svg width={340} height={480} viewBox="0 0 340 480" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transform: `scale(${1 + squash * 0.12}, ${1 - squash * 0.14})`, transformOrigin: "50% 100%" }}>
        <defs>
          <linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FFE7A3" />
            <stop offset="0.35" stopColor="#E0AE48" />
            <stop offset="0.8" stopColor="#8C5D16" />
            <stop offset="1" stopColor="#5E3C0C" />
          </linearGradient>
          <radialGradient id={`${id}-f`} cx="0.36" cy="0.3" r="0.8">
            <stop offset="0" stopColor={main ? "#FFF1C2" : ENAMEL[kind]} />
            <stop offset="0.45" stopColor={main ? "#E3B04C" : ENAMEL[kind]} />
            <stop offset="1" stopColor={main ? "#94621A" : "#2A1A10"} />
          </radialGradient>
        </defs>
        <ellipse cx={170} cy={446} rx={150} ry={34} fill="#5E3C0C" />
        <ellipse cx={170} cy={432} rx={150} ry={34} fill={`url(#${id}-b)`} />
        <path d="M 62 430 C 100 392, 132 372, 140 326 L 200 326 C 208 372, 240 392, 278 430 Z" fill={`url(#${id}-b)`} />
        <ellipse cx={170} cy={326} rx={52} ry={16} fill="#B9852C" />
        <circle cx={170} cy={172} r={166} fill="#6E4810" />
        <circle cx={170} cy={168} r={160} fill={`url(#${id}-b)`} />
        <circle cx={170} cy={168} r={136} fill={`url(#${id}-f)`} />
        <g transform="translate(170 104)" fill="none" stroke={main ? "#5B3A0E" : C.paper} strokeWidth={9} strokeLinejoin="round">
          <rect x={-58} y={-38} width={116} height={78} rx={10} />
          <path d="M -54 -32 L 0 10 L 54 -32" />
        </g>
        {main ? (
          <>
            <text x={171.5} y={214} textAnchor="middle" fontFamily={FONT.display} fontWeight={760} fontSize={47} letterSpacing="-1.5" fill="#FFEFC0" opacity={0.7}>
              willowrig.co
            </text>
            <text x={170} y={212} textAnchor="middle" fontFamily={FONT.display} fontWeight={760} fontSize={47} letterSpacing="-1.5" fill="#4A2E08">
              willowrig.co
            </text>
            {mark > 0 ? <path d={`M 34 230 L ${34 + 272 * mark} 230`} stroke={C.redHot} strokeWidth={10} strokeLinecap="round" /> : null}
          </>
        ) : null}
        <path d="M 60 110 A 125 125 0 0 1 150 44" fill="none" stroke="#FFFBE8" strokeWidth={12} strokeLinecap="round" opacity={0.65} />
        {glint > 0 ? (
          <g transform={`translate(92 66) scale(${glint})`} fill="#FFFFFF">
            <path d="M 0 -60 L 10 -10 L 60 0 L 10 10 L 0 60 L -10 10 L -60 0 L -10 -10 Z" />
          </g>
        ) : null}
      </svg>
    </div>
  );
};

const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};

const face = (v: number, cx: number, cy: number, sp: number, r: number) =>
  (PIPS[v] ?? []).map(([a, b], i) => <circle key={i} cx={cx + a * sp} cy={cy + b * sp} r={r} fill={v === 1 || v === 4 ? C.red : C.ink} />);

export const Die: React.FC<{ front: number; top: number; side: number }> = ({ front, top, side }) => (
  <svg width={200} height={200} viewBox="0 0 200 200" style={{ overflow: "visible" }}>
    <path d="M 20 70 L 130 70 L 130 190 L 20 190 Z" fill="#F3EBDC" stroke="#8D7C63" strokeWidth={4} strokeLinejoin="round" />
    <path d="M 20 70 L 70 30 L 180 30 L 130 70 Z" fill="#FFFBF2" stroke="#8D7C63" strokeWidth={4} strokeLinejoin="round" />
    <path d="M 130 70 L 180 30 L 180 150 L 130 190 Z" fill="#CFC1A6" stroke="#8D7C63" strokeWidth={4} strokeLinejoin="round" />
    {face(front, 75, 130, 30, 11)}
    {(PIPS[top] ?? []).map(([a, b], i) => (
      <ellipse key={`t${i}`} cx={100 + a * 26 - b * 12} cy={50 + b * 10} rx={9} ry={5} fill={top === 1 || top === 4 ? C.red : C.ink} />
    ))}
    {(PIPS[side] ?? []).map(([a, b], i) => (
      <ellipse key={`s${i}`} cx={155 + a * 11} cy={110 + b * 26 - a * 10} rx={5} ry={9} fill={side === 1 || side === 4 ? C.red : "#2A1F14"} />
    ))}
  </svg>
);

export const InvoiceCard: React.FC<{ x: number; y: number; rot: number; stamp: number; mark?: number; scale?: number }> = ({ x, y, rot, stamp, mark = 0, scale = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
    <div
      style={{
        position: "absolute",
        left: -320,
        top: -170,
        width: 640,
        height: 340,
        transform: `rotate(${rot}deg) scale(${scale})`,
        background: C.paper,
        borderRadius: 14,
        boxShadow: "18px 26px 0 rgba(20,8,0,0.3)",
        padding: "34px 40px",
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 104, letterSpacing: "-0.04em", color: C.ink, lineHeight: 1 }}>Invoice</div>
      <div style={{ marginTop: 28, fontFamily: FONT.ui, fontWeight: 500, fontSize: 46, color: "#6C5D4C" }}>From</div>
      <div style={{ position: "relative", display: "inline-block", fontFamily: FONT.ui, fontWeight: 700, fontSize: 62, color: C.ink, letterSpacing: "-0.02em" }}>
        willowrig.co
        {mark > 0 ? <div style={{ position: "absolute", left: -6, bottom: -8, height: 12, width: `${mark * 104}%`, background: C.redHot, borderRadius: 6 }} /> : null}
      </div>
      {stamp > 0 ? (
        <div
          style={{
            position: "absolute",
            right: 24,
            top: 150,
            transform: `rotate(-14deg) scale(${1 + (1 - stamp) * 0.6})`,
            opacity: Math.min(1, stamp * 2),
            border: `12px solid ${C.redHot}`,
            borderRadius: 16,
            padding: "2px 20px",
            fontFamily: FONT.display,
            fontWeight: 800,
            fontSize: 66,
            color: C.redHot,
            letterSpacing: "-0.02em",
          }}
        >
          SPAM
        </div>
      ) : null}
    </div>
  </div>
);

export const Tray: React.FC<{ safe: number; glow: number }> = ({ safe, glow }) => (
  <div style={{ position: "absolute", left: TRAY.x, top: TRAY.y, width: 0, height: 0 }}>
    <div style={{ position: "absolute", left: -330, top: -330, width: 660, height: 660, borderRadius: 40, background: "linear-gradient(135deg, #8A5A2E, #5B3519)", boxShadow: "30px 44px 0 rgba(15,6,0,0.35)" }} />
    <div style={{ position: "absolute", left: -270, top: -270, width: 540, height: 540, borderRadius: 24, background: "radial-gradient(circle at 35% 30%, #3B7A55, #1F4A33)", boxShadow: "inset 14px 18px 0 rgba(0,0,0,0.3)" }} />
    <div
      style={{
        position: "absolute",
        left: -300,
        top: 360,
        width: 600,
        height: 200,
        borderRadius: 24,
        background: `linear-gradient(135deg, #FFE7A3, #D9A43A 55%, #8C5D16)`,
        boxShadow: `14px 20px 0 rgba(15,6,0,0.35), 0 0 ${80 * glow}px rgba(120,230,160,${0.6 * glow})`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 26,
        fontFamily: FONT.display,
        fontWeight: 780,
        fontSize: 140,
        letterSpacing: "-0.04em",
        color: "#3E2606",
      }}
    >
      <svg width={110} height={110} viewBox="0 0 110 110" style={{ opacity: safe }}>
        <circle cx={55} cy={55} r={52} fill={C.green} />
        <path d="M 30 57 L 48 75 L 82 38" fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Safe
    </div>
  </div>
);

export const ReplyCard: React.FC<{ tick: number }> = ({ tick }) => (
  <div style={{ width: 1060, background: C.paper, borderRadius: 34, overflow: "hidden", boxShadow: "20px 30px 0 rgba(15,6,0,0.35)", border: `10px solid ${C.gold}` }}>
    <div style={{ background: C.green, padding: "22px 44px", display: "flex", alignItems: "center", gap: 22, fontFamily: FONT.ui, fontWeight: 750, fontSize: 60, color: "#fff" }}>
      <svg width={64} height={64} viewBox="0 0 64 64" style={{ transform: `scale(${tick})` }}>
        <circle cx={32} cy={32} r={30} fill="#fff" />
        <path d="M 17 33 L 28 44 L 47 22" fill="none" stroke={C.green} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Reply aaya
    </div>
    <div style={{ padding: "30px 44px 40px" }}>
      <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 56, color: C.ink }}>Priya Nair</div>
      <div style={{ fontFamily: FONT.ui, fontWeight: 500, fontSize: 42, color: "#6C5D4C", marginTop: 6 }}>Re: quick question about onboarding</div>
      <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 96, letterSpacing: "-0.04em", lineHeight: 1.02, color: C.ink, marginTop: 24 }}>Haan, kal baat karein?</div>
    </div>
  </div>
);

export const RulesCard: React.FC<{ rows: number[]; toggle: number; limit: number }> = ({ rows, toggle, limit }) => {
  const domains = [TOKEN_NAMES.try, TOKEN_NAMES.get, TOKEN_NAMES.email];
  const dots = [C.teal, C.saffron, C.plum];
  return (
    <div style={{ width: 1080, background: C.paper, borderRadius: 36, border: `10px solid ${C.gold}`, boxShadow: "22px 32px 0 rgba(15,6,0,0.35)", padding: "44px 52px 50px", boxSizing: "border-box" }}>
      <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 470, display: "block" }} />
      <div style={{ height: 6, background: C.gold, borderRadius: 3, margin: "30px 0 18px", opacity: 0.6 }} />
      {domains.map((d, i) => (
        <div key={d} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 0", borderBottom: `3px solid rgba(34,22,13,0.1)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22, fontFamily: FONT.ui, fontWeight: 650, fontSize: 52, color: C.ink, letterSpacing: "-0.02em" }}>
            <div style={{ width: 34, height: 34, borderRadius: 17, background: dots[i] }} />
            {d}
          </div>
          <div style={{ background: C.green, color: "#fff", fontFamily: FONT.ui, fontWeight: 700, fontSize: 42, padding: "8px 24px", borderRadius: 40, opacity: rows[i] ?? 0, transform: `scale(${0.7 + 0.3 * (rows[i] ?? 0)})` }}>Healthy</div>
        </div>
      ))}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 0 10px" }}>
        <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 52, color: C.ink }}>Warm-up</div>
        <div style={{ width: 150, height: 80, borderRadius: 40, background: toggle > 0.5 ? C.green : "#CFC4AE", position: "relative" }}>
          <div style={{ position: "absolute", top: 8, left: 8 + toggle * 70, width: 64, height: 64, borderRadius: 32, background: "#fff" }} />
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 0 0" }}>
        <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 52, color: C.ink }}>Daily limit</div>
        <div style={{ display: "flex", gap: 10 }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ width: 30, height: 64, borderRadius: 8, background: i < 4 ? (limit * 6 > i ? C.green : "#CFC4AE") : "#E8DFCC", border: i >= 4 ? "3px dashed #BFB193" : "none" }} />
          ))}
        </div>
      </div>
    </div>
  );
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const BoardCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1196 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ background: "rgba(30,17,8,0.94)", border: `4px solid ${C.gold}`, borderRadius: 26, padding: "12px 34px 16px", fontFamily: FONT.ui, fontWeight: 680, fontSize: 60, lineHeight: 1.16, letterSpacing: "-0.025em", whiteSpace: "nowrap" }}>
        {cur.words.map((x, i) => (
          <span key={i} style={{ color: f >= x.at - 1 ? C.paper : "rgba(241,226,192,0.42)" }}>
            {x.text}
            {i < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

export const DomainTag: React.FC<{ kind: TokenKind; p: number }> = ({ kind, p }) => (
  <div
    style={{
      transform: `scale(${0.7 + 0.3 * p})`,
      transformOrigin: "50% 100%",
      opacity: Math.min(1, p * 1.6),
      display: "flex",
      alignItems: "center",
      gap: 22,
      background: C.paper,
      border: `8px solid ${ENAMEL[kind] || C.gold}`,
      borderRadius: 30,
      padding: "12px 34px 16px 26px",
      fontFamily: FONT.ui,
      fontWeight: 700,
      fontSize: 92,
      letterSpacing: "-0.03em",
      color: C.ink,
      whiteSpace: "nowrap",
      boxShadow: "12px 18px 0 rgba(20,10,0,0.28)",
    }}
  >
    <div style={{ width: 46, height: 46, borderRadius: 23, background: ENAMEL[kind] || C.gold }} />
    {TOKEN_NAMES[kind]}
  </div>
);

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {children}
  </svg>
);
