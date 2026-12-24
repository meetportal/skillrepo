import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, settle, snap, tween } from "./premium";

export const SW = {
  oled: "#040507",
  white: "#F7F5F0",
  dim: "rgba(247,245,240,0.34)",
  faint: "rgba(247,245,240,0.12)",
  ember: "#FF7A2F",
  emberDeep: "#C9471A",
  hot: "#FF4A3D",
  red: "#FF3B47",
  redDeep: "#7E1018",
  mint: "#45E3A0",
  sky: "#4FB4FF",
  violet: "#B88CFF",
  gold: "#F6C453",
  goldDeep: "#A3721C",
  rest: "#7C8CFF",
  green: "#3DDC84",
  skin: "#C98E6B",
  strap: "#2A3340",
  sleeve: "#1D2433",
};

export const DOMAIN = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

export const CASE = { x: 24, y: 186, w: 1032, h: 1308, r: 214 };
export const SCREEN = { x: 70, y: 232, w: 940, h: 1216, r: 170 };

export type Wd = { text: string; at: number; color?: string };

const hex = (h: string): readonly [number, number, number] => {
  if (h.startsWith("rgb")) {
    const m = h.match(/[\d.]+/g) ?? [];
    return [Number(m[0] ?? 0), Number(m[1] ?? 0), Number(m[2] ?? 0)];
  }
  const n = Number.parseInt(h.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};

export const mix = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  const k = Math.max(0, Math.min(1, t));
  const c = A.map((v, i) => Math.round(v + (B[i]! - v) * k));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

export const alpha = (c: string, a: number) => {
  const [r, g, b] = hex(c);
  return `rgba(${r},${g},${b},${a})`;
};

export const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

const RIBS = Array.from({ length: 40 }, (_, i) => i);

export const Wrist: React.FC<{ f: number }> = ({ f }) => {
  const breathe = Math.sin(f * 0.03) * 2;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="sw-skin" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#7E4C34" />
            <stop offset="0.18" stopColor="#B97C5A" />
            <stop offset="0.42" stopColor="#DAA17D" />
            <stop offset="0.7" stopColor="#C48863" />
            <stop offset="1" stopColor="#6E412C" />
          </linearGradient>
          <linearGradient id="sw-skin-v" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="rgba(255,226,200,0.16)" />
            <stop offset="0.5" stopColor="rgba(255,226,200,0)" />
            <stop offset="1" stopColor="rgba(40,18,8,0.25)" />
          </linearGradient>
          <linearGradient id="sw-strap" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#141920" />
            <stop offset="0.22" stopColor="#2E3846" />
            <stop offset="0.5" stopColor="#3A4555" />
            <stop offset="0.8" stopColor="#252D38" />
            <stop offset="1" stopColor="#10141A" />
          </linearGradient>
          <pattern id="sw-knit" width="26" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(6)">
            <rect width="26" height="30" fill={SW.sleeve} />
            <path d="M 3 0 Q 13 15 3 30 M 16 0 Q 26 15 16 30" stroke="#2C3547" strokeWidth="7" fill="none" />
            <path d="M 3 0 Q 13 15 3 30 M 16 0 Q 26 15 16 30" stroke="#151A26" strokeWidth="2" fill="none" transform="translate(4 0)" />
          </pattern>
          <radialGradient id="sw-cast" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="rgba(50,22,10,0.55)" />
            <stop offset="1" stopColor="rgba(50,22,10,0)" />
          </radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#sw-skin)" />
        <rect width={1080} height={1920} fill="url(#sw-skin-v)" />
        <path d="M 40 300 Q 60 900 30 1500" stroke="rgba(90,50,30,0.18)" strokeWidth={3} fill="none" />
        <path d="M 1050 260 Q 1030 900 1060 1560" stroke="rgba(90,50,30,0.16)" strokeWidth={3} fill="none" />
        <rect x={196} y={-40} width={712} height={300} rx={18} fill="rgba(40,18,8,0.35)" transform="translate(14 10)" style={{ filter: "blur(10px)" }} />
        <rect x={190} y={-40} width={700} height={300} rx={14} fill="url(#sw-strap)" />
        {RIBS.slice(0, 9).map((i) => (
          <rect key={`t${i}`} x={204} y={-20 + i * 26} width={672} height={6} rx={3} fill="rgba(0,0,0,0.28)" />
        ))}
        {RIBS.slice(0, 9).map((i) => (
          <rect key={`th${i}`} x={204} y={-14 + i * 26} width={672} height={2} rx={1} fill="rgba(255,255,255,0.06)" />
        ))}
        <rect x={196} y={1420} width={712} height={560} rx={18} fill="rgba(40,18,8,0.35)" transform="translate(14 14)" style={{ filter: "blur(10px)" }} />
        <rect x={190} y={1420} width={700} height={560} rx={14} fill="url(#sw-strap)" />
        {RIBS.slice(0, 18).map((i) => (
          <rect key={`b${i}`} x={204} y={1520 + i * 26} width={672} height={6} rx={3} fill="rgba(0,0,0,0.28)" />
        ))}
        <rect x={176} y={1556} width={728} height={66} rx={14} fill="#1A2029" />
        <rect x={176} y={1556} width={728} height={8} rx={4} fill="rgba(255,255,255,0.1)" />
        {[0, 1, 2].map((k) => (
          <g key={`h${k}`}>
            <ellipse cx={540} cy={1676 + k * 70} rx={17} ry={13} fill="#0A0D12" />
            <ellipse cx={540} cy={1671 + k * 70} rx={13} ry={6} fill="rgba(255,255,255,0.05)" />
          </g>
        ))}
        <path d={`M -40 ${1636 + breathe} C 280 ${1610 + breathe}, 700 ${1680 + breathe}, 1120 ${1712 + breathe} L 1120 1960 L -40 1960 Z`} fill="rgba(20,10,6,0.45)" transform="translate(0 -22)" style={{ filter: "blur(16px)" }} />
        <path d={`M -40 ${1636 + breathe} C 280 ${1610 + breathe}, 700 ${1680 + breathe}, 1120 ${1712 + breathe} L 1120 1960 L -40 1960 Z`} fill="url(#sw-knit)" />
        <path d={`M -40 ${1636 + breathe} C 280 ${1610 + breathe}, 700 ${1680 + breathe}, 1120 ${1712 + breathe}`} stroke="rgba(170,185,215,0.35)" strokeWidth={6} fill="none" />
        <path d={`M -40 ${1660 + breathe} C 280 ${1634 + breathe}, 700 ${1704 + breathe}, 1120 ${1736 + breathe}`} stroke="rgba(0,0,0,0.25)" strokeWidth={10} fill="none" />
      </svg>
    </AbsoluteFill>
  );
};

export const Ripples: React.FC<{ f: number; at: number[]; color?: string; dur?: number }> = ({ f, at, color = "255,244,232", dur = 34 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {at
      .filter((t) => f >= t && f < t + dur)
      .map((t, k) => {
        const p = (f - t) / dur;
        const e = EASE.out(p);
        const grow = 20 + e * 300;
        return (
          <div
            key={k}
            style={{
              ...abs(CASE.x - grow, CASE.y - grow, CASE.w + grow * 2, CASE.h + grow * 2),
              borderRadius: CASE.r + grow * 0.8,
              border: `${7 - 5 * e}px solid rgba(${color},${0.5 * (1 - p)})`,
              boxShadow: `0 0 ${30 * (1 - p)}px rgba(${color},${0.25 * (1 - p)})`,
            }}
          />
        );
      })}
  </AbsoluteFill>
);

export const buzz = (f: number, at: number[]) =>
  at.reduce((s, t) => (f >= t && f < t + 12 ? s + Math.sin((f - t) * 2.4) * 2.6 * (1 - (f - t) / 12) : s), 0);

const Screw: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 30 }) => (
  <svg style={{ position: "absolute", left: x - 16, top: y - 16 }} width={32} height={32} viewBox="-16 -16 32 32">
    <circle r={14} fill="#16181C" />
    <circle r={12} fill="url(#sw-screw)" />
    <defs>
      <linearGradient id="sw-screw" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="#9AA0AA" />
        <stop offset="1" stopColor="#3B3F46" />
      </linearGradient>
    </defs>
    <rect x={-9} y={-2} width={18} height={4} rx={2} fill="#1A1C20" transform={`rotate(${r})`} />
  </svg>
);

export const WatchCase: React.FC<{ f: number; children: ReactNode; screen?: string; dx?: number; bezelGlow?: string }> = ({ f, children, screen = SW.oled, dx = 0, bezelGlow }) => (
  <div style={{ position: "absolute", inset: 0, transform: `translateX(${dx}px)` }}>
    <div style={{ ...abs(CASE.x + CASE.w - 12, 480, 70, 190), borderRadius: 18, background: "repeating-linear-gradient(180deg, #5A5F68 0px, #5A5F68 6px, #23262B 6px, #23262B 11px)", boxShadow: "10px 16px 24px rgba(40,18,8,0.5), inset 0 3px 2px rgba(255,255,255,0.25)" }} />
    <div style={{ ...abs(CASE.x + CASE.w - 14, 760, 52, 150), borderRadius: 14, background: `linear-gradient(90deg, ${SW.emberDeep}, ${SW.ember} 60%, #FFA36B)`, boxShadow: "10px 16px 24px rgba(40,18,8,0.5), inset 0 3px 2px rgba(255,255,255,0.35)" }} />
    <div style={{ ...abs(CASE.x - 32, 640, 50, 210), borderRadius: 14, background: "linear-gradient(90deg, #2A2D33, #4A4E57)", boxShadow: "-4px 12px 18px rgba(40,18,8,0.45), inset 0 3px 2px rgba(255,255,255,0.2)" }} />
    <div
      style={{
        ...abs(CASE.x, CASE.y, CASE.w, CASE.h),
        borderRadius: CASE.r,
        background: "linear-gradient(142deg, #5B606A 0%, #31343B 26%, #1B1D22 62%, #0E0F12 100%)",
        boxShadow: "34px 50px 80px rgba(46,20,8,0.62), 12px 18px 26px rgba(46,20,8,0.4), inset 4px 4px 3px rgba(255,255,255,0.28), inset -6px -8px 10px rgba(0,0,0,0.65)",
      }}
    />
    <div style={{ ...abs(CASE.x + 14, CASE.y + 14, CASE.w - 28, CASE.h - 28), borderRadius: CASE.r - 14, background: "repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 5px)", boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.06)" }} />
    <div style={{ ...abs(SCREEN.x - 18, SCREEN.y - 18, SCREEN.w + 36, SCREEN.h + 36), borderRadius: SCREEN.r + 18, background: "#07080A", boxShadow: `inset 0 0 0 3px ${bezelGlow ?? "rgba(255,122,47,0.55)"}, inset 0 6px 14px rgba(0,0,0,0.8)` }} />
    <Screw x={CASE.x + 70} y={CASE.y + 70} r={20} />
    <Screw x={CASE.x + CASE.w - 70} y={CASE.y + 70} r={-35} />
    <Screw x={CASE.x + 70} y={CASE.y + CASE.h - 70} r={60} />
    <Screw x={CASE.x + CASE.w - 70} y={CASE.y + CASE.h - 70} r={10} />
    <div style={{ ...abs(SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h), borderRadius: SCREEN.r, overflow: "hidden", background: screen }}>
      {children}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(150deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.02) 28%, rgba(255,255,255,0) 46%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: -200, top: 40 + Math.sin(f * 0.01) * 10, width: 1400, height: 3, background: "rgba(255,255,255,0.05)", transform: "rotate(-24deg)", pointerEvents: "none" }} />
    </div>
  </div>
);

export const Ring: React.FC<{
  cx: number;
  cy: number;
  r: number;
  w: number;
  p: number;
  colors: string[];
  track?: string;
  glow?: number;
  glowColor?: string;
  goal?: number;
}> = ({ cx, cy, r, w, p, colors, track, glow = 0, glowColor, goal = 0 }) => {
  const C = 2 * Math.PI * r;
  const size = (r + w) * 2;
  const laps = Math.max(0, p);
  const n = Math.ceil(laps - 1e-6);
  const base = colors[0] ?? SW.ember;
  const id = `rg${Math.round(cx)}${Math.round(cy)}${Math.round(r)}`;
  const tip = (q: number) => {
    const a = q * 2 * Math.PI - Math.PI / 2;
    return [r + w + Math.cos(a) * r, r + w + Math.sin(a) * r] as const;
  };
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: "absolute", left: cx - r - w, top: cy - r - w, overflow: "visible", filter: glow > 0 ? `drop-shadow(0 0 ${18 + glow * 30}px ${alpha(glowColor ?? base, 0.35 + glow * 0.45)})` : undefined }}>
      <defs>
        <filter id={`${id}s`} x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="0" stdDeviation={w * 0.12} floodColor="#000" floodOpacity="0.75" />
        </filter>
      </defs>
      <circle cx={r + w} cy={r + w} r={r} fill="none" stroke={track ?? alpha(base, 0.2)} strokeWidth={w} />
      {Array.from({ length: n }, (_, k) => {
        const q = Math.min(1, laps - k);
        const color = colors[Math.min(k, colors.length - 1)] ?? base;
        const lighter = mix(color, "#FFFFFF", 0.22);
        const gid = `${id}g${k}`;
        const [tx, ty] = tip(q);
        return (
          <g key={k} filter={k > 0 ? `url(#${id}s)` : undefined}>
            <defs>
              <linearGradient id={gid} x1="0" x2="1" y1="0" y2="1">
                <stop offset="0" stopColor={lighter} />
                <stop offset="1" stopColor={color} />
              </linearGradient>
            </defs>
            {q >= 0.999 ? (
              <circle cx={r + w} cy={r + w} r={r} fill="none" stroke={`url(#${gid})`} strokeWidth={w} />
            ) : q > 0.004 ? (
              <circle cx={r + w} cy={r + w} r={r} fill="none" stroke={`url(#${gid})`} strokeWidth={w} strokeLinecap="round" strokeDasharray={`${q * C} ${C}`} transform={`rotate(-90 ${r + w} ${r + w})`} />
            ) : null}
            {k > 0 && q < 0.999 && q > 0.004 ? <circle cx={tx} cy={ty} r={w / 2} fill={color} /> : null}
          </g>
        );
      })}
      {goal > 0 ? (
        <g opacity={goal} transform={`translate(${r + w} ${w * 0.5 - 4})`}>
          <path d={`M -4 ${-w * 0.5 - 30} L -4 ${-w * 0.5 + 6}`} stroke={SW.white} strokeWidth={6} strokeLinecap="round" />
          <path d={`M -2 ${-w * 0.5 - 30} L 34 ${-w * 0.5 - 20} L -2 ${-w * 0.5 - 8} Z`} fill={SW.white} />
        </g>
      ) : null}
    </svg>
  );
};

export const Sparks: React.FC<{ f: number; at: number; cx: number; cy: number; color: string; n?: number; spread?: number }> = ({ f, at, cx, cy, color, n = 14, spread = 220 }) => {
  if (f < at || f > at + 34) return null;
  const p = (f - at) / 34;
  return (
    <svg width={940} height={1216} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      {Array.from({ length: n }, (_, k) => {
        const a = (k / n) * Math.PI * 2 + random(`sp${at}${k}`) * 0.4;
        const d = EASE.out(p) * spread * (0.6 + random(`sd${at}${k}`) * 0.6);
        const s = 10 * (1 - p) + 2;
        return <circle key={k} cx={cx + Math.cos(a) * d} cy={cy + Math.sin(a) * d + p * p * 60} r={s} fill={color} opacity={1 - p} />;
      })}
    </svg>
  );
};

export const Header: React.FC<{ f: number; icon: ReactNode; label: string; color?: string; right?: ReactNode; at?: number }> = ({ f, icon, label, color = SW.white, right, at = -100 }) => {
  const p = settle(f, at);
  return (
    <div style={{ ...abs(96, 44, 750, 70), display: "flex", alignItems: "center", justifyContent: "space-between", opacity: p, transform: `translateY(${(1 - p) * -16}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ width: 56, height: 56, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
        <span style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 46, color, letterSpacing: "-0.01em" }}>{label}</span>
      </div>
      {right}
    </div>
  );
};

export const Pill: React.FC<{ text: string; color: string; ink?: string; size?: number; icon?: ReactNode; solid?: boolean }> = ({ text, color, ink = SW.oled, size = 42, icon, solid = true }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: `${size * 0.22}px ${size * 0.6}px`, borderRadius: 999, background: solid ? color : alpha(color, 0.16), color: solid ? ink : color, fontFamily: FONT.ui, fontWeight: 700, fontSize: size, letterSpacing: "-0.01em", whiteSpace: "nowrap", boxShadow: solid ? `0 8px 22px ${alpha(color, 0.25)}` : `inset 0 0 0 3px ${alpha(color, 0.5)}` }}>
    {icon}
    {text}
  </div>
);

export const CoachLine: React.FC<{ f: number; words: Wd[]; x?: number; y: number; w?: number; size?: number; color?: string; align?: "left" | "center" }> = ({ f, words, x = 96, y, w = 748, size = 64, color = SW.white, align = "left" }) => (
  <div style={{ ...abs(x, y, w, size * 2.6), fontFamily: FONT.display, fontWeight: 650, fontSize: size, lineHeight: 1.12, letterSpacing: "-0.035em", textAlign: align }}>
    {words.map((wd, k) => {
      const on = tween(f, wd.at - 3, wd.at + 3);
      return (
        <span key={k} style={{ display: "inline-block", marginRight: "0.24em", color: on > 0.5 ? (wd.color ?? color) : SW.dim, transform: `translateY(${(1 - on) * 4}px)` }}>
          {wd.text}
        </span>
      );
    })}
  </div>
);

export const BigWord: React.FC<{ f: number; at: number; lines: string[]; x?: number; y: number; size?: number; color?: string; align?: "left" | "center"; w?: number }> = ({ f, at, lines, x = 96, y, size = 150, color = SW.white, align = "left", w = 748 }) => (
  <div style={{ ...abs(x, y, w, size * lines.length * 1.05), textAlign: align }}>
    {lines.map((line, li) => {
      const p = settle(f, at + li * 3);
      return (
        <div key={li} style={{ overflow: "hidden", lineHeight: 1.0, paddingBottom: size * 0.1, marginBottom: -size * 0.08 }}>
          <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: size, letterSpacing: "-0.05em", color, transform: `translateY(${(1 - p) * 105}%)` }}>{line}</div>
        </div>
      );
    })}
  </div>
);

export const IconEnvelope: React.FC<{ s?: number; color?: string; flap?: string }> = ({ s = 1, color = SW.white, flap = "#2A2E36" }) => (
  <svg width={120 * s} height={84 * s} viewBox="0 0 120 84">
    <rect x={2} y={2} width={116} height={80} rx={12} fill={color} />
    <path d="M 6 8 L 60 48 L 114 8" fill="none" stroke={flap} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
  </svg>
);

export const EnvelopeStack: React.FC<{ f: number; n: number; at?: number[]; s?: number; color?: string; tilt?: number }> = ({ f, n, at = [], s = 1, color = SW.white, tilt = 0 }) => (
  <div style={{ position: "relative", width: 150 * s, height: 160 * s }}>
    {Array.from({ length: n }, (_, k) => {
      const p = at[k] === undefined ? 1 : snap(f, at[k]!);
      const r = (random(`es${k}`) - 0.5) * 22 + tilt * (k % 2 ? 1 : -1);
      const dx = (random(`ex${k}`) - 0.5) * 34 * s;
      return (
        <div key={k} style={{ position: "absolute", left: 15 * s + dx, bottom: k * 22 * s, transform: `translateY(${(1 - p) * -120}px) rotate(${r}deg)`, opacity: Math.min(1, p * 2), filter: "drop-shadow(4px 8px 6px rgba(0,0,0,0.5))" }}>
          <IconEnvelope s={s} color={color} />
        </div>
      );
    })}
  </div>
);

export const IconWhistle: React.FC<{ color?: string; s?: number }> = ({ color = SW.white, s = 1 }) => (
  <svg width={52 * s} height={52 * s} viewBox="0 0 52 52">
    <circle cx={20} cy={32} r={14} fill="none" stroke={color} strokeWidth={6} />
    <path d="M 26 19 L 48 19 L 48 29 L 33 29" fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 12 10 L 20 18" stroke={color} strokeWidth={5} strokeLinecap="round" />
  </svg>
);

export const IconRings: React.FC<{ colors?: string[]; s?: number }> = ({ colors = [SW.mint, SW.sky, SW.violet], s = 1 }) => (
  <svg width={52 * s} height={52 * s} viewBox="0 0 52 52">
    {colors.map((c, k) => (
      <circle key={k} cx={26} cy={26} r={22 - k * 8} fill="none" stroke={c} strokeWidth={6} />
    ))}
  </svg>
);

export const IconShield: React.FC<{ s?: number; color?: string; stamp?: number; label?: string }> = ({ s = 1, color = SW.red, stamp = 0, label = "SPAM" }) => (
  <div style={{ position: "relative", width: 260 * s, height: 300 * s }}>
    <svg width={260 * s} height={300 * s} viewBox="0 0 260 300" style={{ filter: "drop-shadow(8px 14px 14px rgba(0,0,0,0.55))" }}>
      <path d="M 130 10 L 240 50 L 240 140 C 240 214 190 262 130 290 C 70 262 20 214 20 140 L 20 50 Z" fill={color} />
      <path d="M 130 10 L 240 50 L 240 140 C 240 214 190 262 130 290 Z" fill="rgba(0,0,0,0.16)" />
      <path d="M 130 34 L 218 66 L 218 140 C 218 200 178 240 130 264 C 82 240 42 200 42 140 L 42 66 Z" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={6} />
      <path d="M 62 110 L 198 110 L 160 164 L 160 214 L 100 236 L 100 164 Z" fill="rgba(255,255,255,0.92)" />
    </svg>
    {stamp > 0 ? (
      <div style={{ position: "absolute", left: "50%", top: "58%", transform: `translate(-50%, -50%) rotate(-12deg) scale(${1.6 - 0.6 * stamp})`, opacity: Math.min(1, stamp * 1.5), padding: `${8 * s}px ${22 * s}px`, borderRadius: 14 * s, background: SW.white, color: SW.red, border: `${6 * s}px solid ${SW.red}`, fontFamily: FONT.display, fontWeight: 800, fontSize: 64 * s, letterSpacing: "0.02em", boxShadow: "6px 10px 18px rgba(0,0,0,0.5)" }}>{label}</div>
    ) : null}
  </div>
);

export const InjuryBadge: React.FC<{ f: number; at: number; s?: number; label?: string; sub?: string }> = ({ f, at, s = 1, label = "Injured", sub }) => {
  const p = snap(f, at);
  if (f < at - 1) return null;
  return (
    <div style={{ position: "relative", width: 380 * s, height: 430 * s, transform: `scale(${0.4 + 0.6 * p}) rotate(${(1 - p) * -16}deg)`, opacity: Math.min(1, p * 2) }}>
      <svg width={380 * s} height={380 * s} viewBox="0 0 380 380" style={{ filter: "drop-shadow(10px 18px 20px rgba(0,0,0,0.6))" }}>
        <defs>
          <linearGradient id="ib-rim" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#FFD7CF" />
            <stop offset="0.5" stopColor="#C2473F" />
            <stop offset="1" stopColor="#6A1016" />
          </linearGradient>
          <linearGradient id="ib-face" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#FF5A55" />
            <stop offset="1" stopColor="#B0151F" />
          </linearGradient>
        </defs>
        <path d="M 190 8 L 348 99 L 348 281 L 190 372 L 32 281 L 32 99 Z" fill="url(#ib-rim)" />
        <path d="M 190 34 L 326 112 L 326 268 L 190 346 L 54 268 L 54 112 Z" fill="url(#ib-face)" />
        <g transform="translate(190 190) rotate(-38)">
          <rect x={-130} y={-36} width={260} height={72} rx={36} fill="#F7EFE6" />
          <rect x={-40} y={-36} width={80} height={72} fill="#E8D9C8" />
          {[-18, 0, 18].map((dx) => [-14, 14].map((dy) => <circle key={`${dx}${dy}`} cx={dx} cy={dy} r={5} fill="#C9B59F" />))}
        </g>
        <g transform="translate(190 190) rotate(38)">
          <rect x={-130} y={-36} width={260} height={72} rx={36} fill="#FBF5EE" opacity={0.96} />
          <rect x={-40} y={-36} width={80} height={72} fill="#EBDDCD" />
          {[-18, 0, 18].map((dx) => [-14, 14].map((dy) => <circle key={`b${dx}${dy}`} cx={dx} cy={dy} r={5} fill="#C9B59F" />))}
        </g>
      </svg>
      <div style={{ position: "absolute", left: "50%", top: 318 * s, transform: "translateX(-50%)", padding: `${10 * s}px ${34 * s}px`, borderRadius: 16 * s, background: SW.white, color: SW.redDeep, fontFamily: FONT.display, fontWeight: 760, fontSize: 60 * s, letterSpacing: "-0.03em", whiteSpace: "nowrap", boxShadow: "6px 12px 20px rgba(0,0,0,0.5)" }}>
        {label}
        {sub ? <span style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 40 * s, color: SW.red, marginLeft: 14 }}>{sub}</span> : null}
      </div>
    </div>
  );
};

export const Invoice: React.FC<{ s?: number; stamp?: number }> = ({ s = 1, stamp = 0 }) => (
  <div style={{ position: "relative", width: 220 * s, height: 280 * s, borderRadius: 14 * s, background: "#F4EFE6", boxShadow: "8px 14px 22px rgba(0,0,0,0.55)", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 22 * s, top: 24 * s, fontFamily: FONT.display, fontWeight: 760, fontSize: 38 * s, color: "#22252B", letterSpacing: "-0.03em" }}>Invoice</div>
    {[84, 116, 148, 180].map((y, k) => (
      <div key={y} style={{ position: "absolute", left: 22 * s, top: y * s, width: (k === 3 ? 110 : 176) * s, height: 12 * s, borderRadius: 6 * s, background: "#CFC6B8" }} />
    ))}
    <div style={{ position: "absolute", left: 22 * s, top: 214 * s, width: 176 * s, height: 30 * s, borderRadius: 8 * s, background: "#E2D9CB" }} />
    {stamp > 0 ? (
      <div style={{ position: "absolute", left: "50%", top: "52%", transform: `translate(-50%, -50%) rotate(-18deg) scale(${1.7 - 0.7 * stamp})`, opacity: Math.min(1, stamp * 1.5), padding: `${4 * s}px ${14 * s}px`, border: `${6 * s}px solid ${SW.red}`, borderRadius: 10 * s, color: SW.red, fontFamily: FONT.display, fontWeight: 800, fontSize: 52 * s, letterSpacing: "0.03em", background: "rgba(244,239,230,0.85)" }}>SPAM</div>
    ) : null}
  </div>
);

export const IconMoon: React.FC<{ s?: number; color?: string; f?: number }> = ({ s = 1, color = SW.rest, f = 0 }) => (
  <svg width={280 * s} height={280 * s} viewBox="0 0 280 280" style={{ overflow: "visible" }}>
    <defs>
      <linearGradient id="moon-g" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor={mix(color, "#FFFFFF", 0.45)} />
        <stop offset="1" stopColor={color} />
      </linearGradient>
    </defs>
    <path d="M 176 30 A 116 116 0 1 0 250 196 A 96 96 0 1 1 176 30 Z" fill="url(#moon-g)" style={{ filter: `drop-shadow(0 0 30px ${alpha(color, 0.5)})` }} />
    {[0, 1, 2].map((k) => {
      const t = ((f / 40 + k / 3) % 1 + 1) % 1;
      return (
        <text key={k} x={190 + t * 50 + k * 6} y={110 - t * 80 - k * 4} fill={SW.white} opacity={Math.sin(t * Math.PI) * 0.9} fontFamily={FONT.display} fontWeight={700} fontSize={36 + k * 10}>
          z
        </text>
      );
    })}
  </svg>
);

export const Medal: React.FC<{ f: number; at: number; s?: number; icon?: ReactNode }> = ({ f, at, s = 1, icon }) => {
  const p = snap(f, at);
  const shine = ((f - at) % 90) / 90;
  if (f < at - 1) return null;
  return (
    <div style={{ position: "relative", width: 460 * s, height: 460 * s, transform: `scale(${0.3 + 0.7 * p}) rotateY(${(1 - p) * 90}deg)`, opacity: Math.min(1, p * 2) }}>
      <svg width={460 * s} height={460 * s} viewBox="0 0 460 460" style={{ filter: `drop-shadow(0 0 60px ${alpha(SW.gold, 0.35)}) drop-shadow(10px 18px 22px rgba(0,0,0,0.6))` }}>
        <defs>
          <linearGradient id="md-rim" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#FFF1C4" />
            <stop offset="0.45" stopColor={SW.gold} />
            <stop offset="1" stopColor={SW.goldDeep} />
          </linearGradient>
          <linearGradient id="md-face" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#2B2410" />
            <stop offset="1" stopColor="#120F06" />
          </linearGradient>
          <clipPath id="md-clip">
            <path d="M 230 30 L 371 88 L 430 230 L 371 371 L 230 430 L 88 371 L 30 230 L 88 88 Z" />
          </clipPath>
        </defs>
        <path d="M 230 10 L 386 74 L 450 230 L 386 386 L 230 450 L 74 386 L 10 230 L 74 74 Z" fill="url(#md-rim)" />
        <path d="M 230 30 L 371 88 L 430 230 L 371 371 L 230 430 L 88 371 L 30 230 L 88 88 Z" fill="url(#md-face)" />
        <g clipPath="url(#md-clip)">
          <rect x={-200 + shine * 900} y={-100} width={70} height={700} fill="rgba(255,240,200,0.12)" transform="rotate(24 230 230)" />
        </g>
        <circle cx={230} cy={230} r={150} fill="none" stroke={alpha(SW.gold, 0.5)} strokeWidth={6} strokeDasharray="4 14" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
    </div>
  );
};

export const IconReply: React.FC<{ s?: number; color?: string }> = ({ s = 1, color = SW.gold }) => (
  <svg width={220 * s} height={180 * s} viewBox="0 0 220 180">
    <rect x={10} y={40} width={170} height={120} rx={16} fill={color} />
    <path d="M 16 48 L 95 108 L 174 48" fill="none" stroke="#3A2C0C" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
    <circle cx={176} cy={44} r={40} fill={SW.green} stroke="#120F06" strokeWidth={8} />
    <path d="M 192 56 C 192 36 180 30 162 30 L 158 30 M 166 20 L 156 30 L 166 40" fill="none" stroke="#06140C" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconCheck: React.FC<{ color: string; s?: number; ink?: string }> = ({ color, s = 1, ink = SW.oled }) => (
  <svg width={44 * s} height={44 * s} viewBox="0 0 44 44">
    <circle cx={22} cy={22} r={21} fill={color} />
    <path d="M 12 23 L 19 30 L 32 15" fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PaceDial: React.FC<{ f: number; cx: number; cy: number; r: number; needle: number; hot?: number }> = ({ f, cx, cy, r, needle, hot = 0 }) => {
  const wob = Math.sin(f * 0.9) * 1.2 * hot;
  const ang = -180 + needle * 180 + wob;
  const arc = (a0: number, a1: number) => {
    const p0 = [cx + Math.cos((a0 * Math.PI) / 180) * r, cy + Math.sin((a0 * Math.PI) / 180) * r];
    const p1 = [cx + Math.cos((a1 * Math.PI) / 180) * r, cy + Math.sin((a1 * Math.PI) / 180) * r];
    return `M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 1 ${p1[0]} ${p1[1]}`;
  };
  return (
    <svg width={940} height={1216} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <path d={arc(-178, -120)} stroke={SW.green} strokeWidth={74} fill="none" strokeLinecap="round" />
      <path d={arc(-112, -66)} stroke={SW.gold} strokeWidth={74} fill="none" />
      <path d={arc(-58, -2)} stroke={SW.red} strokeWidth={74} fill="none" strokeLinecap="round" style={{ filter: hot > 0 ? `drop-shadow(0 0 ${30 * hot}px ${alpha(SW.red, 0.8)})` : undefined }} />
      {Array.from({ length: 19 }, (_, k) => {
        const a = (-180 + k * 10) * (Math.PI / 180);
        return <line key={k} x1={cx + Math.cos(a) * (r - 64)} y1={cy + Math.sin(a) * (r - 64)} x2={cx + Math.cos(a) * (r - (k % 3 ? 84 : 100))} y2={cy + Math.sin(a) * (r - (k % 3 ? 84 : 100))} stroke={SW.dim} strokeWidth={k % 3 ? 4 : 7} strokeLinecap="round" />;
      })}
      <g transform={`rotate(${ang} ${cx} ${cy})`} style={{ filter: "drop-shadow(4px 8px 8px rgba(0,0,0,0.6))" }}>
        <path d={`M ${cx} ${cy - 16} L ${cx + r - 40} ${cy - 3} L ${cx + r - 40} ${cy + 3} L ${cx} ${cy + 16} Z`} fill={SW.white} />
      </g>
      <circle cx={cx} cy={cy} r={36} fill={SW.white} />
      <circle cx={cx} cy={cy} r={16} fill={SW.oled} />
    </svg>
  );
};

export type LegendRow = { color: string; label: string; status: string; statusAt?: number; closedAt?: number; at: number };

export const Legend: React.FC<{ f: number; rows: LegendRow[]; x?: number; y: number; w?: number; size?: number }> = ({ f, rows, x = 96, y, w = 748, size = 44 }) => (
  <div style={{ ...abs(x, y, w, rows.length * size * 1.42) }}>
    {rows.map((row, k) => {
      const p = settle(f, row.at);
      const closed = row.closedAt !== undefined && f >= row.closedAt;
      const cp = row.closedAt === undefined ? 0 : snap(f, row.closedAt);
      return (
        <div key={k} style={{ height: size * 1.42, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: p, transform: `translateX(${(1 - p) * -30}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: size * 0.62, height: size * 0.62, borderRadius: 999, border: `${size * 0.16}px solid ${row.color}`, background: closed ? row.color : "transparent" }} />
            <span style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: size, color: SW.white, letterSpacing: "-0.015em" }}>{row.label}</span>
          </div>
          {closed ? (
            <div style={{ transform: `scale(${0.6 + 0.4 * cp})`, display: "flex", alignItems: "center", gap: 10, fontFamily: FONT.ui, fontWeight: 750, fontSize: size * 0.92, color: row.color }}>
              <IconCheck color={row.color} s={size / 44} />
              Closed
            </div>
          ) : (
            <span style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: size * 0.9, color: row.statusAt === undefined || f >= row.statusAt ? alpha(row.color, 0.95) : "transparent" }}>{row.status}</span>
          )}
        </div>
      );
    })}
  </div>
);

export const ReplyCard: React.FC<{ f: number; at: number; name: string; body: string; x?: number; y: number; w?: number }> = ({ f, at, name, body, x = 80, y, w = 780 }) => {
  const p = settle(f, at);
  if (f < at - 1) return null;
  return (
    <div style={{ ...abs(x, y, w, 210), borderRadius: 40, background: "#15171C", boxShadow: `inset 0 0 0 3px ${alpha(SW.green, 0.55)}, 0 18px 40px rgba(0,0,0,0.5)`, transform: `translateY(${(1 - p) * 140}px)`, opacity: p, display: "flex", alignItems: "center", gap: 26, padding: "0 34px", boxSizing: "border-box" }}>
      <div style={{ width: 104, height: 104, borderRadius: 999, background: SW.green, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: 54, color: SW.oled, flexShrink: 0 }}>{name[0]}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 42, color: SW.green }}>{name}</span>
        <span style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 52, color: SW.white, letterSpacing: "-0.02em" }}>{body}</span>
      </div>
    </div>
  );
};

export type PanelRow = { label: string; state: string; color: string; at: number };

export const CoachPanel: React.FC<{ f: number; rows: PanelRow[]; x?: number; y: number; w?: number }> = ({ f, rows, x = 80, y, w = 780 }) => (
  <div style={{ ...abs(x, y, w, rows.length * 116 + 20), borderRadius: 44, background: "#111318", boxShadow: "inset 0 0 0 3px rgba(255,255,255,0.08)", padding: "10px 30px", boxSizing: "border-box" }}>
    {rows.map((row, k) => {
      const p = settle(f, row.at);
      return (
        <div key={k} style={{ height: 116, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: k < rows.length - 1 ? "2px solid rgba(255,255,255,0.07)" : "none", opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
          <span style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 44, color: SW.white, letterSpacing: "-0.015em" }}>{row.label}</span>
          <Pill text={row.state} color={row.color} size={38} />
        </div>
      );
    })}
  </div>
);

export const Logo: React.FC<{ f: number; at: number; x: number; y: number; width: number }> = ({ f, at, x, y, width }) => {
  const p = tween(f, at, at + 14);
  return <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ position: "absolute", left: x, top: y, width, opacity: p, transform: `translateY(${(1 - p) * 10}px)` }} />;
};

export const SoftPulse: React.FC<{ f: number; at: number[]; color: string; dur?: number; peak?: number }> = ({ f, at, color, dur = 40, peak = 0.55 }) => {
  const v = at.reduce((m, t) => {
    if (f < t || f > t + dur) return m;
    const u = (f - t) / dur;
    return Math.max(m, Math.sin(Math.min(1, u * 3) * (Math.PI / 2)) * (1 - EASE.inOut(u)));
  }, 0);
  return <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 80% 70% at 50% 45%, ${alpha(color, peak * v)}, ${alpha(color, peak * v * 0.45)})`, pointerEvents: "none" }} />;
};

export const Sweep: React.FC<{ f: number; at: number; color?: string }> = ({ f, at, color = SW.white }) => {
  if (f < at || f > at + 12) return null;
  const p = EASE.inOut((f - at) / 12);
  return <div style={{ position: "absolute", left: 0, top: -400 + p * 2000, width: 940, height: 260, background: `linear-gradient(180deg, ${alpha(color, 0)}, ${alpha(color, 0.12)}, ${alpha(color, 0)})`, pointerEvents: "none" }} />;
};
