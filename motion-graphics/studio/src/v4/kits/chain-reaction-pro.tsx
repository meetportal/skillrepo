import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const T = {
  room: "#2B1B0F",
  wall: "#C79D68",
  hole: "#4A2F18",
  oak: "#C88C50",
  birch: "#EBCB94",
  birchDeep: "#B4844A",
  walnut: "#6A3F22",
  paper: "#FBF5E7",
  paperDeep: "#E7DAC0",
  ink: "#22180F",
  inkSoft: "#6B5844",
  red: "#D6372A",
  redDeep: "#86190F",
  green: "#249A54",
  greenDeep: "#146B39",
  amber: "#E39A2A",
  brass: "#D9A63F",
  brassLight: "#FFE7A6",
  brassDeep: "#83590F",
  steel: "#B6BEC4",
  steelDeep: "#5D666E",
  brand: "#2870BC",
  tape: "#EFE2BE",
};

export type Kind = "main" | "try" | "get" | "email";

export const DOMAIN: Record<Kind, string> = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

export const TONE: Record<Kind, { paint: string; deep: string; light: string }> = {
  main: { paint: "#26406F", deep: "#13254A", light: "#8EA6D2" },
  try: { paint: "#1E8A84", deep: "#0F5955", light: "#97DCD4" },
  get: { paint: "#D9842A", deep: "#8E520F", light: "#F6CF92" },
  email: { paint: "#3B6FB1", deep: "#1E4678", light: "#A8C5EA" },
};

export const BACK = -140;
export const FRONT = 760;

export type Cam = { x: number; y: number; zoom: number };
export type CamKey = { at: number; dur?: number; ease?: (t: number) => number; cam: Partial<Cam> };

export const focus = (wx: number, wy: number, zoom: number, screenY = 960): Cam => ({ x: wx, y: wy + (960 - screenY) / zoom, zoom });

export const rig = (f: number, start: Cam, list: CamKey[]): Cam => {
  let cur = start;
  for (const k of list) {
    if (f < k.at) break;
    const target = { ...cur, ...k.cam };
    const d = k.dur ?? 45;
    const p = d <= 0 ? 1 : (k.ease ?? EASE.inOut)(Math.min(1, (f - k.at) / d));
    cur = { x: cur.x + (target.x - cur.x) * p, y: cur.y + (target.y - cur.y) * p, zoom: cur.zoom + (target.zoom - cur.zoom) * p };
  }
  return cur;
};

export const World: React.FC<{ cam: Cam; shake?: { x: number; y: number; r: number }; children?: ReactNode }> = ({ cam, shake = { x: 0, y: 0, r: 0 }, children }) => (
  <AbsoluteFill style={{ background: T.room, overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y}px) rotate(${shake.r}deg)` }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0", transform: `translate(540px, 960px) scale(${cam.zoom}) translate(${-cam.x}px, ${-cam.y}px)` }}>{children}</div>
    </AbsoluteFill>
  </AbsoluteFill>
);

export const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

export const Place: React.FC<{ x: number; y: number; rot?: number; s?: number; o?: number; children: ReactNode }> = ({ x, y, rot = 0, s = 1, o = 1, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transform: `rotate(${rot}deg) scale(${s})`, opacity: o }}>
    <div style={{ position: "absolute", left: 0, top: 0, transform: "translate(-50%, -50%)" }}>{children}</div>
  </div>
);

export type Origin = "br" | "bl" | "bc" | "c" | "tc";
const ORIGIN: Record<Origin, string> = { br: "100% 100%", bl: "0% 100%", bc: "50% 100%", c: "50% 50%", tc: "50% 0%" };

export const At: React.FC<{ x: number; y: number; w: number; h: number; rot?: number; origin?: Origin; o?: number; children: ReactNode }> = ({ x, y, w, h, rot = 0, origin = "bc", o = 1, children }) => (
  <div style={{ ...abs(x - w / 2, y - h, w, h), transformOrigin: ORIGIN[origin], transform: rot ? `rotate(${rot}deg)` : undefined, opacity: o }}>{children}</div>
);

export const Shade: React.FC<{ d?: number; o?: number; children: ReactNode }> = ({ d = 1, o = 0.36, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, filter: `drop-shadow(${16 * d}px ${20 * d}px ${9 * d}px rgba(64,34,12,${o}))` }}>{children}</div>
);

const cache = new Map<string, string>();

const texture = (key: string, w: number, h: number, pixel: (x: number, y: number) => [number, number, number]) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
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

const WOOD: Record<string, [number, number, number]> = { oak: [200, 140, 82], birch: [234, 203, 150], walnut: [110, 66, 36], red: [206, 56, 42], apron: [150, 96, 52] };

export const woodURL = (kind: keyof typeof WOOD | string) =>
  texture(`wood-${kind}`, 512, 256, (x, y) => {
    const base = WOOD[kind] ?? WOOD.birch!;
    const warp = smooth((x / 512) * 6, (y / 256) * 6, 6, 3) * 0.7 + smooth((x / 512) * 16, (y / 256) * 16, 16, 7) * 0.3;
    const ring = Math.sin((y / 256) * Math.PI * 2 * 9 + warp * 7);
    const fine = Math.sin((y / 256) * Math.PI * 2 * 47 + warp * 3);
    const fleck = hash(x, y, 13);
    const t = 0.93 + ring * 0.055 + fine * 0.025 + (smooth((x / 512) * 4, (y / 256) * 4, 4, 9) - 0.5) * 0.12 + (fleck - 0.5) * 0.05;
    return [base[0] * t, base[1] * t, base[2] * t];
  });

const pegURL = () =>
  texture("peg", 240, 240, (x, y) => {
    const mott = smooth((x / 240) * 3, (y / 240) * 3, 3, 21) * 0.6 + smooth((x / 240) * 12, (y / 240) * 12, 12, 22) * 0.4;
    const fleck = hash(x, y, 23);
    let t = 0.9 + (mott - 0.5) * 0.14 + (fleck - 0.5) * 0.08;
    const cx = Math.floor(x / 60) * 60 + 30;
    const cy = Math.floor(y / 60) * 60 + 30;
    const dx = x - cx;
    const dy = y - cy;
    const d = Math.hypot(dx, dy);
    if (d < 8) {
      const inner = 0.28 + 0.25 * Math.max(0, (dx + dy) / 16);
      return [74 * inner * 2.2, 47 * inner * 2.2, 24 * inner * 2.2];
    }
    if (d < 11) t *= dx + dy > 0 ? 1.12 : 0.8;
    return [199 * t, 157 * t, 104 * t];
  });

const paperURL = () =>
  texture("paper", 256, 256, (x, y) => {
    const n = smooth((x / 256) * 8, (y / 256) * 8, 8, 31) * 0.5 + smooth((x / 256) * 32, (y / 256) * 32, 32, 32) * 0.5;
    const fleck = hash(x, y, 33);
    const t = 0.975 + (n - 0.5) * 0.04 + (fleck - 0.5) * 0.03;
    return [251 * t, 245 * t, 231 * t];
  });

export const wood = (kind: string, size = 900) => ({ backgroundImage: `url(${woodURL(kind)})`, backgroundSize: `${size}px ${size / 2}px` });
export const paper = () => ({ backgroundImage: `url(${paperURL()})`, backgroundSize: "256px 256px" });

export const Workshop: React.FC<{ x0: number; x1: number; drawers?: number[] }> = ({ x0, x1, drawers = [] }) => {
  const w = x1 - x0;
  return (
    <>
      <div style={abs(x0, -4600, w, 4600 + BACK, { backgroundImage: `url(${pegURL()})`, backgroundSize: "240px 240px" })} />
      <div style={abs(x0, BACK - 60, w, 60, { ...wood("birch", 1200), boxShadow: "0 10px 14px rgba(60,30,10,0.4), inset 0 4px 0 rgba(255,244,214,0.55), inset 0 -6px 0 rgba(90,50,20,0.35)" })} />
      <div style={abs(x0, BACK, w, FRONT - BACK, { ...wood("oak", 1600) })} />
      <div style={abs(x0, BACK, w, FRONT - BACK, { background: "linear-gradient(180deg, rgba(60,30,10,0.42) 0%, rgba(60,30,10,0.12) 14%, rgba(255,236,200,0.06) 60%, rgba(255,236,200,0.12) 100%)" })} />
      {[120, 330, 560].map((y) => (
        <div key={y} style={abs(x0, y, w, 4, { background: "rgba(70,36,12,0.45)", boxShadow: "0 3px 0 rgba(255,226,180,0.25)" })} />
      ))}
      <div style={abs(x0, FRONT, w, 50, { background: "linear-gradient(180deg, #F4CB8C 0%, #D49A5A 30%, #9A6030 100%)" })} />
      <div style={abs(x0, FRONT + 50, w, 1400, { ...wood("apron", 1400) })} />
      <div style={abs(x0, FRONT + 50, w, 1400, { background: "linear-gradient(180deg, rgba(30,14,4,0.55) 0%, rgba(30,14,4,0.25) 8%, rgba(30,14,4,0.35) 60%, rgba(20,10,3,0.7) 100%)" })} />
      {drawers.map((x) => (
        <Drawer key={x} x={x} />
      ))}
    </>
  );
};

const Drawer: React.FC<{ x: number }> = ({ x }) => (
  <div style={abs(x - 520, FRONT + 110, 1040, 380, { ...wood("oak", 1200), borderRadius: 10, boxShadow: "inset 0 0 0 6px rgba(60,30,10,0.4), inset 8px 8px 0 rgba(255,230,190,0.22), 12px 16px 20px rgba(20,8,2,0.45)" })}>
    <div style={abs(420, 150, 200, 64, { borderRadius: 32, background: `linear-gradient(180deg, ${T.brassLight}, ${T.brass} 45%, ${T.brassDeep})`, boxShadow: "6px 10px 12px rgba(20,8,2,0.5)" })} />
  </div>
);

export const SunWindow: React.FC<{ x: number; y?: number; w?: number; h?: number; o?: number }> = ({ x, y = -1500, w = 1000, h = 1200, o = 1 }) => {
  const pane = (px: number, py: number, pw: number, ph: number) => <div style={abs(px, py, pw, ph, { borderRadius: 26, background: "rgba(255,236,186,0.34)" })} />;
  const gap = 42;
  return (
    <>
      <div style={{ ...abs(x, y, w, h), transform: "skewX(-24deg)", transformOrigin: "0 100%", filter: "blur(22px)", mixBlendMode: "screen", opacity: o }}>
        {pane(0, 0, (w - gap) / 2, (h - gap) / 2)}
        {pane((w + gap) / 2, 0, (w - gap) / 2, (h - gap) / 2)}
        {pane(0, (h + gap) / 2, (w - gap) / 2, (h - gap) / 2)}
        {pane((w + gap) / 2, (h + gap) / 2, (w - gap) / 2, (h - gap) / 2)}
      </div>
      <div style={{ ...abs(x + 520, BACK + 10, w * 1.1, 520), transform: "skewX(-50deg)", transformOrigin: "0 0", filter: "blur(26px)", mixBlendMode: "screen", opacity: o }}>
        <div style={abs(0, 0, w * 1.1, 520, { borderRadius: 30, background: "linear-gradient(180deg, rgba(255,232,180,0.3), rgba(255,232,180,0.12))" })} />
      </div>
    </>
  );
};

export const Daylight: React.FC<{ f: number }> = ({ f }) => (
  <>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 120% 80% at 8% 0%, rgba(255,226,160,0.28) 0%, rgba(255,226,160,0) 55%)", mixBlendMode: "screen" }} />
    <AbsoluteFill style={{ background: `repeating-linear-gradient(118deg, rgba(255,236,190,0) 0px, rgba(255,236,190,0.07) ${120 + 8 * Math.sin(f * 0.02)}px, rgba(255,236,190,0) 260px, rgba(255,236,190,0) 420px)`, mixBlendMode: "screen", maskImage: "linear-gradient(160deg, black 0%, transparent 60%)", WebkitMaskImage: "linear-gradient(160deg, black 0%, transparent 60%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(160deg, rgba(0,0,0,0) 45%, rgba(40,18,4,0.28) 100%)" }} />
  </>
);

const Envelope: React.FC<{ w: number; color?: string; stroke?: number }> = ({ w, color = "#F7EEDC", stroke = 0.08 }) => {
  const h = w * 0.68;
  const s = w * stroke;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
      <rect x={s / 2} y={s / 2} width={w - s} height={h - s} rx={s * 0.8} fill="none" stroke={color} strokeWidth={s} />
      <path d={`M ${s} ${s} L ${w / 2} ${h * 0.58} L ${w - s} ${s}`} fill="none" stroke={color} strokeWidth={s} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
};

export const PaperEnvelope: React.FC<{ w?: number; spam?: number }> = ({ w = 220, spam = 0 }) => {
  const h = w * 0.66;
  return (
    <svg width={w} height={h} viewBox="0 0 220 145" style={{ display: "block", overflow: "visible" }}>
      <rect x={3} y={3} width={214} height={139} rx={10} fill="#FBF3E2" stroke="#B49A72" strokeWidth={4} />
      <path d="M 6 8 L 110 86 L 214 8" fill="none" stroke="#B49A72" strokeWidth={5} strokeLinejoin="round" />
      <path d="M 6 138 L 84 70 M 214 138 L 136 70" stroke="#D6C29E" strokeWidth={4} />
      <circle cx={110} cy={84} r={16} fill={spam > 0.5 ? T.red : T.brand} opacity={0.9} />
    </svg>
  );
};

export const Domino: React.FC<{ w?: number; h?: number; paint?: string; deep?: string; mark?: "envelope" | "none"; label?: string[]; labelSize?: number }> = ({ w = 150, h = 440, paint = TONE.main.paint, deep = TONE.main.deep, mark = "envelope", label, labelSize = 70 }) => (
  <div style={{ position: "relative", width: w, height: h, borderRadius: w * 0.11, background: `linear-gradient(98deg, ${paint} 0%, ${paint} 72%, ${deep} 100%)`, boxShadow: `inset ${w * 0.05}px ${w * 0.05}px 0 rgba(255,255,255,0.2), inset ${-w * 0.06}px ${-w * 0.05}px 0 rgba(0,0,0,0.28)` }}>
    <div style={abs(0, 0, w, h, { borderRadius: w * 0.11, ...wood("birch", 700), mixBlendMode: "multiply", opacity: 0.35 })} />
    {label ? (
      <div style={abs(0, h * 0.1, w, h * 0.8, { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: labelSize, lineHeight: 0.98, letterSpacing: "-0.04em", color: "#FFF6E6", textShadow: "0 3px 0 rgba(0,0,0,0.25)" })}>
        {label.map((l) => (
          <div key={l}>{l}</div>
        ))}
      </div>
    ) : (
      <>
        <div style={abs(w * 0.14, h / 2 - 3, w * 0.72, 6, { borderRadius: 3, background: "rgba(255,246,230,0.55)" })} />
        {mark === "envelope" ? (
          <div style={abs(w * 0.18, h * 0.25 - w * 0.22, w * 0.64, w * 0.44)}>
            <Envelope w={w * 0.64} />
          </div>
        ) : null}
        {[0, 1, 2].map((i) => (
          <div key={i} style={abs(w / 2 - w * 0.07 + (i - 1) * w * 0.24, h * 0.75 - w * 0.07, w * 0.14, w * 0.14, { borderRadius: "50%", background: "#F7EEDC", boxShadow: "inset 2px 3px 0 rgba(0,0,0,0.25)" })} />
        ))}
      </>
    )}
  </div>
);

export const SignCard: React.FC<{ w: number; h: number; kicker?: string; title: string; titleSize?: number; sub?: string; subSize?: number; tone: string; art?: ReactNode; artH?: number }> = ({ w, h, kicker, title, titleSize = 92, sub, subSize = 46, tone, art, artH = 300 }) => {
  const foot = 80;
  const pw = w - 40;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={abs(20, 0, pw, h - foot + 20, { ...paper(), borderRadius: 14, boxShadow: "inset 0 0 0 3px rgba(130,96,50,0.28), inset -10px -10px 24px rgba(120,84,40,0.12)", overflow: "hidden" })}>
        <div style={abs(0, 0, pw, 118, { background: tone, boxShadow: "inset 0 -5px 0 rgba(0,0,0,0.18)" })} />
        {kicker ? <div style={abs(0, 24, pw, 70, { textAlign: "center", fontFamily: FONT.display, fontWeight: 640, fontSize: 56, letterSpacing: "-0.02em", color: "#FFF6E4", lineHeight: "70px" })}>{kicker}</div> : null}
        <div style={abs(0, 150, pw, titleSize * 1.2, { textAlign: "center", fontFamily: FONT.display, fontWeight: 740, fontSize: titleSize, letterSpacing: "-0.045em", color: T.ink, lineHeight: 1.1, whiteSpace: "nowrap" })}>{title}</div>
        {art ? <div style={abs(0, 170 + titleSize * 1.2, pw, artH)}>{art}</div> : null}
        {sub ? <div style={abs(30, 190 + titleSize * 1.2 + artH, pw - 60, subSize * 2.6, { textAlign: "center", fontFamily: FONT.display, fontWeight: 560, fontSize: subSize, color: T.inkSoft, lineHeight: 1.18, letterSpacing: "-0.02em" })}>{sub}</div> : null}
      </div>
      {[0.22, 0.78].map((p) => (
        <div key={p} style={abs(w * p - 46, -26, 92, 64, { borderRadius: 10, background: "linear-gradient(180deg, #4A4F56, #23272C)", boxShadow: "inset 0 4px 0 rgba(255,255,255,0.25), 6px 8px 8px rgba(40,20,8,0.4)" })} />
      ))}
      <div style={abs(0, h - foot, w, foot, { ...wood("walnut", 800), borderRadius: 12, boxShadow: "inset 0 6px 0 rgba(255,220,170,0.3), inset 0 -8px 0 rgba(0,0,0,0.35)" })} />
    </div>
  );
};

export const Plank: React.FC<{ w: number; h?: number; kind?: string; radius?: number }> = ({ w, h = 40, kind = "birch", radius = 8 }) => (
  <div style={{ width: w, height: h, borderRadius: radius, ...wood(kind, 900), boxShadow: `inset 0 ${Math.max(3, h * 0.12)}px 0 rgba(255,244,214,0.5), inset 0 ${-Math.max(4, h * 0.18)}px 0 rgba(80,40,12,0.4)` }} />
);

export const Lever: React.FC<{ x: number; y: number; len: number; angle: number; fulcrum?: number }> = ({ x, y, len, angle, fulcrum = 110 }) => (
  <>
    <svg width={160} height={fulcrum} viewBox={`0 0 160 ${fulcrum}`} style={{ position: "absolute", left: x - 80, top: y }}>
      <path d={`M 80 0 L 156 ${fulcrum} L 4 ${fulcrum} Z`} fill="#A9733E" />
      <path d={`M 80 0 L 4 ${fulcrum} L 40 ${fulcrum} Z`} fill="rgba(255,236,200,0.35)" />
      <path d={`M 80 0 L 156 ${fulcrum} L 120 ${fulcrum} Z`} fill="rgba(60,30,10,0.35)" />
    </svg>
    <div style={{ ...abs(x - len / 2, y - 34, len, 36), transformOrigin: "50% 100%", transform: `rotate(${angle}deg)` }}>
      <Plank w={len} h={36} />
    </div>
  </>
);

export const Marble: React.FC<{ r?: number; tone?: string; mark?: boolean }> = ({ r = 46, tone = "#3A8FD6", mark = true }) => (
  <svg width={r * 2} height={r * 2} viewBox="-50 -50 100 100" style={{ display: "block", overflow: "visible" }}>
    <defs>
      <radialGradient id={`mb${tone.slice(1)}`} cx="0.36" cy="0.32" r="0.75">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="0.18" stopColor={tone} stopOpacity="0.75" />
        <stop offset="0.8" stopColor={tone} />
        <stop offset="1" stopColor="#0B1622" stopOpacity="0.9" />
      </radialGradient>
    </defs>
    <circle r={48} fill={`url(#mb${tone.slice(1)})`} />
    <path d="M -30 10 C -10 30, 20 26, 34 6" stroke="rgba(255,255,255,0.45)" strokeWidth={6} fill="none" strokeLinecap="round" />
    {mark ? (
      <g transform="translate(-17 -12)" opacity={0.85}>
        <rect x={0} y={0} width={34} height={24} rx={4} fill="none" stroke="#FFFFFF" strokeWidth={4} />
        <path d="M 2 2 L 17 14 L 32 2" fill="none" stroke="#FFFFFF" strokeWidth={4} />
      </g>
    ) : null}
    <ellipse cx={-16} cy={-20} rx={11} ry={7} fill="#FFFFFF" opacity={0.9} transform="rotate(-30 -16 -20)" />
  </svg>
);

export const Funnel: React.FC<{ w?: number; h?: number; full?: number }> = ({ w = 380, h = 320, full = 1 }) => (
  <svg width={w} height={h} viewBox="0 0 380 320" style={{ display: "block", overflow: "visible" }}>
    {full > 0
      ? [0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${70 + i * 60} ${-30 + (i % 2) * 18 + (1 - full) * 120}) rotate(${(i - 1.5) * 14})`} opacity={full}>
            <rect width={90} height={60} rx={6} fill="#FBF3E2" stroke="#B49A72" strokeWidth={4} />
            <path d="M 3 4 L 45 36 L 87 4" fill="none" stroke="#B49A72" strokeWidth={4} />
          </g>
        ))
      : null}
    <path d="M 0 20 L 380 20 L 230 220 L 230 300 L 150 300 L 150 220 Z" fill="#C9874A" />
    <path d="M 0 20 L 380 20 L 230 220 L 230 300 L 150 300 L 150 220 Z" fill="none" stroke="rgba(70,36,12,0.5)" strokeWidth={6} strokeLinejoin="round" />
    <path d="M 0 20 L 150 220 L 150 300 L 178 300 L 178 220 L 60 20 Z" fill="rgba(255,236,200,0.32)" />
    <path d="M 380 20 L 230 220 L 230 300 L 206 300 L 206 220 L 330 20 Z" fill="rgba(60,30,10,0.32)" />
    <rect x={-10} y={0} width={400} height={32} rx={10} fill="#8C5A2C" />
    <rect x={-10} y={0} width={400} height={10} rx={5} fill="rgba(255,230,190,0.45)" />
  </svg>
);

export const RedFlag: React.FC<{ text?: string }> = ({ text = "Flagged" }) => (
  <div style={{ position: "relative", width: 420, height: 560 }}>
    <div style={abs(378, 30, 24, 530, { borderRadius: 12, ...wood("walnut", 600), boxShadow: "inset 4px 0 0 rgba(255,220,170,0.35)" })} />
    <div style={abs(0, 40, 380, 200, { background: `linear-gradient(180deg, ${T.red}, #B82A1F)`, clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%, 12% 50%)", boxShadow: "inset 0 -8px 0 rgba(0,0,0,0.2)" })}>
      <div style={abs(40, 50, 330, 100, { textAlign: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: 80, letterSpacing: "-0.04em", color: "#FFF4E4", lineHeight: "100px" })}>{text}</div>
    </div>
    <div style={abs(370, 14, 40, 40, { borderRadius: "50%", background: `radial-gradient(circle at 35% 35%, ${T.brassLight}, ${T.brass} 50%, ${T.brassDeep})` })} />
  </div>
);

export const Chute: React.FC<{ x1: number; y1: number; x2: number; y2: number; w?: number; tone?: string }> = ({ x1, y1, x2, y2, w = 120, tone = T.red }) => {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <div style={{ ...abs(x1, y1 - w / 2, len, w), transformOrigin: `0 ${w / 2}px`, transform: `rotate(${a}deg)` }}>
      <div style={abs(0, w * 0.35, len, w * 0.65, { ...wood("birch", 900), borderRadius: 10, boxShadow: "inset 0 6px 0 rgba(255,244,214,0.5), inset 0 -10px 0 rgba(80,40,12,0.4)" })} />
      <div style={abs(0, w * 0.35, len, 16, { background: tone, borderRadius: 8, opacity: 0.9 })} />
    </div>
  );
};

export const ScaleBody: React.FC<{ w?: number; h?: number; needle: number; red?: number }> = ({ w = 880, h = 480, needle, red = 0 }) => {
  const r = 205;
  const cx = w / 2;
  const cy = h * 0.56;
  const arc = (a0: number, a1: number, rr: number) => {
    const p = (a: number) => [cx + rr * Math.sin((a * Math.PI) / 180), cy - rr * Math.cos((a * Math.PI) / 180)];
    const [ax, ay] = p(a0);
    const [bx, by] = p(a1);
    return `M ${ax} ${ay} A ${rr} ${rr} 0 0 1 ${bx} ${by}`;
  };
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={abs(0, 0, w, h, { borderRadius: 26, background: "linear-gradient(180deg, #3E6F64, #234740)", boxShadow: "inset 0 8px 0 rgba(255,255,255,0.2), inset -12px -12px 0 rgba(0,0,0,0.25)" })} />
      <div style={abs(cx - r - 26, cy - r - 26, (r + 26) * 2, (r + 26) * 2, { borderRadius: "50%", background: `linear-gradient(135deg, ${T.brassLight}, ${T.brass} 40%, ${T.brassDeep})` })} />
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0 }}>
        <circle cx={cx} cy={cy} r={r} fill="#FBF3E0" />
        <path d={arc(-110, -40, r - 44)} stroke={T.green} strokeWidth={44} fill="none" />
        <path d={arc(-40, 30, r - 44)} stroke={T.amber} strokeWidth={44} fill="none" />
        <path d={arc(30, 110, r - 44)} stroke={T.red} strokeWidth={44} fill="none" opacity={0.85 + 0.15 * red} />
        {Array.from({ length: 23 }, (_, i) => {
          const a = -110 + i * 10;
          const rad = (a * Math.PI) / 180;
          const r1 = r - 8;
          const r2 = r - (i % 2 === 0 ? 30 : 20);
          return <line key={i} x1={cx + r1 * Math.sin(rad)} y1={cy - r1 * Math.cos(rad)} x2={cx + r2 * Math.sin(rad)} y2={cy - r2 * Math.cos(rad)} stroke={T.ink} strokeWidth={i % 2 === 0 ? 5 : 3} />;
        })}
        <text x={cx} y={cy + 66} textAnchor="middle" fontFamily={FONT.display} fontWeight={720} fontSize={46} letterSpacing="-1.5" fill={T.ink}>
          Reputation
        </text>
        <text x={cx - 100} y={cy + 128} textAnchor="middle" fontFamily={FONT.display} fontWeight={700} fontSize={40} fill={T.greenDeep}>
          Good
        </text>
        <text x={cx + 100} y={cy + 128} textAnchor="middle" fontFamily={FONT.display} fontWeight={700} fontSize={40} fill={T.redDeep}>
          Poor
        </text>
        <g transform={`rotate(${needle} ${cx} ${cy})`}>
          <path d={`M ${cx - 10} ${cy + 30} L ${cx} ${cy - r + 26} L ${cx + 10} ${cy + 30} Z`} fill={T.ink} />
        </g>
        <circle cx={cx} cy={cy} r={22} fill={T.brass} stroke={T.brassDeep} strokeWidth={5} />
      </svg>
    </div>
  );
};

export const BinBack: React.FC<{ w?: number; h?: number }> = ({ w = 760, h = 540 }) => (
  <div style={{ position: "relative", width: w, height: h }}>
    <div style={abs(14, 0, w - 28, h, { borderRadius: 12, background: "linear-gradient(180deg, #5E140D, #3A0B06)" })} />
  </div>
);

export const BinFront: React.FC<{ w?: number; h?: number; glow?: number; label?: string }> = ({ w = 760, h = 540, glow = 0, label = "SPAM" }) => {
  const top = 60;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={abs(0, top, w, h - top, { borderRadius: 14, ...wood("red", 1000), boxShadow: `inset 10px 10px 0 rgba(255,210,190,0.22), inset -14px -14px 0 rgba(60,8,4,0.4), 0 0 ${120 * glow}px rgba(255,60,30,${0.55 * glow})` })} />
      {[0.36, 0.68].map((p) => (
        <div key={p} style={abs(0, top + (h - top) * p, w, 6, { background: "rgba(70,10,4,0.45)", boxShadow: "0 3px 0 rgba(255,190,170,0.2)" })} />
      ))}
      <div style={abs(0, top + 10, w, h - top - 20, { display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 820, fontSize: w * 0.27, letterSpacing: "0.02em", color: "#FFF1E2", textShadow: `0 6px 0 rgba(80,8,4,0.45), 0 0 ${40 * glow}px rgba(255,230,200,${0.6 * glow})` })}>{label}</div>
      {[
        [0, top],
        [w - 70, top],
        [0, h - 70],
        [w - 70, h - 70],
      ].map(([x, y], i) => (
        <div key={i} style={abs(x!, y!, 70, 70, { borderRadius: 8, background: "linear-gradient(135deg, #D3D9DE, #737C84)", boxShadow: "inset 0 0 0 4px rgba(40,44,50,0.4)" })}>
          <div style={abs(26, 26, 18, 18, { borderRadius: "50%", background: "#4A5056" })} />
        </div>
      ))}
      <div style={abs(-14, top - 30, w + 28, 46, { borderRadius: 12, ...wood("red", 900), boxShadow: "inset 0 6px 0 rgba(255,210,190,0.35), inset 0 -8px 0 rgba(60,8,4,0.45)" })} />
    </div>
  );
};

export const Invoice: React.FC<{ w?: number; h?: number; spam?: number }> = ({ w = 300, h = 390, spam = 0 }) => (
  <div style={{ position: "relative", width: w, height: h, ...paper(), borderRadius: 8, boxShadow: "inset 0 0 0 3px rgba(150,110,60,0.3)", overflow: "hidden" }}>
    <div style={abs(0, 0, w, 96, { background: "#F2C230" })} />
    <div style={abs(0, 14, w, 70, { textAlign: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: 64, letterSpacing: "-0.04em", color: T.ink, lineHeight: "70px" })}>Invoice</div>
    {[0, 1, 2, 3].map((i) => (
      <div key={i} style={abs(36, 132 + i * 50, i === 3 ? w * 0.4 : w - 72 - (i % 2) * 50, 18, { borderRadius: 9, background: "rgba(60,44,28,0.25)" })} />
    ))}
    <div style={abs(w - 150, h - 90, 116, 52, { borderRadius: 10, background: "#F2C230", opacity: 0.9 })} />
    {spam > 0 ? <div style={abs(0, 0, w, h, { background: `rgba(214,55,42,${0.35 * spam})`, mixBlendMode: "multiply" })} /> : null}
  </div>
);

export const Shelf: React.FC<{ w: number }> = ({ w }) => (
  <div style={{ position: "relative", width: w, height: 170 }}>
    <Plank w={w} h={44} />
    {[0.14, 0.86].map((p) => (
      <svg key={p} width={110} height={130} viewBox="0 0 110 130" style={{ position: "absolute", left: w * p - 55, top: 40 }}>
        <path d="M 0 0 L 110 0 L 110 14 L 22 126 L 0 126 Z" fill="#5B5F64" />
        <path d="M 0 0 L 110 0 L 110 8 L 0 8 Z" fill="rgba(255,255,255,0.35)" />
      </svg>
    ))}
  </div>
);

export const Pulley: React.FC<{ r?: number; rot: number }> = ({ r = 60, rot }) => (
  <svg width={r * 2 + 20} height={r * 2 + 20} viewBox={`${-r - 10} ${-r - 10} ${r * 2 + 20} ${r * 2 + 20}`} style={{ display: "block" }}>
    <circle r={r} fill={T.brass} stroke={T.brassDeep} strokeWidth={8} />
    <circle r={r - 14} fill="none" stroke={T.brassLight} strokeWidth={4} opacity={0.6} />
    <g transform={`rotate(${rot})`}>
      {[0, 60, 120].map((a) => (
        <line key={a} x1={0} y1={-r + 16} x2={0} y2={r - 16} stroke={T.brassDeep} strokeWidth={8} transform={`rotate(${a})`} />
      ))}
    </g>
    <circle r={12} fill="#3B3F44" />
  </svg>
);

export const Rope: React.FC<{ points: [number, number][]; color?: string; w?: number }> = ({ points, color = "#E9D8B0", w = 10 }) => {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const x0 = Math.min(...xs) - 20;
  const y0 = Math.min(...ys) - 20;
  const x1 = Math.max(...xs) + 20;
  const y1 = Math.max(...ys) + 20;
  const d = points.map((p, i) => `${i ? "L" : "M"} ${p[0] - x0} ${p[1] - y0}`).join(" ");
  return (
    <svg width={x1 - x0} height={y1 - y0} style={{ position: "absolute", left: x0, top: y0, overflow: "visible" }}>
      <path d={d} stroke="#7A5A30" strokeWidth={w + 4} fill="none" strokeLinejoin="round" />
      <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinejoin="round" strokeDasharray={`${w * 1.4} ${w * 0.6}`} />
    </svg>
  );
};

export const Track: React.FC<{ x1: number; y1: number; x2: number; y2: number; tone: string; p?: number; h?: number; label?: string; labelP?: number; labelSize?: number }> = ({ x1, y1, x2, y2, tone, p = 1, h = 90, label, labelP = 0, labelSize = 64 }) => {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <div style={{ ...abs(x1, y1, len, h), transformOrigin: "0 0", transform: `rotate(${a}deg)`, opacity: Math.min(1, p * 2) }}>
      <div style={abs(0, 0, len, 26, { ...wood("birch", 1000), borderRadius: 8, boxShadow: "inset 0 5px 0 rgba(255,244,214,0.55), inset 0 -6px 0 rgba(80,40,12,0.35)" })} />
      <div style={abs(0, 26, len, h - 26, { background: tone, borderRadius: "0 0 12px 12px", boxShadow: "inset 0 10px 10px rgba(0,0,0,0.3), inset 0 -8px 0 rgba(0,0,0,0.25)" })} />
      <div style={abs(0, 26, len, h - 26, { ...wood("birch", 1000), mixBlendMode: "multiply", opacity: 0.4, borderRadius: "0 0 12px 12px" })} />
      {label && labelP > 0 ? (
        <div style={{ ...abs(150, 26 + (h - 26) / 2 - labelSize * 0.68, labelSize * 0.6 * label.length + 60, labelSize * 1.36), ...paper(), borderRadius: 8, boxShadow: "4px 6px 0 rgba(0,0,0,0.25)", transformOrigin: "0 50%", transform: `scale(${0.7 + 0.3 * labelP}) rotate(${(1 - labelP) * -8}deg)`, opacity: Math.min(1, labelP * 2), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 720, fontSize: labelSize, letterSpacing: "-0.035em", color: T.ink, whiteSpace: "nowrap" }}>{label}</div>
      ) : null}
    </div>
  );
};

export const Tag: React.FC<{ text: string; tone: string; size?: number; w?: number }> = ({ text, tone, size = 64, w = 640 }) => (
  <div style={{ position: "relative", width: w, height: size * 1.9 }}>
    <div style={abs(0, 0, w, size * 1.9, { ...paper(), clipPath: `polygon(${size * 0.7}px 0, 100% 0, 100% 100%, ${size * 0.7}px 100%, 0 50%)`, boxShadow: "inset 0 0 0 3px rgba(130,96,50,0.3)" })} />
    <div style={abs(size * 0.7, 0, 22, size * 1.9, { background: tone })} />
    <div style={abs(size * 0.28, size * 0.95 - 14, 28, 28, { borderRadius: "50%", background: "#8B6A40", boxShadow: "inset 2px 3px 0 rgba(0,0,0,0.35)" })} />
    <div style={abs(size * 0.7 + 44, 0, w - size * 0.7 - 60, size * 1.9, { display: "flex", alignItems: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: size, letterSpacing: "-0.035em", color: T.ink, whiteSpace: "nowrap" })}>{text}</div>
  </div>
);

export const Hopper: React.FC<{ tone: string; n: number }> = ({ tone, n }) => (
  <div style={{ position: "relative", width: 230, height: 230 }}>
    <div style={abs(0, 40, 230, 190, { ...wood("walnut", 700), borderRadius: 16, boxShadow: "inset 0 8px 0 rgba(255,220,170,0.3), inset -10px -10px 0 rgba(0,0,0,0.3)" })} />
    {Array.from({ length: n }, (_, i) => (
      <div key={i} style={abs(18 + i * 66, 0 + (i % 2) * 6, 66, 66)}>
        <Marble r={33} tone={tone} mark={false} />
      </div>
    ))}
    <div style={abs(20, 150, 190, 18, { borderRadius: 9, background: tone })} />
  </div>
);

export const DayBlock: React.FC<{ day: string; next?: string; flip?: number }> = ({ day, next, flip = 0 }) => (
  <div style={{ position: "relative", width: 320, height: 380 }}>
    <div style={abs(0, 30, 320, 350, { ...paper(), borderRadius: 12, boxShadow: "inset 0 0 0 3px rgba(130,96,50,0.3), inset 0 -14px 0 rgba(160,120,70,0.25)" })} />
    <div style={abs(0, 30, 320, 92, { background: T.red, borderRadius: "12px 12px 0 0" })} />
    <div style={abs(0, 42, 320, 70, { textAlign: "center", fontFamily: FONT.display, fontWeight: 680, fontSize: 48, color: "#FFF4E4", lineHeight: "70px", letterSpacing: "-0.02em" })}>Today</div>
    <div style={abs(0, 150, 320, 180, { textAlign: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: 132, color: T.ink, lineHeight: "180px", letterSpacing: "-0.05em" })}>{next && flip >= 0.5 ? next : day}</div>
    {flip > 0 && flip < 1 ? (
      <div style={{ ...abs(0, 122, 320, 258, { ...paper(), boxShadow: "0 10px 18px rgba(60,30,10,0.3)" }), transformOrigin: "50% 0", transform: `perspective(900px) rotateX(${flip * 150}deg)`, opacity: 1 - flip * 0.6 }}>
        <div style={abs(0, 28, 320, 180, { textAlign: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: 132, color: T.ink, lineHeight: "180px", letterSpacing: "-0.05em" })}>{day}</div>
      </div>
    ) : null}
    {[70, 250].map((x) => (
      <div key={x} style={abs(x - 14, 14, 28, 44, { borderRadius: 10, background: "linear-gradient(180deg, #8E959C, #4A5056)" })} />
    ))}
  </div>
);

export const Bell: React.FC<{ swing: number; ring: number; w?: number }> = ({ swing, ring, w = 420 }) => (
  <div style={{ position: "relative", width: w, height: w * 1.05 }}>
    {ring > 0
      ? [0, 1, 2].map((i) => {
          const k = (ring + i * 0.22) % 1;
          return (
            <svg key={i} width={w * 2} height={w * 1.4} viewBox="-200 -120 400 280" style={{ position: "absolute", left: -w / 2, top: -w * 0.1, opacity: (1 - k) * 0.8 * Math.min(1, ring * 4) }}>
              <path d={`M ${-120 - k * 60} ${40 - k * 30} A ${150 + k * 60} ${150 + k * 60} 0 0 1 ${-120 - k * 60} ${120 + k * 30}`} stroke={T.brass} strokeWidth={7} fill="none" strokeLinecap="round" />
              <path d={`M ${120 + k * 60} ${40 - k * 30} A ${150 + k * 60} ${150 + k * 60} 0 0 0 ${120 + k * 60} ${120 + k * 30}`} stroke={T.brass} strokeWidth={7} fill="none" strokeLinecap="round" />
            </svg>
          );
        })
      : null}
    <svg width={w} height={w * 1.05} viewBox="0 0 200 210" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transformOrigin: "50% 6%", transform: `rotate(${swing}deg)` }}>
      <defs>
        <linearGradient id="bellg" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={T.brassLight} />
          <stop offset="0.35" stopColor={T.brass} />
          <stop offset="0.8" stopColor={T.brassDeep} />
          <stop offset="1" stopColor="#5E3F08" />
        </linearGradient>
      </defs>
      <rect x={88} y={0} width={24} height={30} rx={8} fill={T.brassDeep} />
      <path d="M 100 22 C 56 22, 46 62, 44 110 C 42 150, 30 168, 10 182 L 190 182 C 170 168, 158 150, 156 110 C 154 62, 144 22, 100 22 Z" fill="url(#bellg)" />
      <path d="M 70 50 C 60 80, 58 120, 52 150" stroke="rgba(255,250,220,0.7)" strokeWidth={8} fill="none" strokeLinecap="round" />
      <rect x={6} y={176} width={188} height={16} rx={8} fill={T.brassDeep} />
      <circle cx={100} cy={198} r={14} fill="#6A4A10" />
    </svg>
  </div>
);

export const ReplyCard: React.FC<{ name: string; subject: string; body: string; w?: number; glow?: number }> = ({ name, subject, body, w = 860, glow = 0 }) => (
  <div style={{ position: "relative", width: w, height: 470, ...paper(), borderRadius: 18, boxShadow: `inset 0 0 0 4px rgba(130,96,50,0.3), 0 0 ${80 * glow}px rgba(80,220,140,${0.5 * glow})`, overflow: "hidden" }}>
    <div style={abs(0, 0, w, 120, { background: T.green })} />
    <div style={abs(40, 22, 76, 76, { borderRadius: "50%", background: "#FFF4E4", display: "flex", alignItems: "center", justifyContent: "center" })}>
      <svg width={46} height={46} viewBox="0 0 24 24">
        <path d="M 4 12.5 L 9.5 18 L 20 6.5" stroke={T.green} strokeWidth={3.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
    <div style={abs(136, 0, w - 160, 120, { display: "flex", alignItems: "center", fontFamily: FONT.display, fontWeight: 740, fontSize: 70, color: "#FFF6E8", letterSpacing: "-0.04em" })}>Reply</div>
    <div style={abs(44, 150, 110, 110, { borderRadius: "50%", background: TONE.try.paint, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: 48, color: "#FFF6E8" })}>PN</div>
    <div style={abs(180, 150, w - 220, 64, { fontFamily: FONT.display, fontWeight: 700, fontSize: 56, color: T.ink, letterSpacing: "-0.03em", lineHeight: "64px" })}>{name}</div>
    <div style={abs(180, 214, w - 220, 50, { fontFamily: FONT.display, fontWeight: 520, fontSize: 40, color: T.inkSoft, letterSpacing: "-0.02em", lineHeight: "50px", whiteSpace: "nowrap" })}>{subject}</div>
    <div style={abs(44, 300, w - 88, 130, { fontFamily: FONT.display, fontWeight: 680, fontSize: 76, color: T.ink, letterSpacing: "-0.04em", lineHeight: "130px" })}>{body}</div>
  </div>
);

export const GlassDome: React.FC<{ w?: number; h?: number }> = ({ w = 800, h = 1120 }) => (
  <svg width={w} height={h} viewBox="0 0 400 560" style={{ display: "block", overflow: "visible" }}>
    <path d="M 10 560 L 10 190 C 10 70, 100 18, 200 18 C 300 18, 390 70, 390 190 L 390 560" fill="rgba(220,240,255,0.12)" stroke="rgba(255,255,255,0.7)" strokeWidth={5} />
    <path d="M 44 520 L 44 200 C 44 110, 100 64, 160 52" stroke="rgba(255,255,255,0.75)" strokeWidth={12} fill="none" strokeLinecap="round" />
    <path d="M 360 300 L 360 500" stroke="rgba(255,255,255,0.35)" strokeWidth={8} fill="none" strokeLinecap="round" />
    <rect x={170} y={-12} width={60} height={36} rx={16} fill="rgba(230,245,255,0.6)" stroke="rgba(255,255,255,0.8)" strokeWidth={4} />
    <rect x={0} y={548} width={400} height={14} rx={6} fill="rgba(255,255,255,0.45)" />
  </svg>
);

export const SafeTag: React.FC<{ p: number; text?: string }> = ({ p, text = "Kept safe" }) => (
  <div style={{ position: "relative", width: 520, height: 140, transform: `scale(${0.6 + 0.4 * p}) rotate(${(1 - p) * -10}deg)`, opacity: Math.min(1, p * 2) }}>
    <div style={abs(0, 0, 520, 140, { borderRadius: 20, background: T.green, boxShadow: "inset 0 6px 0 rgba(255,255,255,0.25), inset 0 -8px 0 rgba(0,0,0,0.2), 10px 14px 16px rgba(40,20,8,0.4)" })} />
    <svg width={80} height={80} viewBox="0 0 24 24" style={{ position: "absolute", left: 34, top: 30 }}>
      <circle cx={12} cy={12} r={11} fill="#FFF6E8" />
      <path d="M 6.5 12.5 L 10.5 16.5 L 17.5 8.5" stroke={T.green} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <div style={abs(130, 0, 380, 140, { display: "flex", alignItems: "center", fontFamily: FONT.display, fontWeight: 740, fontSize: 76, color: "#FFF6E8", letterSpacing: "-0.04em" })}>{text}</div>
  </div>
);

export const PlanCard: React.FC<{ rows: number[]; warm: number; f: number; w?: number }> = ({ rows, warm, f, w = 900 }) => {
  const items: { dot: string; label: string; right: ReactNode }[] = [
    { dot: TONE.try.paint, label: DOMAIN.try, right: <Pill text="Healthy" /> },
    { dot: TONE.get.paint, label: DOMAIN.get, right: <Pill text="Healthy" /> },
    { dot: TONE.email.paint, label: DOMAIN.email, right: <Pill text="Healthy" /> },
    { dot: T.amber, label: "Warm-up", right: <Toggle on={warm} /> },
    { dot: TONE.main.paint, label: DOMAIN.main, right: <Pill text="Kept safe" /> },
  ];
  return (
    <div style={{ position: "relative", width: w, height: 1020 }}>
      <div style={abs(0, 40, w, 980, { ...paper(), borderRadius: 18, boxShadow: "inset 0 0 0 4px rgba(130,96,50,0.3)" })} />
      <div style={abs(w / 2 - 150, 0, 300, 96, { borderRadius: 16, background: "linear-gradient(180deg, #C9CFD4, #7B848B)", boxShadow: "inset 0 5px 0 rgba(255,255,255,0.5), 8px 10px 12px rgba(40,20,8,0.35)" })} />
      <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ position: "absolute", left: 60, top: 140, width: 400 }} />
      <div style={abs(60, 250, w - 120, 80, { fontFamily: FONT.display, fontWeight: 720, fontSize: 70, color: T.ink, letterSpacing: "-0.045em", lineHeight: "80px" })}>Your new machine</div>
      <div style={abs(60, 350, w - 120, 4, { background: "rgba(60,44,28,0.2)" })} />
      {items.map((it, i) => {
        const p = rows[i] ?? 0;
        return (
          <div key={it.label} style={{ ...abs(60, 386 + i * 120, w - 120, 100), opacity: Math.min(1, p * 1.6), transform: `translateX(${(1 - p) * 30}px)` }}>
            <div style={abs(0, 32, 36, 36, { borderRadius: "50%", background: it.dot })} />
            <div style={abs(62, 0, 500, 100, { display: "flex", alignItems: "center", fontFamily: FONT.display, fontWeight: 640, fontSize: 52, color: T.ink, letterSpacing: "-0.03em" })}>{it.label}</div>
            <div style={abs(w - 120 - 260, 0, 260, 100, { display: "flex", alignItems: "center", justifyContent: "flex-end" })}>{it.right}</div>
          </div>
        );
      })}
      <div style={abs(w - 170, 120, 90, 90, { borderRadius: "50%", background: T.red, boxShadow: "inset 0 -6px 0 rgba(0,0,0,0.25), 6px 10px 10px rgba(40,20,8,0.4)", transform: `rotate(${Math.sin(f * 0.05) * 2}deg)` })} />
    </div>
  );
};

const Pill: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ padding: "8px 26px 10px", borderRadius: 30, background: T.green, color: "#FFF6E8", fontFamily: FONT.display, fontWeight: 680, fontSize: 42, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>{text}</div>
);

const Toggle: React.FC<{ on: number }> = ({ on }) => (
  <div style={{ position: "relative", width: 140, height: 76, borderRadius: 38, background: on > 0.5 ? T.green : "#B9AE98", transition: "none" }}>
    <div style={abs(8 + on * 64, 8, 60, 60, { borderRadius: "50%", background: "#FFF6E8", boxShadow: "2px 4px 6px rgba(0,0,0,0.25)" })} />
  </div>
);

export const FinishBanner: React.FC<{ w?: number; h?: number; f: number; children?: ReactNode }> = ({ w = 1000, h = 1120, f, children }) => {
  const sway = Math.sin(f * 0.06) * 0.6;
  const sq = 50;
  const checker = (y: number) => (
    <div style={abs(0, y, w, sq * 2, { backgroundImage: `conic-gradient(${T.ink} 25%, #FFF6E6 0 50%, ${T.ink} 0 75%, #FFF6E6 0)`, backgroundSize: `${sq * 2}px ${sq * 2}px` })} />
  );
  return (
    <div style={{ position: "relative", width: w, height: h, transformOrigin: "50% 0", transform: `rotate(${sway}deg)` }}>
      <div style={abs(0, 0, w, h, { ...paper(), borderRadius: 6, boxShadow: "inset 0 0 0 4px rgba(130,96,50,0.25)", overflow: "hidden" })}>
        {checker(0)}
        {checker(h - sq * 2)}
        <div style={abs(0, sq * 2, w, h - sq * 4)}>{children}</div>
      </div>
      {[0.12, 0.5, 0.88].map((p) => (
        <div key={p} style={abs(w * p - 20, -40, 40, 70, { borderRadius: 10, background: "linear-gradient(180deg, #8E959C, #4A5056)" })} />
      ))}
    </div>
  );
};

export const Post: React.FC<{ h: number; w?: number }> = ({ h, w = 70 }) => (
  <div style={{ width: w, height: h, borderRadius: 10, ...wood("walnut", 900), boxShadow: `inset ${w * 0.12}px 0 0 rgba(255,220,170,0.3), inset ${-w * 0.16}px 0 0 rgba(0,0,0,0.35)` }} />
);

export const Pencil: React.FC<{ len?: number; d?: number }> = ({ len = 720, d = 56 }) => (
  <svg width={len} height={d} viewBox={`0 0 ${len} ${d}`} style={{ display: "block", overflow: "visible" }}>
    <rect x={0} y={0} width={d * 1.4} height={d} rx={d * 0.3} fill="#E8837A" />
    <rect x={d * 1.2} y={-2} width={d * 0.9} height={d + 4} fill="#C3C8CC" />
    <rect x={d * 1.2} y={d * 0.3} width={d * 0.9} height={6} fill="#8E959C" />
    <rect x={d * 2.1} y={0} width={len - d * 3.4} height={d} fill="#F2B632" />
    <rect x={d * 2.1} y={0} width={len - d * 3.4} height={d * 0.32} fill="#FFD66B" />
    <rect x={d * 2.1} y={d * 0.7} width={len - d * 3.4} height={d * 0.3} fill="#C98A14" />
    <path d={`M ${len - d * 1.3} 0 L ${len} ${d / 2} L ${len - d * 1.3} ${d} Z`} fill="#E9C9A0" />
    <path d={`M ${len - d * 0.42} ${d * 0.34} L ${len} ${d / 2} L ${len - d * 0.42} ${d * 0.66} Z`} fill="#3A3A3A" />
  </svg>
);

export const DominoBox: React.FC<{ w?: number }> = ({ w = 760 }) => (
  <div style={{ position: "relative", width: w, height: 420 }}>
    {Array.from({ length: 8 }, (_, i) => (
      <div key={i} style={{ ...abs(50 + i * ((w - 140) / 8), 20 + (i % 3) * 14, (w - 140) / 8 - 10, 200), transform: `rotate(${(i - 3.5) * 2.5}deg)` }}>
        <Domino w={(w - 140) / 8 - 10} h={200} mark="none" />
      </div>
    ))}
    <div style={abs(0, 150, w, 270, { ...wood("birch", 900), borderRadius: 16, boxShadow: "inset 0 8px 0 rgba(255,244,214,0.5), inset -12px -12px 0 rgba(80,40,12,0.35)" })} />
    <div style={abs(40, 190, w - 80, 190, { borderRadius: 10, boxShadow: "inset 0 0 0 5px rgba(110,64,26,0.35)" })} />
  </div>
);

export const MarbleJar: React.FC<{ w?: number }> = ({ w = 320 }) => {
  const tones = ["#3A8FD6", "#E0882C", "#1E8A84", "#C93A3A", "#5BA34A", "#3B6FB1", "#E0B82C"];
  return (
    <div style={{ position: "relative", width: w, height: w * 1.25 }}>
      {Array.from({ length: 14 }, (_, i) => (
        <div key={i} style={abs(20 + (i % 4) * (w * 0.21) + (Math.floor(i / 4) % 2) * 20, w * 1.25 - 90 - Math.floor(i / 4) * (w * 0.19), w * 0.24, w * 0.24)}>
          <Marble r={w * 0.12} tone={tones[i % tones.length]!} mark={false} />
        </div>
      ))}
      <div style={abs(0, w * 0.18, w, w * 1.07, { borderRadius: `${w * 0.12}px ${w * 0.12}px ${w * 0.16}px ${w * 0.16}px`, background: "linear-gradient(90deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.06) 22%, rgba(255,255,255,0.02) 70%, rgba(255,255,255,0.2) 100%)", boxShadow: "inset 0 0 0 4px rgba(255,255,255,0.45)" })} />
      <div style={abs(w * 0.06, 0, w * 0.88, w * 0.22, { borderRadius: 14, background: `linear-gradient(180deg, ${T.brassLight}, ${T.brass} 50%, ${T.brassDeep})` })} />
    </div>
  );
};

export const TapeRoll: React.FC<{ d?: number }> = ({ d = 300 }) => (
  <svg width={d} height={d * 0.62} viewBox="0 0 300 186" style={{ display: "block" }}>
    <ellipse cx={150} cy={110} rx={146} ry={74} fill="#B99B66" />
    <rect x={4} y={74} width={292} height={36} fill="#CDB27C" />
    <ellipse cx={150} cy={74} rx={146} ry={70} fill={T.tape} />
    <ellipse cx={150} cy={74} rx={82} ry={40} fill="#A97F48" />
    <ellipse cx={150} cy={78} rx={66} ry={30} fill="#5B3C1C" />
  </svg>
);

export const Spool: React.FC<{ h?: number; thread?: string }> = ({ h = 320, thread = "#C8463A" }) => (
  <div style={{ position: "relative", width: h * 0.82, height: h }}>
    <div style={abs(0, 0, h * 0.82, h * 0.14, { borderRadius: 14, ...wood("birch", 600), boxShadow: "inset 0 5px 0 rgba(255,244,214,0.5)" })} />
    <div style={abs(h * 0.1, h * 0.14, h * 0.62, h * 0.72, { background: `repeating-linear-gradient(180deg, ${thread} 0 10px, rgba(0,0,0,0.15) 10px 12px)`, boxShadow: "inset -18px 0 20px rgba(0,0,0,0.3), inset 14px 0 14px rgba(255,255,255,0.2)" })} />
    <div style={abs(0, h * 0.86, h * 0.82, h * 0.14, { borderRadius: 14, ...wood("birch", 600), boxShadow: "inset 0 -6px 0 rgba(80,40,12,0.4)" })} />
  </div>
);

export const PaintCan: React.FC<{ w?: number; band?: string }> = ({ w = 360, band = TONE.try.paint }) => (
  <div style={{ position: "relative", width: w, height: w * 1.1 }}>
    <div style={abs(0, w * 0.08, w, w * 1.02, { borderRadius: 18, background: "linear-gradient(90deg, #8D959C 0%, #E1E6EA 30%, #A5ADB4 70%, #6B737A 100%)" })} />
    <div style={abs(0, w * 0.34, w, w * 0.44, { background: band, boxShadow: "inset 0 6px 0 rgba(255,255,255,0.2), inset 0 -6px 0 rgba(0,0,0,0.2)" })} />
    <div style={abs(w * 0.3, w * 0.34, w * 0.4, w * 0.44, { borderRadius: "50%", background: "rgba(255,255,255,0.85)" })} />
    <div style={abs(-6, 0, w + 12, w * 0.14, { borderRadius: 12, background: "linear-gradient(90deg, #6B737A, #D6DBDF 35%, #8D959C)" })} />
    <div style={abs(w * 0.18, w * 0.02, w * 0.2, w * 0.4, { borderRadius: "0 0 30px 30px", background: band, opacity: 0.9 })} />
  </div>
);

export const Clamp: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <svg width={360 * s} height={300 * s} viewBox="0 0 360 300" style={{ display: "block" }}>
    <path d="M 40 30 L 300 30 L 300 90 L 100 90 L 100 210 L 300 210 L 300 270 L 40 270 Z" fill="#C8382C" />
    <path d="M 40 30 L 300 30 L 300 46 L 40 46 Z" fill="rgba(255,220,200,0.4)" />
    <rect x={250} y={100} width={22} height={150} fill="#AEB6BC" />
    <rect x={226} y={180} width={70} height={30} rx={6} fill="#6D757C" />
    <rect x={238} y={250} width={46} height={44} rx={8} fill="#2E3236" />
  </svg>
);

export const Offcut: React.FC<{ w?: number; h?: number; kind?: string }> = ({ w = 300, h = 140, kind = "birch" }) => (
  <div style={{ width: w, height: h, borderRadius: 10, ...wood(kind, 700), boxShadow: "inset 0 8px 0 rgba(255,244,214,0.45), inset -10px -10px 0 rgba(80,40,12,0.35)" }} />
);

export const PlanSheet: React.FC<{ w?: number; h?: number }> = ({ w = 900, h = 420 }) => (
  <div style={{ position: "relative", width: w, height: h, background: "#2E5D8C", borderRadius: 8, boxShadow: "inset 0 0 0 3px rgba(255,255,255,0.2)" }}>
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0 }}>
      {Array.from({ length: Math.floor(w / 40) }, (_, i) => (
        <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={h} stroke="rgba(255,255,255,0.12)" strokeWidth={2} />
      ))}
      {Array.from({ length: Math.floor(h / 40) }, (_, i) => (
        <line key={`h${i}`} x1={0} y1={i * 40} x2={w} y2={i * 40} stroke="rgba(255,255,255,0.12)" strokeWidth={2} />
      ))}
      <path d={`M 60 ${h * 0.3} L ${w * 0.6} ${h * 0.4} M 60 ${h * 0.55} L ${w * 0.6} ${h * 0.65} M ${w * 0.6} ${h * 0.4} L ${w * 0.6} ${h * 0.8} L ${w - 80} ${h * 0.86}`} stroke="rgba(255,255,255,0.8)" strokeWidth={6} fill="none" />
      <circle cx={w - 110} cy={h * 0.5} r={40} stroke="rgba(255,255,255,0.8)" strokeWidth={6} fill="none" />
    </svg>
  </div>
);

export type ToolKind = "hammer" | "saw" | "wrench" | "square" | "pliers" | "coil";

export const WallTool: React.FC<{ kind: ToolKind; s?: number }> = ({ kind, s = 1 }) => {
  const peg = (x: number, y: number) => <circle cx={x} cy={y} r={10} fill="#8C6A3E" stroke="#5A3E20" strokeWidth={3} />;
  if (kind === "hammer")
    return (
      <svg width={260 * s} height={520 * s} viewBox="0 0 260 520" style={{ display: "block" }}>
        {peg(130, 20)}
        <rect x={110} y={110} width={40} height={400} rx={18} fill="#C88C50" />
        <rect x={110} y={110} width={14} height={400} rx={7} fill="rgba(255,236,200,0.4)" />
        <path d="M 30 40 L 230 40 L 230 120 L 170 120 L 150 140 L 110 140 L 90 120 L 30 120 Z" fill="#6E767D" />
        <path d="M 30 40 L 230 40 L 230 58 L 30 58 Z" fill="rgba(255,255,255,0.4)" />
      </svg>
    );
  if (kind === "saw")
    return (
      <svg width={620 * s} height={300 * s} viewBox="0 0 620 300" style={{ display: "block" }}>
        {peg(80, 30)}
        <path d="M 170 60 L 610 110 L 610 190 L 170 250 Z" fill="#C3CACF" />
        <path d="M 170 60 L 610 110 L 610 126 L 170 80 Z" fill="rgba(255,255,255,0.5)" />
        <path d={Array.from({ length: 22 }, (_, i) => `L ${170 + i * 20} ${250 - i * 2.7} L ${180 + i * 20} ${262 - i * 2.7}`).join(" ").replace(/^L/, "M")} stroke="#8A9298" strokeWidth={4} fill="none" />
        <path d="M 20 40 L 190 40 L 200 270 L 30 270 Z" fill="#B8783C" />
        <rect x={70} y={110} width={80} height={100} rx={36} fill="#5A3A1C" />
      </svg>
    );
  if (kind === "wrench")
    return (
      <svg width={180 * s} height={560 * s} viewBox="0 0 180 560" style={{ display: "block" }}>
        {peg(90, 20)}
        <path d="M 60 60 C 20 60, 20 140, 60 150 L 70 150 L 70 470 C 30 480, 30 550, 90 550 C 150 550, 150 480, 110 470 L 110 150 L 120 150 C 160 140, 160 60, 120 60 L 120 110 L 60 110 Z" fill="#9AA3AA" />
        <path d="M 70 150 L 82 150 L 82 470 L 70 470 Z" fill="rgba(255,255,255,0.45)" />
      </svg>
    );
  if (kind === "square")
    return (
      <svg width={420 * s} height={520 * s} viewBox="0 0 420 520" style={{ display: "block" }}>
        {peg(60, 20)}
        <rect x={30} y={50} width={80} height={460} rx={8} fill="#7A4A26" />
        <rect x={110} y={430} width={300} height={60} fill="#C3CACF" />
        {Array.from({ length: 14 }, (_, i) => (
          <line key={i} x1={130 + i * 20} y1={430} x2={130 + i * 20} y2={i % 2 ? 448 : 460} stroke="#4A5056" strokeWidth={4} />
        ))}
      </svg>
    );
  if (kind === "pliers")
    return (
      <svg width={260 * s} height={520 * s} viewBox="0 0 260 520" style={{ display: "block" }}>
        {peg(130, 20)}
        <path d="M 110 50 L 150 50 L 160 190 L 100 190 Z" fill="#8E979E" />
        <circle cx={130} cy={200} r={24} fill="#5D666E" />
        <path d="M 112 210 L 60 500 L 100 506 L 132 220 Z" fill={T.red} />
        <path d="M 148 210 L 200 500 L 160 506 L 128 220 Z" fill="#B42C22" />
      </svg>
    );
  return (
    <svg width={340 * s} height={420 * s} viewBox="0 0 340 420" style={{ display: "block" }}>
      {peg(170, 20)}
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse key={i} cx={170 + (i - 2) * 6} cy={230 + i * 6} rx={130 - i * 4} ry={160 - i * 5} fill="none" stroke={i % 2 ? "#D8C39A" : "#C2A878"} strokeWidth={16} />
      ))}
      <path d="M 170 30 L 170 80" stroke="#C2A878" strokeWidth={14} />
    </svg>
  );
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const TapeCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1206 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  const tilt = (random(`cap${cur.from}`) - 0.5) * 2.4;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px) rotate(${tilt}deg)` }}>
      <div style={{ filter: "drop-shadow(8px 12px 10px rgba(40,20,6,0.45))" }}>
      <div style={{ position: "relative", padding: "12px 44px 16px", background: "rgba(242,230,196,0.97)", clipPath: "polygon(0 6%, 2% 0, 4% 7%, 6% 1%, 8% 6%, 92% 4%, 94% 0, 96% 6%, 98% 1%, 100% 5%, 99% 50%, 100% 95%, 98% 100%, 96% 94%, 94% 100%, 92% 95%, 8% 97%, 6% 100%, 4% 94%, 2% 100%, 0 95%, 1% 50%)" }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 640, fontSize: 60, lineHeight: 1.14, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? T.ink : "rgba(34,24,15,0.32)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
      </div>
    </div>
  );
};
