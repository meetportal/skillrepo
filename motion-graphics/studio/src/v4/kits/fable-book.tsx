import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, continueRender, delayRender, random, staticFile } from "remotion";
import { SERIF } from "../../lib/brand";
import { backOut, clamp, expoOut, inOut, lin } from "../craft";

const fableFont = delayRender("fable font");
loadFont({ family: "FableSerif", url: staticFile("fonts/news-PlayfairDisplay.ttf"), weight: "400 900" }).then(() => continueRender(fableFont));

export const BOOK_SERIF = "FableSerif";

export const INK = "#3B2A1E";
export const RED = "#B3322B";
export const PAPER = "#F4EAD3";
export const PAPER_DARK = "#E4D3AF";
export const COVER = "#6E2422";
export const WC = {
  sky: "#9DC4DB",
  skyWarm: "#F2C38A",
  hill: "#9FBE74",
  hillFar: "#B9CF95",
  ground: "#C9A86E",
  hare: "#B67E48",
  hareLight: "#E7CDA4",
  sack: "#A98A5A",
  wood: "#7C5636",
  stone: "#B4A893",
  tortoise: "#6F9A4B",
  shell: "#8B6A3A",
  shellLight: "#C29B5A",
  castle: "#CFC2AA",
  roof: "#B5483A",
  letter: "#FBF6EA",
  sun: "#F2B84B",
  box: ["#C24A3A", "#3F78A8", "#D9A23A"],
};

export const BOOK = { x: 30, y: 196, w: 1020, h: 1508 };
export const PAGE = { x: 56, w: 968, h: 720, top: 226, bottom: 954 };
export const SPINE = 950;

export const Table: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #5B3B24 0%, #4A2E1B 60%, #3A2314 100%)" }}>
    <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(92deg, rgba(0,0,0,0.08) 0 3px, transparent 3px 46px, rgba(255,220,170,0.05) 46px 48px, transparent 48px 120px)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,214,150,0.22), transparent 65%)" }} />
  </AbsoluteFill>
);

export const PaperGrain: React.FC<{ id: string; seed?: number }> = ({ id, seed = 3 }) => (
  <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", pointerEvents: "none" }}>
    <filter id={`grain-${id}`}>
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.36  0 0 0 0 0.24  0 0 0 0.22 0" />
    </filter>
    <filter id={`fibre-${id}`}>
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.08" numOctaves={3} seed={seed + 4} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.4  0 0 0 0 0.25  0 0 0 0.16 0" />
    </filter>
    <rect width="100%" height="100%" filter={`url(#grain-${id})`} />
    <rect width="100%" height="100%" filter={`url(#fibre-${id})`} />
  </svg>
);

export const Page: React.FC<{ side: "top" | "bottom"; children?: React.ReactNode; id: string; style?: React.CSSProperties }> = ({ side, children, id, style }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: PAGE.w, height: PAGE.h, background: PAPER, overflow: "hidden", borderRadius: side === "top" ? "8px 8px 2px 2px" : "2px 2px 8px 8px", ...style }}>
    {children}
    <PaperGrain id={id} seed={side === "top" ? 3 : 9} />
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: side === "top" ? "linear-gradient(0deg, rgba(90,60,30,0.32) 0%, rgba(90,60,30,0.08) 7%, transparent 16%)" : "linear-gradient(180deg, rgba(90,60,30,0.32) 0%, rgba(90,60,30,0.08) 7%, transparent 16%)" }} />
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", boxShadow: "inset 0 0 60px rgba(120,90,50,0.25)" }} />
  </div>
);

export const Book: React.FC<{ top: React.ReactNode; bottom: React.ReactNode; leaf?: React.ReactNode }> = ({ top, bottom, leaf }) => (
  <>
    <div style={{ position: "absolute", left: BOOK.x, top: BOOK.y, width: BOOK.w, height: BOOK.h, borderRadius: 26, background: `linear-gradient(160deg, #8A3330, ${COVER} 50%, #4E1817)`, boxShadow: "0 50px 90px rgba(0,0,0,0.55), inset 0 2px 0 rgba(255,255,255,0.15)" }} />
    {[10, 6, 2].map((d, i) => (
      <div key={d} style={{ position: "absolute", left: PAGE.x - d, top: PAGE.top - d, width: PAGE.w + d * 2, height: PAGE.h * 2 + 8 + d * 2, borderRadius: 10, background: i % 2 ? "#E8DCC0" : "#D9C9A6", boxShadow: "0 2px 4px rgba(0,0,0,0.2)" }} />
    ))}
    <div style={{ position: "absolute", left: PAGE.x, top: PAGE.top }}>{top}</div>
    <div style={{ position: "absolute", left: PAGE.x, top: PAGE.bottom }}>{bottom}</div>
    <div style={{ position: "absolute", left: PAGE.x - 14, width: PAGE.w + 28, top: SPINE - 6, height: 12, borderRadius: 6, background: "linear-gradient(180deg, rgba(60,30,15,0.0), rgba(60,30,15,0.45), rgba(60,30,15,0.0))" }} />
    {leaf}
  </>
);

export const turnAngle = (f: number, at: number, len = 30) => 180 * inOut(lin(f, at, at + len));

export const Leaf: React.FC<{ angle: number; front: React.ReactNode; back: React.ReactNode }> = ({ angle, front, back }) => {
  if (angle <= 0 || angle >= 180) return null;
  const rad = (angle * Math.PI) / 180;
  const shadeFront = 0.45 * Math.sin(rad) * (angle < 90 ? 1 : 0);
  const shadeBack = 0.45 * Math.sin(rad) * (angle >= 90 ? 1 : 0);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, perspective: 1250, perspectiveOrigin: "540px 720px", pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: PAGE.x, top: SPINE + 4, width: PAGE.w, height: PAGE.h, transformOrigin: "50% 0%", transform: `rotateX(${angle}deg)`, transformStyle: "preserve-3d" }}>
        <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden" }}>
          {front}
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(60,35,15,${shadeFront * 0.5}), rgba(60,35,15,${shadeFront}) 70%, rgba(255,245,225,${shadeFront * 0.4}))`, borderRadius: 8 }} />
        </div>
        <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", transform: "rotateX(180deg)" }}>
          {back}
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(0deg, rgba(60,35,15,${shadeBack * 0.4}), rgba(60,35,15,${shadeBack}) 75%, rgba(255,245,225,${shadeBack * 0.3}))`, borderRadius: 8 }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: PAGE.x, width: PAGE.w, top: SPINE, height: PAGE.h, background: `linear-gradient(180deg, rgba(40,20,10,${0.45 * Math.sin(rad) * (angle < 90 ? 1 : 0.3)}), transparent ${30 + 50 * Math.cos(rad / 2)}%)` }} />
      <div style={{ position: "absolute", left: PAGE.x, width: PAGE.w, top: PAGE.top, height: SPINE - PAGE.top, background: `linear-gradient(0deg, rgba(40,20,10,${0.5 * Math.sin(rad) * (angle >= 90 ? 1 : 0.3)}), transparent ${30 + 50 * Math.sin(rad / 2)}%)` }} />
    </div>
  );
};

export const WatercolourDefs: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <filter id={`wc-${id}`} x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={3} seed={7} result="warp" />
      <feDisplacementMap in="SourceGraphic" in2="warp" scale={14} xChannelSelector="R" yChannelSelector="G" result="wob" />
      <feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves={2} seed={11} result="grain" />
      <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 1.45" result="grainA" />
      <feComposite in="wob" in2="grainA" operator="in" result="pig" />
      <feMorphology in="wob" operator="erode" radius={3} result="inner" />
      <feComposite in="wob" in2="inner" operator="out" result="edge" />
      <feMerge>
        <feMergeNode in="pig" />
        <feMergeNode in="edge" />
      </feMerge>
    </filter>
    <filter id={`ink-${id}`}>
      <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves={2} seed={4} result="w" />
      <feDisplacementMap in="SourceGraphic" in2="w" scale={4} xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </defs>
);

export const Wash: React.FC<{ id: string; children: React.ReactNode; opacity?: number }> = ({ id, children, opacity = 0.62 }) => (
  <g filter={`url(#wc-${id})`} opacity={opacity}>
    {children}
  </g>
);

export const Ink: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
  <g filter={`url(#ink-${id})`} fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.85}>
    {children}
  </g>
);

export const Hare: React.FC<{ id: string; x: number; y: number; f: number; running?: boolean; shock?: boolean; sack?: boolean; s?: number }> = ({ id, x, y, f, running = false, shock = false, sack = true, s = 1 }) => {
  const stride = running ? Math.floor(f / 4) % 2 : 0;
  const bob = running ? -Math.abs(Math.sin(f * 0.4)) * 14 : 0;
  const legA = stride ? "M -30 30 L -64 62 M 30 30 L 60 66" : "M -26 32 L -40 70 M 26 32 L 30 70";
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
      <Wash id={id} opacity={0.7}>
        <ellipse cx={0} cy={0} rx={72} ry={48} fill={WC.hare} />
        <ellipse cx={66} cy={-46} rx={40} ry={34} fill={WC.hare} />
        <ellipse cx={58} cy={-118} rx={13} ry={50} transform="rotate(-12 58 -118)" fill={WC.hare} />
        <ellipse cx={84} cy={-112} rx={12} ry={46} transform={`rotate(${shock ? 8 : 14} 84 -112)`} fill={WC.hare} />
        <ellipse cx={-6} cy={10} rx={46} ry={26} fill={WC.hareLight} />
        <circle cx={-74} cy={-10} r={18} fill={WC.hareLight} />
        {sack ? <path d="M -70 -40 Q -120 -120 -40 -150 Q 30 -150 10 -60 Z" fill={WC.sack} /> : null}
      </Wash>
      <Ink id={id}>
        <path d={legA} strokeWidth={9} stroke={WC.hare} opacity={0.9} />
        <path d={legA} />
        <ellipse cx={0} cy={0} rx={72} ry={48} />
        <ellipse cx={66} cy={-46} rx={40} ry={34} />
        <circle cx={80} cy={shock ? -54 : -52} r={shock ? 7 : 5} fill={INK} />
        {shock ? <ellipse cx={98} cy={-30} rx={6} ry={8} fill={INK} /> : <path d="M 92 -34 Q 98 -28 104 -34" />}
        {sack ? <path d="M -70 -40 Q -120 -120 -40 -150 Q 30 -150 10 -60" /> : null}
        {sack ? <path d="M -56 -146 L -36 -160 M -30 -150 L -18 -166" /> : null}
      </Ink>
    </g>
  );
};

export const Tortoise: React.FC<{ id: string; x: number; y: number; f: number; walking?: boolean; s?: number; smile?: boolean }> = ({ id, x, y, f, walking = false, s = 1, smile = true }) => {
  const step = walking ? Math.floor(f / 6) % 2 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Wash id={id} opacity={0.72}>
        <ellipse cx={80} cy={-24} rx={30} ry={24} fill={WC.tortoise} />
        <rect x={-62 + step * 6} y={-6} width={26} height={34} rx={10} fill={WC.tortoise} />
        <rect x={34 - step * 6} y={-6} width={26} height={34} rx={10} fill={WC.tortoise} />
        <path d="M -84 0 Q -80 -96 0 -100 Q 80 -96 84 0 Z" fill={WC.shell} />
        <path d="M -60 -10 Q -56 -70 0 -74 Q 56 -70 60 -10 Z" fill={WC.shellLight} />
      </Wash>
      <Ink id={id}>
        <path d="M -84 0 Q -80 -96 0 -100 Q 80 -96 84 0 Z" />
        <path d="M -40 -6 L -30 -52 L 30 -52 L 40 -6 M -30 -52 L 0 -86 L 30 -52 M -66 -30 L -40 -6 M 66 -30 L 40 -6" />
        <ellipse cx={80} cy={-24} rx={30} ry={24} />
        <circle cx={90} cy={-30} r={5} fill={INK} />
        {smile ? <path d="M 92 -14 Q 100 -8 106 -16" /> : null}
        <path d="M -90 0 L 90 0" />
      </Ink>
    </g>
  );
};

export const Letter: React.FC<{ x: number; y: number; r?: number; s?: number; seal?: string }> = ({ x, y, r = 0, s = 1, seal = RED }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-26} y={-17} width={52} height={34} rx={3} fill={WC.letter} stroke={INK} strokeWidth={2.5} opacity={0.95} />
    <path d="M -25 -16 L 0 4 L 25 -16" fill="none" stroke={INK} strokeWidth={2.5} />
    <circle cx={0} cy={3} r={6} fill={seal} />
  </g>
);

export const Gate: React.FC<{ id: string; x: number; y: number; shut: number; spam?: number }> = ({ id, x, y, shut, spam = 0 }) => {
  const open = 1 - clamp(shut);
  const leaf = (dir: 1 | -1) => {
    const sx = 1 - open * 0.78;
    return (
      <g transform={`translate(${dir === -1 ? -110 : 110} 0) scale(${sx} 1) translate(${dir === -1 ? 0 : -110} 0)`}>
        <Wash id={id} opacity={0.78}>
          <rect x={0} y={-230} width={110} height={230} fill={WC.wood} />
        </Wash>
        <Ink id={id}>
          <rect x={0} y={-230} width={110} height={230} />
          <path d="M 0 -170 L 110 -170 M 0 -60 L 110 -60 M 0 -170 L 110 -60 M 36 -230 L 36 0 M 74 -230 L 74 0" />
        </Ink>
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y})`}>
      <Wash id={id} opacity={0.65}>
        <rect x={-150} y={-280} width={40} height={280} fill={WC.stone} />
        <rect x={110} y={-280} width={40} height={280} fill={WC.stone} />
        <path d="M -160 -280 Q 0 -360 160 -280" fill="none" stroke={WC.wood} strokeWidth={22} />
      </Wash>
      <Ink id={id}>
        <rect x={-150} y={-280} width={40} height={280} />
        <rect x={110} y={-280} width={40} height={280} />
      </Ink>
      {leaf(-1)}
      {leaf(1)}
      {spam > 0 ? (
        <g transform={`translate(0 -120) rotate(-10) scale(${1.6 - 0.6 * expoOut(spam)})`} opacity={clamp(spam * 2)}>
          <rect x={-118} y={-46} width={236} height={92} rx={12} fill="none" stroke={RED} strokeWidth={9} />
          <text x={0} y={22} textAnchor="middle" fontFamily={BOOK_SERIF} fontWeight={900} fontSize={66} fill={RED} letterSpacing={4}>SPAM</text>
        </g>
      ) : null}
    </g>
  );
};

export const Letterbox: React.FC<{ id: string; x: number; y: number; color: string; grow: number; flag?: number }> = ({ id, x, y, color, grow, flag = 0 }) => {
  if (grow <= 0) return null;
  const s = backOut(clamp(grow));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Wash id={id} opacity={0.75}>
        <rect x={-7} y={-110} width={14} height={110} fill={WC.wood} />
        <path d="M -44 -110 L -44 -150 Q 0 -190 44 -150 L 44 -110 Z" fill={color} />
      </Wash>
      <Ink id={id}>
        <path d="M -44 -110 L -44 -150 Q 0 -190 44 -150 L 44 -110 Z" />
        <path d="M -7 -110 L -7 0 M 7 -110 L 7 0" />
        <path d={`M 44 -132 L 60 -132 L 60 ${-132 - 36 * clamp(flag)}`} strokeWidth={5} />
      </Ink>
      {flag > 0 ? <rect x={60} y={-132 - 36 * clamp(flag) - 4} width={24} height={16} fill={RED} opacity={0.85} /> : null}
    </g>
  );
};

export const Castle: React.FC<{ id: string; x: number; y: number; open: number; banner?: number }> = ({ id, x, y, open, banner = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <Wash id={id} opacity={0.7}>
      <rect x={-150} y={-230} width={300} height={230} fill={WC.castle} />
      <rect x={-200} y={-300} width={80} height={300} fill={WC.castle} />
      <rect x={120} y={-300} width={80} height={300} fill={WC.castle} />
      <path d="M -210 -300 L -160 -380 L -110 -300 Z M 110 -300 L 160 -380 L 210 -300 Z" fill={WC.roof} />
      <path d="M -60 0 L -60 -90 Q 0 -150 60 -90 L 60 0 Z" fill={open > 0 ? "#F7D58A" : WC.wood} />
    </Wash>
    <Ink id={id}>
      <rect x={-150} y={-230} width={300} height={230} />
      <rect x={-200} y={-300} width={80} height={300} />
      <rect x={120} y={-300} width={80} height={300} />
      <path d="M -150 -230 L -150 -256 L -120 -256 L -120 -230 M -90 -230 L -90 -256 L -60 -256 L -60 -230 M -30 -230 L -30 -256 L 0 -256 L 0 -230 M 30 -230 L 30 -256 L 60 -256 L 60 -230 M 90 -230 L 90 -256 L 120 -256 L 120 -230" />
      <path d="M -210 -300 L -160 -380 L -110 -300 M 110 -300 L 160 -380 L 210 -300" />
      <path d="M -60 0 L -60 -90 Q 0 -150 60 -90 L 60 0" />
      <path d="M -160 -380 L -160 -430 M 160 -380 L 160 -430" />
    </Ink>
    {open > 0 ? (
      <>
        <path d={`M -60 0 L -60 -90 Q -30 -122 0 -128 L ${-60 + 60 * (1 - open)} -110 L ${-60 + 60 * (1 - open)} 0 Z`} fill={WC.wood} opacity={0.85} />
        <path d={`M 60 0 L 60 -90 Q 30 -122 0 -128 L ${60 - 60 * (1 - open)} -110 L ${60 - 60 * (1 - open)} 0 Z`} fill={WC.wood} opacity={0.85} />
      </>
    ) : null}
    {[-160, 160].map((fx) => (
      <path key={fx} d={`M ${fx} -430 L ${fx + 46} -416 L ${fx} -402 Z`} fill={RED} opacity={0.8} />
    ))}
    {banner > 0 ? (
      <g transform={`translate(0 ${-176}) scale(${backOut(clamp(banner))})`}>
        <path d="M -150 -40 L 150 -40 L 130 0 L 150 40 L -150 40 L -130 0 Z" fill={RED} opacity={0.92} />
        <text x={0} y={22} textAnchor="middle" fontFamily={BOOK_SERIF} fontWeight={900} fontSize={60} fill={PAPER} letterSpacing={6}>INBOX</text>
      </g>
    ) : null}
  </g>
);

export const Landscape: React.FC<{ id: string; warm?: number; sun?: number }> = ({ id, warm = 0, sun = 0 }) => (
  <>
    <Wash id={id} opacity={0.5}>
      <rect x={-40} y={-40} width={1050} height={460} fill={WC.sky} />
    </Wash>
    {warm > 0 ? (
      <g opacity={warm}>
        <Wash id={id} opacity={0.45}>
          <rect x={-40} y={-40} width={1050} height={460} fill={WC.skyWarm} />
        </Wash>
      </g>
    ) : null}
    {sun > 0 ? (
      <g transform={`translate(160 ${330 - 220 * sun})`}>
        <Wash id={id} opacity={0.85}>
          <circle r={70} fill={WC.sun} />
        </Wash>
      </g>
    ) : null}
    <Wash id={id} opacity={0.55}>
      <path d="M -40 420 Q 200 280 460 380 Q 700 260 1010 370 L 1010 760 L -40 760 Z" fill={WC.hillFar} />
    </Wash>
    <Wash id={id} opacity={0.62}>
      <path d="M -40 520 Q 260 430 520 500 Q 760 440 1010 500 L 1010 760 L -40 760 Z" fill={WC.hill} />
    </Wash>
  </>
);

export const Illustration: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
  <svg width={PAGE.w} height={PAGE.h} viewBox={`0 0 ${PAGE.w} ${PAGE.h}`} style={{ position: "absolute", inset: 0 }}>
    <WatercolourDefs id={id} />
    {children}
  </svg>
);

export const Flight: React.FC<{ f: number; at: number; from: [number, number]; to: [number, number]; count: number; seed: string; dur?: number; fall?: number }> = ({ f, at, from, to, count, seed, dur = 24, fall = 0 }) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const start = at + i * 1.5;
      if (f < start) return null;
      const p = clamp((f - start) / dur);
      const jx = (random(`${seed}x${i}`) - 0.5) * 140;
      const jy = (random(`${seed}y${i}`) - 0.5) * 120;
      const arc = Math.sin(p * Math.PI) * -140;
      const x = from[0] + (to[0] + jx - from[0]) * p;
      const yBase = from[1] + (to[1] + jy - from[1]) * p + arc;
      const after = Math.max(0, f - start - dur);
      const y = yBase + Math.min(fall, after * after * 0.9);
      const r = (random(`${seed}r${i}`) - 0.5) * 120 * p + after * 4 * (random(`${seed}q${i}`) - 0.5);
      return <Letter key={i} x={x} y={y} r={r} s={0.9 + random(`${seed}s${i}`) * 0.4} />;
    })}
  </>
);

type Word = { text: string; at: number; em?: boolean };

export const words = (text: string, ats: number[], em: number[] = []): Word[] => text.split(" ").map((w, i) => ({ text: w, at: ats[Math.min(i, ats.length - 1)] ?? 0, em: em.includes(i) }));

export const TextPage: React.FC<{ f: number; drop?: string; dropAt?: number; lines: Word[][]; from: number; to?: number; size?: number }> = ({ f, drop, dropAt = 0, lines, from, to = 1e9, size = 94 }) => {
  const fadeIn = clamp((f - from) / 8);
  const fadeOut = 1 - clamp((f - to) / 8);
  const dp = expoOut(lin(f, dropAt, dropAt + 14));
  return (
    <div style={{ position: "absolute", left: 64, right: 56, top: 40, bottom: 60, display: "flex", flexDirection: "column", justifyContent: "center", opacity: fadeIn * fadeOut, fontFamily: BOOK_SERIF, color: INK, fontSize: size, lineHeight: 1.22, fontWeight: 500 }}>
      <div>
      {drop ? (
        <div style={{ float: "left", fontFamily: BOOK_SERIF, fontWeight: 900, fontSize: size * 3.05, lineHeight: 0.82, color: RED, margin: "8px 22px 0 -4px", opacity: dp, transform: `scale(${1.3 - 0.3 * dp})`, transformOrigin: "30% 60%", textShadow: "2px 3px 0 rgba(179,50,43,0.18)" }}>
          {drop}
        </div>
      ) : null}
      {lines.map((line, li) => (
        <div key={li} style={{ display: "block" }}>
          {line.map((w, wi) => {
            const p = clamp((f - w.at) / 7);
            return (
              <span key={wi} style={{ display: "inline-block", marginRight: "0.26em", opacity: p, filter: `blur(${(1 - p) * 6}px)`, transform: `translateY(${(1 - p) * 10}px)`, fontFamily: w.em ? SERIF : BOOK_SERIF, fontStyle: w.em ? "italic" : "normal", fontWeight: w.em ? 700 : 500, color: w.em ? RED : INK }}>
                {w.text}
              </span>
            );
          })}
        </div>
      ))}
      </div>
    </div>
  );
};

export const Ornament: React.FC<{ y: number; width?: number }> = ({ y, width = 420 }) => (
  <svg width={width} height={40} viewBox={`0 0 ${width} 40`} style={{ position: "absolute", left: (PAGE.w - width) / 2, top: y }}>
    <path d={`M 10 20 L ${width / 2 - 40} 20 M ${width / 2 + 40} 20 L ${width - 10} 20`} stroke={RED} strokeWidth={3} opacity={0.7} />
    <path d={`M ${width / 2} 6 L ${width / 2 + 14} 20 L ${width / 2} 34 L ${width / 2 - 14} 20 Z`} fill={RED} opacity={0.8} />
    <circle cx={width / 2 - 28} cy={20} r={5} fill={RED} opacity={0.7} />
    <circle cx={width / 2 + 28} cy={20} r={5} fill={RED} opacity={0.7} />
  </svg>
);

export const MoralCard: React.FC<{ f: number; at: number; brandAt: number }> = ({ f, at, brandAt }) => {
  if (f < at) return null;
  const p = expoOut(lin(f, at, at + 16));
  const b = backOut(lin(f, brandAt, brandAt + 14));
  return (
    <div style={{ position: "absolute", left: 90, top: 70, width: PAGE.w - 180, height: PAGE.h - 140, transform: `translateY(${(1 - p) * 500}px) rotate(${-2 + 2 * p}deg)`, opacity: clamp(p * 1.5), background: "#FBF4E2", borderRadius: 10, boxShadow: "0 24px 40px rgba(60,35,15,0.35)", border: `3px solid ${RED}55` }}>
      <div style={{ position: "absolute", inset: 14, border: `2px solid ${RED}66`, borderRadius: 6 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 64, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 92, color: RED }}>The moral:</div>
      <Ornament y={196} width={380} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 270, display: "flex", flexDirection: "column", alignItems: "center", gap: 30, transform: `scale(${b})`, opacity: clamp(b) }}>
        <div style={{ fontFamily: BOOK_SERIF, fontWeight: 900, fontSize: 118, color: INK, lineHeight: 1 }}>Mail Infra</div>
        <svg width={120} height={120} viewBox="-60 -60 120 120">
          <circle r={52} fill={RED} opacity={0.9} />
          <circle r={40} fill="none" stroke="#F4D9C6" strokeWidth={3} opacity={0.7} />
          <rect x={-24} y={-16} width={48} height={32} rx={4} fill="none" stroke="#F8E7D8" strokeWidth={5} />
          <path d="M -22 -14 L 0 4 L 22 -14" fill="none" stroke="#F8E7D8" strokeWidth={5} />
        </svg>
      </div>
    </div>
  );
};

export const bookCam = (f: number, keys: { at: number; s: number; x: number; y: number; r?: number; dur?: number }[]) => {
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
  const s = mix(prev.s, cur.s);
  const x = mix(prev.x, cur.x);
  const y = mix(prev.y, cur.y);
  const r = mix(prev.r ?? 0, cur.r ?? 0);
  const drift = Math.sin(f / 70) * 4;
  return `translate(540px, 960px) rotate(${r}deg) scale(${s}) translate(${-x + drift}px, ${-y}px)`;
};
