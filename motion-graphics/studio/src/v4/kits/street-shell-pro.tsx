import React, { useId } from "react";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, settle, tween } from "./premium";

export const SS = {
  night: "#130D09",
  felt: "#176B43",
  feltDeep: "#0C3F27",
  gold: "#EBC56C",
  goldDeep: "#8A6418",
  goldLight: "#FFEAB0",
  engrave: "#3A2406",
  cream: "#F7F0E0",
  ink: "#17130F",
  inkSoft: "#5E564B",
  red: "#D2302A",
  redDeep: "#7E1712",
  green: "#21C46D",
  greenDeep: "#0E7A40",
  velvet: "#8A1628",
  velvetDeep: "#3E0712",
  wood: "#4E2C17",
  woodDeep: "#25140A",
  leather: "#2A1712",
  leatherLight: "#5E3424",
  sleeve: "#1B1E2A",
  sleeveLight: "#3A4058",
  cuff: "#EFE9DB",
  skin: "#C58A62",
  skinDeep: "#8A5638",
  palm: "#DFA57F",
};

export const DOMAIN = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" } as const;
export const ENAMEL = { main: "#9C1C24", try: "#14877F", get: "#D3871C", email: "#2E6CA8" } as const;

export const TEXTURES = ["street-shell/felt-green.jpg", ...[0, 1, 2, 3, 4, 5].map((k) => `r6/grain-${k}.png`)];

export const Preload: React.FC<{ srcs?: string[] }> = ({ srcs = TEXTURES }) => (
  <>
    {srcs.map((s) => (
      <Img key={s} src={staticFile(s)} style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, opacity: 0.01 }} />
    ))}
  </>
);

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const uid = (raw: string) => raw.replace(/[^a-zA-Z0-9]/g, "");

export type CamKey = { at: number; s?: number; x?: number; y?: number; dur?: number; ease?: (t: number) => number };
export type Cam = { s: number; x: number; y: number };

export const rig = (f: number, list: CamKey[]): Cam => {
  let cur: Cam = { s: 1, x: 540, y: 960 };
  for (const k of list) {
    if (f < k.at) break;
    const prev = cur;
    const target = { s: k.s ?? cur.s, x: k.x ?? cur.x, y: k.y ?? cur.y };
    const d = k.dur ?? 54;
    const p = d <= 0 ? 1 : (k.ease ?? EASE.inOut)(Math.min(1, (f - k.at) / d));
    cur = { s: lerp(prev.s, target.s, p), x: lerp(prev.x, target.x, p), y: lerp(prev.y, target.y, p) };
  }
  return cur;
};

export const World: React.FC<{ cam: Cam; shake?: { x: number; y: number; r: number }; children: ReactNode }> = ({ cam, shake = { x: 0, y: 0, r: 0 }, children }) => {
  const vx = Math.floor(cam.x - 540 / cam.s - 30);
  const vy = Math.floor(cam.y - 960 / cam.s - 30);
  const vw = Math.ceil(1080 / cam.s + 60);
  const vh = Math.ceil(1920 / cam.s + 60);
  return (
    <AbsoluteFill style={{ background: SS.night, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1,
          height: 1,
          transformOrigin: "0 0",
          transform: `translate(${540 + shake.x}px, ${960 + shake.y}px) rotate(${shake.r}deg) scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)`,
        }}
      >
        <div style={{ position: "absolute", left: vx, top: vy, width: vw, height: vh, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: -vx, top: -vy, width: 1, height: 1 }}>{children}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const shakeAt = (f: number, hits: { at: number; amp: number; len?: number }[]) => {
  let x = 0;
  let y = 0;
  let r = 0;
  for (const h of hits) {
    const t = f - h.at;
    const len = h.len ?? 14;
    if (t < 0 || t > len) continue;
    const a = h.amp * (1 - t / len) ** 2;
    x += Math.sin(t * 2.1 + h.at) * a;
    y += Math.cos(t * 2.7 + h.at) * a * 0.7;
    r += Math.sin(t * 1.7) * a * 0.04;
  }
  return { x, y, r };
};

const BRICKS = (() => {
  const out: { x: number; y: number; w: number; c: string }[] = [];
  const h = 56;
  for (let row = 0; row < 26; row++) {
    const y = -1300 + row * h;
    const off = row % 2 === 0 ? 0 : -70;
    for (let col = 0; col < 10; col++) {
      const x = -60 + col * 140 + off;
      const n = random(`b${row}-${col}`);
      const c = n < 0.33 ? "#6E2F1E" : n < 0.66 ? "#7B3824" : n < 0.85 ? "#5C2618" : "#86422B";
      out.push({ x, y, w: 134, c });
    }
  }
  return out;
})();

const BULBS = Array.from({ length: 9 }, (_, i) => {
  const t = i / 8;
  const x = -60 + t * 1200;
  const y = -1180 + Math.sin(t * Math.PI) * 120 + (random(`bl${i}`) - 0.5) * 10;
  return { x, y };
});

const BOKEH = Array.from({ length: 12 }, (_, i) => ({
  x: -40 + random(`bx${i}`) * 1160,
  y: -1250 + random(`by${i}`) * 600,
  r: 40 + random(`br${i}`) * 70,
  a: 0.12 + random(`ba${i}`) * 0.18,
  hue: random(`bh${i}`) > 0.7 ? "255,140,90" : "255,200,120",
}));

export const Backdrop: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", left: X0, top: -1300, width: XW, height: 1460, overflow: "hidden" }}>
    <svg width={XW} height={1460} viewBox={`${X0} -1300 ${XW} 1460`} style={{ position: "absolute", left: 0, top: 0 }}>
      <rect x={X0} y={-1300} width={XW} height={1460} fill="#2A120B" />
      {BRICKS.map((b, i) => (
        <rect key={i} x={b.x} y={b.y} width={b.w} height={50} rx={4} fill={b.c} />
      ))}
      <rect x={X0} y={-1300} width={XW} height={1460} fill="url(#wallLight)" />
      <defs>
        <radialGradient id="wallLight" cx="0.47" cy="0.62" r="0.55">
          <stop offset="0" stopColor="#FFB070" stopOpacity={0.28} />
          <stop offset="0.45" stopColor="#000000" stopOpacity={0.1} />
          <stop offset="1" stopColor="#000000" stopOpacity={0.62} />
        </radialGradient>
        <radialGradient id="bulbGlow">
          <stop offset="0" stopColor="#FFE7B0" stopOpacity={0.95} />
          <stop offset="0.25" stopColor="#FFC060" stopOpacity={0.45} />
          <stop offset="1" stopColor="#FF9A40" stopOpacity={0} />
        </radialGradient>
      </defs>
      <path d={`M ${BULBS.map((b) => `${b.x} ${b.y - 18}`).join(" L ")}`} stroke="#1A0E08" strokeWidth={5} fill="none" />
      {BULBS.map((b, i) => {
        const flick = 0.85 + 0.15 * Math.sin(f * 0.21 + i * 1.7);
        return (
          <g key={i}>
            <circle cx={b.x} cy={b.y} r={70} fill="url(#bulbGlow)" opacity={flick} />
            <circle cx={b.x} cy={b.y} r={13} fill="#FFF1CC" />
          </g>
        );
      })}
    </svg>
    {BOKEH.map((b, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: b.x - X0 - b.r + Math.sin(f * 0.01 + i) * 6,
          top: b.y + 1300 - b.r,
          width: b.r * 2,
          height: b.r * 2,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(${b.hue},${b.a}) 0%, rgba(${b.hue},${b.a * 0.8}) 55%, rgba(${b.hue},0) 72%)`,
        }}
      />
    ))}
  </div>
);

export const Shelf: React.FC<{ x?: number; y?: number; plaque?: number }> = ({ x = 540, y = -300, plaque = 0 }) => (
  <div style={{ position: "absolute", left: x - 330, top: y - 40, width: 660, height: 460 }}>
    <svg width={660} height={460} viewBox="-330 -40 660 460" style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id="plinthFront" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1C0F07" />
          <stop offset="0.3" stopColor={SS.wood} />
          <stop offset="0.7" stopColor="#3C2112" />
          <stop offset="1" stopColor="#140A05" />
        </linearGradient>
        <linearGradient id="plinthTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8A5530" />
          <stop offset="1" stopColor="#5A341C" />
        </linearGradient>
      </defs>
      <rect x={-300} y={20} width={600} height={420} fill="url(#plinthFront)" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M -300 ${70 + i * 78} C -100 ${60 + i * 78} 100 ${90 + i * 78} 300 ${74 + i * 78}`} stroke="rgba(0,0,0,0.25)" strokeWidth={3} fill="none" />
      ))}
      <rect x={-320} y={-10} width={640} height={36} rx={6} fill="url(#plinthTop)" />
      <rect x={-320} y={20} width={640} height={8} fill="rgba(0,0,0,0.4)" />
    </svg>
    <div
      style={{
        position: "absolute",
        left: 330 - 190,
        top: 150,
        width: 380,
        height: 96,
        borderRadius: 10,
        background: "linear-gradient(180deg, #F5D78A 0%, #C9993A 55%, #9C7020 100%)",
        boxShadow: "6px 10px 18px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,255,255,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: plaque,
        transform: `translateY(${(1 - plaque) * 12}px)`,
      }}
    >
      <span style={{ fontFamily: FONT.display, fontWeight: 650, fontSize: 52, letterSpacing: "-0.02em", color: SS.engrave, textShadow: "0 2px 0 rgba(255,240,190,0.55)" }}>kept safe</span>
    </div>
  </div>
);

export const Cushion: React.FC<{ x?: number; y?: number }> = ({ x = 540, y = -300 }) => (
  <svg width={520} height={160} viewBox="-260 -90 520 160" style={{ position: "absolute", left: x - 260, top: y - 90, overflow: "visible" }}>
    <defs>
      <radialGradient id="velvet" cx="0.38" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#C8384C" />
        <stop offset="0.5" stopColor={SS.velvet} />
        <stop offset="1" stopColor={SS.velvetDeep} />
      </radialGradient>
    </defs>
    <ellipse cx={14} cy={12} rx={240} ry={56} fill="rgba(0,0,0,0.45)" />
    <path d="M -230 -10 C -232 30 -200 46 0 48 C 200 46 232 30 230 -10 C 226 -60 150 -78 0 -78 C -150 -78 -226 -60 -230 -10 Z" fill="url(#velvet)" />
    {[-130, -45, 45, 130].map((tx) => (
      <circle key={tx} cx={tx} cy={-22 + Math.abs(tx) * 0.05} r={7} fill="#4A0A16" />
    ))}
    <path d="M -226 -6 C -180 30 180 30 226 -6" stroke="#E8B35A" strokeWidth={5} fill="none" opacity={0.8} />
  </svg>
);

export const Dome: React.FC<{ x?: number; y?: number; drop?: number; glint?: number }> = ({ x = 540, y = -300, drop = 1, glint = 0 }) => {
  const dy = (1 - drop) * -1100;
  return (
    <svg width={600} height={760} viewBox="-300 -700 600 760" style={{ position: "absolute", left: x - 300, top: y - 700 + dy, overflow: "visible" }}>
      <defs>
        <linearGradient id="glassStreak" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0.55} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="glassBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.16} />
          <stop offset="0.25" stopColor="#FFFFFF" stopOpacity={0.03} />
          <stop offset="0.8" stopColor="#FFFFFF" stopOpacity={0.02} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={0.14} />
        </linearGradient>
        <clipPath id="domeClip">
          <path d="M -255 0 C -255 -430 -175 -600 0 -600 C 175 -600 255 -430 255 0 Z" />
        </clipPath>
      </defs>
      <path d="M -255 0 C -255 -430 -175 -600 0 -600 C 175 -600 255 -430 255 0 Z" fill="url(#glassBody)" stroke="rgba(255,255,255,0.4)" strokeWidth={3} />
      <g clipPath="url(#domeClip)">
        <path d="M -200 -40 C -205 -330 -150 -470 -70 -540 L -40 -530 C -110 -450 -160 -320 -158 -40 Z" fill="url(#glassStreak)" />
        <path d="M 196 -60 C 196 -300 160 -430 110 -500 L 120 -505 C 175 -430 210 -300 210 -60 Z" fill="#FFFFFF" opacity={0.28} />
        <rect x={-400 + glint * 900} y={-700} width={70} height={800} fill="#FFFFFF" opacity={0.18 * Math.sin(Math.PI * clamp01(glint))} transform="rotate(18)" />
      </g>
      <ellipse cx={0} cy={0} rx={255} ry={40} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={4} />
      <ellipse cx={0} cy={-612} rx={34} ry={26} fill="rgba(255,255,255,0.22)" stroke="rgba(255,255,255,0.6)" strokeWidth={3} />
      <ellipse cx={-10} cy={-620} rx={10} ry={7} fill="#FFFFFF" opacity={0.8} />
    </svg>
  );
};

export const NEAR = 1560;
export const X0 = -80;
export const XW = 1240;

export const Table: React.FC<{ f: number; pool?: { x: number; y: number }; decor?: boolean; children?: ReactNode }> = ({ f, pool = { x: 540, y: 980 }, decor = true, children }) => (
  <>
    <div
      style={{
        position: "absolute",
        left: X0,
        top: 150,
        width: XW,
        height: NEAR - 140,
        backgroundColor: SS.felt,
        backgroundImage: `url(${staticFile("street-shell/felt-green.jpg")})`,
        backgroundSize: "720px 720px",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: X0,
        top: 150,
        width: XW,
        height: NEAR - 140,
        background: `radial-gradient(ellipse 980px 900px at ${pool.x - X0}px ${pool.y - 150}px, rgba(255,214,140,0.30) 0%, rgba(255,200,120,0.10) 38%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.42) 100%)`,
      }}
    />
    <svg width={XW} height={NEAR - 140} viewBox={`${X0} 150 ${XW} ${NEAR - 140}`} style={{ position: "absolute", left: X0, top: 150 }}>
      <rect x={48} y={262} width={984} height={NEAR - 330} rx={150} fill="none" stroke="rgba(235,197,108,0.38)" strokeWidth={5} />
      <rect x={70} y={284} width={940} height={NEAR - 374} rx={130} fill="none" stroke="rgba(235,197,108,0.22)" strokeWidth={3} />
      {decor ? (
      <g>
      <g transform="translate(120 340) rotate(-24)">
        <rect x={0} y={-11} width={330} height={22} rx={11} fill="#111" />
        <rect x={0} y={-11} width={54} height={22} rx={11} fill="#F3EEE2" />
        <rect x={276} y={-11} width={54} height={22} rx={11} fill="#F3EEE2" />
        <rect x={10} y={-8} width={310} height={5} rx={3} fill="rgba(255,255,255,0.25)" />
      </g>
      <ellipse cx={150} cy={383} rx={170} ry={14} fill="rgba(0,0,0,0.3)" transform="rotate(-24 150 383)" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <ellipse cx={952} cy={360 - i * 13} rx={46} ry={16} fill="#8A6418" />
          <ellipse cx={952} cy={354 - i * 13} rx={46} ry={16} fill={i === 3 ? "#F2CD72" : "#D9AE52"} stroke="#8A6418" strokeWidth={2} />
        </g>
      ))}
      <ellipse cx={882} cy={392} rx={44} ry={15} fill="#D9AE52" stroke="#8A6418" strokeWidth={2} />
      </g>
      ) : null}
      {decor ? (
        <g transform="translate(236 1420) rotate(-12)">
          <rect x={-96} y={-66} width={200} height={140} rx={14} fill="rgba(0,0,0,0.35)" transform="translate(14 16)" />
          {[5, 4, 3, 2, 1, 0].map((n) => (
            <rect key={n} x={-100} y={-70 - n * 4} width={200} height={140} rx={14} fill={n === 0 ? "#8E1B22" : "#EFE6D2"} stroke="#5E1016" strokeWidth={n === 0 ? 3 : 1} />
          ))}
          <rect x={-86} y={-56} width={172} height={112} rx={8} fill="none" stroke="#EBC56C" strokeWidth={3} />
          {[-60, -30, 0, 30, 60].map((dx) => (
            <path key={dx} d={`M ${dx - 26} -50 L ${dx + 26} 50 M ${dx + 26} -50 L ${dx - 26} 50`} stroke="rgba(235,197,108,0.42)" strokeWidth={2.5} />
          ))}
          <ellipse cx={0} cy={0} rx={34} ry={24} fill="#8E1B22" stroke="#EBC56C" strokeWidth={3} />
        </g>
      ) : null}
    </svg>
    <Rail y={60} h={100} />
    {children}
    <Rail y={NEAR} h={180} near />
    <Skirt f={f} y={NEAR + 178} />
  </>
);

export const Rail: React.FC<{ y: number; h: number; near?: boolean }> = ({ y, h, near = false }) => (
  <div
    style={{
      position: "absolute",
      left: X0,
      top: y,
      width: XW,
      height: h,
      background: `linear-gradient(180deg, ${SS.leatherLight} 0%, ${SS.leather} ${near ? 38 : 55}%, #120906 100%)`,
    }}
  >
    <div style={{ position: "absolute", left: 0, right: 0, top: near ? -26 : h, height: 26, background: near ? "linear-gradient(0deg, rgba(0,0,0,0.4), rgba(0,0,0,0))" : "linear-gradient(180deg, rgba(0,0,0,0.45), rgba(0,0,0,0))" }} />
    {Array.from({ length: 21 }, (_, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: i * 60 + 18,
          top: near ? h * 0.28 : h * 0.34,
          width: near ? 18 : 14,
          height: near ? 18 : 14,
          borderRadius: "50%",
          background: "radial-gradient(circle at 35% 35%, #FFF0B8 0%, #C99A3E 45%, #6A4610 100%)",
        }}
      />
    ))}
  </div>
);

export const Skirt: React.FC<{ f: number; y: number }> = ({ y }) => (
  <div
    style={{
      position: "absolute",
      left: X0,
      top: y,
      width: XW,
      height: 520,
      background: `repeating-linear-gradient(90deg, #5A0C18 0px, ${SS.velvet} 34px, #6A0F1E 70px, #3E0712 96px)`,
    }}
  >
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.05) 30%, rgba(0,0,0,0.5) 100%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 26, background: "linear-gradient(180deg, #F2CF72, #A87B26)" }} />
  </div>
);

export const FeltSpot: React.FC<{ x: number; y: number; w?: number; glow?: number; color?: string }> = ({ x, y, w = CUP.w, glow = 0, color = "255,214,140" }) => {
  const rx = w * 0.49;
  const ry = rx * CUP.k;
  return (
    <div style={{ position: "absolute", left: x - rx - 40, top: y - ry - 40, width: rx * 2 + 80, height: ry * 2 + 80 }}>
      <div style={{ position: "absolute", left: 40, top: 40, width: rx * 2, height: ry * 2, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.26) 0%, rgba(0,0,0,0.12) 70%, rgba(0,0,0,0) 100%)", boxShadow: "inset 0 3px 0 rgba(0,0,0,0.18), inset 0 -2px 0 rgba(160,230,180,0.12)" }} />
      {glow > 0 ? <div style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, borderRadius: "50%", background: `radial-gradient(ellipse, rgba(${color},${0.55 * glow}) 0%, rgba(${color},0) 70%)` }} /> : null}
    </div>
  );
};

export const CUP = { w: 340, h: 400, k: 0.22 };

export type CupProps = {
  x: number;
  y: number;
  s?: number;
  lift?: number;
  tilt?: number;
  text?: string;
  enamel?: string;
  warm?: number;
  flip?: number;
  glint?: number;
  vx?: number;
  shade?: number;
  drop?: number;
};

const geo = () => {
  const W = CUP.w;
  const H = CUP.h;
  const k = CUP.k;
  const rM = W / 2;
  const rT = W * 0.33;
  const yT = -H * 0.84;
  const rAt = (y: number) => rM + (rT - rM) * (y / yT);
  const body = `M ${-rM} 0 C ${-rM + 6} ${-H * 0.2} ${-rT - 8} ${yT + H * 0.32} ${-rT} ${yT} A ${rT} ${rT * k} 0 0 1 ${rT} ${yT} C ${rT + 8} ${yT + H * 0.32} ${rM - 6} ${-H * 0.2} ${rM} 0 A ${rM} ${rM * k} 0 0 1 ${-rM} 0 Z`;
  const band = (y1: number, y2: number) => {
    const r1 = rAt(y1) + 2;
    const r2 = rAt(y2) + 2;
    return `M ${-r1} ${y1} A ${r1} ${r1 * k} 0 0 0 ${r1} ${y1} L ${r2} ${y2} A ${r2} ${r2 * k} 0 0 1 ${-r2} ${y2} Z`;
  };
  const front = (y: number, shrink = 1) => {
    const r = rAt(y) * shrink;
    return `M ${-r} ${y} A ${r} ${r * k} 0 0 0 ${r} ${y}`;
  };
  return { W, H, k, rM, rT, yT, rAt, body, band, front };
};

export const textSize = (t: string) => Math.min(48, 300 / (t.length * 0.48));

export const Cup: React.FC<CupProps> = ({ x, y, s = 1, lift = 0, tilt = 0, text, enamel, warm = 0, flip = 0, glint = -1, vx = 0, shade = 0, drop = 0 }) => {
  const id = uid(useId());
  const g = geo();
  const { W, H, k, rM, rT, yT, rAt } = g;
  const flipX = Math.max(0.03, Math.abs(Math.cos(Math.PI * clamp01(flip))));
  const prop = flip > 0.5;
  const speed = Math.min(1, Math.abs(vx) / 34);
  const liftShadow = clamp01(lift / 420);
  const knurl = Array.from({ length: 34 }, (_, i) => {
    const th = Math.PI * (i + 0.5) / 34;
    return Math.cos(th);
  });
  const bandA = -40;
  const bandB = -124;
  const textY = (bandA + bandB) / 2;
  const fs = text ? textSize(text) : 0;
  const tr = rAt(textY + fs * 0.34);
  const textArc = `M ${-tr} ${textY + fs * 0.34} A ${tr} ${tr * k} 0 0 0 ${tr} ${textY + fs * 0.34}`;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
      <div
        style={{
          position: "absolute",
          left: -rM * 1.25 * s + 30 * s,
          top: -rM * k * 1.7 * s + 6 * s,
          width: rM * 2.5 * s * (1 + liftShadow * 0.3),
          height: rM * k * 3.4 * s * (1 + liftShadow * 0.3),
          borderRadius: "50%",
          background: `radial-gradient(ellipse, rgba(0,0,0,${0.62 - liftShadow * 0.32}) 0%, rgba(0,0,0,${0.3 - liftShadow * 0.15}) 45%, rgba(0,0,0,0) 72%)`,
          opacity: 1 - drop,
        }}
      />
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${-lift}px) rotate(${tilt}deg) scale(${s * flipX}, ${s})`, transformOrigin: "0 0" }}>
        <svg width={W + 80} height={H + 120} viewBox={`${-W / 2 - 40} ${-H - 40} ${W + 80} ${H + 120}`} style={{ position: "absolute", left: -W / 2 - 40, top: -H - 40, overflow: "visible" }}>
          <defs>
            <linearGradient id={`b${id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#2E1D06" />
              <stop offset="0.07" stopColor="#7A521B" />
              <stop offset="0.17" stopColor="#D9A648" />
              <stop offset="0.25" stopColor="#FFF4C8" />
              <stop offset="0.31" stopColor="#F2C76C" />
              <stop offset="0.46" stopColor="#C99238" />
              <stop offset="0.63" stopColor="#9A6A22" />
              <stop offset="0.8" stopColor="#6A4614" />
              <stop offset="0.9" stopColor="#4D5A28" />
              <stop offset="0.96" stopColor="#8A7A3A" />
              <stop offset="1" stopColor="#2A1C07" />
            </linearGradient>
            <linearGradient id={`p${id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#4A3008" />
              <stop offset="0.16" stopColor="#E8B958" />
              <stop offset="0.25" stopColor="#FFF8DA" />
              <stop offset="0.33" stopColor="#F7D27E" />
              <stop offset="0.6" stopColor="#B98632" />
              <stop offset="0.86" stopColor="#6E4A16" />
              <stop offset="1" stopColor="#3A2608" />
            </linearGradient>
            <linearGradient id={`v${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFF1C8" stopOpacity={0.22} />
              <stop offset="0.35" stopColor="#FFFFFF" stopOpacity={0} />
              <stop offset="0.8" stopColor="#000000" stopOpacity={0.06} />
              <stop offset="1" stopColor="#000000" stopOpacity={0.32} />
            </linearGradient>
            <radialGradient id={`t${id}`} cx="0.36" cy="0.34" r="0.8">
              <stop offset="0" stopColor="#FFF6D2" />
              <stop offset="0.45" stopColor="#DDAA4E" />
              <stop offset="1" stopColor="#6E4914" />
            </radialGradient>
            <linearGradient id={`c${id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#9C7646" />
              <stop offset="0.3" stopColor="#D2AA72" />
              <stop offset="0.7" stopColor="#C29A62" />
              <stop offset="1" stopColor="#8A6438" />
            </linearGradient>
            <radialGradient id={`w${id}`} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#FFB050" stopOpacity={0.75} />
              <stop offset="1" stopColor="#FF8A2A" stopOpacity={0} />
            </radialGradient>
            <clipPath id={`k${id}`}>
              <path d={g.body} />
            </clipPath>
            <path id={`a${id}`} d={textArc} />
          </defs>
          {speed > 0.02 && !prop
            ? [3, 2, 1].map((n) => (
                <path key={n} d={g.body} transform={`translate(${(-vx * n * 0.55) / s} 0)`} fill="#B88A3A" opacity={speed * (0.34 - n * 0.08)} />
              ))
            : null}
          {warm > 0 && !prop ? <ellipse cx={0} cy={textY} rx={rM * 1.25} ry={110} fill={`url(#w${id})`} opacity={warm * 0.75} /> : null}
          {prop ? (
            <>
              <path d={g.body} fill={`url(#c${id})`} stroke="#6E4E2A" strokeWidth={6} />
              <g clipPath={`url(#k${id})`}>
                {Array.from({ length: 14 }, (_, i) => (
                  <line key={i} x1={-rM + i * 26} y1={yT - 30} x2={-rM + i * 26} y2={30} stroke="rgba(90,60,30,0.18)" strokeWidth={3} />
                ))}
                <rect x={-40} y={yT - 40} width={80} height={H + 80} fill="rgba(70,45,20,0.35)" />
              </g>
              <text x={0} y={-150} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={86} letterSpacing="0.04em" fill="#7A1C12" transform="rotate(-8 0 -150)">
                PROP
              </text>
              <rect x={-90} y={yT + 40} width={180} height={34} fill="rgba(240,230,200,0.75)" transform={`rotate(6 0 ${yT + 57})`} />
            </>
          ) : (
            <>
              <path d={g.body} fill={`url(#b${id})`} />
              <g clipPath={`url(#k${id})`}>
                <path d={g.band(bandA, bandB)} fill={`url(#p${id})`} />
                <path d={g.front(bandA)} stroke={enamel ?? "#5A3A0E"} strokeWidth={enamel ? 9 : 4} fill="none" transform="translate(0 -4)" />
                <path d={g.front(bandA)} stroke="rgba(255,240,190,0.6)" strokeWidth={2} fill="none" transform="translate(0 2)" />
                <path d={g.front(bandB)} stroke={enamel ?? "#5A3A0E"} strokeWidth={enamel ? 9 : 4} fill="none" transform="translate(0 4)" />
                <path d={g.front(bandB)} stroke="rgba(255,240,190,0.55)" strokeWidth={2} fill="none" transform="translate(0 -2)" />
                <path d={g.band(-250, -280)} fill={`url(#p${id})`} />
                {knurl.map((cx, i) => {
                  const r = rAt(-265);
                  const xx = cx * r;
                  const yy = -265 + Math.sqrt(Math.max(0, 1 - cx * cx)) * r * k;
                  return <line key={i} x1={xx} y1={yy - 13} x2={xx} y2={yy + 13} stroke="rgba(60,36,6,0.55)" strokeWidth={2.4 * Math.sqrt(Math.max(0.15, 1 - cx * cx))} />;
                })}
                <path d={g.front(-250)} stroke="rgba(60,36,6,0.6)" strokeWidth={3} fill="none" />
                <path d={g.front(-280)} stroke="rgba(60,36,6,0.6)" strokeWidth={3} fill="none" />
                <path d={g.body} fill={`url(#v${id})`} />
                {warm > 0 ? <path d={g.band(bandA, bandB)} fill="#FFB050" opacity={warm * 0.26} /> : null}
                {glint >= 0 && glint <= 1 ? <rect x={-rM * 2 + glint * rM * 4} y={-H - 60} width={60} height={H + 140} fill="#FFFFFF" opacity={0.5 * Math.sin(Math.PI * glint)} transform="rotate(16)" /> : null}
                {shade > 0 ? <path d={g.body} fill="#000000" opacity={shade} /> : null}
              </g>
              <ellipse cx={0} cy={yT} rx={rT} ry={rT * k} fill={`url(#t${id})`} />
              <ellipse cx={0} cy={yT - 4} rx={rT * 0.62} ry={rT * 0.62 * k} fill="none" stroke="rgba(90,60,14,0.7)" strokeWidth={4} />
              <ellipse cx={-rT * 0.25} cy={yT - 6} rx={rT * 0.3} ry={rT * 0.1} fill="#FFFBE6" opacity={0.55} />
              <path d={`M ${-rM} 0 A ${rM} ${rM * k} 0 0 0 ${rM} 0 L ${rM - 3} -22 A ${rM - 3} ${(rM - 3) * k} 0 0 1 ${-rM + 3} -22 Z`} fill={`url(#p${id})`} />
              <path d={`M ${-rM + 3} -22 A ${rM - 3} ${(rM - 3) * k} 0 0 0 ${rM - 3} -22`} stroke="#FFF2C0" strokeWidth={3} fill="none" opacity={0.8} />
              <path d={`M ${-rM} 0 A ${rM} ${rM * k} 0 0 0 ${rM} 0`} stroke="#2A1A06" strokeWidth={3} fill="none" />
              {text ? (
                <g>
                  <text fontFamily={FONT.display} fontWeight={650} fontSize={fs} letterSpacing="-0.01em" fill="#FFE9A8" opacity={0.7} transform="translate(0 2)">
                    <textPath href={`#a${id}`} startOffset="50%" textAnchor="middle">
                      {text}
                    </textPath>
                  </text>
                  <text fontFamily={FONT.display} fontWeight={650} fontSize={fs} letterSpacing="-0.01em" fill={SS.engrave}>
                    <textPath href={`#a${id}`} startOffset="50%" textAnchor="middle">
                      {text}
                    </textPath>
                  </text>
                </g>
              ) : null}
            </>
          )}
          {shade > 0 && prop ? <path d={g.body} fill="#000000" opacity={shade} /> : null}
        </svg>
      </div>
    </div>
  );
};

export const Spill: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) =>
  a <= 0 ? null : (
    <div style={{ position: "absolute", left: x - 300, top: y - 70, width: 600, height: 150, borderRadius: "50%", background: `radial-gradient(ellipse, rgba(255,226,140,${0.8 * a}) 0%, rgba(255,196,90,${0.4 * a}) 38%, rgba(255,170,60,0) 70%)` }} />
  );

export const Ball: React.FC<{ x: number; y: number; d?: number; dim?: number; glow?: number; lift?: number }> = ({ x, y, d = 116, dim = 0, glow = 1, lift = 0 }) => {
  const cy = y - d / 2 - 4 - lift;
  const g = glow * (1 - dim);
  return (
    <div style={{ position: "absolute", left: x, top: 0, width: 0, height: 0 }}>
      <div style={{ position: "absolute", left: -d * 1.6, top: y - d * 0.55, width: d * 3.2, height: d * 1.1, borderRadius: "50%", background: `radial-gradient(ellipse, rgba(255,214,120,${0.55 * g}) 0%, rgba(255,190,90,${0.2 * g}) 45%, rgba(0,0,0,0) 72%)` }} />
      <div style={{ position: "absolute", left: -d * 0.55 + 12, top: y - d * 0.12, width: d * 1.1, height: d * 0.26, borderRadius: "50%", background: `rgba(0,0,0,${0.35 + dim * 0.2})` }} />
      <div style={{ position: "absolute", left: -d * 1.8, top: cy - d * 1.8, width: d * 3.6, height: d * 3.6, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,232,160,${0.7 * g}) 0%, rgba(255,190,80,${0.28 * g}) 28%, rgba(255,160,60,0) 62%)` }} />
      <div style={{ position: "absolute", left: -d / 2, top: cy - d / 2, width: d, height: d, borderRadius: "50%", background: "radial-gradient(circle at 34% 30%, #FFFFF4 0%, #FFE9A0 26%, #F7B53A 62%, #A8600C 100%)", boxShadow: `0 0 ${30 * g}px rgba(255,200,90,${0.8 * g})` }} />
      <div style={{ position: "absolute", left: -d / 2, top: cy - d / 2, width: d, height: d, borderRadius: "50%", background: "radial-gradient(circle at 34% 30%, #C9C2BC 0%, #7B6F6A 40%, #3A2F2E 100%)", opacity: dim }} />
    </div>
  );
};

export const BallLabel: React.FC<{ f: number; at: number; x: number; y: number; text?: string; outAt?: number }> = ({ f, at, x, y, text = "reputation", outAt = 1e9 }) => {
  const p = tween(f, at, at + 16);
  const o = 1 - tween(f, outAt, outAt + 8, EASE.in);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x - 300, top: y, width: 600, textAlign: "center", opacity: o }}>
      <div style={{ display: "inline-block", clipPath: `inset(-20% ${(1 - p) * 100}% -20% 0)`, fontFamily: FONT.serif, fontStyle: "italic", fontSize: 92, lineHeight: 1, color: SS.gold, textShadow: "3px 5px 0 rgba(0,0,0,0.35), 0 0 24px rgba(255,200,90,0.35)" }}>{text}</div>
    </div>
  );
};

export const FeltFolds: React.FC<{ items: { x: number; y: number; vx: number }[]; strength?: number }> = ({ items, strength = 1 }) => (
  <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {items.map((it, i) => {
      const a = Math.min(1, Math.abs(it.vx) / 30) * strength;
      if (a < 0.03) return null;
      const dir = Math.sign(it.vx);
      return (
        <g key={i} opacity={a}>
          {[0, 1, 2].map((n) => {
            const fx = it.x + dir * (CUP.w * 0.5 + 18 + n * 26);
            const h = 46 - n * 10;
            return (
              <g key={n}>
                <path d={`M ${fx - dir * 14} ${it.y - h} Q ${fx + dir * 10} ${it.y} ${fx - dir * 14} ${it.y + h}`} stroke="rgba(0,0,0,0.42)" strokeWidth={7 - n * 1.5} fill="none" strokeLinecap="round" />
                <path d={`M ${fx - dir * 22} ${it.y - h} Q ${fx + dir * 2} ${it.y} ${fx - dir * 22} ${it.y + h}`} stroke="rgba(150,230,170,0.28)" strokeWidth={4} fill="none" strokeLinecap="round" />
              </g>
            );
          })}
          <path d={`M ${it.x - dir * CUP.w * 0.5} ${it.y + 8} L ${it.x - dir * (CUP.w * 0.5 + 120 * a)} ${it.y + 14}`} stroke="rgba(0,0,0,0.3)" strokeWidth={5} strokeLinecap="round" />
        </g>
      );
    })}
  </svg>
);

export const TableRipple: React.FC<{ y: number; amp: number; f: number }> = ({ y, amp, f }) => {
  if (amp < 0.02) return null;
  const rows = [-150, 120, 260];
  return (
    <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {rows.map((dy, i) => {
        const pts = Array.from({ length: 23 }, (_, k) => {
          const x = -60 + k * 55;
          const yy = y + dy + Math.sin(k * 0.9 + f * 0.9 + i) * 9 * amp;
          return `${x} ${yy}`;
        });
        return (
          <g key={i} opacity={amp * 0.8}>
            <path d={`M ${pts.join(" L ")}`} stroke="rgba(0,0,0,0.25)" strokeWidth={6} fill="none" strokeLinejoin="round" />
            <path d={`M ${pts.join(" L ")}`} stroke="rgba(160,235,180,0.16)" strokeWidth={3} fill="none" transform="translate(0 -6)" strokeLinejoin="round" />
          </g>
        );
      })}
    </svg>
  );
};

export type Pose = "grip" | "open" | "rest";

const HandShape: React.FC<{ pose: Pose; side: 1 | -1 }> = ({ pose, side }) => {
  const tx = -side;
  if (pose === "open") {
    const fingers = [
      { x: -42, l: 92, a: 16 },
      { x: -14, l: 108, a: 5 },
      { x: 14, l: 104, a: -5 },
      { x: 40, l: 84, a: -15 },
    ];
    return (
      <g>
        <g transform={`rotate(${tx * -48} ${tx * 52} 40)`}>
          <rect x={tx * 52 - 22} y={30} width={44} height={108} rx={22} fill={SS.palm} stroke={SS.skinDeep} strokeWidth={4} />
        </g>
        {fingers.map((fg, i) => (
          <g key={i} transform={`rotate(${fg.a} ${fg.x} 118)`}>
            <rect x={fg.x - 15} y={104} width={30} height={fg.l + 14} rx={15} fill={SS.palm} stroke={SS.skinDeep} strokeWidth={4} />
            <path d={`M ${fg.x - 9} ${104 + fg.l * 0.55} Q ${fg.x} ${110 + fg.l * 0.55} ${fg.x + 9} ${104 + fg.l * 0.55}`} stroke={SS.skinDeep} strokeWidth={2.5} fill="none" opacity={0.6} />
          </g>
        ))}
        <path d="M -62 0 C -72 46 -68 96 -58 130 L 58 130 C 68 96 72 46 62 0 Z" fill={SS.palm} stroke={SS.skinDeep} strokeWidth={4} />
        <path d="M -40 70 Q 0 92 44 64" stroke={SS.skinDeep} strokeWidth={3} fill="none" opacity={0.55} />
        <path d="M -34 100 Q 6 112 40 98" stroke={SS.skinDeep} strokeWidth={3} fill="none" opacity={0.45} />
      </g>
    );
  }
  const curl = pose === "grip" ? 1 : 0.55;
  const fingers = [-45, -15, 15, 45];
  return (
    <g>
      <g transform={`rotate(${tx * -22} ${tx * 56} 30)`}>
        <rect x={tx * 56 - 20} y={20} width={40} height={96} rx={20} fill={SS.skin} stroke={SS.skinDeep} strokeWidth={4} />
      </g>
      {fingers.map((fx, i) => (
        <g key={i}>
          <rect x={fx - 15} y={100} width={30} height={40 + 34 * curl - Math.abs(fx) * 0.25} rx={15} fill={SS.skin} stroke={SS.skinDeep} strokeWidth={4} />
          <path d={`M ${fx - 10} ${126} Q ${fx} ${131} ${fx + 10} ${126}`} stroke={SS.skinDeep} strokeWidth={2.5} fill="none" opacity={0.6} />
        </g>
      ))}
      <path d="M -62 0 C -70 40 -66 92 -58 118 C -20 128 20 128 58 118 C 66 92 70 40 62 0 Z" fill={SS.skin} stroke={SS.skinDeep} strokeWidth={4} />
      <path d="M -50 10 C -54 40 -50 70 -40 96" stroke="#E8B48C" strokeWidth={10} fill="none" opacity={0.5} strokeLinecap="round" />
      {fingers.map((fx, i) => (
        <circle key={i} cx={fx} cy={110} r={5} fill={SS.skinDeep} opacity={0.35} />
      ))}
    </g>
  );
};

export const Hand: React.FC<{ x: number; y: number; side: 1 | -1; pose?: Pose; reach?: number; open?: number; shoulder?: { x: number; y: number } }> = ({ x, y, side, pose = "grip", open = 0, shoulder }) => {
  const S = shoulder ?? { x: x + side * 240, y: y - 1500 };
  const dx = x - S.x;
  const dy = y - S.y;
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  const reachIn = pose === "open" || open > 0.5 ? 150 : 140;
  const wx = x - ux * reachIn;
  const wy = y - uy * reachIn;
  const deg = (Math.atan2(uy, ux) * 180) / Math.PI - 90;
  const armL = Math.hypot(wx - S.x, wy - S.y);
  const showOpen = open > 0.5 || pose === "open";
  const swap = 1 - Math.abs(open - 0.5) * 2;
  return (
    <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <g transform={`translate(${wx + 16} ${wy + 22}) rotate(${deg})`} opacity={0.2}>
        <path d={`M -66 -30 L 66 -30 L 100 ${-armL} L -100 ${-armL} Z`} fill="#000" />
        <ellipse cx={0} cy={70} rx={80} ry={90} fill="#000" />
      </g>
      <g transform={`translate(${wx} ${wy}) rotate(${deg})`}>
        <path d={`M -68 -40 L 68 -40 L 104 ${-armL} L -104 ${-armL} Z`} fill={SS.sleeve} />
        <path d={`M ${-side * 50} -44 L ${-side * 78} ${-armL}`} stroke={SS.sleeveLight} strokeWidth={14} opacity={0.55} />
        <path d={`M ${side * 58} -44 L ${side * 92} ${-armL}`} stroke="#0A0B10" strokeWidth={16} opacity={0.6} />
        <rect x={-70} y={-64} width={140} height={30} rx={8} fill="#11131B" />
        <rect x={-62} y={-40} width={124} height={50} rx={12} fill={SS.cuff} />
        <rect x={-62} y={-40} width={124} height={12} rx={6} fill="rgba(0,0,0,0.12)" />
        <circle cx={side * -34} cy={-14} r={11} fill={SS.gold} stroke={SS.goldDeep} strokeWidth={3} />
        <g transform={`scale(${1 - swap * 0.08})`}>
          <HandShape pose={showOpen ? "open" : pose} side={side} />
        </g>
      </g>
    </svg>
  );
};

export const SpamTin: React.FC<{ x: number; y: number; open?: number; ball?: number; dim?: number; w?: number }> = ({ x, y, open = 0, ball = 1, dim = 0, w = 290 }) => {
  const id = uid(useId());
  const r = w / 2;
  const ry = r * 0.36;
  const side = 132;
  const sy = 1 - open * 2.5;
  const inner = sy < 0;
  const lid = (
    <g transform={`translate(0 ${-ry}) scale(1 ${sy}) translate(0 ${ry})`}>
            <ellipse cx={0} cy={6} rx={r + 4} ry={ry + 2} fill={inner ? "#8E8B84" : "#7E1712"} />
            <ellipse cx={0} cy={0} rx={r + 4} ry={ry + 2} fill={inner ? `url(#m${id})` : "#C42A24"} />
            {inner ? <ellipse cx={0} cy={0} rx={r - 6} ry={ry - 6} fill="none" stroke="#B02520" strokeWidth={10} /> : null}
            {inner ? null : (
              <>
                <ellipse cx={0} cy={0} rx={r - 22} ry={ry - 10} fill="none" stroke={SS.cream} strokeWidth={5} />
                <ellipse cx={-r * 0.35} cy={-ry * 0.35} rx={r * 0.3} ry={ry * 0.22} fill="#FFFFFF" opacity={0.25} />
              </>
            )}
          </g>
  );
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
      <div style={{ position: "absolute", left: -r * 1.05 + 26, top: side - ry * 0.4, width: r * 2.3, height: ry * 2.4, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 70%)" }} />
      <svg width={w + 80} height={600} viewBox={`${-r - 40} -460 ${w + 80} 600`} style={{ position: "absolute", left: -r - 40, top: -460, overflow: "visible" }}>
        <defs>
          <linearGradient id={`s${id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#5E0D0A" />
            <stop offset="0.2" stopColor="#D2302A" />
            <stop offset="0.3" stopColor="#FF8A76" />
            <stop offset="0.4" stopColor="#D2302A" />
            <stop offset="0.85" stopColor="#7E1712" />
            <stop offset="1" stopColor="#4A0906" />
          </linearGradient>
          <linearGradient id={`m${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#D8D5CE" />
            <stop offset="0.5" stopColor="#8F8B84" />
            <stop offset="1" stopColor="#4E4B47" />
          </linearGradient>
          <radialGradient id={`g${id}`}>
            <stop offset="0" stopColor="#FFE7A0" stopOpacity={0.9 * (1 - dim)} />
            <stop offset="1" stopColor="#FFB040" stopOpacity={0} />
          </radialGradient>
        </defs>
        {inner ? lid : null}
        <path d={`M ${-r} 0 L ${-r} ${side} A ${r} ${ry} 0 0 0 ${r} ${side} L ${r} 0 Z`} fill={`url(#s${id})`} />
        <path d={`M ${-r} ${side - 6} A ${r} ${ry} 0 0 0 ${r} ${side - 6}`} stroke="#3A0604" strokeWidth={4} fill="none" />
        <text x={0} y={side - 18} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={76} letterSpacing="0.06em" fill={SS.cream}>
          SPAM
        </text>
        {open > 0.05 ? (
          <>
            <ellipse cx={0} cy={0} rx={r - 6} ry={ry - 4} fill="#1C0D0A" />
            <ellipse cx={0} cy={0} rx={r - 6} ry={ry - 4} fill="none" stroke="#D8D4CC" strokeWidth={6} />
            {ball > 0 ? (
              <>
                <circle cx={0} cy={-34} r={150} fill={`url(#g${id})`} opacity={ball} />
                <circle cx={0} cy={-30} r={56} fill="#F7B53A" opacity={ball} />
                <circle cx={0} cy={-30} r={56} fill={`url(#g${id})`} opacity={ball} />
                <circle cx={-18} cy={-50} r={18} fill="#FFFBE6" opacity={ball * (1 - dim * 0.7)} />
                <circle cx={0} cy={-30} r={56} fill="#6B5F5C" opacity={ball * dim * 0.85} />
              </>
            ) : null}
            <path d={`M ${-r + 3} 0 A ${r - 3} ${ry - 2} 0 0 0 ${r - 3} 0`} stroke="#D2302A" strokeWidth={8} fill="none" />
          </>
        ) : null}
        {inner ? null : lid}
      </svg>
    </div>
  );
};

export const ReplyCard: React.FC<{ name: string; initials: string; text: string; tone?: string; w?: number; glow?: number }> = ({ name, initials, text, tone = "#2E6CA8", w = 680, glow = 1 }) => (
  <div
    style={{
      width: w,
      borderRadius: 26,
      background: SS.cream,
      border: `5px solid ${SS.green}`,
      boxShadow: `0 0 ${60 * glow}px rgba(40,220,120,${0.6 * glow}), 10px 16px 30px rgba(0,0,0,0.45)`,
      padding: "28px 34px 32px",
      boxSizing: "border-box",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <div style={{ width: 82, height: 82, borderRadius: 41, background: tone, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 700, fontSize: 36 }}>{initials}</div>
      <div style={{ flex: 1, fontFamily: FONT.ui, fontWeight: 700, fontSize: 44, color: SS.ink, letterSpacing: "-0.015em" }}>{name}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, background: SS.green, color: "#fff", borderRadius: 40, padding: "8px 20px 8px 14px", fontFamily: FONT.ui, fontWeight: 700, fontSize: 38 }}>
        <svg width={30} height={30} viewBox="0 0 30 30">
          <path d="M 6 16 L 12 22 L 25 8" stroke="#fff" strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Reply
      </div>
    </div>
    <div style={{ marginTop: 20, fontFamily: FONT.ui, fontWeight: 600, fontSize: 48, lineHeight: 1.18, color: SS.ink, letterSpacing: "-0.02em" }}>{text}</div>
  </div>
);

export const MailinfraPlate: React.FC<{ f: number; at: number; rows: string[]; outAt?: number; w?: number }> = ({ f, at, rows, outAt = 1e9, w = 900 }) => {
  const p = settle(f, at);
  const o = tween(f, outAt, outAt + 9, EASE.in);
  if (f < at - 1 || o >= 1) return null;
  return (
    <div
      style={{
        width: w,
        borderRadius: 30,
        padding: 12,
        background: "linear-gradient(180deg, #F7DB90 0%, #C99A3E 50%, #8E6418 100%)",
        boxShadow: "14px 22px 40px rgba(0,0,0,0.55), inset 0 2px 0 rgba(255,255,255,0.6)",
        transform: `translateY(${(1 - p) * 60 - o * 80}px) scale(${0.94 + p * 0.06})`,
        opacity: Math.min(1, p * 2) * (1 - o),
      }}
    >
      <div style={{ borderRadius: 22, background: SS.cream, padding: "34px 44px 30px", boxShadow: "inset 0 0 0 3px rgba(138,100,24,0.5)" }}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ height: 74, display: "block" }} />
        <div style={{ height: 3, background: "rgba(138,100,24,0.35)", margin: "26px 0 18px" }} />
        {rows.map((r, i) => {
          const q = settle(f, at + 6 + i * 4);
          return (
            <div key={r} style={{ display: "flex", alignItems: "center", gap: 22, padding: "12px 0", opacity: Math.min(1, q * 1.5), transform: `translateX(${(1 - q) * 30}px)` }}>
              <div style={{ width: 54, height: 54, borderRadius: 27, background: SS.green, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <svg width={32} height={32} viewBox="0 0 30 30">
                  <path d="M 6 16 L 12 22 L 25 8" stroke="#fff" strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 46, color: SS.ink, letterSpacing: "-0.02em" }}>{r}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const GoldLetters: React.FC<{ f: number; at: number; text: string; x: number; y: number; size: number; serif?: boolean; dur?: number; w?: number }> = ({ f, at, text, x, y, size, serif = false, dur = 18, w = 1000 }) => {
  const p = tween(f, at, at + dur, EASE.inOut);
  if (p <= 0) return null;
  const style: CSSProperties = {
    fontFamily: serif ? FONT.serif : FONT.display,
    fontStyle: serif ? "italic" : "normal",
    fontWeight: serif ? 400 : 700,
    fontSize: size,
    letterSpacing: serif ? "-0.01em" : "-0.045em",
    lineHeight: 1.04,
    color: SS.gold,
    whiteSpace: "nowrap",
    textShadow: `0 ${size * 0.025}px 0 ${SS.goldDeep}, ${size * 0.04}px ${size * 0.07}px ${size * 0.1}px rgba(0,0,0,0.5)`,
  };
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, textAlign: "center" }}>
      <div style={{ position: "relative", display: "inline-block", clipPath: `inset(-30% ${(1 - p) * 100}% -30% -5%)` }}>
        <div style={style}>{text}</div>
      </div>
      {p > 0 && p < 1 ? <Sparkle x={(w + 0) / 2 - 0 + (p - 0.5) * size * text.length * 0.5} y={size * 0.5} s={size / 140} /> : null}
    </div>
  );
};

const Sparkle: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg width={1} height={1} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
    <circle cx={0} cy={0} r={40 * s} fill="rgba(255,230,150,0.35)" />
    <path d={`M 0 ${-46 * s} L ${8 * s} ${-8 * s} L ${46 * s} 0 L ${8 * s} ${8 * s} L 0 ${46 * s} L ${-8 * s} ${8 * s} L ${-46 * s} 0 L ${-8 * s} ${-8 * s} Z`} fill="#FFF6D8" />
  </svg>
);

export const GoldRule: React.FC<{ f: number; at: number; x: number; y: number; w: number }> = ({ f, at, x, y, w }) => {
  const p = tween(f, at, at + 16, EASE.inOut);
  return <div style={{ position: "absolute", left: x - w / 2, top: y, width: w * p, height: 9, borderRadius: 5, background: SS.gold, boxShadow: `0 2px 0 ${SS.goldDeep}, 4px 8px 10px rgba(0,0,0,0.4)` }} />;
};

export const SpotHaze: React.FC<{ f: number; strength?: number }> = ({ f, strength = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(118deg, rgba(255,214,150,0.1) 0%, rgba(255,214,150,0.03) 34%, rgba(255,214,150,0) 52%)", opacity: strength }} />
    {Array.from({ length: 16 }, (_, i) => {
      const x = (random(`mx${i}`) * 900 + f * (0.25 + random(`mv${i}`) * 0.4)) % 1000;
      const y = (random(`my${i}`) * 1100 + f * 0.18 * (random(`mw${i}`) - 0.3)) % 1100;
      const r = 2 + random(`mr${i}`) * 3;
      return <div key={i} style={{ position: "absolute", left: x * 0.75, top: y * 0.85, width: r * 2, height: r * 2, borderRadius: "50%", background: "rgba(255,236,190,0.5)", opacity: strength * (0.4 + 0.4 * Math.sin(f * 0.05 + i)) }} />;
    })}
  </AbsoluteFill>
);

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[]; y?: number };

export const FeltCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1206 }) => {
  const line = lines.find((l) => f >= l.from && f < l.to);
  if (!line) return null;
  const p = tween(f, line.from, line.from + 5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: line.y ?? y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div
        style={{
          maxWidth: 960,
          ...({ textWrap: "balance" } as CSSProperties),
          padding: "14px 30px 16px",
          borderRadius: 22,
          background: "rgba(10,22,15,0.94)",
          border: "2px solid rgba(235,197,108,0.55)",
          boxShadow: "6px 10px 24px rgba(0,0,0,0.45)",
          fontFamily: FONT.ui,
          fontWeight: 650,
          fontSize: 56,
          letterSpacing: "-0.015em",
          lineHeight: 1.15,
          textAlign: "center",
        }}
      >
        {line.words.map((w, i) => (
          <span key={i} style={{ color: f >= w.at - 1 ? SS.cream : "rgba(247,240,224,0.34)" }}>
            {w.text}
            {i < line.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

export type Swap = { a: number; b: number; at: number; dur: number };
export type Slot = { x: number; y: number };

export const shuffleState = (f: number, swaps: Swap[], n: number) => {
  const order = Array.from({ length: n }, (_, i) => i);
  for (const sw of swaps) {
    if (f >= sw.at + sw.dur) {
      const t = order[sw.a]!;
      order[sw.a] = order[sw.b]!;
      order[sw.b] = t;
    }
  }
  return order;
};

export const itemPos = (f: number, item: number, swaps: Swap[], slots: Slot[], arc = 70) => {
  const order = Array.from({ length: slots.length }, (_, i) => i);
  for (const sw of swaps) {
    if (f < sw.at) break;
    const ia = order[sw.a]!;
    const ib = order[sw.b]!;
    if (f < sw.at + sw.dur) {
      if (item === ia || item === ib) {
        const from = item === ia ? sw.a : sw.b;
        const to = item === ia ? sw.b : sw.a;
        const p = EASE.inOut((f - sw.at) / sw.dur);
        const sa = slots[from]!;
        const sb = slots[to]!;
        const front = item === ia ? 1 : -1;
        const bump = Math.sin(Math.PI * p);
        return { x: lerp(sa.x, sb.x, p), y: lerp(sa.y, sb.y, p) + front * arc * bump, s: 1 + front * 0.07 * bump, depth: front * bump };
      }
    } else {
      order[sw.a] = ib;
      order[sw.b] = ia;
    }
  }
  const slot = order.indexOf(item);
  const sl = slots[slot]!;
  return { x: sl.x, y: sl.y, s: 1, depth: 0 };
};
