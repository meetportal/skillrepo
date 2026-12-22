import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { C, SANS } from "../../lib/brand";
import { backOut, clamp, inOut, lin } from "../craft";

export const BG = "#0E1322";
export const EMPTY = "#2B3245";
export const TYPED = "#5B6680";
export const GREY = "#3A4050";
export const YELLOW = "#E2B33C";
export const GREEN = "#2FB36F";
export const RED = "#E5434F";
export const TEXT = "#F4F6FB";
export const MUTED = "#8C96AE";
export const KEY = "#5A6378";

export type TileColor = "grey" | "yellow" | "green" | "red";
export const tileFill = (c: TileColor) => (c === "grey" ? GREY : c === "yellow" ? YELLOW : c === "green" ? GREEN : RED);

export const Board: React.FC<{ f: number; glow?: string; glowAmt?: number }> = ({ f, glow = GREEN, glowAmt = 0 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, #121931 0%, ${BG} 55%, #0A0E19 100%)`, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 140 + Math.sin(f / 80) * 50, top: 300, width: 800, height: 800, borderRadius: "50%", background: "#2A3A78", filter: "blur(160px)", opacity: 0.35 }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 45% at 50% 45%, ${glow} 0%, transparent 70%)`, opacity: glowAmt * 0.3 }} />
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.05) 1.5px, transparent 1.6px)", backgroundSize: "32px 32px" }} />
  </AbsoluteFill>
);

const Glyph: React.FC<{ d: string; size?: number }> = ({ d, size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={MUTED} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export const TopBar: React.FC<{ title: string; y?: number }> = ({ title, y = 236 }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: y, height: 90, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `2px solid ${EMPTY}` }}>
    <Glyph d="M4 6h16M4 12h16M4 18h16" />
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 58, color: TEXT, letterSpacing: "-0.01em" }}>{title}</div>
    <div style={{ display: "flex", gap: 20 }}>
      <Glyph d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" />
      <Glyph d="M4 20V10M10 20V4M16 20v-8M22 20H2" />
    </div>
  </div>
);

const Bulb: React.FC<{ on: number; size?: number }> = ({ on, size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={on > 0.5 ? YELLOW : "none"} stroke={on > 0.5 ? YELLOW : MUTED} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ transform: `scale(${1 + 0.25 * Math.sin(on * Math.PI)})`, filter: on > 0.5 ? `drop-shadow(0 0 12px ${YELLOW})` : undefined }}>
    <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z" />
  </svg>
);

export type Clue = { at: number; text: string; hint?: boolean; brand?: boolean };

export const ClueCard: React.FC<{ f: number; items: Clue[]; bulbs?: number[]; y?: number; h?: number }> = ({ f, items, bulbs = [], y = 348, h = 176 }) => {
  const idx = items.reduce((acc, it, i) => (f >= it.at ? i : acc), 0);
  const cur = items[idx] as Clue;
  const flip = idx > 0 ? lin(f, cur.at, cur.at + 12) : 1;
  const angle = flip < 0.5 ? flip * 180 : (flip - 1) * 180;
  const shown = flip < 0.5 && idx > 0 ? (items[idx - 1] as Clue) : cur;
  const hint = shown.hint;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, height: h, perspective: 1200 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: shown.brand ? C.brandBlue : hint ? "#2B2610" : "#1A2136", boxShadow: `0 20px 40px rgba(0,0,0,0.35), inset 0 0 0 3px ${hint ? YELLOW : shown.brand ? "#7FB0EA" : EMPTY}`, transform: `rotateX(${angle}deg)`, display: "flex", alignItems: "center", gap: 26, padding: "0 40px", boxSizing: "border-box" }}>
        {hint ? <Bulb on={1} size={72} /> : null}
        {shown.brand ? <Img src={staticFile("logos/mailinfra-icon-white.svg")} style={{ width: 84, height: "auto" }} /> : null}
        <div style={{ flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: hint || shown.brand ? 60 : 62, lineHeight: 1.08, color: hint ? "#FFE7A3" : TEXT, letterSpacing: "-0.01em", textAlign: hint || shown.brand ? "left" : "center", whiteSpace: "pre-line" }}>{shown.text}</div>
        {bulbs.length ? (
          <div style={{ display: "flex", gap: 6 }}>
            {bulbs.map((b, i) => (
              <Bulb key={i} on={lin(f, b, b + 10)} size={48} />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export type Letter = { at: number; ch: string };

export const Tile: React.FC<{ ch?: string; fill?: string; border?: string; size: number; pop?: number; rot?: number; lift?: number; mark?: "x" }> = ({ ch, fill, border = EMPTY, size, pop = 0, rot = 0, lift = 0, mark }) => (
  <div style={{ width: size, height: size, boxSizing: "border-box", borderRadius: 14, border: fill ? "none" : `5px solid ${border}`, background: fill ?? "rgba(255,255,255,0.02)", display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${-lift}px) rotateX(${rot}deg) scale(${1 + pop * 0.12})`, boxShadow: fill ? `0 10px 24px rgba(0,0,0,0.35), inset 0 -6px 0 rgba(0,0,0,0.15)` : undefined, fontFamily: SANS, fontWeight: 800, fontSize: size * 0.58, color: TEXT }}>
    {mark === "x" && fill ? (
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none" stroke={TEXT} strokeWidth={3.4} strokeLinecap="round">
        <path d="M18 6 6 18M6 6l12 12" />
      </svg>
    ) : (
      ch
    )}
  </div>
);

export const GuessRow: React.FC<{ f: number; letters: Letter[]; colors?: TileColor[]; flipAt?: number; step?: number; flipDur?: number; shakeAt?: number; winAt?: number; size?: number; gap?: number; cursorAt?: number; cursorUntil?: number; marks?: ("x" | undefined)[] }> = ({ f, letters, colors = [], flipAt, step = 6, flipDur = 14, shakeAt, winAt, size = 172, gap = 14, cursorAt, cursorUntil, marks = [] }) => {
  const shake = shakeAt !== undefined && f >= shakeAt && f < shakeAt + 16 ? Math.sin((f - shakeAt) * 1.9) * 22 * (1 - (f - shakeAt) / 16) : 0;
  const cursor = cursorAt !== undefined && f >= cursorAt && (cursorUntil === undefined || f < cursorUntil);
  return (
    <div style={{ display: "flex", gap, transform: `translateX(${shake}px)`, perspective: 900 }}>
      {Array.from({ length: 5 }).map((_, i) => {
        const l = letters[i];
        const typed = l && f >= l.at;
        const pop = typed ? Math.sin(Math.PI * clamp((f - l.at) / 7)) : 0;
        const fa = flipAt === undefined ? Infinity : flipAt + i * step;
        const fp = lin(f, fa, fa + flipDur);
        const turned = fp >= 0.5;
        const rot = fp > 0 && fp < 1 ? (fp < 0.5 ? fp * 180 : (fp - 1) * 180) : 0;
        const col = colors[i];
        const wa = winAt === undefined ? Infinity : winAt + i * 4;
        const lift = f >= wa ? Math.sin(Math.PI * clamp((f - wa) / 12)) * 46 : 0;
        const active = cursor && i === letters.filter((x) => f >= x.at).length;
        const blink = active ? 0.5 + 0.5 * Math.sin(f / 4) : 0;
        return <Tile key={i} ch={typed ? l.ch : undefined} fill={turned && col ? tileFill(col) : undefined} border={typed ? TYPED : active ? `rgba(226,179,60,${0.4 + blink * 0.6})` : EMPTY} size={size} pop={pop} rot={rot} lift={lift} mark={turned ? marks[i] : undefined} />;
      })}
    </div>
  );
};

export const Grid: React.FC<{ y: number; rows: React.ReactNode[]; total?: number; size?: number; gap?: number }> = ({ y, rows, total = 3, size = 172, gap = 14 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", flexDirection: "column", alignItems: "center", gap }}>
    {Array.from({ length: total }).map((_, i) => (
      <React.Fragment key={i}>{rows[i] ?? <GuessRow f={0} letters={[]} size={size} gap={gap} />}</React.Fragment>
    ))}
  </div>
);

const LAYOUT = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

export type KeyMark = { at: number; ch: string; color: TileColor };

export const Keyboard: React.FC<{ f: number; y?: number; marks?: KeyMark[]; presses?: Letter[]; glow?: { at: number; ch: string }[] }> = ({ f, y = 1250, marks = [], presses = [], glow = [] }) => {
  const kw = 86;
  const kh = 120;
  const gap = 9;
  const keyFill = (ch: string) => {
    const m = [...marks].reverse().find((k) => k.ch === ch && f >= k.at);
    return m ? tileFill(m.color) : KEY;
  };
  const key = (label: string, w: number, ch?: string) => {
    const press = ch ? presses.find((p) => p.ch === ch && f >= p.at && f < p.at + 8) : undefined;
    const pk = press ? Math.sin(Math.PI * clamp((f - press.at) / 8)) : 0;
    const g = ch ? glow.find((gl) => gl.ch === ch && f >= gl.at) : undefined;
    const gk = g ? backOut(lin(f, g.at, g.at + 12)) : 0;
    return (
      <div key={label} style={{ position: "relative", width: w, height: kh, borderRadius: 14, background: ch ? keyFill(ch) : KEY, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 700, fontSize: label.length > 1 ? 30 : 46, color: TEXT, transform: `translateY(${pk * 6}px) scale(${1 - pk * 0.06})`, boxShadow: gk > 0 ? `0 0 0 ${5 * clamp(gk)}px ${YELLOW}, 0 0 30px rgba(226,179,60,${0.5 * clamp(gk)})` : "inset 0 -5px 0 rgba(0,0,0,0.2)" }}>
        {label}
        {pk > 0 ? <div style={{ position: "absolute", left: "50%", bottom: kh - 10, transform: `translateX(-50%) scale(${0.6 + pk * 0.5})`, transformOrigin: "50% 100%", width: 100, height: 120, borderRadius: 16, background: "#7A859E", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 70, fontWeight: 800, opacity: pk, boxShadow: "0 10px 20px rgba(0,0,0,0.4)" }}>{label}</div> : null}
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      {LAYOUT.map((row, r) => (
        <div key={r} style={{ display: "flex", gap }}>
          {r === 2 ? key("ENTER", kw * 1.5 + gap / 2) : null}
          {row.split("").map((ch) => key(ch, kw, ch))}
          {r === 2 ? key("DEL", kw * 1.5 + gap / 2) : null}
        </div>
      ))}
    </div>
  );
};

export type ToastItem = { at: number; text: string; tone?: "bad" | "good" | "plain"; outAt?: number };

export const Toast: React.FC<{ f: number; items: ToastItem[]; y?: number }> = ({ f, items, y = 520 }) => (
  <>
    {items.map((it, i) => {
      if (f < it.at) return null;
      const out = it.outAt === undefined ? 0 : lin(f, it.outAt, it.outAt + 8);
      if (out >= 1) return null;
      const p = backOut(lin(f, it.at, it.at + 12));
      const bg = it.tone === "bad" ? RED : it.tone === "good" ? GREEN : TEXT;
      const fg = it.tone === "plain" || !it.tone ? BG : TEXT;
      return (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", zIndex: 60, opacity: clamp((f - it.at) / 4) * (1 - out), transform: `translateY(${(1 - p) * 30 - out * 20}px) scale(${0.8 + 0.2 * p})` }}>
          <div style={{ padding: "22px 48px", borderRadius: 24, background: bg, color: fg, fontFamily: SANS, fontWeight: 800, fontSize: 60, boxShadow: "0 24px 50px rgba(0,0,0,0.5)", whiteSpace: "nowrap" }}>{it.text}</div>
        </div>
      );
    })}
  </>
);

export const Confetti: React.FC<{ f: number; at: number; count?: number; colors?: string[] }> = ({ f, at, count = 90, colors = [GREEN, YELLOW, "#4A8EDB", "#F4F6FB", "#F08A4B"] }) => {
  if (f < at) return null;
  const el = f - at;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 70 }}>
      {Array.from({ length: count }).map((_, i) => {
        const r = (k: number) => random(`cf-${i}-${k}`);
        const x0 = 540 + (r(1) - 0.5) * 300;
        const vx = (r(2) - 0.5) * 34;
        const vy = -22 - r(3) * 26;
        const g = 1.1;
        const x = x0 + vx * el;
        const y = 900 + vy * el + 0.5 * g * el * el;
        const spin = el * (8 + r(4) * 14);
        const w = 18 + r(5) * 16;
        const fade = 1 - clamp((el - 50) / 30);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: w * 0.5, background: colors[i % colors.length], transform: `rotate(${spin}deg) rotateX(${spin * 1.3}deg)`, opacity: fade, borderRadius: 3 }} />;
      })}
    </AbsoluteFill>
  );
};

export type Shot = { at: number; s: number; x?: number; y?: number };

export const gameCam = (f: number, shots: Shot[], len = 24) => {
  let cur = shots[0] ?? { at: 0, s: 1 };
  let prev = cur;
  for (const s of shots) {
    if (f >= s.at) {
      prev = cur;
      cur = s;
    }
  }
  const p = inOut(lin(f, cur.at, cur.at + len));
  const m = (a: number, b: number) => a + (b - a) * p;
  return `translate(540px, 960px) scale(${m(prev.s, cur.s)}) translate(${-m(prev.x ?? 540, cur.x ?? 540)}px, ${-m(prev.y ?? 960, cur.y ?? 960)}px)`;
};

