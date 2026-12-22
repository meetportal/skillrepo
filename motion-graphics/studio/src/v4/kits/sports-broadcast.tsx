import React from "react";
import { AbsoluteFill, random } from "remotion";
import { C, SANS } from "../../lib/brand";
import { Logo } from "../../lib/logo";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";

export const TILT = 26;
export const PITCH = { x0: 40, x1: 1040, y0: 150, y1: 2850 };
export const MID_Y = (PITCH.y0 + PITCH.y1) / 2;
export const GRASS = "#2E8B3E";
export const GRASS_DARK = "#267A35";
export const LINE = "rgba(255,255,255,0.92)";
export const TELE = "#FFE03A";
export const BUG = "#0F1626";
export const HOME = "#E0453A";
export const AWAY = C.brandBlue;
export const GOOD = "#2FCB8B";
export const BAD = "#F0465A";

export type Pt = [number, number];
type Shot = { at: number; x: number; y: number; s: number; dur?: number };

export const camShot = (f: number, shots: Shot[]) => {
  let cur = shots[0] ?? { at: 0, x: 540, y: 1500, s: 1 };
  let prev = cur;
  for (const s of shots) {
    if (f >= s.at) {
      prev = cur;
      cur = s;
    }
  }
  const p = inOut(lin(f, cur.at, cur.at + (cur.dur ?? 24)));
  return { x: prev.x + (cur.x - prev.x) * p, y: prev.y + (cur.y - prev.y) * p, s: prev.s + (cur.s - prev.s) * p };
};

export const follow = (pt: Pt, s: number, lead = 0) => ({ x: pt[0] * 0.55 + 540 * 0.45, y: pt[1] - lead, s });

export const along = (pts: Pt[], u: number): Pt => {
  if (pts.length === 1) return pts[0] ?? [0, 0];
  const lens: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i] ?? [0, 0];
    const b = pts[i + 1] ?? [0, 0];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    lens.push(l);
    total += l;
  }
  let d = clamp(u) * total;
  for (let i = 0; i < lens.length; i++) {
    const l = lens[i] ?? 0;
    const a = pts[i] ?? [0, 0];
    const b = pts[i + 1] ?? [0, 0];
    if (d <= l || i === lens.length - 1) {
      const k = l === 0 ? 0 : clamp(d / l);
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    }
    d -= l;
  }
  return pts[pts.length - 1] ?? [0, 0];
};

export const Broadcast: React.FC<{ cam: { x: number; y: number; s: number }; shake?: number; f: number; children: React.ReactNode }> = ({ cam, shake = 0, f, children }) => {
  const dx = shake ? (random(`bx${f}`) - 0.5) * 2 * shake : 0;
  const dy = shake ? (random(`by${f}`) - 0.5) * 2 * shake : 0;
  return (
    <AbsoluteFill style={{ background: "#0B1410", overflow: "hidden", perspective: 2400, perspectiveOrigin: "540px 900px" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, transformStyle: "preserve-3d", transformOrigin: "0 0", transform: `translate(${540 + dx}px, ${1000 + dy}px) rotateX(${TILT}deg) scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)` }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

export const Stand: React.FC<{ f: number; boards?: string[] }> = ({ f, boards = ["MATCH DAY", "COLD EMAIL CUP", "LIVE", "COLD EMAIL CUP"] }) => {
  const W0 = -1400;
  const H0 = -1600;
  const ring = { x0: PITCH.x0 - 150, x1: PITCH.x1 + 150, y0: PITCH.y0 - 190, y1: PITCH.y1 + 190 };
  const board = (x: number, y: number, w: number, i: number, rot: number) => (
    <div key={`${x}-${y}`} style={{ position: "absolute", left: x, top: y, width: w, height: 70, transform: `rotate(${rot}deg)`, transformOrigin: "0 0", background: i % 2 ? "#14213A" : "#F2F4F8", color: i % 2 ? "#FFFFFF" : "#14213A", fontFamily: SANS, fontWeight: 900, fontSize: 36, letterSpacing: "0.1em", whiteSpace: "nowrap", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 0 rgba(0,0,0,0.25)" }}>
      {boards[i % boards.length]}
    </div>
  );
  return (
    <>
      <div style={{ position: "absolute", left: W0, top: H0, width: 3880, height: 6200, background: "linear-gradient(180deg, #2A3A58 0%, #16213A 22%, #111A2A 60%)" }}>
        <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
          <filter id="crowd">
            <feTurbulence type="fractalNoise" baseFrequency="0.16" numOctaves={1} seed={Math.floor(f / 8) % 3} />
            <feColorMatrix values="0.9 0 0 0 -0.1  0.6 0 0 0 -0.05  0.4 0.3 0.6 0 -0.05  0 0 0 -2.6 1.35" />
          </filter>
          <rect width="100%" height="100%" filter="url(#crowd)" opacity={0.45} />
        </svg>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(180deg, rgba(0,0,0,0.35) 0 6px, transparent 6px 46px)" }} />
      </div>
      <div style={{ position: "absolute", left: ring.x0 - 60, top: ring.y0 - 60, width: ring.x1 - ring.x0 + 120, height: ring.y1 - ring.y0 + 120, background: "#2A2F38" }} />
      <div style={{ position: "absolute", left: ring.x0, top: ring.y0, width: ring.x1 - ring.x0, height: ring.y1 - ring.y0, background: "#23793A" }} />
      {[0, 1, 2].map((i) => board(PITCH.x0 - 40 + i * 360, ring.y0 - 50, 330, i, 0))}
      {[0, 1, 2].map((i) => board(PITCH.x0 - 40 + i * 360, ring.y1 - 20, 330, i + 1, 0))}
      {Array.from({ length: 8 }, (_, i) => board(ring.x0 - 20, PITCH.y0 + i * 340, 320, i, 90))}
      {Array.from({ length: 8 }, (_, i) => board(ring.x1 + 90, PITCH.y0 + i * 340, 320, i + 1, 90))}
    </>
  );
};

export const Pitch: React.FC = () => {
  const w = PITCH.x1 - PITCH.x0;
  const h = PITCH.y1 - PITCH.y0;
  const stripes = 18;
  const box = { w: 640, d: 300 };
  const six = { w: 300, d: 100 };
  return (
    <div style={{ position: "absolute", left: PITCH.x0 - 120, top: PITCH.y0 - 120, width: w + 240, height: h + 240 }}>
      <div style={{ position: "absolute", inset: 0, background: `repeating-linear-gradient(180deg, ${GRASS} 0 ${h / stripes}px, ${GRASS_DARK} ${h / stripes}px ${(2 * h) / stripes}px)` }} />
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.5 }}>
        <filter id="turf">
          <feTurbulence type="fractalNoise" baseFrequency="0.5 0.9" numOctaves={2} seed={3} />
          <feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.45  0 0 0 0 0.2  0 0 0 -1.2 1.1" />
        </filter>
        <rect width="100%" height="100%" filter="url(#turf)" />
      </svg>
      <svg width={w + 240} height={h + 240} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g transform="translate(120 120)" fill="none" stroke={LINE} strokeWidth={8}>
          <rect x={0} y={0} width={w} height={h} />
          <line x1={0} y1={h / 2} x2={w} y2={h / 2} />
          <circle cx={w / 2} cy={h / 2} r={150} />
          <circle cx={w / 2} cy={h / 2} r={8} fill={LINE} />
          <rect x={(w - box.w) / 2} y={0} width={box.w} height={box.d} />
          <rect x={(w - six.w) / 2} y={0} width={six.w} height={six.d} />
          <path d={`M ${w / 2 - 120} ${box.d} A 150 150 0 0 0 ${w / 2 + 120} ${box.d}`} />
          <rect x={(w - box.w) / 2} y={h - box.d} width={box.w} height={box.d} />
          <rect x={(w - six.w) / 2} y={h - six.d} width={six.w} height={six.d} />
          <path d={`M ${w / 2 - 120} ${h - box.d} A 150 150 0 0 1 ${w / 2 + 120} ${h - box.d}`} />
          <circle cx={w / 2} cy={210} r={7} fill={LINE} />
          <circle cx={w / 2} cy={h - 210} r={7} fill={LINE} />
        </g>
      </svg>
    </div>
  );
};

export const Upright: React.FC<{ x: number; y: number; z?: number; scale?: number; rot?: number; children: React.ReactNode }> = ({ x, y, z = 0, scale = 1, rot = 0, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transformStyle: "preserve-3d" }}>
    <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `rotateX(${-TILT}deg) translateY(${-z}px) scale(${scale}) rotate(${rot}deg)` }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: "translate(-50%, -100%)" }}>{children}</div>
    </div>
  </div>
);

export const Shadow: React.FC<{ x: number; y: number; w?: number; o?: number }> = ({ x, y, w = 90, o = 0.35 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.18, width: w, height: w * 0.36, borderRadius: "50%", background: `radial-gradient(ellipse, rgba(0,0,0,${o}) 0%, rgba(0,0,0,0) 70%)` }} />
);

export type Pose = "run" | "stand" | "trip" | "down" | "jump" | "kick";

export const Player: React.FC<{ x: number; y: number; kit: string; trim?: string; f: number; pose?: Pose; speed?: number; fall?: number; facing?: "up" | "down"; scale?: number; badge?: string }> = ({ x, y, kit, trim = "#FFFFFF", f, pose = "run", speed = 1, fall = 0, facing = "up", scale = 1, badge }) => {
  const ph = Math.sin(f * 0.55 * speed);
  const legA = pose === "run" ? ph * 34 : pose === "kick" ? -50 : 0;
  const legB = pose === "run" ? -ph * 34 : 0;
  const armA = pose === "run" ? -ph * 40 : pose === "jump" ? -150 : 10;
  const armB = pose === "run" ? ph * 40 : pose === "jump" ? 150 : -10;
  const bob = pose === "run" ? Math.abs(ph) * 8 : pose === "jump" ? Math.abs(Math.sin(f * 0.3)) * 50 : 0;
  const rot = pose === "trip" || pose === "down" ? fall * 82 : 0;
  const skin = "#C98E6A";
  return (
    <>
      <Shadow x={x} y={y} w={110 * scale} o={0.4} />
      <Upright x={x} y={y} z={bob} scale={scale} rot={rot}>
        <svg width={120} height={210} viewBox="0 0 120 210" style={{ overflow: "visible", filter: "drop-shadow(0 6px 6px rgba(0,0,0,0.35))" }}>
          <g transform={`rotate(${legA} 48 128)`}>
            <rect x={40} y={126} width={16} height={66} rx={7} fill={skin} />
            <rect x={39} y={150} width={18} height={30} rx={6} fill={kit} />
            <rect x={36} y={186} width={24} height={14} rx={6} fill="#141414" />
          </g>
          <g transform={`rotate(${legB} 72 128)`}>
            <rect x={64} y={126} width={16} height={66} rx={7} fill={skin} />
            <rect x={63} y={150} width={18} height={30} rx={6} fill={kit} />
            <rect x={60} y={186} width={24} height={14} rx={6} fill="#141414" />
          </g>
          <rect x={36} y={112} width={48} height={30} rx={8} fill="#1B1E26" />
          <g transform={`rotate(${armA} 32 62)`}>
            <rect x={22} y={58} width={15} height={56} rx={7} fill={skin} />
            <rect x={21} y={56} width={17} height={22} rx={6} fill={kit} />
          </g>
          <g transform={`rotate(${armB} 88 62)`}>
            <rect x={83} y={58} width={15} height={56} rx={7} fill={skin} />
            <rect x={82} y={56} width={17} height={22} rx={6} fill={kit} />
          </g>
          <path d="M34 60 Q60 50 86 60 L84 118 L36 118 Z" fill={kit} />
          <path d="M34 60 Q60 50 86 60 L86 70 Q60 60 34 70 Z" fill={trim} opacity={0.9} />
          <rect x={56} y={66} width={8} height={52} fill={trim} opacity={0.35} />
          {badge ? <text x={60} y={104} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={26} fill={trim}>{badge}</text> : null}
          <rect x={54} y={40} width={12} height={14} fill={skin} />
          <circle cx={60} cy={30} r={20} fill={skin} />
          {facing === "up" ? <path d="M40 30 Q40 6 60 8 Q80 6 80 30 Q72 22 60 24 Q48 22 40 30 Z" fill="#2A1C14" /> : <path d="M40 24 Q42 6 60 8 Q78 6 80 24 Q70 16 60 18 Q50 16 40 24 Z" fill="#2A1C14" />}
          {facing === "up" ? <path d="M40 28 Q60 54 80 28 L80 36 Q60 50 40 36 Z" fill="#2A1C14" opacity={0.85} /> : null}
        </svg>
      </Upright>
    </>
  );
};

export const Ball: React.FC<{ x: number; y: number; z?: number; f: number; scale?: number }> = ({ x, y, z = 0, f, scale = 1 }) => (
  <>
    <Shadow x={x} y={y} w={(54 - Math.min(z, 200) * 0.08) * scale} o={0.45 - Math.min(z, 300) / 1000} />
    <Upright x={x} y={y} z={z} scale={scale} rot={f * 14}>
      <svg width={48} height={48} viewBox="0 0 48 48" style={{ filter: "drop-shadow(0 3px 3px rgba(0,0,0,0.4))" }}>
        <circle cx={24} cy={24} r={22} fill="#FAFAFA" stroke="#C8C8C8" strokeWidth={1.5} />
        <path d="M24 14 L32 20 L29 30 L19 30 L16 20 Z" fill="#1A1A1A" />
        <path d="M24 2 L24 14 M32 20 L44 16 M29 30 L36 42 M19 30 L12 42 M16 20 L4 16" stroke="#1A1A1A" strokeWidth={2} />
        <circle cx={18} cy={14} r={5} fill="#fff" opacity={0.5} />
      </svg>
    </Upright>
  </>
);

export const Goal: React.FC<{ x: number; y: number; label: string; color: string; f: number; rippleAt?: number; flip?: boolean }> = ({ x, y, label, color, f, rippleAt = 1e9, flip = false }) => {
  const k = f - rippleAt;
  const bulge = k >= 0 ? Math.exp(-k / 8) * Math.sin(k * 0.8) * 0.18 + (k < 30 ? 0.08 * Math.exp(-k / 10) : 0) : 0;
  const glow = k >= 0 ? Math.exp(-k / 18) : 0;
  return (
    <>
      <div style={{ position: "absolute", left: x - 200, top: y - (flip ? -10 : 70), width: 400, height: 60, background: "rgba(0,0,0,0.25)", filter: "blur(10px)", borderRadius: 30 }} />
      <Upright x={x} y={y} scale={1}>
        <div style={{ position: "relative", width: 420, height: 240 }}>
          <div style={{ position: "absolute", left: 8, right: 8, top: 0, height: 92, background: color, borderRadius: 10, boxShadow: `0 0 ${40 * glow}px ${color}, 0 8px 16px rgba(0,0,0,0.4)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 72, letterSpacing: "0.06em", color: "#fff", textShadow: "0 3px 0 rgba(0,0,0,0.25)" }}>{label}</div>
          <div style={{ position: "absolute", left: 20, right: 20, top: 104, bottom: 0, transform: `scale(${1 + bulge * 0.4}, ${1 + bulge})`, transformOrigin: "50% 100%" }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.55) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.55) 2px, transparent 2px)", backgroundSize: "18px 18px", backgroundColor: "rgba(255,255,255,0.08)" }} />
          </div>
          <div style={{ position: "absolute", left: 14, top: 100, width: 14, bottom: 0, background: "#F4F4F4", borderRadius: 4, boxShadow: "2px 0 4px rgba(0,0,0,0.3)" }} />
          <div style={{ position: "absolute", right: 14, top: 100, width: 14, bottom: 0, background: "#F4F4F4", borderRadius: 4, boxShadow: "2px 0 4px rgba(0,0,0,0.3)" }} />
          <div style={{ position: "absolute", left: 14, right: 14, top: 100, height: 14, background: "#FFFFFF", borderRadius: 4, boxShadow: "0 3px 4px rgba(0,0,0,0.3)" }} />
        </div>
      </Upright>
    </>
  );
};

export const TeleCircle: React.FC<{ f: number; at: number; x: number; y: number; r?: number; color?: string; dur?: number; fade?: number }> = ({ f, at, x, y, r = 90, color = TELE, dur = 10, fade = 1 }) => {
  if (f < at) return null;
  const p = inOut(lin(f, at, at + dur));
  return (
    <svg style={{ position: "absolute", left: x - r - 20, top: y - r * 0.6 - 20, overflow: "visible", opacity: fade }} width={r * 2 + 40} height={r * 1.2 + 40}>
      <ellipse cx={r + 20} cy={r * 0.6 + 20} rx={r} ry={r * 0.6} fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={14} pathLength={1} strokeDasharray={`${p * 1.05} 2`} transform="translate(4 6)" />
      <ellipse cx={r + 20} cy={r * 0.6 + 20} rx={r} ry={r * 0.6} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={`${p * 1.05} 2`} style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
    </svg>
  );
};

export const TeleArrow: React.FC<{ f: number; at: number; from: Pt; to: Pt; bend?: number; dur?: number; color?: string; dashed?: boolean; fade?: number; width?: number }> = ({ f, at, from, to, bend = 0, dur = 14, color = TELE, dashed = false, fade = 1, width = 12 }) => {
  if (f < at) return null;
  const p = inOut(lin(f, at, at + dur));
  const mx = (from[0] + to[0]) / 2;
  const my = (from[1] + to[1]) / 2;
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  const cx = mx + (-dy / len) * bend;
  const cy = my + (dx / len) * bend;
  const d = `M ${from[0]} ${from[1]} Q ${cx} ${cy} ${to[0]} ${to[1]}`;
  const ang = (Math.atan2(to[1] - cy, to[0] - cx) * 180) / Math.PI;
  const head = clamp((p - 0.85) / 0.15);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: fade }} width={1} height={1}>
      <path d={d} fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={width + 2} strokeLinecap="round" pathLength={1} strokeDasharray={dashed ? undefined : `${p} 2`} transform="translate(4 6)" />
      <mask id={`tm-${at}-${from[0]}`}>
        <path d={d} fill="none" stroke="#fff" strokeWidth={width + 10} pathLength={1} strokeDasharray={`${p} 2`} />
      </mask>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? "26 22" : undefined} mask={`url(#tm-${at}-${from[0]})`} style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
      {head > 0 ? (
        <g transform={`translate(${to[0]} ${to[1]}) rotate(${ang}) scale(${head})`}>
          <path d="M 8 0 L -34 -24 L -24 0 L -34 24 Z" fill={color} style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
        </g>
      ) : null}
    </svg>
  );
};

export const TeleLane: React.FC<{ f: number; at: number; x: number; y0: number; y1: number; w: number; color?: string; fade?: number }> = ({ f, at, x, y0, y1, w, color = TELE, fade = 1 }) => {
  if (f < at) return null;
  const p = inOut(lin(f, at, at + 14));
  const top = y1 + (y0 - y1) * (1 - p);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: Math.min(top, y0), width: w, height: Math.abs(y0 - top), opacity: fade }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${color}55, ${color}22)` }} />
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 10, background: color, boxShadow: `0 0 12px ${color}` }} />
      <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 10, background: color, boxShadow: `0 0 12px ${color}` }} />
    </div>
  );
};

export const ScoreBug: React.FC<{ f: number; home: { name: string; color: string; balls: number[] }; away: { name: string; color: string; balls: number[] }; live?: boolean }> = ({ f, home, away, live = true }) => {
  const p = expoOut(lin(f, 2, 18));
  const row = (t: { name: string; color: string; balls: number[] }, flashKey: string) => {
    const last = Math.max(-1e9, ...t.balls.filter((b) => f >= b));
    const flash = f >= last && last > 0 ? Math.exp(-(f - last) / 10) : 0;
    return (
      <div key={flashKey} style={{ display: "flex", alignItems: "center", height: 74, gap: 18, background: flash > 0 ? `rgba(255,255,255,${flash * 0.25})` : "transparent", paddingRight: 22 }}>
        <div style={{ width: 16, alignSelf: "stretch", background: t.color }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56, color: "#fff", letterSpacing: "0.04em", width: 250 }}>{t.name}</div>
        <div style={{ display: "flex", gap: 10 }}>
          {t.balls.map((b, i) => {
            const s = backOut(lin(f, b, b + 10));
            return f >= b ? <div key={i} style={{ width: 34, height: 34, borderRadius: "50%", background: t.color, boxShadow: `0 0 ${12 + flash * 30}px ${t.color}`, transform: `scale(${s})`, border: "4px solid #fff" }} /> : null;
          })}
          {t.balls.every((b) => f < b) ? <div style={{ width: 34, height: 34, borderRadius: "50%", border: "4px solid rgba(255,255,255,0.35)" }} /> : null}
        </div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", left: 60, top: 250, transform: `translateX(${(1 - p) * -700}px)`, display: "flex", flexDirection: "column", borderRadius: 14, overflow: "hidden", boxShadow: "0 16px 40px rgba(0,0,0,0.5)", background: `linear-gradient(180deg, ${BUG}F2, #1A2438F2)`, border: "2px solid rgba(255,255,255,0.12)" }}>
      {live ? (
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 22px", background: "rgba(255,255,255,0.08)", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#fff", letterSpacing: "0.16em" }}>
          <div style={{ width: 16, height: 16, borderRadius: "50%", background: BAD, opacity: Math.floor(f / 15) % 2 ? 1 : 0.35 }} />
          LIVE
        </div>
      ) : null}
      {row(home, "h")}
      <div style={{ height: 2, background: "rgba(255,255,255,0.12)" }} />
      {row(away, "a")}

    </div>
  );
};

export type Third = { at: number; title: string; sub?: string; color?: string; logo?: boolean };

export const LowerThird: React.FC<{ f: number; items: Third[]; outAt?: number; top?: number }> = ({ f, items, outAt, top = 1470 }) => {
  const idx = items.reduce((acc, it, i) => (f >= it.at ? i : acc), -1);
  const live = items[idx];
  if (!live || (outAt !== undefined && f >= outAt)) return null;
  let first = idx;
  while (first > 0 && items[first - 1]?.title === live.title) first--;
  const titleAt = items[first]?.at ?? live.at;
  const out = outAt === undefined ? 0 : lin(f, outAt - 8, outAt);
  const p = expoOut(lin(f, titleAt, titleAt + 12)) * (1 - out);
  const sub = expoOut(lin(f, live.at + (first === idx ? 5 : 0), live.at + (first === idx ? 17 : 12))) * (1 - out);
  const color = live.color ?? AWAY;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top }}>
      <div style={{ display: "flex", alignItems: "stretch", clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`, boxShadow: "0 18px 40px rgba(0,0,0,0.45)" }}>
        <div style={{ width: 22, background: color }} />
        <div style={{ flex: 1, background: "linear-gradient(90deg, #FFFFFF, #E9EDF5)", padding: "18px 30px", display: "flex", alignItems: "center", gap: 22 }}>
          {live.logo ? <Logo variant="color" width={120} style={{ width: 120 }} /> : null}
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 72, lineHeight: 1.02, color: BUG, letterSpacing: "-0.01em", textTransform: "uppercase" }}>{live.title}</div>
        </div>
      </div>
      {live.sub ? (
        <div style={{ display: "inline-block", marginTop: 0, background: color, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 52, padding: "10px 30px", letterSpacing: "0.04em", textTransform: "uppercase", clipPath: `inset(0 ${(1 - sub) * 100}% 0 0)`, boxShadow: "0 12px 30px rgba(0,0,0,0.35)" }}>{live.sub}</div>
      ) : null}
    </div>
  );
};

export const Banner: React.FC<{ f: number; at: number; text: string; color: string; len?: number; y?: number; size?: number }> = ({ f, at, text, color, len = 40, y = 860, size = 170 }) => {
  if (f < at || f > at + len) return null;
  const p = expoOut(lin(f, at, at + 8));
  const out = lin(f, at + len - 8, at + len);
  const shine = lin(f, at + 4, at + 22);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y - size * 0.75, height: size * 1.5, display: "flex", alignItems: "center", justifyContent: "center", transform: `skewX(-10deg) scaleX(${p * (1 - out)})` }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, transparent, ${color} 12%, ${color} 88%, transparent)`, boxShadow: `0 0 60px ${color}` }} />
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(100deg, transparent ${shine * 120 - 20}%, rgba(255,255,255,0.45) ${shine * 120 - 10}%, transparent ${shine * 120}%)` }} />
      <div style={{ position: "relative", fontFamily: SANS, fontWeight: 900, fontSize: size, color: "#fff", letterSpacing: "0.02em", textShadow: "0 8px 0 rgba(0,0,0,0.25)", transform: `scale(${1.3 - 0.3 * p})` }}>{text}</div>
    </div>
  );
};

export const ReplayWipe: React.FC<{ f: number; at: number; len?: number; label?: string }> = ({ f, at, len = 18, label = "REPLAY" }) => {
  if (f < at || f > at + len) return null;
  const u = lin(f, at, at + len);
  const x = -1700 + u * 3400;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: x, top: -400, width: 1500, height: 2720, transform: "rotate(18deg)", display: "flex" }}>
        <div style={{ width: 160, background: HOME }} />
        <div style={{ width: 60, background: "#fff" }} />
        <div style={{ flex: 1, background: BUG, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 170, color: "#fff", letterSpacing: "0.08em", transform: "rotate(-18deg)" }}>{label}</div>
        </div>
        <div style={{ width: 60, background: "#fff" }} />
        <div style={{ width: 160, background: AWAY }} />
      </div>
    </AbsoluteFill>
  );
};

export const TeleChip: React.FC<{ f: number; at: number; outAt?: number; text?: string }> = ({ f, at, outAt = 1e9, text = "ANALYSIS" }) => {
  if (f < at || f >= outAt) return null;
  const p = expoOut(lin(f, at, at + 10));
  return (
    <div style={{ position: "absolute", right: 60, top: 270, display: "flex", alignItems: "center", gap: 14, background: TELE, color: BUG, fontFamily: SANS, fontWeight: 900, fontSize: 44, letterSpacing: "0.1em", padding: "12px 24px", borderRadius: 10, transform: `translateX(${(1 - p) * 400}px)`, boxShadow: "0 10px 26px rgba(0,0,0,0.4)" }}>
      <svg width={40} height={40} viewBox="0 0 24 24">
        <path d="M4 20 L8 19 L19 8 L16 5 L5 16 Z" fill={BUG} />
        <path d="M15 6 L18 9" stroke={TELE} strokeWidth={1.6} />
      </svg>
      {text}
    </div>
  );
};

export const SpeedLines: React.FC<{ f: number; amount: number }> = ({ f, amount }) => {
  if (amount <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: amount, pointerEvents: "none" }}>
      {Array.from({ length: 14 }, (_, i) => {
        const x = random(`sl${i}`) * 1080;
        const y = ((random(`sly${i}`) * 1920 + f * 90) % 2200) - 200;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 5, height: 180 + random(`sll${i}`) * 160, background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.55), transparent)" }} />;
      })}
    </AbsoluteFill>
  );
};

export const Confetti: React.FC<{ f: number; at: number; colors?: string[] }> = ({ f, at, colors = [AWAY, GOOD, "#FFFFFF", TELE] }) => {
  if (f < at) return null;
  const k = f - at;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 70 }, (_, i) => {
        const x0 = random(`cx${i}`) * 1080;
        const vy = 8 + random(`cv${i}`) * 10;
        const y = -60 + k * vy - Math.max(0, 40 - k) * 0;
        const x = x0 + Math.sin(k * 0.12 + i) * 40;
        if (y > 2000) return null;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 30, background: colors[i % colors.length], transform: `rotate(${k * (6 + (i % 5) * 3) + i * 40}deg) scaleX(${Math.cos(k * 0.3 + i)})`, opacity: 0.95 }} />;
      })}
    </AbsoluteFill>
  );
};

export const BroadcastFrame: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 90% 70% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.4) 100%)" }} />
);
