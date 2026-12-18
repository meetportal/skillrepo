import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, continueRender, delayRender, random, staticFile } from "remotion";
import { SANS } from "../../lib/brand";
import { backOut, clamp, expoOut, halftone, lin } from "../craft";

const newsFonts = delayRender("news fonts");
Promise.all([
  loadFont({ family: "NewsSerif", url: staticFile("fonts/news-PlayfairDisplay.ttf"), weight: "400 900" }),
  loadFont({ family: "NewsGothic", url: staticFile("fonts/news-UnifrakturMaguntia.ttf"), weight: "400" }),
]).then(() => continueRender(newsFonts));

export const NEWS_SERIF = "NewsSerif";
export const BLACKLETTER = "NewsGothic";
export const NEWSPRINT = "#EFE8D8";
export const INK = "#1A1714";
export const GREYINK = "#8E8676";
export const PEN = "#D33A2C";
export const DESK = "#24201B";
export const PAGE_W = 1000;
export const PAGE_H = 1500;

export const Desk: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(90% 60% at 50% 40%, #3A3229, ${DESK})` }}>
    <AbsoluteFill style={{ ...halftone("rgba(0,0,0,0.25)", 10) }} />
  </AbsoluteFill>
);

export const Page: React.FC<{ children: React.ReactNode; x?: number; y?: number; seed?: number; shade?: number }> = ({ children, x = 40, y = 210, seed = 4, shade = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: PAGE_W, height: PAGE_H, background: NEWSPRINT, boxShadow: "0 30px 70px rgba(0,0,0,0.55)", overflow: "hidden" }}>
    <svg width={PAGE_W} height={PAGE_H} style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.5 }}>
      <filter id={`fibre-${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9 0.35" numOctaves={2} seed={seed} />
        <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.5  0 0 0 0 0.42  0 0 0 0.35 0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#fibre-${seed})`} />
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: PAGE_H / 2 - 1, height: 3, background: "linear-gradient(90deg, rgba(0,0,0,0.05), rgba(0,0,0,0.13), rgba(0,0,0,0.05))" }} />
    {children}
    <AbsoluteFill style={{ background: "radial-gradient(130% 90% at 50% 40%, transparent 60%, rgba(120,95,50,0.25))" }} />
    {shade > 0 && <AbsoluteFill style={{ background: `rgba(20,16,12,${shade})` }} />}
  </div>
);

export const Spin: React.FC<{ f: number; at: number; dur?: number; turns?: number; children: React.ReactNode; origin?: string }> = ({ f, at, dur = 22, turns = 2, children, origin = "50% 50%" }) => {
  if (f < at) return null;
  const p = expoOut(lin(f, at, at + dur));
  const blur = (1 - p) * 8;
  return <AbsoluteFill style={{ transform: `scale(${0.04 + 0.96 * p}) rotate(${(1 - p) * turns * 360}deg)`, transformOrigin: origin, filter: blur > 0.4 ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>;
};

export const Masthead: React.FC<{ name: string; strip: string[]; y?: number }> = ({ name, strip, y = 30 }) => (
  <div style={{ position: "absolute", left: 40, right: 40, top: y }}>
    <div style={{ fontFamily: BLACKLETTER, fontSize: 118, color: INK, textAlign: "center", lineHeight: 1.1 }}>{name}</div>
    <div style={{ marginTop: 10, borderTop: `6px solid ${INK}`, borderBottom: `2px solid ${INK}`, height: 6 }} />
    <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 6px", fontFamily: NEWS_SERIF, fontWeight: 700, fontSize: 28, letterSpacing: "0.12em", color: INK }}>
      {strip.map((s) => (
        <span key={s}>{s}</span>
      ))}
    </div>
    <div style={{ borderTop: `2px solid ${INK}` }} />
  </div>
);

export type HeadWord = { text: string; at: number; color?: string };

export const Headline: React.FC<{ f: number; lines: HeadWord[][]; size?: number; y: number; x?: number; w?: number; align?: "center" | "left"; weight?: number }> = ({ f, lines, size = 140, y, x = 40, w = PAGE_W - 80, align = "center", weight = 900 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, textAlign: align, fontFamily: NEWS_SERIF, fontWeight: weight, fontSize: size, lineHeight: 0.98, color: INK, letterSpacing: "-0.02em" }}>
    {lines.map((line, li) => (
      <div key={li} style={{ whiteSpace: "nowrap" }}>
        {line.map((word) => {
          const k = f < word.at ? 0 : clamp((f - word.at) / 5);
          const s = 1 + (1 - backOut(k)) * 0.35;
          return (
            <span key={word.text} style={{ display: "inline-block", margin: "0 0.12em", opacity: k > 0 ? 1 : 0, color: word.color ?? INK, transform: `scale(${s})`, filter: k < 1 ? `blur(${(1 - k) * 6}px)` : undefined }}>
              {word.text}
            </span>
          );
        })}
      </div>
    ))}
  </div>
);

export const BodyText: React.FC<{ x: number; y: number; w: number; h: number; cols?: number; seed: string; dropCap?: string; line?: number }> = ({ x, y, w, h, cols = 1, seed, dropCap, line = 30 }) => {
  const gap = 28;
  const cw = (w - gap * (cols - 1)) / cols;
  const rows = Math.floor(h / line);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      {Array.from({ length: cols }).map((_, c) => (
        <div key={c} style={{ position: "absolute", left: c * (cw + gap), top: 0, width: cw, height: h }}>
          {c > 0 && <div style={{ position: "absolute", left: -gap / 2 - 1, top: 0, bottom: 0, width: 2, background: "rgba(26,23,20,0.35)" }} />}
          {Array.from({ length: rows }).map((__, r) => {
            const cap = dropCap && c === 0 && r < 3;
            const end = r === rows - 1 || random(`${seed}-p-${c}-${r}`) < 0.12;
            const len = end ? 0.35 + random(`${seed}-${c}-${r}`) * 0.4 : 1;
            return <div key={r} style={{ position: "absolute", left: cap ? 96 : 0, top: r * line + line * 0.3, width: `calc(${len * 100}% - ${cap ? 96 : 0}px)`, height: line * 0.36, background: "rgba(26,23,20,0.34)", borderRadius: 2 }} />;
          })}
          {dropCap && c === 0 && <div style={{ position: "absolute", left: 0, top: -14, fontFamily: NEWS_SERIF, fontWeight: 900, fontSize: line * 3.4, lineHeight: 1, color: INK }}>{dropCap}</div>}
        </div>
      ))}
    </div>
  );
};

export const Photo: React.FC<{ x: number; y: number; w: number; h: number; caption?: string; children?: React.ReactNode; tone?: string }> = ({ x, y, w, h, caption, children, tone = "#CFC6B3" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w }}>
    <div style={{ position: "relative", width: w, height: h, background: tone, overflow: "hidden", border: `3px solid ${INK}`, filter: "grayscale(1) contrast(1.15)" }}>
      {children}
      <AbsoluteFill style={{ ...halftone("rgba(26,23,20,0.35)", 7), mixBlendMode: "multiply" }} />
    </div>
    {caption && <div style={{ marginTop: 10, fontFamily: NEWS_SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 30, color: INK, lineHeight: 1.2 }}>{caption}</div>}
  </div>
);

export const InkEnvelope: React.FC<{ w: number; x: number; y: number; rot?: number; fill?: string }> = ({ w, x, y, rot = 0, fill = "#F4EFE4" }) => (
  <svg width={w} height={w * 0.66} viewBox="0 0 100 66" style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, overflow: "visible" }}>
    <rect x={3} y={3} width={94} height={60} rx={5} fill={fill} stroke={INK} strokeWidth={5} />
    <path d="M6 8 L50 38 L94 8" fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);

export const Folder: React.FC<{ x: number; y: number; w: number; label: string; color?: string }> = ({ x, y, w, label, color = "#4A443B" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: w * 0.62 }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: w * 0.42, height: w * 0.14, background: color, border: `4px solid ${INK}`, borderRadius: "14px 14px 0 0" }} />
    <div style={{ position: "absolute", left: 0, top: w * 0.1, right: 0, bottom: 0, background: color, border: `4px solid ${INK}`, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: w * 0.18, letterSpacing: "0.06em", color: "#F4EFE4" }}>{label}</div>
  </div>
);

const ellipse = (w: number, h: number, seed: string) => {
  const pts: string[] = [];
  const n = 40;
  for (let i = 0; i <= n * 1.15; i++) {
    const a = (i / n) * Math.PI * 2 - 2.4;
    const wob = 1 + (random(`${seed}-${i}`) - 0.5) * 0.06 + (i / n) * 0.05;
    pts.push(`${(w / 2 + Math.cos(a) * (w / 2) * wob).toFixed(1)},${(h / 2 + Math.sin(a) * (h / 2) * wob).toFixed(1)}`);
  }
  return `M${pts.join(" L")}`;
};

export const PenCircle: React.FC<{ f: number; at: number; x: number; y: number; w: number; h: number; dur?: number; color?: string; seed?: string }> = ({ f, at, x, y, w, h, dur = 12, color = PEN, seed = "pc" }) => {
  const p = expoOut(lin(f, at, at + dur));
  if (p <= 0) return null;
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
      <path d={ellipse(w, h, seed)} pathLength={1} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={0.9} />
    </svg>
  );
};

export const PenMark: React.FC<{ f: number; at: number; x: number; y: number; size?: number; kind: "x" | "check"; color?: string }> = ({ f, at, x, y, size = 64, kind, color = PEN }) => {
  const a = expoOut(lin(f, at, at + 5));
  const b = expoOut(lin(f, at + 4, at + 9));
  if (a <= 0) return null;
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 10 10" style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
      {kind === "x" ? (
        <>
          <path d="M1.5 1.8 L8.6 8.4" pathLength={1} stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - a} fill="none" />
          <path d="M8.4 1.4 L1.8 8.7" pathLength={1} stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - b} fill="none" />
        </>
      ) : (
        <path d="M1.2 5.6 L4 8.4 L9 1.6" pathLength={1} stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - a} fill="none" />
      )}
    </svg>
  );
};

export const Ribbon: React.FC<{ f: number; at: number; text: string; x?: number; y?: number; color?: string }> = ({ f, at, text, x = 40, y = 268, color = PEN }) => {
  const k = expoOut(lin(f, at, at + 8));
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, clipPath: `inset(0 ${(1 - k) * 100}% 0 0)`, background: color, color: "#FFF6E8", padding: "8px 26px", fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: "0.14em" }}>{text}</div>
  );
};

export const RubberStamp: React.FC<{ f: number; at: number; text: string; x: number; y: number; rot?: number; color?: string; size?: number }> = ({ f, at, text, x, y, rot = -10, color = PEN, size = 84 }) => {
  if (f < at) return null;
  const k = clamp((f - at) / 6);
  const s = 1 + (1 - expoOut(k)) * 0.8;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`, opacity: Math.min(1, k * 2) * 0.92, border: `9px solid ${color}`, borderRadius: 16, padding: "6px 30px", color, fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: "0.06em", whiteSpace: "nowrap", mixBlendMode: "multiply" }}>{text}</div>
  );
};

export type PageShot = { at: number; x: number; y: number; s: number };

export const pageZoom = (f: number, shots: PageShot[], len = 18) => {
  const idx = Math.max(0, shots.findLastIndex((s) => f >= s.at));
  const cur = shots[idx];
  const prev = shots[idx - 1] ?? cur;
  if (!cur || !prev) return "none";
  const k = expoOut(lin(f, cur.at, cur.at + len));
  const x = prev.x + (cur.x - prev.x) * k;
  const y = prev.y + (cur.y - prev.y) * k;
  const s = prev.s + (cur.s - prev.s) * k;
  return `translate(${540 - x * s}px, ${960 - y * s}px) scale(${s})`;
};
