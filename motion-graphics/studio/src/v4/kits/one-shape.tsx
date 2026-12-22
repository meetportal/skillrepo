import React from "react";
import { AbsoluteFill, random, spring } from "remotion";
import { SANS } from "../../lib/brand";
import { ICONS } from "../../lib/icons";
import { clamp, expoOut, inOut, lin } from "../craft";

export const GROUND = "#EEF1F6";
export const INK = "#141828";
export const MUTED = "#7A8196";
export const ACCENT = "#2870BC";
export const HOT = "#F05468";
export const WARM = "#F09C48";
export const GOOD = "#30C898";
export const COOL = "#C3CAD6";
export const FACE = "#FFFFFF";
export const TRACK = "#DCE2EC";

export type Rect = { cx: number; cy: number; w: number; h: number; r?: number; fill?: string; rot?: number };
export type Key = { at: number; shapes: Rect[]; stagger?: number; soft?: boolean };

const SPRING = { damping: 15, stiffness: 120, mass: 0.9 };
const SOFT = { damping: 200, stiffness: 70, mass: 1 };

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

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const blend = (a: Rect, b: Rect, p: number): Rect => ({
  cx: lerp(a.cx, b.cx, p),
  cy: lerp(a.cy, b.cy, p),
  w: Math.max(1, lerp(a.w, b.w, p)),
  h: Math.max(1, lerp(a.h, b.h, p)),
  r: lerp(a.r ?? Math.min(a.w, a.h) / 2, b.r ?? Math.min(b.w, b.h) / 2, clamp(p)),
  fill: mixHex(a.fill ?? ACCENT, b.fill ?? ACCENT, p),
  rot: lerp(a.rot ?? 0, b.rot ?? 0, p),
});

const progress = (f: number, start: number, soft?: boolean) => (f < start ? 0 : spring({ frame: f - start, fps: 30, config: soft ? SOFT : SPRING }));

export const morph = (f: number, keys: Key[], slot: number): Rect => {
  const first = keys[0];
  if (!first) return { cx: 540, cy: 960, w: 600, h: 200 };
  const pick = (k: Key) => k.shapes[slot] ?? k.shapes[k.shapes.length - 1] ?? first.shapes[0]!;
  let from = pick(first);
  let to = from;
  let start = first.at;
  let soft = false;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i]!;
    if (f < k.at) break;
    from = blend(from, to, progress(k.at, start, soft));
    to = pick(k);
    start = k.at + slot * (k.stagger ?? 0);
    soft = !!k.soft;
  }
  return blend(from, to, progress(f, start, soft));
};

export const ease = (f: number, keys: { at: number; v: number }[], len = 24) => {
  let v = keys[0]?.v ?? 0;
  let target = v;
  let start = keys[0]?.at ?? 0;
  for (const k of keys.slice(1)) {
    if (f < k.at) break;
    v = lerp(v, target, inOut(lin(k.at, start, start + len)));
    target = k.v;
    start = k.at;
  }
  return lerp(v, target, inOut(lin(f, start, start + len)));
};

export const press = (f: number, hits: number[], depth = 0.07) => {
  let s = 1;
  for (const h of hits) {
    if (f < h || f > h + 14) continue;
    const k = (f - h) / 14;
    s -= depth * Math.sin(Math.PI * Math.min(1, k * 2.2)) * (1 - k * 0.4);
  }
  return s;
};

export const shake = (f: number, from: number, to: number, amount = 6) => {
  if (f < from || f > to) return [0, 0] as const;
  const k = 1 - (f - from) / Math.max(1, to - from);
  return [(random(`shx${f}`) - 0.5) * 2 * amount * k, (random(`shy${f}`) - 0.5) * 2 * amount * k] as const;
};

export const Ground: React.FC<{ f: number; tint?: string }> = ({ f, tint = "#DCE6F6" }) => {
  const a = f / 30;
  return (
    <AbsoluteFill style={{ background: GROUND, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 540 - 760 + 60 * Math.sin(a * 0.3), top: 900 - 760 + 50 * Math.cos(a * 0.22), width: 1520, height: 1520, borderRadius: "50%", background: `radial-gradient(circle, ${tint} 0%, ${tint}00 65%)` }} />
      <div style={{ position: "absolute", inset: -80, backgroundImage: "radial-gradient(circle, rgba(20,24,40,0.09) 2.4px, transparent 3px)", backgroundSize: "54px 54px", transform: `translate(${(a * 4) % 54}px, ${(a * 6) % 54}px)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(255,255,255,0) 55%, rgba(170,180,200,0.35) 100%)" }} />
    </AbsoluteFill>
  );
};

export const Blob: React.FC<{ rect: Rect; lift?: number; scale?: number; glow?: string; children?: React.ReactNode }> = ({ rect, lift = 1, scale = 1, glow, children }) => {
  const { cx, cy, w, h, r = Math.min(w, h) / 2, fill = ACCENT, rot = 0 } = rect;
  const light = mixHex(fill, "#FFFFFF", 0.16);
  const dark = mixHex(fill, "#000000", 0.08);
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, transform: `rotate(${rot}deg) scale(${scale})` }}>
      <div style={{ position: "absolute", left: w * 0.08, right: w * 0.08, top: h * 0.5, bottom: -24 * lift, borderRadius: r, background: "rgba(20,30,60,0.32)", filter: `blur(${22 + 14 * lift}px)`, opacity: 0.55 }} />
      {glow ? <div style={{ position: "absolute", inset: -40, borderRadius: r + 40, background: `radial-gradient(ellipse at 50% 50%, ${glow} 0%, ${glow}00 70%)` }} /> : null}
      <div style={{ position: "absolute", inset: 0, borderRadius: r, background: `linear-gradient(180deg, ${light} 0%, ${fill} 55%, ${dark} 100%)`, boxShadow: `inset 0 3px 0 rgba(255,255,255,0.35), inset 0 -6px 14px rgba(0,0,0,0.10), 0 2px 4px rgba(20,24,40,0.10)`, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: "6%", right: "6%", top: 0, height: "46%", borderRadius: `${r}px ${r}px ${r * 0.6}px ${r * 0.6}px`, background: "linear-gradient(180deg, rgba(255,255,255,0.22), rgba(255,255,255,0))" }} />
        {children}
      </div>
    </div>
  );
};

const EXTRA: Record<string, readonly string[]> = {
  send: ["M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z", "m21.854 2.147-10.94 10.939"],
  gauge: ["m12 14 4-4", "M3.34 19a10 10 0 1 1 17.32 0"],
};

export type GlyphName = keyof typeof ICONS | keyof typeof EXTRA;

export const Glyph: React.FC<{ name: GlyphName; size: number; color: string; stroke?: number }> = ({ name, size, color, stroke = 2.3 }) => {
  const paths = (ICONS as Record<string, readonly string[]>)[name] ?? EXTRA[name] ?? [];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", flexShrink: 0 }}>
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
};

export const vis = (f: number, from: number, to = Infinity, fade = 8) => clamp(Math.min((f - from) / fade, (to - f) / fade));

export const Label: React.FC<{ f: number; from: number; to?: number; icon?: GlyphName; text: string; size?: number; color?: string }> = ({ f, from, to = Infinity, icon, text, size = 76, color = "#FFFFFF" }) => {
  const o = vis(f, from, to, 7);
  if (o <= 0) return null;
  const p = expoOut(lin(f, from, from + 16));
  const out = f > to - 7 ? lin(f, to - 7, to) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: size * 0.32, opacity: o, transform: `translateY(${(1 - p) * 26 - out * 18}px)`, filter: p < 0.9 ? `blur(${(1 - p) * 6}px)` : undefined }}>
      {icon ? <Glyph name={icon} size={size * 0.92} color={color} stroke={2.4} /> : null}
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: "-0.02em", color, whiteSpace: "nowrap", lineHeight: 1 }}>{text}</div>
    </div>
  );
};

export type Line = { at: number; text: string; accent?: string };

export const Headline: React.FC<{ f: number; items: Line[]; top?: number; size?: number; outAt?: number; accent?: string }> = ({ f, items, top = 290, size = 128, outAt, accent = ACCENT }) => {
  const idx = items.reduce((acc, it, i) => (f >= it.at ? i : acc), -1);
  if (idx < 0) return null;
  const render = (it: Line, leaving: number) => {
    const words = it.text.split(" ");
    return (
      <div style={{ position: "absolute", left: 60, right: 60, top, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.06, letterSpacing: "-0.035em", color: INK, opacity: 1 - leaving, transform: `translateY(${-leaving * 40}px)`, filter: leaving > 0.05 ? `blur(${leaving * 8}px)` : undefined }}>
        {words.map((w, i) => {
          const hl = w.startsWith("*");
          const p = expoOut(lin(f, it.at + i * 3, it.at + i * 3 + 18));
          return (
            <span key={i} style={{ display: "inline-block", margin: "0 0.12em", opacity: clamp((f - it.at - i * 3) / 6), transform: `translateY(${(1 - p) * 34}px)`, color: hl ? it.accent ?? accent : INK }}>
              {w.replace(/\*/g, "")}
            </span>
          );
        })}
      </div>
    );
  };
  const cur = items[idx]!;
  const prev = items[idx - 1];
  const leavingPrev = lin(f, cur.at - 2, cur.at + 6);
  const gone = outAt === undefined ? 0 : lin(f, outAt, outAt + 10);
  return (
    <>
      {prev && leavingPrev < 1 ? render(prev, leavingPrev) : null}
      {render(cur, gone)}
    </>
  );
};

export const Status: React.FC<{ f: number; items: { at: number; text: string; color: string }[]; y?: number; outAt?: number }> = ({ f, items, y = 1530, outAt }) => {
  const live = [...items].reverse().find((i) => f >= i.at);
  if (!live) return null;
  const p = expoOut(lin(f, live.at, live.at + 14));
  const gone = outAt === undefined ? 0 : lin(f, outAt, outAt + 10);
  const pulse = 0.5 + 0.5 * Math.sin(f / 5);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, display: "flex", justifyContent: "center", opacity: 1 - gone }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "22px 44px", borderRadius: 999, background: "rgba(255,255,255,0.78)", boxShadow: "0 10px 30px rgba(20,24,40,0.08), inset 0 0 0 2px rgba(20,24,40,0.05)", transform: `scale(${0.94 + 0.06 * p})`, opacity: 0.4 + 0.6 * p }}>
        <div style={{ position: "relative", width: 26, height: 26 }}>
          <div style={{ position: "absolute", inset: -10 * pulse, borderRadius: "50%", background: live.color, opacity: 0.25 * (1 - pulse) }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: live.color }} />
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 56, color: INK, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>{live.text}</div>
      </div>
    </div>
  );
};

export type CursorKey = { at: number; x: number; y: number };

export const Cursor: React.FC<{ f: number; path: CursorKey[]; clicks?: number[]; from: number; to: number; size?: number }> = ({ f, path, clicks = [], from, to, size = 140 }) => {
  if (f < from || f > to + 10) return null;
  const x = ease(f, path.map((k) => ({ at: k.at, v: k.x })), 16);
  const y = ease(f, path.map((k) => ({ at: k.at, v: k.y })), 16);
  const s = press(f, clicks, 0.16);
  const o = clamp(Math.min((f - from) / 6, (to + 10 - f) / 10));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: size, height: size, opacity: o, transform: `scale(${s})`, transformOrigin: "0 0", zIndex: 20 }}>
      <svg viewBox="0 0 24 24" width={size} height={size} style={{ overflow: "visible", filter: "drop-shadow(0 8px 10px rgba(20,24,40,0.3))" }}>
        <path d="M3 2 L3 19 L7.6 14.8 L10.6 21.6 L13.6 20.3 L10.7 13.6 L17 13.4 Z" fill={INK} stroke="#FFFFFF" strokeWidth={1.4} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

export const Ring: React.FC<{ f: number; at: number; cx: number; cy: number; w: number; h: number; color?: string; dur?: number }> = ({ f, at, cx, cy, w, h, color = ACCENT, dur = 26 }) => {
  const p = lin(f, at, at + dur);
  if (p <= 0 || p >= 1) return null;
  const e = expoOut(p);
  const grow = 1 + 0.35 * e;
  return <div style={{ position: "absolute", left: cx - (w * grow) / 2, top: cy - (h * grow) / 2, width: w * grow, height: h * grow, borderRadius: Math.min(w, h) * grow, border: `6px solid ${color}`, opacity: 0.7 * (1 - p), pointerEvents: "none" }} />;
};

export const Embers: React.FC<{ f: number; from: number; to: number; rect: Rect; count?: number }> = ({ f, from, to, rect, count = 26 }) => {
  if (f < from || f > to + 40) return null;
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const life = 34 + random(`el${i}`) * 26;
        const birth = from + random(`eb${i}`) * 40;
        const cycle = (f - birth) % life;
        const age = f - birth;
        if (age < 0 || f - cycle > to) return null;
        const k = cycle / life;
        const x = rect.cx + (random(`ex${i}`) - 0.5) * rect.w * 0.9 + Math.sin(k * 6 + i) * 14;
        const y = rect.cy - rect.h * 0.35 - k * (220 + random(`ey${i}`) * 160);
        const s = (10 + random(`es${i}`) * 14) * (1 - k * 0.7);
        return <div key={i} style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: "50%", background: i % 3 === 0 ? "#FFD27A" : WARM, boxShadow: `0 0 ${s}px ${WARM}`, opacity: (1 - k) * 0.9 }} />;
      })}
    </>
  );
};

export const Fill: React.FC<{ value: number; color?: string; track?: string; radius: number }> = ({ value, color = ACCENT, track = TRACK, radius }) => (
  <div style={{ position: "absolute", inset: 18, borderRadius: Math.max(0, radius - 18), background: track, overflow: "hidden", boxShadow: "inset 0 4px 10px rgba(20,24,40,0.12)" }}>
    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${clamp(value) * 100}%`, borderRadius: Math.max(0, radius - 18), background: `linear-gradient(90deg, ${mixHex(color, "#FFFFFF", 0.25)}, ${color})` }} />
  </div>
);

const arc = (a0: number, a1: number, r: number) => {
  const p = (a: number) => [50 + r * Math.cos(((a - 90) * Math.PI) / 180), 50 + r * Math.sin(((a - 90) * Math.PI) / 180)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};

export const Dial: React.FC<{ f: number; at: number; value: number; limit?: number; label?: string; color?: string }> = ({ f, at, value, limit = 0.72, label, color = ACCENT }) => {
  const show = expoOut(lin(f, at, at + 18));
  const span = 260;
  const a0 = -span / 2;
  const ang = (v: number) => a0 + span * v;
  const needle = ang(value);
  return (
    <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 0, opacity: show, transform: `scale(${0.9 + 0.1 * show})` }}>
      <path d={arc(a0, a0 + span, 38)} stroke={TRACK} strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d={arc(a0, ang(limit), 38)} stroke={GOOD} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.9} pathLength={1} strokeDasharray={`${expoOut(lin(f, at + 4, at + 24))} 2`} />
      <path d={arc(ang(limit) + 4, a0 + span, 38)} stroke={HOT} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.85 * show} />
      {Array.from({ length: 11 }, (_, i) => {
        const a = ((ang(i / 10) - 90) * Math.PI) / 180;
        return <line key={i} x1={50 + 29 * Math.cos(a)} y1={50 + 29 * Math.sin(a)} x2={50 + 32 * Math.cos(a)} y2={50 + 32 * Math.sin(a)} stroke={MUTED} strokeWidth={1.1} strokeLinecap="round" opacity={0.6} />;
      })}
      <g transform={`rotate(${needle} 50 50)`}>
        <path d="M 48.6 50 L 50 18 L 51.4 50 Z" fill={INK} />
      </g>
      <circle cx={50} cy={50} r={5} fill={INK} />
      <circle cx={50} cy={50} r={2} fill={color} />
      {label ? (
        <text x={50} y={74} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={9.5} fill={GOOD} letterSpacing={0.4}>
          {label}
        </text>
      ) : null}
    </svg>
  );
};

export const Check: React.FC<{ f: number; at: number; color?: string; stroke?: number }> = ({ f, at, color = "#FFFFFF", stroke = 9 }) => {
  const p = expoOut(lin(f, at, at + 16));
  return (
    <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: "22%" }}>
      <path d="M 18 54 L 40 75 L 83 28" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 2`} />
    </svg>
  );
};

export const stage = (f: number, shots: { at: number; s: number; x?: number; y?: number; r?: number }[], len = 30) => {
  const s = ease(f, shots.map((k) => ({ at: k.at, v: k.s })), len);
  const x = ease(f, shots.map((k) => ({ at: k.at, v: k.x ?? 540 })), len);
  const y = ease(f, shots.map((k) => ({ at: k.at, v: k.y ?? 960 })), len);
  const r = ease(f, shots.map((k) => ({ at: k.at, v: k.r ?? 0 })), len);
  return `translate(540px, 960px) rotate(${r}deg) scale(${s}) translate(${-x}px, ${-y}px)`;
};
