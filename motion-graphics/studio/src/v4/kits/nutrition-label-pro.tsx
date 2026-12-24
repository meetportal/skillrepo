import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const NL = {
  wall: "#E3E7E9",
  wallDeep: "#BFC7CC",
  metal: "#CDD4D8",
  strip: "#F6F7F4",
  stripEdge: "#A9B2B8",
  ink: "#15171C",
  inkSoft: "#4A505A",
  inkFaint: "#9AA0A8",
  label: "#FFFFFF",
  red: "#D2382A",
  redDeep: "#9E2218",
  green: "#1E8C55",
  greenDeep: "#145F3A",
  greenSoft: "#DDF1E4",
  yellow: "#F6C232",
  yellowDeep: "#DE9A16",
  navy: "#1D3458",
  cream: "#FFF6E2",
  milk: "#FBFAF4",
  flake: "#E9B54A",
  flakeDeep: "#B57B22",
  marker: "rgba(255,213,56,0.9)",
  brand: "#2870BC",
};

export const DOMAIN = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

export type Cam = { x: number; y: number; zoom: number };
export type CamKey = { at: number; dur?: number; ease?: (t: number) => number; cam: Partial<Cam> };

export const rig = (f: number, start: Cam, list: CamKey[]): Cam => {
  let cur = start;
  for (const k of list) {
    if (f < k.at) break;
    const prev = cur;
    const target = { ...cur, ...k.cam };
    const d = k.dur ?? 45;
    const p = d <= 0 ? 1 : (k.ease ?? EASE.inOut)(Math.min(1, (f - k.at) / d));
    cur = { x: prev.x + (target.x - prev.x) * p, y: prev.y + (target.y - prev.y) * p, zoom: prev.zoom + (target.zoom - prev.zoom) * p };
  }
  return cur;
};

export const World: React.FC<{ cam: Cam; shake?: { x: number; y: number; r: number }; children?: ReactNode }> = ({ cam, shake = { x: 0, y: 0, r: 0 }, children }) => (
  <AbsoluteFill style={{ background: NL.wall, overflow: "hidden" }}>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        transformOrigin: "0 0",
        transform: `translate(${540 + shake.x}px, ${960 + shake.y}px) rotate(${shake.r}deg) scale(${cam.zoom}) translate(${-cam.x}px, ${-cam.y}px)`,
      }}
    >
      {children}
    </div>
  </AbsoluteFill>
);

export const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const Wall: React.FC<{ x0: number; x1: number; y0: number; y1: number }> = ({ x0, x1, y0, y1 }) => (
  <>
    <div style={abs(x0, y0, x1 - x0, y1 - y0, { background: `linear-gradient(180deg, #EEF1F2 0%, ${NL.wall} 45%, #D3D9DC 100%)` })} />
    <div
      style={abs(x0, y0, x1 - x0, y1 - y0, {
        backgroundImage: "radial-gradient(circle, rgba(60,70,80,0.22) 3.2px, rgba(0,0,0,0) 4.2px)",
        backgroundSize: "44px 44px",
        backgroundPosition: "10px 14px",
      })}
    />
    <div style={abs(x0, y0, x1 - x0, y1 - y0, { background: "radial-gradient(ellipse 1400px 900px at 25% 10%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 70%)" })} />
  </>
);

const Barcode: React.FC<{ w: number; h: number; seed: number }> = ({ w, h, seed }) => {
  const bars: ReactNode[] = [];
  let x = 0;
  let k = seed;
  while (x < w) {
    k = (k * 9301 + 49297) % 233280;
    const bw = 2 + (k % 4) * 1.6;
    bars.push(<rect key={x} x={x} y={0} width={bw} height={h} fill={NL.ink} />);
    x += bw + 2 + ((k >> 3) % 3) * 1.5;
  }
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
      {bars}
    </svg>
  );
};

export const ShelfStrip: React.FC<{ x0: number; x1: number; y: number; h?: number; words?: string[]; at: number[]; tag?: { x: number; text: string; color: string }[] }> = ({ x0, x1, y, h = 130, words = ["Cereal"], at, tag = [] }) => {
  return (
    <>
      <div style={abs(x0, y + h - 6, x1 - x0, 46, { background: "linear-gradient(180deg, rgba(20,24,30,0.42), rgba(20,24,30,0))" })} />
      <div style={abs(x0, y, x1 - x0, h, { background: `linear-gradient(180deg, #FFFFFF 0%, ${NL.strip} 55%, #DDE1E2 100%)`, borderTop: `6px solid ${NL.stripEdge}`, borderBottom: `8px solid #8F989F` })} />
      {at.map((lx, i) => (
        <div key={i} style={abs(lx, y + 18, 250, h - 40, { background: "#FFFFFF", border: "2px solid #C9CFD3", borderRadius: 6, padding: "10px 14px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" })}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 26, color: NL.ink, letterSpacing: "-0.01em" }}>{words[i % words.length]}</div>
          <Barcode w={150} h={28} seed={i * 7 + 3} />
        </div>
      ))}
      {tag.map((t, i) => (
        <div key={i} style={abs(t.x, y + h - 4, 230, 92, { background: t.color, borderRadius: "0 0 10px 10px", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: 40, color: "#FFFFFF", letterSpacing: "-0.03em", boxShadow: "8px 12px 20px rgba(0,0,0,0.25)" })}>
          {t.text}
        </div>
      ))}
    </>
  );
};

export type BoxLook = { bg: string; band: string; ink: string; title: string; art: "rings" | "puffs" | "flakes" | "stars" };

export const ShelfBox: React.FC<{ x: number; bottom: number; w: number; h: number; look: BoxLook; side?: "left" | "right"; dim?: number; titled?: boolean; titleY?: number; titleSize?: number; bandH?: number }> = ({ x, bottom, w, h, look, side = "right", dim = 0.18, titled = true, titleY = 150, titleSize = 104, bandH = 120 }) => {
  const sw = 46;
  return (
    <div style={abs(x, bottom - h, w + sw, h)}>
      <div style={abs(10, 18, w + sw, h, { background: "rgba(20,24,30,0.32)", filter: "blur(18px)" })} />
      <div style={abs(side === "left" ? sw : 0, 0, w, h, { background: look.bg, overflow: "hidden" })}>
        <div style={abs(0, 0, w, bandH, { background: look.band })} />
        {titled ? <div style={abs(30, titleY, w - 60, 200, { fontFamily: FONT.display, fontWeight: 840, fontSize: titleSize, lineHeight: `${titleSize * 0.94}px`, letterSpacing: "-0.05em", color: look.ink })}>{look.title}</div> : null}
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={abs(0, 0, w, h)}>
          {look.art === "rings"
            ? [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={120 + (i % 3) * 150} cy={520 + Math.floor(i / 3) * 140} r={52} fill="none" stroke={look.band} strokeWidth={26} />)
            : look.art === "puffs"
              ? [0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={110 + (i % 4) * 130 + (Math.floor(i / 4) % 2) * 60} cy={520 + Math.floor(i / 4) * 130} r={56} fill={look.band} />)
              : look.art === "stars"
                ? [0, 1, 2, 3, 4].map((i) => (
                    <path key={i} transform={`translate(${130 + (i % 3) * 170 + Math.floor(i / 3) * 80} ${540 + Math.floor(i / 3) * 170}) scale(1.6)`} d="M0 -40 L11 -12 L40 -12 L17 6 L25 36 L0 18 L-25 36 L-17 6 L-40 -12 L-11 -12 Z" fill={look.band} />
                  ))
                : [0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={120 + (i % 3) * 160} cy={520 + Math.floor(i / 3) * 130} rx={66} ry={38} fill={look.band} transform={`rotate(${i * 23 - 30} ${120 + (i % 3) * 160} ${520 + Math.floor(i / 3) * 130})`} />)}
        </svg>
        <div style={abs(0, 0, w, h, { background: `rgba(10,14,20,${dim})` })} />
        <div style={abs(0, 0, w, h, { background: "linear-gradient(105deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 38%)" })} />
      </div>
      <div style={abs(side === "left" ? 0 : w, 0, sw, h, { background: look.band, filter: "brightness(0.62)" })} />
    </div>
  );
};

export const Carton: React.FC<{
  x: number;
  bottom: number;
  w: number;
  d: number;
  h: number;
  angle: number;
  color: string;
  front: ReactNode;
  side: ReactNode;
  back?: ReactNode;
  persp?: number;
  lift?: number;
}> = ({ x, bottom, w, d, h, angle, color, front, side, back, persp = 2600, lift = 0 }) => {
  const rad = (angle * Math.PI) / 180;
  const zOff = (d / 2) * Math.abs(Math.cos(rad)) + (w / 2) * Math.abs(Math.sin(rad));
  const span = w * Math.abs(Math.cos(rad)) + d * Math.abs(Math.sin(rad));
  const face = (key: string, rot: number, width: number, tz: number, content: ReactNode) => {
    const t = ((rot + angle) * Math.PI) / 180;
    const nz = Math.cos(t);
    if (nz < -0.02) return null;
    const lit = -0.55 * Math.sin(t) + 0.83 * nz;
    const dark = clamp(0.42 * (1 - lit), 0, 0.55);
    const sheen = 50 - Math.sin(t) * 90;
    return (
      <div key={key} style={{ position: "absolute", left: -width / 2, top: 0, width, height: h, transform: `rotateY(${rot}deg) translateZ(${tz}px)`, backfaceVisibility: "hidden", overflow: "hidden", background: color }}>
        {content}
        <div style={abs(0, 0, width, h, { background: `linear-gradient(100deg, rgba(255,255,255,0) ${sheen - 22}%, rgba(255,255,255,${0.16 * Math.max(0, nz)}) ${sheen}%, rgba(255,255,255,0) ${sheen + 22}%)` })} />
        <div style={abs(0, 0, width, h, { background: `rgba(14,18,26,${dark})` })} />
        <div style={abs(0, 0, width, h, { boxShadow: "inset 0 0 0 3px rgba(0,0,0,0.12), inset 0 14px 0 rgba(255,255,255,0.12)" })} />
      </div>
    );
  };
  return (
    <>
      <div style={abs(x - span / 2 + 34, bottom - h + 40 - lift, span, h, { background: "rgba(16,20,28,0.42)", filter: "blur(30px)" })} />
      <div style={abs(x - span / 2 - 10, bottom - 26, span + 40, 44, { background: "radial-gradient(ellipse at 50% 40%, rgba(10,12,16,0.55) 0%, rgba(10,12,16,0) 70%)" })} />
      <div style={{ position: "absolute", left: x, top: bottom - h - lift, width: 0, height: h, perspective: persp, perspectiveOrigin: `0px ${h / 2}px` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: h, transformStyle: "preserve-3d", transform: `translateZ(${-zOff}px) rotateY(${angle}deg)` }}>
          {face("front", 0, w, d / 2, front)}
          {face("right", 90, d, w / 2, side)}
          {face("back", 180, w, d / 2, back ?? null)}
          {face("left", -90, d, w / 2, null)}
        </div>
      </div>
    </>
  );
};

const Flake: React.FC<{ x: number; y: number; r: number; s?: number; c?: string; e?: string }> = ({ x, y, r, s = 1, c = NL.flake, e = NL.flakeDeep }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-30} y={-21} width={60} height={42} rx={8} fill={c} stroke={e} strokeWidth={4} />
    <path d="M -26 -16 L 0 4 L 26 -16" fill="none" stroke={e} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

const FLAKES: [number, number, number, number][] = [
  [180, 205, -18, 1],
  [262, 176, 12, 1.1],
  [350, 168, -6, 1.15],
  [440, 180, 22, 1.05],
  [520, 206, -14, 1],
  [222, 238, 30, 0.95],
  [310, 222, -26, 1],
  [400, 226, 8, 1.05],
  [486, 240, -32, 0.95],
  [330, 130, 18, 0.9],
  [270, 116, -12, 0.75],
];

export const Bowl: React.FC<{ w: number; tone?: "warm" | "fresh"; f: number }> = ({ w, tone = "warm", f }) => {
  const bowl = tone === "warm" ? "#2A5DA8" : "#F4EEDC";
  const bowlDeep = tone === "warm" ? "#1C3F78" : "#D6CCAF";
  const flake = tone === "warm" ? NL.flake : "#F2C96A";
  const bob = Math.sin(f * 0.05) * 3;
  return (
    <svg width={w} height={w * (520 / 700)} viewBox="0 0 700 520" style={{ display: "block", overflow: "visible" }}>
      <ellipse cx={360} cy={480} rx={300} ry={34} fill="rgba(0,0,0,0.22)" />
      <path d="M 70 230 Q 90 470 350 480 Q 610 470 630 230 Z" fill={bowl} />
      <path d="M 70 230 Q 90 470 350 480 Q 610 470 630 230" fill="none" stroke={bowlDeep} strokeWidth={8} />
      <path d="M 120 300 Q 160 420 300 446" fill="none" stroke="rgba(255,255,255,0.32)" strokeWidth={14} strokeLinecap="round" />
      <ellipse cx={350} cy={230} rx={282} ry={56} fill={NL.milk} stroke={bowlDeep} strokeWidth={8} />
      <path d={`M 150 ${214 + bob} Q 180 ${150 + bob} 214 ${200 + bob} Q 240 ${120 + bob} 280 ${196 + bob}`} fill={NL.milk} stroke="#E1DED2" strokeWidth={3} />
      <circle cx={170} cy={128 + bob} r={10} fill={NL.milk} />
      <circle cx={232} cy={100 + bob * 1.4} r={7} fill={NL.milk} />
      <path d="M 520 200 L 676 26" stroke="#B8BEC4" strokeWidth={26} strokeLinecap="round" />
      <path d="M 520 200 L 676 26" stroke="#E7EBEE" strokeWidth={10} strokeLinecap="round" />
      {FLAKES.map(([x, y, r, s], i) => (
        <Flake key={i} x={x} y={y + (i % 3) * bob * 0.4} r={r} s={s} c={flake} />
      ))}
    </svg>
  );
};

export const Ribbon: React.FC<{ text: string; bg: string; color?: string; size?: number; serif?: boolean; rot?: number; p?: number }> = ({ text, bg, color = "#FFFFFF", size = 52, serif = false, rot = -3, p = 1 }) => (
  <div style={{ display: "inline-block", transform: `rotate(${rot}deg) scale(${0.6 + 0.4 * p})`, opacity: clamp(p * 2, 0, 1), transformOrigin: "0 50%" }}>
    <div
      style={{
        background: bg,
        color,
        padding: serif ? "4px 34px 12px" : "10px 34px 14px",
        fontFamily: serif ? FONT.serif : FONT.display,
        fontStyle: serif ? "italic" : "normal",
        fontWeight: serif ? 400 : 760,
        fontSize: serif ? size * 1.15 : size,
        letterSpacing: serif ? "-0.01em" : "-0.035em",
        lineHeight: 1.05,
        clipPath: "polygon(0 0, 100% 0, 96% 50%, 100% 100%, 0 100%, 4% 50%)",
        boxShadow: "6px 10px 0 rgba(0,0,0,0.18)",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  </div>
);

export const Burst: React.FC<{ lines: string[]; bg: string; color?: string; r?: number; size?: number; p?: number; rot?: number }> = ({ lines, bg, color = "#FFFFFF", r = 150, size = 46, p = 1, rot = -8 }) => {
  const pts = Array.from({ length: 36 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.86;
    return `${r + Math.cos(a) * rr},${r + Math.sin(a) * rr}`;
  }).join(" ");
  if (p <= 0) return null;
  return (
    <div style={{ position: "relative", width: r * 2, height: r * 2, transform: `rotate(${rot + (1 - p) * -40}deg) scale(${p})`, filter: "drop-shadow(8px 12px 0 rgba(0,0,0,0.18))" }}>
      <svg width={r * 2} height={r * 2} viewBox={`0 0 ${r * 2} ${r * 2}`} style={{ position: "absolute", left: 0, top: 0 }}>
        <polygon points={pts} fill={bg} />
        <circle cx={r} cy={r} r={r * 0.74} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={4} strokeDasharray="10 8" />
      </svg>
      <div style={abs(0, 0, r * 2, r * 2, { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 800, fontSize: size, lineHeight: 1.0, letterSpacing: "-0.04em", color, textAlign: "center" })}>
        {lines.map((l) => (
          <div key={l}>{l}</div>
        ))}
      </div>
    </div>
  );
};

export type FrontLook = { bg: string; glow: string; band: string; bandInk: string; title: string; outline: string; tone: "warm" | "fresh" };

export const CartonFront: React.FC<{ w: number; h: number; look: FrontLook; top: string; title: string[]; ribbon: ReactNode; f: number; children?: ReactNode; foot: string }> = ({ w, h, look, top, title, ribbon, f, children, foot }) => (
  <div style={abs(0, 0, w, h, { background: look.bg })}>
    <div style={abs(0, 0, w, h, { background: `radial-gradient(circle 620px at 35% 52%, ${look.glow} 0%, rgba(255,255,255,0) 70%)` })} />
    <div style={abs(0, 0, w, 130, { background: look.band, display: "flex", alignItems: "center", paddingLeft: 44, boxSizing: "border-box", fontFamily: FONT.ui, fontWeight: 760, fontSize: 44, color: look.bandInk, letterSpacing: "-0.01em" })}>{top}</div>
    <div style={abs(40, 160, w - 80, 420, { fontFamily: FONT.display, fontWeight: 880, fontSize: 212, lineHeight: "190px", letterSpacing: "-0.06em", color: look.title, textShadow: `7px 7px 0 ${look.outline}, -3px -3px 0 ${look.outline}, 3px -3px 0 ${look.outline}, -3px 3px 0 ${look.outline}` })}>
      {title.map((t) => (
        <div key={t}>{t}</div>
      ))}
    </div>
    <div style={abs(36, 560, w, 120)}>{ribbon}</div>
    <div style={abs(30, 760, w - 60, 560)}>
      <Bowl w={w - 60} tone={look.tone} f={f} />
    </div>
    <div style={abs(0, h - 110, w, 110, { background: look.band, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 44px", boxSizing: "border-box", fontFamily: FONT.ui, fontWeight: 700, fontSize: 36, color: look.bandInk })}>
      <span>{foot}</span>
      <span style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 40, letterSpacing: "-0.03em" }}>Family size</span>
    </div>
    {children}
  </div>
);

export const LabelSheet: React.FC<{ w: number; h: number; bg: string; inset?: number; children: ReactNode }> = ({ w, h, bg, inset = 26, children }) => (
  <div style={abs(0, 0, w, h, { background: bg })}>
    <div style={abs(inset, inset, w - inset * 2, h - inset * 2, { background: NL.label, border: `5px solid ${NL.ink}`, boxSizing: "border-box", overflow: "hidden" })}>
      <div style={{ position: "relative", width: w - inset * 2 - 10, height: h - inset * 2 - 10, margin: 0 }}>{children}</div>
    </div>
  </div>
);

export const Rule: React.FC<{ y: number; w: number; t?: number; x?: number }> = ({ y, w, t = 4, x = 18 }) => <div style={abs(x, y, w - x * 2, t, { background: NL.ink })} />;

export const LabelTitle: React.FC<{ y: number; w: number; text: ReactNode; size?: number; tag?: ReactNode }> = ({ y, w, text, size = 64, tag }) => (
  <div style={abs(18, y, w - 36, size * 1.1, { display: "flex", alignItems: "baseline", justifyContent: "space-between" })}>
    <span style={{ fontFamily: FONT.display, fontWeight: 860, fontSize: size, letterSpacing: "-0.055em", color: NL.ink, lineHeight: 1 }}>{text}</span>
    {tag}
  </div>
);

export const LabelText: React.FC<{ x?: number; y: number; w: number; size?: number; weight?: number; color?: string; children: ReactNode; style?: CSSProperties }> = ({ x = 18, y, w, size = 30, weight = 500, color = NL.ink, children, style }) => (
  <div style={abs(x, y, w, size * 1.4, { fontFamily: FONT.ui, fontWeight: weight, fontSize: size, lineHeight: `${size * 1.3}px`, color, letterSpacing: "-0.01em", whiteSpace: "nowrap", ...style })}>{children}</div>
);

export const Marker: React.FC<{ p: number; color?: string; children: ReactNode }> = ({ p, color = NL.marker, children }) => (
  <span style={{ position: "relative", display: "inline-block", padding: "0 6px" }}>
    <span style={{ position: "absolute", left: 0, top: "12%", height: "80%", width: `${clamp(p, 0, 1) * 100}%`, background: color, borderRadius: 6, transform: "skewX(-6deg)" }} />
    <span style={{ position: "relative" }}>{children}</span>
  </span>
);

export const FactRow: React.FC<{ y: number; w: number; name: string; level: number; word: string; p?: number; color?: string; size?: number }> = ({ y, w, name, level, word, p = 1, color = NL.ink, size = 30 }) => {
  const barW = w * 0.34;
  return (
    <div style={abs(18, y, w - 36, 60, { display: "flex", alignItems: "center", borderBottom: `2px solid ${NL.ink}` })}>
      <span style={{ flex: 1, fontFamily: FONT.ui, fontWeight: 700, fontSize: size, color: NL.ink, letterSpacing: "-0.01em" }}>{name}</span>
      <span style={{ width: barW, height: 22, background: "#E4E6E8", borderRadius: 11, overflow: "hidden", marginRight: 16 }}>
        <span style={{ display: "block", height: "100%", width: `${level * clamp(p, 0, 1) * 100}%`, background: color, borderRadius: 11 }} />
      </span>
      <span style={{ width: 120, textAlign: "right", fontFamily: FONT.ui, fontWeight: 600, fontSize: size * 0.92, color: NL.inkSoft }}>{word}</span>
    </div>
  );
};

export const DotGrid: React.FC<{ x: number; y: number; cols: number; rows: number; gap?: number; r?: number; filled: number; color: string; envelope?: boolean }> = ({ x, y, cols, rows, gap = 30, r = 10, filled, color, envelope = false }) => {
  const n = cols * rows;
  return (
    <svg width={cols * gap} height={rows * gap} viewBox={`0 0 ${cols * gap} ${rows * gap}`} style={abs(x, y, cols * gap, rows * gap)}>
      {Array.from({ length: n }, (_, i) => {
        const cx = (i % cols) * gap + gap / 2;
        const cy = Math.floor(i / cols) * gap + gap / 2;
        const on = i < filled;
        return envelope ? (
          <g key={i} transform={`translate(${cx} ${cy})`}>
            <rect x={-r * 1.4} y={-r} width={r * 2.8} height={r * 2} rx={3} fill={on ? color : "none"} stroke={on ? color : NL.inkFaint} strokeWidth={3} />
            <path d={`M ${-r * 1.2} ${-r * 0.8} L 0 ${r * 0.2} L ${r * 1.2} ${-r * 0.8}`} fill="none" stroke={on ? "#FFFFFF" : NL.inkFaint} strokeWidth={2.5} />
          </g>
        ) : (
          <circle key={i} cx={cx} cy={cy} r={r} fill={on ? color : "#E4E6E8"} />
        );
      })}
    </svg>
  );
};

export const NoticeBox: React.FC<{ x?: number; y: number; w: number; h: number; head: string; color: string; p?: number; children?: ReactNode }> = ({ x = 18, y, w, h, head, color, p = 1, children }) => (
  <div style={abs(x, y, w, h, { border: `8px solid ${color}`, boxSizing: "border-box", background: NL.label })}>
    <div style={abs(-1, -1, w - 14, 86, { background: color, display: "flex", alignItems: "center", paddingLeft: 22, boxSizing: "border-box" })}>
      <svg width={56} height={50} viewBox="0 0 56 50" style={{ marginRight: 16, opacity: p }}>
        <path d="M 28 4 L 53 46 L 3 46 Z" fill={NL.label} />
        <rect x={25} y={17} width={6} height={16} rx={2} fill={color} />
        <circle cx={28} cy={39} r={3.6} fill={color} />
      </svg>
      <span style={{ fontFamily: FONT.display, fontWeight: 860, fontSize: 56, color: NL.label, letterSpacing: "-0.03em" }}>{head}</span>
    </div>
    <div style={abs(0, 86, w - 16, h - 102)}>{children}</div>
  </div>
);

export const Stamp: React.FC<{ lines: string[]; p: number; color?: string; rot?: number; size?: number; w: number }> = ({ lines, p, color = NL.red, rot = -7, size = 92, w }) => {
  if (p <= 0) return null;
  const s = 1 + (1 - Math.min(1, p)) * 0.9;
  return (
    <div style={{ width: w, transform: `rotate(${rot}deg) scale(${s})`, opacity: clamp(p * 3, 0, 1), transformOrigin: "50% 50%" }}>
      <div
        style={{
          border: `10px solid ${color}`,
          borderRadius: 18,
          padding: "10px 18px 16px",
          textAlign: "center",
          color,
          fontFamily: FONT.display,
          fontWeight: 880,
          fontSize: size,
          lineHeight: 0.98,
          letterSpacing: "-0.045em",
          textTransform: "uppercase",
          position: "relative",
        }}
      >
        {lines.map((l) => (
          <div key={l}>{l}</div>
        ))}
        <div style={{ position: "absolute", inset: -10, background: "repeating-linear-gradient(118deg, rgba(255,255,255,0) 0 13px, rgba(255,255,255,0.28) 13px 15px, rgba(255,255,255,0) 15px 31px, rgba(255,255,255,0.18) 31px 32px)" }} />
      </div>
    </div>
  );
};

export const Icon: React.FC<{ kind: "invoice" | "contract" | "hiring" | "tick" | "cross"; color: string; s?: number }> = ({ kind, color, s = 48 }) => (
  <svg width={s} height={s} viewBox="0 0 48 48" style={{ display: "block", flexShrink: 0 }}>
    {kind === "invoice" ? (
      <>
        <path d="M 10 4 H 38 V 44 L 33 40 L 28 44 L 24 40 L 20 44 L 15 40 L 10 44 Z" fill="none" stroke={color} strokeWidth={4} strokeLinejoin="round" />
        <path d="M 16 14 H 32 M 16 22 H 32 M 16 30 H 26" stroke={color} strokeWidth={4} strokeLinecap="round" />
      </>
    ) : kind === "contract" ? (
      <>
        <path d="M 10 4 H 30 L 38 12 V 44 H 10 Z" fill="none" stroke={color} strokeWidth={4} strokeLinejoin="round" />
        <path d="M 16 18 H 32 M 16 26 H 32 M 15 36 Q 20 30 24 36 T 33 35" stroke={color} strokeWidth={4} strokeLinecap="round" fill="none" />
      </>
    ) : kind === "hiring" ? (
      <>
        <circle cx={24} cy={16} r={9} fill="none" stroke={color} strokeWidth={4} />
        <path d="M 8 44 Q 8 28 24 28 Q 40 28 40 44" fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" />
      </>
    ) : kind === "tick" ? (
      <>
        <circle cx={24} cy={24} r={22} fill={color} />
        <path d="M 13 25 L 21 33 L 36 16" fill="none" stroke="#FFFFFF" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
      </>
    ) : (
      <>
        <circle cx={24} cy={24} r={22} fill={color} />
        <path d="M 15 15 L 33 33 M 33 15 L 15 33" stroke="#FFFFFF" strokeWidth={5.5} strokeLinecap="round" />
      </>
    )}
  </svg>
);

export const EffectRow: React.FC<{ y: number; w: number; icon: "invoice" | "contract" | "hiring"; name: string; p: number; color?: string; o?: number }> = ({ y, w, icon, name, p, color = NL.red, o = 1 }) => (
  <div style={abs(18, y, w - 36, 70, { display: "flex", alignItems: "center", gap: 14, opacity: o })}>
    <Icon kind={icon} color={p > 0.02 ? color : NL.inkFaint} s={46} />
    <span style={{ width: 200, fontFamily: FONT.ui, fontWeight: 760, fontSize: 32, color: p > 0.02 ? NL.ink : NL.inkFaint, letterSpacing: "-0.015em", whiteSpace: "nowrap" }}>{name}</span>
    <span style={{ flex: 1, height: 30, background: "#ECEDEF", borderRadius: 6, overflow: "hidden", display: "flex", gap: 4 }}>
      {Array.from({ length: 8 }, (_, i) => (
        <span key={i} style={{ flex: 1, background: clamp(p * 8 - i, 0, 1) > 0.5 ? color : "transparent", borderRadius: 3 }} />
      ))}
    </span>
  </div>
);

export const DomainRow: React.FC<{ y: number; w: number; domain: string; p: number; size?: number }> = ({ y, w, domain, p, size = 34 }) => (
  <div style={abs(18, y, w - 36, 64, { display: "flex", alignItems: "center", gap: 16, borderBottom: `2px solid ${NL.ink}` })}>
    <div style={{ transform: `scale(${0.4 + 0.6 * clamp(p, 0, 1.1)})`, opacity: clamp(p * 3, 0, 1) }}>
      <Icon kind="tick" color={NL.green} s={46} />
    </div>
    <span style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: size, color: p > 0.05 ? NL.ink : NL.inkFaint, letterSpacing: "-0.02em" }}>{domain}</span>
  </div>
);

export const WarmBar: React.FC<{ x: number; y: number; w: number; days: string[]; p: number }> = ({ x, y, w, days, p }) => {
  const n = days.length;
  const seg = w / n;
  return (
    <div style={abs(x, y, w, 110)}>
      <div style={abs(0, 0, w, 36, { background: "#E7E9EA", borderRadius: 18, overflow: "hidden" })}>
        <div style={abs(0, 0, w * clamp(p, 0, 1), 36, { background: `linear-gradient(90deg, #F2C14E 0%, ${NL.green} 100%)`, backgroundSize: `${w}px 36px`, borderRadius: 18 })} />
      </div>
      {days.map((d, i) => {
        const on = p >= (i + 0.5) / n;
        return (
          <div key={d} style={abs(i * seg, 48, seg, 50, { textAlign: "center", fontFamily: FONT.ui, fontWeight: on ? 760 : 600, fontSize: 28, color: on ? NL.ink : NL.inkFaint })}>
            {d}
          </div>
        );
      })}
    </div>
  );
};

export const ReplySlip: React.FC<{ name: string; initials: string; subject: string; body: string; w: number; tint?: string }> = ({ name, initials, subject, body, w, tint = NL.green }) => (
  <div style={{ width: w, background: "#FFFFFF", borderRadius: 22, padding: "24px 28px 28px", boxSizing: "border-box", boxShadow: "14px 22px 34px rgba(12,18,28,0.32), 2px 3px 6px rgba(12,18,28,0.16)", borderLeft: `14px solid ${tint}` }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <div style={{ width: 70, height: 70, borderRadius: 35, background: tint, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 760, fontSize: 30 }}>{initials}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: FONT.ui, fontWeight: 780, fontSize: 36, color: NL.ink, letterSpacing: "-0.02em" }}>{name}</div>
        <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 26, color: NL.inkSoft, whiteSpace: "nowrap" }}>{subject}</div>
      </div>
    </div>
    <div style={{ marginTop: 16, fontFamily: FONT.ui, fontWeight: 650, fontSize: 40, lineHeight: 1.2, color: NL.ink, letterSpacing: "-0.02em" }}>{body}</div>
  </div>
);

export const Pill: React.FC<{ text: string; color: string; p?: number; size?: number }> = ({ text, color, p = 1, size = 28 }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, background: color, color: "#FFFFFF", borderRadius: 999, padding: "8px 18px 10px", fontFamily: FONT.ui, fontWeight: 760, fontSize: size, letterSpacing: "-0.01em", transform: `scale(${0.5 + 0.5 * clamp(p, 0, 1.1)})`, opacity: clamp(p * 3, 0, 1), whiteSpace: "nowrap" }}>{text}</span>
);

export const BrandLogo: React.FC<{ width?: number; variant?: "white" | "color" }> = ({ width = 380, variant = "color" }) => <Img src={staticFile(`logos/mailinfra-logo-${variant}.svg`)} style={{ width, display: "block" }} />;

export const Talker: React.FC<{ x: number; y: number; w: number; lines: string[]; swing: number; bg?: string; size?: number }> = ({ x, y, w, lines, swing, bg = NL.yellow, size = 116 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, transformOrigin: "50% 0", transform: `rotate(${swing}deg)` }}>
    <div style={abs(w / 2 - 70, -40, 20, 70, { background: "rgba(200,215,225,0.7)", borderRadius: 4 })} />
    <div style={abs(w / 2 + 50, -40, 20, 70, { background: "rgba(200,215,225,0.7)", borderRadius: 4 })} />
    <div style={{ position: "relative", background: bg, borderRadius: 18, padding: "26px 40px 34px", boxShadow: "16px 26px 36px rgba(16,20,28,0.36)", border: `6px solid ${NL.ink}` }}>
      {lines.map((l) => (
        <div key={l} style={{ fontFamily: FONT.display, fontWeight: 780, fontSize: size, lineHeight: `${size * 0.97}px`, letterSpacing: "-0.055em", color: NL.ink }}>
          {l}
        </div>
      ))}
    </div>
  </div>
);

export const Scissors: React.FC<{ s?: number; color?: string }> = ({ s = 70, color = NL.ink }) => (
  <svg width={s} height={s} viewBox="0 0 48 48">
    <circle cx={10} cy={14} r={7} fill="none" stroke={color} strokeWidth={4} />
    <circle cx={10} cy={34} r={7} fill="none" stroke={color} strokeWidth={4} />
    <path d="M 16 18 L 44 36 M 16 30 L 44 12" stroke={color} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const LabelCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1236 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ background: NL.ink, borderRadius: 16, padding: "8px 30px 14px", boxShadow: "10px 16px 30px rgba(0,0,0,0.3)" }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 640, fontSize: 60, lineHeight: 1.16, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? "#FFFFFF" : "rgba(255,255,255,0.4)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
