import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SANS } from "../../lib/brand";
import { ACCEL, EMPH } from "../track";

export const SLOT = { top: 800, left: 110, w: 860 };

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export const SlotCard: React.FC<{
  from: number;
  to: number;
  h: number;
  kicker: string;
  kickerColor?: string;
  glow?: string;
  children: ReactNode;
}> = ({ from, to, h, kicker, kickerColor = C.accent, glow, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f > to + 10) return null;
  const inP = EMPH(clamp((f - from) / 14));
  const outP = ACCEL(clamp((f - to) / 9));
  const lit = glow ?? kickerColor;
  const tilt = (1 - inP) * 14 - outP * 6;
  const y = (1 - inP) * 70 - outP * 50;
  const scale = 0.95 + 0.05 * inP - 0.03 * outP;
  const floatY = Math.sin((f - from) / 26) * 7;
  const floatR = Math.sin((f - from) / 41) * 0.6;
  const push = 1 + Math.max(0, f - from) * 0.0006;
  return (
    <AbsoluteFill style={{ perspective: 1800, perspectiveOrigin: `540px ${SLOT.top + h / 2}px` }}>
      <div
        style={{
          position: "absolute",
          left: SLOT.left,
          top: SLOT.top,
          width: SLOT.w,
          height: h,
          opacity: inP * (1 - outP),
          transform: `translateY(${y + floatY}px) rotateX(${tilt}deg) rotateZ(${floatR}deg) scale(${scale * push})`,
          transformOrigin: "50% 100%",
          borderRadius: 44,
          background: "linear-gradient(160deg, #222E54 0%, #101A32 55%, #0A1226 100%)",
          border: `2px solid ${lit}55`,
          boxShadow: `0 50px 100px rgba(2,6,20,0.55), 0 14px 30px rgba(2,6,20,0.35), inset 0 2px 0 rgba(255,255,255,0.07), 0 0 60px ${lit}22`,
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.045) 0%, rgba(255,255,255,0) 26%)" }} />
        <div style={{ position: "absolute", left: 48, top: 42, display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 16, height: 16, borderRadius: 8, background: kickerColor, boxShadow: `0 0 18px ${kickerColor}` }} />
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, letterSpacing: "0.2em", color: kickerColor }}>{kicker}</div>
        </div>
        <div style={{ position: "absolute", left: 48, right: 48, top: 118, bottom: 40, display: "flex", flexDirection: "column", justifyContent: "center" }}>{children}</div>
      </div>
    </AbsoluteFill>
  );
};

export type Segment = { from: number; h: number; kicker: string; color: string; content: ReactNode; id: string };

export const MorphCard: React.FC<{ segments: Segment[]; end: number }> = ({ segments, end }) => {
  const f = useCurrentFrame();
  const first = segments[0]?.from ?? 0;
  if (f < first - 1 || f > end + 12) return null;
  const idx = Math.max(0, segments.findLastIndex((s) => f >= s.from));
  const cur = segments[idx];
  const prev = segments[idx - 1];
  if (!cur) return null;
  const morph = prev ? EMPH(clamp((f - cur.from) / 12)) : 1;
  const h = prev ? prev.h + (cur.h - prev.h) * morph : cur.h;
  const color = cur.color;
  const enter = EMPH(clamp((f - first) / 16));
  const leave = ACCEL(clamp((f - end) / 10));
  const floatY = Math.sin(f / 24) * 10;
  const next = segments[idx + 1];
  const outgoing = next && next.id !== cur.id ? ACCEL(clamp((f - (next.from - 4)) / 4)) : 0;
  const incoming = prev && prev.id !== cur.id ? EMPH(clamp((f - (cur.from - 1)) / 7)) : 1;
  const kickIn = prev ? EMPH(clamp((f - cur.from) / 10)) : 1;
  const kickOut = next ? ACCEL(clamp((f - (next.from - 4)) / 5)) : 0;
  return (
    <AbsoluteFill style={{ perspective: 1800, perspectiveOrigin: `540px ${SLOT.top + h / 2}px` }}>
      <div
        style={{
          position: "absolute",
          left: SLOT.left,
          top: SLOT.top,
          width: SLOT.w,
          height: h,
          opacity: enter * (1 - leave),
          transform: `translateY(${(1 - enter) * 70 - leave * 50 + floatY}px) rotateX(${(1 - enter) * 14 - leave * 6}deg) scale(${(0.95 + 0.05 * enter) * (1 + Math.sin(f / 45) * 0.012)})`,
          transformOrigin: "50% 100%",
          borderRadius: 44,
          background: "linear-gradient(160deg, #222E54 0%, #101A32 55%, #0A1226 100%)",
          border: `2px solid ${color}55`,
          boxShadow: `0 50px 100px rgba(2,6,20,0.55), 0 14px 30px rgba(2,6,20,0.35), inset 0 2px 0 rgba(255,255,255,0.07), 0 0 60px ${color}22`,
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.045) 0%, rgba(255,255,255,0) 26%)" }} />
        <div style={{ position: "absolute", left: 48, top: 42, display: "flex", alignItems: "center", gap: 16, opacity: kickIn * (1 - kickOut) }}>
          <div style={{ width: 16, height: 16, borderRadius: 8, background: color, boxShadow: `0 0 18px ${color}` }} />
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, letterSpacing: "0.2em", color }}>{cur.kicker}</div>
        </div>
        <div
          style={{
            position: "absolute",
            left: 48,
            right: 48,
            top: 112,
            display: "flex",
            flexDirection: "column",
            opacity: incoming * (1 - outgoing),
            transform: `translateY(${(1 - incoming) * 24 - outgoing * 18}px)`,
          }}
        >
          {cur.content}
        </div>
      </div>
    </AbsoluteFill>
  );
};
