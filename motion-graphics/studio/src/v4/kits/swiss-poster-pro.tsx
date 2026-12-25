import { loadFont } from "@remotion/fonts";
import React, { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { continueRender, delayRender, Img, interpolate, spring, staticFile } from "remotion";
import { chunkWords, EASE, settle, snap, tween, type Word } from "./premium";

export const GROT = "SwissGrotesk";

const fontsLoaded = loadFont({ family: GROT, url: staticFile("fonts/swiss-InterTight-Variable.ttf"), weight: "100 900" }).then(() => document.fonts.ready);

export const useSwissReady = () => {
  const [handle] = useState(() => delayRender("swiss poster fonts"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    fontsLoaded.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  return ready;
};

export const SW = {
  paper: "#EEEADF",
  ink: "#151413",
  red: "#E2261B",
  blue: "#2C68D6",
  wall: "#3A3834",
  wallDeep: "#262522",
  tape: "rgba(226,214,184,0.86)",
};

const SPREAD: Record<string, string> = {
  [SW.ink]: "0 0 0.7px rgba(21,20,19,0.9), 0 0 2.2px rgba(21,20,19,0.22)",
  [SW.red]: "0 0 0.7px rgba(226,38,27,0.9), 0 0 2.4px rgba(226,38,27,0.25)",
  [SW.paper]: "0 0 0.6px rgba(238,234,223,0.9)",
};

export const spread = (color: string) => SPREAD[color] ?? "none";
export const misreg = (color: string) => (color === SW.red ? "translate(1.6px, -1.1px)" : "none");

export const TEX = { paper: "swiss/paper.jpg", wear: "swiss/ink-wear.png" };

export const SHEET = { w: 1080, h: 1920 };
export const TRIM = { l: 36, r: 1044, t: 52, b: 1868 };
export const COLS = 12;
export const X0 = 70;
export const X1 = 1010;
export const GUT = 16;
export const COL = (X1 - X0 - GUT * (COLS - 1)) / COLS;
export const colX = (c: number) => X0 + c * (COL + GUT);
export const spanW = (n: number) => n * COL + (n - 1) * GUT;
export const SAFE = { top: 270, bottom: 1300 };
export const CAPTION_Y = 1176;

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const onBeat = (frame: number, beat = 15, tol = 4) => {
  const near = Math.round(frame / beat) * beat;
  return Math.abs(near - frame) <= tol ? near : frame;
};

export const hit = (f: number, at: number, len = 7) => Math.exp(-Math.max(0, f - at) / len) * (f >= at ? 1 : 0);

export const kick = (f: number, times: number[], amp = 9) =>
  times.reduce((sum, t) => {
    if (f < t || f > t + 22) return sum;
    const d = f - t;
    return sum + amp * Math.exp(-d / 4.5) * Math.cos(d * 1.15);
  }, 0);

export const Preload: React.FC<{ extra?: string[] }> = ({ extra = [] }) => (
  <div style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
    {[TEX.paper, TEX.wear, ...Array.from({ length: 6 }, (_, i) => `r6/grain-${i}.png`), ...extra].map((src) => (
      <Img key={src} src={staticFile(src)} style={{ width: 1, height: 1 }} />
    ))}
  </div>
);

export type GridProps = { at?: number; snaps?: number[]; strength?: number; letters?: boolean; rows?: boolean };

export const GridLines: React.FC<{ f: number } & GridProps> = ({ f, at = -30, snaps = [], strength = 1, letters = true, rows = true }) => {
  const flash = snaps.reduce((m, t) => Math.max(m, hit(f, t, 9)), 0);
  const shift = snaps.reduce((s, t, k) => (f >= t && f < t + 30 ? s + (1 - snap(f, t)) * 16 * (k % 2 ? -1 : 1) : s), 0);
  const alpha = (0.3 + flash * 0.3) * strength;
  const len = TRIM.b - TRIM.t;
  return (
    <svg width={SHEET.w} height={SHEET.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {rows &&
        Array.from({ length: 15 }, (_, r) => {
          const y = TRIM.t + 98 + r * 120;
          const k = tween(f, at + r * 0.6, at + r * 0.6 + 16, EASE.inOut);
          return <line key={`r${r}`} x1={X0} x2={X0 + (X1 - X0) * k} y1={y} y2={y} stroke={SW.blue} strokeWidth={1.2} opacity={alpha * 0.55} />;
        })}
      {Array.from({ length: COLS }, (_, c) => {
        const k = tween(f, at + c * 0.9, at + c * 0.9 + 16, EASE.inOut);
        const x0 = colX(c) + shift * (c % 2 ? 0.6 : 1);
        const x1 = x0 + COL;
        return (
          <g key={c} opacity={alpha}>
            <line x1={x0} y1={TRIM.t} x2={x0} y2={TRIM.t + len * k} stroke={SW.blue} strokeWidth={2} />
            <line x1={x1} y1={TRIM.b} x2={x1} y2={TRIM.b - len * k} stroke={SW.blue} strokeWidth={2} />
            <rect x={x0} y={TRIM.t} width={COL} height={len * k} fill={SW.blue} opacity={0.035 + flash * 0.05} />
          </g>
        );
      })}
      {letters &&
        Array.from({ length: COLS }, (_, c) => (
          <text key={`l${c}`} x={colX(c) + COL / 2} y={TRIM.t + 30} textAnchor="middle" fontFamily={GROT} fontWeight={600} fontSize={19} fill={SW.blue} opacity={(0.55 + flash * 0.4) * strength * tween(f, at + c, at + c + 10)}>
            {String.fromCharCode(65 + c)}
          </text>
        ))}
    </svg>
  );
};

const CropMark: React.FC<{ x: number; y: number; dx: number; dy: number }> = ({ x, y, dx, dy }) => (
  <>
    <div style={{ position: "absolute", left: dx < 0 ? x - 44 : x + 10, top: y - 1, width: 34, height: 2, background: SW.ink }} />
    <div style={{ position: "absolute", left: x - 1, top: dy < 0 ? y - 44 : y + 10, width: 2, height: 34, background: SW.ink }} />
  </>
);

const Target: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 11 }) => (
  <svg width={r * 4} height={r * 4} style={{ position: "absolute", left: x - r * 2, top: y - r * 2 }}>
    <circle cx={r * 2} cy={r * 2} r={r} fill="none" stroke={SW.ink} strokeWidth={1.6} />
    <circle cx={r * 2} cy={r * 2} r={r * 0.45} fill={SW.ink} />
    <line x1={0} x2={r * 4} y1={r * 2} y2={r * 2} stroke={SW.ink} strokeWidth={1.4} />
    <line y1={0} y2={r * 4} x1={r * 2} x2={r * 2} stroke={SW.ink} strokeWidth={1.4} />
  </svg>
);

export const PrinterMarks: React.FC = () => (
  <>
    <CropMark x={TRIM.l} y={TRIM.t} dx={-1} dy={-1} />
    <CropMark x={TRIM.r} y={TRIM.t} dx={1} dy={-1} />
    <CropMark x={TRIM.l} y={TRIM.b} dx={-1} dy={1} />
    <CropMark x={TRIM.r} y={TRIM.b} dx={1} dy={1} />
    <Target x={540} y={24} />
    <Target x={540} y={1896} />
    <Target x={17} y={960} r={8} />
    <Target x={1063} y={960} r={8} />
    <div style={{ position: "absolute", left: 640, top: 1884, display: "flex", gap: 3 }}>
      {[SW.ink, "rgba(21,20,19,0.5)", "rgba(21,20,19,0.2)", SW.red, "rgba(226,38,27,0.5)", "rgba(226,38,27,0.2)", SW.blue, "rgba(44,104,214,0.4)"].map((c, i) => (
        <div key={i} style={{ width: 34, height: 18, background: c }} />
      ))}
    </div>
  </>
);

export const Meta: React.FC<{ left: string; leftSub: string; mid: string; right: string; ruleAt?: number; f: number }> = ({ left, leftSub, mid, right, ruleAt = -40, f }) => {
  const k = tween(f, ruleAt, ruleAt + 18, EASE.inOut);
  const small: CSSProperties = { position: "absolute", fontFamily: GROT, fontSize: 30, lineHeight: 1.12, color: SW.ink, letterSpacing: "-0.01em", textShadow: spread(SW.ink) };
  return (
    <>
      <div style={{ ...small, left: colX(0), top: 118, fontWeight: 800 }}>
        {left}
        <div style={{ fontWeight: 450 }}>{leftSub}</div>
      </div>
      <div style={{ ...small, left: colX(4), top: 118, fontWeight: 800, width: spanW(5) }}>{mid}</div>
      <div style={{ ...small, left: colX(9), top: 118, fontWeight: 450, width: spanW(3) }}>{right}</div>
      <div style={{ position: "absolute", left: X0, top: 226, width: (X1 - X0) * k, height: 9, background: SW.ink }} />
    </>
  );
};

export const Sheet: React.FC<{ f: number; grid?: GridProps; children?: ReactNode; under?: ReactNode }> = ({ f, grid, children, under }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: SHEET.w, height: SHEET.h, background: SW.paper, overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 90% 70% at 18% 8%, rgba(255,253,246,0.55), rgba(255,253,246,0) 60%), linear-gradient(160deg, rgba(0,0,0,0) 55%, rgba(60,48,30,0.07) 100%)" }} />
    {under}
    <GridLines f={f} {...grid} />
    <PrinterMarks />
    {children}
    <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${staticFile(TEX.paper)})`, backgroundSize: "1080px 1920px", mixBlendMode: "multiply", opacity: 0.95, pointerEvents: "none" }} />
    <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${staticFile(TEX.wear)})`, backgroundSize: "1080px 1920px", mixBlendMode: "lighten", opacity: 0.85, pointerEvents: "none" }} />
  </div>
);

export type Enter = "slam" | "drop" | "rise" | "set" | "cut";

export type SlabProps = {
  f: number;
  at: number;
  lines: string[];
  x?: number;
  y: number;
  size: number;
  color?: string;
  weight?: number;
  tracking?: number;
  leading?: number;
  enter?: Enter;
  lineAt?: number[];
  out?: number;
  outLen?: number;
  outTo?: "left" | "up" | "cut";
  rate?: number;
  style?: CSSProperties;
  outline?: boolean;
  fillAt?: number;
  accent?: { line: number; from: number; to: number; color: string };
};

export const Slab: React.FC<SlabProps> = ({ f, at, lines, x = X0 - 6, y, size, color = SW.ink, weight = 900, tracking = -0.05, leading = 0.86, enter = "slam", lineAt, out, outLen = 12, outTo = "left", rate = 1.3, style, outline, fillAt, accent }) => {
  if (f < at - 1) return null;
  if (out !== undefined && outTo === "cut" && f >= out) return null;
  if (out !== undefined && f >= out + outLen + lines.length * 3) return null;
  const lh = size * leading;
  const fill = fillAt === undefined ? (outline ? 0 : 1) : tween(f, fillAt, fillAt + 6);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: misreg(color), ...style }}>
      {lines.map((line, li) => {
        const t0 = lineAt?.[li] ?? at;
        if (f < t0 - 1) return null;
        const o = out === undefined || outTo === "cut" ? 0 : tween(f, out + li * 2, out + li * 2 + outLen, EASE.in);
        let tf = "";
        let op = 1;
        let clip: string | undefined;
        if (enter === "slam") {
          const p = snap(f, t0);
          const s = 1 + (1 - p) * 0.07;
          tf = `scale(${s})`;
          op = f >= t0 ? 1 : 0;
        } else if (enter === "drop") {
          const p = spring({ frame: f - t0, fps: 30, config: { damping: 11, stiffness: 160, mass: 0.9 } });
          tf = `translateY(${(1 - p) * -90}px) rotate(${(1 - p) * (li % 2 ? 3 : -2)}deg)`;
          op = tween(f, t0, t0 + 2);
        } else if (enter === "rise") {
          const p = settle(f, t0);
          clip = "inset(-12% -4% -18% -4%)";
          tf = `translateY(${(1 - p) * 104}%)`;
        }
        if (outTo === "left") tf += ` translateX(${-o * 1250}px)`;
        if (outTo === "up") tf += ` translateY(${-o * 900}px)`;
        const letters = enter === "set" ? Math.floor(Math.max(0, f - t0) / rate) + 1 : Infinity;
        const textStyle: CSSProperties = {
          fontFamily: GROT,
          fontWeight: weight,
          fontSize: size,
          letterSpacing: `${tracking}em`,
          lineHeight: `${lh}px`,
          whiteSpace: "nowrap",
          color: outline ? "transparent" : color,
          textShadow: outline ? "none" : spread(color),
        };
        const chars = Array.from(line);
        return (
          <div key={li} style={{ height: lh, overflow: enter === "rise" ? "hidden" : "visible", clipPath: enter === "rise" ? clip : undefined }}>
            <div style={{ transform: tf, transformOrigin: "0% 60%", opacity: op, position: "relative" }}>
              {outline && (
                <div style={{ ...textStyle, position: "absolute", left: 0, top: 0, WebkitTextStroke: `5px ${SW.blue}`, opacity: 1 - fill }}>{line}</div>
              )}
              <div style={{ ...textStyle, color: outline ? `rgba(21,20,19,${fill})` : color, textShadow: outline && fill > 0.5 ? spread(SW.ink) : textStyle.textShadow }}>
                {chars.map((ch, ci) => {
                  const show = ci < letters;
                  const born = t0 + ci * rate;
                  const ls = enter === "set" ? snap(f, born) : 1;
                  const hot = accent && accent.line === li && ci >= accent.from && ci < accent.to;
                  return (
                    <span
                      key={ci}
                      style={{
                        display: "inline-block",
                        whiteSpace: "pre",
                        opacity: show ? 1 : 0,
                        transform: enter === "set" ? `translateY(${(1 - ls) * -0.22 * size}px)` : undefined,
                        color: hot ? accent.color : undefined,
                        textShadow: hot ? spread(accent.color) : undefined,
                      }}
                    >
                      {ch}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Strike: React.FC<{ f: number; at: number; x: number; y: number; w: number; h?: number; dur?: number; rot?: number; color?: string }> = ({ f, at, x, y, w, h = 22, dur = 8, rot = -1.2, color = SW.red }) => {
  const k = tween(f, at, at + dur, EASE.out);
  if (k <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y - h / 2,
        width: w,
        height: h,
        background: color,
        transform: `${misreg(color)} rotate(${rot}deg) scaleX(${k})`,
        transformOrigin: "0% 50%",
        clipPath: "polygon(0% 12%, 18% 0%, 52% 8%, 83% 0%, 100% 10%, 99% 92%, 70% 100%, 34% 91%, 6% 100%)",
        boxShadow: `0 0 2px ${color}`,
      }}
    />
  );
};

export const Disc: React.FC<{ f: number; at: number; cx: number; cy: number; r: number; color?: string; out?: number; style?: CSSProperties }> = ({ f, at, cx, cy, r, color = SW.red, out, style }) => {
  if (f < at - 1) return null;
  const p = settle(f, at);
  const o = out === undefined ? 0 : tween(f, out, out + 12, EASE.in);
  if (o >= 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: cx - r,
        top: cy - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        background: color,
        mixBlendMode: "multiply",
        transform: `translateX(${-o * 1300}px) scale(${0.6 + 0.4 * p})`,
        opacity: tween(f, at, at + 3),
        boxShadow: `0 0 2px ${color}`,
        ...style,
      }}
    />
  );
};

export const Block: React.FC<{ f: number; at: number; x: number; y: number; w: number; h: number; color?: string; from?: "left" | "right" | "top" | "bottom"; len?: number; out?: number; outLen?: number; children?: ReactNode; blend?: boolean }> = ({ f, at, x, y, w, h, color = SW.red, from = "left", len = 6, out, outLen = 8, children, blend }) => {
  if (f < at) return null;
  const k = tween(f, at, at + len, EASE.out);
  const o = out === undefined ? 0 : tween(f, out, out + outLen, EASE.in);
  if (o >= 1) return null;
  const a = (1 - k + o) * 100;
  const clip = from === "left" ? `inset(0 ${a}% 0 0)` : from === "right" ? `inset(0 0 0 ${a}%)` : from === "top" ? `inset(0 0 ${a}% 0)` : `inset(${a}% 0 0 0)`;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: color, clipPath: clip, transform: misreg(color), mixBlendMode: blend ? "multiply" : undefined, boxShadow: `0 0 1.5px ${color}` }}>
      {children}
    </div>
  );
};

export const Rule: React.FC<{ f: number; at: number; x?: number; y: number; w?: number; h?: number; color?: string; len?: number }> = ({ f, at, x = X0, y, w = X1 - X0, h = 6, color = SW.ink, len = 12 }) => {
  const k = tween(f, at, at + len, EASE.inOut);
  if (k <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, width: w * k, height: h, background: color, transform: misreg(color), boxShadow: `0 0 1px ${color}` }} />;
};

export const Label: React.FC<{ f: number; at: number; x: number; y: number; text: string; size?: number; weight?: number; color?: string; width?: number; out?: number; style?: CSSProperties }> = ({ f, at, x, y, text, size = 48, weight = 700, color = SW.ink, width, out, style }) => {
  if (f < at) return null;
  const p = settle(f, at);
  const o = out === undefined ? 0 : tween(f, out, out + 10, EASE.in);
  if (o >= 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        fontFamily: GROT,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.08,
        letterSpacing: "-0.015em",
        color,
        textShadow: spread(color),
        opacity: tween(f, at, at + 4) * (1 - o),
        transform: `${misreg(color)} translateY(${(1 - p) * 26}px) translateX(${-o * 60}px)`,
        ...style,
      }}
    >
      {text}
    </div>
  );
};

export const TempBar: React.FC<{ f: number; at: number; from: number; to: number; y: number; h?: number; cold?: string; warm?: string; out?: number }> = ({ f, at, from, to, y, h = 128, cold = "cold", warm = "warm", out }) => {
  if (f < at) return null;
  const o = out === undefined ? 0 : tween(f, out, out + 12, EASE.in);
  if (o >= 1) return null;
  const draw = tween(f, at, at + 14, EASE.inOut);
  const p = interpolate(f, [from, to], [0, COLS], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE.inOut });
  const front = colX(Math.min(COLS - 1, Math.floor(p))) + COL * (p - Math.floor(p));
  const full = p >= COLS - 0.001;
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: SHEET.w, height: h + 140, transform: `translateX(${-o * 1250}px)` }}>
      {Array.from({ length: COLS }, (_, c) => {
        const fillK = clamp01(p - c);
        return (
          <div key={c} style={{ position: "absolute", left: colX(c), top: 34, width: COL, height: h, opacity: tween(f, at + c * 0.8, at + c * 0.8 + 6) }}>
            <div style={{ position: "absolute", inset: 0, border: `4px solid ${SW.ink}`, boxShadow: `0 0 1px ${SW.ink}` }} />
            <div style={{ position: "absolute", left: 4, top: 4, bottom: 4, width: `calc(${fillK * 100}% - ${fillK * 8}px)`, background: SW.red, transform: misreg(SW.red) }} />
          </div>
        );
      })}
      {Array.from({ length: COLS * 2 + 1 }, (_, i) => {
        const x = X0 + (i * (X1 - X0)) / (COLS * 2);
        return <div key={`t${i}`} style={{ position: "absolute", left: x - 1.5, top: i % 2 ? 14 : 0, width: 3, height: i % 2 ? 14 : 28, background: SW.ink, opacity: draw }} />;
      })}
      <div style={{ position: "absolute", left: front - 16, top: h + 44, width: 0, height: 0, borderLeft: "16px solid transparent", borderRight: "16px solid transparent", borderBottom: `24px solid ${SW.ink}`, opacity: draw }} />
      <div style={{ position: "absolute", left: X0, top: h + 76, fontFamily: GROT, fontWeight: 750, fontSize: 52, color: SW.ink, textShadow: spread(SW.ink), letterSpacing: "-0.02em" }}>{cold}</div>
      <div style={{ position: "absolute", right: SHEET.w - X1, top: h + 76, fontFamily: GROT, fontWeight: 850, fontSize: 52, color: full ? SW.red : SW.ink, textShadow: spread(full ? SW.red : SW.ink), letterSpacing: "-0.02em" }}>{warm}</div>
    </div>
  );
};

export const Envelope: React.FC<{ w: number; color?: string; flap?: string }> = ({ w, color = SW.ink, flap = SW.paper }) => {
  const h = w * 0.68;
  return (
    <svg width={w} height={h} viewBox="0 0 100 68" style={{ display: "block", overflow: "visible" }}>
      <rect x={0} y={0} width={100} height={68} fill={color} />
      <path d="M4 5 L50 40 L96 5" fill="none" stroke={flap} strokeWidth={6} strokeLinejoin="miter" />
    </svg>
  );
};

export const EnvelopeRow: React.FC<{ f: number; times: number[]; y: number; out?: number; hot?: number; replied?: number[] }> = ({ f, times, y, out, hot = -1, replied = [] }) => {
  const o = out === undefined ? 0 : tween(f, out, out + 12, EASE.in);
  if (o >= 1) return null;
  const shown = times.filter((t) => f >= t).length;
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: SHEET.w, height: 120, transform: `translateX(${-o * 1250}px)` }}>
      {times.map((t, i) => {
        if (f < t || i >= COLS) return null;
        const p = snap(f, t);
        const latest = i === shown - 1 && hot !== 0;
        const isReply = replied.includes(i);
        const color = isReply || (latest && hot > 0) ? SW.red : SW.ink;
        return (
          <div key={i} style={{ position: "absolute", left: colX(i), top: 0, transform: `${misreg(color)} translateY(${(1 - p) * -60}px) rotate(${(1 - p) * -8}deg)`, opacity: tween(f, t, t + 2) }}>
            <Envelope w={COL} color={color} />
          </div>
        );
      })}
      {Array.from({ length: COLS }, (_, i) => (
        <div key={`d${i}`} style={{ position: "absolute", left: colX(i) + COL / 2 - 5, top: COL * 0.68 + 22, width: 10, height: 10, borderRadius: 5, background: i < shown ? SW.ink : "rgba(21,20,19,0.22)" }} />
      ))}
    </div>
  );
};

export const QuoteMark: React.FC<{ f: number; at: number; x: number; y: number; size?: number; out?: number }> = ({ f, at, x, y, size = 520, out }) => {
  if (f < at) return null;
  const p = snap(f, at);
  const o = out === undefined ? 0 : tween(f, out, out + 10, EASE.in);
  if (o >= 1) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: GROT, fontWeight: 900, fontSize: size, lineHeight: 1, color: SW.red, textShadow: spread(SW.red), transform: `${misreg(SW.red)} scale(${1 + (1 - p) * 0.25}) translateX(${-o * 1250}px)`, transformOrigin: "20% 30%", opacity: tween(f, at, at + 2) }}>
      {"\u201C"}
    </div>
  );
};

export type SpecRow = { label: string; value: string };

export const SpecTable: React.FC<{ f: number; at: number; y: number; rows: SpecRow[]; gap?: number; stagger?: number; out?: number }> = ({ f, at, y, rows, gap = 112, stagger = 5, out }) => {
  if (f < at) return null;
  const o = out === undefined ? 0 : tween(f, out, out + 12, EASE.in);
  if (o >= 1) return null;
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: SHEET.w, transform: `translateX(${-o * 1250}px)` }}>
      {rows.map((row, i) => {
        const t = at + i * stagger;
        if (f < t) return null;
        const k = tween(f, t, t + 10, EASE.inOut);
        const p = settle(f, t + 2);
        const tick = snap(f, t + 7);
        return (
          <div key={i} style={{ position: "absolute", left: 0, top: i * gap, width: SHEET.w, height: gap }}>
            <div style={{ position: "absolute", left: X0, top: 0, width: (X1 - X0) * k, height: 4, background: SW.ink }} />
            <div style={{ position: "absolute", left: X0, top: 26, fontFamily: GROT, fontWeight: 600, fontSize: 44, color: SW.ink, textShadow: spread(SW.ink), opacity: p, letterSpacing: "-0.01em" }}>{row.label}</div>
            <div style={{ position: "absolute", left: colX(5), top: 20, fontFamily: GROT, fontWeight: 850, fontSize: 56, color: SW.ink, textShadow: spread(SW.ink), opacity: p, transform: `translateY(${(1 - p) * 18}px)`, letterSpacing: "-0.025em" }}>{row.value}</div>
            <div style={{ position: "absolute", left: colX(11) + COL - 50, top: 26, width: 50, height: 50, background: SW.red, transform: `${misreg(SW.red)} scale(${f >= t + 7 ? tick : 0})` }}>
              <svg width={50} height={50} viewBox="0 0 50 50">
                <path d="M12 26 L21 35 L39 15" fill="none" stroke={SW.paper} strokeWidth={6} strokeLinecap="square" />
              </svg>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const PosterCaption: React.FC<{ f: number; words: Word[]; voAt: number; skip: Set<number>; y?: number; size?: number; max?: number }> = ({ f, words, voAt, skip, y = CAPTION_Y, size = 56, max = 5 }) => {
  const t = f / 30 - voAt;
  const indexed = words.map((w, i) => ({ ...w, i }));
  const chunks = chunkWords(words, max).map((c) => ({ ...c, items: indexed.slice(c.i0, c.i0 + c.words.length).filter((w) => !skip.has(w.i)) })).filter((c) => c.items.length > 0);
  const cur = chunks.find((c, k) => {
    const s = c.items[0]!.start - 0.08;
    const next = chunks[k + 1];
    const e = next ? Math.min(next.items[0]!.start - 0.08, c.items[c.items.length - 1]!.end + 0.7) : c.items[c.items.length - 1]!.end + 0.6;
    return t >= s && t < e;
  });
  if (!cur) return null;
  const startF = Math.round((cur.items[0]!.start - 0.08 + voAt) * 30);
  const p = tween(f, startF, startF + 5);
  return (
    <div style={{ position: "absolute", left: X0, top: y, width: X1 - X0 }}>
      <div style={{ width: COL, height: 10, background: SW.red, transform: `${misreg(SW.red)} scaleX(${p})`, transformOrigin: "0 0", marginBottom: 14 }} />
      <div style={{ fontFamily: GROT, fontWeight: 720, fontSize: size, lineHeight: 1.1, letterSpacing: "-0.02em", color: SW.ink, textShadow: spread(SW.ink), opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
        {cur.items.map((w, k) => (
          <span key={k} style={{ color: t >= w.start - 0.03 ? SW.ink : "rgba(21,20,19,0.3)" }}>
            {w.text}
            {k < cur.items.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

export const BodyCopy: React.FC<{ f: number; at: number; y: number; cols: { c: number; span: number; text: string }[]; size?: number; out?: number }> = ({ f, at, y, cols, size = 30, out }) => {
  if (f < at) return null;
  const o = out === undefined ? 0 : tween(f, out, out + 12, EASE.in);
  if (o >= 1) return null;
  return (
    <>
      {cols.map((col, i) => (
        <div key={i} style={{ position: "absolute", left: colX(col.c), top: y, width: spanW(col.span), fontFamily: GROT, fontWeight: i === 0 ? 800 : 450, fontSize: size, lineHeight: 1.18, letterSpacing: "-0.01em", color: SW.ink, textShadow: spread(SW.ink), opacity: tween(f, at + i * 3, at + i * 3 + 8), transform: `translateX(${-o * 1250}px)` }}>
          {col.text}
        </div>
      ))}
    </>
  );
};

export type WallPan = { at: number; dur?: number };

export const WALL_GAP = 150;

export const wallCamera = (f: number, pans: WallPan[], starts: number[], ends: number[]) => {
  let x = 0;
  let s = 1;
  let active = false;
  let idx = 0;
  pans.forEach((pan, k) => {
    const dur = pan.dur ?? 16;
    const p = clamp01((f - pan.at) / dur);
    if (f >= pan.at) idx = k + 1;
    x += EASE.inOut(p) * (SHEET.w + WALL_GAP);
    if (p > 0 && p < 1) {
      active = true;
      s = Math.min(s, 1 - 0.16 * Math.sin(Math.PI * p));
    }
  });
  const a = starts[idx] ?? 0;
  const b = ends[idx] ?? a + 1;
  const push = 1 + 0.028 * clamp01((f - a) / Math.max(1, b - a));
  return { x, s: active ? s * push : push, active, idx };
};

export const Tape: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 190, height: 58, background: SW.tape, transform: `rotate(${rot}deg)`, boxShadow: "0 2px 3px rgba(0,0,0,0.18)", clipPath: "polygon(2% 0%, 98% 4%, 100% 50%, 97% 100%, 3% 96%, 0% 50%)" }} />
);

export const Wall: React.FC<{ f: number; pans: WallPan[]; sheets: { from: number; to: number; render: (f: number, live: boolean) => ReactNode }[]; kickY?: number; focusY?: number }> = ({ f, pans, sheets, kickY = 0, focusY = 820 }) => {
  const cam = wallCamera(
    f,
    pans,
    sheets.map((s) => s.from),
    sheets.map((s) => s.to),
  );
  const step = SHEET.w + WALL_GAP;
  return (
    <div style={{ position: "absolute", inset: 0, background: SW.wall, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(ellipse 80% 60% at 30% 20%, rgba(255,240,215,0.12), rgba(0,0,0,0) 70%)` }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: SHEET.w,
          height: SHEET.h,
          transformOrigin: `540px ${focusY}px`,
          transform: `scale(${cam.s}) translate(${-cam.x}px, ${kickY}px)`,
        }}
      >
        {sheets.map((sheet, i) => {
          const left = i * step;
          if (Math.abs(left - cam.x) > step * 0.98) return null;
          const lf = Math.max(sheet.from - 30, Math.min(f, sheet.to + 30));
          return (
            <div key={i} style={{ position: "absolute", left, top: 0, width: SHEET.w, height: SHEET.h, boxShadow: cam.active ? "18px 30px 50px rgba(0,0,0,0.45), 3px 5px 8px rgba(0,0,0,0.3)" : undefined }}>
              {sheet.render(lf, f >= sheet.from && f < sheet.to)}
              {cam.active && (
                <>
                  <Tape x={-40} y={-24} rot={-9} />
                  <Tape x={SHEET.w - 150} y={-22} rot={8} />
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
