import { loadFont } from "@remotion/fonts";
import { getLength, getPointAtLength } from "@remotion/paths";
import React from "react";
import { AbsoluteFill, continueRender, delayRender, Img, random, staticFile } from "remotion";
import { SANS, SERIF } from "../../lib/brand";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";

const penFonts = delayRender("red pen fonts");
Promise.all(
  [
    ["Bold", "700"],
    ["ExtraBold", "800"],
  ].map(([file, weight]) => loadFont({ family: "PenType", url: staticFile(`fonts/10-JetBrainsMono-${file}.ttf`), weight: weight as string })),
).then(() => continueRender(penFonts));

export const TYPE = "PenType";
export const HAND = SERIF;
export const CREAM = "#F5EEDC";
export const TYPE_INK = "#2A2622";
export const RED = "#C8202C";
export const STAMP_GREEN = "#1F8F5C";
export const DESK = "#2A1F1A";

export const PAGE = { x: 100, y: 250, w: 880, h: 1450 };

export type Pt = [number, number];
type Shot = { at: number; x: number; y: number; s: number; r?: number };

export const deskCam = (f: number, shots: Shot[], len = 24) => {
  let cur = shots[0] ?? { at: 0, x: 540, y: 960, s: 1 };
  let prev = cur;
  for (const s of shots) {
    if (f >= s.at) {
      prev = cur;
      cur = s;
    }
  }
  const p = inOut(lin(f, cur.at, cur.at + len));
  const x = prev.x + (cur.x - prev.x) * p;
  const y = prev.y + (cur.y - prev.y) * p;
  const s = prev.s + (cur.s - prev.s) * p;
  const r = (prev.r ?? 0) + ((cur.r ?? 0) - (prev.r ?? 0)) * p;
  return `translate(540px, 960px) rotate(${r}deg) scale(${s}) translate(${-x}px, ${-y}px)`;
};

export const Desk: React.FC = () => (
  <div style={{ position: "absolute", left: -600, top: -600, width: 2280, height: 3120, background: `radial-gradient(ellipse 50% 40% at 50% 45%, #4A362A 0%, ${DESK} 70%, #160F0C 100%)` }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.6 }}>
      <filter id="pen-desk-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.003 0.09" numOctaves="3" seed={14} />
        <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.18  0 0 0 0 0.1  0 0 0 0.9 0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#pen-desk-grain)" />
    </svg>
  </div>
);

export const Lamp: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 60% at 42% 38%, rgba(255,236,200,0.10) 0%, rgba(0,0,0,0) 55%, rgba(10,6,2,0.5) 100%)", pointerEvents: "none" }} />
);

export const Paper: React.FC<{ w: number; h: number; seed?: number; back?: boolean }> = ({ w, h, seed = 2, back = false }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, background: back ? "#E9E1CC" : CREAM, overflow: "hidden" }}>
    <svg width={w} height={h} style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.55 }}>
      <filter id={`pen-paper-${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed={seed} />
        <feColorMatrix values="0 0 0 0 0.6  0 0 0 0 0.52  0 0 0 0 0.4  0 0 0 0.3 0" />
      </filter>
      <rect width={w} height={h} filter={`url(#pen-paper-${seed})`} />
    </svg>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 70% at 40% 35%, rgba(255,255,255,0.35) 0%, rgba(0,0,0,0) 60%, rgba(120,90,50,0.12) 100%)" }} />
  </div>
);

export const Typed: React.FC<{ x: number; y: number; text: string; size?: number; weight?: number; color?: string; underline?: boolean }> = ({ x, y, text, size = 56, weight = 800, color = TYPE_INK, underline = false }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: TYPE, fontWeight: weight, fontSize: size, lineHeight: `${size * 1.36}px`, color, whiteSpace: "pre", letterSpacing: "0.01em", textShadow: "0.6px 0.4px 0 rgba(42,38,34,0.45)", borderBottom: underline ? `5px solid ${color}` : undefined }}>
    {text.split("").map((c, i) => (
      <span key={i} style={{ display: "inline-block", transform: `translateY(${(random(`ty-${text}-${i}`) - 0.5) * 2.4}px) rotate(${(random(`tr-${text}-${i}`) - 0.5) * 1.6}deg)`, opacity: 0.86 + random(`to-${text}-${i}`) * 0.14 }}>
        {c}
      </span>
    ))}
  </div>
);

export const Paperclip: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = -8 }) => (
  <svg width={90} height={220} viewBox="0 0 90 220" style={{ position: "absolute", left: x - 45, top: y - 40, transform: `rotate(${rot}deg)`, filter: "drop-shadow(3px 6px 4px rgba(0,0,0,0.35))", overflow: "visible" }}>
    <path d="M30 200 L30 50 Q30 18 52 18 Q74 18 74 50 L74 170 Q74 196 52 196 Q30 196 30 170 L30 70 Q30 52 46 52 Q60 52 60 70 L60 160" fill="none" stroke="#B9BEC6" strokeWidth={8} strokeLinecap="round" />
    <path d="M30 200 L30 50 Q30 18 52 18 Q74 18 74 50 L74 170" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={2.5} strokeLinecap="round" transform="translate(-2 -2)" />
  </svg>
);

export type Ink =
  | { kind: "path"; at: number; dur: number; d: string; width?: number; color?: string }
  | { kind: "write"; at: number; dur: number; x: number; y: number; text: string; size?: number; color?: string; w?: number };

const writeWidth = (k: Extract<Ink, { kind: "write" }>) => k.w ?? k.text.length * (k.size ?? 84) * 0.47;

const lengths = new Map<string, number>();
const lengthOf = (d: string) => {
  const hit = lengths.get(d);
  if (hit !== undefined) return hit;
  const len = getLength(d);
  lengths.set(d, len);
  return len;
};

const inkPoint = (k: Ink, p: number): Pt => {
  if (k.kind === "path") {
    const pt = getPointAtLength(k.d, lengthOf(k.d) * clamp(p));
    return pt ? [pt.x, pt.y] : [0, 0];
  }
  const size = k.size ?? 84;
  const n = Math.max(3, k.text.length);
  return [k.x + writeWidth(k) * p, k.y - size * 0.32 + Math.sin(p * n * Math.PI) * size * 0.22 - Math.abs(Math.sin(p * n * 0.5 * Math.PI)) * size * 0.12];
};

const startOf = (k: Ink): Pt => inkPoint(k, 0);
const endOf = (k: Ink): Pt => inkPoint(k, 1);

export const penAt = (f: number, inks: Ink[], rest: Pt, exitAt?: number): { x: number; y: number; lift: number; show: number } => {
  const sorted = [...inks].sort((a, b) => a.at - b.at);
  const exit: Pt = [rest[0] + 420, rest[1] + 900];
  const outP = exitAt === undefined ? 0 : inOut(lin(f, exitAt, exitAt + 18));
  const blend = (a: Pt, b: Pt, p: number): Pt => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const withExit = (pt: Pt, lift: number) => {
    const q = blend(pt, exit, outP);
    return { x: q[0], y: q[1], lift: lift + outP * 0.5, show: 1 - clamp((f - (exitAt ?? 1e9) - 14) / 4) };
  };
  let prevEnd: Pt = rest;
  let prevT = -1e9;
  for (const k of sorted) {
    if (f < k.at) {
      const travel = Math.min(16, Math.max(6, k.at - prevT));
      const p = inOut(lin(f, k.at - travel, k.at));
      const pt = blend(prevEnd, startOf(k), p);
      const hop = Math.sin(p * Math.PI);
      return withExit(pt, 0.35 + hop * 0.5 - (p > 0.85 ? (p - 0.85) * 2.2 : 0));
    }
    if (f < k.at + k.dur) {
      const p = (f - k.at) / k.dur;
      return withExit(inkPoint(k, p), 0);
    }
    prevEnd = endOf(k);
    prevT = k.at + k.dur;
  }
  const idle = inOut(lin(f, prevT, prevT + 16));
  return withExit(blend(prevEnd, [prevEnd[0] + 60, prevEnd[1] - 40], idle), 0.35 * idle);
};

export const InkLayer: React.FC<{ f: number; inks: Ink[] }> = ({ f, inks }) => (
  <>
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }} width={1} height={1}>
      {inks.map((k, i) => {
        if (k.kind !== "path" || f < k.at) return null;
        const p = clamp((f - k.at) / k.dur);
        const w = k.width ?? 10;
        return (
          <g key={i} style={{ mixBlendMode: "multiply" }}>
            <path d={k.d} fill="none" stroke={k.color ?? RED} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 2`} opacity={0.9} />
            <path d={k.d} fill="none" stroke="rgba(90,0,10,0.35)" strokeWidth={w * 0.35} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 2`} transform="translate(0.8 0.6)" />
          </g>
        );
      })}
    </svg>
    {inks.map((k, i) => {
      if (k.kind !== "write" || f < k.at) return null;
      const p = clamp((f - k.at) / k.dur);
      const size = k.size ?? 84;
      return (
        <div key={`w${i}`} style={{ position: "absolute", left: k.x - 6, top: k.y - size * 1.05, height: size * 1.4, fontFamily: HAND, fontStyle: "italic", fontWeight: 700, fontSize: size, lineHeight: `${size * 1.3}px`, color: k.color ?? RED, whiteSpace: "nowrap", clipPath: `inset(-20% ${(1 - p) * 100}% -20% -4%)`, transform: "rotate(-1.5deg)", transformOrigin: "0 100%", mixBlendMode: "multiply", textShadow: "0.5px 0.5px 0 rgba(90,0,10,0.3)" }}>
          {k.text}
        </div>
      );
    })}
  </>
);

export const Pen: React.FC<{ x: number; y: number; lift: number; show?: number; angle?: number; length?: number }> = ({ x, y, lift, show = 1, angle = 52, length = 640 }) => {
  if (show <= 0) return null;
  const up = lift * 26;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, opacity: show, zIndex: 20, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${8 + up * 1.4}px, ${12 + up * 1.8}px) rotate(${angle}deg)`, filter: `blur(${6 + lift * 8}px)`, opacity: 0.4 - lift * 0.15 }}>
        <div style={{ width: length, height: 46, marginTop: -23, borderRadius: "6px 23px 23px 6px", background: "#000" }} />
      </div>
      <svg width={length + 40} height={80} viewBox={`0 0 ${length + 40} 80`} style={{ position: "absolute", left: 0, top: -40, transformOrigin: "0 40px", transform: `translate(${-up * 0.3}px, ${-up}px) rotate(${angle}deg) scale(${1 + lift * 0.04})`, overflow: "visible" }}>
        <defs>
          <linearGradient id="pen-body" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#F2565C" />
            <stop offset="0.35" stopColor="#D2262E" />
            <stop offset="0.8" stopColor="#8E1218" />
            <stop offset="1" stopColor="#6C0C12" />
          </linearGradient>
          <linearGradient id="pen-steel" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#F1F3F6" />
            <stop offset="0.5" stopColor="#A4AAB3" />
            <stop offset="1" stopColor="#5B616A" />
          </linearGradient>
        </defs>
        <path d="M0 40 L22 33 L22 47 Z" fill="#222" />
        <path d="M20 33 L74 22 L74 58 L20 47 Z" fill="url(#pen-steel)" />
        <rect x={72} y={18} width={110} height={44} rx={6} fill="#2A2A2E" />
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={80 + i * 11} y={18} width={4} height={44} fill="rgba(255,255,255,0.12)" />
        ))}
        <rect x={180} y={17} width={length - 180} height={46} rx={20} fill="url(#pen-body)" />
        <rect x={length - 200} y={14} width={200} height={52} rx={22} fill="url(#pen-body)" />
        <rect x={length - 190} y={8} width={170} height={12} rx={6} fill="url(#pen-steel)" />
        <rect x={190} y={24} width={length - 230} height={7} rx={3.5} fill="rgba(255,255,255,0.35)" />
      </svg>
    </div>
  );
};

const wob = (seed: string, i: number, a: number) => (random(`${seed}-${i}`) - 0.5) * 2 * a;

export const loopPath = (cx: number, cy: number, rx: number, ry: number, seed = "loop", turns = 1.12) => {
  const n = 40;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI * 0.75 + (i / n) * Math.PI * 2 * turns;
    const k = 1 + wob(seed, i % 7, 0.035) + (i / n) * 0.05;
    pts.push(`${(cx + Math.cos(a) * rx * k).toFixed(1)} ${(cy + Math.sin(a) * ry * k).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")}`;
};

export const strikePath = (x1: number, y: number, x2: number, seed = "strike", tilt = -6) => {
  const n = 8;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    pts.push(`${(x1 + (x2 - x1) * k).toFixed(1)} ${(y + tilt * (k - 0.5) * 2 + wob(seed, i, 3)).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")}`;
};

export const underlinePath = (x1: number, y: number, x2: number, seed = "under") => {
  const mid = (x1 + x2) / 2;
  return `M ${x1} ${y + wob(seed, 1, 4)} Q ${mid} ${y + 14 + wob(seed, 2, 4)} ${x2} ${y - 6 + wob(seed, 3, 4)}`;
};

export const arrowPath = (from: Pt, to: Pt, bend = 80) => {
  const mx = (from[0] + to[0]) / 2 + bend;
  const my = (from[1] + to[1]) / 2;
  const ang = Math.atan2(to[1] - my, to[0] - mx);
  const h1: Pt = [to[0] - Math.cos(ang - 0.5) * 46, to[1] - Math.sin(ang - 0.5) * 46];
  const h2: Pt = [to[0] - Math.cos(ang + 0.5) * 46, to[1] - Math.sin(ang + 0.5) * 46];
  return `M ${from[0]} ${from[1]} Q ${mx} ${my} ${to[0]} ${to[1]} M ${h1[0].toFixed(1)} ${h1[1].toFixed(1)} L ${to[0]} ${to[1]} L ${h2[0].toFixed(1)} ${h2[1].toFixed(1)}`;
};

export const checkPath = (x: number, y: number, s = 60) => `M ${x} ${y} L ${x + s * 0.38} ${y + s * 0.42} L ${x + s} ${y - s * 0.55}`;

export const Stamp: React.FC<{ f: number; at: number; x: number; y: number; text: string; color?: string; rot?: number; size?: number }> = ({ f, at, x, y, text, color = STAMP_GREEN, rot = -8, size = 100 }) => {
  if (f < at) return null;
  const p = expoOut(lin(f, at, at + 6));
  const id = `pen-stamp-${at}`;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${1.9 - 0.9 * p})`, opacity: clamp((f - at) / 3) * 0.92, zIndex: 6, mixBlendMode: "multiply" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={9} />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 1.8" />
          <feComposite in="SourceGraphic" operator="in" />
        </filter>
      </svg>
      <div style={{ filter: `url(#${id})`, border: `${size * 0.1}px double ${color}`, borderRadius: size * 0.16, padding: `${size * 0.08}px ${size * 0.3}px`, fontFamily: TYPE, fontWeight: 800, fontSize: size, letterSpacing: "0.08em", color, whiteSpace: "nowrap", lineHeight: 1.15 }}>{text}</div>
    </div>
  );
};

export const foldProgress = (f: number, foldAt: number) => ({ bottom: inOut(lin(f, foldAt, foldAt + 12)), top: inOut(lin(f, foldAt + 10, foldAt + 22)) });
export const FOLD_LEN = 22;

export const FoldPage: React.FC<{ f: number; foldAt: number; w: number; h: number; children: React.ReactNode }> = ({ f, foldAt, w, h, children }) => {
  const third = h / 3;
  const { bottom, top } = foldProgress(f, foldAt);
  const panel = (k: number, rot: number, origin: string, z: number) => (
    <div key={k} style={{ position: "absolute", left: 0, top: k * third, width: w, height: third, transformOrigin: origin, transform: `rotateX(${rot}deg)`, transformStyle: "preserve-3d", zIndex: z }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", backfaceVisibility: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: -k * third, width: w, height: h }}>
          <Paper w={w} h={h} />
          {children}
        </div>
        <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${Math.abs(Math.sin((rot * Math.PI) / 180)) * 0.25})` }} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: "rotateX(180deg)", backfaceVisibility: "hidden", overflow: "hidden" }}>
        <Paper w={w} h={third} back seed={k + 5} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(${k === 0 ? 0 : 180}deg, rgba(0,0,0,0.12), rgba(0,0,0,0))` }} />
      </div>
    </div>
  );
  if (f < foldAt) {
    return (
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h }}>
        <Paper w={w} h={h} />
        {children}
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, perspective: 2400, transformStyle: "preserve-3d" }}>
      {panel(1, 0, "50% 50%", 1)}
      {panel(2, 179.5 * bottom, "50% 0%", 2)}
      {panel(0, -179 * top, "50% 100%", 3)}
    </div>
  );
};

export const Envelope: React.FC<{ f: number; at: number; w: number; h: number; sealAt?: number }> = ({ f, at, w, h, sealAt }) => {
  if (f < at) return null;
  const p = expoOut(lin(f, at, at + 8));
  const flap = inOut(lin(f, at + 6, at + 16));
  const seal = sealAt === undefined ? 0 : backOut(lin(f, sealAt, sealAt + 10));
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, opacity: clamp((f - at) / 3), transform: `scale(${1.06 - 0.06 * p})`, perspective: 1800 }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #F3EBD6, #E2D6B8)", borderRadius: 10, boxShadow: "0 24px 40px rgba(0,0,0,0.45)" }} />
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0 }}>
        <path d={`M0 ${h} L${w / 2} ${h * 0.45} L${w} ${h}`} fill="#E8DEC4" stroke="rgba(120,96,60,0.35)" strokeWidth={3} />
        <path d={`M0 0 L${w * 0.42} ${h * 0.55} M${w} 0 L${w * 0.58} ${h * 0.55}`} stroke="rgba(120,96,60,0.25)" strokeWidth={3} />
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h * 0.62, transformOrigin: "50% 0%", transform: `rotateX(${180 - 180 * flap}deg)`, transformStyle: "preserve-3d" }}>
        <svg width={w} height={h * 0.62} viewBox={`0 0 ${w} ${h * 0.62}`} style={{ position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(0 6px 6px rgba(0,0,0,0.18))" }}>
          <path d={`M0 0 L${w / 2} ${h * 0.62} L${w} 0 Z`} fill="#EFE6CF" stroke="rgba(120,96,60,0.35)" strokeWidth={3} />
        </svg>
      </div>
      {seal > 0 ? (
        <div style={{ position: "absolute", left: w / 2 - 70, top: h * 0.62 - 70, width: 140, height: 140, borderRadius: "50%", background: "radial-gradient(circle at 38% 32%, #5A9BE6, #2870BC 60%, #1A4F8A)", boxShadow: "0 8px 16px rgba(0,0,0,0.35)", transform: `scale(${seal})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Img src={staticFile("logos/mailinfra-icon-white.svg")} style={{ width: 80, height: 80 }} />
        </div>
      ) : null}
    </div>
  );
};

export const MiniEnvelope: React.FC<{ w: number; h: number; tint?: string }> = ({ w, h, tint = "#EDE3CB" }) => (
  <div style={{ position: "relative", width: w, height: h, background: `linear-gradient(180deg, ${tint}, #DCCFB0)`, borderRadius: 10, boxShadow: "0 12px 20px rgba(0,0,0,0.35)" }}>
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0 }}>
      <path d={`M0 0 L${w / 2} ${h * 0.62} L${w} 0`} fill="none" stroke="rgba(120,96,60,0.4)" strokeWidth={4} />
      <path d={`M0 ${h} L${w * 0.42} ${h * 0.5} M${w} ${h} L${w * 0.58} ${h * 0.5}`} stroke="rgba(120,96,60,0.25)" strokeWidth={3} />
    </svg>
    <svg width={90} height={90} viewBox="0 0 40 40" style={{ position: "absolute", left: w / 2 - 45, top: h * 0.62 - 45 }}>
      <circle cx={20} cy={20} r={18} fill="#2E9E6A" />
      <path d="M11 21 L17 27 L29 13" fill="none" stroke="#fff" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);

export const InboxTray: React.FC<{ f: number; at: number; x?: number; y?: number; w?: number; h?: number; label?: string; glowAt?: number; children?: React.ReactNode }> = ({ f, at, x = 540, y = 1060, w = 1000, h = 1260, label = "INBOX", glowAt, children }) => {
  if (f < at) return null;
  const p = expoOut(lin(f, at, at + 18));
  const dy = (1 - p) * 1500;
  const glow = glowAt === undefined ? 0 : expoOut(lin(f, glowAt, glowAt + 12));
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2 + dy, width: w, height: h }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: "linear-gradient(160deg, #5A5F69, #2C2F36)", boxShadow: `0 40px 60px rgba(0,0,0,0.55)${glow > 0 ? `, 0 0 ${80 * glow}px rgba(48,200,152,${0.6 * glow})` : ""}` }} />
      <div style={{ position: "absolute", inset: 26, borderRadius: 18, background: "linear-gradient(180deg, #1F2228, #2A2D34)", boxShadow: "inset 0 18px 30px rgba(0,0,0,0.6)", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 40, top: 70, transform: "rotate(-4deg)" }}>
          <MiniEnvelope w={880} h={460} tint="#E6DCC2" />
        </div>
        <div style={{ position: "absolute", left: 50, top: 640, transform: "rotate(3deg)" }}>
          <MiniEnvelope w={860} h={450} />
        </div>
        {children}
      </div>
      <div style={{ position: "absolute", left: "50%", bottom: -46, transform: "translateX(-50%)", background: "#F7F2E4", padding: "8px 54px", borderRadius: 12, boxShadow: "0 10px 20px rgba(0,0,0,0.4), inset 0 -3px 0 rgba(0,0,0,0.1)", fontFamily: SANS, fontWeight: 800, fontSize: 92, letterSpacing: "0.14em", color: glow > 0.4 ? STAMP_GREEN : TYPE_INK, border: `6px solid ${glow > 0.4 ? STAMP_GREEN : "#B9B2A0"}` }}>{label}</div>
    </div>
  );
};

export const kick = (f: number, ats: number[], amount = 8) => {
  const at = [...ats].reverse().find((a) => f >= a);
  if (at === undefined || f >= at + 10) return "none";
  const k = 1 - (f - at) / 10;
  return `translate(${(random(`pk${f}x`) - 0.5) * 2 * amount * k}px, ${(random(`pk${f}y`) - 0.5) * 2 * amount * k}px) scale(${1 + 0.02 * k})`;
};
