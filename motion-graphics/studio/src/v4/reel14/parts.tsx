import type { CSSProperties, ReactNode } from "react";
import { SANS } from "../../lib/brand";
import { ICONS, type IconName } from "../../lib/icons";
import { clamp, expoOut, pop } from "../../v3/motion";

export const HARD_PAL = {
  bgA: "#46262C",
  bgB: "#170C0F",
  tile: "#4B2B31",
  tileEdge: "#6E3B43",
  text: "#EADADB",
  muted: "#A88C8F",
  red: "#F05468",
  ice: "#A9BCCB",
};

export const GOOD_PAL = {
  bgA: "#1A2A58",
  bgB: "#071024",
  tile: "#17284E",
  tileEdge: "#2E4A86",
  text: "#F8FCFC",
  muted: "#94A0B8",
  green: "#30C898",
  blue: "#4A8EDB",
  warm: "#F09C48",
};

export const rnd = (i: number, k = 0) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const measure = (() => {
  let ctx: CanvasRenderingContext2D | null = null;
  return (text: string, size: number, weight = 800) => {
    if (!ctx) ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return text.length * size * 0.68;
    ctx.font = `${weight} ${size}px ${SANS}`;
    return ctx.measureText(text).width;
  };
})();

export const textWidth = measure;

export const Glyph = ({ name, size, color, stroke = 2.2, style }: { name: IconName; size: number; color: string; stroke?: number; style?: CSSProperties }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
    {ICONS[name].map((d) => (
      <path key={d} d={d} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
    ))}
  </svg>
);

export const Snow = ({ size, color }: { size: number; color: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12h20M12 2v20m8-4-4-4 4-4M4 8l4 4-4 4M16 4l-4 4-4-4M8 20l4-4 4 4" />
  </svg>
);

export const Gauge = ({ size, value, color, zones }: { size: number; value: number; color: string; zones: [string, string] }) => {
  const a = Math.PI * (1 - clamp(value, -0.05, 1.05));
  const nx = 50 + Math.cos(a) * 32;
  const ny = 56 - Math.sin(a) * 32;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <path d="M 12 56 A 38 38 0 0 1 62 20" stroke={zones[0]} strokeWidth={9} strokeLinecap="round" />
      <path d="M 66 21 A 38 38 0 0 1 88 56" stroke={zones[1]} strokeWidth={9} strokeLinecap="round" />
      <line x1={50} y1={56} x2={nx} y2={ny} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <circle cx={50} cy={56} r={8} fill={color} />
    </svg>
  );
};

export const Envelope = ({ w, body, flap, line, style }: { w: number; body: string; flap: string; line: string; style?: CSSProperties }) => {
  const h = w * 0.68;
  return (
    <svg width={w} height={h} viewBox="0 0 100 68" style={style}>
      <rect x={2} y={2} width={96} height={64} rx={9} fill={body} stroke={line} strokeWidth={2.5} />
      <path d="M 4 8 L 50 40 L 96 8" fill="none" stroke={flap} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
      <path d="M 4 62 L 38 32 M 96 62 L 62 32" fill="none" stroke={line} strokeWidth={2.5} strokeLinecap="round" opacity={0.6} />
    </svg>
  );
};

export const Tile = ({ size, bg, edge, glow, children }: { size: number; bg: string; edge: string; glow?: string; children: ReactNode }) => (
  <div
    style={{
      position: "relative",
      width: size,
      height: size,
      borderRadius: size * 0.26,
      background: `linear-gradient(160deg, ${bg}, ${bg}CC)`,
      border: `3px solid ${edge}`,
      boxShadow: `inset 0 3px 0 rgba(255,255,255,0.08), 0 14px 30px rgba(0,0,0,0.35)${glow ? `, 0 0 40px ${glow}` : ""}`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    }}
  >
    {children}
  </div>
);

export const Badge = ({ f, at, good, size = 64 }: { f: number; at: number; good: boolean; size?: number }) => {
  const p = pop(f - at);
  if (f < at) return null;
  const ring = clamp((f - at) / 14);
  const color = good ? GOOD_PAL.green : HARD_PAL.red;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: color, transform: `scale(${p})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 ${24 * clamp(p)}px ${color}AA` }}>
        <Glyph name={good ? "check" : "x"} size={size * 0.62} color="#FFFFFF" stroke={3.4} />
      </div>
      {ring < 1 ? <div style={{ position: "absolute", inset: -ring * 30, borderRadius: "50%", border: `4px solid ${color}`, opacity: 1 - ring }} /> : null}
    </div>
  );
};

export const Wipe = ({ f, at, children, dur = 8, style }: { f: number; at: number; children: ReactNode; dur?: number; style?: CSSProperties }) => {
  const k = expoOut(clamp((f - at) / dur));
  if (k <= 0) return null;
  return (
    <div style={{ ...style, clipPath: k < 1 ? `inset(-20% ${(1 - k) * 100}% -20% -4%)` : undefined, transform: `translateX(${(1 - k) * -18}px)` }}>
      {children}
    </div>
  );
};

export const Pill = ({ f, at, kicker, children, color, bg, edge, size }: { f: number; at: number; kicker: string; children: ReactNode; color: string; bg: string; edge: string; size: number }) => {
  const p = pop(f - at);
  if (f < at) return null;
  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        padding: `${size * 0.22}px ${size * 0.36}px ${size * 0.26}px`,
        borderRadius: size * 0.6,
        background: bg,
        border: `4px solid ${edge}`,
        boxShadow: `0 16px 40px rgba(0,0,0,0.4), 0 0 36px ${edge}55`,
        transform: `scale(${0.6 + 0.4 * p})`,
        opacity: clamp(p * 2),
        whiteSpace: "nowrap",
        fontFamily: SANS,
      }}
    >
      <div style={{ fontWeight: 700, fontSize: size * 0.68, lineHeight: 1.05, color, letterSpacing: "0.14em", opacity: 0.85 }}>{kicker}</div>
      <div style={{ fontWeight: 900, fontSize: size, lineHeight: 1.04, color, letterSpacing: "-0.01em" }}>{children}</div>
    </div>
  );
};
