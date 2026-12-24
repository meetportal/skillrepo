import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const B = {
  desk: "#2A170C",
  paper: "#F5EBD3",
  paperShade: "#E4D4AF",
  ink: "#2A1D13",
  inkSoft: "#6E5B45",
  red: "#C9302A",
  redDeep: "#86170F",
  green: "#2C8A4D",
  greenDeep: "#185C31",
  sky: "#BBD6E2",
  storm: "#5B6170",
  stormDeep: "#2E323C",
  grass: "#8DBB6A",
  grassDeep: "#5D8D45",
  sun: "#F6C34E",
  gold: "#D2A548",
  goldLight: "#F6DE9A",
  cloth: "#1E4A3B",
  clothDeep: "#10291F",
  ribbon: "#B3202A",
  brand: "#2870BC",
  cream: "#FFF8E6",
};

export const PAGE = { w: 1000, h: 1500 };

export type Kind = "main" | "try" | "get" | "email";
export const DOMAIN: Record<Kind, string> = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

export type Cam = { x: number; y: number; zoom: number };
export type CamKey = { at: number; dur?: number; ease?: (t: number) => number; cam: Partial<Cam> };

export const rig = (f: number, start: Cam, list: CamKey[]): Cam => {
  let cur = start;
  for (const k of list) {
    if (f < k.at) break;
    const prev = cur;
    const target = { ...cur, ...k.cam };
    const d = k.dur ?? 45;
    const p = d <= 0 ? 1 : (k.ease ?? EASE.inOut)(Math.min(1, (f - k.at) / d));
    cur = { x: prev.x + (target.x - prev.x) * p, y: prev.y + (target.y - prev.y) * p, zoom: prev.zoom + (target.zoom - prev.zoom) * p };
  }
  return cur;
};

export const World: React.FC<{ cam: Cam; shake?: { x: number; y: number; r: number }; children?: ReactNode }> = ({ cam, shake = { x: 0, y: 0, r: 0 }, children }) => (
  <AbsoluteFill style={{ background: B.desk, overflow: "hidden" }}>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        transformOrigin: "0 0",
        transform: `translate(${540 + shake.x}px, ${960 + shake.y}px) rotate(${shake.r}deg) scale(${cam.zoom}) translate(${-cam.x}px, ${-cam.y}px)`,
      }}
    >
      {children}
    </div>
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

const smooth = (x: number, y: number, px: number, py: number, s: number) => {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const mx = (n: number) => ((n % px) + px) % px;
  const my = (n: number) => ((n % py) + py) % py;
  const a = hash(mx(x0), my(y0), s);
  const b = hash(mx(x0 + 1), my(y0), s);
  const c = hash(mx(x0), my(y0 + 1), s);
  const d = hash(mx(x0 + 1), my(y0 + 1), s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

const woodURL = () =>
  texture("cp-wood", 512, (x, y) => {
    const s = 512;
    const warp = smooth((x / s) * 3, (y / s) * 2, 3, 2, 4) * 1.6 + smooth((x / s) * 10, (y / s) * 4, 10, 4, 5) * 0.4;
    const ring = Math.sin((y / s) * 22 + warp * 5) * 0.5 + 0.5;
    const streak = smooth((x / s) * 3, (y / s) * 140, 3, 140, 7);
    const plank = Math.floor(y / 128);
    const seam = y % 128 < 3 ? 0.55 : 1;
    const tone = 0.9 + hash(plank, 1, 3) * 0.18;
    const t = (0.56 + ring * 0.2 + (streak - 0.5) * 0.32) * seam * tone;
    return [128 * t, 76 * t, 44 * t];
  });

const paperURL = () =>
  texture("cp-paper", 384, (x, y) => {
    const s = 384;
    const a = smooth((x / s) * 5, (y / s) * 5, 5, 5, 2) * 0.6 + smooth((x / s) * 24, (y / s) * 24, 24, 24, 3) * 0.4;
    const fib = smooth((x / s) * 90, (y / s) * 8, 90, 8, 11);
    const g = hash(x, y, 13);
    const t = 0.95 + (a - 0.5) * 0.06 + (fib - 0.5) * 0.04 + (g - 0.5) * 0.04;
    return [245 * t, 235 * t, 211 * t];
  });

const clothURL = () =>
  texture("cp-cloth", 256, (x, y) => {
    const s = 256;
    const weave = ((x % 4 < 2 ? 1 : 0) ^ (y % 4 < 2 ? 1 : 0)) * 0.06;
    const a = smooth((x / s) * 6, (y / s) * 6, 6, 6, 21);
    const g = hash(x, y, 23);
    const t = 0.88 + weave + (a - 0.5) * 0.12 + (g - 0.5) * 0.08;
    return [30 * t, 74 * t, 59 * t];
  });

export const Desk: React.FC = () => (
  <>
    <div style={abs(-3000, -2400, 6000, 6400, { backgroundImage: `url(${woodURL()})`, backgroundSize: "1400px 1400px" })} />
    <div style={abs(-3000, -2400, 6000, 6400, { background: "radial-gradient(circle 1900px at 2900px 2600px, rgba(255,196,120,0.22) 0%, rgba(40,18,6,0) 45%, rgba(12,5,2,0.55) 100%)" })} />
  </>
);

export const LampLight: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 1500 }) => (
  <div style={abs(-3000, -2400, 6000, 6400, { pointerEvents: "none", background: `radial-gradient(circle ${r}px at ${x + 3000}px ${y + 2400}px, rgba(255,214,150,0.16) 0%, rgba(255,200,130,0) 55%, rgba(10,4,0,0.35) 100%)` })} />
);

export const BookBed: React.FC<{ pagesLeft?: number; pagesRight?: number }> = ({ pagesLeft = 1, pagesRight = 1 }) => {
  const W = PAGE.w;
  const H = PAGE.h;
  const edgeR = 10 + 16 * pagesRight;
  const edgeL = 10 + 16 * pagesLeft;
  return (
    <>
      <div style={abs(-W - 60, -34, W * 2 + 120, H + 76, { background: B.cloth, backgroundImage: `url(${clothURL()})`, backgroundSize: "260px 260px", borderRadius: 18, boxShadow: "40px 60px 90px rgba(0,0,0,0.55), 10px 14px 20px rgba(0,0,0,0.4)" })} />
      <div style={abs(-W - 60, -34, W * 2 + 120, H + 76, { borderRadius: 18, background: "linear-gradient(90deg, rgba(0,0,0,0.25), rgba(255,255,255,0.05) 20%, rgba(0,0,0,0.1) 50%, rgba(255,255,255,0.05) 80%, rgba(0,0,0,0.3))" })} />
      <div style={abs(W - 4, 6, edgeR, H - 4, { background: `repeating-linear-gradient(90deg, #E9DCBE 0px, #E9DCBE 2px, #C9B48C 3px, #EFE3C6 4px)`, borderRadius: "0 8px 8px 0", boxShadow: "6px 4px 10px rgba(0,0,0,0.35)" })} />
      <div style={abs(-W - edgeL + 4, 6, edgeL, H - 4, { background: `repeating-linear-gradient(90deg, #E9DCBE 0px, #E9DCBE 2px, #C9B48C 3px, #EFE3C6 4px)`, borderRadius: "8px 0 0 8px" })} />
      <div style={abs(4, H - 4, W + edgeR - 8, 14, { background: `repeating-linear-gradient(180deg, #E6D7B6 0px, #E6D7B6 2px, #BFA77D 3px)`, borderRadius: "0 0 8px 0" })} />
      <div style={abs(-W + 4, H - 4, W - 8, 14, { background: `repeating-linear-gradient(180deg, #E6D7B6 0px, #E6D7B6 2px, #BFA77D 3px)` })} />
    </>
  );
};

export const Page: React.FC<{ side?: "left" | "right"; children?: ReactNode; tint?: string }> = ({ side = "right", children, tint }) => (
  <div style={{ position: "relative", width: PAGE.w, height: PAGE.h, overflow: "hidden", backgroundImage: `url(${paperURL()})`, backgroundSize: "420px 420px", backgroundColor: B.paper }}>
    {tint ? <div style={abs(0, 0, PAGE.w, PAGE.h, { background: tint })} /> : null}
    {children}
    <div
      style={abs(0, 0, PAGE.w, PAGE.h, {
        pointerEvents: "none",
        background:
          side === "right"
            ? "linear-gradient(90deg, rgba(70,45,20,0.42) 0%, rgba(70,45,20,0.16) 4%, rgba(70,45,20,0) 11%, rgba(255,255,255,0.08) 40%, rgba(70,45,20,0) 80%, rgba(70,45,20,0.1) 100%)"
            : "linear-gradient(270deg, rgba(70,45,20,0.42) 0%, rgba(70,45,20,0.16) 4%, rgba(70,45,20,0) 11%, rgba(255,255,255,0.08) 40%, rgba(70,45,20,0) 80%, rgba(70,45,20,0.1) 100%)",
      })}
    />
    <div style={abs(0, 0, PAGE.w, PAGE.h, { pointerEvents: "none", background: "linear-gradient(160deg, rgba(255,250,235,0.18) 0%, rgba(255,250,235,0) 40%, rgba(60,35,10,0.08) 100%)" })} />
  </div>
);

export const Verso: React.FC<{ seed?: number }> = ({ seed = 0 }) => (
  <div style={abs(0, 0, PAGE.w, PAGE.h)}>
    <div style={abs(110, 110, 780, 4, { background: "rgba(42,29,19,0.35)" })} />
    {Array.from({ length: 24 }, (_, i) => (
      <div key={i} style={abs(110, 200 + i * 48, 780 - (i % 6 === 5 ? 320 : random(`v${seed}${i}`) * 80), 14, { background: "rgba(42,29,19,0.13)", borderRadius: 7 })} />
    ))}
    <svg width={PAGE.w} height={PAGE.h} style={abs(0, 0, PAGE.w, PAGE.h)}>
      <path d="M 430 1390 Q 500 1350 570 1390 M 470 1400 L 530 1400" stroke="rgba(42,29,19,0.4)" strokeWidth={4} fill="none" />
    </svg>
  </div>
);

export const TurningSheet: React.FC<{ p: number; front: ReactNode; back: ReactNode }> = ({ p, front, back }) => {
  const a = Math.PI * Math.max(0, Math.min(1, p));
  const lift = Math.sin(a);
  if (p < 0.5) {
    const s = Math.max(0.001, Math.cos(a));
    return (
      <>
        <div style={abs(PAGE.w * s - 10, 0, 60 + 220 * lift, PAGE.h, { background: `linear-gradient(90deg, rgba(40,20,5,${0.45 * lift}), rgba(40,20,5,0))`, pointerEvents: "none" })} />
        <div style={{ position: "absolute", left: 0, top: 0, width: PAGE.w, height: PAGE.h, transformOrigin: "0 50%", transform: `scaleX(${s}) skewY(${-3 * lift}deg)` }}>
          <Page side="right">{front}</Page>
          <div style={abs(0, 0, PAGE.w, PAGE.h, { background: `linear-gradient(90deg, rgba(40,20,5,${0.05 + 0.35 * lift}) 0%, rgba(255,250,235,${0.25 * lift}) 70%, rgba(40,20,5,${0.3 * lift}) 100%)` })} />
        </div>
      </>
    );
  }
  const s = Math.max(0.001, -Math.cos(a));
  return (
    <>
      <div style={abs(-PAGE.w * s - 60 - 220 * lift + 10, 0, 60 + 220 * lift, PAGE.h, { background: `linear-gradient(270deg, rgba(40,20,5,${0.45 * lift}), rgba(40,20,5,0))`, pointerEvents: "none" })} />
      <div style={{ position: "absolute", left: -PAGE.w, top: 0, width: PAGE.w, height: PAGE.h, transformOrigin: "100% 50%", transform: `scaleX(${s}) skewY(${3 * lift}deg)` }}>
        <Page side="left">{back}</Page>
        <div style={abs(0, 0, PAGE.w, PAGE.h, { background: `linear-gradient(270deg, rgba(40,20,5,${0.05 + 0.35 * lift}) 0%, rgba(255,250,235,${0.25 * lift}) 70%, rgba(40,20,5,${0.3 * lift}) 100%)` })} />
      </div>
    </>
  );
};

export const Ribbon: React.FC<{ onPage: boolean; tug?: number; f: number }> = ({ onPage, tug = 0, f }) => {
  const sway = Math.sin(f * 0.05) * 6;
  const pull = tug * 160;
  const d = onPage
    ? `M 8 -60 C 12 400 18 1000 24 ${1500 - pull} C 34 ${1640 - pull} ${60 + sway} ${1760 - pull} ${90 + sway} ${1900 - pull * 1.4}`
    : `M -6 ${1440 - pull} C 10 ${1560 - pull} ${30 + sway} ${1700 - pull} ${60 + sway} ${1900 - pull * 1.4}`;
  return (
    <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <path d={d} stroke="rgba(0,0,0,0.35)" strokeWidth={64} fill="none" transform="translate(14 20)" style={{ filter: "blur(8px)" }} />
      <path d={d} stroke={B.ribbon} strokeWidth={60} fill="none" />
      <path d={d} stroke="rgba(255,160,150,0.35)" strokeWidth={14} fill="none" transform="translate(-14 0)" />
      <path d={d} stroke="rgba(80,0,0,0.35)" strokeWidth={8} fill="none" transform="translate(24 0)" />
    </svg>
  );
};

export const Pencil: React.FC<{ len?: number; shadow?: number }> = ({ len = 900, shadow = 1 }) => {
  const w = 58;
  const body = (
    <>
      <polygon points={`0,0 34,${-w * 0.16} 34,${w * 0.16}`} fill="#2B2B30" />
      <polygon points={`34,${-w * 0.16} 120,${-w / 2} 120,${w / 2} 34,${w * 0.16}`} fill="#E8C597" />
      <path d={`M 34 ${-w * 0.16} L 120 ${-w / 2} L 120 ${-w / 6} Z`} fill="#D2A774" />
      <rect x={120} y={-w / 2} width={len - 300} height={w} fill="#F2B632" />
      <rect x={120} y={-w / 2} width={len - 300} height={w / 3} fill="#FFD25E" />
      <rect x={120} y={w / 6} width={len - 300} height={w / 3} fill="#C98A12" />
      <path d={`M 120 ${-w / 2} Q 106 ${-w / 6} 120 0 Q 106 ${w / 6} 120 ${w / 2}`} fill="#F2B632" />
      <rect x={len - 180} y={-w / 2 - 2} width={90} height={w + 4} fill="#B8BCC4" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={len - 172 + i * 22} y={-w / 2 - 2} width={6} height={w + 4} fill="#8C9099" />
      ))}
      <rect x={len - 92} y={-w / 2} width={92} height={w} rx={14} fill="#E77C86" />
      <rect x={len - 92} y={-w / 2} width={92} height={w / 3} rx={8} fill="#F4A2A9" />
    </>
  );
  return (
    <svg width={len + 80} height={160} viewBox={`-20 -80 ${len + 80} 160`} style={{ overflow: "visible" }}>
      {shadow > 0 ? (
        <g transform="translate(26 34)" opacity={0.35 * shadow} style={{ filter: "blur(6px)" }}>
          <rect x={30} y={-w / 2} width={len - 30} height={w} rx={10} fill="#000" />
        </g>
      ) : null}
      {body}
    </svg>
  );
};

export const PencilAt: React.FC<{ x: number; y: number; rot: number; lift?: number; len?: number }> = ({ x, y, rot, lift = 0, len = 900 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transform: `rotate(${rot}deg)`, transformOrigin: "0 0" }}>
    <div style={{ position: "absolute", left: -20, top: -80 - lift * 10, transform: `scale(${1 + lift * 0.04})`, transformOrigin: "20px 80px" }}>
      <Pencil len={len} shadow={1 + lift} />
    </div>
  </div>
);

export const Mug: React.FC<{ r?: number; f: number }> = ({ r = 230, f }) => (
  <svg width={r * 2 + 200} height={r * 2 + 200} viewBox={`${-r - 100} ${-r - 100} ${r * 2 + 200} ${r * 2 + 200}`} style={{ overflow: "visible" }}>
    <circle cx={40} cy={56} r={r + 10} fill="rgba(0,0,0,0.45)" style={{ filter: "blur(20px)" }} />
    <path d={`M ${r - 10} -60 C ${r + 110} -70 ${r + 110} 70 ${r - 10} 60`} stroke="#E9E2D4" strokeWidth={46} fill="none" />
    <path d={`M ${r - 10} -60 C ${r + 110} -70 ${r + 110} 70 ${r - 10} 60`} stroke="rgba(0,0,0,0.15)" strokeWidth={10} fill="none" transform="translate(6 10)" />
    <circle r={r} fill="#EFE8DA" />
    <circle r={r} fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth={6} />
    <circle r={r - 30} fill="#D9D0BF" />
    <circle r={r - 40} fill="#4A2A15" />
    <circle r={r - 40} fill="url(#cp-coffee)" />
    <defs>
      <radialGradient id="cp-coffee" cx="0.4" cy="0.35" r="0.7">
        <stop offset="0" stopColor="#8A5530" />
        <stop offset="0.6" stopColor="#4A2A15" />
        <stop offset="1" stopColor="#2A1408" />
      </radialGradient>
    </defs>
    <ellipse cx={-r * 0.3} cy={-r * 0.32} rx={r * 0.28} ry={r * 0.1} fill="rgba(255,240,220,0.28)" transform={`rotate(-30 ${-r * 0.3} ${-r * 0.32})`} />
    <circle r={r - 70 + Math.sin(f * 0.08) * 4} fill="none" stroke="rgba(255,230,200,0.08)" strokeWidth={3} />
  </svg>
);

export const Die: React.FC<{ size?: number; pips?: number }> = ({ size = 170, pips = 5 }) => {
  const s = size;
  const at: Record<number, [number, number][]> = {
    1: [[0.5, 0.5]],
    2: [[0.28, 0.28], [0.72, 0.72]],
    3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]],
    4: [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]],
    5: [[0.26, 0.26], [0.74, 0.26], [0.5, 0.5], [0.26, 0.74], [0.74, 0.74]],
    6: [[0.28, 0.24], [0.72, 0.24], [0.28, 0.5], [0.72, 0.5], [0.28, 0.76], [0.72, 0.76]],
  };
  return (
    <svg width={s + 60} height={s + 60} viewBox={`-10 -10 ${s + 60} ${s + 60}`} style={{ overflow: "visible" }}>
      <rect x={18} y={26} width={s} height={s} rx={s * 0.18} fill="rgba(0,0,0,0.45)" style={{ filter: "blur(10px)" }} />
      <rect width={s} height={s} rx={s * 0.18} fill="#F4EEE2" />
      <rect width={s} height={s} rx={s * 0.18} fill="url(#cp-die)" />
      <defs>
        <linearGradient id="cp-die" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="rgba(255,255,255,0.5)" />
          <stop offset="1" stopColor="rgba(120,100,80,0.3)" />
        </linearGradient>
      </defs>
      {(at[pips] ?? []).map(([x, y], i) => (
        <circle key={i} cx={x * s} cy={y * s} r={s * 0.085} fill={pips === 1 ? B.red : B.ink} />
      ))}
    </svg>
  );
};

export const Eraser: React.FC<{ w?: number }> = ({ w = 260 }) => (
  <svg width={w + 40} height={w * 0.45 + 40} viewBox={`-10 -10 ${w + 40} ${w * 0.45 + 40}`} style={{ overflow: "visible" }}>
    <rect x={14} y={18} width={w} height={w * 0.4} rx={16} fill="rgba(0,0,0,0.4)" style={{ filter: "blur(8px)" }} />
    <rect width={w} height={w * 0.4} rx={16} fill="#F2E9DE" />
    <rect x={w * 0.38} width={w * 0.62} height={w * 0.4} rx={6} fill="#2F67B4" />
    <rect x={w * 0.38} width={w * 0.62} height={w * 0.12} fill="rgba(255,255,255,0.2)" />
  </svg>
);

export const NotePad: React.FC<{ w?: number; f: number }> = ({ w = 420 }) => (
  <svg width={w + 40} height={w + 40} viewBox={`-10 -10 ${w + 40} ${w + 40}`} style={{ overflow: "visible" }}>
    <rect x={16} y={22} width={w} height={w} fill="rgba(0,0,0,0.4)" style={{ filter: "blur(10px)" }} />
    <rect width={w} height={w} fill="#F7D96A" />
    <rect width={w} height={w * 0.1} fill="rgba(0,0,0,0.06)" />
    <path d={`M ${w * 0.15} ${w * 0.32} q ${w * 0.1} -${w * 0.06} ${w * 0.2} 0 t ${w * 0.2} 0 t ${w * 0.2} 0 M ${w * 0.15} ${w * 0.5} q ${w * 0.1} -${w * 0.06} ${w * 0.2} 0 t ${w * 0.2} 0 M ${w * 0.15} ${w * 0.68} l ${w * 0.08} ${w * 0.08} l ${w * 0.16} -${w * 0.18}`} stroke="#5A4A2A" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.6} />
  </svg>
);

const J = (seed: string, i: number, amt: number) => (random(`${seed}-${i}`) - 0.5) * 2 * amt;

export const rough = (pts: [number, number][], seed: string, amt = 3, close = true) => {
  const out: string[] = [];
  const list = close ? [...pts, pts[0]!] : pts;
  let k = 0;
  for (let i = 0; i < list.length - 1; i++) {
    const [x1, y1] = list[i]!;
    const [x2, y2] = list[i + 1]!;
    const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 70));
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const x = x1 + (x2 - x1) * t + (j === 0 ? 0 : J(seed, k, amt));
      const y = y1 + (y2 - y1) * t + (j === 0 ? 0 : J(seed, k + 500, amt));
      out.push(`${out.length === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
      k++;
    }
  }
  const last = list[list.length - 1]!;
  out.push(`L ${last[0]} ${last[1]}`);
  return out.join(" ") + (close ? " Z" : "");
};

export const roughEllipse = (cx: number, cy: number, rx: number, ry: number, seed: string, amt = 3) => {
  const n = 30;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const j = i === n ? 0 : J(seed, i, amt);
    pts.push(`${i === 0 ? "M" : "L"} ${(cx + Math.cos(a) * (rx + j)).toFixed(1)} ${(cy + Math.sin(a) * (ry + j)).toFixed(1)}`);
  }
  return pts.join(" ") + " Z";
};

const INK = { stroke: B.ink, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const Wash: React.FC<{ d: string; fill: string; o?: number; line?: boolean }> = ({ d, fill, o = 1, line = true }) => (
  <g opacity={o}>
    <path d={d} fill={fill} opacity={0.92} />
    <path d={d} fill="none" stroke={fill} strokeWidth={10} opacity={0.35} style={{ mixBlendMode: "multiply" }} />
    {line ? <path d={d} fill="none" {...INK} /> : null}
  </g>
);

export const Env: React.FC<{ x: number; y: number; w: number; rot?: number; o?: number; tone?: string; label?: string; labelColor?: string }> = ({ x, y, w, rot = 0, o = 1, tone = B.cream, label, labelColor = B.ink }) => {
  const h = w * 0.66;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      <rect x={-w / 2 + 6} y={-h / 2 + 8} width={w} height={h} rx={4} fill="rgba(0,0,0,0.25)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={4} fill={tone} stroke={B.ink} strokeWidth={Math.max(2.5, w * 0.03)} />
      <path d={`M ${-w / 2} ${-h / 2} L 0 ${h * 0.08} L ${w / 2} ${-h / 2}`} fill="none" stroke={B.ink} strokeWidth={Math.max(2.5, w * 0.03)} strokeLinejoin="round" />
      {label ? (
        <text x={0} y={h * 0.36} textAnchor="middle" fontFamily={FONT.display} fontWeight={700} fontSize={w * 0.17} fill={labelColor} letterSpacing="-0.02em">
          {label}
        </text>
      ) : null}
    </g>
  );
};

export const ArtFrame: React.FC<{ w?: number; h: number; sky?: string; children: ReactNode }> = ({ w = 860, h, sky = B.sky, children }) => (
  <div style={{ position: "relative", width: w, height: h }}>
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0, overflow: "hidden", borderRadius: 6 }}>
      <rect width={w} height={h} fill={sky} />
      {children}
    </svg>
    <svg width={w + 20} height={h + 20} viewBox={`-10 -10 ${w + 20} ${h + 20}`} style={{ position: "absolute", left: -10, top: -10, overflow: "visible", pointerEvents: "none" }}>
      <path d={rough([[0, 0], [w, 0], [w, h], [0, h]], `frame${w}${h}`, 2)} fill="none" {...INK} strokeWidth={6} />
      <path d={rough([[-12, -12], [w + 12, -12], [w + 12, h + 12], [-12, h + 12]], `frame2${w}${h}`, 2)} fill="none" stroke={B.ink} strokeWidth={2.5} />
    </svg>
  </div>
);

export const RunningHead: React.FC<{ text: string; color?: string }> = ({ text, color = B.inkSoft }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
    <div style={{ width: 120, height: 3, background: color, opacity: 0.6 }} />
    <div style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: 40, letterSpacing: "0.16em", color, textTransform: "uppercase" }}>{text}</div>
    <div style={{ width: 120, height: 3, background: color, opacity: 0.6 }} />
  </div>
);

export const PageTitle: React.FC<{ text: ReactNode; y?: number; size?: number; color?: string; p?: number }> = ({ text, y = 130, size = 132, color = B.ink, p = 1 }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: y, textAlign: "center", fontFamily: FONT.serif, fontSize: size, lineHeight: 1, letterSpacing: "-0.015em", color, opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>{text}</div>
);

export const Folio: React.FC = () => (
  <svg width={PAGE.w} height={80} style={abs(0, PAGE.h - 110, PAGE.w, 80)}>
    <path d="M 380 40 Q 440 10 500 40 Q 560 70 620 40" stroke={B.inkSoft} strokeWidth={4} fill="none" />
    <circle cx={500} cy={40} r={9} fill={B.inkSoft} />
  </svg>
);

const Cloud: React.FC<{ x: number; y: number; s: number; fill: string; seed: string }> = ({ x, y, s, fill, seed }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Wash d={`${roughEllipse(0, 0, 120, 70, seed + "a")} ${roughEllipse(-110, 30, 90, 55, seed + "b")} ${roughEllipse(110, 34, 100, 55, seed + "c")} ${roughEllipse(0, 50, 150, 45, seed + "d")}`} fill={fill} line={false} />
    <path d={`M -200 70 Q -190 20 -140 10 Q -120 -60 -40 -66 Q 20 -110 90 -60 Q 170 -50 190 20 Q 230 40 210 80 Z`} fill="none" {...INK} strokeWidth={4} />
  </g>
);

const Sack: React.FC<{ x: number; y: number; s?: number; f: number; full?: number }> = ({ x, y, s = 1, f, full = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={20} cy={150} rx={190} ry={30} fill="rgba(0,0,0,0.25)" />
    {full > 0
      ? [0, 1, 2, 3, 4, 5, 6].map((i) => (
          <Env key={i} x={-110 + i * 36 + Math.sin(f * 0.2 + i) * 2} y={-150 - (i % 3) * 34 - Math.abs(Math.sin(f * 0.15 + i * 1.3)) * 6 * full} w={120} rot={-30 + i * 10} o={full} />
        ))
      : null}
    <Wash d={rough([[-150, -110], [150, -110], [190, 40], [150, 150], [-150, 150], [-190, 40]], "sack", 6)} fill="#C9A26B" />
    <path d={rough([[-120, -100], [120, -100]], "sackrope", 4, false)} stroke="#7A5530" strokeWidth={14} fill="none" />
    <rect x={-130} y={-10} width={260} height={84} rx={10} fill={B.cream} stroke={B.ink} strokeWidth={4} transform="rotate(-4)" />
    <text x={0} y={46} transform="rotate(-4)" textAnchor="middle" fontFamily={FONT.display} fontWeight={720} fontSize={46} fill={B.ink} letterSpacing="-0.03em">
      willowrig.co
    </text>
  </g>
);

const Bolt: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M 0 0 L 40 0 L 14 70 L 52 70 L -20 190 L 6 100 L -30 100 Z" fill={B.sun} stroke={B.ink} strokeWidth={4} strokeLinejoin="round" opacity={o} />
);

const Sun: React.FC<{ x: number; y: number; r: number; f: number }> = ({ x, y, r, f }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2 + f * 0.004;
      return <line key={i} x1={Math.cos(a) * (r + 18)} y1={Math.sin(a) * (r + 18)} x2={Math.cos(a) * (r + 50)} y2={Math.sin(a) * (r + 50)} stroke="#E0A42A" strokeWidth={9} strokeLinecap="round" />;
    })}
    <Wash d={roughEllipse(0, 0, r, r, "sun", 2)} fill={B.sun} />
  </g>
);

const Arrow: React.FC<{ x: number; y: number; w: number; h: number; dir: 1 | -1; fill: string; text: string; color?: string; size?: number; rot?: number }> = ({ x, y, w, h, dir, fill, text, color = B.cream, size = 48, rot = 0 }) => {
  const t = h / 2;
  const pts: [number, number][] = dir > 0 ? [[0, 0], [w - t, 0], [w, t], [w - t, h], [0, h]] : [[t, 0], [w, 0], [w, h], [t, h], [0, t]];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={rough(pts, `arrow${text}`, 2)} fill="rgba(0,0,0,0.25)" transform="translate(8 10)" />
      <Wash d={rough(pts, `arrow${text}`, 2)} fill={fill} />
      <text x={dir > 0 ? (w - t) / 2 + 6 : t + (w - t) / 2 - 6} y={h / 2 + size * 0.36} textAnchor="middle" fontFamily={FONT.display} fontWeight={760} fontSize={size} fill={color} letterSpacing="-0.02em">
        {text}
      </text>
    </g>
  );
};

export const CrossroadsArt: React.FC<{ f: number; w?: number; h?: number; chosen?: "today" | "setup" | null }> = ({ f, w = 860, h = 640, chosen = null }) => (
  <ArtFrame w={w} h={h}>
    <rect width={w / 2} height={h} fill="#8F95A3" />
    <rect x={w / 2} width={w / 2} height={h} fill="#CFE6EE" />
    <rect width={w} height={h} fill="url(#cp-split)" />
    <defs>
      <linearGradient id="cp-split" x1="0" x2="1">
        <stop offset="0.35" stopColor="rgba(80,85,100,0)" />
        <stop offset="0.5" stopColor="rgba(200,210,220,0.5)" />
        <stop offset="0.65" stopColor="rgba(230,240,245,0)" />
      </linearGradient>
    </defs>
    <Cloud x={150} y={110} s={1.15} fill={B.storm} seed="c1" />
    <Cloud x={330} y={70} s={0.8} fill={B.stormDeep} seed="c2" />
    {Array.from({ length: 16 }, (_, i) => {
      const x0 = 40 + ((i * 53) % 360);
      const y0 = 170 + ((f * 9 + i * 37) % 220);
      return <line key={i} x1={x0} y1={y0} x2={x0 - 10} y2={y0 + 30} stroke="#4B5262" strokeWidth={4} strokeLinecap="round" />;
    })}
    <Bolt x={230} y={150} s={0.8} o={Math.sin(f * 0.21) > 0.6 ? 1 : 0.15} />
    <Sun x={700} y={120} r={62} f={f} />
    <g transform={`translate(0 ${h - 640})`}>
    <Wash d={rough([[0, 380], [200, 340], [430, 360], [660, 330], [w, 350], [w, 640], [0, 640]], "hills", 5)} fill={B.grass} />
    <Wash d={rough([[0, 420], [300, 400], [w * 0.5, 430], [w, 410], [w, 640], [0, 640]], "hills2", 5)} fill={B.grassDeep} line={false} />
    <path d={`M ${w * 0.5 - 90} 640 L ${w * 0.5 - 20} 470 L 160 360 L 120 362 L ${w * 0.5 - 70} 470 L ${w * 0.5 - 200} 640 Z`} fill={chosen === "today" ? "#D9A08E" : "#E6CFA0"} stroke={B.ink} strokeWidth={4} strokeLinejoin="round" />
    <path d={`M ${w * 0.5 + 90} 640 L ${w * 0.5 + 20} 470 L 700 352 L 740 354 L ${w * 0.5 + 70} 470 L ${w * 0.5 + 200} 640 Z`} fill={chosen === "setup" ? "#BFE0A6" : "#E6CFA0"} stroke={B.ink} strokeWidth={4} strokeLinejoin="round" />
    <path d={`M ${w * 0.5 - 90} 640 L ${w * 0.5} 470 L ${w * 0.5 + 90} 640 Z`} fill="#E6CFA0" />
    <rect x={w / 2 - 14} y={190} width={28} height={330} fill="#8A5A32" stroke={B.ink} strokeWidth={4} />
    <Arrow x={w / 2 - 330} y={210} w={320} h={96} dir={-1} fill={B.red} text="ALL TODAY" size={44} rot={-3} />
    <Arrow x={w / 2 + 10} y={320} w={320} h={96} dir={1} fill={B.green} text="THE SETUP" size={44} rot={2} />
    <Sack x={170} y={500} s={0.72} f={f} />
    </g>
  </ArtFrame>
);

export type ChoiceState = { hot?: number; tick?: number; fill?: number; strike?: number };

export const Choice: React.FC<{ label: string; sub: string; tone: "red" | "green"; state: ChoiceState; w?: number; icon: "storm" | "sun" }> = ({ label, sub, tone, state, w = 880, icon }) => {
  const { hot = 0, tick = 0, fill = 0, strike = 0 } = state;
  const c = tone === "red" ? B.red : B.green;
  const cd = tone === "red" ? B.redDeep : B.greenDeep;
  const h = 196;
  const text = fill > 0.5 ? B.cream : B.ink;
  const subC = fill > 0.5 ? "rgba(255,248,230,0.85)" : B.inkSoft;
  return (
    <div style={{ position: "relative", width: w, height: h, transform: `scale(${1 + 0.03 * hot})`, transformOrigin: "50% 50%" }}>
      <div style={abs(10, 14, w, h, { borderRadius: 30, background: "rgba(60,35,10,0.22)", filter: "blur(4px)" })} />
      <div style={abs(0, 0, w, h, { borderRadius: 30, background: B.paper, border: `6px solid ${hot > 0 || fill > 0 ? c : B.ink}`, boxSizing: "border-box" })} />
      <div style={abs(0, 0, w, h, { borderRadius: 30, background: `linear-gradient(180deg, ${c}, ${cd})`, opacity: fill, clipPath: `inset(0 ${100 - fill * 100}% 0 0 round 30px)` })} />
      <div style={abs(0, 0, w, h, { borderRadius: 30, boxShadow: `0 0 0 ${10 * hot}px ${tone === "red" ? "rgba(201,48,42,0.25)" : "rgba(44,138,77,0.25)"}` })} />
      <svg width={130} height={130} viewBox="-65 -65 130 130" style={abs(34, (h - 130) / 2, 130, 130)}>
        <circle r={50} fill={fill > 0.5 ? B.cream : "rgba(255,255,255,0.4)"} stroke={fill > 0.5 ? B.cream : B.ink} strokeWidth={6} />
        {icon === "storm" ? (
          <g opacity={tick > 0 ? 0.2 : 1}>
            <path d="M -30 6 Q -32 -18 -10 -20 Q -2 -38 18 -30 Q 36 -28 32 -6 Q 40 4 30 10 Z" fill={B.storm} stroke={B.ink} strokeWidth={3} />
            <path d="M -2 12 L 8 12 L 0 28 L 10 28 L -8 46 L -2 32 L -10 32 Z" fill={B.sun} stroke={B.ink} strokeWidth={2} />
          </g>
        ) : (
          <g opacity={tick > 0 ? 0.2 : 1}>
            <circle r={20} fill={B.sun} stroke={B.ink} strokeWidth={3} />
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2;
              return <line key={i} x1={Math.cos(a) * 27} y1={Math.sin(a) * 27} x2={Math.cos(a) * 36} y2={Math.sin(a) * 36} stroke="#D8981C" strokeWidth={5} strokeLinecap="round" />;
            })}
          </g>
        )}
        <path d="M -30 2 L -8 26 L 34 -28" fill="none" stroke={fill > 0.5 ? cd : "#3A3A40"} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tick} />
      </svg>
      <div style={{ position: "absolute", left: 190, right: 30, top: 30, fontFamily: FONT.display, fontWeight: 700, fontSize: 64, lineHeight: 1.05, letterSpacing: "-0.035em", color: text }}>{label}</div>
      <div style={{ position: "absolute", left: 192, right: 30, top: 116, fontFamily: FONT.display, fontWeight: 520, fontSize: 42, letterSpacing: "-0.02em", color: subC }}>{sub}</div>
      {strike > 0 ? (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={abs(0, 0, w, h, { overflow: "visible" })}>
          <path d={`M 30 ${h * 0.62} Q ${w * 0.3} ${h * 0.4} ${w * 0.55} ${h * 0.52} T ${w - 20} ${h * 0.36}`} fill="none" stroke="#2D2D33" strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - strike} opacity={0.85} />
        </svg>
      ) : null}
    </div>
  );
};

const Pit: React.FC<{ x: number; y: number; glow: number }> = ({ x, y, glow }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse rx={300} ry={92} fill="#2A0E0B" stroke={B.ink} strokeWidth={5} />
    <ellipse rx={300} ry={92} fill={B.red} opacity={0.25 + 0.45 * glow} />
    <ellipse rx={230} ry={58} cy={12} fill="#120403" opacity={0.85} />
  </g>
);

const SpamSign: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) => {
  if (p <= 0) return null;
  const s = 1.5 - 0.5 * p;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${-4 * p})`} opacity={Math.min(1, p * 2)}>
      <rect x={-130} y={30} width={20} height={150} fill="#7A4A26" stroke={B.ink} strokeWidth={4} />
      <rect x={110} y={30} width={20} height={150} fill="#7A4A26" stroke={B.ink} strokeWidth={4} />
      <rect x={-205} y={-80} width={410} height={150} rx={14} fill="rgba(0,0,0,0.3)" transform="translate(10 12)" />
      <Wash d={rough([[-205, -80], [205, -80], [205, 70], [-205, 70]], "spamsign", 3)} fill={B.red} />
      <text x={0} y={34} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={118} fill={B.cream} letterSpacing="0.02em">
        SPAM
      </text>
    </g>
  );
};

const flight = (t: number, x0: number, y0: number, x1: number, y1: number, arc: number) => ({ x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * arc });

const FLOCK = Array.from({ length: 14 }, (_, i) => ({ dx: (random(`fx${i}`) - 0.5) * 360, dy: (random(`fy${i}`) - 0.5) * 50, rot: (random(`fr${i}`) - 0.5) * 70, arc: 120 + random(`fa${i}`) * 140 }));

export const StormArt: React.FC<{ f: number; fly: number[]; spam: number; sign?: boolean; dim?: number; w?: number; h?: number }> = ({ f, fly, spam, sign = true, dim = 0, w = 860, h = 1000 }) => (
  <ArtFrame w={w} h={h} sky="#7F8696">
    <rect width={w} height={h} fill="url(#cp-stormsky)" />
    <defs>
      <linearGradient id="cp-stormsky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4A505E" />
        <stop offset="0.6" stopColor="#8E95A3" />
        <stop offset="1" stopColor="#6B4A44" />
      </linearGradient>
    </defs>
    <Cloud x={220} y={100} s={1.4} fill={B.stormDeep} seed="s1" />
    <Cloud x={640} y={130} s={1.2} fill={B.storm} seed="s2" />
    {Array.from({ length: 22 }, (_, i) => {
      const x0 = 30 + ((i * 41) % (w - 60));
      const y0 = 200 + ((f * 11 + i * 53) % 380);
      return <line key={i} x1={x0} y1={y0} x2={x0 - 12} y2={y0 + 36} stroke="#3C4250" strokeWidth={4} strokeLinecap="round" opacity={0.8} />;
    })}
    <Bolt x={560} y={170} s={1.1} o={Math.sin(f * 0.17 + 1) > 0.7 ? 1 : 0.12} />
    <Wash d={rough([[0, 400], [280, 380], [340, 450], [310, 530], [0, 550]], "cliff", 5)} fill="#7A6A55" />
    <Wash d={rough([[0, 660], [140, 620], [w - 140, 620], [w, 660], [w, h], [0, h]], "ground", 6)} fill="#5E4A3E" />
    <Wash d={rough([[0, 860], [w, 840], [w, h], [0, h]], "ground2", 6)} fill="#4A3A30" line={false} />
    <Pit x={w / 2 + 40} y={720} glow={spam} />
    <Sack x={140} y={330} s={0.66} f={f} full={Math.max(0, 1 - (fly[fly.length - 1] ?? 0))} />
    {FLOCK.map((e, i) => {
      const t = fly[i % fly.length] ?? 0;
      if (t <= 0) return null;
      const p = flight(t, 170 + e.dx * 0.1, 240, w / 2 + 40 + e.dx * 0.6, 712 + e.dy * 0.5, e.arc);
      return <Env key={i} x={p.x} y={p.y} w={150 - 40 * t} rot={e.rot * t + 10 * Math.sin(f * 0.3 + i)} />;
    })}
    {sign ? <SpamSign x={w / 2 + 40} y={440} p={spam} /> : null}
    {dim > 0 ? <rect width={w} height={h} fill="#1A0A08" opacity={dim} /> : null}
  </ArtFrame>
);

export const Invoice: React.FC<{ w?: number; stamp?: number }> = ({ w = 380, stamp = 0 }) => {
  const h = w * 1.25;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={abs(14, 20, w, h, { background: "rgba(0,0,0,0.35)", filter: "blur(10px)" })} />
      <div style={abs(0, 0, w, h, { background: "#FFFDF6", border: `4px solid ${B.ink}`, boxSizing: "border-box" })} />
      <div style={{ position: "absolute", left: w * 0.1, top: w * 0.09, fontFamily: FONT.display, fontWeight: 800, fontSize: w * 0.15, letterSpacing: "-0.02em", color: B.ink }}>INVOICE</div>
      <div style={{ position: "absolute", left: w * 0.1, top: w * 0.3, fontFamily: FONT.display, fontWeight: 600, fontSize: w * 0.105, color: B.inkSoft }}>willowrig.co</div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={abs(w * 0.1, w * 0.5 + i * w * 0.12, w * (i === 3 ? 0.4 : 0.8), w * 0.035, { background: "rgba(42,29,19,0.25)", borderRadius: 4 })} />
      ))}
      <div style={abs(w * 0.55, h - w * 0.2, w * 0.35, w * 0.06, { background: B.ink, borderRadius: 4 })} />
      {stamp > 0 ? (
        <div
          style={{
            position: "absolute",
            left: w * 0.06,
            top: h * 0.38,
            width: w * 0.88,
            textAlign: "center",
            fontFamily: FONT.display,
            fontWeight: 800,
            fontSize: w * 0.24,
            color: B.red,
            border: `${w * 0.022}px solid ${B.red}`,
            borderRadius: 12,
            transform: `rotate(-14deg) scale(${1.6 - 0.6 * stamp})`,
            opacity: Math.min(1, stamp * 1.6),
            mixBlendMode: "multiply",
          }}
        >
          SPAM
        </div>
      ) : null}
    </div>
  );
};

export const Pin: React.FC<{ color?: string; s?: number }> = ({ color = B.red, s = 1 }) => (
  <svg width={120 * s} height={120 * s} viewBox="-60 -60 120 120" style={{ overflow: "visible" }}>
    <ellipse cx={22} cy={30} rx={34} ry={22} fill="rgba(0,0,0,0.35)" style={{ filter: "blur(5px)" }} />
    <circle r={36} fill={color} stroke="rgba(0,0,0,0.35)" strokeWidth={3} />
    <circle cx={-10} cy={-12} r={12} fill="rgba(255,255,255,0.45)" />
  </svg>
);

export const RushPage: React.FC<{ k: number }> = ({ k }) => (
  <div style={abs(0, 0, PAGE.w, PAGE.h)}>
    <div style={abs(0, 0, PAGE.w, PAGE.h, { background: `radial-gradient(ellipse at 50% 50%, rgba(201,48,42,0) 40%, rgba(201,48,42,${0.15 + 0.12 * k}) 100%)` })} />
    <PageTitle text={["Deeper.", "And deeper.", "No way back."][k % 3]} color={B.red} y={180} size={120} />
    <svg width={PAGE.w} height={PAGE.h} style={abs(0, 0, PAGE.w, PAGE.h)}>
      {Array.from({ length: 6 + k * 3 }, (_, i) => (
        <Env key={i} x={160 + ((i * 197 + k * 61) % 700)} y={460 + ((i * 131 + k * 89) % 780)} w={130} rot={(i * 37) % 60 - 30} tone="#F3D5CF" />
      ))}
    </svg>
  </div>
);

export const EndTitle: React.FC<{ text: string; color: string; p: number; size?: number }> = ({ text, color, p, size = 230 }) => (
  <div
    style={{
      fontFamily: FONT.serif,
      fontSize: size,
      lineHeight: 0.95,
      color,
      letterSpacing: "-0.01em",
      textAlign: "center",
      transform: `scale(${1.25 - 0.25 * p})`,
      opacity: Math.min(1, p * 1.5),
      textShadow: `0 0 ${2 + 10 * (1 - p)}px ${color}`,
    }}
  >
    {text}
  </div>
);

export const Stamp: React.FC<{ text: string; color: string; p: number; size?: number; rot?: number }> = ({ text, color, p, size = 120, rot = -5 }) => {
  if (p <= 0) return null;
  return (
    <div
      style={{
        display: "inline-block",
        padding: `${size * 0.08}px ${size * 0.28}px ${size * 0.12}px`,
        border: `${size * 0.09}px solid ${color}`,
        borderRadius: size * 0.16,
        fontFamily: FONT.display,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: "0.02em",
        lineHeight: 1,
        color: B.cream,
        background: color,
        transform: `rotate(${rot}deg) scale(${1.7 - 0.7 * Math.min(1, p)})`,
        opacity: Math.min(1, p * 2),
        boxShadow: "10px 16px 26px rgba(40,20,5,0.35)",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

const Board: React.FC<{ y: number; p: number; name: string; sub: number; i: number }> = ({ y, p, name, sub, i }) => {
  if (p <= 0) return null;
  const w = 690;
  const h = 170;
  const dir = i % 2 === 0 ? 1 : -1;
  const x = dir > 0 ? 120 : 50;
  return (
    <g transform={`translate(${x + (1 - p) * 60 * dir} ${y}) rotate(${(1 - p) * 8 * dir + [-2, 1.5, -1][i]!})`} opacity={Math.min(1, p * 2)}>
      <Arrow x={0} y={0} w={w} h={h} dir={dir > 0 ? 1 : -1} fill="#F2E2BC" text="" />
      <text x={dir > 0 ? 40 : 120} y={78} fontFamily={FONT.display} fontWeight={740} fontSize={60} fill={B.ink} letterSpacing="-0.035em">
        {name}
      </text>
      <g opacity={sub}>
        <rect x={dir > 0 ? 40 : 120} y={100} width={260} height={50} rx={25} fill={B.green} />
        <text x={(dir > 0 ? 40 : 120) + 130} y={136} textAnchor="middle" fontFamily={FONT.display} fontWeight={650} fontSize={36} fill={B.cream}>
          cold email
        </text>
      </g>
    </g>
  );
};

export const DomainsArt: React.FC<{ f: number; boards: number[]; cold: number; w?: number; h?: number }> = ({ f, boards, cold, w = 860, h = 1000 }) => (
  <ArtFrame w={w} h={h} sky="#CFE6EE">
    <Cloud x={650 + Math.sin(f * 0.01) * 20} y={860} s={0.6} fill="#FFFFFF" seed="d1" />
    <Wash d={rough([[0, 760], [250, 720], [600, 740], [w, 710], [w, h], [0, h]], "dhill", 5)} fill={B.grass} />
    <Wash d={rough([[0, 860], [400, 830], [w, 850], [w, h], [0, h]], "dhill2", 5)} fill={B.grassDeep} line={false} />
    <path d={`M ${w / 2 - 70} ${h} Q ${w / 2} 850 ${w / 2 - 20} 760 L ${w / 2 + 20} 760 Q ${w / 2 + 40} 850 ${w / 2 + 70} ${h} Z`} fill="#E6CFA0" stroke={B.ink} strokeWidth={4} />
    <rect x={w / 2 - 22} y={70} width={44} height={720} fill="#8A5A32" stroke={B.ink} strokeWidth={5} />
    <circle cx={w / 2} cy={70} r={30} fill="#8A5A32" stroke={B.ink} strokeWidth={5} />
    <Board y={120} p={boards[0] ?? 0} name={DOMAIN.try} sub={cold} i={0} />
    <Board y={320} p={boards[1] ?? 0} name={DOMAIN.get} sub={cold} i={1} />
    <Board y={520} p={boards[2] ?? 0} name={DOMAIN.email} sub={cold} i={2} />
  </ArtFrame>
);

const STONES = Array.from({ length: 5 }, (_, i) => ({ x: 150 + i * 150, y: 830 - i * 120 - i * i * 6, r: 78 + i * 14 }));

export const WarmArt: React.FC<{ f: number; climb: number; flags: number[]; w?: number; h?: number }> = ({ f, climb, flags, w = 860, h = 1000 }) => {
  const t = climb * (STONES.length - 1);
  const k = Math.min(STONES.length - 2, Math.floor(t));
  const u = t - k;
  const a = STONES[k]!;
  const b = STONES[k + 1]!;
  const ex = a.x + (b.x - a.x) * u;
  const ey = a.y + (b.y - a.y) * u - Math.sin(Math.PI * u) * 90 - a.r * 0.75;
  const sunY = 560 - 300 * climb;
  const names = ["slow", "steady", "ready"];
  return (
    <ArtFrame w={w} h={h} sky="#F7DDB0">
      <rect width={w} height={h} fill="url(#cp-dawn)" />
      <defs>
        <linearGradient id="cp-dawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#BFD8E8" />
          <stop offset="0.55" stopColor="#F7D9A8" />
          <stop offset="1" stopColor="#F2B98A" />
        </linearGradient>
      </defs>
      <Sun x={690} y={sunY} r={92} f={f} />
      <Wash d={rough([[0, 600], [260, 500], [520, 350], [w, 240], [w, h], [0, h]], "warmhill", 6)} fill={B.grass} />
      <Wash d={rough([[0, 860], [300, 800], [w, 740], [w, h], [0, h]], "warmhill2", 6)} fill={B.grassDeep} line={false} />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M ${30 + i * 100} ${h - 20} q 10 -50 22 -70 M ${44 + i * 100} ${h - 20} q 4 -40 -10 -60`} stroke={B.grassDeep} strokeWidth={8} fill="none" strokeLinecap="round" />
      ))}
      {STONES.map((s, i) => (
        <g key={i}>
          <ellipse cx={s.x + 8} cy={s.y + 14} rx={s.r * 1.3} ry={s.r * 0.5} fill="rgba(0,0,0,0.22)" />
          <path d={roughEllipse(s.x, s.y, s.r * 1.3, s.r * 0.52, `st${i}`, 3)} fill={i <= t + 0.01 ? "#F6E3B0" : "#CFC4B0"} stroke={B.ink} strokeWidth={5} />
        </g>
      ))}
      {[1, 2, 4].map((si, i) => {
        const s = STONES[si]!;
        const p = flags[i] ?? 0;
        if (p <= 0) return null;
        const last = i === 2;
        return (
          <g key={i} transform={`translate(${s.x + (last ? -40 : 50)} ${s.y - 30}) scale(${0.4 + 0.6 * p})`}>
            <line x1={0} y1={0} x2={0} y2={-260} stroke={B.ink} strokeWidth={7} />
            <path d={rough(last ? [[0, -260], [-270, -225], [0, -180]] : [[0, -260], [250, -225], [0, -180]], `flag${i}`, 2)} fill={last ? B.green : "#F2E2BC"} stroke={B.ink} strokeWidth={5} />
            <text x={last ? -24 : 18} y={-204} textAnchor={last ? "end" : "start"} fontFamily={FONT.display} fontWeight={740} fontSize={54} fill={last ? B.cream : B.ink} letterSpacing="-0.03em">
              {names[i]}
            </text>
          </g>
        );
      })}
      <Env x={ex} y={ey} w={220} rot={Math.sin(f * 0.25) * 6} />
    </ArtFrame>
  );
};

export const LimitArt: React.FC<{ f: number; sign: number; pass: number[]; shut: number; w?: number; h?: number }> = ({ f, sign, pass, shut, w = 860, h = 1000 }) => {
  const gateX = 430;
  const open = (1 - shut) * Math.min(1, sign * 2);
  const done = pass[2] ?? 0;
  return (
    <ArtFrame w={w} h={h} sky="#CFE6EE">
      <Cloud x={700} y={90} s={0.6} fill="#FFFFFF" seed="l1" />
      <Wash d={rough([[0, 470], [w, 440], [w, h], [0, h]], "lhill", 5)} fill={B.grass} />
      <Wash d={rough([[0, 820], [w, 800], [w, h], [0, h]], "lhill2", 5)} fill={B.grassDeep} line={false} />
      <path d={`M 0 640 Q ${w / 2} 590 ${w} 630 L ${w} 740 Q ${w / 2} 700 0 760 Z`} fill="#E6CFA0" stroke={B.ink} strokeWidth={4} />
      {Array.from({ length: 9 }, (_, i) => {
        const x = 30 + i * 100;
        if (Math.abs(x - gateX) < 120) return null;
        return <rect key={i} x={x - 14} y={400} width={28} height={250} fill="#F2E7D0" stroke={B.ink} strokeWidth={4} />;
      })}
      <rect x={-10} y={450} width={gateX - 100} height={22} fill="#F2E7D0" stroke={B.ink} strokeWidth={4} />
      <rect x={gateX + 110} y={450} width={w} height={22} fill="#F2E7D0" stroke={B.ink} strokeWidth={4} />
      <rect x={-10} y={540} width={gateX - 100} height={22} fill="#F2E7D0" stroke={B.ink} strokeWidth={4} />
      <rect x={gateX + 110} y={540} width={w} height={22} fill="#F2E7D0" stroke={B.ink} strokeWidth={4} />
      <rect x={gateX - 120} y={340} width={34} height={330} fill="#8A5A32" stroke={B.ink} strokeWidth={4} />
      <rect x={gateX + 86} y={340} width={34} height={330} fill="#8A5A32" stroke={B.ink} strokeWidth={4} />
      <g transform={`translate(${gateX + 86} 400) scale(${1 - 0.85 * open} 1)`}>
        <rect x={-196} y={0} width={196} height={240} fill="none" stroke={B.green} strokeWidth={14} />
        <line x1={-196} y1={0} x2={0} y2={240} stroke={B.green} strokeWidth={10} />
      </g>
      <g transform={`translate(${gateX} 170) scale(${0.5 + 0.5 * sign})`} opacity={Math.min(1, sign * 2)}>
        <line x1={-110} y1={120} x2={-110} y2={180} stroke={B.ink} strokeWidth={6} />
        <line x1={110} y1={120} x2={110} y2={180} stroke={B.ink} strokeWidth={6} />
        <Wash d={rough([[-260, -120], [260, -120], [260, 130], [-260, 130]], "limitsign", 3)} fill="#F2E2BC" />
        <text x={0} y={-30} textAnchor="middle" fontFamily={FONT.display} fontWeight={760} fontSize={68} fill={B.ink} letterSpacing="-0.035em">
          a few a day
        </text>
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={-90 + i * 90} cy={60} r={30} fill={(pass[i] ?? 0) > 0.6 ? B.green : "#FFFFFF"} stroke={B.ink} strokeWidth={5} />
        ))}
      </g>
      {Array.from({ length: 7 }, (_, i) => {
        const passing = i < 3;
        const pi = passing ? pass[i] ?? 0 : 0;
        const start = 320 - i * 72;
        const x = passing ? start + (600 + i * 80 - start) * pi : start + 3 * 72 * done;
        const y = 670 - (passing ? Math.sin(Math.PI * pi) * 60 : 0) + (passing ? 0 : Math.sin(f * 0.2 + i) * 3);
        return <Env key={i} x={x} y={y} w={140} rot={passing ? -8 + 16 * pi : -6 + (i % 3) * 5} tone={passing && pi > 0.95 ? "#DFF2DF" : B.cream} />;
      })}
    </ArtFrame>
  );
};

export const HomeArt: React.FC<{ f: number; mail: number; lock: number; shield: number; w?: number; h?: number }> = ({ f, mail, lock, shield, w = 860, h = 1000 }) => (
  <ArtFrame w={w} h={h} sky="#D6E8EF">
    <Sun x={110} y={110} r={50} f={f} />
    <Wash d={rough([[0, 760], [w, 730], [w, h], [0, h]], "hhill", 5)} fill={B.grass} />
    <g transform="translate(160 330)">
      <path d={`M 0 ${110 - Math.sin(f * 0.05) * 6} q 20 -40 0 -80 q -20 -40 0 -80`} transform="translate(400 -120)" stroke="rgba(120,120,130,0.6)" strokeWidth={16} fill="none" strokeLinecap="round" />
      <rect x={380} y={-90} width={60} height={120} fill="#9A5A3A" stroke={B.ink} strokeWidth={5} />
      <Wash d={rough([[-30, 120], [270, -110], [570, 120]], "roof", 3)} fill="#B5483A" />
      <Wash d={rough([[20, 120], [520, 120], [520, 440], [20, 440]], "house", 3)} fill="#F2E2BC" />
      <rect x={210} y={270} width={120} height={170} rx={8} fill="#7A4A26" stroke={B.ink} strokeWidth={5} />
      <circle cx={308} cy={360} r={8} fill={B.gold} />
      <rect x={60} y={190} width={110} height={100} fill="#FFE3A0" stroke={B.ink} strokeWidth={5} />
      <rect x={370} y={190} width={110} height={100} fill="#FFE3A0" stroke={B.ink} strokeWidth={5} />
      <line x1={115} y1={190} x2={115} y2={290} stroke={B.ink} strokeWidth={4} />
      <line x1={425} y1={190} x2={425} y2={290} stroke={B.ink} strokeWidth={4} />
      <Wash d={rough([[60, 40], [480, 40], [480, 130], [60, 130]], "homesign", 2)} fill={B.cream} />
      <text x={270} y={106} textAnchor="middle" fontFamily={FONT.display} fontWeight={760} fontSize={66} fill={B.ink} letterSpacing="-0.035em">
        willowrig.co
      </text>
    </g>
    <g transform="translate(70 660)">
      <rect x={110} y={20} width={34} height={340} fill="#8A5A32" stroke={B.ink} strokeWidth={5} />
      <Wash d={rough([[-20, -150], [270, -150], [270, 20], [-20, 20]], "mbox", 2)} fill="#3F6FB0" />
      <text x={125} y={-46} textAnchor="middle" fontFamily={FONT.display} fontWeight={720} fontSize={52} fill={B.cream} letterSpacing="-0.02em">
        invoices
      </text>
    </g>
    {mail > 0 && mail < 1 ? <Env x={200 + (1 - mail) * 320} y={460 - Math.sin(Math.PI * mail) * 90 + 100 * mail} w={150} rot={10 - 10 * mail} /> : null}
    <g transform={`translate(${w - 210} 690)`}>
      {Array.from({ length: 3 }, (_, i) => (
        <rect key={i} x={-120 + i * 90} y={-40} width={26} height={170} fill="#F2E7D0" stroke={B.ink} strokeWidth={4} />
      ))}
      <rect x={-150} y={0} width={300} height={20} fill="#F2E7D0" stroke={B.ink} strokeWidth={4} />
      <g transform={`translate(10 ${60 - 40 * (1 - lock)}) scale(1.5)`} opacity={lock}>
        <path d="M -30 0 L -30 -30 Q -30 -60 0 -60 Q 30 -60 30 -30 L 30 0" fill="none" stroke="#555" strokeWidth={12} />
        <rect x={-46} y={-4} width={92} height={74} rx={10} fill={B.gold} stroke={B.ink} strokeWidth={5} />
      </g>
    </g>
    {shield > 0 ? (
      <g transform={`translate(${w - 170} 230) scale(${1.4 - 0.4 * Math.min(1, shield)})`} opacity={Math.min(1, shield * 2)}>
        <path d="M 0 -120 L 110 -80 Q 110 60 0 130 Q -110 60 -110 -80 Z" fill="rgba(0,0,0,0.25)" transform="translate(8 12)" />
        <path d="M 0 -120 L 110 -80 Q 110 60 0 130 Q -110 60 -110 -80 Z" fill={B.green} stroke={B.ink} strokeWidth={6} />
        <path d="M -46 0 L -12 36 L 50 -40" fill="none" stroke={B.cream} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ) : null}
  </ArtFrame>
);

export const MeadowArt: React.FC<{ f: number; sun: number; flag: number; letter: number; w?: number; h?: number }> = ({ f, sun, flag, letter, w = 860, h = 1000 }) => (
  <ArtFrame w={w} h={h} sky="#BFE0F0">
    <rect width={w} height={h} fill="url(#cp-noon)" />
    <defs>
      <linearGradient id="cp-noon" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#9FD0EA" />
        <stop offset="1" stopColor="#EAF5E0" />
      </linearGradient>
    </defs>
    <Sun x={160 + 500 * sun} y={250 - 120 * Math.sin(Math.PI * Math.min(1, sun * 0.9 + 0.1))} r={86} f={f} />
    <Cloud x={620 - f * 0.3} y={170} s={0.9} fill="#FFFFFF" seed="m1" />
    <Wash d={rough([[0, 600], [300, 540], [600, 580], [w, 540], [w, h], [0, h]], "mhill", 6)} fill={B.grass} />
    <Wash d={rough([[0, 760], [w * 0.6, 720], [w, 750], [w, h], [0, h]], "mhill2", 6)} fill={B.grassDeep} line={false} />
    <g transform="translate(150 640)">
      <path d="M -26 330 L -20 60 Q -18 20 0 0 Q 18 20 22 60 L 30 330 Z" fill="#8A5A32" stroke={B.ink} strokeWidth={5} />
      <Wash d={`${roughEllipse(0, -120, 170, 140, "tree1")} ${roughEllipse(-110, -40, 110, 90, "tree2")} ${roughEllipse(110, -50, 120, 90, "tree3")}`} fill="#5E9A48" line={false} />
      <path d={roughEllipse(0, -100, 200, 160, "treeline", 6)} fill="none" stroke={B.ink} strokeWidth={5} />
      {[[-60, -150], [50, -90], [90, -190], [-110, -60]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={16} fill={B.red} stroke={B.ink} strokeWidth={3} />
      ))}
    </g>
    {Array.from({ length: 16 }, (_, i) => (
      <circle key={i} cx={40 + ((i * 113) % (w - 80))} cy={740 + ((i * 71) % 230)} r={15} fill={i % 2 ? "#F6C34E" : "#FFFFFF"} stroke={B.ink} strokeWidth={3} />
    ))}
    <g transform={`translate(${w - 250} 760)`}>
      <rect x={-20} y={-20} width={40} height={280} fill="#8A5A32" stroke={B.ink} strokeWidth={5} />
      <Wash d={rough([[-160, -210], [160, -210], [160, -20], [-160, -20]], "mm", 2)} fill={B.green} />
      <rect x={-120} y={-170} width={170} height={20} rx={10} fill="rgba(0,0,0,0.25)" />
      <g transform={`translate(160 -190) rotate(${-90 * flag})`}>
        <rect x={0} y={-12} width={24} height={150} fill={B.red} stroke={B.ink} strokeWidth={4} transform="rotate(180 12 0)" />
      </g>
    </g>
    {letter > 0 && letter < 1 ? <Env x={120 + 480 * letter} y={380 + 260 * letter - Math.sin(Math.PI * letter) * 120} w={170} rot={-20 + 20 * letter} tone="#DFF2DF" /> : null}
  </ArtFrame>
);

export const ReplyCard: React.FC<{ name: string; initials: string; subject: string; lines: string[]; w?: number; tick?: number }> = ({ name, initials, subject, lines, w = 860, tick = 0 }) => (
  <div style={{ position: "relative", width: w }}>
    <div style={abs(14, 22, w, 420, { background: "rgba(40,20,5,0.35)", filter: "blur(12px)", borderRadius: 18 })} />
    <div style={{ position: "relative", background: "#FFFDF7", borderRadius: 18, border: `5px solid ${B.ink}`, padding: "36px 44px 40px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ width: 96, height: 96, borderRadius: 48, background: B.green, color: B.cream, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: 42 }}>{initials}</div>
        <div>
          <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 52, letterSpacing: "-0.03em", color: B.ink, lineHeight: 1.05 }}>{name}</div>
          <div style={{ fontFamily: FONT.display, fontWeight: 500, fontSize: 40, letterSpacing: "-0.02em", color: B.inkSoft, lineHeight: 1.2 }}>{subject}</div>
        </div>
      </div>
      <div style={{ marginTop: 28, fontFamily: FONT.display, fontWeight: 650, fontSize: 76, letterSpacing: "-0.04em", lineHeight: 1.06, color: B.ink }}>
        {lines.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    </div>
    {tick > 0 ? (
      <svg width={130} height={130} viewBox="-65 -65 130 130" style={{ position: "absolute", right: -30, top: -40, transform: `scale(${tick})` }}>
        <circle r={56} fill={B.green} stroke={B.cream} strokeWidth={8} />
        <path d="M -24 2 L -6 22 L 28 -22" fill="none" stroke={B.cream} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ) : null}
  </div>
);

export const MailinfraCard: React.FC<{ rows: number[]; warm: number; limit: number; w?: number }> = ({ rows, warm, limit, w = 860 }) => {
  const names = [DOMAIN.try, DOMAIN.get, DOMAIN.email];
  return (
    <div style={{ position: "relative", width: w }}>
      <div style={abs(16, 24, w, 780, { background: "rgba(30,15,5,0.4)", filter: "blur(14px)", borderRadius: 20 })} />
      <div style={{ position: "relative", background: "#FFFFFF", borderRadius: 20, border: `5px solid ${B.ink}`, overflow: "hidden" }}>
        <div style={{ height: 22, background: B.brand }} />
        <div style={{ padding: "30px 44px 36px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 340 }} />
            <div style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: 40, color: B.inkSoft }}>your setup</div>
          </div>
          <div style={{ height: 3, background: "rgba(0,0,0,0.1)", margin: "26px 0 10px" }} />
          {names.map((n, i) => (
            <div key={n} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 92, opacity: 0.35 + 0.65 * (rows[i] ?? 0) }}>
              <div style={{ fontFamily: FONT.display, fontWeight: 650, fontSize: 50, letterSpacing: "-0.03em", color: B.ink }}>{n}</div>
              <div style={{ fontFamily: FONT.display, fontWeight: 650, fontSize: 40, color: "#FFFFFF", background: B.green, borderRadius: 40, padding: "6px 26px 10px", transform: `scale(${0.6 + 0.4 * (rows[i] ?? 0)})`, opacity: rows[i] ?? 0 }}>Healthy</div>
            </div>
          ))}
          <div style={{ height: 3, background: "rgba(0,0,0,0.1)", margin: "10px 0 10px" }} />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 92 }}>
            <div style={{ fontFamily: FONT.display, fontWeight: 650, fontSize: 50, letterSpacing: "-0.03em", color: B.ink }}>Warm-up</div>
            <div style={{ width: 130, height: 70, borderRadius: 35, background: warm > 0.5 ? B.green : "#C9C9CF", position: "relative" }}>
              <div style={{ position: "absolute", top: 7, left: 7 + 60 * warm, width: 56, height: 56, borderRadius: 28, background: "#FFFFFF", boxShadow: "0 3px 6px rgba(0,0,0,0.25)" }} />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 92 }}>
            <div style={{ fontFamily: FONT.display, fontWeight: 650, fontSize: 50, letterSpacing: "-0.03em", color: B.ink }}>Daily limit</div>
            <div style={{ display: "flex", gap: 14 }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} style={{ width: 46, height: 46, borderRadius: 23, background: i < 3 && limit > 0.5 ? B.green : "#FFFFFF", border: `4px solid ${i < 3 ? B.greenDeep : "#B8B8C0"}`, boxSizing: "border-box", transform: `scale(${i < 3 ? 0.7 + 0.3 * limit : 1})` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const BackCover: React.FC<{ children?: ReactNode }> = ({ children }) => (
  <div style={{ position: "relative", width: PAGE.w + 60, height: PAGE.h + 70 }}>
    <div style={abs(30, 50, PAGE.w + 60, PAGE.h + 70, { background: "rgba(0,0,0,0.55)", filter: "blur(30px)", borderRadius: 20 })} />
    <div style={abs(0, 0, PAGE.w + 60, PAGE.h + 70, { backgroundColor: B.cloth, backgroundImage: `url(${clothURL()})`, backgroundSize: "260px 260px", borderRadius: "10px 22px 22px 10px" })} />
    <div style={abs(0, 0, PAGE.w + 60, PAGE.h + 70, { borderRadius: "10px 22px 22px 10px", background: "linear-gradient(90deg, rgba(0,0,0,0.4) 0%, rgba(255,255,255,0.06) 6%, rgba(0,0,0,0) 12%), linear-gradient(160deg, rgba(255,240,200,0.16) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.3) 100%)" })} />
    <div style={abs(70, 60, PAGE.w - 80, PAGE.h - 50, { border: `6px solid ${B.gold}`, borderRadius: 16, boxShadow: `inset 0 0 0 14px rgba(0,0,0,0), inset 0 0 0 18px rgba(210,165,72,0.55)` })} />
    {children}
  </div>
);

export const Deboss: React.FC<{ children: ReactNode; size: number; family?: string; weight?: number; italic?: boolean }> = ({ children, size, family = FONT.display, weight = 720, italic = false }) => (
  <div
    style={{
      fontFamily: family,
      fontWeight: weight,
      fontStyle: italic ? "italic" : "normal",
      fontSize: size,
      lineHeight: 1.02,
      letterSpacing: family === FONT.display ? "-0.045em" : "-0.01em",
      color: "#163A2D",
      textShadow: "-2px -3px 1px rgba(0,0,0,0.45), 2px 3px 1px rgba(120,190,150,0.18)",
    }}
  >
    {children}
  </div>
);

export const Foil: React.FC<{ children: ReactNode; size: number; f: number; sweep?: number; family?: string; weight?: number; italic?: boolean; color?: string }> = ({ children, size, f, sweep = 0, family = FONT.display, weight = 720, italic = false, color }) => (
  <div
    style={{
      fontFamily: family,
      fontWeight: weight,
      fontStyle: italic ? "italic" : "normal",
      fontSize: size,
      lineHeight: 1.02,
      letterSpacing: family === FONT.display ? "-0.045em" : "-0.01em",
      color: color ?? "transparent",
      backgroundImage: color ? undefined : `linear-gradient(100deg, #B98A2E 0%, #F7E2A0 ${30 + sweep * 60}%, #FFF6D6 ${36 + sweep * 60}%, #D2A548 ${48 + sweep * 60}%, #9C7222 100%)`,
      WebkitBackgroundClip: color ? undefined : "text",
      backgroundClip: color ? undefined : "text",
      filter: "drop-shadow(3px 5px 0px rgba(0,0,0,0.35))",
      opacity: 1 + 0 * f,
    }}
  >
    {children}
  </div>
);

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const BookCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1226 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ background: "rgba(34,22,12,0.95)", border: `3px solid ${B.gold}`, borderRadius: 20, padding: "8px 32px 14px", boxShadow: "10px 16px 30px rgba(0,0,0,0.4)" }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 620, fontSize: 58, lineHeight: 1.16, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? B.cream : "rgba(255,248,230,0.4)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
