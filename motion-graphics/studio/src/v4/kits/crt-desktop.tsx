import React from "react";
import { AbsoluteFill, random } from "remotion";
import { SANS, SERIF } from "../../lib/brand";
import { clamp, expoOut, inOut } from "../craft";

export const D = {
  wall: "#3B4656",
  wallDark: "#2A3240",
  wood: "#8B5B3A",
  woodDark: "#6E4428",
  beige: "#E6DDC6",
  beigeDark: "#CFC3A6",
  beigeShadow: "#A99D80",
  desk: "#0E7C7B",
  deskDark: "#0A6463",
  grey: "#C3C3C3",
  greyLight: "#FFFFFF",
  greyDark: "#7B7B7B",
  greyDeep: "#3D3D3D",
  title: "linear-gradient(90deg, #0A246A, #3A6EA5)",
  titleOff: "linear-gradient(90deg, #7B7B7B, #A9A9A9)",
  ink: "#111111",
  red: "#D62828",
  green: "#1E9E50",
  yellow: "#F4C424",
  navy: "#0A246A",
};

export const SCREEN = { x: 92, y: 150, w: 896, h: 1060 };
export const BEVEL_OUT = `inset 3px 3px 0 ${D.greyLight}, inset -3px -3px 0 ${D.greyDeep}, inset 6px 6px 0 #E4E4E4, inset -6px -6px 0 ${D.greyDark}`;
export const BEVEL_IN = `inset 3px 3px 0 ${D.greyDark}, inset -3px -3px 0 ${D.greyLight}`;

export type Pt = [number, number];
export type Key = { at: number; x: number; y: number; press?: number; drag?: boolean };

export const ease = (f: number, a: number, b: number) => inOut(clamp((f - a) / Math.max(1, b - a)));

export const cursorAt = (f: number, keys: Key[], move = 12) => {
  let cur = keys[0] ?? { at: 0, x: 448, y: 530 };
  let prev = cur;
  for (const k of keys) {
    if (f >= k.at) {
      prev = cur;
      cur = k;
    }
  }
  const p = ease(f, cur.at, cur.at + move);
  const pressing = (cur.drag === true && f < cur.at + move) || (cur.press !== undefined && f >= cur.at + move && f < cur.at + move + cur.press);
  return { x: prev.x + (cur.x - prev.x) * p, y: prev.y + (cur.y - prev.y) * p, down: pressing };
};

export const Cursor: React.FC<{ x: number; y: number; down?: boolean; size?: number }> = ({ x, y, down, size = 78 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: size, height: size * 1.4, transform: `scale(${down ? 0.86 : 1})`, transformOrigin: "0 0", zIndex: 50, filter: "drop-shadow(4px 6px 0 rgba(0,0,0,0.35))" }}>
    <svg viewBox="0 0 20 28" width={size} height={size * 1.4}>
      <path d="M 1 1 L 1 22 L 6 17 L 10 26 L 13.5 24.5 L 9.5 16 L 16 16 Z" fill={D.greyLight} stroke={D.ink} strokeWidth={1.4} strokeLinejoin="round" />
    </svg>
    {down ? <div style={{ position: "absolute", left: -26, top: -26, width: 52, height: 52, borderRadius: "50%", border: `5px solid ${D.yellow}`, opacity: 0.9 }} /> : null}
  </div>
);

export const Button: React.FC<{ label: string; pressed?: boolean; w?: number; size?: number; primary?: boolean }> = ({ label, pressed, w = 220, size = 40, primary }) => (
  <div style={{ width: w, height: size * 1.9, background: D.grey, boxShadow: pressed ? BEVEL_IN : BEVEL_OUT, outline: primary ? `3px solid ${D.ink}` : undefined, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 700, fontSize: size, color: D.ink, transform: pressed ? "translate(2px, 2px)" : undefined }}>
    {label}
  </div>
);

export const TitleBar: React.FC<{ title: string; size?: number; active?: boolean; icon?: React.ReactNode }> = ({ title, size = 40, active = true, icon }) => (
  <div style={{ height: size * 1.6, background: active ? D.title : D.titleOff, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 8px 0 14px" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: SANS, fontWeight: 700, fontSize: size, color: D.greyLight, whiteSpace: "nowrap", overflow: "hidden" }}>
      {icon}
      {title}
    </div>
    <div style={{ display: "flex", gap: 6 }}>
      {["_", "\u25A1", "\u00D7"].map((c) => (
        <div key={c} style={{ width: size * 1.15, height: size * 1.05, background: D.grey, boxShadow: BEVEL_OUT, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: size * 0.75, color: D.ink, lineHeight: 1 }}>{c}</div>
      ))}
    </div>
  </div>
);

export type Motion = { openAt?: number; from?: Pt; closeAt?: number; to?: Pt; dur?: number; shrink?: boolean };

export const windowMotion = (f: number, x: number, y: number, m: Motion) => {
  if (m.openAt !== undefined && f < m.openAt) return null;
  if (m.closeAt !== undefined && f >= m.closeAt + (m.dur ?? 12)) return null;
  let tx = x;
  let ty = y;
  let s = 1;
  if (m.openAt !== undefined) {
    const p = expoOut(clamp((f - m.openAt) / 9));
    const from = m.from ?? [x, y];
    tx = from[0] + (x - from[0]) * p;
    ty = from[1] + (y - from[1]) * p;
    s = 0.25 + 0.75 * p;
  }
  if (m.closeAt !== undefined && f >= m.closeAt) {
    const p = ease(f, m.closeAt, m.closeAt + (m.dur ?? 12));
    const to = m.to ?? [x, y];
    tx = x + (to[0] - x) * p;
    ty = y + (to[1] - y) * p;
    if (m.shrink !== false) s = 1 - 0.92 * Math.pow(p, 1.6);
  }
  return { x: tx, y: ty, s };
};

export const Win: React.FC<{ f: number; x: number; y: number; w: number; title: string; motion?: Motion; active?: boolean; titleSize?: number; icon?: React.ReactNode; children: React.ReactNode; z?: number; pad?: number }> = ({ f, x, y, w, title, motion = {}, active = true, titleSize = 40, icon, children, z, pad = 28 }) => {
  const m = windowMotion(f, x, y, motion);
  if (!m) return null;
  return (
    <div style={{ position: "absolute", left: m.x, top: m.y, width: w, transform: `scale(${m.s})`, transformOrigin: "0 0", background: D.grey, boxShadow: `${BEVEL_OUT}, 10px 12px 0 rgba(0,0,0,0.28)`, padding: 6, zIndex: z }}>
      <TitleBar title={title} size={titleSize} active={active} icon={icon} />
      <div style={{ padding: pad }}>{children}</div>
    </div>
  );
};

export const ErrIcon: React.FC<{ size?: number }> = ({ size = 72 }) => (
  <svg viewBox="0 0 40 40" width={size} height={size} style={{ flexShrink: 0 }}>
    <circle cx={20} cy={20} r={18} fill={D.red} stroke={D.ink} strokeWidth={2} />
    <path d="M 13 13 L 27 27 M 27 13 L 13 27" stroke={D.greyLight} strokeWidth={5} strokeLinecap="round" />
  </svg>
);

export const OkIcon: React.FC<{ size?: number }> = ({ size = 72 }) => (
  <svg viewBox="0 0 40 40" width={size} height={size} style={{ flexShrink: 0 }}>
    <circle cx={20} cy={20} r={18} fill={D.green} stroke={D.ink} strokeWidth={2} />
    <path d="M 11 21 L 17 27 L 29 13" stroke={D.greyLight} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ErrorBox: React.FC<{ f: number; x: number; y: number; w?: number; title?: string; text: string; sub?: string; size?: number; motion?: Motion; z?: number; active?: boolean }> = ({ f, x, y, w = 560, title = "Error", text, sub, size = 48, motion, z, active }) => (
  <Win f={f} x={x} y={y} w={w} title={title} motion={motion} z={z} titleSize={Math.max(30, size * 0.7)} active={active} pad={Math.max(16, size * 0.45)}>
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.45 }}>
      <ErrIcon size={size * 1.35} />
      <div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, color: D.ink, lineHeight: 1.05, whiteSpace: "nowrap" }}>{text}</div>
        {sub ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: size * 0.5, color: D.greyDeep, marginTop: 6, whiteSpace: "nowrap" }}>{sub}</div> : null}
      </div>
    </div>
  </Win>
);

export const Check: React.FC<{ on: boolean; size?: number }> = ({ on, size = 54 }) => (
  <div style={{ width: size, height: size, background: D.greyLight, boxShadow: BEVEL_IN, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    {on ? (
      <svg viewBox="0 0 20 20" width={size * 0.8} height={size * 0.8}>
        <path d="M 3 10 L 8 15 L 17 4" stroke={D.green} strokeWidth={3.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ) : null}
  </div>
);

export const Progress: React.FC<{ value: number; w: number; blocks?: number }> = ({ value, w, blocks = 16 }) => {
  const n = Math.round(clamp(value) * blocks);
  return (
    <div style={{ width: w, height: 52, background: D.greyLight, boxShadow: BEVEL_IN, padding: 7, display: "flex", gap: 5, boxSizing: "border-box" }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ width: (w - 14 - 5 * (blocks - 1)) / blocks, height: "100%", background: D.navy }} />
      ))}
    </div>
  );
};

export type IconKind = "folder" | "trash" | "inbox" | "computer" | "setup" | "brand";

export const IconGlyph: React.FC<{ kind: IconKind; size: number; full?: number }> = ({ kind, size, full = 0 }) => (
  <svg viewBox="0 0 40 40" width={size} height={size}>
    {kind === "folder" ? (
      <>
        <path d="M 3 10 L 15 10 L 18 13 L 37 13 L 37 34 L 3 34 Z" fill={D.yellow} stroke={D.ink} strokeWidth={1.6} />
        <path d="M 3 16 L 37 16" stroke={D.ink} strokeWidth={1.2} opacity={0.5} />
      </>
    ) : null}
    {kind === "trash" ? (
      <>
        {full > 0 ? (
          <g>
            {Array.from({ length: Math.min(6, Math.ceil(full)) }, (_, i) => (
              <rect key={i} x={9 + (i % 3) * 7} y={4 + Math.floor(i / 3) * -4 + 2} width={9} height={7} fill={i % 2 ? D.greyLight : "#F2D0D0"} stroke={D.ink} strokeWidth={1} transform={`rotate(${(i % 3) * 18 - 18} ${13 + (i % 3) * 7} 8)`} />
            ))}
          </g>
        ) : null}
        <path d="M 8 11 L 32 11 L 29 37 L 11 37 Z" fill="#B9C4CF" stroke={D.ink} strokeWidth={1.6} />
        <path d="M 15 15 L 16 33 M 20 15 L 20 33 M 25 15 L 24 33" stroke={D.ink} strokeWidth={1.2} opacity={0.6} />
        <rect x={6} y={8} width={28} height={4} fill="#8E9AA6" stroke={D.ink} strokeWidth={1.4} />
      </>
    ) : null}
    {kind === "inbox" ? (
      <>
        <rect x={4} y={10} width={32} height={22} fill={D.greyLight} stroke={D.ink} strokeWidth={1.6} />
        <path d="M 5 11 L 20 23 L 35 11" fill="none" stroke={D.ink} strokeWidth={1.6} />
      </>
    ) : null}
    {kind === "computer" ? (
      <>
        <rect x={6} y={5} width={28} height={21} fill={D.beige} stroke={D.ink} strokeWidth={1.6} />
        <rect x={9} y={8} width={22} height={15} fill={D.desk} />
        <rect x={4} y={29} width={32} height={6} fill={D.beige} stroke={D.ink} strokeWidth={1.6} />
      </>
    ) : null}
    {kind === "setup" ? (
      <>
        <rect x={7} y={6} width={26} height={30} fill={D.greyLight} stroke={D.ink} strokeWidth={1.6} />
        <path d="M 12 14 L 28 14 M 12 20 L 28 20 M 12 26 L 22 26" stroke={D.ink} strokeWidth={1.6} />
        <circle cx={30} cy={31} r={7} fill={D.red} stroke={D.ink} strokeWidth={1.4} />
        <path d="M 30 27 L 30 31.5 M 30 34 L 30 34.5" stroke={D.greyLight} strokeWidth={2} strokeLinecap="round" />
      </>
    ) : null}
    {kind === "brand" ? (
      <>
        <rect x={4} y={8} width={32} height={24} rx={3} fill="#2870BC" stroke={D.ink} strokeWidth={1.6} />
        <path d="M 6 11 L 20 22 L 34 11" fill="none" stroke={D.greyLight} strokeWidth={2.4} strokeLinejoin="round" />
      </>
    ) : null}
  </svg>
);

export const DeskIcon: React.FC<{ x: number; y: number; kind: IconKind; label: string; selected?: boolean; size?: number; full?: number; pop?: number }> = ({ x, y, kind, label, selected, size = 104, full, pop = 1 }) => (
  <div style={{ position: "absolute", left: x - 110, top: y, width: 220, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, transform: `scale(${pop})` }}>
    <div style={{ filter: selected ? "brightness(0.7) sepia(1) hue-rotate(190deg) saturate(3)" : undefined }}>
      <IconGlyph kind={kind} size={size} full={full} />
    </div>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: D.greyLight, background: selected ? D.navy : "transparent", padding: "0 8px", textShadow: selected ? "none" : "2px 2px 0 rgba(0,0,0,0.55)", whiteSpace: "nowrap" }}>{label}</div>
  </div>
);

export const Wallpaper: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 70% at 50% 40%, ${glow > 0 ? `rgba(120,230,200,${0.25 * glow})` : "rgba(0,0,0,0)"} 0%, rgba(0,0,0,0) 70%), ${D.desk}` }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(0,0,0,0.12) 22%, transparent 26%)", backgroundSize: "6px 6px" }} />
  </AbsoluteFill>
);

export const Taskbar: React.FC<{ tasks: { label: string; active?: boolean; icon?: IconKind }[]; startDown?: boolean }> = ({ tasks, startDown }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 92, background: D.grey, boxShadow: `inset 0 3px 0 ${D.greyLight}`, display: "flex", alignItems: "center", gap: 10, padding: "0 10px", zIndex: 40 }}>
    <div style={{ height: 70, padding: "0 18px", display: "flex", alignItems: "center", gap: 10, background: D.grey, boxShadow: startDown ? BEVEL_IN : BEVEL_OUT, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: D.ink }}>
      <IconGlyph kind="computer" size={46} />
      Start
    </div>
    {tasks.map((t) => (
      <div key={t.label} style={{ height: 70, maxWidth: 330, padding: "0 16px", display: "flex", alignItems: "center", gap: 10, background: t.active ? "#DADADA" : D.grey, boxShadow: t.active ? BEVEL_IN : BEVEL_OUT, fontFamily: SANS, fontWeight: 700, fontSize: 34, color: D.ink, whiteSpace: "nowrap", overflow: "hidden" }}>
        {t.icon ? <IconGlyph kind={t.icon} size={40} /> : null}
        {t.label}
      </div>
    ))}
  </div>
);

export const Glass: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ pointerEvents: "none", zIndex: 60 }}>
    <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(180deg, rgba(0,0,0,0.07) 0 2px, transparent 2px 5px)", backgroundPosition: `0 ${f % 5}px` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 70% at 50% 50%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.34) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(155deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.04) 26%, rgba(255,255,255,0) 40%)" }} />
  </AbsoluteFill>
);

export const Computer: React.FC<{ f: number; led?: string; screen: React.ReactNode; shake?: number }> = ({ f, led = D.green, screen, shake = 0 }) => {
  const sx = shake ? (random(`sx${Math.floor(f / 2)}`) - 0.5) * shake : 0;
  const sy = shake ? (random(`sy${Math.floor(f / 2)}`) - 0.5) * shake : 0;
  return (
    <AbsoluteFill style={{ background: D.wall, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${D.wallDark} 0%, ${D.wall} 40%, #485468 70%)` }} />
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0 60px, transparent 60px 120px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1370, bottom: 0, background: `linear-gradient(180deg, ${D.wood} 0%, ${D.woodDark} 100%)` }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(178deg, rgba(0,0,0,0.08) 0 3px, transparent 3px 22px)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 14, background: "rgba(0,0,0,0.28)" }} />
      </div>
      <div style={{ position: "absolute", left: 320, top: 1320, width: 440, height: 80, background: `linear-gradient(180deg, ${D.beigeDark}, ${D.beigeShadow})`, clipPath: "polygon(12% 0, 88% 0, 100% 100%, 0 100%)", boxShadow: "0 10px 20px rgba(0,0,0,0.4)" }} />
      <div style={{ position: "absolute", left: 30, top: 80, width: 1020, height: 1260, transform: `translate(${sx}px, ${sy}px)` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 46, background: `linear-gradient(160deg, #F1EAD6 0%, ${D.beige} 45%, ${D.beigeDark} 100%)`, boxShadow: "0 30px 50px rgba(0,0,0,0.5), inset 0 -10px 0 rgba(0,0,0,0.08), inset 0 6px 0 rgba(255,255,255,0.6)" }} />
        <div style={{ position: "absolute", left: 40, top: 46, right: 40, bottom: 112, borderRadius: 34, background: D.beigeShadow, boxShadow: "inset 0 8px 18px rgba(0,0,0,0.35)" }} />
        <div style={{ position: "absolute", left: SCREEN.x - 30, top: SCREEN.y - 80, width: SCREEN.w, height: SCREEN.h, borderRadius: 26, overflow: "hidden", background: "#000" }}>
          {screen}
          <Glass f={f} />
        </div>
        <div style={{ position: "absolute", left: 70, bottom: 52, width: 260, height: 18, borderRadius: 9, background: D.beigeShadow, boxShadow: "inset 0 3px 4px rgba(0,0,0,0.35)" }} />
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ position: "absolute", left: 560 + i * 44, bottom: 50, width: 26, height: 26, borderRadius: 4, background: D.beigeDark, boxShadow: "inset 0 2px 3px rgba(0,0,0,0.3)" }} />
        ))}
        <div style={{ position: "absolute", right: 70, bottom: 46, width: 34, height: 34, borderRadius: "50%", background: led, boxShadow: `0 0 18px ${led}, inset 0 -3px 4px rgba(0,0,0,0.3)` }} />
      </div>
      <div style={{ position: "absolute", left: 120, top: 1470, width: 730, height: 290, transform: "perspective(900px) rotateX(38deg)", transformOrigin: "50% 0" }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: `linear-gradient(180deg, ${D.beige}, ${D.beigeDark})`, boxShadow: "0 22px 30px rgba(0,0,0,0.45)" }} />
        <div style={{ position: "absolute", left: 24, top: 24, right: 24, bottom: 24, display: "grid", gridTemplateColumns: "repeat(15, 1fr)", gap: 7 }}>
          {Array.from({ length: 75 }, (_, i) => (
            <div key={i} style={{ background: i >= 64 && i <= 70 ? "#EFE8D4" : "#F4EEDD", borderRadius: 5, boxShadow: "inset 0 -5px 0 rgba(0,0,0,0.13)", gridColumn: i === 67 ? "span 1" : undefined }} />
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 890, top: 1520, width: 150, height: 210, borderRadius: 18, background: D.desk, transform: "perspective(900px) rotateX(38deg)", boxShadow: "0 16px 22px rgba(0,0,0,0.4)" }} />
      <div style={{ position: "absolute", left: 925, top: 1560, width: 80, height: 120, borderRadius: "40px 40px 34px 34px", background: `linear-gradient(170deg, #F3ECDA, ${D.beigeDark})`, transform: "perspective(900px) rotateX(38deg)", boxShadow: "0 10px 12px rgba(0,0,0,0.4)" }}>
        <div style={{ position: "absolute", left: 38, top: 0, width: 4, height: 46, background: D.beigeShadow }} />
      </div>
    </AbsoluteFill>
  );
};

export const deskCam = (f: number, keys: { at: number; s: number; y?: number }[], len = 24) => {
  let cur = keys[0] ?? { at: 0, s: 1 };
  let prev = cur;
  for (const k of keys) {
    if (f >= k.at) {
      prev = cur;
      cur = k;
    }
  }
  const p = ease(f, cur.at, cur.at + len);
  const s = prev.s + (cur.s - prev.s) * p;
  const y = (prev.y ?? 0) + ((cur.y ?? 0) - (prev.y ?? 0)) * p;
  return `translateY(${y}px) scale(${s})`;
};

export const Wizard: React.FC<{ f: number; x: number; y: number; w: number; title: string; motion?: Motion; heading: string; items: { label: string; parts?: { text: string; at: number }[]; at: number }[]; progress: number; nextDown?: boolean; done?: { at: number; text: string; sub?: string } }> = ({ f, x, y, w, title, motion, heading, items, progress, nextDown, done }) => {
  const finished = done !== undefined && f >= done.at;
  return (
    <Win f={f} x={x} y={y} w={w} title={title} motion={motion} titleSize={40} icon={<IconGlyph kind="brand" size={44} />} pad={0} z={30}>
      <div style={{ display: "flex" }}>
        <div style={{ width: 170, background: "linear-gradient(180deg, #2870BC 0%, #0A246A 100%)", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 40, gap: 28 }}>
          <IconGlyph kind="brand" size={120} />
          <IconGlyph kind="computer" size={100} />
        </div>
        <div style={{ flex: 1, padding: "30px 30px 26px", minHeight: 640, display: "flex", flexDirection: "column" }}>
          {finished ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>
              <div style={{ transform: `scale(${0.6 + 0.4 * expoOut(clamp((f - done.at) / 8))})` }}>
                <OkIcon size={190} />
              </div>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 82, color: D.ink, lineHeight: 1, whiteSpace: "nowrap" }}>{done.text}</div>
              {done.sub ? <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 48, color: D.navy }}>{done.sub}</div> : null}
            </div>
          ) : (
            <>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: D.ink, marginBottom: 22, whiteSpace: "nowrap" }}>{heading}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                {items.map((it) => {
                  const on = f >= it.at;
                  const fresh = on && f < it.at + 8;
                  return (
                    <div key={it.label} style={{ display: "flex", alignItems: "center", gap: 20, padding: "6px 10px", background: fresh ? "rgba(10,36,106,0.14)" : "transparent" }}>
                      <Check on={on} size={58} />
                      {it.parts ? (
                        <div style={{ display: "flex", gap: 14 }}>
                          {it.parts.map((p) => (
                            <div key={p.text} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 50, color: f >= p.at ? D.ink : "#8A8A8A", whiteSpace: "nowrap", borderBottom: f >= p.at ? `5px solid ${D.green}` : "5px solid transparent" }}>{p.text}</div>
                          ))}
                        </div>
                      ) : (
                        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 54, color: on ? D.ink : "#8A8A8A", whiteSpace: "nowrap" }}>{it.label}</div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div style={{ marginTop: "auto", paddingTop: 26 }}>
                <Progress value={progress} w={w - 170 - 60 - 12} />
              </div>
            </>
          )}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 18, marginTop: 24 }}>
            {finished ? <Button label="Finish" pressed={nextDown} w={230} primary /> : <Button label="Next >" pressed={nextDown} w={230} primary />}
          </div>
        </div>
      </div>
    </Win>
  );
};
