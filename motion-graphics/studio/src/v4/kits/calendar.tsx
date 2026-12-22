import React from "react";
import { AbsoluteFill, random } from "remotion";
import { SANS } from "../../lib/brand";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";

export const PAD = "#FBF7EE";
export const GRID_LINE = "#E2D9C6";
export const INK = "#1E2230";
export const SPIKE = "#E8404F";
export const GOOD = "#22A873";
export const GOOD_TOP = "#7FE3B8";
export const WARM = "#F4A24A";
export const WOOD_DARK = "#3A2416";

export const PLANE = { cx: 540, cy: 1000, w: 1000, h: 1310, tilt: 15 };
export const COLS = 7;
export const ROWS = 5;
export const HEAD_H = 380;
export const WEEK_H = 64;
export const CELL = PLANE.w / COLS;
export const CELL_H = 166;

export const cellBox = (i: number) => {
  const col = i % COLS;
  const row = Math.floor(i / COLS);
  return { x: col * CELL, y: HEAD_H + WEEK_H + row * CELL_H, w: CELL, h: CELL_H, cx: col * CELL + CELL / 2, cy: HEAD_H + WEEK_H + row * CELL_H + CELL_H / 2 };
};

type Shot = { at: number; x: number; y: number; s: number; r?: number };

export const calCam = (f: number, shots: Shot[], len = 26) => {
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

export const kick = (f: number, ats: number[], amount = 8) => {
  const at = [...ats].reverse().find((a) => f >= a);
  if (at === undefined || f >= at + 10) return "none";
  const k = 1 - (f - at) / 10;
  return `translate(${(random(`ck${f}x`) - 0.5) * 2 * amount * k}px, ${(random(`ck${f}y`) - 0.5) * 2 * amount * k}px) scale(${1 + 0.02 * k})`;
};

export const Desk: React.FC = () => (
  <div style={{ position: "absolute", left: -700, top: -700, width: 2480, height: 3320, background: `radial-gradient(ellipse 42% 36% at 50% 48%, #8A5A36 0%, #6A4126 45%, ${WOOD_DARK} 100%)` }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.55 }}>
      <filter id="cal-wood">
        <feTurbulence type="fractalNoise" baseFrequency="0.004 0.1" numOctaves="3" seed={22} />
        <feColorMatrix values="0 0 0 0 0.4  0 0 0 0 0.24  0 0 0 0 0.12  0 0 0 0.85 0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#cal-wood)" />
    </svg>
  </div>
);

export const Lamp: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 45%, rgba(255,230,190,0.08) 0%, rgba(0,0,0,0) 55%, rgba(12,6,2,0.5) 100%)", pointerEvents: "none" }} />;

export const Plane: React.FC<{ tilt?: number; children: React.ReactNode }> = ({ tilt = PLANE.tilt, children }) => (
  <AbsoluteFill style={{ perspective: 3400, perspectiveOrigin: "50% 25%" }}>
    <div style={{ position: "absolute", left: PLANE.cx - PLANE.w / 2, top: PLANE.cy - PLANE.h / 2, width: PLANE.w, height: PLANE.h, transformStyle: "preserve-3d", transform: `rotateX(${tilt}deg)` }}>{children}</div>
  </AbsoluteFill>
);

export const Pad: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}>
    <div style={{ position: "absolute", left: 18, top: 30, right: -18, bottom: -34, background: "rgba(0,0,0,0.45)", filter: "blur(24px)", borderRadius: 20 }} />
    <div style={{ position: "absolute", inset: 0, background: PAD, borderRadius: 20, overflow: "hidden", boxShadow: "inset 0 0 0 2px rgba(0,0,0,0.06)" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.35 }}>
        <filter id="cal-paper">
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed={6} />
          <feColorMatrix values="0 0 0 0 0.6  0 0 0 0 0.55  0 0 0 0 0.45  0 0 0 0.3 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#cal-paper)" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 26, background: INK }} />
    </div>
    <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}>{children}</div>
  </div>
);

export const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

export const GridLines: React.FC<{ first?: number; days?: number }> = ({ first = 0, days = 30 }) => (
  <>
    {WEEKDAYS.map((d, i) => (
      <div key={i} style={{ position: "absolute", left: i * CELL, top: HEAD_H, width: CELL, height: WEEK_H, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "rgba(30,34,48,0.55)" }}>
        {d}
      </div>
    ))}
    {Array.from({ length: COLS * ROWS }, (_, i) => {
      const b = cellBox(i);
      const off = i < first || i >= first + days;
      return <div key={i} style={{ position: "absolute", left: b.x + 5, top: b.y + 5, width: b.w - 10, height: b.h - 10, borderRadius: 14, border: `3px solid ${GRID_LINE}`, background: off ? "repeating-linear-gradient(135deg, rgba(0,0,0,0.04) 0 10px, rgba(0,0,0,0) 10px 20px)" : "rgba(255,255,255,0.5)", boxSizing: "border-box" }} />;
    })}
  </>
);

export const CellFill: React.FC<{ i: number; f: number; at: number; color: string; outAt?: number }> = ({ i, f, at, color, outAt }) => {
  if (f < at) return null;
  const b = cellBox(i);
  const p = expoOut(lin(f, at, at + 8));
  const out = outAt === undefined ? 1 : 1 - clamp((f - outAt) / 10);
  if (out <= 0) return null;
  return <div style={{ position: "absolute", left: b.x + 5, top: b.y + 5, width: b.w - 10, height: b.h - 10, borderRadius: 14, background: color, opacity: p * out, transform: `scale(${0.7 + 0.3 * p})` }} />;
};

export const Bar3D: React.FC<{ x: number; y: number; w: number; h: number; color?: string; top?: string; children?: React.ReactNode }> = ({ x, y, w, h, color = GOOD, top = GOOD_TOP, children }) => {
  if (h <= 0.5) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - w / 2, width: w, height: w, transformStyle: "preserve-3d" }}>
      <div style={{ position: "absolute", left: 0, top: w, width: w, height: h, transformOrigin: "0 0", transform: "rotateX(90deg)", background: `linear-gradient(0deg, ${color} 0%, color-mix(in srgb, ${color} 75%, #000) 100%)` }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: h, height: w, transformOrigin: "0 0", transform: "rotateY(-90deg)", background: `color-mix(in srgb, ${color} 70%, #000)` }} />
      <div style={{ position: "absolute", left: w, top: 0, width: h, height: w, transformOrigin: "0 0", transform: "rotateY(-90deg)", background: `color-mix(in srgb, ${color} 82%, #000)` }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: w, transform: `translateZ(${h}px)`, background: top, boxShadow: "inset 0 0 0 3px rgba(255,255,255,0.4)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: w, transformStyle: "preserve-3d", transform: `translateZ(${h}px)` }}>{children}</div>
    </div>
  );
};

export const Column: React.FC<{ x: number; y: number; w: number; h: number; color?: string; top?: string; tilt?: number; children?: React.ReactNode }> = ({ x, y, w, h, color = GOOD, top = GOOD_TOP, tilt = PLANE.tilt, children }) => {
  if (h <= 0.5) return null;
  const side = w * 0.34;
  const lift = side * 0.6;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transformStyle: "preserve-3d" }}>
      <div style={{ position: "absolute", left: -w / 2, top: -h - lift, width: w + side, height: h + lift, transformOrigin: `${w / 2}px ${h + lift}px`, transform: `rotateX(${-tilt}deg)` }}>
        <svg width={w + side} height={h + lift} viewBox={`0 0 ${w + side} ${h + lift}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <polygon points={`${w},${lift} ${w + side},0 ${w + side},${h} ${w},${h + lift}`} fill={`color-mix(in srgb, ${color} 68%, #000)`} />
          <polygon points={`0,${lift} ${side},0 ${w + side},0 ${w},${lift}`} fill={top} />
          <rect x={0} y={lift} width={w} height={h} fill={color} />
          <rect x={w * 0.14} y={lift} width={w * 0.16} height={h} fill="rgba(255,255,255,0.22)" />
        </svg>
        <div style={{ position: "absolute", left: w / 2, top: 0, width: 0, height: 0 }}>{children}</div>
      </div>
    </div>
  );
};

export const Billboard: React.FC<{ tilt?: number; children: React.ReactNode }> = ({ tilt = PLANE.tilt, children }) => (
  <div style={{ position: "absolute", left: "50%", top: "50%", transformOrigin: "50% 100%", transform: `translate(-50%, -100%) rotateX(${-tilt}deg)` }}>{children}</div>
);

export const Tick: React.FC<{ i: number; f: number; at: number; color?: string }> = ({ i, f, at, color = GOOD }) => {
  if (f < at) return null;
  const b = cellBox(i);
  const p = backOut(lin(f, at, at + 10));
  const d = inOut(lin(f, at + 2, at + 10));
  const r = 30;
  return (
    <svg width={r * 2 + 8} height={r * 2 + 8} viewBox={`${-r - 4} ${-r - 4} ${r * 2 + 8} ${r * 2 + 8}`} style={{ position: "absolute", left: b.x + b.w - r * 2 - 14, top: b.y + 12, transform: `translateZ(2px) scale(${p})`, overflow: "visible" }}>
      <circle r={r} fill={color} />
      <path d={`M${-r * 0.45} 0 L${-r * 0.1} ${r * 0.35} L${r * 0.5} ${-r * 0.35}`} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${d} 2`} />
    </svg>
  );
};

export const Chip: React.FC<{ f: number; at: number; text: string; color?: string; size?: number }> = ({ f, at, text, color = GOOD, size = 56 }) => {
  const p = f < at ? 0 : backOut(lin(f, at, at + 12));
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: `10px ${size * 0.5}px`, borderRadius: 999, background: f >= at ? color : "rgba(30,34,48,0.06)", border: `3px ${f >= at ? "solid" : "dashed"} ${f >= at ? color : "rgba(30,34,48,0.25)"}`, color: f >= at ? "#FFFFFF" : "rgba(30,34,48,0.35)", fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1.1, whiteSpace: "nowrap", transform: `scale(${f < at ? 1 : 0.6 + 0.4 * p})`, transformOrigin: "0 50%", boxShadow: f >= at ? "0 8px 16px rgba(0,0,0,0.15)" : undefined }}>
      {text}
    </div>
  );
};

export const ScreenStamp: React.FC<{ f: number; at: number; x: number; y: number; text: string; color?: string; rot?: number; size?: number }> = ({ f, at, x, y, text, color = GOOD, rot = -8, size = 130 }) => {
  if (f < at) return null;
  const p = expoOut(lin(f, at, at + 7));
  const id = `cal-sstamp-${at}`;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${1.9 - 0.9 * p})`, opacity: clamp((f - at) / 3), filter: "drop-shadow(0 18px 24px rgba(0,0,0,0.35))" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id}>
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed={15} />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1 1.9" />
          <feComposite in="SourceGraphic" operator="in" />
        </filter>
      </svg>
      <div style={{ filter: `url(#${id})`, border: `${size * 0.1}px solid ${color}`, borderRadius: size * 0.2, padding: `${size * 0.06}px ${size * 0.3}px`, fontFamily: SANS, fontWeight: 900, fontSize: size, color, background: "rgba(255,253,245,0.92)", whiteSpace: "nowrap", lineHeight: 1.1 }}>{text}</div>
    </div>
  );
};

export const PlaneStamp: React.FC<{ f: number; at: number; x: number; y: number; text: string; color?: string; rot?: number; size?: number; outAt?: number }> = ({ f, at, x, y, text, color = SPIKE, rot = -10, size = 150, outAt }) => {
  if (f < at) return null;
  const out = outAt === undefined ? 1 : 1 - clamp((f - outAt) / 10);
  if (out <= 0) return null;
  const p = expoOut(lin(f, at, at + 7));
  const id = `cal-stamp-${at}`;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) translateZ(${4 + (1 - p) * 300}px) rotate(${rot}deg)`, opacity: clamp((f - at) / 3) * out * 0.95 }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id}>
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed={12} />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.2 1.8" />
          <feComposite in="SourceGraphic" operator="in" />
        </filter>
      </svg>
      <div style={{ filter: `url(#${id})`, border: `${size * 0.1}px solid ${color}`, borderRadius: size * 0.18, padding: `${size * 0.04}px ${size * 0.26}px`, fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: "0.04em", color, whiteSpace: "nowrap", lineHeight: 1.1, background: "rgba(255,255,255,0.78)" }}>{text}</div>
    </div>
  );
};

export const Rewind: React.FC<{ f: number; at: number; len?: number }> = ({ f, at, len = 30 }) => {
  if (f < at || f > at + len) return null;
  const p = (f - at) / len;
  const k = Math.sin(p * Math.PI);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `rgba(20,40,80,${0.18 * k})`, mixBlendMode: "multiply" }} />
      {Array.from({ length: 7 }, (_, i) => {
        const y = (((random(`rw-${i}`) * 1920 - f * 90) % 1920) + 1920) % 1920;
        return <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y, height: 6 + random(`rh-${i}`) * 18, background: `rgba(255,255,255,${0.22 * k})` }} />;
      })}
      <div style={{ position: "absolute", left: 540 - 120, top: 380, width: 240, height: 240, borderRadius: "50%", background: `rgba(20,24,36,${0.75 * k})`, display: "flex", alignItems: "center", justifyContent: "center", opacity: k, transform: `scale(${0.8 + 0.2 * k})` }}>
        <svg width={140} height={100} viewBox="0 0 140 100">
          <polygon points="70,10 70,90 10,50" fill="#FFFFFF" />
          <polygon points="130,10 130,90 70,50" fill="#FFFFFF" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

export const heat = (k: number) => {
  const a = [255, 246, 226];
  const b = [255, 205, 140];
  const m = (i: number) => Math.round((a[i] ?? 0) + ((b[i] ?? 0) - (a[i] ?? 0)) * clamp(k));
  return `rgb(${m(0)}, ${m(1)}, ${m(2)})`;
};
