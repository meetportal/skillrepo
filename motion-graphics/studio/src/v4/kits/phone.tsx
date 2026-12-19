import { AbsoluteFill, random } from "remotion";
import {  SANS } from "../../lib/brand";
import { clamp, expoOut, jit, lin, step } from "../craft";
import {  PixelText } from "./pixel";

export const LCD = "#A9CF92";
export const LCD_DARK = "#8DB878";
export const PIX = "#1F3322";
export const PX = 8;
export const SCREEN_W = 520;
export const SCREEN_H = 400;

export const noise = (id: string, freq: string, seed: number, matrix: string, opacity: number, blend: React.CSSProperties["mixBlendMode"] = "multiply") => (
  <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity, mixBlendMode: blend }}>
    <filter id={id}>
      <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves="4" seed={seed} />
      <feColorMatrix values={matrix} />
    </filter>
    <rect width="100%" height="100%" filter={`url(#${id})`} />
  </svg>
);

export const scribble = (seed: string, n: number, colors: string[], width: number) =>
  Array.from({ length: n }).map((_, i) => {
    const r = (k: number) => random(`${seed}-${i}-${k}`);
    const x = r(1) * 1080;
    const y = r(2) * 1920;
    const pts = Array.from({ length: 6 }).map((__, j) => `${x + (r(10 + j) - 0.5) * 520},${y + (r(20 + j) - 0.5) * 420}`);
    return <path key={i} d={`M${pts[0]} C${pts[1]} ${pts[2]} ${pts[3]} S${pts[4]} ${pts[5]}`} stroke={colors[i % colors.length]} strokeWidth={width * (0.6 + r(3) * 0.8)} fill="none" strokeLinecap="round" opacity={0.85} />;
  });

export const Wall: React.FC<{ f: number }> = () => (
  <AbsoluteFill style={{ background: "#C4BCAD" }}>
    {noise("wall", "0.008 0.02", 3, "0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0 0.33  0 0 0 0.8 0", 0.7)}
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <filter id="spray">
        <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed={5} />
        <feDisplacementMap in="SourceGraphic" scale="14" />
        <feGaussianBlur stdDeviation="1.2" />
      </filter>
      <g filter="url(#spray)">{scribble("w", 14, ["#1B1B1B", "#C2203A", "#E0457B", "#1B1B1B"], 16)}</g>
    </svg>
    {noise("wallfleck", "0.7", 9, "0 0 0 0 0.2  0 0 0 0 0.18  0 0 0 0 0.15  0 0 0 -1.6 1.1", 0.5)}
  </AbsoluteFill>
);

export const City: React.FC<{ f: number }> = ({ f }) => {
  const sf = step(f, 3);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #5C88A8 0%, #2B4E6B 45%, #0E1A26 100%)" }}>
      {[0, 1, 2].map((layer) => (
        <svg key={layer} width="100%" height="100%" style={{ position: "absolute", inset: 0, transform: `translateX(${-sf * (0.4 + layer * 0.4)}px)` }}>
          {Array.from({ length: 22 }).map((_, i) => {
            const r = (k: number) => random(`c${layer}-${i}-${k}`);
            const w = 70 + r(1) * 120;
            const h = 300 + r(2) * (700 - layer * 120) + layer * 200;
            const x = i * 75 - 100;
            const y = 1920 - h - layer * -60;
            const tone = ["#1E3A52", "#12263A", "#08121C"][layer];
            return (
              <g key={i}>
                <rect x={x} y={y} width={w} height={h} fill={tone} />
                {Array.from({ length: Math.floor(h / 60) }).map((__, j) => (
                  <rect key={j} x={x + 12} y={y + 20 + j * 60} width={w - 24} height={10} fill={r(30 + j) > 0.6 ? "#9EC3DD" : "rgba(158,195,221,0.15)"} opacity={layer === 2 ? 0.8 : 0.4} />
                ))}
              </g>
            );
          })}
        </svg>
      ))}
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(0,0,0,0.35) 1.5px, transparent 2px)", backgroundSize: "7px 7px", mixBlendMode: "multiply" }} />
    </AbsoluteFill>
  );
};

export const Burn: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #FFB347 0%, #F05A28 40%, #7A1212 85%)" }}>
    {noise(`burn${Math.floor(f / 2) % 6}`, "0.006 0.03", 20 + (Math.floor(f / 2) % 6), "0 0 0 0 0.1  0 0 0 0 0.02  0 0 0 0 0  0 0 0 1.2 -0.2", 0.8)}
  </AbsoluteFill>
);

export const Paint: React.FC<{ bg: string; paint: string; marks?: string }> = ({ bg, paint, marks }) => (
  <AbsoluteFill style={{ background: bg }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <filter id={`rough-${paint.slice(1)}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed={11} />
        <feDisplacementMap in="SourceGraphic" scale="70" />
      </filter>
      <g filter={`url(#rough-${paint.slice(1)})`}>
        <path d="M-100 0 L520 0 L380 700 L620 1100 L300 1920 L-100 1920 Z" fill={paint} />
        <path d="M900 -50 L1180 -50 L1180 900 L960 640 Z" fill={paint} />
        <path d="M760 1500 L1180 1300 L1180 1980 L640 1980 Z" fill={paint} />
      </g>
      {marks &&
        [
          [140, 260],
          [920, 1640],
          [170, 1700],
        ].map(([x, y], i) => (
          <g key={i} stroke={marks} strokeWidth={22} strokeLinecap="round" opacity={0.9}>
            <path d={`M${x! - 70} ${y! - 70} L${x! + 70} ${y! + 70}`} />
            <path d={`M${x! + 70} ${y! - 70} L${x! - 70} ${y! + 70}`} />
          </g>
        ))}
    </svg>
    {noise(`pfleck-${paint.slice(1)}`, "0.6", 4, "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.8 1.05", 0.35)}
  </AbsoluteFill>
);

export const Abstract: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "linear-gradient(160deg, #F2A7A0, #E9867C 50%, #D9B3A0)" }}>
    {Array.from({ length: 12 }).map((_, i) => {
      const r = (k: number) => random(`ab-${i}-${k}`);
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: r(1) * 1080 - 200,
            top: r(2) * 1920 - 200,
            width: 200 + r(3) * 500,
            height: 30 + r(4) * 400,
            background: ["#C2403A", "#F6D2C4", "#7A2E36", "#FFE7D6", "#E25B4D"][i % 5],
            opacity: 0.35 + r(5) * 0.4,
            transform: `rotate(${(r(6) - 0.5) * 30}deg) translateX(${jit(f, `ab${i}`, 6, 3)}px)`,
            mixBlendMode: "multiply",
          }}
        />
      );
    })}
    {noise("abs", "0.5", 2, "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.0", 0.3)}
  </AbsoluteFill>
);

export const Phone: React.FC<{ children: React.ReactNode; f: number; label?: string; body?: string; labelOpacity?: number }> = ({ children, f, label = "MAIL INFRA", labelOpacity = 1, body = "linear-gradient(90deg, #1E2433 0%, #3A4358 18%, #2B3244 60%, #161B27 100%)" }) => (
  <div style={{ position: "relative", width: 720, height: 1560, filter: "drop-shadow(0 40px 40px rgba(0,0,0,0.45))" }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: "300px 300px 220px 220px / 180px 180px 160px 160px", background: body }} />
    <div style={{ position: "absolute", left: 56, right: 56, top: 120, height: 780, borderRadius: "240px 240px 150px 150px / 120px 120px 120px 120px", background: "linear-gradient(180deg, #D7DBE3 0%, #A8AEBB 60%, #C9CED8 100%)", boxShadow: "inset 0 6px 10px rgba(255,255,255,0.6), inset 0 -8px 14px rgba(0,0,0,0.25)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 160, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 56, letterSpacing: "0.16em", color: "#4A5263", opacity: labelOpacity }}>{label}</div>
    <div style={{ position: "absolute", left: (720 - SCREEN_W - 40) / 2, top: 230, width: SCREEN_W + 40, height: SCREEN_H + 40, borderRadius: 30, background: "#2B3244", padding: 20 }}>
      <div style={{ position: "relative", width: SCREEN_W, height: SCREEN_H, borderRadius: 12, overflow: "hidden", background: `radial-gradient(circle at 40% 30%, ${LCD} 0%, ${LCD_DARK} 100%)` }}>
        <AbsoluteFill style={{ backgroundImage: `linear-gradient(rgba(31,51,34,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(31,51,34,0.06) 1px, transparent 1px)`, backgroundSize: `${PX}px ${PX}px` }} />
        {children}
        <AbsoluteFill style={{ background: "linear-gradient(160deg, rgba(255,255,255,0.22), transparent 40%)" }} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 160, right: 160, top: 712, height: 130, borderRadius: "50% 50% 46% 46% / 60% 60% 40% 40%", background: "linear-gradient(180deg, #E9ECF1, #9AA1AE)", boxShadow: "0 6px 10px rgba(0,0,0,0.3)" }} />
    <div style={{ position: "absolute", left: 300, top: 735, width: 120, height: 34, borderRadius: 17, background: "#6C7487", opacity: 0.6 }} />
    <div style={{ position: "absolute", left: 110, right: 110, top: 940, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "26px 34px" }}>
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} style={{ height: 112, borderRadius: "46% 46% 40% 40%", background: "linear-gradient(180deg, #4C556B, #262C3B)", boxShadow: "inset 0 4px 6px rgba(255,255,255,0.2), 0 6px 8px rgba(0,0,0,0.35)", transform: `translateY(${f % 4 === 0 && random(`k${i}-${Math.floor(f / 4)}`) > 0.93 ? 4 : 0}px)` }} />
      ))}
    </div>
  </div>
);

export type Line = { text: string; at: number; size?: number };

export const Typed: React.FC<{ f: number; lines: Line[]; top?: number }> = ({ f, lines, top = 40 }) => (
  <div style={{ position: "absolute", left: 28, top, display: "flex", flexDirection: "column", gap: 16 }}>
    {lines.map((l) => {
      const n = clamp(Math.floor((f - l.at + 5) / 1.2) + 1, 0, l.text.length);
      return f >= l.at - 5 ? <PixelText key={l.text + l.at} text={l.text.slice(0, n)} px={l.size ?? PX} on={PIX} /> : null;
    })}
  </div>
);

export const StatusBar: React.FC<{ f: number; bars: number }> = ({ f, bars }) => (
  <div style={{ position: "absolute", left: 20, right: 20, top: 12, display: "flex", justifyContent: "space-between", alignItems: "flex-end", height: 24 }}>
    <div style={{ display: "flex", gap: 4, alignItems: "flex-end" }}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ width: 8, height: 6 + i * 5, background: i < bars ? PIX : "rgba(31,51,34,0.2)" }} />
      ))}
    </div>
    <div style={{ width: 34, height: 16, border: `3px solid ${PIX}`, opacity: Math.floor(f / 15) % 2 ? 1 : 0.7 }} />
  </div>
);

export const Meter: React.FC<{ f: number; at: number; low?: string; high?: string; mark?: number; level?: number }> = ({ f, at, low = "SAFE", high = "RISKY", mark = 0.72, level = 0.55 }) => {
  const v = level + Math.sin((f - at) * 0.18) * 0.06;
  const fill = expoOut(lin(f, at, at + 14)) * v;
  return (
    <div style={{ position: "absolute", left: 28, right: 28, top: 230 }}>
      <div style={{ position: "relative", height: 54, border: `5px solid ${PIX}` }}>
        <div style={{ position: "absolute", left: 4, top: 4, bottom: 4, width: `calc(${fill * 100}% - 8px)`, backgroundImage: `repeating-linear-gradient(90deg, ${PIX} 0 ${PX * 2}px, transparent ${PX * 2}px ${PX * 3}px)` }} />
        <div style={{ position: "absolute", left: `${mark * 100}%`, top: -16, bottom: -16, width: 6, background: PIX }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14 }}>
        <PixelText text={low} px={7} on={PIX} />
        <PixelText text={high} px={7} on={PIX} />
      </div>
    </div>
  );
};
