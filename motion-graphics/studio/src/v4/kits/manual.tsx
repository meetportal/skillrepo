import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { SANS } from "../../lib/brand";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";

export const SHEET = "#F4F2EC";
export const LINE = "#17181B";
export const G1 = "#E6E7E9";
export const G2 = "#C9CCD1";
export const G3 = "#9EA3AB";
export const NO_RED = "#D8303C";
export const YES_GREEN = "#23A06C";
export const BRAND_BLUE = "#2870BC";
export const TABLE = "#2B3346";

export const BOOK = { x: 60, y: 230, w: 960, h: 1540 };
export const SW = 7;
export const FLIP = 16;

export type BookCamShot = { at: number; x: number; y: number; s: number; r?: number };
type Shot = BookCamShot;

export const bookCam = (f: number, shots: Shot[], len = 26) => {
  let cur = shots[0] ?? { at: 0, x: 540, y: 960, s: 1 };
  let prev = cur;
  for (const s of shots) {
    if (f >= s.at) {
      prev = cur;
      cur = s;
    }
  }
  const p = inOut(lin(f, cur.at, cur.at + len));
  const x = prev.x + (cur.x - prev.x) * p;
  const y = prev.y + (cur.y - prev.y) * p;
  const s = prev.s + (cur.s - prev.s) * p;
  const r = (prev.r ?? 0) + ((cur.r ?? 0) - (prev.r ?? 0)) * p;
  return `translate(540px, 960px) rotate(${r}deg) scale(${s}) translate(${-x}px, ${-y}px)`;
};

export const kick = (f: number, ats: number[], amount = 8) => {
  const at = [...ats].reverse().find((a) => f >= a);
  if (at === undefined || f >= at + 10) return "none";
  const k = 1 - (f - at) / 10;
  return `translate(${(random(`mk${f}x`) - 0.5) * 2 * amount * k}px, ${(random(`mk${f}y`) - 0.5) * 2 * amount * k}px) scale(${1 + 0.02 * k})`;
};

export const Table: React.FC = () => (
  <div style={{ position: "absolute", left: -600, top: -600, width: 2280, height: 3120, background: `radial-gradient(ellipse 45% 38% at 50% 46%, #3A4560 0%, ${TABLE} 60%, #161B27 100%)` }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.35, mixBlendMode: "overlay" }}>
      <filter id="manual-table">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={4} />
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#manual-table)" />
    </svg>
  </div>
);

export const pop = (f: number, at: number, len = 10) => {
  const p = backOut(lin(f, at, at + len));
  return { on: f >= at, p, o: clamp((f - at) / 3), s: 0.6 + 0.4 * p };
};

export const Pop: React.FC<{ f: number; at: number; x: number; y: number; from?: [number, number]; children: React.ReactNode }> = ({ f, at, x, y, from = [0, -60], children }) => {
  if (f < at) return null;
  const p = expoOut(lin(f, at, at + 12));
  const settle = backOut(lin(f, at, at + 12));
  return <g transform={`translate(${x + from[0] * (1 - p)} ${y + from[1] * (1 - p)}) scale(${0.85 + 0.15 * settle})`} opacity={clamp((f - at) / 3)}>{children}</g>;
};

export const IsoBox: React.FC<{ x: number; y: number; w: number; h: number; d: number; front?: string; top?: string; side?: string; children?: React.ReactNode }> = ({ x, y, w, h, d, front = G1, top = "#FFFFFF", side = G2, children }) => {
  const dx = d * 0.62;
  const dy = d * 0.42;
  return (
    <g strokeLinejoin="round" stroke={LINE} strokeWidth={SW}>
      <polygon points={`${x + w},${y} ${x + w},${y - h} ${x + w + dx},${y - h - dy} ${x + w + dx},${y - dy}`} fill={side} />
      <polygon points={`${x},${y - h} ${x + w},${y - h} ${x + w + dx},${y - h - dy} ${x + dx},${y - h - dy}`} fill={top} />
      <rect x={x} y={y - h} width={w} height={h} fill={front} />
      <g stroke="none">{children}</g>
    </g>
  );
};

export const Tray: React.FC<{ x: number; y: number; w: number; d: number; h?: number }> = ({ x, y, w, d, h = 46 }) => {
  const dx = d * 0.62;
  const dy = d * 0.42;
  return (
    <g strokeLinejoin="round" stroke={LINE} strokeWidth={SW}>
      <polygon points={`${x + 10},${y - h} ${x + w - 10},${y - h} ${x + w - 10 + dx},${y - h - dy} ${x + 10 + dx},${y - h - dy}`} fill={G3} />
      <polygon points={`${x + w},${y} ${x + w},${y - h} ${x + w + dx},${y - h - dy} ${x + w + dx},${y - dy}`} fill={G2} />
      <rect x={x} y={y - h} width={w} height={h} fill="#FFFFFF" />
    </g>
  );
};

export const Envelope: React.FC<{ x: number; y: number; w?: number; rot?: number; fill?: string }> = ({ x, y, w = 90, rot = 0, fill = "#FFFFFF" }) => {
  const h = w * 0.64;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} stroke={LINE} strokeWidth={SW * 0.8} strokeLinejoin="round" strokeLinecap="round">
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={fill} />
      <path d={`M${-w / 2 + 4} ${-h / 2 + 4} L0 ${h * 0.12} L${w / 2 - 4} ${-h / 2 + 4}`} fill="none" />
    </g>
  );
};

export const Stack: React.FC<{ x: number; y: number; n: number; w?: number }> = ({ x, y, n, w = 90 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <Envelope key={i} x={x + (random(`st-${x}-${i}`) - 0.5) * 12} y={y - i * w * 0.26} w={w} rot={(random(`sr-${x}-${i}`) - 0.5) * 10} />
    ))}
  </g>
);

export const Globe: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 34 }) => (
  <g stroke={LINE} strokeWidth={SW * 0.7} fill="none">
    <circle cx={x} cy={y} r={r} fill="#FFFFFF" />
    <ellipse cx={x} cy={y} rx={r * 0.45} ry={r} />
    <path d={`M${x - r} ${y} L${x + r} ${y} M${x - r * 0.86} ${y - r * 0.5} L${x + r * 0.86} ${y - r * 0.5} M${x - r * 0.86} ${y + r * 0.5} L${x + r * 0.86} ${y + r * 0.5}`} />
  </g>
);

export const House: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={LINE} strokeWidth={SW * 0.8} strokeLinejoin="round" fill="#FFFFFF">
    <path d="M-36 0 L0 -32 L36 0 L36 34 L-36 34 Z" />
    <rect x={-10} y={10} width={20} height={24} fill={G2} />
  </g>
);

export const Flame: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const wob = Math.sin(f / 3 + x) * 0.06;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (1 + wob)} ${s * (1 - wob)})`} stroke={LINE} strokeWidth={SW * 0.8} strokeLinejoin="round">
      <path d="M0 0 C-30 0 -36 -30 -20 -54 C-16 -40 -6 -38 -4 -46 C-6 -66 6 -84 18 -92 C14 -70 36 -58 34 -30 C34 -10 20 0 0 0 Z" fill="#FFB74A" />
      <path d="M0 -6 C-12 -6 -14 -22 -4 -32 C0 -24 8 -28 10 -36 C18 -26 16 -6 0 -6 Z" fill="#FFE29A" strokeWidth={SW * 0.5} />
    </g>
  );
};

export const Hourglass: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const turn = Math.floor(f / 45) % 2 === 0 ? 0 : 180;
  const p = inOut(clamp(((f % 45) - 38) / 7));
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${turn + 180 * p})`} stroke={LINE} strokeWidth={SW} strokeLinejoin="round">
      <rect x={-50} y={-78} width={100} height={14} rx={4} fill={G2} />
      <rect x={-50} y={64} width={100} height={14} rx={4} fill={G2} />
      <path d="M-38 -64 L38 -64 L38 -50 Q38 -16 6 0 Q38 16 38 50 L38 64 L-38 64 L-38 50 Q-38 16 -6 0 Q-38 -16 -38 -50 Z" fill="#FFFFFF" />
      <path d="M-26 -40 L26 -40 Q20 -16 0 -4 Q-20 -16 -26 -40 Z" fill="#E9C77A" stroke="none" />
      <path d="M-30 58 L30 58 Q24 34 0 30 Q-24 34 -30 58 Z" fill="#E9C77A" stroke="none" />
    </g>
  );
};

export const Gauge: React.FC<{ x: number; y: number; r?: number; value: number }> = ({ x, y, r = 110, value }) => {
  const a = Math.PI * (1 - clamp(value));
  const arc = (from: number, to: number) => {
    const a0 = Math.PI * (1 - from);
    const a1 = Math.PI * (1 - to);
    return `M${x + Math.cos(a0) * r * 0.8} ${y - Math.sin(a0) * r * 0.8} A${r * 0.8} ${r * 0.8} 0 0 1 ${x + Math.cos(a1) * r * 0.8} ${y - Math.sin(a1) * r * 0.8}`;
  };
  return (
    <g strokeLinecap="round">
      <path d={`M${x - r} ${y} A${r} ${r} 0 0 1 ${x + r} ${y} Z`} fill="#FFFFFF" stroke={LINE} strokeWidth={SW} strokeLinejoin="round" />
      <path d={arc(0.06, 0.55)} stroke={YES_GREEN} strokeWidth={22} fill="none" />
      <path d={arc(0.6, 0.76)} stroke="#F2B83A" strokeWidth={22} fill="none" />
      <path d={arc(0.8, 0.94)} stroke={NO_RED} strokeWidth={22} fill="none" />
      <line x1={x} y1={y} x2={x + Math.cos(a) * r * 0.72} y2={y - Math.sin(a) * r * 0.72} stroke={LINE} strokeWidth={SW * 1.3} />
      <circle cx={x} cy={y} r={14} fill={LINE} />
    </g>
  );
};

export const Bin: React.FC<{ x: number; y: number; label?: string; s?: number }> = ({ x, y, label = "SPAM", s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={LINE} strokeWidth={SW} strokeLinejoin="round">
    <path d="M-110 -150 L110 -150 L92 40 L-92 40 Z" fill={G1} />
    <rect x={-124} y={-176} width={248} height={30} rx={8} fill={G2} />
    {[-50, 0, 50].map((dx) => (
      <line key={dx} x1={dx} y1={-120} x2={dx * 0.86} y2={-60} stroke={G3} strokeWidth={SW * 0.8} />
    ))}
    <rect x={-84} y={-44} width={168} height={66} rx={8} fill={NO_RED} />
    <text x={0} y={2} textAnchor="middle" dominantBaseline="middle" fontFamily={SANS} fontWeight={900} fontSize={46} fill="#FFFFFF" stroke="none" letterSpacing={3}>
      {label}
    </text>
  </g>
);

export const Arrow: React.FC<{ f?: number; at?: number; d: string; head: [number, number, number]; color?: string; dur?: number }> = ({ f = 1e9, at = -1e9, d, head, color = LINE, dur = 10 }) => {
  if (f < at) return null;
  const p = inOut(clamp((f - at) / dur));
  const [hx, hy, ang] = head;
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={SW * 1.6} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 2`} />
      {p > 0.9 ? <polygon points="0,0 -34,-20 -34,20" transform={`translate(${hx} ${hy}) rotate(${ang})`} fill={color} stroke={color} strokeWidth={4} strokeLinejoin="round" /> : null}
    </g>
  );
};

export const NoSign: React.FC<{ x: number; y: number; r: number; f: number; at: number }> = ({ x, y, r, f, at }) => {
  if (f < at) return null;
  const p = expoOut(lin(f, at, at + 10));
  return (
    <g transform={`translate(${x} ${y}) scale(${1.4 - 0.4 * p})`} opacity={clamp((f - at) / 3)}>
      <circle r={r} fill="none" stroke={NO_RED} strokeWidth={r * 0.16} />
      <line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} stroke={NO_RED} strokeWidth={r * 0.16} />
    </g>
  );
};

export const BigCross: React.FC<{ x: number; y: number; w: number; h: number; f: number; at: number }> = ({ x, y, w, h, f, at }) => {
  if (f < at) return null;
  const a = inOut(lin(f, at, at + 6));
  const b = inOut(lin(f, at + 5, at + 11));
  return (
    <g strokeLinecap="round" stroke={NO_RED} strokeWidth={34} fill="none">
      <path d={`M${x} ${y} L${x + w} ${y + h}`} pathLength={1} strokeDasharray={`${a} 2`} />
      <path d={`M${x + w} ${y} L${x} ${y + h}`} pathLength={1} strokeDasharray={`${b} 2`} />
    </g>
  );
};

export const CheckBadge: React.FC<{ x: number; y: number; r: number; f: number; at: number }> = ({ x, y, r, f, at }) => {
  if (f < at) return null;
  const p = backOut(lin(f, at, at + 12));
  const tick = inOut(lin(f, at + 4, at + 12));
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <circle r={r} fill={YES_GREEN} stroke={LINE} strokeWidth={SW} />
      <path d={`M${-r * 0.45} ${r * 0.02} L${-r * 0.1} ${r * 0.36} L${r * 0.5} ${-r * 0.34}`} fill="none" stroke="#FFFFFF" strokeWidth={r * 0.2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${tick} 2`} />
    </g>
  );
};

export type Pose = "stand" | "carry" | "point" | "push" | "sad" | "cheer" | "wave";

export const Figure: React.FC<{ x: number; y: number; s?: number; pose?: Pose; f: number; flip?: boolean }> = ({ x, y, s = 1, pose = "stand", f, flip = false }) => {
  const bob = Math.sin(f / 7) * 3;
  const sway = pose === "wave" ? Math.sin(f / 4) * 18 : pose === "cheer" ? Math.sin(f / 5) * 8 : 0;
  const arms: Record<Pose, [number, number]> = {
    stand: [105, 75],
    carry: [-120, -60],
    point: [105, -15],
    push: [15, 0],
    sad: [95, 85],
    cheer: [-130 - sway, -50 + sway],
    wave: [105, -70 + sway],
  };
  const [aL, aR] = arms[pose];
  const limb = (sx: number, sy: number, deg: number, len: number) => {
    const r = (deg * Math.PI) / 180;
    return `M${sx} ${sy} L${sx + Math.cos(r) * len} ${sy + Math.sin(r) * len}`;
  };
  const sad = pose === "sad";
  const headY = sad ? 52 : 40;
  return (
    <g transform={`translate(${x} ${y + (sad ? 0 : bob)}) scale(${flip ? -s : s} ${s})`} stroke={LINE} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round">
      <path d={limb(-22, 190, 100, 110)} fill="none" />
      <path d={limb(22, 190, 80, 110)} fill="none" />
      <path d="M-44 92 Q-48 200 -30 200 L30 200 Q48 200 44 92 Q40 80 0 80 Q-40 80 -44 92 Z" fill={G1} />
      <path d={limb(-38, 104, aL, 92)} fill="none" />
      <path d={limb(38, 104, aR, 92)} fill="none" />
      <circle cx={0} cy={headY} r={40} fill="#FFFFFF" />
      <circle cx={-13} cy={headY - 4} r={4} fill={LINE} />
      <circle cx={13} cy={headY - 4} r={4} fill={LINE} />
      {sad ? <path d={`M-14 ${headY + 20} Q0 ${headY + 8} 14 ${headY + 20}`} fill="none" /> : <path d={`M-14 ${headY + 12} Q0 ${headY + 26} 14 ${headY + 12}`} fill="none" />}
      {sad ? <path d="M46 10 Q56 26 46 32 Q36 26 46 10 Z" fill="#9CC7F0" strokeWidth={SW * 0.6} /> : null}
    </g>
  );
};

export const StepHeader: React.FC<{ f: number; at: number; word: string; title: string; color?: string; size?: number; badge?: React.ReactNode }> = ({ f, at, word, title, color = LINE, size = 70, badge }) => {
  const p = backOut(lin(f, at, at + 12));
  const t = expoOut(lin(f, at + 4, at + 16));
  return (
    <div style={{ position: "absolute", left: 50, top: 46, right: 50, height: 250, display: "flex", alignItems: "center", gap: 34 }}>
      <div style={{ width: 236, height: 236, flexShrink: 0, borderRadius: "50%", border: `12px solid ${color}`, background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: word.length > 4 ? 56 : word.length > 3 ? 62 : 72, color, transform: `scale(${p})`, boxSizing: "border-box", letterSpacing: "0.02em" }}>{badge ?? word}</div>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1.02, color, opacity: t, transform: `translateX(${(1 - t) * 40}px)`, textTransform: "uppercase", whiteSpace: "pre-line" }}>{title}</div>
    </div>
  );
};

export const Footer: React.FC<{ f: number; at: number; text: string; color?: string; icon?: React.ReactNode; size?: number }> = ({ f, at, text, color = LINE, icon, size = 62 }) => {
  if (f < at) return null;
  const p = expoOut(lin(f, at, at + 12));
  return (
    <div style={{ position: "absolute", left: 50, right: 50, bottom: 50, height: 150, display: "flex", alignItems: "center", justifyContent: "center", gap: 28, border: `8px solid ${color}`, borderRadius: 26, background: "#FFFFFF", opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
      {icon}
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, textTransform: "uppercase", letterSpacing: "0.01em" }}>{text}</div>
    </div>
  );
};

export const PageArt: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={BOOK.w} height={BOOK.h} viewBox={`0 0 ${BOOK.w} ${BOOK.h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    {children}
  </svg>
);

export const Sheet: React.FC<{ back?: boolean; children?: React.ReactNode }> = ({ back = false, children }) => (
  <div style={{ position: "absolute", inset: 0, background: back ? "#E7E4DB" : SHEET, overflow: "hidden" }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.4 }}>
      <filter id={`manual-sheet-${back ? "b" : "f"}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed={back ? 7 : 3} />
        <feColorMatrix values="0 0 0 0 0.6  0 0 0 0 0.58  0 0 0 0 0.52  0 0 0 0.3 0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#manual-sheet-${back ? "b" : "f"})`} />
    </svg>
    {back ? null : <div style={{ position: "absolute", inset: 22, border: `4px solid ${G2}`, borderRadius: 18 }} />}
    {children}
  </div>
);

export const Booklet: React.FC<{ f: number; pages: { at: number; node: React.ReactNode }[] }> = ({ f, pages }) => {
  let cur = 0;
  pages.forEach((p, i) => {
    if (f >= p.at) cur = i;
  });
  const page = pages[cur];
  const prev = pages[cur - 1];
  const flipP = page && prev ? inOut(lin(f, page.at, page.at + FLIP)) : 1;
  const flipping = prev && flipP < 1;
  const rot = flipP * 180;
  return (
    <div style={{ position: "absolute", left: BOOK.x, top: BOOK.y, width: BOOK.w, height: BOOK.h }}>
      {[3, 2, 1].map((k) => (
        <div key={k} style={{ position: "absolute", left: k * 2, right: -k * 3, top: k * 4, bottom: -k * 7, background: k % 2 ? "#E2DFD6" : "#D3D0C6", borderRadius: 8, boxShadow: k === 3 ? "0 40px 70px rgba(0,0,0,0.55)" : undefined }} />
      ))}
      <div style={{ position: "absolute", inset: 0, borderRadius: 8, overflow: "hidden" }}>
        <Sheet>{page?.node}</Sheet>
        {flipping ? <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(0,0,0,${0.28 * Math.sin(flipP * Math.PI)}) 0%, rgba(0,0,0,0) ${30 + 50 * (1 - flipP)}%)` }} /> : null}
      </div>
      {flipping && prev ? (
        <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 0", transform: `perspective(5200px) rotateX(${rot}deg)`, transformStyle: "preserve-3d", zIndex: 4 }}>
          <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", borderRadius: 8, overflow: "hidden" }}>
            <Sheet>{prev.node}</Sheet>
            <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${0.3 * Math.sin(flipP * Math.PI * 0.5)})` }} />
          </div>
          <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", transform: "rotateX(180deg)", borderRadius: 8, overflow: "hidden" }}>
            <Sheet back />
          </div>
        </div>
      ) : null}
      <Spiral />
    </div>
  );
};

export const Spiral: React.FC = () => (
  <svg width={BOOK.w} height={90} viewBox={`0 0 ${BOOK.w} 90`} style={{ position: "absolute", left: 0, top: -54, overflow: "visible", zIndex: 6 }}>
    {Array.from({ length: 19 }, (_, i) => {
      const x = 70 + i * 46;
      return (
        <g key={i}>
          <circle cx={x} cy={62} r={9} fill="#1A1C22" />
          <path d={`M${x - 8} 62 C${x - 10} 20 ${x + 14} 16 ${x + 10} 58`} fill="none" stroke="#9AA0AA" strokeWidth={9} strokeLinecap="round" />
          <path d={`M${x - 6} 58 C${x - 8} 26 ${x + 8} 22 ${x + 6} 50`} fill="none" stroke="#E6E9EE" strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    })}
  </svg>
);

export const BrandPlate: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 360 }) => (
  <foreignObject x={x - w / 2} y={y - 50} width={w} height={100}>
    <div style={{ width: w, height: 100, display: "flex", alignItems: "center", justifyContent: "center", background: BRAND_BLUE, borderRadius: 16, border: `${SW}px solid ${LINE}`, boxSizing: "border-box" }}>
      <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ width: w * 0.78, height: "auto" }} />
    </div>
  </foreignObject>
);

export const MailMark: React.FC<{ size: number; color?: string }> = ({ size, color = BRAND_BLUE }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
    <rect x={2} y={4} width={20} height={16} rx={2} />
  </svg>
);

export const Vignette: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 65% at 50% 48%, rgba(0,0,0,0) 60%, rgba(5,8,16,0.5) 100%)", pointerEvents: "none" }} />;
