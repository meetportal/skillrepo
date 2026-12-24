import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, snap, tween } from "./premium";

export const H = {
  room: "#0B0705",
  wood: "#4A2B19",
  print: "#1C4F8E",
  printDeep: "#123A6C",
  line: "#E6F0FF",
  lineSoft: "rgba(230,240,255,0.55)",
  red: "#FF3B30",
  redInk: "#E0261C",
  green: "#2EE07A",
  greenInk: "#13A458",
  card: "#F6F0E2",
  cardLine: "rgba(64,110,190,0.22)",
  ink: "#1C1A20",
  soft: "#5D5866",
  gold: "#E2B24E",
  goldDeep: "#9A6A16",
  tape: "rgba(240,228,196,0.82)",
  note: "#F7D84A",
  brand: "#2870BC",
};

export type Kind = "main" | "try" | "get" | "email";

export const DOMAIN: Record<Kind, string> = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

export const CREW: Record<Kind, { rim: string; face: string; dark: string }> = {
  main: { rim: "#C99231", face: "#EBC45E", dark: "#5A3A0A" },
  try: { rim: "#0F7C78", face: "#1FA39C", dark: "#08413F" },
  get: { rim: "#C97E12", face: "#EEA42C", dark: "#5C3605" },
  email: { rim: "#7A2F73", face: "#A2479A", dark: "#3A1236" },
};

export type Cam = { x: number; y: number; zoom: number; tilt: number; yaw: number; sy: number };
export type CamKey = { at: number; dur?: number; ease?: (t: number) => number; cam: Partial<Cam> };

export const PERSP = 2200;

export const rig = (f: number, start: Cam, list: CamKey[]): Cam => {
  let cur = start;
  for (const k of list) {
    if (f < k.at) break;
    const prev = cur;
    const target = { ...cur, ...k.cam };
    const d = k.dur ?? 45;
    const p = d <= 0 ? 1 : (k.ease ?? EASE.inOut)(Math.min(1, (f - k.at) / d));
    cur = {
      x: prev.x + (target.x - prev.x) * p,
      y: prev.y + (target.y - prev.y) * p,
      zoom: prev.zoom + (target.zoom - prev.zoom) * p,
      tilt: prev.tilt + (target.tilt - prev.tilt) * p,
      yaw: prev.yaw + (target.yaw - prev.yaw) * p,
      sy: prev.sy + (target.sy - prev.sy) * p,
    };
  }
  return cur;
};

const cache = new Map<string, string>();

const texture = (key: string, size: number, pixel: (x: number, y: number) => [number, number, number, number?]) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const [r, g, b, a = 255] = pixel(x, y);
      img.data[i] = r;
      img.data[i + 1] = g;
      img.data[i + 2] = b;
      img.data[i + 3] = a;
    }
  }
  ctx.putImageData(img, 0, 0);
  const url = c.toDataURL("image/jpeg", 0.9);
  cache.set(key, url);
  return url;
};

const hash = (x: number, y: number, s: number) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const smooth = (x: number, y: number, p: number, s: number) => {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const m = (n: number) => ((n % p) + p) % p;
  const a = hash(m(x0), m(y0), s);
  const b = hash(m(x0 + 1), m(y0), s);
  const c = hash(m(x0), m(y0 + 1), s);
  const d = hash(m(x0 + 1), m(y0 + 1), s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

const woodURL = () =>
  texture("wood", 768, (x, y) => {
    const s = 768;
    const plank = Math.floor((x / s) * 3);
    const u = (x / s) * 3 - plank;
    const id = hash(plank, 3, 9);
    const warp = smooth((x / s) * 6, (y / s) * 2, 6, 4) * 1.6 + smooth((x / s) * 18, (y / s) * 6, 18, 5) * 0.5;
    const ring = Math.sin((u * 5 + warp * 2.2 + id * 7) * Math.PI) * 0.5 + 0.5;
    const streak = smooth((x / s) * 160, (y / s) * 5, 160, 7) * 0.6 + smooth((x / s) * 400, (y / s) * 12, 400, 8) * 0.4;
    const seam = Math.min(1, Math.min(u, 1 - u) / 0.01);
    const t = (0.55 + id * 0.18 + ring * 0.14 + (streak - 0.5) * 0.36) * (0.3 + 0.7 * seam);
    return [t * 120, t * 70, t * 42];
  });

const printURL = () =>
  texture("print", 512, (x, y) => {
    const s = 512;
    const a = smooth((x / s) * 5, (y / s) * 5, 5, 2) * 0.6 + smooth((x / s) * 20, (y / s) * 20, 20, 3) * 0.3;
    const f = hash(x, y, 11);
    const t = 0.82 + a * 0.2 + (f - 0.5) * 0.1;
    return [28 * t, 79 * t, 142 * t];
  });

export const World: React.FC<{ cam: Cam; shake?: { x: number; y: number; r: number }; children?: ReactNode }> = ({ cam, shake = { x: 0, y: 0, r: 0 }, children }) => (
  <AbsoluteFill style={{ background: H.room, overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y}px) rotate(${shake.r}deg)` }}>
      <AbsoluteFill style={{ perspective: PERSP, perspectiveOrigin: `540px ${cam.sy}px` }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 0,
            height: 0,
            transformOrigin: "0 0",
            transform: `translate(540px, ${cam.sy}px) rotateX(${cam.tilt}deg) scale(${cam.zoom}) rotateZ(${cam.yaw}deg) translate(${-cam.x}px, ${-cam.y}px)`,
          }}
        >
          {children}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  </AbsoluteFill>
);

const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

export const Table: React.FC = () => (
  <div style={abs(-1800, -1400, 5200, 5600, { backgroundImage: `url(${woodURL()})`, backgroundSize: "900px 900px" })} />
);

export const LightPool: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 1700 }) => (
  <div style={abs(-1800, -1400, 5200, 5600, { pointerEvents: "none", background: `radial-gradient(circle ${r}px at ${x + 1800}px ${y + 1400}px, rgba(255,214,150,0.10) 0%, rgba(20,10,4,0) 36%, rgba(8,4,2,0.55) 78%, rgba(6,3,1,0.86) 100%)` })} />
);

export const SHEET = { x: 0, y: 0, w: 1600, h: 2500 };

const Tape: React.FC<{ x: number; y: number; r: number; w?: number }> = ({ x, y, r, w = 200 }) => (
  <div style={abs(x - w / 2, y - 30, w, 60, { background: H.tape, transform: `rotate(${r}deg)`, boxShadow: "4px 6px 8px rgba(0,0,0,0.25)", clipPath: "polygon(0 6%, 4% 0, 9% 8%, 14% 0, 100% 2%, 97% 50%, 100% 100%, 6% 96%, 2% 100%, 0 60%)" })} />
);

export const Blueprint: React.FC<{ children?: ReactNode }> = ({ children }) => (
  <>
    <div style={abs(SHEET.x + 18, SHEET.y + 26, SHEET.w, SHEET.h, { background: "rgba(0,0,0,0.55)", filter: "blur(18px)" })} />
    <div
      style={abs(SHEET.x, SHEET.y, SHEET.w, SHEET.h, {
        backgroundColor: H.print,
        backgroundImage: [
          "linear-gradient(90deg, rgba(255,255,255,0) 49.6%, rgba(255,255,255,0.10) 50%, rgba(0,0,0,0.12) 50.4%, rgba(255,255,255,0) 51%)",
          "linear-gradient(0deg, rgba(255,255,255,0) 33%, rgba(255,255,255,0.08) 33.3%, rgba(0,0,0,0.1) 33.6%, rgba(255,255,255,0) 34%)",
          "linear-gradient(0deg, rgba(255,255,255,0) 66.3%, rgba(255,255,255,0.08) 66.6%, rgba(0,0,0,0.1) 66.9%, rgba(255,255,255,0) 67.3%)",
          "repeating-linear-gradient(0deg, rgba(220,235,255,0.16) 0 2px, rgba(0,0,0,0) 2px 200px)",
          "repeating-linear-gradient(90deg, rgba(220,235,255,0.16) 0 2px, rgba(0,0,0,0) 2px 200px)",
          "repeating-linear-gradient(0deg, rgba(220,235,255,0.07) 0 1px, rgba(0,0,0,0) 1px 40px)",
          "repeating-linear-gradient(90deg, rgba(220,235,255,0.07) 0 1px, rgba(0,0,0,0) 1px 40px)",
          `url(${printURL()})`,
        ].join(", "),
        backgroundSize: "100% 100%, 100% 100%, 100% 100%, auto, auto, auto, auto, 640px 640px",
        boxShadow: "inset 0 0 120px rgba(4,16,40,0.55)",
      })}
    />
    {children}
    <Tape x={60} y={40} r={-38} />
    <Tape x={1540} y={40} r={36} />
    <Tape x={60} y={2460} r={34} />
    <Tape x={1540} y={2460} r={-32} />
  </>
);

export const PLAN = {
  wall: { x: 140, y: 140, w: 1320, h: 1660 },
  vault: { x: 440, y: 140, w: 720, h: 580 },
  corridor: { x: 600, y: 720, w: 400, h: 720 },
  guard: { x: 1000, y: 900, w: 460, h: 400 },
  lobbyY: 1440,
  door: { x: 700, w: 200, y: 1800 },
  vaultDoor: { x: 800, y: 720, r: 140 },
  street: { y: 1900, h: 480, mid: 2140 },
  lasers: [880, 980, 1080, 1180, 1280],
  alarms: [
    [1090, 230],
    [660, 790],
    [940, 790],
    [660, 1380],
    [940, 1380],
    [270, 1560],
    [1330, 1560],
    [1330, 960],
    [270, 1380],
  ] as [number, number][],
};

const label = (text: string, x: number, y: number, size = 40, opacity = 0.85, anchor: "start" | "middle" = "middle") => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={FONT.ui} fontWeight={700} fontSize={size} letterSpacing={size * 0.14} fill={H.line} opacity={opacity}>
    {text}
  </text>
);

export const FloorPlan: React.FC = () => {
  const { wall, vault, corridor, guard, lobbyY, door, vaultDoor, street } = PLAN;
  const W = (d: string, w = 16) => (
    <>
      <path d={d} stroke={H.line} strokeWidth={w} fill="none" strokeLinejoin="miter" opacity={0.92} />
      <path d={d} stroke={H.print} strokeWidth={w - 9} fill="none" strokeLinejoin="miter" opacity={0.85} />
    </>
  );
  const right = wall.x + wall.w;
  const bottom = wall.y + wall.h;
  return (
    <svg width={SHEET.w} height={SHEET.h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <rect x={vault.x} y={vault.y} width={vault.w} height={vault.h} fill="rgba(255,255,255,0.05)" />
      <path d={`M ${vault.x + 30} ${vault.y + 30} L ${vault.x + vault.w - 30} ${vault.y + vault.h - 30} M ${vault.x + vault.w - 30} ${vault.y + 30} L ${vault.x + 30} ${vault.y + vault.h - 30}`} stroke={H.lineSoft} strokeWidth={2} strokeDasharray="14 12" opacity={0.35} />
      {W(`M ${door.x} ${bottom} L ${wall.x} ${bottom} L ${wall.x} ${wall.y} L ${right} ${wall.y} L ${right} ${bottom} L ${door.x + door.w} ${bottom}`, 22)}
      {W(`M ${vault.x} ${wall.y} L ${vault.x} ${vault.y + vault.h} L ${vaultDoor.x - vaultDoor.r} ${vault.y + vault.h}`)}
      {W(`M ${vaultDoor.x + vaultDoor.r} ${vault.y + vault.h} L ${vault.x + vault.w} ${vault.y + vault.h} L ${vault.x + vault.w} ${wall.y}`)}
      {W(`M ${wall.x} ${vault.y + vault.h} L ${vault.x} ${vault.y + vault.h} M ${vault.x + vault.w} ${vault.y + vault.h} L ${right} ${vault.y + vault.h}`, 12)}
      {W(`M ${corridor.x} ${corridor.y} L ${corridor.x} ${lobbyY} M ${corridor.x + corridor.w} ${corridor.y} L ${corridor.x + corridor.w} ${guard.y} M ${corridor.x + corridor.w} ${guard.y + guard.h} L ${corridor.x + corridor.w} ${lobbyY}`, 14)}
      {W(`M ${guard.x} ${guard.y} L ${right} ${guard.y} M ${guard.x} ${guard.y + guard.h} L ${right} ${guard.y + guard.h}`, 12)}
      {W(`M ${wall.x} ${lobbyY} L ${corridor.x - 120} ${lobbyY} M ${corridor.x + corridor.w + 120} ${lobbyY} L ${right} ${lobbyY}`, 12)}
      <path d={`M ${door.x} ${bottom} A ${door.w / 2} ${door.w / 2} 0 0 0 ${door.x + door.w / 2} ${bottom - door.w / 2} M ${door.x + door.w} ${bottom} A ${door.w / 2} ${door.w / 2} 0 0 1 ${door.x + door.w / 2} ${bottom - door.w / 2}`} stroke={H.lineSoft} strokeWidth={4} fill="none" strokeDasharray="10 8" />
      <path d={`M ${door.x} ${bottom} L ${door.x + door.w / 2} ${bottom - door.w / 2} M ${door.x + door.w} ${bottom} L ${door.x + door.w / 2} ${bottom - door.w / 2}`} stroke={H.line} strokeWidth={6} opacity={0.8} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={wall.x + 40} y={wall.y + 60 + i * 90} width={220} height={50} fill="none" stroke={H.lineSoft} strokeWidth={3} opacity={0.5} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={wall.x + 110 + (i % 2) * 220} cy={lobbyY + 110 + Math.floor(i / 2) * 140} r={36} fill="none" stroke={H.lineSoft} strokeWidth={3} opacity={0.5} />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={right - 280 + (i % 2) * 130} y={wall.y + 70 + Math.floor(i / 2) * 150} width={100} height={110} fill="none" stroke={H.lineSoft} strokeWidth={3} opacity={0.5} />
      ))}
      {label("INBOX", vault.x + vault.w / 2, vault.y + 330, 168, 0.95)}
      {label("LOBBY", wall.x + wall.w / 2 + 330, lobbyY + 210, 44, 0.55)}
      {label("FRONT DOOR", door.x + door.w + 14, bottom - 40, 44, 0.9, "start")}
      <rect x={0} y={street.y} width={SHEET.w} height={street.h} fill="rgba(6,24,60,0.32)" />
      <path d={`M 0 ${street.y} L ${SHEET.w} ${street.y} M 0 ${street.y + street.h} L ${SHEET.w} ${street.y + street.h}`} stroke={H.line} strokeWidth={6} opacity={0.75} />
      <path d={`M 0 ${street.mid} L ${SHEET.w} ${street.mid}`} stroke={H.line} strokeWidth={6} strokeDasharray="60 50" opacity={0.45} />
    </svg>
  );
};

const mix = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const k = Math.max(0, Math.min(1, t));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i]! - v) * k)).join(",")})`;
};

export const Lasers: React.FC<{ f: number; flare?: number; calm?: number; on?: number }> = ({ f, flare = 0, calm = 0, on = 1 }) => {
  const { corridor, lasers } = PLAN;
  const x0 = corridor.x + 10;
  const x1 = corridor.x + corridor.w - 10;
  const col = mix("#FF2A22", "#2EF08A", calm);
  const beams: [number, number, number, number][] = [];
  lasers.forEach((y, i) => {
    beams.push([x0, y, x1, y]);
    if (i < lasers.length - 1) beams.push(i % 2 ? [x0, y, x1, lasers[i + 1]!] : [x1, y, x0, lasers[i + 1]!]);
  });
  if (on <= 0) return null;
  return (
    <svg width={SHEET.w} height={SHEET.h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {beams.map(([a, b, c, d], i) => {
        const shimmer = 0.75 + 0.25 * Math.sin(f * 0.37 + i * 1.7);
        const k = on * shimmer;
        return (
          <g key={i} opacity={k}>
            <line x1={a} y1={b} x2={c} y2={d} stroke={col} strokeWidth={34 + flare * 50} opacity={0.12 + flare * 0.2} strokeLinecap="round" />
            <line x1={a} y1={b} x2={c} y2={d} stroke={col} strokeWidth={12 + flare * 16} opacity={0.4 + flare * 0.3} strokeLinecap="round" />
            <line x1={a} y1={b} x2={c} y2={d} stroke={mix("#FFD6D2", "#E2FFEE", calm)} strokeWidth={4 + flare * 3} strokeLinecap="round" />
          </g>
        );
      })}
      {lasers.map((y, i) => (
        <g key={i}>
          <rect x={x0 - 22} y={y - 16} width={26} height={32} rx={5} fill="#141820" />
          <rect x={x1 - 4} y={y - 16} width={26} height={32} rx={5} fill="#141820" />
          <circle cx={x0 - 3} cy={y} r={6} fill={col} />
          <circle cx={x1 + 3} cy={y} r={6} fill={col} />
        </g>
      ))}
    </svg>
  );
};

export const AlarmLamp: React.FC<{ x: number; y: number; on: number; f: number; phase?: number }> = ({ x, y, on, f, phase = 0 }) => {
  const blink = on > 0 ? 0.65 + 0.35 * Math.sin(f * 0.55 + phase) : 0;
  const k = on * blink;
  return (
    <div style={abs(x - 150, y - 150, 300, 300, { pointerEvents: "none", transform: "scale(1.35)" })}>
      {on > 0 ? <div style={abs(-150, -150, 600, 600, { borderRadius: "50%", background: `radial-gradient(circle, rgba(255,70,40,${0.85 * k}) 0%, rgba(255,40,20,${0.4 * k}) 22%, rgba(255,30,20,0) 60%)` })} /> : null}
      <div style={abs(112, 120, 84, 84, { borderRadius: "50%", background: "rgba(0,0,0,0.45)", filter: "blur(6px)" })} />
      <div style={abs(110, 110, 80, 80, { borderRadius: "50%", background: "#2A2C33", boxShadow: "inset -4px -6px 8px rgba(0,0,0,0.5)" })} />
      <div
        style={abs(120, 120, 60, 60, {
          borderRadius: "50%",
          background: `radial-gradient(circle at 36% 32%, ${mix("#B85A50", "#FFE1D8", k)} 0%, ${mix("#6E1C16", "#FF3B26", k)} 45%, ${mix("#3A0C08", "#A8140A", k)} 100%)`,
        })}
      />
      <div style={abs(130, 128, 18, 12, { borderRadius: "50%", background: "rgba(255,255,255,0.7)", transform: "rotate(-30deg)" })} />
    </div>
  );
};

export const VaultDoor: React.FC<{ open: number; glow: number }> = ({ open, glow }) => {
  const { x, y, r } = PLAN.vaultDoor;
  return (
    <>
      <div style={abs(x - r, y - r, r * 2, r * 2, { borderRadius: "50%", background: `radial-gradient(circle, rgba(255,226,150,${glow}) 0%, rgba(255,190,80,${glow * 0.6}) 45%, rgba(40,20,0,${0.85 - glow * 0.4}) 75%)` })} />
      {glow > 0 ? <div style={abs(x - 520, y - 560, 1040, 900, { pointerEvents: "none", borderRadius: "50%", background: `radial-gradient(ellipse at 50% 62%, rgba(255,214,120,${glow * 0.55}) 0%, rgba(255,190,80,${glow * 0.2}) 40%, rgba(255,190,80,0) 70%)` })} /> : null}
      <div style={abs(x - r, y - r, r * 2, r * 2, { transformOrigin: "0% 50%", transform: `perspective(900px) rotateY(${-open * 82}deg)` })}>
        <div style={abs(14, 22, r * 2, r * 2, { borderRadius: "50%", background: "rgba(0,0,0,0.5)", filter: "blur(8px)" })} />
        <svg width={r * 2} height={r * 2} viewBox="-100 -100 200 200" style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <radialGradient id="vd-steel" cx="0.35" cy="0.3" r="0.9">
              <stop offset="0" stopColor="#E9EDF2" />
              <stop offset="0.45" stopColor="#A9B1BC" />
              <stop offset="1" stopColor="#4C535E" />
            </radialGradient>
            <radialGradient id="vd-hub" cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#FFF4D0" />
              <stop offset="0.5" stopColor="#D4A445" />
              <stop offset="1" stopColor="#6E4A10" />
            </radialGradient>
          </defs>
          <circle r={98} fill="#3A3F48" />
          <circle r={93} fill="url(#vd-steel)" />
          <circle r={74} fill="none" stroke="#5E6672" strokeWidth={3} />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <circle key={i} cx={Math.cos(a) * 84} cy={Math.sin(a) * 84} r={4.5} fill="#5A616C" />;
          })}
          <g transform={`rotate(${open * 140})`}>
            {[0, 60, 120].map((a) => (
              <rect key={a} x={-56} y={-5} width={112} height={10} rx={5} fill="#D4A445" stroke="#6E4A10" strokeWidth={2} transform={`rotate(${a})`} />
            ))}
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 56} cy={Math.sin((a * Math.PI) / 180) * 56} r={8} fill="url(#vd-hub)" />
            ))}
          </g>
          <circle r={24} fill="url(#vd-hub)" stroke="#6E4A10" strokeWidth={2} />
          <path d="M -70 -50 A 86 86 0 0 1 -30 -82" stroke="#FFFFFF" strokeWidth={6} fill="none" opacity={0.55} strokeLinecap="round" />
        </svg>
      </div>
    </>
  );
};

const Envelope: React.FC<{ x: number; y: number; w: number; color: string; width?: number }> = ({ x, y, w, color, width = 7 }) => (
  <g transform={`translate(${x} ${y})`} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round">
    <rect x={-w / 2} y={-w * 0.34} width={w} height={w * 0.68} rx={w * 0.08} />
    <path d={`M ${-w / 2 + 4} ${-w * 0.3} L 0 ${w * 0.06} L ${w / 2 - 4} ${-w * 0.3}`} />
  </g>
);

export const Chip: React.FC<{ kind: Kind; d?: number; glow?: number; glowColor?: string; text?: boolean }> = ({ kind, d = 150, glow = 0, glowColor = H.green, text = true }) => {
  const c = CREW[kind];
  const main = kind === "main";
  return (
    <div style={{ position: "relative", width: d, height: d }}>
      {glow > 0 ? <div style={abs(-d * 0.35, -d * 0.35, d * 1.7, d * 1.7, { borderRadius: "50%", background: `radial-gradient(circle, ${glowColor} 0%, rgba(0,0,0,0) 66%)`, opacity: glow * 0.7 })} /> : null}
      <div style={abs(d * 0.08, d * 0.12, d, d, { borderRadius: "50%", background: "rgba(0,0,0,0.55)", filter: `blur(${d * 0.06}px)` })} />
      <svg width={d} height={d} viewBox="-100 -100 200 200" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <radialGradient id={`chip-${kind}`} cx="0.34" cy="0.28" r="0.85">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.55} />
            <stop offset="0.35" stopColor={c.face} stopOpacity={1} />
            <stop offset="1" stopColor={c.rim} />
          </radialGradient>
        </defs>
        <circle r={99} fill={c.dark} />
        <circle r={95} fill={c.rim} />
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={-11} y={-95} width={22} height={20} rx={3} fill="#F7F1E4" transform={`rotate(${i * 45 + 22.5})`} opacity={0.92} />
        ))}
        <circle r={72} fill={`url(#chip-${kind})`} stroke={c.dark} strokeWidth={3} />
        <circle r={64} fill="none" stroke="#FFF6DA" strokeWidth={2} strokeDasharray="5 6" opacity={0.6} />
        <Envelope x={0} y={main && text ? -16 : 0} w={main && text ? 70 : 84} color={main ? c.dark : "#FFFFFF"} width={8} />
        {main && text ? (
          <text x={0} y={40} textAnchor="middle" fontFamily={FONT.display} fontWeight={760} fontSize={27} letterSpacing={-0.6} fill={c.dark}>
            willowrig.co
          </text>
        ) : null}
        <path d="M -78 -40 A 88 88 0 0 1 -36 -82" stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.5} strokeLinecap="round" />
      </svg>
    </div>
  );
};

export type Who = Kind | "guard";

export const Mugshot: React.FC<{ who: Who; visor?: number; f: number }> = ({ who, visor = 0, f }) => {
  if (who === "guard") {
    const eye = mix("#FF3326", "#33F08C", visor);
    const scan = Math.sin(f * 0.12) * 34;
    return (
      <svg width="100%" height="100%" viewBox="0 0 300 280">
        <rect width={300} height={280} fill="#2A2F3A" />
        <rect width={300} height={280} fill="url(#mg-bg)" />
        <defs>
          <radialGradient id="mg-bg" cx="0.3" cy="0.2" r="1">
            <stop offset="0" stopColor="#4A5262" stopOpacity={0.9} />
            <stop offset="1" stopColor="#12151C" stopOpacity={0.9} />
          </radialGradient>
        </defs>
        <path d="M 60 280 L 60 170 C 60 120 100 108 150 108 C 200 108 240 120 240 170 L 240 280 Z" fill="#23365E" />
        <path d="M 150 120 L 196 140 L 190 210 C 186 236 168 252 150 262 C 132 252 114 236 110 210 L 104 140 Z" fill="#E2B24E" stroke="#7E5A12" strokeWidth={4} />
        <Envelope x={150} y={186} w={52} color="#5A3A0A" width={6} />
        <path d="M 150 196 L 128 176 M 150 196 L 172 176" stroke="none" />
        <rect x={86} y={36} width={128} height={96} rx={34} fill="#3C4F78" />
        <rect x={98} y={64} width={104} height={34} rx={17} fill="#0A0D14" />
        <rect x={104 + 34 + scan * 0.5} y={70} width={30} height={22} rx={11} fill={eye} />
        <rect x={98} y={64} width={104} height={34} rx={17} fill={eye} opacity={0.18} />
        <path d="M 72 44 C 90 6 210 6 228 44 L 236 52 L 64 52 Z" fill="#1B2742" />
        <rect x={60} y={48} width={180} height={14} rx={7} fill="#121B30" />
        <circle cx={150} cy={30} r={10} fill="#E2B24E" />
      </svg>
    );
  }
  const c = CREW[who];
  const body = who === "main" ? "#EBC45E" : "#F1E7D0";
  return (
    <svg width="100%" height="100%" viewBox="0 0 300 280">
      <defs>
        <radialGradient id={`mg-${who}`} cx="0.3" cy="0.2" r="1">
          <stop offset="0" stopColor="#5E6470" />
          <stop offset="1" stopColor="#1A1C22" />
        </radialGradient>
      </defs>
      <rect width={300} height={280} fill={`url(#mg-${who})`} />
      {[70, 120, 170, 220].map((y) => (
        <line key={y} x1={0} y1={y} x2={300} y2={y} stroke="#FFFFFF" strokeOpacity={0.12} strokeWidth={3} />
      ))}
      <g transform="rotate(-4 150 170)">
        <rect x={52} y={104} width={196} height={140} rx={16} fill={body} stroke="#1E1A14" strokeWidth={5} />
        <path d="M 58 112 L 150 182 L 242 112" fill="none" stroke="#1E1A14" strokeWidth={5} strokeLinejoin="round" />
        <path d="M 40 120 C 80 104 220 104 260 120 L 258 150 C 220 138 80 138 42 150 Z" fill="#111114" />
        <ellipse cx={112} cy={130} rx={20} ry={12} fill="#FFFFFF" />
        <ellipse cx={188} cy={130} rx={20} ry={12} fill="#FFFFFF" />
        <circle cx={116} cy={131} r={6.5} fill="#111114" />
        <circle cx={192} cy={131} r={6.5} fill="#111114" />
        <path d="M 258 130 C 276 128 286 140 282 152" stroke="#111114" strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d="M 74 106 C 74 52 226 52 226 106 Z" fill={c.rim} stroke="#1E1A14" strokeWidth={5} />
        <rect x={66} y={94} width={168} height={22} rx={11} fill={c.face} stroke="#1E1A14" strokeWidth={5} />
        <circle cx={150} cy={52} r={14} fill={c.face} stroke="#1E1A14" strokeWidth={4} />
      </g>
    </svg>
  );
};

export const Stamp: React.FC<{ text: string; color: string; p: number; size?: number; rot?: number }> = ({ text, color, p, size = 70, rot = -12 }) => {
  if (p <= 0) return null;
  const k = Math.min(1, p);
  return (
    <div
      style={{
        display: "inline-block",
        transform: `rotate(${rot}deg) scale(${1.9 - 0.9 * k})`,
        opacity: Math.min(1, p * 2.5),
        border: `${size * 0.1}px solid ${color}`,
        borderRadius: size * 0.18,
        padding: `${size * 0.02}px ${size * 0.26}px ${size * 0.08}px`,
        fontFamily: FONT.display,
        fontWeight: 820,
        fontSize: size,
        letterSpacing: "0.02em",
        color,
        lineHeight: 1.05,
        background: "rgba(255,250,240,0.06)",
        whiteSpace: "nowrap",
        maskImage: "radial-gradient(circle at 30% 40%, #000 60%, rgba(0,0,0,0.75) 100%)",
      }}
    >
      {text}
    </div>
  );
};

export const Written: React.FC<{ text: string; p: number; size: number; color: string; weight?: number; style?: CSSProperties }> = ({ text, p, size, color, weight = 700, style }) => (
  <div style={{ fontFamily: FONT.hand, fontWeight: weight, fontSize: size, color, lineHeight: 1.05, whiteSpace: "nowrap", clipPath: `inset(-20% ${(1 - Math.max(0, Math.min(1, p))) * 100}% -20% -4%)`, ...style }}>{text}</div>
);

export const Polaroid: React.FC<{
  who: Who;
  f: number;
  w?: number;
  caption?: string;
  write?: number;
  captionColor?: string;
  visor?: number;
  stamp?: { text: string; color: string; p: number };
  circle?: number;
  tick?: number;
}> = ({ who, f, w = 340, caption, write = 1, captionColor = H.ink, visor = 0, stamp, circle = 0, tick = 0 }) => {
  const h = w * 1.2;
  const pad = w * 0.065;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={abs(w * 0.05, w * 0.07, w, h, { background: "rgba(0,0,0,0.5)", filter: `blur(${w * 0.04}px)` })} />
      <div style={abs(0, 0, w, h, { background: "linear-gradient(160deg, #FBF8F1 0%, #EEE8DA 100%)", borderRadius: 4 })} />
      <div style={abs(pad, pad, w - pad * 2, (w - pad * 2) * 0.93, { overflow: "hidden", borderRadius: 2 })}>
        <Mugshot who={who} visor={visor} f={f} />
        <div style={abs(0, 0, w, w, { background: "linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 40%)" })} />
      </div>
      {caption ? (
        <div style={abs(pad, pad + (w - pad * 2) * 0.93 + w * 0.02, w - pad * 2, h - (pad + (w - pad * 2) * 0.93), { display: "flex", alignItems: "center", justifyContent: "center" })}>
          <Written text={caption} p={write} size={w * 0.135} color={captionColor} />
        </div>
      ) : null}
      {circle > 0 ? (
        <svg width={w * 1.5} height={h * 1.4} viewBox="0 0 150 140" style={{ position: "absolute", left: -w * 0.25, top: -h * 0.2, overflow: "visible" }}>
          <path d="M 120 18 C 160 50 146 120 80 130 C 20 138 -6 90 8 52 C 22 14 80 0 126 26" fill="none" stroke={H.redInk} strokeWidth={4.5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - circle} />
        </svg>
      ) : null}
      {stamp && stamp.p > 0 ? (
        <div style={abs(0, h * 0.3, w, h * 0.3, { display: "flex", alignItems: "center", justifyContent: "center" })}>
          <Stamp text={stamp.text} color={stamp.color} p={stamp.p} size={w * 0.2} />
        </div>
      ) : null}
      {tick > 0 ? (
        <svg width={w * 0.5} height={w * 0.5} viewBox="0 0 100 100" style={{ position: "absolute", right: -w * 0.16, top: -w * 0.12, overflow: "visible" }}>
          <path d="M 12 52 L 40 80 L 92 14" fill="none" stroke={H.green} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tick} />
        </svg>
      ) : null}
    </div>
  );
};

export const Ink: React.FC<{ d: string; p: number; color: string; width?: number; dash?: string; id: string; arrow?: [number, number, number] }> = ({ d, p, color, width = 14, dash, id, arrow }) => {
  if (p <= 0) return null;
  const head = arrow && p > 0.92 ? tween(p, 0.92, 1) : 0;
  return (
    <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {dash ? (
        <defs>
          <mask id={id} maskUnits="userSpaceOnUse" x={-4000} y={-4000} width={10000} height={10000}>
            <path d={d} stroke="#FFFFFF" strokeWidth={width * 3} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
          </mask>
        </defs>
      ) : null}
      <g mask={dash ? `url(#${id})` : undefined}>
        <path d={d} stroke="rgba(0,0,0,0.35)" strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(4 6)" strokeDasharray={dash} {...(dash ? {} : { pathLength: 1, strokeDasharray: "1 1", strokeDashoffset: 1 - p })} />
        <path d={d} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} {...(dash ? {} : { pathLength: 1, strokeDasharray: "1 1", strokeDashoffset: 1 - p })} />
        <path d={d} stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={width * 0.3} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`translate(${-width * 0.18} ${-width * 0.18})`} strokeDasharray={dash} {...(dash ? {} : { pathLength: 1, strokeDasharray: "1 1", strokeDashoffset: 1 - p })} />
      </g>
      {arrow && head > 0 ? (
        <g transform={`translate(${arrow[0]} ${arrow[1]}) rotate(${arrow[2]}) scale(${head})`}>
          <path d={`M ${-width * 3.2} ${-width * 2.2} L 0 0 L ${-width * 3.2} ${width * 2.2}`} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
    </svg>
  );
};

export const IndexCard: React.FC<{ w: number; h: number; title: string; titleColor: string; titleP: number; lines?: { text: string; p: number; color?: string }[]; size?: number; children?: ReactNode }> = ({ w, h, title, titleColor, titleP, lines = [], size = 150, children }) => (
  <div style={{ position: "relative", width: w, height: h }}>
    <div style={abs(w * 0.03, w * 0.05, w, h, { background: "rgba(0,0,0,0.5)", filter: `blur(${w * 0.03}px)` })} />
    <div
      style={abs(0, 0, w, h, {
        background: H.card,
        backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0) ${size * 1.15}px, rgba(214,58,58,0.6) ${size * 1.15}px, rgba(214,58,58,0.6) ${size * 1.15 + 4}px, rgba(0,0,0,0) ${size * 1.15 + 4}px), repeating-linear-gradient(180deg, rgba(0,0,0,0) 0 ${size * 0.62 - 3}px, ${H.cardLine} ${size * 0.62 - 3}px ${size * 0.62}px)`,
        backgroundPosition: `0 0, 0 ${size * 1.15 + 4}px`,
        borderRadius: 6,
      })}
    />
    <div style={abs(0, 0, w, h, { background: "linear-gradient(150deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 35%, rgba(0,0,0,0.06) 100%)", borderRadius: 6 })} />
    <div style={abs(w * 0.4, -24, w * 0.22, 54, { background: H.tape, transform: "rotate(-3deg)", boxShadow: "3px 5px 6px rgba(0,0,0,0.2)" })} />
    <div style={abs(w * 0.07, size * 0.08, w * 0.9, size * 1.1)}>
      <Written text={title} p={titleP} size={size} color={titleColor} />
    </div>
    <div style={abs(w * 0.08, size * 1.3, w * 0.88, h - size * 1.3)}>
      {lines.map((l, i) => (
        <Written key={i} text={l.text} p={l.p} size={size * 0.5} color={l.color ?? H.ink} style={{ height: size * 0.62, display: "flex", alignItems: "flex-end", paddingBottom: size * 0.04 }} />
      ))}
    </div>
    {children}
  </div>
);

export const InvoiceSlip: React.FC<{ stamp?: number; cross?: number }> = ({ stamp = 0, cross = 0 }) => (
  <div style={{ position: "relative", width: 230, height: 290 }}>
    <div style={abs(12, 16, 230, 290, { background: "rgba(0,0,0,0.5)", filter: "blur(8px)" })} />
    <div style={abs(0, 0, 230, 290, { background: "#FBF7EE", borderRadius: 4 })} />
    <div style={abs(22, 22, 186, 60, { fontFamily: FONT.ui, fontWeight: 800, fontSize: 40, color: H.ink, letterSpacing: "-0.01em" })}>Invoice</div>
    {[0, 1, 2, 3, 4].map((i) => (
      <div key={i} style={abs(22, 96 + i * 30, i === 4 ? 90 : 186, 12, { background: "#D3CCBD", borderRadius: 6 })} />
    ))}
    <div style={abs(22, 248, 186, 30, { fontFamily: FONT.ui, fontWeight: 700, fontSize: 24, color: "#8A5A10" })}>willowrig.co</div>
    {stamp > 0 ? (
      <div style={abs(-40, 90, 310, 110, { display: "flex", alignItems: "center", justifyContent: "center" })}>
        <Stamp text="SPAM" color={H.redInk} p={stamp} size={68} rot={-16} />
      </div>
    ) : null}
    {cross > 0 ? (
      <svg width={330} height={390} viewBox="0 0 330 390" style={{ position: "absolute", left: -50, top: -50, overflow: "visible" }}>
        <path d="M 30 30 L 300 360" stroke={H.red} strokeWidth={20} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, cross * 2)} />
        <path d="M 300 30 L 30 360" stroke={H.red} strokeWidth={20} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.max(0, cross * 2 - 1)} />
      </svg>
    ) : null}
  </div>
);

export const GetawayCar: React.FC<{ passenger?: boolean; tick?: number; f: number }> = ({ passenger = false, tick = 0, f }) => (
  <div style={{ position: "relative", width: 560, height: 260 }}>
    <div style={abs(24, 34, 540, 240, { borderRadius: 90, background: "rgba(0,0,0,0.55)", filter: "blur(16px)" })} />
    <svg width={560} height={260} viewBox="0 0 560 260" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id="car-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4F8A6C" />
          <stop offset="0.5" stopColor="#2E5E47" />
          <stop offset="1" stopColor="#1A3A2B" />
        </linearGradient>
      </defs>
      {[
        [110, 10],
        [420, 10],
        [110, 230],
        [420, 230],
      ].map(([x, y], i) => (
        <rect key={i} x={x! - 42} y={y! - 14} width={84} height={28} rx={10} fill="#0E0F12" />
      ))}
      <rect x={20} y={20} width={520} height={220} rx={96} fill="url(#car-body)" stroke="#10241A" strokeWidth={5} />
      <path d="M 60 70 C 40 100 40 160 60 190" stroke="#9FD0B4" strokeWidth={5} fill="none" opacity={0.5} />
      <rect x={30} y={56} width={22} height={36} rx={8} fill="#FFF3C4" />
      <rect x={30} y={168} width={22} height={36} rx={8} fill="#FFF3C4" />
      <rect x={514} y={60} width={16} height={34} rx={6} fill="#C8281E" />
      <rect x={514} y={166} width={16} height={34} rx={6} fill="#C8281E" />
      <path d="M 150 44 L 200 44 C 180 90 180 170 200 216 L 150 216 C 124 170 124 90 150 44 Z" fill="#1A2C36" />
      <path d="M 160 56 L 186 56 C 172 100 172 160 186 204 L 160 204" fill="none" stroke="#9EC4D8" strokeWidth={4} opacity={0.45} />
      <rect x={212} y={46} width={250} height={168} rx={40} fill="#6B4A2E" />
      <rect x={226} y={58} width={96} height={64} rx={20} fill="#8B6440" />
      <rect x={226} y={138} width={96} height={64} rx={20} fill="#8B6440" />
      <rect x={340} y={58} width={110} height={144} rx={26} fill="#8B6440" />
      <circle cx={260} cy={90} r={26} fill="#1A1A1A" stroke="#444" strokeWidth={5} />
      <path d="M 120 30 C 260 18 420 18 500 40" stroke="#FFFFFF" strokeWidth={6} fill="none" opacity={0.25} strokeLinecap="round" />
    </svg>
    {passenger ? (
      <div style={abs(318, 52, 156, 156, { transform: `rotate(${Math.sin(f * 0.05) * 3}deg)` })}>
        <Chip kind="main" d={156} glow={tick} />
      </div>
    ) : null}
  </div>
);

export const Sticky: React.FC<{ lines: string[]; p: number[]; w?: number; rot?: number; color?: string }> = ({ lines, p, w = 330, rot = -5, color = H.ink }) => (
  <div style={{ position: "relative", width: w, height: w, transform: `rotate(${rot}deg)` }}>
    <div style={abs(w * 0.04, w * 0.06, w, w, { background: "rgba(0,0,0,0.45)", filter: `blur(${w * 0.03}px)` })} />
    <div style={abs(0, 0, w, w, { background: `linear-gradient(170deg, #FFE877 0%, ${H.note} 60%, #E9C437 100%)` })} />
    <div style={abs(w * 0.08, w * 0.1, w * 0.86, w * 0.8, { display: "flex", flexDirection: "column", justifyContent: "center" })}>
      {lines.map((l, i) => (
        <Written key={i} text={l} p={p[i] ?? 0} size={w * 0.145} color={color} />
      ))}
    </div>
  </div>
);

export const Tally: React.FC<{ days: string[]; pips: number[][]; title: string; titleP: number }> = ({ days, pips, title, titleP }) => (
  <div style={{ position: "relative", width: 420 }}>
    <Written text={title} p={titleP} size={78} color={H.green} />
    {days.map((d, i) => (
      <div key={d} style={{ display: "flex", alignItems: "center", gap: 20, height: 104 }}>
        <Written text={d} p={Math.min(1, (pips[i]?.[0] ?? 0) * 3)} size={70} color={H.line} weight={700} style={{ width: 150 }} />
        {(pips[i] ?? []).map((p, k) => (
          <div key={k} style={{ width: 54, height: 54, borderRadius: 27, background: H.green, transform: `scale(${snap(p * 20, 0)})`, boxShadow: "3px 5px 0 rgba(0,0,0,0.3)" }} />
        ))}
      </div>
    ))}
  </div>
);

export const ReplyCard: React.FC<{ name: string; initials: string; text: string; stamp: number; w?: number }> = ({ name, initials, text, stamp, w = 860 }) => (
  <div style={{ position: "relative", width: w }}>
    <div style={{ position: "relative", background: "#FBF8F1", borderRadius: 10, padding: "34px 40px 40px", borderTop: `16px solid ${H.greenInk}`, boxShadow: "18px 26px 40px rgba(0,0,0,0.55)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ width: 100, height: 100, borderRadius: 50, background: "#D9733A", color: "#FFFFFF", fontFamily: FONT.ui, fontWeight: 800, fontSize: 42, display: "flex", alignItems: "center", justifyContent: "center" }}>{initials}</div>
        <div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 52, color: H.ink, letterSpacing: "-0.02em" }}>{name}</div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 38, color: H.soft }}>Re: quick question about onboarding</div>
        </div>
      </div>
      <div style={{ fontFamily: FONT.ui, fontWeight: 750, fontSize: 76, color: H.ink, letterSpacing: "-0.035em", lineHeight: 1.08, marginTop: 28 }}>{text}</div>
      <div style={{ position: "absolute", right: 34, bottom: 30 }}>
        <Stamp text="SECURED" color={H.greenInk} p={stamp} size={58} rot={-10} />
      </div>
    </div>
  </div>
);

export const Dossier: React.FC<{ rows: number[]; warm: number; limit: number; w?: number }> = ({ rows, warm, limit, w = 880 }) => {
  const kinds: Kind[] = ["try", "get", "email"];
  return (
    <div style={{ position: "relative", width: w }}>
      <div style={{ position: "relative", background: "#FFFFFF", borderRadius: 14, overflow: "hidden", boxShadow: "18px 26px 40px rgba(0,0,0,0.55)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "30px 40px", background: "#F3F1EC", borderBottom: "3px solid #E4E0D6" }}>
          <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 300 }} />
          <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 36, color: H.greenInk, letterSpacing: "0.06em" }}>THE JOB</div>
        </div>
        {kinds.map((k, i) => {
          const p = rows[i] ?? 0;
          return (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 24, padding: "24px 40px", borderBottom: "2px solid #EEEBE3" }}>
              <div style={{ width: 64, height: 64 }}>
                <Chip kind={k} d={64} />
              </div>
              <div style={{ flex: 1, fontFamily: FONT.ui, fontWeight: 750, fontSize: 48, color: H.ink, letterSpacing: "-0.03em" }}>{DOMAIN[k]}</div>
              <div style={{ background: p > 0.05 ? H.greenInk : "#C9C5BA", color: "#FFFFFF", borderRadius: 16, padding: "8px 20px", fontFamily: FONT.ui, fontWeight: 800, fontSize: 36, transform: `scale(${p > 0.05 ? 0.8 + 0.2 * Math.min(1, snap(p * 20, 0)) : 1})` }}>{p > 0.05 ? "Healthy" : "Setup"}</div>
            </div>
          );
        })}
        <div style={{ display: "flex", padding: "26px 40px 34px", gap: 26 }}>
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", background: "#F2F0EA", borderRadius: 22, padding: "20px 26px" }}>
            <div style={{ fontFamily: FONT.ui, fontWeight: 750, fontSize: 42, color: H.ink }}>Warm-up</div>
            <div style={{ width: 104, height: 58, borderRadius: 29, background: warm > 0.5 ? H.greenInk : "#C9C5BA", position: "relative" }}>
              <div style={{ position: "absolute", top: 6, left: 6 + warm * 46, width: 46, height: 46, borderRadius: 23, background: "#FFFFFF" }} />
            </div>
          </div>
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", background: "#F2F0EA", borderRadius: 22, padding: "20px 26px" }}>
            <div style={{ fontFamily: FONT.ui, fontWeight: 750, fontSize: 42, color: H.ink }}>Daily limit</div>
            <div style={{ width: 56, height: 56, borderRadius: 28, background: limit > 0.05 ? H.greenInk : "#C9C5BA", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width={34} height={34} viewBox="0 0 24 24">
                <path d="M4 12.5 L10 18 L20 6" stroke="#FFFFFF" strokeWidth={3.6} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, limit)} />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PlanCard: React.FC<{ title: number; free: number; url: number; pay: number; under: number; w?: number }> = ({ title, free, url, pay, under, w = 900 }) => {
  const rise = (p: number): CSSProperties => ({ opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - Math.min(1, p)) * 40}px)` });
  return (
    <div style={{ position: "relative", width: w, height: 800 }}>
      <IndexCard w={w} h={800} title="The plan" titleColor={H.redInk} titleP={title} size={110}>
        <div style={abs(64, 170, w - 110, 600)}>
          <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 168, letterSpacing: "-0.05em", color: H.ink, lineHeight: 1, ...rise(free) }}>Start free</div>
          <div style={{ position: "relative", marginTop: 26, display: "inline-block", ...rise(url) }}>
            <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 132, letterSpacing: "-0.05em", color: H.brand, lineHeight: 1 }}>mailinfra.co</div>
            <svg width={w - 130} height={40} viewBox="0 0 770 40" style={{ position: "absolute", left: 0, top: 128, overflow: "visible" }}>
              <path d="M 4 24 C 200 8 480 30 760 12" stroke={H.redInk} strokeWidth={12} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - under} />
            </svg>
          </div>
          <div style={{ marginTop: 62 }}>
            <Written text="You only pay once" p={Math.min(1, pay * 1.8)} size={92} color={H.ink} />
            <Written text="it's working." p={Math.max(0, pay * 1.8 - 0.8)} size={92} color={H.ink} />
          </div>
        </div>
      </IndexCard>
    </div>
  );
};

export const Lamp: React.FC<{ f: number; dx?: number }> = ({ f, dx = 0 }) => {
  const sway = Math.sin(f * 0.045) * 2.2;
  return (
    <div style={{ position: "absolute", left: 120 + dx, top: -150, width: 360, height: 420, transformOrigin: "180px -400px", transform: `rotate(${sway}deg)`, pointerEvents: "none" }}>
      <div style={abs(176, -400, 8, 520, { background: "#151210" })} />
      <div style={abs(-160, 210, 680, 380, { borderRadius: "50%", background: "radial-gradient(ellipse at 50% 20%, rgba(255,222,160,0.4) 0%, rgba(255,200,120,0.12) 40%, rgba(255,200,120,0) 70%)" })} />
      <svg width={360} height={300} viewBox="0 0 360 300" style={{ position: "absolute", left: 0, top: 80, overflow: "visible" }}>
        <defs>
          <linearGradient id="lamp-shade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3E6B50" />
            <stop offset="0.35" stopColor="#24443A" />
            <stop offset="1" stopColor="#0C1A14" />
          </linearGradient>
          <radialGradient id="lamp-bulb" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.4" stopColor="#FFF0C8" />
            <stop offset="1" stopColor="#FFC870" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect x={160} y={0} width={40} height={50} rx={8} fill="#1E1A16" />
        <path d="M 140 44 L 220 44 L 350 170 L 10 170 Z" fill="url(#lamp-shade)" />
        <path d="M 150 50 L 70 160" stroke="#7FB49A" strokeWidth={5} opacity={0.4} strokeLinecap="round" />
        <ellipse cx={180} cy={170} rx={172} ry={26} fill="#0A120E" />
        <ellipse cx={180} cy={172} rx={150} ry={18} fill="#FFE7B0" />
        <ellipse cx={180} cy={172} rx={120} ry={40} fill="url(#lamp-bulb)" />
      </svg>
    </div>
  );
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const HeistCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1196 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(12,10,9,0.94)", border: "3px solid rgba(255,59,48,0.75)", borderRadius: 22, padding: "10px 32px 14px 24px", boxShadow: "10px 16px 30px rgba(0,0,0,0.45)" }}>
        <div style={{ width: 18, height: 18, borderRadius: 9, background: H.red, boxShadow: `0 0 14px ${H.red}`, opacity: 0.6 + 0.4 * Math.abs(Math.sin(f * 0.12)) }} />
        <div style={{ fontFamily: FONT.ui, fontWeight: 680, fontSize: 58, lineHeight: 1.16, letterSpacing: "-0.025em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? "#F6F0E2" : "rgba(246,240,226,0.4)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export const Place: React.FC<{ x: number; y: number; rot?: number; s?: number; children: ReactNode; z?: number }> = ({ x, y, rot = 0, s = 1, children, z }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, zIndex: z }}>
    <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})` }}>{children}</div>
  </div>
);

export const jitter = (seed: string, f: number, amp: number) => (random(`${seed}-${Math.floor(f / 2)}`) - 0.5) * amp;

export const CoffeeMug: React.FC<{ d?: number; f: number }> = ({ d = 320, f }) => (
  <div style={{ position: "relative", width: d * 1.9, height: d * 1.5 }}>
    <div style={abs(d * 0.9, d * 0.55, d * 0.95, d * 0.95, { borderRadius: "50%", border: `${d * 0.035}px solid rgba(70,36,14,0.35)`, filter: "blur(1px)" })} />
    <div style={abs(d * 0.12, d * 0.18, d * 1.05, d * 1.05, { borderRadius: "50%", background: "rgba(0,0,0,0.55)", filter: `blur(${d * 0.05}px)` })} />
    <div style={abs(d * 0.86, d * 0.36, d * 0.42, d * 0.22, { borderRadius: d * 0.11, background: "#D8CFBD", boxShadow: "inset -6px -8px 10px rgba(0,0,0,0.25), 8px 12px 14px rgba(0,0,0,0.45)" })} />
    <div style={abs(0, 0, d, d, { borderRadius: "50%", background: "radial-gradient(circle at 34% 30%, #FFFFFF 0%, #EFE8DA 30%, #C9BFAD 100%)" })} />
    <div style={abs(d * 0.09, d * 0.09, d * 0.82, d * 0.82, { borderRadius: "50%", background: "radial-gradient(circle at 40% 36%, #6A3A1C 0%, #3A1D0C 60%, #1E0E05 100%)", boxShadow: "inset 6px 8px 14px rgba(0,0,0,0.6)" })} />
    <div style={abs(d * 0.24, d * 0.2, d * 0.22, d * 0.1, { borderRadius: "50%", background: "rgba(255,240,220,0.35)", transform: `rotate(-30deg) translateX(${Math.sin(f * 0.05) * 3}px)` })} />
  </div>
);

export const Walkie: React.FC<{ w?: number; f: number }> = ({ w = 210, f }) => {
  const h = w * 2.1;
  return (
    <div style={{ position: "relative", width: w, height: h + w * 0.7 }}>
      <div style={abs(w * 0.1, w * 0.12, w, h + w * 0.6, { borderRadius: w * 0.16, background: "rgba(0,0,0,0.55)", filter: `blur(${w * 0.06}px)` })} />
      <div style={abs(w * 0.62, 0, w * 0.16, w * 0.72, { borderRadius: w * 0.08, background: "linear-gradient(90deg, #3A3E46, #15171B)" })} />
      <div style={abs(0, w * 0.62, w, h, { borderRadius: w * 0.16, background: "linear-gradient(135deg, #3B4049 0%, #22252B 45%, #121418 100%)", boxShadow: "inset 2px 3px 0 rgba(255,255,255,0.12)" })} />
      <div style={abs(w * 0.16, w * 0.62 + w * 0.18, w * 0.68, w * 0.36, { borderRadius: w * 0.05, background: "#1A2A1C", boxShadow: "inset 0 0 12px rgba(0,0,0,0.7)" })}>
        <div style={abs(w * 0.06, w * 0.1, w * 0.4, w * 0.06, { borderRadius: 4, background: "#5BE07A", opacity: 0.5 + 0.4 * Math.abs(Math.sin(f * 0.09)) })} />
        <div style={abs(w * 0.06, w * 0.2, w * 0.24, w * 0.06, { borderRadius: 4, background: "#5BE07A", opacity: 0.45 })} />
      </div>
      {Array.from({ length: 7 }, (_, i) => (
        <div key={i} style={abs(w * 0.18, w * 0.62 + w * 0.7 + i * w * 0.13, w * 0.64, w * 0.055, { borderRadius: w * 0.03, background: "#0B0C0F", boxShadow: "0 1px 0 rgba(255,255,255,0.1)" })} />
      ))}
      <div style={abs(w * 0.22, w * 0.62 + h - w * 0.36, w * 0.56, w * 0.2, { borderRadius: w * 0.1, background: "#C8281E", boxShadow: "inset -3px -4px 6px rgba(0,0,0,0.35)" })} />
      <div style={abs(w * 0.12, w * 0.5, w * 0.22, w * 0.22, { borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #6A707A, #1B1D22)" })} />
    </div>
  );
};

export const PickRoll: React.FC<{ w?: number }> = ({ w = 420 }) => {
  const h = w * 0.56;
  return (
    <div style={{ position: "relative", width: w * 1.1, height: h * 1.2 }}>
      <div style={abs(w * 0.04, w * 0.06, w, h, { borderRadius: w * 0.04, background: "rgba(0,0,0,0.55)", filter: `blur(${w * 0.03}px)` })} />
      <div style={abs(0, 0, w, h, { borderRadius: w * 0.04, background: "linear-gradient(160deg, #8A5530 0%, #6B3E20 55%, #4A2A14 100%)" })} />
      <div style={abs(w * 0.03, w * 0.03, w * 0.94, h - w * 0.06, { borderRadius: w * 0.03, border: `${w * 0.008}px dashed rgba(240,210,170,0.55)` })} />
      <div style={abs(w * 0.06, h * 0.56, w * 0.88, h * 0.34, { borderRadius: w * 0.02, background: "#5A341A", boxShadow: "inset 0 4px 6px rgba(0,0,0,0.4)" })} />
      <svg width={w} height={h} viewBox="0 0 100 56" style={{ position: "absolute", left: 0, top: 0 }}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = 14 + i * 14;
          const tips = [`M ${x} 10 L ${x} 6 L ${x + 3} 4`, `M ${x} 10 L ${x} 5 Q ${x + 3} 5 ${x + 3} 3`, `M ${x} 10 L ${x} 4 L ${x + 2} 6 L ${x + 4} 4`];
          return (
            <g key={i}>
              <path d={`M ${x} 40 L ${x} 10`} stroke="#D9DDE3" strokeWidth={1.4} />
              <path d={tips[i % 3]!} stroke="#D9DDE3" strokeWidth={1.4} fill="none" strokeLinejoin="round" />
              <rect x={x - 2.4} y={32} width={4.8} height={16} rx={1.6} fill={["#1C1E22", "#7A2F73", "#1C1E22", "#0F7C78", "#1C1E22", "#C97E12"][i]} />
            </g>
          );
        })}
      </svg>
    </div>
  );
};
