import React from "react";
import { AbsoluteFill, random } from "remotion";
import { SANS } from "../../lib/brand";
import { ICONS } from "../../lib/icons";
import { clamp, expoOut, lin } from "../craft";

export const STONE = "#2A2630";
export const STONE_DARK = "#141218";
export const LEAD = "#100E14";
export const WARM = "#FFE7B0";
export const CREAM = "#FFF3DC";
export const RED = "#E0475C";
export const GLASS = ["#2F6FD6", "#1FA39A", "#E2A93B", "#C2417A", "#3FB86B", "#7A4FC9", "#E7673C", "#4FB3E8"];

const hex = (c: string) => {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
};
export const mixHex = (a: string, b: string, t: number) => {
  const x = hex(a);
  const y = hex(b);
  const k = clamp(t);
  const ch = (i: 0 | 1 | 2) => Math.round(x[i] + (y[i] - x[i]) * k);
  return `#${[ch(0), ch(1), ch(2)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};

export type Lancet = { x: number; w: number; top: number; bottom: number; tint: string };

export const WINDOW = {
  left: 100,
  right: 980,
  sill: 1290,
  spring: 560,
  peak: 250,
  rose: { cx: 540, cy: 420, r: 130 },
  lancets: [
    { x: 145, w: 250, top: 640, bottom: 1250, tint: "#2F6FD6" },
    { x: 415, w: 250, top: 640, bottom: 1250, tint: "#E2A93B" },
    { x: 685, w: 250, top: 640, bottom: 1250, tint: "#1FA39A" },
  ] as Lancet[],
};

export const archPath = (x: number, w: number, top: number, bottom: number, rise: number) => `M ${x} ${bottom} L ${x} ${top} Q ${x} ${top - rise * 0.9} ${x + w / 2} ${top - rise} Q ${x + w} ${top - rise * 0.9} ${x + w} ${top} L ${x + w} ${bottom} Z`;

export const Wall: React.FC<{ glow: number; tint?: string }> = ({ glow, tint = "#E2A93B" }) => (
  <AbsoluteFill style={{ background: STONE_DARK, overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundColor: STONE, backgroundImage: "linear-gradient(rgba(0,0,0,0.55) 4px, transparent 4px), linear-gradient(90deg, rgba(0,0,0,0.45) 4px, transparent 4px)", backgroundSize: "180px 110px, 180px 220px", backgroundPosition: "0 0, 0 0" }} />
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(90deg, rgba(0,0,0,0.45) 4px, transparent 4px)", backgroundSize: "180px 220px", backgroundPosition: "90px 110px", maskImage: "repeating-linear-gradient(180deg, transparent 0 110px, #000 110px 220px)" }} />
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.55, mixBlendMode: "multiply" }}>
      <filter id="sg-stone">
        <feTurbulence type="fractalNoise" baseFrequency="0.05 0.08" numOctaves="4" seed={7} />
        <feColorMatrix values="0 0 0 0 0.1  0 0 0 0 0.09  0 0 0 0 0.12  0 0 0 1.4 -0.3" />
      </filter>
      <rect width="100%" height="100%" filter="url(#sg-stone)" />
    </svg>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 45% at 50% 40%, ${tint}55 0%, rgba(0,0,0,0) 70%)`, opacity: glow }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.75) 100%)" }} />
  </AbsoluteFill>
);

export const Floor: React.FC<{ y?: number; glow: number }> = ({ y = 1320, glow }) => (
  <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: 1920 - y, background: "linear-gradient(180deg, #1A171F 0%, #231F29 100%)", overflow: "hidden" }}>
    <svg width={1080} height={1920 - y} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 9 }, (_, i) => {
        const k = Math.pow((i + 1) / 9, 1.8);
        return <line key={`h${i}`} x1={0} x2={1080} y1={k * (1920 - y)} y2={k * (1920 - y)} stroke="rgba(0,0,0,0.6)" strokeWidth={3} />;
      })}
      {Array.from({ length: 15 }, (_, i) => {
        const x = -1400 + i * 280;
        return <line key={`v${i}`} x1={540 + (x - 540) * 0.12} y1={0} x2={x} y2={1920 - y} stroke="rgba(0,0,0,0.55)" strokeWidth={3} />;
      })}
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 60, background: "linear-gradient(180deg, rgba(0,0,0,0.6), rgba(0,0,0,0))" }} />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 70% 60% at 60% 20%, rgba(255,231,176,0.18), rgba(0,0,0,0) 70%)", opacity: glow }} />
  </div>
);

const glassColor = (c: string, lit: number) => mixHex("#0C0A10", c, 0.22 + 0.78 * lit);

export const LancetGlass: React.FC<{ l: Lancet; lit: number; seed: number; flare?: number; motif?: "envelope" | "check" | null }> = ({ l, lit, seed, flare = 0, motif = null }) => {
  const cell = 62;
  const rise = 90;
  const id = `lan${seed}`;
  const cols = Math.ceil(l.w / cell) + 2;
  const rows = Math.ceil((l.bottom - l.top + rise) / (cell / 2)) + 2;
  const k = clamp(lit + flare * 0.4);
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = l.x + c * cell + (r % 2 ? cell / 2 : 0) - cell / 2;
      const cy = l.top - rise + r * (cell / 2);
      const pick = random(`g${seed}-${r}-${c}`);
      const color = pick < 0.45 ? l.tint : GLASS[Math.floor(pick * 97) % GLASS.length]!;
      const shade = 0.75 + 0.25 * random(`s${seed}-${r}-${c}`);
      cells.push(<polygon key={`${r}-${c}`} points={`${cx},${cy - cell / 2} ${cx + cell / 2},${cy} ${cx},${cy + cell / 2} ${cx - cell / 2},${cy}`} fill={glassColor(color, k * shade)} stroke={LEAD} strokeWidth={5} />);
    }
  }
  const mid = l.x + l.w / 2;
  const my = (l.top + l.bottom) / 2 + 20;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <path d={archPath(l.x, l.w, l.top, l.bottom, rise)} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        {cells}
        {motif ? (
          <g>
            <circle cx={mid} cy={my} r={92} fill={glassColor("#F4E3B0", k)} stroke={LEAD} strokeWidth={8} />
            {motif === "envelope" ? (
              <g stroke={LEAD} strokeWidth={7} fill={glassColor("#FFFFFF", k)} strokeLinejoin="round">
                <rect x={mid - 56} y={my - 38} width={112} height={76} rx={8} />
                <path d={`M ${mid - 56} ${my - 34} L ${mid} ${my + 6} L ${mid + 56} ${my - 34}`} fill="none" />
              </g>
            ) : (
              <path d={`M ${mid - 40} ${my} L ${mid - 10} ${my + 30} L ${mid + 44} ${my - 30}`} stroke={LEAD} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            )}
          </g>
        ) : null}
        <rect x={l.x} y={l.top - rise} width={l.w} height={l.bottom - l.top + rise} fill={`url(#sheen${seed})`} opacity={0.35 * k} />
      </g>
      <defs>
        <linearGradient id={`sheen${seed}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.5} />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={0.2} />
        </linearGradient>
      </defs>
      <path d={archPath(l.x, l.w, l.top, l.bottom, rise)} fill="none" stroke={LEAD} strokeWidth={14} />
    </g>
  );
};

export const Rose: React.FC<{ lit: number }> = ({ lit }) => {
  const { cx, cy, r } = WINDOW.rose;
  const petals = 10;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={glassColor("#7A4FC9", lit)} stroke={LEAD} strokeWidth={12} />
      {Array.from({ length: petals }, (_, i) => {
        const a0 = (i / petals) * Math.PI * 2;
        const a1 = ((i + 1) / petals) * Math.PI * 2;
        const p = (a: number, rr: number) => `${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`;
        return <polygon key={i} points={`${p(a0, r * 0.45)} ${p(a0, r)} ${p(a1, r)} ${p(a1, r * 0.45)}`} fill={glassColor(GLASS[i % GLASS.length]!, lit)} stroke={LEAD} strokeWidth={6} />;
      })}
      <circle cx={cx} cy={cy} r={r * 0.45} fill={glassColor("#F4E3B0", lit)} stroke={LEAD} strokeWidth={8} />
      <g stroke={LEAD} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M ${cx - 34} ${cy + 4} L ${cx - 22} ${cy - 22} L ${cx + 22} ${cy - 22} L ${cx + 34} ${cy + 4} L ${cx + 34} ${cy + 26} L ${cx - 34} ${cy + 26} Z`} fill={glassColor("#3FB86B", lit)} />
        <path d={`M ${cx - 34} ${cy + 4} L ${cx - 12} ${cy + 4} L ${cx - 6} ${cy + 12} L ${cx + 6} ${cy + 12} L ${cx + 12} ${cy + 4} L ${cx + 34} ${cy + 4}`} />
      </g>
    </g>
  );
};

export const WindowFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { left, right, sill, spring, peak } = WINDOW;
  const outer = `M ${left} ${sill} L ${left} ${spring} Q ${left} ${peak + 60} 540 ${peak} Q ${right} ${peak + 60} ${right} ${spring} L ${right} ${sill} Z`;
  const inner = `M ${left + 30} ${sill - 20} L ${left + 30} ${spring + 10} Q ${left + 30} ${peak + 90} 540 ${peak + 30} Q ${right - 30} ${peak + 90} ${right - 30} ${spring + 10} L ${right - 30} ${sill - 20} Z`;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id="sg-frame" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#4A4552" />
          <stop offset="1" stopColor="#2C2833" />
        </linearGradient>
      </defs>
      <path d={outer} fill="url(#sg-frame)" stroke="#0E0C12" strokeWidth={6} />
      <path d={inner} fill={LEAD} />
      {children}
      <rect x={left - 30} y={sill - 10} width={right - left + 60} height={54} rx={8} fill="#4E4956" stroke="#0E0C12" strokeWidth={5} />
      <rect x={left - 30} y={sill + 38} width={right - left + 60} height={16} fill="rgba(0,0,0,0.5)" />
    </svg>
  );
};

const poolQuad = (l: Lancet, grow = 1, top = 1400, bottom = 1890) => {
  const y1 = top + (bottom - top) * grow;
  const k = grow;
  return `${l.x + 150},${top} ${l.x + l.w + 160},${top} ${l.x + l.w + 160 + 120 * k},${y1} ${l.x + 150 + 70 * k},${y1}`;
};

export const Beams: React.FC<{ lancets: Lancet[]; amount: number[]; grow: number; f: number; floorY?: number }> = ({ lancets, amount, grow, f, floorY = 1890 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "screen", pointerEvents: "none" }}>
    <defs>
      {lancets.map((l, i) => (
        <linearGradient key={i} id={`beam${i}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={mixHex(l.tint, "#FFFFFF", 0.45)} stopOpacity={0.75} />
          <stop offset="0.6" stopColor={l.tint} stopOpacity={0.4} />
          <stop offset="1" stopColor={l.tint} stopOpacity={0.15} />
        </linearGradient>
      ))}
      <filter id="beam-blur">
        <feGaussianBlur stdDeviation={10} />
      </filter>
    </defs>
    {lancets.map((l, i) => {
      const a = clamp(amount[i] ?? 0);
      if (a <= 0.01) return null;
      const y1 = l.top - 60;
      const end = y1 + (floorY - y1) * clamp(grow);
      const k = (end - y1) / (floorY - y1);
      const sway = 6 * Math.sin(f / 40 + i);
      return (
        <g key={i} opacity={a * 0.8} filter="url(#beam-blur)">
          <polygon points={`${l.x + 14},${y1} ${l.x + l.w - 14},${y1} ${l.x + l.w + 280 * k + sway},${end} ${l.x + 150 * k + sway},${end}`} fill={`url(#beam${i})`} />
        </g>
      );
    })}
  </svg>
);

export const Pools: React.FC<{ lancets: Lancet[]; amount: number[]; grow?: number }> = ({ lancets, amount, grow = 1 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "screen", pointerEvents: "none" }}>
    <defs>
      <filter id="pool-blur">
        <feGaussianBlur stdDeviation={7} />
      </filter>
      {lancets.map((l, i) => (
        <pattern key={i} id={`poolpat${i}`} width={84} height={64} patternUnits="userSpaceOnUse" patternTransform="skewX(-14)">
          <rect width={84} height={64} fill={l.tint} />
          <polygon points="42,0 84,32 42,64 0,32" fill={GLASS[(i * 3 + 1) % GLASS.length]} opacity={0.85} />
          <polygon points="0,0 20,16 0,32" fill={GLASS[(i * 3 + 4) % GLASS.length]} opacity={0.7} />
          <path d="M42 0 L84 32 L42 64 L0 32 Z" fill="none" stroke="#000" strokeWidth={5} opacity={0.6} />
        </pattern>
      ))}
    </defs>
    {lancets.map((l, i) => {
      const a = clamp(amount[i] ?? 0);
      if (a <= 0.01) return null;
      return (
        <g key={i} opacity={a * 0.85} filter="url(#pool-blur)">
          <polygon points={poolQuad(l, grow)} fill={`url(#poolpat${i})`} />
        </g>
      );
    })}
  </svg>
);

export const Motes: React.FC<{ f: number; amount: number }> = ({ f, amount }) => {
  if (amount <= 0.01) return null;
  return (
    <>
      {Array.from({ length: 40 }, (_, i) => {
        const x = 200 + random(`mx${i}`) * 800 + Math.sin(f / 50 + i) * 30;
        const y = 600 + ((random(`my${i}`) * 1200 + f * (0.4 + random(`mv${i}`) * 0.6)) % 1200);
        const s = 3 + random(`ms${i}`) * 5;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: WARM, opacity: amount * (0.3 + 0.5 * random(`mo${i}`)) * (0.6 + 0.4 * Math.sin(f / 9 + i)), boxShadow: `0 0 ${s * 2}px ${WARM}` }} />;
      })}
    </>
  );
};

const EXTRA: Record<string, readonly string[]> = {};

export const Glyph: React.FC<{ name: string; size: number; color: string; stroke?: number }> = ({ name, size, color, stroke = 2.3 }) => {
  const paths = (ICONS as Record<string, readonly string[]>)[name] ?? EXTRA[name] ?? [];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", flexShrink: 0 }}>
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
};

export const Block: React.FC<{ f: number; l: Lancet; at: number; fallAt: number; lines: string[]; stamp?: { text: string; at: number }; seed: number }> = ({ f, l, at, fallAt, lines, stamp, seed }) => {
  if (f < at) return null;
  const drop = lin(f, at, at + 10);
  const land = drop * drop;
  const bounce = f > at + 10 && f < at + 18 ? Math.sin(((f - at - 10) / 8) * Math.PI) * 14 : 0;
  const fall = Math.max(0, f - fallAt);
  const fy = fall * fall * 3;
  const rot = fall * (seed % 2 ? 0.6 : -0.6);
  const out = clamp(fall / 20);
  if (out >= 1) return null;
  const top = l.top - 110;
  const h = l.bottom - top;
  const y = -(1 - land) * 1300 - bounce + fy;
  const sp = stamp ? expoOut(lin(f, stamp.at, stamp.at + 6)) : 0;
  return (
    <div style={{ position: "absolute", left: l.x - 8, top: top, width: l.w + 16, height: h, transform: `translateY(${y}px) rotate(${rot}deg) scale(${1 + out * 0.15})`, opacity: 1 - out * out, zIndex: 3 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 10, background: "linear-gradient(160deg, #8A8692 0%, #6A6672 45%, #4E4A56 100%)", boxShadow: "inset 0 6px 0 rgba(255,255,255,0.18), inset 0 -10px 0 rgba(0,0,0,0.3), 0 20px 40px rgba(0,0,0,0.6)" }} />
      <svg width={l.w + 12} height={h} style={{ position: "absolute", inset: 0, opacity: 0.5 }}>
        {[0, 1, 2].map((i) => (
          <line key={i} x1={0} x2={l.w + 12} y1={h * (0.28 + i * 0.24)} y2={h * (0.28 + i * 0.24) + (random(`bl${seed}${i}`) - 0.5) * 20} stroke="rgba(0,0,0,0.45)" strokeWidth={4} />
        ))}
        <path d={`M ${l.w * 0.2} ${h * 0.1} l 20 40 l -12 30 l 26 44`} stroke="rgba(0,0,0,0.4)" strokeWidth={3} fill="none" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.36, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: SANS, fontWeight: 900, fontSize: Math.min(52, (l.w - 16) / (Math.max(...lines.map((x) => x.length)) * 0.76)), lineHeight: 1.04, letterSpacing: "-0.01em", whiteSpace: "nowrap", color: "#2B2830", textShadow: "0 3px 0 rgba(255,255,255,0.2), 0 -2px 0 rgba(0,0,0,0.4)" }}>
        {lines.map((t) => (
          <div key={t}>{t}</div>
        ))}
      </div>
      {stamp && f >= stamp.at ? (
        <div style={{ position: "absolute", left: "50%", top: h * 0.68, transform: `translate(-50%, -50%) rotate(-14deg) scale(${1.8 - 0.8 * sp})`, opacity: clamp((f - stamp.at) / 3) * 0.95, border: `7px solid ${RED}`, borderRadius: 12, padding: "6px 14px", fontFamily: SANS, fontWeight: 900, fontSize: 48, letterSpacing: "0.04em", color: RED, whiteSpace: "nowrap", background: "rgba(40,10,14,0.25)" }}>{stamp.text}</div>
      ) : null}
    </div>
  );
};

export const Dust: React.FC<{ f: number; at: number; x: number; y: number; w: number }> = ({ f, at, x, y, w }) => {
  const k = lin(f, at, at + 26);
  if (k <= 0 || k >= 1) return null;
  return (
    <>
      {Array.from({ length: 12 }, (_, i) => {
        const dir = (random(`dd${i}${at}`) - 0.5) * 2;
        const r = 20 + 40 * k + random(`dr${i}`) * 20;
        return <div key={i} style={{ position: "absolute", left: x + w / 2 + dir * w * 0.7 * expoOut(k) - r, top: y - 30 * k - r + random(`dy${i}`) * 30, width: 2 * r, height: 2 * r, borderRadius: "50%", background: "rgba(170,160,180,0.35)", opacity: 1 - k, filter: "blur(6px)", zIndex: 4 }} />;
      })}
    </>
  );
};

export const Caption: React.FC<{ f: number; items: { at: number; text: string; color?: string }[]; y?: number; outAt?: number }> = ({ f, items, y = 1390, outAt }) => {
  const idx = items.reduce((acc, it, i) => (f >= it.at ? i : acc), -1);
  if (idx < 0) return null;
  const it = items[idx]!;
  if (!it.text) return null;
  const p = expoOut(lin(f, it.at, it.at + 14));
  const gone = outAt === undefined ? 0 : lin(f, outAt, outAt + 8);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, display: "flex", justifyContent: "center", opacity: p * (1 - gone), transform: `translateY(${(1 - p) * 18}px)`, zIndex: 10 }}>
      <div style={{ padding: "22px 46px", borderRadius: 26, background: "rgba(12,10,16,0.7)", boxShadow: "0 18px 40px rgba(0,0,0,0.5), inset 0 0 0 2px rgba(255,231,176,0.15)", fontFamily: SANS, fontWeight: 800, fontSize: 72, letterSpacing: "-0.02em", color: CREAM, textAlign: "center", lineHeight: 1.08 }}>
        {it.text.split(" ").map((w, i) => (
          <span key={i} style={{ display: "inline-block", margin: "0 0.12em", color: w.includes("*") ? it.color ?? WARM : CREAM, textShadow: w.includes("*") ? `0 0 24px ${it.color ?? WARM}88` : undefined }}>
            {w.replace(/\*/g, "")}
          </span>
        ))}
      </div>
    </div>
  );
};

export const Bloom: React.FC<{ amount: number; color?: string }> = ({ amount, color = WARM }) => {
  if (amount <= 0.01) return null;
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse 50% 38% at 50% 40%, ${color} 0%, rgba(255,231,176,0) 70%)`, opacity: amount, mixBlendMode: "screen", pointerEvents: "none" }} />;
};

export const quake = (f: number, hits: number[], amount = 10, len = 10) => {
  let dx = 0;
  let dy = 0;
  for (const h of hits) {
    if (f < h || f > h + len) continue;
    const k = (1 - (f - h) / len) * amount;
    dx += (random(`qx${f}${h}`) - 0.5) * 2 * k;
    dy += (random(`qy${f}${h}`) - 0.5) * 2 * k;
  }
  return [dx, dy] as const;
};
