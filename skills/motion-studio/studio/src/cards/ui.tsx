import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FPS, SANS, SERIF } from "../lib/brand";
import { EASE_IN, EASE_OUT, SMOOTH, ramp, spr } from "../lib/motion";
import { clean, type Word, wordAt } from "../lib/words";

export const CARD_SHADOW = "0 17px 40px rgba(0,0,0,0.25), 0 20px 20px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.08)";

export const Kicker: React.FC<{ text: string; color?: string }> = ({ text, color = C.accent }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
    <div style={{ width: 14, height: 14, borderRadius: 7, background: color, boxShadow: `0 0 12px ${color}` }} />
    <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 36, letterSpacing: "0.2em", color }}>{text}</div>
  </div>
);

export const UICard: React.FC<{
  from: number;
  to: number;
  kicker: string;
  kickerColor?: string;
  height?: number;
  top?: number;
  children: React.ReactNode;
}> = ({ from, to, kicker, kickerColor, height = 820, top = 600, children }) => {
  const frame = useCurrentFrame();
  if (frame < from - 1 || frame >= to + 6) return null;
  const open = ramp(frame, from - 1, from + 20, EASE_OUT);
  const close = ramp(frame, to, to + 6, EASE_IN);
  const insetX = (1 - open) * 46;
  const insetY = (1 - open) * 44;
  const inner = interpolate(open, [0, 1], [1.22, 1]);
  const blur = interpolate(close, [0, 0.5, 1], [0, 18, 30]);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        width: 940,
        top,
        height,
        clipPath: `inset(${insetY}% ${insetX}% round 36px)`,
        borderRadius: 36,
        background: `linear-gradient(180deg, ${C.navyTop} 0%, ${C.navyPanel} 100%)`,
        border: `2px solid ${C.border}`,
        boxShadow: CARD_SHADOW,
        opacity: 1 - close,
        filter: close > 0 ? `blur(${blur}px)` : undefined,
        transform: `translateY(${close * -60}px) scale(${1 - close * 0.04})`,
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", inset: 0, transform: `scale(${inner})`, padding: "44px 52px" }}>
        <div style={{ opacity: ramp(frame, from + 6, from + 16) }}>
          <Kicker text={kicker} color={kickerColor} />
        </div>
        <div style={{ position: "absolute", left: 52, right: 52, top: 120, bottom: 44 }}>{children}</div>
      </div>
    </div>
  );
};

export type CaptionPage = { words: number[]; accent?: number[] };

const CaptionWord: React.FC<{ text: string; at: number; accent: boolean }> = ({ text, at, accent }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at - 2, at + 6, EASE_OUT);
  const line = ramp(frame, at + 3, at + 12, EASE_OUT);
  const style: React.CSSProperties = accent
    ? { fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 76, color: C.accent }
    : { fontFamily: SANS, fontWeight: 700, fontSize: 68, color: C.text };
  return (
    <span
      style={{
        ...style,
        position: "relative",
        display: "inline-block",
        opacity: interpolate(p, [0, 1], [0, 1]),
        filter: `blur(${(1 - p) * 10}px)`,
        transform: `translateY(${(1 - p) * 18}px)`,
        padding: accent ? "0 0.06em" : undefined,
      }}
    >
      {text}
      {accent ? (
        <span
          style={{
            position: "absolute",
            left: "6%",
            right: "6%",
            bottom: 2,
            height: 5,
            borderRadius: 3,
            background: C.accent,
            transform: `scaleX(${line})`,
            transformOrigin: "left",
          }}
        />
      ) : null}
    </span>
  );
};

export const CaptionBar: React.FC<{ words: Word[]; pages: CaptionPage[]; offset: number; endAt: number; top?: number }> = ({
  words,
  pages,
  offset,
  endAt,
  top = 300,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (i: number) => Math.round(wordAt(words, i).start * FPS) + offset;
  const appear = spr(frame, fps, 0, SMOOTH);
  const leave = ramp(frame, endAt - 6, endAt, EASE_IN);
  const index = pages.findLastIndex((p) => frame >= at(p.words[0] ?? 0) - 2);
  const page = pages[index];
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        width: 940,
        top,
        height: 210,
        borderRadius: 32,
        background: `linear-gradient(180deg, ${C.navyTop}F2, ${C.navyBottom}F2)`,
        border: `2px solid ${C.border}`,
        boxShadow: CARD_SHADOW,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 44px",
        opacity: appear * (1 - leave),
        transform: `translateY(${(1 - appear) * -40 - leave * 40}px)`,
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 40, bottom: 40, width: 6, borderRadius: 3, background: C.accent }} />
      {page ? (
        <div
          key={index}
          style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: 18, rowGap: 0, lineHeight: 1.18 }}
        >
          {page.words.map((i) => (
            <CaptionWord key={i} text={clean(wordAt(words, i).text)} at={at(i)} accent={(page.accent ?? []).includes(i)} />
          ))}
        </div>
      ) : null}
    </div>
  );
};

export const BlurBurst: React.FC<{ cuts: number[]; children: React.ReactNode }> = ({ cuts, children }) => {
  const frame = useCurrentFrame();
  const blur = cuts.reduce((acc, c) => Math.max(acc, interpolate(frame, [c - 5, c, c + 5], [0, 14, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })), 0);
  return <AbsoluteFill style={{ filter: blur > 0.2 ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>;
};

export type Punch = { at: number; hold: number; scale: number; x: number; y: number };

export const UICamera: React.FC<{ punches: Punch[]; children: React.ReactNode }> = ({ punches, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const drift = interpolate(frame, [0, durationInFrames], [1, 1.04]);
  let s = 1;
  let x = 0;
  let y = 0;
  for (const p of punches) {
    const inP = ramp(frame, p.at, p.at + 14, EASE_OUT);
    const outP = ramp(frame, p.at + p.hold, p.at + p.hold + 14, EASE_OUT);
    const k = inP * (1 - outP);
    s += (p.scale - 1) * k;
    x += p.x * k;
    y += p.y * k;
  }
  return (
    <AbsoluteFill style={{ transform: `scale(${drift * s}) translate(${x}px, ${y}px)`, transformOrigin: "50% 55%" }}>{children}</AbsoluteFill>
  );
};
