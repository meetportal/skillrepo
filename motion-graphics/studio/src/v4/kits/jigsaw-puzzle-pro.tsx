import type { FC, ReactNode } from "react";
import { random, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const J = {
  wood: "#94603A",
  woodDark: "#6E4325",
  woodLite: "#AE7646",
  grain: "rgba(64,30,10,0.30)",
  side: "#8E7752",
  sideDark: "#6F5A3A",
  back: "#BFA984",
  backLite: "#CDB993",
  backLine: "rgba(110,86,52,0.35)",
  ink: "#16203A",
  header: "#2A4FB0",
  headerDeep: "#1A3483",
  paper: "#FFFDF7",
  paperAlt: "#F4EEE2",
  replyRow: "#E6F5EA",
  line: "#E1D8C8",
  sub: "#5A606E",
  red: "#CF2A1F",
  redDeep: "#9A1B13",
  redWall: "#B5231A",
  green: "#1C9A4F",
  greenDeep: "#137A3C",
  teal: "#0E7A72",
  amber: "#F2A20C",
  blue: "#2E62D9",
  try: "#E0662B",
  get: "#7A4FD0",
  email: "#129A8E",
  rose: "#D23D6E",
  skin: "#B97A50",
  skinDark: "#8E5533",
  skinLite: "#D39A6E",
  nail: "#EDCBAE",
  sleeve: "#2F4A73",
  sleeveDark: "#22385A",
  sleeveLite: "#3D5D8C",
  kraft: "#D3B386",
  kraftDark: "#A9885A",
  kraftDeep: "#8C6E44",
  brand: "#2870BC",
  night: "#1C140E",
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

export const shakeAt = (f: number, at: number, amp: number, len = 14): Pt => {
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
export const textW = (text: string, size: number, weight = 700, family = FONT.display) => {
  const key = `${text}|${size}|${weight}|${family}`;
  const hit = measured.get(key);
  if (hit !== undefined) return hit;
  if (!measureCtx && typeof document !== "undefined") measureCtx = document.createElement("canvas").getContext("2d");
  let wv = text.length * size * 0.56;
  if (measureCtx) {
    measureCtx.font = `${weight} ${size}px "${family}"`;
    wv = measureCtx.measureText(text).width;
  }
  measured.set(key, wv);
  return wv;
};

export const fitSize = (text: string, size: number, max: number, weight = 700, family = FONT.display) => Math.min(size, (size * max) / textW(text, size, weight, family));

const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const jit = (seed: string) => random(seed) * 2 - 1;

const TPL: [number, number][] = [
  [0, 0],
  [0.25, 0],
  [0.42, 0.01],
  [0.4, 0.07],
  [0.38, 0.12],
  [0.31, 0.16],
  [0.33, 0.22],
  [0.36, 0.3],
  [0.64, 0.3],
  [0.67, 0.22],
  [0.69, 0.16],
  [0.62, 0.12],
  [0.6, 0.07],
  [0.58, 0.01],
  [0.75, 0],
  [1, 0],
];

export const KNOB_DEPTH = 0.27;

export const edgePts = (a: Pt, b: Pt, bulb: Pt, seed: string): Pt[] => {
  if (bulb.x === 0 && bulb.y === 0) return [a, lerp(a, b, 1 / 3), lerp(a, b, 2 / 3), b];
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const du = jit(`${seed}-u`) * 0.035;
  const vs = 0.92 + jit(`${seed}-v`) * 0.04;
  return TPL.map(([u, v], i) => {
    const uu = i === 0 || i === TPL.length - 1 ? u : u + du;
    return { x: a.x + (b.x - a.x) * uu + bulb.x * v * vs * len, y: a.y + (b.y - a.y) * uu + bulb.y * v * vs * len };
  });
};

const chainToPath = (edges: Pt[][], ox: number, oy: number) => {
  const f = (p: Pt) => `${(p.x - ox).toFixed(1)} ${(p.y - oy).toFixed(1)}`;
  let d = `M${f(edges[0]![0]!)}`;
  for (const e of edges) for (let i = 1; i < e.length; i += 3) d += ` C${f(e[i]!)} ${f(e[i + 1]!)} ${f(e[i + 2]!)}`;
  return `${d} Z`;
};

export type Grid = { cols: number; rows: number; S: number; h: number[][]; v: number[][]; seed: string };

export const makeGrid = (cols: number, rows: number, S: number, seed: string, fix?: (kind: "h" | "v", c: number, r: number, sign: number) => number): Grid => {
  const pick = (k: string) => (random(`${seed}-${k}`) > 0.5 ? 1 : -1);
  const h = Array.from({ length: cols }, (_, c) => Array.from({ length: rows - 1 }, (__, r) => (fix ? fix("h", c, r, pick(`h${c}-${r}`)) : pick(`h${c}-${r}`))));
  const v = Array.from({ length: cols - 1 }, (_, c) => Array.from({ length: rows }, (__, r) => (fix ? fix("v", c, r, pick(`v${c}-${r}`)) : pick(`v${c}-${r}`))));
  return { cols, rows, S, h, v, seed };
};

export const piecePath = (g: Grid, c: number, r: number) => {
  const S = g.S;
  const x0 = c * S;
  const y0 = r * S;
  const x1 = x0 + S;
  const y1 = y0 + S;
  const flat = { x: 0, y: 0 };
  const top = edgePts({ x: x0, y: y0 }, { x: x1, y: y0 }, r === 0 ? flat : { x: 0, y: g.h[c]![r - 1]! }, `${g.seed}h${c}-${r - 1}`);
  const right = edgePts({ x: x1, y: y0 }, { x: x1, y: y1 }, c === g.cols - 1 ? flat : { x: g.v[c]![r]!, y: 0 }, `${g.seed}v${c}-${r}`);
  const bottom = edgePts({ x: x0, y: y1 }, { x: x1, y: y1 }, r === g.rows - 1 ? flat : { x: 0, y: g.h[c]![r]! }, `${g.seed}h${c}-${r}`).reverse();
  const left = edgePts({ x: x0, y: y0 }, { x: x0, y: y1 }, c === 0 ? flat : { x: g.v[c - 1]![r]!, y: 0 }, `${g.seed}v${c - 1}-${r}`).reverse();
  return chainToPath([top, right, bottom, left], x0, y0);
};

export const tabPath = (S: number, seed: string) =>
  chainToPath(
    [
      edgePts({ x: 0, y: 0 }, { x: S, y: 0 }, { x: 0, y: -1 }, `${seed}t`),
      edgePts({ x: S, y: 0 }, { x: S, y: S }, { x: 1, y: 0 }, `${seed}r`),
      edgePts({ x: S, y: S }, { x: 0, y: S }, { x: 0, y: 1 }, `${seed}b`),
      edgePts({ x: 0, y: S }, { x: 0, y: 0 }, { x: -1, y: 0 }, `${seed}l`),
    ],
    0,
    0,
  );

export type PieceState = { x: number; y: number; rot: number; lift: number; s?: number; flip?: number; squash?: number };

export const PicFace: FC<{ c: number; r: number; S: number; href?: string }> = ({ c, r, S, href = "#pz-pic" }) => <use href={href} x={-c * S} y={-r * S} />;

export const BackFace: FC<{ S: number }> = ({ S }) => (
  <g>
    <rect x={-S} y={-S} width={S * 3} height={S * 3} fill={J.back} />
    {Array.from({ length: 22 }, (_, i) => (
      <line key={i} x1={-S} y1={-S + i * (S / 6)} x2={S * 2} y2={-S + i * (S / 6) + 40} stroke={J.backLine} strokeWidth={2} />
    ))}
  </g>
);

export const Piece: FC<{ id: string; d: string; S: number; st: PieceState; face: ReactNode; back?: ReactNode; overlay?: ReactNode }> = ({ id, d, S, st, face, back, overlay }) => {
  const fx = st.flip === undefined ? 1 : Math.cos(st.flip * Math.PI * 2);
  const sc = (st.s ?? 1) * (1 + st.lift * 0.07);
  const sy = st.squash ?? 1;
  const T = `translate(${st.x.toFixed(2)} ${st.y.toFixed(2)}) rotate(${st.rot.toFixed(2)}) scale(${(sc * fx).toFixed(4)} ${(sc * sy).toFixed(4)}) translate(${-S / 2} ${-S / 2})`;
  const ox = 7 + st.lift * 26;
  const oy = 10 + st.lift * 36;
  const showBack = fx < 0;
  return (
    <g>
      <g transform={`translate(${ox} ${oy})`}>
        <g transform={T}>
          <path d={d} fill={`rgba(28,14,4,${0.32 - st.lift * 0.08})`} />
        </g>
      </g>
      <g transform={`translate(${ox * 0.5} ${oy * 0.5})`}>
        <g transform={T}>
          <path d={d} fill="rgba(28,14,4,0.14)" />
        </g>
      </g>
      <g transform="translate(3.5 5)">
        <g transform={T}>
          <path d={d} fill={J.sideDark} />
        </g>
      </g>
      <g transform="translate(1.8 2.6)">
        <g transform={T}>
          <path d={d} fill={J.side} />
        </g>
      </g>
      <g transform={T}>
        <clipPath id={`pc-${id}`}>
          <path d={d} />
        </clipPath>
        <g clipPath={`url(#pc-${id})`}>
          {showBack ? (back ?? <BackFace S={S} />) : face}
          {!showBack ? overlay : null}
          <rect x={-S * 0.4} y={-S * 0.4} width={S * 1.8} height={S * 1.8} fill="url(#pz-sheen)" />
        </g>
        <path d={d} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={2} transform="translate(-1.2 -1.2)" />
        <path d={d} fill="none" stroke="rgba(34,20,8,0.6)" strokeWidth={2} />
      </g>
    </g>
  );
};

export type PicRow = { name: string; initials: string; color: string; subject: string };
export type PicTile = { lines: string[]; color: string; ink: string; icon?: "reply" | "dots" | "gauge" | "sun" };

export const PIC = { S: 300, cols: 4, rows: 5, w: 1200, h: 1500 };
const ROW_TINTS = ["#C9EED5", "#E0D5FA", "#C8ECE6", "#F8D1DE"];

const ReplyIcon: FC<{ x: number; y: number; s?: number; color: string }> = ({ x, y, s = 1, color }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-6 -30 L-40 0 L-6 30 L-6 12 Q30 10 44 36 Q42 -10 -6 -12 Z" fill={color} />
  </g>
);

const TileArt: FC<{ t: PicTile; x: number; y: number }> = ({ t, x, y }) => {
  if (t.icon === "reply")
    return (
      <g>
        <rect x={x} y={y} width={264} height={156} rx={24} fill={t.color} />
        <ReplyIcon x={x + 62} y={y + 74} s={1.05} color={t.ink} />
        <text x={x + 112} y={y + 96} fontFamily={FONT.display} fontWeight={720} fontSize={56} letterSpacing="-0.03em" fill={t.ink}>
          {t.lines[0]}
        </text>
      </g>
    );
  return (
    <g>
      <rect x={x} y={y} width={264} height={156} rx={24} fill={t.color} />
      {t.lines.map((l, i) => (
        <text key={l} x={x + 22} y={y + 66 + i * 54} fontFamily={FONT.display} fontWeight={720} fontSize={fitSize(l, 46, t.icon ? 190 : 226)} letterSpacing="-0.03em" fill={t.ink}>
          {l}
        </text>
      ))}
      {t.icon === "dots"
        ? [J.try, J.get, J.email].map((c, i) => <circle key={c} cx={x + 230} cy={y + 38 + i * 40} r={14} fill={c} stroke="#FFFFFF" strokeWidth={4} />)
        : null}
      {t.icon === "gauge" ? (
        <g transform={`translate(${x + 226} ${y + 96})`}>
          <path d="M-30 0 A30 30 0 0 1 30 0" fill="none" stroke={t.ink} strokeWidth={8} strokeLinecap="round" />
          <path d="M14 -14 A20 20 0 0 1 30 0" fill="none" stroke={J.red} strokeWidth={8} strokeLinecap="round" />
          <line x1={0} y1={0} x2={-14} y2={-22} stroke={t.ink} strokeWidth={6} strokeLinecap="round" />
          <circle cx={0} cy={0} r={6} fill={t.ink} />
        </g>
      ) : null}
    </g>
  );
};

export const InboxPicture: FC<{ title: string; owner: string; rows: PicRow[]; tiles: PicTile[] }> = ({ title, owner, rows, tiles }) => {
  const S = PIC.S;
  return (
    <g>
      <defs>
        <linearGradient id="pz-head" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3A63C9" />
          <stop offset="1" stopColor={J.headerDeep} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={PIC.w} height={S} fill="url(#pz-head)" />
      <circle cx={1040} cy={-60} r={260} fill="rgba(255,255,255,0.07)" />
      <circle cx={180} cy={360} r={200} fill="rgba(255,255,255,0.05)" />
      <text x={64} y={186} fontFamily={FONT.display} fontWeight={720} fontSize={150} letterSpacing="-0.05em" fill="#FFFFFF">
        {title}
      </text>
      <text x={72} y={252} fontFamily={FONT.ui} fontWeight={600} fontSize={40} fill="rgba(255,255,255,0.78)">
        {owner}
      </text>
      <g transform="translate(960 70)">
        <rect x={0} y={0} width={190} height={132} rx={16} fill="#FFFFFF" />
        <path d="M8 12 L95 78 L182 12" fill="none" stroke={J.header} strokeWidth={12} strokeLinejoin="round" />
        <circle cx={186} cy={6} r={28} fill={J.green} stroke="#FFFFFF" strokeWidth={6} />
      </g>
      {rows.map((row, i) => {
        const y0 = S * (i + 1);
        const tile = tiles[i];
        return (
          <g key={row.name}>
            <rect x={0} y={y0} width={PIC.w} height={S} fill={ROW_TINTS[i % ROW_TINTS.length]} />
            {i === 0 ? <rect x={0} y={y0} width={18} height={S} fill={J.green} /> : null}
            <circle cx={138} cy={y0 + 150} r={82} fill={row.color} />
            <text x={138} y={y0 + 174} fontFamily={FONT.display} fontWeight={700} fontSize={66} fill="#FFFFFF" textAnchor="middle" letterSpacing="-0.03em">
              {row.initials}
            </text>
            <text x={258} y={y0 + 132} fontFamily={FONT.ui} fontWeight={740} fontSize={60} letterSpacing="-0.02em" fill={J.ink}>
              {row.name}
            </text>
            <text x={258} y={y0 + 200} fontFamily={FONT.ui} fontWeight={540} fontSize={44} fill={J.sub}>
              {row.subject}
            </text>
            <line x1={0} y1={y0 + S - 2} x2={PIC.w} y2={y0 + S - 2} stroke="rgba(40,30,60,0.12)" strokeWidth={4} />
            {tile ? <TileArt t={tile} x={918} y={y0 + 92} /> : null}
          </g>
        );
      })}
    </g>
  );
};

export const PuzzleDefs: FC<{ picture: ReactNode }> = ({ picture }) => (
  <defs>
    <linearGradient id="pz-sheen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.2} />
      <stop offset="0.45" stopColor="#FFFFFF" stopOpacity={0} />
      <stop offset="1" stopColor="#1A0C02" stopOpacity={0.12} />
    </linearGradient>
    <linearGradient id="pz-gloss" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.22} />
      <stop offset="0.35" stopColor="#FFFFFF" stopOpacity={0.04} />
      <stop offset="0.6" stopColor="#FFFFFF" stopOpacity={0} />
    </linearGradient>
    <radialGradient id="pz-pool" cx="0.3" cy="0.25" r="0.9">
      <stop offset="0" stopColor="#FFD9A0" stopOpacity={0.28} />
      <stop offset="1" stopColor="#FFD9A0" stopOpacity={0} />
    </radialGradient>
    <g id="pz-pic">{picture}</g>
  </defs>
);

export const Table: FC<{ x0: number; y0: number; x1: number; y1: number; plank?: number }> = ({ x0, y0, x1, y1, plank = 280 }) => {
  const n = Math.ceil((y1 - y0) / plank);
  return (
    <g>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={J.wood} />
      {Array.from({ length: n }, (_, i) => {
        const y = y0 + i * plank;
        const tone = random(`pl${i}`);
        return (
          <g key={i}>
            <rect x={x0} y={y} width={x1 - x0} height={plank} fill={tone > 0.5 ? J.woodLite : J.woodDark} opacity={0.18 + tone * 0.22} />
            {Array.from({ length: 7 }, (_, k) => {
              const gy = y + 24 + k * ((plank - 40) / 6) + random(`g${i}-${k}`) * 14;
              const amp = 6 + random(`ga${i}-${k}`) * 10;
              const ph = random(`gp${i}-${k}`) * 900;
              let d = `M${x0} ${gy}`;
              for (let x = x0; x <= x1; x += 240) d += ` Q${x + 120} ${gy + Math.sin((x + ph) / 380) * amp} ${x + 240} ${gy + Math.sin((x + 240 + ph) / 460) * amp * 0.6}`;
              return <path key={k} d={d} fill="none" stroke={J.grain} strokeWidth={k % 3 === 0 ? 3 : 1.6} />;
            })}
            <rect x={x0} y={y + plank - 5} width={x1 - x0} height={5} fill="rgba(40,18,6,0.5)" />
            <rect x={x0} y={y + plank} width={x1 - x0} height={2} fill="rgba(255,220,170,0.12)" />
          </g>
        );
      })}
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="url(#pz-pool)" />
    </g>
  );
};

export const BoxLid: FC<{ x: number; y: number; rot?: number; w?: number; h?: number; title: string; tag: string; children?: ReactNode }> = ({ x, y, rot = 0, w = 1000, h = 1400, title, tag, children }) => {
  const ps = (w - 160) / PIC.w;
  const ph = PIC.h * ps;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) translate(${-w / 2} ${-h / 2})`}>
      <rect x={26} y={34} width={w} height={h} rx={14} fill="rgba(28,14,4,0.34)" />
      <rect x={12} y={16} width={w} height={h} rx={14} fill="rgba(28,14,4,0.18)" />
      <rect x={5} y={8} width={w} height={h} rx={14} fill="#122660" />
      <rect x={0} y={0} width={w} height={h} rx={14} fill={J.headerDeep} />
      <rect x={60} y={40} width={w - 120} height={ph + 40} rx={10} fill="#FFFFFF" />
      <g transform={`translate(80 60) scale(${ps})`}>
        <use href="#pz-pic" />
      </g>
      <text x={64} y={h - 76} fontFamily={FONT.display} fontWeight={720} fontSize={100} letterSpacing="-0.05em" fill="#FFFFFF">
        {title}
      </text>
      <text x={w - 170} y={h - 86} fontFamily={FONT.hand} fontWeight={700} fontSize={56} fill="#FFD166" textAnchor="end">
        {tag}
      </text>
      <g transform={`translate(${w - 420} ${h - 196}) scale(0.3)`}>
        <path d={tabPath(300, "lidicon")} fill="#FFD166" />
      </g>
      <rect x={0} y={0} width={w} height={h} rx={14} fill="url(#pz-gloss)" />
      {children}
    </g>
  );
};

export const SpamTray: FC<{ x: number; y: number; rot?: number; w?: number; h?: number; label: string; children?: ReactNode }> = ({ x, y, rot = 0, w = 900, h = 640, label, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2 + 24} y={-h / 2 + 32} width={w} height={h} rx={16} fill="rgba(28,10,4,0.36)" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill={J.redWall} />
    <rect x={-w / 2 + 34} y={-h / 2 + 34} width={w - 68} height={h - 68} rx={8} fill={J.redDeep} />
    <path d={`M${-w / 2 + 34} ${-h / 2 + 34} L${w / 2 - 34} ${-h / 2 + 34} L${w / 2 - 70} ${-h / 2 + 70} L${-w / 2 + 70} ${-h / 2 + 70} Z`} fill="rgba(0,0,0,0.25)" />
    <path d={`M${-w / 2 + 34} ${-h / 2 + 34} L${-w / 2 + 70} ${-h / 2 + 70} L${-w / 2 + 70} ${h / 2 - 70} L${-w / 2 + 34} ${h / 2 - 34} Z`} fill="rgba(0,0,0,0.18)" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={4} />
    <g>{children}</g>
    <g transform={`translate(${-w / 2 + 40} ${-h / 2 - 70}) rotate(-6)`}>
      <rect x={10} y={14} width={430} height={170} rx={12} fill="rgba(28,10,4,0.35)" />
      <rect x={0} y={0} width={430} height={170} rx={12} fill="#FFFFFF" />
      <rect x={150} y={-18} width={130} height={40} fill="rgba(236,226,200,0.85)" transform="rotate(3 215 2)" />
      <text x={215} y={128} fontFamily={FONT.display} fontWeight={800} fontSize={124} letterSpacing="-0.04em" fill={J.red} textAnchor="middle">
        {label}
      </text>
    </g>
  </g>
);

export const BoxTray: FC<{ x: number; y: number; rot?: number; w?: number; h?: number; children?: ReactNode }> = ({ x, y, rot = 0, w = 1100, h = 1000, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2 + 26} y={-h / 2 + 34} width={w} height={h} rx={14} fill="rgba(28,14,4,0.36)" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill={J.headerDeep} />
    <rect x={-w / 2 + 40} y={-h / 2 + 40} width={w - 80} height={h - 80} rx={6} fill={J.kraft} />
    <path d={`M${-w / 2 + 40} ${-h / 2 + 40} L${w / 2 - 40} ${-h / 2 + 40} L${w / 2 - 84} ${-h / 2 + 84} L${-w / 2 + 84} ${-h / 2 + 84} Z`} fill={J.kraftDeep} />
    <path d={`M${-w / 2 + 40} ${-h / 2 + 40} L${-w / 2 + 84} ${-h / 2 + 84} L${-w / 2 + 84} ${h / 2 - 84} L${-w / 2 + 40} ${h / 2 - 40} Z`} fill={J.kraftDark} />
    <path d={`M${w / 2 - 40} ${-h / 2 + 40} L${w / 2 - 84} ${-h / 2 + 84} L${w / 2 - 84} ${h / 2 - 84} L${w / 2 - 40} ${h / 2 - 40} Z`} fill="#C3A274" />
    <path d={`M${-w / 2 + 40} ${h / 2 - 40} L${-w / 2 + 84} ${h / 2 - 84} L${w / 2 - 84} ${h / 2 - 84} L${w / 2 - 40} ${h / 2 - 40} Z`} fill="#DEC193" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={4} />
    <g>{children}</g>
  </g>
);

export const Envelope: FC<{ x: number; y: number; rot?: number; s?: number; lift?: number; tint?: string }> = ({ x, y, rot = 0, s = 1, lift = 0, tint = "#FFFFFF" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * (1 + lift * 0.06)})`}>
    <rect x={-80 + 8 + lift * 14} y={-54 + 10 + lift * 20} width={160} height={108} rx={8} fill="rgba(28,14,4,0.3)" />
    <rect x={-80} y={-54} width={160} height={108} rx={8} fill={tint} />
    <path d="M-80 -48 L0 12 L80 -48" fill="none" stroke="#C9C1B2" strokeWidth={6} strokeLinejoin="round" />
    <path d="M-80 54 L-22 4 M80 54 L22 4" fill="none" stroke="#E2DBCE" strokeWidth={4} />
    <rect x={-80} y={-54} width={160} height={108} rx={8} fill="none" stroke="rgba(30,18,8,0.25)" strokeWidth={2} />
  </g>
);

export const Hand: FC<{ x: number; y: number; angle?: number; lift?: number; s?: number }> = ({ x, y, angle = 40, lift = 0, s = 1.25 }) => {
  const body = (shadow: boolean) => {
    const c = (v: string) => (shadow ? "rgba(28,14,4,0.3)" : v);
    return (
      <g>
        <path d="M330 -112 L1700 -150 L1700 150 L330 112 Z" fill={c(J.sleeve)} />
        {!shadow ? <path d="M330 30 L1700 40 L1700 150 L330 112 Z" fill={J.sleeveDark} opacity={0.75} /> : null}
        {!shadow ? <path d="M330 -112 L1700 -150 L1700 -110 L330 -80 Z" fill={J.sleeveLite} opacity={0.6} /> : null}
        <rect x={300} y={-116} width={56} height={232} rx={18} fill={c(J.sleeveDark)} />
        <path d="M170 -76 Q240 -92 320 -88 L320 88 Q240 96 170 80 Z" fill={c(J.skin)} />
        <ellipse cx={156} cy={2} rx={112} ry={94} fill={c(J.skin)} />
        <path d="M150 -60 Q100 -84 44 -54 Q20 -40 26 -20 Q34 -4 60 -12 Q100 -26 142 -10 Z" fill={c(J.skinLite)} />
        <path d="M158 -84 Q110 -112 70 -96 Q52 -86 60 -70 Q70 -58 92 -64 Q124 -70 156 -52 Z" fill={c(J.skin)} />
        <path d="M176 -92 Q140 -124 106 -116 Q90 -110 96 -94 Q104 -82 124 -86 Q150 -88 172 -70 Z" fill={c(J.skinDark)} />
        <path d="M150 64 Q96 70 46 40 Q22 26 26 10 Q34 -4 56 6 Q100 28 148 22 Z" fill={c(J.skinLite)} />
        {!shadow ? (
          <g>
            <path d="M36 -40 Q26 -30 32 -18" stroke={J.nail} strokeWidth={10} strokeLinecap="round" fill="none" />
            <path d="M36 14 Q28 24 38 34" stroke={J.nail} strokeWidth={10} strokeLinecap="round" fill="none" />
            <path d="M140 -40 Q190 -50 240 -40" stroke={J.skinLite} strokeWidth={12} strokeLinecap="round" fill="none" opacity={0.5} />
            <path d="M110 -30 Q90 -30 72 -24" stroke={J.skinDark} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.5} />
          </g>
        ) : null}
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y})`}>
      <g transform={`translate(${20 + lift * 26} ${28 + lift * 34}) rotate(${angle}) scale(${s})`}>{body(true)}</g>
      <g transform={`rotate(${angle}) scale(${s * (1 + lift * 0.05)})`}>{body(false)}</g>
    </g>
  );
};

export const Crease: FC<{ S: number; p: number }> = ({ S, p }) => {
  if (p <= 0) return null;
  return (
    <g opacity={Math.min(1, p)}>
      <rect x={-S} y={S * 0.8} width={S * 3} height={S * 0.1} fill="rgba(255,255,255,0.24)" />
      <rect x={-S} y={S * 0.9} width={S * 3} height={S} fill="rgba(20,6,2,0.24)" />
      <rect x={-S} y={-S} width={S * 3} height={S * 1.02} fill="rgba(20,6,2,0.12)" />
      <path d={`M${-40} ${S * 0.86} L${S * 0.25} ${S * 0.82} L${S * 0.5} ${S * 0.9} L${S * 0.78} ${S * 0.83} L${S + 40} ${S * 0.88}`} fill="none" stroke="rgba(30,8,4,0.78)" strokeWidth={7} strokeLinejoin="round" />
      <path d={`M${S * 0.78} ${S * 0.83} L${S * 0.9} ${S * 0.66} L${S * 1.02} ${S * 0.58} L${S * 1.12} ${S * 0.44}`} fill="none" stroke="rgba(30,8,4,0.62)" strokeWidth={5} strokeLinejoin="round" />
      <path d={`M${S * 0.25} ${S * 0.82} L${S * 0.12} ${S * 1.0} L${S * 0.16} ${S * 1.16}`} fill="none" stroke="rgba(30,8,4,0.55)" strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

export const DomainFace: FC<{ S: number; domain: string; sub: string }> = ({ S, domain, sub }) => (
  <g>
    <rect x={-S} y={-S} width={S * 3} height={S * 3} fill={J.red} />
    <rect x={-S} y={-S} width={S * 3} height={S * 3} fill="url(#pz-gloss)" />
    <text x={S / 2} y={S * 0.5} fontFamily={FONT.display} fontWeight={720} fontSize={fitSize(domain, 64, S * 1.02)} letterSpacing="-0.04em" fill="#FFFFFF" textAnchor="middle">
      {domain}
    </text>
    <text x={S / 2} y={S * 0.5 + 60} fontFamily={FONT.ui} fontWeight={650} fontSize={40} fill="rgba(255,255,255,0.85)" textAnchor="middle">
      {sub}
    </text>
  </g>
);

export const InvoiceFace: FC<{ S: number; from: string; to: string }> = ({ S, from, to }) => (
  <g>
    <rect x={-S} y={-S} width={S * 3} height={S * 3} fill="#FFFFFF" />
    <rect x={-S} y={S * 0.18} width={S * 3} height={92} fill={J.ink} />
    <text x={S * 0.1} y={S * 0.18 + 68} fontFamily={FONT.display} fontWeight={720} fontSize={60} letterSpacing="-0.03em" fill="#FFFFFF">
      Invoice
    </text>
    <text x={S * 0.1} y={S * 0.18 + 146} fontFamily={FONT.ui} fontWeight={650} fontSize={38} fill={J.ink}>
      {from}
    </text>
    <text x={S * 0.1} y={S * 0.18 + 194} fontFamily={FONT.ui} fontWeight={560} fontSize={36} fill={J.sub}>
      {to}
    </text>
  </g>
);

export const SafeTag: FC<{ x: number; y: number; rot?: number; p: number; text: string }> = ({ x, y, rot = -6, p, text }) => {
  if (p <= 0) return null;
  const s = 1 + (1 - Math.min(1, p)) * 0.5;
  const w = textW(text, 110) + 190;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={Math.min(1, p * 2)}>
      <rect x={-w / 2 + 14} y={-80 + 20} width={w} height={160} rx={80} fill="rgba(20,10,2,0.35)" />
      <rect x={-w / 2} y={-80} width={w} height={160} rx={80} fill={J.green} />
      <rect x={-w / 2 + 8} y={-72} width={w - 16} height={144} rx={72} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={4} />
      <g transform={`translate(${-w / 2 + 92} 0)`}>
        <path d="M0 -50 L42 -34 L42 6 Q42 38 0 56 Q-42 38 -42 6 L-42 -34 Z" fill="#FFFFFF" />
        <path d="M-18 2 L-4 16 L20 -12" fill="none" stroke={J.green} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <text x={-w / 2 + 160} y={38} fontFamily={FONT.display} fontWeight={720} fontSize={110} letterSpacing="-0.04em" fill="#FFFFFF">
        {text}
      </text>
    </g>
  );
};

export const ReplyCard: FC<{ x: number; y: number; rot?: number; p: number; name: string; initials: string; color: string; subject: string; text: string; w?: number }> = ({ x, y, rot = -3, p, name, initials, color, subject, text, w = 800 }) => {
  if (p <= 0) return null;
  const k = Math.min(1, p);
  const h = 330;
  const ts = fitSize(text, 70, w - 100, 760, FONT.ui);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot * k}) scale(${0.55 + 0.45 * p})`} opacity={Math.min(1, p * 3)}>
      <rect x={-w / 2 + 24 + (1 - k) * 20} y={-h / 2 + 34 + (1 - k) * 30} width={w} height={h} rx={26} fill="rgba(20,10,2,0.34)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill="#FFFFFF" />
      <rect x={-w / 2} y={-h / 2} width={22} height={h} rx={11} fill={J.green} />
      <circle cx={-w / 2 + 104} cy={-h / 2 + 88} r={52} fill={color} />
      <text x={-w / 2 + 104} y={-h / 2 + 106} fontFamily={FONT.display} fontWeight={700} fontSize={46} fill="#FFFFFF" textAnchor="middle">
        {initials}
      </text>
      <text x={-w / 2 + 182} y={-h / 2 + 84} fontFamily={FONT.ui} fontWeight={760} fontSize={50} fill={J.night}>
        {name}
      </text>
      <text x={-w / 2 + 182} y={-h / 2 + 132} fontFamily={FONT.ui} fontWeight={540} fontSize={38} fill={J.sub}>
        {subject}
      </text>
      <text x={-w / 2 + 56} y={-h / 2 + 260} fontFamily={FONT.ui} fontWeight={760} fontSize={ts} letterSpacing="-0.02em" fill={J.night}>
        {text}
      </text>
      <g transform={`translate(${w / 2 - 78} ${-h / 2 + 88}) scale(${Math.max(0, Math.min(1.1, (p - 0.6) * 2.5))})`}>
        <circle cx={0} cy={0} r={44} fill={J.green} />
        <path d="M-20 2 L-6 16 L21 -13" fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
};

export type PanelRow = { dom: string; color: string; p: number };

export const MailinfraCard: FC<{ x: number; y: number; rot?: number; p: number; rows: PanelRow[]; warm: number; w?: number }> = ({ x, y, rot = -2, p, rows, warm, w = 780 }) => {
  if (p <= 0) return null;
  const h = 600;
  return (
    <g transform={`translate(${x} ${y + (1 - Math.min(1, p)) * 900}) rotate(${rot})`}>
      <rect x={-w / 2 + 24} y={-h / 2 + 32} width={w} height={h} rx={22} fill="rgba(20,10,2,0.36)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill="#FFFFFF" />
      <rect x={-w / 2} y={-h / 2} width={w} height={12} rx={6} fill={J.brand} />
      <image href={staticFile("logos/mailinfra-logo-color.svg")} x={-w / 2 + 44} y={-h / 2 + 46} width={330} height={74} />
      {rows.map((r, i) => {
        const ry = -h / 2 + 200 + i * 100;
        return (
          <g key={r.dom} opacity={Math.min(1, r.p * 2)}>
            <rect x={-w / 2 + 44} y={ry - 34} width={26} height={26} rx={7} fill={r.color} />
            <text x={-w / 2 + 88} y={ry - 8} fontFamily={FONT.ui} fontWeight={640} fontSize={44} fill={J.night}>
              {r.dom}
            </text>
            <g transform={`translate(${w / 2 - 124} ${ry - 20}) scale(${Math.min(1.06, r.p)})`}>
              <rect x={-84} y={-32} width={168} height={64} rx={32} fill={J.green} />
              <text x={0} y={13} fontFamily={FONT.ui} fontWeight={720} fontSize={36} fill="#FFFFFF" textAnchor="middle">
                Healthy
              </text>
            </g>
            <line x1={-w / 2 + 44} y1={ry + 34} x2={w / 2 - 44} y2={ry + 34} stroke="#ECE7DD" strokeWidth={3} />
          </g>
        );
      })}
      <g opacity={Math.min(1, warm * 2)}>
        <text x={-w / 2 + 44} y={h / 2 - 56} fontFamily={FONT.ui} fontWeight={640} fontSize={44} fill={J.night}>
          Warm-up
        </text>
        <rect x={w / 2 - 184} y={h / 2 - 100} width={128} height={64} rx={32} fill={warm > 0.5 ? J.brand : "#CFCAC0"} />
        <circle cx={w / 2 - 152 + 64 * Math.min(1, warm)} cy={h / 2 - 68} r={25} fill="#FFFFFF" />
      </g>
    </g>
  );
};

export type CtaLine = { text: string; size: number; color: string; weight?: number; reveal: number; underline?: boolean };

export const CtaLabel: FC<{ x: number; y: number; rot?: number; p: number; w?: number; h?: number; lines: CtaLine[] }> = ({ x, y, rot = -2, p, w = 900, h = 660, lines }) => {
  if (p <= 0) return null;
  const s = 1 + (1 - Math.min(1, p)) * 0.18;
  const gap = (h - lines.reduce((a, l) => a + l.size, 0)) / (lines.length + 1);
  let cy = 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={Math.min(1, p * 2.5)}>
      <rect x={-w / 2 + 18} y={-h / 2 + 26} width={w} height={h} rx={30} fill="rgba(10,10,30,0.34)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={30} fill="#FFFDF7" />
      <rect x={-w / 2 + 16} y={-h / 2 + 16} width={w - 32} height={h - 32} rx={22} fill="none" stroke={J.amber} strokeWidth={6} />
      {lines.map((l, i) => {
        cy += gap + l.size;
        const size = fitSize(l.text, l.size, w - 90, l.weight ?? 720);
        const tw = textW(l.text, size, l.weight ?? 720);
        const top = -h / 2 + cy;
        const rv = Math.max(0, Math.min(1, l.reveal));
        return (
          <g key={l.text}>
            <clipPath id={`cta-${i}`}>
              <rect x={-tw / 2 - 20} y={top - size * 1.1} width={(tw + 60) * rv} height={size * 1.5} />
            </clipPath>
            <g clipPath={`url(#cta-${i})`}>
              <text x={0} y={top - size * 0.12} fontFamily={FONT.display} fontWeight={l.weight ?? 720} fontSize={size} letterSpacing="-0.04em" fill={l.color} textAnchor="middle">
                {l.text}
              </text>
              {l.underline ? <rect x={-tw / 2} y={top + size * 0.04} width={tw} height={Math.max(8, size * 0.07)} rx={4} fill={l.color} /> : null}
            </g>
          </g>
        );
      })}
    </g>
  );
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const PuzzleCaptions: FC<{ f: number; lines: CaptionLine[]; y?: number; hidden?: [number, number][] }> = ({ f, lines, y = 1300, hidden = [] }) => {
  if (hidden.some(([a, b]) => f >= a && f < b)) return null;
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ background: "rgba(22,24,44,0.94)", borderRadius: 20, padding: "10px 32px 14px", boxShadow: "10px 16px 30px rgba(20,10,2,0.45)", borderTop: `6px solid ${J.amber}` }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 640, fontSize: 62, lineHeight: 1.16, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? "#FFF6E2" : "rgba(255,246,226,0.4)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
