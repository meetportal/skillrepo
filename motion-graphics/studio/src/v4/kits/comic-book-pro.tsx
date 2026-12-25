import { loadFont } from "@remotion/fonts";
import React, { createContext, type CSSProperties, type ReactNode, useContext } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, random, spring, staticFile } from "remotion";
import { EASE, FONT } from "./premium";

const comicFonts = delayRender("comic fonts");
loadFont({ family: "ComicSfx", url: staticFile("fonts/comic-Bangers-Regular.ttf"), weight: "400" }).then(() => continueRender(comicFonts));

export const TEX = "comic-book";
export const SFX_FONT = "ComicSfx";
export const HAND = FONT.hand;
export const PAGE = { w: 1000, h: 1540 };

export const CB = {
  paper: "#F1E6CA",
  white: "#FBF4E2",
  ink: "#1B1713",
  red: "#D8382A",
  redDeep: "#A3261C",
  yellow: "#F7CD38",
  cap: "#F8D74C",
  orange: "#EF8A2C",
  blue: "#2C5FB2",
  blueDeep: "#1C3D7E",
  cyan: "#5DB4E0",
  sky: "#A8D8EE",
  pink: "#EE90A8",
  green: "#3D9A57",
  lime: "#A9D78E",
  manila: "#E8C27C",
  steel: "#4A4E58",
  night: "#26304C",
  purple: "#5B4A92",
  sand: "#D9B98A",
};

export type Pt = [number, number];
export type Rect = { x: number; y: number; w: number; h: number };

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (f: number, a: number, b: number, ease = EASE.out) => ease(clamp01((f - a) / Math.max(1, b - a)));
export const jit = (seed: string, a: number) => (random(seed) - 0.5) * 2 * a;

const KALAM_ADV = [0.385, 0.478, 0.484, 0.78, 0.592, 0.991, 0.786, 0.22, 0.478, 0.53, 0.375, 0.6, 0.262, 0.531, 0.237, 0.282, 0.513, 0.302, 0.583, 0.547, 0.545, 0.506, 0.542, 0.472, 0.59, 0.506, 0.246, 0.306, 0.475, 0.672, 0.616, 0.608, 1.078, 0.63, 0.624, 0.617, 0.666, 0.551, 0.542, 0.597, 0.651, 0.309, 0.486, 0.602, 0.546, 0.756, 0.631, 0.619, 0.549, 0.659, 0.601, 0.552, 0.544, 0.595, 0.532, 0.785, 0.585, 0.561, 0.646, 0.463, 0.6, 0.521, 0.422, 0.619, 0.258, 0.51, 0.567, 0.489, 0.539, 0.488, 0.435, 0.481, 0.563, 0.26, 0.26, 0.493, 0.266, 0.819, 0.554, 0.456, 0.538, 0.519, 0.362, 0.467, 0.451, 0.486, 0.422, 0.71, 0.474, 0.52, 0.48, 0.462, 0.456, 0.626, 0.586];
const BANGERS_ADV = [0.195, 0.263, 0.421, 0.626, 0.442, 0.799, 0.535, 0.202, 0.334, 0.331, 0.423, 0.33, 0.197, 0.36, 0.209, 0.551, 0.474, 0.32, 0.467, 0.458, 0.459, 0.45, 0.478, 0.339, 0.518, 0.489, 0.195, 0.262, 0.316, 0.35, 0.288, 0.438, 0.987, 0.433, 0.428, 0.414, 0.441, 0.341, 0.341, 0.499, 0.442, 0.2, 0.279, 0.462, 0.302, 0.619, 0.453, 0.493, 0.379, 0.525, 0.444, 0.43, 0.362, 0.419, 0.379, 0.601, 0.411, 0.384, 0.431, 0.319, 0.51, 0.313, 0.4, 0.401, 0.358, 0.433, 0.428, 0.414, 0.441, 0.341, 0.341, 0.499, 0.441, 0.202, 0.279, 0.462, 0.302, 0.619, 0.452, 0.493, 0.379, 0.525, 0.444, 0.43, 0.362, 0.419, 0.379, 0.601, 0.411, 0.384, 0.431, 0.281, 0.248, 0.273, 0.421];

export const measure = (text: string, size: number, sfx = false, spacing = 0) => {
  const table = sfx ? BANGERS_ADV : KALAM_ADV;
  let w = 0;
  for (const ch of text) w += (table[ch.charCodeAt(0) - 32] ?? 0.6) + spacing;
  return w * size;
};

export const pop = (f: number, at: number) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping: 11, stiffness: 240, mass: 0.6 } }));

type LayerKind = "color" | "ink" | "both";
const LayerCtx = createContext<LayerKind>("both");
export const useLayer = () => useContext(LayerCtx);
export const MISREG: Pt = [3.4, 2.4];
const MIS = `translate(${MISREG[0]} ${MISREG[1]})`;

export const Only: React.FC<{ layer: "color" | "ink"; children: ReactNode }> = ({ layer, children }) => {
  const cur = useLayer();
  if (cur === "both") {
    return layer === "color" ? (
      <g transform={MIS}>
        <LayerCtx.Provider value="color">{children}</LayerCtx.Provider>
      </g>
    ) : (
      <LayerCtx.Provider value="ink">{children}</LayerCtx.Provider>
    );
  }
  return cur === layer ? <>{children}</> : null;
};

export const S: React.FC<{ d: string; fill?: string; dots?: string; w?: number; ink?: string; op?: number; dash?: string }> = ({ d, fill, dots, w = 5, ink = CB.ink, op = 1, dash }) => {
  const layer = useLayer();
  const color =
    fill || dots ? (
      <g opacity={op} transform={layer === "both" ? MIS : undefined}>
        {fill ? <path d={d} fill={fill} /> : null}
        {dots ? <path d={d} fill={`url(#${dots})`} /> : null}
      </g>
    ) : null;
  const stroke = w > 0 ? <path d={d} fill="none" stroke={ink} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash} /> : null;
  if (layer === "color") return color;
  if (layer === "ink") return stroke;
  return (
    <>
      {color}
      {stroke}
    </>
  );
};

export const K: React.FC<{ d: string; fill?: string; op?: number }> = ({ d, fill = CB.ink, op = 1 }) => (useLayer() === "color" ? null : <path d={d} fill={fill} opacity={op} />);

export const T: React.FC<{
  x: number;
  y: number;
  size: number;
  children: string;
  sfx?: boolean;
  anchor?: "start" | "middle" | "end";
  fill?: string;
  outline?: number;
  rot?: number;
  spacing?: number;
  ink?: string;
  weight?: number;
  upper?: boolean;
}> = ({ x, y, size, children, sfx = false, anchor = "start", fill, outline = 0, rot = 0, spacing = 0, ink = CB.ink, weight = 700, upper = false }) => {
  const layer = useLayer();
  const style: CSSProperties = { fontFamily: sfx ? SFX_FONT : HAND, fontWeight: sfx ? 400 : weight, fontSize: size, letterSpacing: `${spacing}em` };
  const text = upper ? children.toUpperCase() : children;
  const tr = rot ? `rotate(${rot} ${x} ${y})` : undefined;
  const color = fill ? (
    <g transform={layer === "both" ? MIS : undefined}>
      <text x={x} y={y} textAnchor={anchor} style={style} fill={fill} transform={tr}>
        {text}
      </text>
    </g>
  ) : null;
  const inkPart = fill ? (
    outline ? (
      <text x={x} y={y} textAnchor={anchor} style={style} fill="none" stroke={ink} strokeWidth={outline} strokeLinejoin="round" transform={tr}>
        {text}
      </text>
    ) : null
  ) : (
    <text x={x} y={y} textAnchor={anchor} style={style} fill={ink} transform={tr}>
      {text}
    </text>
  );
  if (layer === "color") return color;
  if (layer === "ink") return inkPart;
  return (
    <>
      {color}
      {inkPart}
    </>
  );
};

const fmt = (n: number) => Math.round(n * 10) / 10;

export const poly = (pts: Pt[], close = true) => `M${pts.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join(" L")}${close ? " Z" : ""}`;

export const smooth = (pts: Pt[], closed = false, k = 1) => {
  const n = pts.length;
  if (n < 3) return poly(pts, closed);
  const at = (i: number) => (closed ? pts[(i + n) % n]! : pts[Math.max(0, Math.min(n - 1, i))]!);
  let d = `M${fmt(pts[0]![0])} ${fmt(pts[0]![1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1: Pt = [p1[0] + ((p2[0] - p0[0]) / 6) * k, p1[1] + ((p2[1] - p0[1]) / 6) * k];
    const c2: Pt = [p2[0] - ((p3[0] - p1[0]) / 6) * k, p2[1] - ((p3[1] - p1[1]) / 6) * k];
    d += ` C${fmt(c1[0])} ${fmt(c1[1])} ${fmt(c2[0])} ${fmt(c2[1])} ${fmt(p2[0])} ${fmt(p2[1])}`;
  }
  return closed ? `${d} Z` : d;
};

export const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;

export const box = (x: number, y: number, w: number, h: number) => `M${x} ${y} H${x + w} V${y + h} H${x} Z`;

export const ell = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;

export const wob = (x: number, y: number, w: number, h: number, seed: string, a = 1.8) => {
  const pts: Pt[] = [];
  const side = (x0: number, y0: number, x1: number, y1: number, s: string) => {
    for (let i = 0; i < 4; i++) {
      const t = i / 4;
      pts.push([x0 + (x1 - x0) * t + (i ? jit(`${seed}${s}x${i}`, a) : 0), y0 + (y1 - y0) * t + (i ? jit(`${seed}${s}y${i}`, a) : 0)]);
    }
  };
  side(x, y, x + w, y, "t");
  side(x + w, y, x + w, y + h, "r");
  side(x + w, y + h, x, y + h, "b");
  side(x, y + h, x, y, "l");
  return poly(pts);
};

export const tube = (pts: Pt[], w0: number, w1 = w0) => {
  const n = pts.length;
  const left: Pt[] = [];
  const right: Pt[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)]!;
    const b = pts[Math.min(n - 1, i + 1)]!;
    const tx = b[0] - a[0];
    const ty = b[1] - a[1];
    const len = Math.hypot(tx, ty) || 1;
    const hw = lerp(w0, w1, i / (n - 1)) / 2;
    left.push([p[0] - (ty / len) * hw, p[1] + (tx / len) * hw]);
    right.push([p[0] + (ty / len) * hw, p[1] - (tx / len) * hw]);
  });
  const l = smooth(left);
  const r = smooth(right.reverse()).replace(/^M/, " L");
  return `${l}${r} Z`;
};

export const balloonPath = (cx: number, cy: number, rx: number, ry: number, tail: Pt, spread = 0.2, n = 72) => {
  const ang = Math.atan2((tail[1] - cy) / ry, (tail[0] - cx) / rx);
  const pts: Pt[] = [];
  let tailDone = false;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI;
    let d = a - ang;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    if (Math.abs(d) < spread) {
      if (!tailDone) {
        pts.push([cx + rx * Math.cos(ang - spread), cy + ry * Math.sin(ang - spread)]);
        pts.push(tail);
        pts.push([cx + rx * Math.cos(ang + spread * 0.45), cy + ry * Math.sin(ang + spread * 0.45)]);
        tailDone = true;
      }
      continue;
    }
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return poly(pts);
};

export const burstPath = (cx: number, cy: number, r0: number, r1: number, n: number, seed: string) => {
  const pts: Pt[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2;
    const r = i % 2 ? r0 * (0.92 + jit(`${seed}i${i}`, 0.06)) : r1 * (0.9 + jit(`${seed}o${i}`, 0.12));
    pts.push([cx + Math.cos(a) * r * 1.12, cy + Math.sin(a) * r * 0.86]);
  }
  return poly(pts);
};

const DOT_COLORS: Record<string, string> = {
  red: CB.red,
  redDeep: CB.redDeep,
  yellow: "#E9A91F",
  orange: "#E0661C",
  blue: CB.blueDeep,
  cyan: "#3C8FC4",
  pink: "#E46A8C",
  green: "#2C7A43",
  ink: "rgba(27,23,19,0.55)",
  white: "rgba(255,250,236,0.75)",
  manila: "#C99A4E",
  purple: "#3E2F70",
  lime: "#6DAE55",
};

export const HalftoneDefs: React.FC = () => (
  <defs>
    {Object.entries(DOT_COLORS).map(([k, c]) => (
      <React.Fragment key={k}>
        <pattern id={`dot-${k}`} width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(22)">
          <circle cx={4.5} cy={4.5} r={2.1} fill={c} />
        </pattern>
        <pattern id={`dotL-${k}`} width={15} height={15} patternUnits="userSpaceOnUse" patternTransform="rotate(22)">
          <circle cx={7.5} cy={7.5} r={3.9} fill={c} />
        </pattern>
      </React.Fragment>
    ))}
    <pattern id="hatch-ink" width={10} height={10} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1={0} y1={0} x2={0} y2={10} stroke={CB.ink} strokeWidth={2.2} />
    </pattern>
  </defs>
);

export const Panel: React.FC<{ r: Rect; id: string; bg?: string; dots?: string; children?: ReactNode; border?: number }> = ({ r, id, bg = CB.white, dots, children, border = 8 }) => (
  <g>
    <defs>
      <clipPath id={`clip-${id}`}>
        <rect x={r.x} y={r.y} width={r.w} height={r.h} />
      </clipPath>
    </defs>
    <g clipPath={`url(#clip-${id})`}>
      <S d={box(r.x - 6, r.y - 6, r.w + 12, r.h + 12)} fill={bg} dots={dots} w={0} />
      <g transform={`translate(${r.x} ${r.y})`}>{children}</g>
    </g>
    <path d={wob(r.x, r.y, r.w, r.h, id, 1.4)} fill="none" stroke={CB.ink} strokeWidth={border} strokeLinejoin="round" />
  </g>
);

export const Caption: React.FC<{ f: number; at: number; x: number; y: number; w?: number; lines: string[]; size?: number; rot?: number; fill?: string; seed?: string; pad?: number; align?: "start" | "middle" }> = ({
  f,
  at,
  x,
  y,
  w: minW = 0,
  lines,
  size = 42,
  rot = 0,
  fill = CB.cap,
  seed = "cap",
  pad = 16,
  align = "start",
}) => {
  const p = pop(f, at);
  if (p <= 0) return null;
  const w = Math.max(minW, ...lines.map((l) => measure(l.toUpperCase(), size) + pad * 2.2));
  const h = lines.length * size * 1.08 + pad * 1.6;
  const s = 0.6 + 0.4 * p;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={clamp01((f - at) / 3)}>
      <S d={wob(6, 7, w, h, `${seed}sd`, 1)} fill="rgba(27,23,19,0.88)" w={0} />
      <S d={wob(0, 0, w, h, seed, 1.2)} fill={fill} w={4} />
      {lines.map((l, i) => (
        <T key={i} x={align === "middle" ? w / 2 : pad} y={pad * 0.8 + size * 0.86 + i * size * 1.08} size={size} anchor={align} upper>
          {l}
        </T>
      ))}
    </g>
  );
};

export const Balloon: React.FC<{ f: number; at: number; cx: number; cy: number; rx: number; ry: number; tail: Pt; lines: string[]; size?: number; name?: string; spread?: number; shout?: boolean; lineGap?: number }> = ({
  f,
  at,
  cx,
  cy,
  rx,
  ry,
  tail,
  lines,
  size = 42,
  name,
  spread = 0.2,
  shout = false,
  lineGap = 1.12,
}) => {
  const p = pop(f, at);
  if (p <= 0) return null;
  const s = 0.55 + 0.45 * p;
  const d = shout ? burstPath(cx, cy, Math.min(rx, ry) * 0.95, Math.max(rx, ry) * 1.08, 14, "sh") : balloonPath(cx, cy, rx, ry, tail, spread);
  const top = cy - ((lines.length - 1) * size * lineGap) / 2 + size * 0.34;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`} opacity={clamp01((f - at) / 3)}>
      <S d={d} fill={CB.white} w={5} />
      {lines.map((l, i) => (
        <T key={i} x={cx} y={top + i * size * lineGap} size={size} anchor="middle" upper>
          {l}
        </T>
      ))}
      {name ? (
        <g>
          <S d={wob(cx - rx * 0.62, cy - ry - 30, rx * 1.24, 62, `nm${name}`, 1)} fill={CB.cap} w={4} />
          <T x={cx} y={cy - ry + 16} size={42} anchor="middle" upper>
            {name}
          </T>
        </g>
      ) : null}
    </g>
  );
};

export const Sfx: React.FC<{ f: number; at: number; text: string; x: number; y: number; size: number; rot?: number; fill?: string; shadow?: string; depth?: number; skew?: number; shake?: number }> = ({
  f,
  at,
  text,
  x,
  y,
  size,
  rot = -8,
  fill = CB.yellow,
  shadow = CB.red,
  depth = 0.09,
  skew = -10,
  shake = 6,
}) => {
  const p = pop(f, at);
  if (p <= 0) return null;
  const s = 0.3 + 0.7 * p;
  const sh = f - at < 10 ? (1 - (f - at) / 10) * shake : 0;
  const dx = jit(`sx${f}`, sh);
  const dy = jit(`sy${f}`, sh);
  const steps = 7;
  const dz = size * depth;
  const style: CSSProperties = { fontFamily: SFX_FONT, fontSize: size, letterSpacing: "0.02em" };
  return (
    <g transform={`translate(${x + dx} ${y + dy}) rotate(${rot}) skewX(${skew}) scale(${s})`} opacity={clamp01((f - at) / 2)}>
      <Only layer="color">
        {Array.from({ length: steps }, (_, i) => (
          <text key={i} x={(dz * (steps - i)) / steps} y={(dz * (steps - i)) / steps} textAnchor="middle" style={style} fill={shadow} stroke={shadow} strokeWidth={size * 0.08} strokeLinejoin="round">
            {text}
          </text>
        ))}
      </Only>
      <Only layer="ink">
        <text x={dz} y={dz} textAnchor="middle" style={style} fill="none" stroke={CB.ink} strokeWidth={size * 0.05} strokeLinejoin="round">
          {text}
        </text>
      </Only>
      <Only layer="color">
        <text x={0} y={0} textAnchor="middle" style={style} fill={fill} stroke={fill} strokeWidth={size * 0.02}>
          {text}
        </text>
      </Only>
      <Only layer="ink">
        <text x={0} y={0} textAnchor="middle" style={style} fill="none" stroke={CB.ink} strokeWidth={size * 0.055} strokeLinejoin="round">
          {text}
        </text>
      </Only>
    </g>
  );
};

export const SpeedLines: React.FC<{ cx: number; cy: number; r0: number; r1: number; n?: number; seed?: string; color?: string; width?: number; op?: number }> = ({ cx, cy, r0, r1, n = 40, seed = "sl", color = CB.ink, width = 7, op = 1 }) => {
  if (useLayer() === "color") return null;
  return (
    <g opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + jit(`${seed}a${i}`, 0.05);
        const a0 = r0 * (1 + jit(`${seed}r${i}`, 0.25));
        const wv = width * (0.5 + random(`${seed}w${i}`));
        const p1: Pt = [cx + Math.cos(a) * a0, cy + Math.sin(a) * a0];
        const p2: Pt = [cx + Math.cos(a - 0.012 * wv) * r1, cy + Math.sin(a - 0.012 * wv) * r1];
        const p3: Pt = [cx + Math.cos(a + 0.012 * wv) * r1, cy + Math.sin(a + 0.012 * wv) * r1];
        return <path key={i} d={poly([p1, p2, p3])} fill={color} />;
      })}
    </g>
  );
};

export const StreakLines: React.FC<{ x: number; y: number; w: number; h: number; ang: number; n?: number; seed?: string; width?: number }> = ({ x, y, w, h, ang, n = 14, seed = "st", width = 5 }) => {
  if (useLayer() === "color") return null;
  const c = Math.cos((ang * Math.PI) / 180);
  const s = Math.sin((ang * Math.PI) / 180);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const ox = x + random(`${seed}x${i}`) * w;
        const oy = y + random(`${seed}y${i}`) * h;
        const len = 80 + random(`${seed}l${i}`) * 220;
        return <line key={i} x1={ox} y1={oy} x2={ox + c * len} y2={oy + s * len} stroke={CB.ink} strokeWidth={width * (0.5 + random(`${seed}w${i}`))} strokeLinecap="round" />;
      })}
    </g>
  );
};

export const Sunburst: React.FC<{ cx: number; cy: number; r: number; n?: number; a?: string; b?: string; dotsA?: string; dotsB?: string; rot?: number }> = ({ cx, cy, r, n = 22, a = CB.yellow, b = CB.orange, dotsA, dotsB, rot = 0 }) => (
  <g>
    <S d={box(cx - r * 2, cy - r * 2, r * 4, r * 4)} fill={a} dots={dotsA} w={0} />
    {Array.from({ length: n }, (_, i) => {
      const a0 = ((i * 2) / (n * 2)) * Math.PI * 2 + rot;
      const a1 = ((i * 2 + 1) / (n * 2)) * Math.PI * 2 + rot;
      return <S key={i} d={poly([[cx, cy], [cx + Math.cos(a0) * r * 2, cy + Math.sin(a0) * r * 2], [cx + Math.cos(a1) * r * 2, cy + Math.sin(a1) * r * 2]])} fill={b} dots={dotsB} w={0} />;
    })}
  </g>
);

export type Pose = "hips" | "fist" | "fly" | "catch" | "phone" | "crouch" | "dizzy";

const ARM: Record<Pose, [Pt[], Pt[]]> = {
  hips: [
    [[-146, -18], [-222, 22], [-168, 76]],
    [[146, -18], [222, 22], [168, 76]],
  ],
  fist: [
    [[-146, -18], [-222, 22], [-168, 76]],
    [[146, -40], [226, -112], [214, -222]],
  ],
  fly: [
    [[-146, 10], [-226, 38], [-300, 44]],
    [[146, -40], [236, -86], [326, -138]],
  ],
  catch: [
    [[-146, -40], [-206, -128], [-104, -190]],
    [[146, -40], [206, -128], [104, -190]],
  ],
  phone: [
    [[-146, -18], [-222, 22], [-168, 76]],
    [[146, 0], [232, -30], [176, -78]],
  ],
  crouch: [
    [[-146, 0], [-220, 50], [-170, 104]],
    [[146, 0], [220, 50], [170, 104]],
  ],
  dizzy: [
    [[-146, -10], [-230, -60], [-280, -20]],
    [[146, -10], [230, -60], [280, -20]],
  ],
};

const LEG: Record<Pose, [Pt[], Pt[]]> = {
  hips: [
    [[-62, 92], [-84, 150], [-96, 200]],
    [[62, 92], [84, 150], [96, 200]],
  ],
  fist: [
    [[-62, 92], [-84, 150], [-96, 200]],
    [[62, 92], [84, 150], [96, 200]],
  ],
  fly: [
    [[-60, 92], [-120, 150], [-200, 176]],
    [[50, 92], [-10, 168], [-90, 210]],
  ],
  catch: [
    [[-62, 92], [-80, 150], [-90, 200]],
    [[62, 92], [80, 150], [90, 200]],
  ],
  phone: [
    [[-62, 92], [-70, 150], [-74, 200]],
    [[62, 92], [96, 146], [70, 200]],
  ],
  crouch: [
    [[-70, 92], [-140, 120], [-120, 168]],
    [[70, 92], [140, 120], [120, 168]],
  ],
  dizzy: [
    [[-62, 92], [-110, 140], [-170, 150]],
    [[62, 92], [110, 140], [170, 150]],
  ],
};

const CAPE_BILLOW: Pt[] = [
  [-120, -96],
  [-206, -80],
  [-292, -22],
  [-336, 78],
  [-318, 190],
  [-236, 238],
  [-150, 176],
  [-110, 120],
  [-60, 96],
  [40, 40],
  [122, -96],
];
const CAPE_STREAM: Pt[] = [
  [-120, -96],
  [-250, -128],
  [-410, -112],
  [-560, -80],
  [-640, -16],
  [-580, 36],
  [-450, 24],
  [-330, 70],
  [-200, 58],
  [-60, 96],
  [122, -96],
];

export const Hero: React.FC<{ f: number; x: number; y: number; s: number; rot?: number; pose?: Pose; stream?: number; look?: Pt; emblem?: boolean; mouth?: "grin" | "o" | "smile" | "wobble" }> = ({
  f,
  x,
  y,
  s,
  rot = 0,
  pose = "hips",
  stream = 0,
  look = [0, 0],
  emblem = false,
  mouth = "grin",
}) => {
  const [armL, armR] = ARM[pose];
  const [legL, legR] = LEG[pose];
  const cape = CAPE_BILLOW.map(([bx, by], i) => {
    const [sx, sy] = CAPE_STREAM[i]!;
    const edge = i > 0 && i < CAPE_BILLOW.length - 1 ? 1 : 0;
    const wave = Math.sin(f / 5 + i * 0.9) * (6 + stream * 12) * edge;
    return [lerp(bx, sx, stream), lerp(by, sy, stream) + wave] as Pt;
  });
  const foldA: Pt[] = [cape[1]!, [lerp(-200, -380, stream), lerp(60, -20, stream)], cape[5]!];
  const foldB: Pt[] = [[-60, -60], [lerp(-150, -300, stream), lerp(140, 40, stream)], cape[7]!];
  const glove = (p: Pt, k: string) => (
    <g key={k}>
      <S d={ell(p[0], p[1], 30, 28)} fill={CB.white} dots="dot-ink" w={6} op={1} />
      <S d={`M${p[0] - 14} ${p[1] - 6} Q${p[0]} ${p[1] - 18} ${p[0] + 14} ${p[1] - 6}`} w={4} />
    </g>
  );
  const boot = (p: Pt, k: string, flip: number) => <S key={k} d={smooth([[p[0] - 26 * flip, p[1] - 30], [p[0] + 24 * flip, p[1] - 30], [p[0] + 44 * flip, p[1] + 6], [p[0] + 20 * flip, p[1] + 18], [p[0] - 30 * flip, p[1] + 14]], true)} fill={CB.blue} dots="dot-blue" w={6} />;
  const eyeY = -40;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <S d={smooth(cape, true, 0.9)} fill={CB.red} w={7} />
      <S d={smooth(foldA, false)} w={4} />
      <S d={smooth(foldB, false)} w={4} />
      <S d={smooth([cape[3]!, cape[4]!, cape[5]!, cape[6]!, [-120, 120], [-200, 20]], true)} dots="dot-redDeep" w={0} />
      <S d={tube(legL, 34, 30)} fill={CB.white} w={6} />
      <S d={tube(legR, 34, 30)} fill={CB.white} w={6} />
      {boot(legL[2]!, "bl", -1)}
      {boot(legR[2]!, "br", 1)}
      <S d={rr(-150, -100, 300, 200, 18)} fill={CB.white} w={8} />
      <S d={`M60 -100 H150 V100 H90 Q120 20 60 -100 Z`} dots="dot-ink" w={0} op={0.6} />
      <S d={`M-150 100 L-30 4 M150 100 L30 4`} w={3.5} />
      <S d={rr(92, -88, 44, 52, 4)} fill={CB.red} w={4} />
      <S d={`M100 -78 H128 M100 -66 H128 M100 -54 H120`} w={3} ink={CB.white} />
      <S d={`M-118 ${eyeY - 8} Q-60 ${eyeY - 34} 0 ${eyeY - 18} Q60 ${eyeY - 34} 118 ${eyeY - 8} Q100 ${eyeY + 22} 52 ${eyeY + 26} Q20 ${eyeY + 24} 0 ${eyeY + 10} Q-20 ${eyeY + 24} -52 ${eyeY + 26} Q-100 ${eyeY + 22} -118 ${eyeY - 8} Z`} fill={CB.blue} dots="dot-blue" w={6} />
      <S d={ell(-50, eyeY, 26, 17)} fill={CB.white} w={4} />
      <S d={ell(50, eyeY, 26, 17)} fill={CB.white} w={4} />
      <K d={ell(-50 + look[0] * 10, eyeY + look[1] * 6, 8.5, 9)} />
      <K d={ell(50 + look[0] * 10, eyeY + look[1] * 6, 8.5, 9)} />
      <S d={`M-92 ${eyeY - 40} L-20 ${eyeY - 24} M92 ${eyeY - 40} L20 ${eyeY - 24}`} w={7} />
      {mouth === "grin" ? (
        <>
          <S d={`M-34 2 Q0 26 34 2 Q0 14 -34 2 Z`} fill={CB.white} w={5} />
          <S d={`M-40 0 Q0 30 40 0`} w={5} />
        </>
      ) : mouth === "smile" ? (
        <S d={`M-30 4 Q0 24 30 4`} w={5} />
      ) : mouth === "wobble" ? (
        <S d={`M-30 12 Q-15 2 0 12 Q15 22 30 12`} w={5} />
      ) : (
        <S d={ell(0, 12, 12, 14)} fill={CB.redDeep} w={5} />
      )}
      <S d={rr(-122, 30, 244, 62, 10)} fill={CB.cap} w={5} />
      {emblem ? (
        <>
          <T x={0} y={56} size={25} anchor="middle" upper>
            quick question
          </T>
          <T x={0} y={82} size={25} anchor="middle" upper>
            about onboarding
          </T>
        </>
      ) : (
        <S d={`M-90 52 H90 M-74 72 H74`} w={6} />
      )}
      <S d={tube(armL, 38, 30)} fill={CB.white} w={6} />
      <S d={tube(armR, 38, 30)} fill={CB.white} w={6} />
      {glove(armL[2]!, "gl")}
      {glove(armR[2]!, "gr")}
    </g>
  );
};

export type Face = "happy" | "sad" | "scared" | "proud" | "sleepy" | "none";

export const Envelope: React.FC<{ x: number; y: number; s: number; rot?: number; color?: string; dots?: string; label?: string; labelColor?: string; labelSize?: number; face?: Face; band?: string; look?: Pt; arms?: "none" | "up" | "grip" | "wave" | "hold" }> = ({
  x,
  y,
  s,
  rot = 0,
  color = CB.white,
  dots,
  label,
  labelColor = CB.red,
  labelSize = 28,
  face = "happy",
  band,
  look = [0, 0],
  arms = "none",
}) => {
  const ey = label ? -2 : 12;
  const my = ey + (label ? 14 : 22);
  const armPts: Record<string, [Pt[], Pt[]]> = {
    up: [
      [[-80, 0], [-120, -40], [-110, -96]],
      [[80, 0], [120, -40], [110, -96]],
    ],
    grip: [
      [[-80, -6], [-100, -50], [-56, -78]],
      [[80, -6], [100, -50], [56, -78]],
    ],
    wave: [
      [[-80, 10], [-118, 30], [-130, 62]],
      [[80, -10], [124, -50], [132, -100]],
    ],
    hold: [
      [[-80, 10], [-112, 36], [-70, 60]],
      [[80, 10], [112, 36], [70, 60]],
    ],
  };
  const a = arms === "none" ? null : armPts[arms]!;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <S d={rr(-80, -52, 160, 104, 10)} fill={color} dots={dots} w={6} />
      <S d={`M-80 -52 L0 6 L80 -52`} w={4.5} />
      {band ? <S d={`M-82 -36 L82 -40 L82 -22 L-82 -18 Z`} fill={band} w={4} /> : null}
      {face === "none" ? null : (
        <>
          {face === "sleepy" ? (
            <S d={`M-34 ${ey} q10 6 20 0 M14 ${ey} q10 6 20 0`} w={5} />
          ) : (
            <>
              <S d={ell(-24, ey, 11, face === "scared" ? 14 : 12)} fill={CB.white} w={3.5} />
              <S d={ell(24, ey, 11, face === "scared" ? 14 : 12)} fill={CB.white} w={3.5} />
              <K d={ell(-24 + look[0] * 4, ey + 2 + look[1] * 3, 5, 5.5)} />
              <K d={ell(24 + look[0] * 4, ey + 2 + look[1] * 3, 5, 5.5)} />
            </>
          )}
          {face === "sad" ? <S d={`M-44 ${ey - 22} L-14 ${ey - 14} M44 ${ey - 22} L14 ${ey - 14}`} w={4} /> : null}
          {face === "proud" ? <S d={`M-40 ${ey - 16} L-12 ${ey - 22} M40 ${ey - 16} L12 ${ey - 22}`} w={4} /> : null}
          {face === "happy" || face === "proud" ? <S d={`M-16 ${my} Q0 ${my + 12} 16 ${my}`} w={4} /> : null}
          {face === "sad" ? <S d={`M-16 ${my + 10} Q0 ${my - 2} 16 ${my + 10}`} w={4} /> : null}
          {face === "scared" ? <S d={ell(0, my + 8, 8, 9)} fill={CB.redDeep} w={3.5} /> : null}
          {face === "sleepy" ? <S d={`M-10 ${my + 4} H10`} w={4} /> : null}
        </>
      )}
      {label ? (
        <g>
          <S d={rr(-measure(label, labelSize, true) / 2 - 10, 26, measure(label, labelSize, true) + 20, labelSize + 4, 5)} fill={CB.white} w={3.5} />
          <T x={0} y={28 + labelSize * 0.86} size={labelSize} anchor="middle" sfx ink={labelColor}>
            {label}
          </T>
        </g>
      ) : null}
      {a ? (
        <>
          <S d={tube(a[0], 18, 15)} fill={color} w={4.5} />
          <S d={tube(a[1], 18, 15)} fill={color} w={4.5} />
          <S d={ell(a[0][2]![0], a[0][2]![1], 14, 13)} fill={CB.white} w={4.5} />
          <S d={ell(a[1][2]![0], a[1][2]![1], 14, 13)} fill={CB.white} w={4.5} />
        </>
      ) : null}
    </g>
  );
};

export const Bars: React.FC<{ x: number; y: number; w: number; h: number; n: number; drop: number }> = ({ x, y, w, h, n, drop }) => {
  if (drop <= 0) return null;
  const dy = (1 - drop) * -h * 1.2;
  const gap = w / n;
  return (
    <g transform={`translate(0 ${dy})`}>
      {Array.from({ length: n + 1 }, (_, i) => {
        const bx = x + i * gap - 9;
        return (
          <g key={i}>
            <S d={rr(bx, y - 30, 18, h + 30, 6)} fill={CB.steel} w={4.5} />
            <S d={`M${bx + 5} ${y - 20} V${y + h - 10}`} w={3} ink="rgba(255,250,236,0.7)" />
          </g>
        );
      })}
      <S d={rr(x - 16, y + h * 0.2, w + 32, 22, 6)} fill={CB.steel} w={4.5} />
      <S d={rr(x - 16, y + h * 0.74, w + 32, 22, 6)} fill={CB.steel} w={4.5} />
    </g>
  );
};

const STAMP_HOLES = Array.from({ length: 90 }, (_, i) => ({ x: random(`sh${i}x`), y: random(`sh${i}y`), r: 1.2 + random(`sh${i}r`) * 4.5 }));

export const SpamStamp: React.FC<{ f: number; at: number; cx: number; cy: number; w: number; h: number; rot?: number; text?: string; id: string }> = ({ f, at, cx, cy, w, h, rot = -12, text = "SPAM", id }) => {
  if (f < at - 9) return null;
  const down = prog(f, at - 9, at, EASE.in);
  const lift = prog(f, at + 6, at + 18, EASE.inOut);
  const inked = f >= at;
  const hs = 1.6 - 0.6 * down + lift * 0.5;
  const handleOp = 1 - prog(f, at + 12, at + 20);
  const squash = f >= at && f < at + 4 ? 1 - 0.06 * (1 - (f - at) / 4) : 1;
  return (
    <g>
      {inked ? (
        <g transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${squash} ${2 - squash})`}>
          <defs>
            <mask id={`stm-${id}`}>
              <rect x={-w / 2 - 20} y={-h / 2 - 20} width={w + 40} height={h + 40} fill="white" />
              {STAMP_HOLES.map((p, i) => (
                <circle key={i} cx={-w / 2 + p.x * w} cy={-h / 2 + p.y * h} r={p.r} fill="black" />
              ))}
            </mask>
          </defs>
          <g mask={`url(#stm-${id})`} opacity={0.96}>
            <Only layer="ink">
              <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill="none" stroke={CB.red} strokeWidth={16} />
              <rect x={-w / 2 + 24} y={-h / 2 + 24} width={w - 48} height={h - 48} rx={8} fill="none" stroke={CB.red} strokeWidth={6} />
              <text x={0} y={h * 0.27} textAnchor="middle" style={{ fontFamily: SFX_FONT, fontSize: h * 0.78, letterSpacing: "0.08em" }} fill={CB.red}>
                {text}
              </text>
            </Only>
          </g>
        </g>
      ) : null}
      {handleOp > 0 ? (
        <g transform={`translate(${cx + 40 * (hs - 1)} ${cy - 160 * (hs - 1) - lift * 80}) rotate(${rot}) scale(${hs})`} opacity={handleOp}>
          <Only layer="ink">
            <rect x={-w / 2 + 14} y={-h / 2 + 22} width={w} height={h} rx={16} fill="rgba(27,23,19,0.35)" />
          </Only>
          <S d={rr(-w / 2, -h / 2 - 34, w, h * 0.42, 12)} fill="#8A5A34" dots="dot-manila" w={6} />
          <S d={rr(-w * 0.12, -h / 2 - 34 - h * 0.9, w * 0.24, h * 0.92, 30)} fill="#9C6A3E" w={6} />
          <S d={ell(0, -h / 2 - 34 - h * 0.92, w * 0.2, h * 0.22)} fill="#B07B48" w={6} />
          <S d={rr(-w / 2 + 6, -h / 2 + h * 0.08 - 34, w - 12, h * 0.4, 10)} fill={CB.redDeep} w={5} />
        </g>
      ) : null}
    </g>
  );
};

export const Dome: React.FC<{ cx: number; by: number; r: number; grow: number; shimmer: number; f: number }> = ({ cx, by, r, grow, shimmer, f }) => {
  if (grow <= 0) return null;
  const rr0 = r * grow;
  const d = `M${cx - rr0} ${by} A${rr0} ${rr0 * 0.96} 0 0 1 ${cx + rr0} ${by} Z`;
  const hexes: ReactNode[] = [];
  for (let row = 0; row < 7; row++) {
    for (let col = -6; col <= 6; col++) {
      const hx = cx + col * 64 + (row % 2) * 32;
      const hy = by - 30 - row * 56;
      if (Math.hypot(hx - cx, (hy - by) / 0.96) > rr0 - 24) continue;
      hexes.push(<S key={`${row}-${col}`} d={poly(Array.from({ length: 6 }, (_, k) => [hx + Math.cos((k * Math.PI) / 3 + Math.PI / 6) * 30, hy + Math.sin((k * Math.PI) / 3 + Math.PI / 6) * 30] as Pt))} w={2.2} ink="rgba(40,110,170,0.55)" />);
    }
  }
  const sweep = ((f % 60) / 60) * 2 - 0.5;
  return (
    <g>
      <S d={d} fill="rgba(120,200,240,0.32)" w={0} />
      <S d={d} dots="dot-cyan" w={0} op={0.35} />
      {hexes}
      <S d={`M${cx - rr0 * 0.72} ${by - rr0 * 0.5} Q${cx - rr0 * 0.4} ${by - rr0 * 0.9} ${cx} ${by - rr0 * 0.95}`} w={10} ink={`rgba(255,255,255,${0.55 + shimmer * 0.4})`} />
      {shimmer > 0 ? <S d={`M${cx + (sweep - 0.5) * rr0 * 1.6} ${by - rr0 * 0.9} l40 ${rr0 * 0.8}`} w={14} ink={`rgba(255,255,255,${0.5 * shimmer})`} /> : null}
      <S d={`M${cx - rr0} ${by} A${rr0} ${rr0 * 0.96} 0 0 1 ${cx + rr0} ${by}`} w={7} ink={CB.blueDeep} />
    </g>
  );
};

export const Gauge: React.FC<{ cx: number; cy: number; r: number; value: number; low?: string; high?: string; size?: number }> = ({ cx, cy, r, value, low = "SLOW", high = "FAST", size = 44 }) => {
  const arc = (a0: number, a1: number, rad: number) => {
    const p0: Pt = [cx + Math.cos(Math.PI + a0 * Math.PI) * rad, cy + Math.sin(Math.PI + a0 * Math.PI) * rad];
    const p1: Pt = [cx + Math.cos(Math.PI + a1 * Math.PI) * rad, cy + Math.sin(Math.PI + a1 * Math.PI) * rad];
    return { p0, p1 };
  };
  const band = (a0: number, a1: number, color: string, dots: string) => {
    const o = arc(a0, a1, r);
    const i = arc(a0, a1, r * 0.62);
    return <S key={color} d={`M${o.p0[0]} ${o.p0[1]} A${r} ${r} 0 0 1 ${o.p1[0]} ${o.p1[1]} L${i.p1[0]} ${i.p1[1]} A${r * 0.62} ${r * 0.62} 0 0 0 ${i.p0[0]} ${i.p0[1]} Z`} fill={color} dots={dots} w={5} />;
  };
  const ang = Math.PI + value * Math.PI;
  return (
    <g>
      <S d={`M${cx - r - 26} ${cy + 20} A${r + 26} ${r + 26} 0 0 1 ${cx + r + 26} ${cy + 20} Z`} fill={CB.white} w={7} />
      {band(0, 0.45, CB.lime, "dot-green")}
      {band(0.45, 0.72, CB.yellow, "dot-yellow")}
      {band(0.72, 1, CB.red, "dot-redDeep")}
      {Array.from({ length: 11 }, (_, i) => {
        const a = Math.PI + (i / 10) * Math.PI;
        return <S key={i} d={`M${cx + Math.cos(a) * r * 0.62} ${cy + Math.sin(a) * r * 0.62} L${cx + Math.cos(a) * r * 0.52} ${cy + Math.sin(a) * r * 0.52}`} w={4} />;
      })}
      <S d={poly([[cx + Math.cos(ang) * r * 0.9, cy + Math.sin(ang) * r * 0.9], [cx + Math.cos(ang + Math.PI / 2) * 14, cy + Math.sin(ang + Math.PI / 2) * 14], [cx + Math.cos(ang - Math.PI / 2) * 14, cy + Math.sin(ang - Math.PI / 2) * 14]])} fill={CB.ink} w={4} />
      <S d={ell(cx, cy, 22, 22)} fill={CB.red} w={5} />
      <T x={cx - r * 0.78} y={cy + 20 + size + 6} size={size} anchor="middle" upper>
        {low}
      </T>
      <T x={cx + r * 0.78} y={cy + 20 + size + 6} size={size} anchor="middle" upper>
        {high}
      </T>
    </g>
  );
};

export const OldPhone: React.FC<{ x: number; y: number; s: number; ring: number; f: number }> = ({ x, y, s, ring, f }) => {
  const shake = ring > 0 ? Math.sin(f * 2.4) * 5 * ring : 0;
  const lift = ring > 0 ? Math.abs(Math.sin(f * 1.2)) * 14 * ring : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <S d={`M-120 60 Q-110 -30 0 -36 Q110 -30 120 60 Z`} fill={CB.red} dots="dot-redDeep" w={7} />
      <S d={ell(0, 14, 48, 40)} fill={CB.white} w={5} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 - 1.2;
        return <S key={i} d={ell(Math.cos(a) * 30, 14 + Math.sin(a) * 25, 7, 7)} w={3.5} />;
      })}
      <g transform={`translate(0 ${-lift}) rotate(${shake})`}>
        <S d={`M-140 -50 Q-150 -100 -96 -100 L96 -100 Q150 -100 140 -50 Q130 -36 104 -44 Q96 -70 60 -66 L-60 -66 Q-96 -70 -104 -44 Q-130 -36 -140 -50 Z`} fill={CB.red} dots="dot-redDeep" w={7} />
      </g>
      <S d={smooth([[118, 40], [170, 70], [150, 110], [196, 130], [176, 170], [224, 190]])} w={6} />
    </g>
  );
};

export const Tower: React.FC<{ x: number; y: number; w: number; h: number; sign?: string; signSize?: number; rows: number; cols: number; seed?: string; color?: string; dots?: string; lit?: number; signFill?: string; signInk?: string }> = ({
  x,
  y,
  w,
  h,
  sign,
  signSize = 56,
  rows,
  cols,
  seed = "tw",
  color = "#C9B79A",
  dots = "dot-manila",
  lit = 0.35,
  signFill = CB.red,
  signInk = CB.white,
}) => {
  const signH = sign ? signSize * 1.45 : 0;
  const top = y + 22 + signH + 22;
  const gx = 16;
  const gy = 18;
  const ww = (w - 36 - gx * (cols - 1)) / cols;
  const wh = (h - (top - y) - 30 - gy * (rows - 1)) / rows;
  return (
    <g>
      <S d={box(x, y, w, h)} fill={color} dots={dots} w={7} />
      <S d={box(x - 12, y - 24, w + 24, 26)} fill="#A8957A" w={6} />
      <S d={box(x + w * 0.8, y, w * 0.2, h)} dots="dot-ink" w={0} op={0.55} />
      {sign ? (
        <g>
          <S d={rr(x + 14, y + 20, w - 28, signH, 6)} fill={signFill} w={6} />
          <T x={x + w / 2} y={y + 20 + signH * 0.72} size={signSize} anchor="middle" fill={signInk} outline={0}>
            {sign}
          </T>
        </g>
      ) : null}
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => {
          const wx = x + 18 + c * (ww + gx);
          const wy = top + r * (wh + gy);
          const on = random(`${seed}${r}-${c}`) < lit;
          return (
            <g key={`${r}-${c}`}>
              <S d={box(wx, wy, ww, wh)} fill={on ? CB.yellow : CB.cyan} dots={on ? "dot-yellow" : "dot-cyan"} w={4.5} />
              {on ? null : <S d={`M${wx + ww * 0.2} ${wy + wh * 0.75} L${wx + ww * 0.65} ${wy + wh * 0.2}`} w={3} ink="rgba(255,255,255,0.8)" />}
            </g>
          );
        }),
      )}
    </g>
  );
};

export type Act = "jog" | "lift" | "rope";

export const Recruit: React.FC<{ x: number; y: number; s: number; act: Act; f: number; band: string; speed?: number }> = ({ x, y, s, act, f, band, speed = 1 }) => {
  const ph = (f / 9) * speed;
  const swing = Math.sin(ph);
  const hop = act === "rope" ? Math.abs(Math.sin(ph)) * -26 : act === "jog" ? Math.abs(Math.sin(ph)) * -6 : 0;
  const lift = act === "lift" ? (Math.sin(ph * 0.8) + 1) / 2 : 0;
  const leg = (sx: number, k: number): Pt[] => act === "jog" ? [[sx, 46], [sx + k * swing * 26, 84], [sx + k * swing * 40, 118]] : [[sx, 46], [sx * 1.3, 84], [sx * 1.4, 118 + hop * -0.2]];
  const armL: Pt[] = act === "lift" ? [[-78, 0], [-108, -20 - lift * 24], [-70, -40 - lift * 44]] : act === "rope" ? [[-78, 0], [-112, 26], [-120, 40]] : [[-78, 0], [-104, 20 - swing * 20], [-96 - swing * 18, 44 - swing * 24]];
  const armR: Pt[] = act === "lift" ? [[78, 0], [108, -20 - lift * 24], [70, -40 - lift * 44]] : act === "rope" ? [[78, 0], [112, 26], [120, 40]] : [[78, 0], [104, 20 + swing * 20], [96 + swing * 18, 44 + swing * 24]];
  const ropeA = ((ph * 1.0) % (Math.PI * 2)) - Math.PI;
  const ropeY = 40 + Math.cos(ropeA) * 110;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {act === "jog" ? (
        <g>
          <S d={rr(-150, 128, 300, 30, 14)} fill={CB.steel} w={5} />
          {Array.from({ length: 7 }, (_, i) => {
            const bx = -140 + ((i * 46 - (f * 2.2 * speed) % 46 + 460) % 322);
            return <S key={i} d={`M${bx} 132 V154`} w={3} ink="rgba(255,250,236,0.6)" />;
          })}
          <S d={`M120 128 L150 20 L170 20`} w={7} />
        </g>
      ) : null}
      {act === "rope" && ropeY > 40 ? <S d={`M-120 40 Q0 ${ropeY + 40} 120 40`} w={4} /> : null}
      <g transform={`translate(0 ${hop})`}>
        <S d={tube(leg(-34, 1), 18, 16)} fill={CB.white} w={4.5} />
        <S d={tube(leg(34, -1), 18, 16)} fill={CB.white} w={4.5} />
        <Envelope x={0} y={0} s={1} face="proud" band={band} />
        <S d={tube(armL, 18, 15)} fill={CB.white} w={4.5} />
        <S d={tube(armR, 18, 15)} fill={CB.white} w={4.5} />
        <S d={ell(armL[2]![0], armL[2]![1], 14, 13)} fill={CB.white} w={4.5} />
        <S d={ell(armR[2]![0], armR[2]![1], 14, 13)} fill={CB.white} w={4.5} />
        {act === "lift" ? (
          <g>
            <S d={`M${armL[2]![0] - 30} ${armL[2]![1]} H${armR[2]![0] + 30}`} w={7} />
            <S d={rr(armL[2]![0] - 52, armL[2]![1] - 26, 22, 52, 5)} fill={CB.red} w={4.5} />
            <S d={rr(armR[2]![0] + 30, armR[2]![1] - 26, 22, 52, 5)} fill={CB.red} w={4.5} />
          </g>
        ) : null}
        <S d={`M96 -30 q8 14 0 22 q-8 -8 0 -22 Z`} fill={CB.cyan} w={3} />
        <S d={`M-104 -18 q8 14 0 22 q-8 -8 0 -22 Z`} fill={CB.cyan} w={3} />
      </g>
      {act === "rope" && ropeY <= 40 ? <S d={`M-120 40 Q0 ${ropeY - 60} 120 40`} w={4} /> : null}
    </g>
  );
};

export const LogoImage: React.FC<{ x: number; y: number; w: number; variant?: "color" | "white" }> = ({ x, y, w, variant = "color" }) => (
  <Only layer="ink">
    <image href={staticFile(`logos/mailinfra-logo-${variant}.svg`)} x={x} y={y} width={w} height={w * 0.25} preserveAspectRatio="xMinYMid meet" />
  </Only>
);

export const PagePaper: React.FC<{ children: ReactNode; shade?: "right" | "left" | "none" }> = ({ children, shade = "none" }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: PAGE.w, height: PAGE.h, overflow: "hidden", background: CB.paper }}>
    <Img src={staticFile(`${TEX}/paper.jpg`)} style={{ position: "absolute", left: 0, top: 0, width: PAGE.w, height: PAGE.h }} />
    <svg width={PAGE.w} height={PAGE.h} viewBox={`0 0 ${PAGE.w} ${PAGE.h}`} style={{ position: "absolute", left: 0, top: 0, overflow: "hidden" }}>
      <HalftoneDefs />
      {children}
    </svg>
    <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${staticFile(`${TEX}/paper.jpg`)})`, backgroundSize: `${PAGE.w}px ${PAGE.h}px`, mixBlendMode: "multiply", opacity: 0.55 }} />
    {shade === "right" ? <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(40,26,12,0.42) 0px, rgba(40,26,12,0.16) 26px, rgba(40,26,12,0) 80px, rgba(0,0,0,0) 940px, rgba(40,26,12,0.08) 1000px)" }} /> : null}
    {shade === "left" ? <div style={{ position: "absolute", inset: 0, background: "linear-gradient(270deg, rgba(40,26,12,0.45) 0px, rgba(40,26,12,0.16) 26px, rgba(40,26,12,0) 80px)" }} /> : null}
  </div>
);

export const Gutter: React.FC<{ open: number }> = ({ open }) =>
  open > 0 ? (
    <div style={{ position: "absolute", left: -110, top: 0, width: 220, height: PAGE.h, pointerEvents: "none", opacity: open, background: "linear-gradient(90deg, rgba(40,26,12,0) 0px, rgba(40,26,12,0.14) 60px, rgba(40,26,12,0.5) 106px, rgba(20,12,4,0.62) 110px, rgba(40,26,12,0.42) 114px, rgba(40,26,12,0.14) 150px, rgba(40,26,12,0) 220px)" }} />
  ) : (
    <div style={{ position: "absolute", left: 0, top: 0, width: 26, height: PAGE.h, pointerEvents: "none", background: "linear-gradient(90deg, rgba(40,26,12,0.35), rgba(40,26,12,0))" }} />
  );

export const PrintPage: React.FC<{ src: string; x?: number; y?: number; style?: CSSProperties }> = ({ src, x = 0, y = 0, style }) => (
  <div style={{ position: "absolute", left: x, top: y, width: PAGE.w, height: PAGE.h, backgroundImage: `url(${staticFile(src)})`, backgroundSize: `${PAGE.w}px ${PAGE.h}px`, ...style }} />
);

export const Desk: React.FC = () => <Img src={staticFile(`${TEX}/desk.jpg`)} style={{ position: "absolute", left: -1200, top: -430, width: 2400, height: 2400, transform: "scale(1.25)", transformOrigin: "1200px 1200px" }} />;

export const BookEdges: React.FC<{ open: number }> = ({ open }) => {
  const stack = (side: "r" | "l", n: number) =>
    Array.from({ length: n }, (_, i) => (
      <div
        key={`${side}${i}`}
        style={{
          position: "absolute",
          left: side === "r" ? PAGE.w + i * 2.4 - 2 : -PAGE.w - i * 2.4 - 3,
          top: 3 + i * 1.6,
          width: 5,
          height: PAGE.h - 2,
          background: i % 2 ? "#E3D5B4" : "#CDBE9C",
          borderRight: side === "r" ? "1px solid rgba(60,40,20,0.35)" : undefined,
          borderLeft: side === "l" ? "1px solid rgba(60,40,20,0.35)" : undefined,
        }}
      />
    ));
  return (
    <>
      <div style={{ position: "absolute", left: open > 0 ? -PAGE.w + 20 : 20, top: 30, width: open > 0 ? PAGE.w * 2 + 10 : PAGE.w + 20, height: PAGE.h + 10, boxShadow: "30px 46px 70px rgba(10,5,0,0.6), 8px 12px 18px rgba(10,5,0,0.4)", background: "rgba(0,0,0,0.25)" }} />
      {stack("r", 7)}
      {open > 0 ? stack("l", 6) : null}
      <div style={{ position: "absolute", left: 0, top: PAGE.h, width: PAGE.w + 16, height: 10, background: "linear-gradient(#CDBE9C, #A8977A)" }} />
    </>
  );
};

export type TurnState = { c: number; R: number; arc: number };

const turnState = (t: number, w: number, r0: number): TurnState => {
  const sm = (v: number) => {
    const x = clamp01(v);
    return x * x * (3 - 2 * x);
  };
  const c = w * (1 - t);
  const R = r0 * (0.35 + 0.65 * sm(t / 0.2)) * Math.pow(clamp01((1 - t) / 0.32), 0.75);
  return { c, R, arc: Math.PI * R };
};

const curlPoint = (s: number, c: number, R: number) => {
  if (s <= c) return { x: s };
  const arc = Math.PI * R;
  if (s < c + arc && R > 0.01) return { x: c + R * Math.sin((s - c) / R) };
  return { x: c - (s - c - arc) };
};

const Slice: React.FC<{ src: string; x: number; w: number; sx: number; style?: CSSProperties }> = ({ src, x, w, sx, style }) => (
  <div style={{ position: "absolute", left: x, top: 0, width: w, height: PAGE.h, backgroundImage: `url(${staticFile(src)})`, backgroundSize: `${PAGE.w}px ${PAGE.h}px`, backgroundPosition: `${-sx}px 0px`, backgroundRepeat: "no-repeat", ...style }} />
);

export const PageTurn: React.FC<{ t: number; front: string; back: string; r0?: number }> = ({ t, front, back, r0 = 150 }) => {
  const w = PAGE.w;
  const { c, R, arc } = turnState(t, w, r0);
  const sEnd = Math.min(w, c + arc);
  const n = Math.max(2, Math.min(20, Math.ceil((sEnd - c) / 12)));
  const fade = clamp01(R / r0) * clamp01(t * 20);
  const fronts: ReactNode[] = [];
  const backs: ReactNode[] = [];
  for (let i = 0; i < n && sEnd > c + 0.5; i++) {
    const s0 = c + ((sEnd - c) * i) / n;
    const s1 = c + ((sEnd - c) * (i + 1)) / n;
    const p0 = curlPoint(s0, c, R);
    const p1 = curlPoint(s1, c, R);
    const len = Math.max(0.01, s1 - s0);
    const a = ((s0 + s1) / 2 - c) / Math.max(R, 0.01);
    const isFront = p1.x >= p0.x;
    const left = Math.min(p0.x, p1.x);
    const k = Math.max(0.03, Math.abs(p1.x - p0.x) / len);
    const lit = isFront ? -0.5 * -Math.sin(a) + 0.86 * Math.cos(a) - 0.45 * Math.sin(Math.min(a, Math.PI / 2)) ** 2 : -0.5 * Math.sin(a) - 0.86 * Math.cos(a);
    const glow = isFront ? 0 : Math.max(0, lit - 0.6) * 1.3;
    const tone = clamp01((0.9 - lit) * 0.9);
    const ww = len + 1.4 / k;
    const el = (
      <div key={`${isFront ? "f" : "b"}${i}`} style={{ position: "absolute", left, top: 0, width: ww, height: PAGE.h, transformOrigin: "0px 0px", transform: `scaleX(${k})` }}>
        <Slice src={isFront ? front : back} x={0} w={ww} sx={isFront ? s0 : w - s1} />
        <div style={{ position: "absolute", inset: 0, backgroundImage: [glow > 0 ? `linear-gradient(rgba(255,246,228,${glow}), rgba(255,246,228,${glow}))` : null, `linear-gradient(rgba(30,18,8,${tone}), rgba(30,18,8,${tone}))`].filter(Boolean).join(", ") }} />
      </div>
    );
    if (isFront) fronts.push(el);
    else backs.push(el);
  }
  const flat = w - c - arc;
  return (
    <>
      {c > 0.5 ? <Slice src={front} x={0} w={c + 1} sx={0} /> : null}
      <div style={{ position: "absolute", left: c - 4, top: 0, width: R * 2.6 + 40, height: PAGE.h, background: `linear-gradient(90deg, rgba(30,18,8,${0.5 * fade}) 0%, rgba(30,18,8,${0.25 * fade}) 35%, rgba(30,18,8,0) 100%)` }} />
      {fronts}
      {backs}
      {flat > 0.5 ? <Slice src={back} x={2 * c + arc - w} w={flat + 1} sx={0} style={{ boxShadow: `${8 + R * 0.2}px ${12 + R * 0.3}px ${20 + R * 0.4}px rgba(30,18,8,${0.3 * clamp01(R / r0)})` }} /> : null}
    </>
  );
};

export type CamKey = { at: number; dur?: number; s: number; x: number; y: number; r?: number; drift?: number; cut?: boolean };
export type Cam = { s: number; x: number; y: number; r: number };

const held = (k: CamKey, t: number): Cam => {
  const since = Math.max(0, t - k.at - (k.dur ?? 30));
  return { s: k.s * (1 + (k.drift ?? 0.00022) * since), x: k.x, y: k.y, r: k.r ?? 0 };
};

const evalCam = (cams: CamKey[], i: number, t: number): Cam => {
  const k = cams[i]!;
  const end = held(k, t);
  if (i === 0 || k.cut || (k.dur ?? 30) <= 0) return end;
  const start = evalCam(cams, i - 1, Math.min(t, k.at));
  const p = EASE.inOut(clamp01((t - k.at) / (k.dur ?? 30)));
  return { s: start.s * (end.s / start.s) ** p, x: start.x + (end.x - start.x) * p, y: start.y + (end.y - start.y) * p, r: start.r + (end.r - start.r) * p };
};

export const camAt = (t: number, cams: CamKey[]): Cam => {
  let i = 0;
  while (i + 1 < cams.length && cams[i + 1]!.at <= t) i++;
  return evalCam(cams, i, t);
};

export const camCss = (c: Cam, dx = 0, dy = 0) => `translate(${540 + dx}px, ${960 + dy}px) scale(${c.s}) rotate(${c.r}deg) translate(${-c.x}px, ${-c.y}px)`;

export const fitRect = (r: Rect, mode: "w" | "h" | "fill" = "w", pad = 0): { s: number; x: number; y: number } => {
  const sw = 1080 / (r.w + pad * 2);
  const sh = 1920 / (r.h + pad * 2);
  return { s: mode === "w" ? sw : mode === "h" ? sh : Math.max(sw, sh), x: r.x + r.w / 2, y: r.y + r.h / 2 };
};

export const DeskLight: React.FC<{ f: number }> = ({ f }) => {
  const x = 24 + Math.sin(f / 80) * 0.6;
  const y = 14 + Math.sin(f / 103 + 1) * 0.5;
  return (
    <>
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "soft-light", background: `radial-gradient(ellipse 100% 75% at ${x}% ${y}%, rgba(255,222,165,0.8) 0%, rgba(255,200,130,0.3) 48%, rgba(255,180,100,0) 85%)` }} />
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "multiply", background: `radial-gradient(ellipse 125% 95% at ${x}% ${y}%, rgba(255,255,255,1) 38%, rgba(190,178,170,1) 100%)`, opacity: 0.7 }} />
    </>
  );
};

export const Preload: React.FC<{ extra?: string[] }> = ({ extra = [] }) => (
  <div style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
    {[`${TEX}/paper.jpg`, `${TEX}/desk.jpg`, "logos/mailinfra-logo-color.svg", ...Array.from({ length: 6 }, (_, i) => `r6/grain-${i}.png`), ...extra].map((src) => (
      <Img key={src} src={staticFile(src)} style={{ width: 1, height: 1 }} />
    ))}
  </div>
);
