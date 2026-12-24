import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, settle, snap, tween } from "./premium";

export const LS = {
  ink: "#0D0A1C",
  cream: "#FFF4E2",
  dim: "rgba(255,244,226,0.3)",
  panel: "#17133A",
  panelDeep: "#0F0C27",
  track: "#0A0818",
  gold: "#F4C352",
  goldDeep: "#A8761F",
  goldLight: "#FFE6A3",
  amber: "#F6A425",
  red: "#E5433B",
  redDeep: "#8F1C25",
  green: "#3CCB82",
  greenDeep: "#17794A",
  mint: "#5BE0A6",
  sky: "#63B8F6",
  violet: "#B89DFF",
  brand: "#2870BC",
  shield: "#7DEBE0",
};

export const DOMAIN = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

const hex = (h: string): readonly [number, number, number] => {
  if (h.startsWith("rgb")) {
    const m = h.match(/[\d.]+/g) ?? [];
    return [Number(m[0] ?? 0), Number(m[1] ?? 0), Number(m[2] ?? 0)];
  }
  const n = Number.parseInt(h.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};

export const mix = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  const k = Math.max(0, Math.min(1, t));
  const c = A.map((v, i) => Math.round(v + (B[i]! - v) * k));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

export const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

export const drop = (d = 1) => `${10 * d}px ${16 * d}px ${30 * d}px rgba(5,3,15,${0.35 + 0.08 * d}), ${2 * d}px ${3 * d}px ${6 * d}px rgba(5,3,15,0.3)`;

type Pt = [number, number];

const bez = (p: [Pt, Pt, Pt, Pt], u: number): Pt => {
  const v = 1 - u;
  const a = v * v * v;
  const b = 3 * v * v * u;
  const c = 3 * v * u * u;
  const d = u * u * u;
  return [a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]];
};

export type Stream = { path: [Pt, Pt, Pt, Pt]; from: number; to: number; every: number; life: number; color: string; size: number; seed: string; spread?: number; flap?: string };

const Envelope: React.FC<{ x: number; y: number; r: number; s: number; color: string; flap?: string; o?: number }> = ({ x, y, r, s, color, flap = "rgba(40,30,70,0.55)", o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>
    <rect x={-24} y={-16} width={48} height={32} rx={4} fill="rgba(5,3,15,0.35)" transform="translate(4 6)" />
    <rect x={-24} y={-16} width={48} height={32} rx={4} fill={color} />
    <path d="M -23 -15 L 0 3 L 23 -15" fill="none" stroke={flap} strokeWidth={3} strokeLinejoin="round" />
  </g>
);

const Flock: React.FC<{ f: number; s: Stream }> = ({ f, s }) => {
  const items: ReactNode[] = [];
  const first = Math.max(0, Math.floor((f - s.life - s.from) / s.every));
  for (let k = first; ; k++) {
    const b = s.from + k * s.every;
    if (b > f || b >= s.to) break;
    const u = (f - b) / s.life;
    if (u < 0 || u > 1) continue;
    const sp = s.spread ?? 40;
    const jx = (random(`${s.seed}x${k}`) - 0.5) * sp * 2;
    const jy = (random(`${s.seed}y${k}`) - 0.5) * sp * 2;
    const wob = Math.sin((f - b) * 0.18 + k) * 6;
    const [x, y] = bez(s.path, u);
    const [x2, y2] = bez(s.path, Math.min(1, u + 0.02));
    const ang = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI;
    const sc = s.size * (0.75 + random(`${s.seed}s${k}`) * 0.5);
    const fade = Math.min(1, u * 8, (1 - u) * 6);
    items.push(<Envelope key={k} x={x + jx * Math.sin(u * Math.PI)} y={y + jy * Math.sin(u * Math.PI) + wob} r={ang * 0.35 + Math.sin(k) * 10} s={sc} color={s.color} flap={s.flap} o={fade} />);
  }
  return <g>{items}</g>;
};

const ridge = (seed: string, base: number, amp: number, step = 60) => {
  let d = `M -20 1940 L -20 ${base}`;
  for (let x = -20; x <= 1120; x += step) {
    const n = Math.sin(x * 0.006 + random(`${seed}a`) * 6) * amp * 0.6 + (random(`${seed}${x}`) - 0.5) * amp * 0.8;
    d += ` L ${x} ${base - Math.abs(n)}`;
  }
  return `${d} L 1120 1940 Z`;
};

const RIDGES = [ridge("far", 1360, 150, 70), ridge("mid", 1470, 110, 55), ridge("near", 1600, 70, 45)];

const PINES = [
  { x: 600, y: 1760, h: 150 },
  { x: 660, y: 1770, h: 200 },
  { x: 735, y: 1765, h: 170 },
  { x: 880, y: 1745, h: 230 },
  { x: 950, y: 1740, h: 180 },
  { x: 1030, y: 1735, h: 240 },
  { x: 1075, y: 1740, h: 170 },
];

const LAMPS: [number, number][] = [
  [560, 1878],
  [720, 1876],
  [880, 1862],
  [1030, 1826],
];

const STARS = Array.from({ length: 80 }, (_, i) => ({ x: random(`sx${i}`) * 1080, y: random(`sy${i}`) * 1250, r: 1.2 + random(`sr${i}`) * 2.4, ph: random(`sp${i}`) * 6 }));

export const Castle: React.FC<{ f: number; dawn: number; shield: number; gate: number }> = ({ f, dawn, shield, gate }) => {
  const stone = mix("#2C2552", "#56607E", dawn);
  const lit = mix("#4A4078", "#8C96B2", dawn);
  const dark = mix("#1A1536", "#363E5A", dawn);
  const roof = mix("#4B1F3F", "#8E3A3A", dawn);
  const glow = mix("#FFC26A", "#FFE1A0", dawn);
  const wave = (k: number) => Math.sin(f * 0.16 + k) * 10;
  return (
    <g>
      <rect x={110} y={210} width={320} height={420} fill={stone} />
      <rect x={110} y={210} width={70} height={420} fill={lit} />
      {Array.from({ length: 6 }, (_, k) => (
        <rect key={k} x={110 + k * 56} y={176} width={36} height={40} fill={k === 0 ? lit : stone} />
      ))}
      <rect x={30} y={120} width={120} height={510} fill={lit} />
      <rect x={100} y={120} width={50} height={510} fill={stone} />
      <path d="M 18 124 L 90 6 L 162 124 Z" fill={roof} />
      <path d="M 18 124 L 90 6 L 90 124 Z" fill={mix("#6A2B55", "#B04F48", dawn)} />
      <rect x={390} y={80} width={130} height={550} fill={stone} />
      <rect x={390} y={80} width={40} height={550} fill={lit} />
      <path d="M 376 84 L 455 -40 L 534 84 Z" fill={roof} />
      <path d="M 376 84 L 455 -40 L 455 84 Z" fill={mix("#6A2B55", "#B04F48", dawn)} />
      <path d={`M 376 84 L 455 -40 L 534 84`} fill="none" stroke={LS.goldLight} strokeWidth={3} opacity={0.25 + 0.05 * wave(0) / 10} />
      {[
        [70, 220],
        [70, 360],
        [440, 190],
        [440, 330],
        [200, 280],
        [310, 280],
      ].map(([x, y], k) => (
        <path key={k} d={`M ${x} ${y! + 56} L ${x} ${y! + 16} Q ${x! + 16} ${y} ${x! + 32} ${y! + 16} L ${x! + 32} ${y! + 56} Z`} fill={glow} opacity={0.88} />
      ))}
      <path d="M 215 630 L 215 520 Q 270 460 325 520 L 325 630 Z" fill={dark} />
      <path d="M 225 630 L 225 524 Q 270 474 315 524 L 315 630 Z" fill={glow} opacity={0.35 + gate * 0.6} />
      <rect x={115} y={396} width={310} height={64} rx={10} fill={LS.cream} />
      <rect x={115} y={396} width={310} height={64} rx={10} fill="none" stroke={LS.goldDeep} strokeWidth={4} />
      <text x={270} y={441} textAnchor="middle" fontFamily={FONT.ui} fontWeight={800} fontSize={42} fill={LS.ink} letterSpacing="-0.5">
        {DOMAIN.main}
      </text>
      {shield > 0 ? (
        <g opacity={Math.min(1, shield * 1.4)} transform={`translate(270 640) scale(${0.85 + 0.15 * shield}) translate(-270 -640)`}>
          <path d="M -30 660 Q -30 30 270 0 Q 570 30 570 660 Z" fill={LS.shield} opacity={0.14} />
          <path d="M -30 660 Q -30 30 270 0 Q 570 30 570 660" fill="none" stroke={LS.shield} strokeWidth={8} opacity={0.85} />
          <path d="M 10 430 Q 20 110 190 60" fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.35} />
        </g>
      ) : null}
    </g>
  );
};

export const Tower: React.FC<{ x: number; base: number; h: number; color: string; dawn: number; p: number; f: number; k: number }> = ({ x, base, h, color, dawn, p, f, k }) => {
  const stone = mix("#2C2552", "#56607E", dawn);
  const lit = mix("#4A4078", "#8C96B2", dawn);
  const hh = h * p;
  const top = base - hh;
  return (
    <g>
      <rect x={x - 46} y={top} width={92} height={hh + 40} fill={stone} />
      <rect x={x - 46} y={top} width={30} height={hh + 40} fill={lit} />
      <path d={`M ${x - 62} ${top + 4} L ${x} ${top - 90 * p} L ${x + 62} ${top + 4} Z`} fill={color} />
      <path d={`M ${x - 62} ${top + 4} L ${x} ${top - 90 * p} L ${x} ${top + 4} Z`} fill="#FFFFFF" opacity={0.22} />
      <circle cx={x} cy={top + 70} r={60} fill={color} opacity={0.18 + 0.06 * Math.sin(f * 0.08 + k)} />
      <path d={`M ${x - 18} ${top + 96} L ${x - 18} ${top + 62} Q ${x} ${top + 42} ${x + 18} ${top + 62} L ${x + 18} ${top + 96} Z`} fill={color} />
    </g>
  );
};

export const Vortex: React.FC<{ f: number; x: number; y: number; p: number }> = ({ f, x, y, p }) => {
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <ellipse cx={0} cy={0} rx={250} ry={90} fill={LS.red} opacity={0.22} />
      {Array.from({ length: 6 }, (_, k) => (
        <ellipse key={k} cx={0} cy={4 * k} rx={230 - k * 36} ry={80 - k * 12} fill="none" stroke={k % 2 ? LS.red : "#FF8A6B"} strokeWidth={10} strokeDasharray="90 40" strokeDashoffset={-f * (4 + k)} opacity={0.9 - k * 0.08} />
      ))}
      <ellipse cx={0} cy={22} rx={50} ry={16} fill="#2A0508" />
      <g transform="translate(60 -230) rotate(6)">
        <rect x={-6} y={60} width={14} height={150} fill="#5A2A20" />
        <rect x={-120} y={-10} width={240} height={96} rx={12} fill={LS.cream} stroke={LS.redDeep} strokeWidth={6} />
        <text x={0} y={60} textAnchor="middle" fontFamily={FONT.display} fontWeight={820} fontSize={66} fill={LS.red} letterSpacing="-2">
          SPAM
        </text>
      </g>
    </g>
  );
};

export const KeyArt: React.FC<{ f: number; dawn: number; spam: number; streams: Stream[]; shield: number; towers: number; vortex: number; gate: number }> = ({ f, dawn, spam, streams, shield, towers, vortex, gate }) => {
  const top = mix(mix("#1C1452", "#1B4A70", dawn), "#3A0E2A", spam * 0.5);
  const midc = mix(mix("#45288A", "#3D7C9A", dawn), "#7A1A3E", spam * 0.6);
  const hor = mix(mix("#C04E86", "#F2AE68", dawn), "#E0483E", spam * 0.7);
  const r1 = mix(mix("#5A3A92", "#6C8CA8", dawn), "#6A2448", spam * 0.4);
  const r2 = mix(mix("#3C2870", "#4D6E8E", dawn), "#4A1838", spam * 0.4);
  const r3 = mix(mix("#271B52", "#34506E", dawn), "#2E1030", spam * 0.4);
  const ground = mix("#150F36", "#22364F", dawn);
  const tree = mix("#1B1342", "#203A52", dawn);
  const mist = mix("#E07AB0", "#FFD9A8", dawn);
  const sunY = 1430 - dawn * 110 - Math.max(0, f - 615) * 0.05;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="ls-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={top} />
            <stop offset="0.45" stopColor={midc} />
            <stop offset="0.72" stopColor={hor} />
            <stop offset="1" stopColor={hor} />
          </linearGradient>
          <radialGradient id="ls-moon" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FFF1D6" stopOpacity="0.55" />
            <stop offset="1" stopColor="#FFF1D6" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="ls-sun" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FFE2A6" stopOpacity="0.9" />
            <stop offset="0.35" stopColor="#FFC27A" stopOpacity="0.45" />
            <stop offset="1" stopColor="#FFB060" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ls-key" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.1" />
            <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#ls-sky)" />
        {STARS.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#FFF6E0" opacity={(1 - dawn) * (0.45 + 0.25 * Math.sin(f * 0.05 + s.ph))} />
        ))}
        <g opacity={1 - dawn}>
          <circle cx={560} cy={150} r={260} fill="url(#ls-moon)" />
          <circle cx={560} cy={150} r={92} fill="#FFF1D6" />
          <circle cx={590} cy={130} r={20} fill="#E9D9BC" />
          <circle cx={530} cy={180} r={13} fill="#E9D9BC" />
        </g>
        <g opacity={dawn}>
          <circle cx={880} cy={sunY} r={520} fill="url(#ls-sun)" />
          <circle cx={880} cy={sunY} r={120} fill="#FFE0A0" />
        </g>
        {[0, 1, 2].map((k) => {
          const x = ((f * (0.4 + k * 0.15) + k * 420) % 1700) - 400;
          return <ellipse key={k} cx={x} cy={110 + k * 80} rx={300} ry={22} fill={mix("#6A4AA8", "#FFE3C4", dawn)} opacity={0.22} />;
        })}
        <path d={RIDGES[0]} fill={r1} />
        <path d={RIDGES[1]} fill={r2} />
        <ellipse cx={540} cy={1330} rx={760} ry={70} fill={mist} opacity={0.28} />
        <path d={RIDGES[2]} fill={r3} />
        <ellipse cx={540} cy={1540} rx={700} ry={50} fill={mist} opacity={0.16} />
        {PINES.map((t, k) => (
          <g key={k}>
            <path d={`M ${t.x} ${t.y - t.h} L ${t.x + t.h * 0.3} ${t.y} L ${t.x - t.h * 0.3} ${t.y} Z`} fill={tree} />
            <path d={`M ${t.x} ${t.y - t.h} L ${t.x - t.h * 0.3} ${t.y} L ${t.x - t.h * 0.12} ${t.y} Z`} fill={mist} opacity={0.18} />
          </g>
        ))}
        {streams.map((s) => (
          <Flock key={s.seed} f={f} s={s} />
        ))}
        {towers > 0
          ? [
              { x: 640, base: 1700, h: 230, c: LS.mint },
              { x: 800, base: 1660, h: 290, c: LS.sky },
              { x: 960, base: 1710, h: 240, c: LS.violet },
            ].map((t, k) => <Tower key={k} x={t.x} base={t.base} h={t.h} color={t.c} dawn={dawn} p={Math.min(1, towers)} f={f} k={k} />)
          : null}
        <path d="M -20 1940 L -20 1760 Q 200 1700 420 1740 Q 760 1800 1100 1730 L 1100 1940 Z" fill={ground} />
        <path d="M 330 1930 Q 520 1840 700 1860 Q 900 1880 1100 1800 L 1100 1850 Q 900 1925 700 1915 Q 540 1905 420 1940 Z" fill={mix("#3A2C6A", "#6A7A90", dawn)} />
        {LAMPS.map((l, k) => (
          <g key={k}>
            <circle cx={l[0]} cy={l[1] - 70} r={44} fill="#FFC66B" opacity={0.18 + 0.04 * Math.sin(f * 0.07 + k)} />
            <rect x={l[0] - 4} y={l[1] - 64} width={8} height={64} fill={mix("#120C2A", "#1C2A3E", dawn)} />
            <circle cx={l[0]} cy={l[1] - 70} r={12} fill="#FFD58A" />
          </g>
        ))}
        <Vortex f={f} x={820} y={1760} p={vortex} />
        <g transform="translate(30 1352) scale(0.95)">
          <Castle f={f} dawn={dawn} shield={shield} gate={gate} />
        </g>
        <path d="M -20 1940 L -20 1900 Q 300 1880 600 1905 Q 850 1925 1100 1895 L 1100 1940 Z" fill={mix("#08061A", "#0E1A2C", dawn)} />
        <rect x={0} y={0} width={1080} height={1920} fill="url(#ls-key)" />
      </svg>
    </AbsoluteFill>
  );
};

export type Tone = { edge: string; head: string; headText: string; icon: string };

export const TONE: Record<"tip" | "pro" | "warn" | "good" | "brand", Tone> = {
  tip: { edge: LS.gold, head: "#2A2360", headText: LS.gold, icon: LS.gold },
  pro: { edge: LS.goldLight, head: LS.gold, headText: LS.ink, icon: LS.ink },
  warn: { edge: LS.red, head: LS.red, headText: LS.cream, icon: LS.cream },
  good: { edge: LS.green, head: LS.green, headText: LS.ink, icon: LS.ink },
  brand: { edge: "#7FB6F0", head: LS.brand, headText: LS.cream, icon: LS.cream },
};

export const Frame: React.FC<{ tone: Tone; w: number; h: number; children: ReactNode }> = ({ tone, w, h, children }) => (
  <div style={{ position: "relative", width: w, height: h, borderRadius: 26, background: `linear-gradient(160deg, ${LS.panel} 0%, ${LS.panelDeep} 100%)`, border: `5px solid ${tone.edge}`, boxShadow: `${drop(1.4)}, inset 0 0 0 3px rgba(0,0,0,0.35), inset 0 2px 0 8px rgba(255,255,255,0.03)`, overflow: "hidden" }}>
    {children}
    {[
      [10, 10],
      [w - 32, 10],
      [10, h - 32],
      [w - 32, h - 32],
    ].map(([x, y], k) => (
      <div key={k} style={{ position: "absolute", left: x, top: y, width: 12, height: 12, background: tone.edge, transform: "rotate(45deg)", opacity: 0.9 }} />
    ))}
  </div>
);

export const Bulb: React.FC<{ color: string; size?: number }> = ({ color, size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <path d="M 24 4 C 13 4 7 12 7 20 C 7 27 12 30 15 34 L 33 34 C 36 30 41 27 41 20 C 41 12 35 4 24 4 Z" fill={color} />
    <rect x={16} y={37} width={16} height={4} rx={2} fill={color} />
    <rect x={18} y={43} width={12} height={4} rx={2} fill={color} />
  </svg>
);

export const Warn: React.FC<{ color: string; size?: number }> = ({ color, size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <path d="M 24 4 L 46 43 L 2 43 Z" fill={color} strokeLinejoin="round" />
    <rect x={21.5} y={16} width={5} height={15} rx={2.5} fill={LS.red} />
    <circle cx={24} cy={37} r={3} fill={LS.red} />
  </svg>
);

export const Star: React.FC<{ color: string; size?: number }> = ({ color, size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <path d="M 24 3 L 30 17 L 45 18 L 33 28 L 37 43 L 24 35 L 11 43 L 15 28 L 3 18 L 18 17 Z" fill={color} />
  </svg>
);

export type Wd = { text: string; at: number; color?: string };

export const TipFace: React.FC<{ f: number; tone: Tone; header: string; badge?: ReactNode; icon: ReactNode; words: Wd[]; w: number; h: number; size?: number; foot?: ReactNode }> = ({ f, tone, header, badge, icon, words, w, h, size = 56, foot }) => (
  <Frame tone={tone} w={w} h={h}>
    <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 92, background: tone.head, display: "flex", alignItems: "center", gap: 18, paddingLeft: 36, borderBottom: `4px solid ${tone.edge}` }}>
      {badge ?? <Bulb color={tone.headText} />}
      <div style={{ fontFamily: FONT.display, fontWeight: 780, fontSize: 48, letterSpacing: "0.06em", color: tone.headText, textTransform: "uppercase" }}>{header}</div>
    </div>
    <div style={{ position: "absolute", left: 30, top: 122, width: 340, height: h - 152, borderRadius: 20, background: "rgba(255,255,255,0.05)", border: "2px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>{icon}</div>
    <div style={{ position: "absolute", left: 400, top: 118, width: w - 440, height: h - 148, display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT.ui, fontWeight: 720, fontSize: size, lineHeight: 1.14, letterSpacing: "-0.02em" }}>
        {words.map((wd, k) => (
          <span key={k} style={{ color: f >= wd.at - 1 ? (wd.color ?? LS.cream) : LS.dim }}>
            {wd.text}
            {k < words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
      {foot}
    </div>
  </Frame>
);

export const Chip: React.FC<{ text: string; color: string; fg?: string; size?: number }> = ({ text, color, fg = LS.ink, size = 40 }) => (
  <div style={{ alignSelf: "flex-start", marginTop: 18, padding: "8px 22px", borderRadius: 14, background: color, color: fg, fontFamily: FONT.ui, fontWeight: 800, fontSize: size, letterSpacing: "-0.01em" }}>{text}</div>
);

export type Face = { at: number; node: ReactNode };

export const FlipCard: React.FC<{ f: number; faces: Face[]; x: number; y: number; flip?: number }> = ({ f, faces, x, y, flip = 6 }) => {
  let k = 0;
  for (let i = 0; i < faces.length; i++) if (f >= faces[i]!.at - 2) k = i;
  const cur = faces[k]!;
  const next = faces[k + 1];
  let ang = 0;
  if (next && f >= next.at - 2 - flip) ang = 82 * tween(f, next.at - 2 - flip, next.at - 2, EASE.in);
  else if (k > 0 && f < cur.at - 2 + flip) ang = -82 * (1 - tween(f, cur.at - 2, cur.at - 2 + flip, EASE.out));
  return (
    <div style={{ position: "absolute", left: x, top: y, perspective: 2200 }}>
      <div style={{ transform: `rotateX(${ang}deg)`, transformOrigin: "50% 50%" }}>{cur.node}</div>
    </div>
  );
};

export type Seg = { fill: number; color: string; label?: [string, string]; lit?: number };

export const LoadBar: React.FC<{ f: number; x: number; y: number; w: number; h: number; segs: Seg[]; gap?: number; ghost?: { from: number; o: number; color: string }; shake?: number; glow?: number; glowColor?: string }> = ({ f, x, y, w, h, segs, gap = 16, ghost, shake = 0, glow = 0, glowColor = LS.gold }) => {
  const pad = 12;
  const iw = w - pad * 2;
  const ih = h - pad * 2;
  const n = segs.length;
  const sw = (iw - gap * (n - 1)) / n;
  return (
    <div style={{ position: "absolute", left: x + shake, top: y }}>
      <div style={{ position: "relative", width: w, height: h, borderRadius: h / 2, background: `linear-gradient(180deg, ${LS.goldLight} 0%, ${LS.gold} 40%, ${LS.goldDeep} 100%)`, boxShadow: `${drop(1.2)}${glow > 0 ? `, 0 0 ${60 * glow}px ${12 * glow}px ${glowColor}` : ""}` }}>
        {segs.map((s, i) => {
          const sx = pad + i * (sw + gap);
          const fw = Math.max(0, Math.min(1, s.fill)) * sw;
          const r = ih / 2;
          return (
            <div key={i} style={{ position: "absolute", left: sx, top: pad, width: sw, height: ih, borderRadius: r, background: LS.track, boxShadow: `inset 0 6px 12px rgba(0,0,0,0.7)${s.lit ? `, inset 0 0 0 ${4 * s.lit}px ${s.color}` : ""}`, overflow: "hidden" }}>
              {ghost && i === 0 && ghost.o > 0 ? <div style={{ position: "absolute", left: 0, top: 0, width: ghost.from * sw, height: ih, background: ghost.color, opacity: ghost.o * 0.55 }} /> : null}
              {fw > 0 ? (
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    width: Math.max(fw, ih * 0.6),
                    height: ih,
                    borderRadius: r,
                    backgroundColor: s.color,
                    backgroundImage: "linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 45%, rgba(0,0,0,0.18) 100%), repeating-linear-gradient(-55deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 26px, rgba(0,0,0,0.16) 26px, rgba(0,0,0,0.16) 52px)",
                    backgroundPosition: `0 0, ${f * 2.2}px 0`,
                    transform: fw < ih * 0.6 ? `scaleX(${fw / (ih * 0.6)})` : undefined,
                    transformOrigin: "0 50%",
                  }}
                />
              ) : null}
              {fw > 8 && s.fill < 0.995 ? <div style={{ position: "absolute", left: fw - 26, top: ih * 0.18, width: 30, height: ih * 0.64, borderRadius: 20, background: "rgba(255,255,255,0.75)", filter: "blur(6px)" }} /> : null}
            </div>
          );
        })}
      </div>
      {segs.some((s) => s.label) ? (
        <div style={{ position: "relative", width: w, height: 100, marginTop: 10 }}>
          {segs.map((s, i) =>
            s.label ? (
              <div key={i} style={{ position: "absolute", left: pad + i * (sw + gap) + 8, width: sw - 16, top: 0, padding: "6px 0 8px", borderRadius: 16, background: "rgba(13,10,28,0.82)", textAlign: "center", fontFamily: FONT.ui, fontWeight: 760, fontSize: 40, lineHeight: 1.08, letterSpacing: "-0.02em" }}>
                <div style={{ color: LS.cream }}>{s.label[0]}</div>
                <div style={{ color: s.color }}>{s.label[1]}</div>
              </div>
            ) : null,
          )}
        </div>
      ) : null}
    </div>
  );
};

export const BarLabel: React.FC<{ x: number; y: number; w: number; left: string; right: string; color: string; size?: number }> = ({ x, y, w, left, right, color, size = 46 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: FONT.ui, fontWeight: 780, fontSize: size, letterSpacing: "-0.02em", textShadow: "0 3px 10px rgba(0,0,0,0.6)" }}>
    <span style={{ color: LS.cream, padding: "2px 16px", borderRadius: 14, background: "rgba(13,10,28,0.72)" }}>{left}</span>
    <span style={{ color, padding: "2px 16px", borderRadius: 14, background: "rgba(13,10,28,0.72)" }}>{right}</span>
  </div>
);

export const Spinner: React.FC<{ x: number; y: number; size: number; angle: number; color: string; done: number; o?: number }> = ({ x, y, size, angle, color, done, o = 1 }) => {
  const n = 12;
  const check = tween(done, 0.35, 1, EASE.out);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: size, height: size, opacity: o }}>
      <svg width={size} height={size} viewBox="0 0 200 200" style={{ overflow: "visible" }}>
        <circle cx={100} cy={100} r={96} fill={LS.panelDeep} stroke={LS.gold} strokeWidth={6} />
        <g transform={`rotate(${angle} 100 100)`} opacity={1 - done}>
          {Array.from({ length: n }, (_, i) => (
            <rect key={i} x={93} y={14} width={14} height={34} rx={7} fill={color} opacity={0.18 + (0.82 * i) / (n - 1)} transform={`rotate(${(i * 360) / n} 100 100)`} />
          ))}
        </g>
        <g opacity={1 - done}>
          <rect x={64} y={76} width={72} height={50} rx={7} fill={LS.cream} />
          <path d="M 66 79 L 100 106 L 134 79" fill="none" stroke={LS.panel} strokeWidth={6} strokeLinejoin="round" />
        </g>
        {done > 0 ? (
          <g transform={`translate(100 100) scale(${0.6 + 0.4 * Math.min(1, done * 1.3)}) translate(-100 -100)`}>
            <circle cx={100} cy={100} r={86} fill={LS.green} />
            <path d="M 58 102 L 88 132 L 144 72" fill="none" stroke={LS.ink} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={150} strokeDashoffset={150 * (1 - check)} />
          </g>
        ) : null}
      </svg>
    </div>
  );
};

export type TitleState = { at: number; lines: Wd[][]; color: string; size: number };

const Dots: React.FC<{ f: number; color: string; size: number }> = ({ f, color, size }) => (
  <span style={{ display: "inline-flex", gap: size * 0.06, marginLeft: size * 0.04 }}>
    {[0, 1, 2].map((k) => (
      <span key={k} style={{ display: "inline-block", width: size * 0.13, height: size * 0.13, borderRadius: "50%", background: color, transform: `translateY(${-Math.max(0, Math.sin(f * 0.16 - k * 0.9)) * size * 0.12}px)` }} />
    ))}
  </span>
);

const TitleLines: React.FC<{ f: number; st: TitleState; out: number }> = ({ f, st, out }) => (
  <>
    {st.lines.map((line, li) => (
      <div key={li} style={{ overflow: "hidden", lineHeight: 1.0, paddingBottom: st.size * 0.1, marginBottom: -st.size * 0.05, whiteSpace: "nowrap" }}>
        {line.map((wd, k) => {
          const p = tween(f, wd.at - 7, wd.at + 1, EASE.out);
          const dots = wd.text.endsWith("...");
          const text = dots ? wd.text.slice(0, -3) : wd.text;
          return (
            <span key={k} style={{ display: "inline-block", marginRight: "0.22em", transform: `translateY(${(1 - p) * 108 - out * 108}%)`, fontFamily: FONT.display, fontWeight: 740, fontSize: st.size, letterSpacing: "-0.05em", color: wd.color ?? st.color, textShadow: "0 6px 24px rgba(0,0,0,0.45)" }}>
              {text}
              {dots ? <Dots f={f} color={wd.color ?? st.color} size={st.size} /> : null}
            </span>
          );
        })}
      </div>
    ))}
  </>
);

export const StatusTitle: React.FC<{ f: number; states: TitleState[]; x?: number; y?: number; width?: number }> = ({ f, states, x = 70, y = 280, width = 760 }) => {
  let k = -1;
  for (let i = 0; i < states.length; i++) if (f >= states[i]!.at - 7) k = i;
  if (k < 0) return null;
  const st = states[k]!;
  const prev = states[k - 1];
  const out = prev ? tween(f, st.at - 7, st.at + 1, EASE.out) : 1;
  return (
    <>
      {prev && out < 1 ? (
        <div style={{ position: "absolute", left: x, top: y, width }}>
          <TitleLines f={f} st={prev} out={out} />
        </div>
      ) : null}
      <div style={{ position: "absolute", left: x, top: y, width }}>
        <TitleLines f={f} st={st} out={0} />
      </div>
    </>
  );
};

export const PauseMenu: React.FC<{ f: number; select: number; press: number; options: string[]; from: number; to: number }> = ({ f, select, press, options, from, to }) => {
  const slide = tween(f, select, select + 6, EASE.inOut);
  const pick = slide >= 0.5 ? to : from;
  const pr = f >= press && f < press + 8 ? 1 - Math.abs(f - press - 3) / 4 : 0;
  return (
    <div style={abs(60, 300, 960, 1000)}>
      <Frame tone={TONE.tip} w={960} h={1000}>
        <div style={{ position: "absolute", left: 60, top: 60, fontFamily: FONT.display, fontWeight: 760, fontSize: 140, letterSpacing: "-0.05em", color: LS.cream }}>Paused</div>
        <div style={{ position: "absolute", left: 66, top: 226, fontFamily: FONT.ui, fontWeight: 700, fontSize: 46, color: LS.gold }}>Cold email campaign</div>
        <div style={{ position: "absolute", left: 50, top: 330 + (from + (to - from) * slide) * 200, width: 860, height: 170, borderRadius: 24, background: LS.gold, boxShadow: `0 0 50px 4px rgba(244,195,82,0.35)`, transform: `scale(${1 - pr * 0.04})` }} />
        {options.map((o, k) => (
          <div key={o} style={{ position: "absolute", left: 50, top: 330 + k * 200, width: 860, height: 170, borderRadius: 24, border: k === pick ? "none" : "3px solid rgba(255,244,226,0.18)", display: "flex", alignItems: "center", paddingLeft: 60, gap: 34, transform: k === pick ? `scale(${1 - pr * 0.04})` : undefined }}>
            <svg width={50} height={50} viewBox="0 0 50 50" style={{ opacity: k === pick ? 1 : 0 }}>
              <path d="M 10 6 L 44 25 L 10 44 Z" fill={LS.ink} />
            </svg>
            <span style={{ fontFamily: FONT.display, fontWeight: 740, fontSize: 92, letterSpacing: "-0.04em", color: k === pick ? LS.ink : LS.cream }}>{o}</span>
          </div>
        ))}
      </Frame>
    </div>
  );
};

export const PressStart: React.FC<{ f: number; x: number; y: number; w: number; text: string; p: number }> = ({ f, x, y, w, text, p }) => {
  const breathe = 0.5 + 0.5 * Math.sin(f * 0.13);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: 180, opacity: p, transform: `translateY(${(1 - p) * 30}px) scale(${1 + breathe * 0.012})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 90, background: `linear-gradient(180deg, ${LS.goldLight} 0%, ${LS.gold} 45%, ${LS.goldDeep} 100%)`, boxShadow: `${drop(1.4)}, 0 0 ${40 + breathe * 30}px ${6 + breathe * 6}px rgba(244,195,82,${0.25 + breathe * 0.2})` }} />
      <div style={{ position: "absolute", left: 10, top: 10, right: 10, bottom: 10, borderRadius: 80, background: `linear-gradient(160deg, ${LS.panel} 0%, ${LS.panelDeep} 100%)`, display: "flex", alignItems: "center", gap: 34, paddingLeft: 26 }}>
        <svg width={124} height={124} viewBox="0 0 124 124">
          <circle cx={62} cy={66} r={56} fill={LS.goldDeep} />
          <circle cx={62} cy={60} r={56} fill={LS.gold} />
          <path d="M 48 36 L 88 60 L 48 84 Z" fill={LS.ink} />
        </svg>
        <span style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 92, letterSpacing: "-0.045em", color: LS.cream }}>{text}</span>
      </div>
    </div>
  );
};

export const ReplyFace: React.FC<{ f: number; w: number; h: number; header: Wd[]; name: string; subject: string; body: string; bodyAt: number }> = ({ f, w, h, header, name, subject, body, bodyAt }) => {
  const b = f < bodyAt ? 0 : snap(f, bodyAt);
  return (
    <Frame tone={TONE.good} w={w} h={h}>
      <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 92, background: LS.green, display: "flex", alignItems: "center", gap: 18, paddingLeft: 36, borderBottom: `4px solid ${LS.green}` }}>
        <Star color={LS.ink} />
        <div style={{ fontFamily: FONT.display, fontWeight: 780, fontSize: 48, letterSpacing: "0.04em", textTransform: "uppercase" }}>
          {header.map((wd, k) => (
            <span key={k} style={{ color: f >= wd.at - 1 ? LS.ink : "rgba(13,10,28,0.35)" }}>
              {wd.text}
              {k < header.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 40, top: 122, display: "flex", alignItems: "center", gap: 28 }}>
        <div style={{ width: 120, height: 120, borderRadius: 60, background: LS.sky, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: 52, color: LS.ink, boxShadow: drop(0.6) }}>DO</div>
        <div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 56, color: LS.cream, letterSpacing: "-0.02em" }}>{name}</div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 40, color: LS.gold, letterSpacing: "-0.02em" }}>{subject}</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 40, top: 270, padding: "20px 34px", borderRadius: "34px 34px 34px 10px", background: LS.cream, color: LS.ink, fontFamily: FONT.ui, fontWeight: 760, fontSize: 60, letterSpacing: "-0.02em", transform: `scale(${b})`, transformOrigin: "0 100%", boxShadow: drop(0.8) }}>{body}</div>
    </Frame>
  );
};

export type BrandRow = { label: string; state: string; at: number; color?: string };

export const BrandFace: React.FC<{ f: number; w: number; h: number; rows: BrandRow[] }> = ({ f, w, h, rows }) => (
  <Frame tone={TONE.brand} w={w} h={h}>
    <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 92, background: LS.brand, display: "flex", alignItems: "center", paddingLeft: 36, borderBottom: "4px solid #7FB6F0" }}>
      <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ height: 52 }} />
    </div>
    <div style={{ position: "absolute", left: 40, top: 118, right: 40 }}>
      {rows.map((r, k) => {
        const p = f < r.at ? 0 : settle(f, r.at);
        const on = f >= r.at + 4;
        return (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 70, borderBottom: k < rows.length - 1 ? "2px solid rgba(255,244,226,0.1)" : "none", opacity: 0.35 + 0.65 * p, transform: `translateX(${(1 - p) * 20}px)` }}>
            <span style={{ fontFamily: FONT.ui, fontWeight: 720, fontSize: 44, color: LS.cream, letterSpacing: "-0.02em" }}>{r.label}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 12, padding: "4px 18px", borderRadius: 12, background: on ? (r.color ?? LS.green) : "rgba(255,244,226,0.12)", fontFamily: FONT.ui, fontWeight: 800, fontSize: 40, color: on ? LS.ink : LS.dim }}>
              {r.state}
            </span>
          </div>
        );
      })}
    </div>
  </Frame>
);

const ic = (children: ReactNode, size = 300) => (
  <svg width={size} height={size} viewBox="0 0 300 300" style={{ overflow: "visible" }}>
    {children}
  </svg>
);

const env = (x: number, y: number, s: number, r: number, c: string, key: string | number, flap = LS.panel) => (
  <g key={key} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-30} y={-20} width={60} height={40} rx={5} fill={c} />
    <path d="M -29 -19 L 0 4 L 29 -19" fill="none" stroke={flap} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

export const IconHourglass: React.FC<{ f: number }> = ({ f }) => {
  const t = (f % 120) / 120;
  return ic(
    <g transform={`rotate(${Math.sin(f * 0.04) * 4} 150 150)`}>
      <rect x={70} y={30} width={160} height={22} rx={8} fill={LS.gold} />
      <rect x={70} y={248} width={160} height={22} rx={8} fill={LS.gold} />
      <path d="M 90 52 L 210 52 Q 210 120 160 150 Q 210 180 210 248 L 90 248 Q 90 180 140 150 Q 90 120 90 52 Z" fill="rgba(255,244,226,0.12)" stroke={LS.cream} strokeWidth={6} />
      <path d={`M ${100 + t * 30} ${70 + t * 50} L ${200 - t * 30} ${70 + t * 50} Q 180 120 150 146 Q 120 120 ${100 + t * 30} ${70 + t * 50} Z`} fill={LS.amber} />
      <rect x={147} y={146} width={6} height={90} fill={LS.amber} />
      <path d={`M 100 246 Q 150 ${236 - t * 40} 200 246 Z`} fill={LS.amber} />
      {env(150, 92 + t * 20, 0.7, -8, LS.cream, "e")}
    </g>,
  );
};

export const IconCobweb: React.FC<{ f: number }> = ({ f }) =>
  ic(
    <g>
      <path d="M 30 150 L 70 110 L 230 110 L 270 150 L 270 250 L 30 250 Z" fill="rgba(255,244,226,0.1)" stroke={LS.cream} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 30 150 L 100 150 Q 110 185 150 185 Q 190 185 200 150 L 270 150" fill="none" stroke={LS.cream} strokeWidth={6} strokeLinejoin="round" />
      <g stroke="rgba(255,244,226,0.65)" strokeWidth={2.5} fill="none">
        {[0, 1, 2, 3, 4].map((k) => (
          <line key={k} x1={230} y1={110} x2={230 - Math.cos((k * Math.PI) / 8) * 90} y2={110 + Math.sin((k * Math.PI) / 8) * 90} />
        ))}
        {[30, 55, 80].map((r) => (
          <path key={r} d={`M ${230 - r} 110 Q ${230 - r * 0.8} ${110 + r * 0.25} ${230 - r * 0.92} ${110 + r * 0.38} Q ${230 - r * 0.65} ${110 + r * 0.55} ${230 - r * 0.7} ${110 + r * 0.71} Q ${230 - r * 0.32} ${110 + r * 0.78} ${230} ${110 + r}`} />
        ))}
      </g>
      <line x1={190} y1={110} x2={190} y2={160 + Math.sin(f * 0.07) * 8} stroke="rgba(255,244,226,0.6)" strokeWidth={2} />
      <circle cx={190} cy={166 + Math.sin(f * 0.07) * 8} r={9} fill={LS.cream} />
      <text x={150} y={232} textAnchor="middle" fontFamily={FONT.ui} fontWeight={800} fontSize={40} fill={LS.gold}>
        Replies
      </text>
    </g>,
  );

export const IconChest: React.FC<{ f: number; open: number }> = ({ f, open }) =>
  ic(
    <g>
      {open > 0
        ? Array.from({ length: 7 }, (_, k) => {
            const a = -Math.PI / 2 + (k - 3) * 0.28;
            return <path key={k} d={`M 150 150 L ${150 + Math.cos(a - 0.06) * 170 * open} ${150 + Math.sin(a - 0.06) * 170 * open} L ${150 + Math.cos(a + 0.06) * 170 * open} ${150 + Math.sin(a + 0.06) * 170 * open} Z`} fill={LS.goldLight} opacity={0.35 + 0.1 * Math.sin(f * 0.1 + k)} />;
          })
        : null}
      <rect x={50} y={150} width={200} height={110} rx={12} fill="#8A4B22" />
      <rect x={50} y={150} width={60} height={110} rx={12} fill="#A85E2C" />
      <rect x={50} y={190} width={200} height={16} fill={LS.gold} />
      <rect x={135} y={180} width={30} height={40} rx={6} fill={LS.goldLight} />
      <g transform={`rotate(${-open * 38} 50 150)`}>
        <path d="M 50 150 L 50 110 Q 150 60 250 110 L 250 150 Z" fill="#9C5627" />
        <path d="M 50 150 L 50 110 Q 150 60 250 110 L 250 124 Q 150 76 50 124 Z" fill={LS.gold} />
      </g>
      {open > 0 ? <g transform={`translate(150 ${150 - open * 60}) scale(${open})`}>{env(0, 0, 1.3, -6, LS.goldLight, "s", LS.goldDeep)}</g> : null}
    </g>,
  );

export const IconBlast: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  const items = Array.from({ length: 16 }, (_, k) => {
    const t = Math.max(0, ((f - at - k * 1.5) % 40) / 40);
    const a = -Math.PI / 2 + (random(`bl${k}`) - 0.5) * 2.4;
    const d = 30 + t * 150;
    return env(150 + Math.cos(a) * d, 150 + Math.sin(a) * d, 0.55 + t * 0.2, a * 40, LS.cream, k);
  });
  return ic(
    <g>
      {f >= at ? items : null}
      <g transform="translate(95 150) scale(0.24)">
        <Castle f={f} dawn={0.2} shield={0} gate={1} />
      </g>
    </g>,
  );
};

export const IconFilter: React.FC<{ f: number; stamp: number }> = ({ f, stamp }) =>
  ic(
    <g>
      {[0, 1, 2].map((k) => {
        const t = ((f + k * 14) % 42) / 42;
        return env(110 + k * 40, 20 + t * 90, 0.6, (k - 1) * 14, LS.cream, k);
      })}
      <path d="M 40 110 L 260 110 L 180 190 L 180 240 L 120 260 L 120 190 Z" fill={LS.gold} />
      <path d="M 40 110 L 260 110 L 250 124 L 50 124 Z" fill={LS.goldLight} />
      <g transform={`translate(150 215) rotate(-10) scale(${stamp > 0 ? 1.4 - 0.4 * Math.min(1, stamp) : 0})`} opacity={Math.min(1, stamp * 2)}>
        <rect x={-110} y={-42} width={220} height={84} rx={10} fill={LS.red} stroke={LS.cream} strokeWidth={6} />
        <text x={0} y={22} textAnchor="middle" fontFamily={FONT.display} fontWeight={840} fontSize={64} fill={LS.cream} letterSpacing="-2">
          SPAM
        </text>
      </g>
    </g>,
  );

export const IconInvoice: React.FC<{ stamp: number }> = ({ stamp }) =>
  ic(
    <g>
      <g transform="rotate(-5 150 150)">
        <rect x={62} y={28} width={180} height={240} rx={10} fill="rgba(0,0,0,0.35)" transform="translate(8 10)" />
        <rect x={62} y={28} width={180} height={240} rx={10} fill={LS.cream} />
        <text x={84} y={82} fontFamily={FONT.display} fontWeight={800} fontSize={42} fill={LS.ink} letterSpacing="-1.5">
          Invoice
        </text>
        {[110, 140, 170, 200, 230].map((y, k) => (
          <rect key={y} x={84} y={y} width={k % 2 ? 100 : 136} height={12} rx={6} fill="rgba(13,10,28,0.18)" />
        ))}
      </g>
      <g transform={`translate(150 170) rotate(-16) scale(${stamp > 0 ? 1.5 - 0.5 * Math.min(1, stamp) : 0})`} opacity={Math.min(1, stamp * 2)}>
        <rect x={-120} y={-44} width={240} height={88} rx={10} fill="none" stroke={LS.red} strokeWidth={10} />
        <text x={0} y={24} textAnchor="middle" fontFamily={FONT.display} fontWeight={840} fontSize={70} fill={LS.red} letterSpacing="-2">
          SPAM
        </text>
      </g>
    </g>,
  );

export const IconTowers: React.FC<{ f: number; lit: number[] }> = ({ f, lit }) =>
  ic(
    <g>
      <rect x={10} y={250} width={280} height={30} rx={8} fill="rgba(255,244,226,0.12)" />
      {[LS.mint, LS.sky, LS.violet].map((c, k) => {
        const x = 60 + k * 90;
        const h = [130, 170, 140][k]!;
        const p = lit[k] ?? 0;
        return (
          <g key={k}>
            <rect x={x - 28} y={250 - h} width={56} height={h} fill="#4A4078" />
            <rect x={x - 28} y={250 - h} width={18} height={h} fill="#6A5FA0" />
            <path d={`M ${x - 38} ${252 - h} L ${x} ${190 - h} L ${x + 38} ${252 - h} Z`} fill={p > 0 ? c : "#3A3260"} />
            <circle cx={x} cy={285 - h} r={34} fill={c} opacity={p * (0.25 + 0.05 * Math.sin(f * 0.1 + k))} />
            <rect x={x - 11} y={270 - h} width={22} height={30} rx={11} fill={p > 0 ? c : "#2A2350"} />
          </g>
        );
      })}
    </g>,
  );

export const IconDays: React.FC<{ f: number; n: number }> = ({ f, n }) =>
  ic(
    <g>
      <circle cx={150} cy={96} r={74} fill={LS.amber} opacity={0.18} />
      <circle cx={150} cy={96} r={48} fill={LS.amber} />
      {Array.from({ length: 10 }, (_, k) => {
        const a = (k / 10) * Math.PI * 2 + f * 0.01;
        return <line key={k} x1={150 + Math.cos(a) * 60} y1={96 + Math.sin(a) * 60} x2={150 + Math.cos(a) * 80} y2={96 + Math.sin(a) * 80} stroke={LS.amber} strokeWidth={8} strokeLinecap="round" />;
      })}
      {["M", "T", "W", "T", "F"].map((d, k) => {
        const on = n > k;
        const x = 30 + k * 52;
        return (
          <g key={k}>
            <rect x={x} y={262 - (k + 1) * 14} width={40} height={(k + 1) * 14} rx={6} fill={on ? LS.mint : "rgba(255,244,226,0.12)"} />
            <text x={x + 20} y={300} textAnchor="middle" fontFamily={FONT.ui} fontWeight={800} fontSize={40} fill={on ? LS.cream : LS.dim}>
              {d}
            </text>
          </g>
        );
      })}
    </g>,
  );

export const IconShield: React.FC<{ f: number; p: number }> = ({ f, p }) =>
  ic(
    <g>
      <g transform="translate(78 120) scale(0.27)">
        <Castle f={f} dawn={0.8} shield={0} gate={0.4} />
      </g>
      <g opacity={p} transform={`translate(150 170) scale(${0.8 + 0.2 * p}) translate(-150 -170)`}>
        <path d="M 150 30 L 260 70 L 260 150 Q 260 240 150 290 Q 40 240 40 150 L 40 70 Z" fill={LS.shield} opacity={0.16} />
        <path d="M 150 30 L 260 70 L 260 150 Q 260 240 150 290 Q 40 240 40 150 L 40 70 Z" fill="none" stroke={LS.shield} strokeWidth={9} strokeLinejoin="round" />
      </g>
      <g transform={`translate(232 238) scale(${p})`}>
        <circle r={38} fill={LS.green} />
        <path d="M -18 0 L -5 13 L 19 -12" fill="none" stroke={LS.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>,
  );
