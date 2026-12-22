import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile } from "remotion";

export const FONT = { display: "Geist", serif: "Instrument Serif", ui: "Inter", hand: "Kalam" };

export const P = {
  paper: "#F2EEE6",
  paperDeep: "#E6DFD2",
  ink: "#17171B",
  inkSoft: "#5C5C66",
  inkFaint: "#9A98A0",
  line: "rgba(23,23,27,0.11)",
  night: "#1D1D20",
  nightRaised: "#29292D",
  snow: "#F5F5F7",
  spam: "#D63B3B",
  spamSoft: "#FBE3E1",
  inbox: "#1E9A5F",
  inboxSoft: "#DDF3E6",
  brand: "#2870BC",
  accent: "#E88838",
};

export const EASE = {
  out: Easing.bezier(0.23, 1, 0.32, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.55, 0, 1, 0.45),
};

export const BEAT = 15;

export const tween = (f: number, a: number, b: number, ease = EASE.out) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

export const settle = (f: number, at: number) => spring({ frame: f - at, fps: 30, config: { damping: 200, stiffness: 150, mass: 1 } });

export const snap = (f: number, at: number) => spring({ frame: f - at, fps: 30, config: { damping: 15, stiffness: 220, mass: 0.7 } });

export const keys = (f: number, points: [number, number][], ease = EASE.inOut) => {
  if (f <= points[0]![0]) return points[0]![1];
  for (let i = 1; i < points.length; i++) {
    const [a, va] = points[i - 1]!;
    const [b, vb] = points[i]!;
    if (f <= b) return va + (vb - va) * ease((f - a) / Math.max(1, b - a));
  }
  return points[points.length - 1]![1];
};

export type Shot = { at: number; s?: number; x?: number; y?: number; r?: number };

export const camera = (f: number, shots: Shot[], dur = 36) => {
  let cur = { s: 1, x: 540, y: 960, r: 0 };
  let prev = cur;
  for (const shot of shots) {
    if (f < shot.at) break;
    prev = cur;
    cur = { s: shot.s ?? cur.s, x: shot.x ?? cur.x, y: shot.y ?? cur.y, r: shot.r ?? cur.r };
    const p = EASE.inOut(Math.min(1, (f - shot.at) / dur));
    cur = { s: prev.s + (cur.s - prev.s) * p, x: prev.x + (cur.x - prev.x) * p, y: prev.y + (cur.y - prev.y) * p, r: prev.r + (cur.r - prev.r) * p };
  }
  return `translate(540px, 960px) scale(${cur.s}) rotate(${cur.r}deg) translate(${-cur.x}px, ${-cur.y}px)`;
};

export const Grain: React.FC<{ f: number; opacity?: number; blend?: "overlay" | "soft-light" | "multiply" }> = ({ f, opacity = 0.16, blend = "overlay" }) => {
  const k = Math.floor(f / 2);
  const tile = k % 6;
  const ox = Math.floor(random(`gx${k}`) * 512);
  const oy = Math.floor(random(`gy${k}`) * 512);
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        backgroundImage: `url(${staticFile(`r6/grain-${tile}.png`)})`,
        backgroundSize: "512px 512px",
        backgroundPosition: `${ox}px ${oy}px`,
        mixBlendMode: blend,
        opacity,
      }}
    />
  );
};

export const Vignette: React.FC<{ strength?: number; color?: string }> = ({ strength = 0.22, color = "0,0,0" }) => (
  <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse 78% 62% at 50% 46%, rgba(${color},0) 58%, rgba(${color},${strength}) 100%)` }} />
);

export const typeTimes = (text: string, at: number, cps = 13, seed = "t") => {
  const times: number[] = [];
  let t = at;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const base = 30 / cps;
    let gap = base * (0.55 + random(`${seed}-${i}`) * 0.9);
    if (ch === " ") gap *= 1.25;
    if (",.?!".includes(text[i - 1] ?? "")) gap += base * 2.2;
    if (random(`${seed}-p-${i}`) > 0.94) gap += base * 3;
    t += gap;
    times.push(Math.round(t));
  }
  return times;
};

export const typed = (text: string, f: number, at: number, cps = 13, seed = "t") => {
  const times = typeTimes(text, at, cps, seed);
  let n = 0;
  while (n < times.length && times[n]! <= f) n++;
  return text.slice(0, n);
};

export const Caret: React.FC<{ f: number; h: number; color?: string; solid?: boolean }> = ({ f, h, color = P.ink, solid = false }) => (
  <span style={{ display: "inline-block", width: Math.max(3, h * 0.07), height: h, background: color, marginLeft: 4, verticalAlign: "middle", opacity: solid || Math.floor(f / 16) % 2 === 0 ? 1 : 0 }} />
);

const split = (line: string) =>
  line
    .split(/(\*[^*]+\*)/u)
    .filter(Boolean)
    .flatMap((part) => part.replace(/\*/gu, "").split(" ").filter(Boolean).map((w) => ({ w, accent: part.startsWith("*") })));

export const Statement: React.FC<{
  f: number;
  lines: string[];
  at: number;
  x?: number;
  y?: number;
  size?: number;
  color?: string;
  accentColor?: string;
  outAt?: number;
  align?: "left" | "center";
  width?: number;
  stagger?: number;
  weight?: number;
}> = ({ f, lines, at, x = 70, y = 300, size = 128, color = P.ink, accentColor = P.accent, outAt, align = "left", width = 940, stagger = 3, weight = 680 }) => {
  let index = 0;
  const out = outAt === undefined ? 0 : tween(f, outAt, outAt + 10, EASE.in);
  if (f < at - 1 || out >= 1) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width, textAlign: align, opacity: 1 - out, transform: `translateY(${-out * 40}px)` }}>
      {lines.map((line, li) => (
        <div key={li} style={{ overflow: "hidden", lineHeight: 1.0, paddingBottom: size * 0.12, marginBottom: -size * 0.06 }}>
          {split(line).map(({ w, accent }) => {
            const p = settle(f, at + index++ * stagger);
            return (
              <span
                key={`${w}-${index}`}
                style={{
                  display: "inline-block",
                  marginRight: "0.24em",
                  transform: `translateY(${(1 - p) * 105}%)`,
                  fontFamily: accent ? FONT.serif : FONT.display,
                  fontStyle: accent ? "italic" : "normal",
                  fontWeight: accent ? 400 : weight,
                  fontSize: accent ? size * 1.08 : size,
                  letterSpacing: accent ? "-0.01em" : "-0.045em",
                  color: accent ? accentColor : color,
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export type Word = { text: string; start: number; end: number };

export const chunkWords = (words: Word[], max = 4) => {
  const chunks: { words: Word[]; i0: number }[] = [];
  let cur: Word[] = [];
  let i0 = 0;
  words.forEach((w, i) => {
    if (!cur.length) i0 = i;
    cur.push(w);
    const brk = /[.,?!:;]$/.test(w.text) || cur.length >= max || (words[i + 1] && words[i + 1]!.start - w.end > 0.35);
    if (brk) {
      chunks.push({ words: cur, i0 });
      cur = [];
    }
  });
  if (cur.length) chunks.push({ words: cur, i0 });
  return chunks;
};

export const Captions: React.FC<{
  f: number;
  words: Word[];
  voAt?: number;
  y?: number;
  size?: number;
  color?: string;
  dim?: string;
  panel?: string;
  max?: number;
  hideFrom?: number;
  hideUntil?: number;
}> = ({ f, words, voAt = 0, y = 1250, size = 50, color = P.ink, dim = "rgba(23,23,27,0.32)", panel, max = 4, hideFrom = Infinity, hideUntil = -1 }) => {
  if (f >= hideFrom && f < hideUntil) return null;
  const t = f / 30 - voAt;
  const chunks = chunkWords(words, max);
  const cur = chunks.find((c, k) => t >= c.words[0]!.start - 0.08 && (k === chunks.length - 1 ? t <= c.words[c.words.length - 1]!.end + 0.6 : t < chunks[k + 1]!.words[0]!.start - 0.08));
  if (!cur) return null;
  const startF = Math.round((cur.words[0]!.start - 0.08 + voAt) * 30);
  const p = tween(f, startF, startF + 5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: size, letterSpacing: "-0.01em", lineHeight: 1.2, padding: panel ? "14px 26px" : 0, borderRadius: 18, background: panel, maxWidth: 900, textAlign: "center" }}>
        {cur.words.map((w, k) => (
          <span key={k} style={{ color: t >= w.start - 0.03 ? color : dim }}>
            {w.text}
            {k < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

export type CursorKey = { at: number; x: number; y: number; click?: boolean };

export const Cursor: React.FC<{ f: number; path: CursorKey[]; scale?: number; color?: string; hideBefore?: number }> = ({ f, path, scale = 1.6, color = "#111", hideBefore = -1 }) => {
  if (f < hideBefore || !path.length) return null;
  const x = keys(f, path.map((k) => [k.at, k.x] as [number, number]));
  const y = keys(f, path.map((k) => [k.at, k.y] as [number, number]));
  const vx = x - keys(f - 1, path.map((k) => [k.at, k.x] as [number, number]));
  const press = path.filter((k) => k.click).reduce((m, k) => Math.max(m, f >= k.at && f < k.at + 5 ? 1 - Math.abs(f - k.at - 2) / 3 : 0), 0);
  const appear = tween(f, path[0]!.at - 8, path[0]!.at);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${Math.max(-8, Math.min(8, vx * 0.35))}deg) scale(${scale * (1 - press * 0.12)})`, transformOrigin: "0 0", opacity: appear, filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.28))", zIndex: 900 }}>
      <svg width="24" height="34" viewBox="0 0 24 34">
        <path d="M2 2 L2 27 L8.2 21.4 L12.4 31 L16.6 29.2 L12.5 19.8 L21 19.8 Z" fill={color} stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

export const Wordmark: React.FC<{ f: number; at: number; x?: number; y?: number; width?: number; variant?: "color" | "white" }> = ({ f, at, x = 70, y = 150, width = 210, variant = "color" }) => {
  const p = tween(f, at, at + 14);
  return <Img src={staticFile(`logos/mailinfra-logo-${variant}.svg`)} style={{ position: "absolute", left: x, top: y, width, opacity: p, transform: `translateY(${(1 - p) * 8}px)` }} />;
};

export const Shadow = (depth = 1, light: [number, number] = [0.35, 1]) =>
  `${light[0] * 10 * depth}px ${light[1] * 14 * depth}px ${28 * depth}px rgba(20,18,30,${0.1 + 0.05 * depth}), ${light[0] * 2}px ${light[1] * 2}px ${4 * depth}px rgba(20,18,30,0.08)`;
