import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, continueRender, delayRender, random, staticFile } from "remotion";
import { SANS } from "../../lib/brand";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";

const slotFonts = delayRender("slot fonts");
loadFont({ family: "SlotMono", url: staticFile("fonts/10-JetBrainsMono-ExtraBold.ttf"), weight: "800" }).then(() => continueRender(slotFonts));

export const MONO = "SlotMono";
export const CHROME = "linear-gradient(180deg, #FFFFFF 0%, #C9D1DB 22%, #8C96A4 48%, #EEF2F6 62%, #6E7886 100%)";
export const CHROME_SIDE = "linear-gradient(90deg, #6E7886 0%, #EEF2F6 30%, #A8B1BD 60%, #FFFFFF 78%, #7A8492 100%)";
export const GOLD = "linear-gradient(180deg, #FFF4C2 0%, #F2C451 30%, #A8701A 55%, #F7D774 75%, #8A5A12 100%)";
export const LOSE = "#E8343F";
export const WIN = "#33D39A";
export const LIGHT = "#FFE8A3";

export type SlotTheme = { body: string; bodyDark: string; bodyLight: string; trim: string; title: string; titleColor: string; glass: string; bulb: string };

export const GAMBLE: SlotTheme = { body: "#A3161F", bodyDark: "#4E070C", bodyLight: "#E0414A", trim: GOLD, title: "ONE DOMAIN", titleColor: "#FFD45C", glass: "#1A0507", bulb: "#FFC64A" };
export const INFRA: SlotTheme = { body: "#1F57A8", bodyDark: "#0A1C3E", bodyLight: "#4A8EDB", trim: CHROME, title: "MAIL INFRA", titleColor: "#FFFFFF", glass: "#06112A", bulb: "#FFFFFF" };

export const M = { x0: 90, x1: 950, cx: 520 };
export const MARQUEE = { x: 130, y: 170, w: 780, h: 290 };
export const WINDOW = { x: 130, y: 500, w: 780, h: 430 };
export const REELS = { x: 155, y: 522, w: 730, h: 386, cell: 230, reelW: 230, gap: 20 };
export const PANEL = { x: 160, y: 975, w: 720, h: 170 };
export const DECK = { y: 1185, h: 150 };
export const TRAY = { x: 210, y: 1395, w: 620, h: 190 };
export const SLOT_MOUTH: [number, number] = [800, 1250];
export const PIVOT: [number, number] = [968, 780];

type Shot = { at: number; x: number; y: number; s: number; r?: number };

export const slotCam = (f: number, shots: Shot[], len = 24, drift = 0.00012) => {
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

export const Shake: React.FC<{ f: number; hits: number[]; amount?: number; len?: number; children: React.ReactNode }> = ({ f, hits, amount = 12, len = 10, children }) => {
  const at = [...hits].reverse().find((h) => f >= h);
  const k = at !== undefined && f < at + len ? (1 - (f - at) / len) * amount : 0;
  const dx = k ? (random(`slot-sx${f}`) - 0.5) * 2 * k : 0;
  const dy = k ? (random(`slot-sy${f}`) - 0.5) * 2 * k : 0;
  return <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px)` }}>{children}</AbsoluteFill>;
};

export const Casino: React.FC<{ f: number; tint?: string }> = ({ f, tint = "#3A0A22" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at 50% 40%, ${tint} 0%, #0B0610 70%)` }}>
    {Array.from({ length: 26 }).map((_, i) => {
      const x = random(`bk-x${i}`) * 1080;
      const y = random(`bk-y${i}`) * 1500;
      const r = 30 + random(`bk-r${i}`) * 70;
      const hue = ["#FF4D6D", "#FFC64A", "#4AC6FF", "#B06BFF"][i % 4];
      const tw = 0.35 + 0.25 * Math.sin(f * 0.08 + i * 1.7);
      return <div key={i} style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: hue, opacity: tw * 0.35, filter: "blur(22px)" }} />;
    })}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1700, bottom: 0, background: "linear-gradient(180deg, #2A0F24 0%, #12060F 100%)" }}>
      <div style={{ position: "absolute", inset: 0, opacity: 0.35, backgroundImage: "radial-gradient(circle at 20px 20px, #FFC64A 4px, transparent 5px), radial-gradient(circle at 0 0, #C2185B 6px, transparent 7px)", backgroundSize: "40px 40px" }} />
    </div>
  </AbsoluteFill>
);

const lerpHex = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + ((pb[i] ?? 0) - v) * t)).join(",")})`;
};
export const mixHex = lerpHex;

type BulbMode = { at: number; mode: "idle" | "lose" | "win" | "off" };

const bulbOn = (f: number, i: number, modes: BulbMode[]) => {
  const m = [...modes].reverse().find((x) => f >= x.at) ?? { at: 0, mode: "idle" as const };
  const since = f - m.at;
  if (m.mode === "off") return { on: 0.15, color: "" };
  if (m.mode === "lose") return { on: Math.floor(since / 4) % 2 === 0 ? 1 : 0.2, color: LOSE };
  if (m.mode === "win") return { on: (i + Math.floor(f / 2)) % 3 === 0 ? 1 : 0.45, color: "" };
  return { on: (i + Math.floor(f / 5)) % 4 === 0 ? 1 : 0.4, color: "" };
};

const Bulb: React.FC<{ x: number; y: number; on: number; color: string; r?: number }> = ({ x, y, on, color, r = 15 }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2 }}>
    <div style={{ position: "absolute", inset: -r * 1.6, borderRadius: "50%", background: `radial-gradient(circle, ${color} 0%, transparent 65%)`, opacity: on * 0.55 }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(circle at 38% 32%, #FFFFFF 0%, ${color} ${28 + (1 - on) * 30}%, ${lerpHex(color.startsWith("#") ? color : "#FFFFFF", "#000000", 0.55)} 100%)`, opacity: 0.35 + 0.65 * on, boxShadow: "0 2px 4px rgba(0,0,0,0.6)" }} />
  </div>
);

export const bulbPoints = (x: number, y: number, w: number, h: number, step = 58) => {
  const pts: [number, number][] = [];
  const nx = Math.round(w / step);
  const ny = Math.round(h / step);
  for (let i = 0; i < nx; i++) pts.push([x + (i * w) / nx, y]);
  for (let i = 0; i < ny; i++) pts.push([x + w, y + (i * h) / ny]);
  for (let i = 0; i < nx; i++) pts.push([x + w - (i * w) / nx, y + h]);
  for (let i = 0; i < ny; i++) pts.push([x, y + h - (i * h) / ny]);
  return pts;
};

export const BulbFrame: React.FC<{ f: number; x: number; y: number; w: number; h: number; theme: SlotTheme; modes: BulbMode[]; step?: number }> = ({ f, x, y, w, h, theme, modes, step }) => (
  <>
    {bulbPoints(x, y, w, h, step).map(([bx, by], i) => {
      const b = bulbOn(f, i, modes);
      return <Bulb key={i} x={bx} y={by} on={b.on} color={b.color || theme.bulb} />;
    })}
  </>
);

export const Cabinet: React.FC<{ f: number; theme: SlotTheme; modes: BulbMode[]; titleScale?: number }> = ({ f, theme, modes, titleScale = 1 }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", left: M.x0 - 20, top: 1690, width: M.x1 - M.x0 + 40, height: 90, borderRadius: "50%", background: "rgba(0,0,0,0.65)", filter: "blur(26px)" }} />
    <div style={{ position: "absolute", left: M.x0, top: 320, width: M.x1 - M.x0, height: 1400, borderRadius: "60px 60px 24px 24px", background: `linear-gradient(90deg, ${theme.bodyDark} 0%, ${theme.body} 14%, ${theme.bodyLight} 46%, ${theme.body} 78%, ${theme.bodyDark} 100%)`, boxShadow: "inset 0 0 0 6px rgba(0,0,0,0.25), 0 40px 80px rgba(0,0,0,0.6)" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "inherit", opacity: 0.18, backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.5) 0 2px, transparent 2px 9px)", mixBlendMode: "overlay" }} />
    </div>
    <div style={{ position: "absolute", left: M.x0 - 14, top: 320, width: 22, height: 1400, borderRadius: 11, background: theme.trim }} />
    <div style={{ position: "absolute", left: M.x1 - 8, top: 320, width: 22, height: 1400, borderRadius: 11, background: theme.trim }} />
    <div style={{ position: "absolute", left: MARQUEE.x - 22, top: MARQUEE.y - 22, width: MARQUEE.w + 44, height: MARQUEE.h + 44, borderRadius: "150px 150px 30px 30px", background: theme.trim, boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }} />
    <div style={{ position: "absolute", left: MARQUEE.x, top: MARQUEE.y, width: MARQUEE.w, height: MARQUEE.h, borderRadius: "130px 130px 16px 16px", background: `radial-gradient(ellipse 80% 90% at 50% 70%, ${lerpHex(theme.bodyDark, "#000000", 0.2)} 0%, ${theme.glass} 100%)`, overflow: "hidden", boxShadow: "inset 0 10px 30px rgba(0,0,0,0.8)" }}>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", paddingTop: 50 }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 118 * titleScale, letterSpacing: "0.02em", color: theme.titleColor, textShadow: `0 0 26px ${theme.titleColor}, 0 6px 0 rgba(0,0,0,0.5)`, whiteSpace: "nowrap" }}>{theme.title}</div>
      </div>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 40%)" }} />
    </div>
    <BulbFrame f={f} x={MARQUEE.x + 40} y={MARQUEE.y + 12} w={MARQUEE.w - 80} h={0.01} theme={theme} modes={modes} step={50} />
    <div style={{ position: "absolute", left: WINDOW.x - 20, top: WINDOW.y - 20, width: WINDOW.w + 40, height: WINDOW.h + 40, borderRadius: 34, background: theme.trim, boxShadow: "0 18px 36px rgba(0,0,0,0.55)" }} />
    <div style={{ position: "absolute", left: WINDOW.x, top: WINDOW.y, width: WINDOW.w, height: WINDOW.h, borderRadius: 22, background: theme.glass, boxShadow: "inset 0 8px 24px rgba(0,0,0,0.9)" }} />
    <div style={{ position: "absolute", left: PANEL.x - 16, top: PANEL.y - 16, width: PANEL.w + 32, height: PANEL.h + 32, borderRadius: 26, background: theme.trim }} />
    <div style={{ position: "absolute", left: M.x0 + 40, top: DECK.y, width: M.x1 - M.x0 - 80, height: DECK.h, borderRadius: 20, background: `linear-gradient(180deg, ${theme.bodyLight} 0%, ${theme.bodyDark} 100%)`, boxShadow: "0 22px 30px rgba(0,0,0,0.5), inset 0 4px 0 rgba(255,255,255,0.25)" }} />
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ position: "absolute", left: 200 + i * 150, top: DECK.y + 38, width: 110, height: 74, borderRadius: 37, background: `radial-gradient(circle at 40% 30%, #FFFFFF 0%, ${["#FFC64A", "#FF5A6A", "#4AD6A0"][i]} 30%, ${lerpHex(["#FFC64A", "#FF5A6A", "#4AD6A0"][i] ?? "#FFFFFF", "#000000", 0.5)} 100%)`, boxShadow: "0 8px 0 rgba(0,0,0,0.45)" }} />
    ))}
    <div style={{ position: "absolute", left: SLOT_MOUTH[0] - 60, top: SLOT_MOUTH[1] - 46, width: 120, height: 92, borderRadius: 16, background: theme.trim, boxShadow: "0 6px 0 rgba(0,0,0,0.4)" }}>
      <div style={{ position: "absolute", left: 24, right: 24, top: 38, height: 14, borderRadius: 7, background: "#0A0A0A" }} />
    </div>
    {[0, 1, 2, 3, 4].map((i) => (
      <div key={i} style={{ position: "absolute", left: M.x0 + 90, width: M.x1 - M.x0 - 180, top: 1625 + i * 14, height: 6, borderRadius: 3, background: "rgba(0,0,0,0.35)" }} />
    ))}
    <div style={{ position: "absolute", left: TRAY.x - 18, top: TRAY.y - 18, width: TRAY.w + 36, height: TRAY.h + 36, borderRadius: "30px 30px 60px 60px", background: theme.trim, boxShadow: "0 18px 30px rgba(0,0,0,0.5)" }} />
    <div style={{ position: "absolute", left: TRAY.x, top: TRAY.y, width: TRAY.w, height: TRAY.h, borderRadius: "18px 18px 48px 48px", background: "radial-gradient(ellipse 80% 70% at 50% 20%, #2A2A30 0%, #050507 100%)", boxShadow: "inset 0 14px 26px rgba(0,0,0,0.9)" }} />
  </AbsoluteFill>
);

export const Rebuild: React.FC<{ f: number; at: number; dur?: number; from: React.ReactNode; to: React.ReactNode }> = ({ f, at, dur = 36, from, to }) => {
  const p = inOut(lin(f, at, at + dur));
  const edge = 120 + p * 1700;
  if (p <= 0) return <>{from}</>;
  if (p >= 1) return <>{to}</>;
  return (
    <>
      <AbsoluteFill style={{ clipPath: `inset(${edge}px 0 0 0)` }}>{from}</AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(0 0 ${1920 - edge}px 0)` }}>{to}</AbsoluteFill>
      <div style={{ position: "absolute", left: 40, right: 40, top: edge - 10, height: 20, borderRadius: 10, background: "#FFFFFF", boxShadow: "0 0 40px 18px rgba(120,190,255,0.85)" }} />
      {Array.from({ length: 14 }).map((_, i) => {
        const sx = 80 + random(`spark-x${i}`) * 900;
        const life = ((f * 1.7 + i * 7) % 18) / 18;
        return <div key={i} style={{ position: "absolute", left: sx + (random(`spark-d${i}`) - 0.5) * 80 * life, top: edge + life * 90, width: 10, height: 10, borderRadius: 5, background: "#CFE6FF", opacity: 1 - life, boxShadow: "0 0 12px #9FD0FF" }} />;
      })}
    </>
  );
};

const Tile: React.FC<{ children: React.ReactNode; tint?: string }> = ({ children, tint = "#FFFFFF" }) => (
  <g>
    <rect x={14} y={14} width={172} height={172} rx={30} fill={tint} />
    {children}
  </g>
);

export const SYMBOLS: Record<string, React.ReactNode> = {
  envelope: (
    <Tile>
      <rect x={38} y={56} width={124} height={88} rx={10} fill="#F4F0E8" stroke="#B8AE98" strokeWidth={5} />
      <path d="M40 60 L100 106 L160 60" fill="none" stroke="#B8AE98" strokeWidth={6} strokeLinejoin="round" />
    </Tile>
  ),
  star: (
    <Tile>
      <path d="M100 30 L119 78 L170 80 L130 112 L144 162 L100 134 L56 162 L70 112 L30 80 L81 78 Z" fill="#FFC64A" stroke="#B07A10" strokeWidth={6} strokeLinejoin="round" />
    </Tile>
  ),
  bell: (
    <Tile>
      <path d="M100 34 C64 34 58 70 58 98 C58 124 44 134 38 146 L162 146 C156 134 142 124 142 98 C142 70 136 34 100 34 Z" fill="#F2C451" stroke="#A8701A" strokeWidth={6} />
      <circle cx={100} cy={160} r={14} fill="#A8701A" />
    </Tile>
  ),
  gem: (
    <Tile>
      <path d="M60 50 L140 50 L170 86 L100 168 L30 86 Z" fill="#7FD6FF" stroke="#1F7FB0" strokeWidth={6} strokeLinejoin="round" />
      <path d="M30 86 L170 86 M60 50 L80 86 L100 168 L120 86 L140 50" fill="none" stroke="#1F7FB0" strokeWidth={4} />
    </Tile>
  ),
  spam: (
    <Tile tint="#FFE3E3">
      <path d="M56 66 L144 66 L134 168 L66 168 Z" fill={LOSE} />
      <rect x={46} y={48} width={108} height={18} rx={6} fill="#9E1B22" />
      <rect x={86} y={34} width={28} height={16} rx={5} fill="#9E1B22" />
      <path d="M100 86 L100 130" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" />
      <circle cx={100} cy={150} r={8} fill="#FFFFFF" />
    </Tile>
  ),
  blocked: (
    <Tile tint="#FFE3E3">
      <circle cx={100} cy={100} r={62} fill="none" stroke={LOSE} strokeWidth={20} />
      <path d="M56 144 L144 56" stroke={LOSE} strokeWidth={20} strokeLinecap="round" />
    </Tile>
  ),
  bounce: (
    <Tile tint="#FFEBDD">
      <path d="M150 140 L150 96 C150 60 124 46 100 46 C70 46 54 68 54 92 L54 120" fill="none" stroke="#F06A2A" strokeWidth={20} strokeLinecap="round" />
      <path d="M28 108 L54 148 L80 108 Z" fill="#F06A2A" stroke="#F06A2A" strokeWidth={8} strokeLinejoin="round" />
    </Tile>
  ),
  domain: (
    <Tile tint="#E3EEFF">
      <circle cx={100} cy={100} r={62} fill="#4A8EDB" />
      <ellipse cx={100} cy={100} rx={26} ry={62} fill="none" stroke="#FFFFFF" strokeWidth={7} />
      <path d="M40 100 L160 100 M48 70 L152 70 M48 130 L152 130" stroke="#FFFFFF" strokeWidth={7} />
    </Tile>
  ),
  warm: (
    <Tile tint="#FFF1DE">
      <path d="M100 30 C116 62 150 80 150 122 C150 152 128 172 100 172 C72 172 50 152 50 122 C50 98 64 86 74 72 C76 92 84 100 92 102 C88 76 92 52 100 30 Z" fill="#F09C48" />
      <path d="M100 96 C108 112 124 120 124 140 C124 156 112 164 100 164 C88 164 76 156 76 140 C76 126 88 116 100 96 Z" fill="#FFD45C" />
    </Tile>
  ),
  limits: (
    <Tile tint="#E2F7EE">
      <path d="M36 130 A64 64 0 0 1 164 130" fill="none" stroke="#D9E2DE" strokeWidth={22} />
      <path d="M36 130 A64 64 0 0 1 100 66" fill="none" stroke={WIN} strokeWidth={22} />
      <path d="M100 130 L70 86" stroke="#1A2A24" strokeWidth={10} strokeLinecap="round" />
      <circle cx={100} cy={130} r={14} fill="#1A2A24" />
    </Tile>
  ),
  inbox: (
    <Tile tint="#DDF8EC">
      <path d="M32 104 L58 50 L142 50 L168 104 L168 158 L32 158 Z" fill={WIN} />
      <path d="M32 104 L74 104 L84 124 L116 124 L126 104 L168 104" fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinejoin="round" />
      <path d="M78 78 L94 92 L124 62" fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    </Tile>
  ),
};

export const DEFAULT_STRIP = ["envelope", "star", "spam", "bell", "domain", "blocked", "gem", "warm", "bounce", "star", "limits", "inbox", "bell", "envelope"];

export type Spin = { start: number; stop: number; land: string; loops?: number };

export const reelPos = (f: number, strip: string[], spins: Spin[], startAt = 0) => {
  const n = strip.length;
  let pos = startAt;
  for (const s of spins) {
    const idx = strip.indexOf(s.land);
    const target = idx < 0 ? 0 : idx;
    const base = pos;
    let delta = (((target - (base % n)) % n) + n) % n;
    if (delta === 0) delta = n;
    const end = base + delta + n * (s.loops ?? 2);
    if (f < s.start) return pos;
    if (f < s.stop) {
      const x = lin(f, s.start, s.stop);
      const kick = f < s.start + 5 ? -0.18 * Math.sin((Math.PI * (f - s.start)) / 5) : 0;
      return base + (end - base) * (1 - Math.pow(1 - x, 3)) + kick;
    }
    const since = f - s.stop;
    pos = end;
    if (since < 12) return end + 0.14 * Math.sin(since * 0.9) * Math.exp(-since * 0.35);
  }
  return pos;
};

export type Glow = { at: number; end?: number; color: string };

export const SlotReel: React.FC<{ f: number; idx: number; strip?: string[]; spins: Spin[]; startAt?: number; glows?: Glow[] }> = ({ f, idx, strip = DEFAULT_STRIP, spins, startAt = 0, glows = [] }) => {
  const { cell, reelW, h } = REELS;
  const pos = reelPos(f, strip, spins, startAt);
  const speed = Math.abs(pos - reelPos(f - 1, strip, spins, startAt));
  const blur = Math.min(26, speed * cell * 0.16);
  const n = strip.length;
  const mid = h / 2;
  const base = Math.floor(pos);
  const rows = [-2, -1, 0, 1, 2].map((k) => base + k);
  const lit = [...glows].reverse().find((g) => f >= g.at && (g.end === undefined || f < g.end));
  const glow = lit ? expoOut(lin(f, lit.at, lit.at + 6)) * (0.7 + 0.3 * Math.sin((f - lit.at) * 0.35)) : 0;
  const glowColor = lit?.color ?? WIN;
  const fid = `slot-blur-${idx}`;
  return (
    <div style={{ position: "absolute", left: REELS.x + idx * (reelW + REELS.gap), top: REELS.y, width: reelW, height: h, borderRadius: 14, overflow: "hidden", background: "#FBF7EC" }}>
      <svg width={reelW} height={h} viewBox={`0 0 ${reelW} ${h}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id={fid} x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation={`0 ${blur.toFixed(2)}`} />
          </filter>
        </defs>
        <g filter={blur > 0.5 ? `url(#${fid})` : undefined}>
          {rows.map((k) => {
            const sym = strip[((k % n) + n) % n] ?? "envelope";
            const y = mid + (pos - k) * cell - cell / 2;
            return (
              <g key={k} transform={`translate(${(reelW - 200) / 2} ${y + (cell - 200) / 2})`}>
                {SYMBOLS[sym]}
              </g>
            );
          })}
        </g>
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.12) 26%, rgba(255,255,255,0.12) 48%, rgba(0,0,0,0.12) 72%, rgba(0,0,0,0.8) 100%)" }} />
      {glow > 0 ? <div style={{ position: "absolute", left: 6, right: 6, top: mid - cell / 2 + 4, height: cell - 8, borderRadius: 26, border: `8px solid ${glowColor}`, boxShadow: `0 0 30px ${glowColor}, inset 0 0 30px ${glowColor}`, opacity: glow }} /> : null}
    </div>
  );
};

export const Payline: React.FC<{ f: number; flashes: { at: number; color: string }[] }> = ({ f, flashes }) => {
  const live = [...flashes].reverse().find((x) => f >= x.at);
  const k = live ? Math.max(0, 1 - (f - live.at) / 40) : 0;
  const color = live && k > 0 ? live.color : "#FFD45C";
  const y = REELS.y + REELS.h / 2;
  return (
    <>
      <div style={{ position: "absolute", left: WINDOW.x + 6, width: WINDOW.w - 12, top: y - 3, height: 6, background: color, opacity: 0.55 + 0.45 * k, boxShadow: `0 0 ${12 + 30 * k}px ${color}` }} />
      {[WINDOW.x - 26, WINDOW.x + WINDOW.w - 4].map((x, i) => (
        <div key={i} style={{ position: "absolute", left: x, top: y - 26, width: 30, height: 52, background: color, clipPath: i === 0 ? "polygon(0 0, 100% 50%, 0 100%)" : "polygon(100% 0, 0 50%, 100% 100%)", filter: `drop-shadow(0 0 8px ${color})` }} />
      ))}
    </>
  );
};

export const ResultPanel: React.FC<{ f: number; items: { at: number; text: string; color?: string }[]; blinkAt?: number[] }> = ({ f, items, blinkAt = [] }) => {
  const live = [...items].reverse().find((i) => f >= i.at);
  const p = live ? expoOut(lin(f, live.at, live.at + 8)) : 0;
  const color = live?.color ?? LIGHT;
  const blink = blinkAt.some((b) => f >= b && f < b + 24 && Math.floor((f - b) / 4) % 2 === 1) ? 0.35 : 1;
  const text = live?.text ?? "";
  const size = Math.max(56, Math.min(112, Math.floor(PANEL.w * 0.86 / (Math.max(1, text.length) * 0.6))));
  return (
    <div style={{ position: "absolute", left: PANEL.x, top: PANEL.y, width: PANEL.w, height: PANEL.h, borderRadius: 14, background: "radial-gradient(ellipse 90% 90% at 50% 50%, #1B120E 0%, #070404 100%)", overflow: "hidden", boxShadow: "inset 0 6px 20px rgba(0,0,0,0.9)" }}>
      <div style={{ position: "absolute", inset: 0, opacity: 0.22, backgroundImage: "radial-gradient(circle, #FFFFFF 1.4px, transparent 1.8px)", backgroundSize: "9px 9px" }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: size, letterSpacing: "0.04em", color, textShadow: `0 0 22px ${color}, 0 0 4px ${color}`, transform: `scale(${0.82 + 0.18 * p})`, opacity: p * blink, whiteSpace: "nowrap" }}>{text}</div>
      </div>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(170deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 35%)" }} />
    </div>
  );
};

export const leverAngle = (f: number, pulls: number[]) => {
  const at = [...pulls].reverse().find((p) => f >= p);
  if (at === undefined) return 0;
  const since = f - at;
  if (since < 7) return 62 * inOut(since / 7);
  const back = since - 7;
  if (back > 30) return 0;
  return 62 * Math.exp(-back * 0.22) * Math.cos(back * 0.42);
};

export const Lever: React.FC<{ f: number; pulls: number[]; chrome?: string; knob?: string }> = ({ f, pulls, chrome = CHROME_SIDE, knob = LOSE }) => {
  const a = leverAngle(f, pulls);
  const len = 360;
  return (
    <>
      <div style={{ position: "absolute", left: PIVOT[0] - 34, top: PIVOT[1] - 60, width: 68, height: 120, borderRadius: 20, background: CHROME, boxShadow: "0 10px 20px rgba(0,0,0,0.5)" }} />
      <div style={{ position: "absolute", left: PIVOT[0] - 12, top: PIVOT[1] - len, width: 24, height: len, transformOrigin: `12px ${len}px`, transform: `perspective(1400px) rotateX(${-a}deg)`, borderRadius: 12, background: chrome }}>
        <div style={{ position: "absolute", left: -38, top: -60, width: 100, height: 100, borderRadius: "50%", background: `radial-gradient(circle at 36% 30%, #FFFFFF 0%, ${knob} 26%, ${lerpHex(knob, "#000000", 0.55)} 100%)`, boxShadow: "0 12px 24px rgba(0,0,0,0.55)" }} />
      </div>
    </>
  );
};

export const EnvelopeChip: React.FC<{ x: number; y: number; w?: number; rot?: number; color?: string; opacity?: number }> = ({ x, y, w = 90, rot = 0, color = "#F4F0E8", opacity = 1 }) => (
  <svg width={w} height={w * 0.68} viewBox="0 0 100 68" style={{ position: "absolute", left: x - w / 2, top: y - w * 0.34, transform: `rotate(${rot}deg)`, opacity, filter: "drop-shadow(0 8px 10px rgba(0,0,0,0.45))", overflow: "visible" }}>
    <rect x={2} y={2} width={96} height={64} rx={7} fill={color} stroke="rgba(0,0,0,0.18)" strokeWidth={2} />
    <path d="M4 6 L50 40 L96 6" fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth={4} strokeLinejoin="round" />
  </svg>
);

export const FeedStream: React.FC<{ f: number; at: number; count?: number; every?: number; dur?: number; from?: [number, number] }> = ({ f, at, count = 14, every = 3, dur = 18, from = [-120, 1820] }) => (
  <>
    {Array.from({ length: count }).map((_, i) => {
      const s = at + i * every;
      const p = lin(f, s, s + dur);
      if (p <= 0 || p >= 1) return null;
      const e = inOut(p);
      const ctrl: [number, number] = [from[0] + 300 + random(`fd-c${i}`) * 200, 900 + random(`fd-y${i}`) * 200];
      const x = (1 - e) * (1 - e) * from[0] + 2 * (1 - e) * e * ctrl[0] + e * e * SLOT_MOUTH[0];
      const y = (1 - e) * (1 - e) * from[1] + 2 * (1 - e) * e * ctrl[1] + e * e * SLOT_MOUTH[1];
      return <EnvelopeChip key={i} x={x} y={y} w={120 - 70 * e} rot={(1 - e) * (random(`fd-r${i}`) - 0.5) * 80} />;
    })}
  </>
);

export const Payout: React.FC<{ f: number; at: number; count?: number; color?: string }> = ({ f, at, count = 30, color = "#F4F0E8" }) => {
  if (f < at) return null;
  const mouth: [number, number] = [TRAY.x + TRAY.w / 2, TRAY.y + 40];
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const t0 = at + Math.floor(i / 3) * 2;
        const t = f - t0;
        if (t < 0) return null;
        const vx = (random(`po-vx${i}`) - 0.5) * 64;
        const vy = -13 - random(`po-vy${i}`) * 13;
        const g = 1.5;
        const x = mouth[0] + vx * t;
        const y = mouth[1] + vy * t + 0.5 * g * t * t;
        if (y > 2100) return null;
        const rot = (random(`po-r${i}`) - 0.5) * 30 * t * 0.6;
        const tint = i % 4 === 0 ? "#BFF2DC" : color;
        return <EnvelopeChip key={i} x={x} y={y} w={100 + random(`po-w${i}`) * 40} rot={rot} color={tint} />;
      })}
    </>
  );
};

export const TrayPile: React.FC<{ f: number; at: number; count?: number }> = ({ f, at, count = 9 }) => (
  <>
    {Array.from({ length: count }).map((_, i) => {
      const land = at + 18 + i * 2;
      const p = backOut(lin(f, land, land + 8));
      if (f < land) return null;
      return <EnvelopeChip key={i} x={TRAY.x + 90 + (i % 5) * 110 + (i > 4 ? 55 : 0)} y={TRAY.y + 150 - (i > 4 ? 40 : 0) - 30 * (1 - p)} w={120} rot={(random(`tp${i}`) - 0.5) * 30} color={i % 3 === 0 ? "#BFF2DC" : "#F4F0E8"} opacity={clamp(p * 2)} />;
    })}
  </>
);

export const Rays: React.FC<{ f: number; at: number; x: number; y: number; color?: string }> = ({ f, at, x, y, color = "rgba(255,230,140,0.35)" }) => {
  if (f < at) return null;
  const p = expoOut(lin(f, at, at + 16));
  return (
    <div style={{ position: "absolute", left: x - 1100, top: y - 1100, width: 2200, height: 2200, opacity: p, transform: `rotate(${(f - at) * 0.6}deg) scale(${0.6 + 0.4 * p})`, background: `repeating-conic-gradient(${color} 0deg 9deg, transparent 9deg 22deg)`, maskImage: "radial-gradient(circle, black 0%, transparent 60%)", WebkitMaskImage: "radial-gradient(circle, black 0%, transparent 60%)" }} />
  );
};

export const Confetti: React.FC<{ f: number; at: number; count?: number; colors?: string[] }> = ({ f, at, count = 60, colors = ["#33D39A", "#FFD45C", "#4A8EDB", "#FFFFFF", "#F09C48"] }) => {
  if (f < at) return null;
  const t = f - at;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const x0 = random(`cf-x${i}`) * 1080;
        const delay = random(`cf-d${i}`) * 20;
        const tt = t - delay;
        if (tt < 0) return null;
        const y = -40 + tt * (9 + random(`cf-v${i}`) * 7);
        const x = x0 + Math.sin(tt * 0.12 + i) * 40;
        if (y > 1960) return null;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 30, borderRadius: 4, background: colors[i % colors.length], transform: `rotate(${tt * (6 + (i % 5) * 3)}deg) scaleX(${Math.cos(tt * 0.2 + i)})`, boxShadow: "0 2px 4px rgba(0,0,0,0.25)" }} />;
      })}
    </>
  );
};
