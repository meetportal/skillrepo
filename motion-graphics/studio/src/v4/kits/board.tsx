import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, continueRender, delayRender, random, staticFile } from "remotion";
import { SANS } from "../../lib/brand";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";

const boardFonts = delayRender("board fonts");
Promise.all(
  [
    ["Bold", "700"],
    ["ExtraBold", "800"],
  ].map(([file, weight]) => loadFont({ family: "BoardMono", url: staticFile(`fonts/10-JetBrainsMono-${file}.ttf`), weight: weight as string })),
).then(() => continueRender(boardFonts));

export const MONO = "BoardMono";
export const CORK = "#B98A58";
export const CORK_DARK = "#8C6238";
export const CARD = "#F7F1E1";
export const INK = "#22201C";
export const STRING = "#C8202C";
export const FIXED = "#2E9E6A";
export const NOTE = "#F7D54A";
export const NOTE_GREEN = "#9BE3B8";
export const WORLD_W = 1700;
export const WORLD_H = 2700;

export type Pt = [number, number];
type Shot = { at: number; x: number; y: number; s: number; r?: number };

export const boardCam = (f: number, shots: Shot[], len = 22) => {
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

export const Cork: React.FC = () => (
  <div style={{ position: "absolute", left: -500, top: -500, width: WORLD_W + 1000, height: WORLD_H + 1000, background: CORK }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <filter id="cork-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="3" seed={11} />
        <feColorMatrix values="0 0 0 0 0.33  0 0 0 0 0.2  0 0 0 0 0.09  0 0 0 -1.4 1.05" />
      </filter>
      <rect width="100%" height="100%" filter="url(#cork-grain)" opacity={0.75} />
      <filter id="cork-blot">
        <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="2" seed={4} />
        <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.28  0 0 0 0 0.12  0 0 0 0.6 -0.1" />
      </filter>
      <rect width="100%" height="100%" filter="url(#cork-blot)" />
    </svg>
  </div>
);

export const Lamp: React.FC<{ x?: number; y?: number }> = ({ x = 50, y = 38 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 55% at ${x}% ${y}%, rgba(255,226,170,0.16) 0%, rgba(0,0,0,0) 55%, rgba(12,6,0,0.55) 100%)`, pointerEvents: "none" }} />
);

const drop = (f: number, at: number) => {
  const p = expoOut(lin(f, at, at + 14));
  return { p, scale: 1.18 - 0.18 * p, lift: 26 * (1 - p), show: clamp((f - at) / 4) };
};

export const Pin: React.FC<{ x: number; y: number; color?: string; at?: number; f: number }> = ({ x, y, color = "#D92F2F", at = -99, f }) => {
  const p = backOut(lin(f, at, at + 8));
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x - 17, top: y - 17, width: 34, height: 34, transform: `scale(${0.4 + 0.6 * p})`, zIndex: 5 }}>
      <div style={{ position: "absolute", left: 8, top: 14, width: 30, height: 30, borderRadius: "50%", background: "rgba(0,0,0,0.35)", filter: "blur(4px)" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #fff8 0%, ${color} 35%, ${color} 70%, #0006 100%)` }} />
    </div>
  );
};

export const Polaroid: React.FC<{ f: number; at: number; x: number; y: number; w?: number; rot?: number; caption?: string; tone?: string; children?: React.ReactNode }> = ({ f, at, x, y, w = 420, rot = -3, caption, tone = "#2C2E36", children }) => {
  if (f < at) return null;
  const d = drop(f, at);
  const h = w * 1.18;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: d.show, transform: `translateY(${-d.lift}px) rotate(${rot}deg) scale(${d.scale})` }}>
      <div style={{ position: "absolute", inset: 0, background: "#FBFAF6", boxShadow: `0 ${14 + d.lift}px ${30 + d.lift}px rgba(0,0,0,0.45)`, padding: w * 0.06, paddingBottom: w * 0.24 }}>
        <div style={{ position: "relative", width: "100%", height: "100%", background: tone, overflow: "hidden" }}>
          {children}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, rgba(255,255,255,0.12), rgba(0,0,0,0.25))" }} />
        </div>
        {caption ? (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: w * 0.045, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: Math.max(46, w * 0.11), color: INK, letterSpacing: "0.02em" }}>{caption}</div>
        ) : null}
      </div>
      <Pin f={f} at={at + 6} x={w / 2} y={18} />
    </div>
  );
};

export const IndexCard: React.FC<{ f: number; at: number; x: number; y: number; w?: number; rot?: number; title?: string; lines: string[]; typeFrom?: number; strikeAt?: number; dim?: number }> = ({ f, at, x, y, w = 560, rot = 2, title, lines, typeFrom, strikeAt, dim = 0 }) => {
  if (f < at) return null;
  const d = drop(f, at);
  const total = lines.join("").length;
  const typed = typeFrom === undefined ? total : Math.floor(clamp((f - typeFrom) / Math.max(1, total / 1.6)) * total);
  let used = 0;
  const strike = strikeAt === undefined ? 0 : inOut(lin(f, strikeAt, strikeAt + 10));
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, opacity: d.show * (1 - dim * 0.45), transform: `translateY(${-d.lift}px) rotate(${rot}deg) scale(${d.scale})` }}>
      <div style={{ position: "relative", background: CARD, padding: "34px 36px 30px", boxShadow: `0 ${10 + d.lift}px ${24 + d.lift}px rgba(0,0,0,0.4)`, backgroundImage: "repeating-linear-gradient(180deg, transparent 0 63px, rgba(70,110,180,0.28) 63px 65px)", backgroundPosition: "0 40px" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 28, height: 3, background: "rgba(210,60,60,0.55)" }} />
        {title ? <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 44, color: STRING, letterSpacing: "0.08em", marginBottom: 6 }}>{title}</div> : null}
        {lines.map((line, i) => {
          const shown = line.slice(0, Math.max(0, typed - used));
          used += line.length;
          return (
            <div key={i} style={{ position: "relative", fontFamily: MONO, fontWeight: 800, fontSize: 52, lineHeight: "64px", color: INK, whiteSpace: "pre" }}>
              {shown}
              {strike > 0 ? <div style={{ position: "absolute", left: -6, top: 30, height: 7, width: `${strike * 104}%`, background: STRING, borderRadius: 4, transform: "rotate(-1.5deg)" }} /> : null}
            </div>
          );
        })}
      </div>
      <Pin f={f} at={at + 6} x={w / 2} y={16} color="#2B63C9" />
    </div>
  );
};

export const Sticky: React.FC<{ f: number; at: number; x: number; y: number; text: string; color?: string; rot?: number; w?: number; h?: number }> = ({ f, at, x, y, text, color = NOTE, rot = -4, w = 400, h }) => {
  if (f < at) return null;
  const p = backOut(lin(f, at, at + 12));
  const show = clamp((f - at) / 4);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - (h ?? w * 0.84) / 2, width: w, height: h ?? w * 0.84, opacity: show, transform: `rotate(${rot}deg) scale(${0.7 + 0.3 * p})`, background: color, boxShadow: "0 16px 26px rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", padding: 26, boxSizing: "border-box", zIndex: 4 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 40, background: "rgba(0,0,0,0.06)" }} />
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56, lineHeight: 1.08, color: INK, textAlign: "center", whiteSpace: "pre-line" }}>{text}</div>
    </div>
  );
};

export const StringLine: React.FC<{ f: number; at: number; from: Pt; to: Pt; dur?: number; color?: string; sag?: number; recolorAt?: number; recolor?: string }> = ({ f, at, from, to, dur = 16, color = STRING, sag = 60, recolorAt, recolor = FIXED }) => {
  if (f < at) return null;
  const p = inOut(lin(f, at, at + dur));
  const mid: Pt = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + sag];
  const d = `M ${from[0]} ${from[1]} Q ${mid[0]} ${mid[1]} ${to[0]} ${to[1]}`;
  const swap = recolorAt === undefined ? 0 : inOut(lin(f, recolorAt, recolorAt + 12));
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", zIndex: 3, pointerEvents: "none" }} width={1} height={1}>
      <path d={d} fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={7} pathLength={1} strokeDasharray={`${p} 2`} transform="translate(5 9)" style={{ filter: "blur(2px)" }} />
      <path d={d} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 2`} />
      {swap > 0 ? <path d={d} fill="none" stroke={recolor} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={`${swap * p} 2`} /> : null}
    </svg>
  );
};

export const Stamp: React.FC<{ f: number; at: number; x: number; y: number; text: string; color?: string; rot?: number; size?: number; outAt?: number }> = ({ f, at, x, y, text, color = STRING, rot = -12, size = 96, outAt }) => {
  if (f < at || (outAt !== undefined && f >= outAt)) return null;
  const p = expoOut(lin(f, at, at + 6));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${1.9 - 0.9 * p})`, opacity: clamp((f - at) / 3) * 0.92, zIndex: 6 }}>
      <div style={{ border: `${size * 0.09}px solid ${color}`, borderRadius: size * 0.16, padding: `${size * 0.12}px ${size * 0.32}px`, fontFamily: MONO, fontWeight: 800, fontSize: size, letterSpacing: "0.06em", color, whiteSpace: "nowrap", mixBlendMode: "multiply" }}>{text}</div>
    </div>
  );
};

export const Shake: React.FC<{ f: number; at: number; amount?: number; children: React.ReactNode }> = ({ f, at, amount = 10, children }) => {
  const k = f >= at && f < at + 8 ? (1 - (f - at) / 8) * amount : 0;
  const dx = k ? (random(`sx${f}`) - 0.5) * 2 * k : 0;
  const dy = k ? (random(`sy${f}`) - 0.5) * 2 * k : 0;
  return <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px)` }}>{children}</AbsoluteFill>;
};

export const Caption: React.FC<{ f: number; items: { at: number; text: string; color?: string }[]; outAt?: number }> = ({ f, items, outAt }) => {
  const live = [...items].reverse().find((i) => f >= i.at);
  if (!live || (outAt !== undefined && f >= outAt)) return null;
  const p = expoOut(lin(f, live.at, live.at + 10));
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1500, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "#141210", color: live.color ?? "#F7F1E1", fontFamily: MONO, fontWeight: 800, fontSize: 50, letterSpacing: "0.04em", padding: "18px 30px", borderRadius: 6, boxShadow: "0 14px 30px rgba(0,0,0,0.45)", opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>{live.text}</div>
    </div>
  );
};
