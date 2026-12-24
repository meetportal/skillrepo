import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const S = {
  fabric: "#26324A",
  fabricDeep: "#18202F",
  card: "#FBF8F1",
  panel: "#F3EEE2",
  wall: "#E3E8EC",
  wallDeep: "#C9D2DA",
  ink: "#1B2538",
  inkSoft: "#566179",
  navy: "#1F3A63",
  navyDeep: "#142846",
  red: "#CF3A2C",
  redDeep: "#9B2117",
  redWall: "#D9493A",
  green: "#21925A",
  greenDeep: "#166A40",
  yellow: "#F3BE2C",
  yellowDeep: "#C68F17",
  seat: "#3E6FA6",
  seatDeep: "#2B507E",
  seatLight: "#6A96C8",
  head: "#EAD6BB",
  headShade: "#D6BC9B",
  suit: "#46566E",
  sky: "#A9D2EE",
  skyDeep: "#7DB5DE",
  sea: "#2F5A73",
  seaDeep: "#21445A",
  steel: "#8E98A8",
  plastic: "#CFCBC2",
  plasticDeep: "#A9A59C",
  brand: "#2870BC",
  cream: "#FFF9EC",
  white: "#FFFFFF",
};

export type Kind = "main" | "try" | "get" | "email";
export const DOMAIN: Record<Kind, string> = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

export const PITCH = 1040;
export const PW = 1000;
export const PH = 1720;
export const TOP = 120;
export const HEM = 1680;
export const px = (i: number) => i * PITCH;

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
  <AbsoluteFill style={{ background: S.fabric, overflow: "hidden" }}>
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

export const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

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

const fabricURL = (key: string, base: [number, number, number]) =>
  texture(key, 256, (x, y) => {
    const weave = ((x % 4 < 2 ? 1 : 0) ^ (y % 4 < 2 ? 1 : 0)) * 0.07;
    const mx = ((x + 16) % 64) - 32;
    const my = ((y + 16) % 64) - 32;
    const diamond = Math.abs(Math.abs(mx) + Math.abs(my) - 12) < 2.2 ? 0.2 : 0;
    const dot = Math.abs(mx) + Math.abs(my) < 3 ? 0.28 : 0;
    const cloud = smooth((x / 256) * 6, (y / 256) * 6, 6, 3) - 0.5;
    const g = hash(x, y, 9) - 0.5;
    const t = 0.9 + weave + diamond + dot + cloud * 0.12 + g * 0.1;
    return [base[0] * t, base[1] * t, base[2] * t];
  });

const laminateURL = () =>
  texture("sc-laminate", 256, (x, y) => {
    const g = hash(x, y, 31) - 0.5;
    const a = smooth((x / 256) * 8, (y / 256) * 8, 8, 5) - 0.5;
    const t = 0.985 + g * 0.03 + a * 0.03;
    return [251 * t, 248 * t, 241 * t];
  });

export const SeatBack: React.FC = () => (
  <>
    <div style={abs(-3000, -3000, 18000, 7000, { backgroundColor: S.fabric, backgroundImage: `url(${fabricURL("sc-fabric", [40, 52, 76])})`, backgroundSize: "300px 300px" })} />
    <div style={abs(-3000, -3000, 18000, 7000, { background: "linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.25) 100%)" })} />
  </>
);

export const TrayTable: React.FC<{ x: number; w?: number }> = ({ x, w = 1240 }) => (
  <div style={abs(x, -620, w, 520)}>
    <div style={abs(22, 34, w, 520, { background: "rgba(0,0,0,0.45)", filter: "blur(18px)", borderRadius: "0 0 60px 60px" })} />
    <div style={abs(0, 0, w, 520, { background: `linear-gradient(180deg, ${S.plastic} 0%, #D9D5CC 60%, ${S.plasticDeep} 100%)`, borderRadius: "0 0 60px 60px", boxShadow: "inset 0 -6px 0 rgba(0,0,0,0.12), inset 0 3px 0 rgba(255,255,255,0.4)" })} />
    <div style={abs(40, 40, w - 80, 440, { border: "4px solid rgba(0,0,0,0.08)", borderRadius: "0 0 44px 44px" })} />
    <div style={abs(w / 2 - 80, 420, 160, 54, { background: `linear-gradient(180deg, #E8E5DE, ${S.plasticDeep})`, borderRadius: 16, boxShadow: "4px 6px 8px rgba(0,0,0,0.3)" })} />
    <div style={abs(w / 2 - 40, 438, 80, 14, { background: "rgba(0,0,0,0.2)", borderRadius: 7 })} />
  </div>
);

export const CardBase: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const x0 = px(from) - 44;
  const w = px(to) + PW + 44 - x0;
  return (
    <>
      <div style={abs(x0 + 26, 70, w, PH, { background: "rgba(5,8,16,0.6)", filter: "blur(24px)", borderRadius: 30 })} />
      <div style={abs(x0, 76, w, PH, { backgroundColor: S.card, backgroundImage: `url(${laminateURL()})`, backgroundSize: "300px 300px", borderRadius: 30, boxShadow: "inset 0 2px 0 rgba(255,255,255,0.9), inset 0 -3px 0 rgba(0,0,0,0.08)" })} />
    </>
  );
};

export const Panel: React.FC<{ i: number; bg?: string; children?: ReactNode; flip?: number }> = ({ i, bg = S.panel, children, flip = 1 }) => (
  <div style={{ ...abs(px(i), 0, PW, PH), clipPath: `inset(${TOP}px 0 0 0 round 22px)`, background: bg, transform: `scaleX(${flip})`, transformOrigin: "50% 50%" }}>
    {children}
  </div>
);

export const Sheen: React.FC<{ i: number; f: number }> = ({ i, f }) => {
  const k = ((f * 0.9 + i * 140) % 1600) - 300;
  return (
    <div style={{ ...abs(px(i), 0, PW, PH), clipPath: `inset(${TOP}px 0 0 0 round 22px)`, pointerEvents: "none" }}>
      <div style={abs(0, 0, PW, PH, { background: "linear-gradient(150deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 32%, rgba(0,0,0,0) 70%, rgba(40,30,20,0.08) 100%)" })} />
      <div style={abs(k - 400, -200, 260, 2400, { background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.13) 50%, rgba(255,255,255,0) 100%)", transform: "rotate(18deg)" })} />
      <div style={abs(0, HEM - 160, PW, 160, { background: "linear-gradient(180deg, rgba(10,14,24,0) 0%, rgba(10,14,24,0.18) 100%)" })} />
    </div>
  );
};

export const Pocket: React.FC<{ x0?: number; x1?: number }> = ({ x0 = -3000, x1 = 15000 }) => (
  <div style={abs(x0, HEM, x1 - x0, 1400)}>
    <div style={abs(0, -18, x1 - x0, 40, { background: "linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,0.35))", filter: "blur(6px)" })} />
    <div style={abs(0, 0, x1 - x0, 1400, { backgroundColor: "#202A3E", backgroundImage: `url(${fabricURL("sc-pocket", [33, 43, 63])})`, backgroundSize: "260px 260px" })} />
    <div style={abs(0, 0, x1 - x0, 1400, { background: "repeating-linear-gradient(90deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0.16) 120px, rgba(255,255,255,0.05) 210px, rgba(0,0,0,0) 330px, rgba(0,0,0,0.1) 470px, rgba(0,0,0,0) 620px)" })} />
    <div style={abs(0, 0, x1 - x0, 64, { background: "repeating-linear-gradient(90deg, #2C3850 0px, #2C3850 5px, #1A2232 6px, #1A2232 8px)", boxShadow: "0 8px 14px rgba(0,0,0,0.45)" })} />
    <div style={abs(0, 0, x1 - x0, 64, { background: "linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 30%, rgba(0,0,0,0.3) 100%)" })} />
    <div style={abs(0, 76, x1 - x0, 4, { background: "repeating-linear-gradient(90deg, rgba(220,226,240,0.45) 0px, rgba(220,226,240,0.45) 14px, rgba(0,0,0,0) 14px, rgba(0,0,0,0) 24px)" })} />
    <div style={abs(0, 0, x1 - x0, 1400, { background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.35) 100%)" })} />
  </div>
);

export const CabinLight: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 1500 }) => (
  <div style={abs(-3000, -3000, 18000, 7000, { pointerEvents: "none", background: `radial-gradient(circle ${r}px at ${x + 3000}px ${y + 3000}px, rgba(255,236,200,0.14) 0%, rgba(255,230,190,0) 55%, rgba(4,6,14,0.3) 100%)` })} />
);

export const Band: React.FC<{ letter: string; title: ReactNode; color?: string; size?: number; titleP?: number; children?: ReactNode }> = ({ letter, title, color = S.navy, size = 108, titleP = 1, children }) => (
  <div style={abs(0, TOP, PW, 300, { background: color })}>
    <div style={abs(0, 0, PW, 300, { background: "linear-gradient(180deg, rgba(255,255,255,0.12), rgba(255,255,255,0) 40%, rgba(0,0,0,0.12) 100%)" })} />
    {letter ? <div style={abs(52, 40, 92, 92, { borderRadius: 46, background: S.cream, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: 56, color, lineHeight: 1 })}>{letter}</div> : null}
    <svg width={150} height={80} viewBox="0 0 150 80" style={abs(PW - 200, 46, 150, 80)}>
      <path d="M 8 44 L 132 30 Q 148 30 146 40 Q 144 48 130 50 L 8 54 Z" fill={S.cream} />
      <path d="M 70 40 L 40 4 L 56 4 L 98 38 Z M 70 50 L 44 78 L 60 78 L 96 50 Z M 14 46 L 4 22 L 14 22 L 30 44 Z" fill={S.cream} />
    </svg>
    <div style={abs(54, 166, PW - 100, 120, { fontFamily: FONT.display, fontWeight: 720, fontSize: size, letterSpacing: "-0.045em", lineHeight: "120px", color: S.cream, whiteSpace: "nowrap", opacity: titleP, transform: `translateY(${(1 - titleP) * 20}px)` })}>{title}</div>
    {children}
  </div>
);

export type Pose = { lean: number; a1: number; a2: number; b1: number; b2: number; t1: number; k1: number; t2: number; k2: number; head: number };

export const POSE: Record<"sit" | "brace" | "reach" | "stand" | "relax" | "alarm" | "slide", Pose> = {
  sit: { lean: -4, a1: 22, a2: 68, b1: 16, b2: 72, t1: 0, k1: 92, t2: 4, k2: 90, head: 0 },
  brace: { lean: 54, a1: 168, a2: 26, b1: 160, b2: 30, t1: -6, k1: 108, t2: -2, k2: 104, head: 8 },
  reach: { lean: -8, a1: 160, a2: -8, b1: 150, b2: 4, t1: 0, k1: 92, t2: 4, k2: 90, head: -14 },
  stand: { lean: 0, a1: 8, a2: 8, b1: -8, b2: 10, t1: 90, k1: 0, t2: 88, k2: 0, head: 0 },
  relax: { lean: -12, a1: 30, a2: 80, b1: 150, b2: 70, t1: -8, k1: 70, t2: -4, k2: 74, head: -4 },
  alarm: { lean: -6, a1: 140, a2: 20, b1: 120, b2: 30, t1: 0, k1: 96, t2: 6, k2: 90, head: -10 },
  slide: { lean: -22, a1: 120, a2: -20, b1: 100, b2: -10, t1: -14, k1: 16, t2: -10, k2: 14, head: -6 },
};

export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
  const o = {} as Pose;
  (Object.keys(a) as (keyof Pose)[]).forEach((k) => {
    o[k] = a[k] + (b[k] - a[k]) * t;
  });
  return o;
};

export const walkPose = (phase: number): Pose => {
  const s = Math.sin(phase);
  return { lean: 4, a1: 10 - s * 28, a2: 18, b1: 10 + s * 28, b2: 18, t1: 90 - s * 24, k1: Math.max(0, -s) * 40, t2: 90 + s * 24, k2: Math.max(0, s) * 40, head: 0 };
};

const rad = (d: number) => (d * Math.PI) / 180;
const TORSO = { w: 128, top: -205, bottom: -5, head: { x: 6, y: -254, r: 46 }, shoulder: { x: 14, y: -176 } };

export const paxPoint = (x: number, y: number, s: number, dir: number, pose: Pose, which: "head" | "hand" | "farHand" = "head") => {
  const th = rad(pose.lean);
  const rot = (p: { x: number; y: number }) => ({ x: p.x * Math.cos(th) - p.y * Math.sin(th), y: p.x * Math.sin(th) + p.y * Math.cos(th) });
  let local = { x: TORSO.head.x, y: TORSO.head.y };
  if (which !== "head") {
    const a = which === "hand" ? pose.a1 : pose.b1;
    const b = which === "hand" ? pose.a2 : pose.b2;
    const e = { x: TORSO.shoulder.x + 84 * Math.sin(rad(a)), y: TORSO.shoulder.y + 84 * Math.cos(rad(a)) };
    local = { x: e.x + 80 * Math.sin(rad(a + b)), y: e.y + 80 * Math.cos(rad(a + b)) };
  }
  const r = rot(local);
  return { x: x + dir * s * r.x, y: y + s * r.y };
};

export type PaxKind = "email" | "invoice" | "main";

const Torso: React.FC<{ kind: PaxKind; label?: string }> = ({ kind, label }) => {
  const { w, top, bottom } = TORSO;
  const h = bottom - top;
  if (kind === "invoice")
    return (
      <g>
        <rect x={-w / 2} y={top} width={w} height={h} rx={10} fill="#FFFDF6" stroke={S.ink} strokeWidth={5} />
        <rect x={-w / 2 + 3} y={top + 3} width={w - 6} height={44} rx={7} fill={S.red} />
        <text x={0} y={top + 34} textAnchor="middle" fontFamily={FONT.display} fontWeight={760} fontSize={25} fill={S.cream} letterSpacing="-0.02em">
          INVOICE
        </text>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={-w / 2 + 18} y={top + 70 + i * 28} width={i === 3 ? 50 : w - 36} height={9} rx={4} fill="#B9BFC9" />
        ))}
        <rect x={-w / 2 + 3} y={bottom - 30} width={w - 6} height={26} rx={6} fill="rgba(0,0,0,0.06)" />
      </g>
    );
  return (
    <g>
      <rect x={-w / 2} y={top} width={w} height={h} rx={14} fill={kind === "main" ? "#FFF6DD" : S.white} stroke={S.ink} strokeWidth={5} />
      <path d={`M ${-w / 2 + 4} ${bottom - 4} L -8 ${top + 120} M ${w / 2 - 4} ${bottom - 4} L 8 ${top + 120}`} stroke="rgba(27,37,56,0.25)" strokeWidth={4} fill="none" />
      <path d={`M ${-w / 2 + 2} ${top + 4} L 0 ${top + 84} L ${w / 2 - 2} ${top + 4}`} stroke={S.ink} strokeWidth={5} fill={kind === "main" ? "#F4E6BF" : "#EEF1F5"} strokeLinejoin="round" />
      {kind === "main" ? <circle cx={0} cy={top + 86} r={20} fill={S.navy} stroke={S.ink} strokeWidth={4} /> : <rect x={w / 2 - 38} y={top + 108} width={24} height={30} rx={3} fill={S.red} />}
      <rect x={-w / 2 + 3} y={bottom - 32} width={w - 6} height={28} rx={8} fill="rgba(0,0,0,0.06)" />
      {label ? (
        <text x={0} y={bottom - 44} textAnchor="middle" fontFamily={FONT.ui} fontWeight={700} fontSize={20} fill={S.ink}>
          {label}
        </text>
      ) : null}
    </g>
  );
};

export const Pax: React.FC<{ x: number; y: number; s?: number; dir?: number; pose: Pose; kind?: PaxKind; suit?: string; o?: number; label?: string }> = ({ x, y, s = 1, dir = 1, pose, kind = "email", suit = S.suit, o = 1, label }) => {
  const leg = (t: number, k: number, color: string) => {
    const kx = 120 * Math.cos(rad(t));
    const ky = -8 + 120 * Math.sin(rad(t));
    const ax = kx + 118 * Math.cos(rad(t + k));
    const ay = ky + 118 * Math.sin(rad(t + k));
    const d = { x: Math.cos(rad(t + k)), y: Math.sin(rad(t + k)) };
    const fx = ax + d.y * 40;
    const fy = ay - d.x * 40;
    return (
      <g>
        <path d={`M 0 -8 L ${kx} ${ky} L ${ax} ${ay}`} stroke={color} strokeWidth={40} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={`M ${ax} ${ay} L ${fx} ${fy}`} stroke={S.ink} strokeWidth={26} strokeLinecap="round" fill="none" />
      </g>
    );
  };
  const arm = (a: number, b: number, color: string) => {
    const sx = TORSO.shoulder.x;
    const sy = TORSO.shoulder.y;
    const ex = sx + 84 * Math.sin(rad(a));
    const ey = sy + 84 * Math.cos(rad(a));
    const hx = ex + 80 * Math.sin(rad(a + b));
    const hy = ey + 80 * Math.cos(rad(a + b));
    return (
      <g>
        <path d={`M ${sx} ${sy} L ${ex} ${ey} L ${hx} ${hy}`} stroke={color} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx={hx} cy={hy} r={17} fill={S.head} stroke={S.ink} strokeWidth={3} />
      </g>
    );
  };
  const farSuit = shade(suit, -0.22);
  return (
    <g transform={`translate(${x} ${y}) scale(${dir * s} ${s})`} opacity={o}>
      {leg(pose.t2, pose.k2, farSuit)}
      <g transform={`rotate(${pose.lean})`}>{arm(pose.b1, pose.b2, farSuit)}</g>
      <g transform={`rotate(${pose.lean})`}>
        <Torso kind={kind} label={label} />
        <g transform={`rotate(${pose.head} ${TORSO.head.x} ${TORSO.head.y + 40})`}>
          <circle cx={TORSO.head.x} cy={TORSO.head.y} r={TORSO.head.r} fill={S.head} stroke={S.ink} strokeWidth={5} />
          <path d={`M ${TORSO.head.x - 10} ${TORSO.head.y + 40} A 46 46 0 0 0 ${TORSO.head.x + 44} ${TORSO.head.y + 12}`} stroke={S.headShade} strokeWidth={10} fill="none" />
        </g>
      </g>
      {leg(pose.t1, pose.k1, suit)}
      <g transform={`rotate(${pose.lean})`}>{arm(pose.a1, pose.a2, suit)}</g>
    </g>
  );
};

export const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  const r = ch((n >> 16) & 255);
  const g = ch((n >> 8) & 255);
  const b = ch(n & 255);
  return `rgb(${r},${g},${b})`;
};

export const Seat: React.FC<{ x: number; y: number; s?: number; dir?: number; color?: string; part?: "back" | "front" | "all" }> = ({ x, y, s = 1, dir = 1, color = S.seat, part = "all" }) => {
  const deep = shade(color, -0.25);
  const light = shade(color, 0.22);
  return (
    <g transform={`translate(${x} ${y}) scale(${dir * s} ${s})`}>
      {part !== "front" ? (
        <>
          <path d="M -26 40 L -46 206 M 72 40 L 84 206" stroke={S.steel} strokeWidth={14} strokeLinecap="round" />
          <path d="M -70 206 L 104 206" stroke={S.steel} strokeWidth={10} strokeLinecap="round" />
          <path d="M -104 44 C -118 -80 -110 -224 -90 -332 Q -84 -356 -58 -354 L -30 -350 Q -8 -346 -12 -322 C -24 -220 -32 -90 -30 24 Z" fill={color} stroke={S.ink} strokeWidth={5} strokeLinejoin="round" />
          <path d="M -96 -40 C -100 -140 -96 -240 -82 -320" stroke={light} strokeWidth={10} fill="none" strokeLinecap="round" />
          <g transform="rotate(-6 -56 -312)">
            <rect x={-96} y={-352} width={76} height={74} rx={18} fill={S.cream} stroke={S.ink} strokeWidth={4} />
          </g>
          <rect x={-64} y={-98} width={128} height={22} rx={10} fill={deep} stroke={S.ink} strokeWidth={4} />
          <path d="M 44 -76 L 36 8" stroke={deep} strokeWidth={14} />
        </>
      ) : null}
      {part !== "back" ? (
        <>
          <rect x={-80} y={4} width={178} height={54} rx={22} fill={color} stroke={S.ink} strokeWidth={5} />
          <rect x={-62} y={12} width={140} height={12} rx={6} fill={light} />
        </>
      ) : null}
    </g>
  );
};

export const SeatAhead: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = S.seat }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 0 60 C -14 -80 -6 -230 14 -340 Q 20 -366 48 -364 L 120 -360 Q 150 -356 150 -320 L 150 60 Z" fill={color} stroke={S.ink} strokeWidth={5} strokeLinejoin="round" />
    <rect x={14} y={-250} width={110} height={150} rx={14} fill={shade(color, -0.2)} stroke={S.ink} strokeWidth={4} />
    <rect x={44} y={-240} width={50} height={16} rx={8} fill={S.plastic} />
    <path d="M 4 -20 C 30 -10 80 -10 150 -16" stroke={shade(color, -0.3)} strokeWidth={8} fill="none" />
  </g>
);

export const SeatRow: React.FC<{ y: number; xs: number[]; w?: number; color?: string }> = ({ y, xs, w = 300, color = S.seat }) => (
  <g>
    {xs.map((x, i) => (
      <g key={i} transform={`translate(${x} ${y})`}>
        <path d={`M ${-w / 2} 600 L ${-w / 2} 70 Q ${-w / 2} 0 ${-w / 2 + 70} 0 L ${w / 2 - 70} 0 Q ${w / 2} 0 ${w / 2} 70 L ${w / 2} 600 Z`} fill={color} stroke={S.ink} strokeWidth={6} />
        <path d={`M ${-w / 2 + 26} 600 L ${-w / 2 + 26} 90`} stroke={shade(color, 0.2)} strokeWidth={12} strokeLinecap="round" />
        <rect x={-w / 2 + 34} y={18} width={w - 68} height={110} rx={26} fill={S.cream} stroke={S.ink} strokeWidth={5} />
        <rect x={-w / 2 + 40} y={200} width={w - 80} height={170} rx={18} fill={shade(color, -0.2)} stroke={S.ink} strokeWidth={4} />
        <rect x={-34} y={214} width={68} height={18} rx={9} fill={S.plastic} />
      </g>
    ))}
  </g>
);

export const Floor: React.FC<{ y: number; w?: number; color?: string; dots?: boolean }> = ({ y, w = PW, color = "#5D6B80", dots = true }) => (
  <g>
    <rect x={0} y={y} width={w} height={PH - y} fill={color} />
    <rect x={0} y={y} width={w} height={10} fill={S.ink} />
    {Array.from({ length: Math.ceil(w / 46) }, (_, i) => (
      <g key={i}>
        <circle cx={i * 46 + 20} cy={y + 46} r={5} fill="rgba(255,255,255,0.18)" />
        <circle cx={i * 46 + 43} cy={y + 86} r={5} fill="rgba(255,255,255,0.12)" />
      </g>
    ))}
    {dots
      ? Array.from({ length: Math.ceil(w / 70) }, (_, i) => <rect key={`l${i}`} x={i * 70 + 14} y={y + 20} width={36} height={10} rx={5} fill="#7FE0A6" opacity={0.9} />)
      : null}
  </g>
);

export const Wall: React.FC<{ color?: string; y0?: number; y1?: number; w?: number }> = ({ color = S.wall, y0 = 420, y1 = 1400, w = PW }) => (
  <g>
    <rect x={0} y={y0} width={w} height={y1 - y0} fill={color} />
    <rect x={0} y={y0} width={w} height={y1 - y0} fill="url(#scWallShade)" />
  </g>
);

export const Defs: React.FC = () => (
  <defs>
    <linearGradient id="scWallShade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="rgba(255,255,255,0.25)" />
      <stop offset="1" stopColor="rgba(0,0,0,0.08)" />
    </linearGradient>
    <linearGradient id="scSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={S.skyDeep} />
      <stop offset="1" stopColor="#DCEEF8" />
    </linearGradient>
    <linearGradient id="scSlide" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#F8D15A" />
      <stop offset="1" stopColor={S.yellow} />
    </linearGradient>
    <linearGradient id="scSea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={S.sea} />
      <stop offset="1" stopColor={S.seaDeep} />
    </linearGradient>
  </defs>
);

export const Window: React.FC<{ x: number; y: number; w?: number; h?: number; f: number; shut?: number }> = ({ x, y, w = 200, h = 290, f, shut = 0 }) => {
  const cloud = ((f * 1.2) % (w + 260)) - 130;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-18} y={-18} width={w + 36} height={h + 36} rx={(w + 36) / 2} fill={S.wallDeep} stroke={S.ink} strokeWidth={5} />
      <clipPath id={`win${x}${y}`}>
        <rect x={0} y={0} width={w} height={h} rx={w / 2} />
      </clipPath>
      <g clipPath={`url(#win${x}${y})`}>
        <rect x={0} y={0} width={w} height={h} fill="url(#scSky)" />
        <g transform={`translate(${cloud} ${h * 0.55})`}>
          <ellipse cx={0} cy={0} rx={70} ry={26} fill="#FFFFFF" />
          <ellipse cx={40} cy={-18} rx={44} ry={28} fill="#FFFFFF" />
          <ellipse cx={-34} cy={-10} rx={34} ry={22} fill="#FFFFFF" />
        </g>
        <rect x={0} y={0} width={w} height={h * shut} fill={S.plastic} />
      </g>
      <rect x={0} y={0} width={w} height={h} rx={w / 2} fill="none" stroke={S.ink} strokeWidth={5} />
    </g>
  );
};

export const Bins: React.FC<{ y?: number; w?: number; hatches?: { x: number; open: number }[] }> = ({ y = 420, w = PW, hatches = [] }) => (
  <g>
    <rect x={0} y={y} width={w} height={130} fill="#D5DCE3" />
    <rect x={0} y={y + 118} width={w} height={24} fill="#B9C3CE" stroke={S.ink} strokeWidth={4} />
    {Array.from({ length: Math.ceil(w / 330) + 1 }, (_, i) => (
      <path key={i} d={`M ${i * 330 + 6} ${y} L ${i * 330 + 6} ${y + 118}`} stroke="rgba(27,37,56,0.25)" strokeWidth={4} />
    ))}
    {hatches.map((h, i) => (
      <g key={i}>
        <rect x={h.x - 60} y={y + 142} width={120} height={14} fill={S.ink} />
        <g transform={`rotate(${h.open * 70} ${h.x - 60} ${y + 142})`}>
          <rect x={h.x - 60} y={y + 138} width={120} height={12} rx={3} fill="#C3CCD6" stroke={S.ink} strokeWidth={3} />
        </g>
      </g>
    ))}
  </g>
);

export const Mask: React.FC<{ from: { x: number; y: number }; at: { x: number; y: number }; s?: number; sway?: number; strap?: { x: number; y: number; r: number } | null }> = ({ from, at, s = 1, sway = 0, strap = null }) => (
  <g>
    <path d={`M ${from.x} ${from.y} Q ${(from.x + at.x) / 2 + sway * 40} ${(from.y + at.y) / 2} ${at.x} ${at.y - 18 * s}`} stroke="#F1EDE2" strokeWidth={6 * s} fill="none" strokeLinecap="round" />
    <path d={`M ${from.x} ${from.y} Q ${(from.x + at.x) / 2 + sway * 40} ${(from.y + at.y) / 2} ${at.x} ${at.y - 18 * s}`} stroke={S.ink} strokeWidth={1.5 * s} fill="none" opacity={0.5} />
    {strap ? <ellipse cx={strap.x} cy={strap.y} rx={strap.r * 1.02} ry={strap.r * 0.42} fill="none" stroke={S.ink} strokeWidth={5 * s} transform={`rotate(-12 ${strap.x} ${strap.y})`} /> : null}
    <g transform={`translate(${at.x} ${at.y}) scale(${s})`}>
      <path d="M -30 -22 L 30 -22 L 22 20 Q 0 32 -22 20 Z" fill={S.yellow} stroke={S.ink} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -24 -12 L 24 -12" stroke={S.yellowDeep} strokeWidth={6} />
      <ellipse cx={0} cy={-22} rx={30} ry={7} fill="#FFE07A" stroke={S.ink} strokeWidth={4} />
    </g>
  </g>
);

export const Tag: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; ink?: string; rot?: number; s?: number; o?: number; ring?: number; ringColor?: string; hole?: boolean }> = ({ x, y, text, size = 46, color = S.yellow, ink = S.ink, rot = 0, s = 1, o = 1, ring = 0, ringColor = S.red, hole = true }) => {
  const w = text.length * size * 0.56 + (hole ? 110 : 64);
  const h = size * 1.9;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <rect x={6} y={10} width={w} height={h} rx={16} fill="rgba(10,14,24,0.22)" />
      <path d={`M 0 ${h / 2} L 30 0 L ${w} 0 Q ${w} 0 ${w} 0 L ${w} ${h} L 30 ${h} Z`} fill={color} stroke={S.ink} strokeWidth={5} strokeLinejoin="round" />
      {hole ? <circle cx={34} cy={h / 2} r={10} fill="none" stroke={S.ink} strokeWidth={4} /> : null}
      <text x={hole ? 62 : 36} y={h / 2 + size * 0.36} fontFamily={FONT.ui} fontWeight={700} fontSize={size} fill={ink} letterSpacing="-0.01em">
        {text}
      </text>
      {ring > 0 ? <rect x={-14} y={-14} width={w + 28} height={h + 28} rx={26} fill="none" stroke={ringColor} strokeWidth={9} opacity={Math.min(1, ring * 2)} transform={`translate(${(w / 2) * (1 - ring)} ${(h / 2) * (1 - ring)}) scale(${ring})`} /> : null}
    </g>
  );
};

export const tagWidth = (text: string, size = 46, hole = true) => text.length * size * 0.56 + (hole ? 110 : 64);

export const Arrow: React.FC<{ d: string; p: number; color?: string; w?: number; head?: { x: number; y: number; rot: number } }> = ({ d, p, color = S.green, w = 18, head }) => (
  <g>
    <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    {head && p > 0.92 ? (
      <g transform={`translate(${head.x} ${head.y}) rotate(${head.rot}) scale(${Math.min(1, (p - 0.92) / 0.08)})`}>
        <path d={`M ${w * 2.2} 0 L ${-w * 0.6} ${-w * 1.9} L ${-w * 0.6} ${w * 1.9} Z`} fill={color} strokeLinejoin="round" />
      </g>
    ) : null}
  </g>
);

export const slidePath = (from: { x: number; y: number }, to: { x: number; y: number }) => {
  const mx = (from.x + to.x) / 2 + 30;
  const my = (from.y + to.y) / 2 + 40;
  return (t: number) => {
    const u = 1 - t;
    const x = u * u * from.x + 2 * u * t * mx + t * t * to.x;
    const y = u * u * from.y + 2 * u * t * my + t * t * to.y;
    const dx = 2 * u * (mx - from.x) + 2 * t * (to.x - mx);
    const dy = 2 * u * (my - from.y) + 2 * t * (to.y - my);
    const l = Math.hypot(dx, dy) || 1;
    return { x, y, nx: -dy / l, ny: dx / l };
  };
};

export const Slide: React.FC<{ from: { x: number; y: number }; to: { x: number; y: number }; w0?: number; w1?: number }> = ({ from, to, w0 = 150, w1 = 220 }) => {
  const at = slidePath(from, to);
  const n = 24;
  const side = (k: number, off = 0) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      const p = at(t);
      const hw = (w0 + (w1 - w0) * t) / 2 + off;
      return [p.x + p.nx * hw * k, p.y + p.ny * hw * k] as const;
    });
  const line = (pts: readonly (readonly [number, number])[]) => pts.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const left = side(-1);
  const right = side(1);
  const bed = `${line(left)} ${line([...right].reverse()).replace("M", "L")} Z`;
  const lanes = side(-1, -38);
  const lanes2 = side(1, -38);
  return (
    <g>
      <path d={bed} fill="rgba(10,20,30,0.28)" transform="translate(18 26)" />
      <path d={bed} fill="#FBE3A0" stroke={S.ink} strokeWidth={5} strokeLinejoin="round" />
      <path d={line(lanes)} stroke="rgba(198,143,23,0.55)" strokeWidth={5} fill="none" />
      <path d={line(lanes2)} stroke="rgba(198,143,23,0.55)" strokeWidth={5} fill="none" />
      <path d={line(left)} stroke={S.yellowDeep} strokeWidth={36} fill="none" strokeLinecap="round" />
      <path d={line(left)} stroke={S.yellow} strokeWidth={24} fill="none" strokeLinecap="round" />
      <path d={line(left)} stroke="#FFE9A8" strokeWidth={8} fill="none" strokeLinecap="round" transform="translate(-4 -6)" />
      <path d={line(right)} stroke={S.yellowDeep} strokeWidth={36} fill="none" strokeLinecap="round" />
      <path d={line(right)} stroke={S.yellow} strokeWidth={24} fill="none" strokeLinecap="round" />
      <path d={line(right)} stroke="#FFE9A8" strokeWidth={8} fill="none" strokeLinecap="round" transform="translate(-4 -6)" />
    </g>
  );
};

export const Raft: React.FC<{ x: number; y: number; w?: number; label?: string; bob?: number; part: "back" | "front" }> = ({ x, y, w = 520, label = "SPAM", bob = 0, part }) => (
  <g transform={`translate(${x} ${y + bob})`}>
    {part === "back" ? (
      <>
        <ellipse cx={0} cy={44} rx={w / 2 + 30} ry={48} fill="rgba(0,0,0,0.25)" />
        <ellipse cx={0} cy={0} rx={w / 2} ry={64} fill={S.redDeep} stroke={S.ink} strokeWidth={5} />
        <ellipse cx={0} cy={-14} rx={w / 2 - 50} ry={34} fill="#6E140D" />
      </>
    ) : (
      <>
    <path d={`M ${-w / 2} 0 Q ${-w / 2} 90 0 96 Q ${w / 2} 90 ${w / 2} 0`} fill={S.red} stroke={S.ink} strokeWidth={5} />
    <text x={0} y={78} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={76} fill={S.cream} letterSpacing="0.02em">
      {label}
    </text>
      </>
    )}
  </g>
);

export const Sea: React.FC<{ y: number; f: number; tint?: string }> = ({ y, f, tint = "url(#scSea)" }) => (
  <g>
    <rect x={0} y={y} width={PW} height={PH - y} fill={tint} />
    {Array.from({ length: 6 }, (_, r) =>
      Array.from({ length: 6 }, (_, i) => {
        const xx = ((i * 190 + r * 70 + f * (0.6 + r * 0.1)) % 1140) - 70;
        return <path key={`${r}-${i}`} d={`M ${xx} ${y + 40 + r * 70} q 24 -14 48 0 q 24 14 48 0`} stroke="rgba(255,255,255,0.28)" strokeWidth={5} fill="none" strokeLinecap="round" />;
      }),
    )}
  </g>
);

export const Fuselage: React.FC<{ y: number; door: { x: number; w: number; open: number }; label?: string; ring?: number }> = ({ y, door, label, ring = 0 }) => (
  <g>
    <path d={`M -40 ${y} L ${PW + 40} ${y} L ${PW + 40} ${y + 330} Q ${PW / 2} ${y + 380} -40 ${y + 330} Z`} fill="#F4F6F8" stroke={S.ink} strokeWidth={5} />
    <path d={`M -40 ${y + 236} Q ${PW / 2} ${y + 272} ${PW + 40} ${y + 236}`} stroke={S.navy} strokeWidth={26} fill="none" />
    <path d={`M -40 ${y + 270} Q ${PW / 2} ${y + 306} ${PW + 40} ${y + 270}`} stroke={S.red} strokeWidth={10} fill="none" />
    {[480, 620, 760, 900].map((wx) => (
      <rect key={wx} x={wx} y={y + 92} width={64} height={86} rx={32} fill={S.skyDeep} stroke={S.ink} strokeWidth={4} />
    ))}
    <rect x={door.x} y={y + 40} width={door.w} height={300} rx={34} fill="#1E2634" stroke={S.ink} strokeWidth={5} />
    <rect x={door.x + 18} y={y + 60} width={door.w - 36} height={260} rx={24} fill="#3A4558" />
    <g transform={`translate(${door.x + door.w} ${y + 40}) skewY(${-8 * door.open}) scale(${1 - 0.55 * door.open} 1)`}>
      <rect x={0} y={0} width={door.w} height={300} rx={34} fill="#E7EBEF" stroke={S.ink} strokeWidth={5} />
      <rect x={door.w / 2 - 30} y={140} width={60} height={20} rx={10} fill={S.steel} />
    </g>
    {label ? (
      <g>
        <rect x={door.x - 10} y={y - 6} width={tagWidth(label, 44, false) - 4} height={70} rx={12} fill={S.navy} stroke={S.ink} strokeWidth={4} />
        <text x={door.x + 20} y={y + 44} fontFamily={FONT.ui} fontWeight={700} fontSize={44} fill={S.cream}>
          {label}
        </text>
        {ring > 0 ? <rect x={door.x - 28} y={y - 24} width={tagWidth(label, 44, false) + 32} height={106} rx={24} fill="none" stroke={S.red} strokeWidth={9} opacity={Math.min(1, ring * 2)} /> : null}
      </g>
    ) : null}
  </g>
);

export const Sun: React.FC<{ x: number; y: number; r?: number; p: number; f: number }> = ({ x, y, r = 56, p, f }) => (
  <g transform={`translate(${x} ${y + (1 - p) * 90})`} opacity={Math.min(1, p * 2)}>
    <g transform={`rotate(${f * 0.6})`}>
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={-7} y={-r - 34} width={14} height={24} rx={7} fill={S.yellowDeep} transform={`rotate(${i * 36})`} />
      ))}
    </g>
    <circle r={r} fill={S.yellow} stroke={S.ink} strokeWidth={5} />
  </g>
);

export const Check: React.FC<{ x: number; y: number; r?: number; p: number; color?: string }> = ({ x, y, r = 56, p, color = S.green }) =>
  p > 0 ? (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <circle r={r} fill={color} stroke={S.cream} strokeWidth={8} />
      <path d={`M ${-r * 0.42} ${r * 0.04} L ${-r * 0.1} ${r * 0.36} L ${r * 0.46} ${-r * 0.36}`} fill="none" stroke={S.cream} strokeWidth={r * 0.24} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ) : null;

export const MiniEnv: React.FC<{ x: number; y: number; s?: number; color?: string; o?: number }> = ({ x, y, s = 1, color = S.white, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-24} y={-17} width={48} height={34} rx={5} fill={color} stroke={S.ink} strokeWidth={4} />
    <path d="M -22 -15 L 0 4 L 22 -15" fill="none" stroke={S.ink} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

export const FloorPlan: React.FC<{ x: number; y: number; w: number; exits: { y: number; lit: number }[]; f: number }> = ({ x, y, w, exits, f }) => {
  const h = 1400;
  const aisleL = x + w / 2 - 36;
  const rows: number[] = [];
  for (let ry = y + 230; ry < y + h; ry += 92) {
    if (exits.some((e) => Math.abs(e.y - ry - 26) < 70)) continue;
    rows.push(ry);
  }
  return (
    <g>
      <path d={`M ${x} ${y + 260} Q ${x} ${y} ${x + w / 2} ${y - 10} Q ${x + w} ${y} ${x + w} ${y + 260} L ${x + w} ${y + h} L ${x} ${y + h} Z`} fill="#EEF1F4" stroke={S.ink} strokeWidth={6} />
      <path d={`M ${x + w / 2 - 60} ${y + 90} Q ${x + w / 2} ${y + 50} ${x + w / 2 + 60} ${y + 90}`} stroke={S.ink} strokeWidth={6} fill="none" />
      {rows.map((ry) => (
        <g key={ry}>
          {[x + 24, x + 82, aisleL + 92, aisleL + 150].map((sx) => (
            <rect key={sx} x={sx} y={ry} width={52} height={56} rx={12} fill={S.seat} stroke={S.ink} strokeWidth={3} />
          ))}
        </g>
      ))}
      {Array.from({ length: 34 }, (_, i) => (
        <circle key={i} cx={x + w / 2 + 6} cy={y + 180 + i * 38} r={6} fill={S.green} opacity={0.35 + 0.65 * (0.5 + 0.5 * Math.sin(i * 0.9 - f * 0.18))} />
      ))}
      {exits.map((e, i) => (
        <g key={i}>
          <rect x={x + w - 8} y={e.y - 40} width={16} height={80} fill={e.lit > 0.5 ? S.green : S.cream} stroke={S.ink} strokeWidth={4} />
          <rect x={x - 8} y={e.y - 40} width={16} height={80} fill={S.cream} stroke={S.ink} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

export const ExitSign: React.FC<{ x: number; y: number; domain: string; p: number; named: number; w?: number; head?: string; color?: string; strike?: number }> = ({ x, y, domain, p, named, w = 500, head = "EXIT", color = S.green, strike = 0 }) => (
  <div style={{ ...abs(x, y, w, 196), opacity: Math.min(1, p * 2), transform: `translateX(${(1 - p) * 30}px)` }}>
    <div style={abs(10, 14, w, 196, { background: "rgba(10,14,24,0.2)", borderRadius: 22 })} />
    <div style={abs(0, 0, w, 196, { background: S.cream, border: `6px solid ${S.ink}`, borderRadius: 22, boxSizing: "border-box", overflow: "hidden" })}>
      <div style={{ height: 92, background: color, display: "flex", alignItems: "center", gap: 20, padding: "0 26px" }}>
        <svg width={64} height={64} viewBox="0 0 64 64">
          <circle cx={38} cy={10} r={8} fill={S.cream} />
          <path d="M 34 22 L 24 40 L 36 46 L 30 62 M 30 30 L 46 36 L 54 30 M 24 40 L 12 38 M 34 22 L 20 26 L 12 34" stroke={S.cream} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
        <div style={{ fontFamily: FONT.display, fontWeight: 780, fontSize: 64, color: S.cream, letterSpacing: "0.02em", lineHeight: 1 }}>{head}</div>
      </div>
      <div style={{ position: "relative", height: 92, display: "flex", alignItems: "center", padding: "0 26px", fontFamily: FONT.ui, fontWeight: 700, fontSize: 46, color: shade(color, -0.3), letterSpacing: "-0.015em", opacity: Math.min(1, named * 1.5), transform: `translateY(${(1 - named) * 14}px)` }}>
        {domain}
        {strike > 0 ? <div style={abs(18, 42, (domain.length * 46 * 0.56 + 20) * strike, 8, { background: color, borderRadius: 4 })} /> : null}
      </div>
    </div>
  </div>
);

export const WarmMeter: React.FC<{ p: number; x: number; y: number; w: number }> = ({ p, x, y, w }) => (
  <div style={abs(x, y, w, 110)}>
    <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 46, color: S.ink, letterSpacing: "-0.01em" }}>Warm-up</div>
    <div style={abs(250, 4, w - 250, 56, { borderRadius: 28, background: "#DDE2E8", border: `5px solid ${S.ink}`, boxSizing: "border-box", overflow: "hidden" })}>
      <div style={{ width: `${p * 100}%`, height: "100%", background: "linear-gradient(90deg, #8DBFE6 0%, #F5C54A 60%, #F08A3A 100%)", backgroundSize: `${(w - 250) * 1}px 100%` }} />
    </div>
    {[0.25, 0.5, 0.75].map((t) => (
      <div key={t} style={abs(250 + (w - 250) * t, 0, 4, 64, { background: S.ink, opacity: 0.35 })} />
    ))}
  </div>
);

export const ReplyCard: React.FC<{ name: string; initials: string; subject: string; body: string; w?: number; tick?: number }> = ({ name, initials, subject, body, w = 880, tick = 0 }) => (
  <div style={{ position: "relative", width: w }}>
    <div style={abs(14, 22, w, 400, { background: "rgba(10,14,24,0.3)", filter: "blur(12px)", borderRadius: 22 })} />
    <div style={{ position: "relative", background: S.white, borderRadius: 22, border: `6px solid ${S.ink}`, overflow: "hidden" }}>
      <div style={{ height: 20, background: S.green }} />
      <div style={{ padding: "30px 40px 40px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 100, height: 100, borderRadius: 50, background: S.navy, color: S.cream, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 720, fontSize: 44 }}>{initials}</div>
          <div>
            <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 56, letterSpacing: "-0.035em", color: S.ink, lineHeight: 1.05 }}>{name}</div>
            <div style={{ fontFamily: FONT.display, fontWeight: 520, fontSize: 40, letterSpacing: "-0.02em", color: S.inkSoft, lineHeight: 1.25 }}>{subject}</div>
          </div>
        </div>
        <div style={{ marginTop: 26, fontFamily: FONT.display, fontWeight: 680, fontSize: 84, letterSpacing: "-0.045em", lineHeight: 1.04, color: S.ink }}>{body}</div>
      </div>
    </div>
    {tick > 0 ? (
      <svg width={140} height={140} viewBox="-70 -70 140 140" style={{ position: "absolute", right: -34, top: -44, transform: `scale(${tick})` }}>
        <circle r={60} fill={S.green} stroke={S.cream} strokeWidth={8} />
        <path d="M -26 2 L -6 24 L 30 -24" fill="none" stroke={S.cream} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ) : null}
  </div>
);

export const SafetyChecks: React.FC<{ rows: number[]; warm: number; secure: number; w?: number }> = ({ rows, warm, secure, w = 900 }) => {
  const names = [DOMAIN.try, DOMAIN.get, DOMAIN.email];
  const row: CSSProperties = { display: "flex", alignItems: "center", justifyContent: "space-between", height: 104, borderBottom: "4px solid rgba(27,37,56,0.12)" };
  const name: CSSProperties = { fontFamily: FONT.ui, fontWeight: 700, fontSize: 48, letterSpacing: "-0.02em", color: S.ink };
  const pill = (p: number, color: string): CSSProperties => ({ fontFamily: FONT.display, fontWeight: 680, fontSize: 42, color: S.cream, background: color, borderRadius: 40, padding: "6px 28px 10px", transform: `scale(${0.6 + 0.4 * p})`, opacity: p, whiteSpace: "nowrap" });
  return (
    <div style={{ width: w }}>
      {names.map((n, i) => (
        <div key={n} style={row}>
          <div style={name}>{n}</div>
          <div style={pill(rows[i] ?? 0, S.green)}>Healthy</div>
        </div>
      ))}
      <div style={row}>
        <div style={name}>Warm-up</div>
        <div style={{ width: 136, height: 74, borderRadius: 37, background: warm > 0.5 ? S.green : "#BFC5CE", position: "relative", border: `4px solid ${S.ink}`, boxSizing: "border-box" }}>
          <div style={{ position: "absolute", top: 5, left: 6 + 58 * warm, width: 56, height: 56, borderRadius: 28, background: S.white, boxShadow: "0 3px 6px rgba(0,0,0,0.25)" }} />
        </div>
      </div>
      <div style={{ ...row, borderBottom: "none" }}>
        <div style={name}>{DOMAIN.main}</div>
        <div style={{ ...pill(secure, S.navy), display: "flex", alignItems: "center", gap: 12 }}>
          <svg width={34} height={40} viewBox="0 0 34 40">
            <path d="M 17 2 L 32 8 L 32 20 Q 32 32 17 38 Q 2 32 2 20 L 2 8 Z" fill={S.cream} />
          </svg>
          Secured
        </div>
      </div>
    </div>
  );
};

export const BrandLogo: React.FC<{ width?: number; variant?: "white" | "color" }> = ({ width = 380, variant = "white" }) => <Img src={staticFile(`logos/mailinfra-logo-${variant}.svg`)} style={{ width }} />;

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const CardCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1196 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ background: S.navyDeep, border: `4px solid ${S.cream}`, borderRadius: 22, padding: "8px 32px 14px", boxShadow: "10px 16px 30px rgba(0,0,0,0.35)" }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 620, fontSize: 58, lineHeight: 1.16, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? S.cream : "rgba(255,249,236,0.42)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
