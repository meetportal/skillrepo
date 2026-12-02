import type { ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { SANS, SERIF } from "../../lib/brand";
import { clamp, expoIn, expoOut, pop } from "../../v3/motion";
import { PAL } from "./plan";

export type Seg = { text: string; color?: string; at?: number };
export type HeadLine = Seg[];

const measure = (() => {
  let ctx: CanvasRenderingContext2D | null = null;
  return (text: string, size: number) => {
    if (!ctx) ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return text.length * size * 0.66;
    ctx.font = `800 ${size}px ${SANS}`;
    return ctx.measureText(text).width * (1 - 0.02);
  };
})();

export const Headline = ({ f, lines, at, out, kicker, size = 118, top = 290 }: { f: number; lines: HeadLine[]; at: number; out: number; kicker?: string; size?: number; top?: number }) => {
  if (f < at - 1 || f > out + 7) return null;
  const fits = lines.map((l) => Math.min(size, (size * 820) / measure(l.map((s) => s.text).join(" "), size)));
  const exit = expoIn(clamp((f - out) / 4));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 76, top, width: 870, opacity: 1 - exit }}>
        {kicker ? (
          <div style={{ overflow: "hidden", height: 74, marginBottom: 2 }}>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 58, color: PAL.teal, transform: `translateY(${(1 - expoOut(clamp((f - at + 4) / 14))) * 80 - exit * 80}px)`, textShadow: "0 4px 24px rgba(0,0,0,0.6)" }}>{kicker}</div>
          </div>
        ) : null}
        {lines.map((line, li) => {
          const lineAt = at + li * 4;
          const fit = fits[li] as number;
          return (
            <div key={li} style={{ height: fit * 1.08, marginTop: li ? -fit * 0.03 : 0 }}>
              <div style={{ whiteSpace: "nowrap", fontFamily: SANS, fontWeight: 800, fontSize: fit, lineHeight: 1.08, letterSpacing: "-0.02em", textShadow: "0 6px 30px rgba(0,0,0,0.55)" }}>
                {line.map((seg, si) => {
                  const sAt = seg.at ?? lineAt;
                  const k = expoOut(clamp((f - sAt + 1) / 11));
                  return (
                    <span key={si} style={{ display: "inline-block", color: seg.color ?? PAL.text, opacity: k, transform: `translateY(${(1 - k) * 34 - exit * 30}px)`, marginRight: "0.24em" }}>
                      {seg.text}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Pill = ({ children, color = PAL.teal, size = 46 }: { children: ReactNode; color?: string; size?: number }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 14,
      padding: `${size * 0.32}px ${size * 0.6}px`,
      borderRadius: 999,
      background: "rgba(6,12,30,0.78)",
      border: `2px solid ${color}88`,
      boxShadow: `0 0 26px ${color}33, 0 8px 24px rgba(0,0,0,0.45)`,
      fontFamily: SANS,
      fontWeight: 600,
      fontSize: size,
      color: PAL.text,
      letterSpacing: "0.01em",
      whiteSpace: "nowrap",
    }}
  >
    <span style={{ width: size * 0.32, height: size * 0.32, borderRadius: 99, background: color, boxShadow: `0 0 14px ${color}` }} />
    {children}
  </div>
);

export const Leader = ({ f, at, out, x, y, dx, dy, color = PAL.teal, children, visible = 1 }: { f: number; at: number; out: number; x: number; y: number; dx: number; dy: number; color?: string; children: ReactNode; visible?: number }) => {
  const draw = expoOut(clamp((f - at) / 12));
  const card = pop(f - at - 6);
  const gone = clamp((f - out) / 8);
  const o = (1 - gone) * visible;
  if (f < at || o <= 0.01) return null;
  const ex = x + dx;
  const ey = y + dy;
  const elbowX = x + dx * 0.55;
  const lenA = Math.hypot(elbowX - x, ey - y);
  const lenB = Math.abs(ex - elbowX);
  const total = lenA + lenB;
  const shown = total * draw;
  const onRight = dx >= 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: o }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <circle cx={x} cy={y} r={9} fill="none" stroke={color} strokeWidth={3} opacity={draw} />
        <circle cx={x} cy={y} r={3.5} fill={color} />
        <polyline points={`${x},${y} ${elbowX},${ey} ${ex},${ey}`} fill="none" stroke={color} strokeWidth={2.6} strokeDasharray={`${shown} ${total}`} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: ex, top: ey, transform: `translate(${onRight ? 10 : -10}px, -50%) translateX(${onRight ? 0 : -100}%) scale(${0.7 + card * 0.3})`, transformOrigin: onRight ? "left center" : "right center", opacity: clamp(card * 1.4) }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

export const HeatBar = ({ heat, color }: { heat: number; color: string }) => (
  <div style={{ marginTop: 14, width: 300, height: 12, borderRadius: 99, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
    <div style={{ width: `${8 + heat * 92}%`, height: "100%", borderRadius: 99, background: `linear-gradient(90deg, ${PAL.air}, ${PAL.warm} 55%, ${PAL.danger})`, boxShadow: `0 0 16px ${color}` }} />
  </div>
);

export const Meter = ({ f, at, out, ticks }: { f: number; at: number; out: number; ticks: number[] }) => {
  const inK = expoOut(clamp((f - at) / 16));
  const outK = expoIn(clamp((f - out) / 10));
  if (inK <= 0 || outK >= 1) return null;
  const settle = pop(f - at - 10);
  const pos = 0.92 - settle * 0.58;
  const flash = Math.exp(-Math.max(0, f - at - 22) / 6) * (f >= at + 22 ? 1 : 0);
  const pulse = ticks.reduce((m, tk) => Math.max(m, Math.exp(-Math.max(0, f - tk) / 5) * (f >= tk ? 1 : 0)), 0);
  const x0 = 110;
  const w = 740;
  const safeW = 0.62;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: inK * (1 - outK), transform: `translateY(${(1 - inK) * 60 + outK * 40}px)` }}>
      <div style={{ position: "absolute", left: 70, right: 180, top: 1170, height: 320, borderRadius: 40, background: "rgba(6,12,30,0.8)", border: `${2 + flash * 4}px solid ${PAL.safe}${flash > 0.2 ? "EE" : "55"}`, boxShadow: `0 0 ${40 + flash * 80}px ${PAL.safe}${flash > 0.2 ? "88" : "22"}, 0 20px 50px rgba(0,0,0,0.5)` }}>
        <div style={{ position: "absolute", left: 40, top: 28, fontFamily: SANS, fontWeight: 800, fontSize: 54, color: PAL.text }}>Sending pace</div>
        <div style={{ position: "absolute", right: 40, top: 32, fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 54, color: PAL.safe }}>per inbox</div>
        <div style={{ position: "absolute", left: x0 - 70, top: 150, width: w, height: 34, borderRadius: 99, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${safeW * 100}%`, background: `linear-gradient(90deg, ${PAL.safe}55, ${PAL.safe}AA)` }} />
          <div style={{ position: "absolute", left: `${safeW * 100}%`, top: 0, bottom: 0, right: 0, background: `linear-gradient(90deg, ${PAL.warm}66, ${PAL.danger}AA)` }} />
        </div>
        <div style={{ position: "absolute", left: x0 - 70 + safeW * w - 2, top: 129, width: 4, height: 76, background: "rgba(255,255,255,0.75)", borderRadius: 4 }} />
        <div style={{ position: "absolute", left: x0 - 70 + pos * w, top: 167, width: 64 + pulse * 18, height: 64 + pulse * 18, borderRadius: 99, transform: "translate(-50%, -50%)", background: "#FFFFFF", boxShadow: `0 0 ${20 + pulse * 30}px ${pos < safeW ? PAL.safe : PAL.danger}, 0 0 0 6px ${pos < safeW ? PAL.safe : PAL.danger}` }} />
        <div style={{ position: "absolute", left: x0 - 70, top: 222, fontFamily: SANS, fontWeight: 800, fontSize: 54, color: PAL.safe, letterSpacing: "0.08em" }}>SAFE</div>
        <div style={{ position: "absolute", right: 40, top: 222, fontFamily: SANS, fontWeight: 800, fontSize: 54, color: PAL.danger, letterSpacing: "0.08em" }}>RISKY</div>
      </div>
    </AbsoluteFill>
  );
};

export const Chip = ({ text, lock }: { text: string; lock: number }) => {
  const color = lock > 0.5 ? PAL.safe : PAL.teal;
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 16, padding: "14px 26px 14px 18px", borderRadius: 22, background: "rgba(6,12,30,0.82)", border: `2px solid ${color}AA`, boxShadow: `0 0 30px ${color}33`, fontFamily: SANS, fontWeight: 700, fontSize: 48, color: PAL.text }}>
      <span style={{ width: 48, height: 48, borderRadius: 14, background: lock > 0.5 ? PAL.safe : "transparent", border: `3px solid ${color}`, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 30, color: "#06101E", transform: `scale(${0.8 + lock * 0.2})` }}>
        {lock > 0.5 ? "✓" : ""}
      </span>
      {text}
    </div>
  );
};
