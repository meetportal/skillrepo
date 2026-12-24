import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const T = {
  room: "#09040A",
  velvet: "#3A1440",
  gold: "#E2B65A",
  goldLight: "#FBEAB0",
  goldDeep: "#8A5E17",
  parch: "#F1E2C0",
  parchDeep: "#D9C397",
  sepia: "#3B2614",
  night: "#101A40",
  nightDeep: "#070C24",
  red: "#FF4433",
  redDeep: "#8E120E",
  green: "#23B866",
  greenDeep: "#127A43",
  wax: "#F3E7CF",
  flame: "#FFC560",
  brand: "#2870BC",
  ink: "#1F1610",
  wood: "#3E2114",
};

export type Kind = "main" | "try" | "get" | "email";

export const DOMAIN: Record<Kind, string> = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

export const CARD = { w: 900, h: 1500, art: { x: 50, y: 200, w: 800, h: 760 } };

export type Cam = { x: number; y: number; zoom: number; tilt: number; yaw: number; sy: number };
export type CamKey = { at: number; dur?: number; ease?: (t: number) => number; cam: Partial<Cam> };

export const SY = 1020;
export const TILT = 8;
const PERSP = 2400;

export const focus = (wx: number, wy: number, zoom: number, screenY = SY, yaw = 0): Cam => ({ x: wx, y: wy + (SY - screenY) / zoom, zoom, tilt: TILT, yaw, sy: SY });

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

export const World: React.FC<{ cam: Cam; shake?: { x: number; y: number; r: number }; children?: ReactNode }> = ({ cam, shake = { x: 0, y: 0, r: 0 }, children }) => (
  <AbsoluteFill style={{ background: T.room, overflow: "hidden" }}>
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

export const Place: React.FC<{ x: number; y: number; rot?: number; s?: number; o?: number; children: ReactNode }> = ({ x, y, rot = 0, s = 1, o = 1, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transform: `rotate(${rot}deg) scale(${s})`, opacity: o }}>
    <div style={{ position: "absolute", left: 0, top: 0, transform: "translate(-50%, -50%)" }}>{children}</div>
  </div>
);

const cache = new Map<string, string>();

const texture = (key: string, size: number, pixel: (x: number, y: number) => [number, number, number]) => {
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
      const [r, g, b] = pixel(x, y);
      img.data[i] = r;
      img.data[i + 1] = g;
      img.data[i + 2] = b;
      img.data[i + 3] = 255;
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

const velvetURL = () =>
  texture("velvet", 640, (x, y) => {
    const s = 640;
    const fold = smooth((x / s) * 3 + smooth((x / s) * 2, (y / s) * 2, 2, 3) * 1.4, (y / s) * 3, 3, 4);
    const crush = smooth((x / s) * 14, (y / s) * 14, 14, 6) * 0.6 + smooth((x / s) * 40, (y / s) * 40, 40, 7) * 0.4;
    const pile = hash(x, y, 9);
    const t = 0.58 + fold * 0.42 + (crush - 0.5) * 0.24 + (pile - 0.5) * 0.12;
    return [58 * t, 20 * t, 64 * t];
  });

const parchURL = () =>
  texture("parch", 384, (x, y) => {
    const s = 384;
    const a = smooth((x / s) * 4, (y / s) * 4, 4, 2) * 0.6 + smooth((x / s) * 16, (y / s) * 16, 16, 3) * 0.4;
    const f = hash(x, y, 13);
    const t = 0.9 + (a - 0.5) * 0.14 + (f - 0.5) * 0.06;
    return [241 * t, 226 * t, 192 * t];
  });

const woodURL = () =>
  texture("lidwood", 512, (x, y) => {
    const s = 512;
    const warp = smooth((x / s) * 2, (y / s) * 6, 2, 4) * 1.5 + smooth((x / s) * 8, (y / s) * 20, 8, 5) * 0.4;
    const ring = Math.sin((x / s) * 18 + warp * 6) * 0.5 + 0.5;
    const streak = smooth((x / s) * 120, (y / s) * 4, 120, 7);
    const t = 0.55 + ring * 0.2 + (streak - 0.5) * 0.3;
    return [110 * t, 60 * t, 34 * t];
  });

export const Velvet: React.FC = () => (
  <>
    <div style={abs(-3600, -3200, 9200, 9200, { backgroundImage: `url(${velvetURL()})`, backgroundSize: "1100px 1100px" })} />
    <div style={abs(-1720, -420, 3440, 2260, { border: "6px solid rgba(226,182,90,0.42)", borderRadius: 40, boxShadow: "inset 0 0 0 22px rgba(0,0,0,0), inset 0 0 0 28px rgba(226,182,90,0.22)" })} />
  </>
);

export const LightPool: React.FC<{ x: number; y: number; r?: number; warm?: number }> = ({ x, y, r = 2400, warm = 0.14 }) => (
  <div style={abs(-3600, -3200, 9200, 9200, { pointerEvents: "none", background: `radial-gradient(circle ${r}px at ${x + 3600}px ${y + 3200}px, rgba(255,196,120,${warm}) 0%, rgba(30,10,20,0) 38%, rgba(10,3,8,0.5) 75%, rgba(6,2,5,0.85) 100%)` })} />
);

const GoldDefs: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFF2C2" />
      <stop offset="0.3" stopColor="#E9C46A" />
      <stop offset="0.62" stopColor="#B8862C" />
      <stop offset="1" stopColor="#F1D58A" />
    </linearGradient>
    <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#7A5216" />
      <stop offset="0.3" stopColor="#F0CF7A" />
      <stop offset="0.55" stopColor="#C79536" />
      <stop offset="1" stopColor="#5E3E0E" />
    </linearGradient>
  </defs>
);

const Sparkle: React.FC<{ x: number; y: number; r: number; fill: string; o?: number }> = ({ x, y, r, fill, o = 1 }) => (
  <path d={`M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z`} fill={fill} opacity={o} />
);

const STARS = Array.from({ length: 44 }, (_, i) => ({ x: random(`sx${i}`) * 800, y: random(`sy${i}`) * 520, r: 4 + random(`sr${i}`) * 9, ph: random(`sp${i}`) * 6 }));

const Sky: React.FC<{ id: string; f: number; top: string; bottom: string; count?: number }> = ({ id, f, top, bottom, count = 44 }) => (
  <>
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={top} />
        <stop offset="1" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect width={800} height={760} fill={`url(#${id}-sky)`} />
    {STARS.slice(0, count).map((s, i) => (
      <Sparkle key={i} x={s.x} y={s.y} r={s.r} fill={`url(#${id}-gold)`} o={0.55 + 0.45 * Math.sin(f * 0.08 + s.ph)} />
    ))}
  </>
);

export const Envelope: React.FC<{ x: number; y: number; w: number; rot?: number; o?: number; paper?: string; line?: string; seal?: string }> = ({ x, y, w, rot = 0, o = 1, paper = "#F6E9C9", line = "#8A5E17", seal }) => {
  const h = w * 0.66;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      <rect x={-w / 2 + 3} y={-h / 2 + 5} width={w} height={h} rx={w * 0.06} fill="rgba(0,0,0,0.35)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.06} fill={paper} stroke={line} strokeWidth={Math.max(2, w * 0.04)} />
      <path d={`M ${-w / 2 + w * 0.04} ${-h / 2 + h * 0.06} L 0 ${h * 0.08} L ${w / 2 - w * 0.04} ${-h / 2 + h * 0.06}`} fill="none" stroke={line} strokeWidth={Math.max(2, w * 0.04)} strokeLinejoin="round" />
      {seal ? <circle cx={0} cy={h * 0.08} r={w * 0.12} fill={seal} /> : null}
    </g>
  );
};

const reveal = (p: number): CSSProperties => ({ clipPath: `inset(-20% ${(1 - Math.max(0, Math.min(1, p))) * 100}% -20% -4%)` });

export const CardBack: React.FC<{ glow?: number; f: number }> = ({ glow = 0, f }) => (
  <div style={abs(0, 0, CARD.w, CARD.h, { borderRadius: 34, background: T.night, overflow: "hidden", boxShadow: "inset 0 0 0 14px #0A1030" })}>
    <svg width={CARD.w} height={CARD.h} viewBox={`0 0 ${CARD.w} ${CARD.h}`} style={{ position: "absolute", left: 0, top: 0 }}>
      <GoldDefs id="cb" />
      <defs>
        <pattern id="cb-dots" width="60" height="60" patternUnits="userSpaceOnUse">
          <circle cx="30" cy="30" r="3" fill="#C9A24C" opacity="0.4" />
          <circle cx="0" cy="0" r="2" fill="#C9A24C" opacity="0.25" />
        </pattern>
        <radialGradient id="cb-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE7A0" stopOpacity={0.55 * glow} />
          <stop offset="1" stopColor="#FFE7A0" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={40} y={40} width={820} height={1420} rx={22} fill="url(#cb-dots)" />
      <rect x={40} y={40} width={820} height={1420} rx={22} fill="none" stroke="url(#cb-gold)" strokeWidth={8} />
      <rect x={70} y={70} width={760} height={1360} rx={14} fill="none" stroke="url(#cb-gold)" strokeWidth={3} />
      <circle cx={450} cy={750} r={420} fill="url(#cb-halo)" />
      <g transform="translate(450 750)">
        {Array.from({ length: 24 }, (_, i) => (
          <path key={i} d={i % 2 ? "M -10 -210 L 0 -300 L 10 -210 Z" : "M -16 -210 L 0 -360 L 16 -210 Z"} fill="url(#cb-gold)" transform={`rotate(${i * 15 + Math.sin(f * 0.02) * 2})`} />
        ))}
        <circle r={200} fill={T.night} stroke="url(#cb-gold)" strokeWidth={10} />
        <path d="M -150 0 Q 0 -120 150 0 Q 0 120 -150 0 Z" fill="#0A1030" stroke="url(#cb-gold)" strokeWidth={9} />
        <circle r={58} fill="url(#cb-gold)" />
        <circle r={26} fill={T.nightDeep} />
        <circle cx={-14} cy={-14} r={9} fill="#FFF6D8" opacity={0.8 + 0.2 * glow} />
      </g>
      {[
        [150, 170, 1],
        [750, 170, -1],
        [150, 1330, 1],
        [750, 1330, -1],
      ].map(([x, y, d], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${d} 1)`}>
          <circle r={46} fill="url(#cb-gold)" />
          <circle cx={18} cy={-8} r={42} fill={T.night} />
        </g>
      ))}
      <Sparkle x={450} y={230} r={34} fill="url(#cb-gold)" />
      <Sparkle x={450} y={1270} r={34} fill="url(#cb-gold)" />
    </svg>
  </div>
);

export const CardFace: React.FC<{ title: string; place: string; titleSize?: number; children?: ReactNode; titleGlow?: number }> = ({ title, place, titleSize = 104, children, titleGlow = 0 }) => (
  <div style={abs(0, 0, CARD.w, CARD.h, { borderRadius: 34, overflow: "hidden", backgroundImage: `url(${parchURL()})`, backgroundSize: "480px 480px" })}>
    <svg width={CARD.w} height={CARD.h} viewBox={`0 0 ${CARD.w} ${CARD.h}`} style={{ position: "absolute", left: 0, top: 0 }}>
      <GoldDefs id="cf" />
      <rect x={18} y={18} width={864} height={1464} rx={24} fill="none" stroke="url(#cf-gold)" strokeWidth={10} />
      <rect x={34} y={34} width={832} height={1432} rx={18} fill="none" stroke="#8A5E17" strokeWidth={2.5} />
      <path d="M 70 40 L 830 40 L 862 105 L 830 170 L 70 170 L 38 105 Z" fill={T.night} stroke="url(#cf-gold)" strokeWidth={6} />
      <rect x={CARD.art.x - 8} y={CARD.art.y - 8} width={CARD.art.w + 16} height={CARD.art.h + 16} rx={10} fill="url(#cf-gold)" />
      <path d="M 120 1150 Q 450 990 780 1150" fill="none" stroke="url(#cf-gold)" strokeWidth={6} />
      <path d="M 160 1160 Q 450 1030 740 1160" fill="none" stroke="#8A5E17" strokeWidth={2.5} />
      <Sparkle x={450} y={1060} r={30} fill="url(#cf-gold)" />
      <Sparkle x={300} y={1100} r={14} fill="url(#cf-gold)" />
      <Sparkle x={600} y={1100} r={14} fill="url(#cf-gold)" />
      <path d="M 150 1385 L 750 1385" stroke="url(#cf-gold)" strokeWidth={5} />
      {[110, 790].map((x) => (
        <g key={x} transform={`translate(${x} 1385)`}>
          <circle r={18} fill="url(#cf-gold)" />
          <circle r={8} fill={T.parch} />
        </g>
      ))}
    </svg>
    <div style={abs(70, 40, 760, 130, { display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.serif, fontSize: titleSize, letterSpacing: "0.08em", color: T.goldLight, lineHeight: 1, paddingTop: 10, textShadow: titleGlow > 0 ? `0 0 ${30 * titleGlow}px rgba(255,220,140,${titleGlow})` : "none" })}>{title}</div>
    <div style={abs(CARD.art.x, CARD.art.y, CARD.art.w, CARD.art.h, { overflow: "hidden", borderRadius: 4 })}>{children}</div>
    <div style={abs(0, 1200, CARD.w, 130, { textAlign: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: 104, color: T.sepia, lineHeight: 1 })}>{place}</div>
  </div>
);

export const TarotCard: React.FC<{ f: number; flip?: number; face?: ReactNode; lift?: number; glow?: number; shadow?: number }> = ({ f, flip = 0, face, lift = 0, glow = 0, shadow = 1 }) => {
  const sx = Math.max(0.002, Math.abs(Math.cos(Math.PI * flip)));
  const up = Math.sin(Math.PI * Math.max(0, Math.min(1, flip))) + lift;
  const showFace = flip >= 0.5;
  return (
    <div style={{ position: "relative", width: CARD.w, height: CARD.h }}>
      <div style={abs(18 + up * 40, 26 + up * 56, CARD.w, CARD.h, { borderRadius: 34, background: `rgba(0,0,0,${0.55 * shadow})`, filter: `blur(${18 + up * 14}px)`, transform: `scaleX(${sx})` })} />
      <div style={abs(0, 0, CARD.w, CARD.h, { transform: `scaleX(${sx}) scale(${1 + 0.06 * up})`, transformOrigin: "50% 50%" })}>
        {showFace && face ? face : <CardBack f={f} glow={glow} />}
        <div style={abs(0, 0, CARD.w, CARD.h, { borderRadius: 34, background: "linear-gradient(135deg, rgba(255,240,200,0.16) 0%, rgba(255,240,200,0) 40%, rgba(0,0,0,0.16) 100%)", pointerEvents: "none" })} />
      </div>
    </div>
  );
};

export type TowerState = { f: number; stream: number[]; plaque: number; strike: number; fall: number; spam: number; invoice: number; invoiceLand: number };

const WINDOWS = [
  { x: 400, y: 300 },
  { x: 400, y: 400 },
  { x: 400, y: 500 },
];

const STREAM = Array.from({ length: 12 }, (_, i) => {
  const left = i % 2 === 0;
  const win = WINDOWS[i % 3]!;
  return { sx: left ? -60 : 860, sy: 120 + random(`ts${i}`) * 380, win, cy: 60 + random(`tc${i}`) * 200, rot: (random(`tr${i}`) - 0.5) * 40 };
});

const FALLERS = Array.from({ length: 14 }, (_, i) => ({ x0: 370 + random(`fx${i}`) * 60, y0: 250 + random(`fy${i}`) * 260, x1: 170 + random(`fe${i}`) * 460, delay: random(`fd${i}`) * 0.35, spin: (random(`fs${i}`) - 0.5) * 540 }));

const SPARKS = Array.from({ length: 22 }, (_, i) => ({ x: 340 + random(`kx${i}`) * 120, sp: 0.6 + random(`kv${i}`) * 0.8, ph: random(`kp${i}`), drift: (random(`kd${i}`) - 0.5) * 120 }));

export const TowerArt: React.FC<TowerState> = ({ f, stream, plaque, strike, fall, spam, invoice, invoiceLand }) => {
  const bolt = strike > 0 && strike < 1 ? 1 : 0;
  const flicker = strike > 0 ? (Math.floor(f / 2) % 3 === 0 ? 1 : 0.6) : 0;
  const crownRot = 32 * fall;
  const crownDx = 140 * fall;
  const crownDy = 520 * fall * fall;
  const fire = Math.min(1, fall * 3);
  const winColor = fire > 0 ? `rgba(255,${Math.round(150 - 60 * flicker)},60,1)` : "#FFD27A";
  const iy = 500 + (600 - 500) * invoice;
  const ix = 410 + Math.sin(invoice * Math.PI * 3) * 70 * (1 - invoice) + 290 * invoice;
  const irot = Math.sin(invoice * Math.PI * 4) * 28 * (1 - invoice) + 12 * invoice;
  return (
    <svg width={800} height={760} viewBox="0 0 800 760" style={{ position: "absolute", left: 0, top: 0 }}>
      <GoldDefs id="tw" />
      <defs>
        <radialGradient id="tw-pit" cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor={spam > 0 ? "#FF6A3A" : "#5A1A14"} />
          <stop offset="0.55" stopColor={spam > 0 ? "#C0180E" : "#2A0A08"} />
          <stop offset="1" stopColor="#170404" />
        </radialGradient>
        <radialGradient id="tw-plaque" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE8A0" stopOpacity={0.9 * plaque} />
          <stop offset="1" stopColor="#FFE8A0" stopOpacity={0} />
        </radialGradient>
      </defs>
      <Sky id="tw" f={f} top="#070B26" bottom="#25204E" />
      <g transform="translate(120 112)">
        <circle r={52} fill="url(#tw-gold)" />
        <circle cx={22} cy={-12} r={48} fill="#0B1030" />
      </g>
      <path d="M 0 610 Q 120 560 250 585 Q 330 560 400 575 Q 480 556 560 585 Q 680 560 800 600 L 800 760 L 0 760 Z" fill="#141A38" stroke="url(#tw-gold)" strokeWidth={4} />
      <path d="M 40 650 Q 150 630 230 655 M 570 650 Q 660 628 760 652" stroke="url(#tw-gold)" strokeWidth={3} fill="none" opacity={0.6} />
      <ellipse cx={400} cy={688} rx={310} ry={62} fill="url(#tw-pit)" stroke="url(#tw-gold)" strokeWidth={5} />
      {spam > 0 ? <ellipse cx={400} cy={680} rx={360} ry={110} fill="#FF3A20" opacity={0.18 * spam + 0.08 * Math.sin(f * 0.3)} /> : null}

      <path d="M 335 590 L 350 250 L 450 250 L 465 590 Z" fill="#1E2550" stroke="url(#tw-gold)" strokeWidth={5} />
      {[290, 330, 370, 410, 450, 490, 530, 570].map((y) => (
        <path key={y} d={`M ${344 - (y - 250) * 0.04} ${y} L ${456 + (y - 250) * 0.04} ${y}`} stroke="url(#tw-gold)" strokeWidth={2} opacity={0.55} />
      ))}
      {WINDOWS.map((w, i) => (
        <g key={i}>
          <circle cx={w.x} cy={w.y} r={44} fill={winColor} opacity={0.18 + 0.12 * flicker} />
          <path d={`M ${w.x - 16} ${w.y + 24} L ${w.x - 16} ${w.y - 8} Q ${w.x} ${w.y - 28} ${w.x + 16} ${w.y - 8} L ${w.x + 16} ${w.y + 24} Z`} fill={winColor} stroke="url(#tw-gold)" strokeWidth={3} />
        </g>
      ))}
      <g transform={`translate(${crownDx} ${crownDy}) rotate(${crownRot} 450 250)`}>
        <path d="M 330 250 L 330 196 L 352 196 L 352 176 L 378 176 L 378 196 L 400 196 L 400 176 L 422 176 L 422 196 L 448 196 L 448 176 L 470 176 L 470 250 Z" fill="#1E2550" stroke="url(#tw-gold)" strokeWidth={5} strokeLinejoin="round" />
        <path d="M 360 176 L 400 92 L 440 176 Z" fill="#26306A" stroke="url(#tw-gold)" strokeWidth={5} strokeLinejoin="round" />
        <path d="M 400 92 L 400 44 M 400 46 L 444 58 L 400 72" stroke="url(#tw-gold)" strokeWidth={5} fill="url(#tw-gold)" />
      </g>
      {fire > 0
        ? SPARKS.map((s, i) => {
            const t = ((f * 0.02 * s.sp + s.ph) % 1) * fire;
            return <circle key={i} cx={s.x + s.drift * t} cy={250 - t * 200} r={5 * (1 - t) + 1} fill="#FFB050" opacity={(1 - t) * 0.9} />;
          })
        : null}
      {fire > 0 ? <ellipse cx={400} cy={240} rx={90} ry={50} fill="#FF7A2A" opacity={0.35 + 0.15 * flicker} /> : null}
      {FALLERS.map((e, i) => {
        const t = Math.max(0, Math.min(1, (fall - e.delay) / (1 - e.delay)));
        if (t <= 0) return null;
        const x = e.x0 + (e.x1 - e.x0) * t;
        const y = e.y0 + (662 + (i % 3) * 8 - e.y0) * t * t;
        return <Envelope key={i} x={x} y={y} w={58} rot={e.spin * t} paper={t >= 1 ? "#F2C9B0" : "#F6E9C9"} />;
      })}
      <g opacity={Math.min(1, spam * 1.4)} transform={`translate(400 712) scale(${0.7 + 0.3 * Math.min(1, spam)})`}>
        <rect x={-170} y={-74} width={340} height={96} rx={20} fill="#5E0A06" stroke="url(#tw-gold)" strokeWidth={4} />
        <text x={0} y={0} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={84} letterSpacing={6} fill="#FFE1D2" stroke="#FF3B26" strokeWidth={3}>
          SPAM
        </text>
      </g>
      <circle cx={400} cy={440} r={230} fill="url(#tw-plaque)" />
      <g transform="translate(400 442)">
        <path d="M -200 -36 L 200 -36 L 182 0 L 200 36 L -200 36 L -182 0 Z" fill={T.parch} stroke="url(#tw-gold)" strokeWidth={4} />
        <text x={0} y={16} textAnchor="middle" fontFamily={FONT.display} fontWeight={650} fontSize={46} letterSpacing={-1} fill={T.ink}>
          willowrig.co
        </text>
      </g>
      {STREAM.map((e, i) => {
        const t = stream[i] ?? 0;
        if (t <= 0 || t >= 1) return null;
        const x = e.sx + (e.win.x - e.sx) * t;
        const y = e.sy + (e.win.y - e.sy) * t - Math.sin(t * Math.PI) * e.cy;
        return <Envelope key={i} x={x} y={y} w={62 * (1 - 0.4 * t * t)} rot={e.rot * (1 - t)} o={t > 0.85 ? (1 - t) / 0.15 : 1} />;
      })}
      {invoice > 0 ? (
        <g transform={`translate(${ix} ${iy}) rotate(${irot})`}>
          {invoiceLand > 0 ? <circle r={140} fill="#FF3A20" opacity={0.35 * invoiceLand} /> : null}
          <rect x={-72} y={-92} width={150} height={190} rx={6} fill="rgba(0,0,0,0.4)" />
          <rect x={-78} y={-98} width={150} height={190} rx={6} fill="#FBF3DF" stroke="#8A5E17" strokeWidth={3} />
          <text x={-3} y={-50} textAnchor="middle" fontFamily={FONT.display} fontWeight={750} fontSize={33} fill={T.ink} letterSpacing={-0.5}>
            INVOICE
          </text>
          {[-18, 6, 30, 54].map((y, k) => (
            <rect key={y} x={-58} y={y} width={k === 3 ? 60 : 110} height={9} rx={4} fill="#B9A887" />
          ))}
          {invoiceLand > 0 ? <rect x={-78} y={-98} width={150} height={190} rx={6} fill="#FF3A20" opacity={0.28 * invoiceLand} /> : null}
        </g>
      ) : null}
      {bolt ? (
        <g>
          <path d="M 760 -10 L 650 90 L 700 104 L 560 182 L 612 196 L 462 236" fill="none" stroke="#9FC4FF" strokeWidth={34} opacity={0.35} strokeLinejoin="round" />
          <path d="M 760 -10 L 650 90 L 700 104 L 560 182 L 612 196 L 462 236" fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, strike * 4)} />
        </g>
      ) : null}
      {strike > 0 && strike < 0.5 ? <rect width={800} height={760} fill="#FFFFFF" opacity={0.75 * (1 - strike * 2)} /> : null}
    </svg>
  );
};

export const HermitArt: React.FC<{ f: number; push?: number; sign?: number }> = ({ f, push = 0, sign = 0 }) => {
  const sway = Math.sin(f * 0.07) * 6;
  const glow = 0.75 + 0.25 * Math.sin(f * 0.21);
  const flick = sign > 0 ? (Math.floor(f / 3) % 7 === 0 ? 0.55 : 1) : 0.75;
  return (
    <svg width={800} height={760} viewBox="0 0 800 760" style={{ position: "absolute", left: 0, top: 0 }}>
      <GoldDefs id="hm" />
      <defs>
        <radialGradient id="hm-cave" cx="0.5" cy="0.55" r="0.75">
          <stop offset="0" stopColor="#4A1216" />
          <stop offset="0.6" stopColor="#24070C" />
          <stop offset="1" stopColor="#0C0306" />
        </radialGradient>
        <radialGradient id="hm-lamp" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE6A0" stopOpacity={0.85 * glow} />
          <stop offset="0.4" stopColor="#FFB850" stopOpacity={0.3 * glow} />
          <stop offset="1" stopColor="#FFB850" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={800} height={760} fill="url(#hm-cave)" />
      <path d="M 70 210 L 70 712 L 730 712 L 730 210 L 360 210 L 320 160 L 110 160 L 70 200 Z" fill="#1A0609" stroke="url(#hm-gold)" strokeWidth={6} strokeLinejoin="round" />
      <path d="M 92 232 L 92 692 L 708 692 L 708 232 Z" fill="#12040A" stroke="#8A5E17" strokeWidth={2} />
      <g opacity={flick}>
        <rect x={110} y={166} width={200} height={40} fill="#FF3B26" opacity={0.18} />
        <text x={210} y={204} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={58} letterSpacing={6} fill="#FF5A40">
          SPAM
        </text>
      </g>
      {[
        [92, 232, 1],
        [708, 232, -1],
      ].map(([x, y, d], i) => (
        <g key={i} stroke="url(#hm-gold)" strokeWidth={1.6} fill="none" opacity={0.6} transform={`translate(${x} ${y}) scale(${d} 1)`}>
          <path d="M 0 0 L 110 0 M 0 0 L 0 110 M 0 0 L 90 70 M 0 0 L 50 100 M 0 0 L 100 36" />
          <path d="M 30 0 Q 26 24 0 28 M 64 0 Q 58 50 0 58 M 96 0 Q 86 80 0 88" />
        </g>
      ))}
      <ellipse cx={400} cy={662} rx={170} ry={26} fill="#000000" opacity={0.55} />
      <g transform="translate(400 0)">
        <path d="M -40 300 Q -78 330 -96 420 L -128 650 L 128 650 L 96 420 Q 78 330 40 300 Q 0 268 -40 300 Z" fill="#1C2250" stroke="url(#hm-gold)" strokeWidth={5} strokeLinejoin="round" />
        <path d="M -62 340 Q -66 270 0 250 Q 66 270 62 340 Q 30 372 0 372 Q -30 372 -62 340 Z" fill="#232B60" stroke="url(#hm-gold)" strokeWidth={5} />
        <rect x={-40} y={296} width={80} height={54} rx={5} fill={T.parch} stroke="#8A5E17" strokeWidth={3} />
        <path d="M -38 300 L 0 330 L 38 300" fill="none" stroke="#8A5E17" strokeWidth={3} />
        <path d="M -60 450 Q 0 470 60 450 M -80 540 Q 0 565 80 540" stroke="url(#hm-gold)" strokeWidth={3} fill="none" opacity={0.7} />
        <path d="M 120 650 L 150 330" stroke="url(#hm-gold)" strokeWidth={8} strokeLinecap="round" />
        <path d="M 96 430 Q 130 420 142 400" stroke="#1C2250" strokeWidth={30} strokeLinecap="round" fill="none" />
        <g transform={`translate(152 322) rotate(${sway})`}>
          <circle cx={0} cy={58} r={150} fill="url(#hm-lamp)" />
          <path d="M 0 0 L 0 18" stroke="url(#hm-gold)" strokeWidth={4} />
          <path d="M -22 30 L 22 30 L 14 18 L -14 18 Z" fill="url(#hm-gold)" />
          <rect x={-22} y={30} width={44} height={56} rx={6} fill="#FFDD8A" stroke="url(#hm-gold)" strokeWidth={4} />
          <path d="M 0 44 Q 9 58 0 74 Q -9 58 0 44 Z" fill="#FF9A2A" />
          <rect x={-26} y={86} width={52} height={10} rx={3} fill="url(#hm-gold)" />
        </g>
      </g>
      <g transform={`translate(400 ${606 - push * 0})`}>
        <path d="M -150 -30 L 150 -30 L 134 0 L 150 30 L -150 30 L -134 0 Z" fill={T.parch} stroke="url(#hm-gold)" strokeWidth={4} />
        <text x={0} y={14} textAnchor="middle" fontFamily={FONT.display} fontWeight={650} fontSize={40} letterSpacing={-1} fill={T.ink}>
          willowrig.co
        </text>
      </g>
      {Array.from({ length: 12 }, (_, i) => {
        const t = (f * 0.004 + random(`md${i}`)) % 1;
        return <circle key={i} cx={120 + random(`mx${i}`) * 560 + Math.sin(f * 0.03 + i) * 12} cy={680 - t * 420} r={2.5} fill="#FFD890" opacity={0.5 * Math.sin(t * Math.PI)} />;
      })}
    </svg>
  );
};

export const Lantern: React.FC<{ w?: number; warm: number; f: number; phase?: number; id?: string }> = ({ w = 200, warm, f, phase = 0, id = "ln" }) => {
  const flick = 0.85 + 0.15 * Math.sin(f * 0.37 + phase) + 0.05 * Math.sin(f * 1.1 + phase);
  const k = warm * flick;
  const h = w * 1.5;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={abs(-w * 0.9, -w * 0.4, w * 2.8, w * 2.8, { borderRadius: "50%", background: `radial-gradient(circle, rgba(255,200,110,${0.8 * k}) 0%, rgba(255,170,70,${0.3 * k}) 35%, rgba(255,170,70,0) 66%)`, pointerEvents: "none" })} />
      <div style={abs(w * 0.18, h * 0.92, w * 0.9, w * 0.22, { borderRadius: "50%", background: "rgba(0,0,0,0.55)", filter: "blur(8px)", transform: "translateX(14%)" })} />
      <svg width={w} height={h} viewBox="0 0 200 300" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <GoldDefs id={id} />
        <defs>
          <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={`rgba(255,${Math.round(190 + 40 * k)},${Math.round(110 + 40 * k)},${0.18 + 0.6 * k})`} />
            <stop offset="0.5" stopColor={`rgba(255,240,190,${0.22 + 0.7 * k})`} />
            <stop offset="1" stopColor={`rgba(255,170,80,${0.15 + 0.5 * k})`} />
          </linearGradient>
        </defs>
        <circle cx={100} cy={18} r={14} fill="none" stroke={`url(#${id}-brass)`} strokeWidth={7} />
        <path d="M 40 86 Q 100 20 160 86 Z" fill={`url(#${id}-brass)`} stroke="#5E3E0E" strokeWidth={3} />
        <rect x={34} y={84} width={132} height={14} rx={4} fill={`url(#${id}-brass)`} />
        <rect x={44} y={98} width={112} height={150} fill={`url(#${id}-glass)`} stroke="#5E3E0E" strokeWidth={3} />
        {warm > 0.02 ? <path d={`M 100 ${200 - 50 * warm * flick} Q ${100 + 16 * warm} ${206 - 20 * warm} 100 222 Q ${100 - 16 * warm} ${206 - 20 * warm} 100 ${200 - 50 * warm * flick} Z`} fill="#FFB43A" /> : null}
        {warm > 0.02 ? <path d={`M 100 ${206 - 30 * warm * flick} Q ${100 + 7 * warm} 212 100 220 Q ${100 - 7 * warm} 212 100 ${206 - 30 * warm * flick} Z`} fill="#FFF4C8" /> : null}
        <rect x={92} y={220} width={16} height={24} rx={3} fill={T.wax} />
        {[44, 81, 119, 156].map((x) => (
          <rect key={x} x={x - 3} y={98} width={6} height={150} fill={`url(#${id}-brass)`} />
        ))}
        <rect x={30} y={246} width={140} height={18} rx={5} fill={`url(#${id}-brass)`} stroke="#5E3E0E" strokeWidth={2} />
        <path d="M 40 264 L 160 264 L 150 284 L 50 284 Z" fill={`url(#${id}-brass)`} stroke="#5E3E0E" strokeWidth={2} />
        <path d="M 54 104 L 54 240" stroke="#FFFFFF" strokeWidth={5} opacity={0.35} strokeLinecap="round" />
      </svg>
    </div>
  );
};

export const StarArt: React.FC<{ f: number; lit: number[]; letter: number; shine: number }> = ({ f, lit, letter, shine }) => {
  const pulse = 1 + 0.03 * Math.sin(f * 0.12);
  const spots = [
    { x: 185, y: 500, ly: 640, name: DOMAIN.try },
    { x: 400, y: 430, ly: 572, name: DOMAIN.get },
    { x: 615, y: 500, ly: 640, name: DOMAIN.email },
  ];
  return (
    <svg width={800} height={760} viewBox="0 0 800 760" style={{ position: "absolute", left: 0, top: 0 }}>
      <GoldDefs id="st" />
      <defs>
        <radialGradient id="st-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFF1B8" stopOpacity={0.75 * shine} />
          <stop offset="0.45" stopColor="#FFD77A" stopOpacity={0.25 * shine} />
          <stop offset="1" stopColor="#FFD77A" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="st-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1B3C6A" />
          <stop offset="1" stopColor="#0A1634" />
        </linearGradient>
      </defs>
      <Sky id="st" f={f} top="#0A1238" bottom="#1E4A72" count={36} />
      <circle cx={400} cy={200} r={300} fill="url(#st-halo)" />
      <g transform={`translate(400 200) scale(${pulse}) rotate(${f * 0.15})`}>
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d={i % 2 ? "M -12 0 L 0 -118 L 12 0 Z" : "M -22 0 L 0 -172 L 22 0 Z"} fill="url(#st-gold)" transform={`rotate(${i * 22.5})`} />
        ))}
        <circle r={40} fill="#FFF6D4" />
      </g>
      {[
        [130, 120, 22],
        [670, 110, 26],
        [80, 300, 16],
        [720, 300, 18],
        [250, 60, 14],
        [560, 50, 14],
      ].map(([x, y, r], i) => (
        <Sparkle key={i} x={x!} y={y!} r={r! * (0.85 + 0.15 * Math.sin(f * 0.1 + i))} fill="url(#st-gold)" />
      ))}
      <path d="M 0 560 Q 200 520 400 548 Q 600 520 800 560 L 800 760 L 0 760 Z" fill="url(#st-water)" stroke="url(#st-gold)" strokeWidth={4} />
      {[600, 640, 690, 735].map((y, i) => (
        <path key={y} d={`M ${40 + i * 30 + Math.sin(f * 0.05 + i) * 10} ${y} Q 200 ${y - 12} 380 ${y} T 760 ${y}`} stroke="url(#st-gold)" strokeWidth={2.5} fill="none" opacity={0.45} />
      ))}
      <path d="M 400 372 L 388 560 L 412 560 Z" fill="#FFE7A0" opacity={0.25 * shine} />
      {letter < 1 ? (
        <g opacity={1 - letter}>
          <path d="M 400 548 Q 420 470 400 392" stroke="#FFE7A0" strokeWidth={3} strokeDasharray="8 10" fill="none" opacity={0.6} />
          <Envelope x={400} y={372 - Math.sin(f * 0.1) * 6} w={92} seal={T.green} />
        </g>
      ) : null}
      {spots.map((s, i) => {
        const k = lit[i] ?? 0;
        const flick = 0.85 + 0.15 * Math.sin(f * 0.4 + i * 2);
        return (
          <g key={i}>
            <circle cx={s.x} cy={s.y} r={90} fill="#FFC870" opacity={0.3 * k * flick} />
            <g transform={`translate(${s.x - 40} ${s.y - 60})`}>
              <path d="M 10 30 Q 40 4 70 30 Z" fill="url(#st-brass)" />
              <rect x={8} y={30} width={64} height={8} rx={3} fill="url(#st-brass)" />
              <rect x={14} y={38} width={52} height={66} fill={k > 0.05 ? `rgba(255,${Math.round(200 + 40 * k)},140,${0.3 + 0.65 * k})` : "#2A2440"} stroke="#5E3E0E" strokeWidth={2} />
              {k > 0.05 ? <path d={`M 40 ${58 + (1 - k) * 18} Q 50 80 40 94 Q 30 80 40 ${58 + (1 - k) * 18} Z`} fill="#FF9F2A" /> : null}
              <rect x={6} y={104} width={68} height={10} rx={3} fill="url(#st-brass)" />
              <circle cx={40} cy={12} r={7} fill="none" stroke="url(#st-brass)" strokeWidth={4} />
            </g>
            <g transform={`translate(${s.x} ${s.ly})`}>
              <rect x={-172} y={-32} width={344} height={52} rx={26} fill="rgba(8,12,36,0.86)" stroke="url(#st-gold)" strokeWidth={2.5} />
              <text x={0} y={6} textAnchor="middle" fontFamily={FONT.display} fontWeight={650} fontSize={40} letterSpacing={-1} fill="#FBEAB0">
                {s.name}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
};

export const Candle: React.FC<{ w: number; h: number; f: number; phase?: number; lit?: number; tone?: string }> = ({ w, h, f, phase = 0, lit = 1, tone = T.wax }) => {
  const flick = 0.85 + 0.1 * Math.sin(f * 0.43 + phase) + 0.05 * Math.sin(f * 1.3 + phase * 2);
  const lean = Math.sin(f * 0.11 + phase) * 4;
  const fw = w * 0.26;
  const fh = w * 0.7 * flick;
  const id = `cd${Math.round(w)}${Math.round(h)}${Math.round(phase * 10)}`;
  return (
    <div style={{ position: "relative", width: w, height: h + fh + 20 }}>
      {lit > 0 ? <div style={abs(-w * 1.5, -w * 1.4, w * 4, w * 4, { borderRadius: "50%", background: `radial-gradient(circle, rgba(255,205,120,${0.42 * lit * flick}) 0%, rgba(255,170,80,${0.12 * lit}) 40%, rgba(255,170,80,0) 68%)`, pointerEvents: "none" })} /> : null}
      <div style={abs(w * 0.3, fh + h - w * 0.1, w * 1.2, w * 0.36, { borderRadius: "50%", background: "rgba(0,0,0,0.6)", filter: "blur(10px)" })} />
      <svg width={w} height={h + fh + 20} viewBox={`0 0 ${w} ${h + fh + 20}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id={`${id}-wax`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FFF6E2" />
            <stop offset="0.35" stopColor={tone} />
            <stop offset="1" stopColor="#8E7458" />
          </linearGradient>
        </defs>
        <g transform={`translate(0 ${fh + 20})`}>
          <rect x={0} y={w * 0.12} width={w} height={h - w * 0.12} fill={`url(#${id}-wax)`} />
          <ellipse cx={w / 2} cy={h} rx={w / 2} ry={w * 0.12} fill="#7A6248" />
          <ellipse cx={w / 2} cy={w * 0.12} rx={w / 2} ry={w * 0.12} fill="#FFF3D8" />
          <ellipse cx={w / 2} cy={w * 0.13} rx={w * 0.36} ry={w * 0.08} fill="#F3DEB6" />
          {[0.18, 0.42, 0.76].map((u, i) => (
            <path key={i} d={`M ${w * u} ${w * 0.15} q ${w * 0.04} ${h * (0.08 + i * 0.05)} 0 ${h * (0.14 + i * 0.06)} q ${-w * 0.05} ${-h * 0.02} ${-w * 0.03} ${-h * (0.14 + i * 0.06)}`} fill="#FFF7E6" opacity={0.9} />
          ))}
          <path d={`M ${w / 2} ${w * 0.12} L ${w / 2} ${w * 0.12 - 14}`} stroke="#2A1A10" strokeWidth={3} />
        </g>
        {lit > 0 ? (
          <g transform={`translate(${w / 2} ${fh + 20 + w * 0.12 - 12}) rotate(${lean})`} opacity={lit}>
            <path d={`M 0 ${-fh} Q ${fw} ${-fh * 0.3} 0 0 Q ${-fw} ${-fh * 0.3} 0 ${-fh} Z`} fill="#FFB43A" />
            <path d={`M 0 ${-fh * 0.62} Q ${fw * 0.5} ${-fh * 0.2} 0 0 Q ${-fw * 0.5} ${-fh * 0.2} 0 ${-fh * 0.62} Z`} fill="#FFF6D0" />
            <ellipse cx={0} cy={-2} rx={fw * 0.3} ry={fw * 0.4} fill="#4A7BFF" opacity={0.5} />
          </g>
        ) : null}
      </svg>
    </div>
  );
};

export const Smoke: React.FC<{ f: number; w?: number; h?: number; n?: number; seed?: string; o?: number }> = ({ f, w = 300, h = 900, n = 9, seed = "sm", o = 1 }) => (
  <div style={{ position: "relative", width: w, height: h, pointerEvents: "none" }}>
    {Array.from({ length: n }, (_, i) => {
      const t = (f / 240 + i / n + random(`${seed}${i}`) * 0.1) % 1;
      const x = w / 2 + Math.sin(t * 5 + i) * w * 0.35 * t;
      const y = h - t * h;
      const r = 60 + t * 220;
      const a = Math.sin(t * Math.PI) * 0.16 * o;
      return <div key={i} style={abs(x - r, y - r, r * 2, r * 2, { borderRadius: "50%", background: `radial-gradient(circle, rgba(220,200,230,${a}) 0%, rgba(220,200,230,0) 70%)` })} />;
    })}
  </div>
);

export const IncenseBowl: React.FC<{ w?: number; f: number }> = ({ w = 280, f }) => (
  <div style={{ position: "relative", width: w, height: w * 0.9 }}>
    <div style={abs(w * 0.5 - 150, -760, 300, 820)}>
      <Smoke f={f} w={300} h={820} n={8} seed="inc" o={1.4} />
    </div>
    <div style={abs(w * 0.1, w * 0.55, w, w * 0.36, { borderRadius: "50%", background: "rgba(0,0,0,0.55)", filter: "blur(10px)" })} />
    <svg width={w} height={w * 0.9} viewBox="0 0 280 252" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <GoldDefs id="ib" />
      <path d="M 138 20 L 150 160" stroke="#5A3A20" strokeWidth={5} />
      <circle cx={138} cy={20} r={5} fill="#FF7A2A" opacity={0.7 + 0.3 * Math.sin(f * 0.5)} />
      <path d="M 20 140 Q 140 120 260 140 Q 250 230 140 236 Q 30 230 20 140 Z" fill="url(#ib-brass)" stroke="#4A300A" strokeWidth={3} />
      <ellipse cx={140} cy={140} rx={120} ry={22} fill="#3A2408" />
      <ellipse cx={140} cy={138} rx={104} ry={14} fill="#8C7A66" />
      <path d="M 50 170 Q 140 186 230 170" stroke="#FFF0B0" strokeWidth={4} opacity={0.4} fill="none" />
    </svg>
  </div>
);

export const Crystal: React.FC<{ w?: number; hue?: "violet" | "clear" }> = ({ w = 300, hue = "violet" }) => {
  const c = hue === "violet" ? ["#C8A2F0", "#7A3FB8", "#3E1868"] : ["#F4F2FF", "#B9B6D8", "#6E6A90"];
  const shards = [
    [-70, 0, 40, 190, -14],
    [0, 0, 56, 260, 2],
    [70, 0, 44, 200, 16],
    [-120, 20, 30, 120, -30],
    [120, 20, 32, 130, 30],
  ];
  return (
    <div style={{ position: "relative", width: w, height: w }}>
      <div style={abs(w * 0.12, w * 0.7, w * 0.9, w * 0.24, { borderRadius: "50%", background: "rgba(0,0,0,0.6)", filter: "blur(10px)" })} />
      <svg width={w} height={w} viewBox="-150 -280 300 300" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {shards.map(([x, y, sw, sh, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
            <path d={`M ${-sw! / 2} 0 L ${-sw! / 2} ${-sh! * 0.78} L 0 ${-sh!} L ${sw! / 2} ${-sh! * 0.78} L ${sw! / 2} 0 Z`} fill={c[1]} />
            <path d={`M ${-sw! / 2} 0 L ${-sw! / 2} ${-sh! * 0.78} L 0 ${-sh!} L 0 0 Z`} fill={c[0]} opacity={0.85} />
            <path d={`M ${sw! / 2} 0 L ${sw! / 2} ${-sh! * 0.78} L 0 ${-sh!} L 0 0 Z`} fill={c[2]} opacity={0.8} />
            <path d={`M ${-sw! * 0.3} ${-sh! * 0.2} L ${-sw! * 0.3} ${-sh! * 0.7}`} stroke="#FFFFFF" strokeWidth={3} opacity={0.6} />
          </g>
        ))}
      </svg>
    </div>
  );
};

const PETALS = Array.from({ length: 9 }, (_, i) => ({ x: (random(`px${i}`) - 0.5) * 520, y: (random(`py${i}`) - 0.5) * 320, r: random(`pr${i}`) * 360, s: 0.7 + random(`ps${i}`) * 0.6 }));

export const Petals: React.FC<{ seed?: number }> = ({ seed = 0 }) => (
  <svg width={600} height={400} viewBox="-300 -200 600 400" style={{ overflow: "visible" }}>
    <defs>
      <radialGradient id="pt-g" cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#E8455A" />
        <stop offset="0.6" stopColor="#A01530" />
        <stop offset="1" stopColor="#5A0818" />
      </radialGradient>
    </defs>
    {PETALS.map((p, i) => {
      const q = PETALS[(i + seed) % PETALS.length]!;
      return (
        <g key={i} transform={`translate(${p.x} ${q.y}) rotate(${p.r + seed * 40}) scale(${p.s})`}>
          <path d="M 10 8 Q 40 -10 30 -44 Q 0 -60 -30 -40 Q -40 -8 10 8 Z" fill="rgba(0,0,0,0.4)" transform="translate(6 8)" />
          <path d="M 10 8 Q 40 -10 30 -44 Q 0 -60 -30 -40 Q -40 -8 10 8 Z" fill="url(#pt-g)" />
        </g>
      );
    })}
  </svg>
);

export const CrystalBall: React.FC<{ d?: number; f: number; glow?: number }> = ({ d = 420, f, glow = 0.3 }) => (
  <div style={{ position: "relative", width: d, height: d * 1.25 }}>
    <div style={abs(d * 0.15, d * 1.02, d * 0.95, d * 0.26, { borderRadius: "50%", background: "rgba(0,0,0,0.6)", filter: "blur(12px)" })} />
    <svg width={d} height={d * 1.25} viewBox="0 0 400 500" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <GoldDefs id="cbl" />
      <defs>
        <radialGradient id="cbl-glass" cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.75} />
          <stop offset="0.25" stopColor="#D9C8F2" stopOpacity={0.55} />
          <stop offset="0.7" stopColor="#5A3A8A" stopOpacity={0.7} />
          <stop offset="1" stopColor="#1E0E36" stopOpacity={0.95} />
        </radialGradient>
        <radialGradient id="cbl-core" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE6FF" stopOpacity={0.6 * glow} />
          <stop offset="1" stopColor="#B07AFF" stopOpacity={0} />
        </radialGradient>
      </defs>
      <path d="M 90 400 L 310 400 L 340 470 L 60 470 Z" fill="url(#cbl-brass)" stroke="#4A300A" strokeWidth={3} />
      <ellipse cx={200} cy={400} rx={112} ry={20} fill="#5E3E0E" />
      <circle cx={200} cy={225} r={180} fill="url(#cbl-glass)" />
      <circle cx={200 + Math.sin(f * 0.03) * 20} cy={240} r={120} fill="url(#cbl-core)" />
      <ellipse cx={140} cy={140} rx={50} ry={30} fill="#FFFFFF" opacity={0.55} transform="rotate(-35 140 140)" />
      <circle cx={200} cy={225} r={180} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
    </svg>
  </div>
);

export const Letter: React.FC<{ stamp: number; tap?: number }> = ({ stamp, tap = 0 }) => (
  <div style={{ position: "relative", width: 900, height: 640, transform: `scale(${1 - 0.01 * tap})` }}>
    <div style={abs(22, 30, 900, 640, { background: "rgba(0,0,0,0.5)", filter: "blur(16px)", borderRadius: 6 })} />
    <div style={abs(0, 0, 900, 640, { backgroundImage: `url(${parchURL()})`, backgroundSize: "420px 420px", borderRadius: 6, boxShadow: "inset 0 0 40px rgba(120,80,30,0.25)" })}>
      <div style={abs(56, 46, 800, 60, { fontFamily: FONT.display, fontWeight: 500, fontSize: 40, color: "#7A6A55", letterSpacing: "-0.01em" })}>From</div>
      <div style={abs(56, 92, 800, 70, { fontFamily: FONT.display, fontWeight: 680, fontSize: 60, color: T.ink, letterSpacing: "-0.03em" })}>sam@willowrig.co</div>
      <div style={abs(56, 190, 800, 60, { fontFamily: FONT.display, fontWeight: 500, fontSize: 40, color: "#7A6A55" })}>Subject</div>
      <div style={abs(56, 236, 800, 70, { fontFamily: FONT.display, fontWeight: 650, fontSize: 50, color: T.ink, letterSpacing: "-0.03em" })}>quick question about onboarding</div>
      <div style={abs(56, 320, 788, 3, { background: "rgba(90,60,30,0.25)" })} />
      <div style={abs(56, 350, 760, 200, { fontFamily: FONT.display, fontWeight: 450, fontSize: 40, lineHeight: 1.35, color: "#5A4A38", letterSpacing: "-0.01em" })}>Hi Priya, saw Kestrel is growing fast. Worth a short chat about onboarding?</div>
      {stamp > 0 ? (
        <div style={abs(300, 392, 560, 150, { transform: `rotate(-8deg) scale(${1 + 0.6 * Math.max(0, 1 - stamp)})`, opacity: Math.min(1, stamp * 2), border: "9px solid #D3261A", borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 820, fontSize: 86, letterSpacing: "-0.02em", whiteSpace: "nowrap", color: "#D3261A", background: "rgba(255,240,230,0.35)" })}>NO REPLIES</div>
      ) : null}
    </div>
  </div>
);

export const CaseLid: React.FC<{ seal: number; lock: number; glow?: number }> = ({ seal, lock, glow = 0 }) => (
  <div style={{ position: "relative", width: 980, height: 1580 }}>
    <div style={abs(30, 44, 980, 1580, { background: "rgba(0,0,0,0.6)", filter: "blur(22px)", borderRadius: 40 })} />
    <div style={abs(0, 0, 980, 1580, { borderRadius: 40, backgroundImage: `url(${woodURL()})`, backgroundSize: "980px 980px", boxShadow: "inset 0 0 0 16px rgba(30,12,4,0.55), inset 6px 8px 0 18px rgba(255,200,140,0.12), inset 0 0 80px rgba(0,0,0,0.5)" })} />
    <svg width={980} height={1580} viewBox="0 0 980 1580" style={{ position: "absolute", left: 0, top: 0 }}>
      <GoldDefs id="cl" />
      <rect x={70} y={70} width={840} height={1440} rx={24} fill="none" stroke="url(#cl-gold)" strokeWidth={6} opacity={0.85} />
      <rect x={96} y={96} width={788} height={1388} rx={18} fill="none" stroke="#1C0C04" strokeWidth={4} opacity={0.6} />
      {[
        [0, 0, 0],
        [980, 0, 90],
        [980, 1580, 180],
        [0, 1580, 270],
      ].map(([x, y, r], i) => (
        <path key={i} d="M 0 0 L 150 0 L 150 28 L 28 28 L 28 150 L 0 150 Z" fill="url(#cl-brass)" transform={`translate(${x} ${y}) rotate(${r})`} />
      ))}
      <g transform="translate(490 330)">
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d="M -12 -110 L 0 -180 L 12 -110 Z" fill="url(#cl-gold)" transform={`rotate(${i * 22.5})`} />
        ))}
        <circle r={100} fill="url(#cl-gold)" />
        <circle cx={34} cy={-14} r={88} fill="#3A1D10" />
      </g>
      <circle cx={490} cy={760} r={300} fill="#FFE7A0" opacity={0.35 * glow} />
      <rect x={110} y={640} width={760} height={230} rx={18} fill="url(#cl-brass)" stroke="#4A300A" strokeWidth={4} />
      <rect x={128} y={658} width={724} height={194} rx={12} fill="none" stroke="#FFF0B0" strokeWidth={2} opacity={0.6} />
      {[150, 830].map((x) => [690, 820].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={9} fill="#5E3E0E" />))}
      <g transform="translate(490 1150)">
        <rect x={-70} y={-150} width={140} height={150} rx={14} fill="url(#cl-brass)" stroke="#4A300A" strokeWidth={4} transform={`translate(0 ${-60 * (1 - lock)})`} />
        <rect x={-100} y={-10} width={200} height={130} rx={20} fill="url(#cl-brass)" stroke="#4A300A" strokeWidth={4} />
        <circle cx={0} cy={40} r={18} fill="#2A1806" />
        <path d="M -8 48 L -14 92 L 14 92 L 8 48 Z" fill="#2A1806" />
      </g>
    </svg>
    <div style={abs(110, 680, 760, 60, { textAlign: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: 60, color: "#3A230A", lineHeight: 1 })}>main domain</div>
    <div style={abs(110, 744, 760, 110, { textAlign: "center", fontFamily: FONT.display, fontWeight: 720, fontSize: 104, letterSpacing: "-0.045em", color: "#24150A", lineHeight: 1 })}>willowrig.co</div>
    {seal > 0 ? (
      <div style={abs(620, 940, 260, 260, { transform: `rotate(-12deg) scale(${1 + 0.8 * Math.max(0, 1 - seal)})`, opacity: Math.min(1, seal * 2) })}>
        <svg width={260} height={260} viewBox="0 0 260 260" style={{ position: "absolute", left: 0, top: 0 }}>
          <path d="M 130 8 Q 168 20 196 22 Q 222 48 238 70 Q 246 102 252 130 Q 240 166 236 190 Q 210 216 190 236 Q 160 244 130 252 Q 96 240 70 236 Q 44 214 24 190 Q 16 160 8 130 Q 20 96 24 70 Q 48 44 70 24 Q 100 16 130 8 Z" fill={T.greenDeep} />
          <circle cx={130} cy={130} r={96} fill={T.green} />
          <circle cx={130} cy={130} r={84} fill="none" stroke="#0E5A31" strokeWidth={5} />
          <path d="M 76 96 Q 110 70 160 80" stroke="#FFFFFF" strokeWidth={6} opacity={0.3} fill="none" strokeLinecap="round" />
        </svg>
        <div style={abs(0, 86, 260, 90, { textAlign: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: 92, color: "#FFFFFF", lineHeight: 1 })}>safe</div>
      </div>
    ) : null}
  </div>
);

export const NameTag: React.FC<{ name: string; sub: string; subP: number; pips: number[]; warm: number; w?: number }> = ({ name, sub, subP, pips, warm, w = 640 }) => (
  <div style={{ position: "relative", width: w, height: 190 }}>
    <div style={abs(16, 22, w, 190, { background: "rgba(0,0,0,0.5)", filter: "blur(12px)", borderRadius: 10 })} />
    <div style={abs(0, 0, w, 190, { backgroundImage: `url(${parchURL()})`, backgroundSize: "380px 380px", borderRadius: 12, clipPath: "polygon(6% 0, 100% 0, 100% 100%, 6% 100%, 0 50%)", boxShadow: `inset 0 0 0 4px rgba(184,134,44,${0.5 + 0.5 * warm})` })} />
    <div style={abs(22, 82, 26, 26, { borderRadius: 13, background: "#2A1408", boxShadow: "inset 0 0 0 4px #B8862C" })} />
    <div style={abs(72, 20, w - 90, 80, { fontFamily: FONT.display, fontWeight: 680, fontSize: 62, letterSpacing: "-0.04em", color: T.ink, lineHeight: 1.1, whiteSpace: "nowrap" })}>{name}</div>
    <div style={abs(72, 104, 330, 70, { fontFamily: FONT.serif, fontStyle: "italic", fontSize: 54, color: "#6A4A20", lineHeight: 1.1, whiteSpace: "nowrap", ...reveal(subP) })}>{sub}</div>
    <svg width={260} height={70} viewBox="0 0 260 70" style={{ position: "absolute", left: w - 270, top: 108 }}>
      {pips.map((p, i) => (
        <g key={i} opacity={0.25 + 0.75 * Math.min(1, p)} transform={`translate(${40 + i * 84} 32) scale(${0.8 + 0.2 * Math.min(1, p)})`}>
          <rect x={-30} y={-20} width={60} height={40} rx={4} fill={p >= 1 ? "#F6E9C9" : "none"} stroke={p >= 1 ? "#8A5E17" : "#B9A07A"} strokeWidth={3.5} strokeDasharray={p >= 1 ? "0" : "6 5"} />
          <path d="M -27 -16 L 0 4 L 27 -16" fill="none" stroke={p >= 1 ? "#8A5E17" : "#B9A07A"} strokeWidth={3.5} />
        </g>
      ))}
    </svg>
  </div>
);

export const ReplyCard: React.FC<{ name: string; initials: string; subject: string; lines: string[]; seal: number; w?: number }> = ({ name, initials, subject, lines, seal, w = 960 }) => (
  <div style={{ position: "relative", width: w, height: 470 }}>
    <div style={abs(20, 30, w, 470, { background: "rgba(0,0,0,0.55)", filter: "blur(18px)", borderRadius: 14 })} />
    <div style={abs(0, 0, w, 470, { backgroundImage: `url(${parchURL()})`, backgroundSize: "420px 420px", borderRadius: 14, boxShadow: "inset 0 0 0 6px #C89A3C, inset 0 0 0 14px rgba(0,0,0,0), inset 0 0 0 16px rgba(138,94,23,0.5)" })} />
    <div style={abs(54, 48, 110, 110, { borderRadius: 55, background: T.night, boxShadow: "inset 0 0 0 5px #E2B65A", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: 46, color: T.goldLight, letterSpacing: "-0.02em" })}>{initials}</div>
    <div style={abs(190, 48, w - 400, 64, { fontFamily: FONT.display, fontWeight: 700, fontSize: 58, letterSpacing: "-0.035em", color: T.ink, lineHeight: 1 })}>{name}</div>
    <div style={abs(190, 116, w - 230, 50, { fontFamily: FONT.display, fontWeight: 500, fontSize: 40, letterSpacing: "-0.02em", color: "#7A6448", lineHeight: 1, whiteSpace: "nowrap" })}>{subject}</div>
    <div style={abs(54, 200, w - 110, 240, { fontFamily: FONT.display, fontWeight: 700, fontSize: 98, letterSpacing: "-0.05em", color: T.ink, lineHeight: 1.04 })}>
      {lines.map((l) => (
        <div key={l}>{l}</div>
      ))}
    </div>
    <div style={abs(w - 130, -80, 190, 190, { transform: `rotate(10deg) scale(${1 + 0.7 * Math.max(0, 1 - seal)})`, opacity: Math.min(1, seal * 2) })}>
      <svg width={190} height={190} viewBox="0 0 260 260">
        <path d="M 130 8 Q 168 20 196 22 Q 222 48 238 70 Q 246 102 252 130 Q 240 166 236 190 Q 210 216 190 236 Q 160 244 130 252 Q 96 240 70 236 Q 44 214 24 190 Q 16 160 8 130 Q 20 96 24 70 Q 48 44 70 24 Q 100 16 130 8 Z" fill={T.greenDeep} />
        <circle cx={130} cy={130} r={96} fill={T.green} />
        <path d="M 84 132 L 116 164 L 178 98" stroke="#FFFFFF" strokeWidth={20} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </div>
);

export const ReadingSlip: React.FC<{ rows: number[]; warm: number; limit: number; w?: number }> = ({ rows, warm, limit, w = 940 }) => {
  const kinds: Kind[] = ["try", "get", "email"];
  return (
    <div style={{ position: "relative", width: w, height: 900 }}>
      <div style={abs(24, 34, w, 900, { background: "rgba(0,0,0,0.55)", filter: "blur(20px)", borderRadius: 18 })} />
      <div style={abs(0, 0, w, 900, { backgroundImage: `url(${parchURL()})`, backgroundSize: "460px 460px", borderRadius: 18, boxShadow: "inset 0 0 0 8px #C89A3C, inset 0 0 0 20px rgba(0,0,0,0), inset 0 0 0 23px rgba(138,94,23,0.45)" })} />
      <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ position: "absolute", left: 60, top: 58, width: 380 }} />
      <div style={abs(60, 150, w - 120, 60, { fontFamily: FONT.serif, fontStyle: "italic", fontSize: 56, color: "#6A4A20", lineHeight: 1 })}>your reading, set up</div>
      <div style={abs(60, 228, w - 120, 3, { background: "rgba(138,94,23,0.5)" })} />
      {kinds.map((k, i) => {
        const p = rows[i] ?? 0;
        return (
          <div key={k} style={abs(60, 258 + i * 116, w - 120, 100, { display: "flex", alignItems: "center", justifyContent: "space-between", opacity: Math.min(1, p * 2), transform: `translateX(${(1 - Math.min(1, p)) * 30}px)` })}>
            <div style={{ fontFamily: FONT.display, fontWeight: 650, fontSize: 56, letterSpacing: "-0.04em", color: T.ink }}>{DOMAIN[k]}</div>
            <div style={{ background: T.green, color: "#FFFFFF", fontFamily: FONT.display, fontWeight: 700, fontSize: 42, padding: "10px 26px 12px", borderRadius: 40, transform: `scale(${0.8 + 0.2 * Math.min(1, p * 1.4)})` }}>Healthy</div>
          </div>
        );
      })}
      <div style={abs(60, 620, w - 120, 3, { background: "rgba(138,94,23,0.35)" })} />
      <div style={abs(60, 650, w - 120, 100, { display: "flex", alignItems: "center", justifyContent: "space-between" })}>
        <div style={{ fontFamily: FONT.display, fontWeight: 650, fontSize: 56, letterSpacing: "-0.04em", color: T.ink }}>Warm-up</div>
        <div style={{ position: "relative", width: 150, height: 80, borderRadius: 40, background: warm > 0.5 ? T.green : "#B9A887" }}>
          <div style={{ position: "absolute", top: 8, left: 8 + 70 * warm, width: 64, height: 64, borderRadius: 32, background: "#FFFFFF", boxShadow: "0 3px 6px rgba(0,0,0,0.3)" }} />
        </div>
      </div>
      <div style={abs(60, 770, w - 120, 100, { display: "flex", alignItems: "center", justifyContent: "space-between" })}>
        <div style={{ fontFamily: FONT.display, fontWeight: 650, fontSize: 56, letterSpacing: "-0.04em", color: T.ink }}>Daily limit</div>
        <div style={{ background: limit > 0.5 ? T.green : "#B9A887", color: "#FFFFFF", fontFamily: FONT.display, fontWeight: 700, fontSize: 42, padding: "10px 30px 12px", borderRadius: 40, transform: `scale(${0.85 + 0.15 * Math.min(1, limit)})` }}>Set</div>
      </div>
    </div>
  );
};

export const Banner: React.FC<{ open: number; free: number; url: number; under: number; pay: number; w?: number }> = ({ open, free, url, under, pay, w = 1000 }) => {
  const h = 700;
  const rise = (p: number): CSSProperties => ({ opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - Math.min(1, p)) * 36}px)` });
  return (
    <div style={{ position: "relative", width: w, height: h, transform: `scaleY(${0.2 + 0.8 * open})`, transformOrigin: "50% 0%" }}>
      <div style={abs(24, 36, w, h, { background: "rgba(0,0,0,0.55)", filter: "blur(22px)" })} />
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <GoldDefs id="bn" />
        <path d={`M -60 80 L 40 80 L 40 ${h - 40} L -60 ${h - 40} L -20 ${h / 2 + 20} Z`} fill="#B8952F" />
        <path d={`M ${w + 60} 80 L ${w - 40} 80 L ${w - 40} ${h - 40} L ${w + 60} ${h - 40} L ${w + 20} ${h / 2 + 20} Z`} fill="#B8952F" />
        <path d={`M 40 ${h - 40} L 40 ${h} L 0 ${h - 40} Z M ${w - 40} ${h - 40} L ${w - 40} ${h} L ${w} ${h - 40} Z`} fill="#6E4A10" />
        <rect x={0} y={0} width={w} height={h - 40} rx={10} fill={T.parch} />
        <rect x={0} y={0} width={w} height={h - 40} rx={10} fill="none" stroke="url(#bn-gold)" strokeWidth={14} />
        <rect x={22} y={22} width={w - 44} height={h - 84} rx={6} fill="none" stroke="#8A5E17" strokeWidth={3} />
        <Sparkle x={w / 2} y={22} r={30} fill="url(#bn-gold)" />
      </svg>
      <div style={abs(0, 0, w, h - 40, { backgroundImage: `url(${parchURL()})`, backgroundSize: "460px 460px", opacity: 0.55, borderRadius: 10, mixBlendMode: "multiply" })} />
      <div style={abs(60, 70, w - 120, 180, { textAlign: "center", fontFamily: FONT.display, fontWeight: 720, fontSize: 172, letterSpacing: "-0.055em", color: T.ink, lineHeight: 1, ...rise(free) })}>Start free</div>
      <div style={abs(60, 262, w - 120, 150, { textAlign: "center", ...rise(url) })}>
        <div style={{ display: "inline-block", position: "relative", fontFamily: FONT.display, fontWeight: 740, fontSize: 132, letterSpacing: "-0.05em", color: T.brand, lineHeight: 1 }}>
          mailinfra.co
          <svg width="100%" height={36} viewBox="0 0 700 36" preserveAspectRatio="none" style={{ position: "absolute", left: 0, top: 134 }}>
            <path d="M 6 20 C 200 6 480 30 694 14" stroke="#B8862C" strokeWidth={12} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - under} />
          </svg>
        </div>
      </div>
      <div style={abs(40, 468, w - 80, 120, { textAlign: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: 80, color: T.sepia, lineHeight: 1, whiteSpace: "nowrap", ...reveal(pay * 1.05) })}>You only pay once it's working.</div>
    </div>
  );
};

export const Hand: React.FC<{ curl?: number; k?: number }> = ({ curl = 0, k = 1.6 }) => {
  const len = 150 - 50 * curl;
  const shape = (fill: string) => (
    <g fill={fill} stroke={fill} strokeLinecap="round" strokeLinejoin="round">
      <path d="M -130 -1100 L 130 -1100 L 112 -420 L -112 -420 Z" strokeWidth={2} />
      <rect x={-64} y={-440} width={128} height={150} rx={50} strokeWidth={2} />
      <rect x={-82} y={-330} width={164} height={180} rx={60} strokeWidth={2} />
      <line x1={-50} y1={-180} x2={-58} y2={-180 + len} strokeWidth={36} />
      <line x1={-17} y1={-175} x2={-18} y2={-175 + len + 14} strokeWidth={36} />
      <line x1={17} y1={-178} x2={20} y2={-178 + len + 4} strokeWidth={35} />
      <line x1={48} y1={-188} x2={58} y2={-188 + len - 22} strokeWidth={31} />
      <line x1={-74} y1={-262} x2={-118} y2={-150 + 20 * curl} strokeWidth={38} />
    </g>
  );
  const box: CSSProperties = { position: "absolute", left: -176 * k, top: -1100 * k, width: 352 * k, height: 1140 * k, overflow: "visible" };
  return (
    <div style={{ position: "relative", width: 0, height: 0 }}>
      <svg viewBox="-176 -1100 352 1140" style={{ ...box, left: -176 * k + 50, top: -1100 * k + 70, filter: "blur(14px)", opacity: 0.45 }}>
        {shape("#000000")}
      </svg>
      <svg viewBox="-176 -1100 352 1140" style={box}>
        <g transform="translate(-5 -4)">{shape("rgba(255,190,120,0.55)")}</g>
        {shape("#07040A")}
        <path d="M -116 -470 Q -90 -440 -60 -470 Q -30 -440 0 -470 Q 30 -440 60 -470 Q 90 -440 116 -470" fill="none" stroke="rgba(255,190,120,0.35)" strokeWidth={6} />
      </svg>
    </div>
  );
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const ReadingCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1232 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(18,7,20,0.94)", border: "3px solid rgba(226,182,90,0.8)", borderRadius: 22, padding: "10px 32px 14px 24px", boxShadow: "10px 16px 30px rgba(0,0,0,0.45)" }}>
        <svg width={30} height={30} viewBox="-15 -15 30 30">
          <Sparkle x={0} y={0} r={14} fill="#E2B65A" o={0.7 + 0.3 * Math.abs(Math.sin(f * 0.1))} />
        </svg>
        <div style={{ fontFamily: FONT.display, fontWeight: 620, fontSize: 58, lineHeight: 1.16, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? "#F6EBD2" : "rgba(246,235,210,0.4)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AmbientSmoke: React.FC<{ f: number; o?: number }> = ({ f, o = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {[0, 1, 2, 3].map((i) => {
      const x = 540 + Math.sin(f * 0.006 + i * 1.7) * 520;
      const y = 260 + i * 120 + Math.cos(f * 0.008 + i) * 80;
      const r = 520 + i * 60;
      return <div key={i} style={abs(x - r, y - r, r * 2, r * 2, { borderRadius: "50%", background: `radial-gradient(circle, rgba(200,170,215,${0.04 * o}) 0%, rgba(200,170,215,0) 70%)` })} />;
    })}
  </AbsoluteFill>
);
