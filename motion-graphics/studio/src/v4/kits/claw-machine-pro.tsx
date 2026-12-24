import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const C = {
  room: "#07040F",
  wall: "#1B1033",
  wallDeep: "#0D0720",
  carpet: "#110A24",
  body: "#3A1D78",
  bodyLight: "#6A3FD0",
  bodyDark: "#1B0D40",
  backA: "#24165A",
  backB: "#110A33",
  pink: "#FF4FB4",
  cyan: "#45E3FF",
  amber: "#FFB547",
  red: "#FF3B30",
  redDeep: "#8E150F",
  green: "#25C46E",
  greenDeep: "#0F7A42",
  cream: "#FFF6E6",
  ink: "#15161B",
  grey: "#666A74",
  brand: "#2870BC",
  gold: "#E8B64A",
};

export type PlushKind = "main" | "invoice" | "try" | "get" | "email" | "reply" | "crown";
export type Lane = "try" | "get" | "email";

export const DOMAIN: Record<"main" | Lane, string> = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

export const PLUSH: Record<PlushKind, { body: string; dark: string; flap: string; patch: string; text: string; label: string }> = {
  main: { body: "#F7F4F0", dark: "#C9C0B8", flap: "#ECE6DF", patch: "#D8342A", text: "#FFFFFF", label: "willowrig.co" },
  invoice: { body: "#FFD84A", dark: "#D9A514", flap: "#F7C930", patch: "#1A1D24", text: "#FFD84A", label: "Invoice" },
  try: { body: "#FFB25C", dark: "#E07A1E", flap: "#FFA243", patch: "#FFF3E2", text: "#7A3405", label: "" },
  get: { body: "#B9A3FF", dark: "#7A5CE0", flap: "#AA92FA", patch: "#F3EEFF", text: "#36207F", label: "" },
  email: { body: "#7FE0C9", dark: "#2FAE92", flap: "#6CD5BC", patch: "#E9FBF6", text: "#075443", label: "" },
  reply: { body: "#5EE08F", dark: "#1EA457", flap: "#4CD47F", patch: "#FFFFFF", text: "#0D6B35", label: "Reply" },
  crown: { body: "#FFFDF8", dark: "#D9CDB8", flap: "#F5EEE2", patch: C.gold, text: "#3A2604", label: "willowrig.co" },
};

export const LANE_COLOR: Record<Lane, string> = { try: "#F07C1E", get: "#6A4CD6", email: "#14907A" };

export const M = {
  w: 1240,
  h: 2560,
  marquee: { x: 20, y: 0, w: 1200, h: 600 },
  strip: { x: 60, y: 612, w: 1120, h: 112 },
  frame: { x: 24, y: 734, w: 1192, h: 974 },
  glass: { x: 60, y: 770, w: 1120, h: 900 },
  panel: { x: 0, y: 1708, w: 1240, h: 300 },
  door: { x: 830, y: 2200, w: 330, h: 260 },
};

export const G = {
  rail: 30,
  floor: 900,
  pit: { x: 584, w: 272, top: 540, face: 600 },
  chute: { x: 884, w: 228, top: 540, face: 600 },
};

export type Cam = { x: number; y: number; zoom: number; rot: number };
export type CamKey = { at: number; dur?: number; ease?: (t: number) => number; cam: Partial<Cam> };

export const rig = (f: number, start: Cam, list: CamKey[]): Cam => {
  let cur = start;
  for (const k of list) {
    if (f < k.at) break;
    const prev = cur;
    const target = { ...cur, ...k.cam };
    const d = k.dur ?? 45;
    const p = d <= 0 ? 1 : (k.ease ?? EASE.inOut)(Math.min(1, (f - k.at) / d));
    cur = {
      x: prev.x + (target.x - prev.x) * p,
      y: prev.y + (target.y - prev.y) * p,
      zoom: prev.zoom + (target.zoom - prev.zoom) * p,
      rot: prev.rot + (target.rot - prev.rot) * p,
    };
  }
  return cur;
};

export const World: React.FC<{ cam: Cam; shake?: { x: number; y: number; r: number }; children?: ReactNode }> = ({ cam, shake = { x: 0, y: 0, r: 0 }, children }) => (
  <AbsoluteFill style={{ background: C.room, overflow: "hidden" }}>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        transformOrigin: "0 0",
        transform: `translate(${540 + shake.x}px, ${960 + shake.y}px) rotate(${cam.rot + shake.r}deg) scale(${cam.zoom}) translate(${-cam.x}px, ${-cam.y}px)`,
      }}
    >
      {children}
    </div>
  </AbsoluteFill>
);

export const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

export const Place: React.FC<{ x: number; y: number; rot?: number; s?: number; o?: number; children: ReactNode }> = ({ x, y, rot = 0, s = 1, o = 1, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, opacity: o }}>
    <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})` }}>{children}</div>
  </div>
);

export const shakeAt = (f: number, t: number, amp: number, len = 18) => {
  if (f < t || f > t + len) return { x: 0, y: 0, r: 0 };
  const k = Math.exp(-(f - t) / (len / 3));
  return { x: Math.sin((f - t) * 2.3) * amp * k, y: Math.cos((f - t) * 2.9) * amp * 0.7 * k, r: Math.sin((f - t) * 1.7) * amp * 0.03 * k };
};

export const ring = (f: number, t: number, amp: number, freq = 0.32, decay = 22) => (f < t ? 0 : amp * Math.sin((f - t) * freq) * Math.exp(-(f - t) / decay));

export const breathe = (f: number, period = 72, lo = 0.86, hi = 1) => lo + (hi - lo) * (0.5 + 0.5 * Math.sin((f / period) * Math.PI * 2));

export const glide = (f: number, period: number, count: number, width = 1.6) => {
  const head = ((f / period) % 1) * count;
  return (i: number) => {
    const d = Math.min(Math.abs(i - head), count - Math.abs(i - head));
    return Math.exp(-(d * d) / (width * width));
  };
};

const fit = (text: string, room: number, max: number, em = 0.54) => Math.min(max, room / Math.max(1, text.length * em));

export const Plush: React.FC<{ kind: PlushKind; w?: number; mood?: "happy" | "dizzy" | "calm"; label?: string; id: string; dim?: number }> = ({ kind, w = 280, mood = "happy", label, id, dim = 0 }) => {
  const c = PLUSH[kind];
  const h = w * 0.8;
  const text = label ?? c.label;
  const body = "M22 30 Q125 6 228 30 Q248 100 230 170 Q125 196 20 170 Q2 100 22 30 Z";
  const seam = "M32 38 Q125 18 218 38 Q236 100 220 162 Q125 184 30 162 Q14 100 32 38 Z";
  const eyeY = 104;
  const fs = fit(text, 168, 31);
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <svg width={w} height={h} viewBox="0 0 250 200" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <radialGradient id={`pb${id}`} cx="0.32" cy="0.26" r="0.9">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="0.18" stopColor={c.body} />
            <stop offset="0.75" stopColor={c.body} />
            <stop offset="1" stopColor={c.dark} />
          </radialGradient>
        </defs>
        <path d={body} fill="rgba(0,0,0,0.35)" transform="translate(8 12)" />
        <path d={body} fill={`url(#pb${id})`} />
        <path d="M26 34 Q125 112 224 34 Q125 22 26 34 Z" fill={c.flap} />
        <path d="M30 38 Q125 108 220 38" fill="none" stroke={c.dark} strokeWidth={4} strokeDasharray="7 7" strokeLinecap="round" />
        <path d={seam} fill="none" stroke={c.dark} strokeWidth={3} strokeDasharray="6 8" opacity={0.7} />
        {kind === "crown" ? <path d="M96 22 L106 2 L116 18 L125 -2 L134 18 L144 2 L154 22 Z" fill={C.gold} stroke="#9C7316" strokeWidth={3} strokeLinejoin="round" /> : null}
        {mood === "dizzy" ? (
          <g stroke="#1A1A22" strokeWidth={6} strokeLinecap="round">
            <path d={`M88 ${eyeY - 9} L104 ${eyeY + 7} M104 ${eyeY - 9} L88 ${eyeY + 7}`} />
            <path d={`M146 ${eyeY - 9} L162 ${eyeY + 7} M162 ${eyeY - 9} L146 ${eyeY + 7}`} />
          </g>
        ) : mood === "calm" ? (
          <g stroke="#1A1A22" strokeWidth={6} strokeLinecap="round" fill="none">
            <path d={`M87 ${eyeY} Q96 ${eyeY - 8} 105 ${eyeY}`} />
            <path d={`M145 ${eyeY} Q154 ${eyeY - 8} 163 ${eyeY}`} />
          </g>
        ) : (
          <g>
            <ellipse cx={96} cy={eyeY} rx={9} ry={12} fill="#1A1A22" />
            <ellipse cx={154} cy={eyeY} rx={9} ry={12} fill="#1A1A22" />
            <circle cx={99} cy={eyeY - 5} r={3.4} fill="#FFFFFF" />
            <circle cx={157} cy={eyeY - 5} r={3.4} fill="#FFFFFF" />
          </g>
        )}
        <ellipse cx={74} cy={eyeY + 18} rx={13} ry={7} fill="#FF7FA0" opacity={0.45} />
        <ellipse cx={176} cy={eyeY + 18} rx={13} ry={7} fill="#FF7FA0" opacity={0.45} />
        {mood === "dizzy" ? <ellipse cx={125} cy={eyeY + 22} rx={8} ry={6} fill="#1A1A22" /> : <path d={`M112 ${eyeY + 16} Q125 ${eyeY + 28} 138 ${eyeY + 16}`} fill="none" stroke="#1A1A22" strokeWidth={5} strokeLinecap="round" />}
        {text ? (
          <g>
            <rect x={36} y={140} width={178} height={40} rx={10} fill={c.patch} />
            <rect x={40} y={144} width={170} height={32} rx={8} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={2} strokeDasharray="5 5" />
          </g>
        ) : (
          <g transform="translate(108 140)">
            <rect x={0} y={0} width={34} height={24} rx={4} fill={c.patch} stroke={c.dark} strokeWidth={3} />
            <path d="M2 3 L17 14 L32 3" fill="none" stroke={c.dark} strokeWidth={3} />
          </g>
        )}
      </svg>
      {text ? (
        <div style={abs((36 / 250) * w, (140 / 200) * h, (178 / 250) * w, (40 / 200) * h, { display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 800, fontSize: (fs / 250) * w, letterSpacing: "-0.03em", color: c.text, lineHeight: 1, whiteSpace: "nowrap" })}>{text}</div>
      ) : null}
      {dim > 0 ? <div style={abs(0, 0, w, h, { background: "#05030D", opacity: dim, borderRadius: "40%" })} /> : null}
    </div>
  );
};

const Prong: React.FC<{ id: string; tone?: number }> = ({ id, tone = 1 }) => (
  <g>
    <defs>
      <linearGradient id={`pr${id}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={`rgb(${Math.round(250 * tone)},${Math.round(252 * tone)},${Math.round(255 * tone)})`} />
        <stop offset="0.45" stopColor={`rgb(${Math.round(170 * tone)},${Math.round(178 * tone)},${Math.round(192 * tone)})`} />
        <stop offset="1" stopColor={`rgb(${Math.round(70 * tone)},${Math.round(76 * tone)},${Math.round(90 * tone)})`} />
      </linearGradient>
    </defs>
    <path d="M0 0 L54 104 Q70 160 44 222 L20 256 L-4 250" fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={34} strokeLinejoin="round" strokeLinecap="round" transform="translate(10 12)" />
    <path d="M0 0 L54 104 Q70 160 44 222 L20 256 L-4 250" fill="none" stroke="#2A2E38" strokeWidth={34} strokeLinejoin="round" strokeLinecap="round" />
    <path d="M0 0 L54 104 Q70 160 44 222 L20 256 L-4 250" fill="none" stroke={`url(#pr${id})`} strokeWidth={26} strokeLinejoin="round" strokeLinecap="round" />
    <path d="M6 8 L52 98" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth={6} strokeLinecap="round" />
    <circle cx={54} cy={104} r={17} fill="#3A3F4A" stroke="#C9CED6" strokeWidth={5} />
  </g>
);

export const CLAW_TIP = 262;

export const Claw: React.FC<{ s?: number; open: number; band?: string; id: string; held?: ReactNode; glow?: string }> = ({ s = 1, open, band = C.red, id, held, glow }) => {
  const W = 620;
  const H = 460;
  const a = 12 - open * 40;
  const back = 6 - open * 16;
  const housing = "M-80 0 L80 0 Q96 0 98 18 L106 140 Q108 160 88 160 L-88 160 Q-108 160 -106 140 L-98 18 Q-96 0 -80 0 Z";
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0 }}>
      <div style={{ position: "absolute", left: (-W / 2) * s, top: -20 * s, width: W * s, height: H * s }}>
        <svg width={W * s} height={H * s} viewBox={`${-W / 2} -20 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <g transform={`translate(0 176) rotate(${back}) scale(0.86 0.92)`}>
            <Prong id={`${id}m`} tone={0.62} />
          </g>
        </svg>
      </div>
      {held ? <div style={{ position: "absolute", left: 0, top: 0 }}>{held}</div> : null}
      <div style={{ position: "absolute", left: (-W / 2) * s, top: -20 * s, width: W * s, height: H * s }}>
        <svg width={W * s} height={H * s} viewBox={`${-W / 2} -20 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`hs${id}`} x1="0" y1="0" x2="1" y2="0.2">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="0.3" stopColor="#C6CCD6" />
              <stop offset="0.7" stopColor="#7C8494" />
              <stop offset="1" stopColor="#3C4250" />
            </linearGradient>
          </defs>
          <g transform={`translate(-62 172) scale(-1 1) rotate(${a})`}>
            <Prong id={`${id}l`} />
          </g>
          <g transform={`translate(62 172) rotate(${a})`}>
            <Prong id={`${id}r`} />
          </g>
          <path d={housing} fill="rgba(0,0,0,0.35)" transform="translate(12 14)" />
          <path d={housing} fill={`url(#hs${id})`} stroke="#2A2E38" strokeWidth={5} />
          <rect x={-102} y={62} width={204} height={42} fill={band} />
          <rect x={-102} y={62} width={204} height={10} fill="rgba(255,255,255,0.35)" />
          {glow ? <rect x={-102} y={62} width={204} height={42} fill={glow} opacity={0.5} /> : null}
          {[-70, 70].map((x) => (
            <circle key={x} cx={x} cy={32} r={9} fill="#E9EDF2" stroke="#4E545E" strokeWidth={3} />
          ))}
          <rect x={-74} y={156} width={148} height={30} rx={12} fill="#30343E" />
          <rect x={-66} y={160} width={132} height={8} rx={4} fill="rgba(255,255,255,0.3)" />
          <rect x={-30} y={-22} width={60} height={26} rx={6} fill="#30343E" />
        </svg>
      </div>
    </div>
  );
};

export const Cable: React.FC<{ len: number; w?: number }> = ({ len, w = 12 }) => (
  <div style={abs(-w / 2, 0, w, Math.max(0, len), { background: "linear-gradient(90deg, #2A2E38 0%, #9AA1AC 45%, #2A2E38 100%)", borderRadius: w / 2 })} />
);

export const ClawPlate: React.FC<{ text: string; color: string; lit: number; size?: number; shift?: number }> = ({ text, color, lit, size = 42, shift = 0 }) => (
  <div style={{ position: "absolute", left: shift, bottom: 0, transform: "translateX(-50%)" }}>
    <div style={abs(-3, 0, 6, 0)} />
    <div
      style={{
        padding: "6px 22px 10px",
        borderRadius: 16,
        background: lit > 0.02 ? color : "#2B2540",
        border: "4px solid rgba(255,255,255,0.9)",
        boxShadow: lit > 0.02 ? `0 0 ${26 * lit}px ${color}, 8px 12px 18px rgba(0,0,0,0.5)` : "8px 12px 18px rgba(0,0,0,0.5)",
        fontFamily: FONT.display,
        fontWeight: 780,
        fontSize: size,
        letterSpacing: "-0.03em",
        lineHeight: 1,
        whiteSpace: "nowrap",
        color: "#FFFFFF",
        opacity: 0.45 + 0.55 * lit,
      }}
    >
      {text}
    </div>
  </div>
);

export const Carriage: React.FC<{ w?: number; color?: string; label?: string; lit?: number; labelSize?: number }> = ({ w = 150, color = "#30343E", label, lit = 1, labelSize = 46 }) => (
  <div style={{ position: "absolute", left: 0, top: 0 }}>
    <div style={abs(-w / 2, -26, w, 52, { borderRadius: 12, background: `linear-gradient(180deg, #E9ECF1 0%, #8C939E 60%, #4E545E 100%)`, boxShadow: "6px 10px 14px rgba(0,0,0,0.5)" })}>
      <div style={abs(10, 16, w - 20, 20, { borderRadius: 6, background: color })} />
    </div>
    {label ? (
      <div
        style={{
          position: "absolute",
          left: 0,
          top: -36,
          transform: "translateX(-50%)",
          padding: "8px 26px 12px",
          borderRadius: 16,
          background: lit > 0.02 ? color : "#2B2540",
          border: "4px solid rgba(255,255,255,0.85)",
          boxShadow: lit > 0.02 ? `0 0 ${30 * lit}px ${color}, 8px 12px 18px rgba(0,0,0,0.5)` : "8px 12px 18px rgba(0,0,0,0.5)",
          fontFamily: FONT.display,
          fontWeight: 780,
          fontSize: labelSize,
          letterSpacing: "-0.03em",
          lineHeight: 1,
          whiteSpace: "nowrap",
          color: "#FFFFFF",
          opacity: 0.35 + 0.65 * lit,
          transformOrigin: "50% 100%",
        }}
      >
        {label}
      </div>
    ) : null}
  </div>
);

export const ClawRig: React.FC<{
  x: number;
  drop: number;
  open: number;
  swing?: number;
  s?: number;
  band?: string;
  held?: ReactNode;
  id: string;
  rail?: number;
  carriage?: ReactNode;
  jitter?: number;
  plate?: ReactNode;
  plateUp?: number;
}> = ({ x, drop, open, swing = 0, s = 1, band, held, id, rail = G.rail, carriage, jitter = 0, plate, plateUp = 40 }) => (
  <div style={{ position: "absolute", left: x, top: rail, width: 0, height: 0 }}>
    <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `rotate(${swing}deg) translateX(${jitter}px)` }}>
      <Cable len={drop - rail} w={12 * Math.max(0.7, s)} />
      <div style={{ position: "absolute", left: 0, top: drop - rail }}>
        <Claw s={s} open={open} band={band} id={id} held={held} />
      </div>
    </div>
    {carriage ?? <Carriage w={150 * Math.max(0.75, s)} />}
    {plate ? (
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `rotate(${swing}deg)` }}>
        <div style={{ position: "absolute", left: 0, top: drop - rail - plateUp }}>{plate}</div>
      </div>
    ) : null}
  </div>
);

export const rotatePoint = (px: number, py: number, deg: number) => {
  const r = (deg * Math.PI) / 180;
  return { x: px * Math.cos(r) - py * Math.sin(r), y: px * Math.sin(r) + py * Math.cos(r) };
};

export const Rail: React.FC<{ y: number; color?: string; w?: number }> = ({ y, color = "#30343E", w = M.glass.w }) => (
  <div style={abs(0, y - 14, w, 28, { background: `linear-gradient(180deg, #F2F4F7 0%, #A3AAB5 45%, #4E545E 100%)`, boxShadow: "0 10px 14px rgba(0,0,0,0.45)" })}>
    <div style={abs(0, 10, w, 8, { background: color, opacity: 0.9 })} />
  </div>
);

export const BackWall: React.FC<{ f: number; tint?: string; tintO?: number }> = ({ f, tint, tintO = 0 }) => {
  const stars = Array.from({ length: 26 }, (_, i) => ({ x: (i * 397) % 1100, y: 80 + ((i * 263) % 760), s: 18 + ((i * 7) % 3) * 10, r: (i * 37) % 90 }));
  return (
    <>
      <div style={abs(0, 0, M.glass.w, M.glass.h, { background: `linear-gradient(180deg, ${C.backA} 0%, ${C.backB} 80%)` })} />
      <div style={abs(0, 0, M.glass.w, M.glass.h, { backgroundImage: "radial-gradient(circle, rgba(255,120,210,0.16) 0 5px, transparent 6px)", backgroundSize: "70px 70px", backgroundPosition: "10px 20px" })} />
      <svg width={M.glass.w} height={M.glass.h} style={{ position: "absolute", left: 0, top: 0 }}>
        {stars.map((s, i) => (
          <path
            key={i}
            d={`M0 ${-s.s} L${s.s * 0.28} ${-s.s * 0.28} L${s.s} 0 L${s.s * 0.28} ${s.s * 0.28} L0 ${s.s} L${-s.s * 0.28} ${s.s * 0.28} L${-s.s} 0 L${-s.s * 0.28} ${-s.s * 0.28} Z`}
            transform={`translate(${s.x} ${s.y}) rotate(${s.r})`}
            fill={i % 3 === 0 ? C.cyan : i % 3 === 1 ? C.pink : C.amber}
            opacity={0.18 + 0.06 * Math.sin(f * 0.04 + i)}
          />
        ))}
      </svg>
      <div style={abs(-200, -260, 1500, 900, { borderRadius: "50%", background: "radial-gradient(ellipse at 50% 40%, rgba(255,240,250,0.32) 0%, rgba(255,240,250,0) 62%)" })} />
      {tint && tintO > 0 ? <div style={abs(0, 0, M.glass.w, M.glass.h, { background: tint, opacity: tintO, mixBlendMode: "screen" })} /> : null}
    </>
  );
};

const TONE = {
  spam: { rim: "#FF9A90", fill: C.red, deep: C.redDeep, lit: "#FF5A4E", base: "#C2281F", glow: "255,59,48", inner: "rgba(60,6,4,0.8)", text: "SPAM", size: 100 },
  inbox: { rim: "#A9FFD0", fill: C.green, deep: C.greenDeep, lit: "#45E08A", base: "#1FA85C", glow: "37,196,110", inner: "rgba(8,40,24,0.75)", text: "INBOX", size: 76 },
};

export type ChuteTone = keyof typeof TONE;

const box = (tone: ChuteTone) => (tone === "spam" ? G.pit : G.chute);

export const ChuteBack: React.FC<{ tone: ChuteTone; glow: number }> = ({ tone, glow }) => {
  const { x, w, top } = box(tone);
  const t = TONE[tone];
  return (
    <div style={abs(x, top, w, G.floor - top)}>
      <div style={abs(0, 0, w, G.floor - top, { background: `linear-gradient(180deg, rgba(${t.glow},${0.14 + 0.3 * glow}) 0%, ${t.inner} 100%)` })} />
      <div style={abs(0, -16, w, 40, { borderRadius: "50%", background: `radial-gradient(ellipse at 50% 60%, #000 0%, rgba(0,0,0,0.85) 60%, rgba(${t.glow},${0.3 + 0.5 * glow}) 100%)` })} />
    </div>
  );
};

export const ChuteFront: React.FC<{ tone: ChuteTone; glow: number; text?: string }> = ({ tone, glow, text }) => {
  const { x, w, top, face } = box(tone);
  const t = TONE[tone];
  return (
    <div style={abs(x - 12, top - 14, w + 24, G.floor - top + 14)}>
      <div style={abs(0, 0, w + 24, 22, { borderRadius: 8, background: `linear-gradient(180deg, ${t.rim}, ${t.fill})`, boxShadow: `0 0 ${16 + 40 * glow}px rgba(${t.glow},${0.5 + 0.4 * glow})` })} />
      <div style={abs(4, 22, 14, face - top - 4, { background: "linear-gradient(90deg, rgba(255,255,255,0.5), rgba(255,255,255,0.1))" })} />
      <div style={abs(w + 6, 22, 14, face - top - 4, { background: "linear-gradient(90deg, rgba(255,255,255,0.1), rgba(255,255,255,0.4))" })} />
      <div style={abs(30, 36, 22, face - top - 30, { background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.35), rgba(255,255,255,0))", transform: "skewX(-6deg)" })} />
      <div
        style={abs(0, face - top + 14, w + 24, G.floor - face, {
          borderRadius: "12px 12px 0 0",
          background: `linear-gradient(180deg, ${glow > 0.3 ? t.lit : t.base} 0%, ${t.deep} 100%)`,
          boxShadow: `0 0 ${18 + 70 * glow}px rgba(${t.glow},${0.35 + 0.55 * glow}), inset 0 6px 0 rgba(255,255,255,0.35)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: 6,
          boxSizing: "border-box",
        })}
      >
        <div style={{ fontFamily: FONT.display, fontWeight: 860, fontSize: t.size, letterSpacing: "-0.02em", color: "#FFFFFF", lineHeight: 1, textShadow: `0 0 ${8 + 24 * glow}px rgba(255,255,255,${0.4 + 0.5 * glow})` }}>{text ?? t.text}</div>
        <svg width={120} height={90} viewBox="0 0 120 90" style={{ marginTop: 40, opacity: 0.85 }}>
          <path d="M60 8 V70 M30 44 L60 76 L90 44" fill="none" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};

export type PileItem = { x: number; y: number; rot: number; s: number; kind: PlushKind; mood?: "happy" | "dizzy" | "calm"; label?: string; dim?: number };

export const Pile: React.FC<{ items: PileItem[]; hide?: Set<number>; id: string }> = ({ items, hide, id }) => (
  <>
    {items
      .map((it, i) => ({ it, i }))
      .filter(({ i }) => !hide?.has(i))
      .sort((a, b) => a.it.y - b.it.y)
      .map(({ it, i }) => (
        <Place key={i} x={it.x} y={it.y} rot={it.rot} s={it.s}>
          <Plush kind={it.kind} mood={it.mood} label={it.label} id={`${id}${i}`} dim={it.dim ?? 0} />
        </Place>
      ))}
  </>
);

export const GlassFront: React.FC<{ f: number }> = ({ f }) => (
  <>
    <div style={abs(-60, -40, 260, M.glass.h + 80, { background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.13), rgba(255,255,255,0))", transform: `skewX(-14deg) translateX(${Math.sin(f * 0.01) * 6}px)` })} />
    <div style={abs(700, -40, 110, M.glass.h + 80, { background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.09), rgba(255,255,255,0))", transform: "skewX(-14deg)" })} />
    <div style={abs(0, 0, M.glass.w, 60, { background: "linear-gradient(180deg, rgba(255,250,240,0.55), rgba(255,250,240,0))" })} />
    <div style={abs(0, M.glass.h - 40, M.glass.w, 40, { background: "linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,0.5))" })} />
  </>
);

export const LedStrip: React.FC<{ text: string; color?: string; pips?: number[]; f: number; size?: number }> = ({ text, color = C.amber, pips, f, size = 76 }) => {
  const { w, h } = M.strip;
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: 16, background: "linear-gradient(180deg, #0C0A14, #040307)", boxShadow: "inset 0 4px 12px rgba(0,0,0,0.9), 0 0 0 6px #2A2140, 0 0 0 10px #0C0814", overflow: "hidden" }}>
      <div style={abs(0, 0, w, h, { background: `radial-gradient(ellipse at 50% 50%, ${color}38 0%, rgba(0,0,0,0) 70%)`, opacity: breathe(f, 90, 0.8, 1) })} />
      <div style={abs(0, 0, pips ? w - 300 : w, h, { display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 820, fontSize: size, letterSpacing: "0.03em", color, textShadow: `0 0 16px ${color}, 0 0 4px ${color}`, lineHeight: 1, whiteSpace: "nowrap" })}>{text}</div>
      {pips ? (
        <div style={abs(w - 320, 0, 290, h, { display: "flex", alignItems: "center", justifyContent: "center", gap: 16 })}>
          {pips.map((p, i) => (
            <div key={i} style={{ width: 40, height: 40, borderRadius: 10, background: p > 0.5 ? color : "rgba(255,255,255,0.1)", boxShadow: p > 0.5 ? `0 0 14px ${color}` : "none", transform: `scale(${0.82 + 0.18 * Math.min(1, p)})` }} />
          ))}
        </div>
      ) : null}
      <div style={abs(0, 0, w, h, { backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.35) 0px, rgba(0,0,0,0.35) 2px, transparent 2px, transparent 5px)" })} />
    </div>
  );
};

export const Bulbs: React.FC<{ w: number; h: number; f: number; color?: string; count?: number }> = ({ w, h, f, color = "#FFE7A8", count = 28 }) => {
  const per = 2 * (w + h);
  const at = glide(f, 150, count, 1.5);
  const at2 = glide(f + 75, 150, count, 1.5);
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        let d = (i / count) * per;
        let x = 0;
        let y = 0;
        if (d < w) x = d;
        else if ((d -= w) < h) (x = w), (y = d);
        else if ((d -= h) < w) (x = w - d), (y = h);
        else (d -= w), (y = h - d);
        const b = 0.45 + 0.55 * Math.max(at(i), at2(i));
        return <div key={i} style={abs(x - 15, y - 15, 30, 30, { borderRadius: "50%", background: `radial-gradient(circle at 35% 35%, #FFFFFF 0%, ${color} 45%, #8A6A22 100%)`, opacity: 0.5 + 0.5 * b, boxShadow: `0 0 ${8 + 22 * b}px ${color}` })} />;
      })}
    </>
  );
};

export const Marquee: React.FC<{ f: number; children?: ReactNode; light?: number }> = ({ f, children, light = 1 }) => {
  const { w, h } = M.marquee;
  const neon = breathe(f, 80, 0.82, 1) * light;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={abs(0, 0, w, h, { borderRadius: "60px 60px 18px 18px", background: `linear-gradient(180deg, ${C.bodyLight} 0%, ${C.body} 40%, ${C.bodyDark} 100%)`, boxShadow: "inset 0 6px 0 rgba(255,255,255,0.25), 14px 24px 40px rgba(0,0,0,0.6)" })} />
      <div style={abs(36, 36, w - 72, h - 72, { borderRadius: "40px 40px 12px 12px", background: "radial-gradient(ellipse at 50% 40%, #2B1554 0%, #120828 70%, #090414 100%)", boxShadow: `inset 0 0 0 8px ${C.pink}, 0 0 ${30 * neon}px ${C.pink}, inset 0 0 ${40 * neon}px rgba(255,79,180,0.55)`, opacity: 0.6 + 0.4 * light, overflow: "hidden" })}>
        <div style={abs(0, 0, w - 72, h - 72)}>{children}</div>
        <div style={abs(-200, -260, 700, 520, { background: "linear-gradient(120deg, rgba(255,255,255,0.12), rgba(255,255,255,0))", transform: "rotate(-14deg)" })} />
      </div>
      <div style={abs(36, 36, w - 72, h - 72)}>
        <Bulbs w={w - 72} h={h - 72} f={f} />
      </div>
    </div>
  );
};

export const MarqueeBrand: React.FC<{ title?: string; tag?: string; f: number }> = ({ title = "INBOX", tag = "ka inaam", f }) => (
  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
    <div style={{ fontFamily: FONT.display, fontWeight: 880, fontSize: 250, letterSpacing: "-0.05em", lineHeight: 0.9, color: "#FFF2FA", textShadow: `0 0 ${18 * breathe(f, 80, 0.8, 1)}px ${C.pink}, 0 0 50px rgba(255,79,180,0.6), 6px 8px 0 #7A1E5C` }}>{title}</div>
    <div style={{ marginTop: 6, fontFamily: FONT.serif, fontStyle: "italic", fontSize: 120, lineHeight: 1, color: C.cyan, textShadow: `0 0 16px ${C.cyan}` }}>{tag}</div>
  </div>
);

export const MarqueeOffer: React.FC<{ free: number; url: number; under: number; pay: number }> = ({ free, url, under, pay }) => {
  const line = "Paise tab, jab kaam kare";
  const shown = Math.round(line.length * pay);
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
      <div style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 104, letterSpacing: "-0.045em", color: "#FFF2FA", lineHeight: 1, opacity: free, transform: `translateY(${(1 - free) * 20}px)`, textShadow: `0 0 18px ${C.pink}` }}>Free mein start karo</div>
      <div style={{ position: "relative", fontFamily: FONT.display, fontWeight: 840, fontSize: 132, letterSpacing: "-0.05em", color: "#FFFFFF", lineHeight: 1.05, opacity: url, transform: `scale(${0.9 + 0.1 * url})`, textShadow: `0 0 22px ${C.cyan}, 0 0 4px ${C.cyan}` }}>
        mailinfra.co
        <div style={abs(0, 140, 690 * under, 12, { borderRadius: 6, background: C.cyan, boxShadow: `0 0 14px ${C.cyan}` })} />
      </div>
      <div style={{ marginTop: 14, fontFamily: FONT.serif, fontStyle: "italic", fontSize: 88, lineHeight: 1, color: C.amber, textShadow: `0 0 12px rgba(255,181,71,0.7)`, whiteSpace: "nowrap", minHeight: 90 }}>
        <span>{line.slice(0, shown)}</span>
        <span style={{ opacity: 0 }}>{line.slice(shown)}</span>
      </div>
    </div>
  );
};

export const Joystick: React.FC<{ tilt: number }> = ({ tilt }) => (
  <div style={{ position: "relative", width: 260, height: 300 }}>
    <div style={abs(30, 220, 200, 70, { borderRadius: "50%", background: "radial-gradient(ellipse at 40% 30%, #4A4F5A, #15171C)", boxShadow: "8px 12px 16px rgba(0,0,0,0.55)" })} />
    <div style={{ position: "absolute", left: 130, top: 250, width: 0, height: 0, transform: `rotate(${tilt}deg)` }}>
      <div style={abs(-13, -200, 26, 200, { borderRadius: 12, background: "linear-gradient(90deg, #4E545E, #E9ECF1 40%, #4E545E)" })} />
      <div style={abs(-70, -300, 140, 140, { borderRadius: "50%", background: "radial-gradient(circle at 34% 30%, #FFB3A8 0%, #FF3B30 35%, #8E150F 100%)", boxShadow: "10px 14px 18px rgba(0,0,0,0.55)" })} />
    </div>
  </div>
);

export const GrabButton: React.FC<{ press: number; glow: number; label?: string }> = ({ press, glow, label = "PAKDO" }) => (
  <div style={{ position: "relative", width: 300, height: 250 }}>
    <div style={abs(0, 60, 300, 180, { borderRadius: "50%", background: "radial-gradient(ellipse at 40% 30%, #3A3F4A, #121418)", boxShadow: "8px 14px 18px rgba(0,0,0,0.55)" })} />
    <div
      style={abs(30, 30 + press * 16, 240, 170, {
        borderRadius: "50%",
        background: `radial-gradient(ellipse at 38% 30%, #FFF0C9 0%, ${C.amber} 40%, #B86E0A 100%)`,
        boxShadow: `0 ${18 - press * 14}px 0 #7A4806, 0 0 ${50 * glow}px ${C.amber}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT.display,
        fontWeight: 840,
        fontSize: 56,
        letterSpacing: "-0.02em",
        color: "#3A2000",
      })}
    >
      {label}
    </div>
  </div>
);

export const PrizeDoor: React.FC<{ open: number; glow?: number; label?: string; children?: ReactNode }> = ({ open, glow = 0, label = "INAAM", children }) => {
  const { w, h } = M.door;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={abs(0, 0, w, h, { borderRadius: 22, background: "#08060E", boxShadow: "inset 0 10px 24px rgba(0,0,0,0.95), 0 0 0 10px #C9CED6, 0 0 0 14px #4E545E" })} />
      <div style={abs(0, 0, w, h, { borderRadius: 22, background: `radial-gradient(ellipse at 50% 70%, rgba(94,224,143,${0.9 * glow}) 0%, rgba(0,0,0,0) 70%)` })} />
      {children}
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, perspective: 900 }}>
        <div
          style={abs(10, 10, w - 20, h - 20, {
            borderRadius: 16,
            background: "linear-gradient(180deg, rgba(220,226,236,0.85), rgba(120,128,142,0.85))",
            transformOrigin: "50% 0%",
            transform: `rotateX(${open * 78}deg)`,
            boxShadow: "inset 0 4px 0 rgba(255,255,255,0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT.display,
            fontWeight: 840,
            fontSize: 62,
            letterSpacing: "0.04em",
            color: "#2A2E38",
          })}
        >
          {label}
        </div>
      </div>
    </div>
  );
};

export const Cabinet: React.FC<{
  f: number;
  marquee: ReactNode;
  marqueeLight?: number;
  strip: ReactNode;
  glass: ReactNode;
  tilt?: number;
  press?: number;
  buttonGlow?: number;
  door?: number;
  doorGlow?: number;
  doorItem?: ReactNode;
  neon?: string;
}> = ({ f, marquee, marqueeLight = 1, strip, glass, tilt = 0, press = 0, buttonGlow = 0.4, door = 0, doorGlow = 0, doorItem, neon = C.pink }) => {
  const n = breathe(f, 96, 0.78, 1);
  return (
    <div style={{ position: "relative", width: M.w, height: M.h }}>
      <div style={abs(40, 60, M.w, M.h, { background: "rgba(0,0,0,0.55)", filter: "blur(30px)" })} />
      <div style={abs(0, 560, M.w, M.h - 560, { borderRadius: 26, background: `linear-gradient(90deg, ${C.bodyDark} 0%, ${C.body} 12%, ${C.bodyLight} 30%, ${C.body} 70%, ${C.bodyDark} 100%)` })} />
      <div style={abs(M.marquee.x, M.marquee.y, M.marquee.w, M.marquee.h)}>
        <Marquee f={f} light={marqueeLight}>
          {marquee}
        </Marquee>
      </div>
      <div style={abs(M.strip.x, M.strip.y, M.strip.w, M.strip.h)}>{strip}</div>
      <div style={abs(M.frame.x, M.frame.y, M.frame.w, M.frame.h, { borderRadius: 18, background: "linear-gradient(180deg, #E9ECF1, #7E8692)", boxShadow: "inset 0 0 0 4px rgba(0,0,0,0.25)" })} />
      <div style={abs(M.glass.x, M.glass.y, M.glass.w, M.glass.h, { overflow: "hidden", borderRadius: 8, background: C.backB })}>{glass}</div>
      {[M.frame.x - 4, M.frame.x + M.frame.w - 14].map((x, i) => (
        <div key={i} style={abs(x, M.frame.y + 30, 18, M.frame.h - 60, { borderRadius: 9, background: neon, boxShadow: `0 0 ${18 + 26 * n}px ${neon}, 0 0 6px #FFFFFF`, opacity: 0.75 + 0.25 * n })} />
      ))}
      <div style={abs(M.panel.x - 20, M.panel.y, M.panel.w + 40, 60, { borderRadius: "20px 20px 0 0", background: `linear-gradient(180deg, ${C.bodyLight}, ${C.body})`, boxShadow: "0 10px 20px rgba(0,0,0,0.5)" })} />
      <div style={abs(M.panel.x - 20, M.panel.y + 60, M.panel.w + 40, M.panel.h - 60, { background: `linear-gradient(180deg, #24124E, #160A33)`, boxShadow: "inset 0 8px 16px rgba(0,0,0,0.5)" })} />
      <div style={abs(M.panel.x - 20, M.panel.y + 52, M.panel.w + 40, 10, { background: C.cyan, boxShadow: `0 0 ${14 + 18 * n}px ${C.cyan}`, opacity: 0.6 + 0.3 * n })} />
      <div style={abs(170, 1670, 260, 300)}>
        <Joystick tilt={tilt} />
      </div>
      <div style={abs(720, 1720, 300, 250)}>
        <GrabButton press={press} glow={buttonGlow} />
      </div>
      <div style={abs(0, 2008, M.w, M.h - 2008, { background: `linear-gradient(90deg, ${C.bodyDark} 0%, ${C.body} 20%, #4A2A9A 45%, ${C.body} 80%, ${C.bodyDark} 100%)` })} />
      <div style={abs(90, 2230, 620, 210, { borderRadius: 24, background: "#170B36", boxShadow: "inset 0 6px 14px rgba(0,0,0,0.6)", overflow: "hidden" })}>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} style={abs(30 + i * 100, 30, 60, 150, { borderRadius: 30, background: "repeating-linear-gradient(0deg, #2E1C5C 0 10px, #0E0622 10px 18px)" })} />
        ))}
      </div>
      <div style={abs(M.door.x, M.door.y, M.door.w, M.door.h)}>
        <PrizeDoor open={door} glow={doorGlow}>
          {doorItem}
        </PrizeDoor>
      </div>
      <div style={abs(0, M.h - 90, M.w, 90, { borderRadius: "0 0 20px 20px", background: "linear-gradient(180deg, #D3D7DE, #6E7682)" })} />
    </div>
  );
};

export const ArcadeRoom: React.FC<{ f: number; glow?: string; glowO?: number }> = ({ f, glow = "rgba(255,79,180,1)", glowO = 0.22 }) => {
  const confetti = Array.from({ length: 60 }, (_, i) => ({ x: -2600 + ((i * 523) % 6200), y: 2620 + ((i * 331) % 1500), k: i % 4, r: (i * 47) % 180 }));
  return (
    <>
      <div style={abs(-3200, -1800, 8400, 4450, { background: `linear-gradient(180deg, ${C.wallDeep} 0%, ${C.wall} 70%, #241544 100%)` })} />
      <div style={abs(-3200, -1800, 8400, 4450, { backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0 4px, transparent 4px 180px)" })} />
      <div style={abs(-3200, -520, 8400, 16, { background: C.cyan, opacity: 0.55 * breathe(f, 110, 0.7, 1), boxShadow: `0 0 30px ${C.cyan}` })} />
      <div style={abs(-3200, 2520, 8400, 130, { background: "linear-gradient(180deg, #2A1A4E, #170D30)" })} />
      <div style={abs(-3200, 2640, 8400, 2400, { background: `linear-gradient(180deg, #1A0F38 0%, ${C.carpet} 40%, #06030E 100%)` })} />
      <svg width={8400} height={2000} style={{ position: "absolute", left: -3200, top: 2640 }}>
        {confetti.map((c, i) => {
          const x = c.x + 3200;
          const y = c.y - 2640;
          const col = [C.pink, C.cyan, C.amber, "#8F6BFF"][c.k]!;
          if (c.k === 0) return <circle key={i} cx={x} cy={y} r={22} fill="none" stroke={col} strokeWidth={9} opacity={0.4} />;
          if (c.k === 1) return <path key={i} d={`M${x - 50} ${y} q25 -30 50 0 t50 0`} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" opacity={0.38} transform={`rotate(${c.r} ${x} ${y})`} />;
          if (c.k === 2) return <path key={i} d={`M${x} ${y - 26} L${x + 26} ${y + 20} L${x - 26} ${y + 20} Z`} fill={col} opacity={0.35} transform={`rotate(${c.r} ${x} ${y})`} />;
          return <rect key={i} x={x - 18} y={y - 18} width={36} height={36} fill="none" stroke={col} strokeWidth={8} opacity={0.35} transform={`rotate(${c.r} ${x} ${y})`} />;
        })}
      </svg>
      <div style={abs(-1000, 200, 3200, 3400, { borderRadius: "50%", background: `radial-gradient(ellipse at 50% 45%, ${glow.replace(",1)", `,${glowO})`)} 0%, rgba(0,0,0,0) 62%)` })} />
    </>
  );
};

export const FloorGlow: React.FC<{ color: string; o?: number }> = ({ color, o = 0.5 }) => <div style={abs(-300, 2520, 1840, 900, { borderRadius: "50%", background: `radial-gradient(ellipse at 50% 0%, ${color} 0%, rgba(0,0,0,0) 65%)`, opacity: o })} />;

export const SideCabinet: React.FC<{ f: number; w?: number; color?: string; title?: string }> = ({ f, w = 900, color = C.cyan, title = "PLAY" }) => {
  const n = breathe(f, 120, 0.75, 1);
  return (
    <div style={{ position: "relative", width: w, height: 2560 }}>
      <div style={abs(0, 0, w, 2560, { borderRadius: 30, background: "linear-gradient(90deg, #120A2A, #24164E 40%, #120A2A)" })} />
      <div style={abs(40, 40, w - 80, 440, { borderRadius: 26, background: "#0C0620", boxShadow: `inset 0 0 0 8px ${color}, 0 0 ${26 * n}px ${color}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 860, fontSize: 170, color: "#EFFFFF", textShadow: `0 0 20px ${color}`, letterSpacing: "-0.04em" })}>{title}</div>
      <div style={abs(40, 560, w - 80, 1240, { borderRadius: 16, background: "linear-gradient(180deg, #1A1440, #0B0820)", boxShadow: "inset 0 0 0 14px #9AA1AC" })}>
        <div style={abs(60, 900, w - 200, 300, { borderRadius: "50% 50% 10px 10px", background: "radial-gradient(ellipse at 50% 30%, #3A2A70, #160E34)" })} />
      </div>
      <div style={abs(40, 1880, w - 80, 220, { borderRadius: 20, background: "#1A0F38" })} />
    </div>
  );
};

export const Padlock: React.FC<{ w?: number; lock: number }> = ({ w = 150, lock }) => (
  <svg width={w} height={w * 1.25} viewBox="0 0 100 125" style={{ overflow: "visible" }}>
    <path d={`M28 ${58 - (1 - lock) * 22} V34 A22 22 0 0 1 72 34 V${58 - (1 - lock) * 22}`} fill="none" stroke="#C9CED6" strokeWidth={11} strokeLinecap="round" />
    <rect x={10} y={52} width={80} height={66} rx={12} fill="url(#plg)" stroke="#7A5A12" strokeWidth={4} />
    <defs>
      <linearGradient id="plg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FFE08A" />
        <stop offset="1" stopColor="#B8861E" />
      </linearGradient>
    </defs>
    <circle cx={50} cy={80} r={8} fill="#3A2A08" />
    <rect x={46} y={84} width={8} height={18} rx={3} fill="#3A2A08" />
  </svg>
);

export const HandsOff: React.FC<{ w?: number; text?: string }> = ({ w = 640, text = "Haath mat lagao" }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 22, width: w, padding: "22px 30px", borderRadius: 26, background: "#FFFFFF", border: `8px solid ${C.red}`, boxShadow: "12px 18px 30px rgba(0,0,0,0.55)" }}>
    <svg width={110} height={110} viewBox="0 0 110 110">
      <circle cx={55} cy={55} r={48} fill="none" stroke={C.red} strokeWidth={10} />
      <path d="M40 78 V48 a5 5 0 0 1 10 0 V40 a5 5 0 0 1 10 0 V42 a5 5 0 0 1 10 0 V50 a5 5 0 0 1 10 0 V70 Q80 86 62 86 H52 Q44 86 40 78 Z M40 62 L30 54 a5 5 0 0 0 -6 8 L40 78" fill="#FFE1C9" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      <path d="M22 22 L88 88" stroke={C.red} strokeWidth={10} strokeLinecap="round" />
    </svg>
    <div style={{ fontFamily: FONT.display, fontWeight: 820, fontSize: 64, letterSpacing: "-0.035em", color: C.ink, lineHeight: 1, whiteSpace: "nowrap" }}>{text}</div>
  </div>
);

export const DisplayCase: React.FC<{ f: number; lock: number; sign: number; glow: number; plate?: string }> = ({ f, lock, sign, glow, plate = "Main domain" }) => {
  const w = 760;
  return (
    <div style={{ position: "relative", width: w, height: 1900 }}>
      <div style={abs(-60, -700, w + 120, 1500, { background: `linear-gradient(180deg, rgba(255,236,190,${0.32 * glow}) 0%, rgba(255,236,190,0) 100%)`, clipPath: "polygon(40% 0, 60% 0, 100% 100%, 0 100%)" })} />
      <div style={abs(30, 760, w - 60, 1140, { borderRadius: 18, background: "linear-gradient(90deg, #170C36, #2E1C62 40%, #170C36)", boxShadow: "14px 24px 40px rgba(0,0,0,0.6)" })}>
        <div style={abs(0, 0, w - 60, 14, { background: C.gold, boxShadow: `0 0 16px ${C.gold}` })} />
        <div style={abs(110, 110, w - 280, 130, { borderRadius: 14, background: "linear-gradient(180deg, #F6D47A, #B8861E)", boxShadow: "inset 0 3px 0 rgba(255,255,255,0.6), 6px 10px 16px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: 80, color: "#3A2604", lineHeight: 1 })}>{plate}</div>
      </div>
      <div style={abs(0, 0, w, 780, { borderRadius: 12, background: "rgba(150,170,255,0.08)", boxShadow: "inset 0 0 0 10px rgba(220,230,255,0.55), inset 0 0 60px rgba(255,236,190,0.2)" })}>
        <div style={abs(60, 520, w - 120, 180, { borderRadius: "50%", background: "radial-gradient(ellipse at 50% 35%, #B02A5A 0%, #6A0F33 70%)", boxShadow: "0 18px 30px rgba(0,0,0,0.5)" })} />
        <div style={abs(-40, 0, w + 80, 780, { background: `radial-gradient(ellipse at 50% 40%, rgba(255,236,190,${0.35 * glow}) 0%, rgba(0,0,0,0) 55%)` })} />
        <Place x={w / 2} y={420 + Math.sin(f * 0.05) * 4} s={1.6}>
          <Plush kind="crown" mood="calm" id="case" />
        </Place>
        <div style={abs(40, 30, 120, 720, { background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.2), rgba(255,255,255,0))", transform: "skewX(-10deg)" })} />
        {sign > 0 ? (
          <div style={{ position: "absolute", left: w / 2, top: 120, transform: `translate(-50%, -50%) rotate(${-4 + 4 * sign}deg) scale(${0.6 + 0.4 * Math.min(1.05, sign)})`, opacity: Math.min(1, sign * 2) }}>
            <HandsOff />
          </div>
        ) : null}
      </div>
      <div style={abs(w / 2 - 75, 700, 150, 190)}>
        <Padlock lock={lock} />
      </div>
    </div>
  );
};

export const RuleCard: React.FC<{ rows: number[]; marks: number[]; w?: number; title?: string }> = ({ rows, marks, w = 940, title = "Machine ka rule" }) => {
  const Row: React.FC<{ i: number; arrows: number; word: string; color: string; out: string; ok: boolean }> = ({ i, arrows, word, color, out, ok }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "22px 0", borderTop: "4px dashed #E3DCF0", opacity: rows[i]!, transform: `translateX(${(1 - rows[i]!) * -30}px)` }}>
      <div style={{ width: 150, display: "flex", gap: 0 }}>
        {Array.from({ length: arrows }, (_, k) => (
          <svg key={k} width={52} height={70} viewBox="0 0 52 70">
            <path d="M8 8 L40 35 L8 62" fill="none" stroke={color} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ))}
      </div>
      <div style={{ flex: 1, fontFamily: FONT.display, fontWeight: 800, fontSize: 76, letterSpacing: "-0.04em", color: C.ink, lineHeight: 1, whiteSpace: "nowrap" }}>{word}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 24px", borderRadius: 22, background: ok ? C.green : C.red, transform: `scale(${0.6 + 0.4 * Math.min(1.08, marks[i]!)})`, opacity: Math.min(1, marks[i]! * 2) }}>
        <svg width={52} height={52} viewBox="0 0 52 52">{ok ? <path d="M10 27 L22 39 L42 14" fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /> : <path d="M12 12 L40 40 M40 12 L12 40" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />}</svg>
        <div style={{ fontFamily: FONT.display, fontWeight: 840, fontSize: 60, color: "#FFFFFF", letterSpacing: "-0.02em", lineHeight: 1 }}>{out}</div>
      </div>
    </div>
  );
  return (
    <div style={{ width: w, borderRadius: 34, background: "#FFF9EE", padding: "34px 46px 22px", boxShadow: "16px 26px 44px rgba(0,0,0,0.6)", border: `10px solid ${C.amber}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 14 }}>
        <svg width={74} height={74} viewBox="0 0 74 74">
          <circle cx={37} cy={37} r={33} fill={C.amber} />
          <path d="M37 18 V42 M37 52 V54" stroke="#3A2000" strokeWidth={9} strokeLinecap="round" />
        </svg>
        <div style={{ fontFamily: FONT.display, fontWeight: 840, fontSize: 82, letterSpacing: "-0.045em", color: C.ink, lineHeight: 1 }}>{title}</div>
      </div>
      <Row i={0} arrows={3} word="Jaldi" color={C.red} out="SPAM" ok={false} />
      <Row i={1} arrows={1} word="Aaram se" color={C.green} out="INBOX" ok />
    </div>
  );
};

export const SettingsTag: React.FC<{ rows: number[]; warm: number; limit: number; w?: number }> = ({ rows, warm, limit, w = 900 }) => {
  const lanes: Lane[] = ["try", "get", "email"];
  return (
    <div style={{ position: "relative", width: w, borderRadius: 30, background: "#FFFFFF", boxShadow: "16px 26px 44px rgba(0,0,0,0.6)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "30px 42px 24px", borderBottom: "3px solid #EDEFF3" }}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 310 }} />
        <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 40, color: C.grey }}>claw settings</div>
      </div>
      <div style={{ padding: "12px 42px 18px" }}>
        {lanes.map((k, i) => (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 20, padding: "16px 0", borderBottom: "2px solid #F1F2F5" }}>
            <div style={{ width: 28, height: 28, borderRadius: 14, background: LANE_COLOR[k] }} />
            <div style={{ flex: 1, fontFamily: FONT.ui, fontWeight: 700, fontSize: 46, color: C.ink, letterSpacing: "-0.02em" }}>{DOMAIN[k]}</div>
            <div style={{ padding: "8px 22px", borderRadius: 30, background: rows[i]! > 0.5 ? C.green : "#E5E7EB", color: "#FFFFFF", fontFamily: FONT.ui, fontWeight: 720, fontSize: 38, transform: `scale(${0.85 + 0.15 * rows[i]!})` }}>Healthy</div>
          </div>
        ))}
        <div style={{ display: "flex", gap: 20, padding: "22px 0 10px" }}>
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 16, fontFamily: FONT.ui, fontWeight: 650, fontSize: 40, color: C.ink }}>
            <div style={{ width: 92, height: 52, borderRadius: 26, background: warm > 0.5 ? C.green : "#D5D8DE", position: "relative" }}>
              <div style={{ position: "absolute", top: 6, left: 6 + 40 * warm, width: 40, height: 40, borderRadius: 20, background: "#FFFFFF", boxShadow: "0 2px 4px rgba(0,0,0,0.3)" }} />
            </div>
            Warm-up on
          </div>
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 14, fontFamily: FONT.ui, fontWeight: 650, fontSize: 40, color: C.ink, opacity: 0.3 + 0.7 * limit }}>
            {[0, 1, 2].map((n) => (
              <div key={n} style={{ width: 18, height: 40, borderRadius: 4, background: n < 2 ? C.green : "#D5D8DE" }} />
            ))}
            Daily limit
          </div>
        </div>
      </div>
    </div>
  );
};

export const ReplyCard: React.FC<{ name: string; initials: string; role?: string; subject: string; text: string; w?: number; tick?: number }> = ({ name, initials, role, subject, text, w = 900, tick = 1 }) => (
  <div style={{ position: "relative", width: w, borderRadius: 30, background: "#FFFFFF", boxShadow: "16px 26px 44px rgba(0,0,0,0.6)", overflow: "hidden" }}>
    <div style={abs(0, 0, 18, 2000, { background: C.green })} />
    <div style={{ padding: "36px 44px 40px 60px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ width: 104, height: 104, borderRadius: "50%", background: "#5B2A86", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 700, fontSize: 44 }}>{initials}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 720, fontSize: 52, color: C.ink, letterSpacing: "-0.02em", lineHeight: 1.1 }}>{name}</div>
          {role ? <div style={{ fontFamily: FONT.ui, fontWeight: 520, fontSize: 40, color: C.grey, lineHeight: 1.2 }}>{role}</div> : null}
        </div>
        <div style={{ width: 92, height: 92, borderRadius: "50%", background: C.green, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${tick})`, boxShadow: "0 6px 14px rgba(15,122,66,0.5)" }}>
          <svg width={52} height={52} viewBox="0 0 52 52">
            <path d="M11 27 L22 38 L42 15" fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <div style={{ marginTop: 22, fontFamily: FONT.ui, fontWeight: 560, fontSize: 40, color: C.grey, letterSpacing: "-0.01em" }}>{subject}</div>
      <div style={{ marginTop: 14, fontFamily: FONT.ui, fontWeight: 760, fontSize: 78, color: C.ink, letterSpacing: "-0.035em", lineHeight: 1.05 }}>{text}</div>
    </div>
  </div>
);

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const ClawCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1222 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(10,6,20,0.94)", border: "3px solid rgba(255,79,180,0.85)", borderRadius: 24, padding: "10px 34px 14px 26px", boxShadow: "10px 16px 30px rgba(0,0,0,0.5), 0 0 20px rgba(255,79,180,0.25)" }}>
        <div style={{ width: 18, height: 18, borderRadius: 9, background: C.pink, boxShadow: `0 0 14px ${C.pink}`, opacity: breathe(f, 60, 0.6, 1) }} />
        <div style={{ fontFamily: FONT.display, fontWeight: 640, fontSize: 60, lineHeight: 1.16, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? "#FFF2FA" : "rgba(255,242,250,0.4)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
