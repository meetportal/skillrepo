import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, continueRender, delayRender, random, staticFile } from "remotion";
import { clamp, expoOut, lin } from "../craft";

const vitalFonts = delayRender("vital fonts");
Promise.all(
  [
    ["Bold", "700"],
    ["ExtraBold", "800"],
  ].map(([file, weight]) => loadFont({ family: "VitalMono", url: staticFile(`fonts/10-JetBrainsMono-${file}.ttf`), weight: weight as string })),
).then(() => continueRender(vitalFonts));

export const MONO = "VitalMono";
export const SCREEN = "#04120D";
export const GRID = "rgba(57,255,138,0.08)";
export const OK = "#39FF8A";
export const WARN = "#FFC53D";
export const ALERT = "#FF4757";
export const DIM = "#2F6B4E";

export type Segment = { from: number; interval: number | [number, number]; amp?: number };
export type Rhythm = { beats: { at: number; amp: number }[]; flatFrom: number[]; flatTo: number[] };

export const rhythm = (segments: Segment[], until: number, flats: [number, number][] = [], shocks: number[] = []): Rhythm => {
  const beats: { at: number; amp: number }[] = shocks.map((at) => ({ at, amp: 1.7 }));
  let cur = -120;
  let n = 0;
  while (cur < until) {
    const seg = [...segments].reverse().find((s) => cur >= s.from) ?? segments[0];
    if (!seg) break;
    const inFlat = flats.some(([a, b]) => cur >= a && cur < b);
    if (!inFlat) beats.push({ at: cur, amp: (seg.amp ?? 1) * (0.94 + random(`amp${n}`) * 0.12) });
    const iv = Array.isArray(seg.interval) ? seg.interval[0] + random(`iv${n}`) * (seg.interval[1] - seg.interval[0]) : seg.interval;
    cur += inFlat ? 1 : iv;
    n++;
  }
  return { beats, flatFrom: flats.map((x) => x[0]), flatTo: flats.map((x) => x[1]) };
};

const g = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));

export const ecg = (tau: number, r: Rhythm) => {
  let v = 0;
  for (const b of r.beats) {
    const d = tau - b.at;
    if (d < -8 || d > 10) continue;
    v += b.amp * (0.12 * g(d, -5, 1.2) - 0.12 * g(d, -1.2, 0.4) + g(d, 0, 0.45) - 0.28 * g(d, 1.1, 0.45) + 0.24 * g(d, 6, 1.8));
  }
  return v + (random(`n${Math.round(tau * 6)}`) - 0.5) * 0.02;
};

export const lastBeat = (f: number, r: Rhythm) => r.beats.filter((b) => b.at <= f).reduce((m, b) => Math.max(m, b.at), -999);

export const Trace: React.FC<{ f: number; rhythm: Rhythm; x: number; y: number; w: number; h: number; window?: number; color: string; gain?: number }> = ({ f, rhythm: r, x, y, w, h, window = 75, color, gain = 0.38 }) => {
  const head = ((f % window) / window) * w;
  const gap = 46;
  const n = 420;
  const segs: string[][] = [[], []];
  for (let i = 0; i <= n; i++) {
    const px = (i / n) * w;
    const ahead = (px - head + w) % w;
    if (ahead > 0 && ahead < gap) continue;
    const back = (head - px + w) % w;
    const tau = f - (back / w) * window;
    const py = h / 2 - ecg(tau, r) * h * gain;
    const seg = px <= head ? segs[1] : segs[0];
    seg?.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  const headY = h / 2 - ecg(f, r) * h * gain;
  return (
    <svg style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "visible" }}>
      <defs>
        <filter id="trace-glow" x="-10%" y="-30%" width="120%" height="160%">
          <feGaussianBlur stdDeviation={6} />
        </filter>
      </defs>
      {segs.map((s, i) =>
        s.length > 1 ? (
          <g key={i}>
            <polyline points={s.join(" ")} fill="none" stroke={color} strokeWidth={12} opacity={0.45} filter="url(#trace-glow)" strokeLinejoin="round" />
            <polyline points={s.join(" ")} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
          </g>
        ) : null,
      )}
      <circle cx={head} cy={headY} r={9} fill="#FFFFFF" style={{ filter: `drop-shadow(0 0 10px ${color}) drop-shadow(0 0 22px ${color})` }} />
    </svg>
  );
};

export const Monitor: React.FC<{ children: React.ReactNode; alarm?: number }> = ({ children, alarm = 0 }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #2A2F36 0%, #14171B 70%)" }}>
    <div style={{ position: "absolute", left: 50, top: 240, width: 980, height: 1420, borderRadius: 54, background: "linear-gradient(160deg, #3B4048, #1E2227)", boxShadow: "0 40px 80px rgba(0,0,0,0.6), inset 0 2px 0 rgba(255,255,255,0.12)" }}>
      <div style={{ position: "absolute", left: 30, top: 30, right: 30, bottom: 30, borderRadius: 30, background: SCREEN, overflow: "hidden", boxShadow: `inset 0 0 60px rgba(0,0,0,0.8), 0 0 0 ${alarm > 0 ? 8 : 0}px rgba(255,71,87,${alarm})` }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(${GRID} 2px, transparent 2px), linear-gradient(90deg, ${GRID} 2px, transparent 2px)`, backgroundSize: "60px 60px" }} />
        {children}
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0 2px, transparent 2px 5px)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", inset: 0, background: `rgba(255,71,87,${alarm * 0.16})`, pointerEvents: "none" }} />
      </div>
    </div>
  </AbsoluteFill>
);

export const Readout: React.FC<{ f: number; items: { at: number; text: string; color: string; blink?: boolean }[]; x: number; y: number; size?: number }> = ({ f, items, x, y, size = 92 }) => {
  const live = [...items].reverse().find((i) => f >= i.at);
  if (!live) return null;
  const p = expoOut(lin(f, live.at, live.at + 8));
  const blinkOff = live.blink && Math.floor((f - live.at) / 8) % 2 === 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: MONO, fontWeight: 800, fontSize: size, color: live.color, letterSpacing: "0.04em", opacity: blinkOff ? 0.25 : p, transform: `translateX(${(1 - p) * 24}px)`, textShadow: `0 0 18px ${live.color}` }}>{live.text}</div>
  );
};

export const Heart: React.FC<{ f: number; beat: number; color: string; x: number; y: number; size?: number }> = ({ f, beat, color, x, y, size = 96 }) => {
  const k = clamp(1 - (f - beat) / 8);
  return (
    <svg viewBox="0 0 100 90" style={{ position: "absolute", left: x, top: y, width: size, height: size * 0.9, transform: `scale(${1 + 0.18 * k})`, filter: `drop-shadow(0 0 ${8 + 14 * k}px ${color})` }}>
      <path d="M50 82 C20 60 6 44 6 26 C6 12 18 4 30 4 C40 4 46 10 50 18 C54 10 60 4 70 4 C82 4 94 12 94 26 C94 44 80 60 50 82 Z" fill={color} />
    </svg>
  );
};

export const AlarmRow: React.FC<{ f: number; at: number; text: string; fixAt?: number; fix?: string; x: number; y: number; w: number }> = ({ f, at, text, fixAt, fix, x, y, w }) => {
  if (f < at) return null;
  const p = expoOut(lin(f, at, at + 8));
  const fixed = fixAt !== undefined && f >= fixAt;
  const fp = fixAt === undefined ? 0 : expoOut(lin(f, fixAt, fixAt + 8));
  const color = fixed ? OK : ALERT;
  const blink = !fixed && Math.floor((f - at) / 10) % 2 === 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: 104, borderRadius: 18, border: `4px solid ${color}`, background: fixed ? "rgba(57,255,138,0.1)" : `rgba(255,71,87,${blink ? 0.08 : 0.18})`, display: "flex", alignItems: "center", gap: 26, padding: "0 30px", boxSizing: "border-box", opacity: p, transform: `translateX(${(1 - p) * 40}px)`, overflow: "hidden" }}>
      <div style={{ width: 52, height: 52, flexShrink: 0, position: "relative" }}>
        <svg viewBox="0 0 52 52" width={52} height={52}>
          {fixed ? (
            <path d="M8 28 L21 41 L45 12" fill="none" stroke={OK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${fp} 2`} />
          ) : (
            <>
              <path d="M26 4 L49 46 H3 Z" fill={ALERT} />
              <rect x={23} y={17} width={6} height={16} fill={SCREEN} />
              <rect x={23} y={37} width={6} height={6} fill={SCREEN} />
            </>
          )}
        </svg>
      </div>
      <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 54, color, whiteSpace: "nowrap", transform: fixed ? `translateY(${(1 - fp) * 30}px)` : undefined }}>{fixed ? fix : text}</div>
    </div>
  );
};

export const Flash: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  const k = f >= at ? clamp(1 - (f - at) / 10) : 0;
  return k > 0 ? <AbsoluteFill style={{ background: `rgba(235,255,245,${k * 0.9})` }} /> : null;
};
