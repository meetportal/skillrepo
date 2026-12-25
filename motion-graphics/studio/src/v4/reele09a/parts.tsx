import type { CSSProperties, ReactNode } from "react";
import { C, SANS, SERIF } from "../../lib/brand";
import { clamp, expoOut, inOut, pop, ramp, snap } from "../../v3/motion";

export const INK = C.ink;
export const CREAM = C.cream;
export const RED = C.danger;
export const GREEN = C.success;
export const DEEP_GREEN = "#127A5A";
export const YELLOW = C.warning;
export const NAVY = C.navyBottom;

export const Panel: React.FC<{ color: string; style?: CSSProperties; children?: ReactNode }> = ({ color, style, children }) => (
  <div style={{ position: "absolute", inset: 0, background: color, overflow: "hidden", ...style }}>{children}</div>
);

export const Rays: React.FC<{ f: number; color: string; count?: number; cx?: number; cy?: number; speed?: number; opacity?: number }> = ({ f, color, count = 18, cx = 540, cy = 960, speed = 0.12, opacity = 1 }) => {
  const r = 2400;
  const step = 360 / count;
  const paths = Array.from({ length: count }, (_, i) => {
    const a0 = ((i * step + f * speed) * Math.PI) / 180;
    const a1 = (((i + 0.5) * step + f * speed) * Math.PI) / 180;
    return `M${cx},${cy} L${cx + Math.cos(a0) * r},${cy + Math.sin(a0) * r} L${cx + Math.cos(a1) * r},${cy + Math.sin(a1) * r} Z`;
  });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity }}>
      {paths.map((d, i) => (
        <path key={i} d={d} fill={color} />
      ))}
    </svg>
  );
};

export const Dots: React.FC<{ color: string; opacity?: number; size?: number; gap?: number; shift?: number }> = ({ color, opacity = 0.18, size = 5, gap = 34, shift = 0 }) => (
  <div
    style={{
      position: "absolute",
      inset: -80,
      opacity,
      backgroundImage: `radial-gradient(${color} ${size}px, transparent ${size + 1}px)`,
      backgroundSize: `${gap}px ${gap}px`,
      transform: `translate(${shift % gap}px, ${(shift * 0.5) % gap}px)`,
    }}
  />
);

const STAMP_FILTER = (id: string, seed: number) => (
  <filter id={id} x="-10%" y="-20%" width="120%" height="140%">
    <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={seed} result="warp" />
    <feDisplacementMap in="SourceGraphic" in2="warp" scale="7" result="rough" />
    <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="4" seed={seed + 7} result="blot" />
    <feColorMatrix in="blot" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -14 10.2" result="holes" />
    <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed={seed + 3} result="fine" />
    <feColorMatrix in="fine" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -10 7.9" result="speck" />
    <feComposite in="holes" in2="speck" operator="arithmetic" k1="1" result="mask" />
    <feComposite in="rough" in2="mask" operator="in" />
  </filter>
);

export const stampScale = (local: number, start = 2.4) => {
  if (local < 0) return 0;
  return start - (start - 1) * snap(local * 1.4);
};

export const Stamp: React.FC<{ text: string; color: string; f: number; at: number; x: number; y: number; w: number; rotate?: number; seed?: number; out?: number; start?: number }> = ({ text, color, f, at, x, y, w, rotate = -12, seed = 3, out, start = 2.4 }) => {
  const local = f - at;
  if (local < 0) return null;
  const s = stampScale(local, start);
  const op = clamp(local / 2) * (out === undefined ? 1 : 1 - ramp(f, out, out + 8, inOut));
  const h = w * 0.36;
  const id = `stamp-${text}-${seed}`;
  const font = h * 0.68;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rotate}deg) scale(${s})`, opacity: op, filter: `drop-shadow(0 ${6 * (s - 1) + 2}px ${10 * (s - 1)}px rgba(0,0,0,0.25))` }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible" }}>
        <defs>{STAMP_FILTER(id, seed)}</defs>
        <g filter={`url(#${id})`}>
          <rect x={h * 0.06} y={h * 0.06} width={w - h * 0.12} height={h * 0.88} rx={h * 0.14} fill="none" stroke={color} strokeWidth={h * 0.075} />
          <rect x={h * 0.15} y={h * 0.15} width={w - h * 0.3} height={h * 0.7} rx={h * 0.08} fill="none" stroke={color} strokeWidth={h * 0.025} />
          <text x={w / 2} y={h * 0.5 + font * 0.36} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={font} letterSpacing={font * 0.04} fill={color}>
            {text}
          </text>
        </g>
      </svg>
    </div>
  );
};

const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const Splat: React.FC<{ f: number; at: number; x: number; y: number; color: string; spread?: number; count?: number; seed?: number; out?: number; up?: number }> = ({ f, at, x, y, color, spread = 300, count = 14, seed = 1, out, up = 1 }) => {
  const local = f - at;
  if (local < 0) return null;
  const fly = expoOut(clamp(local / 9));
  const op = out === undefined ? 1 : 1 - ramp(f, out, out + 8, inOut);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: op, overflow: "visible" }}>
      {Array.from({ length: count }, (_, i) => {
        const a = rand(seed * 31 + i) * Math.PI * 2;
        const d = spread * (0.55 + rand(seed * 17 + i * 3) * 0.6) * fly;
        const r = (5 + rand(seed * 7 + i * 5) * 16) * (0.4 + 0.6 * fly);
        const sx = x + Math.cos(a) * d;
        const sy = y + Math.sin(a) * d * 0.7 * (Math.sin(a) < 0 ? up : 1);
        const tail = Math.max(0, r * 1.8 * (1 - fly));
        return (
          <g key={i}>
            <ellipse cx={sx} cy={sy} rx={r + tail * 0.4} ry={r} transform={`rotate(${(a * 180) / Math.PI} ${sx} ${sy})`} fill={color} />
            {i % 3 === 0 ? <circle cx={x + Math.cos(a + 0.2) * d * 1.25} cy={y + Math.sin(a + 0.2) * d * 0.9 * (Math.sin(a + 0.2) < 0 ? up : 1)} r={r * 0.35} fill={color} /> : null}
          </g>
        );
      })}
    </svg>
  );
};

export const Ring: React.FC<{ f: number; from: number; to: number; x: number; y: number; r: number; stroke: number; color: string; track: string; inAt: number; out: number; children?: ReactNode }> = ({ f, from, to, x, y, r, stroke, color, track, inAt, out, children }) => {
  const shown = pop(f - inAt) * (1 - ramp(f, out, out + 7, inOut));
  if (shown <= 0.001) return null;
  const p = clamp((f - from) / (to - from));
  const c = 2 * Math.PI * r;
  const tick = Math.floor((f - from) / 6);
  const pulse = f >= from && f <= to ? 1 + 0.06 * Math.exp(-((f - from) % 6) / 2) : 1;
  return (
    <div style={{ position: "absolute", left: x - r - stroke, top: y - r - stroke, width: (r + stroke) * 2, height: (r + stroke) * 2, transform: `scale(${shown * pulse})` }}>
      <svg width={(r + stroke) * 2} height={(r + stroke) * 2}>
        <circle cx={r + stroke} cy={r + stroke} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={r + stroke} cy={r + stroke} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * p} transform={`rotate(-90 ${r + stroke} ${r + stroke})`} />
        {p > 0 && p < 1 ? <circle cx={r + stroke + Math.sin((1 - p) * Math.PI * 2) * r} cy={r + stroke - Math.cos((1 - p) * Math.PI * 2) * r} r={stroke * 0.85} fill={color} opacity={tick % 2 === 0 ? 1 : 0.7} /> : null}
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
    </div>
  );
};

export const Choice: React.FC<{ label: string; color: string; f: number; inAt: number; pickAt?: number; dimAt?: number; w?: number; dark?: boolean }> = ({ label, color, f, inAt, pickAt, dimAt, w = 380, dark }) => {
  const s = pop(f - inAt);
  const picked = pickAt === undefined ? 0 : clamp((f - pickAt) / 3);
  const press = pickAt !== undefined && f >= pickAt && f < pickAt + 8 ? 1 - 0.1 * Math.sin(((f - pickAt) / 8) * Math.PI) : 1;
  const dim = dimAt === undefined ? 0 : ramp(f, dimAt, dimAt + 6, inOut);
  const base = dark ? "rgba(255,255,255,0.06)" : "#FFFFFF";
  return (
    <div
      style={{
        width: w,
        height: 150,
        borderRadius: 75,
        border: `6px solid ${color}`,
        background: picked > 0 ? color : base,
        color: picked > 0 ? "#FFFFFF" : color,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: 74,
        letterSpacing: "0.06em",
        transform: `scale(${s * press * (picked > 0 ? 1 + 0.06 * pop(f - (pickAt ?? 0)) - 0.06 * clamp((f - (pickAt ?? 0)) / 12) : 1)})`,
        opacity: clamp(s * 1.5) * (1 - dim * 0.65),
        boxShadow: picked > 0 ? `0 18px 40px ${color}66` : dark ? "none" : "0 10px 24px rgba(20,24,40,0.12)",
      }}
    >
      {label}
    </div>
  );
};

export const Word: React.FC<{ text: string; f: number; at: number; color?: string; serif?: boolean; size?: number; style?: CSSProperties; ghost?: boolean }> = ({ text, f, at, color = INK, serif, size, style, ghost }) => {
  const s = ghost ? 1 : clamp(snap(f - at));
  const op = ghost ? 0.2 + 0.8 * clamp((f - at) / 3) : clamp((f - at) / 3);
  return (
    <span
      style={{
        display: "inline-block",
        marginRight: "0.24em",
        opacity: op,
        transform: `translateY(${(1 - s) * 34}px) scale(${0.9 + 0.1 * s})`,
        transformOrigin: "50% 80%",
        color,
        fontFamily: serif ? SERIF : SANS,
        fontStyle: serif ? "italic" : "normal",
        fontWeight: serif ? 700 : 800,
        fontSize: size,
        ...style,
      }}
    >
      {text}
    </span>
  );
};

export const Check: React.FC<{ f: number; at: number; size: number; color: string; mark?: "check" | "x"; stroke?: string }> = ({ f, at, size, color, mark = "check", stroke = "#FFFFFF" }) => {
  const s = pop(f - at);
  const draw = ramp(f, at + 2, at + 12);
  const d = mark === "check" ? "M 28 52 L 44 67 L 73 35" : "M 33 33 L 67 67 M 67 33 L 33 67";
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ transform: `scale(${s})`, flex: "none" }}>
      <circle cx={50} cy={50} r={46} fill={color} />
      <path d={d} fill="none" stroke={stroke} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
    </svg>
  );
};

export const Toggle: React.FC<{ f: number; onAt: number; inAt: number; scale?: number }> = ({ f, onAt, inAt, scale = 1 }) => {
  const on = clamp(snap(f - onAt));
  const s = pop(f - inAt) * scale;
  const k = clamp((f - onAt) / 7);
  const squash = f >= onAt ? Math.sin(Math.PI * k) : 0;
  const body = f >= onAt ? 1 - 0.07 * Math.sin(Math.PI * clamp((f - onAt - 2) / 6)) : 1;
  const bg = on > 0.5 ? GREEN : "rgba(255,255,255,0.16)";
  return (
    <div style={{ width: 150, height: 84, borderRadius: 42, background: bg, position: "relative", transform: `scale(${s}) scaleY(${body})`, boxShadow: on > 0.5 ? `0 0 30px ${GREEN}88` : "inset 0 0 0 3px rgba(255,255,255,0.25)" }}>
      <div style={{ position: "absolute", top: 9, left: 9 + on * 66, width: 66, height: 66, borderRadius: 33, background: "#FFFFFF", boxShadow: "0 4px 10px rgba(0,0,0,0.3)", transform: `scale(${1 + 0.3 * squash}, ${1 - 0.18 * squash})`, transformOrigin: on > 0.5 ? "100% 50%" : "0% 50%" }} />
    </div>
  );
};

export const Gauge: React.FC<{ f: number; value: number; x: number; y: number; r: number; redFlash: number; greenGlow: number; inAt: number }> = ({ f, value, x, y, r, redFlash, greenGlow, inAt }) => {
  const s = pop(f - inAt);
  const arc = (a0: number, a1: number) => {
    const p = (a: number) => [x + Math.cos(Math.PI + a * Math.PI) * r, y + Math.sin(Math.PI + a * Math.PI) * r];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    return `M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`;
  };
  const ang = Math.PI + value * Math.PI;
  const nx = x + Math.cos(ang) * r * 0.82;
  const ny = y + Math.sin(ang) * r * 0.82;
  const flash = redFlash > 0 ? 0.55 + 0.45 * Math.abs(Math.sin(f * 0.6)) : 1;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, transform: `scale(${s})`, transformOrigin: `${x}px ${y}px`, overflow: "visible", filter: redFlash > 0 ? `drop-shadow(0 0 ${22 + 14 * Math.abs(Math.sin(f * 0.6))}px ${RED}AA)` : greenGlow > 0.3 ? `drop-shadow(0 0 ${24 * greenGlow}px ${GREEN}88)` : undefined }}>
      <path d={arc(0, 1)} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={70} />
      <path d={arc(0.02, 0.5)} fill="none" stroke={GREEN} strokeOpacity={0.35 + 0.65 * greenGlow} strokeWidth={70} />
      <path d={arc(0.52, 0.72)} fill="none" stroke={YELLOW} strokeOpacity={0.55} strokeWidth={70} />
      <path d={arc(0.74, 0.98)} fill="none" stroke={RED} strokeOpacity={redFlash > 0 ? flash : 0.55} strokeWidth={70} />
      {Array.from({ length: 11 }, (_, i) => {
        const a = Math.PI + (i / 10) * Math.PI;
        return <line key={i} x1={x + Math.cos(a) * (r - 58)} y1={y + Math.sin(a) * (r - 58)} x2={x + Math.cos(a) * (r - 80)} y2={y + Math.sin(a) * (r - 80)} stroke="rgba(255,255,255,0.5)" strokeWidth={6} strokeLinecap="round" />;
      })}
      <line x1={x} y1={y} x2={nx} y2={ny} stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" />
      <circle cx={x} cy={y} r={30} fill="#FFFFFF" />
      <circle cx={x} cy={y} r={12} fill={NAVY} />
    </svg>
  );
};

export const Shake = (f: number, at: number, amp = 18) => {
  const k = f - at;
  if (k < 0 || k > 14) return "translate(0px, 0px)";
  const e = Math.exp(-k / 3.5);
  return `translate(${Math.sin(k * 2.7) * amp * e}px, ${Math.cos(k * 3.3) * amp * 0.7 * e}px)`;
};

export { expoOut, inOut, pop, ramp, snap, clamp };
