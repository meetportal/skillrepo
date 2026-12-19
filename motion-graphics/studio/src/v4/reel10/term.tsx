import { loadFont } from "@remotion/fonts";
import type { CSSProperties, ReactNode } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { C } from "../../lib/brand";
import { clamp } from "../../v3/motion";

const monoHandle = delayRender("mono font");
Promise.all(
  [
    ["Medium", "500"],
    ["Bold", "700"],
    ["ExtraBold", "800"],
  ].map(([file, weight]) => loadFont({ family: "TermMono", url: staticFile(`fonts/10-JetBrainsMono-${file}.ttf`), weight: weight as string })),
).then(() => continueRender(monoHandle));

export const MONO = "TermMono";
export const FS = 50;
export const CW = FS * 0.6;
export const LH = 84;

export const K = {
  bg: "#03050A",
  win: "#0A0F1B",
  winTop: "#0E1424",
  edge: "rgba(255,255,255,0.08)",
  text: C.text,
  dim: "#C3CBDA",
  mid: "#D2D9E6",
  green: "#3DDC9A",
  amber: C.warning,
  red: C.danger,
  blue: C.brandBlueOnDark,
  orange: C.accent,
};

export type Seg = { text: string; color?: string; weight?: number; bg?: string; glow?: boolean };

export const Line: React.FC<{ segs: Seg[]; count?: number; cursor?: "solid" | "blink" | "none"; f: number; style?: CSSProperties; cursorColor?: string }> = ({ segs, count, cursor = "none", f, style, cursorColor = K.text }) => {
  let left = count ?? Infinity;
  const total = segs.reduce((a, s) => a + s.text.length, 0);
  const done = count === undefined || count >= total;
  const on = cursor === "solid" || (cursor === "blink" && (done ? Math.floor(f / 15) % 2 === 0 : true));
  return (
    <div style={{ fontFamily: MONO, fontSize: FS, lineHeight: `${LH}px`, height: LH, whiteSpace: "pre", fontWeight: 500, color: K.text, display: "flex", alignItems: "center", ...style }}>
      {segs.map((s, i) => {
        if (left <= 0) return null;
        const part = s.text.slice(0, left);
        left -= part.length;
        return (
          <span key={i} style={{ color: s.color ?? K.text, fontWeight: s.weight ?? 500, background: s.bg, padding: s.bg ? "0 8px" : undefined, borderRadius: s.bg ? 6 : undefined, textShadow: s.glow ? `0 0 18px ${s.color ?? K.text}88, 0 0 2px ${s.color ?? K.text}` : undefined }}>
            {part}
          </span>
        );
      })}
      {cursor !== "none" ? <span style={{ display: "inline-block", width: CW, height: FS * 1.18, background: cursorColor, opacity: on ? 1 : 0, marginLeft: 2, boxShadow: `0 0 16px ${cursorColor}99` }} /> : null}
    </div>
  );
};

export const appear = (f: number, at: number) => (f < at ? 0 : clamp((f - at + 1) / 3));

export const Out: React.FC<{ f: number; at: number; i: number; children: ReactNode; top?: number }> = ({ f, at, i, children, top = 0 }) => {
  const a = appear(f, at);
  if (a <= 0) return null;
  return <div style={{ position: "absolute", left: 0, right: 0, top: top + i * LH, opacity: a, transform: `translateX(${(1 - a) * -10}px)` }}>{children}</div>;
};

export const spin = (f: number) => "|/-\\"[Math.floor(f / 3) % 4] ?? "|";

export type Rect = { x: number; y: number; w: number; h: number };

export const Win: React.FC<{ rect: Rect; title: ReactNode; status?: ReactNode; children: ReactNode; tint?: string; tintAmount?: number; style?: CSSProperties; contentStyle?: CSSProperties }> = ({ rect, title, status, children, tint = K.blue, tintAmount = 0, style, contentStyle }) => (
  <div
    style={{
      position: "absolute",
      left: rect.x,
      top: rect.y,
      width: rect.w,
      height: rect.h,
      borderRadius: 34,
      background: `radial-gradient(120% 70% at 20% 0%, ${tint}${Math.round(clamp(tintAmount) * 40)
        .toString(16)
        .padStart(2, "0")} 0%, rgba(0,0,0,0) 60%), linear-gradient(180deg, ${K.winTop} 0%, ${K.win} 40%)`,
      border: `2px solid ${K.edge}`,
      boxShadow: "0 40px 120px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.06)",
      overflow: "hidden",
      ...style,
    }}
  >
    <div style={{ height: 92, display: "flex", alignItems: "center", padding: "0 36px", gap: 18, borderBottom: `2px solid ${K.edge}`, background: "rgba(255,255,255,0.02)" }}>{title}</div>
    <div style={{ position: "absolute", left: 44, right: 44, top: 92 + 34, bottom: status ? 92 : 30, overflow: "hidden", ...contentStyle }}>{children}</div>
    {status ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 80, display: "flex", alignItems: "center", borderTop: `2px solid ${K.edge}`, background: "rgba(0,0,0,0.25)" }}>{status}</div> : null}
  </div>
);

export const Tab: React.FC<{ label: string; color: string; active?: boolean }> = ({ label, color, active = true }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "8px 22px", borderRadius: 16, background: active ? "rgba(255,255,255,0.06)" : "transparent", fontFamily: MONO, fontWeight: 700, fontSize: 36, color: active ? K.mid : K.dim }}>
    <div style={{ width: 14, height: 14, borderRadius: 7, background: color, boxShadow: `0 0 12px ${color}` }} />
    {label}
  </div>
);
