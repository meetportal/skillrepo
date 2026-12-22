import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, continueRender, delayRender, Img, random, staticFile } from "remotion";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";

const receiptFonts = delayRender("receipt fonts");
Promise.all(
  [
    ["Medium", "500"],
    ["Bold", "700"],
    ["ExtraBold", "800"],
  ].map(([file, weight]) => loadFont({ family: "ReceiptMono", url: staticFile(`fonts/10-JetBrainsMono-${file}.ttf`), weight: weight as string })),
).then(() => continueRender(receiptFonts));

export const MONO = "ReceiptMono";
export const PAPER = "#F7F4EC";
export const INK = "#26252B";
export const THERMAL_RED = "#D0313B";
export const OK_GREEN = "#1F9A66";
export const WALL = "#18213A";
export const WOOD = "#8A5A36";
export const BODY = "#2B2D33";
const TOP_FACE = "linear-gradient(180deg, #4A4D56 0%, #363840 60%, #2E3036 100%)";

export const SLOT_Y = 1370;
export const PAPER_W = 760;
export const ROW_TEXT = 56;

type Shot = { at: number; x: number; y: number; s: number; r?: number };

export const receiptCam = (f: number, shots: Shot[], len = 24) => {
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

export const Counter: React.FC<{ slotY?: number }> = ({ slotY = SLOT_Y }) => {
  const top = slotY + 250;
  return (
    <div style={{ position: "absolute", left: -600, top: -600, width: 2280, height: 3120 }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, #121A30 0%, ${WALL} 45%, #1E2844 100%)` }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(90deg, rgba(255,255,255,0.035) 2px, transparent 2px), linear-gradient(0deg, rgba(255,255,255,0.03) 2px, transparent 2px)", backgroundSize: "180px 90px" }} />
      {[
        [330, 520, 120, "#F4B860"],
        [1980, 700, 150, "#F09C48"],
        [420, 1300, 90, "#F7D08A"],
        [1880, 1500, 110, "#F4B860"],
        [610, 300, 70, "#C8D4EC"],
        [1700, 380, 80, "#F7D08A"],
      ].map(([x, y, r, c], i) => (
        <div key={i} style={{ position: "absolute", left: (x as number) - (r as number), top: (y as number) - (r as number), width: (r as number) * 2, height: (r as number) * 2, borderRadius: "50%", background: c as string, opacity: 0.16, filter: "blur(26px)" }} />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: top + 600 - 40, height: 40, background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.35) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: top + 600, bottom: 0, background: `linear-gradient(180deg, #A06B42 0%, ${WOOD} 30%, #5E3B22 100%)` }}>
        <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.55 }}>
          <filter id="receipt-wood">
            <feTurbulence type="fractalNoise" baseFrequency="0.004 0.12" numOctaves="3" seed={8} />
            <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.28  0 0 0 0 0.15  0 0 0 0.8 0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#receipt-wood)" />
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 8, background: "rgba(255,220,180,0.35)" }} />
      </div>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 34% 40% at 50% 40%, rgba(255,226,170,0.16) 0%, rgba(0,0,0,0) 100%)" }} />
    </div>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 62% at 50% 48%, rgba(0,0,0,0) 55%, rgba(4,6,14,0.55) 100%)", pointerEvents: "none" }} />
);

export const Printer: React.FC<{ f: number; part: "back" | "front"; busy?: boolean; led?: string; slotY?: number; width?: number }> = ({ f, part, busy = false, led = "#3BE08F", slotY = SLOT_Y, width = 940 }) => {
  const left = 540 - width / 2;
  const hum = busy ? (random(`hum-${Math.floor(f / 2)}`) - 0.5) * 2.4 : 0;
  const blink = busy ? (Math.floor(f / 4) % 2 === 0 ? 1 : 0.35) : 1;
  const roll = f * (busy ? 14 : 0.6);
  return (
    <div style={{ position: "absolute", left, top: slotY - 70, width, height: 430, transform: `translateY(${hum}px)` }}>
      {part === "back" ? (
        <>
          <div style={{ position: "absolute", left: 30, right: 30, bottom: -36, height: 70, borderRadius: "50%", background: "rgba(0,0,0,0.55)", filter: "blur(22px)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 120, borderRadius: "56px 56px 10px 10px", background: TOP_FACE, boxShadow: "inset 0 3px 0 rgba(255,255,255,0.14)" }} />
          <div style={{ position: "absolute", left: 60, right: 60, top: 62, height: 18, borderRadius: 9, background: "#0B0C10", boxShadow: "inset 0 4px 6px rgba(0,0,0,0.9)" }} />
        </>
      ) : (
        <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 120, clipPath: "inset(74px 0 0 0)", borderRadius: "56px 56px 10px 10px", background: TOP_FACE }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 74, height: 6, borderRadius: 3, background: "#0B0C10", boxShadow: "0 2px 0 rgba(255,255,255,0.08)" }} />
      <svg width={width - 140} height={26} viewBox={`0 0 ${width - 140} 26`} style={{ position: "absolute", left: 70, top: 82 }}>
        <defs>
          <linearGradient id="tear-bar" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#E8EBF0" />
            <stop offset="0.5" stopColor="#9DA3AE" />
            <stop offset="1" stopColor="#5E636D" />
          </linearGradient>
        </defs>
        <path d={`M0 26 L0 8 ${Array.from({ length: Math.floor((width - 140) / 16) }, (_, i) => `L${i * 16 + 8} 0 L${i * 16 + 16} 8`).join(" ")} L${width - 140} 26 Z`} fill="url(#tear-bar)" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 112, height: 318, borderRadius: "14px 14px 48px 48px", background: `linear-gradient(180deg, #3A3C43 0%, ${BODY} 35%, #1F2025 100%)`, boxShadow: "inset 0 2px 0 rgba(255,255,255,0.12), inset 0 -10px 20px rgba(0,0,0,0.4)", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 60, top: 54, width: 300, height: 190, borderRadius: 22, background: "linear-gradient(160deg, rgba(120,130,150,0.25), rgba(10,12,18,0.85))", boxShadow: "inset 0 0 0 3px rgba(255,255,255,0.06)", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 60, top: 6, width: 180, height: 180, borderRadius: "50%", background: "radial-gradient(circle, #2A2C33 0 22%, #DCD8CE 23% 100%)", opacity: 0.55, transform: `rotate(${roll}deg)` }}>
            {[0, 60, 120].map((a) => (
              <div key={a} style={{ position: "absolute", left: 88, top: 4, width: 4, height: 50, background: "rgba(0,0,0,0.25)", transformOrigin: "2px 86px", transform: `rotate(${a}deg)` }} />
            ))}
          </div>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 40%)" }} />
        </div>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: 420, top: 80 + i * 26, width: 240, height: 8, borderRadius: 4, background: "#16171B", boxShadow: "0 1px 0 rgba(255,255,255,0.07)" }} />
        ))}
        <div style={{ position: "absolute", right: 90, top: 70, width: 30, height: 30, borderRadius: "50%", background: led, opacity: blink, boxShadow: `0 0 ${24 * blink}px ${8 * blink}px ${led}` }} />
        <div style={{ position: "absolute", right: 62, top: 140, width: 86, height: 86, borderRadius: "50%", background: "radial-gradient(circle at 40% 35%, #55585F, #24262B 70%)", boxShadow: "0 6px 10px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,255,255,0.15)" }} />
      </div>
        </>
      )}
    </div>
  );
};

export type Row =
  | { at: number; kind: "title"; text: string; size?: number }
  | { at: number; kind: "text"; text: string; size?: number; color?: string; align?: "left" | "center" | "right" }
  | { at: number; kind: "item"; label: string; value?: string; valueAt?: number; color?: string; check?: boolean; size?: number }
  | { at: number; kind: "total"; label: string; value: string; valueAt?: number; color?: string; size?: number }
  | { at: number; kind: "rule"; double?: boolean }
  | { at: number; kind: "logo" }
  | { at: number; kind: "barcode" }
  | { at: number; kind: "gap"; h?: number };

export const rowHeight = (r: Row) => {
  switch (r.kind) {
    case "title":
      return (r.size ?? 100) * 1.25;
    case "text":
      return (r.size ?? 44) * 1.5;
    case "item":
      return (r.size ?? ROW_TEXT) * 1.42;
    case "total":
      return (r.size ?? 72) * 1.3 + 56;
    case "rule":
      return 44;
    case "logo":
      return 150;
    case "barcode":
      return 130;
    case "gap":
      return r.h ?? 30;
  }
};

const FEED = 10;
const feedOf = (f: number, at: number) => {
  const raw = lin(f, at, at + FEED);
  const stepped = Math.floor(raw * 5) / 5;
  return inOut(raw * 0.5 + stepped * 0.5);
};

export const paperLength = (f: number, rows: Row[]) => {
  const first = rows[0];
  if (!first) return 0;
  let len = 34 * inOut(lin(f, first.at, first.at + FEED));
  for (const r of rows) len += rowHeight(r) * inOut(lin(f, r.at, r.at + FEED));
  return len;
};

export const followCam = (f: number, length: (g: number) => number, opts: { minLen?: number; slotY?: number; maxS?: number; minS?: number; lag?: number; tilt?: number } = {}) => {
  const { minLen = 420, slotY = SLOT_Y, maxS = 1.3, minS = 1.0, lag = 14, tilt = 0.6 } = opts;
  let y = 0;
  let s = 0;
  for (let k = 0; k < lag; k++) {
    const len = Math.max(minLen, length(f - k));
    const top = slotY - len - 230;
    const bottom = slotY + 400;
    s += clamp(1720 / (bottom - top), minS, maxS);
    y += (top + bottom) / 2 + 30;
  }
  s /= lag;
  y /= lag;
  const r = Math.sin(f / 70) * tilt;
  return `translate(540px, 960px) rotate(${r}deg) scale(${s}) translate(-540px, ${-y}px)`;
};

export const feeding = (f: number, rows: Row[]) => rows.some((r) => f >= r.at && f < r.at + FEED);

const develop = (f: number, at?: number) => (at === undefined ? 1 : f < at ? 0 : 0.2 + 0.8 * expoOut(lin(f, at, at + 9)));

const Check: React.FC<{ size: number; color: string; p: number }> = ({ size, color, p }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ display: "block", flexShrink: 0 }}>
    <path d="M7 21 L16 30 L34 10" fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 2`} />
  </svg>
);

const RowView: React.FC<{ r: Row; f: number }> = ({ r, f }) => {
  const h = rowHeight(r);
  const base: React.CSSProperties = { height: h, display: "flex", alignItems: "center", fontFamily: MONO, color: INK, whiteSpace: "pre", position: "relative" };
  switch (r.kind) {
    case "title":
      return <div style={{ ...base, justifyContent: "center", fontSize: r.size ?? 100, fontWeight: 800, letterSpacing: "0.08em" }}>{r.text}</div>;
    case "text":
      return <div style={{ ...base, justifyContent: r.align === "left" ? "flex-start" : r.align === "right" ? "flex-end" : "center", fontSize: r.size ?? 44, fontWeight: 700, letterSpacing: "0.06em", color: r.color ?? INK }}>{r.text}</div>;
    case "item": {
      const size = r.size ?? ROW_TEXT;
      const d = develop(f, r.valueAt);
      return (
        <div style={{ ...base, fontSize: size, fontWeight: 800 }}>
          <span>{r.label}</span>
          <span style={{ flex: 1, margin: `0 14px`, height: size * 0.5, borderBottom: `6px dotted rgba(38,37,43,0.45)` }} />
          {r.check ? (
            <span style={{ opacity: d, filter: `blur(${(1 - d) * 3}px)` }}>
              <Check size={size * 1.05} color={r.color ?? OK_GREEN} p={d} />
            </span>
          ) : (
            <span style={{ color: r.color ?? INK, opacity: d, filter: `blur(${(1 - d) * 3}px)` }}>{r.value ?? ""}</span>
          )}
        </div>
      );
    }
    case "total": {
      const size = r.size ?? 72;
      const d = develop(f, r.valueAt);
      return (
        <div style={{ ...base, flexDirection: "column", alignItems: "stretch", justifyContent: "center" }}>
          <div style={{ fontSize: 50, fontWeight: 800, letterSpacing: "0.12em" }}>{r.label}</div>
          <div style={{ fontSize: size, fontWeight: 800, color: r.color ?? INK, textAlign: "right", opacity: d, filter: `blur(${(1 - d) * 4}px)`, letterSpacing: "0.02em" }}>{r.value}</div>
        </div>
      );
    }
    case "rule":
      return (
        <div style={{ ...base, flexDirection: "column", justifyContent: "center", gap: 6 }}>
          <div style={{ width: "100%", borderTop: `5px dashed rgba(38,37,43,0.55)` }} />
          {r.double ? <div style={{ width: "100%", borderTop: `5px dashed rgba(38,37,43,0.55)` }} /> : null}
        </div>
      );
    case "logo":
      return (
        <div style={{ ...base, justifyContent: "center" }}>
          <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ width: 520, height: "auto", filter: "brightness(0) opacity(0.88)" }} />
        </div>
      );
    case "barcode":
      return (
        <div style={{ ...base, justifyContent: "center", gap: 0 }}>
          {Array.from({ length: 46 }, (_, i) => (
            <div key={i} style={{ width: 4 + Math.floor(random(`bar-${i}`) * 3) * 4, height: 96, background: random(`gap-${i}`) > 0.35 ? INK : "transparent" }} />
          ))}
        </div>
      );
    case "gap":
      return <div style={{ height: h }} />;
  }
};

const crumplePoly = (p: number, seed: string) => {
  const n = 32;
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const k = i / n;
    const per = k * 4;
    const side = Math.floor(per);
    const t = per - side;
    let x = 0;
    let y = 0;
    if (side === 0) [x, y] = [t, 0];
    else if (side === 1) [x, y] = [1, t];
    else if (side === 2) [x, y] = [1 - t, 1];
    else [x, y] = [0, 1 - t];
    const pull = p * (0.08 + random(`${seed}-${i}`) * 0.3);
    x = x + (0.5 - x) * pull;
    y = y + (0.5 - y) * pull;
    pts.push(`${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`);
  }
  return `polygon(${pts.join(",")})`;
};

const Creases: React.FC<{ p: number; seed: string }> = ({ p, seed }) => (
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: p, mixBlendMode: "multiply" }}>
    {Array.from({ length: 14 }, (_, i) => {
      const x1 = random(`${seed}-cx1-${i}`) * 100;
      const y1 = random(`${seed}-cy1-${i}`) * 100;
      const x2 = random(`${seed}-cx2-${i}`) * 100;
      const y2 = random(`${seed}-cy2-${i}`) * 100;
      return <path key={i} d={`M${x1} ${y1} L${(x1 + x2) / 2 + 6} ${(y1 + y2) / 2 - 4} L${x2} ${y2}`} fill="none" stroke="rgba(60,50,40,0.5)" strokeWidth={0.7} vectorEffect="non-scaling-stroke" />;
    })}
    {Array.from({ length: 10 }, (_, i) => {
      const cx = random(`${seed}-fx-${i}`) * 100;
      const cy = random(`${seed}-fy-${i}`) * 100;
      return <polygon key={`p${i}`} points={`${cx},${cy} ${cx + 18},${cy + 6} ${cx + 6},${cy + 20}`} fill={`rgba(40,30,20,${0.08 + random(`${seed}-fa-${i}`) * 0.18})`} />;
    })}
  </svg>
);

export const PaperBall: React.FC<{ size?: number; seed?: string; spin?: number }> = ({ size = 300, seed = "ball", spin = 0 }) => {
  const n = 18;
  const outline = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const r = 41 + random(`${seed}-r-${i}`) * 8;
    return `${(50 + Math.cos(a) * r).toFixed(2)},${(50 + Math.sin(a) * r).toFixed(2)}`;
  });
  const inside = (k: string) => {
    const a = random(`${k}-a`) * Math.PI * 2;
    const r = Math.sqrt(random(`${k}-r`)) * 40;
    return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r] as const;
  };
  const clipId = `ball-clip-${seed}`;
  const gradId = `ball-grad-${seed}`;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible", transform: `rotate(${spin}deg)` }}>
      <defs>
        <radialGradient id={gradId} cx="0.36" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#FFFDF7" />
          <stop offset="0.6" stopColor="#F1ECE1" />
          <stop offset="1" stopColor="#C9C2B4" />
        </radialGradient>
        <clipPath id={clipId}>
          <polygon points={outline.join(" ")} />
        </clipPath>
      </defs>
      <polygon points={outline.join(" ")} fill={`url(#${gradId})`} stroke="rgba(90,80,70,0.45)" strokeWidth={0.8} strokeLinejoin="round" />
      <g clipPath={`url(#${clipId})`}>
        {Array.from({ length: 26 }, (_, i) => {
          const p1 = inside(`${seed}-t1-${i}`);
          const p2 = inside(`${seed}-t2-${i}`);
          const p3 = inside(`${seed}-t3-${i}`);
          const dark = random(`${seed}-td-${i}`) > 0.45;
          return <polygon key={i} points={`${p1[0]},${p1[1]} ${p2[0]},${p2[1]} ${p3[0]},${p3[1]}`} fill={dark ? `rgba(70,60,50,${0.04 + random(`${seed}-ta-${i}`) * 0.1})` : `rgba(255,255,255,${0.25 + random(`${seed}-ta-${i}`) * 0.45})`} />;
        })}
        {Array.from({ length: 12 }, (_, i) => {
          const p1 = inside(`${seed}-l1-${i}`);
          const p2 = inside(`${seed}-l2-${i}`);
          const p3 = inside(`${seed}-l3-${i}`);
          return <polyline key={i} points={`${p1[0]},${p1[1]} ${p2[0]},${p2[1]} ${p3[0]},${p3[1]}`} fill="none" stroke={i % 2 === 0 ? "rgba(255,255,255,0.85)" : "rgba(80,70,60,0.22)"} strokeWidth={0.6} strokeLinejoin="round" />;
        })}
        {Array.from({ length: 9 }, (_, i) => {
          const [x, y] = inside(`${seed}-ink-${i}`);
          return <rect key={i} x={x - 6} y={y - 1} width={6 + random(`${seed}-lw-${i}`) * 10} height={1.8} fill={i % 3 === 0 ? "rgba(208,49,59,0.6)" : "rgba(38,37,43,0.5)"} transform={`rotate(${random(`${seed}-la-${i}`) * 90 - 45} ${x} ${y})`} />;
        })}
      </g>
    </svg>
  );
};

export const InkStamp: React.FC<{ f: number; at: number; x: number; y: number; text: string; color?: string; rot?: number; size?: number }> = ({ f, at, x, y, text, color = THERMAL_RED, rot = -10, size = 84 }) => {
  if (f < at) return null;
  const p = expoOut(lin(f, at, at + 6));
  const id = `stamp-${text.replace(/[^A-Za-z]/g, "")}-${at}`;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${1.8 - 0.8 * p})`, opacity: clamp((f - at) / 3) * 0.95, zIndex: 6, mixBlendMode: "multiply" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={5} />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.3 1.75" />
          <feComposite in="SourceGraphic" operator="in" />
        </filter>
      </svg>
      <div style={{ filter: `url(#${id})`, border: `${size * 0.1}px solid ${color}`, borderRadius: size * 0.2, padding: `${size * 0.1}px ${size * 0.3}px`, fontFamily: MONO, fontWeight: 800, fontSize: size, letterSpacing: "0.05em", color, whiteSpace: "nowrap", lineHeight: 1.1 }}>{text}</div>
    </div>
  );
};

export const Receipt: React.FC<{
  f: number;
  rows: Row[];
  slotY?: number;
  width?: number;
  tearAt?: number;
  crumpleAt?: number;
  toss?: [number, number];
  glowAt?: number;
  seed?: string;
  children?: React.ReactNode;
}> = ({ f, rows, slotY = SLOT_Y, width = PAPER_W, tearAt, crumpleAt, toss = [-260, 1500], glowAt, seed = "receipt", children }) => {
  const first = rows[0];
  if (!first || f < first.at) return null;
  const lead = 34;
  let fed = lead * feedOf(f, first.at);
  let total = lead;
  for (const r of rows) {
    const h = rowHeight(r);
    fed += h * feedOf(f, r.at);
    total += h;
  }
  const tail = 40;
  const torn = tearAt !== undefined && f >= tearAt;
  if (torn) fed += tail * expoOut(lin(f, tearAt, tearAt + 5));
  const tearLift = torn ? 26 * backOut(lin(f, tearAt, tearAt + 8)) : 0;
  const tearRot = torn ? -2.5 * expoOut(lin(f, tearAt, tearAt + 8)) : 0;
  const crumple = crumpleAt === undefined ? 0 : inOut(lin(f, crumpleAt, crumpleAt + 18));
  const sway = Math.sin(f / 26) * 0.5 + Math.sin(f / 11) * 0.15;
  const top = slotY - fed - tearLift;
  const ballAt = crumpleAt === undefined ? 0 : crumpleAt + 14;
  const ballIn = crumpleAt === undefined ? 0 : clamp((f - ballAt) / 5);
  const fly = crumpleAt === undefined ? 0 : lin(f, crumpleAt + 22, crumpleAt + 42);
  const centerX = 540;
  const centerY = top + fed / 2;
  if (fly >= 1) return null;
  const glow = glowAt === undefined ? 0 : expoOut(lin(f, glowAt, glowAt + 14));
  return (
    <>
      {crumple < 1 ? (
        <div
          style={{
            position: "absolute",
            left: centerX - width / 2,
            top,
            width,
            height: fed,
            transformOrigin: "50% 100%",
            transform: `rotate(${sway + tearRot}deg)`,
            opacity: crumpleAt === undefined ? 1 : 1 - clamp((f - ballAt) / 4),
            filter: glow > 0 ? `drop-shadow(0 0 ${30 * glow}px rgba(48,200,152,${0.7 * glow})) drop-shadow(0 18px 26px rgba(0,0,0,0.4))` : "drop-shadow(0 18px 26px rgba(0,0,0,0.4))",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              transformOrigin: "50% 50%",
              transform: `scale(${1 - crumple * 0.62}, ${1 - crumple * 0.8}) rotate(${crumple * 14}deg)`,
              clipPath: crumple > 0 ? crumplePoly(crumple, seed) : `polygon(${zig(0, seed)}, 100% 100%, 0 100%)`,
              background: PAPER,
              overflow: "hidden",
              filter: crumple > 0 ? `brightness(${1 - crumple * 0.12})` : undefined,
            }}
          >
            <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.5, mixBlendMode: "multiply" }}>
              <filter id={`paper-${seed}`}>
                <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed={3} />
                <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.5  0 0 0 0 0.42  0 0 0 0.35 0" />
              </filter>
              <rect width="100%" height="100%" filter={`url(#paper-${seed})`} />
            </svg>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: total + 40, padding: `${lead}px 44px 0`, boxSizing: "border-box" }}>
              {rows.map((r, i) => (
                <RowView key={i} r={r} f={f} />
              ))}
              {children}
            </div>
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(0,0,0,0.10) 0%, rgba(0,0,0,0) 8%, rgba(255,255,255,0) 50%, rgba(0,0,0,0) 92%, rgba(0,0,0,0.12) 100%)" }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 60, background: "linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(255,255,255,0.4) 30%, rgba(0,0,0,0) 100%)" }} />
            {crumple > 0 ? <Creases p={crumple} seed={seed} /> : null}
            {glowAt !== undefined && f > glowAt + 8 && f < glowAt + 34 ? (
              <div style={{ position: "absolute", inset: 0, background: `linear-gradient(115deg, rgba(255,255,255,0) ${lin(f, glowAt + 8, glowAt + 34) * 160 - 40}%, rgba(255,255,255,0.75) ${lin(f, glowAt + 8, glowAt + 34) * 160 - 25}%, rgba(255,255,255,0) ${lin(f, glowAt + 8, glowAt + 34) * 160 - 10}%)`, mixBlendMode: "screen" }} />
            ) : null}
          </div>
        </div>
      ) : null}
      {ballIn > 0 ? (
        <div
          style={{
            position: "absolute",
            left: centerX + (toss[0] - centerX) * fly - 170,
            top: centerY + (toss[1] - centerY) * fly - 520 * Math.sin(fly * Math.PI) * 0.6 - 170,
            width: 340,
            height: 340,
            opacity: ballIn,
            transform: `scale(${0.7 + 0.3 * expoOut(ballIn)})`,
            filter: "drop-shadow(0 30px 30px rgba(0,0,0,0.45))",
            zIndex: 8,
          }}
        >
          <PaperBall size={340} seed={seed} spin={fly * 420 + clamp((f - ballAt) / 8) * 30} />
        </div>
      ) : null}
    </>
  );
};

const zig = (y: number, seed: string) => {
  const pts: string[] = [];
  for (let i = 0; i <= 38; i++) pts.push(`${((i / 38) * 100).toFixed(2)}% ${(y + (i % 2 === 0 ? 0 : 6 + random(`${seed}-z-${i}`) * 6)).toFixed(1)}px`);
  return pts.join(",");
};

export const kick = (f: number, ats: number[], amount = 8) => {
  const at = [...ats].reverse().find((a) => f >= a);
  if (at === undefined || f >= at + 10) return "none";
  const k = 1 - (f - at) / 10;
  const dx = (random(`kx${f}`) - 0.5) * 2 * amount * k;
  const dy = (random(`ky${f}`) - 0.5) * 2 * amount * k;
  return `translate(${dx}px, ${dy}px) scale(${1 + 0.025 * k})`;
};

export const TicketRail: React.FC<{ f: number; y?: number; tickets?: { x: number; w: number; h: number; rot: number; red?: boolean }[] }> = ({
  f,
  y = 520,
  tickets = [
    { x: 70, w: 250, h: 430, rot: -3, red: true },
    { x: 330, w: 230, h: 360, rot: 2 },
    { x: 760, w: 240, h: 400, rot: -2, red: true },
    { x: 1010, w: 250, h: 460, rot: 3 },
  ],
}) => (
  <div style={{ position: "absolute", left: -200, top: y - 20, width: 1480, height: 600, filter: "blur(5px)", opacity: 0.72 }}>
    {tickets.map((k, i) => (
      <div key={i} style={{ position: "absolute", left: k.x + 200 - k.w / 2, top: 26, width: k.w, height: k.h, transformOrigin: "50% 0", transform: `rotate(${k.rot + Math.sin(f / 33 + i * 1.7) * 0.6}deg)`, background: "linear-gradient(180deg, #CFCAC0 0%, #E6E1D6 40%, #BDB7AB 100%)", boxShadow: "0 16px 24px rgba(0,0,0,0.45)", padding: "40px 26px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ height: 34, width: "70%", alignSelf: "center", background: "rgba(38,37,43,0.7)" }} />
        {Array.from({ length: Math.floor(k.h / 70) }, (_, j) => (
          <div key={j} style={{ height: 14, width: `${55 + random(`tk-${i}-${j}`) * 40}%`, background: k.red && j === Math.floor(k.h / 70) - 1 ? "rgba(208,49,59,0.85)" : "rgba(38,37,43,0.45)" }} />
        ))}
      </div>
    ))}
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 34, borderRadius: 17, background: "linear-gradient(180deg, #D9DCE2 0%, #8E939C 55%, #4E525A 100%)", boxShadow: "0 12px 18px rgba(0,0,0,0.5)" }} />
  </div>
);
