import React from "react";
import { SANS } from "../../lib/brand";
import { Icon } from "./launch";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";

export const BG = "#F4F0E8";
export const TILE = "#FFFFFF";
export const INK = "#141828";
export const MUTED = "#6B7080";
export const BLUE = "#2870BC";
export const GOOD = "#30C898";
export const BAD = "#F05468";

export type Box = { x: number; y: number; w: number; h: number };
export type Focus = { at: number; key: string | null; zoom?: number };

const center = (b: Box) => [b.x + b.w / 2, b.y + b.h / 2] as const;

export const bentoCam = (f: number, focus: Focus[], boxes: Record<string, Box>, len = 16) => {
  const target = (fc: Focus | undefined) => {
    const b = fc?.key ? boxes[fc.key] : undefined;
    if (!b) return { x: 540, y: 1050, s: fc?.zoom ?? 1 };
    const [cx, cy] = center(b);
    return { x: cx, y: cy, s: fc?.zoom ?? 1 };
  };
  let cur = focus[0];
  let prev = focus[0];
  for (const fc of focus) {
    if (f >= fc.at) {
      prev = cur;
      cur = fc;
    }
  }
  const a = target(prev);
  const b = target(cur);
  const p = inOut(lin(f, cur?.at ?? 0, (cur?.at ?? 0) + len));
  const s = a.s + (b.s - a.s) * p;
  const x = a.x + (b.x - a.x) * p;
  const y = a.y + (b.y - a.y) * p;
  return `translate(${-(x - 540) * s}px, ${-(y - 1050) * s}px) scale(${s})`;
};

export const spot = (f: number, focus: Focus[], key: string, len = 12) => {
  let cur: Focus | undefined;
  let prev: Focus | undefined;
  for (const fc of focus) {
    if (f >= fc.at) {
      prev = cur;
      cur = fc;
    }
  }
  const on = (fc: Focus | undefined) => (!fc || fc.key === null || fc.key === key ? 1 : 0);
  const p = inOut(lin(f, cur?.at ?? 0, (cur?.at ?? 0) + len));
  return on(prev) + (on(cur) - on(prev)) * p;
};

export const Tile: React.FC<{ f: number; box: Box; at: number; lit: number; bg?: string; title: string; titleColor?: string; eyebrow?: string; children?: React.ReactNode }> = ({ f, box, at, lit, bg = TILE, title, titleColor = INK, eyebrow, children }) => {
  if (f < at) return null;
  const p = backOut(lin(f, at, at + 14));
  const fade = clamp((f - at) / 6);
  return (
    <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: 44, background: bg, overflow: "hidden", opacity: fade * (0.38 + 0.62 * lit), transform: `scale(${(0.86 + 0.14 * p) * (0.975 + 0.025 * lit)})`, boxShadow: `0 ${10 + 20 * lit}px ${30 + 40 * lit}px rgba(20,24,40,${0.06 + 0.1 * lit})`, filter: lit < 0.99 ? `saturate(${0.4 + 0.6 * lit})` : undefined }}>
      <div style={{ position: "absolute", left: 44, top: 38, right: 44 }}>
        {eyebrow ? <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.12em", color: titleColor, opacity: 0.6, marginBottom: 6 }}>{eyebrow}</div> : null}
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 60, lineHeight: 1.04, letterSpacing: "-0.02em", color: titleColor }}>{title}</div>
      </div>
      {children}
    </div>
  );
};

export const Pill: React.FC<{ f: number; at: number; text: string; color: string; x: number; y: number; dark?: boolean }> = ({ f, at, text, color, x, y, dark }) => {
  if (f < at) return null;
  const p = backOut(lin(f, at, at + 12));
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 14, padding: "14px 28px 14px 18px", borderRadius: 999, background: dark ? "rgba(255,255,255,0.12)" : `color-mix(in srgb, ${color} 14%, #FFFFFF)`, color: dark ? "#FFFFFF" : color, fontFamily: SANS, fontWeight: 800, fontSize: 46, transform: `scale(${p})`, transformOrigin: "left center", opacity: clamp((f - at) / 4) }}>
      <div style={{ width: 46, height: 46, borderRadius: 23, background: color, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name="check" size={30} color="#FFFFFF" />
      </div>
      {text}
    </div>
  );
};

export const DomainChips: React.FC<{ f: number; at: number; burnAt: number; x: number; y: number; w: number }> = ({ f, at, burnAt, x, y, w }) => {
  const cw = (w - 2 * 22) / 3;
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", gap: 22 }}>
      {[0, 1, 2].map((i) => {
        const p = backOut(lin(f, at + i * 4, at + i * 4 + 12));
        const burnt = i === 0 ? inOut(lin(f, burnAt, burnAt + 8)) : 0;
        const safe = i > 0 ? backOut(lin(f, burnAt + 8 + i * 3, burnAt + 18 + i * 3)) : 0;
        const color = burnt > 0.5 ? BAD : BLUE;
        return (
          <div key={i} style={{ width: cw, height: 150, borderRadius: 30, background: `color-mix(in srgb, ${burnt > 0 ? BAD : BLUE} ${8 + burnt * 10}%, #FFFFFF)`, border: `3px solid color-mix(in srgb, ${color} 30%, transparent)`, position: "relative", transform: `scale(${p}) rotate(${burnt * -3}deg)`, opacity: clamp((f - at - i * 4) / 4) }}>
            <div style={{ position: "absolute", left: 26, top: 30 }}>
              <Icon name={burnt > 0.5 ? "flame" : "globe"} size={64} color={color} />
            </div>
            <div style={{ position: "absolute", left: 26, right: 26, bottom: 30, height: 14, borderRadius: 7, background: `color-mix(in srgb, ${color} 30%, #FFFFFF)` }} />
            {safe > 0 ? (
              <div style={{ position: "absolute", right: 18, top: 18, width: 56, height: 56, borderRadius: 28, background: GOOD, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${safe})` }}>
                <Icon name="check" size={34} color="#FFFFFF" />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

export const RiseChart: React.FC<{ f: number; from: number; to: number; x: number; y: number; w: number; h: number; color?: string }> = ({ f, from, to, x, y, w, h, color = "#FFFFFF" }) => {
  const p = inOut(lin(f, from, to));
  const pts = Array.from({ length: 41 }, (_, i) => {
    const u = i / 40;
    const v = 1 / (1 + Math.exp(-9 * (u - 0.45)));
    return [u * w, h - v * h * 0.9] as const;
  });
  const d = pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`).join(" ");
  const headIdx = Math.round(p * 40);
  const head = pts[headIdx] ?? [0, h];
  return (
    <svg style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "visible" }}>
      <path d={`${d} L${w} ${h} L0 ${h} Z`} fill={color} opacity={0.12} style={{ clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }} />
      <path d={d} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 2`} />
      {p > 0 ? <circle cx={head[0]} cy={head[1]} r={14} fill={color} /> : null}
    </svg>
  );
};

export const Gauge: React.FC<{ f: number; from: number; settle: number; x: number; y: number; r: number }> = ({ f, from, settle, x, y, r }) => {
  const sweep = expoOut(lin(f, from, settle));
  const wobble = f > settle ? Math.sin((f - settle) / 3) * 3 * Math.exp(-(f - settle) / 12) : 0;
  const angle = -90 + sweep * 95 + wobble;
  const arc = (a0: number, a1: number) => {
    const p = (a: number) => [x + r * Math.cos(((a - 180) * Math.PI) / 180), y + r * Math.sin(((a - 180) * Math.PI) / 180)];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    return `M${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1}`;
  };
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: x * 2, height: y + 40, overflow: "visible" }}>
      <path d={arc(0, 128)} stroke={GOOD} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d={arc(140, 180)} stroke={BAD} strokeWidth={30} fill="none" strokeLinecap="round" />
      <g transform={`rotate(${angle} ${x} ${y})`}>
        <path d={`M${x - 10} ${y} L${x} ${y - r + 30} L${x + 10} ${y} Z`} fill="#FFFFFF" />
      </g>
      <circle cx={x} cy={y} r={20} fill="#FFFFFF" />
    </svg>
  );
};

export const InboxTray: React.FC<{ f: number; drops: number[]; x: number; y: number; w: number }> = ({ f, drops, x, y, w }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: 200 }}>
    {drops.map((at, i) => {
      const p = expoOut(lin(f, at, at + 14));
      if (f < at) return null;
      const landed = f >= at + 10;
      return (
        <div key={i} style={{ position: "absolute", left: 30 + i * ((w - 200) / Math.max(1, drops.length - 1)), top: -220 + 230 * p, width: 140, height: 100, borderRadius: 18, background: landed ? GOOD : "#FFFFFF", boxShadow: "0 10px 20px rgba(20,24,40,0.18)", display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${(1 - p) * (i % 2 ? 12 : -12)}deg)` }}>
          <Icon name={landed ? "check" : "mail"} size={56} color={landed ? "#FFFFFF" : BLUE} />
        </div>
      );
    })}
  </div>
);
