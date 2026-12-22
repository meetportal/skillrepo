import React from "react";
import { AbsoluteFill, random } from "remotion";
import { SANS } from "../../lib/brand";
import { clamp, lin } from "../craft";

export const PAPER = "#F2EADB";
export const PAPER_DEEP = "#E6DBC6";
export const INK = "#17140F";
export const ORANGE = "#E88838";
export const FOCAL = 600;
export const READ = 600;
export const GAP = 1100;

const hex = (c: string) => {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
};
export const mix = (a: string, b: string, t: number) => {
  const x = hex(a);
  const y = hex(b);
  const k = clamp(t);
  return `rgb(${Math.round(x[0] + (y[0] - x[0]) * k)}, ${Math.round(x[1] + (y[1] - x[1]) * k)}, ${Math.round(x[2] + (y[2] - x[2]) * k)})`;
};

export type Stop = { at: number; z: number; rush?: number; creep?: number };

const hermite = (p0: number, p1: number, m0: number, m1: number, s: number) => {
  const s2 = s * s;
  const s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * p0 + (s3 - 2 * s2 + s) * m0 + (-2 * s3 + 3 * s2) * p1 + (s3 - s2) * m1;
};

export const dolly = (f: number, stops: Stop[], lead = 300) => {
  const first = stops[0];
  if (!first) return 0;
  const creepOf = (s: Stop) => (s.creep ?? 110) / 30;
  if (f < first.at) {
    const s = clamp(f / Math.max(1, first.at));
    return hermite(first.z - lead, first.z, lead * 0.4, creepOf(first) * first.at, s);
  }
  for (let i = 0; i < stops.length; i++) {
    const cur = stops[i]!;
    const next = stops[i + 1];
    if (!next || f < next.at) {
      if (!next) return cur.z + (cur.creep ?? 110) * (1 - Math.exp(-(f - cur.at) / 30));
      const rush = next.rush ?? 12;
      const r0 = next.at - rush;
      if (f < r0) return cur.z + creepOf(cur) * (f - cur.at);
      const p0 = cur.z + creepOf(cur) * (r0 - cur.at);
      return hermite(p0, next.z, creepOf(cur) * rush, creepOf(next) * rush, (f - r0) / rush);
    }
  }
  return first.z;
};

export const fitSize = (line: string, max = 300, width = 820) => Math.min(max, width / (Math.max(1, line.replace(/\*/g, "").length) * 0.74));

export const Phrase: React.FC<{ cam: number; z: number; lines: string[]; x?: number; y?: number; max?: number; width?: number; f: number; strike?: { word: string; at: number }; pop?: number; children?: React.ReactNode }> = ({ cam, z, lines, x = 0, y = 0, max = 300, width = 820, f, strike, pop = -999, children }) => {
  const d = z - cam;
  if (d < 40 || d > 5200) return null;
  const k = FOCAL / d;
  const fog = clamp((d - READ) / 1600);
  const fade = clamp((d - 70) / 160);
  const blur = d < 300 ? (300 - d) / 26 : fog * 3;
  const bump = 1 + 0.12 * Math.max(0, 1 - Math.abs(f - pop - 3) / 5);
  return (
    <div style={{ position: "absolute", left: 540 + x * k - 540, top: 960 + y * k - 960, width: 1080, height: 1920, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${k * bump})`, opacity: fade * (1 - fog * 0.8), filter: blur > 0.4 ? `blur(${blur}px)` : undefined, zIndex: Math.round(10000 - d) }}>
      {children}
      {lines.map((line, i) => {
        const size = fitSize(line, max, width);
        return (
          <div key={i} style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 0.92, letterSpacing: "-0.035em", whiteSpace: "nowrap", textAlign: "center" }}>
            {line.split(" ").map((w, j) => {
              const accent = w.startsWith("*");
              const clean = w.replace(/\*/g, "");
              const struck = strike && clean.startsWith(strike.word) ? clamp((f - strike.at) / 8) : 0;
              return (
                <span key={j} style={{ position: "relative", display: "inline-block", margin: "0 0.1em", color: mix(accent ? ORANGE : INK, PAPER, fog * 0.8) }}>
                  {clean}
                  {struck > 0 ? <span style={{ position: "absolute", left: "-4%", top: "47%", height: size * 0.13, width: `${108 * struck}%`, background: INK, borderRadius: size * 0.04, transform: "rotate(-3deg)" }} /> : null}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

export const Tunnel: React.FC<{ cam: number; f: number; text: string; spacing?: number; w?: number; h?: number; twist?: number; tint?: string }> = ({ cam, f, text, spacing = 420, w = 1500, h = 2600, twist = 0.004, tint = INK }) => {
  const first = Math.floor((cam + 80) / spacing) + 1;
  const strip = `${text} \u00B7 `.repeat(14);
  return (
    <>
      {Array.from({ length: 13 }, (_, i) => {
        const z = (first + i) * spacing;
        const d = z - cam;
        if (d < 60) return null;
        const k = FOCAL / d;
        const fog = clamp((d - 300) / 4600);
        const near = clamp((d - 60) / 260);
        const edge = (style: React.CSSProperties, rot = 0) => (
          <div style={{ position: "absolute", whiteSpace: "nowrap", fontFamily: SANS, fontWeight: 900, fontSize: 64, letterSpacing: "0.02em", color: tint, overflow: "hidden", ...style, transform: rot ? `rotate(${rot}deg)` : undefined, transformOrigin: "0 0" }}>{strip}</div>
        );
        return (
          <div key={first + i} style={{ position: "absolute", left: 540 - w / 2, top: 960 - h / 2, width: w, height: h, transform: `scale(${k}) rotate(${z * twist}deg)`, opacity: 0.16 * (1 - fog) * near, zIndex: Math.round(10000 - d) - 1 }}>
            <div style={{ position: "absolute", inset: 0, border: `6px solid ${tint}`, opacity: 0.5 }} />
            {edge({ left: 20, top: 16, width: w - 40, height: 80 })}
            {edge({ left: 20, bottom: 10, width: w - 40, height: 80 })}
            {edge({ left: 92, top: 110, width: h - 220, height: 80 }, 90)}
            {edge({ left: w - 12, top: 110, width: h - 220, height: 80 }, 90)}
          </div>
        );
      })}
    </>
  );
};

export const SpeedLines: React.FC<{ v: number; f: number; color?: string }> = ({ v, f, color = INK }) => {
  const a = clamp((v - 25) / 70);
  if (a <= 0.01) return null;
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, opacity: a * 0.5, zIndex: 20000 }}>
      {Array.from({ length: 46 }, (_, i) => {
        const ang = random(`sl${i}`) * Math.PI * 2;
        const r0 = 380 + random(`sr${i}-${Math.floor(f / 2)}`) * 500;
        const len = 160 + 380 * a * random(`sn${i}`);
        const x0 = 540 + Math.cos(ang) * r0;
        const y0 = 960 + Math.sin(ang) * r0 * 1.5;
        return <line key={i} x1={x0} y1={y0} x2={x0 + Math.cos(ang) * len} y2={y0 + Math.sin(ang) * len * 1.5} stroke={color} strokeWidth={3 + 5 * random(`sw${i}`)} strokeLinecap="round" opacity={0.5 + 0.5 * random(`so${i}`)} />;
      })}
    </svg>
  );
};

export const Paper: React.FC<{ f: number; glow?: string }> = ({ f, glow = "rgba(255,248,232,0.9)" }) => (
  <AbsoluteFill style={{ background: PAPER }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 55% 40% at 50% 50%, ${glow} 0%, rgba(255,248,232,0) 70%)` }} />
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.35, mixBlendMode: "multiply" }}>
      <filter id="tt-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={(Math.floor(f / 2) % 4) + 3} />
        <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.28  0 0 0 -1.6 1.1" />
      </filter>
      <rect width="100%" height="100%" filter="url(#tt-grain)" />
    </svg>
  </AbsoluteFill>
);

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.32 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 65% at 50% 50%, rgba(80,60,30,0) 55%, rgba(80,60,30,${strength}) 100%)`, pointerEvents: "none", zIndex: 20001 }} />
);

export const velocity = (f: number, cam: (f: number) => number) => Math.abs(cam(f + 1) - cam(f));

export const jolt = (f: number, at: number, amount = 14, len = 10) => {
  if (f < at || f > at + len) return [0, 0] as const;
  const k = (1 - (f - at) / len) * amount;
  return [(random(`jx${f}`) - 0.5) * 2 * k, (random(`jy${f}`) - 0.5) * 2 * k] as const;
};

export const flash = (f: number, at: number, len = 10) => (f < at ? 0 : Math.max(0, 1 - (f - at) / len)) * lin(f, at - 2, at);
