import React from "react";
import { AbsoluteFill, random } from "remotion";
import { SANS } from "../../lib/brand";
import { ICONS } from "../../lib/icons";
import { clamp, expoOut, inOut, lin } from "../craft";

export const NIGHT = "#0F2236";
export const DEEP = "#173A52";
export const ICE = "#BFE3FF";
export const INK = "#141828";
export const PAPER = "#FFFFFF";
export const BLUE = "#2870BC";
export const RED = "#F05468";
export const GREEN = "#30C898";
export const AMBER = "#F4C424";
export const ORANGE = "#F09C48";

export type Pt = [number, number];

export const bez = (p0: Pt, c: Pt, p1: Pt, u: number): Pt => {
  const a = (1 - u) * (1 - u);
  const b = 2 * u * (1 - u);
  const d = u * u;
  return [a * p0[0] + b * c[0] + d * p1[0], a * p0[1] + b * c[1] + d * p1[1]];
};

export const bezAngle = (p0: Pt, c: Pt, p1: Pt, u: number) => {
  const dx = 2 * (1 - u) * (c[0] - p0[0]) + 2 * u * (p1[0] - c[0]);
  const dy = 2 * (1 - u) * (c[1] - p0[1]) + 2 * u * (p1[1] - c[1]);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
};

export type Cam = { at: number; x: number; y: number; zoom: number; ry: number; rx?: number };

export const camAt = (f: number, keys: Cam[], len = 34) => {
  const fields = ["x", "y", "zoom", "ry", "rx"] as const;
  const out = { x: 540, y: 960, zoom: 1, ry: 0, rx: 0 };
  for (const field of fields) {
    let v = keys[0]?.[field] ?? 0;
    let target = v;
    let start = keys[0]?.at ?? 0;
    for (const k of keys.slice(1)) {
      if (f < k.at) break;
      v = v + (target - v) * inOut(lin(k.at, start, start + len));
      target = k[field] ?? 0;
      start = k.at;
    }
    out[field] = v + (target - v) * inOut(lin(f, start, start + len));
  }
  return out;
};

export const World: React.FC<{ cam: { x: number; y: number; zoom: number; ry: number; rx: number }; children: React.ReactNode }> = ({ cam, children }) => (
  <AbsoluteFill style={{ perspective: 1700, perspectiveOrigin: "50% 50%" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformStyle: "preserve-3d", transformOrigin: "0 0", transform: `translate(540px, 960px) scale(${cam.zoom}) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) translate(${-cam.x}px, ${-cam.y}px)` }}>{children}</div>
  </AbsoluteFill>
);

export const Layer: React.FC<{ x: number; y: number; z?: number; w: number; h: number; face?: number; rot?: number; scale?: number; opacity?: number; children: React.ReactNode }> = ({ x, y, z = 0, w, h, face = 0, rot = 0, scale = 1, opacity = 1, children }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `translateZ(${z}px) rotateY(${-face}deg) rotate(${rot}deg) scale(${scale})`, opacity }}>{children}</div>
);

const EXTRA: Record<string, readonly string[]> = {
  pause: ["M8 5v14", "M16 5v14"],
  rewind: ["M11 19 2 12l9-7v14z", "M22 19l-9-7 9-7v14z"],
  play: ["M6 3 20 12 6 21Z"],
  snow: ["M12 2v20", "m4.93 4.93 14.14 14.14", "m19.07 4.93-14.14 14.14", "M2 12h20"],
};

export const Glyph: React.FC<{ name: string; size: number; color: string; stroke?: number; fill?: string }> = ({ name, size, color, stroke = 2.3, fill = "none" }) => {
  const paths = (ICONS as Record<string, readonly string[]>)[name] ?? EXTRA[name] ?? [];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", flexShrink: 0 }}>
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
};

export const Backdrop: React.FC<{ warm: number }> = ({ warm }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NIGHT} 0%, ${DEEP} 62%, #1E4B5E 100%)` }}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #13304A 0%, #1F4F5A 62%, #2D6B60 100%)", opacity: warm }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 45% at 50% 40%, rgba(140,200,255,0.22), rgba(140,200,255,0) 70%)" }} />
  </AbsoluteFill>
);

export const Floor: React.FC<{ y?: number }> = ({ y = 1420 }) => (
  <div style={{ position: "absolute", left: -900, top: y, width: 2880, height: 1400, transformOrigin: "50% 0", transform: "rotateX(78deg)", backgroundImage: "linear-gradient(rgba(191,227,255,0.22) 3px, transparent 3px), linear-gradient(90deg, rgba(191,227,255,0.22) 3px, transparent 3px)", backgroundSize: "120px 120px", maskImage: "linear-gradient(180deg, #000 0%, transparent 80%)" }} />
);

export const proj = (cam: { x: number; y: number; zoom: number; ry: number; rx: number }, x: number, y: number, z = 0, d = 1700): Pt => {
  const px = x - cam.x;
  const py = y - cam.y;
  const ay = (cam.ry * Math.PI) / 180;
  const ax = (cam.rx * Math.PI) / 180;
  const x1 = Math.cos(ay) * px + Math.sin(ay) * z;
  const z1 = -Math.sin(ay) * px + Math.cos(ay) * z;
  const y2 = Math.cos(ax) * py - Math.sin(ax) * z1;
  const z2 = Math.sin(ax) * py + Math.cos(ax) * z1;
  const k = d / (d - z2 * cam.zoom);
  return [540 + x1 * cam.zoom * k, 960 + y2 * cam.zoom * k];
};

export const Envelope: React.FC<{ w: number; stamp?: boolean; tag?: { text: string; color: string } | null; glow?: string }> = ({ w, stamp = true, tag, glow }) => {
  const h = w * 0.66;
  return (
    <div style={{ position: "relative", width: w, height: h, filter: `drop-shadow(0 ${w * 0.06}px ${w * 0.08}px rgba(0,0,0,0.45))${glow ? ` drop-shadow(0 0 ${w * 0.12}px ${glow})` : ""}` }}>
      <svg viewBox="0 0 150 100" width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <rect x={2} y={2} width={146} height={96} rx={10} fill={PAPER} />
        <path d="M4 8 L75 58 L146 8" fill="none" stroke="#C9D1DE" strokeWidth={5} strokeLinejoin="round" />
        <path d="M4 96 L58 50 M146 96 L92 50" stroke="#E1E6EE" strokeWidth={4} />
        {stamp ? (
          <g>
            <rect x={112} y={10} width={28} height={32} rx={3} fill="#F7F1E1" stroke="#D1C7AE" strokeWidth={2} strokeDasharray="3 2" />
            <circle cx={126} cy={26} r={9} fill="none" stroke={BLUE} strokeWidth={2.4} />
            <path d="M117 26 h18 M126 17 c-5 6 -5 12 0 18 M126 17 c5 6 5 12 0 18" fill="none" stroke={BLUE} strokeWidth={1.6} />
          </g>
        ) : null}
      </svg>
      {tag ? (
        <div style={{ position: "absolute", left: "50%", bottom: -w * 0.08, transform: "translateX(-50%)", padding: `${w * 0.02}px ${w * 0.06}px`, borderRadius: 999, background: tag.color, color: PAPER, fontFamily: SANS, fontWeight: 800, fontSize: Math.max(26, w * 0.12), whiteSpace: "nowrap" }}>{tag.text}</div>
      ) : null}
    </div>
  );
};

export const Trail: React.FC<{ len: number; w: number; color?: string }> = ({ len, w, color = ICE }) => {
  if (len <= 1) return null;
  return (
    <div style={{ position: "absolute", right: "50%", top: "50%", width: len, height: w * 0.5, transform: "translateY(-50%)", pointerEvents: "none" }}>
      {[0.15, 0.5, 0.85].map((k, i) => (
        <div key={i} style={{ position: "absolute", right: 0, top: `${k * 100}%`, width: len * (1 - i * 0.18), height: w * 0.035, borderRadius: 99, background: `linear-gradient(90deg, rgba(255,255,255,0), ${color})`, opacity: 0.7 }} />
      ))}
    </div>
  );
};

export const Bin: React.FC<{ w: number; kind: "spam" | "inbox"; lit: number; dim?: number }> = ({ w, kind, lit, dim = 0 }) => {
  const c = kind === "spam" ? RED : GREEN;
  const h = w * 0.86;
  return (
    <div style={{ position: "relative", width: w, height: h, opacity: 1 - dim * 0.55, filter: `drop-shadow(0 0 ${30 * lit}px ${c})` }}>
      <div style={{ position: "absolute", left: w * 0.06, top: 0, width: w * 0.42, height: h * 0.2, borderRadius: `${w * 0.05}px ${w * 0.05}px 0 0`, background: c }} />
      <div style={{ position: "absolute", left: 0, top: h * 0.14, width: w, height: h * 0.86, borderRadius: w * 0.07, background: `linear-gradient(180deg, ${c}, ${kind === "spam" ? "#B8364A" : "#1F9672"})`, boxShadow: "inset 0 6px 0 rgba(255,255,255,0.25)" }} />
      <div style={{ position: "absolute", left: w * 0.08, top: h * 0.3, width: w * 0.84, height: h * 0.18, borderRadius: w * 0.04, background: "rgba(0,0,0,0.25)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.52, display: "flex", alignItems: "center", justifyContent: "center", gap: w * 0.04, color: PAPER, fontFamily: SANS, fontWeight: 900, fontSize: w * 0.19, letterSpacing: "0.02em" }}>
        <Glyph name={kind === "spam" ? "alert" : "inbox"} size={w * 0.18} color={PAPER} stroke={2.6} />
        {kind === "spam" ? "SPAM" : "INBOX"}
      </div>
    </div>
  );
};

export const Launcher: React.FC<{ w: number; label: string; color: string; warm: number; safe: number; showWarm?: boolean }> = ({ w, label, color, warm, safe, showWarm = true }) => {
  const h = w * 0.78;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={{ position: "absolute", left: w * 0.12, top: h * 0.18, width: w * 0.76, height: h * 0.16, borderRadius: `${w * 0.04}px ${w * 0.04}px 0 0`, background: "rgba(0,0,0,0.35)" }} />
      <div style={{ position: "absolute", left: 0, top: h * 0.3, width: w, height: h * 0.7, borderRadius: w * 0.08, background: color, boxShadow: "0 24px 40px rgba(0,0,0,0.45), inset 0 6px 0 rgba(255,255,255,0.25)" }}>
        <div style={{ position: "absolute", left: w * 0.06, top: h * 0.07, display: "flex", alignItems: "center", gap: w * 0.04, color: PAPER, fontFamily: SANS, fontWeight: 800, fontSize: w * 0.13, whiteSpace: "nowrap" }}>
          <Glyph name="globe" size={w * 0.14} color={PAPER} stroke={2.4} />
          {label}
        </div>
        {showWarm ? (
          <div style={{ position: "absolute", left: w * 0.06, right: w * 0.06, top: h * 0.32, height: h * 0.11, borderRadius: 99, background: "rgba(0,0,0,0.3)", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${clamp(warm) * 100}%`, borderRadius: 99, background: `linear-gradient(90deg, ${ORANGE}, ${AMBER} 60%, ${GREEN})` }} />
          </div>
        ) : null}
        <div style={{ position: "absolute", left: w * 0.06, top: h * 0.5, display: "flex", alignItems: "center", gap: w * 0.03, padding: `${w * 0.015}px ${w * 0.05}px`, borderRadius: 999, background: PAPER, color: GREEN, fontFamily: SANS, fontWeight: 800, fontSize: w * 0.1, opacity: clamp(safe), transform: `scale(${0.7 + 0.3 * expoOut(clamp(safe))})`, transformOrigin: "0 50%", whiteSpace: "nowrap" }}>
          <Glyph name="shield" size={w * 0.1} color={GREEN} stroke={2.6} />
          Safe limit
        </div>
      </div>
    </div>
  );
};

export const Callout: React.FC<{ f: number; at: number; text: string; color?: string; icon?: string; to: Pt; from: Pt; outAt?: number }> = ({ f, at, text, color = RED, icon = "x", to, from, outAt }) => {
  const p = expoOut(lin(f, at, at + 14));
  const line = inOut(lin(f, at, at + 10));
  const gone = outAt === undefined ? 0 : lin(f, outAt, outAt + 8);
  if (p <= 0 || gone >= 1) return null;
  const ex = to[0] + (from[0] - to[0]) * line;
  const ey = to[1] + (from[1] - to[1]) * line;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: 1 - gone, pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <line x1={to[0]} y1={to[1]} x2={ex} y2={ey} stroke={PAPER} strokeWidth={5} strokeDasharray="2 12" strokeLinecap="round" />
        <circle cx={to[0]} cy={to[1]} r={14 * p} fill="none" stroke={PAPER} strokeWidth={5} />
        <circle cx={to[0]} cy={to[1]} r={6} fill={PAPER} />
      </svg>
      <div style={{ position: "absolute", left: from[0], top: from[1], transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * p})`, opacity: p, display: "flex", alignItems: "center", gap: 16, padding: "18px 32px", borderRadius: 22, background: PAPER, boxShadow: "0 18px 40px rgba(0,0,0,0.4)", fontFamily: SANS, fontWeight: 800, fontSize: 56, color: INK, whiteSpace: "nowrap" }}>
        <div style={{ width: 62, height: 62, borderRadius: "50%", background: color, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Glyph name={icon} size={40} color={PAPER} stroke={3} />
        </div>
        {text}
      </div>
    </div>
  );
};

export type Mode = "play" | "freeze" | "rewind" | "pause";

export const Transport: React.FC<{ f: number; mode: Mode; progress: number; y?: number; opacity?: number }> = ({ f, mode, progress, y = 1560, opacity = 1 }) => {
  const label = mode === "freeze" ? "FROZEN" : mode === "rewind" ? "REWIND" : mode === "pause" ? "PAUSED" : "PLAY";
  const icon = mode === "freeze" || mode === "pause" ? "pause" : mode === "rewind" ? "rewind" : "play";
  const c = mode === "freeze" ? ICE : mode === "rewind" ? AMBER : mode === "pause" ? "#9FB6CF" : GREEN;
  const blink = mode === "play" ? 1 : Math.floor(f / 10) % 2 ? 1 : 0.35;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: y, height: 96, display: "flex", alignItems: "center", gap: 26, padding: "0 30px", borderRadius: 28, background: "rgba(8,16,28,0.72)", boxShadow: "0 14px 34px rgba(0,0,0,0.35)", opacity }}>
      <div style={{ opacity: blink }}>
        <Glyph name={icon} size={48} color={c} fill={mode === "freeze" || mode === "pause" ? "none" : c} stroke={2.8} />
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, letterSpacing: "0.08em", color: c, width: 230 }}>{label}</div>
      <div style={{ position: "relative", flex: 1, height: 12, borderRadius: 6, background: "rgba(255,255,255,0.18)" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${clamp(progress) * 100}%`, borderRadius: 6, background: c }} />
        <div style={{ position: "absolute", left: `${clamp(progress) * 100}%`, top: -14, width: 12, height: 40, marginLeft: -6, borderRadius: 6, background: PAPER }} />
      </div>
    </div>
  );
};

export const Viewfinder: React.FC<{ on: number; color?: string }> = ({ on, color = ICE }) => {
  if (on <= 0.01) return null;
  const arm = 90;
  const corner = (style: React.CSSProperties) => <div style={{ position: "absolute", width: arm, height: arm, borderColor: color, borderStyle: "solid", borderWidth: 0, ...style }} />;
  const inset = 70 - 20 * (1 - on);
  return (
    <AbsoluteFill style={{ opacity: on, pointerEvents: "none" }}>
      {corner({ left: inset, top: 250 - 20 * (1 - on), borderLeftWidth: 8, borderTopWidth: 8 })}
      {corner({ right: inset, top: 250 - 20 * (1 - on), borderRightWidth: 8, borderTopWidth: 8 })}
      {corner({ left: inset, top: 1460, borderLeftWidth: 8, borderBottomWidth: 8 })}
      {corner({ right: inset, top: 1460, borderRightWidth: 8, borderBottomWidth: 8 })}
    </AbsoluteFill>
  );
};

export const Tint: React.FC<{ cool: number }> = ({ cool }) => (
  <>
    <AbsoluteFill style={{ background: "#5C8FC0", mixBlendMode: "color", opacity: cool * 0.55, pointerEvents: "none" }} />
    <AbsoluteFill style={{ background: "rgba(180,220,255,0.08)", opacity: cool, pointerEvents: "none" }} />
  </>
);

export const Flash: React.FC<{ f: number; at: number; len?: number; color?: string }> = ({ f, at, len = 10, color = "#FFFFFF" }) => {
  const p = f < at ? 0 : 1 - (f - at) / len;
  if (p <= 0) return null;
  return <AbsoluteFill style={{ background: color, opacity: Math.pow(p, 1.6), pointerEvents: "none" }} />;
};

export const RewindLines: React.FC<{ f: number; on: number }> = ({ f, on }) => {
  if (on <= 0.01) return null;
  return (
    <AbsoluteFill style={{ opacity: on, pointerEvents: "none" }}>
      {Array.from({ length: 7 }, (_, i) => {
        const y = (random(`rw${i}-${Math.floor(f / 2)}`) * 1920) | 0;
        return <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y, height: 6 + random(`rh${i}${f}`) * 22, background: "rgba(255,255,255,0.18)" }} />;
      })}
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(180deg, rgba(0,0,0,0.12) 0 2px, transparent 2px 6px)" }} />
    </AbsoluteFill>
  );
};

export const Debris: React.FC<{ s: number; count?: number; area?: { x: number; y: number; w: number; h: number } }> = ({ s, count = 26, area = { x: 80, y: 420, w: 920, h: 1000 } }) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const x = area.x + random(`dx${i}`) * area.w + s * (random(`dvx${i}`) - 0.3) * 6;
      const y = area.y + random(`dy${i}`) * area.h - s * random(`dvy${i}`) * 4;
      const z = -300 + random(`dz${i}`) * 600;
      const size = 8 + random(`ds${i}`) * 18;
      return (
        <div key={i} style={{ position: "absolute", left: x, top: y, width: size, height: size * 0.6, borderRadius: 3, background: i % 4 === 0 ? ICE : "rgba(255,255,255,0.7)", transform: `translateZ(${z}px) rotate(${random(`dr${i}`) * 360 + s * 3}deg)`, opacity: 0.75 }} />
      );
    })}
  </>
);

export const Headline: React.FC<{ f: number; items: { at: number; text: string; color?: string }[]; y?: number; outAt?: number }> = ({ f, items, y = 290, outAt }) => {
  const idx = items.reduce((acc, it, i) => (f >= it.at ? i : acc), -1);
  if (idx < 0) return null;
  const it = items[idx]!;
  if (!it.text) return null;
  const p = expoOut(lin(f, it.at, it.at + 12));
  const gone = outAt === undefined ? 0 : lin(f, outAt, outAt + 8);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 96, lineHeight: 1.04, letterSpacing: "-0.03em", color: PAPER, textShadow: "0 6px 24px rgba(0,0,0,0.55)", opacity: p * (1 - gone), transform: `translateY(${(1 - p) * 20}px)` }}>
      {it.text.split(" ").map((w, i) => (
        <span key={i} style={{ display: "inline-block", margin: "0 0.12em", color: w.includes("*") ? it.color ?? ICE : PAPER }}>
          {w.replace(/\*/g, "")}
        </span>
      ))}
    </div>
  );
};

export const Route: React.FC<{ p0: Pt; c: Pt; p1: Pt; draw: number; color?: string }> = ({ p0, c, p1, draw, color = GREEN }) => {
  if (draw <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transform: "translateZ(-40px)" }}>
      <path d={`M ${p0[0]} ${p0[1]} Q ${c[0]} ${c[1]} ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeDasharray="2 26" opacity={0.85} pathLength={1000} style={{ strokeDashoffset: 0 }} clipPath="none" />
      <path d={`M ${p0[0]} ${p0[1]} Q ${c[0]} ${c[1]} ${p1[0]} ${p1[1]}`} fill="none" stroke="rgba(15,34,54,1)" strokeWidth={16} pathLength={1} strokeDasharray={`${1 - draw} 2`} strokeDashoffset={-draw} />
    </svg>
  );
};
