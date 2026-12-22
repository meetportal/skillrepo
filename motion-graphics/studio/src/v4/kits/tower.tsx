import React from "react";
import { AbsoluteFill, random } from "remotion";
import { SANS } from "../../lib/brand";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";

export const WALL = "#F5E6D6";
export const FLOOR = "#E9CDB4";
export const INK = "#2A2230";
export const RED = "#E8434B";
export const GREEN = "#2EB884";
export const TOY = ["#F2B33D", "#E8606A", "#5BA8E0", "#7CCB7A", "#F08A4B", "#B48BE0"];
export const BRAND = ["#2870BC", "#4A8EDB", "#1F57A8"];
export const FLOOR_Y = 1450;

type Shot = { at: number; x: number; y: number; s: number; r?: number };

export const toyCam = (f: number, shots: Shot[], len = 24, drift = 0.0001) => {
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

export const Shake: React.FC<{ f: number; hits: { at: number; amount: number }[]; len?: number; children: React.ReactNode }> = ({ f, hits, len = 12, children }) => {
  const hit = [...hits].reverse().find((h) => f >= h.at);
  const k = hit && f < hit.at + len ? (1 - (f - hit.at) / len) * hit.amount : 0;
  const dx = k ? (random(`ts-x${f}`) - 0.5) * 2 * k : 0;
  const dy = k ? (random(`ts-y${f}`) - 0.5) * 2 * k : 0;
  return <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px)` }}>{children}</AbsoluteFill>;
};

export const Nursery: React.FC<{ floorY?: number; tint?: string }> = ({ floorY = FLOOR_Y, tint = WALL }) => (
  <div style={{ position: "absolute", left: -800, top: -800, width: 2680, height: 3600 }}>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${tint} 0%, #F9EEE3 ${((floorY + 800 - 260) / 3600) * 100}%, ${FLOOR} ${((floorY + 800 + 40) / 3600) * 100}%, #DDBB9F 100%)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: floorY + 800 - 140, height: 260, background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 70%)" }} />
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.28, mixBlendMode: "multiply" }}>
      <filter id="toy-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed={9} />
        <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.42  0 0 0 0 0.35  0 0 0 0.5 0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#toy-grain)" />
    </svg>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 40% 35% at 50% 42%, rgba(255,248,236,0.6) 0%, rgba(255,248,236,0) 70%)" }} />
  </div>
);

export const Vignette: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(90,50,30,0.32) 100%)", pointerEvents: "none" }} />;

const shade = (hex: string, k: number) => {
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const to = k < 0 ? 0 : 255;
  const a = Math.abs(k);
  return `rgb(${v.map((c) => Math.round(c + (to - c) * a)).join(",")})`;
};

export const Block: React.FC<{ x: number; y: number; w: number; h: number; rot?: number; color: string; label?: string; icon?: boolean; glow?: number; glowColor?: string; squash?: number; opacity?: number; seed?: number }> = ({ x, y, w, h, rot = 0, color, label, icon = true, glow = 0, glowColor = "#F09C48", squash = 0, opacity = 1, seed = 0 }) => {
  const top = Math.min(22, h * 0.16);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg) scale(${1 + squash * 0.6}, ${1 - squash})`, transformOrigin: "50% 100%", opacity }}>
      {glow > 0 ? <div style={{ position: "absolute", inset: -4, borderRadius: 20, boxShadow: `0 0 46px 10px ${glowColor}`, opacity: glow }} /> : null}
      <div style={{ position: "absolute", left: 6, right: -6, top: 10, bottom: -10, borderRadius: 16, background: "rgba(90,50,30,0.22)", filter: "blur(8px)" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 16, background: `linear-gradient(180deg, ${shade(color, 0.32)} 0%, ${shade(color, 0.32)} ${(top / h) * 100}%, ${color} ${(top / h) * 100 + 2}%, ${color} 70%, ${shade(color, -0.22)} 100%)`, boxShadow: `inset 0 -6px 0 ${shade(color, -0.3)}, inset 6px 0 0 ${shade(color, 0.12)}, inset -6px 0 0 ${shade(color, -0.15)}` }}>
        <div style={{ position: "absolute", left: 10, right: 10, top: 4, height: top - 6, borderRadius: 10, background: "rgba(255,255,255,0.28)" }} />
        <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.18, mixBlendMode: "multiply", borderRadius: 16 }}>
          <filter id={`blk-n${seed % 4}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.05 0.9" numOctaves="2" seed={seed % 4} />
            <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0.7 0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#blk-n${seed % 4})`} />
        </svg>
        {glow > 0 ? <div style={{ position: "absolute", inset: 0, borderRadius: 16, background: glowColor, opacity: glow * 0.3, mixBlendMode: "screen" }} /> : null}
        <div style={{ position: "absolute", left: 0, right: 0, top, bottom: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {label ? (
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: Math.min(h * 0.5, (w * 0.84) / (label.length * 0.72)), color: "#FFFFFF", letterSpacing: "0.04em", textShadow: `0 4px 0 ${shade(color, -0.35)}` }}>{label}</div>
          ) : icon ? (
            <svg width={h * 0.62} height={h * 0.46} viewBox="0 0 100 70" style={{ filter: `drop-shadow(0 3px 0 ${shade(color, -0.35)})` }}>
              <rect x={4} y={4} width={92} height={62} rx={9} fill="none" stroke="#FFFFFF" strokeWidth={9} />
              <path d="M8 10 L50 40 L92 10" fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
            </svg>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export type Pose = { x: number; y: number; rot: number; squash: number; visible: boolean; falling: boolean };

export const towerPose = (f: number, o: { x: number; floorY?: number; w: number; h: number; drops: number[]; fall?: number; height?: number; sway?: number; jitter?: number; kicks?: { at: number; amp: number }[] }): Pose[] => {
  const floorY = o.floorY ?? FLOOR_Y;
  const fall = o.fall ?? 10;
  const height = o.height ?? 900;
  const landed = o.drops.filter((d) => f >= d).length;
  let theta = (o.sway ?? 0.35) * Math.max(0, landed - 2) * Math.sin(f * 0.11) * (0.6 + 0.4 * Math.sin(f * 0.031));
  for (const d of o.drops) if (f >= d) theta += 1.6 * Math.exp(-(f - d) / 10) * Math.sin((f - d) * 0.55);
  for (const k of o.kicks ?? []) if (f >= k.at) theta += k.amp * Math.exp(-(f - k.at) / 26) * Math.sin((f - k.at) * 0.3);
  const poses: Pose[] = [];
  let bx = o.x;
  let by = floorY;
  o.drops.forEach((d, i) => {
    const ti = (theta * (0.25 + (0.75 * (i + 1)) / Math.max(1, landed))) * (Math.PI / 180);
    const cx = bx + Math.sin(ti) * (o.h / 2) + (random(`jx${i}`) - 0.5) * (o.jitter ?? 0);
    const cy = by - Math.cos(ti) * (o.h / 2);
    const squash = f >= d && f < d + 8 ? 0.1 * Math.sin(((f - d) / 8) * Math.PI) : 0;
    if (f < d - fall) poses.push({ x: cx, y: cy, rot: 0, squash: 0, visible: false, falling: false });
    else if (f < d) {
      const p = lin(f, d - fall, d);
      poses.push({ x: cx, y: cy - height * (1 - p * p), rot: (1 - p) * (random(`fallr${i}`) - 0.5) * 16, squash: 0, visible: true, falling: true });
    } else poses.push({ x: cx, y: cy, rot: (ti * 180) / Math.PI, squash, visible: true, falling: false });
    if (f >= d) {
      bx += Math.sin(ti) * o.h;
      by -= Math.cos(ti) * o.h;
    }
  });
  return poses;
};

export type Body = { x: number; y: number; w: number; h: number; rot: number; vx: number; vy: number; va: number; snap?: number };

const SIM_CACHE = new Map<string, Body[][]>();

export const simulateTopple = (start: Body[], frames = 120, floorY = FLOOR_Y, g = 1.5) => {
  const key = JSON.stringify([start, frames, floorY, g]);
  const hit = SIM_CACHE.get(key);
  if (hit) return hit;
  const out: Body[][] = [];
  const cur = start.map((b) => ({ ...b }));
  const sub = 4;
  for (let fr = 0; fr <= frames; fr++) {
    out.push(cur.map((b) => ({ ...b })));
    for (let s = 0; s < sub; s++) {
      for (const b of cur) {
        b.vy += g / sub;
        b.x += b.vx / sub;
        b.y += b.vy / sub;
        b.rot += b.va / sub;
        const a = (b.rot * Math.PI) / 180;
        const half = (b.w / 2) * Math.abs(Math.sin(a)) + (b.h / 2) * Math.abs(Math.cos(a));
        if (b.y + half > floorY) {
          b.y = floorY - half;
          if (b.vy > 0) b.vy = -b.vy * 0.32;
          if (Math.abs(b.vy) < 1.2) b.vy = 0;
          b.vx *= 0.86;
          b.va *= 0.7;
          const step = b.snap ?? 90;
          const flat = Math.round(b.rot / step) * step;
          b.rot += (flat - b.rot) * 0.12;
        }
      }
    }
  }
  SIM_CACHE.set(key, out);
  return out;
};

export const Dust: React.FC<{ f: number; at: number; x: number; y: number; spread?: number; count?: number }> = ({ f, at, x, y, spread = 1, count = 8 }) => {
  if (f < at || f > at + 26) return null;
  const p = lin(f, at, at + 26);
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const dir = i % 2 === 0 ? 1 : -1;
        const r = (24 + random(`du${i}`) * 30) * spread * (0.6 + p);
        const dx = dir * (40 + random(`dx${i}`) * 120) * spread * expoOut(p);
        return <div key={i} style={{ position: "absolute", left: x + dx - r, top: y - r * 0.8 - p * 30, width: r * 2, height: r * 1.4, borderRadius: "50%", background: "rgba(255,246,232,0.85)", opacity: (1 - p) * 0.9, filter: "blur(4px)" }} />;
      })}
    </>
  );
};

export const ContactShadow: React.FC<{ x: number; w: number; floorY?: number; opacity?: number }> = ({ x, w, floorY = FLOOR_Y, opacity = 1 }) => (
  <div style={{ position: "absolute", left: x - w * 0.62, top: floorY - 16, width: w * 1.24, height: 36, borderRadius: "50%", background: "rgba(90,50,30,0.35)", filter: "blur(10px)", opacity }} />
);

export const SafeLine: React.FC<{ f: number; at: number; y: number; x0?: number; x1?: number; label?: string; labelOut?: number }> = ({ f, at, y, x0 = 120, x1 = 960, label = "SAFE LINE", labelOut }) => {
  if (f < at) return null;
  const lo = labelOut === undefined ? 1 : 1 - lin(f, labelOut, labelOut + 10);
  const p = inOut(lin(f, at, at + 16));
  const lp = backOut(lin(f, at + 10, at + 22));
  return (
    <>
      <div style={{ position: "absolute", left: x0, top: y - 4, width: (x1 - x0) * p, height: 8, backgroundImage: `repeating-linear-gradient(90deg, ${GREEN} 0 34px, transparent 34px 54px)`, borderRadius: 4 }} />
      <div style={{ position: "absolute", left: x1 - 300, top: y - 86, width: 300, display: "flex", justifyContent: "flex-end", transform: `scale(${lp})`, transformOrigin: "100% 100%", opacity: clamp(lp) * lo }}>
        <div style={{ background: GREEN, color: "#FFFFFF", fontFamily: SANS, fontWeight: 800, fontSize: 46, padding: "6px 18px", borderRadius: 12, boxShadow: "0 8px 16px rgba(20,80,50,0.25)" }}>{label}</div>
      </div>
    </>
  );
};

export const Flag: React.FC<{ f: number; at: number; x: number; y: number; text?: string; color?: string; stick?: number; size?: number }> = ({ f, at, x, y, text = "INBOX", color = GREEN, stick = 40, size = 50 }) => {
  if (f < at) return null;
  const p = backOut(lin(f, at, at + 12));
  const sway = Math.sin((f - at) * 0.12) * 2.5 * Math.exp(-(f - at) / 40);
  return (
    <div style={{ position: "absolute", left: x - 150, top: y - stick - size * 1.7, width: 300, height: stick + size * 1.7, transform: `scale(${p}) rotate(${sway}deg)`, transformOrigin: "50% 100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ background: color, padding: `${size * 0.2}px ${size * 0.45}px`, borderRadius: size * 0.3, fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1.1, color: "#FFFFFF", boxShadow: `0 6px 0 ${shade(color, -0.3)}, 0 16px 24px rgba(20,80,50,0.25)`, whiteSpace: "nowrap" }}>{text}</div>
      <div style={{ width: 14, flex: 1, background: "linear-gradient(90deg, #B98A58, #F2D2A8, #B98A58)", borderRadius: 4 }} />
    </div>
  );
};

export const Bunting: React.FC<{ f: number; at: number; y: number; text: string; x0?: number; x1?: number; colors?: string[]; size?: number; sag?: number }> = ({ f, at, y, text, x0 = 80, x1 = 1000, colors = BRAND, size = 92, sag = 60 }) => {
  if (f < at) return null;
  const letters = text.split("");
  const n = letters.length;
  const drop = expoOut(lin(f, at, at + 18));
  const pt = (k: number) => [x0 + (x1 - x0) * k, y + sag * 4 * k * (1 - k) - (1 - drop) * 500] as const;
  const path = Array.from({ length: 21 }).map((_, i) => pt(i / 20));
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
        <polyline points={path.map(([px, py]) => `${px},${py}`).join(" ")} fill="none" stroke="#6A5A50" strokeWidth={5} />
      </svg>
      {letters.map((ch, i) => {
        const k = (i + 0.5) / n;
        const [px, py] = pt(k);
        const sway = Math.sin(f * 0.09 + i * 0.8) * 4;
        if (ch === " ") return null;
        return (
          <div key={i} style={{ position: "absolute", left: px - size / 2, top: py - 4, width: size, height: size * 1.28, transformOrigin: "50% 0", transform: `rotate(${sway}deg)` }}>
            <div style={{ position: "absolute", inset: 0, clipPath: "polygon(0 0, 100% 0, 50% 100%)", background: colors[i % colors.length], filter: "drop-shadow(0 6px 6px rgba(0,0,0,0.2))" }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 6, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: size * 0.62, color: "#FFFFFF" }}>{ch}</div>
          </div>
        );
      })}
    </>
  );
};

export const Stamp: React.FC<{ f: number; at: number; x: number; y: number; text: string; color?: string; rot?: number; size?: number; outAt?: number }> = ({ f, at, x, y, text, color = RED, rot = -8, size = 150, outAt }) => {
  if (f < at || (outAt !== undefined && f >= outAt + 10)) return null;
  const p = expoOut(lin(f, at, at + 6));
  const out = outAt === undefined ? 0 : lin(f, outAt, outAt + 10);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${1.9 - 0.9 * p})`, opacity: clamp((f - at) / 3) * (1 - out) }}>
      <div style={{ border: `${size * 0.08}px solid ${color}`, borderRadius: size * 0.16, padding: `${size * 0.04}px ${size * 0.26}px`, fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: "0.04em", color, whiteSpace: "nowrap", background: "rgba(255,255,255,0.75)", boxShadow: "0 14px 30px rgba(90,30,30,0.25)" }}>{text}</div>
    </div>
  );
};

export const ToyCard: React.FC<{ f: number; items: { at: number; text: string; color?: string }[]; outAt?: number; y?: number }> = ({ f, items, outAt, y = 1530 }) => {
  const live = [...items].reverse().find((i) => f >= i.at);
  if (!live || (outAt !== undefined && f >= outAt)) return null;
  const p = backOut(lin(f, live.at, live.at + 10));
  const size = Math.min(70, Math.floor(860 / (live.text.length * 0.66)));
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "#FFFFFF", color: live.color ?? INK, fontFamily: SANS, fontWeight: 900, fontSize: Math.max(56, size), letterSpacing: "0.01em", padding: "16px 36px", borderRadius: 28, border: `6px solid ${live.color ?? INK}`, boxShadow: `0 10px 0 ${live.color ?? INK}, 0 26px 40px rgba(90,50,30,0.25)`, transform: `scale(${0.7 + 0.3 * p}) rotate(${(1 - p) * -4}deg)`, opacity: clamp(p * 2), whiteSpace: "nowrap" }}>{live.text}</div>
    </div>
  );
};

export const Plate: React.FC<{ f: number; at: number; x: number; w: number; label?: string; color?: string; floorY?: number; h?: number }> = ({ f, at, x, w, label, color = "#1F57A8", floorY = FLOOR_Y, h = 50 }) => {
  if (f < at) return null;
  const p = backOut(lin(f, at, at + 12));
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: floorY - h, width: w, height: h, transform: `scaleX(${p})`, opacity: clamp(p * 2) }}>
      <div style={{ position: "absolute", left: -10, right: -10, top: h - 14, height: 30, borderRadius: "50%", background: "rgba(90,50,30,0.3)", filter: "blur(8px)" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 14, background: `linear-gradient(180deg, ${shade(color, 0.3)} 0%, ${color} 40%, ${shade(color, -0.25)} 100%)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: h * 0.75, color: "#FFFFFF", letterSpacing: "0.02em" }}>{label}</div>
    </div>
  );
};

export const BackToys: React.FC<{ floorY?: number }> = ({ floorY = FLOOR_Y }) => (
  <div style={{ position: "absolute", left: 0, top: 0, filter: "blur(10px)", opacity: 0.85 }}>
    <div style={{ position: "absolute", left: -260, top: floorY - 520, width: 440, height: 440, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #FFF4EE 0%, #F59AA0 30%, #D9606A 100%)" }} />
    <div style={{ position: "absolute", left: -200, top: floorY - 330, width: 320, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.5)" }} />
    {[0, 1, 2, 3].map((i) => (
      <div key={i} style={{ position: "absolute", left: 1010 + i * 22, top: floorY - 130 - i * 95, width: 300 - i * 44, height: 110, borderRadius: "50%", background: ["#7CCB7A", "#F2B33D", "#5BA8E0", "#E8606A"][i], boxShadow: "inset 0 -14px 0 rgba(0,0,0,0.15)" }} />
    ))}
    <div style={{ position: "absolute", left: 1140, top: floorY - 520, width: 40, height: 140, borderRadius: 20, background: "#B48BE0" }} />
  </div>
);

export const DustCloud: React.FC<{ f: number; at: number; x: number; y: number; width?: number; count?: number; life?: number; rise?: number }> = ({ f, at, x, y, width = 900, count = 22, life = 90, rise = 700 }) => {
  if (f < at || f > at + life + 40) return null;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const born = at + random(`dc-b${i}`) * 40;
        const u = f - born;
        if (u < 0) return null;
        const p = clamp(u / life);
        const r = 80 + p * (180 + random(`dc-r${i}`) * 120);
        const cx = x + (random(`dc-x${i}`) - 0.5) * width + Math.sin(u * 0.04 + i) * 30;
        const cy = y - expoOut(p) * rise * (0.4 + random(`dc-h${i}`) * 0.6);
        const o = Math.sin(Math.PI * Math.min(1, p * 1.1)) * 0.85;
        return <div key={i} style={{ position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: "50%", background: "radial-gradient(circle, rgba(214,182,150,0.9) 0%, rgba(205,170,138,0.55) 45%, rgba(205,170,138,0) 72%)", opacity: o }} />;
      })}
    </>
  );
};

export const GhostSlot: React.FC<{ f: number; at: number; until: number; x: number; y: number; w: number; h: number; color?: string }> = ({ f, at, until, x, y, w, h, color = "#2870BC" }) => {
  const o = clamp((f - at) / 12) * (1 - clamp((f - until) / 6));
  if (o <= 0) return null;
  const pulse = 0.75 + 0.25 * Math.sin((f - at) * 0.12);
  return <div style={{ position: "absolute", left: x - w / 2 + 6, top: y - h / 2 + 6, width: w - 12, height: h - 12, borderRadius: 18, border: `5px dashed ${color}`, background: "rgba(40,112,188,0.06)", opacity: o * pulse * 0.7 }} />;
};
