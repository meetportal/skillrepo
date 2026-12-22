import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, continueRender, delayRender, random, staticFile } from "remotion";
import { Logo } from "../../lib/logo";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";

const xrayFonts = delayRender("xray fonts");
Promise.all(
  [
    ["Bold", "700"],
    ["ExtraBold", "800"],
  ].map(([file, weight]) => loadFont({ family: "XrayMono", url: staticFile(`fonts/10-JetBrainsMono-${file}.ttf`), weight: weight as string })),
).then(() => continueRender(xrayFonts));

export const MONO = "XrayMono";
export const SCREEN = "#050B19";
export const ORGANIC = "#FF9A3C";
export const METAL = "#3FA9FF";
export const MID = "#5CE08A";
export const ALERT = "#FF3B4E";
export const CLEAR = "#2FE08B";
export const MACHINE = "#C9D3DE";
export const MACHINE_DARK = "#7F8EA2";
export const HALL = "#18222F";

export const MON = { x: 60, y: 250, w: 960, h: 900 };
export const VIEW = { x: 30, y: 96, w: 900, h: 640 };
export const BELT_Y = 1520;
export const TUNNEL = { x0: 300, x1: 780, top: 1200 };

export const Hall: React.FC = () => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, #223044 0%, ${HALL} 55%, #10161F 100%)` }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1100, backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0 2px, transparent 2px 180px)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1620, bottom: 0, background: "linear-gradient(180deg, #2A3442, #151B24)", backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0 3px, transparent 3px 160px), linear-gradient(180deg, #2A3442, #151B24)" }} />
    <div style={{ position: "absolute", left: -100, right: -100, top: 140, height: 160, background: "radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.16), transparent 70%)" }} />
  </AbsoluteFill>
);

export const Monitor: React.FC<{ f: number; status: string; statusColor: string; alert?: number; clear?: number; children: React.ReactNode }> = ({ f, status, statusColor, alert = 0, clear = 0, children }) => {
  const blink = Math.floor(f / 12) % 2 === 0;
  const border = alert > 0 ? `rgba(255,59,78,${alert})` : clear > 0 ? `rgba(47,224,139,${clear})` : "rgba(0,0,0,0)";
  return (
    <div style={{ position: "absolute", left: MON.x, top: MON.y, width: MON.w, height: MON.h }}>
      <div style={{ position: "absolute", left: MON.w / 2 - 60, top: MON.h - 6, width: 120, height: 110, background: "linear-gradient(90deg, #5A6576, #8B97A8, #5A6576)" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: "linear-gradient(160deg, #3A4352, #1B212B)", boxShadow: "0 40px 80px rgba(0,0,0,0.55), inset 0 2px 0 rgba(255,255,255,0.15)" }} />
      <div style={{ position: "absolute", left: 18, top: 18, right: 18, height: 66, display: "flex", alignItems: "center", gap: 18, padding: "0 20px", fontFamily: MONO, fontWeight: 800, fontSize: 38, color: "#C8D3E6", letterSpacing: "0.08em" }}>
        <div style={{ width: 20, height: 20, borderRadius: "50%", background: ALERT, opacity: blink ? 1 : 0.3, boxShadow: `0 0 12px ${ALERT}` }} />
        X-RAY
        <div style={{ flex: 1 }} />
        <div style={{ display: "flex", gap: 8 }}>
          {[ORGANIC, MID, METAL].map((c) => (
            <div key={c} style={{ width: 34, height: 18, borderRadius: 4, background: c }} />
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: VIEW.x, top: VIEW.y, width: VIEW.w, height: VIEW.h, borderRadius: 14, overflow: "hidden", background: SCREEN, boxShadow: `inset 0 0 80px rgba(0,0,0,0.9), 0 0 0 6px ${border}, 0 0 ${60 * Math.max(alert, clear)}px ${border}` }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(63,169,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(63,169,255,0.07) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        {children}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(180deg, rgba(255,255,255,0.035) 0 2px, transparent 2px 5px)", pointerEvents: "none" }} />
        <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.18, mixBlendMode: "screen", pointerEvents: "none" }}>
          <filter id="xr-noise">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={1} seed={f % 7} />
          </filter>
          <rect width="100%" height="100%" filter="url(#xr-noise)" />
        </svg>
        {alert > 0 ? <div style={{ position: "absolute", inset: 0, background: `rgba(255,30,50,${alert * 0.16})` }} /> : null}
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
      </div>
      <div style={{ position: "absolute", left: VIEW.x, top: VIEW.y + VIEW.h + 16, width: VIEW.w, height: 112, borderRadius: 14, background: "#0A111F", display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: MONO, fontWeight: 800, fontSize: 64, color: statusColor, letterSpacing: "0.04em", textShadow: `0 0 18px ${statusColor}`, border: `2px solid ${statusColor}55` }}>
        {status}
      </div>
    </div>
  );
};

export const reveal = (progress: number): React.CSSProperties => ({
  clipPath: `inset(0 ${(1 - clamp(progress)) * 100}% 0 0)`,
});

export const ScanLine: React.FC<{ progress: number; color?: string }> = ({ progress, color = "#9FE3FF" }) => {
  if (progress <= 0 || progress >= 1) return null;
  return <div style={{ position: "absolute", top: 0, bottom: 0, left: `${progress * 100}%`, width: 6, background: color, boxShadow: `0 0 24px 8px ${color}88` }} />;
};

const glow = (c: string) => `drop-shadow(0 0 10px ${c}aa)`;

export const XrayCase: React.FC<{ w?: number; h?: number; children?: React.ReactNode }> = ({ w = 820, h = 560, children }) => (
  <div style={{ position: "absolute", left: (VIEW.w - w) / 2, top: (VIEW.h - h) / 2 + 20, width: w, height: h }}>
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0, overflow: "visible", filter: glow(METAL) }}>
      <rect x={6} y={50} width={w - 12} height={h - 60} rx={44} fill="rgba(63,169,255,0.10)" stroke={METAL} strokeWidth={8} />
      <rect x={30} y={74} width={w - 60} height={h - 108} rx={30} fill="none" stroke="rgba(63,169,255,0.45)" strokeWidth={3} strokeDasharray="10 12" />
      <path d={`M ${w / 2 - 110} 52 L ${w / 2 - 110} 8 L ${w / 2 + 110} 8 L ${w / 2 + 110} 52`} fill="none" stroke={METAL} strokeWidth={14} strokeLinejoin="round" />
      {[0.25, 0.5, 0.75].map((k) => (
        <line key={k} x1={w * k} y1={60} x2={w * k} y2={h - 20} stroke="rgba(63,169,255,0.25)" strokeWidth={4} />
      ))}
    </svg>
    {children}
  </div>
);

export const Envelopes: React.FC<{ x: number; y: number; w: number; h: number; count: number; seed: string; color?: string; tidy?: boolean }> = ({ x, y, w, h, count, seed, color = ORGANIC, tidy = false }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible", filter: glow(color) }} width={w} height={h}>
    {Array.from({ length: count }, (_, i) => {
      const cols = Math.ceil(Math.sqrt((count * w) / h));
      const ex = tidy ? ((i % cols) + 0.5) * (w / cols) : random(`${seed}x${i}`) * w;
      const ey = tidy ? (Math.floor(i / cols) + 0.5) * (h / Math.ceil(count / cols)) : random(`${seed}y${i}`) * h;
      const r = tidy ? 0 : (random(`${seed}r${i}`) - 0.5) * 70;
      const s = tidy ? 1 : 0.75 + random(`${seed}s${i}`) * 0.5;
      return (
        <g key={i} transform={`translate(${ex} ${ey}) rotate(${r}) scale(${s})`}>
          <rect x={-34} y={-22} width={68} height={44} rx={5} fill={`${color}33`} stroke={color} strokeWidth={3} />
          <path d="M -32 -20 L 0 4 L 32 -20" fill="none" stroke={color} strokeWidth={3} />
        </g>
      );
    })}
  </svg>
);

export const DomainGlobe: React.FC<{ x: number; y: number; r: number; color?: string }> = ({ x, y, r, color = METAL }) => (
  <svg style={{ position: "absolute", left: x - r, top: y - r, overflow: "visible", filter: glow(color) }} width={r * 2} height={r * 2} viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`}>
    <circle r={r} fill={`${color}2A`} stroke={color} strokeWidth={6} />
    <ellipse rx={r * 0.45} ry={r} fill="none" stroke={color} strokeWidth={4} />
    <line x1={-r} y1={0} x2={r} y2={0} stroke={color} strokeWidth={4} />
    <path d={`M ${-r * 0.86} ${-r * 0.5} Q 0 ${-r * 0.3} ${r * 0.86} ${-r * 0.5} M ${-r * 0.86} ${r * 0.5} Q 0 ${r * 0.3} ${r * 0.86} ${r * 0.5}`} fill="none" stroke={color} strokeWidth={4} />
  </svg>
);

export const Thermo: React.FC<{ x: number; y: number; h: number; fill: number; color?: string }> = ({ x, y, h, fill, color = METAL }) => {
  const level = clamp(fill);
  return (
    <svg style={{ position: "absolute", left: x - 50, top: y, overflow: "visible", filter: glow(color) }} width={100} height={h + 60}>
      <rect x={34} y={4} width={32} height={h} rx={16} fill={`${color}1F`} stroke={color} strokeWidth={5} />
      <circle cx={50} cy={h + 20} r={30} fill={level > 0 ? `${ORGANIC}AA` : `${color}1F`} stroke={color} strokeWidth={5} />
      {level > 0 ? <rect x={42} y={4 + h * (1 - level)} width={16} height={h * level + 10} rx={8} fill={ORGANIC} style={{ filter: glow(ORGANIC) }} /> : null}
      {[0.2, 0.4, 0.6, 0.8].map((k) => (
        <line key={k} x1={68} y1={4 + h * k} x2={84} y2={4 + h * k} stroke={color} strokeWidth={4} />
      ))}
    </svg>
  );
};

export const Dial: React.FC<{ x: number; y: number; r: number; needle: number; color?: string }> = ({ x, y, r, needle, color = METAL }) => {
  const a = Math.PI * (1 - clamp(needle));
  return (
    <svg style={{ position: "absolute", left: x - r - 10, top: y - r - 10, overflow: "visible", filter: glow(color) }} width={r * 2 + 20} height={r + 40} viewBox={`${-r - 10} ${-r - 10} ${r * 2 + 20} ${r + 40}`}>
      <path d={`M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0 Z`} fill={`${color}1F`} stroke={color} strokeWidth={6} />
      <path d={`M ${-r * 0.8} 0 A ${r * 0.8} ${r * 0.8} 0 0 1 ${r * 0.25} ${-r * 0.76}`} fill="none" stroke={MID} strokeWidth={10} opacity={0.8} />
      <path d={`M ${r * 0.25} ${-r * 0.76} A ${r * 0.8} ${r * 0.8} 0 0 1 ${r * 0.8} 0`} fill="none" stroke={ALERT} strokeWidth={10} opacity={0.85} />
      <line x1={0} y1={0} x2={Math.cos(a) * r * 0.82} y2={-Math.sin(a) * r * 0.82} stroke={ORGANIC} strokeWidth={9} strokeLinecap="round" style={{ filter: glow(ORGANIC) }} />
      <circle r={12} fill={ORGANIC} />
    </svg>
  );
};

export const Detect: React.FC<{ f: number; at: number; x: number; y: number; w: number; h: number; label?: string; tone: "bad" | "good"; labelSide?: "top" | "bottom" }> = ({ f, at, x, y, w, h, label = "", tone, labelSide = "top" }) => {
  if (f < at) return null;
  const c = tone === "bad" ? ALERT : CLEAR;
  const p = expoOut(lin(f, at, at + 10));
  const s = 1.35 - 0.35 * p;
  const pulse = 0.55 + 0.45 * Math.abs(Math.sin((f - at) * 0.18));
  const corner = 46;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `scale(${s})`, opacity: p, zIndex: 3 }}>
      <div style={{ position: "absolute", inset: 0, border: `4px dashed ${c}`, background: `${c}14`, opacity: pulse }} />
      {[
        { left: -6, top: -6, bt: 1, bl: 1 },
        { right: -6, top: -6, bt: 1, br: 1 },
        { left: -6, bottom: -6, bb: 1, bl: 1 },
        { right: -6, bottom: -6, bb: 1, br: 1 },
      ].map((k, i) => (
        <div key={i} style={{ position: "absolute", left: k.left, right: k.right, top: k.top, bottom: k.bottom, width: corner, height: corner, borderTop: k.bt ? `10px solid ${c}` : undefined, borderBottom: k.bb ? `10px solid ${c}` : undefined, borderLeft: k.bl ? `10px solid ${c}` : undefined, borderRight: k.br ? `10px solid ${c}` : undefined, filter: `drop-shadow(0 0 8px ${c})` }} />
      ))}
      {label ? (
        <div style={{ position: "absolute", left: -6, [labelSide === "top" ? "bottom" : "top"]: h + 12, display: "flex", alignItems: "center", gap: 10, background: c, color: tone === "bad" ? "#fff" : "#04220F", fontFamily: MONO, fontWeight: 800, fontSize: 50, padding: "6px 18px", borderRadius: 8, whiteSpace: "nowrap", boxShadow: `0 0 24px ${c}` }}>
          {tone === "bad" ? "✕" : "✓"} {label}
        </div>
      ) : (
        <div style={{ position: "absolute", right: -22, top: -22, width: 58, height: 58, borderRadius: "50%", background: c, color: tone === "bad" ? "#fff" : "#04220F", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 40, boxShadow: `0 0 24px ${c}` }}>
          {tone === "bad" ? "✕" : "✓"}
        </div>
      )}
    </div>
  );
};

export const AlertStamp: React.FC<{ f: number; at: number; text?: string; tone?: "bad" | "good"; outAt?: number }> = ({ f, at, text = "ALERT", tone = "bad", outAt = 1e9 }) => {
  if (f < at || f >= outAt) return null;
  const c = tone === "bad" ? ALERT : CLEAR;
  const p = expoOut(lin(f, at, at + 7));
  const flash = tone === "bad" ? (Math.floor((f - at) / 6) % 2 === 0 ? 1 : 0.55) : 1;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 5 }}>
      <div style={{ transform: `scale(${1.8 - 0.8 * p}) rotate(-6deg)`, opacity: p * flash, border: `12px solid ${c}`, borderRadius: 18, padding: "18px 54px", background: `${c}${tone === "bad" ? "E6" : "D9"}`, fontFamily: MONO, fontWeight: 800, fontSize: 150, color: tone === "bad" ? "#fff" : "#03200F", letterSpacing: "0.06em", boxShadow: `0 0 80px ${c}` }}>{text}</div>
    </div>
  );
};

export const Machine: React.FC<{ f: number; beltSpeed: number; beacon: "off" | "red" | "green"; scanning?: boolean; children?: React.ReactNode; exitLabel?: string; exitAt?: number }> = ({ f, beltSpeed, beacon, scanning = false, children, exitLabel = "INBOX", exitAt = 1e9 }) => {
  const beltOffset = (beltSpeed * 1) % 60;
  const beaconC = beacon === "red" ? ALERT : beacon === "green" ? CLEAR : "#55606F";
  const spin = beacon === "off" ? 0 : Math.sin(f * 0.5);
  const exitP = backOut(lin(f, exitAt, exitAt + 12));
  return (
    <>
      <div style={{ position: "absolute", left: -40, right: -40, top: BELT_Y + 40, height: 160, background: `linear-gradient(180deg, ${MACHINE_DARK}, #4D5A6C)`, borderRadius: 16, boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 30, height: 26, backgroundImage: "repeating-linear-gradient(135deg, #F2C230 0 26px, #1B1E24 26px 52px)", opacity: 0.85 }} />
      </div>
      <div style={{ position: "absolute", left: -40, right: -40, top: BELT_Y, height: 46, background: "#20252D", borderRadius: 10, overflow: "hidden", boxShadow: "inset 0 4px 8px rgba(0,0,0,0.6)" }}>
        <div style={{ position: "absolute", left: -60 + beltOffset, top: 0, right: -60, bottom: 0, backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.08) 0 4px, transparent 4px 60px)" }} />
      </div>
      {children}
      <div style={{ position: "absolute", left: TUNNEL.x0, width: TUNNEL.x1 - TUNNEL.x0, top: TUNNEL.top, height: BELT_Y - TUNNEL.top + 40, filter: "drop-shadow(0 24px 30px rgba(0,0,0,0.5))" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 150, borderRadius: "70px 70px 0 0", background: `linear-gradient(180deg, #E2E8EF, ${MACHINE})`, boxShadow: "inset 0 3px 0 rgba(255,255,255,0.7)" }} />
        <div style={{ position: "absolute", left: 0, width: 32, top: 146, bottom: 0, background: `linear-gradient(90deg, ${MACHINE}, ${MACHINE_DARK})` }} />
        <div style={{ position: "absolute", right: 0, width: 32, top: 146, bottom: 0, background: `linear-gradient(90deg, ${MACHINE_DARK}, ${MACHINE})` }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 42, borderRadius: "0 0 10px 10px", background: `linear-gradient(180deg, ${MACHINE}, ${MACHINE_DARK})` }} />
        <div style={{ position: "absolute", left: 40, right: 40, top: 40, height: 86, borderRadius: 14, background: "#2A323E", display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontFamily: MONO, fontWeight: 800, fontSize: 46, color: "#BFD0E4", letterSpacing: "0.14em", boxShadow: "inset 0 3px 8px rgba(0,0,0,0.6)" }}>
          <div style={{ width: 18, height: 18, borderRadius: "50%", background: beaconC, boxShadow: `0 0 14px ${beaconC}` }} />
          SCANNER
        </div>
        <div style={{ position: "absolute", left: 32, right: 32, top: 146, bottom: 42, borderRadius: 6, background: "rgba(10,20,34,0.38)", overflow: "hidden", boxShadow: "inset 0 0 30px rgba(0,0,0,0.6)" }}>
          {scanning ? <div style={{ position: "absolute", top: 0, bottom: 0, left: `${(Math.sin(f * 0.16) * 0.5 + 0.5) * 92}%`, width: 16, background: "#9FE3FF", boxShadow: "0 0 40px 16px rgba(120,200,255,0.55)", opacity: 0.85 }} /> : null}
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} style={{ position: "absolute", left: `${(i / 10) * 100}%`, width: `${100 / 10 - 0.8}%`, top: 0, bottom: 0, background: "linear-gradient(180deg, rgba(120,134,154,0.42), rgba(70,80,96,0.2))" }} />
          ))}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, rgba(255,255,255,0.12), transparent 40%)" }} />
        </div>
        <div style={{ position: "absolute", left: "50%", top: -64, width: 90, height: 70, marginLeft: -45, borderRadius: "45px 45px 8px 8px", background: `radial-gradient(circle at ${50 + spin * 30}% 40%, #fff 0%, ${beaconC} 35%, ${beaconC}AA 70%)`, boxShadow: beacon === "off" ? "none" : `0 0 ${60 + 30 * Math.abs(spin)}px ${beaconC}` }} />
      </div>
      {exitLabel ? (
        <div style={{ position: "absolute", left: 806, top: 1236, width: 214, transform: `scale(${exitP})`, transformOrigin: "50% 100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ background: CLEAR, color: "#03200F", fontFamily: MONO, fontWeight: 800, fontSize: 56, padding: "12px 20px", borderRadius: 12, boxShadow: `0 0 40px ${CLEAR}` }}>{exitLabel}</div>
          <div style={{ width: 14, height: 190, background: "linear-gradient(90deg, #5A6576, #8B97A8)" }} />
        </div>
      ) : null}
    </>
  );
};

export const Suitcase: React.FC<{ x: number; tone?: string; tag?: React.ReactNode; tilt?: number; w?: number; h?: number }> = ({ x, tone = "#8A5A3C", tag, tilt = 0, w = 300, h = 240 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: BELT_Y - h - 8, width: w, height: h + 8, transform: `rotate(${tilt}deg)`, transformOrigin: "50% 100%" }}>
    <div style={{ position: "absolute", left: w / 2 - 70, top: -40, width: 140, height: 60, border: "14px solid #2B2F36", borderBottom: "none", borderRadius: "20px 20px 0 0" }} />
    <div style={{ position: "absolute", left: 0, top: 10, width: w, height: h - 10, borderRadius: 34, background: `linear-gradient(160deg, ${tone}, color-mix(in srgb, ${tone} 60%, #000))`, boxShadow: "0 18px 30px rgba(0,0,0,0.45), inset 0 3px 0 rgba(255,255,255,0.25)" }}>
      {[0.22, 0.5, 0.78].map((k) => (
        <div key={k} style={{ position: "absolute", left: `${k * 100}%`, top: 16, bottom: 16, width: 10, marginLeft: -5, borderRadius: 5, background: "rgba(0,0,0,0.18)", boxShadow: "1px 0 0 rgba(255,255,255,0.18)" }} />
      ))}
    </div>
    {[0.18, 0.82].map((k) => (
      <div key={k} style={{ position: "absolute", left: w * k - 18, top: h - 4, width: 36, height: 16, borderRadius: 8, background: "#1B1E24" }} />
    ))}
    {tag ? <div style={{ position: "absolute", left: w / 2, top: h * 0.42, transform: "translate(-50%, -50%) rotate(-4deg)" }}>{tag}</div> : null}
  </div>
);

export const Tag: React.FC<{ text?: string; logo?: boolean; color?: string }> = ({ text, logo = false, color = "#F4EEDF" }) => (
  <div style={{ background: color, borderRadius: 12, padding: logo ? "14px 18px" : "8px 20px", fontFamily: MONO, fontWeight: 800, fontSize: 44, color: "#1B1E24", boxShadow: "0 8px 16px rgba(0,0,0,0.35)", border: "3px solid rgba(0,0,0,0.12)", whiteSpace: "nowrap" }}>
    {logo ? <Logo variant="color" width={230} style={{ width: 230 }} /> : text}
  </div>
);

export const InboxPanel: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  if (f < at) return null;
  const p = backOut(lin(f, at, at + 14));
  const tick = lin(f, at + 8, at + 22);
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26, background: `radial-gradient(ellipse at 50% 45%, rgba(47,224,139,0.22), transparent 70%)`, zIndex: 4 }}>
      <div style={{ transform: `scale(${p})`, position: "relative" }}>
        <svg width={360} height={250} viewBox="0 0 360 250" style={{ overflow: "visible", filter: `drop-shadow(0 0 24px ${CLEAR})` }}>
          <rect x={10} y={10} width={340} height={230} rx={26} fill="rgba(47,224,139,0.14)" stroke={CLEAR} strokeWidth={12} />
          <path d="M 22 26 L 180 140 L 338 26" fill="none" stroke={CLEAR} strokeWidth={12} strokeLinejoin="round" />
          <circle cx={318} cy={214} r={58} fill={CLEAR} />
          <path d="M 290 214 L 310 236 L 348 192" fill="none" stroke="#03200F" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${tick} 2`} />
        </svg>
      </div>
      <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 120, color: CLEAR, letterSpacing: "0.08em", textShadow: `0 0 30px ${CLEAR}`, transform: `scale(${p})` }}>INBOX</div>
    </div>
  );
};

export const sceneCam = (f: number, shots: { at: number; s: number; x: number; y: number; dur?: number }[]) => {
  let cur = shots[0] ?? { at: 0, s: 1, x: 540, y: 960 };
  let prev = cur;
  for (const s of shots) {
    if (f >= s.at) {
      prev = cur;
      cur = s;
    }
  }
  const p = inOut(lin(f, cur.at, cur.at + (cur.dur ?? 26)));
  const s = prev.s + (cur.s - prev.s) * p;
  const x = prev.x + (cur.x - prev.x) * p;
  const y = prev.y + (cur.y - prev.y) * p;
  return `translate(540px, 960px) scale(${s}) translate(${-x}px, ${-y}px)`;
};

export const shakeAt = (f: number, hits: { at: number; amount: number }[]) => {
  let dx = 0;
  let dy = 0;
  for (const h of hits) {
    if (f >= h.at && f < h.at + 10) {
      const k = (1 - (f - h.at) / 10) * h.amount;
      dx += (random(`xs${f}${h.at}`) - 0.5) * 2 * k;
      dy += (random(`ys${f}${h.at}`) - 0.5) * 2 * k;
    }
  }
  return `translate(${dx}px, ${dy}px)`;
};
