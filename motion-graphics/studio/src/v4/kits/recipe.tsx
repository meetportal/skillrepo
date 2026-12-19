import React from "react";
import { AbsoluteFill, random } from "remotion";
import { SANS, SERIF } from "../../lib/brand";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";

export const MARBLE = "#ECE8E2";
export const PAPER = "#FFFDF7";
export const INK = "#2B2420";
export const TOMATO = "#E0483A";
export const BASIL = "#2E9E6A";
export const SAFFRON = "#F2A93B";
export const IRON = "#2B2B2E";
export const CHAR = "#241A16";

export const Counter: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 40% 30%, #F6F3EE 0%, ${MARBLE} 60%, #DCD6CD 100%)` }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <filter id="marble-veins">
        <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.012" numOctaves="4" seed={21} />
        <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.43  0 0 0 0 0.42  -2.4 0 0 0 1.25" />
      </filter>
      <rect width="100%" height="100%" filter="url(#marble-veins)" opacity={0.35} />
    </svg>
  </AbsoluteFill>
);

export const drop = (f: number, at: number, len = 12) => {
  const p = expoOut(lin(f, at, at + len));
  const bounce = f > at + len * 0.6 ? Math.sin(clamp((f - at - len * 0.6) / 8) * Math.PI) * 0.04 * (1 - clamp((f - at - len) / 10)) : 0;
  return { show: f >= at, p, scale: 1.6 - 0.6 * p - bounce, shadow: 40 * (1 - p), opacity: clamp((f - at) / 3) };
};

export const Envelope: React.FC<{ w?: number; burnt?: number; gold?: number }> = ({ w = 150, burnt = 0, gold = 0 }) => {
  const h = w * 0.66;
  const body = burnt > 0 ? `color-mix(in srgb, ${CHAR} ${burnt * 100}%, #FFFFFF)` : gold > 0 ? `color-mix(in srgb, ${SAFFRON} ${gold * 70}%, #FFFFFF)` : "#FFFFFF";
  const line = burnt > 0.5 ? "#000000" : gold > 0 ? "#C97D1E" : "#C9C2B8";
  return (
    <svg width={w} height={h} viewBox="0 0 150 99" style={{ overflow: "visible" }}>
      <rect x={2} y={2} width={146} height={95} rx={10} fill={body} stroke={line} strokeWidth={3} />
      <path d="M6 8 L75 58 L144 8" fill="none" stroke={line} strokeWidth={4} strokeLinejoin="round" />
    </svg>
  );
};

export const Dropped: React.FC<{ f: number; at: number; x: number; y: number; rot?: number; children: React.ReactNode }> = ({ f, at, x, y, rot = 0, children }) => {
  const d = drop(f, at);
  if (!d.show) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${d.scale})`, opacity: d.opacity, filter: `drop-shadow(${d.shadow * 0.4}px ${6 + d.shadow}px ${6 + d.shadow * 0.6}px rgba(0,0,0,${0.28 - d.shadow * 0.003}))` }}>
      {children}
    </div>
  );
};

export const Pan: React.FC<{ x: number; y: number; r: number; heat?: number; children?: React.ReactNode }> = ({ x, y, r, heat = 0, children }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2 }}>
    <div style={{ position: "absolute", left: r * 1.9, top: r - 34, width: r * 0.95, height: 68, borderRadius: 34, background: "linear-gradient(180deg, #3A3A3E, #1C1C1E)", boxShadow: "0 14px 20px rgba(0,0,0,0.35)" }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle at 40% 35%, #4A4A4F, #1D1D20 70%)", boxShadow: `0 24px 40px rgba(0,0,0,0.4), 0 0 ${60 * heat}px ${30 * heat}px rgba(255,90,40,${0.5 * heat})` }} />
    <div style={{ position: "absolute", inset: r * 0.1, borderRadius: "50%", background: `radial-gradient(circle at 50% 45%, ${heat > 0 ? `color-mix(in srgb, #5A2A12 ${heat * 60}%, ${IRON})` : IRON}, #151517 90%)`, boxShadow: "inset 0 10px 30px rgba(0,0,0,0.6)" }} />
    <div style={{ position: "absolute", inset: 0 }}>{children}</div>
  </div>
);

export const Bowl: React.FC<{ x: number; y: number; r: number; color?: string; children?: React.ReactNode; glow?: number }> = ({ x, y, r, color = "#FFFFFF", children, glow = 0 }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2 }}>
    <div style={{ position: "absolute", inset: -26, borderRadius: "50%", background: `radial-gradient(closest-side, rgba(255,140,50,${0.55 * glow}), transparent)` }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: color, boxShadow: "0 22px 34px rgba(0,0,0,0.22)" }} />
    <div style={{ position: "absolute", inset: r * 0.13, borderRadius: "50%", background: "radial-gradient(circle at 50% 38%, #FFFFFF, #E9E4DD 85%)", boxShadow: "inset 0 12px 24px rgba(0,0,0,0.14)" }} />
    <div style={{ position: "absolute", inset: 0 }}>{children}</div>
  </div>
);

export const Smoke: React.FC<{ f: number; from: number; to: number; x: number; y: number; spread?: number; color?: string }> = ({ f, from, to, x, y, spread = 200, color = "60,56,54" }) => {
  if (f < from) return null;
  const puffs = [];
  for (let i = 0; i < 40; i++) {
    const born = from + i * 3;
    if (born > to || f < born) continue;
    const age = f - born;
    const life = 46;
    if (age > life) continue;
    const u = age / life;
    const px = x + (random(`smx${i}`) - 0.5) * spread + (random(`smd${i}`) - 0.3) * 120 * u;
    const py = y + (random(`smy${i}`) - 0.5) * spread * 0.6 - 360 * u;
    const r = 50 + 150 * u;
    puffs.push(<div key={i} style={{ position: "absolute", left: px - r, top: py - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(closest-side, rgba(${color},${0.55 * (1 - u)}), rgba(${color},0))` }} />);
  }
  return <AbsoluteFill style={{ pointerEvents: "none" }}>{puffs}</AbsoluteFill>;
};

export const Flames: React.FC<{ f: number; x: number; y: number; r: number; on: number }> = ({ f, x, y, r, on }) => {
  if (on <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: on }}>
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2;
        const flick = 0.7 + 0.3 * Math.sin(f * 0.9 + i * 2.1) + (random(`fl${i}-${Math.floor(f / 2)}`) - 0.5) * 0.3;
        const len = 46 * flick;
        const bx = x + Math.cos(a) * r;
        const by = y + Math.sin(a) * r;
        const tx = x + Math.cos(a) * (r + len);
        const ty = y + Math.sin(a) * (r + len);
        const nx = -Math.sin(a) * 16;
        const ny = Math.cos(a) * 16;
        return (
          <g key={i}>
            <path d={`M${bx + nx} ${by + ny} Q${tx} ${ty} ${bx - nx} ${by - ny} Z`} fill="#FF6A2B" opacity={0.9} />
            <path d={`M${bx + nx * 0.5} ${by + ny * 0.5} Q${(bx + tx) / 2} ${(by + ty) / 2} ${bx - nx * 0.5} ${by - ny * 0.5} Z`} fill="#FFD24A" />
          </g>
        );
      })}
    </svg>
  );
};

export const Steam: React.FC<{ f: number; at: number; x: number; y: number; n?: number }> = ({ f, at, x, y, n = 3 }) => {
  if (f < at) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {Array.from({ length: n }, (_, i) => {
        const phase = ((f - at) / 40 + i / n) % 1;
        const ox = x + (i - (n - 1) / 2) * 70;
        const pts = Array.from({ length: 12 }, (_, k) => {
          const v = k / 11;
          return `${ox + Math.sin(v * 5 + f * 0.12 + i) * 22} ${y - v * 240 - phase * 80}`;
        });
        return <path key={i} d={`M${pts.join(" L")}`} fill="none" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" opacity={Math.sin(phase * Math.PI) * 0.75 * clamp((f - at) / 10)} style={{ filter: "blur(3px) drop-shadow(0 0 6px rgba(0,0,0,0.2))" }} />;
      })}
    </svg>
  );
};

export const Knob: React.FC<{ f: number; at: number; x: number; y: number; to?: number; label?: string }> = ({ f, at, x, y, to = -60, label }) => {
  const p = backOut(lin(f, at, at + 14));
  const show = clamp((f - at + 10) / 8);
  return (
    <div style={{ position: "absolute", left: x - 70, top: y - 70, width: 140, height: 140, opacity: show }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle at 40% 35%, #FFFFFF, #CFC8BE)", boxShadow: "0 14px 22px rgba(0,0,0,0.25)" }} />
      <div style={{ position: "absolute", left: 60, top: 10, width: 20, height: 120, borderRadius: 10, background: "#3A332E", transform: `rotate(${-120 + (to + 120) * p}deg)` }} />
      {label ? <div style={{ position: "absolute", left: 160, top: 40, fontFamily: SANS, fontWeight: 800, fontSize: 48, color: SAFFRON, whiteSpace: "nowrap" }}>{label}</div> : null}
    </div>
  );
};

export const LevelBar: React.FC<{ f: number; at: number; x: number; y: number; w: number; level?: number }> = ({ f, at, x, y, w, level = 0.62 }) => {
  const p = inOut(lin(f, at, at + 16));
  const show = clamp((f - at + 8) / 6);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, height: 26, borderRadius: 13, background: "rgba(43,36,32,0.12)", opacity: show }}>
      <div style={{ width: `${level * p * 100}%`, height: "100%", borderRadius: 13, background: BASIL }} />
      <div style={{ position: "absolute", left: `${level * 100}%`, top: -10, width: 6, height: 46, borderRadius: 3, background: INK }} />
    </div>
  );
};

export type Page = { at: number; eyebrow: string; color: string; title?: string; steps?: { text: string; at: number }[] };

export const RecipeCard: React.FC<{ f: number; pages: Page[]; outAt?: number }> = ({ f, pages, outAt }) => {
  const idx = pages.reduce((m, p, i) => (f >= p.at ? i : m), -1);
  const page = pages[idx];
  if (!page) return null;
  const enter = expoOut(lin(f, pages[0]?.at ?? 0, (pages[0]?.at ?? 0) + 16));
  const flip = idx > 0 ? expoOut(lin(f, page.at, page.at + 12)) : 1;
  const out = outAt === undefined ? 0 : inOut(lin(f, outAt, outAt + 12));
  return (
    <div style={{ position: "absolute", left: 80, top: 260, width: 920, height: 400, transform: `translateY(${(1 - enter) * -460 - out * 520}px) rotate(${-1.2 + out * -4}deg)` }}>
      <div style={{ position: "absolute", inset: 0, background: PAPER, borderRadius: 18, boxShadow: "0 24px 44px rgba(0,0,0,0.22)", backgroundImage: "repeating-linear-gradient(180deg, transparent 0 69px, rgba(224,72,58,0.12) 69px 71px)" }} />
      <div style={{ position: "absolute", left: 56, top: 40, right: 56, opacity: flip, transform: `translateX(${(1 - flip) * 60}px)` }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, letterSpacing: "0.14em", color: page.color }}>{page.eyebrow}</div>
        {page.title ? <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 84, lineHeight: 1.08, color: INK, marginTop: 14 }}>{page.title}</div> : null}
        {page.steps?.map((s) => {
          const c = backOut(lin(f, s.at, s.at + 10));
          return (
            <div key={s.text} style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 18, opacity: 0.35 + 0.65 * clamp((f - s.at + 4) / 6) }}>
              <div style={{ width: 58, height: 58, borderRadius: 14, border: `4px solid ${BASIL}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <svg viewBox="0 0 40 40" width={40} height={40} style={{ transform: `scale(${c})` }}>
                  <path d="M6 21 L16 31 L34 9" fill="none" stroke={BASIL} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 58, color: INK }}>{s.text}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const Tag: React.FC<{ f: number; at: number; x: number; y: number; text: string; color: string; rot?: number; size?: number }> = ({ f, at, x, y, text, color, rot = -6, size = 80 }) => {
  if (f < at) return null;
  const p = backOut(lin(f, at, at + 10));
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${p})`, background: color, color: "#FFFFFF", fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: "0.06em", padding: `${size * 0.12}px ${size * 0.4}px`, borderRadius: size * 0.22, boxShadow: "0 16px 26px rgba(0,0,0,0.3)", whiteSpace: "nowrap" }}>{text}</div>;
};
