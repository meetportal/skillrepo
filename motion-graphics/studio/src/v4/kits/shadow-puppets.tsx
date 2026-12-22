import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, continueRender, delayRender, random, staticFile } from "remotion";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";

const puppetFont = delayRender("puppet font");
loadFont({ family: "PuppetSerif", url: staticFile("fonts/news-PlayfairDisplay.ttf"), weight: "400 900" }).then(() => continueRender(puppetFont));

export const STAGE_SERIF = "PuppetSerif";
export const SCREEN = { x0: 70, x1: 1010, y0: 250, y1: 1530 };
export const FLOOR = 1390;
export const HOLE = "#FFF1CF";
export const OUTLINE = "#2A1206";
export const WOOD = "#4A2412";
export const GOLD = "#D9A441";
export const VELVET = "#7E1420";

export type Palette = { body: string; trim: string; skin: string };
export const SENDER: Palette = { body: "#C8402A", trim: "#E8A33A", skin: "#D98A4E" };
export const GUARD: Palette = { body: "#2E6B4F", trim: "#D9A23A", skin: "#C27A46" };
export const RUNNERS: Palette[] = [
  { body: "#2F6FB0", trim: "#E8C25A", skin: "#D08A50" },
  { body: "#D9A12C", trim: "#B8402E", skin: "#D08A50" },
  { body: "#4E9A4A", trim: "#E8C25A", skin: "#D08A50" },
];

export const lampAt = (f: number, dims: { at: number; len: number; low?: number }[] = []) => {
  let k = 1;
  for (const d of dims) {
    const down = inOut(lin(f, d.at, d.at + d.len * 0.4));
    const up = inOut(lin(f, d.at + d.len * 0.6, d.at + d.len));
    k = Math.min(k, 1 - (1 - (d.low ?? 0.15)) * (down - up));
  }
  const flicker = 0.94 + 0.04 * Math.sin(f * 0.9) + 0.03 * (random(`fl${Math.floor(f / 2)}`) - 0.5);
  return k * flicker;
};

export const Screen: React.FC<{ lamp: number; burst?: number; children?: React.ReactNode }> = ({ lamp, burst = 0, children }) => (
  <div style={{ position: "absolute", left: SCREEN.x0, top: SCREEN.y0, width: SCREEN.x1 - SCREEN.x0, height: SCREEN.y1 - SCREEN.y0, overflow: "hidden", background: "#6A2A0E" }}>
    <div style={{ position: "absolute", inset: 0, opacity: lamp, background: "radial-gradient(ellipse 75% 60% at 50% 52%, #FFF0C8 0%, #FFD48A 35%, #F0A04A 70%, #B85A22 100%)" }} />
    {burst > 0 ? <div style={{ position: "absolute", inset: 0, opacity: burst, background: "radial-gradient(ellipse 40% 45% at 84% 70%, #FFFBEA 0%, rgba(255,240,200,0.6) 40%, transparent 75%)" }} /> : null}
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, mixBlendMode: "multiply" }}>
      <filter id="sp-paper">
        <feTurbulence type="fractalNoise" baseFrequency="0.02 0.6" numOctaves={3} seed={5} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.6  0 0 0 0 0.42  0 0 0 0 0.25  0 0 0 0.28 0" />
      </filter>
      <filter id="sp-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={9} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.35  0 0 0 0 0.2  0 0 0 0.2 0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#sp-paper)" />
      <rect width="100%" height="100%" filter="url(#sp-grain)" />
    </svg>
    <div style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.35 + 0.65 * lamp }}>{children}</div>
    <div style={{ position: "absolute", inset: 0, background: `rgba(30,10,2,${0.82 * (1 - lamp)})` }} />
    <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 120px rgba(80,25,5,0.55)" }} />
  </div>
);

export const Layer: React.FC<{ children: React.ReactNode; blur?: number }> = ({ children, blur = 0.8 }) => (
  <svg width={SCREEN.x1 - SCREEN.x0} height={SCREEN.y1 - SCREEN.y0} viewBox={`${SCREEN.x0} ${SCREEN.y0} ${SCREEN.x1 - SCREEN.x0} ${SCREEN.y1 - SCREEN.y0}`} style={{ position: "absolute", inset: 0, overflow: "visible", filter: `blur(${blur}px)` }}>
    {children}
  </svg>
);

export const Rod: React.FC<{ x1: number; y1: number; x2: number; y2: number }> = ({ x1, y1, x2, y2 }) => (
  <g style={{ filter: "blur(1.6px)" }}>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" opacity={0.75} />
  </g>
);

const Dots: React.FC<{ pts: [number, number][]; r?: number }> = ({ pts, r = 4 }) => (
  <>
    {pts.map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill={HOLE} />
    ))}
  </>
);

const Pin: React.FC<{ x: number; y: number }> = ({ x, y }) => <circle cx={x} cy={y} r={6} fill={OUTLINE} />;

export type Pose = { arm?: number; elbow?: number; back?: number; backElbow?: number; lean?: number; step?: number; nod?: number };

const SHOULDER: [number, number] = [6, -318];
const UPPER = 92;
const FORE = 88;

export const handOf = (pose: Pose, back = false): [number, number] => {
  const a = ((back ? pose.back ?? -10 : pose.arm ?? 10) * Math.PI) / 180;
  const b = a + ((back ? pose.backElbow ?? 10 : pose.elbow ?? 10) * Math.PI) / 180;
  return [SHOULDER[0] + UPPER * Math.sin(a) + FORE * Math.sin(b), SHOULDER[1] + UPPER * Math.cos(a) + FORE * Math.cos(b)];
};

const Arm: React.FC<{ angle: number; elbow: number; pal: Palette; hold?: React.ReactNode }> = ({ angle, elbow, pal, hold }) => (
  <g transform={`translate(${SHOULDER[0]} ${SHOULDER[1]}) rotate(${-angle})`}>
    <path d={`M -14 -4 L 14 -4 L 11 ${UPPER} L -11 ${UPPER} Z`} fill={pal.body} stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
    <Dots pts={[[0, 30], [0, 56]]} r={3.5} />
    <g transform={`translate(0 ${UPPER}) rotate(${-elbow})`}>
      <path d={`M -11 -2 L 11 -2 L 8 ${FORE - 10} L -8 ${FORE - 10} Z`} fill={pal.trim} stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={0} cy={FORE} r={14} fill={pal.skin} stroke={OUTLINE} strokeWidth={4} />
      {hold ? <g transform={`translate(0 ${FORE}) rotate(${angle + elbow})`}>{hold}</g> : null}
      <Pin x={0} y={0} />
    </g>
    <Pin x={0} y={0} />
  </g>
);

const Leg: React.FC<{ swing: number; pal: Palette }> = ({ swing, pal }) => (
  <g transform={`translate(0 -170) rotate(${-swing})`}>
    <path d="M -20 0 L 20 0 L 15 162 L -15 162 Z" fill={pal.body} stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -15 156 L 40 158 Q 44 170 30 172 L -15 172 Z" fill={pal.skin} stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
    <Dots pts={[[0, 40], [0, 80], [0, 120]]} r={4} />
    <Pin x={0} y={0} />
  </g>
);

export const Figure: React.FC<{ x: number; y?: number; s?: number; flip?: boolean; pal: Palette; pose?: Pose; hat?: "turban" | "helmet" | "cap"; moustache?: boolean; hold?: React.ReactNode; backHold?: React.ReactNode; rods?: boolean; opacity?: number }> = ({ x, y = FLOOR, s = 1, flip = false, pal, pose = {}, hat = "turban", moustache = false, hold, backHold, rods = true, opacity = 1 }) => {
  const lean = pose.lean ?? 0;
  const step = pose.step ?? 0;
  const dir = flip ? -1 : 1;
  const toWorld = ([lx, ly]: [number, number]): [number, number] => {
    const r = (-lean * Math.PI) / 180;
    const hx = lx;
    const hy = ly + 170;
    const rx = hx * Math.cos(r) - hy * Math.sin(r);
    const ry = hx * Math.sin(r) + hy * Math.cos(r) - 170;
    return [x + dir * rx * s, y + ry * s];
  };
  const hand = toWorld(handOf(pose));
  const body = toWorld([0, -250]);
  return (
    <g opacity={opacity}>
      {rods ? (
        <>
          <Rod x1={body[0]} y1={body[1]} x2={body[0] - dir * 30} y2={SCREEN.y1 + 40} />
          <Rod x1={hand[0]} y1={hand[1]} x2={hand[0] + dir * 70} y2={SCREEN.y1 + 40} />
        </>
      ) : null}
      <g transform={`translate(${x} ${y}) scale(${dir * s} ${s})`}>
        <Arm angle={pose.back ?? -10} elbow={pose.backElbow ?? 10} pal={{ ...pal, body: pal.trim, trim: pal.body }} hold={backHold} />
        <Leg swing={-step} pal={pal} />
        <Leg swing={step} pal={pal} />
        <g transform={`translate(0 -170) rotate(${-lean}) translate(0 170)`}>
          <path d="M -74 -120 L 74 -120 L 50 -210 L -50 -210 Z" fill={pal.trim} stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -50 -150 Q -62 -262 -40 -334 L 44 -334 Q 62 -262 50 -150 Z" fill={pal.body} stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -40 -330 L 0 -260 L 44 -330" fill="none" stroke={pal.trim} strokeWidth={8} />
          <Dots pts={[[-24, -230], [0, -220], [24, -230], [-20, -190], [20, -190], [-46, -136], [-20, -136], [6, -136], [32, -136], [56, -136]]} r={5} />
          <path d="M -50 -176 L 50 -176" stroke={OUTLINE} strokeWidth={4} />
          <g transform={`translate(4 -336) rotate(${-(pose.nod ?? 0)}) translate(-4 336)`}>
            <path d="M -30 -350 Q -40 -410 0 -418 Q 34 -414 38 -384 L 54 -372 L 38 -364 Q 38 -346 14 -340 L -6 -334 Z" fill={pal.skin} stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
            <path d="M 12 -392 Q 22 -398 30 -390 Q 22 -384 12 -392 Z" fill={HOLE} />
            {moustache ? <path d="M 22 -358 Q 40 -366 58 -350 Q 40 -356 30 -350 Z" fill={OUTLINE} /> : <path d="M 26 -352 Q 34 -348 40 -354" fill="none" stroke={OUTLINE} strokeWidth={3} />}
            {hat === "turban" ? (
              <>
                <path d="M -42 -388 Q -40 -446 8 -448 Q 50 -440 42 -396 Q 0 -406 -42 -388 Z" fill={pal.trim} stroke={OUTLINE} strokeWidth={4} />
                <path d="M -2 -446 Q -20 -486 -44 -480 Q -22 -470 -12 -444" fill={pal.body} stroke={OUTLINE} strokeWidth={3} />
                <Dots pts={[[-20, -420], [0, -426], [20, -420]]} r={4} />
              </>
            ) : hat === "helmet" ? (
              <>
                <path d="M -40 -390 Q -36 -456 2 -462 Q 42 -456 42 -394 Z" fill={pal.trim} stroke={OUTLINE} strokeWidth={4} />
                <path d="M 2 -462 L 2 -500 M -8 -496 L 12 -496" stroke={OUTLINE} strokeWidth={5} />
                <Dots pts={[[-18, -420], [4, -430], [24, -420]]} r={4} />
              </>
            ) : (
              <path d="M -38 -392 Q -30 -436 6 -436 Q 40 -430 40 -396 Z" fill={pal.trim} stroke={OUTLINE} strokeWidth={4} />
            )}
          </g>
          <Arm angle={pose.arm ?? 10} elbow={pose.elbow ?? 10} pal={pal} hold={hold} />
          <Pin x={0} y={-170} />
        </g>
      </g>
    </g>
  );
};

export const Sack: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M -10 -10 Q -90 -40 -84 -140 Q -60 -200 0 -196 Q 60 -190 70 -130 Q 72 -50 -10 -10 Z" fill="#B07A3A" stroke={OUTLINE} strokeWidth={4} transform="translate(-20 30)" />
    <circle cx={-20} cy={-70} r={34} fill="none" stroke={OUTLINE} strokeWidth={4} />
    <ellipse cx={-20} cy={-70} rx={14} ry={34} fill="none" stroke={OUTLINE} strokeWidth={3} />
    <line x1={-54} y1={-70} x2={14} y2={-70} stroke={OUTLINE} strokeWidth={3} />
    <circle cx={-60} cy={-12} r={5} fill={HOLE} />
    <circle cx={14} cy={-120} r={5} fill={HOLE} />
  </g>
);

export const Chitthi: React.FC<{ x: number; y: number; r?: number; s?: number; tint?: string }> = ({ x, y, r = 0, s = 1, tint = "#F3E2B8" }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-30} y={-20} width={60} height={40} rx={3} fill={tint} stroke={OUTLINE} strokeWidth={3.5} />
    <path d="M -28 -18 L 0 4 L 28 -18" fill="none" stroke={OUTLINE} strokeWidth={3.5} />
    <circle cx={0} cy={6} r={5} fill={HOLE} />
  </g>
);

export const Pennant: React.FC<{ color: string; mark: "circle" | "diamond" | "star" }> = ({ color, mark }) => (
  <g>
    <line x1={0} y1={0} x2={0} y2={-120} stroke={OUTLINE} strokeWidth={5} />
    <path d="M 0 -120 L 74 -100 L 0 -78 Z" fill={color} stroke={OUTLINE} strokeWidth={3.5} />
    {mark === "circle" ? <circle cx={24} cy={-100} r={8} fill={HOLE} /> : mark === "diamond" ? <path d="M 24 -110 L 32 -100 L 24 -90 L 16 -100 Z" fill={HOLE} /> : <path d="M 24 -110 L 27 -102 L 35 -102 L 29 -97 L 31 -89 L 24 -94 L 17 -89 L 19 -97 L 13 -102 L 21 -102 Z" fill={HOLE} />}
  </g>
);

export const Spear: React.FC = () => (
  <g>
    <line x1={0} y1={160} x2={0} y2={-260} stroke={OUTLINE} strokeWidth={7} />
    <path d="M 0 -310 L 16 -262 L 0 -250 L -16 -262 Z" fill="#C9C2A8" stroke={OUTLINE} strokeWidth={4} />
    <circle cx={0} cy={-240} r={9} fill="#B8402E" stroke={OUTLINE} strokeWidth={3} />
  </g>
);

export const Palace: React.FC<{ cx: number; shut: number; spam?: number; light?: number; banner?: number; bannerText?: string }> = ({ cx, shut, spam = 0, light = 0, banner = 0, bannerText = "INBOX" }) => {
  const doorW = 90;
  const archTop = FLOOR - 330;
  const k = clamp(shut);
  const door = (side: -1 | 1) => {
    const hinge = cx + side * doorW;
    const d = `M ${hinge} ${FLOOR} L ${hinge} ${archTop + 50} Q ${cx + side * doorW * 0.5} ${archTop + 12} ${cx} ${archTop + 15} L ${cx} ${FLOOR} Z`;
    return (
      <g transform={`translate(${hinge} 0) scale(${0.1 + 0.9 * k} 1) translate(${-hinge} 0)`}>
        <path d={d} fill="#8A4A22" stroke={OUTLINE} strokeWidth={4} strokeLinejoin="round" />
        <path d={`M ${hinge} ${FLOOR - 90} L ${cx} ${FLOOR - 90} M ${hinge} ${FLOOR - 200} L ${cx} ${FLOOR - 200}`} stroke={OUTLINE} strokeWidth={4} />
        <Dots pts={[[cx + side * doorW * 0.5, FLOOR - 145], [cx + side * doorW * 0.5, FLOOR - 40], [cx + side * doorW * 0.5, FLOOR - 250]]} r={7} />
      </g>
    );
  };
  return (
    <g>
      {light > 0 ? <path d={`M ${cx - doorW} ${FLOOR} L ${cx - doorW} ${archTop + 50} Q ${cx} ${archTop - 20} ${cx + doorW} ${archTop + 50} L ${cx + doorW} ${FLOOR} Z`} fill="#FFFBEE" opacity={light} /> : null}
      <path d={`M ${cx - 200} ${FLOOR} L ${cx - 200} ${archTop - 60} L ${cx + 200} ${archTop - 60} L ${cx + 200} ${FLOOR} L ${cx + doorW} ${FLOOR} L ${cx + doorW} ${archTop + 50} Q ${cx} ${archTop - 20} ${cx - doorW} ${archTop + 50} L ${cx - doorW} ${FLOOR} Z`} fill="#6E3A1C" stroke={OUTLINE} strokeWidth={5} strokeLinejoin="round" />
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <rect x={cx + sd * 200 - 40} y={archTop - 220} width={80} height={FLOOR - archTop + 220} fill="#7E4422" stroke={OUTLINE} strokeWidth={5} />
          <path d={`M ${cx + sd * 200 - 52} ${archTop - 220} Q ${cx + sd * 200 - 56} ${archTop - 300} ${cx + sd * 200} ${archTop - 330} Q ${cx + sd * 200 + 56} ${archTop - 300} ${cx + sd * 200 + 52} ${archTop - 220} Z`} fill={GOLD} stroke={OUTLINE} strokeWidth={5} />
          <line x1={cx + sd * 200} y1={archTop - 330} x2={cx + sd * 200} y2={archTop - 370} stroke={OUTLINE} strokeWidth={5} />
          <Dots pts={[[cx + sd * 200, archTop - 160], [cx + sd * 200, archTop - 100], [cx + sd * 200, archTop - 40], [cx + sd * 200, archTop + 20]]} r={7} />
        </g>
      ))}
      <path d={`M ${cx - 160} ${archTop - 60} Q ${cx} ${archTop - 200} ${cx + 160} ${archTop - 60} Z`} fill={GOLD} stroke={OUTLINE} strokeWidth={5} />
      <Dots pts={[[cx - 60, archTop - 90], [cx, archTop - 120], [cx + 60, archTop - 90]]} r={8} />
      {door(-1)}
      {door(1)}
      {spam > 0 ? (
        <g transform={`translate(${cx + 60} ${FLOOR - 210}) rotate(-8) scale(${1.6 - 0.6 * expoOut(clamp(spam))})`} opacity={clamp(spam * 2)}>
          <rect x={-130} y={-50} width={260} height={100} rx={14} fill="#E8402E" stroke={OUTLINE} strokeWidth={5} />
          <text x={0} y={26} textAnchor="middle" fontFamily={STAGE_SERIF} fontWeight={900} fontSize={76} fill={HOLE} letterSpacing={4}>SPAM</text>
        </g>
      ) : null}
      {banner > 0 ? (
        <g transform={`translate(${cx} ${archTop - 340}) scale(${backOut(clamp(banner))})`}>
          <path d="M -170 -50 L 170 -50 L 146 0 L 170 50 L -170 50 L -146 0 Z" fill="#3E9A56" stroke={OUTLINE} strokeWidth={5} />
          <text x={0} y={26} textAnchor="middle" fontFamily={STAGE_SERIF} fontWeight={900} fontSize={72} fill={HOLE} letterSpacing={6}>{bannerText}</text>
        </g>
      ) : null}
    </g>
  );
};

export const Ground: React.FC = () => (
  <g>
    <path d={`M ${SCREEN.x0 - 20} ${FLOOR} L ${SCREEN.x1 + 20} ${FLOOR} L ${SCREEN.x1 + 20} ${SCREEN.y1 + 20} L ${SCREEN.x0 - 20} ${SCREEN.y1 + 20} Z`} fill="#5A2A12" />
    {Array.from({ length: 16 }, (_, i) => {
      const x = SCREEN.x0 + 30 + i * 60;
      return <path key={i} d={`M ${x} ${FLOOR} Q ${x + 8} ${FLOOR - 30} ${x + 4} ${FLOOR - 44} Q ${x + 16} ${FLOOR - 26} ${x + 20} ${FLOOR}`} fill="#5A2A12" />;
    })}
    <Dots pts={Array.from({ length: 15 }, (_, i) => [SCREEN.x0 + 60 + i * 62, FLOOR + 50] as [number, number])} r={7} />
    <Dots pts={Array.from({ length: 14 }, (_, i) => [SCREEN.x0 + 90 + i * 62, FLOOR + 90] as [number, number])} r={5} />
  </g>
);

export const TitleBoard: React.FC<{ f: number; text: string; at: number; y?: number; size?: number }> = ({ f, text, at, y = 300, size = 78 }) => {
  if (!text) return null;
  const drop = expoOut(lin(f, at, at + 14));
  const sway = Math.sin((f - at) * 0.12) * 2.2 * (1 - clamp((f - at) / 60)) + Math.sin(f * 0.05) * 0.6;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y - SCREEN.y0 - (1 - drop) * 260, display: "flex", justifyContent: "center", transform: `rotate(${sway}deg)`, transformOrigin: "50% -200px" }}>
      <div style={{ position: "relative" }}>
        <div style={{ position: "absolute", left: "18%", top: -300, width: 4, height: 300, background: OUTLINE, opacity: 0.7, filter: "blur(1px)" }} />
        <div style={{ position: "absolute", right: "18%", top: -300, width: 4, height: 300, background: OUTLINE, opacity: 0.7, filter: "blur(1px)" }} />
        <div style={{ background: "#2E1408", borderRadius: 18, padding: "18px 44px 22px", border: `6px solid ${OUTLINE}`, boxShadow: `inset 0 0 0 4px #5A2A12`, fontFamily: STAGE_SERIF, fontWeight: 900, fontSize: size, color: HOLE, letterSpacing: "0.05em", whiteSpace: "nowrap", filter: "blur(0.6px)" }}>
          {text}
        </div>
      </div>
    </div>
  );
};

export const Theatre: React.FC<{ f: number; curtain: number; children: React.ReactNode }> = ({ f, curtain, children }) => {
  const open = clamp(curtain);
  const sideW = 70 + (1 - open) * 470;
  return (
    <AbsoluteFill style={{ background: "#1A0A04" }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${WOOD}, #2E1408)` }} />
      {children}
      {[-1, 1].map((sd) => (
        <div key={sd} style={{ position: "absolute", top: 120, bottom: 360, [sd === -1 ? "left" : "right"]: 0, width: sideW, background: `repeating-linear-gradient(90deg, ${VELVET} 0 34px, #5E0E16 34px 60px, ${VELVET} 60px 90px)`, boxShadow: "0 0 40px rgba(0,0,0,0.6)", borderRadius: sd === -1 ? "0 0 60px 0" : "0 0 0 60px" }} />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 210, background: `linear-gradient(180deg, #3A1A0A, ${WOOD})`, borderBottom: `10px solid ${GOLD}` }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: -70, height: 90, backgroundImage: `radial-gradient(circle at 50% 0%, ${VELVET} 0 54px, transparent 55px)`, backgroundSize: "120px 90px" }} />
        <svg width={1080} height={210} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 9 }, (_, i) => (
            <circle key={i} cx={60 + i * 120} cy={90} r={14} fill={GOLD} opacity={0.75} />
          ))}
          <path d="M 340 150 Q 540 40 740 150" fill="none" stroke={GOLD} strokeWidth={8} opacity={0.8} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: SCREEN.y1, bottom: 0, background: `linear-gradient(180deg, #5E2E14, ${WOOD} 30%, #2E1408)`, borderTop: `12px solid ${GOLD}` }}>
        <svg width={1080} height={400} style={{ position: "absolute", left: 0, top: 10 }}>
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d={`M ${60 + i * 160} 60 l 40 -30 l 40 30 l -40 30 Z`} fill="none" stroke={GOLD} strokeWidth={5} opacity={0.6} />
          ))}
        </svg>
        {[180, 540, 900].map((x, i) => {
          const fl = 1 + 0.12 * Math.sin(f * 0.7 + i * 2) + 0.06 * Math.sin(f * 1.9 + i);
          return (
            <div key={x} style={{ position: "absolute", left: x - 50, top: 120, width: 100, height: 120 }}>
              <div style={{ position: "absolute", left: 50 - 70, top: -60, width: 140, height: 140, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,90,0.45), transparent 70%)", transform: `scale(${fl})` }} />
              <div style={{ position: "absolute", left: 40, top: 8, width: 20, height: 40 * fl, transformOrigin: "50% 100%", marginTop: 40 - 40 * fl, borderRadius: "50% 50% 50% 50% / 70% 70% 30% 30%", background: "radial-gradient(circle at 50% 75%, #FFF6D0, #FFB43A 60%, #E8621A)" }} />
              <div style={{ position: "absolute", left: 10, top: 48, width: 80, height: 30, borderRadius: "0 0 40px 40px", background: "linear-gradient(180deg, #B8642A, #6A3414)" }} />
            </div>
          );
        })}
      </div>
      <svg width={1080} height={260} style={{ position: "absolute", left: 0, bottom: 0 }}>
        {Array.from({ length: 9 }, (_, i) => {
          const x = 40 + i * 126 + (i % 2) * 20;
          const h = 150 + (i % 3) * 22;
          return <path key={i} d={`M ${x - 64} 260 Q ${x - 60} ${260 - h + 70} ${x} ${260 - h + 60} Q ${x - 38} ${260 - h + 30} ${x} ${260 - h} Q ${x + 38} ${260 - h + 30} ${x} ${260 - h + 60} Q ${x + 60} ${260 - h + 70} ${x + 64} 260 Z`} fill="#0E0603" />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const stageCam = (f: number, keys: { at: number; s: number; x: number; y: number; dur?: number }[]) => {
  let prev = keys[0] ?? { at: 0, s: 1, x: 540, y: 960 };
  let cur = prev;
  for (const k of keys) {
    if (f >= k.at) {
      prev = cur;
      cur = k;
    }
  }
  const p = inOut(lin(f, cur.at, cur.at + (cur.dur ?? 30)));
  const mix = (a: number, b: number) => a + (b - a) * p;
  return `translate(540px, 960px) scale(${mix(prev.s, cur.s)}) translate(${-mix(prev.x, cur.x)}px, ${-mix(prev.y, cur.y)}px)`;
};

export const jolt = (f: number, at: number, amount = 12, len = 10) => {
  if (f < at || f >= at + len) return 0;
  return (1 - (f - at) / len) * amount * (f % 2 ? 1 : -1);
};
