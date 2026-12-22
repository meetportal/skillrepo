import React from "react";
import { AbsoluteFill, random } from "remotion";
import { SANS } from "../../lib/brand";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";

export const WALL = "#EFE4D2";
export const SHELF = "#8A5A34";
export const INK = "#23262E";
export const RED = "#E23B46";
export const GREEN = "#24B07C";
export const MARBLE_COLORS = ["#3D7FE0", "#F0913A", "#34B37A", "#E0505A", "#8F6AE0", "#F2C63D", "#2FB5C9"];

type Shot = { at: number; x: number; y: number; s: number; r?: number };

export const jarCam = (f: number, shots: Shot[], len = 24, drift = 0.0001) => {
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
  const dx = k ? (random(`mj-x${f}`) - 0.5) * 2 * k : 0;
  const dy = k ? (random(`mj-y${f}`) - 0.5) * 2 * k : 0;
  return <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px)` }}>{children}</AbsoluteFill>;
};

export const Pantry: React.FC<{ shelves: number[] }> = ({ shelves }) => (
  <div style={{ position: "absolute", left: -700, top: -700, width: 2480, height: 3400 }}>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, #F6EDDF 0%, ${WALL} 55%, #E2D2BA 100%)` }} />
    <div style={{ position: "absolute", inset: 0, opacity: 0.45, backgroundImage: "linear-gradient(90deg, rgba(150,120,90,0.18) 2px, transparent 2px)", backgroundSize: "180px 100%" }} />
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.25, mixBlendMode: "multiply" }}>
      <filter id="pantry-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed={14} />
        <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.4  0 0 0 0 0.3  0 0 0 0.5 0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#pantry-grain)" />
    </svg>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 30% 22% at 30% 22%, rgba(255,250,235,0.85) 0%, rgba(255,250,235,0) 100%)" }} />
    {shelves.map((y) => (
      <div key={y} style={{ position: "absolute", left: 0, right: 0, top: y + 700, height: 64 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 60, height: 70, background: "linear-gradient(180deg, rgba(80,50,20,0.35), rgba(80,50,20,0))" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, #C58E5C 0%, ${SHELF} 30%, #5E3A1E 100%)`, boxShadow: "0 10px 20px rgba(60,35,15,0.35)" }}>
          <div style={{ position: "absolute", inset: 0, opacity: 0.35, backgroundImage: "repeating-linear-gradient(90deg, rgba(0,0,0,0.25) 0 2px, transparent 2px 60px, rgba(255,255,255,0.18) 60px 62px, transparent 62px 131px)" }} />
        </div>
      </div>
    ))}
  </div>
);

export type JarGeo = { x: number; bottom: number; w: number; h: number };

export const inner = (j: JarGeo) => ({ x0: j.x - j.w / 2 + 18, x1: j.x + j.w / 2 - 18, y1: j.bottom - 20, y0: j.bottom - j.h + 70 });

export const jarSlots = (j: JarGeo, d: number, seed: string, limit?: number) => {
  const box = inner(j);
  const slots: [number, number][] = [];
  const rowH = d * 0.88;
  const n = Math.floor((box.x1 - box.x0) / d);
  for (let r = 0; ; r++) {
    const y = box.y1 - d / 2 - r * rowH;
    if (y < box.y0 + d / 2) break;
    const count = r % 2 === 0 ? n : n - 1;
    const span = count * d;
    const start = (box.x0 + box.x1) / 2 - span / 2 + d / 2;
    const row: [number, number][] = [];
    for (let k = 0; k < count; k++) row.push([start + k * d + (random(`${seed}-jx${r}-${k}`) - 0.5) * 6, y + (random(`${seed}-jy${r}-${k}`) - 0.5) * 5]);
    row.sort((a, b) => random(`${seed}-o${a[0]}`) - random(`${seed}-o${b[0]}`));
    slots.push(...row);
  }
  return limit === undefined ? slots : slots.slice(0, limit);
};

export const levelY = (j: JarGeo, d: number, rows: number) => inner(j).y1 - rows * d * 0.88;

export const fall = (f: number, at: number, from: [number, number], to: [number, number], g = 3.2) => {
  const dist = Math.max(1, to[1] - from[1]);
  const T = Math.sqrt((2 * dist) / g);
  const u = f - at;
  if (u < 0) return null;
  if (u < T) {
    const p = u / T;
    return { x: from[0] + (to[0] - from[0]) * p, y: from[1] + 0.5 * g * u * u, landed: false };
  }
  const v = u - T;
  const bounce = v < 14 ? Math.abs(Math.sin(v * 0.55)) * 16 * Math.exp(-v * 0.32) : 0;
  return { x: to[0], y: to[1] - bounce, landed: true };
};

export const landTime = (at: number, from: [number, number], to: [number, number], g = 3.2) => at + Math.sqrt((2 * Math.max(1, to[1] - from[1])) / g);

export const spill = (f: number, at: number, from: [number, number], rim: [number, number], dir: number, floorY: number, g = 3.2) => {
  const start = fall(f, at, from, rim, g);
  if (!start) return null;
  if (!start.landed) return start;
  const t0 = landTime(at, from, rim, g);
  const u = f - t0;
  const vx = dir * (3.5 + random(`sp${at}`) * 2.5);
  const y = rim[1] + 0.5 * g * 0.5 * u * u - 4 * u;
  if (y < floorY) return { x: rim[0] + vx * u, y, landed: false };
  const uHit = (4 + Math.sqrt(16 + 2 * g * 0.5 * (floorY - rim[1]))) / (g * 0.5);
  const v = u - uHit;
  const hop = Math.abs(Math.sin(v * 0.45)) * 30 * Math.exp(-v * 0.15);
  return { x: rim[0] + vx * uHit + vx * 1.4 * v, y: floorY - hop, landed: true };
};

export const Marble: React.FC<{ x: number; y: number; d: number; color: string; seed?: number }> = ({ x, y, d, color, seed = 0 }) => (
  <div style={{ position: "absolute", left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: "50%", background: `radial-gradient(circle at 34% 30%, #FFFFFF 0%, ${color} 26%, ${color} 58%, rgba(0,0,0,0.55) 100%)`, boxShadow: `0 ${d * 0.08}px ${d * 0.12}px rgba(40,30,20,0.3)` }}>
    <div style={{ position: "absolute", left: "18%", top: "40%", width: "64%", height: "22%", borderRadius: "50%", background: "rgba(255,255,255,0.35)", transform: `rotate(${(seed * 47) % 180}deg)` }} />
    <div style={{ position: "absolute", left: "22%", top: "14%", width: "26%", height: "18%", borderRadius: "50%", background: "rgba(255,255,255,0.85)" }} />
  </div>
);

export const JarBack: React.FC<{ j: JarGeo; tint?: string; glow?: number; glowColor?: string }> = ({ j, tint = "rgba(200,230,235,0.22)", glow = 0, glowColor = GREEN }) => (
  <div style={{ position: "absolute", left: j.x - j.w / 2, top: j.bottom - j.h, width: j.w, height: j.h }}>
    {glow > 0 ? <div style={{ position: "absolute", inset: -40, borderRadius: 80, background: `radial-gradient(ellipse at 50% 60%, ${glowColor} 0%, transparent 70%)`, opacity: glow * 0.6 }} /> : null}
    <div style={{ position: "absolute", left: 10, right: -16, top: j.h - 20, height: 46, borderRadius: "50%", background: "rgba(60,35,15,0.35)", filter: "blur(10px)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 46, bottom: 0, borderRadius: "48px 48px 40px 40px", background: tint, boxShadow: "inset 0 0 30px rgba(120,160,170,0.35)" }} />
  </div>
);

export const JarFront: React.FC<{ j: JarGeo; f: number; safe?: number; safeAt?: number; safeGlowAt?: number; label?: string; labelColor?: string; labelY?: number; flipAt?: number; flipTo?: string; flipColor?: string }> = ({ j, f, safe, safeAt = -99, safeGlowAt, label, labelColor = INK, labelY = 0.56, flipAt, flipTo, flipColor = GREEN }) => {
  const sp = inOut(lin(f, safeAt, safeAt + 14));
  const glow = safeGlowAt === undefined ? 0 : clamp((f - safeGlowAt) / 8) * (0.7 + 0.3 * Math.sin((f - safeGlowAt) * 0.3));
  const flip = flipAt === undefined ? 0 : lin(f, flipAt, flipAt + 12);
  const showFlip = flip >= 0.5;
  const scaleY = Math.abs(Math.cos(flip * Math.PI));
  const lw = Math.min(j.w - 24, 440);
  const text = showFlip ? flipTo ?? label : label;
  const color = showFlip ? flipColor : labelColor;
  const fs = Math.max(56, Math.min(76, Math.floor((lw - 30) / ((text?.length ?? 1) * 0.72))));
  return (
    <div style={{ position: "absolute", left: j.x - j.w / 2, top: j.bottom - j.h, width: j.w, height: j.h }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 46, bottom: 0, borderRadius: "48px 48px 40px 40px", border: "6px solid rgba(255,255,255,0.55)", boxShadow: "inset 10px 0 18px rgba(255,255,255,0.35), inset -12px 0 22px rgba(70,110,120,0.35), 0 2px 0 rgba(255,255,255,0.4)" }} />
      <div style={{ position: "absolute", left: "9%", top: 90, width: "7%", bottom: 40, borderRadius: 20, background: "linear-gradient(90deg, rgba(255,255,255,0.0), rgba(255,255,255,0.75), rgba(255,255,255,0.0))" }} />
      <div style={{ position: "absolute", right: "8%", top: 120, width: "3%", bottom: 80, borderRadius: 20, background: "rgba(255,255,255,0.45)" }} />
      <div style={{ position: "absolute", left: 22, right: 22, top: 0, height: 56, borderRadius: 16, background: "linear-gradient(180deg, rgba(255,255,255,0.75), rgba(190,215,220,0.55) 50%, rgba(255,255,255,0.6))", boxShadow: "0 4px 8px rgba(0,0,0,0.12)" }}>
        {[14, 28, 42].map((y) => (
          <div key={y} style={{ position: "absolute", left: 6, right: 6, top: y, height: 3, borderRadius: 2, background: "rgba(120,150,160,0.45)" }} />
        ))}
      </div>
      {safe !== undefined && sp > 0 ? (
        <>
          <div style={{ position: "absolute", left: 16, top: safe - (j.bottom - j.h) - 4, width: (j.w - 32) * sp, height: 8, borderRadius: 4, backgroundImage: `repeating-linear-gradient(90deg, ${glow > 0 ? GREEN : "rgba(255,255,255,0.95)"} 0 22px, transparent 22px 36px)`, boxShadow: glow > 0 ? `0 0 ${20 * glow}px ${GREEN}` : "0 0 4px rgba(0,0,0,0.25)" }} />
        </>
      ) : null}
      {label ? (
        <div style={{ position: "absolute", left: (j.w - lw) / 2, width: lw, top: j.h * labelY, display: "flex", justifyContent: "center", transform: `scaleY(${scaleY})` }}>
          <div style={{ width: "100%", textAlign: "center", background: "#FBF6EA", border: `5px solid ${color}`, borderRadius: 14, padding: "8px 0", fontFamily: SANS, fontWeight: 900, fontSize: fs, lineHeight: 1.05, color, boxShadow: "0 8px 16px rgba(0,0,0,0.2)", whiteSpace: "nowrap" }}>{text}</div>
        </div>
      ) : null}
    </div>
  );
};

export const SafeTag: React.FC<{ f: number; at: number; x: number; y: number; text?: string; side?: "left" | "right"; outAt?: number }> = ({ f, at, x, y, text = "SAFE LINE", side = "right", outAt }) => {
  if (f < at) return null;
  const p = backOut(lin(f, at, at + 10));
  const o = outAt === undefined ? 1 : 1 - lin(f, outAt, outAt + 10);
  return (
    <div style={{ position: "absolute", left: side === "right" ? x : x - 320, top: y - 36, width: 320, display: "flex", justifyContent: side === "right" ? "flex-start" : "flex-end", transform: `scale(${p})`, transformOrigin: side === "right" ? "0 50%" : "100% 50%", opacity: o }}>
      <div style={{ background: GREEN, color: "#FFFFFF", fontFamily: SANS, fontWeight: 800, fontSize: 46, padding: "6px 18px", borderRadius: 12, boxShadow: "0 8px 16px rgba(20,80,50,0.25)", whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

const CRACKS = (seed: string, n = 7) =>
  Array.from({ length: n }).map((_, i) => {
    const a = (i / n) * Math.PI * 2 + random(`${seed}-a${i}`) * 0.6;
    const len = 120 + random(`${seed}-l${i}`) * 220;
    const pts: [number, number][] = [[0, 0]];
    const steps = 5;
    for (let s = 1; s <= steps; s++) {
      const k = s / steps;
      const jx = (random(`${seed}-j${i}-${s}`) - 0.5) * 40;
      const jy = (random(`${seed}-k${i}-${s}`) - 0.5) * 40;
      pts.push([Math.cos(a) * len * k + jx, Math.sin(a) * len * k + jy]);
    }
    return pts;
  });

export const Crack: React.FC<{ f: number; at: number; x: number; y: number; seed?: string; scale?: number; clip?: { left: number; top: number; right: number; bottom: number } }> = ({ f, at, x, y, seed = "crack", scale = 1 }) => {
  if (f < at) return null;
  const p = expoOut(lin(f, at, at + 8));
  const lines = CRACKS(seed);
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      {f < at + 10 ? <circle cx={0} cy={0} r={80 + (f - at) * 20} fill="rgba(255,255,255,0.7)" opacity={1 - (f - at) / 10} /> : null}
      {lines.map((pts, i) => {
        const d = `M ${pts.map(([px, py]) => `${px * scale} ${py * scale}`).join(" L ")}`;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke="rgba(30,40,45,0.55)" strokeWidth={7} pathLength={1} strokeDasharray={`${p} 1`} strokeLinejoin="round" />
            <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={3.5} pathLength={1} strokeDasharray={`${p} 1`} strokeLinejoin="round" />
          </g>
        );
      })}
      <circle cx={0} cy={0} r={16 * p} fill="rgba(255,255,255,0.9)" />
    </svg>
  );
};

export const Shards: React.FC<{ f: number; at: number; x: number; y: number; floorY: number; count?: number }> = ({ f, at, x, y, floorY, count = 9 }) => {
  if (f < at) return null;
  const u = f - at;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const vx = (random(`sh-vx${i}`) - 0.3) * 14;
        const vy = -6 - random(`sh-vy${i}`) * 10;
        const g = 1.8;
        const yy = Math.min(floorY - 6, y + vy * u + 0.5 * g * u * u);
        const xx = x + vx * Math.min(u, 30);
        const s = 18 + random(`sh-s${i}`) * 26;
        return <div key={i} style={{ position: "absolute", left: xx, top: yy, width: s, height: s * 0.7, background: "rgba(225,245,250,0.8)", border: "2px solid rgba(255,255,255,0.95)", clipPath: "polygon(0 30%, 60% 0, 100% 70%, 30% 100%)", transform: `rotate(${u * (i % 2 ? 9 : -7)}deg)` }} />;
      })}
    </>
  );
};

export const Sticker: React.FC<{ f: number; at: number; x: number; y: number; text: string; color?: string; rot?: number; size?: number }> = ({ f, at, x, y, text, color = RED, rot = -8, size = 120 }) => {
  if (f < at) return null;
  const p = expoOut(lin(f, at, at + 6));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${1.8 - 0.8 * p})`, opacity: clamp((f - at) / 3) }}>
      <div style={{ background: color, color: "#FFFFFF", fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: "0.04em", padding: `${size * 0.04}px ${size * 0.3}px`, borderRadius: size * 0.18, border: `${size * 0.06}px solid #FFFFFF`, boxShadow: "0 16px 30px rgba(120,20,30,0.35)", whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

export const Caption: React.FC<{ f: number; items: { at: number; text: string; color?: string }[]; outAt?: number; y?: number }> = ({ f, items, outAt, y = 1540 }) => {
  const live = [...items].reverse().find((i) => f >= i.at);
  if (!live || (outAt !== undefined && f >= outAt)) return null;
  const p = expoOut(lin(f, live.at, live.at + 10));
  const size = Math.min(70, Math.floor(880 / (live.text.length * 0.66)));
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, display: "flex", justifyContent: "center" }}>
      <div style={{ background: live.color ?? INK, color: "#FFFFFF", fontFamily: SANS, fontWeight: 800, fontSize: Math.max(56, size), padding: "14px 34px", borderRadius: 999, boxShadow: "0 16px 34px rgba(40,30,20,0.3)", opacity: p, transform: `translateY(${(1 - p) * 24}px)`, whiteSpace: "nowrap" }}>{live.text}</div>
    </div>
  );
};

export const Sparkles: React.FC<{ f: number; at: number; x: number; y: number; spread?: number; color?: string }> = ({ f, at, x, y, spread = 160, color = "#FFFFFF" }) => {
  if (f < at || f > at + 30) return null;
  const p = lin(f, at, at + 30);
  return (
    <>
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const r = spread * expoOut(p);
        const s = 26 * (1 - p);
        return <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * r - s / 2, top: y + Math.sin(a) * r - s / 2, width: s, height: s, background: color, clipPath: "polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)" }} />;
      })}
    </>
  );
};
