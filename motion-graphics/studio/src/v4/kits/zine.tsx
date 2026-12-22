import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, continueRender, delayRender, random, staticFile } from "remotion";
import { SANS, SERIF } from "../../lib/brand";
import { Logo } from "../../lib/logo";
import { clamp, inOut } from "../craft";

const zineFonts = delayRender("zine fonts");
Promise.all([
  loadFont({ family: "ZineSerif", url: staticFile("fonts/news-PlayfairDisplay.ttf"), weight: "900" }),
  loadFont({ family: "ZineMono", url: staticFile("fonts/10-JetBrainsMono-ExtraBold.ttf"), weight: "800" }),
]).then(() => continueRender(zineFonts));

export const DISPLAY = "ZineSerif";
export const MONO = "ZineMono";

export const Z = {
  cream: "#F3EBDA",
  news: "#E4DED0",
  kraft: "#C9A577",
  black: "#1E1D22",
  tomato: "#E0483A",
  pink: "#F08AA4",
  peach: "#F6BE9A",
  yellow: "#F5CF3D",
  sky: "#A9C8EC",
  blue: "#2C63C7",
  mint: "#9FD9B6",
  green: "#2E9B63",
  orange: "#F08A2E",
  ink: "#17161B",
  white: "#FBF8F0",
  riso: "#F0507A",
  risoBlue: "#2D5BD3",
  mat: "#2F5446",
};

export type Edges = [boolean, boolean, boolean, boolean];
export type Pt = [number, number];

export const onTwos = (f: number) => Math.floor(f / 2) * 2;

export const rnd = (seed: number | string, k = 0) => random(`${seed}-${k}`);

export const jitter = (f: number, seed: number, amount = 1) => {
  const h = Math.floor(f / 2);
  return {
    dx: (rnd(seed * 7.3 + h, 1) - 0.5) * 3 * amount,
    dy: (rnd(seed * 7.3 + h, 2) - 0.5) * 3 * amount,
    r: (rnd(seed * 7.3 + h, 3) - 0.5) * 1 * amount,
  };
};

const svgUrl = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

const grainSvg = (seed: number, freq: number, alpha: number, tint: string) =>
  svgUrl(
    `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='420'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='3' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${tint}  0 0 0 0 ${tint}  0 0 0 0 ${tint}  ${alpha} 0 0 0 ${-alpha * 0.32}'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>`,
  );

const FINE = [3, 17, 29, 41].map((s) => grainSvg(s, 0.85, 0.7, "0.25"));
const COARSE = [5, 23, 37, 53].map((s) => grainSvg(s, 0.42, 0.95, "0.2"));
const FIBRE = [7, 19].map((s) =>
  svgUrl(
    `<svg xmlns='http://www.w3.org/2000/svg' width='900' height='900'><filter id='f'><feTurbulence type='turbulence' baseFrequency='0.012 0.05' numOctaves='2' seed='${s}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 0.98  0 0 0 0 0.92  2.2 0 0 0 -1.25'/></filter><rect width='100%' height='100%' filter='url(#f)'/></svg>`,
  ),
);
const SPECK = [11, 31, 47].map((s) =>
  svgUrl(
    `<svg xmlns='http://www.w3.org/2000/svg' width='540' height='540'><filter id='s'><feTurbulence type='fractalNoise' baseFrequency='0.09' numOctaves='2' seed='${s}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.08  0 0 0 0 0.07  0 0 0 0 0.06  4 0 0 0 -2.95'/></filter><rect width='100%' height='100%' filter='url(#s)'/></svg>`,
  ),
);

export type PaperKind = "fine" | "coarse" | "card";

export const paper = (f: number, seed: number, color: string, kind: PaperKind = "fine") => {
  const k = Math.floor(f / 2) + Math.floor(seed * 13);
  const set = kind === "coarse" ? COARSE : FINE;
  const g = set[k % set.length] ?? FINE[0];
  const fib = FIBRE[Math.floor(seed * 7) % FIBRE.length] ?? FIBRE[0];
  if (kind === "card") return `${g}, ${color}`;
  return `${g}, ${fib} 0 0 / 900px 900px, ${color}`;
};

export const tornClip = (w: number, h: number, seed: number, rough = 6, edges: Edges = [true, true, true, true], stepPx = 12) => {
  const pts: Pt[] = [];
  const jag = (i: number, on: boolean) => (on ? rough * (0.2 + 0.8 * rnd(seed + i * 0.731, i)) : 0);
  const n = (len: number) => Math.max(2, Math.round(len / stepPx));
  const nt = n(w);
  const nr = n(h);
  for (let i = 0; i < nt; i++) pts.push([(w * i) / nt, jag(i, edges[0])]);
  for (let i = 0; i < nr; i++) pts.push([w - jag(i + 400, edges[1]), (h * i) / nr]);
  for (let i = 0; i < nt; i++) pts.push([w - (w * i) / nt, h - jag(i + 800, edges[2])]);
  for (let i = 0; i < nr; i++) pts.push([jag(i + 1200, edges[3]), h - (h * i) / nr]);
  return `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;
};

export const shadows = (lift: number, depth = 1) => {
  const tight = `drop-shadow(${1.5 * depth}px ${2 * depth}px ${1 * depth}px rgba(30,20,10,0.5))`;
  const soft = `drop-shadow(${(5 + lift * 22) * depth}px ${(9 + lift * 34) * depth}px ${(9 + lift * 18) * depth}px rgba(30,20,10,${(0.28 - lift * 0.06).toFixed(2)}))`;
  return `${tight} ${soft}`;
};

const SLAP = [
  { s: 1.1, r: 5, lift: 1, a: 1 },
  { s: 1.03, r: -1.5, lift: 0.45, a: 1 },
  { s: 0.99, r: 0.6, lift: 0.12, a: 1 },
  { s: 1, r: 0, lift: 0, a: 1 },
];

export const arrive = (f: number, at: number | undefined, dir = 1) => {
  if (at === undefined) return SLAP[3]!;
  const l = onTwos(f) - onTwos(at);
  if (l < 0) return null;
  const k = SLAP[Math.min(3, Math.floor(l / 2))]!;
  return { ...k, r: k.r * dir };
};

export const peel = (f: number, at: number | undefined, dur = 10) => {
  if (at === undefined || f < at) return 0;
  return clamp((onTwos(f) - at) / dur);
};

export type PieceProps = {
  f: number;
  at?: number;
  out?: number;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  rot?: number;
  seed: number;
  rough?: number;
  edges?: Edges;
  core?: boolean;
  kind?: PaperKind;
  lift?: number;
  dir?: number;
  boil?: number;
  depth?: number;
  scale?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
};

export const Piece: React.FC<PieceProps> = (p) => {
  const pose = arrive(p.f, p.at, p.dir ?? (rnd(p.seed, 9) > 0.5 ? 1 : -1));
  if (!pose) return null;
  const gone = peel(p.f, p.out);
  if (gone >= 1) return null;
  const b = jitter(p.f, p.seed, p.boil ?? 1);
  const rough = p.rough ?? 7;
  const edges = p.edges ?? [true, true, true, true];
  const lift = Math.max(pose.lift, p.lift ?? 0, gone);
  const flyY = -gone * gone * 900;
  const flyR = gone * 24 * (p.dir ?? 1);
  return (
    <div
      style={{
        position: "absolute",
        left: p.x - p.w / 2,
        top: p.y - p.h / 2,
        width: p.w,
        height: p.h,
        transform: `translate(${b.dx}px, ${b.dy + flyY}px) rotate(${(p.rot ?? 0) + pose.r + b.r + flyR}deg) scale(${pose.s * (p.scale ?? 1) * (1 + gone * 0.08)})`,
        filter: shadows(lift, p.depth ?? 1),
        opacity: 1 - gone * gone,
      }}
    >
      {p.core !== false ? <div style={{ position: "absolute", inset: 0, background: paper(p.f, p.seed + 0.3, Z.white, "card"), clipPath: tornClip(p.w, p.h, p.seed + 0.5, rough * 0.45, edges) }} /> : null}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: paper(p.f, p.seed, p.color, p.kind ?? "fine"),
          clipPath: tornClip(p.w, p.h, p.seed, p.core === false ? rough : rough * 1.6 + 3, edges),
          overflow: "hidden",
          ...p.style,
        }}
      >
        {p.children}
      </div>
    </div>
  );
};

export const Tape: React.FC<{ f: number; at?: number; x: number; y: number; w?: number; rot?: number; seed: number; color?: string }> = ({ f, at, x, y, w = 200, rot = 0, seed, color = "rgba(246,238,206,0.78)" }) => {
  const pose = arrive(f, at, -1);
  if (!pose) return null;
  const b = jitter(f, seed, 0.8);
  const h = 58;
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        transform: `translate(${b.dx}px, ${b.dy}px) rotate(${rot + pose.r + b.r}deg) scale(${pose.s})`,
        background: `${FINE[(Math.floor(f / 2) + seed) % 4]}, linear-gradient(180deg, rgba(255,255,255,0.35), rgba(0,0,0,0.04)), ${color}`,
        clipPath: tornClip(w, h, seed, 8, [false, true, false, true], 6),
        filter: "drop-shadow(0 2px 2px rgba(30,20,10,0.18))",
        zIndex: 6,
      }}
    />
  );
};

export const Sticker: React.FC<{ f: number; at?: number; x: number; y: number; size: number; color: string; rot?: number; seed: number; shape?: "round" | "star" | "burst"; children?: React.ReactNode }> = ({ f, at, x, y, size, color, rot = 0, seed, shape = "round", children }) => {
  const pose = arrive(f, at, 1);
  if (!pose) return null;
  const b = jitter(f, seed, 0.8);
  const n = shape === "star" ? 5 : 14;
  const inner = shape === "star" ? 0.5 : 0.84;
  const pts = Array.from({ length: n * 2 }, (_, i) => {
    const a = (Math.PI * i) / n - Math.PI / 2;
    const r = i % 2 === 0 ? 50 : 50 * inner;
    return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
  const Shape = ({ fill, grow }: { fill: string; grow: number }) =>
    shape === "round" ? <circle cx={50} cy={50} r={46 + grow} fill={fill} /> : <polygon points={pts} fill={fill} transform={`translate(50 50) scale(${(46 + grow) / 50}) translate(-50 -50)`} strokeLinejoin="round" stroke={fill} strokeWidth={grow > 0 ? 6 : 0} />;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `translate(${b.dx}px, ${b.dy}px) rotate(${rot + pose.r * 2 + b.r}deg) scale(${pose.s})`, filter: shadows(pose.lift, 0.8), zIndex: 7 }}>
      <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <Shape fill={Z.white} grow={4} />
        <Shape fill={color} grow={0} />
        <ellipse cx={36} cy={30} rx={18} ry={9} fill="rgba(255,255,255,0.35)" transform="rotate(-30 36 30)" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
    </div>
  );
};

export const misreg = (f: number, at: number, seed: number, amount = 1) => {
  const settle = Math.exp(-Math.max(0, onTwos(f) - at) / 8);
  const h = Math.floor(f / 2);
  const base = 1 + 6 * settle;
  return {
    dx: (base + (rnd(seed + h * 0.1, 4) - 0.5) * 1.4) * amount,
    dy: (base * 0.6 + (rnd(seed + h * 0.1, 5) - 0.5) * 1.4) * amount,
  };
};

const LIGHT = new Set<string>([Z.white, Z.cream, Z.yellow]);

export const Ink: React.FC<{ f: number; at: number; seed: number; color?: string; second?: string; amount?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ f, at, seed, color = Z.ink, second = Z.riso, amount = 1, style, children }) => {
  const m = misreg(f, at, seed, amount);
  const light = LIGHT.has(color);
  return (
    <span style={{ position: "relative", display: "inline-block", ...style }}>
      <span style={{ position: "absolute", left: m.dx, top: m.dy, color: second, mixBlendMode: light ? "normal" : "multiply", opacity: 0.85, whiteSpace: "pre" }}>{children}</span>
      <span style={{ position: "relative", color, mixBlendMode: light ? "normal" : "multiply", whiteSpace: "pre" }}>{children}</span>
    </span>
  );
};

type Face = { family: string; weight: number; italic?: boolean; upper?: boolean; wide: number };

const FACES: Face[] = [
  { family: SANS, weight: 900, upper: true, wide: 0.78 },
  { family: DISPLAY, weight: 900, upper: true, wide: 0.8 },
  { family: SERIF, weight: 700, italic: true, upper: true, wide: 0.72 },
  { family: SANS, weight: 800, wide: 0.66 },
  { family: MONO, weight: 800, upper: true, wide: 0.66 },
  { family: DISPLAY, weight: 900, wide: 0.62 },
];

const charWidth = (ch: string) => {
  const c = ch.toUpperCase();
  if ("MW".includes(c)) return 1.12;
  if ("I.,!:'".includes(c)) return 0.48;
  if ("J1?".includes(c)) return 0.66;
  return 0.86;
};

const DARK = new Set<string>([Z.ink, Z.black, Z.blue, Z.tomato, Z.green, Z.risoBlue]);

export const Ransom: React.FC<{ f: number; at: number; text: string; x: number; y: number; size: number; seed: number; palette: string[]; maxWidth?: number; stagger?: number; lean?: number }> = ({ f, at, text, x, y, size, seed, palette, maxWidth = 920, stagger = 2, lean = 1 }) => {
  const chars = [...text];
  const raw = chars.reduce((a, ch) => a + (ch === " " ? 0.34 : charWidth(ch) + 0.08), 0);
  const fit = Math.min(1, maxWidth / (raw * size));
  const fs = size * fit;
  let k = 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
      {chars.map((ch, i) => {
        if (ch === " ") return <div key={i} style={{ width: fs * 0.34, flexShrink: 0 }} />;
        const n = k++;
        const s = seed + i * 3.17;
        const face = FACES[Math.floor(rnd(s, 1) * FACES.length)] ?? FACES[0]!;
        const bg = palette[Math.floor(rnd(s, 2) * palette.length)] ?? Z.white;
        const size2 = fs * (0.92 + rnd(s, 3) * 0.18);
        const w = fs * (charWidth(ch) + 0.08);
        const h = size2 * 1.18;
        const pose = arrive(f, at + n * stagger, rnd(s, 4) > 0.5 ? 1 : -1);
        if (!pose) return <div key={i} style={{ width: w, flexShrink: 0 }} />;
        const b = jitter(f, s, 0.9);
        const ink = DARK.has(bg) ? Z.white : Z.ink;
        const glyph = face.upper ? ch.toUpperCase() : ch;
        return (
          <div
            key={i}
            style={{
              width: w,
              height: h,
              position: "relative",
              flexShrink: 0,
              transform: `translate(${b.dx}px, ${b.dy + (rnd(s, 5) - 0.5) * fs * 0.12}px) rotate(${(rnd(s, 6) - 0.5) * 12 * lean + pose.r + b.r}deg) scale(${pose.s})`,
              filter: shadows(pose.lift, 0.55),
            }}
          >
            <div style={{ position: "absolute", inset: -2, background: paper(f, s + 0.2, Z.white, "card"), clipPath: tornClip(w + 4, h + 4, s + 0.4, 3, [true, true, true, true], 8) }} />
            <div style={{ position: "absolute", inset: 0, background: paper(f, s, bg, "card"), clipPath: tornClip(w, h, s, 6, [true, true, true, true], 8), display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
              <Ink f={f} at={at + n * stagger} seed={s} color={ink} second={ink === Z.white ? Z.yellow : Z.riso} amount={0.8}>
                <span style={{ fontFamily: face.family, fontWeight: face.weight, fontStyle: face.italic ? "italic" : "normal", fontSize: size2, lineHeight: 1, display: "inline-block", marginTop: face.italic ? 0 : size2 * 0.06 }}>{glyph}</span>
              </Ink>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Strip: React.FC<{ f: number; at: number; x: number; y: number; seed: number; text: string; accent?: string; accentColor?: string; size?: number; w: number; color?: string; rot?: number }> = ({ f, at, x, y, seed, text, accent, accentColor = Z.tomato, size = 70, w, color = Z.white, rot = -1.5 }) => (
  <Piece f={f} at={at} x={x} y={y} w={w} h={size * 1.9} color={color} rot={rot} seed={seed} rough={7} edges={[true, false, true, false]} kind="card">
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: size * 0.28, whiteSpace: "nowrap" }}>
      <Ink f={f} at={at} seed={seed}>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: size }}>{text}</span>
      </Ink>
      {accent ? (
        <Ink f={f} at={at} seed={seed + 1} color={accentColor} second={Z.risoBlue}>
          <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: size * 1.12 }}>{accent}</span>
        </Ink>
      ) : null}
    </div>
  </Piece>
);

export const Sunburst: React.FC<{ f: number; at?: number; x: number; y: number; size: number; colors: [string, string]; rays?: number; seed: number; spin?: number }> = ({ f, at, x, y, size, colors, rays = 18, seed, spin = 0 }) => {
  const turn = spin * Math.floor(f / 4);
  const r = 75;
  return (
    <Piece f={f} at={at} x={x} y={y} w={size} h={size} color={colors[0]} seed={seed} rough={14} kind="coarse" boil={0.5}>
      <svg viewBox="0 0 100 100" width={size} height={size} style={{ position: "absolute", inset: 0 }}>
        <g transform={`rotate(${turn} 50 50)`}>
          {Array.from({ length: rays }, (_, i) => {
            const a0 = (i * 2 * Math.PI) / rays;
            const a1 = ((i + 0.5) * 2 * Math.PI) / rays;
            return <path key={i} d={`M 50 50 L ${50 + r * Math.cos(a0)} ${50 + r * Math.sin(a0)} L ${50 + r * Math.cos(a1)} ${50 + r * Math.sin(a1)} Z`} fill={colors[1]} />;
          })}
        </g>
      </svg>
    </Piece>
  );
};

export const Halftone: React.FC<{ w: number; h: number; cell?: number; color?: string; density: (u: number, v: number) => number }> = ({ w, h, cell = 11, color = Z.ink, density }) => {
  const dots: React.ReactNode[] = [];
  for (let j = 0; j * cell < h + cell; j++) {
    const off = (j % 2) * cell * 0.5;
    for (let i = 0; i * cell < w + cell; i++) {
      const cx = i * cell + off;
      const cy = j * cell;
      const d = clamp(density(cx / w, cy / h));
      if (d < 0.04) continue;
      dots.push(<circle key={`${i}-${j}`} cx={cx} cy={cy} r={cell * 0.56 * Math.sqrt(d)} />);
    }
  }
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <g fill={color}>{dots}</g>
    </svg>
  );
};

export const Envelope: React.FC<{ f: number; at?: number; x: number; y: number; w?: number; rot?: number; seed: number; color?: string; ink?: string; out?: number; lift?: number }> = ({ f, at, x, y, w = 260, rot = 0, seed, color = Z.white, ink = Z.ink, out, lift }) => {
  const h = w * 0.66;
  return (
    <Piece f={f} at={at} out={out} x={x} y={y} w={w} h={h} rot={rot} seed={seed} color={color} rough={4} kind="card" lift={lift} depth={0.8}>
      <Halftone w={w} h={h} cell={Math.max(8, w / 24)} color={ink} density={(u, v) => 0.06 + v * 0.38 + Math.max(0, u - 0.6) * 0.5} />
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <path d={`M ${w * 0.05} ${h * 0.08} L ${w * 0.5} ${h * 0.58} L ${w * 0.95} ${h * 0.08}`} fill="none" stroke={ink} strokeWidth={Math.max(6, w * 0.035)} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </Piece>
  );
};

export const Marker: React.FC<{ f: number; at: number; d: string; len?: number; dur?: number; color?: string; width?: number }> = ({ f, at, d, len = 1400, dur = 6, color = Z.tomato, width = 26 }) => {
  if (f < at) return null;
  const p = clamp((onTwos(f) - at + 2) / dur);
  return (
    <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", zIndex: 8, filter: "drop-shadow(1px 2px 0 rgba(30,20,10,0.25))" }}>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} opacity={0.92} style={{ mixBlendMode: "multiply" }} />
    </svg>
  );
};

const FLAMES = [
  "M0 100 C10 70 0 55 18 35 C20 55 30 58 32 40 C36 22 30 12 44 0 C46 22 60 30 58 50 C66 40 64 30 72 22 C78 45 90 60 100 100 Z",
  "M0 100 C6 72 4 50 20 30 C24 52 34 52 36 34 C40 18 36 8 48 2 C52 26 62 28 62 48 C68 38 70 28 78 18 C82 46 94 62 100 100 Z",
  "M0 100 C12 68 2 58 16 38 C22 56 28 60 34 42 C34 24 32 10 42 4 C48 24 56 32 60 52 C64 42 62 32 74 20 C76 44 88 58 100 100 Z",
];

export const Flames: React.FC<{ f: number; at: number; x: number; y: number; w: number; h: number; seed: number }> = ({ f, at, x, y, w, h, seed }) => {
  if (f < at) return null;
  const grow = clamp((onTwos(f) - at) / 10);
  const k = Math.floor(f / 2) + seed;
  const layers = [
    { c: Z.tomato, s: 1, dx: 0 },
    { c: Z.orange, s: 0.74, dx: 0.06 },
    { c: Z.yellow, s: 0.46, dx: -0.04 },
  ];
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h, transformOrigin: "50% 100%", transform: `scaleY(${0.25 + 0.75 * grow})`, filter: shadows(0.3, 1) }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {layers.map((l, i) => (
          <path key={i} d={FLAMES[(k + i) % FLAMES.length]} fill={l.c} stroke={Z.white} strokeWidth={1.2} vectorEffect="non-scaling-stroke" transform={`translate(${50 + l.dx * 100} 100) scale(${l.s}) translate(-50 -100)`} />
        ))}
      </svg>
    </div>
  );
};

export const PrintBars: React.FC<{ w: number; h: number; seed: number; cols?: number; color?: string; top?: number }> = ({ w, h, seed, cols = 3, color = "rgba(23,22,27,0.22)", top = 0 }) => {
  const gap = 28;
  const cw = (w - gap * (cols + 1)) / cols;
  const lines: React.ReactNode[] = [];
  for (let c = 0; c < cols; c++) {
    for (let y = top; y < h - 30; y += 26) {
      const len = rnd(seed + c * 31 + y, 1) > 0.88 ? 0.4 + rnd(seed + y, 2) * 0.4 : 0.92 + rnd(seed + y + c, 3) * 0.08;
      lines.push(<div key={`${c}-${y}`} style={{ position: "absolute", left: gap + c * (cw + gap), top: y, width: cw * len, height: 11, background: color, borderRadius: 2 }} />);
    }
  }
  return <>{lines}</>;
};

export const Grid: React.FC<{ color?: string; size?: number }> = ({ color = "rgba(46,155,99,0.28)", size = 54 }) => (
  <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(${color} 2px, transparent 2px), linear-gradient(90deg, ${color} 2px, transparent 2px)`, backgroundSize: `${size}px ${size}px` }} />
);

export const Dots: React.FC<{ color?: string; size?: number }> = ({ color = "rgba(23,22,27,0.16)", size = 22 }) => (
  <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(${color} 32%, transparent 34%)`, backgroundSize: `${size}px ${size}px` }} />
);

export type Sheet = { y0: number; y1: number; color: string; seed: number; kind?: PaperKind; rot?: number; pattern?: React.ReactNode };

export const Spread: React.FC<{ f: number; sheets: Sheet[]; width?: number }> = ({ f, sheets, width = 1220 }) => (
  <>
    {sheets.map((s, i) => (
      <Piece key={i} f={f} x={540} y={(s.y0 + s.y1) / 2} w={width} h={s.y1 - s.y0} color={s.color} seed={s.seed} rot={s.rot ?? 0} rough={26} edges={[i > 0, false, i < sheets.length - 1, false]} kind={s.kind ?? "fine"} boil={0.35} depth={1.4}>
        {s.pattern}
      </Piece>
    ))}
  </>
);

export const DeskMat: React.FC = () => (
  <div style={{ position: "absolute", left: -3000, top: -3000, width: 7080, height: 20000, background: `${COARSE[0]}, ${Z.mat}` }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.13) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.13) 2px, transparent 2px)", backgroundSize: "90px 90px" }} />
  </div>
);

export type Stop = { at: number; y: number; x?: number; s?: number; r?: number };

export const zineCam = (f: number, stops: Stop[], len = 16) => {
  const sf = onTwos(f);
  let cur = stops[0] ?? { at: 0, y: 960 };
  let prev = cur;
  for (const s of stops) {
    if (sf >= s.at) {
      prev = cur;
      cur = s;
    }
  }
  const p = inOut(clamp((sf - cur.at) / len));
  const mix = (a: number, b: number) => a + (b - a) * p;
  const x = mix(prev.x ?? 540, cur.x ?? 540);
  const y = mix(prev.y, cur.y);
  const s = mix(prev.s ?? 1, cur.s ?? 1);
  const r = mix(prev.r ?? 0, cur.r ?? 0);
  const j = jitter(f, 991, 0.35);
  return { x, y, s, r, transform: `translate(${540 + j.dx}px, ${960 + j.dy}px) rotate(${r}deg) scale(${s}) translate(${-x}px, ${-y}px)` };
};

export const inView = (cam: { y: number; s: number }, y0: number, y1: number) => {
  const half = 960 / cam.s + 200;
  return y1 > cam.y - half && y0 < cam.y + half;
};

export const Photocopy: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ backgroundImage: SPECK[Math.floor(f / 2) % SPECK.length], opacity: 0.55 }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 62% at 50% 46%, rgba(0,0,0,0) 60%, rgba(40,24,8,0.28) 100%)" }} />
  </AbsoluteFill>
);

export const LogoSticker: React.FC<{ f: number; at?: number; x: number; y: number; w?: number; rot?: number; seed: number }> = ({ f, at, x, y, w = 620, rot = -3, seed }) => (
  <Piece f={f} at={at} x={x} y={y} w={w} h={w * 0.32} color={Z.white} rot={rot} seed={seed} rough={3} kind="card" core={false} style={{ borderRadius: 26 }}>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Logo variant="color" width={w * 0.78} />
    </div>
  </Piece>
);
