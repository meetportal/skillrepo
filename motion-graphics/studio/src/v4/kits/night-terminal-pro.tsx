import { loadFont } from "@remotion/fonts";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, random, staticFile } from "remotion";
import { EASE, FONT, settle, tween } from "./premium";

const monoHandle = delayRender("night mono");
Promise.all(
  [
    ["Medium", "500"],
    ["Bold", "700"],
    ["ExtraBold", "800"],
  ].map(([file, weight]) => loadFont({ family: "NightMono", url: staticFile(`fonts/10-JetBrainsMono-${file}.ttf`), weight: weight as string })),
).then(() => continueRender(monoHandle));

export const MONO = "NightMono";
export const ADV = 0.6;

export const NT = {
  ink: "#EEF2F8",
  dim: "rgba(214,224,240,0.52)",
  faint: "rgba(214,224,240,0.28)",
  green: "#3EDC8E",
  greenInk: "#03170C",
  red: "#FF4B47",
  redInk: "#1D0404",
  amber: "#FFB648",
  amberInk: "#211300",
  blue: "#78B6FF",
  prompt: "#FFB648",
  win: "#0A0E15",
  winTop: "#121823",
  edge: "rgba(255,255,255,0.10)",
  display: "#04060A",
  wood: "#2A211B",
  lamp: "255,196,120",
  glow: "120,165,255",
};

export const DOMAIN = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

export const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

export const mix = (a: string, b: string, t: number) => {
  const pa = a.split(",").map(Number);
  const pb = b.split(",").map(Number);
  const k = Math.max(0, Math.min(1, t));
  return pa.map((v, i) => Math.round(v + ((pb[i] ?? v) - v) * k)).join(",");
};

export const shakeAt = (f: number, t: number, amp: number, len = 14) => {
  if (f < t || f > t + len) return { x: 0, y: 0 };
  const k = Math.exp(-(f - t) / (len / 3));
  return { x: Math.sin((f - t) * 2.3) * amp * k, y: Math.cos((f - t) * 3.3) * amp * 0.6 * k };
};

export const LID = { x: -580, y: -40, w: 2240, h: 1510 };
export const GLASS = { x: -530, y: 20, w: 2140, h: 1380 };
export const WIN = { x: 40, y: 150, w: 1000, h: 1190, bar: 86 };
export const TEXT = { x: 84, right: 996 };
export const HINGE = 1470;
export const PERSP = { p: 9000, ox: 540, oy: 600, deck: 66 };
export const DECK = { u0: -580, u1: 1660, depth: 1580 };
export const LID_SHUT = PERSP.deck - 180 + 0.6;

const rad = (d: number) => (d * Math.PI) / 180;

export const projDesk = (u: number, d: number, lift = 0) => {
  const a = rad(PERSP.deck);
  const y = HINGE + d * Math.cos(a) - lift * Math.sin(a);
  const z = d * Math.sin(a) + lift * Math.cos(a);
  const m = PERSP.p / (PERSP.p - z);
  return { x: PERSP.ox + (u - PERSP.ox) * m, y: PERSP.oy + (y - PERSP.oy) * m };
};

const quad = (u0: number, d0: number, u1: number, d1: number, lift = 0) =>
  [projDesk(u0, d0, lift), projDesk(u1, d0, lift), projDesk(u1, d1, lift), projDesk(u0, d1, lift)].map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

export type Cam = { s: number; x: number; y: number };

export const worldStyle = (c: Cam, shake = { x: 0, y: 0 }): CSSProperties => ({
  position: "absolute",
  left: 0,
  top: 0,
  width: 1080,
  height: 1920,
  transformOrigin: "0 0",
  transform: `translate(${540 + shake.x}px, ${960 + shake.y}px) scale(${c.s}) translate(${-c.x}px, ${-c.y}px)`,
});

type Building = { x: number; w: number; h: number; tone: number; lights: { x: number; y: number; w: number; h: number; warm: boolean; seed: number }[]; antenna: boolean };

const SKY_TOP = 60;
const HORIZON = 900;

const buildCity = (seed: string, count: number, minH: number, maxH: number, cell: number, density: number, tone: number): Building[] => {
  const out: Building[] = [];
  let x = -340;
  for (let i = 0; i < count && x < 1420; i++) {
    const w = 90 + random(`${seed}w${i}`) * 170;
    const h = minH + random(`${seed}h${i}`) * (maxH - minH);
    const lights: Building["lights"] = [];
    const cols = Math.floor((w - 16) / cell);
    const rows = Math.floor((h - 20) / (cell * 1.3));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const s = random(`${seed}l${i}-${r}-${c}`);
        if (s < density) lights.push({ x: x + 10 + c * cell, y: HORIZON - h + 14 + r * cell * 1.3, w: cell * 0.58, h: cell * 0.72, warm: random(`${seed}t${i}-${r}-${c}`) > 0.35, seed: s });
      }
    }
    out.push({ x, w, h, tone, lights, antenna: random(`${seed}a${i}`) > 0.72 });
    x += w + 6 + random(`${seed}g${i}`) * 30;
  }
  return out;
};

const FAR = buildCity("far", 30, 160, 360, 14, 0.2, 0);
const NEAR = buildCity("near", 18, 260, 620, 22, 0.26, 1);

export const CityWindow: React.FC<{ f: number; dawn: number }> = ({ f, dawn }) => {
  const sky0 = mix("6,10,22", "142,176,214", dawn);
  const sky1 = mix("22,26,52", "247,201,160", dawn);
  const far = mix("16,22,40", "112,132,160", dawn);
  const near = mix("8,11,20", "72,86,110", dawn);
  const lit = 1 - dawn * 0.82;
  return (
    <svg width={1760} height={1100} viewBox="-340 0 1760 1100" style={{ position: "absolute", left: -340, top: 0 }}>
      <defs>
        <linearGradient id="ntsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={`rgb(${sky0})`} />
          <stop offset="0.82" stopColor={`rgb(${sky1})`} />
        </linearGradient>
        <radialGradient id="ntsun" cx="0.25" cy="0.95" r="0.6">
          <stop offset="0" stopColor={`rgba(255,226,180,${0.7 * dawn})`} />
          <stop offset="1" stopColor="rgba(255,226,180,0)" />
        </radialGradient>
      </defs>
      <rect x={-340} y={0} width={1760} height={1100} fill="url(#ntsky)" />
      <rect x={-340} y={0} width={1760} height={1100} fill="url(#ntsun)" />
      {FAR.map((b, i) => (
        <g key={`f${i}`}>
          <rect x={b.x} y={HORIZON - b.h * 0.8} width={b.w} height={b.h} fill={`rgb(${far})`} />
          {b.lights.map((l, k) => (
            <rect key={k} x={l.x} y={l.y + b.h * 0.2} width={l.w} height={l.h} fill={l.warm ? "#FFCF86" : "#BFD6FF"} opacity={(0.35 + l.seed * 1.2) * lit} />
          ))}
        </g>
      ))}
      {NEAR.map((b, i) => (
        <g key={`n${i}`}>
          <rect x={b.x} y={HORIZON - b.h} width={b.w} height={b.h + 200} fill={`rgb(${near})`} />
          <rect x={b.x} y={HORIZON - b.h} width={b.w * 0.18} height={b.h + 200} fill={`rgba(255,255,255,${0.025 + dawn * 0.08})`} />
          {b.lights.map((l, k) => {
            const blink = l.seed < 0.01 ? (Math.floor((f + k * 7) / 40) % 2 === 0 ? 1 : 0.2) : 1;
            return <rect key={k} x={l.x} y={l.y} width={l.w} height={l.h} fill={l.warm ? "#FFC976" : "#CFE0FF"} opacity={(0.45 + l.seed * 2.2) * lit * blink} />;
          })}
          {b.antenna ? (
            <>
              <rect x={b.x + b.w / 2 - 2} y={HORIZON - b.h - 60} width={4} height={60} fill={`rgb(${near})`} />
              <circle cx={b.x + b.w / 2} cy={HORIZON - b.h - 62} r={6} fill="#FF4040" opacity={(Math.floor((f + i * 11) / 24) % 2 === 0 ? 0.95 : 0.25) * lit} />
            </>
          ) : null}
        </g>
      ))}
      <rect x={-340} y={HORIZON} width={1760} height={200} fill={`rgb(${near})`} />
      {Array.from({ length: 26 }, (_, i) => (
        <circle key={i} cx={-300 + random(`bk${i}`) * 1700} cy={HORIZON + 30 + random(`bky${i}`) * 120} r={6 + random(`bkr${i}`) * 10} fill={random(`bkc${i}`) > 0.5 ? "#FFB45C" : "#FF6A4A"} opacity={0.5 * lit} />
      ))}
    </svg>
  );
};

export const OfficeBack: React.FC<{ f: number; dawn: number }> = ({ f, dawn }) => {
  const wall = mix("9,11,16", "92,96,104", dawn);
  const frame = mix("20,23,30", "150,150,152", dawn);
  const silhouette = mix("5,6,9", "46,46,50", dawn);
  return (
    <div style={abs(-400, -500, 1880, 1700, { background: `rgb(${wall})`, overflow: "hidden" })}>
      <div style={abs(400, 500 + SKY_TOP - 60, 1080, 1100, { overflow: "hidden" })}>
        <div style={abs(0, 0, 1080, 1100)}>
          <CityWindow f={f} dawn={dawn} />
        </div>
        <div style={abs(0, 0, 1080, 1100, { background: `linear-gradient(115deg, rgba(255,255,255,${0.05 + dawn * 0.05}) 0%, rgba(255,255,255,0) 32%, rgba(255,255,255,0) 60%, rgba(255,255,255,${0.04 + dawn * 0.04}) 72%, rgba(255,255,255,0) 80%)` })} />
      </div>
      {[-60, 330, 750, 1140].map((x, i) => (
        <div key={i} style={abs(400 + x - 22, 440, 44, 1300, { background: `rgb(${frame})`, boxShadow: "8px 0 18px rgba(0,0,0,0.45)" })} />
      ))}
      <div style={abs(0, 440, 1880, 40, { background: `rgb(${frame})` })} />
      <div style={abs(0, 1100, 1880, 30, { background: `rgb(${frame})` })} />
      <svg width={1880} height={500} viewBox="0 0 1880 500" style={{ position: "absolute", left: 0, top: 1240 }}>
        {[
          [260, 0],
          [760, 1],
          [1300, 0],
        ].map(([x, k], i) => (
          <g key={i} fill={`rgb(${silhouette})`}>
            <rect x={x! - 220} y={150} width={440} height={22} />
            <rect x={x! - 200} y={172} width={18} height={140} />
            <rect x={x! + 182} y={172} width={18} height={140} />
            <rect x={x! - 120 + k! * 40} y={40} width={200} height={112} rx={6} />
            <rect x={x! - 30 + k! * 40} y={150} width={20} height={10} />
            <path d={`M${x! + 150} 110 q 70 -10 80 60 l -10 90 h -60 z`} />
            <rect x={x! + 170} y={250} width={12} height={70} />
          </g>
        ))}
      </svg>
      <div style={abs(0, 0, 1880, 1700, { background: "radial-gradient(ellipse 60% 40% at 30% 10%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.35) 100%)" })} />
    </div>
  );
};

export const DeskTop: React.FC<{ dawn: number; lamp: number; screen: number }> = ({ dawn, lamp, screen }) => {
  const top = mix("30,24,20", "124,98,74", dawn);
  const deep = mix("12,10,9", "86,66,50", dawn);
  return (
    <div style={abs(-3200, 1180, 7600, 4400, { background: `linear-gradient(180deg, rgb(${top}) 0%, rgb(${deep}) 60%)` })}>
      <div style={abs(0, 0, 7600, 16, { background: `rgba(255,255,255,${0.05 + dawn * 0.12})` })} />
      <div style={abs(0, 0, 7600, 4400, { background: `repeating-linear-gradient(90deg, rgba(0,0,0,0.05) 0px, rgba(0,0,0,0) 9px, rgba(255,255,255,0.018) 21px, rgba(0,0,0,0) 34px)` })} />
      <div style={abs(1450, 700, 3000, 1900, { background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(${NT.lamp},${0.55 * lamp}) 0%, rgba(${NT.lamp},${0.16 * lamp}) 45%, rgba(${NT.lamp},0) 72%)` })} />
      <div style={abs(2340, 120, 2800, 1200, { background: `radial-gradient(ellipse 50% 50% at 50% 30%, rgba(${NT.glow},${0.2 * screen}) 0%, rgba(${NT.glow},0) 70%)` })} />
      <div style={abs(0, 0, 7600, 4400, { background: `linear-gradient(115deg, rgba(255,236,206,${0.22 * dawn}) 0%, rgba(255,236,206,0) 45%)` })} />
    </div>
  );
};

export const DeskLamp: React.FC<{ on: number; dawn: number; x?: number; y?: number }> = ({ on, dawn, x = -1060, y = -760 }) => {
  const metal = mix("26,28,34", "90,94,104", dawn);
  return (
    <div style={abs(x, y, 900, 2900, { pointerEvents: "none" })}>
      <svg width={900} height={2900} viewBox="0 0 900 2900" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <radialGradient id="ntbulb" cx="0.5" cy="0.2" r="0.8">
            <stop offset="0" stopColor={`rgba(255,240,214,${on})`} />
            <stop offset="1" stopColor={`rgba(255,200,130,${on * 0.2})`} />
          </radialGradient>
          <linearGradient id="ntcone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={`rgba(${NT.lamp},${0.24 * on})`} />
            <stop offset="1" stopColor={`rgba(${NT.lamp},0)`} />
          </linearGradient>
        </defs>
        <path d="M600 420 L800 2560 L-120 2560 L360 440 Z" fill="url(#ntcone)" />
        <ellipse cx={300} cy={2700} rx={250} ry={58} fill="rgba(0,0,0,0.5)" />
        <ellipse cx={300} cy={2660} rx={230} ry={56} fill={`rgb(${metal})`} />
        <ellipse cx={300} cy={2648} rx={230} ry={50} fill={`rgb(${mix(metal, "120,124,134", 0.35)})`} />
        <path d="M300 2640 L120 1500 L470 420" fill="none" stroke={`rgb(${metal})`} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M300 2640 L120 1500 L470 420" fill="none" stroke="rgba(255,220,170,0.22)" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" transform="translate(-9 -4)" />
        <circle cx={120} cy={1500} r={36} fill={`rgb(${metal})`} />
        <circle cx={470} cy={420} r={34} fill={`rgb(${metal})`} />
        <g transform="rotate(22 470 420)">
          <path d="M380 300 L640 300 L760 520 L260 520 Z" fill={`rgb(${metal})`} />
          <path d="M380 300 L640 300 L660 340 L362 340 Z" fill="rgba(255,255,255,0.08)" />
          <ellipse cx={510} cy={520} rx={250} ry={40} fill="url(#ntbulb)" />
        </g>
      </svg>
    </div>
  );
};

const KEY_ROWS: { keys: string[]; widths?: number[]; d0: number; d1: number }[] = [
  { keys: Array.from({ length: 14 }, (_, i) => `fn${i}`), d0: 150, d1: 215 },
  { keys: ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "back"], widths: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.6], d0: 230, d1: 330 },
  { keys: ["tab", "q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]", "\\"], widths: [1.6, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], d0: 345, d1: 445 },
  { keys: ["caps", "a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'", "enter"], widths: [1.9, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.7], d0: 460, d1: 560 },
  { keys: ["shift", "z", "x", "c", "v", "b", "n", "m", ",", ".", "/", "rshift"], widths: [2.4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.2], d0: 575, d1: 675 },
  { keys: ["ctl", "opt", "cmd", " ", "rcmd", "ropt", "arrows"], widths: [1, 1, 1.3, 5.9, 1.3, 1, 2.1], d0: 690, d1: 790 },
];

const KEY_U0 = -330;
const KEY_U1 = 1410;

const LEGEND = /^[a-z]$|^[;',./\\[\]]$/;

const Legend: React.FC<{ k: string; u: number; d: number; lift: number; lit: number; back: number; dawn: number }> = ({ k, u, d, lift, lit, back, dawn }) => {
  const c = projDesk(u, d, lift);
  const l = projDesk(u - 40, d, lift);
  const r = projDesk(u + 40, d, lift);
  const t = projDesk(u, d - 40, lift);
  const b = projDesk(u, d + 40, lift);
  const sx = (r.x - l.x) / 80;
  const sy = (b.y - t.y) / 80;
  const base = 0.16 + 0.5 * back + 0.3 * dawn;
  return (
    <text x={0} y={0} transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`} textAnchor="middle" dominantBaseline="central" fontFamily={MONO} fontWeight={700} fontSize={44} fill={lit > 0 ? `rgba(240,248,255,${Math.min(1, base + lit)})` : `rgba(${dawn > 0.5 ? "20,22,26" : "200,220,255"},${dawn > 0.5 ? 0.7 : base})`}>
      {k === "\\" ? "\\" : k}
    </text>
  );
};

export const keyFor = (ch: string) => {
  const c = ch.toLowerCase();
  if (c === "\n") return "enter";
  if (c === "?") return "/";
  if (c === ":") return ";";
  return c;
};

export const Laptop: React.FC<{ lid: number; screen: number; dawn: number; lamp: number; keyLit?: (k: string) => number; children?: ReactNode }> = ({ lid, screen, dawn, lamp, keyLit, children }) => {
  const shell = mix("30,32,37", "138,142,150", dawn * 0.8);
  const shellLo = mix("16,17,20", "96,100,108", dawn * 0.8);
  const well = mix("10,11,13", "40,42,46", dawn);
  const cap = mix("18,19,23", "36,38,42", dawn);
  const back = (1 - dawn) * screen;
  const rows = KEY_ROWS.flatMap((row, ri) => {
    const ws = row.widths ?? row.keys.map(() => 1);
    const total = ws.reduce((a, b) => a + b, 0);
    const gap = 12;
    const unit = (KEY_U1 - KEY_U0 - gap * (row.keys.length - 1)) / total;
    let u = KEY_U0;
    return row.keys.map((k, ki) => {
      const w = ws[ki]! * unit;
      const out = { k, u0: u, u1: u + w, d0: row.d0, d1: row.d1, ri };
      u += w + gap;
      return out;
    });
  });
  const front = projDesk(DECK.u0, DECK.depth);
  const frontR = projDesk(DECK.u1, DECK.depth);
  const lidStyle: CSSProperties = { ...abs(LID.x, LID.y, LID.w, LID.h), transformOrigin: "50% 100%", transform: `rotateX(${lid}deg)`, transformStyle: "preserve-3d" };
  return (
    <>
      <div style={abs(front.x - 120, front.y - 140, frontR.x - front.x + 240, 260, { background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.6), rgba(0,0,0,0) 70%)" })} />
      <svg width={6000} height={3000} viewBox="-2400 1300 6000 3000" style={{ position: "absolute", left: -2400, top: 1300, overflow: "visible" }}>
        <defs>
          <linearGradient id="ntdeck" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={`rgb(${shellLo})`} />
            <stop offset="0.5" stopColor={`rgb(${shell})`} />
            <stop offset="1" stopColor={`rgb(${mix(shell, "120,124,134", 0.3)})`} />
          </linearGradient>
          <linearGradient id="ntlamp" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={`rgba(${NT.lamp},${0.34 * lamp})`} />
            <stop offset="0.5" stopColor={`rgba(${NT.lamp},0)`} />
          </linearGradient>
        </defs>
        <polygon points={`${front.x},${front.y} ${frontR.x},${frontR.y} ${frontR.x - 10},${frontR.y + 40} ${front.x + 10},${front.y + 40}`} fill={`rgb(${shellLo})`} />
        <polygon points={quad(DECK.u0, 0, DECK.u1, DECK.depth)} fill="url(#ntdeck)" />
        <polygon points={quad(DECK.u0, 0, DECK.u1, DECK.depth)} fill="url(#ntlamp)" />
        <polygon points={quad(DECK.u0, 0, DECK.u1, DECK.depth)} fill={`rgba(${NT.glow},${0.1 * back})`} />
        <polygon points={quad(KEY_U0 - 24, 132, KEY_U1 + 24, 808)} fill={`rgb(${well})`} />
        {rows.map((r, i) => {
          const lit = keyLit ? keyLit(r.k) : 0;
          const press = lit * 6;
          return (
            <g key={i}>
              <polygon points={quad(r.u0 - 3, r.d0 - 3, r.u1 + 3, r.d1 + 3)} fill={`rgba(190,215,255,${0.16 * back + lit * 0.7})`} />
              <polygon points={quad(r.u0, r.d0, r.u1, r.d1, 6 - press)} fill={`rgb(${mix(cap, "70,84,110", lit * 0.6)})`} />
              <polygon points={quad(r.u0 + 4, r.d0 + 2, r.u1 - 4, r.d0 + 10, 6 - press)} fill={`rgba(255,255,255,${0.05 + dawn * 0.05})`} />
              {LEGEND.test(r.k) ? <Legend k={r.k} u={(r.u0 + r.u1) / 2} d={(r.d0 + r.d1) / 2} lift={6 - press} lit={lit} back={back} dawn={dawn} /> : null}
            </g>
          );
        })}
        <polygon points={quad(240, 880, 840, 1420)} fill={`rgba(0,0,0,${0.16})`} stroke={`rgba(255,255,255,${0.06 + dawn * 0.06})`} strokeWidth={3} />
        <polygon points={quad(DECK.u0, 0, DECK.u1, 26)} fill="rgba(0,0,0,0.5)" />
      </svg>
      <div style={{ ...abs(0, 0, 1080, 1920), perspective: `${PERSP.p}px`, perspectiveOrigin: `${PERSP.ox}px ${PERSP.oy}px`, transformStyle: "preserve-3d" }}>
        <div style={lidStyle}>
          <div style={abs(0, 0, LID.w, LID.h, { borderRadius: "40px 40px 14px 14px", background: "#0C0D10", boxShadow: "inset 0 0 0 3px #2A2C31, inset 0 4px 0 6px #16171B", backfaceVisibility: "hidden", overflow: "hidden" })}>
            <div style={abs(GLASS.x - LID.x, GLASS.y - LID.y, GLASS.w, GLASS.h, { background: NT.display, overflow: "hidden", borderRadius: 10 })}>
              <div style={abs(0, 0, GLASS.w, GLASS.h, { opacity: screen, background: "radial-gradient(ellipse 70% 60% at 30% 20%, #1A2340 0%, #0B1020 45%, #06080F 100%)" })}>
                <div style={abs(0, GLASS.h * 0.55, GLASS.w, GLASS.h * 0.45, { background: "radial-gradient(ellipse 60% 80% at 75% 100%, rgba(84,60,140,0.35), rgba(84,60,140,0) 70%)" })} />
              </div>
              <div style={abs(LID.x - GLASS.x, LID.y - GLASS.y, LID.w, LID.h, { opacity: screen })}>
                <div style={abs(-LID.x, -LID.y, 0, 0)}>{children}</div>
              </div>
              <div style={abs(0, 0, GLASS.w, GLASS.h, { background: `linear-gradient(118deg, rgba(255,255,255,0) 30%, rgba(255,255,255,${0.035 + dawn * 0.05}) 31%, rgba(255,255,255,0) 52%)` })} />
              <div style={abs(-200, -260, 900, 700, { background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(${NT.lamp},${0.1 * lamp}) 0%, rgba(${NT.lamp},0) 70%)` })} />
            </div>
            <div style={abs(LID.w / 2 - 9, 18, 18, 18, { borderRadius: 9, background: "#1D2026" })} />
          </div>
          <div style={abs(0, 0, LID.w, LID.h, { borderRadius: "40px 40px 14px 14px", background: `linear-gradient(160deg, rgb(${mix(shell, "220,224,230", 0.3)}), rgb(${shellLo}))`, transform: "rotateY(180deg)", backfaceVisibility: "hidden" })} />
        </div>
      </div>
    </>
  );
};

const deskPoly = (u: number, d: number, hw: number, hd: number, angle: number, inset = 0, lift = 0) => {
  const a = rad(angle);
  const pt = (du: number, dd: number) => projDesk(u + du * Math.cos(a) - dd * Math.sin(a), d + du * Math.sin(a) + dd * Math.cos(a), lift);
  return [pt(-hw + inset, -hd + inset), pt(hw - inset, -hd + inset), pt(hw - inset, hd - inset), pt(-hw + inset, hd - inset)].map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
};

const DeskSvg: React.FC<{ children?: ReactNode }> = ({ children }) => (
  <svg width={8000} height={5000} viewBox="-3400 1200 8000 5000" style={{ position: "absolute", left: -3400, top: 1200, overflow: "visible" }}>
    {children}
  </svg>
);

export const PhoneFlat: React.FC<{ u: number; d: number; angle?: number; dawn: number; glow?: number }> = ({ u, d, angle = -14, dawn, glow = 0 }) => (
  <DeskSvg>
    <polygon points={deskPoly(u + 40, d + 60, 250, 480, angle)} fill="rgba(0,0,0,0.5)" stroke="rgba(0,0,0,0.5)" strokeWidth={40} strokeLinejoin="round" />
    <polygon points={deskPoly(u, d, 230, 460, angle, 0, 14)} fill={`rgb(${mix("20,21,25", "52,54,60", dawn)})`} stroke={`rgb(${mix("20,21,25", "52,54,60", dawn)})`} strokeWidth={44} strokeLinejoin="round" />
    <polygon points={deskPoly(u, d, 230, 460, angle, 4, 14)} fill="none" stroke={`rgba(255,255,255,${0.12 + dawn * 0.1})`} strokeWidth={6} strokeLinejoin="round" />
    <polygon points={deskPoly(u, d, 200, 430, angle, 0, 16)} fill="#040507" stroke="#040507" strokeWidth={30} strokeLinejoin="round" />
    <polygon points={deskPoly(u, d, 200, 430, angle, 0, 16)} fill={`rgba(150,185,255,${glow * 0.8})`} />
    <polygon points={deskPoly(u - 60, d - 120, 120, 260, angle, 0, 17)} fill={`rgba(255,255,255,${0.04 + dawn * 0.06})`} />
  </DeskSvg>
);

export const Notebook: React.FC<{ u: number; d: number; angle?: number; dawn: number; lamp: number }> = ({ u, d, angle = 9, dawn, lamp }) => {
  const paper = mix(mix("70,64,56", "232,224,206", dawn), "255,226,180", lamp * 0.55);
  return (
    <DeskSvg>
      <polygon points={deskPoly(u + 40, d + 50, 330, 440, angle)} fill="rgba(0,0,0,0.45)" />
      <polygon points={deskPoly(u, d, 330, 440, angle, 0, 10)} fill={`rgb(${mix("40,28,22", "120,46,38", 0.6)})`} />
      <polygon points={deskPoly(u, d, 310, 425, angle, 0, 18)} fill={`rgb(${paper})`} />
      {Array.from({ length: 11 }, (_, i) => (
        <polygon key={i} points={deskPoly(u + 20, d - 330 + i * 64, 250, 2.5, angle, 0, 19)} fill="rgba(60,80,140,0.28)" />
      ))}
      <polygon points={deskPoly(u - 300, d, 6, 425, angle, 0, 19)} fill="rgba(0,0,0,0.25)" />
      <polygon points={deskPoly(u + 250, d + 30, 18, 330, angle - 18, 0, 34)} fill={`rgb(${mix("12,12,14", "40,40,44", dawn)})`} stroke={`rgb(${mix("12,12,14", "40,40,44", dawn)})`} strokeWidth={14} strokeLinejoin="round" />
      <polygon points={deskPoly(u + 250, d - 270, 18, 30, angle - 18, 0, 35)} fill="#C9A45C" />
    </DeskSvg>
  );
};

export const Mug: React.FC<{ u: number; d: number; dawn: number; lamp: number; steam?: number; f?: number }> = ({ u, d, dawn, lamp, steam = 0, f = 0 }) => {
  const base = projDesk(u, d);
  const m = projDesk(u + 1, d).x - base.x;
  const r = 150 * m;
  const h = 300 * m;
  const ry = r * 0.42;
  const body = mix(mix("40,40,44", "226,220,208", dawn), "255,214,160", lamp * 0.15);
  return (
    <svg width={r * 4} height={h + r * 3} viewBox={`${-r * 2} ${-h - r * 1.6} ${r * 4} ${h + r * 3}`} style={{ position: "absolute", left: base.x - r * 2, top: base.y - h - r * 1.6, overflow: "visible" }}>
      <ellipse cx={r * 0.4} cy={ry * 0.4} rx={r * 1.25} ry={ry * 1.1} fill="rgba(0,0,0,0.45)" />
      <path d={`M${r * 0.9} ${-h * 0.75} q ${r * 0.75} ${h * 0.05} ${r * 0.6} ${h * 0.35} q ${-r * 0.05} ${h * 0.25} ${-r * 0.6} ${h * 0.25}`} fill="none" stroke={`rgb(${body})`} strokeWidth={r * 0.2} />
      <path d={`M${-r} ${-h} L${-r} 0 A ${r} ${ry} 0 0 0 ${r} 0 L${r} ${-h} Z`} fill={`rgb(${body})`} />
      <path d={`M${-r} ${-h} L${-r} 0 A ${r} ${ry} 0 0 0 ${-r * 0.2} ${ry * 0.98} L${-r * 0.2} ${-h + ry} Z`} fill={`rgba(255,240,220,${0.1 + lamp * 0.12})`} />
      <path d={`M${r * 0.4} ${-h + ry * 0.9} L${r * 0.4} ${ry * 0.9} A ${r} ${ry} 0 0 0 ${r} 0 L${r} ${-h} Z`} fill="rgba(0,0,0,0.25)" />
      <ellipse cx={0} cy={-h} rx={r} ry={ry} fill={`rgb(${mix(body, "255,255,255", 0.15)})`} />
      <ellipse cx={0} cy={-h + ry * 0.12} rx={r * 0.86} ry={ry * 0.8} fill={`rgb(${mix("40,22,12", "92,54,30", dawn)})`} />
      {steam > 0
        ? [0, 1].map((i) => <path key={i} d={`M${-r * 0.2 + i * r * 0.4} ${-h - ry} q ${r * 0.3} ${-r * 0.4} 0 ${-r * 0.8} q ${-r * 0.3} ${-r * 0.4} 0 ${-r * 0.8}`} fill="none" stroke={`rgba(255,255,255,${0.12 * steam})`} strokeWidth={r * 0.08} strokeLinecap="round" transform={`translate(${Math.sin(f / 20 + i) * r * 0.1} 0)`} />)
        : null}
    </svg>
  );
};

export const TermWindow: React.FC<{ title: string; children?: ReactNode; tint?: string }> = ({ title, children, tint }) => (
  <div style={abs(WIN.x, WIN.y, WIN.w, WIN.h, { borderRadius: 26, background: NT.win, boxShadow: `0 0 0 2px ${NT.edge}, 0 30px 80px rgba(0,0,0,0.7)`, overflow: "hidden" })}>
    <div style={abs(0, 0, WIN.w, WIN.bar, { background: NT.winTop, borderBottom: `2px solid ${NT.edge}` })}>
      <div style={abs(26, 14, 330, WIN.bar - 14, { borderRadius: "16px 16px 0 0", background: NT.win, display: "flex", alignItems: "center", gap: 16, paddingLeft: 26, boxSizing: "border-box" })}>
        <div style={{ width: 16, height: 16, borderRadius: 8, background: tint ?? NT.blue }} />
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, color: NT.ink, letterSpacing: "-0.01em" }}>{title}</div>
      </div>
    </div>
    <div style={abs(-WIN.x, -WIN.y, 1080, 4000, { clipPath: `inset(${WIN.y + WIN.bar}px 0 0 0)` })}>{children}</div>
  </div>
);

export const BlockCursor: React.FC<{ f: number; size: number; solid?: boolean; color?: string }> = ({ f, size, solid = false, color = NT.ink }) => (
  <span style={{ display: "inline-block", width: size * ADV, height: size * 1.12, background: color, verticalAlign: "top", marginTop: size * 0.06, opacity: solid || Math.floor(f / 16) % 2 === 0 ? 1 : 0 }} />
);

export const PromptMark: React.FC<{ size: number; color?: string }> = ({ size, color = NT.prompt }) => (
  <svg width={size * ADV * 2} height={size * 1.2} viewBox="0 0 24 24" style={{ display: "inline-block", verticalAlign: "top", flex: "none" }}>
    <path d="M5 6 L12 12 L5 18" fill="none" stroke={color} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Tick: React.FC<{ size: number; color?: string; p?: number }> = ({ size, color = NT.green, p = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "inline-block", verticalAlign: "middle", flex: "none" }}>
    <path d="M4 12.5 L9.5 18 L20 6.5" fill="none" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={30} strokeDashoffset={30 * (1 - p)} />
  </svg>
);

export const Cross: React.FC<{ size: number; color?: string; p?: number }> = ({ size, color = NT.red, p = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "inline-block", verticalAlign: "middle", flex: "none" }}>
    <path d="M6 6 L18 18 M18 6 L6 18" fill="none" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeDasharray={34} strokeDashoffset={34 * (1 - p)} />
  </svg>
);

export const Spinner: React.FC<{ f: number; size: number; color?: string; speed?: number }> = ({ f, size, color = NT.amber, speed = 1 }) => {
  const k = Math.floor(f * speed);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "inline-block", verticalAlign: "middle", flex: "none" }}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const age = (k - i + 800) % 8;
        return <circle key={i} cx={12 + Math.cos(a) * 8} cy={12 + Math.sin(a) * 8} r={2.3} fill={color} opacity={Math.max(0.15, 1 - age * 0.14)} />;
      })}
    </svg>
  );
};

export const Chip: React.FC<{ text: string; size: number; bg: string; ink: string; p?: number; style?: CSSProperties }> = ({ text, size, bg, ink, p = 1, style }) => (
  <span style={{ display: "inline-block", whiteSpace: "pre", flex: "none", fontFamily: MONO, fontWeight: 800, fontSize: size, lineHeight: 1.1, padding: `${size * 0.06}px ${size * 0.28}px`, background: bg, color: ink, borderRadius: size * 0.12, transform: `scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 1.6), transformOrigin: "0% 50%", ...style }}>
    {text}
  </span>
);

export const Typed: React.FC<{ text: string; n: number; size: number; color?: string; weight?: number; cursor?: "solid" | "blink" | "none"; f: number; cursorColor?: string }> = ({ text, n, size, color = NT.ink, weight = 700, cursor = "none", f, cursorColor }) => (
  <span style={{ fontFamily: MONO, fontWeight: weight, fontSize: size, color, whiteSpace: "pre", lineHeight: 1.2, letterSpacing: 0 }}>
    {text.slice(0, n)}
    {cursor !== "none" ? <BlockCursor f={f} size={size} solid={cursor === "solid"} color={cursorColor ?? color} /> : null}
  </span>
);

export const shownAt = (times: number[], f: number) => {
  let n = 0;
  while (n < times.length && times[n]! <= f) n++;
  return n;
};

export const humanTimes = (text: string, at: number, cps = 14, seed = "k") => {
  const out: number[] = [];
  let t = at;
  for (let i = 0; i < text.length; i++) {
    out.push(Math.round(t));
    const base = 30 / cps;
    let gap = base * (0.6 + random(`${seed}${i}`) * 0.8);
    if (text[i] === " ") gap += base * 0.5;
    if (random(`${seed}p${i}`) > 0.9) gap += base * 1.6;
    t += Math.max(2, gap);
  }
  return out;
};

export const keyGlow = (f: number, presses: { at: number; key: string }[], key: string) => {
  let v = 0;
  for (const p of presses) {
    if (p.key !== key || f < p.at || f > p.at + 6) continue;
    v = Math.max(v, 1 - (f - p.at) / 6);
  }
  return v;
};

export const CheckRow: React.FC<{ f: number; y: number; label: string; at: number; doneAt: number; result?: string; tone?: "green" | "amber" | "red"; stallAt?: number; stopAt?: number; size?: number }> = ({ f, y, label, at, doneAt, result = "fine", tone = "green", stallAt, stopAt, size = 64 }) => {
  if (f < at) return null;
  const done = f >= doneAt - 2;
  const enter = tween(f, at, at + 6);
  const cw = size * ADV;
  const leaderFrom = TEXT.x + cw * (label.length + 3.2);
  const leaderTo = TEXT.right - cw * (result.length + 1.4);
  const stalled = stallAt !== undefined && f >= stallAt;
  const stopped = stopAt !== undefined && f >= stopAt;
  const crawl = done ? 1 : stalled ? Math.min(0.62, 0.38 + tween(f, stallAt!, stopAt ?? stallAt! + 30, EASE.out) * 0.24) : Math.min(0.6, tween(f, at, at + 26, EASE.out) * 0.6);
  const dots = Math.floor((leaderTo - leaderFrom) / (cw * 0.8));
  const lit = Math.round(dots * crawl);
  const speed = stalled ? Math.max(0, 1 - tween(f, stallAt!, stopAt ?? stallAt! + 20, EASE.out)) : 1;
  const spinF = stalled ? stallAt! + (f - stallAt!) * speed * 0.5 : f;
  const color = tone === "green" ? NT.green : tone === "red" ? NT.red : NT.amber;
  const ink = tone === "green" ? NT.greenInk : tone === "red" ? NT.redInk : NT.amberInk;
  const p = settle(f, doneAt - 3);
  return (
    <div style={abs(TEXT.x, y, TEXT.right - TEXT.x, size * 1.3, { opacity: enter, transform: `translateY(${(1 - enter) * 12}px)` })}>
      <div style={abs(0, size * 0.12, size, size)}>{done ? tone === "red" ? <Cross size={size} p={tween(f, doneAt - 2, doneAt + 5)} /> : <Tick size={size} color={color} p={tween(f, doneAt - 2, doneAt + 5)} /> : <Spinner f={stopped ? stopAt! : spinF} size={size} color={stopped ? NT.dim : NT.amber} />}</div>
      <div style={abs(cw * 1.9, 0, cw * (label.length + 1), size * 1.3, { fontFamily: MONO, fontWeight: 700, fontSize: size, lineHeight: 1.3, color: done && tone === "red" ? NT.red : NT.ink })}>{label}</div>
      {Array.from({ length: dots }, (_, i) => (
        <div key={i} style={abs(leaderFrom - TEXT.x + i * cw * 0.8, size * 0.62, size * 0.13, size * 0.13, { borderRadius: size, background: i < lit ? (done ? (tone === "red" ? "rgba(255,75,71,0.6)" : "rgba(62,220,142,0.55)") : NT.dim) : "rgba(214,224,240,0.12)" })} />
      ))}
      {done ? (
        <div style={abs(leaderTo - TEXT.x + cw * 0.2, size * 0.05, cw * (result.length + 1.2), size * 1.2)}>
          <Chip text={result} size={size} bg={color} ink={ink} p={p} />
        </div>
      ) : null}
    </div>
  );
};

export type TreeKid = { label: string; at: number; tag: string; tagAt: number; flag?: boolean };

export const DepTree: React.FC<{
  f: number;
  y: number;
  root: string;
  rootAt: number;
  joinAt: number;
  kids: TreeKid[];
  flagAt: number;
  upAt: number;
  rootRedAt: number;
  downAt: number;
  rootSize?: number;
  kidSize?: number;
  gap?: number;
  tagSize?: number;
  tagsBelow?: boolean;
}> = ({ f, y, root, rootAt, joinAt, kids, flagAt, upAt, rootRedAt, downAt, rootSize = 84, kidSize = 60, gap = 140, tagSize = 48, tagsBelow = false }) => {
  const trunkX = TEXT.x + 34;
  const rootH = rootSize * 1.3;
  const kidY = (i: number) => y + rootH + 50 + i * gap;
  const mid = (i: number) => kidY(i) + kidSize * 0.68;
  const trunkTop = y + rootH + 8;
  const trunkBot = mid(kids.length - 1);
  const join = tween(f, joinAt, joinAt + 20, EASE.inOut);
  const flagIdx = kids.findIndex((k) => k.flag);
  const up = tween(f, upAt, rootRedAt, EASE.in);
  const down = tween(f, downAt, downAt + 24, EASE.out);
  const redTop = mid(flagIdx) - (mid(flagIdx) - trunkTop) * up;
  const redBot = trunkTop + (trunkBot - trunkTop) * down;
  const rootRed = f >= rootRedAt;
  const rootN = Math.max(0, Math.min(root.length, Math.floor((f - rootAt) / 1.4)));
  const stubEnd = trunkX + 52;
  return (
    <div style={abs(0, 0, 1080, 1920)}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {kids.map((k, i) => {
          if (f < k.at) return null;
          const p = tween(f, k.at, k.at + 8);
          const red = (i === flagIdx && f >= flagAt) || (i !== flagIdx && redBot >= mid(i) && f >= downAt);
          return <line key={i} x1={trunkX} y1={mid(i)} x2={trunkX + (stubEnd - trunkX) * p} y2={mid(i)} stroke={red ? NT.red : NT.dim} strokeWidth={8} strokeLinecap="round" />;
        })}
        <line x1={trunkX} y1={trunkBot} x2={trunkX} y2={trunkBot - (trunkBot - trunkTop) * join} stroke={NT.dim} strokeWidth={8} strokeLinecap="round" />
        {f >= upAt ? <line x1={trunkX} y1={mid(flagIdx)} x2={trunkX} y2={redTop} stroke={NT.red} strokeWidth={10} strokeLinecap="round" /> : null}
        {f >= downAt ? <line x1={trunkX} y1={trunkTop} x2={trunkX} y2={redBot} stroke={NT.red} strokeWidth={10} strokeLinecap="round" /> : null}
        {f >= upAt && f < rootRedAt + 4 ? <circle cx={trunkX} cy={redTop} r={16} fill={NT.red} opacity={0.9} /> : null}
        {f >= downAt && down < 1 ? <circle cx={trunkX} cy={redBot} r={16} fill={NT.red} opacity={0.9} /> : null}
      </svg>
      {f >= rootAt ? (
        <div style={abs(TEXT.x - 10, y, 900, rootH, { display: "flex", alignItems: "center" })}>
          <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: rootSize, lineHeight: 1.2, padding: `0 ${rootSize * 0.16}px`, borderRadius: 12, background: rootRed ? NT.red : "transparent", color: rootRed ? NT.redInk : NT.ink, transform: `scale(${rootRed ? 1 + 0.08 * (1 - tween(f, rootRedAt, rootRedAt + 10)) : 1})`, transformOrigin: "0 50%", display: "inline-block", whiteSpace: "pre" }}>
            {root.slice(0, rootN)}
          </span>
          {rootN < root.length ? <BlockCursor f={f} size={rootSize} solid /> : null}
        </div>
      ) : null}
      {kids.map((k, i) => {
        if (f < k.at) return null;
        const p = settle(f, k.at);
        const flagged = i === flagIdx && f >= flagAt;
        const atRisk = i !== flagIdx && f >= k.tagAt;
        const red = flagged || atRisk;
        const tagP = settle(f, flagged ? flagAt : k.tagAt);
        return (
          <div key={i} style={abs(stubEnd + 14, kidY(i), TEXT.right - stubEnd - 14, kidSize * 1.4 + (tagsBelow ? tagSize * 1.5 : 0), { opacity: Math.min(1, p * 1.5), transform: `translateX(${(1 - p) * 30}px)` })}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: kidSize * 1.4 }}>
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: kidSize, lineHeight: 1.3, color: red ? NT.red : NT.ink, whiteSpace: "pre" }}>{k.label}</span>
              {red && !tagsBelow ? (
                <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {flagged ? <FlagIcon size={kidSize * 0.95} p={tagP} /> : null}
                  <Chip text={k.tag} size={tagSize} bg={NT.red} ink={NT.redInk} p={tagP} />
                </span>
              ) : null}
            </div>
            {red && tagsBelow ? (
              <div style={{ display: "flex", alignItems: "center", gap: 14, height: tagSize * 1.4 }}>
                {flagged ? <FlagIcon size={tagSize * 1.1} p={tagP} /> : null}
                <Chip text={k.tag} size={tagSize} bg={NT.red} ink={NT.redInk} p={tagP} />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

export const FlagIcon: React.FC<{ size: number; p?: number }> = ({ size, p = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ transform: `rotate(${(1 - p) * -30}deg) scale(${0.5 + p * 0.5})`, transformOrigin: "20% 90%", flex: "none" }}>
    <path d="M5 22 V3" stroke={NT.red} strokeWidth={2.6} strokeLinecap="round" />
    <path d="M6 4 H19 L16 8.5 L19 13 H6 Z" fill={NT.red} />
  </svg>
);

export const BlockBar: React.FC<{ w: number; h: number; p: number; color?: string; cells?: number; head?: boolean; f?: number }> = ({ w, h, p, color = NT.green, cells = 22, head = false, f = 0 }) => {
  const gap = Math.max(4, w / cells / 6);
  const cw = (w - gap * (cells - 1)) / cells;
  const filled = p * cells;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      {Array.from({ length: cells }, (_, i) => {
        const k = Math.max(0, Math.min(1, filled - i));
        const pulse = head && k > 0 && k < 1 ? 0.6 + 0.4 * Math.sin(f * 0.5) : 1;
        return <div key={i} style={abs(i * (cw + gap), 0, cw, h, { borderRadius: 4, background: "rgba(214,224,240,0.1)", overflow: "hidden" })}>{k > 0 ? <div style={abs(0, 0, cw * k, h, { background: color, opacity: pulse })} /> : null}</div>;
      })}
    </div>
  );
};

export const progressAt = (f: number, at: number, len: number, seed: string) => {
  const t = Math.max(0, Math.min(1, (f - at) / len));
  const j = Math.sin(t * 9 + seed.length) * 0.04 * (1 - t);
  return Math.max(0, Math.min(1, EASE.inOut(t) + j));
};

export type PanelDomain = { name: string; at: number; len: number; recordsAt: number };

export const MailinfraPanel: React.FC<{ f: number; y: number; at: number; domains: PanelDomain[]; size?: number; stride?: number; recSize?: number }> = ({ f, y, at, domains, size = 60, stride = 156, recSize = 56 }) => {
  if (f < at) return null;
  const open = tween(f, at, at + 10);
  const h = 110 + domains.length * stride + 10;
  const x = TEXT.x - 16;
  const w = TEXT.right - TEXT.x + 32;
  const cw = recSize * ADV;
  return (
    <div style={abs(x, y, w, h * open, { borderRadius: 18, border: `3px solid rgba(120,182,255,0.55)`, background: "rgba(120,182,255,0.05)", overflow: "hidden" })}>
      <div style={abs(30, 26, w - 60, 64, { display: "flex", alignItems: "center", justifyContent: "space-between" })}>
        <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ height: 62, display: "block" }} />
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 48, color: NT.blue }}>sending</span>
      </div>
      {domains.map((d, i) => {
        if (f < d.at) return null;
        const p = progressAt(f, d.at, d.len, d.name);
        const recP = (k: number) => tween(f, d.recordsAt + k * 5, d.recordsAt + k * 5 + 6);
        const records = f >= d.recordsAt - 4;
        const ok = f >= d.recordsAt + 12;
        const rowY = 110 + i * stride;
        const enter = tween(f, d.at, d.at + 6);
        return (
          <div key={i} style={abs(30, rowY, w - 60, stride, { opacity: enter })}>
            <div style={abs(0, 0, w - 60, size * 1.25, { display: "flex", alignItems: "center", justifyContent: "space-between" })}>
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: size, color: NT.ink, lineHeight: 1.2 }}>{d.name}</span>
              {ok ? <Tick size={size * 0.95} p={tween(f, d.recordsAt + 12, d.recordsAt + 18)} /> : p < 1 ? <Spinner f={f} size={size * 0.8} color={NT.blue} /> : <Spinner f={f} size={size * 0.8} color={NT.green} />}
            </div>
            <div style={abs(0, size * 1.32, w - 60, recSize * 1.2)}>
              {records ? (
                <div style={{ display: "flex", gap: cw * 1.1, alignItems: "center", height: recSize * 1.2 }}>
                  {["spf", "dkim", "dmarc"].map((r, k) => (
                    <span key={r} style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: MONO, fontWeight: 700, fontSize: recSize, color: recP(k) > 0 ? NT.ink : NT.dim, lineHeight: 1 }}>
                      {r}
                      <Tick size={recSize * 0.9} p={recP(k)} />
                    </span>
                  ))}
                </div>
              ) : (
                <div style={{ paddingTop: recSize * 0.3 }}>
                  <BlockBar w={w - 60} h={recSize * 0.62} p={p} color={NT.blue} cells={24} head f={f} />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const WarmupRow: React.FC<{ f: number; y: number; at: number; p: number; label?: string; done?: boolean }> = ({ f, y, at, p, label = "warming up", done = false }) => {
  if (f < at) return null;
  const enter = tween(f, at, at + 8);
  const color = done ? NT.green : NT.amber;
  return (
    <div style={abs(TEXT.x, y, TEXT.right - TEXT.x, 170, { opacity: enter, transform: `translateY(${(1 - enter) * 12}px)` })}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, height: 80 }}>
        {done ? <Tick size={60} /> : <Spinner f={f * 0.5} size={60} color={NT.amber} />}
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 60, color, lineHeight: 1.2 }}>{label}</span>
        {done ? null : <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 60, color: NT.dim }}>slowly</span>}
      </div>
      <div style={{ marginTop: 18 }}>
        <BlockBar w={TEXT.right - TEXT.x} h={40} p={p} color={color} cells={18} head={!done} f={f} />
      </div>
    </div>
  );
};

export const PhoneOnDesk: React.FC<{ f: number; wake: number; cardAt: number; buzzAt: number; name: string; subject: string; body: string; day: string; clock: string }> = ({ f, wake, cardAt, buzzAt, name, subject, body, day, clock }) => {
  const buzz = f >= buzzAt && f < buzzAt + 14 ? Math.sin((f - buzzAt) * 2.6) * 1.4 * (1 - (f - buzzAt) / 14) : 0;
  const card = settle(f, cardAt);
  const W = 720;
  const H = 1500;
  return (
    <AbsoluteFill style={{ background: "#7A5A40" }}>
      <AbsoluteFill style={{ background: "linear-gradient(170deg, #A47B56 0%, #8A6446 45%, #6A4A33 100%)" }} />
      <AbsoluteFill style={{ background: "repeating-linear-gradient(97deg, rgba(60,35,18,0.10) 0px, rgba(60,35,18,0) 6px, rgba(255,230,200,0.05) 15px, rgba(60,35,18,0) 26px, rgba(60,35,18,0.08) 41px, rgba(60,35,18,0) 55px)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(127deg, rgba(255,236,200,0) 8%, rgba(255,236,200,0.34) 9%, rgba(255,236,200,0.34) 30%, rgba(255,236,200,0) 31%, rgba(255,236,200,0) 36%, rgba(255,236,200,0.30) 37%, rgba(255,236,200,0.30) 60%, rgba(255,236,200,0) 61%)" }} />
      <div style={abs(-520, -380, 980, 640, { borderRadius: 60, background: "linear-gradient(150deg, #C9CCD2, #8E939B)", transform: "rotate(-8deg)", boxShadow: "24px 34px 60px rgba(40,20,5,0.55)" })}>
        <div style={abs(0, 600, 980, 40, { background: "linear-gradient(180deg, #7D828A, #5A5E65)", borderRadius: "0 0 60px 60px" })} />
      </div>
      <div style={abs(790, 1460, 420, 420, { borderRadius: 210, background: "radial-gradient(circle at 40% 38%, #F4F1EA 0%, #E2DDD2 62%, #B9B2A4 100%)", boxShadow: "30px 40px 60px rgba(40,20,5,0.55)" })}>
        <div style={abs(50, 50, 320, 320, { borderRadius: 160, background: "radial-gradient(circle at 45% 40%, #6B4228 0%, #3A2112 70%)" })} />
        <div style={abs(110, 100, 90, 40, { borderRadius: 40, background: "rgba(255,240,220,0.35)", transform: "rotate(-24deg)" })} />
      </div>
      <div style={abs(180 + buzz * 6, 210, W, H, { transform: `rotate(${3 + buzz}deg)`, borderRadius: 110, background: "#0E0F12", boxShadow: `30px 44px 70px rgba(40,20,5,0.6), 0 0 ${120 * wake}px rgba(170,200,255,${0.35 * wake}), inset 0 0 0 4px #2B2D33` })}>
        <div style={abs(22, 22, W - 44, H - 44, { borderRadius: 90, overflow: "hidden", background: "#050608" })}>
          <div style={abs(0, 0, W - 44, H - 44, { opacity: wake, background: "linear-gradient(180deg, #1C2742 0%, #3E4E78 45%, #C98F6E 100%)" })}>
            <div style={abs(0, 0, W - 44, H - 44, { background: `rgba(0,0,0,${0.5 * (1 - wake)})` })} />
            <div style={abs(0, 150, W - 44, 60, { textAlign: "center", fontFamily: FONT.ui, fontWeight: 600, fontSize: 44, color: "rgba(255,255,255,0.86)" })}>{day}</div>
            <div style={abs(0, 210, W - 44, 220, { textAlign: "center", fontFamily: FONT.display, fontWeight: 640, fontSize: 190, letterSpacing: "-0.05em", color: "#FFFFFF", lineHeight: 1.1 })}>{clock}</div>
            {f >= cardAt ? (
              <div style={abs(30, 520 + (1 - card) * -160, W - 104, 420, { opacity: Math.min(1, card * 1.4), borderRadius: 48, background: "rgba(250,250,252,0.94)", boxShadow: "0 20px 40px rgba(0,0,0,0.3)", padding: "34px 38px", boxSizing: "border-box" })}>
                <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                  <div style={{ width: 64, height: 64, borderRadius: 16, background: "#2870BC", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <svg width={40} height={40} viewBox="0 0 24 24">
                      <rect x={3} y={5} width={18} height={14} rx={2} fill="none" stroke="#fff" strokeWidth={2} />
                      <path d="M3.5 6 L12 12.5 L20.5 6" fill="none" stroke="#fff" strokeWidth={2} />
                    </svg>
                  </div>
                  <span style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 40, color: "#5C5C66" }}>Mail</span>
                  <span style={{ marginLeft: "auto", fontFamily: FONT.ui, fontWeight: 500, fontSize: 40, color: "#8A8A94" }}>now</span>
                </div>
                <div style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: 60, color: "#17171B", marginTop: 22, letterSpacing: "-0.02em" }}>{name}</div>
                <div style={{ fontFamily: FONT.ui, fontWeight: 560, fontSize: 40, color: "#5C5C66", marginTop: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{subject}</div>
                <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 54, color: "#17171B", marginTop: 14, letterSpacing: "-0.015em" }}>{body}</div>
              </div>
            ) : null}
          </div>
          <div style={abs(0, 0, W - 44, H - 44, { background: "linear-gradient(127deg, rgba(255,255,255,0) 20%, rgba(255,255,255,0.10) 21%, rgba(255,255,255,0.03) 44%, rgba(255,255,255,0) 45%)" })} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const NightCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1222 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ background: "rgba(8,10,14,0.94)", borderRadius: 20, padding: "12px 30px 16px", boxShadow: "10px 16px 30px rgba(0,0,0,0.45)", border: "2px solid rgba(255,255,255,0.1)", fontFamily: FONT.ui, fontWeight: 650, fontSize: 58, lineHeight: 1.18, letterSpacing: "-0.015em", whiteSpace: "nowrap" }}>
        {cur.words.map((x, i) => (
          <span key={i} style={{ color: f >= x.at - 1 ? "#FFFFFF" : "rgba(255,255,255,0.38)" }}>
            {x.text}
            {i < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};
