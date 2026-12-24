import type { FC, ReactNode } from "react";
import { random, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const R = {
  skyTop: "#221C46",
  skyMid: "#6B3A6B",
  skyLow: "#E9844C",
  sun: "#FFC46B",
  far: "#3A2C52",
  farLit: "#FFCF7A",
  steel: "#3A3F4E",
  steelDark: "#22252F",
  steelLite: "#646B7E",
  canopy: "#2E2A36",
  canopyRib: "#454052",
  concrete: "#B9AC9A",
  concreteDark: "#8C8172",
  concreteLite: "#D3C7B5",
  edge: "#F2C230",
  ballast: "#6A6058",
  ballastDark: "#463F39",
  sleeper: "#4F3D30",
  rail: "#D5DAE2",
  railDark: "#5E6472",
  board: "#0D0C10",
  boardRim: "#2B2D36",
  led: "#FFB21E",
  ledRed: "#FF4B3A",
  ledGreen: "#55F08A",
  ledOff: "#2A1D10",
  cold: "#E9E3D6",
  coldShade: "#BEB7AA",
  coldBand: "#C7362C",
  invoice: "#F0B52B",
  invoiceBand: "#5A3A12",
  navy: "#1F3157",
  cream: "#EFE2C2",
  maroon: "#7E2433",
  try: "#E8742A",
  get: "#7A56C8",
  email: "#1C9A93",
  green: "#22B865",
  red: "#D63B2F",
  rust: "#8A4A2E",
  rustDark: "#5B2F1E",
  ink: "#16151A",
  paper: "#F7F2E8",
  brand: "#2870BC",
  envelope: "#FBF7EE",
};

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

export const World: FC<{ cam: Cam; shake?: { x: number; y: number }; children: ReactNode }> = ({ cam, shake = { x: 0, y: 0 }, children }) => (
  <g transform={`translate(${540 + shake.x} ${960 + shake.y}) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>{children}</g>
);

let measureCtx: CanvasRenderingContext2D | null = null;
const measured = new Map<string, number>();
export const textW = (text: string, size: number, weight = 700, family = FONT.display, spacing = 0) => {
  const key = `${text}|${size}|${weight}|${family}|${spacing}`;
  const hit = measured.get(key);
  if (hit !== undefined) return hit;
  if (!measureCtx && typeof document !== "undefined") measureCtx = document.createElement("canvas").getContext("2d");
  let wv = text.length * size * 0.56;
  if (measureCtx) {
    measureCtx.font = `${weight} ${size}px "${family}"`;
    wv = measureCtx.measureText(text).width + spacing * size * text.length;
  }
  measured.set(key, wv);
  return wv;
};

export const fitSize = (text: string, size: number, max: number, weight = 700, family = FONT.display, spacing = 0) => {
  const wv = textW(text, size, weight, family, spacing);
  return wv > max ? (size * max) / wv : size;
};

export const FitText: FC<{ x: number; y: number; text: string; size: number; max: number; weight?: number; family?: string; fill: string; anchor?: "start" | "middle" | "end"; spacing?: number; opacity?: number; italic?: boolean }> = ({ x, y, text, size, max, weight = 700, family = FONT.display, fill, anchor = "start", spacing = -0.02, opacity = 1, italic = false }) => {
  const s = fitSize(text, size, max, weight, family, spacing);
  return (
    <text x={x} y={y} fontFamily={family} fontWeight={weight} fontSize={s} fill={fill} textAnchor={anchor} letterSpacing={`${spacing}em`} opacity={opacity} fontStyle={italic ? "italic" : "normal"}>
      {text}
    </text>
  );
};

export const Envelope: FC<{ x: number; y: number; w?: number; r?: number; fill?: string; stroke?: string }> = ({ x, y, w = 52, r = 0, fill = R.envelope, stroke = "#7D746A" }) => {
  const h = w * 0.64;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x={-w / 2 + 2} y={-h / 2 + 3} width={w} height={h} rx={3} fill="rgba(20,14,30,0.25)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={3} fill={fill} stroke={stroke} strokeWidth={1.6} />
      <path d={`M${-w / 2 + 2} ${-h / 2 + 2} L0 ${h * 0.08} L${w / 2 - 2} ${-h / 2 + 2}`} fill="none" stroke={stroke} strokeWidth={1.6} />
    </g>
  );
};

export const SkyBand: FC<{ camX?: number; top?: number; height?: number; glow?: number }> = ({ camX = 0, top = 0, height = 1920, glow = 1 }) => {
  const off = -((camX * 0.12) % 1600);
  const blocks = Array.from({ length: 26 }, (_, i) => {
    const bw = 90 + random(`bw${i}`) * 160;
    const bh = 120 + random(`bh${i}`) * 300;
    return { x: i * 140 + random(`bx${i}`) * 40, w: bw, h: bh, lit: random(`bl${i}`) };
  });
  return (
    <g>
      <defs>
        <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={R.skyTop} />
          <stop offset="0.45" stopColor={R.skyMid} />
          <stop offset="0.78" stopColor={R.skyLow} />
          <stop offset="1" stopColor="#F6B26B" />
        </linearGradient>
        <radialGradient id="sunG" cx="0.2" cy="0.82" r="0.5">
          <stop offset="0" stopColor={R.sun} stopOpacity={0.85 * glow} />
          <stop offset="1" stopColor={R.sun} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={0} y={top} width={1080} height={height} fill="url(#skyG)" />
      <rect x={0} y={top} width={1080} height={height} fill="url(#sunG)" />
      {[0, 1].map((k) => (
        <g key={k} transform={`translate(${off + k * 3640} ${top + height * 0.86})`}>
          {blocks.map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={-b.h} width={b.w} height={b.h + 400} fill={R.far} />
              {b.lit > 0.4
                ? Array.from({ length: 4 }, (_, j) => (
                    <rect key={j} x={b.x + 16 + (j % 2) * (b.w / 2 - 6)} y={-b.h + 30 + Math.floor(j / 2) * 60} width={18} height={24} fill={R.farLit} opacity={random(`wl${i}${j}`) > 0.45 ? 0.75 : 0.12} />
                  ))
                : null}
              {b.lit > 0.8 ? <rect x={b.x + b.w / 2 - 22} y={-b.h - 46} width={44} height={46} fill={R.far} /> : null}
            </g>
          ))}
        </g>
      ))}
    </g>
  );
};

export const Catenary: FC<{ x0: number; x1: number; y?: number; mastEvery?: number; offset?: number }> = ({ x0, x1, y = 640, mastEvery = 1500, offset = 0 }) => {
  const masts: number[] = [];
  for (let m = Math.floor((x0 - offset) / mastEvery) * mastEvery + offset; m < x1; m += mastEvery) masts.push(m);
  return (
    <g>
      {masts.map((m) => (
        <g key={m}>
          <rect x={m - 14} y={y - 170} width={28} height={720} fill="#2B2C38" />
          <rect x={m - 14} y={y - 170} width={9} height={720} fill="#43455A" />
          <rect x={m - 60} y={y - 150} width={200} height={16} fill="#2B2C38" />
          <line x1={m + 120} y1={y - 134} x2={m + 120} y2={y} stroke="#2B2C38" strokeWidth={5} />
        </g>
      ))}
      <path d={`M${x0} ${y - 40} L${x1} ${y - 40}`} stroke="#1C1C26" strokeWidth={4} />
      <path d={`M${x0} ${y} L${x1} ${y}`} stroke="#1C1C26" strokeWidth={3} />
      {span(x0, x1, 120).map((i) => (
        <line key={i} x1={i * 120} y1={y - 40} x2={i * 120} y2={y} stroke="#1C1C26" strokeWidth={2} />
      ))}
    </g>
  );
};

export const Canopy: FC<{ x0: number; x1: number; y?: number; lamps?: number[] }> = ({ x0, x1, y = 230, lamps = [] }) => (
  <g>
    <rect x={x0} y={y - 1200} width={x1 - x0} height={1200} fill={R.canopy} />
    {span(x0, x1, 46).map((i) => (
      <rect key={i} x={i * 46} y={y - 1200} width={20} height={1200} fill={R.canopyRib} opacity={0.55} />
    ))}
    {span(x0 - 520, x1, 520).map((i) => {
      const bx = i * 520;
      return (
        <g key={`t${i}`}>
          <rect x={bx - 12} y={y - 1200} width={24} height={1200} fill="#1E1B25" />
          <path d={`M${bx} ${y - 10} L${bx + 260} ${y - 120} L${bx + 520} ${y - 10}`} fill="none" stroke="#1E1B25" strokeWidth={12} />
          {[0.25, 0.5, 0.75].map((t) => (
            <line key={t} x1={bx + 520 * t} y1={y - 10} x2={bx + 520 * t} y2={y - 10 - 110 * (1 - Math.abs(t - 0.5) * 2)} stroke="#1E1B25" strokeWidth={8} />
          ))}
        </g>
      );
    })}
    <rect x={x0} y={y - 26} width={x1 - x0} height={40} fill="#1A1820" />
    <rect x={x0} y={y - 26} width={x1 - x0} height={8} fill="#5A5466" />
    <path d={`M${Math.floor(x0 / 60) * 60} ${y + 14} ${span(x0, x1, 60).map((i) => `L${i * 60 + 30} ${y + 34} L${i * 60 + 60} ${y + 14}`).join(" ")}`} fill="#1A1820" />
    {lamps.map((lx) => (
      <g key={lx}>
        <line x1={lx} y1={y + 14} x2={lx} y2={y + 70} stroke="#111" strokeWidth={4} />
        <path d={`M${lx - 50} ${y + 96} Q${lx} ${y + 52} ${lx + 50} ${y + 96} Z`} fill="#22202A" />
        <ellipse cx={lx} cy={y + 98} rx={34} ry={8} fill="#FFD58A" />
      </g>
    ))}
  </g>
);

export const LampGlow: FC<{ lamps: number[]; y?: number; floor?: number; strength?: number }> = ({ lamps, y = 330, floor = 1480, strength = 1 }) => (
  <g>
    <defs>
      <radialGradient id="lampG">
        <stop offset="0" stopColor="#FFD58A" stopOpacity={0.55 * strength} />
        <stop offset="1" stopColor="#FFD58A" stopOpacity={0} />
      </radialGradient>
      <radialGradient id="poolG">
        <stop offset="0" stopColor="#FFE2A8" stopOpacity={0.32 * strength} />
        <stop offset="1" stopColor="#FFE2A8" stopOpacity={0} />
      </radialGradient>
    </defs>
    {lamps.map((lx) => (
      <g key={lx}>
        <ellipse cx={lx} cy={y} rx={240} ry={160} fill="url(#lampG)" />
        <ellipse cx={lx + 60} cy={floor + 220} rx={520} ry={180} fill="url(#poolG)" />
      </g>
    ))}
  </g>
);

const span = (x0: number, x1: number, step: number) => {
  const out: number[] = [];
  for (let i = Math.floor(x0 / step); i <= Math.ceil(x1 / step); i++) out.push(i);
  return out;
};

export const SideTrack: FC<{ x0: number; x1: number; y?: number; deep?: number }> = ({ x0, x1, y = 1300, deep = 140 }) => (
  <g>
    <rect x={x0} y={y - 18} width={x1 - x0} height={deep + 18} fill={R.ballast} />
    {span(x0, x1, 9).map((i) => {
      const px = i * 9 + random(`bp${i}`) * 9;
      const py = y + 6 + random(`bq${i}`) * (deep - 10);
      const r = 2 + random(`br${i}`) * 4;
      return <circle key={i} cx={px} cy={py} r={r} fill={random(`bc${i}`) > 0.5 ? R.ballastDark : "#857A6F"} />;
    })}
    {span(x0, x1, 64).map((i) => (
      <rect key={`s${i}`} x={i * 64} y={y + 2} width={40} height={16} fill={R.sleeper} />
    ))}
    <rect x={x0} y={y - 14} width={x1 - x0} height={16} fill={R.railDark} />
    <rect x={x0} y={y - 14} width={x1 - x0} height={5} fill={R.rail} />
  </g>
);

export const PlatformFloor: FC<{ x0: number; x1: number; y?: number; depth?: number }> = ({ x0, x1, y = 1440, depth = 900 }) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={depth} fill={R.concrete} />
    <rect x={x0} y={y - 40} width={x1 - x0} height={44} fill={R.concreteDark} />
    <rect x={x0} y={y - 40} width={x1 - x0} height={10} fill={R.concreteLite} />
    <rect x={x0} y={y + 4} width={x1 - x0} height={34} fill={R.edge} />
    {span(x0, x1, 30).map((i) => (
      <rect key={`d${i}`} x={i * 30 + 8} y={y + 52} width={14} height={14} rx={7} fill="#CDBF6A" opacity={0.6} />
    ))}
    {span(x0, x1 + 200, 220).map((i) => (
      <line key={`j${i}`} x1={i * 220} y1={y + 80} x2={i * 220 - 140} y2={y + depth} stroke={R.concreteDark} strokeWidth={3} opacity={0.5} />
    ))}
    {[150, 330, 560].map((d) => (
      <line key={d} x1={x0} y1={y + d} x2={x1} y2={y + d} stroke={R.concreteDark} strokeWidth={3} opacity={0.4} />
    ))}
    <rect x={x0} y={y - 46} width={x1 - x0} height={10} fill="rgba(20,16,30,0.35)" />
  </g>
);

export const Pillar: FC<{ x: number; top?: number; bottom?: number; w?: number }> = ({ x, top = 200, bottom = 2300, w = 70 }) => (
  <g>
    <rect x={x - w / 2 + 14} y={top} width={w} height={bottom - top} fill="rgba(15,12,25,0.3)" />
    <rect x={x - w / 2} y={top} width={w} height={bottom - top} fill="#3C3A48" />
    <rect x={x - w / 2} y={top} width={w * 0.34} height={bottom - top} fill="#5D5A6C" />
    <rect x={x - w / 2 - 10} y={bottom - 700} width={w + 20} height={30} fill="#2A2834" />
  </g>
);

export const Speaker: FC<{ x: number; y: number; s?: number; talk?: number; f?: number }> = ({ x, y, s = 1, talk = 0, f = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-8} y={-120} width={16} height={130} fill="#222" />
    <path d="M0 0 L60 -26 L60 66 L0 40 Z" fill="#8E8A82" stroke="#1E1D24" strokeWidth={5} />
    <path d="M60 -26 L150 -70 L150 110 L60 66 Z" fill="#B7B2A6" stroke="#1E1D24" strokeWidth={6} />
    <path d="M60 -26 L150 -70 L150 -40 L60 -8 Z" fill="#E8E3D6" opacity={0.7} />
    <ellipse cx={150} cy={20} rx={14} ry={90} fill="#3A3842" />
    <rect x={-26} y={-6} width={30} height={52} rx={6} fill="#4A4756" />
    {talk > 0
      ? [0, 1, 2].map((k) => {
          const ph = ((f * 0.07 + k / 3) % 1 + 1) % 1;
          return <path key={k} d={`M${170 + ph * 90} ${-60 - ph * 30} Q${215 + ph * 120} 20 ${170 + ph * 90} ${100 + ph * 30}`} fill="none" stroke="#FFE7B0" strokeWidth={8} strokeLinecap="round" opacity={talk * (1 - ph) * 0.9} />;
        })
      : null}
  </g>
);

export const Clock: FC<{ x: number; y: number; r?: number; minute: number; hour?: number }> = ({ x, y, r = 120, minute, hour = 0.2 }) => (
  <g transform={`translate(${x} ${y})`}>
    <line x1={0} y1={-r - 70} x2={0} y2={-r} stroke="#111" strokeWidth={8} />
    <circle cx={10} cy={14} r={r + 14} fill="rgba(10,8,20,0.35)" />
    <circle r={r + 14} fill="#26242E" />
    <circle r={r} fill="#FBF6EA" />
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      const big = i % 3 === 0;
      return <line key={i} x1={Math.sin(a) * r * (big ? 0.72 : 0.8)} y1={-Math.cos(a) * r * (big ? 0.72 : 0.8)} x2={Math.sin(a) * r * 0.92} y2={-Math.cos(a) * r * 0.92} stroke={R.ink} strokeWidth={big ? 10 : 5} strokeLinecap="round" />;
    })}
    <line x1={0} y1={0} x2={Math.sin(hour * Math.PI * 2) * r * 0.5} y2={-Math.cos(hour * Math.PI * 2) * r * 0.5} stroke={R.ink} strokeWidth={12} strokeLinecap="round" />
    <line x1={0} y1={0} x2={Math.sin(minute * Math.PI * 2) * r * 0.82} y2={-Math.cos(minute * Math.PI * 2) * r * 0.82} stroke={R.ink} strokeWidth={8} strokeLinecap="round" />
    <circle r={10} fill={R.red} />
  </g>
);

export type Aspect = "red" | "yellow" | "green" | "off";
export const Signal: FC<{ x: number; y: number; s?: number; aspect: Aspect; glow?: number; height?: number }> = ({ x, y, s = 1, aspect, glow = 1, height = 520 }) => {
  const lamp = (cy: number, color: string, on: boolean) => (
    <g>
      <circle cx={0} cy={cy} r={34} fill="#0B0B0E" />
      <circle cx={0} cy={cy} r={26} fill={on ? color : "#26252B"} />
      {on ? <circle cx={0} cy={cy} r={70} fill={color} opacity={0.22 * glow} /> : null}
      {on ? <circle cx={-8} cy={cy - 8} r={8} fill="#FFFFFF" opacity={0.7} /> : null}
      <path d={`M-38 ${cy - 30} Q0 ${cy - 52} 38 ${cy - 30} L38 ${cy - 20} Q0 ${cy - 40} -38 ${cy - 20} Z`} fill="#16161B" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-10} y={0} width={20} height={height} fill="#2A2A33" />
      <rect x={-50} y={-250} width={100} height={260} rx={18} fill="#16161B" />
      <rect x={-50} y={-250} width={24} height={260} rx={10} fill="#2C2C35" />
      {lamp(-200, R.red, aspect === "red")}
      {lamp(-125, "#FFC43D", aspect === "yellow")}
      {lamp(-50, R.green, aspect === "green")}
    </g>
  );
};

export const StationBoard: FC<{ x: number; y: number; w: number; h: number; lines: string[]; size?: number; legs?: number }> = ({ x, y, w, h, lines, size = 150, legs = 400 }) => (
  <g>
    <rect x={x + 60} y={y + h - 10} width={20} height={legs} fill="#202027" />
    <rect x={x + w - 80} y={y + h - 10} width={20} height={legs} fill="#202027" />
    <rect x={x + 18} y={y + 24} width={w} height={h} fill="rgba(10,8,20,0.4)" />
    <rect x={x} y={y} width={w} height={h} fill="#F5C518" stroke="#141414" strokeWidth={14} />
    <rect x={x + 20} y={y + 20} width={w - 40} height={h - 40} fill="none" stroke="#141414" strokeWidth={4} />
    <rect x={x + 7} y={y + 7} width={w * 0.5} height={10} fill="#FFFFFF" opacity={0.35} />
    {lines.map((l, i) => (
      <FitText key={i} x={x + w / 2} y={y + h / 2 + (i - (lines.length - 1) / 2) * size * 1.0 + size * 0.36} text={l} size={size} max={w - 90} weight={800} fill="#141414" anchor="middle" spacing={0.02} />
    ))}
  </g>
);

export type LedRun = { text: string; x: number; y: number; size: number; color?: string; anchor?: "start" | "middle" | "end"; max?: number; reveal?: number; opacity?: number; weight?: number };

export const LedBoard: FC<{ id: string; x: number; y: number; w: number; h: number; runs: LedRun[]; pitch?: number; rods?: number; header?: string; lines?: number[]; glow?: number }> = ({ id, x, y, w, h, runs, pitch = 8, rods = 400, header, lines = [], glow = 1 }) => {
  const head = header ? 70 : 0;
  const ix = x + 26;
  const iy = y + 26 + head;
  const iw = w - 52;
  const ih = h - 52 - head;
  const renderRun = (r: LedRun, k: number) => {
    const size = r.max ? fitSize(r.text, r.size, r.max, r.weight ?? 760, FONT.display, 0.04) : r.size;
    const rv = r.reveal ?? 1;
    if (rv <= 0) return null;
    const tw = textW(r.text, size, r.weight ?? 760, FONT.display, 0.04);
    const left = r.anchor === "middle" ? ix + r.x - tw / 2 : r.anchor === "end" ? ix + r.x - tw : ix + r.x;
    return (
      <g key={k} opacity={r.opacity ?? 1}>
        <clipPath id={`${id}c${k}`}>
          <rect x={left - 10} y={iy + r.y - size} width={(tw + 20) * rv} height={size * 1.4} />
        </clipPath>
        <text clipPath={`url(#${id}c${k})`} x={ix + r.x} y={iy + r.y} fontFamily={FONT.display} fontWeight={r.weight ?? 760} fontSize={size} letterSpacing="0.04em" fill={r.color ?? R.led} textAnchor={r.anchor ?? "start"}>
          {r.text}
        </text>
      </g>
    );
  };
  return (
    <g>
      <defs>
        <pattern id={`${id}p`} width={pitch} height={pitch} patternUnits="userSpaceOnUse" x={ix} y={iy}>
          <circle cx={pitch / 2} cy={pitch / 2} r={pitch * 0.38} fill="#FFFFFF" />
        </pattern>
        <pattern id={`${id}o`} width={pitch} height={pitch} patternUnits="userSpaceOnUse" x={ix} y={iy}>
          <circle cx={pitch / 2} cy={pitch / 2} r={pitch * 0.34} fill={R.ledOff} />
        </pattern>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={ix} y={iy} width={iw} height={ih}>
          <rect x={ix} y={iy} width={iw} height={ih} fill={`url(#${id}p)`} />
        </mask>
        <filter id={`${id}g`} x="-10%" y="-30%" width="120%" height="160%">
          <feGaussianBlur stdDeviation={7} />
        </filter>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.09} />
          <stop offset="0.4" stopColor="#FFFFFF" stopOpacity={0} />
        </linearGradient>
      </defs>
      {rods > 0 ? (
        <g>
          <rect x={x + w * 0.16 - 7} y={y - rods} width={14} height={rods} fill="#1A1A20" />
          <rect x={x + w * 0.84 - 7} y={y - rods} width={14} height={rods} fill="#1A1A20" />
        </g>
      ) : null}
      <rect x={x + 22} y={y + 30} width={w} height={h} rx={22} fill="rgba(8,6,18,0.45)" />
      <rect x={x} y={y} width={w} height={h} rx={22} fill={R.boardRim} />
      <rect x={x + 4} y={y + 4} width={w - 8} height={10} rx={5} fill="#4A4D5C" />
      <rect x={x + 14} y={y + 14} width={w - 28} height={h - 28} rx={12} fill={R.board} />
      {header ? (
        <g>
          <rect x={x + 14} y={y + 14} width={w - 28} height={head + 8} rx={12} fill="#1B1A22" />
          <text x={x + w / 2} y={y + 14 + head * 0.68} fontFamily={FONT.ui} fontWeight={700} fontSize={36} letterSpacing="0.22em" fill="#C9C2B4" textAnchor="middle">
            {header}
          </text>
        </g>
      ) : null}
      <rect x={ix} y={iy} width={iw} height={ih} fill={`url(#${id}o)`} />
      {lines.map((ly) => (
        <rect key={ly} x={ix} y={iy + ly} width={iw} height={3} fill="#2A2830" />
      ))}
      <g filter={`url(#${id}g)`} opacity={0.55 * glow}>
        {runs.map(renderRun)}
      </g>
      <g mask={`url(#${id}m)`}>{runs.map(renderRun)}</g>
      <rect x={x + 14} y={y + 14} width={w - 28} height={h - 28} rx={12} fill={`url(#${id}s)`} />
    </g>
  );
};

export type CarKind = "engine" | "coach" | "shunter";
export type Car = {
  kind: CarKind;
  len?: number;
  body: string;
  band?: string;
  shade?: string;
  label?: string;
  labelColor?: string;
  sub?: string;
  plate?: string;
  plateGlow?: number;
  load?: number;
  sag?: number;
  windows?: boolean;
  seed?: string;
  name?: string;
};

export const carLen = (c: Car) => c.len ?? (c.kind === "engine" ? 800 : c.kind === "shunter" ? 560 : 1000);
export const CAR_GAP = 30;
export const trainLen = (cars: Car[]) => cars.reduce((a, c) => a + carLen(c), 0) + CAR_GAP * Math.max(0, cars.length - 1);
export const carX = (cars: Car[], i: number) => cars.slice(0, i).reduce((a, c) => a + carLen(c) + CAR_GAP, 0);

const Wheel: FC<{ x: number; y: number; r: number; ang: number }> = ({ x, y, r, ang }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#18181E" />
    <circle r={r * 0.82} fill="#3B3C46" />
    <g transform={`rotate(${ang})`}>
      {[0, 60, 120].map((a) => (
        <rect key={a} x={-r * 0.78} y={-3.5} width={r * 1.56} height={7} fill="#24252D" transform={`rotate(${a})`} />
      ))}
      <circle cx={r * 0.5} cy={0} r={5} fill="#8D8F9B" />
    </g>
    <circle r={r * 0.22} fill="#8D8F9B" />
  </g>
);

const Bogie: FC<{ cx: number; y: number; dist: number; axles?: number; sag?: number; spark?: number; seed?: string; f?: number }> = ({ cx, y, dist, axles = 2, sag = 0, spark = 0, seed = "b", f = 0 }) => {
  const r = 44;
  const span = axles === 3 ? 300 : 220;
  const ang = (-dist / r) * (180 / Math.PI);
  const wy = y - r;
  const xs = Array.from({ length: axles }, (_, i) => cx - span / 2 + (span / (axles - 1)) * i);
  return (
    <g>
      <rect x={cx - span / 2 - 60} y={wy - 40 + sag * 8} width={span + 120} height={46} rx={10} fill="#25262F" />
      {xs.map((wx, i) => (
        <g key={i}>
          <path d={`M${wx - 18} ${wy - 92 + sag * 16} ${Array.from({ length: 5 }, (_, k) => `L${wx + (k % 2 ? 18 : -18)} ${wy - 92 + sag * 16 + (k + 1) * ((54 - sag * 16) / 5)}`).join(" ")}`} fill="none" stroke="#9A8F86" strokeWidth={7} strokeLinecap="round" />
          <Wheel x={wx} y={wy} r={r} ang={ang} />
        </g>
      ))}
      <rect x={cx - span / 2 - 60} y={wy - 40 + sag * 8} width={span + 120} height={12} rx={6} fill="#3B3D49" />
      {spark > 0
        ? xs.map((wx, i) =>
            Array.from({ length: 5 }, (_, k) => {
              const a = -0.4 - random(`${seed}sa${i}${k}${Math.floor(f / 2)}`) * 1.3;
              const L = 26 + random(`${seed}sl${i}${k}${Math.floor(f / 2)}`) * 46;
              return <line key={`${i}${k}`} x1={wx + 30} y1={y - 4} x2={wx + 30 + Math.cos(a) * L} y2={y - 4 + Math.sin(a) * L} stroke={k % 2 ? "#FFF3B0" : "#FFB347"} strokeWidth={4} strokeLinecap="round" opacity={spark} />;
            }),
          )
        : null}
    </g>
  );
};

const RoofPile: FC<{ len: number; top: number; load: number; seed: string }> = ({ len, top, load, seed }) => {
  if (load <= 0) return null;
  const n = Math.round(46 * load);
  const items = Array.from({ length: n }, (_, i) => {
    const u = 0.05 + random(`${seed}px${i}`) * 0.9;
    const mound = Math.sin(Math.PI * u) ** 0.6;
    const hgt = random(`${seed}ph${i}`) * mound * 150 * load;
    return { x: u * len, y: top - 14 - hgt, r: (random(`${seed}pr${i}`) - 0.5) * 70, w: 44 + random(`${seed}pw${i}`) * 22, sack: random(`${seed}ps${i}`) > 0.86 };
  }).sort((a, b) => a.y - b.y);
  return (
    <g>
      <path d={`M${len * 0.04} ${top} Q${len * 0.5} ${top - 170 * load} ${len * 0.96} ${top} Z`} fill="#D8CDB8" />
      {items.map((it, i) =>
        it.sack ? (
          <g key={i} transform={`translate(${it.x} ${it.y}) rotate(${it.r * 0.3})`}>
            <ellipse cx={0} cy={0} rx={46} ry={32} fill="#B79E7A" stroke="#6B5A44" strokeWidth={3} />
            <path d="M-6 -30 L0 -44 L8 -30" fill="none" stroke="#6B5A44" strokeWidth={4} />
          </g>
        ) : (
          <Envelope key={i} x={it.x} y={it.y} w={it.w} r={it.r} />
        ),
      )}
    </g>
  );
};

export const CarSide: FC<{ car: Car; x: number; y: number; dist: number; f?: number; spark?: number; latch?: number }> = ({ car, x, y, dist, f = 0, spark = 0 }) => {
  const len = carLen(car);
  const sag = car.sag ?? 0;
  const load = car.load ?? 0;
  const seed = car.seed ?? "c";
  const engine = car.kind === "engine" || car.kind === "shunter";
  const bodyBottom = y - 78 + sag * 30;
  const bodyH = engine ? 460 : 440;
  const top = bodyBottom - bodyH;
  const shade = car.shade ?? "rgba(20,16,40,0.28)";
  const gid = `${seed}gl`;
  const nWin = Math.floor((len - 260) / 130);
  return (
    <g transform={`translate(${x} 0)`}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.22} />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="1" stopColor="#000000" stopOpacity={0.18} />
        </linearGradient>
      </defs>
      <ellipse cx={len / 2 + 40} cy={y + 16} rx={len * 0.55} ry={22} fill="rgba(10,8,20,0.35)" />
      <Bogie cx={len * (engine ? 0.24 : 0.16)} y={y} dist={dist} axles={engine ? 3 : 2} sag={sag} spark={spark} seed={`${seed}a`} f={f} />
      <Bogie cx={len * (engine ? 0.76 : 0.84)} y={y} dist={dist} axles={engine ? 3 : 2} sag={sag} spark={spark} seed={`${seed}b`} f={f} />
      <path d={`M20 ${bodyBottom - 6} L${len - 20} ${bodyBottom - 6} L${len - 20} ${bodyBottom + 24} Q${len / 2} ${bodyBottom + 24 + sag * 26} 20 ${bodyBottom + 24} Z`} fill="#1F2028" />
      {engine ? (
        <g>
          <path d={`M${len * 0.36} ${top} L${len * 0.42} ${top - 120} L${len * 0.56} ${top - 120} L${len * 0.62} ${top}`} fill="none" stroke="#1E1F27" strokeWidth={8} />
          <rect x={len * 0.4} y={top - 128} width={len * 0.18} height={10} fill="#1E1F27" />
          <path d={`M70 ${top + 8} Q120 ${top - 26} 200 ${top - 26} L${len - 30} ${top - 26} L${len - 10} ${top + 10} L${len - 10} ${bodyBottom} L20 ${bodyBottom} L0 ${top + 190} Z`} fill={car.body} />
          <path d={`M14 ${top + 160} L84 ${top + 20} Q130 ${top + 2} 190 ${top + 2} L190 ${top + 170} Z`} fill="#141A26" />
          <path d={`M40 ${top + 120} L84 ${top + 34} L120 ${top + 30} L60 ${top + 140} Z`} fill="#FFFFFF" opacity={0.18} />
          <rect x={0} y={bodyBottom - 120} width={len - 10} height={50} fill={car.band ?? R.coldBand} />
          <rect x={0} y={bodyBottom - 64} width={len - 10} height={12} fill={car.band ?? R.coldBand} opacity={0.7} />
          <circle cx={30} cy={bodyBottom - 170} r={18} fill="#FFF2C6" />
          <circle cx={30} cy={bodyBottom - 170} r={44} fill="#FFE7A0" opacity={0.25} />
          <rect x={220} y={top + 40} width={90} height={130} rx={8} fill="#141A26" />
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={len - 300 + i * 26} y={top + 46} width={12} height={110} rx={4} fill="rgba(0,0,0,0.22)" />
          ))}
          {car.plate ? (
            <g>
              {car.plateGlow ? <rect x={330 - 26} y={top + 196 - 26} width={len - 380 + 52} height={130 + 52} rx={40} fill="#FFE7A0" opacity={0.35 * car.plateGlow} /> : null}
              <rect x={330} y={top + 196} width={len - 380} height={130} rx={18} fill={R.cream} stroke="#2A2116" strokeWidth={6} />
              <FitText x={330 + (len - 380) / 2} y={top + 196 + 88} text={car.plate} size={74} max={len - 420} weight={760} fill="#2A2116" anchor="middle" />
            </g>
          ) : null}
          {car.name ? <FitText x={len / 2 + 40} y={top + 160} text={car.name} size={56} max={len - 420} weight={800} fill={car.labelColor ?? "#FFFFFF"} anchor="middle" spacing={0.04} /> : null}
        </g>
      ) : (
        <g>
          <path d={`M10 ${top + 20} Q14 ${top - 8} 50 ${top - 12} L${len - 50} ${top - 12} Q${len - 14} ${top - 8} ${len - 10} ${top + 20} L${len - 10} ${bodyBottom} L10 ${bodyBottom} Z`} fill={car.body} />
          <rect x={10} y={top + 18} width={len - 20} height={8} fill="rgba(0,0,0,0.14)" />
          {[30, len - 130].map((dx) => (
            <g key={dx}>
              <rect x={dx} y={top + 40} width={100} height={bodyH - 70} rx={6} fill="rgba(0,0,0,0.16)" />
              <rect x={dx + 22} y={top + 64} width={56} height={84} rx={6} fill="#1A202C" />
              <rect x={dx + 84} y={top + 170} width={6} height={140} rx={3} fill="#C8C2B5" />
            </g>
          ))}
          {car.windows !== false
            ? Array.from({ length: nWin }, (_, i) => {
                const wx = 150 + i * ((len - 300) / nWin) + 10;
                const ww = (len - 300) / nWin - 26;
                const stuffed = load > 0.2;
                return (
                  <g key={i}>
                    <rect x={wx} y={top + 46} width={ww} height={118} rx={10} fill={stuffed ? "#E9DFC9" : "#20283A"} />
                    {stuffed
                      ? Array.from({ length: 3 }, (_, k) => <Envelope key={k} x={wx + ww * (0.25 + k * 0.25)} y={top + 82 + (k % 2) * 34} w={40} r={(random(`${seed}we${i}${k}`) - 0.5) * 50} />)
                      : <rect x={wx + 8} y={top + 54} width={ww * 0.4} height={24} rx={6} fill="#FFFFFF" opacity={0.12} />}
                    {[0.25, 0.5, 0.75].map((t) => (
                      <rect key={t} x={wx} y={top + 46 + 118 * t - 3} width={ww} height={6} fill="#3B3F4C" />
                    ))}
                    <rect x={wx} y={top + 46} width={ww} height={118} rx={10} fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth={5} />
                  </g>
                );
              })
            : null}
          <rect x={10} y={top + 184} width={len - 20} height={14} fill={car.band ?? R.coldBand} />
          <rect x={10} y={bodyBottom - 50} width={len - 20} height={32} fill={car.band ?? R.coldBand} />
          {car.label ? <FitText x={len / 2} y={top + 300} text={car.label} size={96} max={len - 300} weight={820} fill={car.labelColor ?? R.ink} anchor="middle" spacing={-0.01} /> : null}
          {car.sub ? <FitText x={len / 2} y={top + 358} text={car.sub} size={44} max={len - 320} weight={600} fill={car.labelColor ?? R.ink} anchor="middle" opacity={0.75} /> : null}
          <RoofPile len={len} top={top - 12} load={load} seed={seed} />
        </g>
      )}
      <path d={`M10 ${top - 30} L${len - 10} ${top - 30} L${len - 10} ${bodyBottom} L10 ${bodyBottom} Z`} fill={`url(#${gid})`} />
      <rect x={len - 70} y={top - 12} width={60} height={bodyBottom - top + 12} fill={shade} opacity={0.5} />
    </g>
  );
};

export const Coupler: FC<{ x: number; y: number; latch?: number; glow?: number }> = ({ x, y, latch = 1, glow = 0 }) => (
  <g transform={`translate(${x} ${y - 150})`}>
    {glow > 0 ? <circle cx={0} cy={0} r={70} fill="#FFE7A0" opacity={0.35 * glow} /> : null}
    <rect x={-46} y={-14} width={36} height={28} rx={6} fill="#2B2C35" />
    <rect x={10} y={-14} width={36} height={28} rx={6} fill="#2B2C35" />
    <g transform={`rotate(${(1 - latch) * -50} -10 -6)`}>
      <rect x={-14} y={-10} width={34} height={14} rx={7} fill="#8D8F9B" />
    </g>
    <path d="M-40 18 Q0 40 40 18" fill="none" stroke="#1C1C22" strokeWidth={6} />
  </g>
);

export const TrainSide: FC<{ cars: Car[]; x: number; y?: number; dist: number; f?: number; spark?: number; latches?: number[]; couplerGlow?: number[]; viewL?: number; viewR?: number }> = ({ cars, x, y = 1300, dist, f = 0, spark = 0, latches = [], couplerGlow = [], viewL = -1e9, viewR = 1e9 }) => (
  <g>
    {cars.slice(1).map((c, i) => {
      const gx = x + carX(cars, i + 1);
      if (gx > viewR + 100 || gx < viewL - 100) return null;
      const sag = Math.max(c.sag ?? 0, cars[i]!.sag ?? 0);
      return (
        <g key={`v${i}`}>
          <rect x={gx - CAR_GAP - 14} y={y - 500 + sag * 30} width={CAR_GAP + 28} height={400} rx={8} fill="#24222C" />
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <rect key={k} x={gx - CAR_GAP - 14} y={y - 480 + k * 64 + sag * 30} width={CAR_GAP + 28} height={10} fill="#3A3844" />
          ))}
        </g>
      );
    })}
    {cars.map((c, i) => {
      const cx = x + carX(cars, i);
      const len = carLen(c);
      if (cx > viewR || cx + len < viewL) return null;
      return <CarSide key={i} car={c} x={cx} y={y} dist={dist} f={f} spark={spark} />;
    })}
    {cars.slice(1).map((c, i) => {
      const gx = x + carX(cars, i + 1) - CAR_GAP / 2;
      if (gx > viewR + 100 || gx < viewL - 100) return null;
      return <Coupler key={`k${i}`} x={gx} y={y} latch={latches[i] ?? 1} glow={couplerGlow[i] ?? 0} />;
    })}
  </g>
);

export type Pt = { x: number; y: number };
export type PathT = { pts: Pt[]; acc: number[]; len: number };

export const makePath = (pts: Pt[]): PathT => {
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1]! + Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y));
  return { pts, acc, len: acc[acc.length - 1]! };
};

export const arcPts = (start: Pt, dirDeg: number, turnDeg: number, radius: number, step = 8): Pt[] => {
  const out: Pt[] = [];
  const d0 = (dirDeg * Math.PI) / 180;
  const sign = Math.sign(turnDeg);
  const cx = start.x + Math.cos(d0 + (sign * Math.PI) / 2) * radius;
  const cy = start.y + Math.sin(d0 + (sign * Math.PI) / 2) * radius;
  const a0 = Math.atan2(start.y - cy, start.x - cx);
  const total = Math.abs((turnDeg * Math.PI) / 180);
  const n = Math.max(2, Math.ceil((total * radius) / step));
  for (let i = 0; i <= n; i++) {
    const a = a0 + sign * total * (i / n);
    out.push({ x: cx + Math.cos(a) * radius, y: cy + Math.sin(a) * radius });
  }
  return out;
};

export const linePts = (a: Pt, b: Pt, step = 40): Pt[] => {
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step));
  return Array.from({ length: n + 1 }, (_, i) => ({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n }));
};

export const pathAt = (p: PathT, s: number) => {
  const cl = Math.max(0, Math.min(p.len, s));
  let i = 1;
  while (i < p.acc.length - 1 && p.acc[i]! < cl) i++;
  const a = p.pts[i - 1]!;
  const b = p.pts[i]!;
  const seg = p.acc[i]! - p.acc[i - 1]! || 1;
  const t = (cl - p.acc[i - 1]!) / seg;
  let x = a.x + (b.x - a.x) * t;
  let y = a.y + (b.y - a.y) * t;
  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  if (s < 0) {
    x += Math.cos(ang) * s;
    y += Math.sin(ang) * s;
  } else if (s > p.len) {
    x += Math.cos(ang) * (s - p.len);
    y += Math.sin(ang) * (s - p.len);
  }
  return { x, y, ang };
};

const offsetPts = (pts: Pt[], d: number) =>
  pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)]!;
    const b = pts[Math.min(pts.length - 1, i + 1)]!;
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    return { x: p.x - Math.sin(ang) * d, y: p.y + Math.cos(ang) * d };
  });

const poly = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

export const GAUGE = 150;

export const TopBallast: FC<{ path: PathT; width?: number; color?: string }> = ({ path, width = 330, color = "#6F655B" }) => (
  <g>
    <path d={poly(path.pts)} fill="none" stroke="rgba(30,20,20,0.25)" strokeWidth={width + 30} strokeLinejoin="round" />
    <path d={poly(path.pts)} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" />
  </g>
);

export const TopRails: FC<{ path: PathT; from?: number; to?: number; rust?: number }> = ({ path, from = 0, to, rust = 0 }) => {
  const end = to ?? path.len;
  const sleepers: ReactNode[] = [];
  for (let s = from; s < end; s += 46) {
    const p = pathAt(path, s);
    sleepers.push(<rect key={s} x={-125} y={-11} width={250} height={22} fill={R.sleeper} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${((p.ang * 180) / Math.PI + 90).toFixed(2)})`} />);
  }
  const seg = path.pts.filter((_, i) => path.acc[i]! >= from - 10 && path.acc[i]! <= end + 10);
  const railC = rust > 0 ? "#9B6A52" : R.rail;
  return (
    <g>
      {sleepers}
      {[-GAUGE / 2, GAUGE / 2].map((d) => (
        <g key={d}>
          <path d={poly(offsetPts(seg, d))} fill="none" stroke={R.railDark} strokeWidth={16} />
          <path d={poly(offsetPts(seg, d - 3))} fill="none" stroke={railC} strokeWidth={6} />
        </g>
      ))}
    </g>
  );
};

export const SwitchBlades: FC<{ toe: Pt; dirDeg: number; turn: number; throwP: number }> = ({ toe, dirDeg, turn, throwP }) => {
  const len = 420;
  const a = (dirDeg * Math.PI) / 180;
  const side = Math.sign(turn);
  const blade = (offset: number, swing: number) => {
    const bx = toe.x - Math.sin(a) * offset;
    const by = toe.y + Math.cos(a) * offset;
    const ang = a + swing;
    return <path d={`M${bx} ${by} L${bx + Math.cos(ang) * len} ${by + Math.sin(ang) * len}`} stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" />;
  };
  const sw = side * 0.045 * throwP;
  return (
    <g>
      <rect x={toe.x - 130} y={toe.y - 40} width={260} height={len + 60} rx={30} fill="#FFE7A0" opacity={0.18} />
      {blade(-GAUGE / 2 + 8 * throwP * side, sw)}
      {blade(GAUGE / 2 + 8 * throwP * side, sw)}
    </g>
  );
};

export const PointMachine: FC<{ x: number; y: number; throwP: number; lamp: string }> = ({ x, y, throwP, lamp }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={14} y={14} width={170} height={110} rx={12} fill="rgba(10,8,20,0.35)" />
    <rect x={0} y={0} width={170} height={110} rx={12} fill="#3C4150" />
    <rect x={0} y={0} width={170} height={26} rx={12} fill="#575E72" />
    <rect x={-90} y={48} width={90} height={14} fill="#2A2D36" />
    <g transform={`translate(85 55) rotate(${-60 + throwP * 120})`}>
      <rect x={-8} y={-110} width={16} height={110} rx={8} fill="#C9CCD4" />
      <circle cx={0} cy={-110} r={20} fill={R.red} />
    </g>
    <circle cx={140} cy={88} r={14} fill={lamp} />
    <circle cx={140} cy={88} r={34} fill={lamp} opacity={0.3} />
  </g>
);

export const TopCar: FC<{ x: number; y: number; ang: number; car: Car; f?: number }> = ({ x, y, ang, car }) => {
  const len = carLen(car) * 0.62;
  const wid = 230;
  const engine = car.kind === "engine";
  const load = car.load ?? 0;
  const seed = car.seed ?? "t";
  const deg = (ang * 180) / Math.PI;
  const items = load > 0 ? Array.from({ length: Math.round(30 * load) }, (_, i) => ({ u: (random(`${seed}tu${i}`) - 0.5) * (len - 60), v: (random(`${seed}tv${i}`) - 0.5) * (wid + 30), r: random(`${seed}tr${i}`) * 360, w: 48 + random(`${seed}tw${i}`) * 20 })) : [];
  return (
    <g transform={`translate(${x} ${y}) rotate(${deg})`}>
      <rect x={-len / 2 + 20} y={-wid / 2 + 26} width={len} height={wid} rx={30} fill="rgba(15,10,20,0.4)" />
      <rect x={-len / 2} y={-wid / 2} width={len} height={wid} rx={engine ? 40 : 26} fill={car.body} />
      <rect x={-len / 2} y={-wid / 2} width={len} height={wid * 0.18} rx={20} fill="#FFFFFF" opacity={0.18} />
      <rect x={-len / 2} y={wid / 2 - wid * 0.16} width={len} height={wid * 0.16} rx={20} fill="#000000" opacity={0.14} />
      {engine ? (
        <g>
          <path d={`M${len / 2 - 10} ${-wid / 2 + 20} Q${len / 2 + 14} 0 ${len / 2 - 10} ${wid / 2 - 20}`} fill="#141A26" stroke="#141A26" strokeWidth={30} />
          <rect x={-60} y={-wid / 2 + 30} width={140} height={wid - 60} fill="none" stroke="#1E1F27" strokeWidth={8} />
          <path d={`M-60 ${-wid / 2 + 30} L80 ${wid / 2 - 30} M-60 ${wid / 2 - 30} L80 ${-wid / 2 + 30}`} stroke="#1E1F27" strokeWidth={7} />
          <rect x={-len / 2 + 30} y={-30} width={len * 0.32} height={60} rx={10} fill="rgba(0,0,0,0.25)" />
        </g>
      ) : (
        <g>
          {Array.from({ length: 5 }, (_, i) => (
            <rect key={i} x={-len / 2 + 50 + i * ((len - 100) / 5)} y={-14} width={40} height={28} rx={8} fill="rgba(0,0,0,0.2)" />
          ))}
          {car.label ? (
            <g opacity={load > 0.5 ? 0 : 1}>
              <FitText x={0} y={26} text={car.label} size={74} max={len - 70} weight={840} fill={car.labelColor ?? R.ink} anchor="middle" />
            </g>
          ) : null}
        </g>
      )}
      {items.map((it, i) => (
        <Envelope key={i} x={it.u} y={it.v} w={it.w} r={it.r} />
      ))}
      {car.label && load > 0.5 ? (
        <g>
          <rect x={-(len - 80) / 2} y={-46} width={len - 80} height={92} rx={14} fill={car.band ?? R.coldBand} />
          <FitText x={0} y={26} text={car.label} size={70} max={len - 130} weight={840} fill="#FFFFFF" anchor="middle" />
        </g>
      ) : null}
    </g>
  );
};

export const TopTrain: FC<{ cars: Car[]; path: PathT; head: number; f?: number }> = ({ cars, path, head, f = 0 }) => (
  <g>
    {cars
      .map((c, i) => {
        const len = carLen(c) * 0.62;
        const front = head - carX(cars, i) * 0.62;
        const back = front - len;
        const p1 = pathAt(path, front - len * 0.12);
        const p2 = pathAt(path, back + len * 0.12);
        const ang = Math.atan2(p1.y - p2.y, p1.x - p2.x);
        return <TopCar key={i} x={(p1.x + p2.x) / 2} y={(p1.y + p2.y) / 2} ang={ang} car={c} f={f} />;
      })
      .reverse()}
  </g>
);

export const Gravel: FC<{ x: number; y: number; w: number; h: number; color: string; dots?: number; seed?: string; dark?: string; lite?: string }> = ({ x, y, w, h, color, dots = 500, seed = "g", dark = "rgba(0,0,0,0.18)", lite = "rgba(255,255,255,0.12)" }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={color} />
    {Array.from({ length: dots }, (_, i) => (
      <circle key={i} cx={x + random(`${seed}x${i}`) * w} cy={y + random(`${seed}y${i}`) * h} r={2 + random(`${seed}r${i}`) * 5} fill={random(`${seed}c${i}`) > 0.5 ? dark : lite} />
    ))}
  </g>
);

export const Weeds: FC<{ x: number; y: number; s?: number; seed?: string }> = ({ x, y, s = 1, seed = "w" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: 7 }, (_, i) => (
      <ellipse key={i} cx={(random(`${seed}a${i}`) - 0.5) * 120} cy={(random(`${seed}b${i}`) - 0.5) * 70} rx={26 + random(`${seed}c${i}`) * 20} ry={18 + random(`${seed}d${i}`) * 12} fill={i % 2 ? "#5E7A34" : "#728F3E"} />
    ))}
  </g>
);

export const YardSign: FC<{ x: number; y: number; w: number; text: string; lamp?: number; color?: string }> = ({ x, y, w, text, lamp = 0, color = R.red }) => {
  const h = 200;
  return (
    <g>
      <rect x={x - w / 2 - 50} y={y + 70} width={40} height={60} fill="#222" />
      <rect x={x + w / 2 + 10} y={y + 70} width={40} height={60} fill="#222" />
      <rect x={x - w / 2 - 70} y={y + 60} width={w + 140} height={30} fill="#2A2A33" />
      <rect x={x - w / 2 + 24} y={y - h / 2 + 30} width={w} height={h} rx={16} fill="rgba(10,6,16,0.45)" />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={16} fill={color} stroke="#FFFFFF" strokeWidth={12} />
      <FitText x={x} y={y + 46} text={text} size={130} max={w - 80} weight={860} fill="#FFFFFF" anchor="middle" spacing={0.02} />
      {lamp > 0 ? (
        <g>
          <circle cx={x - w / 2 - 30} cy={y - h / 2 - 20} r={26} fill="#FF5A44" />
          <circle cx={x - w / 2 - 30} cy={y - h / 2 - 20} r={70} fill="#FF5A44" opacity={0.3 * lamp} />
        </g>
      ) : null}
    </g>
  );
};

export const Timetable: FC<{ x: number; y: number; w: number; h: number; rows: { dom: string; color: string; p: number }[]; warm: number; safe: number; brand: number }> = ({ x, y, w, h, rows, warm, safe, brand }) => (
  <g>
    <rect x={x + 26} y={y + 34} width={w} height={h} rx={20} fill="rgba(8,6,18,0.45)" />
    <rect x={x - 18} y={y - 18} width={w + 36} height={h + 36} rx={26} fill="#2C2B33" />
    <rect x={x} y={y} width={w} height={h} rx={14} fill={R.paper} />
    <rect x={x} y={y} width={w} height={150} rx={14} fill="#FFFFFF" />
    <rect x={x} y={y + 148} width={w} height={6} fill={R.brand} />
    <text x={x + 50} y={y + 98} fontFamily={FONT.display} fontWeight={760} fontSize={66} letterSpacing="-0.02em" fill={R.ink}>
      Time table
    </text>
    <image href={staticFile("logos/mailinfra-logo-color.svg")} x={x + w - 330} y={y + 46} width={280} height={60} opacity={brand} preserveAspectRatio="xMaxYMid meet" />
    {rows.map((r, i) => {
      const ry = y + 200 + i * 170;
      return (
        <g key={i} opacity={Math.min(1, r.p * 1.5)} transform={`translate(${(1 - r.p) * 30} 0)`}>
          <rect x={x + 36} y={ry} width={w - 72} height={146} rx={18} fill="#FFFFFF" stroke="#E4DDD0" strokeWidth={3} />
          <rect x={x + 36} y={ry} width={18} height={146} rx={8} fill={r.color} />
          <FitText x={x + 86} y={ry + 62} text={r.dom} size={50} max={w - 470} weight={680} family={FONT.ui} fill={R.ink} />
          {Array.from({ length: 7 }, (_, k) => (
            <rect key={k} x={x + 86 + k * 46} y={ry + 92} width={34} height={20} rx={10} fill={k < 1 + Math.round(warm * 4) ? r.color : "#E6E0D5"} />
          ))}
          <text x={x + 86 + 7 * 46 + 12} y={ry + 114} fontFamily={FONT.ui} fontWeight={600} fontSize={40} fill="#6B6670">
            warm-up
          </text>
          <rect x={x + w - 290} y={ry + 40} width={214} height={66} rx={33} fill={R.green} />
          <text x={x + w - 183} y={ry + 87} fontFamily={FONT.ui} fontWeight={720} fontSize={42} fill="#FFFFFF" textAnchor="middle">
            Healthy
          </text>
        </g>
      );
    })}
    <g opacity={safe}>
      <rect x={x + 36} y={y + 200 + rows.length * 170} width={w - 72} height={120} rx={18} fill={R.navy} />
      <FitText x={x + 86} y={y + 200 + rows.length * 170 + 76} text="willowrig.co" size={50} max={w - 470} weight={680} family={FONT.ui} fill="#FFFFFF" />
      <text x={x + w - 86} y={y + 200 + rows.length * 170 + 76} fontFamily={FONT.ui} fontWeight={720} fontSize={40} fill="#BFE8CF" textAnchor="end">
        Safe, no cold email
      </text>
    </g>
  </g>
);

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const RailCaptions: FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1236 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(14,13,18,0.95)", border: "3px solid rgba(255,178,30,0.9)", borderRadius: 20, padding: "10px 32px 14px 22px", boxShadow: "10px 16px 30px rgba(10,8,30,0.45)" }}>
        <svg width={40} height={36} viewBox="0 0 40 36">
          <path d="M2 12 L12 12 L24 3 L24 33 L12 24 L2 24 Z" fill={R.led} />
          <path d="M30 10 Q36 18 30 26" fill="none" stroke={R.led} strokeWidth={4} strokeLinecap="round" />
        </svg>
        <div style={{ fontFamily: FONT.display, fontWeight: 640, fontSize: 60, lineHeight: 1.16, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? "#FFF4DC" : "rgba(255,244,220,0.38)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ReplyCard: FC<{ x: number; y: number; p: number; name: string; initials: string; role: string; subject: string; text: string; tick: number; w?: number }> = ({ x, y, p, name, initials, role, subject, text, tick, w = 900 }) => {
  const s = 0.6 + 0.4 * Math.min(1.04, p);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, transform: `scale(${s})`, transformOrigin: "50% 100%", opacity: Math.min(1, p * 2.5) }}>
      <div style={{ position: "relative", borderRadius: 30, background: "#FFFFFF", boxShadow: "14px 24px 44px rgba(12,10,40,0.5)", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 18, background: R.green }} />
        <div style={{ padding: "26px 36px 28px 56px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <div style={{ width: 92, height: 92, borderRadius: "50%", background: "#1D3557", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 700, fontSize: 42 }}>{initials}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: FONT.ui, fontWeight: 720, fontSize: 50, color: R.ink, letterSpacing: "-0.02em", lineHeight: 1.1 }}>{name}</div>
              <div style={{ fontFamily: FONT.ui, fontWeight: 520, fontSize: 40, color: "#666A74", lineHeight: 1.2 }}>{role}</div>
            </div>
            <div style={{ width: 92, height: 92, borderRadius: "50%", background: R.green, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${tick})`, boxShadow: "0 6px 14px rgba(15,122,66,0.5)" }}>
              <svg width={50} height={50} viewBox="0 0 52 52">
                <path d="M11 27 L22 38 L42 15" fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          <div style={{ marginTop: 14, fontFamily: FONT.ui, fontWeight: 560, fontSize: 40, color: "#666A74", letterSpacing: "-0.01em" }}>{subject}</div>
          <div style={{ marginTop: 6, fontFamily: FONT.ui, fontWeight: 760, fontSize: 76, color: R.ink, letterSpacing: "-0.035em", lineHeight: 1.05 }}>{text}</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: w / 2 - 28, bottom: -26, width: 0, height: 0, borderLeft: "28px solid transparent", borderRight: "28px solid transparent", borderTop: "28px solid #FFFFFF" }} />
    </div>
  );
};

export const Stamp: FC<{ x: number; y: number; p: number; text: string; color?: string; r?: number; size?: number }> = ({ x, y, p, text, color = R.green, r = -8, size = 110 }) => {
  if (p <= 0) return null;
  const s = 1.6 - 0.6 * Math.min(1, p);
  const tw = textW(text, size, 860, FONT.display, 0.04);
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={Math.min(1, p * 2)}>
      <rect x={-tw / 2 - 40} y={-size * 0.85} width={tw + 80} height={size * 1.25} rx={20} fill={color} stroke="#FFFFFF" strokeWidth={10} />
      <text x={0} y={size * 0.2} fontFamily={FONT.display} fontWeight={860} fontSize={size} letterSpacing="0.04em" fill="#FFFFFF" textAnchor="middle">
        {text}
      </text>
    </g>
  );
};

export type TrolleyLoad = "heap" | "neat" | "few";
export const MailTrolley: FC<{ x: number; y: number; load: TrolleyLoad; colors?: string[]; seed?: string; w?: number }> = ({ x, y, load, colors = [R.try, R.get, R.email], seed = "mt", w = 560 }) => {
  const heap = load === "heap"
    ? Array.from({ length: 34 }, (_, i) => {
        const u = random(`${seed}u${i}`);
        const mound = Math.sin(Math.PI * u) ** 0.7;
        return { x: 20 + u * (w - 40), y: -24 - random(`${seed}v${i}`) * mound * 210, r: (random(`${seed}r${i}`) - 0.5) * 80, sack: random(`${seed}s${i}`) > 0.7 };
      }).sort((a, b) => a.y - b.y)
    : [];
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={w / 2 + 40} cy={150} rx={w * 0.62} ry={34} fill="rgba(20,14,30,0.3)" />
      <rect x={-30} y={-150} width={16} height={170} rx={6} fill="#2E2C36" />
      <rect x={-46} y={-160} width={70} height={16} rx={8} fill="#2E2C36" />
      <rect x={0} y={0} width={w} height={34} rx={6} fill="#4B4553" />
      <rect x={0} y={0} width={w} height={10} rx={5} fill="#6E6779" />
      {[70, w - 70].map((wx) => (
        <g key={wx}>
          <rect x={wx - 8} y={30} width={16} height={50} fill="#2E2C36" />
          <circle cx={wx} cy={100} r={38} fill="#1D1C22" />
          <circle cx={wx} cy={100} r={14} fill="#8D8F9B" />
        </g>
      ))}
      {load === "heap"
        ? heap.map((h, i) =>
            h.sack ? (
              <g key={i} transform={`translate(${h.x} ${h.y}) rotate(${h.r * 0.3})`}>
                <ellipse cx={0} cy={0} rx={56} ry={40} fill="#B79E7A" stroke="#6B5A44" strokeWidth={3} />
                <path d="M-8 -38 L0 -54 L10 -38" fill="none" stroke="#6B5A44" strokeWidth={4} />
              </g>
            ) : (
              <Envelope key={i} x={h.x} y={h.y} w={64} r={h.r} />
            ),
          )
        : null}
      {load !== "heap"
        ? colors.slice(0, load === "few" ? 2 : 3).map((c, k) => (
            <g key={k}>
              <rect x={40 + k * 170} y={-96} width={140} height={96} rx={10} fill={c} />
              <rect x={40 + k * 170} y={-96} width={140} height={20} rx={10} fill="#FFFFFF" opacity={0.25} />
              <Envelope x={110 + k * 170} y={-122} w={84} r={(k - 1) * 6} />
            </g>
          ))
        : null}
    </g>
  );
};

export const Bench: FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 520 }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={w / 2 + 40} cy={190} rx={w * 0.6} ry={30} fill="rgba(20,14,30,0.3)" />
    {[0, 1, 2].map((k) => (
      <rect key={k} x={0} y={-150 + k * 34} width={w} height={24} rx={6} fill={k === 0 ? "#8A5A3A" : "#7A4E32"} />
    ))}
    {[0, 1].map((k) => (
      <rect key={`s${k}`} x={-10} y={40 + k * 30} width={w + 20} height={24} rx={6} fill="#8A5A3A" />
    ))}
    {[30, w - 50].map((lx) => (
      <g key={lx}>
        <rect x={lx} y={-160} width={20} height={350} rx={6} fill="#2A2834" />
        <rect x={lx - 20} y={180} width={60} height={14} rx={6} fill="#2A2834" />
      </g>
    ))}
  </g>
);

export const EnvelopeHeap: FC<{ x: number; y: number; rx: number; ry: number; n?: number; seed?: string }> = ({ x, y, rx, ry, n = 40, seed = "eh" }) => (
  <g>
    <ellipse cx={x + 20} cy={y + 24} rx={rx} ry={ry} fill="rgba(20,10,10,0.3)" />
    <ellipse cx={x} cy={y} rx={rx * 0.92} ry={ry * 0.92} fill="#CFC3AE" />
    {Array.from({ length: n }, (_, i) => {
      const a = random(`${seed}a${i}`) * Math.PI * 2;
      const d = Math.sqrt(random(`${seed}d${i}`));
      return <Envelope key={i} x={x + Math.cos(a) * rx * d * 0.9} y={y + Math.sin(a) * ry * d * 0.9} w={56 + random(`${seed}w${i}`) * 22} r={random(`${seed}r${i}`) * 360} />;
    })}
  </g>
);
