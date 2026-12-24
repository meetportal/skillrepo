import { createContext, useContext, type FC, type ReactNode } from "react";
import { AbsoluteFill, random, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const U = 100;
export const ZS = 108;
export type Pt = { x: number; y: number };
export type V3 = [number, number, number];
export const iso = (gx: number, gy: number, z = 0): Pt => ({ x: (gx - gy) * U, y: ((gx + gy) * U) / 2 - z * ZS });
export const pts = (list: V3[]) =>
  list
    .map(([a, b, c]) => {
      const p = iso(a, b, c);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");

export const K = {
  ground: "#D6BD97",
  asphalt: "#4C4B59",
  lane: "#F3E7C9",
  curb: "#EEE0C4",
  grass: "#8DAE52",
  grassDark: "#668F3C",
  path: "#E4D2AE",
  brick: "#B9472F",
  cream: "#F2E2C0",
  stone: "#C2B6A2",
  roof: "#D9C49F",
  red: "#E5392D",
  redDeep: "#8C1B14",
  green: "#22B865",
  greenDeep: "#117A3F",
  amber: "#FFB547",
  bulb: "#FFE2A0",
  window: "#FFCB6E",
  glass: "#3A4868",
  brand: "#2870BC",
  ink: "#17161E",
  paper: "#FFF7E8",
  steel: "#4E515E",
  night: "#1D1E3C",
};

export type Dom = "try" | "get" | "email";
export const DOMAIN: Record<Dom | "main", string> = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };
export const DOM_C: Record<Dom, string> = { try: "#E8731E", get: "#6A4CD6", email: "#14907A" };

export type VKind = "mail" | "cold" | "invoice" | "client" | "hiring" | "try" | "get" | "email" | "reply" | "auto" | "autoG";
export type VanKind = Exclude<VKind, "auto" | "autoG">;
export const VAN: Record<VanKind, { body: string; band: string; text: string; label: string[] }> = {
  mail: { body: "#C9372C", band: "#F3D36B", text: "#FFF3D6", label: ["Dak"] },
  cold: { body: "#EDE7DB", band: "#C9372C", text: "#A3231A", label: ["cold", "email"] },
  invoice: { body: "#F6C630", band: "#1E1C22", text: "#1E1C22", label: ["Invoice"] },
  client: { body: "#2F6FD0", band: "#F6F1E6", text: "#FFFFFF", label: ["Client"] },
  hiring: { body: "#7B4FD2", band: "#F6F1E6", text: "#FFFFFF", label: ["Hiring"] },
  try: { body: DOM_C.try, band: "#FFE6C4", text: "#FFFFFF", label: [] },
  get: { body: DOM_C.get, band: "#E8E0FF", text: "#FFFFFF", label: [] },
  email: { body: DOM_C.email, band: "#D6F6EE", text: "#FFFFFF", label: [] },
  reply: { body: "#1FA55B", band: "#E8FFF0", text: "#FFFFFF", label: ["Reply"] },
};

const rgb = (h: string): [number, number, number] => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const hex = (c: number[]) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`;
export const mix = (a: string, b: string, t: number) => {
  const x = rgb(a);
  const y = rgb(b);
  return hex(x.map((v, i) => v + (y[i]! - v) * t));
};

export type Face = "top" | "left" | "right" | "flat";
export const tone = (c: string, face: Face, dusk: number) => {
  const base = face === "top" ? mix(c, "#FFEED2", 0.16) : face === "left" ? mix(c, "#FFD7A0", 0.08) : face === "right" ? mix(mix(c, "#141024", 0.36), "#4A4F96", 0.14) : c;
  return mix(base, face === "right" ? "#171936" : "#2B2D5E", dusk * 0.5);
};

export type Env = { f: number; dusk: number; lights: number; lampFrom: number };
const EnvCtx = createContext<Env>({ f: 0, dusk: 0, lights: 0, lampFrom: 99999 });
export const EnvProvider = EnvCtx.Provider;
export const useEnv = () => useContext(EnvCtx);
export const lampOn = (env: Env, seed: string) => Math.max(0, Math.min(1, (env.f - env.lampFrom - random(`lamp${seed}`) * 36) / 18));
const litBy = (env: Env, seed: string) => random(seed) < env.lights * 0.92;

const mat = (p: Pt, m: string) => `matrix(${m},${p.x.toFixed(1)},${p.y.toFixed(1)})`;
export const LeftFace: FC<{ x: number; y: number; z: number; children?: ReactNode }> = ({ x, y, z, children }) => <g transform={mat(iso(x, y, z), "1,0.5,0,1")}>{children}</g>;
export const RightFace: FC<{ x: number; y: number; z: number; children?: ReactNode }> = ({ x, y, z, children }) => <g transform={mat(iso(x, y, z), "1,-0.5,0,1")}>{children}</g>;
export const Flat: FC<{ x: number; y: number; z?: number; children?: ReactNode }> = ({ x, y, z = 0, children }) => <g transform={mat(iso(x, y, z), "1,0.5,-1,0.5")}>{children}</g>;

export const Box: FC<{ x: number; y: number; w: number; d: number; h: number; z?: number; c: string; top?: string; side?: string; edge?: boolean }> = ({ x, y, w, d, h, z = 0, c, top, side, edge = true }) => {
  const { dusk } = useEnv();
  const z1 = z + h;
  return (
    <g>
      <polygon points={pts([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z1], [x, y + d, z1]])} fill={tone(c, "left", dusk)} />
      <polygon points={pts([[x + w, y + d, z], [x + w, y, z], [x + w, y, z1], [x + w, y + d, z1]])} fill={tone(side ?? c, "right", dusk)} />
      <polygon points={pts([[x, y, z1], [x + w, y, z1], [x + w, y + d, z1], [x, y + d, z1]])} fill={tone(top ?? c, "top", dusk)} />
      {edge ? <polyline points={pts([[x, y + d, z1], [x + w, y + d, z1], [x + w, y, z1]])} fill="none" stroke="rgba(255,244,222,0.4)" strokeWidth={1.6} /> : null}
    </g>
  );
};

export const SUN = { x: 1.0, y: -0.38 };
type P2 = [number, number];
const cross = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const hull = (p: P2[]) => {
  const s = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const lo: P2[] = [];
  for (const q of s) {
    while (lo.length >= 2 && cross(lo[lo.length - 2]!, lo[lo.length - 1]!, q) <= 0) lo.pop();
    lo.push(q);
  }
  const up: P2[] = [];
  for (const q of [...s].reverse()) {
    while (up.length >= 2 && cross(up[up.length - 2]!, up[up.length - 1]!, q) <= 0) up.pop();
    up.push(q);
  }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};
export const shadowPts = (x: number, y: number, w: number, d: number, h: number) => {
  const base: P2[] = [[x, y], [x + w, y], [x + w, y + d], [x, y + d]];
  return pts(hull([...base, ...base.map(([a, b]): P2 => [a + h * SUN.x, b + h * SUN.y])]).map(([a, b]): V3 => [a, b, 0]));
};
export const Shade: FC<{ x: number; y: number; w: number; d: number; h: number; o?: number }> = ({ x, y, w, d, h, o = 0.26 }) => {
  const { dusk } = useEnv();
  return <polygon points={shadowPts(x, y, w, d, h)} fill="#2A1C3A" opacity={o * (1 - 0.45 * dusk)} />;
};

export type Item = { key: string; x0: number; y0: number; x1: number; y1: number; z0: number; h: number; node: ReactNode };
export const item = (key: string, x0: number, y0: number, x1: number, y1: number, h: number, node: ReactNode, z0 = 0): Item => ({ key, x0, y0, x1, y1, h, z0, node });
type SB = { l: number; r: number; t: number; b: number };
const sbox = (it: Item): SB => ({ l: (it.x0 - it.y1) * U, r: (it.x1 - it.y0) * U, t: ((it.x0 + it.y0) * U) / 2 - (it.z0 + it.h) * ZS - 40, b: ((it.x1 + it.y1) * U) / 2 - it.z0 * ZS + 10 });
const hit = (a: SB, b: SB) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
const order = (a: Item, b: Item) => {
  const e = 1e-6;
  if (a.x1 <= b.x0 + e) return -1;
  if (b.x1 <= a.x0 + e) return 1;
  if (a.y1 <= b.y0 + e) return -1;
  if (b.y1 <= a.y0 + e) return 1;
  if (a.z0 !== b.z0) return a.z0 - b.z0;
  return a.x0 + a.x1 + a.y0 + a.y1 - (b.x0 + b.x1 + b.y0 + b.y1);
};
export const viewOf = (cam: Cam, margin = 160): SB => ({ l: cam.x - 540 / cam.zoom - margin, r: cam.x + 540 / cam.zoom + margin, t: cam.y - 960 / cam.zoom - margin, b: cam.y + 960 / cam.zoom + margin });
export const sortItems = (list: Item[], view: SB) => {
  const items = list.filter((it) => hit(sbox(it), view));
  const n = items.length;
  const boxes = items.map(sbox);
  const indeg = new Array<number>(n).fill(0);
  const out: number[][] = items.map(() => []);
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (!hit(boxes[i]!, boxes[j]!)) continue;
      if (order(items[i]!, items[j]!) < 0) {
        out[i]!.push(j);
        indeg[j]!++;
      } else {
        out[j]!.push(i);
        indeg[i]!++;
      }
    }
  }
  const sum = items.map((it) => it.x0 + it.x1 + it.y0 + it.y1);
  const done = new Array<boolean>(n).fill(false);
  const res: Item[] = [];
  for (let k = 0; k < n; k++) {
    let best = -1;
    for (let i = 0; i < n; i++) if (!done[i] && indeg[i] === 0 && (best < 0 || sum[i]! < sum[best]!)) best = i;
    if (best < 0) for (let i = 0; i < n; i++) if (!done[i] && (best < 0 || sum[i]! < sum[best]!)) best = i;
    done[best] = true;
    res.push(items[best]!);
    for (const j of out[best]!) indeg[j]!--;
  }
  return res;
};

export type Cam = { x: number; y: number; zoom: number; rot: number };
export type CamKey = { at: number; dur?: number; ease?: (t: number) => number; cam: Partial<Cam> };
export const rig = (f: number, start: Cam, list: CamKey[]): Cam => {
  let cur = start;
  for (const k of list) {
    if (f < k.at) break;
    const prev = cur;
    const target = { ...cur, ...k.cam };
    const d = k.dur ?? 45;
    const p = d <= 0 ? 1 : (k.ease ?? EASE.inOut)(Math.min(1, (f - k.at) / d));
    cur = { x: prev.x + (target.x - prev.x) * p, y: prev.y + (target.y - prev.y) * p, zoom: prev.zoom + (target.zoom - prev.zoom) * p, rot: prev.rot + (target.rot - prev.rot) * p };
  }
  return cur;
};
export const shakeAt = (f: number, t: number, amp: number, len = 18) => {
  if (f < t || f > t + len) return { x: 0, y: 0, r: 0 };
  const k = Math.exp(-(f - t) / (len / 3));
  return { x: Math.sin((f - t) * 2.3) * amp * k, y: Math.cos((f - t) * 2.9) * amp * 0.7 * k, r: Math.sin((f - t) * 1.7) * amp * 0.03 * k };
};

const GLOWS: [string, string][] = [
  ["glowWin", "255,196,104"],
  ["glowLamp", "255,210,140"],
  ["glowRed", "255,58,40"],
  ["glowGreen", "60,230,130"],
  ["glowAmber", "255,176,50"],
  ["glowHead", "255,240,205"],
];
const Defs = () => (
  <defs>
    {GLOWS.map(([id, c]) => (
      <radialGradient key={id} id={id}>
        <stop offset="0%" stopColor={`rgba(${c},0.9)`} />
        <stop offset="45%" stopColor={`rgba(${c},0.32)`} />
        <stop offset="100%" stopColor={`rgba(${c},0)`} />
      </radialGradient>
    ))}
    <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="rgba(255,228,170,0.8)" />
      <stop offset="100%" stopColor="rgba(255,228,170,0)" />
    </linearGradient>
  </defs>
);

export const World: FC<{ cam: Cam; shake?: { x: number; y: number; r: number }; bg: string; children?: ReactNode }> = ({ cam, shake = { x: 0, y: 0, r: 0 }, bg, children }) => (
  <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0 }}>
      <Defs />
      <g transform={`translate(${540 + shake.x} ${960 + shake.y}) rotate(${cam.rot + shake.r}) scale(${cam.zoom}) translate(${-cam.x} ${-cam.y})`}>{children}</g>
    </svg>
  </AbsoluteFill>
);

export const toScreen = (cam: Cam, p: Pt) => ({ x: 540 + (p.x - cam.x) * cam.zoom, y: 960 + (p.y - cam.y) * cam.zoom });

export type Road = { axis: "x" | "y"; at: number; from: number; to: number; w?: number };
const roadPoly = (r: Road): V3[] => {
  const w = r.w ?? 2.2;
  return r.axis === "x" ? [[r.from, r.at, 0], [r.to, r.at, 0], [r.to, r.at + w, 0], [r.from, r.at + w, 0]] : [[r.at, r.from, 0], [r.at + w, r.from, 0], [r.at + w, r.to, 0], [r.at, r.to, 0]];
};
export const Roads: FC<{ roads: Road[] }> = ({ roads }) => {
  const { dusk } = useEnv();
  const asphalt = tone(K.asphalt, "flat", dusk);
  const curb = tone(K.curb, "flat", dusk);
  const lane = tone(K.lane, "flat", dusk);
  const xs = roads.filter((r) => r.axis === "x");
  const ys = roads.filter((r) => r.axis === "y");
  const cross: V3[][] = [];
  for (const a of xs)
    for (const b of ys) {
      const wa = a.w ?? 2.2;
      const wb = b.w ?? 2.2;
      if (b.at + wb <= a.from || b.at >= a.to || a.at + wa <= b.from || a.at >= b.to) continue;
      cross.push([[b.at, a.at, 0], [b.at + wb, a.at, 0], [b.at + wb, a.at + wa, 0], [b.at, a.at + wa, 0]]);
    }
  return (
    <g>
      {roads.map((r, i) => (
        <polygon key={`r${i}`} points={pts(roadPoly(r))} fill={asphalt} stroke={curb} strokeWidth={9} />
      ))}
      {roads.map((r, i) => {
        const m = (r.w ?? 2.2) / 2;
        const a = r.axis === "x" ? iso(r.from, r.at + m) : iso(r.at + m, r.from);
        const b = r.axis === "x" ? iso(r.to, r.at + m) : iso(r.at + m, r.to);
        return <line key={`m${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={lane} strokeWidth={5} strokeDasharray="36 30" />;
      })}
      {cross.map((c, i) => (
        <polygon key={`c${i}`} points={pts(c)} fill={asphalt} />
      ))}
    </g>
  );
};

export const Zebra: FC<{ x: number; y: number; axis: "x" | "y"; len?: number; n?: number }> = ({ x, y, axis, len = 2.2, n = 6 }) => {
  const { dusk } = useEnv();
  const c = tone(K.lane, "flat", dusk);
  const step = len / n;
  return (
    <g opacity={0.85}>
      {Array.from({ length: n }, (_, i) =>
        axis === "x" ? (
          <polygon key={i} points={pts([[x, y + i * step + 0.06, 0], [x + 0.7, y + i * step + 0.06, 0], [x + 0.7, y + (i + 0.55) * step, 0], [x, y + (i + 0.55) * step, 0]])} fill={c} />
        ) : (
          <polygon key={i} points={pts([[x + i * step + 0.06, y, 0], [x + (i + 0.55) * step, y, 0], [x + (i + 0.55) * step, y + 0.7, 0], [x + i * step + 0.06, y + 0.7, 0]])} fill={c} />
        ),
      )}
    </g>
  );
};

export const Patch: FC<{ x0: number; y0: number; x1: number; y1: number; c: string; edge?: string; z?: number }> = ({ x0, y0, x1, y1, c, edge, z = 0 }) => {
  const { dusk } = useEnv();
  return <polygon points={pts([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]])} fill={tone(c, "flat", dusk)} stroke={edge ? tone(edge, "flat", dusk) : "none"} strokeWidth={6} />;
};

const Win: FC<{ u: number; v: number; w: number; h: number; lit: boolean; arch?: boolean; frame: string; dusk: number }> = ({ u, v, w, h, lit, arch, frame, dusk }) => {
  const r = w / 2;
  const d = arch ? `M${u},${v + h} L${u},${v + r} A${r},${r} 0 0 1 ${u + w},${v + r} L${u + w},${v + h} Z` : `M${u},${v} h${w} v${h} h${-w} Z`;
  return (
    <g>
      {lit ? <rect x={u - w * 0.6} y={v - h * 0.35} width={w * 2.2} height={h * 1.7} fill="url(#glowWin)" opacity={0.5 + 0.3 * dusk} /> : null}
      <path d={d} fill={lit ? K.window : tone(K.glass, "flat", dusk)} stroke={frame} strokeWidth={4} />
      {lit ? null : <path d={`M${u + 4},${v + h - 5} L${u + w * 0.6},${v + 6}`} stroke="rgba(255,255,255,0.2)" strokeWidth={3} />}
    </g>
  );
};

const Cyl: FC<{ x: number; y: number; z: number; r: number; h: number; c: string; topC?: string }> = ({ x, y, z, r, h, c, topC }) => {
  const { dusk } = useEnv();
  const rx = r * U * Math.SQRT2;
  const ry = (r * U) / Math.SQRT2;
  const a = iso(x, y, z + h);
  const b = iso(x, y, z);
  return (
    <g>
      <path d={`M${a.x - rx},${a.y} L${b.x - rx},${b.y} A${rx},${ry} 0 0 0 ${b.x + rx},${b.y} L${a.x + rx},${a.y} Z`} fill={tone(c, "left", dusk)} />
      <path d={`M${a.x + rx * 0.2},${a.y + ry * 0.98} L${a.x + rx},${a.y} L${b.x + rx},${b.y} A${rx},${ry} 0 0 1 ${b.x + rx * 0.2},${b.y + ry * 0.98} Z`} fill={tone(c, "right", dusk)} opacity={0.75} />
      <ellipse cx={a.x} cy={a.y} rx={rx} ry={ry} fill={tone(topC ?? c, "top", dusk)} />
    </g>
  );
};

export const FLOOR = 0.8;
export type HouseSpec = { x: number; y: number; w: number; d: number; floors: number; c: string; seed: string; tank?: boolean; stair?: boolean; shop?: string; laundry?: boolean };
export const houseH = (s: HouseSpec) => s.floors * FLOOR + 0.14;
export const House: FC<HouseSpec> = (s) => {
  const env = useEnv();
  const { dusk } = env;
  const h = houseH(s);
  const trim = "#F6EDDA";
  const fh = FLOOR * ZS;
  const face = (cols: number, width: number, side: "L" | "R") => {
    const t = side === "L" ? "left" : "right";
    const out: ReactNode[] = [];
    for (let fl = 0; fl < s.floors; fl++) {
      const v0 = 0.14 * ZS + fl * fh;
      out.push(<rect key={`b${fl}`} x={0} y={v0 - 3} width={width} height={6} fill={tone(trim, t, dusk)} />);
      if (fl === s.floors - 1 && s.shop && side === "L") continue;
      for (let i = 0; i < cols; i++) {
        const u = ((i + 0.5) * width) / cols - 14;
        out.push(<Win key={`${fl}-${i}`} u={u} v={v0 + 18} w={28} h={40} lit={litBy(env, `${s.seed}${side}${fl}${i}`)} frame={tone(trim, t, dusk)} dusk={dusk} />);
        out.push(<rect key={`s${fl}-${i}`} x={u - 6} y={v0 + 10} width={40} height={6} fill={tone(mix(s.c, "#000000", 0.18), t, dusk)} />);
      }
    }
    return out;
  };
  const lw = s.w * U;
  const shopV = 0.14 * ZS + (s.floors - 1) * fh;
  return (
    <g>
      <Box x={s.x} y={s.y} w={s.w} d={s.d} h={h} c={s.c} top={mix(s.c, trim, 0.55)} />
      <LeftFace x={s.x} y={s.y + s.d} z={h}>
        {face(Math.max(1, Math.floor(s.w * 1.3)), lw, "L")}
        {s.shop ? (
          <g>
            <rect x={12} y={shopV + 26} width={lw - 24} height={fh - 26} fill={litBy(env, `${s.seed}shop`) || dusk < 0.4 ? tone("#5A3A26", "flat", dusk * 0.4) : tone("#2A2530", "flat", dusk)} />
            <rect x={12} y={shopV + 26} width={lw - 24} height={14} fill={K.window} opacity={0.35 + 0.5 * dusk} />
            {Array.from({ length: Math.max(2, Math.floor(lw / 34)) }, (_, k) => (
              <rect key={k} x={18 + k * 34} y={shopV + fh - 30} width={22} height={30} fill={tone(["#E85D3A", "#F2B33D", "#4FA36A", "#E8E1CF"][k % 4]!, "left", dusk)} />
            ))}
            <path d={`M6,${shopV + 8} L${lw - 6},${shopV + 8} L${lw + 4},${shopV + 30} L-4,${shopV + 30} Z`} fill={tone(s.shop, "left", dusk)} />
            {Array.from({ length: Math.floor(lw / 26) }, (_, k) => (
              <rect key={`a${k}`} x={6 + k * 26} y={shopV + 8} width={13} height={22} fill={tone("#FFF4E0", "left", dusk)} opacity={0.75} />
            ))}
          </g>
        ) : null}
        {s.laundry && s.floors > 1 ? (
          <g>
            <line x1={10} y1={0.14 * ZS + 12} x2={lw - 10} y2={0.14 * ZS + 12} stroke={tone("#3A3A44", "left", dusk)} strokeWidth={2} />
            {[0.18, 0.34, 0.52, 0.7].map((p, k) => (
              <rect key={k} x={lw * p} y={0.14 * ZS + 12} width={18} height={24 + (k % 2) * 8} fill={tone(["#E8543A", "#3A8FD8", "#F4D03F", "#F6F0E4"][k]!, "left", dusk)} />
            ))}
          </g>
        ) : null}
      </LeftFace>
      <RightFace x={s.x + s.w} y={s.y + s.d} z={h}>
        {face(Math.max(1, Math.floor(s.d * 1.3)), s.d * U, "R")}
      </RightFace>
      <polygon points={pts([[s.x + 0.12, s.y + 0.12, h], [s.x + s.w - 0.12, s.y + 0.12, h], [s.x + s.w - 0.12, s.y + s.d - 0.12, h], [s.x + 0.12, s.y + s.d - 0.12, h]])} fill={tone(mix(s.c, "#9C8E7A", 0.45), "top", dusk)} />
      {s.stair ? <Box x={s.x + 0.25} y={s.y + 0.25} w={0.75} d={0.7} h={0.6} z={h} c={mix(s.c, trim, 0.25)} /> : null}
      {s.tank ? <Cyl x={s.x + s.w - 0.5} y={s.y + 0.5} z={h} r={0.28} h={0.5} c="#26252C" topC="#3C3B44" /> : null}
    </g>
  );
};

export const Tree: FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#4F8C3A" }) => {
  const { dusk } = useEnv();
  const b = iso(x, y, 0);
  const t = iso(x, y, 1.2 * s);
  const r = 0.62 * s * U;
  const blobs: [number, number, number][] = [
    [0, 0, 1],
    [-0.55, 0.25, 0.7],
    [0.55, 0.2, 0.72],
    [0.05, -0.5, 0.66],
    [0.15, 0.45, 0.62],
  ];
  const dark = tone(c, "right", dusk);
  const mid = tone(c, "left", dusk);
  const hi = tone(mix(c, "#E3EE86", 0.4), "top", dusk);
  const sh = iso(x + 1.1 * s * SUN.x, y + 1.1 * s * SUN.y, 0);
  return (
    <g>
      <ellipse cx={(b.x + sh.x) / 2} cy={(b.y + sh.y) / 2} rx={r * 1.25} ry={r * 0.5} fill="#2A1C3A" opacity={0.24 * (1 - 0.45 * dusk)} />
      <line x1={b.x} y1={b.y} x2={t.x} y2={t.y + r * 0.3} stroke={tone("#6E4B33", "left", dusk)} strokeWidth={12 * s} strokeLinecap="round" />
      {blobs.map(([dx, dy, k], i) => (
        <circle key={`d${i}`} cx={t.x + dx * r + 7} cy={t.y + dy * r + 8} r={r * k * 0.62} fill={dark} />
      ))}
      {blobs.map(([dx, dy, k], i) => (
        <circle key={`m${i}`} cx={t.x + dx * r} cy={t.y + dy * r} r={r * k * 0.56} fill={mid} />
      ))}
      {blobs.slice(0, 4).map(([dx, dy, k], i) => (
        <circle key={`h${i}`} cx={t.x + dx * r - r * 0.16} cy={t.y + dy * r - r * 0.18} r={r * k * 0.26} fill={hi} />
      ))}
    </g>
  );
};

export const Lamp: FC<{ x: number; y: number; seed: string }> = ({ x, y, seed }) => {
  const env = useEnv();
  const on = lampOn(env, seed);
  const b = iso(x, y, 0);
  const t = iso(x, y, 1.9);
  const head = { x: t.x - 26, y: t.y + 4 };
  return (
    <g>
      {on > 0 ? <ellipse cx={head.x} cy={b.y + 8} rx={150} ry={70} fill="url(#glowLamp)" opacity={on * 0.55} /> : null}
      <line x1={b.x} y1={b.y} x2={t.x} y2={t.y} stroke={tone("#3A3C48", "left", env.dusk)} strokeWidth={7} />
      <path d={`M${t.x},${t.y} Q${t.x - 6},${t.y - 14} ${head.x},${head.y - 6}`} fill="none" stroke={tone("#3A3C48", "left", env.dusk)} strokeWidth={6} />
      <ellipse cx={head.x} cy={head.y} rx={15} ry={7} fill={on > 0.1 ? K.bulb : tone("#7A7C88", "left", env.dusk)} />
      {on > 0 ? <circle cx={head.x} cy={head.y + 4} r={54} fill="url(#glowLamp)" opacity={on * 0.85} /> : null}
    </g>
  );
};

export const PostBox: FC<{ x: number; y: number }> = ({ x, y }) => {
  const { dusk } = useEnv();
  const top = iso(x, y, 0.82);
  return (
    <g>
      <Shade x={x - 0.2} y={y - 0.2} w={0.4} d={0.4} h={0.8} />
      <Cyl x={x} y={y} z={0} r={0.21} h={0.8} c="#D3352A" />
      <ellipse cx={top.x} cy={top.y - 2} rx={30} ry={20} fill={tone("#E04A3C", "top", dusk)} />
      <rect x={top.x - 16} y={top.y + 18} width={24} height={6} rx={2} fill="#2A1614" />
    </g>
  );
};

export const Bench: FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <Box x={x} y={y} w={1.0} d={0.34} h={0.28} c="#8A5A3A" />
    <Box x={x} y={y} w={1.0} d={0.08} h={0.52} c="#7A4C30" />
  </g>
);

export const Stall: FC<{ x: number; y: number; c?: string }> = ({ x, y, c = "#E8543A" }) => {
  const env = useEnv();
  const { dusk } = env;
  const u = iso(x + 0.5, y + 0.4, 1.35);
  return (
    <g>
      <Shade x={x} y={y} w={1.0} d={0.8} h={0.9} />
      <Box x={x} y={y} w={1.0} d={0.8} h={0.55} c="#B9824F" />
      <line x1={u.x} y1={u.y} x2={iso(x + 0.5, y + 0.4, 0.55).x} y2={iso(x + 0.5, y + 0.4, 0.55).y} stroke="#3A3A44" strokeWidth={5} />
      <path d={`M${u.x - 92},${u.y + 30} Q${u.x},${u.y - 34} ${u.x + 92},${u.y + 30} Z`} fill={tone(c, "left", dusk)} />
      <path d={`M${u.x - 30},${u.y + 22} Q${u.x},${u.y - 30} ${u.x + 30},${u.y + 22} Z`} fill={tone("#FFF2DA", "left", dusk)} opacity={0.85} />
      {dusk > 0.3 ? <circle cx={u.x} cy={u.y + 44} r={40} fill="url(#glowLamp)" opacity={0.7} /> : null}
    </g>
  );
};

export const Fence: FC<{ x0: number; x1: number; y: number }> = ({ x0, x1, y }) => {
  const { dusk } = useEnv();
  const n = Math.round((x1 - x0) / 0.22);
  return (
    <g>
      <Box x={x0} y={y - 0.1} w={x1 - x0} d={0.2} h={0.22} c={K.cream} />
      {Array.from({ length: n }, (_, i) => {
        const a = iso(x0 + (i + 0.5) * ((x1 - x0) / n), y, 0.22);
        return <line key={i} x1={a.x} y1={a.y} x2={a.x} y2={a.y - 40} stroke={tone("#2E3140", "left", dusk)} strokeWidth={4} />;
      })}
      <line x1={iso(x0, y, 0.6).x} y1={iso(x0, y, 0.6).y} x2={iso(x1, y, 0.6).x} y2={iso(x1, y, 0.6).y} stroke={tone("#2E3140", "left", dusk)} strokeWidth={5} />
    </g>
  );
};

export const Pillar: FC<{ x: number; y: number; light?: number }> = ({ x, y, light = 0 }) => {
  const t = iso(x, y, 1.15);
  return (
    <g>
      <Shade x={x - 0.2} y={y - 0.2} w={0.4} d={0.4} h={1.1} />
      <Box x={x - 0.2} y={y - 0.2} w={0.4} d={0.4} h={0.95} c={K.cream} />
      <Box x={x - 0.24} y={y - 0.24} w={0.48} d={0.48} h={0.1} z={0.95} c={K.stone} />
      <circle cx={t.x} cy={t.y} r={13} fill={light > 0.1 ? K.bulb : "#E8E2D4"} />
      {light > 0 ? <circle cx={t.x} cy={t.y} r={56} fill="url(#glowLamp)" opacity={light} /> : null}
    </g>
  );
};

export const VL = 1.8;
export const VW = 0.8;
export type Dir = "x+" | "x-" | "y+" | "y-";
const segFoot = (x: number, y: number, dir: Dir, L: number, W: number, l0: number, l1: number) => {
  const sg = dir[1] === "+" ? 1 : -1;
  if (dir[0] === "x") {
    const back = x - sg * L;
    const a = back + sg * l0;
    const b = back + sg * l1;
    return { x: Math.min(a, b), y: y - W / 2, w: Math.abs(b - a), d: W };
  }
  const back = y - sg * L;
  const a = back + sg * l0;
  const b = back + sg * l1;
  return { x: x - W / 2, y: Math.min(a, b), w: W, d: Math.abs(b - a) };
};
export const vanFoot = (x: number, y: number, dir: Dir, L = VL, W = VW) => {
  const s = segFoot(x, y, dir, L, W, 0, L);
  return { x0: s.x, y0: s.y, x1: s.x + s.w, y1: s.y + s.d };
};

const EndLights: FC<{ front: boolean; brake: number; head: number; dusk: number; w: number; c: string }> = ({ front, brake, head, dusk, w, c }) =>
  front ? (
    <g>
      <rect x={6} y={6} width={w - 12} height={28} rx={4} fill={tone("#30405E", "flat", dusk)} />
      <path d={`M${12},${30} L${w * 0.45},${10}`} stroke="rgba(255,255,255,0.35)" strokeWidth={4} />
      <rect x={4} y={44} width={w - 8} height={8} fill={tone(mix(c, "#000000", 0.25), "flat", dusk)} />
      {[6, w - 20].map((u) => (
        <g key={u}>
          <rect x={u} y={42} width={14} height={10} rx={3} fill={head > 0.1 || dusk > 0.35 ? K.bulb : "#F4EEDD"} />
          {head > 0 ? <circle cx={u + 7} cy={47} r={30} fill="url(#glowHead)" opacity={head * 0.8} /> : null}
        </g>
      ))}
    </g>
  ) : (
    <g>
      <line x1={w / 2} y1={10} x2={w / 2} y2={80} stroke="rgba(0,0,0,0.25)" strokeWidth={3} />
      {[4, w - 14].map((u) => (
        <g key={u}>
          <rect x={u} y={58} width={10} height={16} rx={2} fill={brake > 0.1 ? "#FF3A2A" : "#9C2A22"} />
          {brake > 0 ? <circle cx={u + 5} cy={66} r={34} fill="url(#glowRed)" opacity={brake * 0.8} /> : null}
        </g>
      ))}
    </g>
  );

export const Van: FC<{ x: number; y: number; dir: Dir; kind: VanKind; brake?: number; hazard?: number; head?: number; cut?: number; id: string }> = ({ x, y, dir, kind, brake = 0, hazard = 0, head = 0, cut, id }) => {
  const { dusk } = useEnv();
  const C = VAN[kind];
  const ax = dir[0] === "x";
  const sg = dir[1] === "+" ? 1 : -1;
  const back = (ax ? x : y) - sg * VL;
  const lmin = cut !== undefined && sg > 0 ? Math.max(0, cut - back) : 0;
  if (lmin >= VL - 0.04) return null;
  const full = vanFoot(x, y, dir);
  const cargo = lmin < 1.3 ? segFoot(x, y, dir, VL, VW, lmin, 1.3) : null;
  const cab = segFoot(x, y, dir, VL, VW, Math.max(lmin, 1.33), VL);
  const frontAtLeft = (ax && sg < 0) || (!ax && sg > 0);
  const u = (l: number) => (frontAtLeft ? VL - l : l) * U;
  const uMin = Math.min(u(lmin), u(VL));
  const uMax = Math.max(u(lmin), u(VL));
  const v = (z: number) => (1.0 - z) * ZS;
  const t = ax ? "left" : "right";
  const Side = ax ? LeftFace : RightFace;
  const sideX = ax ? full.x0 : full.x1;
  const cu = u(0.66);
  const cargoBox = cargo ? <Box key="cargo" x={cargo.x} y={cargo.y} w={cargo.w} d={cargo.d} h={0.84} z={0.16} c={C.body} top={mix(C.body, "#FFFFFF", 0.25)} /> : null;
  const cabBox = <Box key="cab" x={cab.x} y={cab.y} w={cab.w} d={cab.d} h={0.62} z={0.16} c={C.body} />;
  const backPt = ax ? iso(sg > 0 ? full.x0 - 0.5 : full.x1 + 0.5, y) : iso(x, sg > 0 ? full.y0 - 0.5 : full.y1 + 0.5);
  const frontPt = ax ? iso(sg > 0 ? full.x1 + 1.2 : full.x0 - 1.2, y) : iso(x, sg > 0 ? full.y1 + 1.2 : full.y0 - 1.2);
  const label = C.label;
  const two = label.length > 1;
  return (
    <g>
      <Shade x={full.x0 + (ax ? (sg > 0 ? lmin : 0) : 0)} y={full.y0 + (!ax && sg > 0 ? lmin : 0)} w={full.x1 - full.x0 - (ax && sg > 0 ? lmin : 0)} d={full.y1 - full.y0 - (!ax && sg > 0 ? lmin : 0)} h={0.9} o={0.3} />
      {brake > 0 ? <ellipse cx={backPt.x} cy={backPt.y} rx={110} ry={50} fill="url(#glowRed)" opacity={brake * (0.35 + 0.4 * dusk)} /> : null}
      {head > 0 ? <ellipse cx={frontPt.x} cy={frontPt.y} rx={130} ry={56} fill="url(#glowHead)" opacity={head * 0.5} /> : null}
      {sg > 0 ? [cargoBox, cabBox] : [cabBox, cargoBox]}
      <Side x={sideX} y={full.y1} z={1.0}>
        <clipPath id={`vc${id}`}>
          <rect x={uMin} y={-10} width={uMax - uMin} height={140} />
        </clipPath>
        <g clipPath={`url(#vc${id})`}>
          {lmin < 1.25 ? (
            <g>
              <rect x={Math.min(u(0.05), u(1.27))} y={two ? v(0.26) : v(0.36)} width={1.22 * U} height={11} fill={tone(C.band, t, dusk)} />
              {label.length === 0 ? (
                <g transform={`translate(${cu - 26},${v(0.84)})`}>
                  <rect x={0} y={0} width={52} height={36} rx={4} fill={tone(C.band, t, dusk)} />
                  <path d="M2,3 L26,21 L50,3" fill="none" stroke={tone(C.body, t, dusk)} strokeWidth={4} />
                </g>
              ) : two ? (
                <g style={{ fontFamily: FONT.display, fontWeight: 780, letterSpacing: "-0.02em" }} fill={tone(C.text, t, dusk * 0.6)}>
                  <text x={cu} y={v(0.66)} textAnchor="middle" fontSize={30}>
                    {label[0]}
                  </text>
                  <text x={cu} y={v(0.38)} textAnchor="middle" fontSize={30}>
                    {label[1]}
                  </text>
                </g>
              ) : (
                <text x={cu} y={v(0.47)} textAnchor="middle" fontSize={36} fill={tone(C.text, t, dusk * 0.6)} style={{ fontFamily: FONT.display, fontWeight: 780, letterSpacing: "-0.02em" }}>
                  {label[0]}
                </text>
              )}
            </g>
          ) : null}
          <rect x={Math.min(u(1.4), u(1.72))} y={v(0.74)} width={32} height={24} rx={3} fill={tone("#33415F", "flat", dusk)} />
          {[0.36, 1.5].map((l) => (
            <g key={l}>
              <circle cx={u(l)} cy={v(0.17)} r={17} fill="#18171D" />
              <circle cx={u(l)} cy={v(0.17)} r={6} fill="#9A9AA6" />
            </g>
          ))}
          {hazard > 0
            ? [0.05, 1.75].map((l) => (
                <g key={`hz${l}`}>
                  <circle cx={u(l)} cy={v(0.34)} r={34} fill="url(#glowAmber)" opacity={hazard} />
                  <circle cx={u(l)} cy={v(0.34)} r={6} fill={K.amber} opacity={0.4 + 0.6 * hazard} />
                </g>
              ))
            : null}
        </g>
      </Side>
      {sg > 0 ? (
        ax ? (
          <RightFace x={full.x1} y={full.y1} z={0.78}>
            <EndLights front brake={0} head={head} dusk={dusk} w={VW * U} c={C.body} />
          </RightFace>
        ) : (
          <LeftFace x={full.x0} y={full.y1} z={0.78}>
            <EndLights front brake={0} head={head} dusk={dusk} w={VW * U} c={C.body} />
          </LeftFace>
        )
      ) : ax ? (
        <RightFace x={full.x1} y={full.y1} z={1.0}>
          <EndLights front={false} brake={brake} head={0} dusk={dusk} w={VW * U} c={C.body} />
        </RightFace>
      ) : (
        <LeftFace x={full.x0} y={full.y1} z={1.0}>
          <EndLights front={false} brake={brake} head={0} dusk={dusk} w={VW * U} c={C.body} />
        </LeftFace>
      )}
    </g>
  );
};

export const AL = 1.1;
export const AW = 0.66;
export const Auto: FC<{ x: number; y: number; dir: Dir; green?: boolean; brake?: number }> = ({ x, y, dir, green = false, brake = 0 }) => {
  const { dusk } = useEnv();
  const ax = dir[0] === "x";
  const sg = dir[1] === "+" ? 1 : -1;
  const full = segFoot(x, y, dir, AL, AW, 0, AL);
  const canopy = segFoot(x, y, dir, AL, AW, 0.08, 0.92);
  const body = green ? "#2C8C46" : "#232229";
  const frontAtLeft = (ax && sg < 0) || (!ax && sg > 0);
  const u = (l: number) => (frontAtLeft ? AL - l : l) * U;
  const Side = ax ? LeftFace : RightFace;
  const backPt = ax ? iso(sg > 0 ? full.x - 0.4 : full.x + full.w + 0.4, y) : iso(x, sg > 0 ? full.y - 0.4 : full.y + full.d + 0.4);
  return (
    <g>
      <Shade x={full.x} y={full.y} w={full.w} d={full.d} h={0.8} o={0.28} />
      {brake > 0 ? <ellipse cx={backPt.x} cy={backPt.y} rx={80} ry={36} fill="url(#glowRed)" opacity={brake * (0.3 + 0.4 * dusk)} /> : null}
      <Box x={full.x} y={full.y} w={full.w} d={full.d} h={0.38} z={0.12} c={body} />
      <Box x={canopy.x + 0.04} y={canopy.y + 0.04} w={canopy.w - 0.08} d={canopy.d - 0.08} h={0.34} z={0.5} c="#F4C430" />
      <Side x={ax ? full.x : full.x + full.w} y={full.y + full.d} z={0.84}>
        <rect x={Math.min(u(0.2), u(0.8))} y={10} width={0.6 * U} height={22} fill={tone("#1E1D24", ax ? "left" : "right", dusk)} opacity={0.7} />
        {[0.2, 0.9].map((l) => (
          <g key={l}>
            <circle cx={u(l)} cy={(0.84 - 0.13) * ZS} r={13} fill="#18171D" />
            <circle cx={u(l)} cy={(0.84 - 0.13) * ZS} r={4} fill="#9A9AA6" />
          </g>
        ))}
      </Side>
    </g>
  );
};

export const TickPop: FC<{ x: number; y: number; z?: number; p: number }> = ({ x, y, z = 1.6, p }) => {
  if (p <= 0) return null;
  const c = iso(x, y, z);
  return (
    <g transform={`translate(${c.x},${c.y}) scale(${Math.min(1.1, p)})`}>
      <circle cx={0} cy={0} r={70} fill="url(#glowGreen)" />
      <circle cx={0} cy={0} r={38} fill={K.green} stroke="#FFFFFF" strokeWidth={6} />
      <path d="M-17 1 L-5 13 L18 -12" fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

export const Honk: FC<{ x: number; y: number; z?: number; p: number }> = ({ x, y, z = 1.3, p }) => {
  if (p <= 0 || p >= 1) return null;
  const c = iso(x, y, z);
  const s = 0.7 + 0.5 * EASE.out(Math.min(1, p * 2));
  const o = p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4;
  return (
    <g transform={`translate(${c.x},${c.y}) scale(${s * 1.6})`} opacity={o}>
      {[-34, 0, 34].map((a, i) => (
        <line key={i} x1={Math.sin((a * Math.PI) / 180) * 22} y1={-Math.cos((a * Math.PI) / 180) * 22} x2={Math.sin((a * Math.PI) / 180) * 52} y2={-Math.cos((a * Math.PI) / 180) * 52} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
      ))}
    </g>
  );
};

export const PO = { w: 7, d: 5, h: 3.3, plinth: 0.18, gate: 3.6, top: 3.48 };
const GATE = { u0: 265, u1: 455, top: 252, bottom: 376, r: 95 };
const Chhatri: FC<{ x: number; y: number; z: number }> = ({ x, y, z }) => {
  const { dusk } = useEnv();
  const d = iso(x, y, z + 0.62);
  return (
    <g>
      <Box x={x - 0.34} y={y - 0.34} w={0.68} d={0.68} h={0.12} z={z} c={K.cream} />
      <Box x={x - 0.28} y={y - 0.28} w={0.56} d={0.56} h={0.44} z={z + 0.12} c={K.cream} />
      <LeftFace x={x - 0.28} y={y + 0.28} z={z + 0.56}>
        <path d="M12,48 L12,22 A16,16 0 0 1 44,22 L44,48 Z" fill={tone("#3B2A2A", "flat", dusk)} />
      </LeftFace>
      <RightFace x={x + 0.28} y={y + 0.28} z={z + 0.56}>
        <path d="M12,48 L12,22 A16,16 0 0 1 44,22 L44,48 Z" fill={tone("#2A1E22", "flat", dusk)} />
      </RightFace>
      <path d={`M${d.x - 52},${d.y + 10} Q${d.x - 50},${d.y - 52} ${d.x},${d.y - 58} Q${d.x + 50},${d.y - 52} ${d.x + 52},${d.y + 10} Z`} fill={tone(K.cream, "left", dusk)} />
      <path d={`M${d.x + 6},${d.y - 56} Q${d.x + 50},${d.y - 50} ${d.x + 52},${d.y + 10} L${d.x + 10},${d.y + 10} Z`} fill={tone(K.cream, "right", dusk)} opacity={0.6} />
      <line x1={d.x} y1={d.y - 58} x2={d.x} y2={d.y - 82} stroke={tone("#C9A24A", "left", dusk)} strokeWidth={5} />
    </g>
  );
};

export const PostOffice: FC<{ x: number; y: number; sign: string; shutter: number; spam: number; signGlow: number; beacon: number; safe: number; dust?: number }> = ({ x, y, sign, shutter, spam, signGlow, beacon, safe, dust = 0 }) => {
  const env = useEnv();
  const { dusk } = env;
  const T = PO.top;
  const cream = (f: "left" | "right") => tone(K.cream, f, dusk);
  const lit = (k: string) => litBy(env, `po${k}`);
  const sh = Math.max(0, Math.min(1.04, shutter));
  const shH = (GATE.bottom - GATE.top) * Math.min(1, sh);
  const tx = x + 2.9;
  const ty = y + PO.d - 1.9;
  const capZ = T + 1.6;
  const apex = iso(tx + 0.7, ty + 0.7, capZ + 0.95);
  const leftWins = [50, 150, 498, 598];
  const upWins = [44, 98, 566, 620];
  const lampColor = safe > 0 ? "#3BE68A" : "#FF4636";
  const beaconP = iso(x + PO.gate, y + PO.d, T + 0.16);
  return (
    <g>
      <Box x={x - 0.15} y={y - 0.15} w={PO.w + 0.3} d={PO.d + 0.3} h={PO.plinth} c={K.stone} />
      <Chhatri x={x + 0.5} y={y + 0.5} z={T} />
      <Chhatri x={x + PO.w - 0.5} y={y + 0.5} z={T} />
      <Box x={x} y={y} w={PO.w} d={PO.d} h={PO.h} z={PO.plinth} c={K.brick} top={K.roof} />
      <LeftFace x={x} y={y + PO.d} z={T}>
        <rect x={0} y={0} width={700} height={20} fill={cream("left")} />
        <rect x={0} y={25} width={700} height={6} fill={cream("left")} />
        {Array.from({ length: 10 }, (_, k) => (
          <g key={k}>
            <rect x={0} y={38 + k * 33} width={k % 2 ? 26 : 16} height={16} fill={cream("left")} />
            <rect x={700 - (k % 2 ? 26 : 16)} y={38 + k * 33} width={k % 2 ? 26 : 16} height={16} fill={cream("left")} />
          </g>
        ))}
        <rect x={0} y={180} width={GATE.u0 - 14} height={10} fill={cream("left")} />
        <rect x={GATE.u1 + 14} y={180} width={700 - GATE.u1 - 14} height={10} fill={cream("left")} />
        {upWins.map((u, i) => (
          <Win key={`u${i}`} u={u} v={56} w={34} h={84} arch lit={lit(`u${i}`)} frame={cream("left")} dusk={dusk} />
        ))}
        {leftWins.map((u, i) => (
          <Win key={`g${i}`} u={u} v={212} w={54} h={118} arch lit={lit(`g${i}`)} frame={cream("left")} dusk={dusk} />
        ))}
        <rect x={GATE.u0} y={GATE.top} width={GATE.u1 - GATE.u0} height={GATE.bottom - GATE.top} fill={tone("#2C1C15", "flat", dusk * 0.5)} />
        <rect x={GATE.u0} y={GATE.bottom - 50} width={GATE.u1 - GATE.u0} height={50} fill={K.window} opacity={0.28} />
        {[0, 1, 2].map((k) => (
          <rect key={k} x={GATE.u0 + 14} y={GATE.top + 18 + k * 26} width={GATE.u1 - GATE.u0 - 28} height={5} fill="#5A3E2C" />
        ))}
        <path d={`M${GATE.u0},${GATE.top} A${GATE.r},${GATE.r} 0 0 1 ${GATE.u1},${GATE.top} Z`} fill={lit("fan") || dusk > 0.3 ? K.window : tone(K.glass, "flat", dusk)} />
        {[-60, -30, 0, 30, 60].map((a) => (
          <line key={a} x1={360} y1={GATE.top} x2={360 + Math.sin((a * Math.PI) / 180) * GATE.r} y2={GATE.top - Math.cos((a * Math.PI) / 180) * GATE.r} stroke={cream("left")} strokeWidth={4} />
        ))}
        <path d={`M${GATE.u0 - 7},${GATE.bottom} L${GATE.u0 - 7},${GATE.top} A${GATE.r + 7},${GATE.r + 7} 0 0 1 ${GATE.u1 + 7},${GATE.top} L${GATE.u1 + 7},${GATE.bottom}`} fill="none" stroke={cream("left")} strokeWidth={14} />
        <rect x={GATE.u0} y={GATE.top - 10} width={GATE.u1 - GATE.u0} height={12} fill={tone("#7C7F8C", "left", dusk)} />
        {sh > 0 ? (
          <g>
            <clipPath id="poShutter">
              <rect x={GATE.u0} y={GATE.top} width={GATE.u1 - GATE.u0} height={shH} />
            </clipPath>
            <g clipPath="url(#poShutter)">
              <rect x={GATE.u0} y={GATE.top} width={GATE.u1 - GATE.u0} height={shH} fill={tone("#B92E25", "left", dusk * 0.6)} />
              {Array.from({ length: 14 }, (_, k) => (
                <rect key={k} x={GATE.u0} y={GATE.top + shH - 12 - k * 9} width={GATE.u1 - GATE.u0} height={2.5} fill="rgba(60,8,6,0.45)" />
              ))}
              <text x={360} y={GATE.top + shH - 58} textAnchor="middle" fontSize={64} fill="#FFFFFF" opacity={spam} style={{ fontFamily: FONT.display, fontWeight: 840, letterSpacing: "0.02em" }}>
                SPAM
              </text>
              <rect x={GATE.u0} y={GATE.top + shH - 9} width={GATE.u1 - GATE.u0} height={9} fill="#5E120D" />
            </g>
          </g>
        ) : null}
        {signGlow > 0 ? <rect x={110} y={0} width={500} height={160} fill="url(#glowWin)" opacity={signGlow * 0.9} /> : null}
        <rect x={146} y={34} width={428} height={100} rx={6} fill={tone("#F8ECCF", "left", dusk * 0.5)} stroke={tone("#7E1D14", "left", dusk * 0.5)} strokeWidth={6} />
        <text x={360} y={68} textAnchor="middle" fontSize={26} fill={tone("#7E1D14", "left", dusk * 0.4)} style={{ fontFamily: FONT.display, fontWeight: 700, letterSpacing: "0.24em" }}>
          POST OFFICE
        </text>
        <text x={360} y={121} textAnchor="middle" fontSize={58} fill={tone("#7E1D14", "left", dusk * 0.4)} style={{ fontFamily: FONT.display, fontWeight: 780, letterSpacing: "-0.03em" }}>
          {sign}
        </text>
      </LeftFace>
      <RightFace x={x + PO.w} y={y + PO.d} z={T}>
        <rect x={0} y={0} width={500} height={20} fill={cream("right")} />
        <rect x={0} y={25} width={500} height={6} fill={cream("right")} />
        <rect x={0} y={180} width={500} height={10} fill={cream("right")} />
        {[60, 170, 280, 390].map((u, i) => (
          <g key={i}>
            <Win u={u} v={56} w={40} h={84} arch lit={lit(`ru${i}`)} frame={cream("right")} dusk={dusk} />
            <Win u={u - 6} v={212} w={52} h={118} arch lit={lit(`rg${i}`)} frame={cream("right")} dusk={dusk} />
          </g>
        ))}
      </RightFace>
      <polygon points={pts([[x + 0.2, y + 0.2, T], [x + PO.w - 0.2, y + 0.2, T], [x + PO.w - 0.2, y + PO.d - 0.2, T], [x + 0.2, y + PO.d - 0.2, T]])} fill={tone("#BDA982", "top", dusk)} />
      <Box x={tx} y={ty} w={1.4} d={1.4} h={1.6} z={T} c={K.brick} />
      <LeftFace x={tx} y={ty + 1.4} z={capZ}>
        <rect x={0} y={0} width={140} height={16} fill={cream("left")} />
        <circle cx={70} cy={70} r={44} fill={tone("#FBF3DF", "left", dusk * 0.6)} stroke={cream("left")} strokeWidth={8} />
        {Array.from({ length: 12 }, (_, k) => {
          const a = (k / 12) * Math.PI * 2;
          return <line key={k} x1={70 + Math.sin(a) * 34} y1={70 - Math.cos(a) * 34} x2={70 + Math.sin(a) * 40} y2={70 - Math.cos(a) * 40} stroke="#2A2224" strokeWidth={k % 3 === 0 ? 5 : 3} />;
        })}
        <line x1={70} y1={70} x2={70 + 20} y2={70 - 14} stroke="#2A2224" strokeWidth={6} strokeLinecap="round" />
        <line x1={70} y1={70} x2={70 - 8} y2={70 - 30} stroke="#2A2224" strokeWidth={4} strokeLinecap="round" />
        <Win u={52} v={124} w={36} h={44} arch lit={lit("tw")} frame={cream("left")} dusk={dusk} />
      </LeftFace>
      <RightFace x={tx + 1.4} y={ty + 1.4} z={capZ}>
        <rect x={0} y={0} width={140} height={16} fill={cream("right")} />
        <Win u={52} v={60} w={36} h={70} arch lit={lit("tr")} frame={cream("right")} dusk={dusk} />
      </RightFace>
      <Box x={tx - 0.1} y={ty - 0.1} w={1.6} d={1.6} h={0.14} z={capZ} c={K.cream} />
      <polygon points={`${iso(tx - 0.1, ty + 1.5, capZ + 0.14).x},${iso(tx - 0.1, ty + 1.5, capZ + 0.14).y} ${iso(tx + 1.5, ty + 1.5, capZ + 0.14).x},${iso(tx + 1.5, ty + 1.5, capZ + 0.14).y} ${apex.x},${apex.y}`} fill={tone("#3F8270", "left", dusk)} />
      <polygon points={`${iso(tx + 1.5, ty + 1.5, capZ + 0.14).x},${iso(tx + 1.5, ty + 1.5, capZ + 0.14).y} ${iso(tx + 1.5, ty - 0.1, capZ + 0.14).x},${iso(tx + 1.5, ty - 0.1, capZ + 0.14).y} ${apex.x},${apex.y}`} fill={tone("#3F8270", "right", dusk)} />
      <line x1={apex.x} y1={apex.y} x2={apex.x} y2={apex.y - 40} stroke={tone("#C9A24A", "left", dusk)} strokeWidth={5} />
      <Chhatri x={x + 0.5} y={y + PO.d - 0.5} z={T} />
      <Chhatri x={x + PO.w - 0.5} y={y + PO.d - 0.5} z={T} />
      <circle cx={beaconP.x} cy={beaconP.y} r={16} fill={beacon > 0 || safe > 0 ? lampColor : tone("#8A8A94", "left", dusk)} />
      {beacon > 0 || safe > 0 ? <circle cx={beaconP.x} cy={beaconP.y} r={190} fill={safe > 0 ? "url(#glowGreen)" : "url(#glowRed)"} opacity={Math.max(beacon, safe)} /> : null}
      {dust > 0 && dust < 1 ? (
        <g opacity={1 - dust}>
          {[-1, -0.5, 0, 0.5, 1].map((k) => {
            const p = iso(x + PO.gate + k * 0.9, y + PO.d + 0.25, 0.1);
            return <circle key={k} cx={p.x + k * 40 * dust} cy={p.y - 10 * dust} r={18 + 40 * dust} fill="#EADFC8" opacity={0.7} />;
          })}
        </g>
      ) : null}
    </g>
  );
};

export const Barrier: FC<{ x0: number; x1: number; y: number; down: number; plate?: string }> = ({ x0, x1, y, down, plate = "SPAM" }) => {
  const len = x1 - x0;
  const a = (1 - Math.max(-0.1, Math.min(1.1, down))) * (Math.PI / 2);
  const p0 = iso(x1, y, 0.78);
  const p1 = { x: iso(x1 - len * Math.cos(a), y, 0).x, y: iso(x1 - len * Math.cos(a), y, 0.78).y - Math.sin(a) * len * 92 };
  const mid = { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2 };
  const showPlate = Math.max(0, Math.min(1, (down - 0.75) / 0.25));
  return (
    <g>
      <Box x={x1 - 0.12} y={y - 0.18} w={0.36} d={0.36} h={0.9} c="#E8E2D4" />
      <LeftFace x={x1 - 0.12} y={y + 0.18} z={0.9}>
        {[0, 1, 2].map((k) => (
          <rect key={k} x={0} y={10 + k * 30} width={36} height={14} fill="#D63A2E" />
        ))}
      </LeftFace>
      <line x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="#F6F1E6" strokeWidth={16} strokeLinecap="round" />
      <line x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="#D63A2E" strokeWidth={16} strokeDasharray="28 28" />
      {showPlate > 0 ? (
        <g opacity={showPlate} transform={`translate(${mid.x + 40},${mid.y - 74}) matrix(1,0.5,0,1,0,0)`}>
          <rect x={-70} y={0} width={140} height={58} rx={8} fill="#D3261C" stroke="#FFFFFF" strokeWidth={5} />
          <text x={0} y={44} textAnchor="middle" fontSize={40} fill="#FFFFFF" style={{ fontFamily: FONT.display, fontWeight: 840, letterSpacing: "0.02em" }}>
            {plate}
          </text>
        </g>
      ) : null}
    </g>
  );
};

export const Board: FC<{ x: number; y: number; z: number; w: number; h: number; legs?: number; c: string; s?: number; o?: number; children?: ReactNode }> = ({ x, y, z, w, h, legs = 36, c, s = 1, o = 1, children }) => {
  const { dusk } = useEnv();
  const b = iso(x, y, z);
  const fx = b.x - w / 2;
  const fy = b.y - legs - h;
  return (
    <g transform={`translate(${b.x},${b.y}) scale(${s}) translate(${-b.x},${-b.y})`} opacity={o}>
      {[0.22, 0.78].map((k) => (
        <rect key={k} x={fx + w * k - 6} y={fy + h} width={12} height={legs} fill={tone("#3A3C48", "left", dusk)} />
      ))}
      <rect x={fx - 8} y={fy - 8} width={w + 16} height={h + 16} rx={14} fill={tone("#2A2B34", "left", dusk)} />
      <rect x={fx} y={fy} width={w} height={h} rx={8} fill={c} />
      <g transform={`translate(${fx},${fy})`}>{children}</g>
    </g>
  );
};

export const SO = { w: 3.2, d: 2.4, h: 1.7 };
export const SmallOffice: FC<{ x: number; y: number; dom: Dom; rise: number; sign: number; pips: number[]; seed: string }> = ({ x, y, dom, rise, sign, pips, seed }) => {
  const env = useEnv();
  const { dusk } = env;
  const col = DOM_C[dom];
  const wall = mix(col, "#FFF6EA", 0.62);
  const center = iso(x + SO.w / 2, y + SO.d / 2, 0);
  if (rise <= 0.001)
    return (
      <g>
        <Flat x={x} y={y}>
          <rect x={0} y={0} width={SO.w * U} height={SO.d * U} fill={tone("#B89A72", "flat", dusk)} stroke={tone("#FFF4DA", "flat", dusk)} strokeWidth={6} strokeDasharray="22 16" />
        </Flat>
      </g>
    );
  const h = SO.h;
  const lw = SO.w * U;
  const gU = lw / 2;
  const fh = h * ZS;
  const lit = (k: string) => litBy(env, `${seed}${k}`) || dusk > 0.5;
  return (
    <g transform={`translate(${center.x},${center.y}) scale(${rise}) translate(${-center.x},${-center.y})`}>
      <Box x={x} y={y} w={SO.w} d={SO.d} h={h} c={wall} top={mix(wall, "#FFFFFF", 0.3)} />
      <LeftFace x={x} y={y + SO.d} z={h}>
        <rect x={0} y={0} width={lw} height={18} fill={tone(col, "left", dusk)} />
        <rect x={0} y={fh - 14} width={lw} height={14} fill={tone(mix(col, "#000000", 0.2), "left", dusk)} />
        <rect x={gU - 62} y={fh - 112} width={124} height={112} fill={tone("#3A2418", "flat", dusk * 0.4)} />
        <rect x={gU - 62} y={fh - 46} width={124} height={46} fill={K.window} opacity={0.5} />
        <path d={`M${gU - 62},${fh - 112} A62,40 0 0 1 ${gU + 62},${fh - 112} Z`} fill={K.window} />
        <path d={`M${gU - 72},${fh} L${gU - 72},${fh - 112} A72,48 0 0 1 ${gU + 72},${fh - 112} L${gU + 72},${fh}`} fill="none" stroke={tone(col, "left", dusk)} strokeWidth={12} />
        {[36, lw - 74].map((u, i) => (
          <Win key={i} u={u} v={58} w={38} h={60} arch lit={lit(`w${i}`)} frame={tone("#FFFFFF", "left", dusk)} dusk={dusk} />
        ))}
      </LeftFace>
      <RightFace x={x + SO.w} y={y + SO.d} z={h}>
        <rect x={0} y={0} width={SO.d * U} height={18} fill={tone(col, "right", dusk)} />
        {[50, 150].map((u, i) => (
          <Win key={i} u={u} v={58} w={38} h={60} arch lit={lit(`r${i}`)} frame={tone("#FFFFFF", "right", dusk)} dusk={dusk} />
        ))}
      </RightFace>
      <polygon points={pts([[x + 0.14, y + 0.14, h], [x + SO.w - 0.14, y + 0.14, h], [x + SO.w - 0.14, y + SO.d - 0.14, h], [x + 0.14, y + SO.d - 0.14, h]])} fill={tone(mix(wall, "#9C8E7A", 0.4), "top", dusk)} />
      {sign > 0 ? (
        <Board x={x + SO.w / 2} y={y + SO.d / 2} z={h} w={560} h={160} legs={18} c={col} s={0.6 + 0.4 * Math.min(1.05, sign)} o={Math.min(1, sign * 2)}>
          <rect x={0} y={0} width={560} height={160} rx={8} fill="url(#glowWin)" opacity={0.25} />
          <text x={280} y={80} textAnchor="middle" fontSize={60} fill="#FFFFFF" style={{ fontFamily: FONT.display, fontWeight: 760, letterSpacing: "-0.03em" }}>
            {DOMAIN[dom]}
          </text>
          {pips.map((p, i) => (
            <g key={i}>
              <circle cx={280 + (i - 1) * 60} cy={124} r={18} fill="rgba(0,0,0,0.25)" stroke="#FFFFFF" strokeWidth={5} />
              <circle cx={280 + (i - 1) * 60} cy={124} r={18 * Math.min(1, p)} fill="#FFFFFF" />
            </g>
          ))}
        </Board>
      ) : null}
    </g>
  );
};

export const Billboard: FC<{ x: number; y: number; z: number; w?: number; h?: number; legs?: number; light: number; children?: ReactNode }> = ({ x, y, z, w = 900, h = 600, legs = 70, light, children }) => {
  const { dusk } = useEnv();
  const b = iso(x, y, z);
  const fx = b.x - w / 2;
  const fy = b.y - legs - h;
  const steel = tone("#3A3C48", "left", dusk);
  return (
    <g>
      {[0.12, 0.5, 0.88].map((k) => (
        <rect key={k} x={fx + w * k - 9} y={fy + h} width={18} height={legs + 30} fill={steel} />
      ))}
      {[0.12, 0.5].map((k) => (
        <g key={`x${k}`}>
          <line x1={fx + w * k} y1={fy + h + 8} x2={fx + w * (k + 0.38)} y2={b.y + 20} stroke={steel} strokeWidth={6} />
          <line x1={fx + w * (k + 0.38)} y1={fy + h + 8} x2={fx + w * k} y2={b.y + 20} stroke={steel} strokeWidth={6} />
        </g>
      ))}
      <rect x={fx - 30} y={fy + h + 14} width={w + 60} height={12} fill={steel} />
      <rect x={fx - 22} y={fy - 22} width={w + 44} height={h + 44} rx={10} fill={tone("#24252E", "left", dusk)} />
      <clipPath id="bbFace">
        <rect x={fx} y={fy} width={w} height={h} />
      </clipPath>
      <g clipPath="url(#bbFace)">
        <g transform={`translate(${fx},${fy})`}>{children}</g>
        <rect x={fx} y={fy} width={w} height={h} fill="#10102A" opacity={(1 - light) * 0.6} />
      </g>
      {[0.14, 0.38, 0.62, 0.86].map((k) => {
        const lx = fx + w * k;
        return (
          <g key={`l${k}`}>
            <path d={`M${lx},${fy - 22} L${lx},${fy - 60} L${lx + 10},${fy - 92}`} fill="none" stroke={steel} strokeWidth={7} />
            <rect x={lx - 14} y={fy - 108} width={40} height={20} rx={6} fill={light > 0.2 ? K.bulb : tone("#6A6C78", "left", dusk)} />
            {light > 0 ? <polygon points={`${lx - 4},${fy - 92} ${lx + 18},${fy - 92} ${lx + 150},${fy + h * 0.75} ${lx - 130},${fy + h * 0.75}`} fill="url(#cone)" opacity={light * 0.28} style={{ mixBlendMode: "screen" }} /> : null}
            {light > 0 ? <circle cx={lx + 6} cy={fy - 98} r={60} fill="url(#glowLamp)" opacity={light} /> : null}
          </g>
        );
      })}
    </g>
  );
};

export const PosterFace: FC<{ w: number; h: number }> = ({ w, h }) => (
  <g>
    <rect x={0} y={0} width={w} height={h} fill="#E9DCC2" />
    <rect x={0} y={0} width={w} height={h} fill="#C7B48F" opacity={0.35} />
    {[0, 1, 2, 3, 4].map((k) => (
      <line key={k} x1={k * (w / 5)} y1={0} x2={k * (w / 5)} y2={h} stroke="rgba(120,96,60,0.25)" strokeWidth={3} />
    ))}
    <path d={`M${w * 0.62},0 L${w},0 L${w},${h * 0.45} Q${w * 0.8},${h * 0.2} ${w * 0.62},0 Z`} fill="#D8C9AA" />
  </g>
);

export const PanelFace: FC<{ w: number; h: number; rows: number[]; warm: number; limit: number }> = ({ w, h, rows, warm, limit }) => {
  const doms: Dom[] = ["try", "get", "email"];
  return (
    <g style={{ fontFamily: FONT.ui }}>
      <rect x={0} y={0} width={w} height={h} fill="#FFFFFF" />
      <image href={staticFile("logos/mailinfra-logo-color.svg")} x={44} y={34} width={330} height={76} />
      <text x={w - 44} y={86} textAnchor="end" fontSize={36} fontWeight={600} fill="#6B6F7A">
        shehar ka setup
      </text>
      <rect x={44} y={130} width={w - 88} height={3} fill="#ECEEF2" />
      {doms.map((d, i) => {
        const y = 150 + i * 100;
        const on = rows[i]! > 0.5;
        return (
          <g key={d}>
            <circle cx={70} cy={y + 50} r={14} fill={DOM_C[d]} />
            <text x={100} y={y + 66} fontSize={46} fontWeight={700} fill={K.ink} letterSpacing="-0.02em">
              {DOMAIN[d]}
            </text>
            <g transform={`translate(${w - 154},${y + 48}) scale(${0.85 + 0.15 * Math.min(1, rows[i]!)})`}>
              <rect x={-110} y={-32} width={220} height={64} rx={32} fill={on ? K.green : "#E5E7EB"} />
              <text x={0} y={13} textAnchor="middle" fontSize={36} fontWeight={720} fill="#FFFFFF">
                Healthy
              </text>
            </g>
            <rect x={44} y={y + 98} width={w - 88} height={2} fill="#F1F2F5" />
          </g>
        );
      })}
      <g transform={`translate(44,${h - 92})`}>
        <rect x={0} y={0} width={96} height={56} rx={28} fill={warm > 0.5 ? K.green : "#D5D8DE"} />
        <circle cx={28 + 40 * warm} cy={28} r={22} fill="#FFFFFF" />
        <text x={116} y={42} fontSize={40} fontWeight={650} fill={K.ink}>
          Warm-up on
        </text>
      </g>
      <g transform={`translate(${w / 2 + 60},${h - 92})`} opacity={0.3 + 0.7 * limit}>
        {[0, 1, 2].map((n) => (
          <rect key={n} x={n * 28} y={6} width={18} height={44} rx={4} fill={n < 2 ? K.green : "#D5D8DE"} />
        ))}
        <text x={100} y={42} fontSize={40} fontWeight={650} fill={K.ink}>
          Daily limit
        </text>
      </g>
    </g>
  );
};

export const OfferFace: FC<{ w: number; h: number; free: number; start: number; url: number; pay: number }> = ({ w, h, free, start, url, pay }) => (
  <g>
    <rect x={0} y={0} width={w} height={h} fill="#FFF6E2" />
    <rect x={18} y={18} width={w - 36} height={h - 36} rx={10} fill="none" stroke="#E7D6B4" strokeWidth={4} />
    <g style={{ fontFamily: FONT.display, fontWeight: 740, letterSpacing: "-0.05em" }} fill={K.ink}>
      <text x={w / 2} y={156} textAnchor="middle" fontSize={136} opacity={Math.min(1, free)} transform={`translate(0,${(1 - Math.min(1, free)) * 18})`}>
        Free mein
      </text>
      <text x={w / 2} y={290} textAnchor="middle" fontSize={136} opacity={Math.min(1, start)} transform={`translate(0,${(1 - Math.min(1, start)) * 18})`}>
        start karo.
      </text>
    </g>
    <g transform={`translate(${w / 2},${372}) scale(${0.8 + 0.2 * Math.min(1.05, url)})`} opacity={Math.min(1, url * 1.5)}>
      <rect x={-250} y={-48} width={500} height={96} rx={48} fill={K.brand} />
      <text x={0} y={22} textAnchor="middle" fontSize={62} fill="#FFFFFF" style={{ fontFamily: FONT.display, fontWeight: 720, letterSpacing: "-0.03em" }}>
        mailinfra.co
      </text>
    </g>
    <clipPath id="payClip">
      <rect x={0} y={440} width={w * pay} height={140} />
    </clipPath>
    <text x={w / 2} y={530} textAnchor="middle" fontSize={74} fill={K.ink} clipPath="url(#payClip)" style={{ fontFamily: FONT.serif, fontStyle: "italic" }}>
      Paise tab, jab kaam kare.
    </text>
  </g>
);

export type Spawn = { t: number; kind: VKind };
export type StreamDef = { id: string; path: [number, number][]; spawns: Spawn[]; speed: number | ((f: number) => number); gap?: number; wall?: { s: number; first: number }; freeze?: number; cut?: number };
const odoCache = new Map<string, number[]>();
const odo = (st: StreamDef, f: number) => {
  if (typeof st.speed === "number") return st.speed * f;
  let t = odoCache.get(st.id);
  if (!t) {
    t = [0];
    for (let i = 1; i < 3000; i++) t.push(t[i - 1]! + st.speed(i - 1));
    odoCache.set(st.id, t);
  }
  const fl = Math.floor(f);
  if (fl < 0) return st.speed(0) * f;
  return t[Math.min(fl, 2999)]! + (f - fl) * st.speed(fl);
};
export const pathLen = (path: [number, number][]) => path.slice(1).reduce((a, p, i) => a + Math.abs(p[0] - path[i]![0]) + Math.abs(p[1] - path[i]![1]), 0);
export const pathAt = (path: [number, number][], s: number) => {
  let rest = s;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!;
    const b = path[i]!;
    const len = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
    if (rest <= len || i === path.length - 1) {
      const k = len === 0 ? 0 : rest / len;
      const dir: Dir = b[0] !== a[0] ? (b[0] > a[0] ? "x+" : "x-") : b[1] > a[1] ? "y+" : "y-";
      return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, dir, seg: i - 1 };
    }
    rest -= len;
  }
  const p = path[0]!;
  return { x: p[0], y: p[1], dir: "x+" as Dir, seg: 0 };
};
export const runStream = (st: StreamDef, f: number) => {
  const fe = st.freeze !== undefined ? Math.min(f, st.freeze) : f;
  const gap = st.gap ?? 2.3;
  const now = odo(st, fe);
  let prev = Number.POSITIVE_INFINITY;
  return st.spawns.map((sp, i) => {
    let s = now - odo(st, sp.t);
    if (st.wall && i >= st.wall.first) s = Math.min(s, st.wall.s);
    s = Math.min(s, prev - gap);
    prev = s;
    return { s, kind: sp.kind, i };
  });
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };
export const CityCaptions: FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1222 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(22,22,46,0.94)", border: "3px solid rgba(255,197,106,0.85)", borderRadius: 22, padding: "10px 32px 14px 24px", boxShadow: "10px 16px 30px rgba(10,8,30,0.45)" }}>
        <svg width={30} height={36} viewBox="0 0 30 36">
          <path d="M15 34 C15 34 3 20 3 13 A12 12 0 0 1 27 13 C27 20 15 34 15 34 Z" fill={K.amber} />
          <circle cx={15} cy={13} r={5} fill="#16162E" />
        </svg>
        <div style={{ fontFamily: FONT.display, fontWeight: 640, fontSize: 60, lineHeight: 1.16, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? "#FFF6E6" : "rgba(255,246,230,0.4)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ReplyPop: FC<{ x: number; y: number; p: number; name: string; initials: string; role: string; subject: string; text: string; tick: number; w?: number; up?: boolean; tailX?: number }> = ({ x, y, p, name, initials, role, subject, text, tick, w = 860, up = false, tailX }) => {
  const s = 0.5 + 0.5 * Math.min(1.04, p);
  const tx = tailX ?? w / 2;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, transform: `scale(${s})`, transformOrigin: `${(tx / w) * 100}% ${up ? 0 : 100}%`, opacity: Math.min(1, p * 2.5) }}>
      {up ? <div style={{ position: "absolute", left: tx - 26, top: -24, width: 0, height: 0, borderLeft: "26px solid transparent", borderRight: "26px solid transparent", borderBottom: "26px solid #FFFFFF" }} /> : null}
      <div style={{ position: "relative", borderRadius: 30, background: "#FFFFFF", boxShadow: "14px 24px 44px rgba(12,10,40,0.5)", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 18, background: K.green }} />
        <div style={{ padding: "24px 36px 26px 54px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <div style={{ width: 88, height: 88, borderRadius: "50%", background: "#1D3557", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 700, fontSize: 42 }}>{initials}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: FONT.ui, fontWeight: 720, fontSize: 50, color: K.ink, letterSpacing: "-0.02em", lineHeight: 1.1 }}>{name}</div>
              <div style={{ fontFamily: FONT.ui, fontWeight: 520, fontSize: 40, color: "#666A74", lineHeight: 1.2 }}>{role}</div>
            </div>
            <div style={{ width: 90, height: 90, borderRadius: "50%", background: K.green, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${tick})`, boxShadow: "0 6px 14px rgba(15,122,66,0.5)" }}>
              <svg width={50} height={50} viewBox="0 0 52 52">
                <path d="M11 27 L22 38 L42 15" fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          <div style={{ marginTop: 12, fontFamily: FONT.ui, fontWeight: 560, fontSize: 40, color: "#666A74", letterSpacing: "-0.01em" }}>{subject}</div>
          <div style={{ marginTop: 6, fontFamily: FONT.ui, fontWeight: 760, fontSize: 76, color: K.ink, letterSpacing: "-0.035em", lineHeight: 1.05 }}>{text}</div>
        </div>
      </div>
      {up ? null : <div style={{ position: "absolute", left: tx - 26, bottom: -24, width: 0, height: 0, borderLeft: "26px solid transparent", borderRight: "26px solid transparent", borderTop: "26px solid #FFFFFF" }} />}
    </div>
  );
};

export const TiltShift: FC<{ top?: number; bottom?: number; blur?: number }> = ({ top = 280, bottom = 280, blur = 6 }) => (
  <>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: top, backdropFilter: `blur(${blur}px)`, WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 30%, transparent 100%)", maskImage: "linear-gradient(to bottom, #000 0%, #000 30%, transparent 100%)" }} />
    <div style={{ position: "absolute", left: 0, top: 1920 - bottom, width: 1080, height: bottom, backdropFilter: `blur(${blur}px)`, WebkitMaskImage: "linear-gradient(to top, #000 0%, #000 30%, transparent 100%)", maskImage: "linear-gradient(to top, #000 0%, #000 30%, transparent 100%)" }} />
  </>
);

export const Light: FC<{ dusk: number }> = ({ dusk }) => (
  <>
    <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 95% 70% at 8% 0%, rgba(255,196,120,1) 0%, rgba(255,196,120,0) 62%)", opacity: 0.28 * (1 - dusk), mixBlendMode: "screen" }} />
    <AbsoluteFill style={{ pointerEvents: "none", background: "linear-gradient(to bottom, rgba(40,36,110,1) 0%, rgba(40,36,110,0) 55%)", opacity: 0.32 * dusk, mixBlendMode: "multiply" }} />
  </>
);
