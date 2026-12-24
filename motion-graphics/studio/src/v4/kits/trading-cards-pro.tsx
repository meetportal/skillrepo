import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const T = {
  room: "#04070D",
  mat: "#13223D",
  print: "rgba(226,190,112,0.30)",
  gold: "#E6BC5C",
  goldLight: "#FFF0BE",
  goldDeep: "#8C6218",
  cream: "#F6EEDC",
  creamDeep: "#E6D8BA",
  ink: "#17131D",
  inkSoft: "#5E5468",
  rare: "#2A1450",
  rareDeep: "#160A2E",
  back: "#141A40",
  backDeep: "#0A0E26",
  red: "#E5352B",
  redDeep: "#8E1510",
  green: "#1DB463",
  greenDeep: "#0F7A40",
  ember: "#FF8A2A",
  char: "#1B0F08",
  brand: "#2870BC",
};

export type Kind = "main" | "try" | "get" | "email";

export const DOMAIN: Record<Kind, string> = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

export const TONE: Record<Kind, { panel: string; deep: string; sky: [string, string]; hill: [string, string, string] }> = {
  main: { panel: T.rare, deep: T.rareDeep, sky: ["#3B1670", "#B0367E"], hill: ["#22104A", "#2E1660", "#3D1D78"] },
  try: { panel: "#13777C", deep: "#0A4C50", sky: ["#7FD9D2", "#FFF1C9"], hill: ["#0F6A6E", "#1B8B86", "#3BAE97"] },
  get: { panel: "#B8711A", deep: "#7A4A0E", sky: ["#FFC977", "#FFF0CF"], hill: ["#8F5513", "#B97625", "#D99A3C"] },
  email: { panel: "#2F6E97", deep: "#1C4866", sky: ["#8CC6EE", "#F2F6E8"], hill: ["#245A80", "#3477A3", "#5498BF"] },
};

export const CARD = { w: 820, h: 1150 };

export type Cam = { x: number; y: number; zoom: number; tilt: number; yaw: number; sy: number };
export type CamKey = { at: number; dur?: number; ease?: (t: number) => number; cam: Partial<Cam> };

export const SY = 1000;
export const TILT = 7;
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

const matURL = () =>
  texture("mat", 512, (x, y) => {
    const s = 512;
    const mott = smooth((x / s) * 4, (y / s) * 4, 4, 3) * 0.6 + smooth((x / s) * 12, (y / s) * 12, 12, 5) * 0.4;
    const grain = hash(x, y, 11);
    const t = 0.82 + (mott - 0.5) * 0.22 + (grain - 0.5) * 0.16;
    return [19 * t, 34 * t, 61 * t];
  });

const leatherURL = () =>
  texture("leather", 384, (x, y) => {
    const s = 384;
    const pebble = smooth((x / s) * 48, (y / s) * 48, 48, 8);
    const mott = smooth((x / s) * 5, (y / s) * 5, 5, 9);
    const t = 0.78 + (pebble - 0.5) * 0.3 + (mott - 0.5) * 0.18;
    return [44 * t, 26 * t, 22 * t];
  });

export const Mat: React.FC = () => <div style={abs(-6000, -6000, 26000, 14000, { backgroundImage: `url(${matURL()})`, backgroundSize: "900px 900px" })} />;

export const MatRing: React.FC<{ x: number; y: number; r: number; f: number }> = ({ x, y, r, f }) => (
  <svg width={r * 2 + 40} height={r * 2 + 40} viewBox={`${-r - 20} ${-r - 20} ${r * 2 + 40} ${r * 2 + 40}`} style={{ position: "absolute", left: x - r - 20, top: y - r - 20 }}>
    <circle r={r} fill="none" stroke={T.print} strokeWidth={10} />
    <circle r={r - 46} fill="none" stroke={T.print} strokeWidth={4} strokeDasharray="22 18" transform={`rotate(${f * 0.05})`} />
    {Array.from({ length: 36 }, (_, i) => (
      <line key={i} x1={0} y1={-r + 12} x2={0} y2={-r + (i % 3 === 0 ? 40 : 26)} stroke={T.print} strokeWidth={6} transform={`rotate(${i * 10})`} />
    ))}
    {[0, 90, 180, 270].map((a) => (
      <path key={a} d={`M 0 ${-r - 6} L 22 ${-r + 30} L 0 ${-r + 66} L -22 ${-r + 30} Z`} fill={T.print} transform={`rotate(${a + 45})`} />
    ))}
  </svg>
);

export const MatSlot: React.FC<{ x: number; y: number; w?: number; h?: number; rot?: number }> = ({ x, y, w = CARD.w + 80, h = CARD.h + 80, rot = 0 }) => (
  <div style={abs(x - w / 2, y - h / 2, w, h, { border: `6px dashed ${T.print}`, borderRadius: 50, transform: `rotate(${rot}deg)` })} />
);

export const LightPool: React.FC<{ x: number; y: number; r?: number; warm?: number }> = ({ x, y, r = 2200, warm = 0.12 }) => (
  <div style={abs(-6000, -6000, 26000, 14000, { pointerEvents: "none", background: `radial-gradient(circle ${r}px at ${x + 6000}px ${y + 6000}px, rgba(255,214,150,${warm}) 0%, rgba(10,16,30,0) 40%, rgba(3,6,14,0.45) 78%, rgba(2,4,10,0.8) 100%)` })} />
);

const FoilDefs: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFF3C4" />
      <stop offset="0.32" stopColor="#E8C062" />
      <stop offset="0.62" stopColor="#B4842A" />
      <stop offset="1" stopColor="#F4D98C" />
    </linearGradient>
    <linearGradient id={`${id}-silver`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFFFFF" />
      <stop offset="0.4" stopColor="#B8C2CC" />
      <stop offset="0.7" stopColor="#7E8A96" />
      <stop offset="1" stopColor="#E3E8EE" />
    </linearGradient>
  </defs>
);

const FOIL = {
  rare: "linear-gradient(135deg, #FFF3C4 0%, #E8C062 22%, #A87A22 45%, #F6DA8E 62%, #B4842A 82%, #FFF0B8 100%)",
  common: "linear-gradient(135deg, #FFFFFF 0%, #C2CBD4 25%, #7E8A96 50%, #E6EBF0 70%, #8C98A4 100%)",
  reply: "linear-gradient(135deg, #FF9AD5 0%, #FFE27A 20%, #8CF5C4 40%, #7FD3FF 60%, #C59BFF 80%, #FF9AD5 100%)",
};

export type Rarity = keyof typeof FOIL;

const starPath = (cx: number, cy: number, r: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.45;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")} Z`;
};

export const Stars: React.FC<{ values: number[]; size?: number; color?: string; f?: number }> = ({ values, size = 64, color = T.gold, f = 0 }) => (
  <svg width={values.length * size * 1.12} height={size * 1.2} viewBox={`0 0 ${values.length * size * 1.12} ${size * 1.2}`} style={{ overflow: "visible" }}>
    {values.map((v, i) => {
      const cx = size * 0.56 + i * size * 1.12;
      const cy = size * 0.6;
      const pop = v > 0 && v < 1 ? 1 + Math.sin(v * Math.PI) * 0.35 : 1;
      return (
        <g key={i}>
          <path d={starPath(cx, cy, size * 0.5)} fill="rgba(0,0,0,0.28)" stroke="rgba(255,255,255,0.35)" strokeWidth={3} />
          <g transform={`translate(${cx} ${cy}) scale(${Math.min(1, v * 1.6) * pop}) translate(${-cx} ${-cy})`}>
            <path d={starPath(cx, cy, size * 0.5)} fill={color} stroke="#FFF6D0" strokeWidth={3} />
            <path d={starPath(cx - size * 0.08, cy - size * 0.08, size * 0.18)} fill="#FFFBEA" opacity={0.6 + 0.4 * Math.sin(f * 0.1 + i)} />
          </g>
          {v > 0 && v < 1
            ? Array.from({ length: 6 }, (_, k) => {
                const a = (k / 6) * Math.PI * 2;
                const d = size * (0.5 + v * 0.9);
                return <circle key={k} cx={cx + Math.cos(a) * d} cy={cy + Math.sin(a) * d} r={size * 0.08 * (1 - v)} fill="#FFF3B0" />;
              })
            : null}
        </g>
      );
    })}
  </svg>
);

export const Gem: React.FC<{ rarity: Rarity; size?: number; glow?: number }> = ({ rarity, size = 80, glow = 0 }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ overflow: "visible" }}>
    <defs>
      <linearGradient id={`gem-${rarity}`} x1="0" y1="0" x2="1" y2="1">
        {rarity === "rare" ? (
          <>
            <stop offset="0" stopColor="#F7D9FF" />
            <stop offset="0.45" stopColor="#B23CE0" />
            <stop offset="1" stopColor="#4A0E78" />
          </>
        ) : rarity === "common" ? (
          <>
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.5" stopColor="#A9B4BE" />
            <stop offset="1" stopColor="#5D6873" />
          </>
        ) : (
          <>
            <stop offset="0" stopColor="#FFF3A8" />
            <stop offset="0.35" stopColor="#7DF0C0" />
            <stop offset="0.7" stopColor="#7AB8FF" />
            <stop offset="1" stopColor="#E28CFF" />
          </>
        )}
      </linearGradient>
    </defs>
    {glow > 0 ? <circle r={48} fill="#FFF2C0" opacity={0.5 * glow} /> : null}
    {rarity === "common" ? (
      <>
        <circle r={34} fill="#3E4650" />
        <circle r={28} fill={`url(#gem-${rarity})`} />
        <ellipse cx={-9} cy={-11} rx={9} ry={6} fill="#FFFFFF" opacity={0.8} />
      </>
    ) : rarity === "rare" ? (
      <>
        <path d="M 0 -44 L 36 0 L 0 44 L -36 0 Z" fill="#5A3A10" />
        <path d="M 0 -36 L 29 0 L 0 36 L -29 0 Z" fill={`url(#gem-${rarity})`} />
        <path d="M 0 -36 L 10 0 L 0 36 L -10 0 Z" fill="#FFFFFF" opacity={0.22} />
        <path d="M -12 -14 L 0 -30 L 6 -18 Z" fill="#FFFFFF" opacity={0.85} />
      </>
    ) : (
      <>
        <path d={starPath(0, 0, 46)} fill="#4A3A10" />
        <path d={starPath(0, 0, 38)} fill={`url(#gem-${rarity})`} />
        <path d={starPath(-6, -8, 12)} fill="#FFFFFF" opacity={0.9} />
      </>
    )}
  </svg>
);

export const Holo: React.FC<{ f: number; amount: number; speed?: number; full?: boolean }> = ({ f, amount, speed = 1, full = false }) => {
  if (amount <= 0) return null;
  const x = ((f * 0.9 * speed) % 300) - 50;
  return (
    <>
      <div
        style={abs(0, 0, CARD.w, CARD.h, {
          borderRadius: 38,
          pointerEvents: "none",
          backgroundImage: "linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,120,210,0.85) 40%, rgba(255,240,140,0.9) 46%, rgba(120,255,200,0.85) 52%, rgba(120,190,255,0.85) 58%, rgba(255,255,255,0) 68%)",
          backgroundSize: "300% 300%",
          backgroundPosition: `${x}% ${x * 0.6}%`,
          mixBlendMode: "color-dodge",
          opacity: amount * (full ? 0.75 : 0.5),
        })}
      />
      {full ? (
        <div
          style={abs(0, 0, CARD.w, CARD.h, {
            borderRadius: 38,
            pointerEvents: "none",
            backgroundImage: "repeating-linear-gradient(60deg, rgba(255,150,220,0.0) 0px, rgba(255,150,220,0.22) 40px, rgba(150,240,255,0.22) 80px, rgba(255,240,150,0.22) 120px, rgba(255,150,220,0.0) 160px)",
            backgroundPosition: `${f * 2}px 0px`,
            mixBlendMode: "overlay",
            opacity: amount,
          })}
        />
      ) : null}
    </>
  );
};

export type CardFaceProps = {
  f: number;
  name: string;
  nameSize?: number;
  type: string;
  rarity: Rarity;
  rarityWord: string;
  tone: { panel: string; deep: string };
  stars?: number[];
  starColor?: string;
  meter?: { label: string; pips: number[] };
  art: ReactNode;
  body?: ReactNode;
  holo?: number;
  fullHolo?: boolean;
  gemGlow?: number;
  typeGlow?: number;
  meterGlow?: number;
  footer?: string;
};

export const CardFace: React.FC<CardFaceProps> = ({ f, name, nameSize = 70, type, rarity, rarityWord, tone, stars, starColor, meter, art, body, holo = 0, fullHolo = false, gemGlow = 0, typeGlow = 0, meterGlow = 0, footer = "willowrig set" }) => (
  <div style={abs(0, 0, CARD.w, CARD.h, { borderRadius: 38, background: FOIL[rarity], overflow: "hidden" })}>
    <div style={abs(22, 22, CARD.w - 44, CARD.h - 44, { borderRadius: 24, background: `linear-gradient(160deg, ${tone.panel} 0%, ${tone.deep} 100%)`, boxShadow: "inset 0 0 0 3px rgba(0,0,0,0.35)" })} />
    <Holo f={f} amount={holo} full={fullHolo} />
    <div style={abs(44, 42, CARD.w - 88, 108, { borderRadius: 18, background: `linear-gradient(180deg, ${T.cream}, ${T.creamDeep})`, boxShadow: "inset 0 -4px 0 rgba(0,0,0,0.12), 0 4px 10px rgba(0,0,0,0.3)" })} />
    <div style={abs(70, 42, CARD.w - 220, 108, { display: "flex", alignItems: "center", fontFamily: FONT.display, fontWeight: 720, fontSize: nameSize, letterSpacing: "-0.045em", color: T.ink, whiteSpace: "nowrap", lineHeight: 1 })}>{name}</div>
    <div style={abs(CARD.w - 150, 38, 116, 116, { display: "flex", alignItems: "center", justifyContent: "center" })}>
      <Gem rarity={rarity} size={92} glow={gemGlow} />
    </div>
    <div style={abs(52, 160, CARD.w - 104, 82, { display: "flex", alignItems: "center", justifyContent: "space-between" })}>
      {stars ? <Stars values={stars} size={meter ? 56 : 62} color={starColor} f={f} /> : <div />}
      {meter ? (
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "4px 6px 4px 16px", borderRadius: 18, boxShadow: meterGlow > 0 ? `0 0 0 ${5 * meterGlow}px ${T.gold}, 0 0 ${26 * meterGlow}px rgba(255,220,120,${0.8 * meterGlow})` : "none", background: meterGlow > 0 ? `rgba(255,220,120,${0.18 * meterGlow})` : "transparent" }}>
          <div style={{ fontFamily: FONT.display, fontWeight: 680, fontSize: 46, color: "#FFF6E0", letterSpacing: "-0.035em", whiteSpace: "nowrap" }}>{meter.label}</div>
          <div style={{ display: "flex", gap: 7, padding: "7px 9px", borderRadius: 14, background: "rgba(0,0,0,0.3)" }}>
            {meter.pips.map((p, i) => (
              <div key={i} style={{ position: "relative", width: 48, height: 36, borderRadius: 6, background: "rgba(255,255,255,0.16)" }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: 6, background: "#FFF6DC", transform: `scale(${Math.min(1, p * 1.3)})`, opacity: Math.min(1, p * 2) }}>
                  <svg width={48} height={36} viewBox="0 0 40 30">
                    <path d="M 4 5 L 20 17 L 36 5" fill="none" stroke={T.goldDeep} strokeWidth={3.5} strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
    <div style={abs(44, 250, CARD.w - 88, 464, { borderRadius: 14, overflow: "hidden", boxShadow: "0 0 0 6px rgba(0,0,0,0.35), 0 0 0 9px rgba(255,236,180,0.6)" })}>
      {art}
      <div style={abs(-44, -250, CARD.w, CARD.h)}>
        <Holo f={f} amount={holo * 0.7} full={fullHolo} />
      </div>
    </div>
    <div style={abs(44, 728, CARD.w - 88, 76, { borderRadius: 14, background: `linear-gradient(180deg, ${T.cream}, ${T.creamDeep})`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px", boxSizing: "border-box", boxShadow: typeGlow > 0 ? `0 0 0 ${6 * typeGlow}px ${T.gold}, 0 0 ${30 * typeGlow}px rgba(255,220,120,${0.8 * typeGlow})` : "0 3px 8px rgba(0,0,0,0.25)" })}>
      <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 44, letterSpacing: "-0.03em", color: T.ink, whiteSpace: "nowrap" }}>{type}</div>
      <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 36, letterSpacing: "0.08em", textTransform: "uppercase", color: rarity === "rare" ? "#7A2CB0" : rarity === "common" ? "#56616C" : "#0F8A55" }}>{rarityWord}</div>
    </div>
    <div style={abs(44, 816, CARD.w - 88, 236, { borderRadius: 14, background: "linear-gradient(180deg, #FBF5E8, #EFE4CC)", padding: "22px 28px", boxSizing: "border-box", boxShadow: "inset 0 2px 6px rgba(0,0,0,0.12)" })}>{body}</div>
    <div style={abs(44, 1066, CARD.w - 88, 50, { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 8px", boxSizing: "border-box" })}>
      <svg width={44} height={44} viewBox="-22 -22 44 44">
        <path d={starPath(0, 0, 18)} fill="none" stroke="rgba(255,240,200,0.7)" strokeWidth={3} />
      </svg>
      <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: 36, color: "rgba(255,240,210,0.75)" }}>{footer}</div>
      <svg width={44} height={44} viewBox="-22 -22 44 44">
        <path d={starPath(0, 0, 18)} fill="none" stroke="rgba(255,240,200,0.7)" strokeWidth={3} />
      </svg>
    </div>
  </div>
);

export const Body: React.FC<{ lines: string[]; flavor?: string; size?: number }> = ({ lines, flavor, size = 44 }) => (
  <div style={{ fontFamily: FONT.display, color: T.ink }}>
    {lines.map((l) => (
      <div key={l} style={{ fontWeight: 600, fontSize: size, letterSpacing: "-0.03em", lineHeight: 1.16 }}>
        {l}
      </div>
    ))}
    {flavor ? <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: size * 0.95, color: T.inkSoft, marginTop: 12, lineHeight: 1.1 }}>{flavor}</div> : null}
  </div>
);

export const CardBack: React.FC<{ f: number }> = ({ f }) => (
  <div style={abs(0, 0, CARD.w, CARD.h, { borderRadius: 38, background: FOIL.rare, overflow: "hidden" })}>
    <div style={abs(22, 22, CARD.w - 44, CARD.h - 44, { borderRadius: 24, background: `radial-gradient(ellipse at 50% 45%, #26306E 0%, ${T.back} 45%, ${T.backDeep} 100%)` })} />
    <svg width={CARD.w} height={CARD.h} viewBox={`0 0 ${CARD.w} ${CARD.h}`} style={{ position: "absolute", left: 0, top: 0 }}>
      <FoilDefs id="cb" />
      <defs>
        <pattern id="cb-dia" width="70" height="70" patternUnits="userSpaceOnUse">
          <path d="M 35 8 L 62 35 L 35 62 L 8 35 Z" fill="none" stroke="#C9A24C" strokeWidth={2} opacity={0.35} />
        </pattern>
      </defs>
      <rect x={50} y={50} width={720} height={1050} rx={18} fill="url(#cb-dia)" />
      <rect x={50} y={50} width={720} height={1050} rx={18} fill="none" stroke="url(#cb-gold)" strokeWidth={8} />
      <rect x={76} y={76} width={668} height={998} rx={12} fill="none" stroke="url(#cb-gold)" strokeWidth={3} />
      <g transform="translate(410 575)">
        <circle r={250} fill="none" stroke="url(#cb-gold)" strokeWidth={6} />
        <circle r={210} fill={T.backDeep} stroke="url(#cb-gold)" strokeWidth={4} />
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d={i % 2 ? "M -8 -150 L 0 -205 L 8 -150 Z" : "M -14 -140 L 0 -240 L 14 -140 Z"} fill="url(#cb-gold)" transform={`rotate(${i * 22.5 + Math.sin(f * 0.03) * 3})`} />
        ))}
        <path d={starPath(0, 0, 130)} fill="url(#cb-gold)" />
        <path d={starPath(0, 0, 64)} fill={T.back} />
        <path d="M 0 -40 L 28 0 L 0 40 L -28 0 Z" fill="url(#cb-gold)" />
      </g>
      {[
        [130, 130],
        [690, 130],
        [130, 1020],
        [690, 1020],
      ].map(([x, y], i) => (
        <path key={i} d={starPath(x!, y!, 24)} fill="url(#cb-gold)" />
      ))}
    </svg>
  </div>
);

const ART_W = 732;
const ART_H = 464;

const Rays: React.FC<{ f: number; cx: number; cy: number; color: string; n?: number; o?: number }> = ({ f, cx, cy, color, n = 20, o = 0.3 }) => (
  <g transform={`translate(${cx} ${cy}) rotate(${f * 0.15})`}>
    {Array.from({ length: n }, (_, i) => (
      <path key={i} d="M 0 0 L -40 -700 L 40 -700 Z" fill={color} opacity={o} transform={`rotate(${(i * 360) / n})`} />
    ))}
  </g>
);

const SPARKS = Array.from({ length: 22 }, (_, i) => ({ x: random(`as${i}`) * ART_W, y: random(`at${i}`) * ART_H * 0.7, r: 5 + random(`ar${i}`) * 9, ph: random(`ap${i}`) * 6 }));

export const Envelope: React.FC<{ x: number; y: number; w: number; rot?: number; o?: number; paper?: string; line?: string; seal?: string }> = ({ x, y, w, rot = 0, o = 1, paper = "#FBF4E4", line = "#9A8460", seal }) => {
  const h = w * 0.66;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      <rect x={-w / 2 + 5} y={-h / 2 + 8} width={w} height={h} rx={w * 0.06} fill="rgba(0,0,0,0.32)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.06} fill={paper} stroke={line} strokeWidth={Math.max(2, w * 0.035)} />
      <path d={`M ${-w / 2 + w * 0.04} ${-h / 2 + h * 0.06} L 0 ${h * 0.1} L ${w / 2 - w * 0.04} ${-h / 2 + h * 0.06}`} fill="none" stroke={line} strokeWidth={Math.max(2, w * 0.035)} strokeLinejoin="round" />
      {seal ? <circle cx={0} cy={h * 0.1} r={w * 0.11} fill={seal} /> : null}
    </g>
  );
};

const Sheet: React.FC<{ x: number; y: number; rot: number; title: string; kind: "invoice" | "contract"; glow: number; s?: number }> = ({ x, y, rot, title, kind, glow, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * (1 + 0.06 * glow)})`}>
    {glow > 0 ? <rect x={-122} y={-152} width={244} height={304} rx={16} fill="none" stroke="#FFE7A0" strokeWidth={10} opacity={glow} /> : null}
    <rect x={-104} y={-128} width={220} height={280} rx={8} fill="rgba(0,0,0,0.35)" />
    <rect x={-110} y={-140} width={220} height={280} rx={8} fill="#FFFBF0" />
    <rect x={-110} y={-140} width={220} height={70} rx={8} fill={kind === "invoice" ? "#2B6CB0" : "#7A2CB0"} />
    <text x={0} y={-92} textAnchor="middle" fontFamily={FONT.display} fontWeight={760} fontSize={40} letterSpacing="-1" fill="#FFFFFF">
      {title}
    </text>
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={-84} y={-44 + i * 32} width={i === 3 ? 90 : 168} height={12} rx={6} fill="#CFC3AA" />
    ))}
    {kind === "invoice" ? (
      <>
        <rect x={-84} y={88} width={168} height={4} fill="#CFC3AA" />
        <rect x={30} y={100} width={56} height={18} rx={9} fill="#2B6CB0" />
      </>
    ) : (
      <>
        <path d="M -80 100 C -60 76 -40 120 -20 96 S 20 80 40 104" fill="none" stroke="#2A2340" strokeWidth={5} strokeLinecap="round" />
        <circle cx={70} cy={100} r={22} fill={T.red} />
        <path d="M 62 118 L 56 146 L 70 136 L 84 146 L 78 118 Z" fill={T.redDeep} />
      </>
    )}
  </g>
);

export const RareArt: React.FC<{ f: number; invoice?: number; contract?: number; char?: number }> = ({ f, invoice = 0, contract = 0, char = 0 }) => (
  <svg width={ART_W} height={ART_H} viewBox={`0 0 ${ART_W} ${ART_H}`}>
    <FoilDefs id="ra" />
    <defs>
      <linearGradient id="ra-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#24104E" />
        <stop offset="0.65" stopColor="#7A2A8E" />
        <stop offset="1" stopColor="#D2557A" />
      </linearGradient>
      <radialGradient id="ra-halo" cx="0.5" cy="0.62" r="0.5">
        <stop offset="0" stopColor="#FFE9A8" stopOpacity={0.85} />
        <stop offset="1" stopColor="#FFE9A8" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width={ART_W} height={ART_H} fill="url(#ra-sky)" />
    <Rays f={f} cx={366} cy={290} color="#FFE6A0" o={0.16} />
    <circle cx={366} cy={290} r={260} fill="url(#ra-halo)" />
    {SPARKS.map((s, i) => (
      <path key={i} d={starPath(s.x, s.y, s.r)} fill="#FFF1C0" opacity={0.4 + 0.5 * Math.abs(Math.sin(f * 0.07 + s.ph))} />
    ))}
    <path d="M 0 400 Q 180 350 366 380 T 732 370 L 732 464 L 0 464 Z" fill="#2A0F44" />
    <Sheet x={196} y={236} rot={-15} title="Invoice" kind="invoice" glow={invoice} />
    <Sheet x={536} y={236} rot={14} title="Contract" kind="contract" glow={contract} />
    <g transform="translate(366 330)">
      <rect x={-170} y={-96} width={350} height={220} rx={16} fill="rgba(0,0,0,0.4)" />
      <rect x={-180} y={-110} width={360} height={226} rx={16} fill="#FFF6E2" stroke="url(#ra-gold)" strokeWidth={10} />
      <path d="M -170 -100 L 0 22 L 170 -100" fill="none" stroke="url(#ra-gold)" strokeWidth={10} strokeLinejoin="round" />
      <circle cx={0} cy={22} r={44} fill="#7A1E9E" stroke="url(#ra-gold)" strokeWidth={6} />
      <path d="M 0 -4 L 22 22 L 0 48 L -22 22 Z" fill="url(#ra-gold)" />
      <path d="M -60 -150 L -40 -184 L -20 -160 L 0 -196 L 20 -160 L 40 -184 L 60 -150 Z" fill="url(#ra-gold)" stroke="#6A4410" strokeWidth={3} />
    </g>
    {char > 0
      ? [
          [150, 120, 60],
          [600, 330, 74],
          [330, 420, 52],
          [520, 90, 44],
          [80, 380, 58],
        ].map(([x, y, r], i) => (
          <g key={i} opacity={Math.min(1, char * 1.4 - i * 0.1)}>
            <ellipse cx={x} cy={y} rx={r! * 1.25} ry={r} fill="rgba(30,14,6,0.55)" />
            <ellipse cx={x} cy={y} rx={r! * 0.8} ry={r! * 0.62} fill="#120804" />
            <ellipse cx={x} cy={y} rx={r! * 0.86} ry={r! * 0.68} fill="none" stroke={T.ember} strokeWidth={4} opacity={0.5} />
          </g>
        ))
      : null}
  </svg>
);

export const CommonArt: React.FC<{ kind: Kind; f: number; warm?: number; phase?: number }> = ({ kind, f, warm = 0, phase = 0 }) => {
  const tone = TONE[kind];
  const id = `ca-${kind}`;
  const fly = Math.sin(f * 0.06 + phase) * 8;
  return (
    <svg width={ART_W} height={ART_H} viewBox={`0 0 ${ART_W} ${ART_H}`}>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tone.sky[0]} />
          <stop offset="1" stopColor={tone.sky[1]} />
        </linearGradient>
      </defs>
      <rect width={ART_W} height={ART_H} fill={`url(#${id}-sky)`} />
      <circle cx={580} cy={120} r={70 + 30 * warm} fill="#FFF4C8" opacity={0.35 + 0.4 * warm} />
      <circle cx={580} cy={120} r={52} fill="#FFF7DA" />
      <path d="M 0 330 Q 160 250 330 310 T 732 280 L 732 464 L 0 464 Z" fill={tone.hill[2]} />
      <path d="M 0 380 Q 220 320 420 370 T 732 350 L 732 464 L 0 464 Z" fill={tone.hill[1]} />
      <path d="M 0 430 Q 260 390 500 420 T 732 410 L 732 464 L 0 464 Z" fill={tone.hill[0]} />
      <path d={`M 60 ${300 + fly} C 160 ${250 + fly} 220 ${290 + fly} 300 ${220 + fly}`} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeDasharray="16 14" opacity={0.85} />
      <g transform={`translate(380 ${190 + fly}) rotate(-14)`}>
        <path d="M -96 0 L 96 -54 L 30 64 Z" fill="#FFFFFF" />
        <path d="M -96 0 L 96 -54 L 4 18 Z" fill="#E3E9EF" />
        <path d="M 4 18 L 30 64 L 22 26 Z" fill="#C5CFD8" />
      </g>
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${130 + i * 330 + ((f * 0.4 + i * 90) % 60)} ${90 + i * 40})`} opacity={0.9}>
          <ellipse rx={56} ry={20} fill="#FFFFFF" />
          <ellipse cx={-24} cy={-14} rx={30} ry={20} fill="#FFFFFF" />
          <ellipse cx={18} cy={-18} rx={34} ry={24} fill="#FFFFFF" />
        </g>
      ))}
    </svg>
  );
};

export const ReplyArt: React.FC<{ f: number; rise?: number }> = ({ f, rise = 1 }) => (
  <svg width={ART_W} height={ART_H} viewBox={`0 0 ${ART_W} ${ART_H}`}>
    <FoilDefs id="rp" />
    <defs>
      <linearGradient id="rp-sky" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#3E2A8C" />
        <stop offset="0.5" stopColor="#2A7FB8" />
        <stop offset="1" stopColor="#38C08E" />
      </linearGradient>
      <radialGradient id="rp-halo" cx="0.5" cy="0.55" r="0.5">
        <stop offset="0" stopColor="#FFFBE0" stopOpacity={0.95} />
        <stop offset="1" stopColor="#FFFBE0" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width={ART_W} height={ART_H} fill="url(#rp-sky)" />
    <Rays f={f} cx={366} cy={260} color="#FFFFFF" n={24} o={0.14} />
    <circle cx={366} cy={250} r={250} fill="url(#rp-halo)" />
    {SPARKS.map((s, i) => (
      <path key={i} d={starPath(s.x, s.y, s.r * 1.1)} fill="#FFFFFF" opacity={0.4 + 0.6 * Math.abs(Math.sin(f * 0.09 + s.ph))} />
    ))}
    <g transform={`translate(366 ${300 - 70 * rise})`}>
      <rect x={-130} y={-150} width={260} height={230} rx={10} fill="#FFFFFF" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={-96} y={-110 + i * 34} width={i === 2 ? 110 : 192} height={14} rx={7} fill="#C9D3E0" />
      ))}
    </g>
    <g transform="translate(366 350)">
      <path d="M -190 -60 L 0 50 L 190 -60 L 190 110 L -190 110 Z" fill="#FFF6E2" stroke="url(#rp-gold)" strokeWidth={8} strokeLinejoin="round" />
      <path d="M -190 110 L -20 10 M 190 110 L 20 10" stroke="url(#rp-gold)" strokeWidth={6} />
    </g>
    <g transform={`translate(520 ${170 - 40 * rise}) scale(${0.6 + 0.4 * rise})`}>
      <circle r={66} fill={T.greenDeep} />
      <circle r={58} fill={T.green} />
      <path d="M -26 2 L -6 22 L 30 -18" fill="none" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);

const PLAIN_HUES = [
  ["#1F4E79", "#89C2E8", "#123456"],
  ["#5A2A82", "#E79AD2", "#2E1446"],
  ["#2F6B3A", "#B7E3A0", "#1B3D22"],
  ["#8A3B1C", "#F3B57A", "#4A1E0C"],
  ["#1E5F63", "#9EE0D8", "#0F3437"],
  ["#6B5B1E", "#F1DC86", "#3A3110"],
];

export const FillerCard: React.FC<{ seed: number; f: number }> = ({ seed, f }) => {
  const [a, b, c] = PLAIN_HUES[seed % PLAIN_HUES.length]!;
  const id = `fl${seed}`;
  const rarity: Rarity = seed % 3 === 0 ? "rare" : "common";
  return (
    <div style={abs(0, 0, CARD.w, CARD.h, { borderRadius: 38, background: FOIL[rarity], overflow: "hidden" })}>
      <div style={abs(22, 22, CARD.w - 44, CARD.h - 44, { borderRadius: 24, background: `linear-gradient(160deg, ${a}, ${c})` })} />
      <div style={abs(44, 42, CARD.w - 88, 108, { borderRadius: 18, background: `linear-gradient(180deg, ${T.cream}, ${T.creamDeep})` })} />
      <div style={abs(74, 82, 300 + (seed % 3) * 60, 30, { borderRadius: 15, background: "rgba(23,19,29,0.28)" })} />
      <div style={abs(CARD.w - 150, 38, 116, 116, { display: "flex", alignItems: "center", justifyContent: "center" })}>
        <Gem rarity={rarity} size={80} />
      </div>
      <div style={abs(44, 250, CARD.w - 88, 464, { borderRadius: 14, overflow: "hidden", boxShadow: "0 0 0 6px rgba(0,0,0,0.35)" })}>
        <svg width={ART_W} height={ART_H} viewBox={`0 0 ${ART_W} ${ART_H}`}>
          <defs>
            <linearGradient id={`${id}-s`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={a} />
              <stop offset="1" stopColor={b} />
            </linearGradient>
          </defs>
          <rect width={ART_W} height={ART_H} fill={`url(#${id}-s)`} />
          <circle cx={200 + (seed * 97) % 340} cy={140} r={70} fill="#FFF6D8" opacity={0.85} />
          <path d={`M 0 ${360 - (seed % 4) * 20} L 180 ${220 + (seed % 3) * 30} L 330 340 L 480 ${200 + (seed % 2) * 50} L 732 330 L 732 464 L 0 464 Z`} fill={c} opacity={0.9} />
          <path d="M 0 420 Q 300 380 732 420 L 732 464 L 0 464 Z" fill={c} />
        </svg>
      </div>
      <div style={abs(44, 728, CARD.w - 88, 76, { borderRadius: 14, background: `linear-gradient(180deg, ${T.cream}, ${T.creamDeep})` })} />
      <div style={abs(70, 756, 260, 22, { borderRadius: 11, background: "rgba(23,19,29,0.25)" })} />
      <div style={abs(44, 816, CARD.w - 88, 236, { borderRadius: 14, background: "linear-gradient(180deg, #FBF5E8, #EFE4CC)" })} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={abs(74, 856 + i * 50, i === 2 ? 300 : 560, 20, { borderRadius: 10, background: "rgba(23,19,29,0.16)" })} />
      ))}
      <Holo f={f + seed * 40} amount={rarity === "rare" ? 0.6 : 0.25} />
    </div>
  );
};

const burnPoints = (p: number, seed: number) => {
  const W = CARD.w;
  const H = CARD.h;
  const per = 2 * (W + H);
  const N = 132;
  const pts: [number, number][] = [];
  for (let i = 0; i < N; i++) {
    const d = (i / N) * per;
    let x: number;
    let y: number;
    let nx: number;
    let ny: number;
    if (d < W) {
      x = d;
      y = 0;
      nx = 0;
      ny = 1;
    } else if (d < W + H) {
      x = W;
      y = d - W;
      nx = -1;
      ny = 0;
    } else if (d < 2 * W + H) {
      x = W - (d - W - H);
      y = H;
      nx = 0;
      ny = -1;
    } else {
      x = 0;
      y = H - (d - 2 * W - H);
      nx = 1;
      ny = 0;
    }
    const t = i / N;
    const n = 0.5 + 0.28 * Math.sin(t * Math.PI * 2 * 7 + seed) + 0.16 * Math.sin(t * Math.PI * 2 * 17 + seed * 2) + 0.18 * (random(`bp${seed}-${i}`) - 0.5);
    const dc = Math.min(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y));
    const corner = Math.max(0, 1 - dc / 300);
    const depth = p * (22 + 80 * n) + p * p * 190 * corner;
    pts.push([x + nx * depth + (nx === 0 ? 0 : 0), y + ny * depth]);
  }
  return pts;
};

const EMBERS = Array.from({ length: 34 }, (_, i) => ({ t: random(`et${i}`), life: 26 + random(`el${i}`) * 30, ph: random(`ep${i}`) * 60, dx: (random(`ed${i}`) - 0.5) * 80, r: 4 + random(`er${i}`) * 7 }));

const perimeter = (t: number): [number, number] => {
  const W = CARD.w;
  const H = CARD.h;
  const d = t * 2 * (W + H);
  if (d < W) return [d, 0];
  if (d < W + H) return [W, d - W];
  if (d < 2 * W + H) return [W - (d - W - H), H];
  return [0, H - (d - 2 * W - H)];
};

export const Embers: React.FC<{ f: number; amount: number; inset?: number }> = ({ f, amount, inset = 60 }) => {
  if (amount <= 0) return null;
  return (
    <svg width={CARD.w} height={CARD.h} viewBox={`0 0 ${CARD.w} ${CARD.h}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      {EMBERS.map((e, i) => {
        const u = ((f + e.ph) % e.life) / e.life;
        const [px, py] = perimeter(e.t);
        const cx = px + (CARD.w / 2 - px) * (inset / CARD.w) + e.dx * u;
        const cy = py + (CARD.h / 2 - py) * (inset / CARD.h) - u * 220;
        return <circle key={i} cx={cx} cy={cy} r={e.r * (1 - u * 0.6)} fill={u < 0.5 ? "#FFD27A" : T.ember} opacity={amount * Math.sin(u * Math.PI)} />;
      })}
    </svg>
  );
};

const SMOKE = Array.from({ length: 10 }, (_, i) => ({ x: random(`sx${i}`) * CARD.w, ph: random(`sp${i}`) * 90, life: 70 + random(`sl${i}`) * 40, r: 90 + random(`sr${i}`) * 80 }));

export const Smoke: React.FC<{ f: number; amount: number }> = ({ f, amount }) => {
  if (amount <= 0) return null;
  return (
    <>
      {SMOKE.map((s, i) => {
        const u = ((f + s.ph) % s.life) / s.life;
        const r = s.r * (0.6 + u);
        return <div key={i} style={abs(s.x - r + Math.sin(u * 4 + i) * 40, CARD.h * 0.3 - u * 700 - r, r * 2, r * 2, { borderRadius: "50%", background: "radial-gradient(circle, rgba(150,150,160,0.42) 0%, rgba(150,150,160,0) 70%)", opacity: amount * Math.sin(u * Math.PI), pointerEvents: "none" })} />;
      })}
    </>
  );
};

const SMOULDER = Array.from({ length: 12 }, (_, i) => ({ a: (i / 12) * 90, j: random(`sj${i}`) }));

export const Smoulder: React.FC<{ f: number; amount: number }> = ({ f, amount }) => {
  const r = 120 + 110 * amount;
  const flick = 0.75 + 0.25 * Math.sin(f * 0.7) * Math.sin(f * 0.31);
  const arc = SMOULDER.map((s, i) => {
    const a = ((180 + s.a) * Math.PI) / 180;
    const rr = r * (0.82 + 0.25 * Math.sin(i * 1.7 + s.j * 6));
    return `${(CARD.w + Math.cos(a) * rr).toFixed(1)} ${(CARD.h + Math.sin(a) * rr).toFixed(1)}`;
  });
  return (
    <svg width={CARD.w} height={CARD.h} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <radialGradient id="sm-char" cx={CARD.w} cy={CARD.h} r={r * 1.5} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#0A0503" stopOpacity={1} />
          <stop offset="0.55" stopColor="#1B0F08" stopOpacity={0.95} />
          <stop offset="0.75" stopColor="#5A2A10" stopOpacity={0.6} />
          <stop offset="1" stopColor="#5A2A10" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={CARD.w} height={CARD.h} fill="url(#sm-char)" />
      <path d={`M ${arc.join(" L ")}`} fill="none" stroke="#FFB04A" strokeWidth={30} strokeLinejoin="round" strokeLinecap="round" opacity={0.35 * flick} />
      <path d={`M ${arc.join(" L ")}`} fill="none" stroke={T.ember} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" opacity={flick} />
      <path d={`M ${arc.join(" L ")}`} fill="none" stroke="#FFF0B0" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" opacity={0.9 * flick} />
    </svg>
  );
};

const SCRATCHES = Array.from({ length: 16 }, (_, i) => ({ x: 60 + random(`cx${i}`) * 700, y: 60 + random(`cy${i}`) * 1030, l: 60 + random(`cl${i}`) * 180, a: -40 + random(`ca${i}`) * 80, at: i / 16 }));

export const TradingCard: React.FC<{
  f: number;
  face?: ReactNode;
  flip?: number;
  lift?: number;
  shadow?: number;
  burn?: number;
  hot?: number;
  grey?: number;
  wear?: number;
  smoulder?: number;
  seed?: number;
}> = ({ f, face, flip = 1, lift = 0, shadow = 1, burn = 0, hot = 0, grey = 0, wear = 0, smoulder = 0, seed = 3 }) => {
  const sx = Math.abs(Math.cos(Math.PI * flip));
  const showFace = flip >= 0.5;
  const pts = burn > 0 ? burnPoints(burn, seed) : null;
  const poly = pts ? `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(", ")})` : undefined;
  const path = pts ? `M ${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ")} Z` : "";
  return (
    <div style={{ position: "relative", width: CARD.w, height: CARD.h, transform: `scale(${1 + lift * 0.07})` }}>
      {shadow > 0 ? (
        <div style={abs(18 + lift * 50, 26 + lift * 80, CARD.w * sx, CARD.h, { marginLeft: (CARD.w * (1 - sx)) / 2, borderRadius: 40, background: `rgba(0,0,0,${0.6 * shadow})`, filter: `blur(${22 + lift * 30}px)`, clipPath: poly })} />
      ) : null}
      <div style={abs(0, 0, CARD.w, CARD.h, { transform: `scaleX(${Math.max(0.002, sx)})`, clipPath: poly })}>
        <div style={abs(0, 0, CARD.w, CARD.h, { filter: grey > 0 ? `grayscale(${grey}) brightness(${1 - 0.38 * grey}) contrast(${1 - 0.1 * grey})` : undefined })}>
          {showFace ? face : <CardBack f={f} />}
        </div>
        {wear > 0 ? (
          <svg width={CARD.w} height={CARD.h} style={{ position: "absolute", left: 0, top: 0 }}>
            {SCRATCHES.map((s, i) =>
              wear > s.at ? <line key={i} x1={s.x} y1={s.y} x2={s.x + Math.cos((s.a * Math.PI) / 180) * s.l} y2={s.y + Math.sin((s.a * Math.PI) / 180) * s.l} stroke="#FFFFFF" strokeWidth={3} opacity={0.4} strokeLinecap="round" /> : null,
            )}
            <rect x={0} y={0} width={CARD.w} height={CARD.h} rx={38} fill="none" stroke="rgba(40,20,10,0.6)" strokeWidth={40 * wear} />
          </svg>
        ) : null}
        {smoulder > 0 ? <Smoulder f={f} amount={smoulder} /> : null}
        {burn > 0 ? (
          <>
            <div style={abs(0, 0, CARD.w, CARD.h, { background: `radial-gradient(ellipse 60% 55% at 50% 50%, rgba(20,10,4,0) 45%, rgba(20,10,4,${0.75 * burn}) 100%)` })} />
            <svg width={CARD.w} height={CARD.h} style={{ position: "absolute", left: 0, top: 0 }}>
              <path d={path} fill="none" stroke={T.char} strokeWidth={70 * Math.min(1, burn * 3)} strokeLinejoin="round" opacity={0.92} />
              <path d={path} fill="none" stroke="#5A2A10" strokeWidth={36 * Math.min(1, burn * 3)} strokeLinejoin="round" opacity={0.8} />
              <path d={path} fill="none" stroke="#FFB04A" strokeWidth={34} strokeLinejoin="round" opacity={0.35 * hot} />
              <path d={path} fill="none" stroke={T.ember} strokeWidth={12} strokeLinejoin="round" opacity={hot} />
              <path d={path} fill="none" stroke="#FFF0B0" strokeWidth={4} strokeLinejoin="round" opacity={hot * 0.9} />
            </svg>
          </>
        ) : null}
      </div>
    </div>
  );
};

export const SpamStamp: React.FC<{ p: number; w?: number; rot?: number }> = ({ p, w = 700, rot = -14 }) => {
  if (p <= 0) return null;
  const s = 1 + 0.9 * Math.max(0, 1 - p);
  return (
    <div style={{ position: "relative", width: w, height: w * 0.36, transform: `rotate(${rot}deg) scale(${s})`, opacity: Math.min(1, p * 2.5) }}>
      <div style={abs(14, 20, w, w * 0.36, { borderRadius: 26, background: "rgba(0,0,0,0.45)", filter: "blur(14px)" })} />
      <div style={abs(0, 0, w, w * 0.36, { borderRadius: 26, background: T.red, boxShadow: `inset 0 0 0 12px ${T.redDeep}, inset 0 0 0 20px ${T.red}, inset 0 0 0 26px #FFFFFF` })} />
      <div style={abs(0, 0, w, w * 0.36, { display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 800, fontSize: w * 0.24, letterSpacing: "0.04em", color: "#FFFFFF", lineHeight: 1 })}>SPAM</div>
    </div>
  );
};

export const MailToken: React.FC<{ w?: number; spam?: number; rot?: number }> = ({ w = 170, spam = 0, rot = 0 }) => {
  const h = w * 0.66;
  const red = Math.min(1, spam);
  return (
    <svg width={w + 20} height={h + 20} viewBox={`${-w / 2 - 10} ${-h / 2 - 10} ${w + 20} ${h + 20}`} style={{ overflow: "visible", transform: `rotate(${rot}deg) scale(${1 + 0.25 * Math.sin(Math.min(1, spam) * Math.PI)})` }}>
      <Envelope x={0} y={0} w={w} paper={red > 0.5 ? "#F3D3CF" : "#FBF4E4"} line={red > 0.5 ? T.redDeep : "#9A8460"} />
      {red > 0 ? (
        <g opacity={red} transform={`scale(${0.6 + 0.4 * red})`}>
          <circle r={w * 0.2} fill={T.red} stroke="#FFFFFF" strokeWidth={w * 0.03} />
          <path d={`M ${-w * 0.08} ${-w * 0.08} L ${w * 0.08} ${w * 0.08} M ${w * 0.08} ${-w * 0.08} L ${-w * 0.08} ${w * 0.08}`} stroke="#FFFFFF" strokeWidth={w * 0.045} strokeLinecap="round" />
        </g>
      ) : null}
    </svg>
  );
};

export const SpareStack: React.FC<{ p: number; n?: number }> = ({ p, n = 3 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const k = n - i;
      const off = p * k * 34;
      return <div key={i} style={abs(off, off * 0.4, CARD.w, CARD.h, { borderRadius: 38, background: FOIL.common, boxShadow: "inset 0 0 0 22px #5D6873, 8px 12px 20px rgba(0,0,0,0.45)", opacity: Math.min(1, p * 3) })} />;
    })}
  </>
);

export const DeckPile: React.FC<{ f: number; n?: number }> = ({ f, n = 9 }) => (
  <div style={{ position: "relative", width: CARD.w + n * 4 + 40, height: CARD.h + n * 4 + 40 }}>
    <div style={abs(30, 40, CARD.w + n * 4, CARD.h + n * 4, { borderRadius: 40, background: "rgba(0,0,0,0.6)", filter: "blur(26px)" })} />
    {Array.from({ length: n }, (_, i) => (
      <div key={i} style={abs((n - i) * 4, (n - i) * 4, CARD.w, CARD.h, { borderRadius: 38, background: i % 2 ? "#C9A24C" : "#8C6218", boxShadow: "inset 0 0 0 3px rgba(0,0,0,0.25)" })} />
    ))}
    <div style={abs(0, 0, CARD.w, CARD.h)}>
      <CardBack f={f} />
    </div>
  </div>
);

export const DeckBox: React.FC<{ w?: number; h?: number; f: number; children?: ReactNode; open?: number }> = ({ w = 900, h = 1250, f, children, open = 0 }) => {
  const depth = 90;
  return (
    <div style={{ position: "relative", width: w + depth, height: h + depth }}>
      <div style={abs(40, depth + 50, w, h, { borderRadius: 30, background: "rgba(0,0,0,0.65)", filter: "blur(30px)" })} />
      <div style={abs(w - 4, depth * 0.55, depth * 0.62, h, { background: "linear-gradient(90deg, #0B102A, #060918)", transform: "skewY(-40deg)", transformOrigin: "0 0", borderRadius: "0 10px 10px 0" })} />
      <div style={abs(0, depth * 0.55 - depth * 0.55 * (1 + open * 3), w, depth * 0.6, { background: `linear-gradient(180deg, #2C3A7A, #1A2252)`, borderRadius: "16px 16px 0 0", transform: `skewX(-40deg) translateX(${depth * 0.3}px)`, transformOrigin: "0 100%", boxShadow: "inset 0 3px 0 rgba(255,236,180,0.4)" })} />
      <div style={abs(0, depth * 0.55, w, h, { borderRadius: 26, background: `radial-gradient(ellipse at 30% 20%, #2D3A82 0%, ${T.back} 50%, ${T.backDeep} 100%)`, overflow: "hidden", boxShadow: "inset 0 0 0 4px rgba(0,0,0,0.4)" })}>
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0 }}>
          <FoilDefs id="db" />
          <defs>
            <pattern id="db-dia" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M 40 10 L 70 40 L 40 70 L 10 40 Z" fill="none" stroke="#C9A24C" strokeWidth={2} opacity={0.18} />
            </pattern>
          </defs>
          <rect x={0} y={0} width={w} height={h} fill="url(#db-dia)" />
          <rect x={34} y={34} width={w - 68} height={h - 68} rx={18} fill="none" stroke="url(#db-gold)" strokeWidth={8} />
          <rect x={58} y={58} width={w - 116} height={h - 116} rx={12} fill="none" stroke="url(#db-gold)" strokeWidth={3} />
          {[
            [92, 92],
            [w - 92, 92],
            [92, h - 92],
            [w - 92, h - 92],
          ].map(([x, y], i) => (
            <path key={i} d={starPath(x!, y!, 26)} fill="url(#db-gold)" />
          ))}
          {children ? null : (
            <g transform={`translate(${w / 2} ${h * 0.46})`}>
              <circle r={230} fill="none" stroke="url(#db-gold)" strokeWidth={6} />
              {Array.from({ length: 16 }, (_, i) => (
                <path key={i} d="M -12 -140 L 0 -220 L 12 -140 Z" fill="url(#db-gold)" transform={`rotate(${i * 22.5})`} />
              ))}
              <path d={starPath(0, 0, 120)} fill="url(#db-gold)" />
              <path d={starPath(0, 0, 58)} fill={T.back} />
            </g>
          )}
        </svg>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(115deg, rgba(255,255,255,0) 35%, rgba(255,240,200,0.14) 45%, rgba(255,255,255,0) 55%)", backgroundSize: "300% 300%", backgroundPosition: `${((f * 0.5) % 300) - 50}% 0%` }} />
        {children}
      </div>
    </div>
  );
};

export const POCKET = { w: 880, h: 1215, gap: 34, pad: 60 };

export const Binder: React.FC<{ pockets: (ReactNode | null)[]; f: number }> = ({ pockets, f }) => {
  const pageW = POCKET.pad * 2 + POCKET.w * 2 + POCKET.gap;
  const pageH = POCKET.pad * 2 + POCKET.h * 2 + POCKET.gap;
  const spine = 220;
  const totalW = pageW * 2 + spine;
  return (
    <div style={{ position: "relative", width: totalW + 120, height: pageH + 120 }}>
      <div style={abs(50, 70, totalW + 60, pageH + 40, { borderRadius: 50, background: "rgba(0,0,0,0.7)", filter: "blur(30px)" })} />
      <div style={abs(-40, -40, totalW + 80, pageH + 80, { borderRadius: 50, backgroundImage: `url(${leatherURL()})`, backgroundSize: "500px 500px", boxShadow: "inset 0 0 0 6px rgba(0,0,0,0.5), inset 0 0 40px rgba(0,0,0,0.6)" })} />
      {[0, 1].map((page) => (
        <div key={page} style={abs(page * (pageW + spine), 0, pageW, pageH, { background: "linear-gradient(180deg, #23262E, #181A20)", borderRadius: 16, boxShadow: "inset 0 0 0 3px rgba(255,255,255,0.05)" })}>
          {[0, 1, 2, 3].map((k) => {
            const idx = page * 4 + k;
            const px = POCKET.pad + (k % 2) * (POCKET.w + POCKET.gap);
            const py = POCKET.pad + Math.floor(k / 2) * (POCKET.h + POCKET.gap);
            return (
              <div key={k} style={abs(px, py, POCKET.w, POCKET.h)}>
                <div style={abs(0, 0, POCKET.w, POCKET.h, { borderRadius: 12, background: "rgba(0,0,0,0.35)", boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.08)" })} />
                <div style={abs((POCKET.w - CARD.w) / 2, POCKET.h - CARD.h - 22, CARD.w, CARD.h)}>{pockets[idx]}</div>
                <div style={abs(0, 0, POCKET.w, POCKET.h, { borderRadius: 12, background: `linear-gradient(${125 + Math.sin(f * 0.01 + idx) * 4}deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.16) 38%, rgba(255,255,255,0.05) 44%, rgba(255,255,255,0) 52%, rgba(255,255,255,0.08) 70%, rgba(255,255,255,0) 76%)`, boxShadow: "inset 0 0 0 3px rgba(255,255,255,0.22)", pointerEvents: "none" })} />
                <div style={abs(30, 18, POCKET.w - 60, 6, { borderRadius: 3, background: "rgba(255,255,255,0.3)" })} />
              </div>
            );
          })}
        </div>
      ))}
      <div style={abs(pageW, -20, spine, pageH + 40, { background: "linear-gradient(90deg, #120A08, #2E1A14 45%, #120A08)" })} />
      {[0.18, 0.5, 0.82].map((t) => (
        <div key={t} style={abs(pageW + spine / 2 - 70, pageH * t - 50, 140, 100, { borderRadius: 50, border: "16px solid #C9CED6", borderLeftColor: "#8B929C", borderBottomColor: "#9AA1AB", boxShadow: "4px 8px 12px rgba(0,0,0,0.5)" })} />
      ))}
    </div>
  );
};

export const SafeTab: React.FC<{ p: number; text?: string }> = ({ p, text = "Kept safe" }) => {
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

export const DeckList: React.FC<{ rows: number[]; warm: number; safe: number; w?: number }> = ({ rows, warm, safe, w = 940 }) => {
  const kinds: Kind[] = ["try", "get", "email"];
  const H = 1060;
  const pill = (text: string, on: number, color: string) => (
    <div style={{ background: on > 0.5 ? color : "#B7AC94", color: "#FFFFFF", fontFamily: FONT.display, fontWeight: 720, fontSize: 42, padding: "8px 24px 11px", borderRadius: 40, transform: `scale(${0.82 + 0.18 * Math.min(1, on * 1.4)})`, whiteSpace: "nowrap" }}>{text}</div>
  );
  return (
    <div style={{ position: "relative", width: w, height: H }}>
      <div style={abs(24, 34, w, H, { background: "rgba(0,0,0,0.6)", filter: "blur(22px)", borderRadius: 22 })} />
      <div style={abs(0, 0, w, H, { background: "linear-gradient(180deg, #FFFBF2, #F1E7D2)", borderRadius: 22, boxShadow: `inset 0 0 0 8px ${T.gold}, inset 0 0 0 14px #FFFBF2, inset 0 0 0 16px rgba(140,98,24,0.4)` })} />
      <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ position: "absolute", left: 64, top: 62, width: 380 }} />
      <div style={abs(64, 156, w - 128, 70, { fontFamily: FONT.display, fontWeight: 720, fontSize: 64, letterSpacing: "-0.045em", color: T.ink, lineHeight: 1 })}>Your deck, built</div>
      <div style={abs(64, 244, w - 128, 3, { background: "rgba(140,98,24,0.45)" })} />
      {kinds.map((k, i) => {
        const p = rows[i] ?? 0;
        return (
          <div key={k} style={abs(64, 274 + i * 118, w - 128, 100, { display: "flex", alignItems: "center", gap: 22, opacity: Math.min(1, p * 2), transform: `translateX(${(1 - Math.min(1, p)) * 30}px)` })}>
            <div style={{ width: 52, height: 72, borderRadius: 8, background: FOIL.common, boxShadow: `inset 0 0 0 6px ${TONE[k].panel}`, flexShrink: 0 }} />
            <div style={{ flex: 1, fontFamily: FONT.display, fontWeight: 660, fontSize: 52, letterSpacing: "-0.04em", color: T.ink, whiteSpace: "nowrap" }}>{DOMAIN[k]}</div>
            {pill("Healthy", p, T.green)}
          </div>
        );
      })}
      <div style={abs(64, 640, w - 128, 3, { background: "rgba(140,98,24,0.3)" })} />
      <div style={abs(64, 666, w - 128, 100, { display: "flex", alignItems: "center", justifyContent: "space-between" })}>
        <div style={{ fontFamily: FONT.display, fontWeight: 660, fontSize: 52, letterSpacing: "-0.04em", color: T.ink }}>Warm-up</div>
        <div style={{ position: "relative", width: 150, height: 80, borderRadius: 40, background: warm > 0.5 ? T.green : "#B7AC94" }}>
          <div style={{ position: "absolute", top: 8, left: 8 + 70 * warm, width: 64, height: 64, borderRadius: 32, background: "#FFFFFF", boxShadow: "0 3px 6px rgba(0,0,0,0.3)" }} />
        </div>
      </div>
      <div style={abs(64, 782, w - 128, 100, { display: "flex", alignItems: "center", justifyContent: "space-between" })}>
        <div style={{ fontFamily: FONT.display, fontWeight: 660, fontSize: 52, letterSpacing: "-0.04em", color: T.ink }}>Daily limit</div>
        {pill("Set", warm, T.green)}
      </div>
      <div style={abs(64, 898, w - 128, 100, { display: "flex", alignItems: "center", justifyContent: "space-between" })}>
        <div style={{ fontFamily: FONT.display, fontWeight: 660, fontSize: 52, letterSpacing: "-0.04em", color: T.ink }}>willowrig.co</div>
        {pill("In the binder", safe, "#7A2CB0")}
      </div>
    </div>
  );
};

export const Dice: React.FC<{ size?: number; pips?: number; color?: string; rot?: number }> = ({ size = 260, pips = 5, color = "#C8262E", rot = 0 }) => {
  const spots: Record<number, [number, number][]> = {
    1: [[0, 0]],
    2: [[-1, -1], [1, 1]],
    3: [[-1, -1], [0, 0], [1, 1]],
    4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
    6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
  };
  return (
    <div style={{ position: "relative", width: size, height: size, transform: `rotate(${rot}deg)` }}>
      <div style={abs(size * 0.1, size * 0.14, size, size, { borderRadius: size * 0.2, background: "rgba(0,0,0,0.55)", filter: `blur(${size * 0.08}px)` })} />
      <div style={abs(size * 0.06, size * 0.08, size, size, { borderRadius: size * 0.2, background: "#6E0F14" })} />
      <div style={abs(0, 0, size, size, { borderRadius: size * 0.2, background: `radial-gradient(circle at 30% 25%, #F2626A 0%, ${color} 45%, #8E1218 100%)`, boxShadow: "inset 0 0 0 3px rgba(255,255,255,0.18)" })} />
      <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ position: "absolute", left: 0, top: 0 }}>
        {(spots[pips] ?? []).map(([x, y], i) => (
          <circle key={i} cx={x * 25} cy={y * 25} r={8.5} fill="#FFF8EC" />
        ))}
      </svg>
    </div>
  );
};

export const Token: React.FC<{ d?: number; color?: string }> = ({ d = 200, color = T.gold }) => (
  <div style={{ position: "relative", width: d, height: d }}>
    <div style={abs(d * 0.08, d * 0.12, d, d, { borderRadius: "50%", background: "rgba(0,0,0,0.55)", filter: `blur(${d * 0.07}px)` })} />
    <div style={abs(0, d * 0.06, d, d, { borderRadius: "50%", background: "#6A4A12" })} />
    <div style={abs(0, 0, d, d, { borderRadius: "50%", background: `radial-gradient(circle at 32% 28%, #FFF0B8 0%, ${color} 45%, #8C6218 100%)` })} />
    <svg width={d} height={d} viewBox="-50 -50 100 100" style={{ position: "absolute", left: 0, top: 0 }}>
      <circle r={38} fill="none" stroke="#7A5414" strokeWidth={3} strokeDasharray="6 5" />
      <path d={starPath(0, 0, 24)} fill="#9A6E1E" />
    </svg>
  </div>
);

export const SleeveBox: React.FC<{ w?: number; h?: number; color?: string }> = ({ w = 560, h = 420, color = "#7A1E3A" }) => (
  <div style={{ position: "relative", width: w, height: h }}>
    <div style={abs(24, 34, w, h, { borderRadius: 22, background: "rgba(0,0,0,0.6)", filter: "blur(20px)" })} />
    <div style={abs(0, 0, w, h, { borderRadius: 22, background: `linear-gradient(150deg, ${color}, #2A0814)`, boxShadow: "inset 0 0 0 6px rgba(255,220,160,0.5)" })} />
    <div style={abs(40, 40, w - 80, h - 80, { borderRadius: 14, background: "linear-gradient(115deg, rgba(255,255,255,0.05) 30%, rgba(255,255,255,0.3) 45%, rgba(255,255,255,0.06) 55%)", boxShadow: "inset 0 0 0 3px rgba(255,255,255,0.3)" })} />
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0 }}>
      <path d={starPath(w / 2, h / 2, Math.min(w, h) * 0.22)} fill="rgba(255,226,160,0.8)" />
    </svg>
  </div>
);

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const CardCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1208 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#080C1C", border: `3px solid rgba(230,188,92,0.85)`, borderRadius: 22, padding: "10px 32px 14px 22px", boxShadow: "10px 16px 30px rgba(0,0,0,0.5)" }}>
        <Gem rarity="rare" size={40} />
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
