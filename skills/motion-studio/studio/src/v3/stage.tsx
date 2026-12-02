import type { ReactNode } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { SANS, SERIF } from "../lib/brand";
import { clamp, drift, expoOut, ramp } from "./motion";

export const DarkBackdrop: React.FC<{ haze: string; hazeAmount?: number; top?: string; bottom?: string }> = ({ haze, hazeAmount = 1, top = "#070B18", bottom = "#03050C" }) => {
  const f = useCurrentFrame();
  const y = 34 + drift(f, 2, 2);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 42% at 50% ${y}%, ${haze}${Math.round(0x40 * hazeAmount).toString(16).padStart(2, "0")} 0%, transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 30% at 50% 74%, ${haze}${Math.round(0x2a * hazeAmount).toString(16).padStart(2, "0")} 0%, transparent 70%)` }} />
    </AbsoluteFill>
  );
};

export const Shafts: React.FC<{ color: string; amount?: number }> = ({ color, amount = 1 }) => {
  const f = useCurrentFrame();
  const beams = [
    { x: 30, w: 150, a: -11, o: 0.2 },
    { x: 46, w: 90, a: -6, o: 0.15 },
    { x: 58, w: 220, a: 4, o: 0.16 },
    { x: 74, w: 110, a: 10, o: 0.12 },
  ];
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none", opacity: amount }}>
      {beams.map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${b.x + drift(f, i * 3 + 1, 1.2)}%`,
            top: -200,
            width: b.w,
            height: 1900,
            transform: `translateX(-50%) rotate(${b.a + drift(f, i + 7, 1.4)}deg)`,
            transformOrigin: "50% 0%",
            background: `linear-gradient(180deg, ${color} 0%, ${color}88 30%, transparent 85%)`,
            filter: "blur(38px)",
            opacity: b.o * (0.8 + 0.2 * Math.sin(f * 0.05 + i * 2)),
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

export const Dust: React.FC<{ color?: string; count?: number }> = ({ color = "#DCE6FF", count = 46 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }, (_, i) => {
        const bokeh = i % 9 === 0;
        const x = random(`dx${i}`) * 1080 + Math.sin(f * 0.01 + i) * 30;
        const y = ((random(`dy${i}`) * 2100 - f * (0.25 + random(`ds${i}`) * 0.5)) % 2100 + 2100) % 2100 - 90;
        const s = bokeh ? 18 + random(`dz${i}`) * 30 : 2 + random(`dz${i}`) * 3.5;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: s,
              height: s,
              borderRadius: "50%",
              background: color,
              opacity: (bokeh ? 0.08 : 0.35) * (0.6 + 0.4 * Math.sin(f * 0.07 + i)),
              filter: bokeh ? "blur(6px)" : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.75 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 70% at 50% 46%, transparent 45%, rgba(0,0,0,${strength}) 100%)`, pointerEvents: "none" }} />
);

export const Streak: React.FC<{ at: number; color: string; len?: number }> = ({ at, color, len = 12 }) => {
  const f = useCurrentFrame();
  const t = (f - at) / len;
  if (t < -0.5 || t > 0.5) return null;
  const k = Math.exp(-Math.pow(t * 4.2, 2));
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: -400, right: -400, top: 960 - 70, height: 140, background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${color} 0%, ${color}55 35%, transparent 70%)`, opacity: k, transform: `scaleX(${0.6 + k * 0.8})` }} />
      <div style={{ position: "absolute", left: -200, right: -200, top: 960 - 6, height: 12, background: `radial-gradient(ellipse 50% 50% at 50% 50%, #FFFFFF 0%, ${color}AA 40%, transparent 72%)`, opacity: k }} />
      <AbsoluteFill style={{ background: color, opacity: k * 0.18 }} />
    </AbsoluteFill>
  );
};

export type KickerPart = { text: string; accent?: string; at?: number };

export const Kicker: React.FC<{ parts: KickerPart[]; at: number; out: number; top: number; size?: number; color?: string }> = ({ parts, at, out, top, size = 58, color = "#E6ECF8" }) => {
  const f = useCurrentFrame();
  if (f < at - 2 || f > out + 12) return null;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: size, lineHeight: 1.15, color, letterSpacing: "-0.01em", textShadow: "0 2px 14px rgba(0,0,0,0.55)" }}>
      {parts.map((p, i) => {
        const start = p.at ?? at + i * 3;
        const inP = ramp(f, start, start + 16);
        const outP = clamp((f - out - i) / 8);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              marginRight: "0.24em",
              color: p.accent ?? color,
              opacity: inP * (1 - outP),
              transform: `translateY(${(1 - inP) * 26 - outP * 18}px) skewX(${(1 - inP) * -8}deg)`,
              filter: inP < 1 || outP > 0 ? `blur(${(1 - inP) * 10 + outP * 8}px)` : undefined,
            }}
          >
            {p.text}
          </span>
        );
      })}
    </div>
  );
};

export type CapWord = { text: string; at: number; accent?: string };

export const Caption: React.FC<{ words: CapWord[]; out: number; top?: number }> = ({ words, out, top = 1560 }) => {
  const f = useCurrentFrame();
  const first = words[0]?.at ?? 0;
  if (f < first - 2 || f > out + 8) return null;
  const outP = clamp((f - out) / 6);
  return (
    <div style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 50, color: "#FFFFFF", textShadow: "0 2px 3px rgba(0,0,0,0.85)", opacity: 1 - outP }}>
      {words.map((w, i) => {
        const p = expoOut(clamp((f - w.at + 2) / 7));
        return (
          <span key={i} style={{ display: "inline-block", marginRight: "0.26em", color: w.accent ?? "#FFFFFF", opacity: p, transform: `translateY(${(1 - p) * 16}px) scale(${0.92 + 0.08 * p})`, filter: p < 1 ? `blur(${(1 - p) * 6}px)` : undefined }}>
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

export const Layer: React.FC<{ children: ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <AbsoluteFill style={style}>{children}</AbsoluteFill>;
