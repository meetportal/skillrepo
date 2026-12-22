import React from "react";
import { AbsoluteFill, random } from "remotion";
import { SANS } from "../../lib/brand";
import { backOut, clamp, expoOut, inOut, lin, step } from "../craft";
import { ENVELOPE, FLAME, PixelIcon, PixelText } from "./pixel";

export const LCD_BG = "#B9C8A2";
export const LCD_INK = "#25301F";
export const SHELL = "#C9B5F0";
export const SHELL_DARK = "#8B6FD0";
export const SHELL_LIGHT = "#F1E9FF";
export const PINK = "#FF7FA8";
export const BRAND = "#1F57A8";

export const EGG = { cx: 540, cy: 960, w: 900, h: 1240 };
export const LCD = { x: 240, y: 550, w: 600, h: 510, cell: 15 };
export const BUTTONS: [number, number][] = [
  [360, 1240],
  [540, 1300],
  [720, 1240],
];

const rows = (art: string[]) => art.map((r) => r.replace(/#/g, "1").replace(/\./g, "0"));

export const SPRITES: Record<string, string[]> = {
  idle: rows([
    ".....######.....",
    "...##......##...",
    "..#..........#..",
    ".#............#.",
    ".#..##....##..#.",
    "#...##....##...#",
    "#..............#",
    "#....#....#....#",
    "#.....####.....#",
    ".#............#.",
    ".#............#.",
    "..##........##..",
    "...#.##..##.#...",
    "...##..##..##...",
  ]),
  eat: rows([
    ".....######.....",
    "...##......##...",
    "..#..........#..",
    ".#............#.",
    ".#..##....##..#.",
    "#...##....##...#",
    "#..............#",
    "#.....####.....#",
    "#....#....#....#",
    ".#...#....#...#.",
    ".#....####....#.",
    "..##........##..",
    "...#.##..##.#...",
    "...##..##..##...",
  ]),
  sick: rows([
    ".....######.....",
    "...##......##...",
    "..#..........#..",
    ".#..#.#..#.#..#.",
    ".#...#....#...#.",
    "#...#.#..#.#...#",
    "#..............#",
    "#..............#",
    "#....#.##.#....#",
    ".#..#.#..#.#..#.",
    ".#............#.",
    "..##........##..",
    "...#.##..##.#...",
    "...##..##..##...",
  ]),
  sleep: rows([
    ".....######.....",
    "...##......##...",
    "..#..........#..",
    ".#............#.",
    ".#............#.",
    "#...###..###...#",
    "#..............#",
    "#..............#",
    "#......##......#",
    ".#............#.",
    ".#............#.",
    "..##........##..",
    "...#.##..##.#...",
    "...##..##..##...",
  ]),
  happy: rows([
    ".....######.....",
    "...##......##...",
    "..#..........#..",
    ".#............#.",
    ".#...#....#...#.",
    "#...#.#..#.#...#",
    "#..............#",
    "#....######....#",
    "#.....#..#.....#",
    ".#.....##.....#.",
    ".#............#.",
    "..##........##..",
    "...#.##..##.#...",
    "...##..##..##...",
  ]),
  egg: rows([
    "......####......",
    "....##....##....",
    "...#........#...",
    "..#..#...#...#..",
    "..#..........#..",
    ".#...#....#...#.",
    ".#............#.",
    ".#..#....#....#.",
    ".#............#.",
    ".#...#.....#..#.",
    "..#..........#..",
    "...##......##...",
    ".....######.....",
    "................",
  ]),
};

export const HEART = rows([".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."]);
export const SKULL = rows([".#####.", "#######", "#..#..#", "#######", ".#.#.#.", ".#####.", "......."]);
export const CROSS = rows(["..###..", "..###..", "#######", "#######", "#######", "..###..", "..###.."]);
export const SUN = rows(["#..#..#", ".#.#.#.", "..###..", "#######", "..###..", ".#.#.#.", "#..#..#"]);
export const BARS = rows(["......#", "....#.#", "....#.#", "..#.#.#", "..#.#.#", "#.#.#.#", "#.#.#.#"]);
export const DROP = rows([".#.", "###", "###", ".#."]);
export const SMALL_ENV = rows(["#######", "##...##", "#.#.#.#", "#..#..#", "#######"]);
export { ENVELOPE, FLAME };

type Shot = { at: number; x: number; y: number; s: number; r?: number };

export const petCam = (f: number, shots: Shot[], len = 22, drift = 0.0001) => {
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

export const Shake: React.FC<{ f: number; hits: { at: number; amount: number; len?: number }[]; children: React.ReactNode }> = ({ f, hits, children }) => {
  const hit = [...hits].reverse().find((h) => f >= h.at);
  const len = hit?.len ?? 12;
  const k = hit && f < hit.at + len ? (1 - (f - hit.at) / len) * hit.amount : 0;
  const dx = k ? (random(`pt-x${f}`) - 0.5) * 2 * k : 0;
  const dy = k ? (random(`pt-y${f}`) - 0.5) * 2 * k : 0;
  return <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) rotate(${k * 0.15 * (random(`pt-r${f}`) - 0.5)}deg)` }}>{children}</AbsoluteFill>;
};

export const Room: React.FC<{ f: number; tint?: string }> = ({ f, tint = "#FCE3EC" }) => (
  <AbsoluteFill style={{ background: `linear-gradient(160deg, ${tint} 0%, #EDE3FF 55%, #DCEBFF 100%)` }}>
    {Array.from({ length: 14 }).map((_, i) => {
      const x = random(`pb-x${i}`) * 1080;
      const y = random(`pb-y${i}`) * 1920;
      const r = 40 + random(`pb-r${i}`) * 90;
      return <div key={i} style={{ position: "absolute", left: x - r, top: y - r + Math.sin(f * 0.02 + i) * 14, width: r * 2, height: r * 2, borderRadius: "50%", background: ["#FFFFFF", "#FFC2D6", "#C9DAFF", "#FFE7B0"][i % 4], opacity: 0.45, filter: "blur(18px)" }} />;
    })}
  </AbsoluteFill>
);

const EGG_PATH = (w: number, h: number) => {
  const cx = w / 2;
  return `M ${cx} 0 C ${w * 0.86} 0 ${w} ${h * 0.36} ${w} ${h * 0.6} C ${w} ${h * 0.86} ${w * 0.78} ${h} ${cx} ${h} C ${w * 0.22} ${h} 0 ${h * 0.86} 0 ${h * 0.6} C 0 ${h * 0.36} ${w * 0.14} 0 ${cx} 0 Z`;
};

export const Shell: React.FC<{ f: number; color?: string; dark?: string; light?: string }> = ({ f, color = SHELL, dark = SHELL_DARK, light = SHELL_LIGHT }) => {
  const { w, h } = EGG;
  const x0 = EGG.cx - w / 2;
  const y0 = EGG.cy - h / 2;
  return (
    <>
      <div style={{ position: "absolute", left: EGG.cx - 380, top: y0 + h - 10, width: 760, height: 80, borderRadius: "50%", background: "rgba(80,50,120,0.28)", filter: "blur(26px)" }} />
      <svg width={260} height={260} style={{ position: "absolute", left: EGG.cx - 130, top: y0 - 190, overflow: "visible" }}>
        <circle cx={130} cy={110} r={70} fill="none" stroke="#C4C8D4" strokeWidth={18} />
        <circle cx={130} cy={110} r={70} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeDasharray="30 200" strokeDashoffset={-f * 0.5} opacity={0.8} />
        <rect x={112} y={170} width={36} height={60} rx={10} fill="#D9DCE6" />
      </svg>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: x0, top: y0, overflow: "visible" }}>
        <defs>
          <radialGradient id="egg-body" cx="0.36" cy="0.3" r="0.85">
            <stop offset="0" stopColor={light} />
            <stop offset="0.45" stopColor={color} />
            <stop offset="1" stopColor={dark} />
          </radialGradient>
          <filter id="egg-speck">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={3} />
            <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -2.2 1.2" />
            <feComposite in2="SourceGraphic" operator="in" />
          </filter>
          <clipPath id="egg-clip">
            <path d={EGG_PATH(w, h)} />
          </clipPath>
        </defs>
        <path d={EGG_PATH(w, h)} fill="url(#egg-body)" />
        <path d={EGG_PATH(w, h)} fill="#FFFFFF" filter="url(#egg-speck)" opacity={0.25} />
        <g clipPath="url(#egg-clip)">
          <ellipse cx={w * 0.3} cy={h * 0.17} rx={w * 0.2} ry={h * 0.07} fill="#FFFFFF" opacity={0.45} transform={`rotate(-28 ${w * 0.3} ${h * 0.17})`} />
          <path d={`M 0 ${h * 0.62} Q ${w / 2} ${h * 0.7} ${w} ${h * 0.62}`} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={6} />
          <ellipse cx={w / 2} cy={h * 1.02} rx={w * 0.55} ry={h * 0.18} fill="rgba(60,30,110,0.22)" />
        </g>
        <path d={EGG_PATH(w, h)} fill="none" stroke="rgba(60,30,110,0.35)" strokeWidth={4} />
      </svg>
      <div style={{ position: "absolute", left: LCD.x - 44, top: LCD.y - 44, width: LCD.w + 88, height: LCD.h + 88, borderRadius: 70, background: "linear-gradient(160deg, #FFFFFF 0%, #E6E0F2 45%, #B8AECB 100%)", boxShadow: "inset 0 6px 14px rgba(255,255,255,0.8), inset 0 -8px 16px rgba(60,30,110,0.25), 0 14px 30px rgba(60,30,110,0.3)" }} />
    </>
  );
};

export const Button: React.FC<{ f: number; x: number; y: number; presses: number[]; color?: string; d?: number }> = ({ f, x, y, presses, color = "#FFD36B", d = 120 }) => {
  const last = [...presses].reverse().find((p) => f >= p);
  const k = last !== undefined && f < last + 8 ? Math.sin(((f - last) / 8) * Math.PI) : 0;
  const ring = last !== undefined && f < last + 16 ? lin(f, last, last + 16) : 1;
  return (
    <div style={{ position: "absolute", left: x - d / 2, top: y - d / 2, width: d, height: d }}>
      <div style={{ position: "absolute", inset: -14, borderRadius: "50%", background: "rgba(60,30,110,0.25)", boxShadow: "inset 0 6px 10px rgba(40,20,80,0.45)" }} />
      {ring < 1 ? <div style={{ position: "absolute", inset: -14 - ring * 60, borderRadius: "50%", border: `${8 * (1 - ring)}px solid ${color}`, opacity: 1 - ring }} /> : null}
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", transform: `translateY(${k * 8}px)`, background: `radial-gradient(circle at 36% 30%, #FFFFFF 0%, ${color} 35%, ${color} 70%, rgba(0,0,0,0.25) 100%)`, boxShadow: `0 ${10 - k * 8}px 0 rgba(60,30,110,0.45), 0 0 ${k * 40}px ${color}` }} />
    </div>
  );
};

export const LcdScreen: React.FC<{ f: number; invert?: number; flicker?: number; children: React.ReactNode }> = ({ f, invert = 0, flicker = 0, children }) => {
  const inv = invert > 0.5;
  const bg = inv ? LCD_INK : LCD_BG;
  const fl = flicker > 0 && Math.floor(f / 2) % 2 === 0 ? 0.82 : 1;
  return (
    <div style={{ position: "absolute", left: LCD.x, top: LCD.y, width: LCD.w, height: LCD.h, borderRadius: 26, overflow: "hidden", background: bg, boxShadow: "inset 0 8px 20px rgba(0,0,0,0.35)", opacity: fl }}>
      <div style={{ position: "absolute", inset: 0, opacity: 0.1, backgroundImage: `linear-gradient(${inv ? "#9FB08A" : LCD_INK} 1px, transparent 1px), linear-gradient(90deg, ${inv ? "#9FB08A" : LCD_INK} 1px, transparent 1px)`, backgroundSize: `${LCD.cell}px ${LCD.cell}px` }} />
      <div style={{ position: "absolute", inset: 0 }}>{children}</div>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(155deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0) 38%)" }} />
    </div>
  );
};

export const ink = (invert = 0) => (invert > 0.5 ? LCD_BG : LCD_INK);

export const Sprite: React.FC<{ art: string[]; x: number; y: number; px: number; color: string; shadow?: boolean }> = ({ art, x, y, px, color, shadow = true }) => {
  const w = (art[0]?.length ?? 0) * px;
  const h = art.length * px;
  const sx = Math.round(x / LCD.cell) * LCD.cell;
  const sy = Math.round(y / LCD.cell) * LCD.cell;
  return (
    <div style={{ position: "absolute", left: sx - w / 2, top: sy - h, filter: shadow ? `drop-shadow(3px 3px 0 rgba(37,48,31,0.22))` : undefined }}>
      <PixelIcon rows={art} px={px} on={color} />
    </div>
  );
};

export const LcdText: React.FC<{ f: number; items: { at: number; text: string }[]; y: number; px?: number; color: string; blink?: { at: number; len: number } }> = ({ f, items, y, px = 8, color, blink }) => {
  const live = [...items].reverse().find((i) => f >= i.at);
  if (!live || !live.text) return null;
  const typed = Math.min(live.text.length, Math.floor((f - live.at) / 1.2) + 1);
  const off = blink && f >= blink.at && f < blink.at + blink.len && Math.floor((f - blink.at) / 5) % 2 === 1;
  if (off) return null;
  const shown = live.text.slice(0, typed).padEnd(live.text.length, " ");
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}>
      <PixelText text={shown} px={px} on={color} />
    </div>
  );
};

export const IconRow: React.FC<{ f: number; icons: string[][]; active: { at: number; index: number }[]; color: string; bg: string }> = ({ f, icons, active, color, bg }) => {
  const live = [...active].reverse().find((a) => f >= a.at);
  const n = icons.length;
  return (
    <>
      {icons.map((ic, i) => {
        const on = live?.index === i && Math.floor(f / 8) % 2 === 0;
        const cx = (LCD.w / n) * (i + 0.5);
        return (
          <div key={i} style={{ position: "absolute", left: cx - 50, top: 16, width: 100, height: 82, borderRadius: 10, background: on ? color : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <PixelIcon rows={ic} px={8} on={on ? bg : color} />
          </div>
        );
      })}
    </>
  );
};

export const Feed: React.FC<{ f: number; times: number[]; to: [number, number]; from?: [number, number]; dur?: number; color: string; art?: string[]; px?: number }> = ({ f, times, to, from = [70, 150], dur = 8, color, art = SMALL_ENV, px = 6 }) => (
  <>
    {times.map((at, i) => {
      const p = lin(step(f, 2), at - dur, at);
      if (f < at - dur || f >= at) return null;
      const fx = from[0] + (i % 3) * 40;
      const x = fx + (to[0] - fx) * p;
      const y = from[1] + (to[1] - from[1]) * p - Math.sin(p * Math.PI) * 60;
      return <Sprite key={i} art={art} x={x} y={y} px={px} color={color} shadow={false} />;
    })}
  </>
);

export const PixelHearts: React.FC<{ f: number; at: number; xs: number[]; y: number; color: string }> = ({ f, at, xs, y, color }) => {
  if (f < at) return null;
  return (
    <>
      {xs.map((x, i) => {
        const period = 36;
        const life = ((step(f, 3) - at + i * 11) % period) / period;
        return <Sprite key={i} art={HEART} x={x + Math.round(Math.sin(life * 6 + i) * 2) * LCD.cell} y={y - life * 160} px={7} color={color} shadow={false} />;
      })}
    </>
  );
};

export const LimitBar: React.FC<{ f: number; at: number; x: number; y: number; w: number; fill?: number; color: string }> = ({ f, at, x, y, w, fill = 0.66, color }) => {
  if (f < at) return null;
  const p = Math.round(inOut(lin(f, at, at + 18)) * fill * 12) / 12;
  const segs = 12;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, height: 48 }}>
      <div style={{ position: "absolute", inset: 0, border: `6px solid ${color}`, borderRadius: 4 }} />
      {Array.from({ length: segs }).map((_, i) => (i / segs < p ? <div key={i} style={{ position: "absolute", left: 12 + i * ((w - 24) / segs), top: 12, width: (w - 24) / segs - 4, height: 24, background: color }} /> : null))}
      <div style={{ position: "absolute", left: 6 + (w - 12) * fill, top: -18, width: 8, height: 84, background: color }} />
    </div>
  );
};

export const RealHearts: React.FC<{ f: number; at: number; count?: number; x?: number; y?: number; spread?: number }> = ({ f, at, count = 14, x = 540, y = 820, spread = 340 }) => {
  if (f < at) return null;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const t0 = at + i * 1.6;
        const u = f - t0;
        if (u < 0) return null;
        const side = i % 2 === 0 ? -1 : 1;
        const ox = x + side * (spread + random(`rh-o${i}`) * 90);
        const oy = y + (random(`rh-y${i}`) - 0.3) * 420;
        const hx = ox + side * u * 1.6 + Math.sin(u * 0.12 + i) * 22;
        const hy = oy - u * (5 + random(`rh-s${i}`) * 5);
        const s = 80 + random(`rh-z${i}`) * 70;
        const p = backOut(lin(f, t0, t0 + 10));
        const fade = 1 - lin(f, t0 + 50, t0 + 70);
        if (fade <= 0) return null;
        return (
          <svg key={i} width={s} height={s} viewBox="0 0 100 92" style={{ position: "absolute", left: hx - s / 2, top: hy - s / 2, opacity: fade, transform: `scale(${p}) rotate(${side * (8 + random(`rh-r${i}`) * 16)}deg)`, filter: "drop-shadow(0 8px 10px rgba(160,40,90,0.3))" }}>
            <path d="M50 88 C20 66 4 48 4 28 C4 12 16 2 30 2 C40 2 46 8 50 16 C54 8 60 2 70 2 C84 2 96 12 96 28 C96 48 80 66 50 88 Z" fill={PINK} />
            <ellipse cx={30} cy={24} rx={12} ry={8} fill="#FFFFFF" opacity={0.6} />
          </svg>
        );
      })}
    </>
  );
};

export const BrandSticker: React.FC<{ f: number; at: number; x: number; y: number; text?: string }> = ({ f, at, x, y, text = "MAIL INFRA" }) => {
  if (f < at) return null;
  const p = expoOut(lin(f, at, at + 8));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(-4deg) scale(${1.7 - 0.7 * p})`, opacity: clamp((f - at) / 3) }}>
      <div style={{ background: BRAND, color: "#FFFFFF", fontFamily: SANS, fontWeight: 900, fontSize: 70, padding: "10px 34px", borderRadius: 22, border: "6px solid #FFFFFF", boxShadow: "0 14px 26px rgba(20,40,90,0.35)", whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};
