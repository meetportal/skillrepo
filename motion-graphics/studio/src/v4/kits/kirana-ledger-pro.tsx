import type { FC, ReactNode } from "react";
import { random, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const K = {
  wall: "#2D5A55",
  wallDeep: "#1B3B38",
  shelf: "#5A3820",
  wood: "#8E5934",
  woodDark: "#6B3F22",
  woodLite: "#A96E44",
  grain: "rgba(58,28,10,0.30)",
  cover: "#A81F1B",
  coverDark: "#741210",
  coverLite: "#C83A2D",
  thread: "#F4ECD9",
  paper: "#F7EED8",
  paperShade: "#E6D8B8",
  edge: "#DCCDAA",
  rule: "rgba(64,92,160,0.30)",
  margin: "#D3463B",
  ink: "#1D2A5E",
  red: "#D0281C",
  green: "#178A47",
  gold: "#F0AE1E",
  goldDark: "#A9700A",
  try: "#DD6A1E",
  get: "#7148C2",
  email: "#108C85",
  skin: "#B07550",
  skinDark: "#87512F",
  skinLite: "#CF9570",
  nail: "#E8C3A4",
  sleeve: "#F2ECDF",
  sleeveShade: "#D2C7B1",
  jute: "#BE9358",
  juteDark: "#8A6534",
  steel: "#C9CDD3",
  steelDark: "#8E949C",
  slip: "#FFFFFF",
  brand: "#2870BC",
  night: "#20150F",
};

export type Pt = { x: number; y: number };
export type Cam = { x: number; y: number; z: number };
export type CamMove = { at: number; dur: number; cam: Partial<Cam>; ease?: (t: number) => number };

export const rig = (f: number, base: Cam, moves: CamMove[]): Cam => {
  let cur = { ...base };
  for (const m of moves) {
    if (f < m.at) break;
    const t = (m.ease ?? EASE.inOut)(Math.min(1, (f - m.at) / Math.max(1, m.dur)));
    const to = { ...cur, ...m.cam };
    cur = { x: cur.x + (to.x - cur.x) * t, y: cur.y + (to.y - cur.y) * t, z: cur.z + (to.z - cur.z) * t };
  }
  return cur;
};

export const toScreen = (cam: Cam, x: number, y: number) => ({ x: (x - cam.x) * cam.z + 540, y: (y - cam.y) * cam.z + 960 });

export const shakeAt = (f: number, at: number, amp: number, len = 14) => {
  if (f < at || f > at + len) return { x: 0, y: 0 };
  const t = f - at;
  const k = Math.exp(-t / (len / 3));
  return { x: Math.sin(t * 2.1) * amp * k, y: Math.cos(t * 2.7) * amp * 0.6 * k };
};

export const World: FC<{ cam: Cam; shake?: Pt; children: ReactNode }> = ({ cam, shake = { x: 0, y: 0 }, children }) => (
  <g transform={`translate(${540 + shake.x} ${960 + shake.y}) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>{children}</g>
);

let measureCtx: CanvasRenderingContext2D | null = null;
const measured = new Map<string, number>();
export const textW = (text: string, size: number, weight = 700, family = FONT.hand) => {
  const key = `${text}|${size}|${weight}|${family}`;
  const hit = measured.get(key);
  if (hit !== undefined) return hit;
  if (!measureCtx && typeof document !== "undefined") measureCtx = document.createElement("canvas").getContext("2d");
  let wv = text.length * size * 0.5;
  if (measureCtx) {
    measureCtx.font = `${weight} ${size}px "${family}"`;
    wv = measureCtx.measureText(text).width;
  }
  measured.set(key, wv);
  return wv;
};

export const letterXs = (text: string, size: number, weight = 700) => {
  const xs: number[] = [];
  let x = 0;
  for (const ch of [...text]) {
    xs.push(x);
    x += textW(ch, size, weight);
  }
  xs.push(x);
  return xs;
};

const jit = (seed: string, i: number) => random(`${seed}-${i}`) * 2 - 1;

export const polyLen = (pts: Pt[]) => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p.x - pts[i]!.x, p.y - pts[i]!.y), 0);

export const polyAt = (pts: Pt[], t: number): Pt => {
  const total = polyLen(pts);
  let left = Math.max(0, Math.min(1, t)) * total;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    if (left <= d || i === pts.length - 1) {
      const k = d === 0 ? 0 : Math.min(1, left / d);
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    }
    left -= d;
  }
  return pts[pts.length - 1]!;
};

export const curve = (a: Pt, b: Pt, bend = 0, n = 14, seed = "c", wob = 0): Pt[] => {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const nx = -(b.y - a.y) / len;
  const ny = (b.x - a.x) / len;
  const cx = mx + nx * bend;
  const cy = my + ny * bend;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    const w = i === 0 || i === n ? 0 : jit(seed, i) * wob;
    return { x: u * u * a.x + 2 * u * t * cx + t * t * b.x + nx * w, y: u * u * a.y + 2 * u * t * cy + t * t * b.y + ny * w };
  });
};

export type TextMark = { kind: "text"; id: string; text: string; x: number; y: number; size: number; color: string; at: number; dur: number; rot?: number; weight?: number; halo?: boolean };
export type LineMark = { kind: "line"; id: string; pts: Pt[]; color: string; width: number; at: number; dur: number; silent?: boolean };
export type Mark = TextMark | LineMark;

export const markP = (m: Mark, f: number) => (m.dur <= 0 ? (f >= m.at ? 1 : 0) : Math.max(0, Math.min(1, (f - m.at) / m.dur)));

const rotPt = (p: Pt, o: Pt, deg: number): Pt => {
  const r = (deg * Math.PI) / 180;
  const dx = p.x - o.x;
  const dy = p.y - o.y;
  return { x: o.x + dx * Math.cos(r) - dy * Math.sin(r), y: o.y + dx * Math.sin(r) + dy * Math.cos(r) };
};

export const markTip = (m: Mark, p: number): Pt => {
  if (m.kind === "line") return polyAt(m.pts, p);
  const w = textW(m.text, m.size, m.weight ?? 700);
  return rotPt({ x: m.x + w * p, y: m.y - m.size * 0.22 }, { x: m.x, y: m.y }, m.rot ?? 0);
};

export const InkText: FC<{ m: TextMark; p: number }> = ({ m, p }) => {
  if (p <= 0) return null;
  const weight = m.weight ?? 700;
  const xs = letterXs(m.text, m.size, weight);
  const w = xs[xs.length - 1]!;
  const clipId = `kl-clip-${m.id}`;
  return (
    <g transform={`rotate(${m.rot ?? 0} ${m.x} ${m.y})`}>
      <clipPath id={clipId}>
        <rect x={m.x - m.size * 0.4} y={m.y - m.size * 1.4} width={p >= 0.999 ? w + m.size : m.size * 0.4 + w * p} height={m.size * 2} />
      </clipPath>
      <g clipPath={`url(#${clipId})`} fontFamily={FONT.hand} fontWeight={weight} fill={m.color} stroke={m.halo ? K.paper : "none"} strokeWidth={m.halo ? m.size * 0.14 : 0} strokeLinejoin="round" paintOrder="stroke">
        {[...m.text].map((ch, i) => {
          const gx = m.x + xs[i]! + jit(`${m.id}x`, i) * m.size * 0.012;
          const gy = m.y + (jit(`${m.id}y`, i) * 0.03 + Math.sin(i * 0.8 + random(m.id) * 6) * 0.016) * m.size;
          return (
            <text key={i} x={0} y={0} fontSize={m.size} transform={`translate(${gx.toFixed(2)} ${gy.toFixed(2)}) rotate(${(jit(`${m.id}r`, i) * 3.4).toFixed(2)}) scale(${(1 + jit(`${m.id}w`, i) * 0.03).toFixed(3)} ${(1 + jit(`${m.id}h`, i) * 0.06).toFixed(3)})`}>
              {ch}
            </text>
          );
        })}
      </g>
    </g>
  );
};

const pathD = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

export const InkLine: FC<{ m: LineMark; p: number }> = ({ m, p }) => {
  if (p <= 0) return null;
  return <path d={pathD(m.pts)} fill="none" stroke={m.color} strokeWidth={m.width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />;
};

export const Ink: FC<{ marks: Mark[]; f: number }> = ({ marks, f }) => (
  <g>
    {marks.map((m) => {
      const p = markP(m, f);
      return m.kind === "text" ? <InkText key={m.id} m={m} p={p} /> : <InkLine key={m.id} m={m} p={p} />;
    })}
  </g>
);

export const tallyMarks = (id: string, x: number, y: number, n: number, at: number, dur: number, color = K.ink, h = 52, gap = 13, groupGap = 30, width = 5.5): LineMark[] => {
  const out: LineMark[] = [];
  const step = dur / Math.max(1, n);
  let cx = x;
  for (let i = 0; i < n; i++) {
    const inGroup = i % 5;
    const t0 = at + i * step;
    if (inGroup < 4) {
      const lean = jit(`${id}l`, i) * 4;
      out.push({ kind: "line", id: `${id}-${i}`, pts: curve({ x: cx + lean, y: y - h }, { x: cx - lean, y }, jit(`${id}b`, i) * 3, 4), color, width, at: t0, dur: Math.max(1, step * 0.8), silent: true });
      cx += gap;
    } else {
      const gx = cx - gap * 4;
      out.push({ kind: "line", id: `${id}-${i}`, pts: curve({ x: gx - 10, y: y - h * 0.2 }, { x: cx + 4, y: y - h * 0.82 }, 3, 4), color, width, at: t0, dur: Math.max(1, step * 0.8), silent: true });
      cx += groupGap;
    }
  }
  return out;
};

export const tickMark = (id: string, x: number, y: number, s: number, at: number, dur: number, color = K.green, width = 8): LineMark => ({
  kind: "line",
  id,
  pts: [...curve({ x: x - s * 0.5, y: y - s * 0.08 }, { x: x - s * 0.14, y: y + s * 0.34 }, 2, 4), ...curve({ x: x - s * 0.14, y: y + s * 0.34 }, { x: x + s * 0.6, y: y - s * 0.56 }, -6, 8).slice(1)],
  color,
  width,
  at,
  dur,
});

export const crossMarks = (id: string, box: { x0: number; y0: number; x1: number; y1: number }, at: number, dur: number, color = K.red, width = 22): LineMark[] => [
  { kind: "line", id: `${id}-a`, pts: curve({ x: box.x0, y: box.y0 }, { x: box.x1, y: box.y1 }, 30, 18, `${id}a`, 4), color, width, at, dur },
  { kind: "line", id: `${id}-b`, pts: curve({ x: box.x1, y: box.y0 }, { x: box.x0, y: box.y1 }, -26, 18, `${id}b`, 4), color, width, at: at + dur + 3, dur },
];

export const underline = (id: string, x0: number, x1: number, y: number, at: number, dur: number, color = K.ink, width = 6, bend = 6): LineMark => ({ kind: "line", id, pts: curve({ x: x0, y }, { x: x1, y: y - 4 }, bend, 16, id, 1.5), color, width, at, dur });

export const textMark = (id: string, text: string, x: number, y: number, size: number, at: number, opts: Partial<TextMark> = {}): TextMark => {
  return { kind: "text", id, text, x, y, size, color: K.ink, at, dur: Math.max(4, Math.round(text.length * 1.5)), ...opts };
};

export type PenState = { x: number; y: number; down: boolean; color: string };

export const penAt = (marks: Mark[], f: number, rest: Pt, travel = 10): PenState => {
  const list = marks.filter((m) => m.dur > 0).sort((a, b) => a.at - b.at);
  const active = list.filter((m) => f >= m.at && f <= m.at + m.dur);
  if (active.length) {
    const m = active[active.length - 1]!;
    const tip = markTip(m, markP(m, f));
    return { ...tip, down: true, color: m.color };
  }
  const prev = [...list].reverse().find((m) => m.at + m.dur < f);
  const next = list.find((m) => m.at > f);
  const from = prev ? markTip(prev, 1) : rest;
  const color = (next ?? prev)?.color ?? K.ink;
  const gapStart = prev ? prev.at + prev.dur : -1e9;
  const away = !next || next.at - gapStart > 24;
  const t1 = away && prev ? EASE.inOut(Math.max(0, Math.min(1, (f - gapStart - 2) / 12))) : prev ? 0 : 1;
  const a = { x: from.x + (rest.x - from.x) * t1, y: from.y + (rest.y - from.y) * t1 };
  if (!next) return { ...a, down: false, color };
  const start = markTip(next, 0);
  const span = Math.min(away ? 16 : travel, next.at - gapStart);
  const t2 = EASE.inOut(Math.max(0, Math.min(1, 1 - (next.at - f) / Math.max(1, span))));
  return { x: a.x + (start.x - a.x) * t2, y: a.y + (start.y - a.y) * t2, down: false, color };
};

export const PenHand: FC<{ x: number; y: number; down?: boolean; ink?: string; s?: number; f?: number }> = ({ x, y, down = true, ink = K.ink, s = 1.25, f = 0 }) => {
  const lift = down ? 0 : 1;
  const bob = Math.sin(f / 9) * 1.5;
  const hand = (shadow: boolean) => {
    const fill = (c: string) => (shadow ? "rgba(30,14,4,0.32)" : c);
    return (
      <g>
        <path d="M200 80 L760 620 L980 420 L330 -40 Z" fill={fill(K.sleeve)} />
        {!shadow ? <path d="M330 -40 L980 420 L940 470 L300 10 Z" fill={K.sleeveShade} opacity={0.7} /> : null}
        {!shadow ? <path d="M250 60 L860 560" stroke={K.sleeveShade} strokeWidth={6} opacity={0.8} /> : null}
        {!shadow ? <path d="M300 40 L900 500" stroke={K.sleeveShade} strokeWidth={4} opacity={0.6} /> : null}
        <path d="M196 92 Q262 -2 344 -30 L374 18 Q300 60 236 140 Z" fill={fill("#E4DBC8")} />
        <path d="M150 120 Q120 60 150 10 Q190 -40 250 -30 Q320 -10 330 40 Q330 110 270 150 Q200 175 150 120 Z" fill={fill(K.skin)} />
        <path d="M168 -6 Q110 -40 70 -52 Q44 -58 40 -40 Q40 -24 64 -16 Q110 0 150 30 Z" fill={fill(K.skin)} />
        <path d="M186 12 Q120 -6 52 -18 Q30 -20 30 -4 Q32 12 54 14 Q120 26 176 50 Z" fill={fill(K.skinLite)} />
        <path d="M190 60 Q140 52 96 40 Q76 36 72 52 Q72 68 94 72 Q140 84 186 96 Z" fill={fill(K.skin)} />
        <path d="M196 100 Q160 100 128 96 Q108 96 108 112 Q110 128 130 128 Q166 132 200 130 Z" fill={fill(K.skinDark)} />
        <path d="M212 132 Q186 140 162 140 Q146 142 148 156 Q152 168 168 166 Q196 164 222 156 Z" fill={fill(K.skinDark)} />
        {!shadow ? (
          <g>
            <path d="M44 -10 Q36 -4 40 6" stroke={K.nail} strokeWidth={8} strokeLinecap="round" fill="none" />
            <path d="M62 -44 Q52 -42 52 -32" stroke={K.nail} strokeWidth={7} strokeLinecap="round" fill="none" />
            <path d="M190 -24 Q250 -26 300 6" stroke={K.skinLite} strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.55} />
            <path d="M120 2 Q100 0 84 -4" stroke={K.skinDark} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.5} />
          </g>
        ) : null}
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y + bob * lift}) scale(${s})`}>
      <g transform={`translate(${16 + lift * 18} ${22 + lift * 24})`}>{hand(true)}</g>
      <line x1={8 + lift * 18} y1={10 + lift * 22} x2={196} y2={-150} stroke="rgba(30,14,4,0.3)" strokeWidth={14} strokeLinecap="round" />
      <g transform={`translate(${-lift * 4} ${-lift * 10})`}>
        <path d="M0 0 L10 -16 L22 -6 Z" fill="#B8B1A2" />
        <path d="M2 -2 L6 -8 L10 -4 Z" fill={ink} />
        <path d="M12 -12 L170 -150 Q182 -160 192 -150 Q200 -140 190 -128 L28 4 Z" fill={ink} />
        <path d="M16 -14 L172 -148" stroke="rgba(255,255,255,0.35)" strokeWidth={4} strokeLinecap="round" />
        <path d="M120 -96 L176 -146 Q186 -152 192 -146 L136 -94 Z" fill="#E9E4D8" opacity={0.9} />
        {hand(false)}
      </g>
    </g>
  );
};

export const BackWall: FC<{ x0: number; x1: number; y0: number; y1: number }> = ({ x0, x1, y0, y1 }) => (
  <g>
    <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={K.wall} />
    {Array.from({ length: Math.ceil((x1 - x0) / 140) + 1 }, (_, i) => {
      const gx = Math.floor(x0 / 140) * 140 + i * 140;
      return <rect key={i} x={gx} y={y0} width={3} height={y1 - y0} fill={K.wallDeep} opacity={0.4} />;
    })}
    <rect x={x0} y={y1 - 40} width={x1 - x0} height={40} fill={K.shelf} />
    <rect x={x0} y={y1 - 40} width={x1 - x0} height={8} fill="#7A5232" />
  </g>
);

export const Counter: FC<{ x0: number; x1: number; y0: number; y1: number }> = ({ x0, x1, y0, y1 }) => {
  const plank = 190;
  const i0 = Math.floor(y0 / plank);
  const i1 = Math.ceil(y1 / plank);
  return (
    <g clipPath="url(#kl-counter)">
      <clipPath id="kl-counter">
        <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} />
      </clipPath>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={K.wood} />
      {Array.from({ length: i1 - i0 }, (_, k) => {
        const i = i0 + k;
        const py = i * plank;
        const tone = random(`pl${i}`);
        return (
          <g key={i}>
            <rect x={x0} y={py} width={x1 - x0} height={plank} fill={tone > 0.5 ? K.woodLite : K.woodDark} opacity={0.18 + tone * 0.16} />
            {Array.from({ length: 6 }, (_, g) => {
              const gy = py + 20 + g * 28 + random(`gy${i}-${g}`) * 10;
              const amp = 4 + random(`ga${i}-${g}`) * 8;
              const ph = random(`gp${i}-${g}`) * 6;
              const pts = Array.from({ length: 17 }, (_, s) => {
                const x = -1600 + s * 250;
                return `${s ? "L" : "M"}${x} ${(gy + Math.sin(s * 0.7 + ph) * amp).toFixed(1)}`;
              }).join(" ");
              return <path key={g} d={pts} stroke={K.grain} strokeWidth={2 + random(`gw${i}-${g}`) * 2.5} fill="none" />;
            })}
            <rect x={x0} y={py + plank - 5} width={x1 - x0} height={5} fill="rgba(40,18,6,0.45)" />
          </g>
        );
      })}
    </g>
  );
};

export type JarFill = "toffee" | "chana" | "biscuit" | "mint" | "saunf";

const CANDY = ["#E2382B", "#F2B320", "#2E9D5B", "#E8772A", "#3B6FC9", "#C2307A"];

const JarContents: FC<{ kind: JarFill; x0: number; y0: number; w: number; h: number; seed: string }> = ({ kind, x0, y0, w, h, seed }) => {
  const items: ReactNode[] = [];
  if (kind === "toffee") {
    const cols = Math.floor(w / 46);
    const rows = Math.floor(h / 32);
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const x = x0 + 24 + c * 46 + (r % 2) * 20 + jit(`${seed}x`, i) * 6;
        const y = y0 + h - 18 - r * 32 + jit(`${seed}y`, i) * 4;
        const col = CANDY[Math.floor(random(`${seed}c${i}`) * CANDY.length)]!;
        const rot = jit(`${seed}r`, i) * 40;
        items.push(
          <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
            <path d="M-26 -9 L-16 0 L-26 9 Z M26 -9 L16 0 L26 9 Z" fill={col} opacity={0.85} />
            <ellipse cx={0} cy={0} rx={17} ry={12} fill={col} />
            <ellipse cx={-5} cy={-4} rx={6} ry={3.5} fill="#FFFFFF" opacity={0.55} />
          </g>,
        );
      }
  } else if (kind === "biscuit") {
    const rows = Math.floor(h / 30);
    for (let r = 0; r < rows; r++) {
      const off = jit(`${seed}o`, r) * 10;
      items.push(
        <g key={r}>
          <rect x={x0 + 14 + off} y={y0 + h - 30 - r * 30} width={w - 28} height={26} rx={12} fill={r % 2 ? "#C8873F" : "#B87534"} />
          {Array.from({ length: 5 }, (_, k) => (
            <circle key={k} cx={x0 + 40 + off + k * ((w - 80) / 4)} cy={y0 + h - 17 - r * 30} r={3} fill="#7C4718" />
          ))}
        </g>,
      );
    }
  } else {
    const r0 = kind === "chana" ? 11 : kind === "mint" ? 15 : 7;
    const pal = kind === "chana" ? ["#E6B33C", "#D49A2A", "#F1C65A"] : kind === "mint" ? ["#FFFFFF", "#F6C7D6", "#FCE9EF"] : ["#7DA04A", "#9BBE5F", "#5F8436"];
    const step = r0 * 1.8;
    const cols = Math.floor(w / step);
    const rows = Math.floor(h / (step * 0.86));
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const x = x0 + r0 + c * step + (r % 2) * (step / 2) + jit(`${seed}x`, i) * 2;
        const y = y0 + h - r0 - r * step * 0.86;
        const col = pal[Math.floor(random(`${seed}c${i}`) * pal.length)]!;
        items.push(kind === "saunf" ? <ellipse key={i} cx={x} cy={y} rx={r0 * 1.3} ry={r0 * 0.6} fill={col} transform={`rotate(${jit(`${seed}r`, i) * 60} ${x} ${y})`} /> : <circle key={i} cx={x} cy={y} r={r0} fill={col} stroke="rgba(80,40,10,0.18)" strokeWidth={1.5} />);
      }
  }
  return <g>{items}</g>;
};

export const Jar: FC<{ x: number; base: number; w: number; h: number; lid: string; fill: JarFill; label: string; level?: number; seed: string }> = ({ x, base, w, h, lid, fill, label, level = 0.78, seed }) => {
  const top = base - h;
  const neckW = w * 0.74;
  const bodyTop = top + 90;
  const clip = `kl-jar-${seed}`;
  const contentH = (base - bodyTop) * level;
  return (
    <g>
      <ellipse cx={x + 30} cy={base + 6} rx={w * 0.55} ry={22} fill="rgba(20,10,4,0.35)" />
      <clipPath id={clip}>
        <rect x={x - w / 2 + 6} y={bodyTop} width={w - 12} height={base - bodyTop - 6} rx={46} />
      </clipPath>
      <rect x={x - w / 2} y={bodyTop - 8} width={w} height={base - bodyTop + 8} rx={52} fill="rgba(200,228,236,0.22)" stroke="rgba(255,255,255,0.7)" strokeWidth={5} />
      <g clipPath={`url(#${clip})`}>
        <JarContents kind={fill} x0={x - w / 2 + 6} y0={base - 6 - contentH} w={w - 12} h={contentH} seed={seed} />
        <rect x={x - w / 2} y={bodyTop} width={w} height={base - bodyTop} fill="rgba(170,215,225,0.12)" />
      </g>
      <rect x={x - w / 2 + 22} y={bodyTop + 26} width={28} height={base - bodyTop - 70} rx={14} fill="#FFFFFF" opacity={0.42} />
      <rect x={x + w / 2 - 40} y={bodyTop + 40} width={12} height={base - bodyTop - 110} rx={6} fill="#FFFFFF" opacity={0.25} />
      <rect x={x - neckW / 2} y={top + 46} width={neckW} height={50} fill="rgba(200,228,236,0.3)" stroke="rgba(255,255,255,0.7)" strokeWidth={4} />
      <rect x={x - w * 0.42} y={top} width={w * 0.84} height={64} rx={12} fill={lid} />
      {Array.from({ length: 7 }, (_, k) => (
        <rect key={k} x={x - w * 0.42 + 12 + k * ((w * 0.84 - 24) / 6) - 3} y={top + 8} width={6} height={48} fill="rgba(0,0,0,0.16)" />
      ))}
      <rect x={x - w * 0.42} y={top} width={w * 0.84} height={14} rx={7} fill="#FFFFFF" opacity={0.3} />
      <rect x={x - w * 0.32} y={bodyTop + 90} width={w * 0.64} height={86} rx={8} fill="#F7EED8" stroke="#C9B48A" strokeWidth={3} />
      <text x={x} y={bodyTop + 150} fontFamily={FONT.hand} fontWeight={700} fontSize={50} fill={K.red} textAnchor="middle">
        {label}
      </text>
    </g>
  );
};

export const JARS: { fill: JarFill; lid: string; label: string }[] = [
  { fill: "toffee", lid: "#D6382B", label: "Toffee" },
  { fill: "chana", lid: "#F0B323", label: "Chana" },
  { fill: "biscuit", lid: "#2F6FC2", label: "Biscuit" },
  { fill: "mint", lid: "#2E9D5B", label: "Mint" },
  { fill: "saunf", lid: "#E8772A", label: "Saunf" },
  { fill: "toffee", lid: "#7A44B8", label: "Toffee" },
];

export const JarRow: FC<{ x0: number; base: number; n?: number; w?: number; gap?: number; h?: number }> = ({ x0, base, n = 6, w = 300, gap = 26, h = 620 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const j = JARS[i % JARS.length]!;
      return <Jar key={i} x={x0 + i * (w + gap)} base={base} w={w} h={h - (i % 2) * 40} lid={j.lid} fill={j.fill} label={j.label} seed={`jar${i}`} />;
    })}
  </g>
);

export const Sack: FC<{ x: number; y: number; r: number; grain: "rice" | "dal" | "sugar"; seed: string }> = ({ x, y, r, grain, seed }) => {
  const pal = grain === "rice" ? ["#FBF6EA", "#EEE4CF", "#FFFFFF"] : grain === "dal" ? ["#E9A423", "#D88E16", "#F4BE4A"] : ["#FFFFFF", "#F1EEE8", "#E6E1D8"];
  const gr = grain === "dal" ? 9 : 6;
  const n = Math.floor((r * r) / (gr * gr * 1.1));
  return (
    <g>
      <ellipse cx={x + 26} cy={y + 34} rx={r * 1.12} ry={r * 1.02} fill="rgba(20,10,4,0.4)" />
      <ellipse cx={x} cy={y} rx={r * 1.12} ry={r} fill={K.jute} />
      {Array.from({ length: 22 }, (_, k) => (
        <path key={k} d={`M${x - r * 1.1} ${y - r + k * (r / 11)} L${x + r * 1.1} ${y - r + k * (r / 11) + 6}`} stroke={K.juteDark} strokeWidth={3} opacity={0.35} />
      ))}
      <ellipse cx={x} cy={y} rx={r * 1.12} ry={r} fill="none" stroke={K.juteDark} strokeWidth={10} />
      <ellipse cx={x} cy={y} rx={r * 0.86} ry={r * 0.76} fill={pal[0]} stroke="#7A5428" strokeWidth={6} />
      <clipPath id={`kl-sack-${seed}`}>
        <ellipse cx={x} cy={y} rx={r * 0.84} ry={r * 0.74} />
      </clipPath>
      <g clipPath={`url(#kl-sack-${seed})`}>
        {Array.from({ length: n }, (_, i) => {
          const a = random(`${seed}a${i}`) * Math.PI * 2;
          const d = Math.sqrt(random(`${seed}d${i}`));
          return <ellipse key={i} cx={x + Math.cos(a) * d * r * 0.86} cy={y + Math.sin(a) * d * r * 0.76} rx={gr} ry={gr * (grain === "rice" ? 0.5 : 0.9)} fill={pal[i % 3]} transform={`rotate(${random(`${seed}r${i}`) * 180} ${x + Math.cos(a) * d * r * 0.86} ${y + Math.sin(a) * d * r * 0.76})`} />;
        })}
        <ellipse cx={x - r * 0.3} cy={y - r * 0.3} rx={r * 0.5} ry={r * 0.3} fill="#FFFFFF" opacity={0.18} />
      </g>
      <g transform={`translate(${x + r * 0.2} ${y + r * 0.05}) rotate(-30)`}>
        <ellipse cx={0} cy={0} rx={r * 0.32} ry={r * 0.22} fill={K.steel} stroke={K.steelDark} strokeWidth={5} />
        <ellipse cx={-6} cy={-6} rx={r * 0.18} ry={r * 0.1} fill="#FFFFFF" opacity={0.5} />
        <rect x={r * 0.28} y={-12} width={r * 0.7} height={24} rx={12} fill={K.steelDark} />
      </g>
    </g>
  );
};

export const ChaiGlass: FC<{ x: number; y: number; r?: number; f?: number }> = ({ x, y, r = 110, f = 0 }) => (
  <g>
    <circle cx={x + 22} cy={y + 30} r={r * 1.04} fill="rgba(30,14,4,0.3)" />
    <circle cx={x} cy={y} r={r} fill="rgba(235,245,248,0.55)" stroke="rgba(255,255,255,0.9)" strokeWidth={8} />
    {Array.from({ length: 14 }, (_, k) => {
      const a = (k / 14) * Math.PI * 2;
      return <line key={k} x1={x + Math.cos(a) * r * 0.8} y1={y + Math.sin(a) * r * 0.8} x2={x + Math.cos(a) * r * 0.98} y2={y + Math.sin(a) * r * 0.98} stroke="rgba(255,255,255,0.7)" strokeWidth={5} />;
    })}
    <circle cx={x} cy={y} r={r * 0.78} fill="#B9773C" />
    <circle cx={x} cy={y} r={r * 0.78} fill="none" stroke="#E7C394" strokeWidth={6} opacity={0.8} />
    <ellipse cx={x - r * 0.22 + Math.sin(f / 20) * 4} cy={y - r * 0.25} rx={r * 0.3} ry={r * 0.14} fill="#F3D6AE" opacity={0.45} />
    <path d={`M${x - r * 0.7} ${y - r * 0.5} A ${r * 0.9} ${r * 0.9} 0 0 1 ${x + r * 0.2} ${y - r * 0.9}`} stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.6} strokeLinecap="round" />
  </g>
);

export const Spectacles: FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = -12, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <g transform="translate(14 18)" opacity={0.3}>
      <ellipse cx={-90} cy={0} rx={78} ry={60} fill="none" stroke="#1C0E06" strokeWidth={16} />
      <ellipse cx={90} cy={0} rx={78} ry={60} fill="none" stroke="#1C0E06" strokeWidth={16} />
    </g>
    <ellipse cx={-90} cy={0} rx={78} ry={60} fill="rgba(210,230,240,0.28)" stroke="#2A1A12" strokeWidth={12} />
    <ellipse cx={90} cy={0} rx={78} ry={60} fill="rgba(210,230,240,0.28)" stroke="#2A1A12" strokeWidth={12} />
    <path d="M-14 -10 Q0 -26 14 -10" stroke="#2A1A12" strokeWidth={10} fill="none" />
    <path d="M-166 -8 L-210 140" stroke="#2A1A12" strokeWidth={10} strokeLinecap="round" />
    <path d="M166 -8 L200 150" stroke="#2A1A12" strokeWidth={10} strokeLinecap="round" />
    <path d="M-120 -36 Q-100 -46 -76 -40" stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.7} strokeLinecap="round" />
    <path d="M60 -36 Q80 -46 104 -40" stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.7} strokeLinecap="round" />
  </g>
);

export const ChitSpike: FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 120 }) => (
  <g>
    <circle cx={x + 20} cy={y + 26} r={r * 1.05} fill="rgba(30,14,4,0.3)" />
    {Array.from({ length: 6 }, (_, k) => (
      <rect key={k} x={x - r * 0.9} y={y - r * 0.62} width={r * 1.8} height={r * 1.24} rx={6} fill={k % 2 ? "#F7EED8" : "#FFFDF6"} stroke="#CDBB93" strokeWidth={3} transform={`rotate(${k * 29 - 60} ${x} ${y})`} />
    ))}
    {[0, 1, 2].map((k) => (
      <line key={k} x1={x - r * 0.6} y1={y - r * 0.3 + k * 40} x2={x + r * 0.5} y2={y - r * 0.32 + k * 40} stroke={K.ink} strokeWidth={6} strokeLinecap="round" opacity={0.75} transform={`rotate(32 ${x} ${y})`} />
    ))}
    <circle cx={x} cy={y} r={22} fill={K.steel} stroke={K.steelDark} strokeWidth={5} />
    <circle cx={x - 6} cy={y - 6} r={7} fill="#FFFFFF" opacity={0.7} />
  </g>
);

export const PAGE = { top: -760, bottom: 760, lx0: -720, lx1: -20, rx0: 20, rx1: 720, line: 70, firstLine: -612 };

export const Page: FC<{ side: "left" | "right"; column?: boolean; lastLine?: number; children?: ReactNode }> = ({ side, column = true, lastLine, children }) => {
  const x0 = side === "left" ? PAGE.lx0 : PAGE.rx0;
  const x1 = side === "left" ? PAGE.lx1 : PAGE.rx1;
  const w = x1 - x0;
  const g = `kl-page-${side}`;
  const lines: number[] = [];
  for (let y = PAGE.firstLine; y < PAGE.bottom - 20; y += PAGE.line) lines.push(y);
  const marginX = side === "left" ? x0 + 80 : x0 + 80;
  const colX = x1 - 160;
  return (
    <g>
      <defs>
        <linearGradient id={g} x1={side === "left" ? "1" : "0"} y1="0" x2={side === "left" ? "0" : "1"} y2="0">
          <stop offset="0" stopColor={K.paperShade} />
          <stop offset="0.09" stopColor={K.paper} />
          <stop offset="1" stopColor={K.paper} />
        </linearGradient>
      </defs>
      <rect x={x0} y={PAGE.top} width={w} height={PAGE.bottom - PAGE.top} fill={`url(#${g})`} />
      {Array.from({ length: 40 }, (_, i) => (
        <circle key={i} cx={x0 + random(`${side}fx${i}`) * w} cy={PAGE.top + random(`${side}fy${i}`) * 1500} r={1.5 + random(`${side}fr${i}`) * 2} fill="#B9A67E" opacity={0.35} />
      ))}
      {lines.map((y) => (
        <line key={y} x1={x0 + 14} y1={y} x2={x1 - 14} y2={y} stroke={K.rule} strokeWidth={2.5} />
      ))}
      <line x1={marginX} y1={PAGE.top + 10} x2={marginX} y2={PAGE.bottom - 10} stroke={K.margin} strokeWidth={3} opacity={0.75} />
      <line x1={marginX + 8} y1={PAGE.top + 10} x2={marginX + 8} y2={PAGE.bottom - 10} stroke={K.margin} strokeWidth={2} opacity={0.6} />
      {column ? <line x1={colX} y1={PAGE.top + 10} x2={colX} y2={PAGE.bottom - 10} stroke={K.margin} strokeWidth={3} opacity={0.75} /> : null}
      {lastLine !== undefined ? (
        <g>
          <line x1={x0 + 20} y1={lastLine} x2={x1 - 20} y2={lastLine} stroke={K.margin} strokeWidth={4} />
          <line x1={x0 + 20} y1={lastLine + 12} x2={x1 - 20} y2={lastLine + 12} stroke={K.margin} strokeWidth={4} />
        </g>
      ) : null}
      {children}
    </g>
  );
};

export const Ledger: FC<{ left: ReactNode; right: ReactNode; flip?: number }> = ({ left, right, flip = 1 }) => {
  const sx = Math.max(0.02, flip);
  return (
    <g>
      <rect x={-760 + 40} y={PAGE.top - 30 + 50} width={1520} height={PAGE.bottom - PAGE.top + 60} rx={26} fill="rgba(25,10,2,0.42)" />
      <rect x={-760} y={PAGE.top - 30} width={1520} height={PAGE.bottom - PAGE.top + 60} rx={24} fill={K.cover} />
      {Array.from({ length: 64 }, (_, i) => (
        <line key={i} x1={-760} y1={PAGE.top - 30 + i * 25} x2={760} y2={PAGE.top - 30 + i * 25} stroke={K.coverDark} strokeWidth={2} opacity={0.25} />
      ))}
      <rect x={-760} y={PAGE.top - 30} width={1520} height={PAGE.bottom - PAGE.top + 60} rx={24} fill="none" stroke={K.coverDark} strokeWidth={8} />
      <rect x={-752} y={PAGE.top - 22} width={1504} height={10} rx={5} fill={K.coverLite} opacity={0.6} />
      {[0, 1, 2, 3].map((k) => (
        <g key={k}>
          <rect x={PAGE.lx0 + 4 - k * 4} y={PAGE.top + 6 + k * 5} width={PAGE.lx1 - PAGE.lx0} height={PAGE.bottom - PAGE.top} fill={K.edge} stroke="#C4B28A" strokeWidth={1.5} />
          <rect x={PAGE.rx0 + 4 + k * 4} y={PAGE.top + 6 + k * 5} width={PAGE.rx1 - PAGE.rx0} height={PAGE.bottom - PAGE.top} fill={K.edge} stroke="#C4B28A" strokeWidth={1.5} />
        </g>
      ))}
      <rect x={PAGE.lx0} y={PAGE.top} width={PAGE.lx1 - PAGE.lx0} height={PAGE.bottom - PAGE.top} fill={K.paper} />
      <g transform={`translate(${PAGE.lx1} 0) scale(${sx} 1) translate(${-PAGE.lx1} 0)`}>
        {left}
        {flip < 1 ? <rect x={PAGE.lx0} y={PAGE.top} width={PAGE.lx1 - PAGE.lx0} height={PAGE.bottom - PAGE.top} fill="#3A2210" opacity={0.35 * (1 - flip)} /> : null}
      </g>
      {right}
      <rect x={-22} y={PAGE.top} width={44} height={PAGE.bottom - PAGE.top} fill="url(#kl-gutter)" />
      <defs>
        <linearGradient id="kl-gutter" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="rgba(90,60,20,0)" />
          <stop offset="0.5" stopColor="rgba(90,60,20,0.42)" />
          <stop offset="1" stopColor="rgba(90,60,20,0)" />
        </linearGradient>
      </defs>
      {Array.from({ length: 12 }, (_, k) => (
        <g key={k}>
          <line x1={0} y1={PAGE.top + 50 + k * 128} x2={0} y2={PAGE.top + 96 + k * 128} stroke={K.thread} strokeWidth={7} strokeLinecap="round" />
          <circle cx={0} cy={PAGE.top + 50 + k * 128} r={4} fill="#9C8A6A" />
        </g>
      ))}
      {flip < 1 ? <rect x={PAGE.lx1 - (PAGE.lx1 - PAGE.lx0) * sx - 60} y={PAGE.top} width={60} height={PAGE.bottom - PAGE.top} fill="rgba(40,20,5,0.25)" /> : null}
    </g>
  );
};

export const Tab: FC<{ x: number; y: number; color: string; p: number; h?: number }> = ({ x, y, color, p, h = 96 }) => {
  if (p <= 0) return null;
  const out = 70 * Math.min(1.08, p);
  return (
    <g>
      <rect x={x - 20 + 10} y={y + 10} width={out + 20} height={h} rx={12} fill="rgba(20,10,2,0.3)" />
      <rect x={x - 20} y={y} width={out + 20} height={h} rx={12} fill={color} />
      <rect x={x - 20} y={y} width={out + 20} height={14} rx={7} fill="#FFFFFF" opacity={0.25} />
    </g>
  );
};

export const Star: FC<{ x: number; y: number; r: number; fill: number; outline: number; color?: string }> = ({ x, y, r, fill, outline, color = K.gold }) => {
  if (outline <= 0) return null;
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.46 : r;
    return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ");
  const s = fill > 0 ? 0.6 + 0.4 * Math.min(1.15, fill) : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>
      {fill > 0 ? <polygon points={pts} fill={color} stroke={K.goldDark} strokeWidth={4} strokeLinejoin="round" opacity={Math.min(1, fill * 2)} /> : null}
      <polygon points={pts} fill="none" stroke={fill > 0 ? K.goldDark : K.ink} strokeWidth={4} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, outline)} />
    </g>
  );
};

export const PushPin: FC<{ x: number; y: number; color?: string; p?: number }> = ({ x, y, color = K.red, p = 1 }) => {
  if (p <= 0) return null;
  const s = 1.8 - 0.8 * Math.min(1, p);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, p * 3)}>
      <ellipse cx={12} cy={16} rx={30} ry={24} fill="rgba(20,10,2,0.35)" />
      <circle cx={0} cy={0} r={28} fill={color} />
      <circle cx={0} cy={0} r={28} fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth={4} />
      <circle cx={-9} cy={-9} r={9} fill="#FFFFFF" opacity={0.55} />
    </g>
  );
};

export const RubberStamp: FC<{ x: number; y: number; text: string; p: number; color?: string; rot?: number; size?: number }> = ({ x, y, text, p, color = K.red, rot = -12, size = 84 }) => {
  if (p <= 0) return null;
  const s = 1.5 - 0.5 * Math.min(1, p);
  const w = textW(text, size, 820, FONT.display) * 1.08 + 60;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={Math.min(0.92, p * 2.5)}>
      <rect x={-w / 2} y={-size * 0.82} width={w} height={size * 1.2} rx={14} fill="none" stroke={color} strokeWidth={10} />
      <rect x={-w / 2 + 12} y={-size * 0.82 + 12} width={w - 24} height={size * 1.2 - 24} rx={8} fill="none" stroke={color} strokeWidth={3} />
      <text x={0} y={size * 0.16} fontFamily={FONT.display} fontWeight={820} fontSize={size} letterSpacing="0.06em" fill={color} textAnchor="middle">
        {text}
      </text>
    </g>
  );
};

const lineBars = (x: number, y: number, widths: number[], gap = 34, color = "#C9C2B4") => widths.map((w, i) => <rect key={i} x={x} y={y + i * gap} width={w} height={14} rx={7} fill={color} />);

export const InvoiceSlip: FC<{ x: number; y: number; rot?: number; to: string; from: string }> = ({ x, y, rot = 3, to, from }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-270 + 16} y={-190 + 22} width={540} height={400} rx={6} fill="rgba(20,10,2,0.3)" />
    <path d={`M-270 -190 L270 -190 L270 190 ${Array.from({ length: 18 }, (_, k) => `L${270 - (k + 0.5) * 30} ${k % 2 ? 190 : 204}`).join(" ")} L-270 190 Z`} fill={K.slip} />
    <rect x={-270} y={-190} width={540} height={18} fill={K.ink} />
    <text x={-230} y={-104} fontFamily={FONT.ui} fontWeight={800} fontSize={64} letterSpacing="0.04em" fill={K.ink}>
      INVOICE
    </text>
    <text x={-230} y={-44} fontFamily={FONT.ui} fontWeight={600} fontSize={40} fill="#4D5260">
      {from}
    </text>
    <text x={-230} y={10} fontFamily={FONT.ui} fontWeight={600} fontSize={40} fill="#4D5260">
      {to}
    </text>
    {lineBars(-230, 50, [380, 300, 340])}
    <rect x={-230} y={156} width={460} height={3} fill="#D8D2C6" />
  </g>
);

export const ReplyNote: FC<{ x: number; y: number; rot?: number; name: string; initials: string; role: string; subject: string; text: string; p: number }> = ({ x, y, rot = -3, name, initials, role, subject, text, p }) => {
  if (p <= 0) return null;
  const w = 660;
  const h = 400;
  return (
    <g transform={`translate(${x} ${y - (1 - Math.min(1, p)) * 420}) rotate(${rot + (1 - Math.min(1, p)) * -8})`}>
      <rect x={-w / 2 + 20} y={-h / 2 + 26} width={w} height={h} rx={14} fill="rgba(20,10,2,0.32)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill="#FFFFFF" />
      <rect x={-w / 2} y={-h / 2} width={18} height={h} rx={9} fill={K.green} />
      <circle cx={-w / 2 + 92} cy={-h / 2 + 84} r={46} fill="#24365F" />
      <text x={-w / 2 + 92} y={-h / 2 + 100} fontFamily={FONT.ui} fontWeight={700} fontSize={42} fill="#FFFFFF" textAnchor="middle">
        {initials}
      </text>
      <text x={-w / 2 + 160} y={-h / 2 + 76} fontFamily={FONT.ui} fontWeight={760} fontSize={46} fill={K.night}>
        {name}
      </text>
      <text x={-w / 2 + 160} y={-h / 2 + 122} fontFamily={FONT.ui} fontWeight={540} fontSize={36} fill="#5D6270">
        {role}
      </text>
      <text x={-w / 2 + 50} y={-h / 2 + 196} fontFamily={FONT.ui} fontWeight={560} fontSize={36} fill="#5D6270">
        {subject}
      </text>
      <text x={-w / 2 + 50} y={-h / 2 + 300} fontFamily={FONT.ui} fontWeight={800} fontSize={58} letterSpacing="-0.02em" fill={K.night}>
        {text}
      </text>
      <g transform={`translate(${w / 2 - 70} ${-h / 2 + 84}) scale(${Math.max(0, Math.min(1.1, (p - 1) * 4 + 1))})`}>
        <circle cx={0} cy={0} r={40} fill={K.green} />
        <path d="M-18 2 L-5 15 L19 -12" fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
};

export type PanelRow = { dom: string; color: string; p: number };

export const MailinfraCard: FC<{ x: number; y: number; rot?: number; p: number; rows: PanelRow[]; warm: number; s?: number }> = ({ x, y, rot = -2, p, rows, warm, s = 1 }) => {
  if (p <= 0) return null;
  const w = 640;
  const h = 520;
  return (
    <g transform={`translate(${x - (1 - Math.min(1, p)) * 700} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-w / 2 + 20} y={-h / 2 + 26} width={w} height={h} rx={18} fill="rgba(20,10,2,0.32)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill="#FFFFFF" />
      <rect x={-w / 2} y={-h / 2} width={w} height={10} rx={5} fill={K.brand} />
      <image href={staticFile("logos/mailinfra-logo-color.svg")} x={-w / 2 + 40} y={-h / 2 + 40} width={300} height={67} />
      {rows.map((r, i) => {
        const ry = -h / 2 + 170 + i * 92;
        return (
          <g key={r.dom} opacity={Math.min(1, r.p * 2)}>
            <rect x={-w / 2 + 40} y={ry - 30} width={22} height={22} rx={6} fill={r.color} />
            <text x={-w / 2 + 78} y={ry - 8} fontFamily={FONT.ui} fontWeight={620} fontSize={38} fill={K.night}>
              {r.dom}
            </text>
            <g transform={`translate(${w / 2 - 110} ${ry - 20}) scale(${Math.min(1.06, r.p)})`}>
              <rect x={-74} y={-28} width={148} height={56} rx={28} fill={K.green} />
              <text x={0} y={12} fontFamily={FONT.ui} fontWeight={700} fontSize={32} fill="#FFFFFF" textAnchor="middle">
                Healthy
              </text>
            </g>
            <line x1={-w / 2 + 40} y1={ry + 30} x2={w / 2 - 40} y2={ry + 30} stroke="#ECE7DD" strokeWidth={3} />
          </g>
        );
      })}
      <g opacity={Math.min(1, warm * 2)}>
        <text x={-w / 2 + 40} y={h / 2 - 50} fontFamily={FONT.ui} fontWeight={620} fontSize={38} fill={K.night}>
          Warm-up
        </text>
        <rect x={w / 2 - 166} y={h / 2 - 90} width={112} height={56} rx={28} fill={warm > 0.5 ? K.brand : "#CFCAC0"} />
        <circle cx={w / 2 - 138 + 56 * Math.min(1, warm)} cy={h / 2 - 62} r={22} fill="#FFFFFF" />
      </g>
    </g>
  );
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const LedgerCaptions: FC<{ f: number; lines: CaptionLine[]; y?: number; hidden?: [number, number][] }> = ({ f, lines, y = 1290, hidden = [] }) => {
  if (hidden.some(([a, b]) => f >= a && f < b)) return null;
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ background: "rgba(32,21,15,0.94)", borderRadius: 18, padding: "10px 30px 14px", boxShadow: "10px 16px 30px rgba(20,10,2,0.45)", borderTop: `6px solid ${K.cover}` }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 640, fontSize: 60, lineHeight: 1.16, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? "#FFF3DC" : "rgba(255,243,220,0.4)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
