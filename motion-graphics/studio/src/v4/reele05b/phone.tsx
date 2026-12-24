import type { CSSProperties, ReactNode } from "react";
import { C, SANS } from "../../lib/brand";
import { ICONS, type IconName } from "../../lib/icons";
import { clamp, expoOut, hexMix, pop, ramp } from "../../v3/motion";
import { BARS, VO_END, VO_START, WORDS, t } from "./timing";

export const SW = 960;
export const SH = 1700;
export const HEADER = 250;
export const COMPOSER_H = 260;
export const COMPOSER_TOP = SH - COMPOSER_H;
export const FONT = 60;
export const LINE = 80;
export const PAD_Y = 28;
export const GAP = 24;

export const SCREEN_BG = "#0B0F1C";
export const THEM_BG = "#1C2438";
export const ME_TOP = "#F6AE62";
export const ME_BOTTOM = C.brandOrange;
export const DIM = "rgba(248,252,252,0.34)";

export const Icon = ({ name, size, color, stroke = 2.4, draw = 1, style }: { name: IconName; size: number; color: string; stroke?: number; draw?: number; style?: CSSProperties }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
    {ICONS[name].map((d) => (
      <path key={d} d={d} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(draw)} />
    ))}
  </svg>
);

export const textHeight = (lines: number) => PAD_Y * 2 + lines * LINE;

export const Bubble = ({ side, f, at, children, width, height, style, calm }: { side: "me" | "them"; f: number; at: number; children: ReactNode; width?: number; height: number; style?: CSSProperties; calm?: boolean }) => {
  const p = calm ? expoOut(clamp((f - at) / 10)) : Math.min(1, pop(f - at));
  const o = clamp((f - at) / 4);
  const me = side === "me";
  return (
    <div
      style={{
        position: "absolute",
        [me ? "right" : "left"]: 36,
        width,
        height,
        maxWidth: 900,
        boxSizing: "border-box",
        padding: `${PAD_Y}px 38px`,
        borderRadius: 46,
        [me ? "borderBottomRightRadius" : "borderBottomLeftRadius"]: 14,
        background: me ? `linear-gradient(180deg, ${ME_TOP}, ${ME_BOTTOM})` : THEM_BG,
        boxShadow: me ? "0 18px 40px rgba(232,136,56,0.28), inset 0 2px 0 rgba(255,255,255,0.35)" : "0 18px 40px rgba(0,0,0,0.35), inset 0 2px 0 rgba(255,255,255,0.06)",
        color: me ? C.ink : C.text,
        fontFamily: SANS,
        fontWeight: me ? 600 : 500,
        fontSize: FONT,
        lineHeight: `${LINE}px`,
        whiteSpace: "nowrap",
        opacity: o,
        transformOrigin: me ? "100% 100%" : "0% 100%",
        transform: `scale(${0.55 + 0.45 * p}) translateY(${(1 - clamp(expoOut(clamp((f - at) / 10)))) * 40}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Karaoke = ({ f, lines, accent }: { f: number; lines: number[][]; accent?: Record<number, string> }) => (
  <>
    {lines.map((line) => (
      <div key={line.join("-")}>
        {line.map((i) => {
          const lit = ramp(f, t(i) - 2, t(i) + 5);
          const color = accent?.[i] ?? C.text;
          return (
            <span key={i} style={{ display: "inline-block", marginRight: "0.26em", color: lit > 0.01 ? hexMix("#5C6478", color, lit) : "#5C6478", transform: `translateY(${(1 - lit) * 4}px)`, fontWeight: accent?.[i] ? 700 : 500 }}>
              {WORDS[i]!.text}
            </span>
          );
        })}
      </div>
    ))}
  </>
);

export const Ticks = ({ f, at }: { f: number; at: number }) => {
  const o = clamp((f - at - 6) / 5);
  const seen = ramp(f, at + 18, at + 26);
  const color = hexMix("#8A93A8", C.brandBlueOnDark, seen);
  return (
    <svg width={64} height={34} viewBox="0 0 32 17" style={{ opacity: o }}>
      <path d="M2 9 l5 5 L17 3" stroke={color} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 13 l1 1 L23 3" stroke={color} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const TypingDots = ({ f }: { f: number }) => (
  <div style={{ display: "flex", gap: 16, height: LINE, alignItems: "center", padding: "0 6px" }}>
    {[0, 1, 2].map((i) => {
      const k = Math.sin((f - i * 4) * 0.42) * 0.5 + 0.5;
      return <div key={i} style={{ width: 22, height: 22, borderRadius: 11, background: C.text, opacity: 0.35 + 0.55 * k, transform: `translateY(${-k * 9}px)` }} />;
    })}
  </div>
);

export const VoiceNote = ({ f }: { f: number }) => {
  const progress = clamp((f - VO_START) / (VO_END - VO_START));
  const playing = f >= VO_START && f < VO_END;
  const pulse = playing ? 1 + 0.06 * Math.sin(f * 0.5) : 1;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 26, height: 94 }}>
      <div style={{ width: 94, height: 94, borderRadius: 47, background: C.accent, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pulse})`, boxShadow: playing ? "0 0 0 10px rgba(240,156,72,0.18)" : "none" }}>
        {playing ? (
          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ width: 11, height: 36, borderRadius: 4, background: C.ink }} />
            <div style={{ width: 11, height: 36, borderRadius: 4, background: C.ink }} />
          </div>
        ) : (
          <svg width={40} height={40} viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" fill={C.ink} />
          </svg>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 7, height: 94 }}>
        {BARS.map((b, i) => {
          const on = i / BARS.length < progress;
          const live = on && Math.abs(i / BARS.length - progress) < 0.04 ? 1.18 : 1;
          return <div key={i} style={{ width: 8, height: 12 + b * 70 * live, borderRadius: 4, background: on ? C.accent : "rgba(248,252,252,0.28)" }} />;
        })}
      </div>
    </div>
  );
};

export const Header = ({ f, status, name }: { f: number; status: { text: string; color: string; dot?: boolean }; name: string }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: HEADER, background: "#0D1120", borderBottom: "2px solid rgba(255,255,255,0.06)" }}>
    <div style={{ position: "absolute", left: SW / 2 - 130, top: 26, width: 260, height: 64, borderRadius: 32, background: "#000" }} />
    <div style={{ position: "absolute", left: 30, top: 116, display: "flex", alignItems: "center", gap: 26 }}>
      <svg width={52} height={52} viewBox="0 0 24 24" fill="none">
        <path d="m15 18-6-6 6-6" stroke={C.text} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ width: 104, height: 104, borderRadius: 52, background: `linear-gradient(140deg, #F7C08A, ${C.brandOrange})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 52, color: C.ink }}>{name[0]}</div>
      <div style={{ fontFamily: SANS, lineHeight: 1.1 }}>
        <div style={{ fontWeight: 700, fontSize: 62, color: C.text }}>{name}</div>
        <div style={{ fontWeight: 600, fontSize: 56, color: status.color, display: "flex", alignItems: "center", gap: 12 }}>
          {status.dot ? <div style={{ width: 18, height: 18, borderRadius: 9, background: C.danger, opacity: 0.5 + 0.5 * Math.sin(f * 0.4) }} /> : null}
          {status.text}
        </div>
      </div>
    </div>
  </div>
);

export const Composer = ({ f, text, pressAt }: { f: number; text: string[]; pressAt?: number }) => {
  const has = text.some((l) => l.length > 0);
  const press = pressAt !== undefined && f >= pressAt - 2 && f <= pressAt + 6 ? 1 - 0.14 * Math.sin(clamp((f - pressAt + 2) / 8) * Math.PI) : 1;
  const ring = pressAt !== undefined ? clamp((f - pressAt) / 14) : 0;
  const lines = Math.max(1, text.filter((l) => l.length > 0).length);
  const fieldH = 40 + lines * 70;
  const caret = Math.floor(f / 8) % 2 === 0 ? 1 : 0;
  return (
    <div style={{ position: "absolute", left: 0, top: COMPOSER_TOP, width: SW, height: COMPOSER_H, background: "#0D1120", borderTop: "2px solid rgba(255,255,255,0.06)" }}>
      <div style={{ position: "absolute", left: 30, right: 166, bottom: 78, height: fieldH, borderRadius: 48, background: "#161D30", border: "2px solid rgba(255,255,255,0.08)", boxSizing: "border-box", padding: "18px 34px", fontFamily: SANS, fontWeight: 500, fontSize: 58, lineHeight: "70px", color: has ? C.text : "#5C6478", whiteSpace: "nowrap", overflow: "hidden" }}>
        {has
          ? text.filter((l) => l.length > 0).map((l, i, a) => (
              <div key={i}>
                {l}
                {i === a.length - 1 ? <span style={{ display: "inline-block", width: 4, height: 56, marginLeft: 4, verticalAlign: "middle", background: C.accent, opacity: caret }} /> : null}
              </div>
            ))
          : "Message"}
      </div>
      <div style={{ position: "absolute", right: 30, bottom: 78 + (fieldH - 112) / 2, width: 112, height: 112, borderRadius: 56, background: has ? C.accent : "#1C2438", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${press})` }}>
        {has ? (
          <svg width={52} height={52} viewBox="0 0 24 24" fill="none">
            <path d="M12 19V5M5 12l7-7 7 7" stroke={C.ink} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg width={50} height={50} viewBox="0 0 24 24" fill="none">
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z M19 10v2a7 7 0 0 1-14 0v-2 M12 19v3" stroke={C.text} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        {ring > 0 && ring < 1 ? <div style={{ position: "absolute", inset: -ring * 50, borderRadius: "50%", border: `4px solid ${C.accent}`, opacity: 1 - ring }} /> : null}
      </div>
      <div style={{ position: "absolute", left: SW / 2 - 140, bottom: 22, width: 280, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.5)" }} />
    </div>
  );
};
