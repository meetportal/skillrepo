import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const ER = {
  wall: "#2A1A1D",
  wallDeep: "#160D0F",
  door: "#3C444C",
  doorDark: "#232930",
  doorHi: "#5D6873",
  brass: "#D6AC52",
  brassDeep: "#8A5D1D",
  brassHi: "#F7E1A0",
  steel: "#C9CED4",
  steelDark: "#6E767F",
  paper: "#F5EDDC",
  paperDeep: "#E3D5B8",
  ink: "#1C1A1F",
  inkSoft: "#5D5A62",
  red: "#E2392D",
  redDeep: "#A3201A",
  uv: "#7A4CFF",
  uvGlow: "#B49BFF",
  glowInk: "#DDFF4C",
  green: "#17B169",
  greenDeep: "#0E7F4A",
  exit: "#0E9E58",
  exitGlow: "#62FFB0",
  light: "#FFF4D8",
  sand: "#E4BA6A",
  wood: "#5A3620",
  woodDeep: "#2E1A0E",
};

export const DOMAIN = { main: "willowrig.co", sending: ["trywillowrig.com", "getwillowrig.io", "willowrig.email"] as const };

export const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

export const pulse = (f: number, at: number, len = 26) => {
  if (f < at || f > at + len) return 0;
  return Math.sin(((f - at) / len) * Math.PI);
};

export const rattle = (f: number, at: number, amp = 10, len = 16) => {
  if (f < at || f > at + len) return { x: 0, r: 0 };
  const k = 1 - (f - at) / len;
  return { x: Math.sin((f - at) * 2.6) * amp * k, r: Math.sin((f - at) * 2.1 + 1) * amp * 0.12 * k };
};

export const shake = (f: number, at: number, amp = 14, len = 14) => {
  if (f < at || f > at + len) return { x: 0, y: 0 };
  const k = Math.exp(-(f - at) / (len / 3));
  return { x: Math.sin((f - at) * 2.3) * amp * k, y: Math.cos((f - at) * 2.9) * amp * 0.7 * k };
};

export const Push: React.FC<{ s: number; ox?: number; oy?: number; x?: number; y?: number; children: ReactNode }> = ({ s, ox = 540, oy = 960, x = 0, y = 0, children }) => (
  <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>
);

export const Wallpaper: React.FC<{ light?: [number, number] }> = ({ light = [260, 300] }) => (
  <AbsoluteFill style={{ background: ER.wall }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="er-paper" width={180} height={180} patternUnits="userSpaceOnUse">
          <path d="M 90 18 L 162 90 L 90 162 L 18 90 Z" fill="none" stroke="rgba(255,214,190,0.06)" strokeWidth={3} />
          <rect x={66} y={74} width={48} height={32} rx={4} fill="none" stroke="rgba(255,214,190,0.08)" strokeWidth={3} />
          <path d="M 66 76 L 90 94 L 114 76" fill="none" stroke="rgba(255,214,190,0.08)" strokeWidth={3} />
          <circle cx={0} cy={0} r={6} fill="rgba(255,214,190,0.06)" />
          <circle cx={180} cy={180} r={6} fill="rgba(255,214,190,0.06)" />
        </pattern>
      </defs>
      <rect width={1080} height={1920} fill="url(#er-paper)" />
    </svg>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 900px 1100px at ${light[0]}px ${light[1]}px, rgba(255,200,150,0.2) 0%, rgba(255,200,150,0) 70%)` }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
  </AbsoluteFill>
);

const Rivets: React.FC<{ x: number; y: number; w: number; h: number; step?: number; r?: number }> = ({ x, y, w, h, step = 120, r = 11 }) => {
  const dots: [number, number][] = [];
  for (let k = 0; k <= Math.floor(w / step); k++) {
    dots.push([x + k * step, y], [x + k * step, y + h]);
  }
  for (let k = 1; k < Math.floor(h / step); k++) {
    dots.push([x, y + k * step], [x + w, y + k * step]);
  }
  return (
    <>
      {dots.map(([cx, cy], i) => (
        <div key={i} style={abs(cx - r, cy - r, r * 2, r * 2, { borderRadius: r, background: `radial-gradient(circle at 35% 30%, ${ER.doorHi} 0%, ${ER.door} 55%, ${ER.doorDark} 100%)`, boxShadow: "3px 4px 5px rgba(0,0,0,0.45)" })} />
      ))}
    </>
  );
};

export const DoorSlab: React.FC<{ w: number; h: number; children?: ReactNode; hinge?: boolean }> = ({ w, h, children, hinge = true }) => (
  <div style={{ position: "relative", width: w, height: h, background: `linear-gradient(160deg, ${ER.doorHi} 0%, ${ER.door} 38%, ${ER.doorDark} 100%)`, boxShadow: "inset 0 0 0 6px rgba(0,0,0,0.35), inset 10px 10px 30px rgba(255,255,255,0.06)" }}>
    <div style={abs(0, 0, w, h, { backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 2px, rgba(0,0,0,0.03) 3px, rgba(0,0,0,0.03) 6px)" })} />
    <div style={abs(70, 90, w - 140, h * 0.42, { borderRadius: 10, boxShadow: "inset 6px 8px 16px rgba(0,0,0,0.45), inset -3px -3px 8px rgba(255,255,255,0.08)" })} />
    <div style={abs(70, h * 0.42 + 150, w - 140, h * 0.58 - 260, { borderRadius: 10, boxShadow: "inset 6px 8px 16px rgba(0,0,0,0.45), inset -3px -3px 8px rgba(255,255,255,0.08)" })} />
    <Rivets x={34} y={34} w={w - 68} h={h - 68} step={130} />
    {hinge
      ? [0.12, 0.5, 0.86].map((t, i) => <div key={i} style={abs(-10, h * t, 46, 150, { borderRadius: 10, background: `linear-gradient(90deg, ${ER.doorDark}, ${ER.doorHi}, ${ER.doorDark})`, boxShadow: "4px 6px 8px rgba(0,0,0,0.5)" })} />)
      : null}
    {children}
  </div>
);

export type ChainPt = [number, number];

export const Chain: React.FC<{ points: ChainPt[]; link?: number; id: string; tint?: string }> = ({ points, link = 90, id, tint = ER.steel }) => {
  const links: { x: number; y: number; a: number; face: boolean }[] = [];
  const step = link * 0.74;
  let carry = 0;
  let n = 0;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1]!;
    const [bx, by] = points[i]!;
    const len = Math.hypot(bx - ax, by - ay);
    const ang = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
    let d = carry;
    while (d <= len) {
      const t = d / len;
      links.push({ x: ax + (bx - ax) * t, y: ay + (by - ay) * t, a: ang, face: n % 2 === 0 });
      n++;
      d += step;
    }
    carry = d - len;
  }
  const L = link;
  const T = link * 0.24;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.35" stopColor={tint} />
          <stop offset="1" stopColor={ER.steelDark} />
        </linearGradient>
      </defs>
      {links.map((k, i) => (
        <g key={i} transform={`translate(${k.x} ${k.y}) rotate(${k.a})`}>
          {k.face ? (
            <>
              <ellipse cx={6} cy={10} rx={L * 0.56} ry={L * 0.34} fill="none" stroke="rgba(0,0,0,0.4)" strokeWidth={T} />
              <ellipse cx={0} cy={0} rx={L * 0.56} ry={L * 0.34} fill="none" stroke={`url(#${id}-g)`} strokeWidth={T} />
              <ellipse cx={-2} cy={-L * 0.12} rx={L * 0.4} ry={L * 0.16} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={T * 0.25} />
            </>
          ) : (
            <>
              <rect x={-L * 0.56 + 6} y={-T * 0.6 + 10} width={L * 1.12} height={T * 1.2} rx={T * 0.6} fill="rgba(0,0,0,0.4)" />
              <rect x={-L * 0.56} y={-T * 0.6} width={L * 1.12} height={T * 1.2} rx={T * 0.6} fill={`url(#${id}-g)`} />
            </>
          )}
        </g>
      ))}
    </svg>
  );
};

export type IconKind = "split" | "warm" | "limit" | "safe" | "unknown";

export const RoomIcon: React.FC<{ kind: IconKind; size: number; color: string }> = ({ kind, size, color }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
    {kind === "split" ? (
      <g fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
        <path d="M 50 86 L 50 52 M 50 52 L 20 22 M 50 52 L 50 16 M 50 52 L 80 22" />
        <path d="M 12 30 L 20 22 L 28 22 M 42 22 L 50 14 L 58 22 M 72 22 L 80 22 L 88 30" />
      </g>
    ) : null}
    {kind === "warm" ? <path d="M 50 10 C 66 30 80 44 80 62 C 80 80 66 92 50 92 C 34 92 20 80 20 62 C 20 48 30 40 36 30 C 40 44 46 48 52 48 C 48 34 46 22 50 10 Z" fill={color} /> : null}
    {kind === "limit" ? (
      <g>
        <rect x={10} y={40} width={80} height={22} rx={11} fill="none" stroke={color} strokeWidth={7} />
        <circle cx={24} cy={51} r={6} fill={color} />
        <circle cx={40} cy={51} r={6} fill={color} />
        <path d="M 66 22 L 66 80" stroke={color} strokeWidth={7} strokeLinecap="round" />
      </g>
    ) : null}
    {kind === "safe" ? (
      <g>
        <path d="M 50 8 L 86 22 L 86 48 C 86 70 70 86 50 94 C 30 86 14 70 14 48 L 14 22 Z" fill={color} />
        <path d="M 34 50 L 46 62 L 68 38" fill="none" stroke="rgba(0,0,0,0.55)" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ) : null}
    {kind === "unknown" ? <text x={50} y={74} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={74} fill={color}>?</text> : null}
  </svg>
);

export type WheelSpec = { strip: string[]; roll: number; solved: number; icon: IconKind };

const WHEEL_H = 140;

const Wheel: React.FC<{ spec: WheelSpec; w: number }> = ({ spec, w }) => {
  const base = Math.floor(spec.roll);
  const frac = spec.roll - base;
  const items = [-1, 0, 1, 2].map((k) => ({ k, text: spec.strip[(((base + k) % spec.strip.length) + spec.strip.length) % spec.strip.length]! }));
  const lit = spec.solved;
  const iconColor = lit > 0.5 ? "#EFFFF5" : ER.brassDeep;
  return (
    <div style={{ position: "relative", width: w, height: WHEEL_H }}>
      <div style={abs(0, 0, 124, 124, { top: 8, borderRadius: 62, background: lit > 0 ? `radial-gradient(circle at 38% 32%, #6CF0A8 0%, ${ER.green} 45%, ${ER.greenDeep} 100%)` : `radial-gradient(circle at 38% 32%, ${ER.brassHi} 0%, ${ER.brass} 55%, ${ER.brassDeep} 100%)`, boxShadow: `inset 3px 4px 6px rgba(255,255,255,0.35), inset -4px -6px 10px rgba(0,0,0,0.35), 4px 7px 10px rgba(0,0,0,0.35)${lit > 0 ? `, 0 0 ${30 * lit}px rgba(60,255,150,${0.6 * lit})` : ""}`, display: "flex", alignItems: "center", justifyContent: "center" })}>
        <RoomIcon kind={lit > 0.5 ? spec.icon : "unknown"} size={74} color={iconColor} />
      </div>
      <div style={abs(144, 0, w - 144, WHEEL_H, { borderRadius: 18, overflow: "hidden", background: "#E9DFC8", boxShadow: "inset 0 10px 18px rgba(0,0,0,0.55), inset 0 -10px 18px rgba(0,0,0,0.5), 0 2px 0 rgba(255,255,255,0.35)" })}>
        {items.map(({ k, text }) => (
          <div key={`${base + k}`} style={abs(0, (k - frac) * WHEEL_H, w - 144, WHEEL_H, { display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: 104, letterSpacing: "0.08em", color: text.startsWith("?") ? "rgba(28,26,31,0.42)" : ER.ink, textShadow: "0 2px 0 rgba(255,255,255,0.55)" })}>
            {text}
          </div>
        ))}
        <div style={abs(0, 0, w - 144, WHEEL_H, { background: "linear-gradient(180deg, rgba(20,12,4,0.62) 0%, rgba(20,12,4,0) 30%, rgba(255,255,255,0.08) 48%, rgba(20,12,4,0) 70%, rgba(20,12,4,0.62) 100%)" })} />
        {lit > 0 ? <div style={abs(0, 0, w - 144, WHEEL_H, { boxShadow: `inset 0 0 0 ${5 * lit}px rgba(23,177,105,${lit})` })} /> : null}
      </div>
      <div style={abs(w + 8, 56, 26, 26, { borderRadius: 13, background: lit > 0 ? "#7DFFB8" : "#4A1410", boxShadow: lit > 0 ? `0 0 ${18 * lit}px #4DFF9E` : "inset 2px 2px 4px rgba(0,0,0,0.6)", opacity: 1 })} />
    </div>
  );
};

export const PADLOCK = { w: 900, h: 810, shackle: 400, rows: [196, 348, 500, 652] as const };

export const Padlock: React.FC<{ wheels: WheelSpec[]; open?: number; badge?: string; badgeColor?: string; glow?: number }> = ({ wheels, open = 0, badge = "SPAM", badgeColor = ER.red, glow = 0 }) => {
  const { w, h, shackle } = PADLOCK;
  const lift = 150 * EASE.out(Math.min(1, open * 1.4));
  const swing = -16 * EASE.out(Math.max(0, open * 1.4 - 0.4) / 1);
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <svg width={w} height={shackle + 40} viewBox={`0 0 ${w} ${shackle + 40}`} style={{ position: "absolute", left: 0, top: -shackle, overflow: "visible", transform: `translateY(${-lift}px) rotate(${swing}deg)`, transformOrigin: `210px ${shackle}px` }}>
        <defs>
          <linearGradient id="er-shackle" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={ER.steelDark} />
            <stop offset="0.3" stopColor="#F3F5F7" />
            <stop offset="0.55" stopColor={ER.steel} />
            <stop offset="1" stopColor={ER.steelDark} />
          </linearGradient>
        </defs>
        <path d={`M 222 ${shackle + 40} L 222 250 A 240 240 0 0 1 702 250 L 702 ${shackle + 40}`} fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth={104} transform="translate(14 18)" />
        <path d={`M 210 ${shackle + 40} L 210 240 A 240 240 0 0 1 690 240 L 690 ${shackle + 40}`} fill="none" stroke="#5B636C" strokeWidth={104} />
        <path d={`M 210 ${shackle + 40} L 210 240 A 240 240 0 0 1 690 240 L 690 ${shackle + 40}`} fill="none" stroke="url(#er-shackle)" strokeWidth={84} />
        <path d={`M 196 ${shackle} L 196 240 A 254 254 0 0 1 450 -14`} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={10} strokeLinecap="round" />
      </svg>
      <div style={abs(22, 30, w, h, { borderRadius: 74, background: "rgba(0,0,0,0.5)", filter: "blur(22px)" })} />
      <div style={abs(0, 0, w, h, { borderRadius: 74, background: `linear-gradient(162deg, ${ER.brassHi} 0%, ${ER.brass} 26%, #B8873A 62%, ${ER.brassDeep} 100%)`, boxShadow: "inset 6px 8px 0 rgba(255,246,210,0.45), inset -10px -14px 24px rgba(60,30,0,0.5)", overflow: "hidden" })}>
        <div style={abs(0, 0, w, h, { backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 2px, rgba(0,0,0,0.04) 3px, rgba(0,0,0,0.04) 7px)" })} />
        <div style={abs(-200, -300, 700, 600, { background: "radial-gradient(circle, rgba(255,250,220,0.45) 0%, rgba(255,250,220,0) 65%)" })} />
      </div>
      <div style={abs(250, 34, 400, 122, { borderRadius: 18, background: `linear-gradient(180deg, ${badgeColor} 0%, ${ER.redDeep} 100%)`, boxShadow: "inset 0 3px 0 rgba(255,255,255,0.35), 4px 7px 10px rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 780, fontSize: 88, letterSpacing: "0.14em", color: "#FFF6EC", paddingLeft: 14 })}>
        {badge}
      </div>
      {[
        [270, 95],
        [630, 95],
      ].map(([x, y], i) => (
        <div key={i} style={abs(x! - 2 + (i ? 20 : -40), y! - 10, 20, 20, { borderRadius: 10, background: `radial-gradient(circle at 35% 30%, #FFF4CC, ${ER.brassDeep})` })} />
      ))}
      {wheels.map((spec, i) => (
        <div key={i} style={abs(36, PADLOCK.rows[i]!, w - 110, WHEEL_H)}>
          <Wheel spec={spec} w={w - 110} />
        </div>
      ))}
      {glow > 0 ? <div style={abs(-80, -80, w + 160, h + 160, { borderRadius: 140, background: "radial-gradient(ellipse, rgba(255,226,140,0.7) 0%, rgba(255,226,140,0) 65%)", opacity: glow, mixBlendMode: "screen" })} /> : null}
    </div>
  );
};

export const Hourglass: React.FC<{ f: number; sand: number; flowing: boolean; w?: number }> = ({ f, sand, flowing, w = 420 }) => {
  const h = w * (660 / 400);
  const topY = 330 - Math.max(0, Math.min(1, sand)) * 220;
  const pile = (1 - sand) * 190;
  return (
    <svg width={w} height={h} viewBox="0 0 400 660" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="er-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8A5733" />
          <stop offset="0.5" stopColor={ER.wood} />
          <stop offset="1" stopColor={ER.woodDeep} />
        </linearGradient>
        <linearGradient id="er-post" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={ER.woodDeep} />
          <stop offset="0.4" stopColor="#9C6A40" />
          <stop offset="1" stopColor={ER.woodDeep} />
        </linearGradient>
        <clipPath id="er-top">
          <path d="M 80 70 L 320 70 C 320 190 220 270 206 330 L 194 330 C 180 270 80 190 80 70 Z" />
        </clipPath>
        <clipPath id="er-bot">
          <path d="M 194 330 L 206 330 C 220 390 320 470 320 590 L 80 590 C 80 470 180 390 194 330 Z" />
        </clipPath>
      </defs>
      <ellipse cx={230} cy={668} rx={200} ry={26} fill="rgba(0,0,0,0.45)" />
      <path d="M 80 70 L 320 70 C 320 190 220 270 206 330 C 220 390 320 470 320 590 L 80 590 C 80 470 180 390 194 330 C 180 270 80 190 80 70 Z" fill="rgba(200,225,240,0.14)" stroke="rgba(230,245,255,0.55)" strokeWidth={5} />
      <g clipPath="url(#er-top)">
        <rect x={60} y={topY} width={280} height={340} fill={ER.sand} />
        <path d={`M 60 ${topY} Q 200 ${topY + 26} 340 ${topY}`} fill="#F3D28E" />
      </g>
      <g clipPath="url(#er-bot)">
        <path d={`M 60 600 L 60 ${590 - pile * 0.45} Q 200 ${590 - pile * 1.25} 340 ${590 - pile * 0.45} L 340 600 Z`} fill={ER.sand} />
      </g>
      {flowing && sand > 0.02 ? (
        <>
          <rect x={197} y={326} width={6} height={590 - pile * 1.1 - 326} fill="#F0CB80" />
          {[0, 1, 2, 3].map((k) => {
            const y = 340 + (((f * 9 + k * 50) % 200) / 200) * (590 - pile * 1.1 - 340);
            return <circle key={k} cx={200 + (random(`hg${k}-${Math.floor(f / 3)}`) - 0.5) * 6} cy={y} r={3.5} fill="#F7DA9A" />;
          })}
        </>
      ) : null}
      <path d="M 104 92 C 108 170 150 230 180 280" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={8} strokeLinecap="round" />
      <path d="M 104 568 C 110 500 150 440 178 400" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={8} strokeLinecap="round" />
      <rect x={34} y={60} width={34} height={540} rx={14} fill="url(#er-post)" />
      <rect x={332} y={60} width={34} height={540} rx={14} fill="url(#er-post)" />
      <rect x={10} y={0} width={380} height={70} rx={16} fill="url(#er-wood)" />
      <rect x={10} y={590} width={380} height={70} rx={16} fill="url(#er-wood)" />
      <rect x={22} y={10} width={356} height={10} rx={5} fill="rgba(255,220,170,0.3)" />
      <rect x={22} y={600} width={356} height={10} rx={5} fill="rgba(255,220,170,0.25)" />
    </svg>
  );
};

export const WarningLamp: React.FC<{ glow: number; w?: number }> = ({ glow, w = 230 }) => {
  const g = Math.max(0, Math.min(1, glow));
  return (
    <div style={{ position: "relative", width: w, height: w * 1.1 }}>
      {g > 0 ? <div style={abs(-w * 1.2, -w * 1.1, w * 3.4, w * 3.4, { borderRadius: "50%", background: "radial-gradient(circle, rgba(255,60,40,0.55) 0%, rgba(255,60,40,0) 60%)", opacity: g })} /> : null}
      <div style={abs(w * 0.05, w * 0.78, w * 0.9, w * 0.3, { borderRadius: 14, background: `linear-gradient(180deg, ${ER.doorHi}, ${ER.doorDark})`, boxShadow: "6px 10px 14px rgba(0,0,0,0.5)" })} />
      <div style={abs(w * 0.12, w * 0.06, w * 0.76, w * 0.8, { borderRadius: `${w * 0.38}px ${w * 0.38}px ${w * 0.08}px ${w * 0.08}px`, background: `radial-gradient(circle at 40% 35%, rgba(255,${180 + 60 * g},${150 + 60 * g},1) 0%, rgba(${190 + 60 * g},${30 + 40 * g},20,1) ${30 + 20 * g}%, #4A0E0A 100%)`, boxShadow: `inset -8px -10px 18px rgba(0,0,0,0.4)${g > 0 ? `, 0 0 ${60 * g}px rgba(255,70,40,${0.9 * g})` : ""}` })} />
      <svg width={w} height={w} viewBox="0 0 100 100" style={{ position: "absolute", left: 0, top: 0 }}>
        <g fill="none" stroke="#2A2F35" strokeWidth={4.5}>
          <path d="M 12 82 L 12 46 C 12 20 30 4 50 4 C 70 4 88 20 88 46 L 88 82" />
          <path d="M 50 4 L 50 82 M 30 8 L 30 82 M 70 8 L 70 82" />
          <path d="M 12 40 L 88 40 M 12 62 L 88 62" />
        </g>
      </svg>
    </div>
  );
};

export const RedWash: React.FC<{ p: number }> = ({ p }) => (p > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 45%, rgba(255,40,30,0.12) 30%, rgba(255,40,30,0.5) 100%)", opacity: p, pointerEvents: "none" }} /> : null);

export const ClueCard: React.FC<{ w: number; h: number; title: string; tag?: string; children?: ReactNode; accent?: string }> = ({ w, h, title, tag, children, accent = ER.red }) => (
  <div style={{ position: "relative", width: w, height: h }}>
    <div style={abs(20, 30, w, h, { background: "rgba(0,0,0,0.55)", filter: "blur(20px)", borderRadius: 10 })} />
    <div style={abs(0, 0, w, h, { borderRadius: 8, background: `linear-gradient(165deg, #FFF9EC 0%, ${ER.paper} 45%, ${ER.paperDeep} 100%)`, overflow: "hidden" })}>
      <div style={abs(0, 0, w, h, { backgroundImage: "repeating-linear-gradient(0deg, rgba(120,90,40,0.035) 0px, rgba(120,90,40,0.035) 1px, transparent 2px, transparent 5px)" })} />
      <div style={abs(0, 0, w, 150, { background: accent, display: "flex", alignItems: "center", paddingLeft: 56, gap: 26 })}>
        <svg width={74} height={74} viewBox="0 0 100 100">
          <circle cx={42} cy={42} r={28} fill="none" stroke="#FFF6EA" strokeWidth={11} />
          <path d="M 63 63 L 90 90" stroke="#FFF6EA" strokeWidth={13} strokeLinecap="round" />
        </svg>
        <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 84, letterSpacing: "-0.02em", color: "#FFF6EA" }}>{title}</div>
        {tag ? <div style={{ marginLeft: "auto", marginRight: 46, fontFamily: FONT.ui, fontWeight: 700, fontSize: 40, color: "rgba(255,246,234,0.85)", letterSpacing: "0.12em" }}>{tag}</div> : null}
      </div>
      {children}
    </div>
    <div style={abs(w / 2 - 34, -26, 68, 68, { borderRadius: 34, background: `radial-gradient(circle at 35% 30%, #FFB3A8 0%, ${ER.red} 50%, ${ER.redDeep} 100%)`, boxShadow: "6px 10px 10px rgba(0,0,0,0.45)" })} />
  </div>
);

export const Envelope: React.FC<{ w: number; tag?: string; tagSize?: number; color?: string; flap?: string; rot?: number }> = ({ w, tag, tagSize, color = "#FFFFFF", flap = "#E9E0CE", rot = 0 }) => {
  const h = w * 0.66;
  return (
    <div style={{ position: "relative", width: w, height: h, transform: `rotate(${rot}deg)` }}>
      <div style={abs(6, 9, w, h, { background: "rgba(0,0,0,0.25)", borderRadius: w * 0.05, filter: "blur(4px)" })} />
      <svg width={w} height={h} viewBox="0 0 150 100" style={{ position: "absolute", left: 0, top: 0 }} preserveAspectRatio="none">
        <rect x={1} y={1} width={148} height={98} rx={7} fill={color} stroke="rgba(28,26,31,0.35)" strokeWidth={2} />
        <path d="M 2 4 L 75 58 L 148 4" fill={flap} stroke="rgba(28,26,31,0.35)" strokeWidth={2} />
      </svg>
      {tag ? <div style={abs(0, h * 0.62, w, h * 0.34, { display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 700, fontSize: tagSize ?? w * 0.13, color: ER.inkSoft })}>{tag}</div> : null}
    </div>
  );
};

export const UVReveal: React.FC<{ x: number; y: number; r: number; children: ReactNode; w: number; h: number }> = ({ x, y, r, children, w, h }) => (
  <div style={abs(0, 0, w, h, { maskImage: `radial-gradient(circle ${Math.max(1, r)}px at ${x}px ${y}px, #000 62%, transparent 100%)`, WebkitMaskImage: `radial-gradient(circle ${Math.max(1, r)}px at ${x}px ${y}px, #000 62%, transparent 100%)` })}>{children}</div>
);

export const UVSpot: React.FC<{ x: number; y: number; r: number; w: number; h: number; strength?: number }> = ({ x, y, r, w, h, strength = 1 }) => (
  <div style={abs(0, 0, w, h, { background: `radial-gradient(circle ${Math.max(1, r)}px at ${x}px ${y}px, rgba(122,76,255,${0.42 * strength}) 0%, rgba(122,76,255,${0.28 * strength}) 60%, rgba(122,76,255,0) 100%)`, mixBlendMode: "multiply", pointerEvents: "none" })} />
);

export const GlowInk: React.FC<{ text: string; size: number; rot?: number; color?: string; style?: CSSProperties }> = ({ text, size, rot = 0, color = ER.glowInk, style }) => (
  <div style={{ fontFamily: FONT.hand, fontWeight: 700, fontSize: size, color, lineHeight: 1, whiteSpace: "nowrap", transform: `rotate(${rot}deg)`, textShadow: `0 0 ${size * 0.12}px ${color}, 0 0 ${size * 0.35}px rgba(221,255,76,0.65)`, ...style }}>{text}</div>
);

export const GlowRing: React.FC<{ w: number; h: number; p?: number; color?: string; stroke?: number }> = ({ w, h, p = 1, color = ER.glowInk, stroke = 10 }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: `drop-shadow(0 0 10px ${color})` }}>
    <path d={`M ${w * 0.82} ${h * 0.08} C ${w * 1.04} ${h * 0.3} ${w * 1.02} ${h * 0.86} ${w * 0.55} ${h * 0.97} C ${w * 0.12} ${h * 1.04} ${-w * 0.04} ${h * 0.6} ${w * 0.04} ${h * 0.3} C ${w * 0.12} ${h * 0.04} ${w * 0.5} ${-h * 0.04} ${w * 0.88} ${h * 0.14}`} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
  </svg>
);

export const Torch: React.FC<{ w?: number; on?: number }> = ({ w = 240, on = 1 }) => {
  const h = w * 3;
  return (
    <svg width={w} height={h} viewBox="0 0 200 600" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="er-torch" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#15171B" />
          <stop offset="0.3" stopColor="#5B616A" />
          <stop offset="0.5" stopColor="#2C3036" />
          <stop offset="1" stopColor="#0E0F12" />
        </linearGradient>
      </defs>
      <path d="M 14 20 L 186 20 L 160 170 L 40 170 Z" fill="url(#er-torch)" transform="translate(16 22)" opacity={0.4} />
      <path d="M 14 20 L 186 20 L 160 170 L 40 170 Z" fill="url(#er-torch)" />
      <ellipse cx={100} cy={20} rx={86} ry={20} fill={`rgba(${150 + 60 * on},${120 + 80 * on},255,1)`} />
      <ellipse cx={100} cy={20} rx={60} ry={12} fill={`rgba(235,225,255,${0.4 + 0.6 * on})`} />
      <rect x={44} y={170} width={112} height={430} rx={14} fill="url(#er-torch)" />
      {Array.from({ length: 13 }, (_, i) => (
        <rect key={i} x={48} y={290 + i * 22} width={104} height={8} rx={4} fill="rgba(0,0,0,0.45)" />
      ))}
      <rect x={82} y={200} width={36} height={56} rx={10} fill={ER.uv} />
    </svg>
  );
};

export const Beam: React.FC<{ from: [number, number]; to: [number, number]; r: number; id: string; strength?: number }> = ({ from, to, r, id, strength = 1 }) => {
  const [ax, ay] = from;
  const [bx, by] = to;
  const a = Math.atan2(by - ay, bx - ax);
  const nx = -Math.sin(a);
  const ny = Math.cos(a);
  const w0 = 40;
  const pts = [
    [ax + nx * w0, ay + ny * w0],
    [bx + nx * r, by + ny * r],
    [bx - nx * r, by - ny * r],
    [ax - nx * w0, ay - ny * w0],
  ];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", mixBlendMode: "screen" }}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={ax} y1={ay} x2={bx} y2={by}>
          <stop offset="0" stopColor={`rgba(180,150,255,${0.55 * strength})`} />
          <stop offset="1" stopColor={`rgba(140,100,255,${0.12 * strength})`} />
        </linearGradient>
      </defs>
      <polygon points={pts.map((p) => p.join(",")).join(" ")} fill={`url(#${id})`} />
    </svg>
  );
};

export const CageBars: React.FC<{ x0?: number; gap?: number; t?: number; cross?: number[] }> = ({ x0 = 40, gap = 150, t = 30, cross = [470, 1420] }) => {
  const xs: number[] = [];
  for (let x = x0; x < 1100; x += gap) xs.push(x);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {xs.map((x, i) => (
        <div key={`s${i}`} style={abs(x + 16, 0, t, 1920, { background: "rgba(0,0,0,0.35)", filter: "blur(6px)" })} />
      ))}
      {cross.map((y, i) => (
        <div key={`cs${i}`} style={abs(0, y + 18, 1080, t * 1.3, { background: "rgba(0,0,0,0.35)", filter: "blur(6px)" })} />
      ))}
      {xs.map((x, i) => (
        <div key={i} style={abs(x, 0, t, 1920, { background: "linear-gradient(90deg, #121417 0%, #6B737C 32%, #2B3036 60%, #0B0C0E 100%)" })} />
      ))}
      {cross.map((y, i) => (
        <div key={`c${i}`} style={abs(0, y, 1080, t * 1.3, { background: "linear-gradient(180deg, #6B737C 0%, #2B3036 55%, #0B0C0E 100%)" })} />
      ))}
      {cross.flatMap((y, i) => xs.map((x, k) => <div key={`r${i}-${k}`} style={abs(x + t / 2 - 10, y + t * 0.65 - 10, 20, 20, { borderRadius: 10, background: "radial-gradient(circle at 35% 30%, #A8B0B8, #2B3036)" })} />))}
    </AbsoluteFill>
  );
};

export const Stamp: React.FC<{ text: string; p: number; size?: number; rot?: number; color?: string }> = ({ text, p, size = 160, rot = -12, color = ER.red }) => {
  if (p <= 0) return null;
  const k = Math.min(1, p);
  return (
    <div style={{ display: "inline-block", transform: `rotate(${rot}deg) scale(${1.8 - 0.8 * k})`, opacity: Math.min(1, p * 2.5), border: `${size * 0.09}px solid ${color}`, borderRadius: size * 0.16, padding: `${size * 0.02}px ${size * 0.24}px ${size * 0.06}px`, fontFamily: FONT.display, fontWeight: 820, fontSize: size, letterSpacing: "0.04em", color, lineHeight: 1.05, whiteSpace: "nowrap", background: "rgba(255,240,230,0.12)", maskImage: "radial-gradient(circle at 30% 40%, #000 60%, rgba(0,0,0,0.78) 100%)" }}>
      {text}
    </div>
  );
};

export const InvoiceSheet: React.FC<{ w?: number; h?: number; stamp?: number; to: string; item: string; due: string }> = ({ w = 840, h = 880, stamp = 0, to, item, due }) => (
  <div style={{ position: "relative", width: w, height: h }}>
    <div style={abs(22, 30, w, h, { background: "rgba(0,0,0,0.5)", filter: "blur(18px)" })} />
    <div style={abs(0, 0, w, h, { background: `linear-gradient(170deg, #FFFFFF 0%, #F4F0E8 60%, #E8E1D4 100%)`, borderRadius: 6, padding: "56px 64px", boxSizing: "border-box" })}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 70, height: 70, borderRadius: 16, background: ER.ink, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: 46, color: "#FFF" }}>W</div>
        <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 46, color: ER.ink }}>Willowrig</div>
      </div>
      <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 150, letterSpacing: "-0.04em", color: ER.ink, marginTop: 30, lineHeight: 1 }}>Invoice</div>
      <div style={{ height: 6, background: ER.ink, marginTop: 26, marginBottom: 30, width: 240 }} />
      {[
        ["Bill to", to],
        ["For", item],
        ["Due", due],
      ].map(([k, v]) => (
        <div key={k} style={{ display: "flex", fontFamily: FONT.ui, fontSize: 48, lineHeight: 1.6, color: ER.ink }}>
          <div style={{ width: 210, color: ER.inkSoft, fontWeight: 500 }}>{k}</div>
          <div style={{ fontWeight: 650 }}>{v}</div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 64, right: 64, bottom: 70, height: 4, background: "rgba(28,26,31,0.15)" }} />
    </div>
    <div style={abs(0, h * 0.42, w, 260, { display: "flex", alignItems: "center", justifyContent: "center" })}>
      <Stamp text="SPAM" p={stamp} size={190} rot={-14} />
    </div>
  </div>
);

export const SmallPadlock: React.FC<{ w?: number }> = ({ w = 300 }) => {
  const h = w * 1.25;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <svg width={w} height={h} viewBox="0 0 100 125" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d="M 26 60 L 26 32 A 24 24 0 0 1 74 32 L 74 60" fill="none" stroke="#5B636C" strokeWidth={13} />
        <path d="M 26 60 L 26 32 A 24 24 0 0 1 74 32 L 74 60" fill="none" stroke={ER.steel} strokeWidth={8} />
        <rect x={10} y={52} width={84} height={70} rx={12} fill="rgba(0,0,0,0.4)" transform="translate(4 5)" />
        <rect x={8} y={50} width={84} height={70} rx={12} fill={ER.red} />
        <rect x={8} y={50} width={84} height={70} rx={12} fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth={2} />
        <rect x={12} y={54} width={76} height={10} rx={5} fill="rgba(255,255,255,0.25)" />
        <circle cx={50} cy={82} r={8} fill="#2A0C0A" />
        <path d="M 46 86 L 54 86 L 52 104 L 48 104 Z" fill="#2A0C0A" />
      </svg>
    </div>
  );
};

export const Corridor: React.FC<{ glow?: number; vx?: number; vy?: number; runner?: string }> = ({ glow = 1, vx = 540, vy = 820, runner }) => {
  const g = glow;
  const rw = 220;
  const rh = 330;
  const L = vx - rw / 2;
  const R = vx + rw / 2;
  const T = vy - rh / 2;
  const B = vy + rh / 2;
  return (
    <AbsoluteFill style={{ background: "#F7E6C4" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="er-wallL" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#C9A36A" />
            <stop offset="1" stopColor="#FFF1D2" />
          </linearGradient>
          <linearGradient id="er-wallR" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" stopColor="#B68F58" />
            <stop offset="1" stopColor="#FFF1D2" />
          </linearGradient>
          <linearGradient id="er-floor" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#9C7748" />
            <stop offset="1" stopColor="#FFF0CF" />
          </linearGradient>
          <linearGradient id="er-ceil" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#A88250" />
            <stop offset="1" stopColor="#FFF0CF" />
          </linearGradient>
        </defs>
        <polygon points={`0,0 ${L},${T} ${L},${B} 0,1920`} fill="url(#er-wallL)" />
        <polygon points={`1080,0 ${R},${T} ${R},${B} 1080,1920`} fill="url(#er-wallR)" />
        <polygon points={`0,1920 ${L},${B} ${R},${B} 1080,1920`} fill="url(#er-floor)" />
        <polygon points={`0,0 ${L},${T} ${R},${T} 1080,0`} fill="url(#er-ceil)" />
        {[0.18, 0.36, 0.56, 0.78].map((t, i) => {
          const xl = L * (1 - t);
          const yt = T * (1 - t);
          const yb = B + (1920 - B) * t;
          const xr = R + (1080 - R) * t;
          return (
            <g key={i} stroke="rgba(120,80,30,0.25)" strokeWidth={3 + i * 2}>
              <line x1={xl} y1={yt} x2={xl} y2={yb} />
              <line x1={xr} y1={yt} x2={xr} y2={yb} />
              <line x1={xl} y1={yb} x2={xr} y2={yb} />
            </g>
          );
        })}
        {[-3, -2, -1, 0, 1, 2, 3].map((k) => (
          <line key={k} x1={vx + k * 30} y1={B} x2={vx + k * 380} y2={1920} stroke="rgba(120,80,30,0.18)" strokeWidth={3} />
        ))}
        {runner ? <polygon points={`${vx - 60},${B} ${vx + 60},${B} ${vx + 330},1920 ${vx - 330},1920`} fill={runner} opacity={0.85} /> : null}
        {runner ? <polygon points={`${vx - 46},${B} ${vx + 46},${B} ${vx + 270},1920 ${vx - 270},1920`} fill="none" stroke="#F3D27A" strokeWidth={5} opacity={0.7} /> : null}
        {[0.3, 0.62].map((t, i) => {
          const xl = L * (1 - t);
          const xr = R + (1080 - R) * t;
          const y = T * (1 - t) + (B - T) * 0.32 * (1 - t) + t * 520;
          const s = 0.5 + t;
          return (
            <g key={`l${i}`}>
              <circle cx={xl + 30 * s} cy={y} r={70 * s} fill="rgba(255,226,150,0.55)" />
              <rect x={xl + 10 * s} y={y - 26 * s} width={40 * s} height={52 * s} rx={10 * s} fill="#FFF6D8" stroke="#8A6236" strokeWidth={5 * s} />
              <circle cx={xr - 30 * s} cy={y} r={70 * s} fill="rgba(255,226,150,0.55)" />
              <rect x={xr - 50 * s} y={y - 26 * s} width={40 * s} height={52 * s} rx={10 * s} fill="#FFF6D8" stroke="#8A6236" strokeWidth={5 * s} />
            </g>
          );
        })}
        <rect x={L} y={T} width={rw} height={rh} fill="#FFFDF4" />
      </svg>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 520px 760px at ${vx}px ${vy}px, rgba(255,255,245,${g}) 0%, rgba(255,250,225,${0.55 * g}) 40%, rgba(255,240,200,0) 100%)`, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

export const ReplyNote: React.FC<{ name: string; initials: string; subject: string; text: string; w?: number; badge?: number }> = ({ name, initials, subject, text, w = 920, badge = 0 }) => (
  <div style={{ position: "relative", width: w }}>
    <div style={abs(24, 34, w, 520, { background: "rgba(80,50,10,0.35)", filter: "blur(26px)", borderRadius: 40 })} />
    <div style={{ position: "relative", background: "#FFFFFF", borderRadius: 40, padding: "52px 56px 60px", boxShadow: "inset 0 -6px 0 rgba(0,0,0,0.06)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ width: 120, height: 120, borderRadius: 60, background: ER.green, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 760, fontSize: 50, color: "#FFF" }}>{initials}</div>
        <div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 750, fontSize: 56, color: ER.ink, letterSpacing: "-0.02em" }}>{name}</div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 500, fontSize: 40, color: ER.inkSoft }}>{subject}</div>
        </div>
      </div>
      <div style={{ fontFamily: FONT.display, fontWeight: 680, fontSize: 92, lineHeight: 1.05, letterSpacing: "-0.04em", color: ER.ink, marginTop: 40 }}>{text}</div>
    </div>
    {badge > 0 ? (
      <div style={{ position: "absolute", right: 40, top: -44, transform: `scale(${0.6 + 0.4 * Math.min(1, badge)}) rotate(6deg)`, opacity: Math.min(1, badge * 2), background: ER.green, color: "#FFF", fontFamily: FONT.ui, fontWeight: 760, fontSize: 46, padding: "14px 30px", borderRadius: 40, boxShadow: "6px 10px 16px rgba(0,0,0,0.3)" }}>Reply</div>
    ) : null}
  </div>
);

export const SolutionCard: React.FC<{ rows: number[]; w?: number }> = ({ rows, w = 940 }) => {
  const line = (k: number, label: ReactNode, right: ReactNode) => {
    const p = rows[k] ?? 0;
    return (
      <div key={k} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 104, borderTop: k ? "3px solid rgba(28,26,31,0.08)" : "none", opacity: Math.min(1, p * 2), transform: `translateX(${(1 - p) * 40}px)` }}>
        <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 46, color: ER.ink, letterSpacing: "-0.01em" }}>{label}</div>
        {right}
      </div>
    );
  };
  const pill = (text: string, bg: string) => <div style={{ background: bg, color: "#FFF", fontFamily: FONT.ui, fontWeight: 720, fontSize: 40, padding: "10px 26px", borderRadius: 30 }}>{text}</div>;
  return (
    <ClueCard w={w} h={940} title="Solved" accent={ER.green}>
      <div style={{ position: "absolute", left: 56, right: 56, top: 186 }}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 330, marginBottom: 18 }} />
        {DOMAIN.sending.map((d, k) => line(k, d, pill("Healthy", ER.green)))}
        {line(3, "Warm-up", pill("On", ER.green))}
        {line(4, "Daily limit", <div style={{ display: "flex", gap: 12 }}>{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ width: 30, height: 30, borderRadius: 15, background: i < 3 ? ER.green : "rgba(28,26,31,0.14)" }} />)}</div>)}
        {line(5, DOMAIN.main, pill("Protected", ER.ink))}
      </div>
    </ClueCard>
  );
};

export const ExitSign: React.FC<{ f: number; free: number; url: number; under: number; pay: number; payText: string; w?: number }> = ({ f, free, url, under, pay, payText, w = 980 }) => {
  const hum = 0.92 + 0.08 * Math.sin(f * 0.07);
  const words = payText.split(" ");
  return (
    <div style={{ position: "relative", width: w, height: 900 }}>
      <div style={abs(-120, -120, w + 240, 1140, { borderRadius: 200, background: `radial-gradient(ellipse, rgba(80,255,170,${0.45 * hum}) 0%, rgba(80,255,170,0) 62%)` })} />
      {[180, w - 220].map((x) => (
        <div key={x} style={abs(x, -400, 40, 410, { background: `linear-gradient(90deg, ${ER.doorDark}, ${ER.doorHi}, ${ER.doorDark})` })} />
      ))}
      <div style={abs(22, 30, w, 900, { borderRadius: 34, background: "rgba(0,0,0,0.55)", filter: "blur(24px)" })} />
      <div style={abs(0, 0, w, 900, { borderRadius: 34, background: "linear-gradient(180deg, #2B3036 0%, #15181C 100%)", padding: 22, boxSizing: "border-box" })}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 22, background: `linear-gradient(170deg, #17C474 0%, ${ER.exit} 50%, #0A7E45 100%)`, boxShadow: `inset 0 0 0 10px rgba(240,255,246,0.92), inset 0 0 60px rgba(200,255,225,${0.5 * hum}), 0 0 ${80 * hum}px rgba(80,255,170,0.55)`, overflow: "hidden" }}>
          <div style={abs(56, 50, 300, 300)}>
            <svg width={300} height={300} viewBox="0 0 100 100">
              <rect x={60} y={10} width={30} height={80} rx={3} fill="none" stroke="#F4FFF8" strokeWidth={6} />
              <rect x={6} y={34} width={42} height={28} rx={4} fill="#F4FFF8" />
              <path d="M 7 36 L 27 51 L 47 36" fill="none" stroke={ER.exit} strokeWidth={4} />
              <path d="M 14 66 L 8 84 M 40 66 L 48 82" stroke="#F4FFF8" strokeWidth={6} strokeLinecap="round" />
              <path d="M 52 48 L 68 48 M 62 41 L 70 48 L 62 55" fill="none" stroke="#F4FFF8" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div style={{ position: "absolute", left: 390, top: 78, fontFamily: FONT.display, fontWeight: 820, fontSize: 210, letterSpacing: "0.04em", color: "#F4FFF8", lineHeight: 1, textShadow: "0 0 24px rgba(220,255,235,0.8)" }}>EXIT</div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 380, height: 6, background: "rgba(240,255,246,0.6)", borderRadius: 3 }} />
          <div style={{ position: "absolute", left: 60, top: 420, fontFamily: FONT.display, fontWeight: 720, fontSize: 150, letterSpacing: "-0.045em", color: "#FFFFFF", lineHeight: 1, opacity: Math.min(1, free * 1.5), transform: `translateY(${(1 - free) * 40}px)` }}>Start free</div>
          <div style={{ position: "absolute", left: 60, top: 590, fontFamily: FONT.display, fontWeight: 700, fontSize: 104, letterSpacing: "-0.04em", color: "#FFFFFF", lineHeight: 1, opacity: Math.min(1, url * 1.5), transform: `translateY(${(1 - url) * 30}px)` }}>
            mailinfra.co
            <div style={{ height: 10, background: ER.glowInk, borderRadius: 5, marginTop: 8, width: `${under * 100}%`, boxShadow: `0 0 16px ${ER.glowInk}` }} />
          </div>
          <div style={{ position: "absolute", left: 60, top: 742, fontFamily: FONT.serif, fontStyle: "italic", fontSize: 92, color: "#F4FFF8", lineHeight: 1 }}>
            {words.map((word, i) => {
              const p = Math.max(0, Math.min(1, pay * words.length - i));
              return (
                <span key={i} style={{ display: "inline-block", marginRight: "0.22em", opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
                  {word}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const RoomCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1196 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(14,10,12,0.94)", border: "3px solid rgba(214,172,82,0.7)", borderRadius: 24, padding: "10px 32px 14px 24px", boxShadow: "10px 16px 30px rgba(0,0,0,0.45)" }}>
        <svg width={30} height={40} viewBox="0 0 30 40">
          <path d="M 4 3 L 26 3 C 26 14 17 17 16 20 C 17 23 26 26 26 37 L 4 37 C 4 26 13 23 14 20 C 13 17 4 14 4 3 Z" fill="none" stroke={ER.brass} strokeWidth={3} />
          <path d="M 8 34 C 10 28 20 28 22 34 Z" fill={ER.sand} />
        </svg>
        <div style={{ fontFamily: FONT.ui, fontWeight: 680, fontSize: 58, lineHeight: 1.16, letterSpacing: "-0.025em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? "#F8F1E2" : "rgba(248,241,226,0.4)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
