import { AbsoluteFill, random } from "remotion";
import { SANS } from "../../lib/brand";
import { backOut, clamp, expoOut, halftone, inOut, jit, lin } from "../craft";

export const PAGE = "#FFF4D6";
export const INK = "#121212";
export const POW = "#E8402F";
export const POP = "#FFD23F";
export const CYAN = "#27B4E3";
export const HERO_BLUE = "#2870BC";
export const SKY = "#BFE6F5";
export const LINE = 8;

export type Rect = { x: number; y: number; w: number; h: number };

export const pop = (f: number, at: number, len = 8) => (f < at ? 0 : backOut(clamp((f - at) / len)));

export const ComicPaper: React.FC = () => (
  <AbsoluteFill style={{ background: PAGE }}>
    <AbsoluteFill style={{ ...halftone("rgba(200,150,60,0.16)", 12) }} />
    <AbsoluteFill style={{ background: "radial-gradient(120% 90% at 50% 45%, transparent 60%, rgba(160,110,30,0.22))" }} />
  </AbsoluteFill>
);

export const Panel: React.FC<{ r: Rect; f: number; at: number; from?: "left" | "right" | "top" | "bottom"; bg?: string; dots?: string; children?: React.ReactNode }> = ({ r, f, at, from = "left", bg = "#fff", dots, children }) => {
  const p = expoOut(lin(f, at, at + 9));
  const hide = `${(1 - p) * 100}%`;
  const clip = from === "left" ? `inset(0 ${hide} 0 0)` : from === "right" ? `inset(0 0 0 ${hide})` : from === "top" ? `inset(0 0 ${hide} 0)` : `inset(${hide} 0 0 0)`;
  return (
    <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, background: "#FFFDF6" }}>
      {p > 0 && (
        <div style={{ position: "absolute", inset: 0, background: bg, overflow: "hidden", clipPath: clip }}>
          {dots && <AbsoluteFill style={{ ...halftone(dots, 16) }} />}
          {children}
        </div>
      )}
      <div style={{ position: "absolute", inset: 0, border: `${LINE}px solid ${INK}`, pointerEvents: "none" }} />
    </div>
  );
};

export const SpeedLines: React.FC<{ w: number; h: number; cx?: number; cy?: number; color?: string; count?: number; f: number }> = ({ w, h, cx = w / 2, cy = h / 2, color = "rgba(255,255,255,0.75)", count = 36, f }) => {
  const R = Math.hypot(w, h);
  return (
    <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2 + random(`sl${i}`) * 0.08;
        const inner = R * (0.18 + random(`sl-${i}-${Math.floor(f / 3)}`) * 0.12);
        const spread = 0.012 + random(`sw${i}`) * 0.02;
        const p = (r: number, d: number) => `${cx + Math.cos(a + d) * r},${cy + Math.sin(a + d) * r}`;
        return <polygon key={i} points={`${p(inner, 0)} ${p(R, -spread)} ${p(R, spread)}`} fill={color} />;
      })}
    </svg>
  );
};

const starPath = (n: number, r0: number, r1: number, seed: string) =>
  Array.from({ length: n * 2 })
    .map((_, i) => {
      const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
      const r = (i % 2 ? r0 : r1) * (0.88 + random(`${seed}${i}`) * 0.24);
      return `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
    })
    .join(" ") + "Z";

export const Burst: React.FC<{ f: number; at: number; text: string; x: number; y: number; size?: number; fill?: string; color?: string; rot?: number; outAt?: number }> = ({ f, at, text, x, y, size = 420, fill = POP, color = POW, rot = -8, outAt = 1e9 }) => {
  const s = pop(f, at, 7);
  if (s <= 0 || f >= outAt) return null;
  const shake = f - at < 10 ? (1 - (f - at) / 10) * 8 : 0;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `translate(${jit(f, `b${text}`, shake, 1)}px, ${jit(f, `by${text}`, shake, 1)}px) rotate(${rot}deg) scale(${s})` }}>
      <svg width={size} height={size} viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={starPath(14, size * 0.36, size * 0.5, text)} fill={INK} transform="translate(8 10)" />
        <path d={starPath(14, size * 0.36, size * 0.5, text)} fill={fill} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: SANS, fontWeight: 900, fontStyle: "italic", fontSize: size * 0.2, lineHeight: 0.95, color, WebkitTextStroke: `${Math.max(3, size * 0.012)}px ${INK}`, textShadow: `4px 5px 0 ${INK}`, transform: "skewX(-8deg)", letterSpacing: "-0.02em" }}>{text}</div>
    </div>
  );
};

export const Bubble: React.FC<{ f: number; at: number; x: number; y: number; w: number; tail: [number, number]; kind?: "speech" | "thought" | "shout"; size?: number; children: React.ReactNode; outAt?: number }> = ({ f, at, x, y, w, tail, kind = "speech", size = 46, children, outAt = 1e9 }) => {
  const s = pop(f, at, 7);
  if (s <= 0 || f >= outAt) return null;
  const [tx, ty] = tail;
  const cx = x + w / 2;
  const base = kind === "thought" ? null : <polygon points={`${cx - 34},${y + 40} ${cx + 34},${y + 40} ${tx},${ty}`} fill="#fff" stroke={INK} strokeWidth={LINE} strokeLinejoin="round" />;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `scale(${s})`, transformOrigin: `${tx}px ${ty}px` }}>
      <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width="100%" height="100%">
        {base}
        {kind === "thought" &&
          [0.35, 0.6, 0.82].map((k, i) => <circle key={k} cx={tx + (cx - tx) * k} cy={ty + (y + 60 - ty) * k} r={8 + i * 7} fill="#fff" stroke={INK} strokeWidth={6} />)}
      </svg>
      <div style={{ position: "absolute", left: x, top: y, width: w, padding: "22px 30px", background: "#fff", border: `${LINE}px solid ${INK}`, borderRadius: kind === "shout" ? 14 : kind === "thought" ? "50%" : "46% 46% 44% 44% / 60% 60% 50% 50%", clipPath: undefined, boxShadow: kind === "shout" ? `8px 8px 0 ${POW}` : "none", fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.08, color: INK, textAlign: "center", textTransform: "uppercase", transform: "skewX(-4deg)" }}>{children}</div>
    </div>
  );
};

export const Caption: React.FC<{ f: number; at: number; x: number; y: number; w?: number; size?: number; children: React.ReactNode; color?: string }> = ({ f, at, x, y, w, size = 44, children, color = POP }) => {
  const p = expoOut(lin(f, at - 2, at + 6));
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, padding: "10px 22px", background: color, border: `${LINE - 2}px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}`, fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.1, color: INK, textTransform: "uppercase", clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }}>{children}</div>
  );
};

export type Mood = "happy" | "tired" | "dizzy" | "hero";

export const Hero: React.FC<{ f: number; mood: Mood; size: number; x: number; y: number; rot?: number; bob?: boolean }> = ({ f, mood, size, x, y, rot = 0, bob = true }) => {
  const by = bob ? Math.sin(f / 6) * 6 : 0;
  const eye = (ex: number) => {
    if (mood === "dizzy")
      return <path key={ex} d={`M${ex - 14} 66 L${ex + 14} 94 M${ex + 14} 66 L${ex - 14} 94`} stroke={INK} strokeWidth={8} strokeLinecap="round" />;
    return (
      <g key={ex}>
        <ellipse cx={ex} cy={80} rx={17} ry={mood === "tired" ? 13 : 21} fill="#fff" stroke={INK} strokeWidth={6} />
        <circle cx={ex + 3} cy={mood === "tired" ? 84 : 82} r={8} fill={INK} />
        {mood === "tired" && <path d={`M${ex - 20} 74 L${ex + 20} 74`} stroke={INK} strokeWidth={8} strokeLinecap="round" />}
      </g>
    );
  };
  const mouth = mood === "happy" || mood === "hero" ? "M78 112 Q100 132 122 112" : mood === "tired" ? "M84 120 Q100 112 116 120" : "M84 116 Q92 106 100 116 Q108 126 116 116";
  const armL = mood === "hero" ? "M14 70 L-36 18" : mood === "tired" ? "M14 96 L-14 138" : mood === "dizzy" ? "M14 80 L-26 46" : "M14 90 L-24 60";
  const armR = mood === "hero" ? "M186 96 L226 124" : mood === "tired" ? "M186 96 L214 138" : mood === "dizzy" ? "M186 80 L226 46" : "M186 90 L226 52";
  return (
    <svg width={size} height={size} viewBox="-60 -40 320 300" style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + by, transform: `rotate(${rot}deg)`, overflow: "visible" }}>
      {mood === "hero" && <path d={`M30 30 C-40 40 -90 ${120 + Math.sin(f / 3) * 14} -150 ${150 + Math.sin(f / 3) * 22} C-80 170 0 160 40 140 Z`} fill={POW} stroke={INK} strokeWidth={7} strokeLinejoin="round" />}
      <path d={armL} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <path d={armR} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      {mood !== "hero" && <path d="M70 158 L62 214 M130 158 L138 214" stroke={INK} strokeWidth={10} strokeLinecap="round" />}
      {mood !== "hero" && <path d="M44 214 L72 214 M128 214 L156 214" stroke={INK} strokeWidth={16} strokeLinecap="round" />}
      <rect x={10} y={20} width={180} height={140} rx={18} fill="#fff" stroke={INK} strokeWidth={8} />
      <path d="M16 28 L100 92 L184 28" fill="none" stroke="#C9C1AE" strokeWidth={6} strokeLinejoin="round" />
      {mood === "hero" && <rect x={44} y={62} width={112} height={36} rx={14} fill={HERO_BLUE} stroke={INK} strokeWidth={5} />}
      {[70, 130].map(eye)}
      <path d={mouth} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      {mood === "tired" && <path d={`M176 ${44 + ((f * 2) % 40)} q8 14 0 22 q-8 -8 0 -22`} fill={CYAN} stroke={INK} strokeWidth={4} />}
    </svg>
  );
};

export type Shot = { at: number; r: Rect; fit?: number };

export const pageCam = (f: number, shots: Shot[], len = 12) => {
  const frameOf = (r: Rect, fit = 1000) => {
    const s = Math.min(fit / r.w, 1500 / r.h);
    return { s, x: 540 - (r.x + r.w / 2) * s, y: 940 - (r.y + r.h / 2) * s };
  };
  const i = Math.max(0, shots.findLastIndex((shot) => f >= shot.at));
  const now = shots[i] ?? shots[0]!;
  const before = shots[i - 1];
  const cur = frameOf(now.r, now.fit);
  const prev = before ? frameOf(before.r, before.fit) : cur;
  const p = before ? inOut(lin(f, now.at, now.at + len)) : 1;
  const s = prev.s + (cur.s - prev.s) * p;
  const fitX = prev.x + (cur.x - prev.x) * p;
  const fitY = prev.y + (cur.y - prev.y) * p;
  return { s, x: s >= 1 ? clamp(fitX, 1080 - 1080 * s, 0) : fitX, y: s >= 1 ? Math.min(fitY, 0) : fitY };
};

export const PageCamera: React.FC<{ f: number; shots: Shot[]; len?: number; children: React.ReactNode }> = ({ f, shots, len = 12, children }) => {
  const { s, x, y } = pageCam(f, shots, len);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: clamp((s - 0.78) / 0.22) }}>
        <ComicPaper />
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: "0 0" }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

export const FULL_PAGE: Rect = { x: 0, y: 0, w: 1080, h: 1920 };
