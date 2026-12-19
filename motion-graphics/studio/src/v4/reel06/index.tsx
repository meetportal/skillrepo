import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { BlueprintEnd } from "./endcard";
import { clamp, drift, expoOut, inOut } from "../../v3/motion";
import { DText, WARM } from "./draft";
import { PenTip, SHAKES, SheetA, SheetB, SheetC, SheetD, SheetE, SheetF } from "./drawing";
import { END_AT, t } from "./timing";

type Key = { f: number; x: number; y: number; z: number; arc?: number; ease?: (x: number) => number };

const TURN = t(14) - 7;

const KEYS: Key[] = [
  { f: 0, x: 540, y: 430, z: 1.7 },
  { f: t(3) - 14, x: 545, y: 470, z: 1.6 },
  { f: t(3) + 8, x: 608, y: 915, z: 0.93, ease: expoOut },
  { f: t(8) - 18, x: 608, y: 905, z: 0.94 },
  { f: t(8) - 6, x: 608, y: 2490, z: 0.9, arc: 0.12 },
  { f: t(13) - 2, x: 608, y: 2490, z: 0.9 },
  { f: t(13) + 6, x: 608, y: 2500, z: 0.94, ease: expoOut },
  { f: TURN + 2, x: 608, y: 2500, z: 0.94 },
  { f: TURN + 3, x: 1810, y: 955, z: 0.9 },
  { f: t(22) - 16, x: 1810, y: 975, z: 0.91 },
  { f: t(22) - 4, x: 1858, y: 2420, z: 0.88, arc: 0.08 },
  { f: t(29) - 14, x: 1858, y: 2440, z: 0.89 },
  { f: t(29) - 2, x: 600, y: 4090, z: 0.9, arc: 0.14 },
  { f: t(33) - 6, x: 600, y: 4095, z: 0.91 },
  { f: t(33) + 6, x: 1807, y: 3870, z: 0.89, arc: 0.08 },
  { f: t(37) - 12, x: 1807, y: 3870, z: 0.9 },
  { f: t(37) + 12, x: 1150, y: 2520, z: 0.36, arc: 0 },
  { f: END_AT + 10, x: 1150, y: 2490, z: 0.35 },
];

const camera = (f: number) => {
  const last = KEYS[KEYS.length - 1]!;
  if (f >= last.f) return { x: last.x, y: last.y, z: last.z };
  let i = 0;
  while (i < KEYS.length - 2 && f >= KEYS[i + 1]!.f) i++;
  const a = KEYS[i]!;
  const b = KEYS[i + 1]!;
  const s = clamp((f - a.f) / (b.f - a.f));
  const e = (b.ease ?? inOut)(s);
  const z = (a.z + (b.z - a.z) * e) * (1 - (b.arc ?? 0) * Math.sin(Math.PI * e));
  return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, z };
};

const shake = (f: number) => {
  let x = 0;
  let y = 0;
  let r = 0;
  for (const s of SHAKES) {
    const d = f - s;
    if (d < 0 || d > 30) continue;
    const k = Math.exp(-d / 5);
    x += (s === SHAKES[0] ? 26 : 16) * k * Math.sin(d * 2.4);
    y += 12 * k * Math.cos(d * 2.9);
    r += 0.7 * k * Math.sin(d * 1.9);
  }
  return { x, y, r };
};

const hidden = (f: number, windows: [number, number][]) => {
  let o = 1;
  for (const [a, b] of windows) o = Math.min(o, Math.max(clamp((a - f) / 6), clamp((f - b) / 12)));
  return o;
};

const Sheet = ({ f, cam }: { f: number; cam: { x: number; y: number; z: number } }) => (
  <g>
    {[60, 40, 22, 10].map((g, i) => (
      <rect key={g} x={-60 - g} y={-1200 - g + 20} width={2800 + g * 2} height={6800 + g * 2} rx={g} fill="#000" opacity={0.12 + i * 0.03} />
    ))}
    <rect x={-60} y={-1200} width={2800} height={6800} fill="url(#paper)" />
    <rect x={-60} y={-1200} width={2800} height={6800} fill="url(#gridMinor)" />
    <rect x={-60} y={-1200} width={2800} height={6800} fill="url(#gridMajor)" />
    <rect x={-60} y={-1200} width={2800} height={6800} fill="url(#blotch)" />
    <line x1={1140} y1={-1200} x2={1140} y2={5000} stroke="#FFFFFF" strokeOpacity={0.07} strokeWidth={3} />
    <line x1={1146} y1={-1200} x2={1146} y2={5000} stroke="#000000" strokeOpacity={0.14} strokeWidth={6} />
    <line x1={-60} y1={2520} x2={2340} y2={2520} stroke="#FFFFFF" strokeOpacity={0.06} strokeWidth={3} />
    <line x1={-60} y1={2526} x2={2340} y2={2526} stroke="#000000" strokeOpacity={0.12} strokeWidth={6} />
    <rect x={-24} y={-1164} width={2728} height={6728} fill="none" stroke="#EAF2FF" strokeOpacity={0.55} strokeWidth={4} />
    <rect x={-6} y={-1146} width={2692} height={6692} fill="none" stroke="#EAF2FF" strokeOpacity={0.35} strokeWidth={1.6} />
    <SheetA f={f} />
    <g opacity={hidden(f, [[t(28), t(37) - 12]])}>
      <SheetB f={f} />
    </g>
    <g opacity={hidden(f, [[t(22) - 4, t(37) - 12]])}>
      <SheetC f={f} />
    </g>
    <g opacity={hidden(f, [[t(33), t(37) - 12]])}>
      <SheetD f={f} />
    </g>
    <SheetE f={f} />
    <SheetF f={f} />
    <PenTip f={f} cam={cam} />
  </g>
);

const Defs = () => (
  <defs>
    <linearGradient id="paper" x1="0" y1="0" x2="0.5" y2="1">
      <stop offset="0" stopColor="#18407F" />
      <stop offset="0.5" stopColor="#123572" />
      <stop offset="1" stopColor="#0E2B60" />
    </linearGradient>
    <radialGradient id="blotchG" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#3A6CC0" stopOpacity="0.16" />
      <stop offset="1" stopColor="#3A6CC0" stopOpacity="0" />
    </radialGradient>
    <pattern id="blotch" width={1300} height={1700} patternUnits="userSpaceOnUse">
      <ellipse cx={420} cy={500} rx={520} ry={380} fill="url(#blotchG)" />
      <ellipse cx={1000} cy={1300} rx={420} ry={520} fill="url(#blotchG)" />
    </pattern>
    <pattern id="gridMinor" width={40} height={40} patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#CFE0FF" strokeOpacity={0.07} strokeWidth={1.2} />
    </pattern>
    <pattern id="gridMajor" width={200} height={200} patternUnits="userSpaceOnUse">
      <path d="M 200 0 L 0 0 0 200" fill="none" stroke="#CFE0FF" strokeOpacity={0.14} strokeWidth={2} />
    </pattern>
    <filter id="sheetShadow" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation="40" />
    </filter>
    <filter id="penShadow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="9" />
    </filter>
    <filter id="stampInk" x="-20%" y="-30%" width="140%" height="160%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035 0.08" numOctaves="2" seed="6" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="d" />
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="3" result="g" />
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.75" result="mask" />
      <feComposite in="d" in2="mask" operator="in" />
    </filter>
  </defs>
);

const Finale = ({ f }: { f: number }) => {
  const a = t(35);
  const b = t(37);
  if (f < a - 2) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <DText f={f} at={a} x={520} y={420} text="SAFE DOMAINS." size={104} dur={14} />
      <DText f={f} at={b} x={520} y={540} text="Scalable sending." size={90} serif color={WARM} dur={14} />
    </svg>
  );
};

const PageTurn = ({ f }: { f: number }) => {
  const k = (f - TURN) / 6;
  if (k <= 0 || k >= 1) return null;
  const x = 1080 - inOut(k) * 2300;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: -40, bottom: -40, left: x, width: 1180, background: "linear-gradient(90deg, #1A438A 0%, #143A7A 40%, #10306A 100%)", boxShadow: "-40px 0 80px rgba(0,0,0,0.55), 40px 0 80px rgba(0,0,0,0.4)", transform: "skewX(-4deg)" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(207,224,255,0.12) 2px, transparent 2px), linear-gradient(90deg, rgba(207,224,255,0.12) 2px, transparent 2px)", backgroundSize: "200px 200px" }} />
        <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: 6, background: "rgba(234,242,255,0.7)" }} />
      </div>
    </AbsoluteFill>
  );
};

export const Blueprint: React.FC = () => {
  const f = useCurrentFrame();
  const c = camera(f);
  const prev = camera(f - 1);
  const speed = Math.hypot((c.x - prev.x) * c.z, (c.y - prev.y) * c.z);
  const blur = clamp((speed - 30) / 40) * 3;
  const sk = shake(f);
  const tilt = inOut(clamp((f - t(37) + 12) / 24));
  const rx = drift(f, 3, 0.5);
  const ry = drift(f, 8, 0.5);
  const flip = inOut(clamp((f - (END_AT - 8)) / 14));
  const angle = flip * 112;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 45%, #0B1430 0%, #040814 100%)" }}>
      <Sequence from={END_AT - 8}>
        <BlueprintEnd hitAt={52} origin={[50, 40]} proof={["Warmed inboxes", "SPF, DKIM, DMARC set", "Safe limits per inbox"]} />
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(10,20,50,0.45), rgba(10,20,50,0) 60%)", opacity: 1 - flip }} />
      </Sequence>
      {angle < 92 && (
      <AbsoluteFill style={{ transformOrigin: "0% 50%", transform: `perspective(2200px) rotateY(${-angle}deg)`, boxShadow: flip > 0 ? "30px 0 90px rgba(0,0,0,0.5)" : undefined, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `perspective(2400px) translateY(${tilt * 250}px) rotateX(${tilt * 26}deg) rotateZ(${tilt * -7}deg)`,
          filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
        }}
      >
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Defs />
          <g transform={`translate(${540 + sk.x + rx} ${960 + sk.y + ry}) rotate(${sk.r}) scale(${c.z}) translate(${-c.x} ${-c.y})`}>
            <Sheet f={f} cam={c} />
          </g>
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 45% at 38% 30%, rgba(190,215,255,0.13) 0%, rgba(190,215,255,0) 70%)", mixBlendMode: "screen", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 72% at 50% 48%, transparent 50%, rgba(2,5,14,0.6) 100%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,8,20,0.97) 0%, rgba(4,8,20,0.95) 29%, rgba(4,8,20,0) 33%)", opacity: clamp((f - t(35) + 8) / 8), pointerEvents: "none" }} />
      <Finale f={f} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0), rgba(0,0,0,0.45))", opacity: flip * 1.4 }} />
      </AbsoluteFill>
      )}
      <PageTurn f={f} />
      <Grain opacity={0.1} />
    </AbsoluteFill>
  );
};
