import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, settle, tween } from "./premium";

export const MT = {
  black: "#05070A",
  night: "#0A1119",
  navy: "#0F1D2B",
  steel: "#1B2632",
  steelHi: "#5B7895",
  rim: "#9FD8FF",
  cyan: "#7CC8F2",
  amber: "#F5A443",
  gold: "#F3CF86",
  goldDeep: "#A8742A",
  bone: "#F4EDE0",
  red: "#E3302A",
  redHot: "#FF5A3C",
  redDeep: "#5E0B0B",
  green: "#1FB36A",
  paper: "#F1E9DA",
  ink: "#17161B",
  inkSoft: "#5B5862",
};

export const DOMAIN = { main: "willowrig.co", sending: ["trywillowrig.com", "getwillowrig.io", "willowrig.email"] as const };

export const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const pulse = (f: number, at: number, len = 26) => {
  if (f < at || f > at + len) return 0;
  return Math.sin(((f - at) / len) * Math.PI);
};

export const shake = (f: number, at: number, amp = 14, len = 14) => {
  if (f < at || f > at + len) return { x: 0, y: 0 };
  const k = Math.exp(-(f - at) / (len / 3));
  return { x: Math.sin((f - at) * 2.3) * amp * k, y: Math.cos((f - at) * 2.9) * amp * 0.7 * k };
};

export const Push: React.FC<{ s: number; ox?: number; oy?: number; x?: number; y?: number; children: ReactNode }> = ({ s, ox = 540, oy = 960, x = 0, y = 0, children }) => (
  <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>
);

export const Sky: React.FC<{ mood: "night" | "dawn" | "red" }> = ({ mood }) => {
  const bg =
    mood === "night"
      ? `linear-gradient(180deg, #03060A 0%, ${MT.night} 38%, #142638 70%, #1D3448 100%)`
      : mood === "dawn"
        ? "linear-gradient(180deg, #0D1A2A 0%, #23314A 26%, #6A4A52 52%, #D9824A 74%, #F7C27A 100%)"
        : "linear-gradient(180deg, #0B0405 0%, #2A0708 40%, #5C0E0C 75%, #8E1A12 100%)";
  return <AbsoluteFill style={{ background: bg }} />;
};

export const Anamorphic: React.FC<{ x: number; y: number; w?: number; color?: string; strength?: number; core?: number }> = ({ x, y, w = 1600, color = "140,205,255", strength = 1, core = 1 }) => (
  <>
    <div style={abs(x - w / 2, y - 40, w, 80, { background: `linear-gradient(90deg, rgba(${color},0) 0%, rgba(${color},${0.22 * strength}) 35%, rgba(${color},${0.38 * strength}) 50%, rgba(${color},${0.22 * strength}) 65%, rgba(${color},0) 100%)`, filter: "blur(18px)", mixBlendMode: "screen" })} />
    <div style={abs(x - w / 2, y - 3, w, 6, { background: `linear-gradient(90deg, rgba(${color},0) 0%, rgba(${color},${0.7 * strength}) 30%, rgba(255,255,255,${0.95 * strength}) 50%, rgba(${color},${0.7 * strength}) 70%, rgba(${color},0) 100%)`, mixBlendMode: "screen" })} />
    {core > 0 ? <div style={abs(x - 120 * core, y - 60 * core, 240 * core, 120 * core, { borderRadius: "50%", background: `radial-gradient(ellipse, rgba(255,255,255,${0.85 * strength}) 0%, rgba(${color},${0.4 * strength}) 35%, rgba(${color},0) 70%)`, mixBlendMode: "screen" })} /> : null}
  </>
);

export const Haze: React.FC<{ y: number; h: number; color?: string; opacity?: number }> = ({ y, h, color = "150,190,220", opacity = 0.35 }) => (
  <div style={abs(-40, y, 1160, h, { background: `linear-gradient(180deg, rgba(${color},0) 0%, rgba(${color},${opacity}) 55%, rgba(${color},${opacity * 0.6}) 100%)` })} />
);

export const Dust: React.FC<{ f: number; n?: number; seed?: string; color?: string; speed?: number; y0?: number; y1?: number }> = ({ f, n = 26, seed = "d", color = "255,240,215", speed = 0.4, y0 = 0, y1 = 1920 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const r = 2 + random(`${seed}s${i}`) * 5;
      const x = random(`${seed}x${i}`) * 1080 + Math.sin(f * 0.02 + i) * 24;
      const span = y1 - y0;
      const y = y0 + ((((random(`${seed}y${i}`) * span - f * speed * (0.5 + random(`${seed}v${i}`))) % span) + span) % span);
      return <div key={i} style={abs(x, y, r, r, { borderRadius: r, background: `rgba(${color},${0.35 + random(`${seed}o${i}`) * 0.4})`, boxShadow: `0 0 ${r * 3}px rgba(${color},0.5)` })} />;
    })}
  </>
);

const splitAccent = (line: string) =>
  line
    .split(/(\*[^*]+\*)/u)
    .filter(Boolean)
    .map((part) => ({ text: part.replace(/\*/gu, ""), accent: part.startsWith("*") }));

export const TrailerTitle: React.FC<{
  f: number;
  lines: string[];
  at: number | number[];
  x?: number;
  y?: number;
  size?: number;
  color?: string;
  accent?: string;
  glow?: string;
  align?: "left" | "center";
  width?: number;
  outAt?: number;
  weight?: number;
  tracking?: string;
  leading?: number;
}> = ({ f, lines, at, x = 70, y = 300, size = 150, color = MT.bone, accent = MT.red, glow = "120,190,255", align = "left", width = 940, outAt, weight = 720, tracking = "-0.035em", leading = 0.98 }) => {
  const starts = Array.isArray(at) ? at : lines.map((_, i) => at + i * 4);
  const out = outAt === undefined ? 0 : tween(f, outAt, outAt + 8, EASE.in);
  if (f < (starts[0] ?? 0) || out >= 1) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width, textAlign: align, opacity: 1 - out }}>
      {lines.map((line, i) => {
        const s = starts[i] ?? 0;
        if (f < s) return <div key={i} style={{ height: size * leading }} />;
        const p = settle(f, s);
        const o = tween(f, s - 1, s + 4, EASE.out);
        return (
          <div
            key={i}
            style={{
              fontFamily: FONT.display,
              fontWeight: weight,
              fontSize: size,
              lineHeight: leading,
              letterSpacing: tracking,
              color,
              whiteSpace: "nowrap",
              opacity: o,
              transform: `scale(${1.1 - 0.1 * p})`,
              transformOrigin: align === "center" ? "50% 50%" : "0% 50%",
              textShadow: `0 0 ${size * 0.35}px rgba(${glow},0.45), 0 ${size * 0.06}px ${size * 0.12}px rgba(0,0,0,0.6)`,
            }}
          >
            {splitAccent(line).map((part, k) => (
              <span key={k} style={{ color: part.accent ? accent : color }}>
                {part.text}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
};

export const Envelope: React.FC<{ w: number; tint?: string; seal?: boolean; dark?: number; red?: number; rim?: string }> = ({ w, tint = "#EEE4D2", seal = false, dark = 0, red = 0, rim = "rgba(170,220,255,0.9)" }) => (
  <svg width={w} height={w * 0.66} viewBox="0 0 300 198" style={{ display: "block", overflow: "visible" }}>
    <rect x={4} y={4} width={292} height={190} rx={12} fill={tint} />
    <path d="M 8 190 L 122 96 M 292 190 L 178 96" stroke="rgba(70,50,35,0.22)" strokeWidth={4} fill="none" />
    <path d="M 8 10 L 150 116 L 292 10" stroke="rgba(70,50,35,0.4)" strokeWidth={5} fill="rgba(0,0,0,0.04)" strokeLinejoin="round" />
    <path d="M 10 6 L 290 6" stroke={rim} strokeWidth={4} strokeLinecap="round" />
    <path d="M 6 10 L 6 186" stroke={rim} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
    {seal ? (
      <g>
        <circle cx={150} cy={116} r={30} fill="#A61E1A" />
        <circle cx={150} cy={116} r={22} fill="none" stroke="#D4473C" strokeWidth={3} />
        <text x={150} y={128} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={32} fill="#F6CFC4">
          W
        </text>
      </g>
    ) : null}
    {red > 0 ? <rect x={4} y={4} width={292} height={190} rx={12} fill={`rgba(230,50,40,${0.55 * red})`} style={{ mixBlendMode: "multiply" }} /> : null}
    {dark > 0 ? <rect x={4} y={4} width={292} height={190} rx={12} fill={`rgba(4,6,10,${dark})`} /> : null}
  </svg>
);

export type Flyer = { x: number; y: number; s: number; r: number; dark: number; seal?: boolean };

export const FlyerLayer: React.FC<{ items: Flyer[]; w?: number; tint?: string; red?: number }> = ({ items, w = 260, tint, red = 0 }) => (
  <>
    {items
      .slice()
      .sort((a, b) => a.s - b.s)
      .map((e, i) => (
        <div key={i} style={abs(e.x - (w * e.s) / 2, e.y - (w * 0.33 * e.s), w * e.s, w * 0.66 * e.s, { transform: `rotate(${e.r}deg)` })}>
          <Envelope w={w * e.s} dark={e.dark} seal={e.seal} tint={tint} red={red} />
        </div>
      ))}
  </>
);

export const storm = (f: number, opts: { n: number; vp: [number, number]; seed: string; period?: number; spread?: number; reach?: number; t0?: number; arc?: [number, number] }) => {
  const { n, vp, seed, period = 60, spread = 1, reach = 1300, t0 = 0, arc = [0, Math.PI * 2] } = opts;
  const out: Flyer[] = [];
  for (let i = 0; i < n; i++) {
    const ph = (((f - t0) / period + i / n + random(`${seed}p${i}`) * 0.3) % 1 + 1) % 1;
    const a = lerp(arc[0], arc[1], random(`${seed}a${i}`));
    const d = Math.pow(ph, 1.5) * reach * (0.6 + random(`${seed}d${i}`) * 0.6);
    out.push({
      x: vp[0] + Math.cos(a) * d * spread,
      y: vp[1] + Math.sin(a) * d * 0.9,
      s: 0.14 + Math.pow(ph, 1.4) * 1.9,
      r: (random(`${seed}r${i}`) - 0.5) * 70 + ph * (random(`${seed}q${i}`) - 0.5) * 120,
      dark: Math.max(0, 0.75 - ph * 1.1),
    });
  }
  return out;
};

export const fall = (f: number, opts: { n: number; seed: string; x0?: number; x1?: number; y0?: number; y1?: number; period?: number; s0?: number; s1?: number; t0?: number }) => {
  const { n, seed, x0 = -60, x1 = 1140, y0 = -200, y1 = 1500, period = 70, s0 = 1, s1 = 0.4, t0 = 0 } = opts;
  const out: Flyer[] = [];
  for (let i = 0; i < n; i++) {
    const ph = (((f - t0) / period + i / n + random(`${seed}p${i}`) * 0.4) % 1 + 1) % 1;
    const x = lerp(x0, x1, random(`${seed}x${i}`));
    out.push({
      x: lerp(x, 540 + (x - 540) * 0.5, ph),
      y: lerp(y0, y1, ph),
      s: lerp(s0, s1, ph) * (0.7 + random(`${seed}s${i}`) * 0.5),
      r: (random(`${seed}r${i}`) - 0.5) * 80 + ph * 90 * (random(`${seed}q${i}`) - 0.5),
      dark: ph * 0.5,
    });
  }
  return out;
};

export const FilterGate: React.FC<{ d: number; glow: number; spin?: number; id?: string }> = ({ d, glow, spin = 0, id = "gate" }) => {
  const bolts = Array.from({ length: 28 }, (_, i) => (i / 28) * Math.PI * 2);
  return (
    <div style={{ position: "relative", width: d, height: d }}>
      <div style={abs(d / 2 - d * 0.16, d / 2 - d * 0.16, d * 0.32, d * 0.32, { borderRadius: "50%", boxShadow: `0 0 ${d * 0.2}px ${d * 0.06}px rgba(227,48,42,${0.25 + 0.45 * glow})` })} />
      <svg width={d} height={d} viewBox="0 0 1000 1000" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8DA9C4" />
            <stop offset="0.35" stopColor="#3A4D60" />
            <stop offset="1" stopColor="#0A0F15" />
          </linearGradient>
          <radialGradient id={`${id}-lens`} cx="0.45" cy="0.42" r="0.6">
            <stop offset="0" stopColor="#FFE2D2" />
            <stop offset="0.22" stopColor="#FF6A4A" />
            <stop offset="0.55" stopColor="#C21C16" />
            <stop offset="1" stopColor="#2A0404" />
          </radialGradient>
          <radialGradient id={`${id}-plate`} cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#24323F" />
            <stop offset="1" stopColor="#0A0F15" />
          </radialGradient>
          <pattern id={`${id}-hex`} width={56} height={97} patternUnits="userSpaceOnUse" patternTransform={`rotate(${spin} 500 500)`}>
            <path d="M 28 2 L 54 17 L 54 47 L 28 62 L 2 47 L 2 17 Z M 0 64 L 0 97 M 56 64 L 56 97" fill="#0B1117" stroke="#3A5064" strokeWidth={5} />
          </pattern>
          <clipPath id={`${id}-clip`}>
            <circle cx={500} cy={500} r={420} />
          </clipPath>
        </defs>
        <circle cx={500} cy={500} r={496} fill="#05080C" />
        <circle cx={500} cy={500} r={466} fill="none" stroke={`url(#${id}-rim)`} strokeWidth={58} />
        <circle cx={500} cy={500} r={440} fill={`url(#${id}-plate)`} />
        <g clipPath={`url(#${id}-clip)`}>
          <rect x={60} y={60} width={880} height={880} fill={`url(#${id}-hex)`} />
          <rect x={60} y={60} width={880} height={880} fill={`url(#${id}-plate)`} opacity={0.45} />
        </g>
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={486} y={80} width={28} height={250} rx={6} fill="#1D2934" stroke="#4A627A" strokeWidth={3} transform={`rotate(${i * 45 + spin * 0.5} 500 500)`} />
        ))}
        <circle cx={500} cy={500} r={300} fill="none" stroke="#2E4153" strokeWidth={18} />
        <circle cx={500} cy={500} r={196} fill="#0C1117" stroke="#5E7A95" strokeWidth={14} />
        {bolts.map((a, i) => (
          <circle key={i} cx={500 + Math.cos(a) * 466} cy={500 + Math.sin(a) * 466} r={11} fill={Math.cos(a - 3.9) > 0.2 ? "#B9CCDD" : "#425566"} />
        ))}
        <circle cx={500} cy={500} r={150} fill={`url(#${id}-lens)`} />
        <circle cx={500} cy={500} r={150} fill={`rgba(10,0,0,${0.55 - 0.55 * glow})`} />
        <circle cx={500} cy={500} r={64} fill="#1A0202" opacity={0.75} />
        <ellipse cx={452} cy={446} rx={46} ry={26} fill="#FFFFFF" opacity={0.45} transform="rotate(-30 452 446)" />
        <path d="M 120 380 A 400 400 0 0 1 380 110" fill="none" stroke={MT.rim} strokeWidth={8} strokeLinecap="round" opacity={0.7} />
      </svg>
    </div>
  );
};

export type TowerMood = "storm" | "calm";

export const TOWER = { top: 720, bottom: 2100, topW: 860, botW: 1460, rows: 11, cols: 6 };

const towerEdge = (y: number) => {
  const t = (y - TOWER.top) / (TOWER.bottom - TOWER.top);
  const half = lerp(TOWER.topW, TOWER.botW, t) / 2;
  return [540 - half, 540 + half] as const;
};

const rowY = (k: number) => TOWER.top + 40 + (TOWER.bottom - TOWER.top - 40) * Math.pow(k / TOWER.rows, 1.18);

export const towerWindows = () => {
  const out: { x: number; y: number; w: number; h: number; row: number; col: number }[] = [];
  for (let r = 0; r < TOWER.rows; r++) {
    const ya = rowY(r);
    const yb = rowY(r + 1);
    const [l, rr] = towerEdge((ya + yb) / 2);
    const cw = (rr - l) / TOWER.cols;
    for (let c = 0; c < TOWER.cols; c++) out.push({ x: l + cw * (c + 0.5), y: (ya + yb) / 2, w: cw * 0.72, h: (yb - ya) * 0.66, row: r, col: c });
  }
  return out;
};

export const Tower: React.FC<{ mood: TowerMood; signGlow: number; f: number }> = ({ mood, signGlow, f }) => {
  const [tl, tr] = towerEdge(TOWER.top);
  const [bl, br] = towerEdge(TOWER.bottom);
  const wins = towerWindows();
  const storm = mood === "storm";
  return (
    <AbsoluteFill>
      <svg width={1080} height={2200} viewBox="0 0 1080 2200" style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <linearGradient id="tw-face" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={storm ? "#2C3D4E" : "#6A4B3A"} />
            <stop offset="0.5" stopColor={storm ? "#16212C" : "#3B2A22"} />
            <stop offset="1" stopColor={storm ? "#0B1118" : "#1E1612"} />
          </linearGradient>
        </defs>
        <polygon points={`${tl},${TOWER.top} ${tr},${TOWER.top} ${br},${TOWER.bottom} ${bl},${TOWER.bottom}`} fill="url(#tw-face)" />
        <polygon points={`${tl},${TOWER.top} ${tl + 18},${TOWER.top} ${bl + 30},${TOWER.bottom} ${bl},${TOWER.bottom}`} fill={storm ? MT.rim : MT.gold} opacity={0.55} />
        <rect x={tl - 30} y={TOWER.top - 36} width={tr - tl + 60} height={40} fill={storm ? "#0E151D" : "#2A1D16"} />
        {wins.map((wd, i) => {
          const lit = random(`tw${i}`);
          const warm = storm ? (lit > 0.25 ? 1 : 0.25) : lit > 0.4 ? 0.85 : 0.35;
          const flick = storm ? 0.85 + 0.15 * Math.sin(f * 0.05 + i) : 1;
          const col = storm ? `rgba(255,${190 + Math.round(lit * 40)},${120 + Math.round(lit * 40)},${warm * flick})` : `rgba(255,214,150,${warm})`;
          return <rect key={i} x={wd.x - wd.w / 2} y={wd.y - wd.h / 2} width={wd.w} height={wd.h} rx={4} fill={col} stroke="rgba(0,0,0,0.5)" strokeWidth={5} />;
        })}
        {Array.from({ length: TOWER.cols + 1 }, (_, c) => {
          const xt = lerp(tl, tr, c / TOWER.cols);
          const xb = lerp(bl, br, c / TOWER.cols);
          return <line key={c} x1={xt} y1={TOWER.top} x2={xb} y2={TOWER.bottom} stroke="rgba(0,0,0,0.45)" strokeWidth={10} />;
        })}
        {[0, 1, 2, 3].map((k) => (
          <line key={k} x1={tl + 80 + k * 220} y1={TOWER.top - 36} x2={tl + 140 + k * 200} y2={TOWER.top - 300} stroke={storm ? "#2A3A4A" : "#4A372A"} strokeWidth={14} />
        ))}
        <rect x={tl - 10} y={TOWER.top - 310} width={tr - tl + 20} height={18} fill={storm ? "#2A3A4A" : "#4A372A"} />
      </svg>
      <div
        style={abs(0, TOWER.top - 470, 1080, 200, {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontFamily: FONT.display,
          fontWeight: 720,
          fontSize: 150,
          letterSpacing: "-0.04em",
          color: storm ? "#FFF1E6" : "#FFF4DA",
          textShadow: storm
            ? `0 0 ${20 + 30 * signGlow}px rgba(255,120,90,${0.5 + 0.4 * signGlow}), 0 0 ${80 * signGlow}px rgba(255,80,60,${0.5 * signGlow})`
            : `0 0 ${24 + 30 * signGlow}px rgba(255,205,120,${0.55 + 0.35 * signGlow}), 0 0 ${90 * signGlow}px rgba(255,190,90,${0.45 * signGlow})`,
        })}
      >
        {DOMAIN.main}
      </div>
    </AbsoluteFill>
  );
};

export const SpamFolder: React.FC<{ w: number; h: number; glow: number; label?: string; children?: ReactNode }> = ({ w, h, glow, label = "Spam", children }) => {
  const lip = h * 0.2;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="sf-back" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#C42A20" />
            <stop offset="1" stopColor="#4A0807" />
          </linearGradient>
          <radialGradient id="sf-inside" cx="0.5" cy="1" r="0.8">
            <stop offset="0" stopColor={`rgba(255,140,90,${0.55 + 0.45 * glow})`} />
            <stop offset="0.6" stopColor="rgba(120,10,6,1)" />
            <stop offset="1" stopColor="rgba(40,0,0,1)" />
          </radialGradient>
        </defs>
        <path d={`M 0 ${h * 0.1} Q 0 ${h * 0.03} ${w * 0.04} ${h * 0.03} L ${w * 0.3} ${h * 0.03} Q ${w * 0.34} ${h * 0.03} ${w * 0.36} 0 L ${w * 0.5} 0 Q ${w * 0.53} 0 ${w * 0.55} ${h * 0.05} L ${w * 0.96} ${h * 0.05} Q ${w} ${h * 0.05} ${w} ${h * 0.1} L ${w} ${h} L 0 ${h} Z`} fill="url(#sf-back)" />
        <path d={`M ${w * 0.36} 4 L ${w * 0.5} 4`} stroke="#FF9A80" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
        <rect x={w * 0.035} y={h * 0.08} width={w * 0.93} height={lip} rx={14} fill="url(#sf-inside)" />
      </svg>
      {children}
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="sf-front" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor="#F04A3C" />
            <stop offset="0.45" stopColor="#B81D14" />
            <stop offset="1" stopColor="#5E0907" />
          </linearGradient>
        </defs>
        <path d={`M ${-w * 0.03} ${lip + 14} Q ${-w * 0.03} ${lip} ${w * 0.01} ${lip} L ${w * 0.99} ${lip} Q ${w * 1.03} ${lip} ${w * 1.03} ${lip + 14} L ${w * 0.98} ${h} L ${w * 0.02} ${h} Z`} fill="url(#sf-front)" />
        <path d={`M ${w * 0.01} ${lip + 3} L ${w * 0.99} ${lip + 3}`} stroke="#FFB09A" strokeWidth={7} strokeLinecap="round" opacity={0.85} />
      </svg>
      {label ? (
        <div style={abs(0, h * 0.37, w, h * 0.22, { display: "flex", justifyContent: "center", alignItems: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: Math.min(200, w * 0.18), letterSpacing: "-0.02em", color: "rgba(255,232,222,0.95)", textShadow: "0 6px 0 rgba(80,0,0,0.55)" })}>{label}</div>
      ) : null}
    </div>
  );
};

export const Stamp: React.FC<{ text: string; p: number; size?: number; rot?: number; color?: string }> = ({ text, p, size = 170, rot = -12, color = MT.red }) => {
  if (p <= 0) return null;
  const s = lerp(1.6, 1, Math.min(1, p));
  return (
    <div style={{ display: "inline-block", transform: `rotate(${rot}deg) scale(${s})`, opacity: Math.min(1, p * 2.5), border: `${size * 0.07}px solid ${color}`, borderRadius: size * 0.12, padding: `${size * 0.02}px ${size * 0.18}px`, fontFamily: FONT.display, fontWeight: 800, fontSize: size, letterSpacing: "0.02em", color, lineHeight: 1.05, mixBlendMode: "multiply" }}>{text}</div>
  );
};

export const InvoiceSheet: React.FC<{ w: number; h: number; to: string; item: string; due: string; stamp: number; heat?: number }> = ({ w, h, to, item, due, stamp, heat = 0 }) => {
  const row = (k: string, v: string) => (
    <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "3px solid rgba(23,22,27,0.12)", padding: "22px 0", fontFamily: FONT.ui, fontSize: 50 }}>
      <span style={{ color: MT.inkSoft, fontWeight: 520 }}>{k}</span>
      <span style={{ color: MT.ink, fontWeight: 680 }}>{v}</span>
    </div>
  );
  return (
    <div style={{ position: "relative", width: w, height: h, background: MT.paper, borderRadius: 10, overflow: "hidden", boxShadow: "18px 30px 60px rgba(0,0,0,0.6)" }}>
      <div style={{ position: "absolute", left: 64, right: 64, top: 64 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 76, height: 76, borderRadius: 16, background: MT.ink, color: MT.paper, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 800, fontSize: 50 }}>W</div>
          <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 54, color: MT.ink, letterSpacing: "-0.03em" }}>Willowrig</div>
        </div>
        <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 150, color: MT.ink, letterSpacing: "-0.05em", marginTop: 30, lineHeight: 1 }}>Invoice</div>
        <div style={{ height: 8, width: 260, background: MT.ink, margin: "34px 0 20px" }} />
        {row("Bill to", to)}
        {row("For", item)}
        {row("Due", due)}
      </div>
      <div style={abs(0, 0, w, h, { background: `linear-gradient(180deg, rgba(255,60,30,0) 30%, rgba(255,60,30,${0.42 * heat}) 100%)`, mixBlendMode: "multiply" })} />
      <div style={abs(0, h * 0.56, w, h * 0.3, { display: "flex", justifyContent: "center", alignItems: "center" })}>
        <Stamp text="SPAM" p={stamp} size={190} rot={-14} />
      </div>
    </div>
  );
};

export const Marquee: React.FC<{ w: number; h: number; text: string; lit: number; f: number; size?: number }> = ({ w, h, text, lit, f, size = 96 }) => {
  const nx = Math.round(w / 58);
  const ny = Math.round(h / 58);
  const bulbs: [number, number][] = [];
  for (let i = 0; i <= nx; i++) {
    bulbs.push([22 + ((w - 44) * i) / nx, 22]);
    bulbs.push([22 + ((w - 44) * i) / nx, h - 22]);
  }
  for (let j = 1; j < ny; j++) {
    bulbs.push([22, 22 + ((h - 44) * j) / ny]);
    bulbs.push([w - 22, 22 + ((h - 44) * j) / ny]);
  }
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: 22, background: "linear-gradient(180deg, #2A1E14 0%, #120C08 100%)", boxShadow: `0 0 ${60 * lit}px rgba(245,164,67,${0.45 * lit}), 16px 26px 40px rgba(0,0,0,0.6)` }}>
      {bulbs.map(([x, y], i) => {
        const tw = 0.9 + 0.1 * Math.sin(f * 0.08 + i * 0.7);
        return <div key={i} style={abs(x - 11, y - 11, 22, 22, { borderRadius: 11, background: lit > 0 ? `rgba(255,${200 + 30 * lit},${120 + 60 * lit},${0.3 + 0.7 * lit * tw})` : "rgba(120,100,80,0.35)", boxShadow: lit > 0 ? `0 0 ${16 * lit}px rgba(255,190,90,${0.8 * lit})` : "none" })} />;
      })}
      <div style={abs(54, 50, w - 108, h - 100, { borderRadius: 10, background: lit > 0.01 ? `rgba(255,244,222,${0.06 + 0.9 * lit})` : "rgba(255,244,222,0.06)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "inset 0 4px 12px rgba(0,0,0,0.4)" })}>
        <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: size, letterSpacing: "-0.035em", color: lit > 0.5 ? MT.ink : `rgba(244,237,224,${0.75 - 0.5 * lit})`, whiteSpace: "nowrap" }}>{text}</div>
      </div>
    </div>
  );
};

export const Gauge: React.FC<{ d: number; value: number; days: number; labels?: [string, string, string]; dayWords?: string[]; dayLabels?: boolean }> = ({ d, value, days, labels = ["Cold", "Warm", "Ready"], dayWords = ["Mon", "Tue", "Wed", "Thu", "Fri"], dayLabels = true }) => {
  const a0 = -210;
  const a1 = 30;
  const ang = lerp(a0, a1, value);
  const R = 400;
  const pt = (deg: number, r: number) => [500 + Math.cos((deg * Math.PI) / 180) * r, 500 + Math.sin((deg * Math.PI) / 180) * r] as const;
  const arc = (from: number, to: number, r: number) => {
    const [x0, y0] = pt(from, r);
    const [x1, y1] = pt(to, r);
    return `M ${x0} ${y0} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x1} ${y1}`;
  };
  const labelAt = [a0 + 30, (a0 + a1) / 2, a1 - 30];
  return (
    <svg width={d} height={d} viewBox="0 0 1000 1000" style={{ display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id="gg-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE7A8" />
          <stop offset="0.35" stopColor="#C8913A" />
          <stop offset="1" stopColor="#4D3210" />
        </linearGradient>
        <radialGradient id="gg-face" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#FBF3E2" />
          <stop offset="1" stopColor="#CDBE9E" />
        </radialGradient>
      </defs>
      <circle cx={500} cy={500} r={498} fill="url(#gg-brass)" />
      <circle cx={500} cy={500} r={455} fill="#2A1C0C" />
      <circle cx={500} cy={500} r={440} fill="url(#gg-face)" />
      <path d={arc(a0, a0 + 80, R - 20)} stroke="#3C86C8" strokeWidth={46} fill="none" />
      <path d={arc(a0 + 80, a0 + 170, R - 20)} stroke="#F0A23F" strokeWidth={46} fill="none" />
      <path d={arc(a0 + 170, a1, R - 20)} stroke={MT.green} strokeWidth={46} fill="none" />
      {Array.from({ length: 25 }, (_, i) => {
        const deg = lerp(a0, a1, i / 24);
        const [x0, y0] = pt(deg, R - 52);
        const [x1, y1] = pt(deg, i % 4 === 0 ? R - 100 : R - 76);
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={MT.ink} strokeWidth={i % 4 === 0 ? 8 : 4} />;
      })}
      {labels.map((l, i) => {
        const [x, y] = pt(labelAt[i] ?? 0, R - 170);
        return (
          <text key={l} x={x} y={y + 22} textAnchor="middle" fontFamily={FONT.display} fontWeight={700} fontSize={64} letterSpacing="-1" fill={MT.ink}>
            {l}
          </text>
        );
      })}
      {dayWords.map((dw, i) => {
        const x = 500 + (i - (dayWords.length - 1) / 2) * 116;
        const on = days > i;
        return (
          <g key={dw}>
            <circle cx={x} cy={700} r={30} fill={on ? MT.amber : "rgba(23,22,27,0.12)"} stroke={on ? "#9A5A12" : "rgba(23,22,27,0.25)"} strokeWidth={4} />
            {dayLabels ? <text x={x} y={790} textAnchor="middle" fontFamily={FONT.display} fontWeight={650} fontSize={44} fill={on ? MT.ink : "rgba(23,22,27,0.45)"}>
              {dw}
            </text> : null}
          </g>
        );
      })}
      <g transform={`rotate(${ang} 500 500)`}>
        <polygon points="500,486 860,500 500,514 440,500" fill={MT.red} />
        <polygon points="500,486 860,500 500,500" fill="#FF7A5C" />
      </g>
      <circle cx={500} cy={500} r={46} fill="url(#gg-brass)" />
      <circle cx={500} cy={500} r={18} fill="#2A1C0C" />
      <ellipse cx={330} cy={260} rx={260} ry={110} fill="#FFFFFF" opacity={0.16} transform="rotate(-28 330 260)" />
    </svg>
  );
};

export const ShieldDome: React.FC<{ w: number; h: number; p: number; f: number }> = ({ w, h, p, f }) => {
  if (p <= 0) return null;
  const rx = w / 2;
  const ry = h * 0.92;
  const shimmer = 0.85 + 0.15 * Math.sin(f * 0.06);
  const arc = `M 0 ${h} A ${rx} ${ry} 0 0 1 ${w} ${h}`;
  return (
    <div style={{ position: "relative", width: w, height: h, opacity: Math.min(1, p * 1.5), transform: `scale(${lerp(0.92, 1, p)})`, transformOrigin: "50% 100%" }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="dome-hex" width={96} height={166} patternUnits="userSpaceOnUse">
            <path d="M 48 4 L 92 30 L 92 80 L 48 106 L 4 80 L 4 30 Z M 0 108 L 0 166 M 96 108 L 96 166" fill="none" stroke={`rgba(255,220,140,${0.38 * shimmer})`} strokeWidth={3} />
          </pattern>
          <clipPath id="dome-clip">
            <path d={`${arc} Z`} />
          </clipPath>
          <linearGradient id="dome-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgba(255,214,130,0.3)" />
            <stop offset="1" stopColor="rgba(255,214,130,0.04)" />
          </linearGradient>
        </defs>
        <g clipPath="url(#dome-clip)">
          <rect x={0} y={0} width={w} height={h} fill="url(#dome-fill)" />
          <rect x={0} y={0} width={w} height={h} fill="url(#dome-hex)" />
        </g>
        <path d={arc} fill="none" stroke={`rgba(255,228,160,${0.95 * shimmer})`} strokeWidth={12} />
        <path d={arc} fill="none" stroke="rgba(255,236,190,0.35)" strokeWidth={40} style={{ filter: "blur(10px)" }} />
      </svg>
    </div>
  );
};

export const Badge: React.FC<{ text: string; p: number; color?: string; size?: number; icon?: "shield" | "tick" }> = ({ text, p, color = MT.green, size = 64, icon = "shield" }) => {
  if (p <= 0) return null;
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: size * 0.3, background: color, color: "#FFF", fontFamily: FONT.ui, fontWeight: 760, fontSize: size, letterSpacing: "-0.015em", padding: `${size * 0.22}px ${size * 0.55}px ${size * 0.26}px ${size * 0.4}px`, borderRadius: size, transform: `scale(${lerp(0.6, 1, Math.min(1, p))})`, opacity: Math.min(1, p * 2), boxShadow: "10px 16px 30px rgba(0,0,0,0.45)" }}>
      <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 40 40">
        {icon === "shield" ? <path d="M 20 3 L 35 9 L 35 20 C 35 29 28 35 20 38 C 12 35 5 29 5 20 L 5 9 Z" fill="#FFF" /> : <path d="M 7 21 L 16 30 L 34 10" stroke="#FFF" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
        {icon === "shield" ? <path d="M 12 20 L 18 26 L 28 14" stroke={color} strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      </svg>
      {text}
    </div>
  );
};

export const ReplyCard: React.FC<{ name: string; initials: string; subject: string; text: string; w?: number; tag?: number; color?: string }> = ({ name, initials, subject, text, w = 940, tag = 0, color = MT.green }) => (
  <div style={{ position: "relative", width: w }}>
    <div style={{ position: "relative", background: "#FFFDF8", borderRadius: 36, padding: "46px 52px 54px", boxShadow: "0 0 80px rgba(255,210,140,0.35), 16px 26px 50px rgba(0,0,0,0.55)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ width: 112, height: 112, borderRadius: 56, background: color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 760, fontSize: 46, color: "#FFF", flexShrink: 0 }}>{initials}</div>
        <div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: 54, color: MT.ink, letterSpacing: "-0.02em" }}>{name}</div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 520, fontSize: 40, color: MT.inkSoft, whiteSpace: "nowrap" }}>{subject}</div>
        </div>
      </div>
      <div style={{ fontFamily: FONT.ui, fontWeight: 680, fontSize: 70, lineHeight: 1.12, letterSpacing: "-0.03em", color: MT.ink, marginTop: 34 }}>{text}</div>
    </div>
    {tag > 0 ? (
      <div style={{ position: "absolute", right: 36, top: -40, transform: `scale(${lerp(0.6, 1, Math.min(1, tag))}) rotate(5deg)`, opacity: Math.min(1, tag * 2) }}>
        <Badge text="Replied" p={1} icon="tick" size={46} />
      </div>
    ) : null}
  </div>
);

export const ReplyRow: React.FC<{ name: string; initials: string; text: string; color: string; w?: number }> = ({ name, initials, text, color, w = 940 }) => (
  <div style={{ width: w, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 26, background: "#FFFDF8", borderRadius: 30, padding: "24px 34px", boxShadow: "0 0 50px rgba(255,210,140,0.25), 12px 20px 36px rgba(0,0,0,0.5)" }}>
    <div style={{ width: 92, height: 92, borderRadius: 46, background: color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 760, fontSize: 40, color: "#FFF", flexShrink: 0 }}>{initials}</div>
    <div style={{ minWidth: 0 }}>
      <div style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: 44, color: MT.ink, letterSpacing: "-0.02em", lineHeight: 1.1 }}>{name}</div>
      <div style={{ fontFamily: FONT.ui, fontWeight: 560, fontSize: 44, color: MT.inkSoft, letterSpacing: "-0.02em", lineHeight: 1.15, whiteSpace: "nowrap" }}>{text}</div>
    </div>
    <div style={{ marginLeft: "auto", flexShrink: 0 }}>
      <svg width={56} height={56} viewBox="0 0 40 40">
        <circle cx={20} cy={20} r={19} fill={MT.green} />
        <path d="M 11 21 L 17 27 L 29 14" stroke="#FFF" strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </div>
);

export type PanelRow = { label: string; state: string; color: string };

export const StudioPanel: React.FC<{ rows: PanelRow[]; reveal: number[]; w?: number }> = ({ rows, reveal, w = 940 }) => (
  <div style={{ width: w, background: "#0D1015", borderRadius: 30, border: `4px solid ${MT.gold}`, padding: "34px 46px 30px", boxSizing: "border-box", boxShadow: "0 0 70px rgba(243,207,134,0.25), 16px 26px 50px rgba(0,0,0,0.6)" }}>
    {rows.map((r, k) => {
      const p = reveal[k] ?? 0;
      return (
        <div key={r.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 96, borderTop: k ? "3px solid rgba(243,207,134,0.16)" : "none", opacity: Math.min(1, p * 2), transform: `translateX(${(1 - p) * 30}px)` }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 640, fontSize: 46, color: MT.bone, letterSpacing: "-0.01em" }}>{r.label}</div>
          <div style={{ background: r.color, color: "#FFF", fontFamily: FONT.ui, fontWeight: 740, fontSize: 40, padding: "8px 26px 10px", borderRadius: 30 }}>{r.state}</div>
        </div>
      );
    })}
  </div>
);

export const Searchlights: React.FC<{ f: number; color?: string; strength?: number }> = ({ f, color = "255,236,200", strength = 1 }) => (
  <>
    {[
      { x: 120, base: -18, amp: 14, sp: 0.035 },
      { x: 400, base: -6, amp: 10, sp: 0.05 },
      { x: 680, base: 6, amp: 10, sp: 0.045 },
      { x: 960, base: 18, amp: 14, sp: 0.03 },
    ].map((b, i) => (
      <div
        key={i}
        style={abs(b.x - 110, -400, 220, 2400, {
          transformOrigin: "110px 2400px",
          transform: `rotate(${b.base + Math.sin(f * b.sp + i * 1.7) * b.amp}deg)`,
          background: `linear-gradient(0deg, rgba(${color},${0.42 * strength}) 0%, rgba(${color},${0.12 * strength}) 60%, rgba(${color},0) 100%)`,
          clipPath: "polygon(44% 100%, 56% 100%, 100% 0%, 0% 0%)",
          mixBlendMode: "screen",
        })}
      />
    ))}
  </>
);

export const Skyline: React.FC<{ y: number; glow: number; dome?: number; f: number }> = ({ y, glow, dome = 0, f }) => {
  const towers = [
    { x: 30, w: 170, h: 520 },
    { x: 230, w: 150, h: 660 },
    { x: 700, w: 160, h: 600 },
    { x: 890, w: 180, h: 480 },
  ];
  return (
    <div style={abs(0, y, 1080, 1920 - y)}>
      {towers.map((t, i) => (
        <div key={i} style={abs(t.x, 1920 - y - t.h, t.w, t.h, { background: "linear-gradient(90deg, #2A1B18 0%, #120B0A 100%)", boxShadow: `inset 6px 0 0 rgba(255,200,120,${0.35 * glow})` })}>
          {Array.from({ length: Math.floor(t.h / 70) }, (_, r) => (
            <div key={r} style={abs(22, 40 + r * 70, t.w - 44, 26, { background: `rgba(255,206,140,${(random(`sk${i}${r}`) > 0.35 ? 0.55 : 0.12) * glow})`, borderRadius: 3 })} />
          ))}
        </div>
      ))}
      <div style={abs(395, 1920 - y - 840, 290, 840, { background: "linear-gradient(90deg, #3B2820 0%, #1A110D 100%)", boxShadow: `inset 8px 0 0 rgba(255,210,130,${0.5 * glow})` })}>
        {Array.from({ length: 11 }, (_, r) => (
          <div key={r} style={abs(30, 60 + r * 72, 230, 30, { background: `rgba(255,214,150,${0.6 * glow})`, borderRadius: 3 })} />
        ))}
      </div>
      {dome > 0 ? (
        <div style={abs(110, 1920 - y - 980, 860, 980)}>
          <ShieldDome w={860} h={980} p={dome} f={f} />
        </div>
      ) : null}
      <div style={abs(-40, 1920 - y - 60, 1160, 120, { background: "linear-gradient(180deg, rgba(10,6,5,0) 0%, #0A0605 60%)" })} />
    </div>
  );
};

export const BillingBlock: React.FC<{ lines: string[]; color?: string; size?: number }> = ({ lines, color = "rgba(244,237,224,0.82)", size = 40 }) => (
  <div style={{ textAlign: "center" }}>
    {lines.map((l, i) => (
      <div key={i} style={{ fontFamily: FONT.display, fontWeight: 560, fontSize: size, letterSpacing: "0.02em", lineHeight: 1.6, color, transform: "scaleY(1.45)", whiteSpace: "nowrap" }}>
        {l}
      </div>
    ))}
  </div>
);

export const PosterCTA: React.FC<{ free: number; url: number; under: number; pay: number; payText: string; tagline: string; tag: number }> = ({ free, url, under, pay, payText, tagline, tag }) => {
  const words = payText.split(" ");
  return (
    <div style={{ position: "relative", width: 940 }}>
      <div style={{ fontFamily: FONT.display, fontWeight: 650, fontSize: 48, letterSpacing: "0.08em", color: MT.gold, opacity: tag, textTransform: "uppercase", whiteSpace: "nowrap", textShadow: "0 0 24px rgba(243,207,134,0.5)" }}>{tagline}</div>
      <div style={{ height: 4, width: 940 * tag, background: MT.gold, opacity: 0.7, margin: "22px 0 26px" }} />
      <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 196, letterSpacing: "-0.05em", lineHeight: 1, color: MT.bone, opacity: Math.min(1, free * 3), transform: `scale(${lerp(1.08, 1, free)})`, transformOrigin: "0% 50%", textShadow: "0 0 60px rgba(255,200,120,0.45), 0 10px 24px rgba(0,0,0,0.6)" }}>Start free.</div>
      <div style={{ position: "relative", display: "inline-block", marginTop: 26, opacity: Math.min(1, url * 3), transform: `translateY(${(1 - url) * 20}px)` }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 132, letterSpacing: "-0.045em", lineHeight: 1.05, color: MT.gold, textShadow: "0 0 40px rgba(243,207,134,0.5)" }}>mailinfra.co</div>
        <div style={{ height: 10, borderRadius: 5, background: MT.gold, width: `${under * 100}%`, marginTop: 8 }} />
      </div>
      <div style={{ marginTop: 40, fontFamily: FONT.serif, fontStyle: "italic", fontSize: 124, lineHeight: 1, color: MT.bone, letterSpacing: "-0.01em", whiteSpace: "nowrap", textShadow: "0 8px 20px rgba(0,0,0,0.6)" }}>
        {words.map((wd, i) => {
          const p = Math.max(0, Math.min(1, pay * words.length - i));
          return (
            <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 24}px)`, marginRight: "0.22em" }}>
              {wd}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const TrailerCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1196 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ background: "rgba(5,7,10,0.94)", borderTop: `3px solid ${MT.gold}`, borderBottom: `3px solid ${MT.gold}`, padding: "12px 36px 16px", boxShadow: "10px 16px 30px rgba(0,0,0,0.5)" }}>
        <div style={{ fontFamily: FONT.ui, fontWeight: 660, fontSize: 58, lineHeight: 1.16, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? MT.bone : "rgba(244,237,224,0.35)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export const BrandMark: React.FC<{ w: number; p: number }> = ({ w, p }) => <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ width: w, opacity: p, transform: `scale(${lerp(1.06, 1, p)})`, filter: "drop-shadow(0 0 30px rgba(255,236,200,0.35))" }} />;
