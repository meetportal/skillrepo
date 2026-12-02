import { useCurrentFrame } from "remotion";
import { C, SANS, SERIF } from "../lib/brand";
import { ACCEL, EMPH } from "./track";

export type Tint = "accent" | "danger" | "success" | "brand";

const TINT: Record<Tint, string> = { accent: C.accent, danger: C.danger, success: C.success, brand: C.brandBlueOnDark };

export type TWord = { text: string; at: number; accent?: Tint; size?: number; weight?: number; color?: string };

const clamp = (v: number) => Math.min(1, Math.max(0, v));

const MAX_W = 900;
const ACCENT_SCALE = 1.06;

let ctx: CanvasRenderingContext2D | null = null;
const measure = (text: string, font: string) => {
  if (!ctx) ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return text.length * 60;
  ctx.font = font;
  return ctx.measureText(text).width;
};

const fontOf = (w: TWord, size: number) =>
  w.accent ? `italic 700 ${size * ACCENT_SCALE}px Lora` : `${w.weight ?? 800} ${size}px Poppins`;

export const fitSize = (line: TWord[], size: number) => {
  const gap = size * 0.24;
  const width = line.reduce((acc, w) => acc + measure(w.text, fontOf(w, w.size ?? size)) * (w.accent ? 1.0 : 0.965), 0) + gap * (line.length - 1);
  return width > MAX_W ? Math.floor((size * MAX_W) / width) : size;
};

const MaskWord: React.FC<{ w: TWord; size: number; out: number }> = ({ w, size, out }) => {
  const frame = useCurrentFrame();
  const inP = EMPH(clamp((frame - (w.at - 2)) / 12));
  const outP = ACCEL(clamp((frame - out) / 8));
  const s = w.size ?? size;
  const accent = w.accent ? TINT[w.accent] : null;
  const style: React.CSSProperties = accent
    ? { fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: s * ACCENT_SCALE, color: accent, letterSpacing: "-0.01em", padding: "0 0.05em" }
    : { fontFamily: SANS, fontWeight: w.weight ?? 800, fontSize: s, color: w.color ?? C.text, letterSpacing: "-0.035em" };
  const y = (1 - inP) * 35 - outP * 30;
  return (
    <span style={{ display: "inline-block", verticalAlign: "bottom" }}>
      <span style={{ ...style, display: "inline-block", lineHeight: 1.04, opacity: inP * (1 - outP), filter: inP < 1 ? `blur(${(1 - inP) * 6}px)` : undefined, transform: `translateY(${y}%)`, textShadow: "0 10px 40px rgba(0,0,0,0.35)" }}>{w.text}</span>
    </span>
  );
};

export const Headline: React.FC<{ lines: TWord[][]; out: number; size?: number; top: number; left?: number }> = ({ lines, out, size = 120, top, left = 84 }) => {
  const frame = useCurrentFrame();
  const first = lines[0]?.[0]?.at ?? 0;
  if (frame < first - 3 || frame > out + 16) return null;
  let index = 0;
  return (
    <div style={{ position: "absolute", top, left, width: MAX_W + 20, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 2 }}>
      {lines.map((raw, li) => {
        const line = raw.map((w, wi) => ({ ...w, at: Math.min(w.at, first + li * 4 + wi * 2) }));
        const s = fitSize(line, size);
        return (
          <div key={`l${li}`} style={{ display: "flex", flexWrap: "nowrap", columnGap: s * 0.24, alignItems: "baseline", height: s * 1.12 }}>
            {line.map((w, wi) => (
              <MaskWord key={`${w.text}-${wi}`} w={w} size={s} out={out + index++ * 1} />
            ))}
          </div>
        );
      })}
    </div>
  );
};

export type Head = { top: number; size: number; out: number; lines: TWord[][] };

export const chain = (raw: Head[]): Head[] =>
  raw.map((h, i) => {
    const next = raw[i + 1]?.lines[0]?.[0]?.at;
    const count = h.lines.reduce((a, l) => a + l.length, 0);
    const limit = next === undefined ? h.out : next - 10 - count;
    return { ...h, out: next === undefined ? h.out - 10 : limit };
  });

export const BackWord: React.FC<{ text: string; at: number; out: number; color: string; size: number; top: number; tracking?: string }> = ({
  text,
  at,
  out,
  color,
  size,
  top,
  tracking = "-0.05em",
}) => {
  const frame = useCurrentFrame();
  if (frame < at - 2 || frame > out + 12) return null;
  const inP = EMPH(clamp((frame - at) / 14));
  const outP = ACCEL(clamp((frame - out) / 10));
  const scale = 1.18 - 0.18 * inP + outP * 0.1;
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 0,
        right: 0,
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: size,
        letterSpacing: tracking,
        lineHeight: 0.9,
        color,
        opacity: inP * (1 - outP),
        transform: `scale(${scale})`,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};
