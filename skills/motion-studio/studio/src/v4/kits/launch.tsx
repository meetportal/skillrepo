import React from "react";
import { AbsoluteFill } from "remotion";
import { C, SANS } from "../../lib/brand";
import { ICONS, type IconName } from "../../lib/icons";
import { clamp, expoOut, inOut, lin } from "../craft";

export const BG = C.cream;
export const INK = C.ink;
export const MUTED = "#6B6E7A";
export const LINE = "#DDD6C8";
export const ACCENT = C.brandBlue;
export const BAD = C.danger;
export const GOOD = C.success;
export const CARD = "#FFFFFF";
export const SHADOW = "0 18px 40px rgba(20,24,40,0.10), 0 2px 6px rgba(20,24,40,0.06)";

const soft = (x: number) => (1 - Math.cos(Math.PI * clamp(x))) / 2;

export const arrive = (f: number, at: number, dur = 22) => expoOut(lin(f, at, at + dur));

export const whenReaches = (fraction: number, at: number, dur: number, ease: (x: number) => number = inOut) => {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (ease(mid) < fraction) lo = mid;
    else hi = mid;
  }
  return at + ((lo + hi) / 2) * dur;
};

export const Backdrop: React.FC<{ f: number; tint?: string }> = ({ f, tint }) => {
  const a = f / 30;
  const glow = (x: number, y: number, r: number, color: string) => (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: `radial-gradient(circle, ${color} 0%, ${color}00 70%)`, opacity: 0.9 }} />
  );
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {glow(260 + 90 * Math.sin(a * 0.31), 420 + 70 * Math.cos(a * 0.23), 640, tint ?? C.creamGlowBlue)}
      {glow(860 + 80 * Math.cos(a * 0.27), 1500 + 90 * Math.sin(a * 0.19), 700, C.creamGlowPeach)}
    </AbsoluteFill>
  );
};

export const Camera: React.FC<{ f: number; from: number; to: number; zoom?: [number, number]; drift?: number; children: React.ReactNode }> = ({ f, from, to, zoom = [1.05, 1], drift = -10, children }) => {
  const p = soft(lin(f, from, to));
  const s = zoom[0] + (zoom[1] - zoom[0]) * p;
  return <AbsoluteFill style={{ transform: `translateY(${drift * p}px) scale(${s})`, transformOrigin: "50% 45%" }}>{children}</AbsoluteFill>;
};

export const Leave: React.FC<{ f: number; at: number; dur?: number; children: React.ReactNode }> = ({ f, at, dur = 12, children }) => {
  const p = lin(f, at, at + dur);
  const e = p * p;
  return <AbsoluteFill style={{ opacity: 1 - e, transform: `translateY(${-30 * e}px)` }}>{children}</AbsoluteFill>;
};

export const Rise: React.FC<{ f: number; at: number; dur?: number; y?: number; scale?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ f, at, dur = 24, y = 32, scale = 1, style, children }) => {
  const p = arrive(f, at, dur);
  const fade = clamp((f - at) / (dur * 0.45));
  return <div style={{ ...style, opacity: fade, transform: `translateY(${(1 - p) * y}px) scale(${scale + (1 - scale) * p})` }}>{children}</div>;
};

type Word = { text: string; at: number; hl?: boolean };

export const Headline: React.FC<{ f: number; lines: Word[][]; size?: number; color?: string; align?: "left" | "center"; hlColor?: string }> = ({ f, lines, size = 112, color = INK, align = "center", hlColor = ACCENT }) => (
  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: "-0.03em", color, textAlign: align }}>
    {lines.map((line, li) => (
      <div key={li} style={{ whiteSpace: "nowrap" }}>
        {line.map((w, wi) => {
          const p = arrive(f, w.at, 22);
          const fade = clamp((f - w.at) / 8);
          const blur = 6 * (1 - p);
          const pill = expoOut(lin(f, w.at + 2, w.at + 18));
          return (
            <span key={wi} style={{ display: "inline-block", position: "relative", margin: "0 0.12em", opacity: fade, transform: `translateY(${(1 - p) * 26}px)`, filter: blur > 0.2 ? `blur(${blur}px)` : undefined, color }}>
              {w.hl ? (
                <span style={{ position: "absolute", left: "-0.14em", right: "-0.14em", top: "0.06em", bottom: "0.02em", borderRadius: "0.22em", background: hlColor, transform: `scaleX(${pill})`, transformOrigin: "0 50%", zIndex: -1 }} />
              ) : null}
              <span style={{ position: "relative" }}>{w.text}</span>
              {w.hl ? <span style={{ position: "absolute", left: 0, top: 0, color: "#FFFFFF", clipPath: `inset(-0.2em ${(1 - pill) * 100}% -0.2em -0.2em)` }}>{w.text}</span> : null}
            </span>
          );
        })}
      </div>
    ))}
  </div>
);

export const Eyebrow: React.FC<{ f: number; at: number; text: string; color?: string }> = ({ f, at, text, color = MUTED }) => (
  <Rise f={f} at={at} y={16}>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, letterSpacing: "0.18em", color, textAlign: "center" }}>{text}</div>
  </Rise>
);

export const Icon: React.FC<{ name: IconName; size: number; color: string; stroke?: number }> = ({ name, size, color, stroke = 2.2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
    {ICONS[name].map((d, i) => (
      <path key={i} d={d} />
    ))}
  </svg>
);

export const Ping: React.FC<{ f: number; at: number; size?: number; color?: string; x?: string | number; y?: string | number }> = ({ f, at, size = 150, color = ACCENT, x = "50%", y = "50%" }) => {
  const p = lin(f, at, at + 27);
  if (p <= 0 || p >= 1) return null;
  const e = expoOut(p);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, borderRadius: "50%", border: `5px solid ${color}`, opacity: 0.8 * (1 - p), transform: `scale(${0.6 + 0.9 * e})`, pointerEvents: "none" }} />
  );
};

export const Card: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ background: CARD, borderRadius: 34, boxShadow: SHADOW, padding: 36, ...style }}>{children}</div>
);

export const IconDisc: React.FC<{ f: number; name: IconName; litAt: number; size?: number; color?: string }> = ({ f, name, litAt, size = 112, color = ACCENT }) => {
  const on = soft(lin(f, litAt, litAt + 9));
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "#EFEAE0" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: color, clipPath: `inset(0 ${100 - 100 * on}% 0 0 round ${size}px)` }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name={name} size={size * 0.46} color={on > 0.5 ? "#FFFFFF" : INK} />
      </div>
      <Ping f={f} at={litAt} size={size * 1.2} color={color} />
    </div>
  );
};

export const StepCard: React.FC<{ f: number; at: number; litAt: number; icon: IconName; title: string; line: string; dimAt?: number }> = ({ f, at, litAt, icon, title, line, dimAt }) => {
  const dim = dimAt === undefined ? 1 : 1 - 0.4 * soft(lin(f, dimAt, dimAt + 12));
  return (
    <Rise f={f} at={at} y={90} scale={0.96} dur={28} style={{ opacity: undefined }}>
      <div style={{ opacity: dim }}>
        <Card style={{ width: 820, display: "flex", alignItems: "center", gap: 34, padding: "34px 40px" }}>
          <IconDisc f={f} name={icon} litAt={litAt} />
          <div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 58, letterSpacing: "-0.02em", color: INK, lineHeight: 1.05 }}>{title}</div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 44, color: MUTED, marginTop: 8 }}>{line}</div>
          </div>
        </Card>
      </div>
    </Rise>
  );
};

export const Progress: React.FC<{ f: number; value: number; at: number; height: number; reach?: number; color?: string; vertical?: boolean }> = ({ f, value, at, height, reach = 1, color = ACCENT, vertical = true }) => {
  const show = clamp((f - at) / 10);
  return (
    <div style={{ position: "absolute", opacity: show, ...(vertical ? { width: 10, height } : { height: 10, width: height }) }}>
      <div style={{ position: "absolute", left: 0, top: 0, borderRadius: 5, background: LINE, ...(vertical ? { width: "100%", height: `${clamp(reach) * 100}%` } : { height: "100%", width: `${clamp(reach) * 100}%` }) }} />
      <div style={{ position: "absolute", left: 0, top: 0, borderRadius: 5, background: color, ...(vertical ? { width: "100%", height: `${clamp(value) * 100}%` } : { height: "100%", width: `${clamp(value) * 100}%` }) }} />
    </div>
  );
};

export const Tag: React.FC<{ f: number; swapAt: number; from: string; to: string; fromColor?: string; toColor?: string; width?: number }> = ({ f, swapAt, from, to, fromColor = BAD, toColor = GOOD, width = 230 }) => {
  const p = inOut(lin(f, swapAt, swapAt + 12));
  const pill = (text: string, color: string): React.ReactNode => (
    <div style={{ position: "absolute", inset: 0, borderRadius: 999, background: color, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 44, letterSpacing: "0.04em" }}>{text}</div>
  );
  return (
    <div style={{ position: "relative", width, height: 76, flexShrink: 0 }}>
      {pill(from, fromColor)}
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - 100 * p}% 0 0 round 999px)` }}>{pill(to, toColor)}</div>
      <Ping f={f} at={swapAt + 10} size={120} color={toColor} />
    </div>
  );
};

export const Swap: React.FC<{ f: number; at: number; from: string; to: string; size?: number; fromColor?: string; toColor?: string; strikeAt?: number }> = ({ f, at, from, to, size = 120, fromColor = BAD, toColor = ACCENT, strikeAt }) => {
  const out = inOut(lin(f, at, at + 14));
  const inn = expoOut(lin(f, at + 6, at + 28));
  const strike = strikeAt === undefined ? 0 : inOut(lin(f, strikeAt, strikeAt + 10));
  const word = (text: string, color: string): React.CSSProperties => ({ position: "absolute", left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: "-0.03em", color, lineHeight: 1.1, whiteSpace: "nowrap" });
  return (
    <div style={{ position: "relative", height: size * 1.25, overflow: "hidden" }}>
      <div style={{ ...word(from, fromColor), transform: `translateY(${-out * 110}%)` }}>
        <span style={{ position: "relative" }}>
          {from}
          <span style={{ position: "absolute", left: "-0.05em", top: "52%", height: size * 0.08, width: `${110 * strike}%`, background: fromColor, borderRadius: 6 }} />
        </span>
      </div>
      <div style={{ ...word(to, toColor), transform: `translateY(${(1 - inn) * 110}%)` }}>{to}</div>
    </div>
  );
};

export const MailRow: React.FC<{ f: number; at: number; title: string; tag: React.ReactNode }> = ({ f, at, title, tag }) => (
  <Rise f={f} at={at} y={40} dur={22}>
    <div style={{ display: "flex", alignItems: "center", gap: 26, padding: "22px 6px", borderBottom: `2px solid ${LINE}` }}>
      <div style={{ width: 84, height: 84, borderRadius: 24, background: "#EEF3FA", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon name="mail" size={46} color={ACCENT} />
      </div>
      <div style={{ flex: 1, fontFamily: SANS, fontWeight: 700, fontSize: 48, color: INK }}>{title}</div>
      {tag}
    </div>
  </Rise>
);
