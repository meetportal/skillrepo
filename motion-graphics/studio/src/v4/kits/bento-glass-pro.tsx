import React from "react";
import { AbsoluteFill, Img, random, spring, staticFile } from "remotion";
import { EASE, FONT, P } from "./premium";

export type Rect = { x: number; y: number; w: number; h: number };
export type Cam = { s: number; x: number; y: number };
export type CamKey = { at: number; dur?: number; s: number; x: number; y: number; dip?: number; drift?: number };
export type Material = "glass" | "silver" | "graphite" | "brand";

export const BG = {
  surface: "#111215",
  surfaceHi: "#1B1C20",
  face: "#1D1F24",
  text: "#F5F5F7",
  mute: "rgba(245,245,247,0.58)",
  faint: "rgba(245,245,247,0.16)",
  dark: "#1A1C21",
  darkMute: "#5B5F69",
  red: "#FF5A55",
  redDeep: "#D63B3B",
  green: "#34C77B",
  greenDeep: "#1E9A5F",
  amber: "#F29A4A",
  blue: "#4C8FE0",
  brand: P.brand,
};

export const RADIUS = 46;

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (f: number, a: number, b: number, ease = EASE.out) => ease(clamp01((f - a) / Math.max(1, b - a)));
export const pop = (f: number, at: number) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping: 13, stiffness: 210, mass: 0.7 } }));
export const soft = (f: number, at: number) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping: 200, stiffness: 140, mass: 1 } }));

export const camAt = (f: number, keys: CamKey[]): Cam => {
  let cur: Cam = { s: keys[0]!.s, x: keys[0]!.x, y: keys[0]!.y };
  let held = keys[0]!;
  for (const k of keys) {
    if (f < k.at) break;
    const dur = k.dur ?? 40;
    const p = clamp01((f - k.at) / dur);
    const e = EASE.inOut(p);
    const dip = 1 - (k.dip ?? 0) * Math.sin(Math.PI * p);
    const from = cur;
    cur = { s: lerp(from.s, k.s, e) * dip, x: lerp(from.x, k.x, e), y: lerp(from.y, k.y, e) };
    if (p >= 1) cur = { s: k.s, x: k.x, y: k.y };
    held = k;
  }
  const hold = Math.max(0, f - held.at - (held.dur ?? 40));
  if (held.drift && hold > 0) cur = { ...cur, s: cur.s * (1 + held.drift * hold) };
  return cur;
};

export const camCss = (c: Cam) => `translate(540px, 960px) scale(${c.s}) translate(${-c.x}px, ${-c.y}px)`;

export const toScreen = (r: Rect, c: Cam): Rect => ({ x: 540 + (r.x - c.x) * c.s, y: 960 + (r.y - c.y) * c.s, w: r.w * c.s, h: r.h * c.s });

export const visitCam = (r: Rect, s: number, screenY = 730): Omit<CamKey, "at"> => ({ s, x: r.x + r.w / 2, y: r.y + r.h / 2 + (960 - screenY) / s });

export const fitScale = (r: Rect, maxW = 940, maxH = 860) => Math.min(maxW / r.w, maxH / r.h);

export const Preload: React.FC<{ extra?: string[] }> = ({ extra = [] }) => (
  <div style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
    {[...Array.from({ length: 6 }, (_, i) => `r6/grain-${i}.png`), "logos/mailinfra-logo-white.svg", "logos/mailinfra-icon-white.svg", ...extra].map((src) => (
      <Img key={src} src={staticFile(src)} style={{ width: 1, height: 1 }} />
    ))}
  </div>
);

export const Surface: React.FC<{ cam: Cam }> = ({ cam }) => {
  const px = (cam.x - 500) * 0.06;
  const py = (cam.y - 800) * 0.05;
  return (
    <AbsoluteFill style={{ background: BG.surface, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 90% 60% at ${22 - px * 0.05}% ${8 - py * 0.03}%, rgba(255,246,232,0.16) 0%, rgba(255,246,232,0.05) 38%, rgba(0,0,0,0) 70%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(${118}deg, rgba(255,255,255,0) ${30 - px * 0.08}%, rgba(255,255,255,0.035) ${42 - px * 0.08}%, rgba(255,255,255,0) ${54 - px * 0.08}%)`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 120% 80% at 70% 110%, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 60%)" }} />
    </AbsoluteFill>
  );
};

const faceFill = (m: Material) => {
  if (m === "silver")
    return "repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 1px, rgba(0,0,0,0.025) 1px, rgba(0,0,0,0.025) 3px), linear-gradient(160deg, #F1F2F5 0%, #D6D9DF 42%, #BCC0C8 100%)";
  if (m === "graphite")
    return "repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, rgba(0,0,0,0.04) 1px, rgba(0,0,0,0.04) 3px), linear-gradient(160deg, #4B4F58 0%, #34373E 48%, #26282D 100%)";
  if (m === "brand") return "linear-gradient(160deg, #3C86D6 0%, #2870BC 45%, #1D5A9E 100%)";
  return "linear-gradient(155deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.06) 38%, rgba(255,255,255,0.035) 70%, rgba(255,255,255,0.07) 100%), #1E2025";
};

const edgeFill = (m: Material) => {
  if (m === "silver") return "linear-gradient(180deg, #A9ADB5 0%, #7D818A 100%)";
  if (m === "brand") return "linear-gradient(180deg, #1B4F8C 0%, #123A68 100%)";
  return "linear-gradient(180deg, #3A3D44 0%, #17181C 100%)";
};

export const GlassTile: React.FC<{
  r: Rect;
  material?: Material;
  lift?: number;
  dim?: number;
  glow?: string;
  glowAmt?: number;
  sheen?: number;
  radius?: number;
  children?: React.ReactNode;
}> = ({ r, material = "glass", lift = 0, dim = 0, glow = BG.green, glowAmt = 0, sheen = -1, radius = RADIUS, children }) => {
  const depth = 12 + lift * 8;
  const up = lift * 6;
  const shadow = `${18 + lift * 14}px ${30 + lift * 24}px ${60 + lift * 40}px rgba(0,0,0,${0.55 + lift * 0.1}), 4px 8px 14px rgba(0,0,0,0.4)`;
  const rim = material === "silver" ? "inset 0 2px 0 rgba(255,255,255,0.9), inset 0 -2px 0 rgba(0,0,0,0.18), inset 2px 0 0 rgba(255,255,255,0.5)" : "inset 0 1.5px 0 rgba(255,255,255,0.26), inset 0 -2px 0 rgba(0,0,0,0.45), inset 1.5px 0 0 rgba(255,255,255,0.1)";
  const glowRing = glowAmt > 0 ? `, 0 0 ${40 * glowAmt}px ${6 * glowAmt}px ${glow}${Math.round(glowAmt * 110).toString(16).padStart(2, "0")}, inset 0 0 0 ${3 * glowAmt}px ${glow}` : "";
  return (
    <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h }}>
      <div style={{ position: "absolute", left: 2, top: depth, width: r.w, height: r.h, borderRadius: radius, background: edgeFill(material), boxShadow: shadow }} />
      <div
        style={{
          position: "absolute",
          left: -up * 0.4,
          top: -up,
          width: r.w,
          height: r.h,
          borderRadius: radius,
          background: faceFill(material),
          boxShadow: rim + glowRing,
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 70% at 12% 0%, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 60%)" }} />
        {sheen > -0.5 && sheen < 1.5 ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(115deg, rgba(255,255,255,0) ${sheen * 140 - 30}%, rgba(255,255,255,0.14) ${sheen * 140 - 18}%, rgba(255,255,255,0) ${sheen * 140 - 6}%)`,
            }}
          />
        ) : null}
        {children}
        {dim > 0 ? <div style={{ position: "absolute", inset: 0, background: `rgba(9,10,12,${dim})` }} /> : null}
      </div>
    </div>
  );
};

export const EmptySlot: React.FC<{ f: number; r: Rect; dim?: number; radius?: number }> = ({ f, r, dim = 0, radius = RADIUS }) => {
  const breathe = 0.5 + 0.5 * Math.sin(f / 13);
  return (
    <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: radius, background: "linear-gradient(160deg, #0B0C0E 0%, #121317 100%)", boxShadow: "inset 10px 16px 30px rgba(0,0,0,0.75), inset -2px -2px 0 rgba(255,255,255,0.06)", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 18, borderRadius: radius - 16, border: `3px dashed rgba(245,245,247,${0.16 + breathe * 0.14})` }} />
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 120, height: 120, marginLeft: -60, marginTop: -60, borderRadius: 60, background: `radial-gradient(circle, rgba(255,255,255,${0.05 + breathe * 0.05}) 0%, rgba(255,255,255,0) 70%)` }} />
      <svg width={84} height={84} viewBox="0 0 84 84" style={{ position: "absolute", left: r.w / 2 - 42, top: r.h / 2 - 42, opacity: 0.32 + breathe * 0.2 }}>
        <path d="M42 18 V66 M18 42 H66" stroke="#F5F5F7" strokeWidth={6} strokeLinecap="round" />
      </svg>
      {dim > 0 ? <div style={{ position: "absolute", inset: 0, background: `rgba(9,10,12,${dim * 0.6})` }} /> : null}
    </div>
  );
};

export const Label: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; weight?: number; family?: string; spacing?: string; style?: React.CSSProperties }> = ({ x, y, text, size = 44, color = BG.text, weight = 600, family = FONT.ui, spacing = "-0.01em", style }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: family, fontSize: size, fontWeight: weight, color, letterSpacing: spacing, lineHeight: 1.1, whiteSpace: "nowrap", ...style }}>{text}</div>
);

export const LitWords: React.FC<{ f: number; words: { text: string; at: number }[]; size: number; dim?: string; color?: string; weight?: number; lineHeight?: number; width?: number }> = ({ f, words, size, dim = "rgba(245,245,247,0.26)", color = BG.text, weight = 680, lineHeight = 1.04, width }) => (
  <div style={{ fontFamily: FONT.display, fontSize: size, fontWeight: weight, letterSpacing: "-0.045em", lineHeight, width }}>
    {words.map((wd, i) => {
      const p = prog(f, wd.at - 2, wd.at + 6);
      return (
        <span key={i} style={{ color: p > 0.5 ? color : dim, display: "inline-block", marginRight: "0.24em", transform: `translateY(${(1 - p) * 4}px)`, opacity: 0.6 + p * 0.4 }}>
          {wd.text}
        </span>
      );
    })}
  </div>
);

export const Building: React.FC<{ x: number; y: number; w?: number; h?: number; lit?: number }> = ({ x, y, w = 170, h = 220, lit = 1 }) => {
  const cols = 3;
  const rows = Math.max(1, Math.floor((h - 76) / 36));
  return (
    <svg width={w + 20} height={h + 20} viewBox={`0 0 ${w + 20} ${h + 20}`} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
      <defs>
        <linearGradient id="bld-face" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E9EBEF" />
          <stop offset="0.55" stopColor="#B8BCC4" />
          <stop offset="1" stopColor="#8E939C" />
        </linearGradient>
        <linearGradient id="bld-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7C818A" />
          <stop offset="1" stopColor="#4C5058" />
        </linearGradient>
      </defs>
      <rect x={14} y={18} width={w} height={h} rx={16} fill="rgba(0,0,0,0.45)" />
      <path d={`M${w - 6} 8 L${w + 12} 20 L${w + 12} ${h + 6} L${w - 6} ${h - 4} Z`} fill="url(#bld-side)" />
      <rect x={0} y={0} width={w} height={h} rx={14} fill="url(#bld-face)" />
      <rect x={0} y={0} width={w} height={3} rx={1.5} fill="rgba(255,255,255,0.9)" />
      {Array.from({ length: rows * cols }, (_, i) => {
        const c = i % cols;
        const rr = Math.floor(i / cols);
        const on = random(`win${i}`) > 0.35;
        const ww = (w - 44) / cols - 8;
        return <rect key={i} x={22 + c * (ww + 12)} y={22 + rr * 36} width={ww} height={24} rx={5} fill={on ? `rgba(255,196,120,${0.55 + 0.4 * lit})` : "#5F646D"} />;
      })}
      <rect x={w / 2 - 22} y={h - 50} width={44} height={50} rx={8} fill="#3E424A" />
      <rect x={w / 2 - 22} y={h - 50} width={44} height={4} fill="rgba(255,255,255,0.4)" />
    </svg>
  );
};

export const Envelope: React.FC<{ x: number; y: number; w?: number; h?: number; rot?: number; label?: string; tint?: string; ink?: string; opacity?: number }> = ({ x, y, w = 214, h = 132, rot = 0, label, tint = "#F6F3EC", ink = "#2A2B30", opacity = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg)`, opacity, borderRadius: 12, background: `linear-gradient(170deg, ${tint} 0%, #E2DDD2 100%)`, boxShadow: "6px 10px 18px rgba(0,0,0,0.45), inset 0 1.5px 0 rgba(255,255,255,0.9)", overflow: "hidden" }}>
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0 }}>
      <path d={`M2 4 L${w / 2} ${h * 0.5} L${w - 2} 4`} fill="none" stroke="rgba(40,36,30,0.22)" strokeWidth={3} strokeLinejoin="round" />
    </svg>
    {label ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, textAlign: "center", fontFamily: FONT.ui, fontWeight: 650, fontSize: 40, color: ink, letterSpacing: "-0.01em" }}>{label}</div> : null}
  </div>
);

export const Strike: React.FC<{ p: number; color?: string; thick?: number }> = ({ p, color = BG.red, thick = 7 }) => (
  <div style={{ position: "absolute", left: -6, right: -6, top: "54%", height: thick, marginTop: -thick / 2, borderRadius: thick, background: color, transformOrigin: "0 50%", transform: `scaleX(${p}) rotate(-2deg)`, boxShadow: `0 0 12px ${color}88` }} />
);

export const Badge: React.FC<{ x: number; y: number; p: number; text: string | string[]; bg: string; color: string; size?: number; glow?: string; align?: "left" | "center" }> = ({ x, y, p, text, bg, color, size = 40, glow, align = "left" }) => {
  if (p <= 0.001) return null;
  const lines = Array.isArray(text) ? text : [text];
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${0.7 + 0.3 * p})`,
        transformOrigin: "0 50%",
        opacity: clamp01(p * 1.6),
        padding: `${size * 0.32}px ${size * 0.55}px`,
        borderRadius: size * 0.7,
        background: bg,
        color,
        fontFamily: FONT.ui,
        fontWeight: 650,
        fontSize: size,
        letterSpacing: "-0.01em",
        lineHeight: 1.12,
        textAlign: align,
        whiteSpace: "nowrap",
        boxShadow: `4px 8px 18px rgba(0,0,0,0.35)${glow ? `, 0 0 26px ${glow}` : ""}`,
      }}
    >
      {lines.map((l, i) => (
        <div key={i}>{l}</div>
      ))}
    </div>
  );
};

export const Globe: React.FC<{ x: number; y: number; size?: number; color?: string }> = ({ x, y, size = 56, color = BG.dark }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y }}>
    <circle cx={12} cy={12} r={9.5} fill="none" stroke={color} strokeWidth={1.8} />
    <ellipse cx={12} cy={12} rx={4.2} ry={9.5} fill="none" stroke={color} strokeWidth={1.6} />
    <path d="M2.8 9 H21.2 M2.8 15 H21.2" stroke={color} strokeWidth={1.6} />
  </svg>
);

export const TypedLine: React.FC<{ f: number; text: string; at: number; end: number; size?: number; color?: string; caret?: string; weight?: number }> = ({ f, text, at, end, size = 44, color = BG.dark, caret = BG.brand, weight = 650 }) => {
  const n = Math.round(clamp01((f - at) / Math.max(1, end - at)) * text.length);
  const blink = f < at || f > end + 6 ? Math.floor(f / 15) % 2 === 0 : true;
  return (
    <div style={{ fontFamily: FONT.ui, fontWeight: weight, fontSize: size, color, letterSpacing: "-0.015em", whiteSpace: "nowrap", display: "flex", alignItems: "center", height: size * 1.25 }}>
      <span>{text.slice(0, n)}</span>
      <span style={{ display: "inline-block", width: 4, height: size * 1.05, marginLeft: 3, borderRadius: 2, background: caret, opacity: blink && f < end + 30 ? 1 : 0 }} />
    </div>
  );
};

export const Toggle: React.FC<{ x: number; y: number; on: number; w?: number; h?: number }> = ({ x, y, on, w = 128, h = 70 }) => {
  const knob = h - 10;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: h / 2, background: on > 0.5 ? `linear-gradient(180deg, #3FD487 0%, ${BG.greenDeep} 100%)` : "linear-gradient(180deg, #2B2D33 0%, #3A3D44 100%)", boxShadow: on > 0.5 ? `inset 0 2px 4px rgba(0,0,0,0.25), 0 0 ${24 * on}px rgba(52,199,123,${0.55 * on})` : "inset 0 3px 6px rgba(0,0,0,0.55), inset 0 -1px 0 rgba(255,255,255,0.08)" }}>
      <div
        style={{
          position: "absolute",
          top: 5,
          left: 5 + on * (w - knob - 10),
          width: knob,
          height: knob,
          borderRadius: knob / 2,
          background: "radial-gradient(circle at 35% 30%, #FFFFFF 0%, #E3E5E9 45%, #A9AEB6 100%)",
          boxShadow: "2px 4px 8px rgba(0,0,0,0.45), inset 0 -2px 3px rgba(0,0,0,0.15)",
        }}
      />
    </div>
  );
};

export const Check: React.FC<{ x: number; y: number; p: number; size?: number; color?: string; bg?: string }> = ({ x, y, p, size = 52, color = "#FFFFFF", bg = BG.green }) => {
  if (p <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: size / 2, background: bg, transform: `scale(${p})`, boxShadow: `0 0 18px ${bg}aa, 2px 4px 8px rgba(0,0,0,0.35)` }}>
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path d="M6.5 12.5 L10.3 16.2 L17.6 8.4" fill="none" stroke={color} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={20} strokeDashoffset={20 * (1 - clamp01(p * 1.3 - 0.2))} />
      </svg>
    </div>
  );
};

const arcPt = (cx: number, cy: number, r: number, deg: number) => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)] as const;
const arcPath = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const [x0, y0] = arcPt(cx, cy, r, a0);
  const [x1, y1] = arcPt(cx, cy, r, a1);
  const large = Math.abs(a0 - a1) > 180 ? 1 : 0;
  return `M${x0} ${y0} A${r} ${r} 0 ${large} 1 ${x1} ${y1}`;
};

export const LimitDial: React.FC<{ x: number; y: number; r?: number; needle: number; limit?: number; flash?: number }> = ({ x, y, r = 168, needle, limit = 0.74, flash = 0 }) => {
  const A0 = 210;
  const SWEEP = 240;
  const ang = (t: number) => A0 - SWEEP * t;
  const size = r * 2 + 80;
  const c = size / 2;
  const [mx, my] = arcPt(c, c, r + 22, ang(limit));
  const [mx2, my2] = arcPt(c, c, r - 26, ang(limit));
  const na = ang(needle);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: "absolute", left: x - c, top: y - c, overflow: "visible" }}>
      <defs>
        <radialGradient id="dial-face" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#2E3137" />
          <stop offset="1" stopColor="#141518" />
        </radialGradient>
        <radialGradient id="dial-hub" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.5" stopColor="#C9CDD3" />
          <stop offset="1" stopColor="#7E838C" />
        </radialGradient>
        <linearGradient id="dial-needle" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#B8BDC5" />
          <stop offset="1" stopColor="#FFFFFF" />
        </linearGradient>
      </defs>
      <circle cx={c + 6} cy={c + 10} r={r + 34} fill="rgba(0,0,0,0.45)" />
      <circle cx={c} cy={c} r={r + 34} fill="url(#dial-face)" stroke="rgba(255,255,255,0.14)" strokeWidth={2} />
      <path d={arcPath(c, c, r, ang(0), ang(1))} fill="none" stroke="rgba(0,0,0,0.6)" strokeWidth={26} strokeLinecap="round" />
      <path d={arcPath(c, c, r, ang(0), ang(limit))} fill="none" stroke={BG.green} strokeOpacity={0.85} strokeWidth={18} strokeLinecap="round" />
      <path d={arcPath(c, c, r, ang(limit + 0.03), ang(1))} fill="none" stroke={BG.redDeep} strokeOpacity={0.55} strokeWidth={18} strokeLinecap="round" />
      {Array.from({ length: 25 }, (_, i) => {
        const t = i / 24;
        const major = i % 4 === 0;
        const [ax, ay] = arcPt(c, c, r - 24, ang(t));
        const [bx, by] = arcPt(c, c, r - (major ? 50 : 38), ang(t));
        return <line key={i} x1={ax} y1={ay} x2={bx} y2={by} stroke="rgba(245,245,247,0.55)" strokeWidth={major ? 4 : 2} strokeLinecap="round" />;
      })}
      <line x1={mx} y1={my} x2={mx2} y2={my2} stroke={flash > 0 ? "#FFB37A" : BG.red} strokeWidth={9} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 ${6 + flash * 14}px ${BG.red})` }} />
      <circle cx={mx} cy={my} r={11 + flash * 4} fill={BG.red} />
      <g transform={`rotate(${-na} ${c} ${c})`}>
        <path d={`M${c - 26} ${c - 7} L${c + r - 22} ${c - 2} L${c + r - 22} ${c + 2} L${c - 26} ${c + 7} Z`} fill="url(#dial-needle)" style={{ filter: "drop-shadow(3px 6px 5px rgba(0,0,0,0.55))" }} />
      </g>
      <circle cx={c} cy={c} r={30} fill="url(#dial-hub)" style={{ filter: "drop-shadow(2px 5px 6px rgba(0,0,0,0.55))" }} />
      <circle cx={c} cy={c} r={30} fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth={1} />
      <circle cx={c} cy={c} r={20} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={1} />
      <circle cx={c} cy={c} r={12} fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth={1} />
    </svg>
  );
};

export type DayStack = { day: string; count: number; at: number };

export const WarmupColumns: React.FC<{ f: number; x: number; y: number; w: number; h: number; days: DayStack[]; curveFrom: number; curveTo: number; envH?: number }> = ({ f, x, y, w, h, days, curveFrom, curveTo, envH = 26 }) => {
  const colW = w / days.length;
  const base = h - 62;
  const gap = 7;
  const tops = days.map((d) => base - d.count * (envH + gap) - 10);
  const pts = days.map((_, i) => [colW * i + colW / 2, tops[i]! - 12] as const);
  let d = `M${pts[0]![0]} ${pts[0]![1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]!;
    const [x1, y1] = pts[i]!;
    const mx = (x0 + x1) / 2;
    d += ` C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}`;
  }
  const cp = prog(f, curveFrom, curveTo, EASE.inOut);
  const len = 900;
  const headIdx = cp * (pts.length - 1);
  const hi = Math.min(pts.length - 2, Math.floor(headIdx));
  const ht = headIdx - hi;
  const hx = lerp(pts[hi]![0], pts[hi + 1]![0], ht);
  const hy = lerp(pts[hi]![1], pts[hi + 1]![1], EASE.inOut(ht));
  const warm = ["#B7A089", "#D9A06A", "#ED9A52", "#F38A3E", "#F7752F"];
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      {days.map((dd, i) => {
        const cx = colW * i + colW / 2;
        return (
          <React.Fragment key={dd.day}>
            <div style={{ position: "absolute", left: cx - 36, top: 6, width: 72, height: base - 2, borderRadius: 22, background: "rgba(255,255,255,0.045)", boxShadow: "inset 2px 4px 8px rgba(0,0,0,0.45), inset 0 -1px 0 rgba(255,255,255,0.06)" }} />
            {Array.from({ length: dd.count }, (_, k) => {
              const p = pop(f, dd.at + k * 3);
              if (p <= 0.001) return null;
              const ey = base - (k + 1) * (envH + gap);
              return (
                <div key={k} style={{ position: "absolute", left: cx - 27, top: ey - (1 - p) * 40, width: 54, height: envH, borderRadius: 7, opacity: clamp01(p * 2), background: `linear-gradient(180deg, ${warm[i]} 0%, ${warm[i]}cc 100%)`, boxShadow: `0 0 ${10 + i * 3}px ${warm[i]}66, inset 0 1.5px 0 rgba(255,255,255,0.55)` }}>
                  <svg width={54} height={envH} viewBox={`0 0 54 ${envH}`} style={{ position: "absolute", left: 0, top: 0 }}>
                    <path d={`M3 3 L27 ${envH * 0.62} L51 3`} fill="none" stroke="rgba(60,30,10,0.35)" strokeWidth={2} strokeLinejoin="round" />
                  </svg>
                </div>
              );
            })}
            <div style={{ position: "absolute", left: cx - 60, width: 120, top: base + 12, textAlign: "center", fontFamily: FONT.ui, fontWeight: 600, fontSize: 40, color: f >= dd.at ? BG.text : BG.mute, letterSpacing: "-0.01em" }}>{dd.day}</div>
          </React.Fragment>
        );
      })}
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d={d} fill="none" stroke="rgba(255,255,255,0.95)" strokeWidth={6} strokeLinecap="round" pathLength={len} strokeDasharray={len} strokeDashoffset={len * (1 - cp)} style={{ filter: "drop-shadow(0 0 8px rgba(255,190,130,0.8))" }} />
        {cp > 0.001 ? <circle cx={hx} cy={hy} r={13} fill="#FFFFFF" style={{ filter: "drop-shadow(0 0 10px rgba(255,170,100,1))" }} /> : null}
      </svg>
    </div>
  );
};

export const ReplyCard: React.FC<{ x: number; y: number; w: number; name: string; subject: string; lines: string[]; p: number }> = ({ x, y, w, name, subject, lines, p }) => {
  if (p <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `translateY(${(1 - p) * 60}px) scale(${0.94 + 0.06 * p})`, transformOrigin: "50% 0%", opacity: clamp01(p * 1.8), borderRadius: 30, padding: "22px 24px 24px", background: "linear-gradient(165deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.08) 100%)", boxShadow: "inset 0 1.5px 0 rgba(255,255,255,0.3), 6px 12px 24px rgba(0,0,0,0.4)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 16, height: 16, borderRadius: 8, background: BG.blue, boxShadow: `0 0 12px ${BG.blue}` }} />
        <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 44, color: BG.text, letterSpacing: "-0.015em", whiteSpace: "nowrap" }}>{name}</div>
      </div>
      <div style={{ fontFamily: FONT.ui, fontWeight: 560, fontSize: 40, color: BG.mute, marginTop: 6, whiteSpace: "nowrap" }}>{subject}</div>
      <div style={{ marginTop: 14 }}>
        {lines.map((l, i) => (
          <div key={i} style={{ fontFamily: FONT.ui, fontWeight: 500, fontSize: 42, color: "rgba(245,245,247,0.92)", lineHeight: 1.2, whiteSpace: "nowrap" }}>
            {l}
          </div>
        ))}
      </div>
    </div>
  );
};

export const MiniGlyph: React.FC<{ kind: "invoice" | "domain" | "warm" | "dial" | "switch" | "reply"; size?: number }> = ({ kind, size = 120 }) => {
  const s = size;
  const stroke = "rgba(245,245,247,0.92)";
  return (
    <svg width={s} height={s} viewBox="0 0 48 48" style={{ overflow: "visible" }}>
      {kind === "invoice" ? (
        <g fill="none" stroke={stroke} strokeWidth={2.4} strokeLinejoin="round">
          <rect x={6} y={13} width={30} height={20} rx={3} />
          <path d="M6 15 L21 25 L36 15" />
          <path d="M12 9 H40 V27" opacity={0.5} />
        </g>
      ) : null}
      {kind === "domain" ? (
        <g fill="none" stroke={stroke} strokeWidth={2.4}>
          <circle cx={24} cy={24} r={15} />
          <ellipse cx={24} cy={24} rx={6.5} ry={15} />
          <path d="M9.5 19 H38.5 M9.5 29 H38.5" />
        </g>
      ) : null}
      {kind === "warm" ? (
        <g fill={BG.amber}>
          <rect x={7} y={30} width={6} height={10} rx={2} opacity={0.6} />
          <rect x={16} y={25} width={6} height={15} rx={2} opacity={0.7} />
          <rect x={25} y={19} width={6} height={21} rx={2} opacity={0.85} />
          <rect x={34} y={12} width={6} height={28} rx={2} />
        </g>
      ) : null}
      {kind === "dial" ? (
        <g fill="none" stroke={stroke} strokeWidth={2.6} strokeLinecap="round">
          <path d="M9 33 A16 16 0 1 1 39 33" />
          <path d="M24 30 L31 19" />
          <circle cx={24} cy={30} r={2.5} fill={stroke} />
          <path d="M36 16 L39 13" stroke={BG.red} strokeWidth={3.4} />
        </g>
      ) : null}
      {kind === "switch" ? (
        <g>
          <rect x={6} y={10} width={20} height={10} rx={5} fill={BG.green} />
          <circle cx={21} cy={15} r={3.6} fill="#fff" />
          <rect x={6} y={28} width={20} height={10} rx={5} fill={BG.green} />
          <circle cx={21} cy={33} r={3.6} fill="#fff" />
          <path d="M31 15 H42 M31 33 H42" stroke={stroke} strokeWidth={2.4} strokeLinecap="round" />
        </g>
      ) : null}
      {kind === "reply" ? (
        <g fill="none" stroke={stroke} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round">
          <rect x={6} y={12} width={36} height={24} rx={4} />
          <path d="M6 14 L24 26 L42 14" />
          <circle cx={39} cy={12} r={5} fill={BG.blue} stroke="none" />
        </g>
      ) : null}
    </svg>
  );
};
