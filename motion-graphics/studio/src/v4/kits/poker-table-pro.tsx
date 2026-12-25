import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const T = {
  room: "#030604",
  felt: "#0F5C3B",
  feltDeep: "#083823",
  print: "rgba(236,204,126,0.42)",
  printSolid: "#E8C879",
  gold: "#E2B653",
  goldLight: "#FFEFB8",
  goldDeep: "#8A6418",
  cream: "#F7F0DF",
  creamDeep: "#E7DABD",
  ink: "#16130F",
  inkSoft: "#5C554A",
  leather: "#2A1610",
  leatherLight: "#5A3222",
  wood: "#7A4322",
  woodDeep: "#3E200F",
  red: "#E1322A",
  redDeep: "#8C1610",
  green: "#1DB463",
  greenDeep: "#0F7A40",
  brand: "#2870BC",
  skin: "#C98E68",
  skinDeep: "#8E5A3C",
  glove: "#F5F1E6",
  gloveLine: "#8F8574",
};

export type Kind = "main" | "try" | "get" | "email" | "filter" | "invoice";

export const DOMAIN = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" } as const;

export type ChipLook = { body: string; deep: string; spot: string; inlay: string; ink: string };

export const CHIP: Record<Kind, ChipLook> = {
  main: { body: "#1B1820", deep: "#0A090D", spot: "#E2B653", inlay: "#2C2733", ink: "#E2B653" },
  try: { body: "#14877F", deep: "#0A4F4A", spot: "#F4F1E8", inlay: "#E9F4F0", ink: "#0A4F4A" },
  get: { body: "#D3871C", deep: "#80500C", spot: "#FFF6E2", inlay: "#FFF3DA", ink: "#80500C" },
  email: { body: "#2E6CA8", deep: "#173F66", spot: "#F3F6FA", inlay: "#EAF1F8", ink: "#173F66" },
  filter: { body: "#C8262E", deep: "#6E0F14", spot: "#FFF1EC", inlay: "#FBE3DE", ink: "#8C1610" },
  invoice: { body: "#F1E7CF", deep: "#B9A57C", spot: "#1F3550", inlay: "#FFFFFF", ink: "#1F3550" },
};

export type Cam = { x: number; y: number; zoom: number; tilt: number; sy: number };
export type CamKey = { at: number; dur?: number; ease?: (t: number) => number; cam: Partial<Cam> };

export const SY = 1000;
const PERSP = 2600;

export const focus = (wx: number, wy: number, zoom: number, tilt: number, screenY = SY): Cam => ({ x: wx, y: wy + (SY - screenY) / (zoom * Math.cos((tilt * Math.PI) / 180)), zoom, tilt, sy: SY });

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
      sy: prev.sy + (target.sy - prev.sy) * p,
    };
  }
  return cur;
};

const P3: CSSProperties = { transformStyle: "preserve-3d" };

export const World: React.FC<{ cam: Cam; shake?: { x: number; y: number; r: number }; children?: ReactNode }> = ({ cam, shake = { x: 0, y: 0, r: 0 }, children }) => (
  <AbsoluteFill style={{ background: T.room, overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y}px) rotate(${shake.r}deg)` }}>
      <AbsoluteFill style={{ perspective: PERSP, perspectiveOrigin: `540px ${cam.sy}px` }}>
        <div
          style={{
            ...P3,
            position: "absolute",
            left: 0,
            top: 0,
            width: 0,
            height: 0,
            transformOrigin: "0 0",
            transform: `translate(540px, ${cam.sy}px) rotateX(${cam.tilt}deg) scale(${cam.zoom}) translate(${-cam.x}px, ${-cam.y}px)`,
          }}
        >
          {children}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  </AbsoluteFill>
);

export const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

export const Place: React.FC<{ x: number; y: number; rot?: number; s?: number; z?: number; children: ReactNode }> = ({ x, y, rot = 0, s = 1, z = 1, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transform: `translateZ(${z}px) rotate(${rot}deg) scale(${s})` }}>
    <div style={{ position: "absolute", left: 0, top: 0, transform: "translate(-50%, -50%)" }}>{children}</div>
  </div>
);

export const Stand: React.FC<{ x: number; y: number; tilt: number; s?: number; lean?: number; children: ReactNode }> = ({ x, y, tilt, s = 1, lean = 0, children }) => (
  <div style={{ ...P3, position: "absolute", left: x, top: y, width: 0, height: 0 }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0", transform: `rotateX(${-tilt}deg) rotate(${lean}deg) scale(${s})` }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: "translate(-50%, -100%)" }}>{children}</div>
    </div>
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

const feltURL = () =>
  texture("felt", 512, (x, y) => {
    const s = 512;
    const mott = smooth((x / s) * 5, (y / s) * 5, 5, 3) * 0.55 + smooth((x / s) * 16, (y / s) * 16, 16, 7) * 0.45;
    const fibre = hash(x, y, 11) * 0.7 + hash(x >> 1, y, 13) * 0.3;
    const t = 0.86 + (mott - 0.5) * 0.2 + (fibre - 0.5) * 0.2;
    return [15 * t, 92 * t, 59 * t];
  });

const leatherURL = () =>
  texture("leather", 384, (x, y) => {
    const s = 384;
    const pebble = smooth((x / s) * 56, (y / s) * 56, 56, 8);
    const mott = smooth((x / s) * 5, (y / s) * 5, 5, 9);
    const t = 0.8 + (pebble - 0.5) * 0.32 + (mott - 0.5) * 0.16;
    return [46 * t, 24 * t, 17 * t];
  });

export const Felt: React.FC<{ x?: number; y?: number; w?: number; h?: number }> = ({ x = -6000, y = -6000, w = 26000, h = 14000 }) => (
  <div style={abs(x, y, w, h, { backgroundImage: `url(${feltURL()})`, backgroundSize: "720px 720px" })} />
);

export const LampPool: React.FC<{ x: number; y: number; r?: number; warm?: number }> = ({ x, y, r = 2200, warm = 0.14 }) => (
  <div style={abs(-6000, -6000, 26000, 14000, { pointerEvents: "none", transform: "translateZ(0.5px)", background: `radial-gradient(circle ${r}px at ${x + 6000}px ${y + 6000}px, rgba(255,222,150,${warm}) 0%, rgba(255,210,140,0) 38%, rgba(2,10,6,0.35) 70%, rgba(1,4,2,0.82) 100%)` })} />
);

export const Rail: React.FC<{ x: number; y: number; w: number; cups?: number[] }> = ({ x, y, w, cups = [] }) => (
  <div style={abs(x, y, w, 900, { transform: "translateZ(0.6px)" })}>
    <div style={abs(0, 0, w, 120, { background: `linear-gradient(180deg, ${T.woodDeep} 0%, #8C4F28 30%, ${T.wood} 60%, ${T.woodDeep} 100%)`, boxShadow: "0 -6px 18px rgba(0,0,0,0.55)" })} />
    {cups.map((cx, i) => (
      <div key={i} style={abs(cx - 70, 20, 140, 80, { borderRadius: "50%", background: "radial-gradient(ellipse at 50% 40%, #1A0D06 0%, #2E170A 60%, #6E3A1A 100%)", boxShadow: "inset 0 6px 10px rgba(0,0,0,0.7)" })} />
    ))}
    <div style={abs(0, 120, w, 300, { backgroundImage: `url(${leatherURL()})`, backgroundSize: "420px 420px", boxShadow: "inset 0 26px 30px rgba(255,200,160,0.14), inset 0 -60px 50px rgba(0,0,0,0.7), inset 0 8px 0 rgba(0,0,0,0.4)" })} />
    <div style={abs(0, 150, w, 0, { borderTop: "4px dashed rgba(220,170,120,0.35)" })} />
    <div style={abs(0, 380, w, 0, { borderTop: "4px dashed rgba(220,170,120,0.22)" })} />
    <div style={abs(0, 420, w, 480, { background: "linear-gradient(180deg, #120805, #050302)" })} />
  </div>
);

export const PrintRing: React.FC<{ x: number; y: number; rx: number; ry: number; label?: string; glow?: number; size?: number; dashed?: boolean }> = ({ x, y, rx, ry, label, glow = 0, size = 64, dashed = false }) => (
  <div style={abs(x - rx, y - ry, rx * 2, ry * 2, { transform: "translateZ(0.3px)" })}>
    <svg width={rx * 2} height={ry * 2} viewBox={`${-rx} ${-ry} ${rx * 2} ${ry * 2}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <ellipse rx={rx - 8} ry={ry - 8} fill={glow > 0 ? `rgba(255,214,120,${0.16 * glow})` : "none"} stroke={glow > 0 ? `rgba(255,226,150,${0.42 + 0.5 * glow})` : T.print} strokeWidth={10} strokeDasharray={dashed ? "34 22" : undefined} />
      <ellipse rx={rx - 34} ry={ry - 34} fill="none" stroke={T.print} strokeWidth={4} />
    </svg>
    {label ? (
      <div style={abs(0, ry * 2 + 14, rx * 2, size * 1.3, { textAlign: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: size, letterSpacing: "0.06em", color: glow > 0 ? `rgba(255,232,170,${0.5 + 0.5 * glow})` : T.print, textTransform: "uppercase", lineHeight: 1.2 })}>{label}</div>
    ) : null}
  </div>
);

export const BetLine: React.FC<{ x: number; y: number; w: number; bow?: number }> = ({ x, y, w, bow = 260 }) => (
  <svg width={w} height={bow + 40} viewBox={`0 0 ${w} ${bow + 40}`} style={{ position: "absolute", left: x, top: y, overflow: "visible", transform: "translateZ(0.3px)" }}>
    <path d={`M 0 ${bow + 20} Q ${w / 2} ${-bow + 20} ${w} ${bow + 20}`} fill="none" stroke={T.print} strokeWidth={10} />
    <path d={`M 0 ${bow + 60} Q ${w / 2} ${-bow + 60} ${w} ${bow + 60}`} fill="none" stroke={T.print} strokeWidth={4} strokeDasharray="26 20" />
  </svg>
);

export const SUIT_PATH = {
  heart: "M0 34 C -54 -2 -50 -46 -22 -46 C -9 -46 0 -36 0 -24 C 0 -36 9 -46 22 -46 C 50 -46 54 -2 0 34 Z",
  spade: "M0 -46 C 54 -6 48 26 22 26 C 11 26 4 19 1 12 C 3 26 8 38 16 46 L -16 46 C -8 38 -3 26 -1 12 C -4 19 -11 26 -22 26 C -48 26 -54 -6 0 -46 Z",
  diamond: "M0 -48 L 34 0 L 0 48 L -34 0 Z",
  club: "M0 -46 C 15 -46 24 -34 24 -22 C 24 -14 20 -8 16 -4 C 22 -8 28 -10 33 -10 C 46 -10 54 0 54 12 C 54 25 44 34 32 34 C 20 34 11 26 4 16 C 6 30 10 40 18 48 L -18 48 C -10 40 -6 30 -4 16 C -11 26 -20 34 -32 34 C -44 34 -54 25 -54 12 C -54 0 -46 -10 -33 -10 C -28 -10 -22 -8 -16 -4 C -20 -8 -24 -14 -24 -22 C -24 -34 -15 -46 0 -46 Z",
};

export type Suit = keyof typeof SUIT_PATH | "mail" | "spam" | "reply";

export const Pip: React.FC<{ suit: Suit; size: number; color: string; paper?: string }> = ({ suit, size, color, paper = T.cream }) => {
  if (suit === "mail" || suit === "spam" || suit === "reply") {
    return (
      <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ overflow: "visible" }}>
        <rect x={-46} y={-32} width={92} height={64} rx={8} fill={color} />
        <path d="M -42 -28 L 0 6 L 42 -28" fill="none" stroke={paper} strokeWidth={8} strokeLinejoin="round" />
        {suit === "spam" ? <path d="M -6 -32 L 6 -8 L -4 8 L 8 32" fill="none" stroke={paper} strokeWidth={7} strokeLinejoin="round" /> : null}
        {suit === "reply" ? (
          <g transform="translate(30 24)">
            <circle r={22} fill={T.green} stroke={paper} strokeWidth={6} />
            <path d="M -10 0 L -3 8 L 11 -8" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ) : null}
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="-55 -55 110 110" style={{ overflow: "visible" }}>
      <path d={SUIT_PATH[suit]} fill={color} />
    </svg>
  );
};

export const CARD = { w: 460, h: 650 };

export const CardBack: React.FC<{ w?: number; h?: number; f?: number }> = ({ w = CARD.w, h = CARD.h, f = 0 }) => (
  <div style={abs(0, 0, w, h, { borderRadius: w * 0.07, background: "#F4EEDF", boxShadow: "inset 0 0 0 2px rgba(0,0,0,0.15)" })}>
    <div style={abs(w * 0.06, w * 0.06, w * 0.88, h - w * 0.12, { borderRadius: w * 0.04, background: "#7E1820", overflow: "hidden" })}>
      <svg width={w * 0.88} height={h - w * 0.12} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <pattern id="cb-lat" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="44" height="44" fill="#7E1820" />
            <path d="M 0 22 L 44 22 M 22 0 L 22 44" stroke="#A8323A" strokeWidth={5} />
            <circle cx={22} cy={22} r={5} fill="#E2B653" opacity={0.6} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#cb-lat)" />
        <rect x={14} y={14} width={w * 0.88 - 28} height={h - w * 0.12 - 28} rx={10} fill="none" stroke="#E2B653" strokeWidth={4} opacity={0.8} />
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", backgroundImage: "linear-gradient(115deg, rgba(255,255,255,0) 35%, rgba(255,240,210,0.16) 45%, rgba(255,255,255,0) 55%)", backgroundSize: "300% 300%", backgroundPosition: `${((f * 0.4) % 300) - 50}% 0%` }} />
    </div>
  </div>
);

export const RankFace: React.FC<{ rank: string; suit: Suit; color?: string; w?: number; h?: number; glow?: number }> = ({ rank, suit, color = T.ink, w = CARD.w, h = CARD.h, glow = 0 }) => (
  <div style={abs(0, 0, w, h, { borderRadius: w * 0.07, background: `linear-gradient(160deg, #FFFDF6, ${T.cream})`, boxShadow: `inset 0 0 0 2px rgba(0,0,0,0.14)${glow > 0 ? `, 0 0 ${60 * glow}px rgba(255,226,140,${0.8 * glow})` : ""}` })}>
    <Corner rank={rank} suit={suit} color={color} w={w} />
    <div style={{ position: "absolute", right: 0, bottom: 0, transform: "rotate(180deg)", width: w, height: h }}>
      <Corner rank={rank} suit={suit} color={color} w={w} />
    </div>
    <div style={abs(0, 0, w, h, { display: "flex", alignItems: "center", justifyContent: "center" })}>
      <Pip suit={suit} size={w * 0.5} color={color} />
    </div>
  </div>
);

const Corner: React.FC<{ rank: string; suit: Suit; color: string; w: number }> = ({ rank, suit, color, w }) => (
  <div style={{ position: "absolute", left: w * 0.06, top: w * 0.05, width: w * 0.24, display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: w * 0.18, color, lineHeight: 1, letterSpacing: "-0.04em" }}>{rank}</div>
    <Pip suit={suit} size={w * 0.11} color={color} />
  </div>
);

export const SpamFace: React.FC<{ w?: number; h?: number; heat?: number }> = ({ w = CARD.w, h = CARD.h, heat = 0 }) => (
  <div style={abs(0, 0, w, h, { borderRadius: w * 0.07, background: "#FFF8F2", boxShadow: `inset 0 0 0 2px rgba(0,0,0,0.14), 0 0 ${80 * heat}px rgba(255,60,40,${0.7 * heat})` })}>
    <div style={abs(w * 0.05, w * 0.05, w * 0.9, h - w * 0.1, { borderRadius: w * 0.05, background: `radial-gradient(ellipse at 40% 30%, #F2463A 0%, ${T.red} 45%, ${T.redDeep} 100%)` })} />
    <Corner rank="S" suit="spam" color="#FFFFFF" w={w} />
    <div style={{ position: "absolute", right: 0, bottom: 0, transform: "rotate(180deg)", width: w, height: h }}>
      <Corner rank="S" suit="spam" color="#FFFFFF" w={w} />
    </div>
    <div style={abs(0, h * 0.2, w, h * 0.34, { display: "flex", alignItems: "center", justifyContent: "center" })}>
      <Pip suit="spam" size={w * 0.36} color="#FFFFFF" paper={T.red} />
    </div>
    <div style={abs(0, h * 0.53, w, h * 0.24, { display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 820, fontSize: w * 0.25, letterSpacing: "0.02em", color: "#FFFFFF", lineHeight: 1 })}>SPAM</div>
  </div>
);

export const ReplyFace: React.FC<{ from: string; text: string[]; w?: number; h?: number; glow?: number }> = ({ from, text, w = CARD.w, h = CARD.h, glow = 0 }) => (
  <div style={abs(0, 0, w, h, { borderRadius: w * 0.07, background: `linear-gradient(160deg, #FFFDF6, ${T.cream})`, boxShadow: `inset 0 0 0 2px rgba(0,0,0,0.14), inset 0 0 0 ${w * 0.035}px ${T.green}, 0 0 ${90 * glow}px rgba(120,255,170,${0.55 * glow})` })}>
    <Corner rank="R" suit="reply" color={T.greenDeep} w={w} />
    <div style={{ position: "absolute", right: 0, bottom: 0, transform: "rotate(180deg)", width: w, height: h }}>
      <Corner rank="R" suit="reply" color={T.greenDeep} w={w} />
    </div>
    <div style={abs(0, h * 0.06, w, h * 0.26, { display: "flex", alignItems: "center", justifyContent: "center" })}>
      <Pip suit="reply" size={w * 0.3} color={T.greenDeep} />
    </div>
    <div style={abs(0, h * 0.32, w, w * 0.2, { textAlign: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: w * 0.19, letterSpacing: "-0.045em", color: T.ink, lineHeight: 1 })}>Reply</div>
    <div style={abs(w * 0.1, h * 0.505, w * 0.8, 4, { background: "rgba(15,122,64,0.4)" })} />
    <div style={abs(w * 0.08, h * 0.53, w * 0.84, w * 0.1, { textAlign: "center", fontFamily: FONT.display, fontWeight: 680, fontSize: w * 0.085, letterSpacing: "-0.03em", color: T.greenDeep, lineHeight: 1.1 })}>{from}</div>
    <div style={abs(w * 0.17, h * 0.605, w * 0.66, h * 0.2, { textAlign: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: w * 0.094, color: T.ink, lineHeight: 1.06 })}>
      {text.map((t, i) => (
        <div key={i}>{t}</div>
      ))}
    </div>
  </div>
);

export const PlayingCard: React.FC<{ f?: number; face?: ReactNode; flip?: number; lift?: number; shadow?: number; w?: number; h?: number }> = ({ f = 0, face, flip = 1, lift = 0, shadow = 1, w = CARD.w, h = CARD.h }) => {
  const sx = Math.abs(Math.cos(Math.PI * flip));
  const showFace = flip >= 0.5;
  return (
    <div style={{ position: "relative", width: w, height: h, transform: `scale(${1 + lift * 0.08})` }}>
      {shadow > 0 ? <div style={abs(14 + lift * 50, 20 + lift * 70, w * sx, h, { marginLeft: (w * (1 - sx)) / 2, borderRadius: w * 0.07, background: `rgba(0,0,0,${0.55 * shadow})`, filter: `blur(${14 + lift * 26}px)` })} /> : null}
      <div style={abs(0, 0, w, h, { transform: `scaleX(${Math.max(0.002, sx)})` })}>{showFace ? face : <CardBack w={w} h={h} f={f} />}</div>
    </div>
  );
};

const chipSpots = (cx: number, cy: number, rx: number, ry: number, h: number, phase: number, color: string, key: string) => {
  const out: ReactNode[] = [];
  for (let j = 0; j < 6; j++) {
    const a = phase + (j * Math.PI) / 3;
    const c = Math.cos(a);
    const s = Math.sin(a);
    if (s <= 0.08) continue;
    const half = rx * 0.17 * s;
    out.push(<rect key={`${key}s${j}`} x={cx + rx * c - half} y={cy - h + ry * s - 2} width={half * 2} height={h + 4} fill={color} />);
  }
  return out;
};

export type ChipTop = { label?: string; icon?: "star" | "mail" | "lens"; glow?: number };

export const ChipStack: React.FC<{
  n: number;
  look: ChipLook;
  d?: number;
  tilt: number;
  seed?: number;
  top?: ChipTop;
  topLook?: ChipLook;
  jitter?: number;
  shadow?: boolean;
}> = ({ n, look, d = 300, tilt, seed = 1, top, topLook, jitter = 4, shadow = true }) => {
  const rad = (tilt * Math.PI) / 180;
  const rx = d / 2;
  const ry = rx * Math.cos(rad);
  const t = d * 0.115;
  const h = t * Math.max(0.25, Math.sin(rad));
  const H = n * h;
  const pad = 30;
  const width = d + pad * 2 + jitter * 2;
  const height = H + ry * 2 + pad * 2;
  const base = height - pad - ry;
  const chips: ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const lk = i === n - 1 && topLook ? topLook : look;
    const ox = (random(`cj${seed}-${i}`) - 0.5) * 2 * jitter;
    const cy = base - i * h;
    const phase = random(`cp${seed}-${i}`) * Math.PI;
    chips.push(
      <g key={i}>
        <path d={`M ${-rx + ox} ${cy - h} L ${-rx + ox} ${cy} A ${rx} ${ry} 0 0 0 ${rx + ox} ${cy} L ${rx + ox} ${cy - h} Z`} fill={lk.body} />
        <clipPath id={`cc${seed}-${i}`}>
          <path d={`M ${-rx + ox} ${cy - h} L ${-rx + ox} ${cy} A ${rx} ${ry} 0 0 0 ${rx + ox} ${cy} L ${rx + ox} ${cy - h} A ${rx} ${ry} 0 0 1 ${-rx + ox} ${cy - h} Z`} />
        </clipPath>
        <g clipPath={`url(#cc${seed}-${i})`}>
          {chipSpots(ox, cy, rx, ry, h, phase, lk.spot, `${seed}-${i}`)}
          <rect x={-rx + ox} y={cy - h - ry} width={d} height={h + ry * 2} fill={`url(#shade${seed})`} />
        </g>
        <path d={`M ${-rx + ox} ${cy} A ${rx} ${ry} 0 0 0 ${rx + ox} ${cy}`} fill="none" stroke={lk.deep} strokeWidth={1.6} opacity={0.8} />
      </g>,
    );
  }
  const tl = topLook ?? look;
  const topOx = (random(`cj${seed}-${n - 1}`) - 0.5) * 2 * jitter;
  const ty = base - n * h;
  return (
    <svg width={width} height={height} viewBox={`${-width / 2} 0 ${width} ${height}`} style={{ overflow: "visible", display: "block" }}>
      <defs>
        <linearGradient id={`shade${seed}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.22} />
          <stop offset="0.3" stopColor="#FFFFFF" stopOpacity={0.06} />
          <stop offset="0.75" stopColor="#000000" stopOpacity={0.28} />
          <stop offset="1" stopColor="#000000" stopOpacity={0.5} />
        </linearGradient>
        <radialGradient id={`topg${seed}`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.28} />
          <stop offset="0.6" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="1" stopColor="#000000" stopOpacity={0.2} />
        </radialGradient>
      </defs>
      {shadow ? <ellipse cx={rx * 0.3} cy={base + ry * 0.25} rx={rx * 1.08} ry={ry * 1.02} fill="rgba(0,0,0,0.5)" style={{ filter: "blur(10px)" }} /> : null}
      {chips}
      <g transform={`translate(${topOx} ${ty})`}>
        <ellipse rx={rx} ry={ry} fill={tl.body} />
        {Array.from({ length: 6 }, (_, j) => {
          const a = (j * Math.PI) / 3 + 0.3;
          return <path key={j} d={`M ${Math.cos(a - 0.17) * rx} ${Math.sin(a - 0.17) * ry} L ${Math.cos(a + 0.17) * rx} ${Math.sin(a + 0.17) * ry} L ${Math.cos(a + 0.17) * rx * 0.74} ${Math.sin(a + 0.17) * ry * 0.74} L ${Math.cos(a - 0.17) * rx * 0.74} ${Math.sin(a - 0.17) * ry * 0.74} Z`} fill={tl.spot} />;
        })}
        <ellipse rx={rx * 0.66} ry={ry * 0.66} fill={tl.inlay} stroke={tl.deep} strokeWidth={3} />
        <ellipse rx={rx * 0.58} ry={ry * 0.58} fill="none" stroke={tl.ink} strokeWidth={2.5} strokeDasharray="7 6" opacity={0.6} />
        <g transform={`scale(1 ${Math.cos(rad)})`}>
          {top?.label ? (
            <text x={0} y={rx * 0.1} textAnchor="middle" fontFamily={FONT.display} fontWeight={760} fontSize={rx * 0.3} letterSpacing="-0.03em" fill={tl.ink}>
              {top.label}
            </text>
          ) : top?.icon === "mail" ? (
            <g transform={`scale(${rx / 180})`}>
              <rect x={-46} y={-32} width={92} height={64} rx={8} fill={tl.ink} />
              <path d="M -42 -28 L 0 6 L 42 -28" fill="none" stroke={tl.inlay} strokeWidth={8} strokeLinejoin="round" />
            </g>
          ) : top?.icon === "lens" ? (
            <g transform={`scale(${rx / 180})`}>
              <circle r={44} fill="none" stroke={tl.ink} strokeWidth={14} />
              <circle r={18} fill={tl.ink} />
            </g>
          ) : (
            <path d="M 0 -40 L 11 -12 L 40 -12 L 17 6 L 25 34 L 0 18 L -25 34 L -17 6 L -40 -12 L -11 -12 Z" transform={`scale(${rx / 150})`} fill={tl.ink} />
          )}
        </g>
        <ellipse rx={rx} ry={ry} fill={`url(#topg${seed})`} />
        {top?.glow ? <ellipse rx={rx + 6} ry={ry + 6} fill="none" stroke={`rgba(255,230,150,${top.glow})`} strokeWidth={10} /> : null}
      </g>
    </svg>
  );
};

export const chipHeight = (n: number, d: number, tilt: number) => {
  const rad = (tilt * Math.PI) / 180;
  return n * d * 0.115 * Math.max(0.25, Math.sin(rad)) + d * Math.cos(rad);
};

export const FlatChip: React.FC<{ look: ChipLook; d?: number; label?: string; rot?: number; spin?: number; red?: number }> = ({ look, d = 220, label, rot = 0, spin = 0, red = 0 }) => (
  <div style={{ position: "relative", width: d, height: d }}>
    <div style={abs(d * 0.06, d * 0.1, d, d, { borderRadius: "50%", background: "rgba(0,0,0,0.5)", filter: `blur(${d * 0.05}px)` })} />
    <div style={abs(0, d * 0.05, d, d, { borderRadius: "50%", background: look.deep })} />
    <svg width={d} height={d} viewBox="-50 -50 100 100" style={{ position: "absolute", left: 0, top: 0, transform: `rotate(${rot + spin}deg)` }}>
      <circle r={50} fill={look.body} />
      {Array.from({ length: 6 }, (_, j) => (
        <path key={j} d="M -8 -50 L 8 -50 L 6 -37 L -6 -37 Z" fill={look.spot} transform={`rotate(${j * 60})`} />
      ))}
      <circle r={33} fill={look.inlay} stroke={look.deep} strokeWidth={1.5} />
      <circle r={29} fill="none" stroke={look.ink} strokeWidth={1.2} strokeDasharray="3.5 3" opacity={0.6} />
      {label ? (
        <text x={0} y={5} textAnchor="middle" fontFamily={FONT.display} fontWeight={760} fontSize={label.length > 5 ? 14 : 18} letterSpacing="-0.03em" fill={look.ink}>
          {label}
        </text>
      ) : (
        <path d="M 0 -14 L 4 -4 L 14 -4 L 6 2 L 9 12 L 0 6 L -9 12 L -6 2 L -14 -4 L -4 -4 Z" fill={look.ink} />
      )}
      <circle r={50} fill="url(#fcg)" />
      <defs>
        <radialGradient id="fcg" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.25} />
          <stop offset="0.6" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="1" stopColor="#000000" stopOpacity={0.2} />
        </radialGradient>
      </defs>
    </svg>
    {red > 0 ? (
      <svg width={d} height={d} viewBox="-50 -50 100 100" style={{ position: "absolute", left: 0, top: 0, opacity: red }}>
        <circle r={50} fill="rgba(225,50,42,0.35)" />
        <g transform="translate(30 -30)">
          <circle r={16} fill={T.red} stroke="#FFFFFF" strokeWidth={3} />
          <path d="M -6 -6 L 6 6 M 6 -6 L -6 6" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" />
        </g>
      </svg>
    ) : null}
  </div>
);

export const Puck: React.FC<{ text: string; tilt: number; d?: number; color?: string; ink?: string; rim?: string; glow?: number }> = ({ text, tilt, d = 300, color = "#F6F2E8", ink = T.ink, rim = "#B9B2A2", glow = 0 }) => {
  const rad = (tilt * Math.PI) / 180;
  const rx = d / 2;
  const ry = rx * Math.cos(rad);
  const h = d * 0.16 * Math.max(0.25, Math.sin(rad));
  const pad = 26;
  const W = d + pad * 2;
  const Hh = ry * 2 + h + pad * 2;
  const base = Hh - pad - ry;
  return (
    <svg width={W} height={Hh} viewBox={`${-W / 2} 0 ${W} ${Hh}`} style={{ overflow: "visible", display: "block" }}>
      <ellipse cx={rx * 0.3} cy={base + ry * 0.2} rx={rx * 1.05} ry={ry} fill="rgba(0,0,0,0.5)" style={{ filter: "blur(9px)" }} />
      <path d={`M ${-rx} ${base - h} L ${-rx} ${base} A ${rx} ${ry} 0 0 0 ${rx} ${base} L ${rx} ${base - h} Z`} fill={rim} />
      <g transform={`translate(0 ${base - h})`}>
        <ellipse rx={rx} ry={ry} fill={color} />
        <ellipse rx={rx * 0.86} ry={ry * 0.86} fill="none" stroke={ink} strokeWidth={4} opacity={0.5} />
        <g transform={`scale(1 ${Math.cos(rad)})`}>
          <text x={0} y={rx * 0.1} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={text.length > 4 ? rx * 0.34 : rx * 0.42} letterSpacing="0.02em" fill={ink}>
            {text}
          </text>
        </g>
        {glow > 0 ? <ellipse rx={rx + 8} ry={ry + 8} fill="none" stroke={`rgba(255,230,150,${glow})`} strokeWidth={12} /> : null}
      </g>
    </svg>
  );
};

const METAL = {
  gold: { face: "linear-gradient(180deg, #FFF2C6 0%, #E7C46A 38%, #B98A2E 100%)", rim: "#8A6418", ink: T.ink, sub: "#5A3E0C" },
  red: { face: "linear-gradient(180deg, #FF7A6E 0%, #D8322A 40%, #8C1610 100%)", rim: "#5E0C08", ink: "#FFFFFF", sub: "#FFE1DC" },
};

export const Plaque: React.FC<{ text: string; sub?: string; look?: ChipLook; w?: number; glow?: number; textOn?: number; subOn?: number; size?: number; metal?: keyof typeof METAL }> = ({ text, sub, look, w = 620, glow = 0, textOn = 1, subOn = 1, size = 70, metal = "gold" }) => {
  const m = METAL[metal];
  const h = sub ? size * 2.25 : size * 1.6;
  return (
    <div style={{ position: "relative", width: w + 30, height: h + 40 }}>
      <div style={abs(18, 26, w, h, { borderRadius: 14, background: "rgba(0,0,0,0.55)", filter: "blur(14px)" })} />
      <div style={abs(0, 0, w, h, { borderRadius: 14, background: m.face, boxShadow: `inset 0 0 0 4px ${m.rim}, inset 0 3px 0 rgba(255,255,255,0.6)${glow > 0 ? `, 0 0 ${50 * glow}px rgba(255,220,130,${0.85 * glow})` : ""}` })} />
      {look ? <div style={abs(22, 22, 26, h - 44, { borderRadius: 13, background: look.body, boxShadow: `inset 0 0 0 3px ${look.deep}` })} /> : null}
      <div style={abs(look ? 64 : 20, sub ? size * 0.28 : 0, w - (look ? 84 : 40), size * 1.2, { display: "flex", alignItems: "center", justifyContent: "center", height: sub ? size * 1.15 : h, fontFamily: FONT.display, fontWeight: 720, fontSize: size, letterSpacing: "-0.045em", color: m.ink, whiteSpace: "nowrap", lineHeight: 1, opacity: textOn, transform: `translateY(${(1 - textOn) * 12}px)` })}>{text}</div>
      {sub ? (
        <div style={abs(look ? 64 : 20, size * 1.38, w - (look ? 84 : 40), size * 0.7, { textAlign: "center", fontFamily: FONT.display, fontWeight: 640, fontSize: size * 0.56, letterSpacing: "-0.02em", color: m.sub, whiteSpace: "nowrap", lineHeight: 1, opacity: subOn, transform: `translateY(${(1 - subOn) * 10}px)` })}>{sub}</div>
      ) : null}
    </div>
  );
};

export const Hand: React.FC<{ glove?: boolean; sleeve?: string; cuff?: string; mirror?: boolean; len?: number; spread?: number }> = ({ glove = true, sleeve = "#121214", cuff = T.red, mirror = false, len = 760, spread = 0 }) => {
  const fill = glove ? T.glove : T.skin;
  const line = glove ? T.gloveLine : T.skinDeep;
  const fingers = [
    { x: -70, l: 150, a: -4 - spread },
    { x: -22, l: 172, a: -1 },
    { x: 26, l: 162, a: 2 + spread * 0.5 },
    { x: 72, l: 124, a: 6 + spread },
  ];
  return (
    <svg width={340} height={len + 420} viewBox={`-170 -400 340 ${len + 420}`} style={{ overflow: "visible", display: "block", transform: mirror ? "scaleX(-1)" : undefined }}>
      <defs>
        <linearGradient id={`sl${glove ? "g" : "s"}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.14} />
          <stop offset="0.4" stopColor="#FFFFFF" stopOpacity={0.03} />
          <stop offset="1" stopColor="#000000" stopOpacity={0.4} />
        </linearGradient>
        <linearGradient id={`hd${glove ? "g" : "s"}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.25} />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="1" stopColor="#000000" stopOpacity={0.22} />
        </linearGradient>
      </defs>
      <g style={{ filter: "blur(16px)" }} opacity={0.5} transform="translate(26 40)">
        <rect x={-135} y={-200} width={270} height={len + 200} rx={60} fill="#000000" />
      </g>
      <rect x={-138} y={40} width={276} height={len} rx={40} fill={sleeve} />
      <rect x={-138} y={40} width={276} height={len} rx={40} fill={`url(#sl${glove ? "g" : "s"})`} />
      <path d={`M -90 ${80} L -96 ${len}`} stroke="rgba(255,255,255,0.08)" strokeWidth={8} />
      <rect x={-142} y={30} width={284} height={70} rx={14} fill={cuff} />
      <rect x={-142} y={30} width={284} height={70} rx={14} fill={`url(#sl${glove ? "g" : "s"})`} />
      {glove ? <circle cx={60} cy={65} r={14} fill={T.gold} stroke={T.goldDeep} strokeWidth={3} /> : null}
      <g transform="rotate(-34 -108 -60)">
        <rect x={-136} y={-200} width={58} height={170} rx={29} fill={fill} stroke={line} strokeWidth={5} />
      </g>
      <path d="M -118 40 C -124 -40 -118 -120 -110 -190 L 112 -190 C 118 -120 122 -40 116 40 Z" fill={fill} stroke={line} strokeWidth={5} />
      {fingers.map((fg, i) => (
        <g key={i} transform={`rotate(${fg.a} ${fg.x} -170)`}>
          <rect x={fg.x - 25} y={-180 - fg.l} width={50} height={fg.l + 30} rx={25} fill={fill} stroke={line} strokeWidth={5} />
          <path d={`M ${fg.x - 15} ${-120 - fg.l * 0.45} Q ${fg.x} ${-112 - fg.l * 0.45} ${fg.x + 15} ${-120 - fg.l * 0.45}`} fill="none" stroke={line} strokeWidth={3} opacity={0.6} />
        </g>
      ))}
      <path d="M -112 -186 L 112 -186" stroke={fill} strokeWidth={10} />
      {glove ? (
        <>
          {[-44, 0, 44].map((x) => (
            <path key={x} d={`M ${x} -30 L ${x * 1.1} -160`} stroke={line} strokeWidth={3.5} strokeDasharray="10 8" opacity={0.7} />
          ))}
          <rect x={-128} y={10} width={256} height={36} rx={12} fill={fill} stroke={line} strokeWidth={4} />
        </>
      ) : (
        <>
          {[-60, -12, 36, 80].map((x) => (
            <path key={x} d={`M ${x - 14} -176 Q ${x} -168 ${x + 14} -176`} fill="none" stroke={line} strokeWidth={3} opacity={0.6} />
          ))}
          <rect x={-130} y={12} width={260} height={30} rx={10} fill="#F2F0EA" />
        </>
      )}
    </svg>
  );
};

export const Rack: React.FC<{ looks: ChipLook[]; rows?: number; w?: number; take?: number[] }> = ({ looks, rows = 5, w = 980, take = [] }) => {
  const rowH = 120;
  const h = rows * rowH + 80;
  return (
    <div style={{ position: "relative", width: w + 40, height: h + 50 }}>
      <div style={abs(30, 44, w, h, { borderRadius: 30, background: "rgba(0,0,0,0.6)", filter: "blur(22px)" })} />
      <div style={abs(0, 0, w, h, { borderRadius: 30, background: "linear-gradient(160deg, #3A3A40, #17171B)", boxShadow: "inset 0 0 0 6px rgba(255,255,255,0.08), inset 0 0 40px rgba(0,0,0,0.6)" })} />
      {Array.from({ length: rows }, (_, r) => {
        const lk = looks[r % looks.length]!;
        const gone = take[r] ?? 0;
        const count = 22;
        return (
          <div key={r} style={abs(40, 40 + r * rowH, w - 80, rowH - 14, { borderRadius: 50, background: "#0B0B0D", overflow: "hidden", boxShadow: "inset 0 10px 16px rgba(0,0,0,0.8)" })}>
            <svg width={w - 80} height={rowH - 14} style={{ position: "absolute", left: 0, top: 0 }}>
              {Array.from({ length: count }, (_, i) => {
                if (i < gone) return null;
                const cw = (w - 100) / count;
                const x = 10 + i * cw;
                return (
                  <g key={i}>
                    <rect x={x} y={6} width={cw - 3} height={rowH - 26} rx={6} fill={lk.body} />
                    <rect x={x} y={rowH * 0.18} width={cw - 3} height={rowH * 0.14} fill={lk.spot} />
                    <rect x={x} y={rowH * 0.54} width={cw - 3} height={rowH * 0.14} fill={lk.spot} />
                    <rect x={x} y={6} width={cw - 3} height={rowH - 26} rx={6} fill="url(#rk)" />
                  </g>
                );
              })}
              <defs>
                <linearGradient id="rk" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.3} />
                  <stop offset="0.45" stopColor="#FFFFFF" stopOpacity={0} />
                  <stop offset="1" stopColor="#000000" stopOpacity={0.5} />
                </linearGradient>
              </defs>
            </svg>
          </div>
        );
      })}
    </div>
  );
};

export const DaySlots: React.FC<{ look: ChipLook; fill: number[]; w?: number; label?: string }> = ({ look, fill, w = 300, label = "today" }) => {
  const d = (w - 60) / 3.2;
  return (
    <div style={{ position: "relative", width: w, height: d * 2 + 120 }}>
      <div style={abs(0, 0, w, d * 2 + 120, { borderRadius: 30, border: `6px dashed ${T.print}` })} />
      <div style={abs(0, 14, w, 70, { textAlign: "center", fontFamily: FONT.display, fontWeight: 720, fontSize: w * 0.15, letterSpacing: "0.06em", color: T.printSolid, textTransform: "uppercase", opacity: 0.9 })}>{label}</div>
      {[0, 1, 2, 3].map((i) => {
        const cx = 30 + (i % 2) * (w - 60 - d) + d / 2;
        const cy = 96 + Math.floor(i / 2) * (d + 10) + d / 2;
        const p = fill[i] ?? 0;
        return (
          <div key={i} style={abs(cx - d / 2, cy - d / 2, d, d)}>
            <div style={abs(0, 0, d, d, { borderRadius: "50%", border: `5px solid ${T.print}` })} />
            {i === 3 ? (
              <svg width={d} height={d} viewBox="-50 -50 100 100" style={{ position: "absolute", left: 0, top: 0 }}>
                <rect x={-20} y={-6} width={40} height={30} rx={5} fill={T.printSolid} opacity={0.8} />
                <path d="M -12 -6 L -12 -16 C -12 -30 12 -30 12 -16 L 12 -6" fill="none" stroke={T.printSolid} strokeWidth={6} opacity={0.8} />
              </svg>
            ) : p > 0 ? (
              <div style={{ position: "absolute", left: (1 - Math.min(1, p)) * -420, top: 0, opacity: Math.min(1, p * 3) }}>
                <FlatChip look={look} d={d} />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

export const SafeTab: React.FC<{ p: number; text?: string }> = ({ p, text = "Stays on the rail" }) => {
  if (p <= 0) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 34px 18px 22px", background: T.green, borderRadius: 18, boxShadow: `inset 0 0 0 5px ${T.greenDeep}, 10px 16px 24px rgba(0,0,0,0.5)`, transform: `scale(${0.6 + 0.4 * p}) rotate(${-4 + 4 * p}deg)`, opacity: Math.min(1, p * 2) }}>
      <svg width={64} height={64} viewBox="-32 -32 64 64">
        <path d="M 0 -28 L 24 -18 L 24 4 C 24 18 12 26 0 30 C -12 26 -24 18 -24 4 L -24 -18 Z" fill="#FFFFFF" />
        <path d="M -10 0 L -2 9 L 12 -8" fill="none" stroke={T.green} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 64, letterSpacing: "-0.04em", color: "#FFFFFF", whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

export const TableCard: React.FC<{ rows: number[]; warm: number; safe: number; w?: number }> = ({ rows, warm, safe, w = 940 }) => {
  const kinds = ["try", "get", "email"] as const;
  const H = 1060;
  const pill = (text: string, on: number, color: string) => (
    <div style={{ background: on > 0.5 ? color : "#B7AC94", color: "#FFFFFF", fontFamily: FONT.display, fontWeight: 720, fontSize: 42, padding: "8px 24px 11px", borderRadius: 40, transform: `scale(${0.82 + 0.18 * Math.min(1, on * 1.4)})`, whiteSpace: "nowrap" }}>{text}</div>
  );
  const label: CSSProperties = { fontFamily: FONT.display, fontWeight: 660, fontSize: 52, letterSpacing: "-0.04em", color: T.ink, whiteSpace: "nowrap" };
  return (
    <div style={{ position: "relative", width: w, height: H }}>
      <div style={abs(24, 34, w, H, { background: "rgba(0,0,0,0.6)", filter: "blur(22px)", borderRadius: 22 })} />
      <div style={abs(0, 0, w, H, { background: "linear-gradient(180deg, #FFFBF2, #F1E7D2)", borderRadius: 22, boxShadow: `inset 0 0 0 8px ${T.gold}, inset 0 0 0 14px #FFFBF2, inset 0 0 0 16px rgba(140,98,24,0.4)` })} />
      <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ position: "absolute", left: 64, top: 62, width: 380 }} />
      <div style={abs(64, 156, w - 128, 70, { ...label, fontWeight: 720, fontSize: 64, letterSpacing: "-0.045em", lineHeight: 1 })}>Your table, dealt</div>
      <div style={abs(64, 244, w - 128, 3, { background: "rgba(140,98,24,0.45)" })} />
      {kinds.map((k, i) => {
        const p = rows[i] ?? 0;
        return (
          <div key={k} style={abs(64, 274 + i * 118, w - 128, 100, { display: "flex", alignItems: "center", gap: 22, opacity: Math.min(1, p * 2), transform: `translateX(${(1 - Math.min(1, p)) * 30}px)` })}>
            <svg width={72} height={72} viewBox="-50 -50 100 100" style={{ flexShrink: 0 }}>
              <circle r={46} fill={CHIP[k].body} />
              {Array.from({ length: 6 }, (_, j) => (
                <path key={j} d="M -8 -46 L 8 -46 L 6 -34 L -6 -34 Z" fill={CHIP[k].spot} transform={`rotate(${j * 60})`} />
              ))}
              <circle r={28} fill={CHIP[k].inlay} />
            </svg>
            <div style={{ ...label, flex: 1 }}>{DOMAIN[k]}</div>
            {pill("Healthy", p, T.green)}
          </div>
        );
      })}
      <div style={abs(64, 640, w - 128, 3, { background: "rgba(140,98,24,0.3)" })} />
      <div style={abs(64, 666, w - 128, 100, { display: "flex", alignItems: "center", justifyContent: "space-between" })}>
        <div style={label}>Warm-up</div>
        <div style={{ position: "relative", width: 150, height: 80, borderRadius: 40, background: warm > 0.5 ? T.green : "#B7AC94" }}>
          <div style={{ position: "absolute", top: 8, left: 8 + 70 * warm, width: 64, height: 64, borderRadius: 32, background: "#FFFFFF", boxShadow: "0 3px 6px rgba(0,0,0,0.3)" }} />
        </div>
      </div>
      <div style={abs(64, 782, w - 128, 100, { display: "flex", alignItems: "center", justifyContent: "space-between" })}>
        <div style={label}>Daily limit</div>
        {pill("Set", warm, T.green)}
      </div>
      <div style={abs(64, 898, w - 128, 100, { display: "flex", alignItems: "center", justifyContent: "space-between" })}>
        <div style={label}>willowrig.co</div>
        {pill("On the rail", safe, "#1B1820")}
      </div>
    </div>
  );
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const TableCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1208 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#05120B", border: "3px solid rgba(226,182,83,0.85)", borderRadius: 22, padding: "10px 32px 14px 22px", boxShadow: "10px 16px 30px rgba(0,0,0,0.5)" }}>
        <svg width={44} height={44} viewBox="-50 -50 100 100">
          <circle r={46} fill={CHIP.main.body} stroke={T.gold} strokeWidth={4} />
          {Array.from({ length: 6 }, (_, j) => (
            <path key={j} d="M -8 -46 L 8 -46 L 6 -32 L -6 -32 Z" fill={T.gold} transform={`rotate(${j * 60})`} />
          ))}
          <circle r={22} fill="none" stroke={T.gold} strokeWidth={4} />
        </svg>
        <div style={{ fontFamily: FONT.display, fontWeight: 620, fontSize: 58, lineHeight: 1.16, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? "#F7EED8" : "rgba(247,238,216,0.4)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export const LampLight: React.FC<{ warm?: number; red?: number }> = ({ warm = 1, red = 0 }) => (
  <>
    <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse 90% 55% at 38% 18%, rgba(255,214,140,${0.16 * warm}) 0%, rgba(255,200,120,0) 60%)`, mixBlendMode: "screen" }} />
    {red > 0 ? <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(255,40,20,0) 40%, rgba(255,40,20,0.6) 100%)", opacity: red }} /> : null}
  </>
);
