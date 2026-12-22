import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import { SANS, SERIF } from "../../lib/brand";
import { Logo } from "../../lib/logo";
import { clamp } from "../craft";
import { arrive, jitter, onTwos, paper, rnd, tornClip } from "./zine";

const showFonts = delayRender("collage show fonts");
loadFont({ family: "ShowSerif", url: staticFile("fonts/news-PlayfairDisplay.ttf"), weight: "900" }).then(() => continueRender(showFonts));

export const SERIF_DISPLAY = "ShowSerif";

export const P = {
  cream: "#F2E8D5",
  paper: "#F7F0E1",
  tomato: "#E04A3A",
  teal: "#1F8A87",
  ink: "#1B1A1F",
  skin: "#EFC3A0",
  white: "#FFFDF7",
};

export const cutout = (lift = 0) =>
  `drop-shadow(5px 0 0 ${P.white}) drop-shadow(-5px 0 0 ${P.white}) drop-shadow(0 5px 0 ${P.white}) drop-shadow(0 -5px 0 ${P.white}) drop-shadow(${2}px ${3}px ${1}px rgba(27,26,31,0.45)) drop-shadow(${8 + lift * 18}px ${14 + lift * 26}px ${12 + lift * 14}px rgba(27,26,31,${(0.3 - lift * 0.08).toFixed(2)}))`;

export const HalftoneDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <pattern id="ht-ink" width={11} height={11} patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
        <circle cx={5.5} cy={5.5} r={2.7} fill={P.ink} />
      </pattern>
      <pattern id="ht-ink-big" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
        <circle cx={8} cy={8} r={4.4} fill={P.ink} />
      </pattern>
      <pattern id="ht-tomato" width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(15)">
        <circle cx={6} cy={6} r={3.2} fill={P.tomato} />
      </pattern>
      <pattern id="ht-white" width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
        <circle cx={6} cy={6} r={2.6} fill={P.white} />
      </pattern>
      <linearGradient id="fade-r" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0.35" stopColor="#fff" stopOpacity={0} />
        <stop offset="1" stopColor="#fff" stopOpacity={1} />
      </linearGradient>
      <mask id="shade-r" maskContentUnits="objectBoundingBox">
        <rect width={1} height={1} fill="url(#fade-r)" />
      </mask>
    </defs>
  </svg>
);

export const Shade: React.FC<{ d: string; tone?: "ink" | "tomato" | "white"; opacity?: number; big?: boolean }> = ({ d, tone = "ink", opacity = 0.28, big }) => (
  <path d={d} fill={`url(#ht-${tone}${big && tone === "ink" ? "-big" : ""})`} opacity={opacity} mask="url(#shade-r)" />
);

export const Page: React.FC<{ f: number; seed: number; color?: string; children?: React.ReactNode }> = ({ f, seed, color = P.cream, children }) => (
  <AbsoluteFill style={{ background: paper(f, seed, color, "fine"), overflow: "hidden", isolation: "isolate" }}>
    <AbsoluteFill style={{ backgroundImage: `radial-gradient(rgba(27,26,31,0.07) 30%, transparent 33%)`, backgroundSize: "16px 16px" }} />
    {children}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 65% at 50% 48%, rgba(0,0,0,0) 62%, rgba(60,36,20,0.22) 100%)", pointerEvents: "none" }} />
  </AbsoluteFill>
);

export const Masthead: React.FC<{ f: number; title: string; kicker: string; seed: number }> = ({ f, title, kicker, seed }) => {
  const b = jitter(f, seed, 0.4);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 232, transform: `translate(${b.dx}px, ${b.dy}px)` }}>
      <div style={{ height: 8, background: P.ink }} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0 6px" }}>
        <div style={{ fontFamily: SERIF_DISPLAY, fontWeight: 900, fontSize: 64, color: P.ink, letterSpacing: "-0.01em", lineHeight: 1, whiteSpace: "nowrap" }}>{title}</div>
        <div style={{ background: P.tomato, color: P.white, fontFamily: SANS, fontWeight: 800, fontSize: 28, padding: "8px 14px", letterSpacing: "0.06em", transform: "rotate(-3deg)", whiteSpace: "nowrap" }}>{kicker}</div>
      </div>
      <div style={{ height: 3, background: P.ink, marginTop: 4 }} />
      <div style={{ height: 3, background: P.ink, marginTop: 5 }} />
    </div>
  );
};

export const Cutout: React.FC<{ f: number; at?: number; x: number; y: number; w: number; h: number; rot?: number; seed: number; out?: number; lift?: number; dir?: number; children: React.ReactNode; z?: number }> = ({ f, at, x, y, w, h, rot = 0, seed, out, lift = 0, dir = 1, children, z }) => {
  const pose = arrive(f, at, dir);
  if (!pose) return null;
  if (out !== undefined && f >= out) return null;
  const b = jitter(f, seed, 1);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `translate(${b.dx}px, ${b.dy}px) rotate(${rot + pose.r + b.r}deg) scale(${pose.s})`, filter: cutout(Math.max(lift, pose.lift)), zIndex: z }}>
      {children}
    </div>
  );
};

export const Headline: React.FC<{ f: number; at: number; x?: number; y: number; size: number; color?: string; seed: number; font?: "sans" | "serif"; children: string; maxWidth?: number; rot?: number }> = ({ f, at, x = 540, y, size, color = P.ink, seed, font = "sans", children, maxWidth = 940, rot = 0 }) => {
  const pose = arrive(f, at, rnd(seed, 1) > 0.5 ? 1 : -1);
  if (!pose) return null;
  const b = jitter(f, seed, 0.6);
  const settle = Math.exp(-Math.max(0, onTwos(f) - at) / 8);
  const off = 3 + settle * 6;
  const family = font === "serif" ? SERIF_DISPLAY : SANS;
  const fit = Math.min(1, maxWidth / ([...children].length * size * (font === "serif" ? 0.6 : 0.56)));
  const style: React.CSSProperties = { fontFamily: family, fontWeight: 900, fontSize: size, lineHeight: 1, whiteSpace: "nowrap", letterSpacing: font === "serif" ? "-0.01em" : "-0.02em" };
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) translate(${b.dx}px, ${b.dy}px) rotate(${rot + pose.r * 0.5 + b.r * 0.5}deg) scale(${pose.s * fit})` }}>
      <div style={{ ...style, position: "absolute", left: off, top: off * 0.7, color: color === P.tomato ? P.teal : P.tomato, opacity: 0.9 }}>{children}</div>
      <div style={{ ...style, position: "relative", color }}>{children}</div>
    </div>
  );
};

export const Label: React.FC<{ f: number; at: number; x: number; y: number; lines: string[]; color?: string; ink?: string; seed: number; rot?: number; size?: number; w?: number }> = ({ f, at, x, y, lines, color = P.ink, ink = P.white, seed, rot = -2, size = 62, w = 480 }) => {
  const pose = arrive(f, at, -1);
  if (!pose) return null;
  const b = jitter(f, seed, 0.8);
  const h = lines.length * size * 1.08 + 40;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `translate(${b.dx}px, ${b.dy}px) rotate(${rot + pose.r}deg) scale(${pose.s})`, filter: cutout(pose.lift), zIndex: 5 }}>
      <div style={{ position: "absolute", inset: 0, background: paper(f, seed, color, "card"), clipPath: tornClip(w, h, seed, 7, [false, true, false, true], 10), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {lines.map((l) => (
          <div key={l} style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1.08, color: ink, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>{l}</div>
        ))}
      </div>
    </div>
  );
};

export const Stamp: React.FC<{ f: number; at: number; x: number; y: number; text: string; color?: string; rot?: number; size?: number }> = ({ f, at, x, y, text, color = P.teal, rot = -12, size = 70 }) => {
  if (f < at) return null;
  const k = Math.floor((onTwos(f) - onTwos(at)) / 2);
  const s = [1.7, 1.15, 0.97, 1][Math.min(3, k)] ?? 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`, border: `8px solid ${color}`, borderRadius: 14, padding: "6px 22px", fontFamily: SANS, fontWeight: 900, fontSize: size, color, letterSpacing: "0.04em", mixBlendMode: "multiply", opacity: 0.92, zIndex: 9, whiteSpace: "nowrap" }}>
      {text}
    </div>
  );
};

export const Burst: React.FC<{ size: number; colors: [string, string]; rays?: number; spin?: number }> = ({ size, colors, rays = 20, spin = 0 }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} style={{ position: "absolute", left: 0, top: 0 }}>
    <circle cx={50} cy={50} r={50} fill={colors[0]} />
    <g transform={`rotate(${spin} 50 50)`}>
      {Array.from({ length: rays }, (_, i) => {
        const a0 = (i * 2 * Math.PI) / rays;
        const a1 = ((i + 0.5) * 2 * Math.PI) / rays;
        return <path key={i} d={`M 50 50 L ${50 + 52 * Math.cos(a0)} ${50 + 52 * Math.sin(a0)} L ${50 + 52 * Math.cos(a1)} ${50 + 52 * Math.sin(a1)} Z`} fill={colors[1]} />;
      })}
    </g>
  </svg>
);

export const SunDisc: React.FC<{ f: number; x: number; y: number; size: number; colors: [string, string]; seed: number; at?: number }> = ({ f, x, y, size, colors, seed, at }) => {
  const pose = arrive(f, at, 1);
  if (!pose) return null;
  const b = jitter(f, seed, 0.6);
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `translate(${b.dx}px, ${b.dy}px) scale(${pose.s})`, filter: cutout(pose.lift * 0.5) }}>
      <Burst size={size} colors={colors} rays={24} spin={Math.floor(f / 6) * 1.5} />
      <svg viewBox="0 0 100 100" width={size} height={size} style={{ position: "absolute", inset: 0 }}>
        <circle cx={50} cy={50} r={49} fill="url(#ht-ink)" opacity={0.12} />
      </svg>
    </div>
  );
};

export type HostPose = { at: number; arm: number; arm2?: number; hand?: "open" | "point" | "thumb"; face?: "smile" | "shock" | "grin" | "frown"; lean?: number };

const ArmShape: React.FC<{ hand: "open" | "point" | "thumb"; mirror?: boolean }> = ({ hand, mirror }) => (
  <g transform={mirror ? "scale(-1 1)" : undefined}>
    <path d="M -52 -10 L 52 -10 L 44 300 L -44 300 Z" fill={P.teal} />
    <Shade d="M -52 -10 L 52 -10 L 44 300 L -44 300 Z" opacity={0.35} />
    <rect x={-48} y={268} width={96} height={34} fill={P.white} />
    <g transform="translate(0 350)">
      <circle r={50} fill={P.skin} />
      {hand === "point" ? <rect x={-14} y={30} width={28} height={92} rx={14} fill={P.skin} /> : null}
      {hand === "thumb" ? <rect x={30} y={-92} width={30} height={86} rx={15} fill={P.skin} transform="rotate(10)" /> : null}
      {hand === "open"
        ? [-30, -10, 10, 30].map((dx) => <rect key={dx} x={dx - 9} y={24} width={18} height={66} rx={9} fill={P.skin} />)
        : null}
      <Shade d="M -50 0 A 50 50 0 0 0 50 0 A 50 50 0 0 0 -50 0" tone="tomato" opacity={0.3} />
    </g>
  </g>
);

const Face: React.FC<{ face: "smile" | "shock" | "grin" | "frown"; blink: boolean }> = ({ face, blink }) => {
  const brow = face === "shock" ? -16 : face === "frown" ? 6 : 0;
  return (
    <g>
      {[-58, 58].map((dx) => (
        <g key={dx}>
          {blink ? <rect x={dx - 18} y={-2} width={36} height={7} rx={3} fill={P.ink} /> : <ellipse cx={dx} cy={0} rx={face === "shock" ? 16 : 13} ry={face === "shock" ? 20 : 15} fill={P.ink} />}
          <rect x={dx - 30} y={-52 + brow} width={60} height={13} rx={6} fill={P.ink} transform={`rotate(${face === "frown" ? (dx < 0 ? 12 : -12) : dx < 0 ? -6 : 6} ${dx} ${-46 + brow})`} />
        </g>
      ))}
      <path d="M -6 10 Q 10 52 -14 60" fill="none" stroke={P.ink} strokeWidth={7} strokeLinecap="round" opacity={0.6} />
      {face === "shock" ? <ellipse cx={0} cy={112} rx={30} ry={40} fill={P.ink} /> : null}
      {face === "smile" ? <path d="M -58 92 Q 0 146 58 92" fill="none" stroke={P.ink} strokeWidth={12} strokeLinecap="round" /> : null}
      {face === "grin" ? <path d="M -70 86 Q 0 176 70 86 Z" fill={P.ink} /> : null}
      {face === "grin" ? <path d="M -56 92 Q 0 112 56 92 L 50 104 Q 0 118 -50 104 Z" fill={P.white} /> : null}
      {face === "frown" ? <path d="M -50 124 Q 0 88 50 124" fill="none" stroke={P.ink} strokeWidth={12} strokeLinecap="round" /> : null}
      <circle cx={-96} cy={64} r={26} fill="url(#ht-tomato)" />
      <circle cx={96} cy={64} r={26} fill="url(#ht-tomato)" />
    </g>
  );
};

export const Host: React.FC<{ f: number; x: number; y: number; scale?: number; poses: HostPose[]; seed?: number; flip?: boolean; at?: number }> = ({ f, x, y, scale = 1, poses, seed = 7, flip = false, at }) => {
  const enter = arrive(f, at, 1);
  if (!enter) return null;
  const sf = onTwos(f);
  let cur = poses[0] ?? { at: 0, arm: 10 };
  let prev = cur;
  for (const p of poses) {
    if (sf >= p.at) {
      prev = cur;
      cur = p;
    }
  }
  const k = Math.floor((sf - cur.at) / 2);
  const mixP = [0.45, 1.12, 0.97, 1][Math.min(3, Math.max(0, k))] ?? 1;
  const arm = prev.arm + (cur.arm - prev.arm) * mixP;
  const arm2 = (prev.arm2 ?? 8) + ((cur.arm2 ?? 8) - (prev.arm2 ?? 8)) * mixP;
  const face = k >= 1 || cur === prev ? (cur.face ?? "smile") : (prev.face ?? "smile");
  const hand = k >= 1 || cur === prev ? (cur.hand ?? "open") : (prev.hand ?? "open");
  const b = jitter(f, seed, 1.2);
  const bob = Math.sin(Math.floor(f / 4) * 0.9) * 4;
  const blink = Math.floor(f / 2) % 47 === 3;
  const lean = (cur.lean ?? 0) + b.r;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 600, height: 1000, transformOrigin: "50% 100%", transform: `translate(-50%, -100%) translate(${b.dx}px, ${b.dy}px) scale(${scale * enter.s}) scaleX(${flip ? -1 : 1}) rotate(${lean}deg)`, filter: cutout(enter.lift) }}>
      <svg viewBox="0 0 600 1000" width={600} height={1000} style={{ overflow: "visible" }}>
        <g transform={`translate(110 ${615 + bob * 0.5}) rotate(${arm2})`}>
          <ArmShape hand="open" mirror />
        </g>
        <path d="M 70 1000 L 90 690 Q 100 600 200 585 L 400 585 Q 500 600 510 690 L 530 1000 Z" fill={P.teal} />
        <Shade d="M 70 1000 L 90 690 Q 100 600 200 585 L 400 585 Q 500 600 510 690 L 530 1000 Z" opacity={0.32} big />
        <path d="M 230 585 L 300 760 L 370 585 Z" fill={P.white} />
        <path d="M 230 585 L 300 760 L 252 800 L 196 600 Z M 370 585 L 300 760 L 348 800 L 404 600 Z" fill="#17716F" />
        <path d="M 258 612 L 300 632 L 342 612 L 342 662 L 300 642 L 258 662 Z" fill={P.tomato} />
        <circle cx={300} cy={637} r={12} fill="#B8362A" />
        <rect x={262} y={500} width={76} height={100} fill={P.skin} />
        <Shade d="M 262 500 L 338 500 L 338 600 L 262 600 Z" tone="tomato" opacity={0.35} />
        <g transform={`translate(300 ${340 + bob}) rotate(${(cur.lean ?? 0) * -0.6})`}>
          <ellipse cx={-168} cy={10} rx={30} ry={44} fill={P.skin} />
          <ellipse cx={168} cy={10} rx={30} ry={44} fill={P.skin} />
          <ellipse cx={0} cy={0} rx={170} ry={200} fill={P.skin} />
          <Shade d="M -170 0 A 170 200 0 0 0 170 0 A 170 200 0 0 0 -170 0" tone="tomato" opacity={0.28} />
          <path d="M -176 -30 Q -190 -190 -40 -218 Q 120 -240 176 -120 Q 186 -70 172 -30 Q 150 -120 40 -150 Q -60 -120 -110 -150 Q -150 -110 -176 -30 Z" fill={P.ink} />
          <path d="M -60 -196 Q 40 -222 110 -170" fill="none" stroke="#3B3A44" strokeWidth={10} strokeLinecap="round" />
          <Face face={face} blink={blink} />
        </g>
        <g transform={`translate(490 ${615 + bob * 0.5}) rotate(${-arm})`}>
          <ArmShape hand={hand} />
        </g>
      </svg>
    </div>
  );
};

export const TearAway: React.FC<{ f: number; at: number; dur?: number; seed?: number; children: React.ReactNode }> = ({ f, at, dur = 14, seed = 5, children }) => {
  if (f < at) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = clamp((onTwos(f) - at) / dur);
  if (p >= 1) return null;
  const e = p * p;
  const line = (inset: number) => {
    const pts: [number, number][] = [];
    const n = 36;
    for (let i = 0; i <= n; i++) {
      const x = (1080 * i) / n;
      pts.push([x, 760 + (x / 1080) * 420 + (rnd(seed + i * 0.37, 2) - 0.5) * 52 + inset]);
    }
    return pts;
  };
  const poly = (pts: [number, number][]) => `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;
  const halves = [
    { rim: poly([[-200, -400], [1280, -400], ...line(0).reverse()]), face: poly([[-200, -400], [1280, -400], ...line(-9).reverse()]), t: `translate(${-e * 260}px, ${-e * 1700}px) rotate(${-e * 16}deg)`, o: "0% 60%" },
    { rim: poly([...line(0), [1280, 2400], [-200, 2400]]), face: poly([...line(9), [1280, 2400], [-200, 2400]]), t: `translate(${e * 220}px, ${e * 1500}px) rotate(${e * 11}deg)`, o: "100% 40%" },
  ];
  return (
    <>
      {halves.map((h, i) => (
        <AbsoluteFill key={i} style={{ transform: h.t, transformOrigin: h.o, filter: `drop-shadow(0 ${12 + e * 30}px ${16 + e * 24}px rgba(27,26,31,0.45))` }}>
          <AbsoluteFill style={{ clipPath: h.rim, background: paper(f, 3, P.white, "card") }} />
          <AbsoluteFill style={{ clipPath: h.face }}>{children}</AbsoluteFill>
        </AbsoluteFill>
      ))}
    </>
  );
};

export const LogoPlate: React.FC<{ f: number; at: number; x: number; y: number; w?: number; rot?: number; seed: number }> = ({ f, at, x, y, w = 640, rot = -3, seed }) => (
  <Cutout f={f} at={at} x={x} y={y} w={w} h={w * 0.3} rot={rot} seed={seed}>
    <div style={{ position: "absolute", inset: 0, background: paper(f, seed, P.white, "card"), borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", border: `6px solid ${P.ink}` }}>
      <Logo variant="color" width={w * 0.76} />
    </div>
  </Cutout>
);

export const EnvelopeArt: React.FC<{ w: number; color?: string; flap?: string }> = ({ w, color = P.white, flap = P.ink }) => (
  <svg viewBox="0 0 160 110" width={w} height={w * 0.69}>
    <rect x={4} y={4} width={152} height={102} rx={6} fill={color} stroke={P.ink} strokeWidth={6} />
    <Shade d="M 4 4 L 156 4 L 156 106 L 4 106 Z" opacity={0.3} />
    <path d="M 8 10 L 80 64 L 152 10" fill="none" stroke={flap} strokeWidth={7} strokeLinejoin="round" />
  </svg>
);

export const MailboxArt: React.FC<{ w: number; color?: string; flagUp?: boolean; stuffed?: number }> = ({ w, color = P.teal, flagUp = true, stuffed = 0 }) => (
  <svg viewBox="0 0 200 260" width={w} height={w * 1.3} style={{ overflow: "visible" }}>
    <rect x={88} y={150} width={24} height={110} fill={P.ink} />
    {Array.from({ length: stuffed }, (_, i) => (
      <g key={i} transform={`translate(${18 + (i % 3) * 22} ${28 - i * 9}) rotate(${-24 + i * 11} 40 30)`}>
        <rect x={0} y={0} width={80} height={54} rx={4} fill={P.white} stroke={P.ink} strokeWidth={4} />
        <path d="M 3 4 L 40 32 L 77 4" fill="none" stroke={P.ink} strokeWidth={4} />
      </g>
    ))}
    <path d="M 20 160 L 20 90 Q 20 40 70 40 L 130 40 Q 180 40 180 90 L 180 160 Z" fill={color} stroke={P.ink} strokeWidth={6} />
    <Shade d="M 20 160 L 20 90 Q 20 40 70 40 L 130 40 Q 180 40 180 90 L 180 160 Z" opacity={0.35} />
    <path d="M 20 90 Q 20 40 70 40 L 74 40 Q 34 44 34 90 L 34 160 L 20 160 Z" fill={P.ink} opacity={0.35} />
    <g transform={`rotate(${flagUp ? 0 : 90} 176 120)`}>
      <rect x={172} y={50} width={10} height={74} fill={P.ink} />
      <rect x={182} y={50} width={36} height={26} fill={P.tomato} stroke={P.ink} strokeWidth={4} />
    </g>
  </svg>
);

export const ThermoArt: React.FC<{ w: number; level: number; hot: boolean }> = ({ w, level, hot }) => {
  const c = hot ? P.tomato : P.teal;
  const top = 40 + (1 - level) * 170;
  return (
    <svg viewBox="0 0 120 300" width={w} height={w * 2.5} style={{ overflow: "visible" }}>
      <rect x={38} y={20} width={44} height={220} rx={22} fill={P.white} stroke={P.ink} strokeWidth={6} />
      <rect x={50} y={top} width={20} height={240 - top} fill={c} />
      <circle cx={60} cy={252} r={38} fill={c} stroke={P.ink} strokeWidth={6} />
      <Shade d="M 22 252 A 38 38 0 0 0 98 252 A 38 38 0 0 0 22 252" opacity={0.3} />
      {[70, 110, 150, 190].map((y) => (
        <rect key={y} x={82} y={y} width={18} height={6} fill={P.ink} />
      ))}
      <circle cx={48} cy={240} r={8} fill={P.white} opacity={0.7} />
    </svg>
  );
};

export const IceBlock: React.FC<{ w: number; children?: React.ReactNode }> = ({ w, children }) => (
  <div style={{ position: "relative", width: w, height: w }}>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
    <svg viewBox="0 0 100 100" width={w} height={w} style={{ position: "absolute", inset: 0 }}>
      <path d="M 6 14 L 88 4 L 96 86 L 12 96 Z" fill="rgba(31,138,135,0.42)" stroke={P.ink} strokeWidth={2.5} />
      <path d="M 14 20 L 40 17 M 14 28 L 26 27" stroke={P.white} strokeWidth={3.5} strokeLinecap="round" opacity={0.9} />
      <path d="M 82 70 L 86 86 L 70 88" stroke={P.white} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.7} />
    </svg>
  </div>
);

export const PadlockArt: React.FC<{ w: number; open: boolean; color?: string }> = ({ w, open, color = P.tomato }) => (
  <svg viewBox="0 0 160 200" width={w} height={w * 1.25} style={{ overflow: "visible" }}>
    <path d={open ? "M 40 90 L 40 50 Q 40 8 80 8 Q 120 8 120 50 L 120 64" : "M 40 96 L 40 56 Q 40 14 80 14 Q 120 14 120 56 L 120 96"} transform={open ? "translate(26 -26) rotate(18 120 60)" : undefined} fill="none" stroke={P.ink} strokeWidth={18} strokeLinecap="round" />
    <rect x={14} y={90} width={132} height={104} rx={14} fill={color} stroke={P.ink} strokeWidth={6} />
    <Shade d="M 14 90 L 146 90 L 146 194 L 14 194 Z" opacity={0.35} />
    <circle cx={80} cy={134} r={14} fill={P.ink} />
    <rect x={74} y={138} width={12} height={32} rx={4} fill={P.ink} />
  </svg>
);

export const GaugeArt: React.FC<{ w: number; angle: number }> = ({ w, angle }) => {
  const arc = (a0: number, a1: number) => {
    const p = (a: number) => [100 + 90 * Math.cos(((a - 90) * Math.PI) / 180), 104 + 90 * Math.sin(((a - 90) * Math.PI) / 180)];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    return `M 100 104 L ${x0} ${y0} A 90 90 0 0 1 ${x1} ${y1} Z`;
  };
  return (
    <svg viewBox="0 0 200 130" width={w} height={w * 0.65} style={{ overflow: "visible" }}>
      <path d="M 4 120 A 96 96 0 0 1 196 120 Z" fill={P.white} stroke={P.ink} strokeWidth={6} />
      <path d={arc(-84, -20)} fill={P.teal} />
      <path d={arc(-20, 30)} fill={P.cream} />
      <path d={arc(30, 84)} fill={P.tomato} />
      <path d="M 54 104 A 46 46 0 0 1 146 104 Z" fill={P.white} />
      <g transform={`rotate(${angle} 100 104)`}>
        <path d="M 94 104 L 100 26 L 106 104 Z" fill={P.ink} />
      </g>
      <circle cx={100} cy={104} r={11} fill={P.ink} />
    </svg>
  );
};

export const SpamBinArt: React.FC<{ w: number; label?: string }> = ({ w, label = "SPAM" }) => (
  <svg viewBox="0 0 220 280" width={w} height={w * 1.27} style={{ overflow: "visible" }}>
    <path d="M 24 60 L 196 60 L 178 272 L 42 272 Z" fill={P.tomato} stroke={P.ink} strokeWidth={7} />
    <Shade d="M 24 60 L 196 60 L 178 272 L 42 272 Z" opacity={0.38} big />
    {[70, 110, 150].map((x) => (
      <path key={x} d={`M ${x} 92 L ${x + (x - 110) * 0.08} 246`} stroke={P.ink} strokeWidth={7} strokeLinecap="round" opacity={0.6} />
    ))}
    <rect x={12} y={34} width={196} height={30} rx={8} fill={P.ink} />
    <rect x={88} y={16} width={44} height={22} rx={6} fill="none" stroke={P.ink} strokeWidth={7} />
    <rect x={44} y={140} width={132} height={56} rx={6} fill={P.white} stroke={P.ink} strokeWidth={5} />
    <text x={110} y={182} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={40} fill={P.ink}>{label}</text>
  </svg>
);

export const LetterArt: React.FC<{ w: number; greeting?: string; sign?: string }> = ({ w, greeting = "Hi Sam,", sign = "Best, Alex" }) => (
  <svg viewBox="0 0 200 260" width={w} height={w * 1.3}>
    <rect x={4} y={4} width={192} height={252} fill={P.white} stroke={P.ink} strokeWidth={5} />
    <text x={22} y={44} fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={22} fill={P.ink}>{greeting}</text>
    {[72, 96, 120, 144, 168].map((y, i) => (
      <rect key={y} x={22} y={y} width={i === 4 ? 90 : 156} height={8} rx={4} fill={P.ink} opacity={0.35} />
    ))}
    <text x={22} y={222} fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={20} fill={P.ink}>{sign}</text>
  </svg>
);

export const MachineArt: React.FC<{ w: number; f: number; broken?: boolean }> = ({ w, f, broken = true }) => {
  const k = Math.floor(f / 4) % 3;
  return (
    <svg viewBox="0 0 260 300" width={w} height={w * 1.15} style={{ overflow: "visible" }}>
      <rect x={176} y={10} width={34} height={70} fill={P.ink} />
      {broken
        ? [0, 1, 2].map((i) => <circle key={i} cx={193 + (i - 1) * 16 + ((k + i) % 3) * 4} cy={-14 - i * 26 - k * 4} r={22 + i * 7} fill="#C9BFAF" stroke={P.ink} strokeWidth={4} />)
        : null}
      <rect x={14} y={70} width={232} height={200} rx={16} fill={P.cream} stroke={P.ink} strokeWidth={7} />
      <Shade d="M 14 70 L 246 70 L 246 270 L 14 270 Z" opacity={0.35} big />
      <rect x={36} y={92} width={110} height={70} rx={8} fill={P.ink} />
      <text x={91} y={140} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={38} fill={broken ? P.tomato : P.teal}>{broken ? "?!" : "OK"}</text>
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${190} ${110 + i * 56})`}>
          <circle r={22} fill={P.white} stroke={P.ink} strokeWidth={5} />
          <path d={`M 0 0 L ${Math.cos((broken ? k * 2.1 + i : -2.2) * 1) * 16} ${Math.sin((broken ? k * 2.1 + i : -2.2) * 1) * 16}`} stroke={P.tomato} strokeWidth={5} strokeLinecap="round" />
        </g>
      ))}
      <rect x={36} y={186} width={110} height={18} rx={9} fill={P.ink} opacity={0.75} />
      <rect x={36} y={214} width={80} height={18} rx={9} fill={P.ink} opacity={0.5} />
      <rect x={40} y={270} width={30} height={24} fill={P.ink} />
      <rect x={190} y={270} width={30} height={24} fill={P.ink} />
    </svg>
  );
};

export const Pinned: React.FC<{ f: number; x: number; y: number; seed: number; rot?: number; w?: number }> = ({ f, x, y, seed, rot = -12, w = 180 }) => {
  const b = jitter(f, seed, 0.6);
  return <div style={{ position: "absolute", left: x - w / 2, top: y - 26, width: w, height: 52, transform: `translate(${b.dx}px, ${b.dy}px) rotate(${rot}deg)`, background: "rgba(244,236,212,0.82)", clipPath: tornClip(w, 52, seed, 7, [false, true, false, true], 6), filter: "drop-shadow(0 2px 2px rgba(27,26,31,0.2))", zIndex: 8 }} />;
};
