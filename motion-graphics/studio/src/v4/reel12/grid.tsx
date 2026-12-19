import type { CSSProperties, ReactNode } from "react";
import { C, SANS, SERIF } from "../../lib/brand";
import { clamp, expoOut, inOut, pop, ramp } from "../../v3/motion";

export const CREAM = C.cream;
export const INK = C.ink;
export const NAVY = C.navyTop;
export const ORANGE = C.brandOrange;
export const RED = C.danger;
export const GREEN = C.success;
export const BLUE = C.brandBlue;

export const COLS = 12;
export const X0 = 60;
export const X1 = 1020;
export const GUT = 16;
export const COL_W = (X1 - X0 - GUT * (COLS - 1)) / COLS;
export const colX = (c: number) => X0 + c * (COL_W + GUT);
export const spanW = (n: number) => n * COL_W + (n - 1) * GUT;
export const TOP_RULE = 360;
export const BOTTOM_RULE = 1640;

export const snapIn = (f: number, at: number, len = 5) => expoOut(clamp((f - at) / len));

export const GridLines: React.FC<{ f: number; color: string; at?: number; opacity?: number }> = ({ f, color, at = -8, opacity = 0.1 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    {Array.from({ length: COLS }, (_, c) => {
      const k = ramp(f, at + c * 0.8, at + c * 0.8 + 12, inOut);
      const x0 = colX(c);
      const x1 = x0 + COL_W;
      return (
        <g key={c} opacity={opacity}>
          <line x1={x0} y1={0} x2={x0} y2={1920 * k} stroke={color} strokeWidth={2} />
          <line x1={x1} y1={1920} x2={x1} y2={1920 - 1920 * k} stroke={color} strokeWidth={2} />
        </g>
      );
    })}
  </svg>
);

export const Rule: React.FC<{ f: number; at: number; y: number; x0?: number; x1?: number; color: string; weight?: number; len?: number; fromRight?: boolean }> = ({ f, at, y, x0 = X0, x1 = X1, color, weight = 4, len = 12, fromRight }) => {
  const k = ramp(f, at, at + len, inOut);
  if (k <= 0) return null;
  const w = (x1 - x0) * k;
  return <div style={{ position: "absolute", top: y - weight / 2, left: fromRight ? x1 - w : x0, width: w, height: weight, background: color }} />;
};

export const Block: React.FC<{ f: number; at: number; c: number; span: number; y: number; h: number; color: string; from?: "left" | "top" | "bottom" | "right"; len?: number; style?: CSSProperties; children?: ReactNode; bleedRight?: boolean; bleedLeft?: boolean; drift?: number }> = ({ f, at, c, span, y, h, color, from = "left", len = 6, style, children, bleedRight, bleedLeft, drift = 0.12 }) => {
  const k = snapIn(f, at, len);
  if (k <= 0) return null;
  const left = bleedLeft ? 0 : colX(c);
  const right = bleedRight ? 1080 : colX(c) + spanW(span);
  const w = right - left;
  const clip = from === "left" ? `inset(0 ${(1 - k) * 100}% 0 0)` : from === "right" ? `inset(0 0 0 ${(1 - k) * 100}%)` : from === "top" ? `inset(0 0 ${(1 - k) * 100}% 0)` : `inset(${(1 - k) * 100}% 0 0 0)`;
  const u = clamp((f - at - len * 0.6) / 8);
  const over = 0.04 * Math.sin(Math.PI * u) * (1 - u);
  const horizontal = from === "left" || from === "right";
  const origin = from === "left" ? "0% 50%" : from === "right" ? "100% 50%" : from === "top" ? "50% 0%" : "50% 100%";
  const settle = horizontal ? `scaleX(${1 + over})` : `scaleY(${1 + over})`;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${-(f - at) * drift}px)` }}>
      <div style={{ position: "absolute", left, top: y, width: w, height: h, background: color, clipPath: clip, ...style, transform: `${style?.transform ?? ""} ${settle}`, transformOrigin: origin }}>{children}</div>
    </div>
  );
};

export const markerCell = (f: number) => {
  const beat = Math.floor(Math.max(0, f) / 15) % COLS;
  return { x: colX(beat), y: TOP_RULE - 14, w: COL_W, h: 28 };
};

export const markerWipe = (f: number, start: number, order: "hv" | "vh" = "hv", len = 10) => {
  const k = clamp((f - start) / len);
  if (k >= 1) return undefined;
  const cell = markerCell(start);
  const a = inOut(clamp(k / 0.5));
  const b = inOut(clamp((k - 0.3) / 0.7));
  const kx = order === "hv" ? a : b;
  const ky = order === "hv" ? b : a;
  const x0 = cell.x * (1 - kx);
  const x1 = cell.x + cell.w + (1080 - cell.x - cell.w) * kx;
  const y0 = cell.y * (1 - ky);
  const y1 = cell.y + cell.h + (1920 - cell.y - cell.h) * ky;
  return `inset(${y0.toFixed(2)}px ${(1080 - x1).toFixed(2)}px ${(1920 - y1).toFixed(2)}px ${x0.toFixed(2)}px)`;
};

export const PaperTexture: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.09, mixBlendMode: "multiply", pointerEvents: "none" }}>
    <filter id="paper-fibre">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.06" numOctaves="3" seed="12" />
      <feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.42  0 0 0 0 0.38  0 0 0 1.2 -0.35" />
    </filter>
    <rect width={1080} height={1920} filter="url(#paper-fibre)" />
  </svg>
);

export const Big: React.FC<{ f: number; at: number; text: string; x?: number; y: number; size: number; color: string; style?: CSSProperties; exitAt?: number }> = ({ f, at, text, x = X0 - 6, y, size, color, style, exitAt }) => {
  const k = snapIn(f, at, 5);
  if (f < at) return null;
  const out = exitAt === undefined ? 0 : inOut(clamp((f - exitAt) / 8));
  if (out >= 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 0.9,
        letterSpacing: "-0.035em",
        color,
        whiteSpace: "pre",
        opacity: clamp((f - at) / 2),
        transform: `translateY(${(1 - pop(f - at)) * size * 0.16}px) translateX(${-out * 1200}px)`,
        ...style,
      }}
    >
      {text}
    </div>
  );
};

export const Note: React.FC<{ f: number; at: number; text: ReactNode; x?: number; y: number; size?: number; color: string; align?: "left" | "right"; style?: CSSProperties }> = ({ f, at, text, x = X0, y, size = 64, color, align = "left", style }) => {
  if (f < at) return null;
  const k = snapIn(f, at, 8);
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        ...(align === "left" ? { left: x } : { right: 1080 - x }),
        fontFamily: SERIF,
        fontStyle: "italic",
        fontWeight: 600,
        fontSize: size,
        lineHeight: 1.15,
        color,
        whiteSpace: "pre",
        opacity: clamp((f - at) / 4),
        transform: `translateX(${(1 - k) * (align === "left" ? -14 : 14)}px)`,
        ...style,
      }}
    >
      {text}
    </div>
  );
};

export const Meta: React.FC<{ f: number; label: string; color: string; muted: string; at: number }> = ({ f, label, color, muted, at }) => {
  const k = snapIn(f, at, 6);
  const beat = Math.floor(Math.max(0, f) / 15) % COLS;
  const hop = expoOut(clamp((Math.max(0, f) % 15) / 4));
  const prev = (beat + COLS - 1) % COLS;
  const sx = colX(prev) + (colX(beat) - colX(prev)) * (beat === 0 ? 1 : hop);
  return (
    <>
      <div style={{ position: "absolute", left: X0, top: 282, fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 56, color: muted }}>Cold email</div>
      <div style={{ position: "absolute", right: 1080 - 900, top: 284, fontFamily: SANS, fontWeight: 700, fontSize: 56, letterSpacing: "0.02em", color, opacity: k, transform: `translateY(${(1 - k) * 10}px)` }}>{label}</div>
      <div style={{ position: "absolute", left: X0, right: 1080 - X1, top: TOP_RULE - 2, height: 4, background: color }} />
      <div style={{ position: "absolute", left: sx, top: TOP_RULE - 14, width: COL_W, height: 28, background: ORANGE }} />
      <div style={{ position: "absolute", left: X0, right: 1080 - X1, top: BOTTOM_RULE - 1, height: 2, background: muted }} />
    </>
  );
};

export const Circle: React.FC<{ cx: number; cy: number; d: number; fill?: string; stroke?: string; sw?: number; s?: number; style?: CSSProperties; children?: ReactNode }> = ({ cx, cy, d, fill = "none", stroke, sw = 6, s = 1, style, children }) => (
  <div style={{ position: "absolute", left: cx - d / 2, top: cy - d / 2, width: d, height: d, borderRadius: "50%", background: fill, boxShadow: stroke ? `inset 0 0 0 ${sw}px ${stroke}` : undefined, transform: `scale(${s})`, display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
    {children}
  </div>
);

export const Tick: React.FC<{ f: number; at: number; size: number; color: string; weight?: number }> = ({ f, at, size, color, weight = 10 }) => {
  const k = ramp(f, at, at + 7, inOut);
  if (k <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
      <path d="M 22 54 L 42 72 L 78 30" fill="none" stroke={color} strokeWidth={weight} strokeLinecap="square" strokeLinejoin="miter" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
    </svg>
  );
};

export { clamp, expoOut, inOut, ramp };
