import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, continueRender, delayRender, random, staticFile } from "remotion";
import { SANS } from "../../lib/brand";
import { Logo } from "../../lib/logo";
import { backOut, clamp, expoOut, lin } from "../craft";

const flapFont = delayRender("flap font");
Promise.all(
  [
    ["Bold", "700"],
    ["ExtraBold", "800"],
  ].map(([file, weight]) => loadFont({ family: "FlapMono", url: staticFile(`fonts/10-JetBrainsMono-${file}.ttf`), weight })),
).then(() => continueRender(flapFont));

export const FLAP_MONO = "FlapMono";
export const HALL = "#121821";
export const HOUSING = "#0B0C0E";
export const TILE_TOP = "#2A2B2E";
export const TILE_BOTTOM = "#1F2022";
export const CHALK = "#F2EEE4";
export const AMBER = "#F6B92B";
export const RED = "#EF4B3F";
export const GREEN = "#36C77A";
export const BLUE = "#4A8EDB";

export const RATE = 2;
const SPIN_CHARS = "ABCDEFGHIJKLMNOPRSTUVWXYZ";

export type FlapStep = { text: string; at: number; color?: string };

const pad = (text: string, cols: number, align: "left" | "center") => {
  const t = text.toUpperCase().slice(0, cols);
  if (align === "left") return t.padEnd(cols, " ");
  const left = Math.floor((cols - t.length) / 2);
  return (" ".repeat(left) + t).padEnd(cols, " ");
};

export const flapState = (f: number, steps: FlapStep[], i: number, cols: number, align: "left" | "center", seed: string) => {
  const cur = steps.findLastIndex((step) => f >= step.at);
  const now = steps[cur];
  if (!now) return { ch: " ", flipping: false, color: CHALK };
  const before = steps[cur - 1];
  const target = pad(now.text, cols, align)[i] ?? " ";
  const prev = before ? pad(before.text, cols, align)[i] ?? " " : " ";
  const color = now.color ?? CHALK;
  const start = now.at + i;
  if (target === prev) return { ch: target, flipping: false, color };
  if (f < start) return { ch: prev, flipping: false, color: before?.color ?? CHALK };
  const spins = 2 + Math.floor(random(`${seed}-${cur}-${i}`) * 5);
  const k = Math.floor((f - start) / RATE);
  if (k >= spins) return { ch: target, flipping: (f - start) % RATE === 0 && k === spins, color };
  return { ch: SPIN_CHARS[Math.floor(random(`${seed}-${cur}-${i}-${k}`) * SPIN_CHARS.length)] ?? " ", flipping: (f - start) % RATE === 0, color };
};

export const FlapCell: React.FC<{ ch: string; w: number; h: number; color: string; flipping: boolean }> = ({ ch, w, h, color, flipping }) => (
  <div style={{ position: "relative", width: w, height: h, borderRadius: Math.max(4, w * 0.07), background: `linear-gradient(${TILE_TOP} 0 50%, ${TILE_BOTTOM} 50% 100%)`, boxShadow: "inset 0 2px 0 rgba(255,255,255,0.06), 0 3px 0 rgba(0,0,0,0.6)", overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FLAP_MONO, fontWeight: 800, fontSize: h * 0.72, lineHeight: 1, color, textShadow: "0 2px 0 rgba(0,0,0,0.35)" }}>{ch}</div>
    {flipping && <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.22, height: h * 0.28, background: `linear-gradient(${TILE_TOP}, #151618)`, borderBottom: "2px solid rgba(255,255,255,0.08)" }} />}
    <div style={{ position: "absolute", left: 0, right: 0, top: h / 2 - 1.5, height: 3, background: "rgba(0,0,0,0.85)" }} />
    <div style={{ position: "absolute", left: -2, top: h / 2 - 5, width: 6, height: 10, borderRadius: 2, background: "#3A3B3F" }} />
    <div style={{ position: "absolute", right: -2, top: h / 2 - 5, width: 6, height: 10, borderRadius: 2, background: "#3A3B3F" }} />
  </div>
);

export const FlapLine: React.FC<{ f: number; steps: FlapStep[]; cols: number; cw: number; ch?: number; gap?: number; align?: "left" | "center"; seed: string; x?: number; y?: number }> = ({ f, steps, cols, cw, ch, gap = 6, align = "left", seed, x, y }) => {
  const h = ch ?? Math.round(cw * 1.42);
  return (
    <div style={{ position: x === undefined ? "relative" : "absolute", left: x, top: y, display: "flex", gap }}>
      {Array.from({ length: cols }).map((_, i) => {
        const s = flapState(f, steps, i, cols, align, seed);
        return <FlapCell key={i} ch={s.ch} w={cw} h={h} color={s.color} flipping={s.flipping} />;
      })}
    </div>
  );
};

export const lineWidth = (cols: number, cw: number, gap = 6) => cols * cw + (cols - 1) * gap;

export const Hall: React.FC<{ glow?: string }> = ({ glow = "rgba(246,185,43,0.10)" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(120% 60% at 50% 0%, #26303E 0%, ${HALL} 55%, #0A0E14 100%)` }}>
    <AbsoluteFill style={{ background: `radial-gradient(60% 30% at 50% 50%, ${glow}, transparent 70%)` }} />
    {[0, 1, 2, 3, 4].map((i) => (
      <div key={i} style={{ position: "absolute", left: 90 + i * 220, top: 120, width: 120, height: 14, borderRadius: 7, background: "rgba(255,248,230,0.55)", boxShadow: "0 0 40px 10px rgba(255,248,230,0.18)" }} />
    ))}
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 330, background: "linear-gradient(transparent, rgba(0,0,0,0.55))" }} />
  </AbsoluteFill>
);

export const Plane: React.FC<{ size: number; color?: string; rot?: number }> = ({ size, color = AMBER, rot = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", transform: `rotate(${rot}deg)` }}>
    <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" fill={color} />
  </svg>
);

export const Board: React.FC<{ f: number; x?: number; y?: number; w?: number; h: number; title: FlapStep[]; titleCols?: number; children?: React.ReactNode; inAt?: number }> = ({ f, x = 40, y = 300, w = 1000, h, title, titleCols = 10, children, inAt = 0 }) => {
  const inP = expoOut(lin(f, inAt, inAt + 14));
  const tw = lineWidth(titleCols, 58, 5);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `translateY(${(1 - inP) * -260}px)`, opacity: clamp(inP * 3) }}>
      <div style={{ position: "absolute", left: w * 0.18, top: -y, width: 10, height: y, background: "linear-gradient(90deg, #2C3440, #4A5464, #2C3440)" }} />
      <div style={{ position: "absolute", right: w * 0.18, top: -y, width: 10, height: y, background: "linear-gradient(90deg, #2C3440, #4A5464, #2C3440)" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 22, background: HOUSING, boxShadow: "0 40px 80px rgba(0,0,0,0.6), inset 0 0 0 6px #1B1D21, inset 0 0 0 8px #000" }} />
      <div style={{ position: "absolute", left: 28, right: 28, top: 26, height: 108, borderRadius: 12, background: "#16181C", display: "flex", alignItems: "center", gap: 22, paddingLeft: 26 }}>
        <Plane size={64} rot={45} />
        <div style={{ width: tw }}>
          <FlapLine f={f} steps={title} cols={titleCols} cw={58} gap={5} seed="title" />
        </div>
      </div>
      <div style={{ position: "absolute", left: 28, right: 28, top: 156, bottom: 28 }}>{children}</div>
    </div>
  );
};

export const Lamp: React.FC<{ f: number; color: string; blink?: boolean; size?: number }> = ({ f, color, blink = false, size = 34 }) => {
  const on = !blink || Math.floor(f / 8) % 2 === 0;
  return <div style={{ width: size, height: size, borderRadius: "50%", background: on ? color : "#2A2B2E", boxShadow: on ? `0 0 18px 4px ${color}88, inset 0 -4px 0 rgba(0,0,0,0.25)` : "inset 0 -4px 0 rgba(0,0,0,0.4)" }} />;
};

export const RowRule: React.FC<{ y: number }> = ({ y }) => <div style={{ position: "absolute", left: 0, right: 0, top: y, height: 3, background: "rgba(255,255,255,0.06)" }} />;

export const BoardingPass: React.FC<{ f: number; at: number; from: string; to: string; fields?: [string, string][]; outAt?: number }> = ({ f, at, from, to, fields = [], outAt = 1e9 }) => {
  const inP = at > f ? 0 : backOut(clamp((f - at) / 14));
  const out = expoOut(lin(f, outAt - 2, outAt + 10));
  if (inP <= 0 || out >= 1) return null;
  return (
    <div style={{ position: "absolute", left: 90, top: 1060, width: 900, transform: `translateY(${(1 - inP) * 900 + out * 1000}px) rotate(${-3 + inP * 1.5}deg)`, filter: "drop-shadow(0 30px 40px rgba(0,0,0,0.5))" }}>
      <div style={{ position: "relative", height: 470, borderRadius: 28, background: "#F6F2E8", overflow: "hidden" }}>
        <div style={{ height: 112, background: BLUE, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 40px" }}>
          <Logo variant="white" width={300} />
          <Plane size={70} color="#fff" rot={90} />
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", padding: "30px 200px 0 40px" }}>
          {[["FROM", from], ["TO", to]].map(([k, v]) => (
            <div key={k}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#7A7466", letterSpacing: "0.12em" }}>{k}</div>
              <div style={{ fontFamily: FLAP_MONO, fontWeight: 800, fontSize: 92, color: "#16181C", lineHeight: 1 }}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 46, padding: "28px 40px 0" }}>
          {fields.map(([k, v]) => (
            <div key={k}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: "#7A7466", letterSpacing: "0.12em" }}>{k}</div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: "#16181C", lineHeight: 1.1 }}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", right: 0, top: 112, bottom: 0, width: 150, borderLeft: "5px dashed #CFC7B6", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ display: "flex", gap: 4, transform: "rotate(90deg)" }}>
            {Array.from({ length: 34 }).map((_, i) => (
              <div key={i} style={{ width: random(`bc${i}`) > 0.5 ? 6 : 3, height: 90, background: "#16181C" }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const Stamp: React.FC<{ f: number; at: number; text: string; color: string; x: number; y: number; rot?: number }> = ({ f, at, text, color, x, y, rot = -12 }) => {
  if (f < at) return null;
  const p = clamp((f - at) / 5);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${2.2 - p * 1.2})`, opacity: clamp(p * 2), padding: "10px 30px", border: `10px solid ${color}`, borderRadius: 18, fontFamily: SANS, fontWeight: 900, fontSize: 96, color, letterSpacing: "0.04em", lineHeight: 1.05, mixBlendMode: "screen", whiteSpace: "nowrap" }}>{text}</div>
  );
};
