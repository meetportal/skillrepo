import React from "react";
import { AbsoluteFill, random } from "remotion";
import { SANS } from "../../lib/brand";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";

export const TIERS = [
  { label: "S", color: "#FF7A7A" },
  { label: "A", color: "#FFB772" },
  { label: "B", color: "#FFDC6E" },
  { label: "C", color: "#F2F27A" },
  { label: "D", color: "#B6EE7C" },
  { label: "F", color: "#7CC4FF" },
];
export const BOARD = { x: 60, y: 250, w: 960, titleH: 130, rowH: 212, labelW: 180 };
export const BOARD_BG = "#16171C";
export const ROW_BG = "#23252D";
export const TILE = "#FFFDF6";
export const TILE_INK = "#1B1D24";
export const GOLD = "#FFD24A";

export const rowTop = (i: number) => BOARD.y + BOARD.titleH + i * BOARD.rowH;
export const slotRect = (i: number, w = 700) => ({ x: BOARD.x + BOARD.labelW + 22, y: rowTop(i) + 18, w, h: BOARD.rowH - 36 });

type Shot = { at: number; x: number; y: number; s: number; r?: number };

export const tierCam = (f: number, shots: Shot[], len = 22) => {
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

export const kick = (f: number, ats: number[], amount = 10) => {
  const at = [...ats].reverse().find((a) => f >= a);
  if (at === undefined || f >= at + 12) return "none";
  const k = 1 - (f - at) / 12;
  return `translate(${(random(`tk${f}x`) - 0.5) * 2 * amount * k}px, ${(random(`tk${f}y`) - 0.5) * 2 * amount * k}px) scale(${1 + 0.025 * k})`;
};

export const Backdrop: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 40%, #343846 0%, #1C1E26 60%, #0F1015 100%)" }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.05) 2px, transparent 2.5px)", backgroundSize: "36px 36px" }} />
  </AbsoluteFill>
);

export const Board: React.FC<{ f: number; title: string; titleAt?: number; introAt?: number; flashes?: { row: number; at: number }[]; glowRow?: { row: number; at: number } }> = ({ f, title, titleAt = 0, introAt = -30, flashes = [], glowRow }) => {
  const tp = expoOut(lin(f, titleAt, titleAt + 14));
  const total = BOARD.titleH + TIERS.length * BOARD.rowH;
  return (
    <div style={{ position: "absolute", left: BOARD.x, top: BOARD.y, width: BOARD.w, height: total }}>
      <div style={{ position: "absolute", inset: -10, borderRadius: 30, background: BOARD_BG, boxShadow: "0 40px 80px rgba(0,0,0,0.6), inset 0 2px 0 rgba(255,255,255,0.08)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: BOARD.titleH, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 74, color: "#FFFFFF", letterSpacing: "0.01em", opacity: tp, transform: `translateY(${(1 - tp) * -20}px) scale(${0.9 + 0.1 * tp})` }}>
        {title}
      </div>
      {TIERS.map((tier, i) => {
        const top = BOARD.titleH + i * BOARD.rowH;
        const appear = backOut(lin(f, introAt + i * 5, introAt + i * 5 + 12));
        const track = expoOut(lin(f, introAt + i * 5 - 4, introAt + i * 5 + 10));
        const flash = flashes.filter((fl) => fl.row === i && f >= fl.at).map((fl) => 1 - clamp((f - fl.at) / 16))[0] ?? 0;
        const glow = glowRow && glowRow.row === i ? expoOut(lin(f, glowRow.at, glowRow.at + 14)) : 0;
        const pulse = glow > 0 ? 0.75 + 0.25 * Math.sin((f - (glowRow?.at ?? 0)) / 5) : 0;
        return (
          <div key={tier.label} style={{ position: "absolute", left: 0, right: 0, top: top + 6, height: BOARD.rowH - 12, display: "flex", gap: 10 }}>
            <div style={{ width: BOARD.labelW, height: "100%", borderRadius: 18, background: tier.color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 132, color: TILE_INK, transform: `scale(${appear * (1 + 0.14 * flash)})`, boxShadow: `inset 0 -10px 0 rgba(0,0,0,0.14), inset 0 6px 0 rgba(255,255,255,0.35)${glow > 0 ? `, 0 0 ${60 * glow * pulse}px rgba(255,210,74,${0.8 * glow})` : ""}` }}>
              {tier.label}
            </div>
            <div style={{ flex: 1, height: "100%", borderRadius: 18, background: ROW_BG, transformOrigin: "0 50%", transform: `scaleX(${track})`, boxShadow: `inset 0 4px 14px rgba(0,0,0,0.5)${flash > 0 ? `, inset 0 0 0 ${6 * flash}px ${tier.color}` : ""}${glow > 0 ? `, inset 0 0 ${40 * glow}px rgba(255,210,74,${0.35 * glow * pulse})` : ""}`, backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0 2px, transparent 2px 60px)" }} />
          </div>
        );
      })}
    </div>
  );
};

export const Dim: React.FC<{ f: number; from: number; to: number }> = ({ f, from, to }) => {
  const k = clamp(lin(f, from, from + 10) - lin(f, to - 4, to + 6));
  if (k <= 0) return null;
  return <AbsoluteFill style={{ background: `rgba(8,9,14,${0.62 * k})` }} />;
};

export const HeldCard: React.FC<{ f: number; at: number; dropAt: number; row: number; w?: number; h?: number; slotW?: number; children: React.ReactNode }> = ({ f, at, dropAt, row, w = 900, h = 700, slotW = 700, children }) => {
  if (f < at) return null;
  const drop = inOut(lin(f, dropAt, dropAt + 12));
  if (drop >= 1) return null;
  const rise = backOut(lin(f, at, at + 14));
  const slot = slotRect(row, slotW);
  const cx0 = 540;
  const cy0 = 960 + (1 - expoOut(lin(f, at, at + 14))) * 600;
  const cx1 = slot.x + slot.w / 2;
  const cy1 = slot.y + slot.h / 2;
  const cx = cx0 + (cx1 - cx0) * drop;
  const cy = cy0 + (cy1 - cy0) * drop - Math.sin(drop * Math.PI) * 80;
  const s = (0.6 + 0.4 * rise) * (1 - drop) + (slot.h / h) * drop;
  const wob = (1 - drop) * (Math.sin(f / 5) * 2.6 + Math.sin(f / 11) * 1.2);
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, transform: `scale(${s}) rotate(${wob}deg)`, opacity: clamp((f - at) / 4) * (1 - clamp((drop - 0.75) * 4)), zIndex: 10 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 40, background: TILE, boxShadow: `0 ${40 - 30 * drop}px ${70 - 50 * drop}px rgba(0,0,0,0.55), inset 0 -14px 0 rgba(0,0,0,0.08)`, overflow: "hidden" }}>{children}</div>
    </div>
  );
};

export const RowTile: React.FC<{ f: number; at: number; row: number; w?: number; color?: string; children: React.ReactNode }> = ({ f, at, row, w = 700, color = TILE, children }) => {
  if (f < at) return null;
  const slot = slotRect(row, w);
  const p = lin(f, at, at + 10);
  const squash = Math.sin(clamp(p) * Math.PI) * (1 - p) * 0.25;
  return (
    <div style={{ position: "absolute", left: slot.x, top: slot.y, width: slot.w, height: slot.h, transformOrigin: "50% 100%", transform: `scale(${1 + squash * 0.3}, ${1 - squash})`, borderRadius: 22, background: color, boxShadow: "0 10px 20px rgba(0,0,0,0.45), inset 0 -8px 0 rgba(0,0,0,0.08)", display: "flex", alignItems: "center", gap: 18, padding: "0 22px", boxSizing: "border-box", overflow: "hidden", zIndex: 5 }}>
      {children}
    </div>
  );
};

export const Sparkles: React.FC<{ f: number; at: number; x: number; y: number; n?: number; spread?: number; colors?: string[] }> = ({ f, at, x, y, n = 22, spread = 520, colors = [GOLD, "#FFFFFF", "#FF7A7A", "#7CC4FF", "#B6EE7C"] }) => {
  if (f < at || f > at + 40) return null;
  const p = (f - at) / 40;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = random(`sp-a-${at}-${i}`) * Math.PI * 2;
        const d = (0.3 + random(`sp-d-${at}-${i}`) * 0.7) * spread * expoOut(p);
        const sx = x + Math.cos(a) * d;
        const sy = y + Math.sin(a) * d * 0.7 + p * p * 160;
        const size = 14 + random(`sp-s-${at}-${i}`) * 18;
        return <div key={i} style={{ position: "absolute", left: sx - size / 2, top: sy - size / 2, width: size, height: size * (i % 3 === 0 ? 1 : 0.5), borderRadius: i % 2 ? 4 : "50%", background: colors[i % colors.length], opacity: 1 - p, transform: `rotate(${f * 12 + i * 40}deg)`, zIndex: 12 }} />;
      })}
    </>
  );
};

export const CardLine: React.FC<{ f: number; at: number; icon?: React.ReactNode; text: string; size?: number; color?: string }> = ({ f, at, icon, text, size = 64, color = TILE_INK }) => {
  const p = f < at ? 0 : backOut(lin(f, at, at + 12));
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24, opacity: clamp((f - at) / 4), transform: `translateX(${(1 - p) * -40}px)` }}>
      {icon}
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, color, lineHeight: 1.04, textTransform: "uppercase", whiteSpace: "pre-line" }}>{text}</div>
    </div>
  );
};

export const IconGlobe: React.FC<{ size?: number; color?: string }> = ({ size = 90, color = "#2870BC" }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke={color} strokeWidth={3.4} strokeLinecap="round">
    <circle cx={20} cy={20} r={16} />
    <ellipse cx={20} cy={20} rx={7} ry={16} />
    <path d="M4 20 H36 M7 12 H33 M7 28 H33" />
  </svg>
);

export const IconFlame: React.FC<{ size?: number }> = ({ size = 90 }) => (
  <svg width={size} height={size} viewBox="-40 -100 80 104">
    <path d="M0 0 C-30 0 -36 -30 -20 -54 C-16 -40 -6 -38 -4 -46 C-6 -66 6 -84 18 -92 C14 -70 36 -58 34 -30 C34 -10 20 0 0 0 Z" fill="#FF9F3A" />
    <path d="M0 -6 C-12 -6 -14 -22 -4 -32 C0 -24 8 -28 10 -36 C18 -26 16 -6 0 -6 Z" fill="#FFE29A" />
  </svg>
);

export const IconGauge: React.FC<{ size?: number }> = ({ size = 90 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d="M5 28 A15 15 0 0 1 35 28" fill="none" stroke="#E6E2D6" strokeWidth={6} />
    <path d="M5 28 A15 15 0 0 1 20 13" fill="none" stroke="#22A873" strokeWidth={6} />
    <line x1={20} y1={28} x2={12} y2={18} stroke={TILE_INK} strokeWidth={3.4} strokeLinecap="round" />
    <circle cx={20} cy={28} r={3.4} fill={TILE_INK} />
  </svg>
);

export const IconPile: React.FC<{ size?: number; color?: string }> = ({ size = 120, color = "#E8404F" }) => (
  <svg width={size} height={size} viewBox="0 0 60 60">
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i} transform={`translate(${30 + (i % 2 ? 6 : -6) + (i - 2) * 1.5} ${50 - i * 8}) rotate(${(i % 2 ? 1 : -1) * (6 + i * 2)})`}>
        <rect x={-16} y={-10} width={32} height={20} rx={3} fill="#FFFFFF" stroke={color} strokeWidth={2.6} />
        <path d="M-14 -8 L0 2 L14 -8" fill="none" stroke={color} strokeWidth={2.6} strokeLinejoin="round" />
      </g>
    ))}
  </svg>
);

export const IconBlast: React.FC<{ size?: number }> = ({ size = 120 }) => (
  <svg width={size} height={size} viewBox="0 0 60 60">
    <polygon points="30,4 35,20 52,14 41,28 56,36 38,38 42,56 30,44 18,56 22,38 4,36 19,28 8,14 25,20" fill="#FF9F3A" stroke="#E8404F" strokeWidth={2.4} strokeLinejoin="round" />
    <rect x={20} y={23} width={20} height={14} rx={2} fill="#FFFFFF" stroke={TILE_INK} strokeWidth={2.2} />
    <path d="M21 24 L30 31 L39 24" fill="none" stroke={TILE_INK} strokeWidth={2.2} strokeLinejoin="round" />
  </svg>
);

export const MailMark: React.FC<{ size: number; color?: string }> = ({ size, color = "#2870BC" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
    <rect x={2} y={4} width={20} height={16} rx={2} />
  </svg>
);
