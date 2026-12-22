import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { SANS } from "../../lib/brand";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";
import { lengthOf, offsetLine, pointAt, Pt, roundedPath } from "./metro";

export type { Pt };
export const NIGHT = "#0D1323";
export const BLOCK = "#141C30";
export const BUILDING = "#1A2440";
export const STREET = "#222B44";
export const ARTERY = "#2D3854";
export const LABEL = "#8C99BC";
export const ROUTE = "#3D8BFF";
export const ROUTE_GLOW = "#7FB4FF";
export const JAM = "#F0414E";
export const GO = "#1C7C57";
export const WARN = "#C92F3D";
export const CALC = "#3A4259";
export const BRAND = "#2870BC";
export const WHITE = "#FFFFFF";

export const atDist = (pts: Pt[], d: number): Pt => pointAt(pts, d / Math.max(1, lengthOf(pts)));

export const headingAt = (pts: Pt[], d: number, look = 130) => {
  const a = atDist(pts, d - look);
  const b = atDist(pts, d + look);
  return (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180) / Math.PI;
};

export const drive = (f: number, keys: [number, number][]) => {
  const first = keys[0];
  if (!first || f <= first[0]) return first ? first[1] : 0;
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1] as [number, number];
    const b = keys[i] as [number, number];
    if (f <= b[0]) {
      const k = lin(f, a[0], b[0]);
      const ease = i === keys.length - 1 ? 1 - (1 - k) * (1 - k) : k;
      return a[1] + (b[1] - a[1]) * ease;
    }
  }
  return (keys[keys.length - 1] as [number, number])[1];
};

export const ease = (f: number, keys: [number, number][]) => {
  const first = keys[0];
  if (!first || f <= first[0]) return first ? first[1] : 0;
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1] as [number, number];
    const b = keys[i] as [number, number];
    if (f <= b[0]) return a[1] + (b[1] - a[1]) * inOut(lin(f, a[0], b[0]));
  }
  return (keys[keys.length - 1] as [number, number])[1];
};

export type Road = { pts: Pt[]; name?: string; w?: number };

export const CityMap: React.FC<{ w: number; h: number; roads: Road[]; grid?: number; seed?: string; parks?: [number, number, number, number][]; river?: Pt[] }> = ({ w, h, roads, grid = 500, seed = "city", parks = [], river }) => {
  const cols = Math.ceil(w / grid);
  const rows = Math.ceil(h / grid);
  const buildings: React.ReactNode[] = [];
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const x0 = c * grid + 30;
      const y0 = r * grid + 30;
      const span = grid - 60;
      const n = 2 + Math.floor(random(`${seed}-n-${c}-${r}`) * 3);
      for (let i = 0; i < n; i++) {
        const rr = (k: number) => random(`${seed}-${c}-${r}-${i}-${k}`);
        const bw = span * (0.28 + rr(1) * 0.36);
        const bh = span * (0.24 + rr(2) * 0.4);
        const bx = x0 + rr(3) * (span - bw);
        const by = y0 + rr(4) * (span - bh);
        buildings.push(<rect key={`${c}-${r}-${i}`} x={bx} y={by} width={bw} height={bh} rx={10} fill={BUILDING} stroke="#24304F" strokeWidth={4} />);
      }
    }
  }
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <rect x={-2000} y={-2000} width={w + 4000} height={h + 4000} fill={NIGHT} />
      {Array.from({ length: cols }).map((_, c) =>
        Array.from({ length: rows }).map((__, r) => <rect key={`b${c}-${r}`} x={c * grid + 22} y={r * grid + 22} width={grid - 44} height={grid - 44} rx={18} fill={BLOCK} />),
      )}
      {parks.map(([x, y, pw, ph], i) => (
        <rect key={`p${i}`} x={x} y={y} width={pw} height={ph} rx={40} fill="#12291F" />
      ))}
      {buildings}
      {river ? <path d={roundedPath(river, 400)} fill="none" stroke="#0B2240" strokeWidth={260} strokeLinecap="round" /> : null}
      {Array.from({ length: cols + 1 }).map((_, c) => (
        <rect key={`v${c}`} x={c * grid - 18} y={-2000} width={36} height={h + 4000} fill={STREET} />
      ))}
      {Array.from({ length: rows + 1 }).map((_, r) => (
        <rect key={`h${r}`} x={-2000} y={r * grid - 18} width={w + 4000} height={36} fill={STREET} />
      ))}
      {roads.map((rd, i) => (
        <path key={`r${i}`} d={roundedPath(rd.pts, 60)} fill="none" stroke={ARTERY} strokeWidth={rd.w ?? 80} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {roads.map((rd, i) => {
        if (!rd.name) return null;
        const [a, b] = [rd.pts[0] as Pt, rd.pts[rd.pts.length - 1] as Pt];
        const vertical = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]);
        const mx = (a[0] + b[0]) / 2;
        const my = (a[1] + b[1]) / 2;
        return (
          <text key={`l${i}`} x={vertical ? mx - 80 : mx} y={vertical ? my : my - 76} fill={LABEL} fontFamily={SANS} fontWeight={700} fontSize={64} textAnchor="middle" transform={vertical ? `rotate(-90 ${mx - 80} ${my})` : undefined} style={{ letterSpacing: "0.02em" }}>
            {rd.name}
          </text>
        );
      })}
    </svg>
  );
};

export const RouteLine: React.FC<{ pts: Pt[]; draw?: number; passed?: number; color?: string; glow?: string; width?: number; lanes?: number; laneGap?: number; opacity?: number; from?: number; to?: number }> = ({ pts, draw = 1, passed = 0, color = ROUTE, glow = ROUTE_GLOW, width = 54, lanes = 0, laneGap = 46, opacity = 1, from = 0, to }) => {
  const L = lengthOf(pts);
  const end = Math.min(to ?? L, L * clamp(draw));
  const start = Math.max(from, passed);
  if (end <= start || opacity <= 0) return null;
  const dash = `0 ${start} ${end - start} ${L + 10}`;
  const one = (p: Pt[], wdt: number, key: string, op: number) => (
    <g key={key} opacity={op}>
      <path d={roundedPath(p, 60)} fill="none" stroke={glow} strokeWidth={wdt + 26} strokeLinecap="round" strokeLinejoin="round" pathLength={L} strokeDasharray={dash} opacity={0.22} style={{ filter: "blur(10px)" }} />
      <path d={roundedPath(p, 60)} fill="none" stroke="#0A1A3A" strokeWidth={wdt + 12} strokeLinecap="round" strokeLinejoin="round" pathLength={L} strokeDasharray={dash} opacity={0.7} />
      <path d={roundedPath(p, 60)} fill="none" stroke={color} strokeWidth={wdt} strokeLinecap="round" strokeLinejoin="round" pathLength={L} strokeDasharray={dash} />
    </g>
  );
  const k = clamp(lanes);
  return (
    <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} opacity={opacity}>
      {k < 1 ? one(pts, width, "c", 1 - k * 0.999) : null}
      {k > 0 ? [-1, 0, 1].map((s) => one(offsetLine(pts, s * laneGap * k), width * (1 - 0.58 * k), `l${s}`, k)) : null}
    </svg>
  );
};

export const Hazard: React.FC<{ f: number; at: number; x: number; y: number; rx: number; ry: number; label: string; outAt?: number }> = ({ f, at, x, y, rx, ry, label, outAt }) => {
  if (f < at) return null;
  const p = expoOut(lin(f, at, at + 18));
  const out = outAt === undefined ? 0 : lin(f, outAt, outAt + 20);
  const pulse = 1 + Math.sin(f / 6) * 0.03;
  return (
    <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} opacity={p * (1 - out * 0.6)}>
      <defs>
        <pattern id="hazard-stripes" width={60} height={60} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={30} height={60} fill="rgba(240,65,78,0.35)" />
        </pattern>
        <radialGradient id="hazard-glow">
          <stop offset="0" stopColor={JAM} stopOpacity={0.55} />
          <stop offset="1" stopColor={JAM} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={x} cy={y} rx={rx * 1.5 * pulse} ry={ry * 1.5 * pulse} fill="url(#hazard-glow)" />
      <ellipse cx={x} cy={y} rx={rx * p} ry={ry * p} fill="rgba(120,16,28,0.55)" stroke={JAM} strokeWidth={10} strokeDasharray="40 22" />
      <ellipse cx={x} cy={y} rx={rx * p} ry={ry * p} fill="url(#hazard-stripes)" />
      <text x={x} y={y + 60} textAnchor="middle" fill={WHITE} fontFamily={SANS} fontWeight={900} fontSize={190} style={{ letterSpacing: "0.04em" }} opacity={0.95}>
        {label}
      </text>
    </svg>
  );
};

export const Upright: React.FC<{ x: number; y: number; face: number; w: number; h: number; children: React.ReactNode }> = ({ x, y, face, w, h, children }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h, transformOrigin: "50% 100%", transform: `rotateZ(${face}deg) rotateX(-90deg)`, transformStyle: "preserve-3d" }}>{children}</div>
);

export const Puck: React.FC<{ x: number; y: number; heading: number; f: number; size?: number; pulse?: number }> = ({ x, y, heading, f, size = 120, pulse = 0 }) => {
  const ring = (f % 40) / 40;
  return (
    <div style={{ position: "absolute", left: x - size, top: y - size, width: size * 2, height: size * 2, transform: `rotate(${heading}deg)` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `${6 + pulse * 6}px solid ${ROUTE_GLOW}`, transform: `scale(${0.6 + ring * (0.6 + pulse)})`, opacity: (1 - ring) * (0.35 + pulse * 0.5) }} />
      <div style={{ position: "absolute", inset: size * 0.45, borderRadius: "50%", background: "rgba(61,139,255,0.25)" }} />
      <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: size * 0.5, overflow: "visible" }}>
        <circle cx={50} cy={50} r={46} fill={WHITE} />
        <path d="M50 14 L78 80 L50 64 L22 80 Z" fill={ROUTE} />
      </svg>
    </div>
  );
};

export const DestPin: React.FC<{ f: number; label: string; arrivedAt?: number; color?: string }> = ({ f, label, arrivedAt, color = "#E9425A" }) => {
  const won = arrivedAt !== undefined && f >= arrivedAt ? backOut(lin(f, arrivedAt, arrivedAt + 14)) : 0;
  const bob = Math.sin(f / 10) * 8;
  const c = won > 0.5 ? "#21B07A" : color;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: "50%", top: bob, transform: `translateX(-50%) scale(${1 + won * 0.15})`, transformOrigin: "50% 100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ padding: "18px 40px", borderRadius: 30, background: c, color: WHITE, fontFamily: SANS, fontWeight: 800, fontSize: 124, letterSpacing: "0.03em", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 24 }}>
          <svg width={124} height={124} viewBox="0 0 24 24" fill="none" stroke={WHITE} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 12h-6l-2 3h-4l-2-3H2" />
            <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
          </svg>
          {label}
        </div>
        <div style={{ width: 22, height: 360, background: `linear-gradient(180deg, ${c}, rgba(255,255,255,0.2))` }} />
      </div>
    </div>
  );
};

export const GroundRing: React.FC<{ f: number; x: number; y: number; at: number; color?: string; r?: number }> = ({ f, x, y, at, color = "#21B07A", r = 260 }) => {
  if (f < at) return null;
  return (
    <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {[0, 1, 2].map((i) => {
        const k = ((f - at + i * 14) % 42) / 42;
        return <circle key={i} cx={x} cy={y} r={r * (0.3 + k)} fill="none" stroke={color} strokeWidth={14} opacity={(1 - k) * 0.8} />;
      })}
      <circle cx={x} cy={y} r={r * 0.32} fill={color} opacity={0.5} />
    </svg>
  );
};

export const NavCamera: React.FC<{ cx: number; cy: number; heading: number; tilt: number; zoom: number; anchorY?: number; children: React.ReactNode }> = ({ cx, cy, heading, tilt, zoom, anchorY = 1280, children }) => (
  <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: `540px ${anchorY - 760}px`, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 540, top: anchorY, width: 0, height: 0, transformStyle: "preserve-3d", transform: `rotateX(${tilt}deg) scale(${zoom}) rotate(${-heading}deg) translate(${-cx}px, ${-cy}px)` }}>{children}</div>
  </AbsoluteFill>
);

export const Horizon: React.FC<{ amount?: number }> = ({ amount = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 900, background: `linear-gradient(180deg, ${NIGHT} 0%, ${NIGHT} 22%, rgba(13,19,35,0.75) 48%, rgba(13,19,35,0) 100%)`, opacity: amount }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 520, background: "linear-gradient(0deg, rgba(8,12,24,0.85), rgba(8,12,24,0))" }} />
  </AbsoluteFill>
);

export type Arrow = "straight" | "right" | "left" | "flag" | "alert" | "spin" | "brand";

const ArrowGlyph: React.FC<{ kind: Arrow; f: number; size: number }> = ({ kind, f, size }) => {
  if (kind === "brand") return <Img src={staticFile("logos/mailinfra-icon-white.svg")} style={{ width: size * 0.8, height: "auto" }} />;
  if (kind === "spin")
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" style={{ transform: `rotate(${f * 14}deg)` }}>
        <circle cx={50} cy={50} r={38} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={11} />
        <path d="M50 12 A38 38 0 0 1 88 50" fill="none" stroke={WHITE} strokeWidth={11} strokeLinecap="round" />
      </svg>
    );
  const paths: Record<Exclude<Arrow, "spin" | "brand">, string> = {
    straight: "M50 90 V18 M24 42 L50 14 L76 42",
    right: "M30 92 V52 Q30 34 48 34 H82 M62 14 L84 34 L62 54",
    left: "M70 92 V52 Q70 34 52 34 H18 M38 14 L16 34 L38 54",
    flag: "M24 92 V12 M24 14 H78 L68 32 L78 50 H24",
    alert: "M50 12 L90 84 H10 Z M50 40 V60 M50 72 V74",
  };
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={WHITE} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[kind]} />
    </svg>
  );
};

export type Maneuver = { at: number; tone: string; icon: Arrow; title: string; sub?: string };

export const ManeuverBanner: React.FC<{ f: number; items: Maneuver[]; y?: number; lanes?: { at: number; lit: number[]; total?: number } }> = ({ f, items, y = 230, lanes }) => {
  const idx = items.reduce((acc, it, i) => (f >= it.at ? i : acc), -1);
  if (idx < 0) return null;
  const cur = items[idx] as Maneuver;
  const prev = idx > 0 ? (items[idx - 1] as Maneuver) : undefined;
  const p = expoOut(lin(f, cur.at, cur.at + 12));
  const bg = prev ? `color-mix(in srgb, ${cur.tone} ${Math.round(p * 100)}%, ${prev.tone})` : cur.tone;
  const showLanes = lanes && f >= lanes.at;
  const lp = lanes ? backOut(lin(f, lanes.at, lanes.at + 12)) : 0;
  const total = lanes?.total ?? 3;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: y, zIndex: 50 }}>
      <div style={{ position: "relative", borderRadius: showLanes ? "46px 46px 0 0" : 46, background: bg, padding: "34px 40px", display: "flex", alignItems: "center", gap: 34, boxShadow: "0 24px 60px rgba(0,0,0,0.45)", overflow: "hidden", minHeight: 210, boxSizing: "border-box" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.12), rgba(255,255,255,0))" }} />
        <div style={{ width: 140, height: 140, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transform: `scale(${0.7 + 0.3 * backOut(lin(f, cur.at, cur.at + 12))})` }}>
          <ArrowGlyph kind={cur.icon} f={f} size={130} />
        </div>
        <div style={{ position: "relative", flex: 1, minWidth: 0, opacity: clamp(p * 1.5), transform: `translateY(${(1 - p) * 24}px)` }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 68, lineHeight: 1.05, color: WHITE, letterSpacing: "-0.015em" }}>{cur.title}</div>
          {cur.sub ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 46, lineHeight: 1.2, color: "rgba(255,255,255,0.82)", marginTop: 6 }}>{cur.sub}</div> : null}
        </div>
      </div>
      {showLanes ? (
        <div style={{ borderRadius: "0 0 46px 46px", background: "rgba(10,16,30,0.92)", padding: "18px 40px", display: "flex", justifyContent: "center", gap: 40, boxShadow: "0 24px 60px rgba(0,0,0,0.45)" }}>
          {Array.from({ length: total }).map((_, i) => {
            const on = lanes?.lit.includes(i);
            return (
              <div key={i} style={{ width: 96, height: 96, borderRadius: 22, background: on ? "rgba(61,139,255,0.25)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${on ? 0.7 + 0.3 * lp : 1})`, opacity: on ? 1 : 0.35 }}>
                <svg width={70} height={70} viewBox="0 0 100 100" fill="none" stroke={on ? WHITE : "#7C88A8"} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M50 92 V16 M26 40 L50 14 L74 40" />
                </svg>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};

export type Trip = { at: number; title: string; sub: string; status: string; tone: string; brand?: boolean };

export const TripSheet: React.FC<{ f: number; items: Trip[]; y?: number }> = ({ f, items, y = 1490 }) => {
  const idx = items.reduce((acc, it, i) => (f >= it.at ? i : acc), -1);
  if (idx < 0) return null;
  const cur = items[idx] as Trip;
  const p = expoOut(lin(f, cur.at, cur.at + 12));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, height: 1920 - y, zIndex: 50, borderRadius: "54px 54px 0 0", background: "rgba(16,22,40,0.96)", boxShadow: "0 -20px 60px rgba(0,0,0,0.5)", borderTop: "2px solid rgba(255,255,255,0.08)" }}>
      <div style={{ position: "absolute", left: 490, top: 18, width: 100, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.25)" }} />
      <div style={{ position: "absolute", left: 70, right: 70, top: 46, display: "flex", alignItems: "center", gap: 30, opacity: clamp(p * 1.4), transform: `translateY(${(1 - p) * 20}px)` }}>
        {cur.brand ? (
          <div style={{ width: 120, height: 120, borderRadius: 32, background: BRAND, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Img src={staticFile("logos/mailinfra-icon-white.svg")} style={{ width: 76, height: "auto" }} />
          </div>
        ) : null}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, color: WHITE, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>{cur.title}</div>
            <div style={{ padding: "8px 22px", borderRadius: 999, background: cur.tone, color: WHITE, fontFamily: SANS, fontWeight: 700, fontSize: 38, whiteSpace: "nowrap" }}>{cur.status}</div>
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 44, color: "#A8B3CF", marginTop: 4 }}>{cur.sub}</div>
        </div>
      </div>
    </div>
  );
};

export const SpeedChip: React.FC<{ f: number; items: { at: number; text: string; tone: string; level: number }[]; y?: number; hide?: number }> = ({ f, items, y = 1350, hide = 0 }) => {
  const idx = items.reduce((acc, it, i) => (f >= it.at ? i : acc), -1);
  if (idx < 0) return null;
  const cur = items[idx] as { at: number; text: string; tone: string; level: number };
  const prev = idx > 0 ? (items[idx - 1] as typeof cur) : cur;
  const p = inOut(lin(f, cur.at, cur.at + 14));
  const level = prev.level + (cur.level - prev.level) * p;
  const jitter = level > 0.85 ? Math.sin(f * 1.7) * 3 : 0;
  const ang = -120 + level * 240 + jitter;
  return (
    <div style={{ position: "absolute", left: 60, top: y, zIndex: 45, opacity: 1 - hide, transform: `translateX(${-hide * 80}px)`, display: "flex", alignItems: "center", gap: 20, padding: "14px 34px 14px 14px", borderRadius: 999, background: "rgba(16,22,40,0.92)", boxShadow: `0 14px 40px rgba(0,0,0,0.45), inset 0 0 0 3px ${cur.tone}` }}>
      <svg width={96} height={96} viewBox="0 0 100 100">
        <circle cx={50} cy={50} r={46} fill="#0A0F1C" />
        <path d="M18 72 A38 38 0 1 1 82 72" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={9} strokeLinecap="round" />
        <path d="M18 72 A38 38 0 1 1 82 72" fill="none" stroke={cur.tone} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${level} 2`} />
        <line x1={50} y1={52} x2={50} y2={20} stroke={WHITE} strokeWidth={6} strokeLinecap="round" transform={`rotate(${ang} 50 52)`} />
        <circle cx={50} cy={52} r={7} fill={WHITE} />
      </svg>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 50, color: WHITE, whiteSpace: "nowrap" }}>{cur.text}</div>
    </div>
  );
};

export const SpeedLines: React.FC<{ f: number; amount: number }> = ({ f, amount }) => {
  if (amount <= 0.01) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 30 }}>
      {Array.from({ length: 16 }).map((_, i) => {
        const r = (k: number) => random(`sl-${i}-${k}`);
        const side = i % 2 === 0 ? -1 : 1;
        const x = 540 + side * (200 + r(1) * 340);
        const k = ((f * (0.06 + r(2) * 0.04) + r(3)) % 1);
        const y = 700 + k * 1300;
        const len = 80 + k * 260;
        return <line key={i} x1={x + side * k * 120} y1={y} x2={x + side * (k * 120 + 40)} y2={y + len} stroke={WHITE} strokeWidth={4 + k * 6} strokeLinecap="round" opacity={amount * 0.35 * k} />;
      })}
    </svg>
  );
};
