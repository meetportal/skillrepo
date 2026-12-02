import type { CSSProperties, ReactNode } from "react";
import { C, SANS, SERIF } from "../../lib/brand";

export const KRAFT = "#CDB089";
export const KRAFT_DARK = "#B8976B";
export const WHITE = "#FBF8F1";
export const PINK = C.danger;
export const SHADOW = "rgba(52,34,14,";

export const rnd = (a: number, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const svgUrl = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

export const NOISE = svgUrl(
  "<svg xmlns='http://www.w3.org/2000/svg' width='360' height='360'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.32  0 0 0 0 0.24  0 0 0 0 0.14  0.55 0 0 0 -0.16'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
);

export const FIBRE = svgUrl(
  "<svg xmlns='http://www.w3.org/2000/svg' width='1080' height='1920'><filter id='m' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='0.0035' numOctaves='4' seed='4'/><feColorMatrix values='0 0 0 0 0.3  0 0 0 0 0.22  0 0 0 0 0.12  0.42 0 0 0 -0.17'/></filter><filter id='f' x='0' y='0' width='100%' height='100%'><feTurbulence type='turbulence' baseFrequency='0.022 0.034' numOctaves='2' seed='9'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 0.98  0 0 0 0 0.93  2.6 0 0 0 -1.4'/></filter><rect width='1080' height='1920' filter='url(#m)'/><rect width='1080' height='1920' filter='url(#f)' opacity='0.28'/></svg>",
);

export const SPECK = svgUrl(
  "<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'><filter id='s'><feTurbulence type='fractalNoise' baseFrequency='0.06' numOctaves='2' seed='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.2  0 0 0 0 0.13  0 0 0 0 0.06  3.2 0 0 0 -2.15'/></filter><rect width='100%' height='100%' filter='url(#s)'/></svg>",
);

export const paperFill = (color: string, fibre = true) => `${fibre ? `${FIBRE} 0 0 / 1080px 1920px no-repeat, ` : ""}${NOISE}, ${color}`;

type Edges = [boolean, boolean, boolean, boolean];

export const torn = (w: number, h: number, seed: number, rough = 5, edges: Edges = [true, true, true, true], step = 11) => {
  const pts: [number, number][] = [];
  const jag = (i: number, on: boolean) => (on ? rough * (0.25 + 0.75 * rnd(seed + i * 0.731, i * 1.37)) : 0);
  const n = (len: number) => Math.max(2, Math.round(len / step));
  const nt = n(w);
  const nr = n(h);
  for (let i = 0; i < nt; i++) pts.push([(w * i) / nt, jag(i, edges[0])]);
  for (let i = 0; i < nr; i++) pts.push([w - jag(i + 100, edges[1]), (h * i) / nr]);
  for (let i = 0; i < nt; i++) pts.push([w - (w * i) / nt, h - jag(i + 200, edges[2])]);
  for (let i = 0; i < nr; i++) pts.push([jag(i + 300, edges[3]), h - (h * i) / nr]);
  return `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;
};

export type Pose = { s: number; r: number; lift: number };

const SLAP: Pose[] = [
  { s: 1.3, r: 8, lift: 1 },
  { s: 0.95, r: -1.6, lift: 0.12 },
  { s: 1.02, r: 0.5, lift: 0.04 },
  { s: 1, r: 0, lift: 0 },
];

export const slap = (f: number, at: number, dir = 1): Pose | null => {
  const l = f - at;
  if (l < 0) return null;
  const k = SLAP[Math.min(3, Math.floor(l / 2))] ?? { s: 1, r: 0, lift: 0 };
  return { s: k.s, r: k.r * dir, lift: k.lift };
};

export const boil = (f: number, seed: number, amount = 1) => {
  const h = Math.floor(f / 2);
  return {
    dx: (rnd(h * 0.37 + seed, 1) - 0.5) * 1.2 * amount,
    dy: (rnd(h * 0.37 + seed, 2) - 0.5) * 1.2 * amount,
    r: (rnd(h * 0.37 + seed, 3) - 0.5) * 0.35 * amount,
  };
};

export const shadowOf = (lift: number, depth = 1) =>
  `drop-shadow(${(3 + lift * 16) * depth}px ${(6 + lift * 26) * depth}px ${(3 + lift * 12) * depth}px ${SHADOW}${(0.34 - lift * 0.1).toFixed(2)}))`;

export type ScrapProps = {
  f: number;
  at?: number;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  rot?: number;
  seed: number;
  rough?: number;
  edges?: Edges;
  rim?: boolean;
  fibre?: boolean;
  depth?: number;
  dir?: number;
  scale?: number;
  lift?: number;
  opacity?: number;
  boilAmount?: number;
  style?: CSSProperties;
  children?: ReactNode;
};

export const Scrap = (p: ScrapProps) => {
  const pose = p.at === undefined ? { s: 1, r: 0, lift: 0 } : slap(p.f, p.at, p.dir ?? 1);
  if (!pose) return null;
  const b = boil(p.f, p.seed, p.boilAmount ?? 1);
  const rough = p.rough ?? 6;
  const edges = p.edges ?? [true, true, true, true];
  const lift = Math.max(pose.lift, p.lift ?? 0);
  return (
    <div
      style={{
        position: "absolute",
        left: p.x - p.w / 2,
        top: p.y - p.h / 2,
        width: p.w,
        height: p.h,
        transform: `translate(${b.dx}px, ${b.dy}px) rotate(${(p.rot ?? 0) + pose.r + b.r}deg) scale(${pose.s * (p.scale ?? 1)})`,
        filter: shadowOf(lift, p.depth ?? 1),
        opacity: p.opacity ?? 1,
      }}
    >
      {p.rim !== false && <div style={{ position: "absolute", inset: 0, background: paperFill(WHITE, false), clipPath: torn(p.w, p.h, p.seed + 0.5, rough * 0.5, edges) }} />}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: paperFill(p.color, p.fibre ?? true),
          clipPath: torn(p.w, p.h, p.seed, p.rim === false ? rough : rough * 1.7 + 2, edges),
          overflow: "hidden",
          ...p.style,
        }}
      >
        {p.children}
      </div>
    </div>
  );
};

export const Tape = ({ f, at, x, y, w = 190, rot = 0, seed, opacity = 1 }: { f: number; at?: number; x: number; y: number; w?: number; rot?: number; seed: number; opacity?: number }) => {
  const pose = at === undefined ? { s: 1, r: 0, lift: 0 } : slap(f, at, -1);
  if (!pose) return null;
  const h = 54;
  const b = boil(f, seed, 0.8);
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        transform: `translate(${b.dx}px, ${b.dy}px) rotate(${rot + pose.r + b.r}deg) scale(${pose.s})`,
        background: `${NOISE}, linear-gradient(180deg, rgba(255,252,236,0.82), rgba(236,226,196,0.74))`,
        clipPath: torn(w, h, seed, 7, [false, true, false, true], 6),
        opacity,
        filter: `drop-shadow(0 2px 2px ${SHADOW}0.16))`,
      }}
    />
  );
};

type Face = { family: string; weight: number; italic?: boolean; upper?: boolean };

const FACES: Face[] = [
  { family: SANS, weight: 900, upper: true },
  { family: SERIF, weight: 700, italic: true },
  { family: SANS, weight: 700, upper: true },
  { family: SANS, weight: 800 },
  { family: SERIF, weight: 700, italic: true, upper: true },
];

const INKY = new Set([C.ink, C.brandBlue, PINK, "#1D2442", C.navyBottom]);

const measure = (() => {
  let ctx: CanvasRenderingContext2D | null = null;
  return (text: string, font: string) => {
    if (!ctx) ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return text.length * 40;
    ctx.font = font;
    return ctx.measureText(text).width;
  };
})();

export const Ransom = ({
  f,
  at,
  text,
  x,
  y,
  size,
  seed,
  palette,
  gap = 0.08,
  lean = 1,
  maxWidth = 940,
}: {
  f: number;
  at: number;
  text: string;
  x: number;
  y: number;
  size: number;
  seed: number;
  palette: string[];
  stagger?: number;
  gap?: number;
  lean?: number;
  maxWidth?: number;
}) => {
  let shown = 0;
  const letters = [...text].map((ch, i) => {
    if (ch === " ") return { ch, i, space: true as const, w: size * 0.22 };
    const k = shown++;
    const s = seed + i * 3.17;
    const face = FACES[Math.floor(rnd(s, 1) * FACES.length)] ?? FACES[0]!;
    const bg = palette[Math.floor(rnd(s, 2) * palette.length)] ?? WHITE;
    const fs = size * (0.9 + rnd(s, 3) * 0.22);
    const glyph = face.upper ? ch.toUpperCase() : ch;
    const font = `${face.italic ? "italic " : ""}${face.weight} ${fs}px ${face.family}`;
    const w = measure(glyph, font) + fs * 0.34;
    return { ch, i, space: false as const, k, s, face, bg, fs, glyph, font, w, h: fs * 1.22 };
  });
  const total = letters.reduce((a, l) => a + l.w, 0) + size * gap * (letters.length - 1);
  const fit = Math.min(1, maxWidth / total);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${fit})`, display: "flex", alignItems: "center", gap: size * gap, whiteSpace: "nowrap" }}>
      {letters.map((l) => {
        if (l.space) return <div key={l.i} style={{ width: l.w, flexShrink: 0 }} />;
        const ink = INKY.has(l.bg) ? WHITE : C.ink;
        const pose = slap(f, at, rnd(l.s, 4) > 0.5 ? 1 : -1);
        const b = boil(f, l.s, 0.9);
        return (
          <div
            key={l.i}
            style={{
              width: l.w,
              height: l.h,
              position: "relative",
              flexShrink: 0,
              visibility: pose ? "visible" : "hidden",
              transform: `translate(${b.dx}px, ${b.dy + (rnd(l.s, 5) - 0.5) * l.fs * 0.14}px) rotate(${(rnd(l.s, 6) - 0.5) * 13 * lean + (pose?.r ?? 0) + b.r}deg) scale(${pose?.s ?? 1})`,
              filter: shadowOf(pose?.lift ?? 0, 0.6),
            }}
          >
            <div style={{ position: "absolute", inset: 0, background: paperFill(l.bg, false), clipPath: torn(l.w, l.h, l.s, 3.5, [true, true, true, true], 7), display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ font: l.font, color: ink, lineHeight: 1, marginTop: l.face.italic ? 0 : l.fs * 0.06 }}>{l.glyph}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Strip = ({
  f,
  at,
  x,
  y,
  seed,
  rot = -1.5,
  color = WHITE,
  parts,
  size = 54,
  width,
}: {
  f: number;
  at: number;
  x: number;
  y: number;
  seed: number;
  rot?: number;
  color?: string;
  parts: { text: string; accent?: string }[];
  size?: number;
  width: number;
}) => {
  const h = size * 1.95;
  return (
    <Scrap f={f} at={at} x={x} y={y} w={width} h={h} color={color} rot={rot} seed={seed} rough={6} edges={[true, false, true, false]} dir={-1} boilAmount={size < 60 ? 0 : 1}>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: size * 0.28, fontFamily: SANS, fontWeight: 700, fontSize: size, color: C.ink, whiteSpace: "nowrap" }}>
        {parts.map((p, i) => (
          <span key={i} style={p.accent ? { fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: size * 1.1, color: p.accent } : undefined}>
            {p.text}
          </span>
        ))}
      </div>
    </Scrap>
  );
};

export const Halftone = ({ w, h, cell = 11, color = C.ink, density, clip }: { w: number; h: number; cell?: number; color?: string; density: (u: number, v: number) => number; clip?: string }) => {
  const dots: ReactNode[] = [];
  for (let j = 0; j * cell < h + cell; j++) {
    const off = (j % 2) * cell * 0.5;
    for (let i = 0; i * cell < w + cell; i++) {
      const cx = i * cell + off;
      const cy = j * cell;
      const d = Math.max(0, Math.min(1, density(cx / w, cy / h)));
      if (d < 0.04) continue;
      dots.push(<circle key={`${i}-${j}`} cx={cx} cy={cy} r={cell * 0.56 * Math.sqrt(d)} />);
    }
  }
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, clipPath: clip }}>
      <g fill={color}>{dots}</g>
    </svg>
  );
};

export const Envelope = ({ w, h, ink = C.ink, paper = WHITE, flap = true }: { w: number; h: number; ink?: string; paper?: string; flap?: boolean }) => (
  <div style={{ position: "absolute", inset: 0, background: paper }}>
    <Halftone w={w} h={h} cell={Math.max(7, w / 26)} color={ink} density={(u, v) => 0.08 + v * 0.42 + Math.max(0, u - 0.55) * 0.6 - Math.abs(u - 0.5) * (v < 0.55 ? 0.1 : 0)} />
    {flap && (
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <path d={`M ${w * 0.04} ${h * 0.06} L ${w * 0.5} ${h * 0.58} L ${w * 0.96} ${h * 0.06}`} fill="none" stroke={ink} strokeWidth={Math.max(5, w * 0.03)} strokeLinejoin="round" strokeLinecap="round" />
        <path d={`M ${w * 0.04} ${h * 0.94} L ${w * 0.4} ${h * 0.5} M ${w * 0.96} ${h * 0.94} L ${w * 0.6} ${h * 0.5}`} fill="none" stroke={ink} strokeWidth={Math.max(3, w * 0.018)} strokeLinecap="round" opacity={0.7} />
      </svg>
    )}
  </div>
);
