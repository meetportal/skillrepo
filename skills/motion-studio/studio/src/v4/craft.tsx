import { AbsoluteFill, random } from "remotion";
import { SANS } from "../lib/brand";

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lin = (f: number, a: number, b: number) => clamp((f - a) / (b - a));
export const expoOut = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
export const backOut = (x: number) => {
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
export const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export const step = (f: number, n = 2) => Math.floor(f / n) * n;
export const jit = (f: number, seed: string, amount: number, hold = 3) => (random(`${seed}-${Math.floor(f / hold)}`) - 0.5) * 2 * amount;

export const CUTOUT = "drop-shadow(4px 0 0 #fff) drop-shadow(-4px 0 0 #fff) drop-shadow(0 4px 0 #fff) drop-shadow(0 -4px 0 #fff) drop-shadow(0 14px 14px rgba(0,0,0,0.32))";
export const SHADOW = "drop-shadow(0 12px 14px rgba(0,0,0,0.3))";

export const halftone = (dot = "rgba(0,0,0,0.32)", size = 7) => ({
  backgroundImage: `radial-gradient(circle, ${dot} ${size * 0.2}px, transparent ${size * 0.26}px)`,
  backgroundSize: `${size}px ${size}px`,
});

export const Kraft: React.FC<{ color?: string; seed?: number }> = ({ color = "#C9A47A", seed = 3 }) => (
  <AbsoluteFill style={{ background: color }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.5, mixBlendMode: "multiply" }}>
      <filter id={`kraft-${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.6" numOctaves="3" seed={seed} />
        <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.4  0 0 0 0 0.25  0 0 0 0.55 0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#kraft-${seed})`} />
    </svg>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.35, mixBlendMode: "multiply" }}>
      <filter id={`fleck-${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed + 7} />
        <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 -2.2 1.3" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#fleck-${seed})`} />
    </svg>
  </AbsoluteFill>
);

export const tornPoints = (seed: string, x0: number, y0: number, x1: number, y1: number, steps = 26, amp = 26) => {
  const pts: [number, number][] = [];
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  for (let i = 0; i <= steps; i++) {
    const k = i / steps;
    const o = i === 0 || i === steps ? 0 : (random(`${seed}-${i}`) - 0.5) * 2 * amp;
    pts.push([x0 + dx * k + nx * o, y0 + dy * k + ny * o]);
  }
  return pts;
};

export const tearClip = (progress: number, seed: string, w = 1080, h = 1920) => {
  const travel = (h + w) * 1.15;
  const off = -w * 0.6 + progress * travel;
  const line = tornPoints(seed, -200, off + 360, w + 200, off - 360, 30, 34);
  const pts = [...line, [w + 200, h + 400], [-200, h + 400]] as [number, number][];
  return `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;
};

export const Tape: React.FC<{ x: number; y: number; w?: number; rot?: number; color?: string }> = ({ x, y, w = 170, rot = -8, color = "rgba(240,232,210,0.78)" }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - 26, width: w, height: 52, background: color, transform: `rotate(${rot}deg)`, boxShadow: "0 2px 6px rgba(0,0,0,0.15)", clipPath: "polygon(0 6%, 4% 0, 9% 8%, 14% 1%, 20% 7%, 100% 0, 96% 50%, 100% 100%, 90% 93%, 84% 100%, 78% 94%, 0 100%, 3% 50%)" }} />
);

export const PaperHand: React.FC<{ x: number; y: number; rot: number; scale?: number; skin?: string; nails?: string; point?: boolean }> = ({ x, y, rot, scale = 1, skin = "#EBC2A2", nails = "#D8283C", point = false }) => (
  <svg width={360} height={560} viewBox="0 0 360 560" style={{ position: "absolute", left: x - 180, top: y - 60, transform: `rotate(${rot}deg) scale(${scale})`, transformOrigin: "180px 60px", filter: CUTOUT, overflow: "visible" }}>
    <defs>
      <linearGradient id="skin" x1="0" x2="1">
        <stop offset="0" stopColor={skin} />
        <stop offset="0.55" stopColor="#F4D3B8" />
        <stop offset="1" stopColor="#D9A988" />
      </linearGradient>
    </defs>
    <rect x={120} y={250} width={130} height={330} rx={50} fill="url(#skin)" />
    <path d="M100 150 Q96 120 122 118 L268 118 Q292 120 288 160 L282 290 Q270 330 232 336 L150 336 Q110 330 104 290 Z" fill="url(#skin)" />
    {point ? (
      <>
        <rect x={168} y={-60} width={44} height={200} rx={22} fill="url(#skin)" />
        <rect x={172} y={-58} width={36} height={34} rx={14} fill={nails} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={124 + (i === 0 ? 0 : i * 50 + 50)} y={88} width={42} height={86} rx={21} fill="url(#skin)" />
        ))}
      </>
    ) : (
      [0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={106 + i * 44} y={i === 0 || i === 3 ? 10 : -20} width={40} height={170} rx={20} fill="url(#skin)" />
          <rect x={110 + i * 44} y={i === 0 || i === 3 ? 12 : -18} width={32} height={30} rx={13} fill={nails} />
        </g>
      ))
    )}
    <rect x={262} y={150} width={40} height={130} rx={20} fill="url(#skin)" transform="rotate(28 282 215)" />
    <path d="M120 470 L250 470 L250 580 L120 580 Z" fill="#F7F4EE" />
    <path d="M120 470 L250 470" stroke="#C9C2B4" strokeWidth={4} />
  </svg>
);

export const Leaf: React.FC<{ x: number; y: number; rot: number; s?: number; color?: string }> = ({ x, y, rot, s = 1, color = "#2F6B45" }) => (
  <svg width={260} height={420} viewBox="0 0 260 420" style={{ position: "absolute", left: x - 130, top: y - 400, transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: "130px 400px", filter: CUTOUT, overflow: "visible" }}>
    <path d="M130 410 C40 330 10 190 130 10 C250 190 220 330 130 410 Z" fill={color} />
    <path d="M130 410 L130 40" stroke="rgba(255,255,255,0.35)" strokeWidth={5} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <path key={i} d={`M130 ${360 - i * 52} L${70 + (i % 2) * 2} ${330 - i * 52} M130 ${360 - i * 52} L${190} ${330 - i * 52}`} stroke="rgba(255,255,255,0.22)" strokeWidth={4} />
    ))}
  </svg>
);

export const GraphNote: React.FC<{ w: number; h: number; children?: React.ReactNode; rot?: number }> = ({ w, h, children, rot = 0 }) => (
  <div
    style={{
      position: "relative",
      width: w,
      height: h,
      transform: `rotate(${rot}deg)`,
      background: "#F6F3EA",
      backgroundImage: "linear-gradient(rgba(70,110,170,0.22) 2px, transparent 2px), linear-gradient(90deg, rgba(70,110,170,0.22) 2px, transparent 2px)",
      backgroundSize: "34px 34px",
      clipPath: "polygon(0 6%, 3% 0, 7% 5%, 12% 1%, 17% 6%, 23% 0, 29% 5%, 35% 1%, 41% 6%, 48% 0, 55% 5%, 61% 1%, 67% 6%, 74% 0, 80% 5%, 87% 1%, 93% 6%, 100% 1%, 100% 100%, 0 100%)",
      filter: SHADOW,
      display: "flex",
      alignItems: "center",
      paddingLeft: 44,
      fontFamily: SANS,
      fontWeight: 800,
      fontSize: 60,
      color: "#151515",
      letterSpacing: "-0.01em",
    }}
  >
    {children}
  </div>
);

export const typed = (text: string, f: number, at: number, perChar = 1.6) => text.slice(0, clamp(Math.floor((f - at) / perChar), 0, text.length));
