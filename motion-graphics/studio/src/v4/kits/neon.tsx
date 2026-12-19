import React from "react";
import { AbsoluteFill, random } from "remotion";
import { SANS, SERIF } from "../../lib/brand";
import { clamp, inOut, lin } from "../craft";

export const WALL = "#17111A";
export const PINK = "#FF3EA5";
export const BLUE = "#3FA9FF";
export const GREEN = "#38F29A";
export const RED = "#FF3B3B";
export const WHITE = "#F4F1FF";
export const AMBER = "#FFB23F";
export const SCRIPT = SERIF;
export const BLOCK = SANS;

export type Power = { at: number; offAt?: number; buzz?: number; seed?: string; dieLen?: number };

export const power = (f: number, { at, offAt, buzz = 0, seed = "n", dieLen = 12 }: Power) => {
  if (f < at) return 0;
  const d = f - at;
  let v = 1;
  if (d < 14) v = random(`${seed}-on-${d}`) > 0.62 - d / 24 ? 1 : 0.08;
  if (d === 0) v = 1;
  if (buzz > 0 && random(`${seed}-bz-${Math.floor(f / 2)}`) < buzz) v = Math.min(v, 0.12 + random(`${seed}-lv-${f}`) * 0.3);
  if (offAt !== undefined && f >= offAt) {
    const k = f - offAt;
    if (k >= dieLen) return 0;
    v = Math.min(v, random(`${seed}-off-${k}`) > 0.35 + k / dieLen ? 1 : 0.06);
  }
  return v;
};

const glow = (c: string, on: number, spread = 1) =>
  on <= 0.01
    ? "none"
    : [`0 0 ${3 * spread}px rgba(255,255,255,${0.9 * on})`, `0 0 ${10 * spread}px ${c}`, `0 0 ${24 * spread}px ${c}`, `0 0 ${48 * spread}px ${c}`, `0 0 ${90 * spread}px ${c}`].join(", ");

const core = (c: string, on: number) => (on <= 0.01 ? `color-mix(in srgb, ${c} 22%, #2A2230)` : `color-mix(in srgb, ${c} ${100 - 55 * on}%, #FFFFFF)`);

export const Wall: React.FC<{ tint?: string; amount?: number }> = ({ tint = PINK, amount = 0 }) => (
  <AbsoluteFill style={{ background: WALL }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="bricks" width={180} height={84} patternUnits="userSpaceOnUse">
          <rect width={180} height={84} fill="#0E0A10" />
          <rect x={3} y={3} width={174} height={36} rx={3} fill="#241A24" />
          <rect x={-87} y={45} width={174} height={36} rx={3} fill="#211822" />
          <rect x={93} y={45} width={174} height={36} rx={3} fill="#261C26" />
        </pattern>
        <filter id="wall-grit">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={7} />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.2 0.9" />
        </filter>
      </defs>
      <rect width="100%" height="100%" fill="url(#bricks)" />
      <rect width="100%" height="100%" filter="url(#wall-grit)" opacity={0.55} />
    </svg>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 45% at 50% 45%, color-mix(in srgb, ${tint} ${Math.round(amount * 26)}%, transparent) 0%, transparent 70%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 45%, transparent 40%, rgba(0,0,0,0.75) 100%)" }} />
  </AbsoluteFill>
);

export const NeonText: React.FC<{ f: number; text: string; color: string; size: number; x?: number; y: number; font?: "script" | "block"; power: Power; stagger?: number; spread?: number; tracking?: number; anchor?: "center" | "left" }> = ({ f, text, color, size, x = 540, y, font = "block", power: pw, stagger = 2, spread = 1, tracking = 0.04, anchor = "center" }) => {
  const chars = [...text];
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: anchor === "left" ? "translate(0, -50%)" : "translate(-50%, -50%)", whiteSpace: "pre", fontFamily: font === "script" ? SCRIPT : BLOCK, fontStyle: font === "script" ? "italic" : "normal", fontWeight: 700, fontSize: size, letterSpacing: `${tracking}em`, lineHeight: 1 }}>
      {chars.map((ch, i) => {
        const on = power(f, { ...pw, at: pw.at + i * stagger, offAt: pw.offAt === undefined ? undefined : pw.offAt + Math.floor(random(`${pw.seed}-d${i}`) * 6), seed: `${pw.seed ?? "t"}-${i}` });
        return (
          <span key={i} style={{ color: core(color, on), textShadow: glow(color, on, spread * (size / 120)) }}>
            {ch}
          </span>
        );
      })}
    </div>
  );
};

export const NeonPath: React.FC<{ f: number; d: string; color: string; x: number; y: number; w: number; h: number; view: string; power: Power; width?: number; drawAt?: number; drawLen?: number }> = ({ f, d, color, x, y, w, h, view, power: pw, width = 6, drawAt, drawLen = 18 }) => {
  const on = power(f, pw);
  const drawn = drawAt === undefined ? 1 : inOut(lin(f, drawAt, drawAt + drawLen));
  const dash = { pathLength: 1, strokeDasharray: `${drawn} 2` };
  return (
    <svg viewBox={view} style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, overflow: "visible" }}>
      <defs>
        <filter id={`ng-${pw.seed}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={width * 1.6} />
        </filter>
      </defs>
      <path d={d} fill="none" stroke={`color-mix(in srgb, ${color} 22%, #2A2230)`} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" {...dash} />
      {on > 0.01 ? (
        <>
          <path d={d} fill="none" stroke={color} strokeWidth={width * 3.2} strokeLinecap="round" strokeLinejoin="round" filter={`url(#ng-${pw.seed})`} opacity={0.95 * on} {...dash} />
          <path d={d} fill="none" stroke={color} strokeWidth={width * 1.4} strokeLinecap="round" strokeLinejoin="round" opacity={on} {...dash} />
          <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={width * 0.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.85 * on} {...dash} />
        </>
      ) : null}
    </svg>
  );
};

export const Backplate: React.FC<{ x: number; y: number; w: number; h: number; at?: number; f: number }> = ({ x, y, w, h, at = 0, f }) => {
  const show = clamp((f - at) / 8);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 28, background: "rgba(255,255,255,0.035)", border: "2px solid rgba(255,255,255,0.08)", boxShadow: "0 30px 60px rgba(0,0,0,0.45)", opacity: show }}>
      {[
        [22, 22],
        [w - 22, 22],
        [22, h - 22],
        [w - 22, h - 22],
      ].map(([sx, sy], i) => (
        <div key={i} style={{ position: "absolute", left: (sx ?? 0) - 8, top: (sy ?? 0) - 8, width: 16, height: 16, borderRadius: 8, background: "radial-gradient(circle at 35% 35%, #8B8392, #2C2630)" }} />
      ))}
    </div>
  );
};

export const Wires: React.FC<{ x: number[]; from?: number; to: number }> = ({ x, from = 0, to }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {x.map((wx, i) => (
      <path key={i} d={`M ${wx} ${from} C ${wx + 8} ${(from + to) / 2} ${wx - 8} ${(from + to) / 2} ${wx} ${to}`} stroke="#050306" strokeWidth={4} fill="none" opacity={0.8} />
    ))}
  </svg>
);

export const Sparks: React.FC<{ f: number; at: number; x: number; y: number; n?: number; color?: string }> = ({ f, at, x, y, n = 26, color = AMBER }) => {
  const d = f - at;
  if (d < 0 || d > 26) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {Array.from({ length: n }, (_, i) => {
        const a = random(`sp-a-${at}-${i}`) * Math.PI * 2;
        const v = 8 + random(`sp-v-${at}-${i}`) * 16;
        const px = x + Math.cos(a) * v * d;
        const py = y + Math.sin(a) * v * d + 0.9 * d * d;
        const life = 1 - d / (14 + random(`sp-l-${at}-${i}`) * 12);
        if (life <= 0) return null;
        return <line key={i} x1={px} y1={py} x2={px - Math.cos(a) * v * 0.9} y2={py - (Math.sin(a) * v + 1.8 * d) * 0.9} stroke={i % 3 ? color : "#FFFFFF"} strokeWidth={5} strokeLinecap="round" opacity={life} style={{ filter: `drop-shadow(0 0 6px ${color})` }} />;
      })}
    </svg>
  );
};

export const Pool: React.FC<{ f: number; x: number; y: number; w: number; h: number; color: string; power: Power }> = ({ f, x, y, w, h, color, power: pw }) => {
  const on = power(f, { ...pw, seed: `${pw.seed}-pool` });
  return <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: "50%", background: `radial-gradient(closest-side, color-mix(in srgb, ${color} 38%, transparent), transparent)`, opacity: on * 0.9, mixBlendMode: "screen" }} />;
};

export const ICON_PATHS = {
  envelope: { view: "0 0 200 140", d: "M14 14 H186 V126 H14 Z M14 14 L100 82 L186 14" },
  check: { view: "0 0 100 100", d: "M14 54 L40 80 L88 22" },
  heart: { view: "0 0 100 90", d: "M50 82 C20 60 6 44 6 26 C6 12 18 4 30 4 C40 4 46 10 50 18 C54 10 60 4 70 4 C82 4 94 12 94 26 C94 44 80 60 50 82 Z" },
  arrow: { view: "0 0 200 100", d: "M10 50 H180 M140 14 L184 50 L140 86" },
  frame: { view: "0 0 900 560", d: "M60 10 H840 Q890 10 890 60 V500 Q890 550 840 550 H60 Q10 550 10 500 V60 Q10 10 60 10 Z" },
};

export const Jolt: React.FC<{ f: number; at: number; amount?: number; children: React.ReactNode }> = ({ f, at, amount = 12, children }) => {
  const k = f >= at && f < at + 9 ? (1 - (f - at) / 9) * amount : 0;
  return <AbsoluteFill style={{ transform: k ? `translate(${(random(`jx${f}`) - 0.5) * 2 * k}px, ${(random(`jy${f}`) - 0.5) * 2 * k}px)` : undefined }}>{children}</AbsoluteFill>;
};

export const Mount: React.FC<{ f: number; from: number; to?: number; children: React.ReactNode }> = ({ f, from, to, children }) => {
  if (f < from || (to !== undefined && f >= to)) return null;
  const fade = Math.min(clamp((f - from) / 6), to === undefined ? 1 : clamp((to - f) / 6));
  return <AbsoluteFill style={{ opacity: fade }}>{children}</AbsoluteFill>;
};
