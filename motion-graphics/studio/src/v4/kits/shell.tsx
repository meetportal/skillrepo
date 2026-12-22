import React from "react";
import { AbsoluteFill, random } from "remotion";
import { SANS } from "../../lib/brand";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";

export const FELT = "#1E6A45";
export const FELT_DARK = "#0C3622";
export const WOOD = "#6B3A1E";
export const BRASS = "linear-gradient(180deg, #FBE7A6 0%, #D9A93F 40%, #9C6B17 70%, #E7C56A 100%)";
export const ENGRAVE = "#3A2608";
export const BURN = "#E8343F";
export const GOOD = "#33D39A";
export const PAINT = "rgba(246,240,220,0.9)";

type Shot = { at: number; x: number; y: number; s: number; r?: number };

export const tableCam = (f: number, shots: Shot[], len = 24, drift = 0.0001) => {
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
  const s = (prev.s + (cur.s - prev.s) * p) * (1 + f * drift);
  const r = (prev.r ?? 0) + ((cur.r ?? 0) - (prev.r ?? 0)) * p;
  return `translate(540px, 960px) rotate(${r}deg) scale(${s}) translate(${-x}px, ${-y}px)`;
};

export const Shake: React.FC<{ f: number; hits: number[]; amount?: number; len?: number; children: React.ReactNode }> = ({ f, hits, amount = 10, len = 10, children }) => {
  const at = [...hits].reverse().find((h) => f >= h);
  const k = at !== undefined && f < at + len ? (1 - (f - at) / len) * amount : 0;
  const dx = k ? (random(`sh-x${f}`) - 0.5) * 2 * k : 0;
  const dy = k ? (random(`sh-y${f}`) - 0.5) * 2 * k : 0;
  return <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px)` }}>{children}</AbsoluteFill>;
};

export const Table: React.FC<{ lampY?: number }> = ({ lampY = 900 }) => (
  <div style={{ position: "absolute", left: -600, top: -600, width: 2280, height: 3200 }}>
    <div style={{ position: "absolute", inset: 0, background: "#0D0806" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 600 + 230, bottom: 0, background: FELT }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.55, mixBlendMode: "multiply" }}>
        <filter id="felt-nap">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed={5} />
          <feColorMatrix values="0 0 0 0 0.05  0 0 0 0 0.25  0 0 0 0 0.14  0 0 0 0.9 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#felt-nap)" />
      </svg>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 34% 30% at 50% ${((lampY + 600 - 830) / 2370) * 100}%, rgba(255,214,140,0.38) 0%, rgba(255,214,140,0.08) 55%, rgba(0,0,0,0.55) 100%)` }} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 600 + 200, height: 70, background: `linear-gradient(180deg, #A5643A 0%, ${WOOD} 45%, #2E160A 100%)`, boxShadow: "0 18px 30px rgba(0,0,0,0.6)" }}>
      <div style={{ position: "absolute", inset: 0, opacity: 0.3, backgroundImage: "repeating-linear-gradient(90deg, rgba(0,0,0,0.4) 0 3px, transparent 3px 40px, rgba(255,255,255,0.15) 40px 42px, transparent 42px 77px)" }} />
    </div>
  </div>
);

export const LampShade: React.FC<{ f: number; x?: number; y?: number }> = ({ f, x = 540, y = 150 }) => {
  const sway = Math.sin(f * 0.025) * 1.4;
  return (
    <div style={{ position: "absolute", left: x - 260, top: y - 300, width: 520, height: 420, transformOrigin: "260px 0px", transform: `rotate(${sway}deg)` }}>
      <div style={{ position: "absolute", left: -380, top: 380, width: 1280, height: 1500, clipPath: "polygon(37% 0, 63% 0, 100% 100%, 0 100%)", background: "linear-gradient(180deg, rgba(255,222,160,0.22) 0%, rgba(255,222,160,0.07) 55%, rgba(255,222,160,0) 100%)", mixBlendMode: "screen" }} />
      {Array.from({ length: 16 }).map((_, i) => {
        const dy = (f * (0.6 + random(`dust-v${i}`) * 0.8) + random(`dust-y${i}`) * 900) % 900;
        return <div key={i} style={{ position: "absolute", left: 260 + (random(`dust-x${i}`) - 0.5) * 2 * (80 + dy * 0.45) + Math.sin(f * 0.03 + i) * 12, top: 400 + dy, width: 5, height: 5, borderRadius: 3, background: "rgba(255,236,190,0.7)", opacity: 0.6 * (1 - dy / 900) }} />;
      })}
      <div style={{ position: "absolute", left: 255, top: 0, width: 10, height: 210, background: "#1A1410" }} />
      <div style={{ position: "absolute", left: 40, top: 200, width: 440, height: 170, clipPath: "polygon(30% 0, 70% 0, 100% 100%, 0 100%)", background: "linear-gradient(90deg, #0B2A1C 0%, #2E7A55 35%, #154A32 70%, #08201A 100%)" }} />
      <div style={{ position: "absolute", left: 40, top: 350, width: 440, height: 36, borderRadius: "50%", background: "radial-gradient(ellipse at 50% 30%, #FFF6D8 0%, #FFD58A 40%, #B9852F 100%)", boxShadow: "0 30px 90px 30px rgba(255,210,130,0.45)" }} />
    </div>
  );
};

export type BallKind = "gold" | "burnt" | "green" | "cold" | "warm";

const BALL: Record<BallKind, { a: string; b: string; c: string; glow: string }> = {
  gold: { a: "#FFF4C8", b: "#F2B935", c: "#7A4A08", glow: "rgba(255,200,80,0.55)" },
  burnt: { a: "#4A3A34", b: "#1A110D", c: "#000000", glow: "rgba(255,90,30,0.35)" },
  green: { a: "#E2FFF1", b: "#33D39A", c: "#0B5A3A", glow: "rgba(51,211,154,0.6)" },
  cold: { a: "#FFFFFF", b: "#C8D2DC", c: "#5E6A78", glow: "rgba(200,220,255,0.2)" },
  warm: { a: "#FFF0D8", b: "#F09C48", c: "#7A3A08", glow: "rgba(240,156,72,0.6)" },
};

export const ballKind = (f: number, states: { at: number; kind: BallKind }[]) => {
  let cur: { at: number; kind: BallKind } = states[0] ?? { at: 0, kind: "gold" };
  let prev = cur;
  for (const s of states) {
    if (f >= s.at) {
      prev = cur;
      cur = s;
    }
  }
  return { from: prev.kind, to: cur.kind, p: lin(f, cur.at, cur.at + 10) };
};

const BallLayer: React.FC<{ kind: BallKind; d: number; opacity: number; f: number }> = ({ kind, d, opacity, f }) => {
  const c = BALL[kind];
  return (
    <div style={{ position: "absolute", inset: 0, opacity }}>
      <div style={{ position: "absolute", inset: -d * 0.35, borderRadius: "50%", background: `radial-gradient(circle, ${c.glow} 0%, transparent 65%)` }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, ${c.a} 0%, ${c.b} 38%, ${c.c} 100%)`, boxShadow: "inset -8px -10px 20px rgba(0,0,0,0.35)" }} />
      {kind === "burnt" ? (
        <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 0 }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${20 + i * 11} ${30 + (i % 3) * 14} l${6 + (i % 2) * 5} ${10} l-4 ${9} l${7} ${8}`} fill="none" stroke="#FF6A1F" strokeWidth={2.6} strokeLinecap="round" opacity={0.55 + 0.45 * Math.sin(f * 0.3 + i)} />
          ))}
        </svg>
      ) : null}
      {kind === "green" ? (
        <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 0 }}>
          <path d="M30 52 L44 66 L72 36" fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
      {kind === "gold" ? (
        <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 0 }}>
          <path d="M50 24 L57 42 L76 43 L61 55 L66 74 L50 63 L34 74 L39 55 L24 43 L43 42 Z" fill="#FFF7D6" opacity={0.85} />
        </svg>
      ) : null}
      <div style={{ position: "absolute", left: "22%", top: "14%", width: "28%", height: "18%", borderRadius: "50%", background: "rgba(255,255,255,0.7)", filter: "blur(3px)" }} />
    </div>
  );
};

export const Ball: React.FC<{ f: number; x: number; y: number; d?: number; states: { at: number; kind: BallKind }[]; hop?: number }> = ({ f, x, y, d = 170, states, hop = 0 }) => {
  const k = ballKind(f, states);
  return (
    <div style={{ position: "absolute", left: x - d / 2, top: y - d - hop, width: d, height: d }}>
      <div style={{ position: "absolute", left: d * 0.05, top: d * 0.82 + hop, width: d * 0.9, height: d * 0.26, borderRadius: "50%", background: "rgba(0,0,0,0.5)", filter: "blur(8px)", transform: `scale(${1 - Math.min(0.4, hop / 300)})` }} />
      {k.p < 1 ? <BallLayer kind={k.from} d={d} opacity={1} f={f} /> : null}
      <BallLayer kind={k.to} d={d} opacity={k.p} f={f} />
    </div>
  );
};

export const Smoke: React.FC<{ f: number; at: number; x: number; y: number; scale?: number; count?: number }> = ({ f, at, x, y, scale = 1, count = 9 }) => {
  if (f < at) return null;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const period = 46;
        const life = ((f - at + i * (period / count)) % period) / period;
        const born = f - at >= i * (period / count) || f - at > period;
        if (!born) return null;
        const r = (40 + life * 120) * scale;
        const dx = Math.sin(life * 4 + i) * 40 * scale + (random(`sm${i}`) - 0.5) * 30;
        return <div key={i} style={{ position: "absolute", left: x + dx - r, top: y - life * 380 * scale - r, width: r * 2, height: r * 2, borderRadius: "50%", background: "radial-gradient(circle, rgba(150,146,140,0.7) 0%, rgba(150,146,140,0) 70%)", opacity: (1 - life) * clamp((f - at) / 8) }} />;
      })}
    </>
  );
};

export const Flash: React.FC<{ f: number; at: number; x: number; y: number; color?: string; size?: number }> = ({ f, at, x, y, color = "rgba(255,150,60,0.9)", size = 520 }) => {
  if (f < at || f > at + 16) return null;
  const p = lin(f, at, at + 16);
  return <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: "50%", background: `radial-gradient(circle, ${color} 0%, transparent 60%)`, opacity: 1 - p, transform: `scale(${0.6 + p * 0.8})` }} />;
};

export const Cup: React.FC<{ f: number; x: number; y: number; w?: number; lift?: number; tilt?: number; label?: string; labelAt?: number; band?: string; opacity?: number; smear?: number }> = ({ f, x, y, w = 300, lift = 0, tilt = 0, label, labelAt = -99, band = "#C8202C", opacity = 1, smear = 0 }) => {
  const h = w * 1.15;
  const lp = backOut(lin(f, labelAt, labelAt + 10));
  const body = (
    <svg width={w} height={h} viewBox="0 0 100 115" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id="cup-side" x1="0" x2="1">
          <stop offset="0" stopColor="#B9AE98" />
          <stop offset="0.28" stopColor="#FFFDF6" />
          <stop offset="0.55" stopColor="#F1EADB" />
          <stop offset="1" stopColor="#8E836E" />
        </linearGradient>
        <linearGradient id={`cup-band-${band.slice(1)}`} x1="0" x2="1">
          <stop offset="0" stopColor="#6A0E14" />
          <stop offset="0.3" stopColor={band} />
          <stop offset="0.6" stopColor={band} />
          <stop offset="1" stopColor="#4A080C" />
        </linearGradient>
      </defs>
      <path d="M16 2 L84 2 L98 106 L2 106 Z" fill="url(#cup-side)" />
      <path d="M10.5 62 L89.5 62 L93.6 92 L6.4 92 Z" fill={`url(#cup-band-${band.slice(1)})`} />
      <path d="M13 24 L87 24 L88 30 L12 30 Z" fill={`url(#cup-band-${band.slice(1)})`} opacity={0.85} />
      <ellipse cx={50} cy={2.5} rx={34} ry={3} fill="#D9D0BC" />
      <rect x={0} y={104} width={100} height={9} rx={4.5} fill="url(#cup-side)" stroke="rgba(0,0,0,0.15)" strokeWidth={0.6} />
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M${18 + i * 8} 3 L${6 + i * 11} 104`} stroke="rgba(0,0,0,0.05)" strokeWidth={1.2} />
      ))}
    </svg>
  );
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h, opacity }}>
      <div style={{ position: "absolute", left: -w * 0.02, top: h * 0.86, width: w * 1.04, height: w * 0.26, borderRadius: "50%", background: "rgba(0,0,0,0.55)", filter: `blur(${10 + lift * 0.08}px)`, opacity: Math.max(0.15, 1 - lift / 400) }} />
      <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 100%", transform: `translateY(${-lift}px) rotate(${tilt}deg)` }}>
        {smear > 0.5
          ? [1, 2].map((k) => (
              <div key={k} style={{ position: "absolute", inset: 0, transform: `translateX(${-smear * k * 0.5}px)`, opacity: 0.25 / k }}>
                {body}
              </div>
            ))
          : null}
        {body}
        {label && f >= labelAt ? (
          <div style={{ position: "absolute", left: -w * 0.06, right: -w * 0.06, top: h * 0.2, display: "flex", justifyContent: "center", transform: `rotate(-4deg) scale(${0.6 + 0.4 * lp})`, opacity: clamp(lp * 2) }}>
            <div style={{ background: "#FFFFFF", border: "4px solid #1B1B1B", borderRadius: 10, padding: "6px 16px", fontFamily: SANS, fontWeight: 800, fontSize: 56, lineHeight: 1.02, color: "#1B1B1B", textAlign: "center", whiteSpace: "pre", boxShadow: "0 8px 14px rgba(0,0,0,0.3)" }}>{label}</div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export type Swap = { a: number; b: number; at: number; dur?: number };

export const slotOf = (f: number, item: number, swaps: Swap[]) => {
  let slot = item;
  for (const s of swaps) {
    const dur = s.dur ?? 10;
    if (f < s.at) break;
    const other = slot === s.a ? s.b : slot === s.b ? s.a : -1;
    if (other < 0) continue;
    if (f < s.at + dur) {
      const p = inOut(lin(f, s.at, s.at + dur));
      return { from: slot, to: other, p, front: slot === s.a };
    }
    slot = other;
  }
  return { from: slot, to: slot, p: 1, front: true };
};

export const itemPos = (f: number, item: number, swaps: Swap[], slots: [number, number][], arc = 90) => {
  const s = slotOf(f, item, swaps);
  const a = slots[s.from] ?? [540, 1000];
  const b = slots[s.to] ?? a;
  const x = a[0] + (b[0] - a[0]) * s.p;
  const bow = s.from === s.to ? 0 : Math.sin(Math.PI * s.p) * arc * (s.front ? 1 : -1);
  const y = a[1] + (b[1] - a[1]) * s.p + bow;
  const prevS = slotOf(f - 1, item, swaps);
  const pa = slots[prevS.from] ?? a;
  const pb = slots[prevS.to] ?? pa;
  const px = pa[0] + (pb[0] - pa[0]) * prevS.p;
  return { x, y, depth: bow, speed: x - px };
};

export const liftOf = (f: number, lifts: { at: number; up?: number; down?: number; h?: number }[]) => {
  let v = 0;
  for (const l of lifts) {
    if (f < l.at) continue;
    const h = l.h ?? 260;
    const up = expoOut(lin(f, l.at, l.at + 12));
    const down = l.down === undefined ? 0 : inOut(lin(f, l.down, l.down + 12));
    v = h * up * (1 - down);
  }
  return v;
};

export const Stamp: React.FC<{ f: number; at: number; x: number; y: number; text: string; color?: string; rot?: number; size?: number; outAt?: number }> = ({ f, at, x, y, text, color = BURN, rot = -10, size = 120, outAt }) => {
  if (f < at || (outAt !== undefined && f >= outAt + 10)) return null;
  const p = expoOut(lin(f, at, at + 6));
  const out = outAt === undefined ? 0 : lin(f, outAt, outAt + 10);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${1.9 - 0.9 * p})`, opacity: clamp((f - at) / 3) * (1 - out), zIndex: 6 }}>
      <div style={{ border: `${size * 0.09}px solid ${color}`, borderRadius: size * 0.14, padding: `${size * 0.06}px ${size * 0.3}px`, fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: "0.04em", color, whiteSpace: "nowrap", background: "rgba(255,255,255,0.08)", textShadow: "0 4px 10px rgba(0,0,0,0.35)", boxShadow: "0 10px 24px rgba(0,0,0,0.35)" }}>{text}</div>
    </div>
  );
};

export const PaintBox: React.FC<{ f: number; at: number; x: number; y: number; w: number; h: number; color?: string; dur?: number }> = ({ f, at, x, y, w, h, color = PAINT, dur = 14 }) => {
  if (f < at) return null;
  const p = inOut(lin(f, at, at + dur));
  return (
    <svg style={{ position: "absolute", left: x - w / 2, top: y - h / 2, overflow: "visible" }} width={w} height={h}>
      <rect x={0} y={0} width={w} height={h} rx={28} fill="rgba(255,255,255,0.04)" stroke={color} strokeWidth={9} strokeDasharray={`${p} 1`} pathLength={1} strokeLinecap="round" />
    </svg>
  );
};

export const FlyEnvelope: React.FC<{ f: number; at: number; x: number; y: number; dx?: number; dur?: number; rise?: number }> = ({ f, at, x, y, dx = 0, dur = 26, rise = 700 }) => {
  const p = lin(f, at, at + dur);
  if (p <= 0 || p >= 1) return null;
  const e = inOut(p);
  const w = 110 * (1 - 0.5 * e);
  return (
    <svg width={w} height={w * 0.68} viewBox="0 0 100 68" style={{ position: "absolute", left: x + dx * e - w / 2, top: y - rise * e - w * 0.34, opacity: clamp((1 - p) * 4) * clamp(p * 6), filter: "drop-shadow(0 8px 10px rgba(0,0,0,0.4))", transform: `rotate(${dx * 0.03 * e}deg)` }}>
      <rect x={2} y={2} width={96} height={64} rx={7} fill="#F4F0E8" />
      <path d="M4 6 L50 40 L96 6" fill="none" stroke="#33D39A" strokeWidth={6} strokeLinejoin="round" />
    </svg>
  );
};

export const Plaque: React.FC<{ f: number; items: { at: number; text: string; color?: string }[]; outAt?: number; y?: number }> = ({ f, items, outAt, y = 1490 }) => {
  const live = [...items].reverse().find((i) => f >= i.at);
  if (!live || (outAt !== undefined && f >= outAt)) return null;
  const p = expoOut(lin(f, live.at, live.at + 10));
  const size = Math.min(72, Math.floor(820 / (live.text.length * 0.66)));
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: y, height: 140, borderRadius: 22, background: BRASS, boxShadow: "0 18px 36px rgba(0,0,0,0.55), inset 0 2px 0 rgba(255,255,255,0.6), inset 0 -3px 0 rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {[24, 876].map((sx) => (
        <div key={sx} style={{ position: "absolute", left: sx, top: 58, width: 24, height: 24, borderRadius: 12, background: "radial-gradient(circle at 35% 35%, #FFF2C2, #8A5C10)" }} />
      ))}
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: Math.max(56, size), letterSpacing: "0.03em", color: live.color ?? ENGRAVE, textShadow: "0 2px 0 rgba(255,240,200,0.6), 0 -1px 0 rgba(0,0,0,0.3)", transform: `rotateX(${(1 - p) * 90}deg)`, whiteSpace: "nowrap" }}>{live.text}</div>
    </div>
  );
};

export const Vignette: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 65% at 50% 48%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 100%)", pointerEvents: "none" }} />;

export const WarmRing: React.FC<{ f: number; at: number; x: number; y: number; d: number; color?: string }> = ({ f, at, x, y, d, color = "#F09C48" }) => {
  if (f < at || f > at + 24) return null;
  const p = lin(f, at, at + 24);
  const r = d * (0.55 + p * 0.5);
  return <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", border: `${10 * (1 - p) + 2}px solid ${color}`, boxShadow: `0 0 30px ${color}`, opacity: 1 - p }} />;
};

export const PaintText: React.FC<{ f: number; at: number; x: number; y: number; text: string; size?: number; color?: string }> = ({ f, at, x, y, text, size = 140, color = PAINT }) => {
  if (f < at) return null;
  const p = inOut(lin(f, at, at + 18));
  return (
    <div style={{ position: "absolute", left: x - 500, top: y - size * 0.7, width: 1000, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: "0.12em", color: "transparent", WebkitTextStroke: `6px ${color}`, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`, opacity: 0.92 }}>
      <span style={{ color: `rgba(246,240,220,${0.25 * p})` }}>{text}</span>
    </div>
  );
};
