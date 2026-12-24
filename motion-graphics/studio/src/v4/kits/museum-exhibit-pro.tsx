import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const MX = {
  wall: "#2A2420",
  wallDeep: "#16120F",
  stone: "#1B1714",
  white: "#F2EFE9",
  whiteDeep: "#D9D4CB",
  oak: "#D8C19C",
  oakDeep: "#AE8F63",
  walnut: "#5A3B24",
  walnutDeep: "#3A2414",
  brass: "#C9A15A",
  brassDeep: "#8A672C",
  brassLit: "#F3DA9C",
  velvet: "#8A1E2C",
  velvetDeep: "#4C0F18",
  card: "#F8F4EA",
  ink: "#1A1817",
  inkSoft: "#5A554F",
  inkFaint: "#A49E95",
  spam: "#D2382A",
  spamDeep: "#93231A",
  safe: "#1F8A55",
  safeDeep: "#135C38",
  slate: "#1E2631",
  light: "255,233,196",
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

export const shakeAt = (f: number, t: number, amp: number, len = 14) => {
  if (f < t || f > t + len) return { x: 0, y: 0, r: 0 };
  const k = Math.exp(-(f - t) / (len / 3));
  return { x: Math.sin((f - t) * 2.3) * amp * k, y: Math.cos((f - t) * 2.9) * amp * 0.7 * k, r: Math.sin((f - t) * 1.7) * amp * 0.03 * k };
};

export const World: React.FC<{ cam: Cam; shake?: { x: number; y: number; r: number }; bg?: string; children?: ReactNode }> = ({ cam, shake = { x: 0, y: 0, r: 0 }, bg = MX.wallDeep, children }) => (
  <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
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

const rgba = (c: string, a: number) => `rgba(${c},${a})`;

export const DarkWall: React.FC<{ x0: number; x1: number; y0: number; y1: number }> = ({ x0, x1, y0, y1 }) => (
  <>
    <div style={abs(x0, y0, x1 - x0, y1 - y0, { background: `linear-gradient(180deg, #1C1815 0%, ${MX.wall} 40%, #221D19 100%)` })} />
    <div
      style={abs(x0, y0, x1 - x0, y1 - y0, {
        backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.018) 0px, rgba(255,255,255,0.018) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 9px)",
      })}
    />
    <div style={abs(x0, y1 - 40, x1 - x0, 40, { background: "#120F0D", borderTop: "2px solid rgba(255,230,190,0.12)" })} />
  </>
);

export const WhiteWall: React.FC<{ x0: number; x1: number; y0: number; y1: number }> = ({ x0, x1, y0, y1 }) => (
  <>
    <div style={abs(x0, y0, x1 - x0, y1 - y0, { background: `linear-gradient(180deg, #E4E0D8 0%, ${MX.white} 30%, #ECE8E1 80%, #DDD8CF 100%)` })} />
    <div style={abs(x0, y1 - 36, x1 - x0, 36, { background: "#E9E5DE", borderTop: "3px solid #CFC9BF" })} />
  </>
);

export const Floor: React.FC<{ x0: number; x1: number; y0: number; y1: number; tone: "stone" | "oak" }> = ({ x0, x1, y0, y1, tone }) =>
  tone === "stone" ? (
    <>
      <div style={abs(x0, y0, x1 - x0, y1 - y0, { background: `linear-gradient(180deg, #2A231E 0%, ${MX.stone} 40%, #0F0C0A 100%)` })} />
      <div style={abs(x0, y0, x1 - x0, y1 - y0, { backgroundImage: "repeating-linear-gradient(90deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 318px, rgba(255,230,190,0.07) 318px, rgba(255,230,190,0.07) 322px)" })} />
    </>
  ) : (
    <>
      <div style={abs(x0, y0, x1 - x0, y1 - y0, { background: `linear-gradient(180deg, #E3CFAE 0%, ${MX.oak} 30%, ${MX.oakDeep} 100%)` })} />
      <div style={abs(x0, y0, x1 - x0, y1 - y0, { backgroundImage: "repeating-linear-gradient(180deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 86px, rgba(90,60,30,0.16) 86px, rgba(90,60,30,0.16) 89px)" })} />
      <div style={abs(x0, y0, x1 - x0, y1 - y0, { backgroundImage: "repeating-linear-gradient(90deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 420px, rgba(90,60,30,0.1) 420px, rgba(90,60,30,0.1) 423px)" })} />
    </>
  );

export const Track: React.FC<{ x0: number; x1: number; y: number; heads: number[]; tone?: "dark" | "white" }> = ({ x0, x1, y, heads, tone = "white" }) => {
  const body = tone === "white" ? "#2B2B2E" : "#0E0C0B";
  return (
    <>
      <div style={abs(x0, y, x1 - x0, 18, { background: body, borderBottom: "2px solid rgba(255,255,255,0.1)" })} />
      {heads.map((hx, i) => (
        <div key={i} style={abs(hx - 30, y + 14, 60, 120)}>
          <div style={abs(24, 0, 12, 40, { background: body })} />
          <div style={abs(4, 30, 52, 84, { background: `linear-gradient(90deg, #3C3C40, ${body})`, borderRadius: "10px 10px 22px 22px", transform: "rotate(-18deg)", transformOrigin: "50% 0" })} />
        </div>
      ))}
    </>
  );
};

export const Beam: React.FC<{ sx: number; sy: number; tx: number; ty: number; tw: number; on: number; spread?: number; strength?: number }> = ({ sx, sy, tx, ty, tw, on, spread = 30, strength = 0.2 }) => {
  if (on <= 0.001) return null;
  const x0 = Math.min(sx - spread, tx - tw / 2) - 4;
  const x1 = Math.max(sx + spread, tx + tw / 2) + 4;
  const w = x1 - x0;
  const h = ty - sy;
  const pts = `${sx - spread - x0}px 0px, ${sx + spread - x0}px 0px, ${tx + tw / 2 - x0}px ${h}px, ${tx - tw / 2 - x0}px ${h}px`;
  return (
    <div
      style={abs(x0, sy, w, h, {
        clipPath: `polygon(${pts})`,
        background: `linear-gradient(180deg, ${rgba(MX.light, strength * on)} 0%, ${rgba(MX.light, strength * 0.45 * on)} 60%, ${rgba(MX.light, strength * 0.1 * on)} 100%)`,
        mixBlendMode: "screen",
      })}
    />
  );
};

export const Pool: React.FC<{ x: number; y: number; rx: number; ry: number; on: number; strength?: number; blend?: "screen" | "normal" | "soft-light" }> = ({ x, y, rx, ry, on, strength = 0.32, blend = "screen" }) =>
  on <= 0.001 ? null : (
    <div style={abs(x - rx, y - ry, rx * 2, ry * 2, { background: `radial-gradient(ellipse at 50% 50%, ${rgba(MX.light, strength * on)} 0%, ${rgba(MX.light, strength * 0.4 * on)} 45%, ${rgba(MX.light, 0)} 72%)`, mixBlendMode: blend })} />
  );

export const Shade: React.FC<{ x: number; y: number; w: number; h: number; a: number; r?: number }> = ({ x, y, w, h, a, r = 0 }) => (
  <div style={abs(x, y, w, h, { background: `rgba(10,8,6,${a})`, borderRadius: r })} />
);

export const WallLettering: React.FC<{ x: number; y: number; small: string; big: string; color: string; bigSize?: number; smallSize?: number; p?: number; shadow?: string }> = ({ x, y, small, big, color, bigSize = 160, smallSize = 78, p = 1, shadow = "rgba(0,0,0,0.45)" }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
    <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: smallSize, lineHeight: 1, color, textShadow: `4px 6px 8px ${shadow}`, marginLeft: 6 }}>{small}</div>
    <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: bigSize, lineHeight: 0.98, letterSpacing: "-0.05em", color, textShadow: `5px 8px 10px ${shadow}`, whiteSpace: "nowrap" }}>{big}</div>
  </div>
);

export const GlassCase: React.FC<{ w: number; h: number; back: string; lit?: number; cap?: string; children?: ReactNode }> = ({ w, h, back, lit = 1, cap = "#0E0C0B", children }) => (
  <div style={abs(0, 0, w, h)}>
    <div style={abs(0, 0, w, h, { background: back, overflow: "hidden" })}>
      <div style={abs(0, 0, w, h, { background: `radial-gradient(ellipse 70% 60% at 38% 20%, ${rgba(MX.light, 0.22)} 0%, ${rgba(MX.light, 0)} 70%)` })} />
      {children}
      <div style={abs(0, 0, w, h, { background: `rgba(8,6,5,${(1 - lit) * 0.62})` })} />
    </div>
    <div style={abs(0, 0, w, h, { background: "linear-gradient(112deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0) 16%, rgba(255,255,255,0.13) 19%, rgba(255,255,255,0.03) 25%, rgba(255,255,255,0) 31%, rgba(255,255,255,0) 64%, rgba(255,255,255,0.07) 67%, rgba(255,255,255,0) 71%)" })} />
    <div style={abs(0, 0, w, h, { boxShadow: "inset 0 0 0 4px rgba(225,240,250,0.42), inset 10px 0 18px rgba(225,240,250,0.08), inset -10px 0 18px rgba(225,240,250,0.08)" })} />
    <div style={abs(-10, -24, w + 20, 26, { background: `linear-gradient(180deg, #3A332D, ${cap})`, borderRadius: 4, boxShadow: "0 6px 10px rgba(0,0,0,0.35)" })} />
  </div>
);

export const Plinth: React.FC<{ w: number; h: number; tone: "dark" | "white"; children?: ReactNode }> = ({ w, h, tone, children }) => (
  <div style={abs(0, 0, w, h)}>
    <div style={abs(14, 20, w, h, { background: tone === "dark" ? "rgba(0,0,0,0.5)" : "rgba(80,66,48,0.16)", filter: "blur(16px)" })} />
    <div
      style={abs(0, 0, w, h, {
        background: tone === "dark" ? "linear-gradient(92deg, #3B332D 0%, #2A241F 55%, #1D1916 100%)" : "linear-gradient(92deg, #FFFFFF 0%, #F3F0EA 50%, #DDD8CF 100%)",
        boxShadow: tone === "dark" ? "inset 0 6px 0 rgba(255,230,190,0.16)" : "inset 0 6px 0 rgba(255,255,255,0.9), inset 0 -40px 40px rgba(120,100,70,0.08)",
      })}
    />
    {children}
  </div>
);

export const Plaque: React.FC<{ w: number; h: number; children?: ReactNode; tone?: "card" | "brass" }> = ({ w, h, children, tone = "card" }) => (
  <div
    style={abs(0, 0, w, h, {
      background: tone === "card" ? `linear-gradient(160deg, #FFFDF6 0%, ${MX.card} 60%, #ECE6D8 100%)` : `linear-gradient(160deg, ${MX.brassLit} 0%, ${MX.brass} 45%, ${MX.brassDeep} 100%)`,
      borderRadius: 6,
      boxShadow: "10px 14px 22px rgba(0,0,0,0.38), inset 0 0 0 2px rgba(0,0,0,0.06)",
      overflow: "hidden",
    })}
  >
    {children}
  </div>
);

export const PlaqueRow: React.FC<{ x: number; y: number; w: number; label: string; value: ReactNode; read: number; size?: number; labelW?: number; accent?: string }> = ({ x, y, w, label, value, read, size = 40, labelW = 170, accent = MX.brass }) => (
  <div style={abs(x, y, w, size * 1.45, { display: "flex", alignItems: "center" })}>
    <div style={abs(-14, 2, (w + 28) * read, size * 1.45 - 4, { background: "rgba(243,206,120,0.42)", borderRadius: 6 })} />
    <div style={abs(-14, 0, 6, size * 1.45, { background: accent, opacity: read })} />
    <div style={{ position: "relative", width: labelW, fontFamily: FONT.display, fontWeight: 500, fontSize: size * 0.82, color: MX.inkSoft, letterSpacing: "-0.01em" }}>{label}</div>
    <div style={{ position: "relative", fontFamily: FONT.display, fontWeight: 680, fontSize: size, color: MX.ink, letterSpacing: "-0.03em", display: "flex", alignItems: "center", gap: 14 }}>{value}</div>
  </div>
);

export const Tag: React.FC<{ text: string; color: string; p?: number; size?: number; ink?: string; rot?: number }> = ({ text, color, p = 1, size = 32, ink = "#FFFFFF", rot = 0 }) => (
  <span
    style={{
      display: "inline-block",
      background: color,
      color: ink,
      fontFamily: FONT.display,
      fontWeight: 720,
      fontSize: size,
      letterSpacing: "-0.02em",
      padding: `${size * 0.14}px ${size * 0.5}px ${size * 0.2}px`,
      borderRadius: size * 0.3,
      transform: `scale(${p}) rotate(${rot}deg)`,
      transformOrigin: "0 50%",
      opacity: Math.min(1, p * 2),
      whiteSpace: "nowrap",
      boxShadow: "4px 6px 10px rgba(0,0,0,0.22)",
    }}
  >
    {text}
  </span>
);

const crushPath = (seed: string, amt: number) => {
  const pts: [number, number][] = [];
  const perim: [number, number][] = [];
  for (let i = 0; i < 6; i++) perim.push([i * 20, 0]);
  for (let i = 1; i < 4; i++) perim.push([100, i * 16.5]);
  for (let i = 5; i >= 0; i--) perim.push([i * 20, 66]);
  for (let i = 3; i > 0; i--) perim.push([0, i * 16.5]);
  perim.forEach(([x, y], i) => {
    const dx = 50 - x;
    const dy = 33 - y;
    const len = Math.hypot(dx, dy) || 1;
    const k = random(`${seed}-c${i}`) * amt * 14;
    pts.push([x + (dx / len) * k + (random(`${seed}-j${i}`) - 0.5) * amt * 5, y + (dy / len) * k + (random(`${seed}-k${i}`) - 0.5) * amt * 5]);
  });
  return pts;
};

export const Envelope: React.FC<{ w: number; seed?: string; crushed?: number; paper?: string; stroke?: string; mark?: string; glow?: number }> = ({ w, seed = "e", crushed = 0, paper = "#F6F1E6", stroke = "rgba(40,30,20,0.55)", mark, glow = 0 }) => {
  const h = (w * 66) / 100;
  if (crushed <= 0) {
    return (
      <svg width={w} height={h} viewBox="-2 -2 104 70" style={{ display: "block", overflow: "visible", filter: glow > 0 ? `drop-shadow(0 0 ${18 * glow}px rgba(255,200,110,${0.9 * glow}))` : undefined }}>
        <rect x={0} y={0} width={100} height={66} rx={3} fill={paper} stroke={stroke} strokeWidth={1.6} />
        <path d="M0 4 L50 40 L100 4" fill="none" stroke={stroke} strokeWidth={1.8} strokeLinejoin="round" />
        <path d="M0 66 L38 32 M100 66 L62 32" fill="none" stroke={stroke} strokeWidth={1.2} opacity={0.6} />
        {mark ? <rect x={76} y={8} width={16} height={12} rx={1.5} fill={mark} /> : null}
      </svg>
    );
  }
  const pts = crushPath(seed, crushed);
  const d = `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L")} Z`;
  const fx = 50 + (random(`${seed}-fx`) - 0.5) * 14;
  const fy = 36 + (random(`${seed}-fy`) - 0.5) * 10;
  const c1 = [random(`${seed}-a`) * 100, random(`${seed}-b`) * 66];
  const c2 = [random(`${seed}-c`) * 100, random(`${seed}-d`) * 66];
  return (
    <svg width={w} height={h} viewBox="-2 -2 104 70" style={{ display: "block", overflow: "visible" }}>
      <path d={d} fill={paper} stroke={stroke} strokeWidth={1.6} strokeLinejoin="round" />
      <path d={`M${pts[1]![0]} ${pts[1]![1]} L${fx} ${fy} L${pts[4]![0]} ${pts[4]![1]}`} fill="none" stroke={stroke} strokeWidth={1.6} strokeLinejoin="round" />
      <path d={`M${c1[0]} ${c1[1]} L${fx} ${fy} L${c2[0]} ${c2[1]}`} fill="none" stroke="rgba(40,30,20,0.28)" strokeWidth={1.2} />
      <path d={`M${pts[0]![0]} ${pts[0]![1]} L${c1[0]} ${c1[1]} L${fx} ${fy} Z`} fill="rgba(40,30,20,0.12)" />
      <path d={`M${pts[9]![0]} ${pts[9]![1]} L${c2[0]} ${c2[1]} L${fx} ${fy} Z`} fill="rgba(255,255,255,0.35)" />
      {mark ? <rect x={74} y={9} width={15} height={11} rx={1.5} fill={mark} transform={`rotate(${(random(`${seed}-r`) - 0.5) * 20} 80 14)`} /> : null}
    </svg>
  );
};

export const SpamFolder: React.FC<{ w: number; h: number; stuffed?: number; seed?: string }> = ({ w, h, stuffed = 9, seed = "sf" }) => {
  const tabW = w * 0.34;
  const items = Array.from({ length: stuffed }, (_, i) => {
    const u = i / Math.max(1, stuffed - 1);
    return { x: w * 0.04 + u * w * 0.78 + (random(`${seed}x${i}`) - 0.5) * 30, y: -h * 0.12 - random(`${seed}y${i}`) * h * 0.22, r: (random(`${seed}r${i}`) - 0.5) * 50, s: 0.24 + random(`${seed}s${i}`) * 0.1 };
  });
  return (
    <div style={abs(0, 0, w, h)}>
      <div style={abs(10, -h * 0.1, tabW, h * 0.16, { background: MX.spamDeep, borderRadius: "14px 14px 0 0" })} />
      <div style={abs(0, 0, w, h, { background: `linear-gradient(180deg, #A82A1F, ${MX.spamDeep})`, borderRadius: "0 12px 12px 12px" })} />
      {items.map((it, i) => (
        <div key={i} style={{ position: "absolute", left: it.x, top: it.y, transform: `rotate(${it.r}deg)` }}>
          <Envelope w={w * it.s} seed={`${seed}e${i}`} crushed={0.8} mark={i % 3 === 0 ? MX.spam : undefined} />
        </div>
      ))}
      <div
        style={abs(-6, h * 0.22, w + 12, h * 0.78, {
          background: `linear-gradient(170deg, #E04A3B 0%, ${MX.spam} 45%, #B02B20 100%)`,
          borderRadius: 12,
          boxShadow: "0 -6px 12px rgba(0,0,0,0.25), inset 0 3px 0 rgba(255,255,255,0.25)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        })}
      >
        <div style={{ fontFamily: FONT.display, fontWeight: 820, fontSize: h * 0.44, letterSpacing: "-0.05em", color: "#FFF4EE", textShadow: "3px 4px 0 rgba(90,10,5,0.35)" }}>SPAM</div>
      </div>
    </div>
  );
};

export const Thread: React.FC<{ x: number; y0: number; y1: number }> = ({ x, y0, y1 }) => <div style={abs(x, y0, 2, y1 - y0, { background: "rgba(240,230,210,0.32)" })} />;

export const Stamp: React.FC<{ text: string; p: number; color?: string; rot?: number; size?: number }> = ({ text, p, color = MX.spam, rot = -10, size = 70 }) => {
  if (p <= 0) return null;
  const s = 1 + (1 - Math.min(1, p)) * 0.9;
  return (
    <div
      style={{
        display: "inline-block",
        border: `${size * 0.09}px solid ${color}`,
        borderRadius: size * 0.16,
        padding: `${size * 0.02}px ${size * 0.26}px ${size * 0.08}px`,
        fontFamily: FONT.display,
        fontWeight: 860,
        fontSize: size,
        letterSpacing: "-0.03em",
        color,
        transform: `rotate(${rot}deg) scale(${s})`,
        opacity: Math.min(1, p * 2.4),
        mixBlendMode: "multiply",
        background: "rgba(255,255,255,0.05)",
      }}
    >
      {text}
    </div>
  );
};

export const Invoice: React.FC<{ w: number; stamp: number; seed?: string; to?: string; rot?: number }> = ({ w, stamp, seed = "i", to = "Kestrel", rot = -12 }) => {
  const h = w * 1.32;
  const bar = (y: number, bw: number, a = 0.18) => <div style={abs(w * 0.1, y, w * bw, w * 0.035, { background: `rgba(30,25,20,${a})`, borderRadius: 3 })} />;
  return (
    <div style={abs(0, 0, w, h, { background: "linear-gradient(165deg, #FFFDF7 0%, #F1EBDD 100%)", boxShadow: "8px 12px 18px rgba(0,0,0,0.45)", borderRadius: 4 })}>
      <div style={abs(w * 0.1, w * 0.08, w * 0.8, w * 0.17, { fontFamily: FONT.display, fontWeight: 760, fontSize: w * 0.15, letterSpacing: "-0.04em", color: MX.ink })}>Invoice</div>
      <div style={abs(w * 0.1, w * 0.27, w * 0.8, w * 0.1, { fontFamily: FONT.display, fontWeight: 560, fontSize: w * 0.075, color: MX.inkSoft })}>Willowrig to {to}</div>
      <div style={abs(w * 0.1, w * 0.42, w * 0.8, 3, { background: "rgba(30,25,20,0.5)" })} />
      {bar(w * 0.5, 0.62)}
      {bar(w * 0.6, 0.48)}
      {bar(w * 0.7, 0.56)}
      {bar(w * 0.8, 0.4)}
      <div style={abs(w * 0.1, w * 0.97, w * 0.8, 3, { background: "rgba(30,25,20,0.5)" })} />
      <div style={abs(w * 0.1, w * 1.04, w * 0.5, w * 0.1, { fontFamily: FONT.display, fontWeight: 700, fontSize: w * 0.08, color: MX.ink })}>Amount due</div>
      <div style={abs(w * 0.62, w * 1.06, w * 0.28, w * 0.05, { background: "rgba(30,25,20,0.55)", borderRadius: 3 })} />
      <div style={abs(w * 0.45, -w * 0.05, w * 0.1, w * 0.1, { background: `radial-gradient(circle at 35% 35%, ${MX.brassLit}, ${MX.brassDeep})`, borderRadius: "50%", boxShadow: "2px 3px 4px rgba(0,0,0,0.4)" })} />
      <div style={abs(0, w * 0.38, w, w * 0.6, { display: "flex", alignItems: "center", justifyContent: "center" })}>
        <Stamp text="SPAM" p={stamp} size={w * 0.24} rot={rot + (random(`${seed}rot`) - 0.5) * 6} />
      </div>
    </div>
  );
};

export const VelvetRope: React.FC<{ posts: number[]; top: number; base: number; sag?: number; thick?: number; drop?: number[] }> = ({ posts, top, base, sag = 70, thick = 26, drop = [] }) => {
  const x0 = Math.min(...posts) - 60;
  const x1 = Math.max(...posts) + 60;
  const ropeY = top + 40;
  const paths = posts.slice(0, -1).map((px, i) => {
    const nx = posts[i + 1]!;
    const d = drop[i] ?? 0;
    return `M${px - x0} ${ropeY - top} Q${(px + nx) / 2 - x0} ${ropeY - top + sag * 2 + d} ${nx - x0} ${ropeY - top}`;
  });
  return (
    <div style={abs(x0, top - 20, x1 - x0, base - top + 60)}>
      <svg width={x1 - x0} height={base - top + 60} viewBox={`0 -20 ${x1 - x0} ${base - top + 60}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="rope" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#C2384A" />
            <stop offset="0.5" stopColor={MX.velvet} />
            <stop offset="1" stopColor={MX.velvetDeep} />
          </linearGradient>
          <linearGradient id="post" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={MX.brassLit} />
            <stop offset="0.45" stopColor={MX.brass} />
            <stop offset="1" stopColor={MX.brassDeep} />
          </linearGradient>
        </defs>
        {paths.map((d, i) => (
          <g key={i}>
            <path d={d} fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={thick} transform="translate(10 18)" strokeLinecap="round" />
            <path d={d} fill="none" stroke="url(#rope)" strokeWidth={thick} strokeLinecap="round" />
            <path d={d} fill="none" stroke="rgba(255,190,200,0.35)" strokeWidth={thick * 0.18} transform={`translate(0 ${-thick * 0.22})`} strokeLinecap="round" />
          </g>
        ))}
        {posts.map((px, i) => (
          <g key={`p${i}`} transform={`translate(${px - x0} 0)`}>
            <rect x={-13} y={ropeY - top} width={26} height={base - ropeY} fill="url(#post)" />
            <circle cx={0} cy={ropeY - top - 8} r={26} fill="url(#post)" />
            <ellipse cx={0} cy={base - top} rx={70} ry={20} fill="url(#post)" />
            <ellipse cx={12} cy={base - top + 16} rx={80} ry={14} fill="rgba(0,0,0,0.3)" />
          </g>
        ))}
      </svg>
    </div>
  );
};

export const Cloche: React.FC<{ w: number; h: number }> = ({ w, h }) => {
  const r = w / 2;
  const d = `M0 ${h} L0 ${r} A${r} ${r} 0 0 1 ${w} ${r} L${w} ${h} Z`;
  return (
    <svg width={w} height={h + 40} viewBox={`0 -40 ${w} ${h + 40}`} style={{ display: "block", overflow: "visible" }}>
      <path d={d} fill="rgba(215,235,245,0.12)" stroke="rgba(235,248,255,0.75)" strokeWidth={5} />
      <path d={`M${w * 0.14} ${h * 0.9} L${w * 0.14} ${r * 0.95} A${r * 0.86} ${r * 0.86} 0 0 1 ${w * 0.42} ${r * 0.18}`} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={14} strokeLinecap="round" />
      <path d={`M${w * 0.86} ${h * 0.86} L${w * 0.86} ${r * 1.05}`} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={8} strokeLinecap="round" />
      <ellipse cx={r} cy={-14} rx={36} ry={26} fill={MX.brass} stroke={MX.brassDeep} strokeWidth={3} />
      <rect x={r - 14} y={-2} width={28} height={10} fill={MX.brassDeep} />
      <rect x={-10} y={h - 12} width={w + 20} height={22} rx={4} fill={MX.brass} stroke={MX.brassDeep} strokeWidth={2} />
    </svg>
  );
};

export const BrassSeal: React.FC<{ d: number; top: string; main: string }> = ({ d, top, main }) => (
  <div style={abs(0, 0, d, d, { borderRadius: "50%", background: `radial-gradient(circle at 34% 28%, ${MX.brassLit} 0%, ${MX.brass} 42%, ${MX.brassDeep} 100%)`, boxShadow: "14px 20px 28px rgba(60,40,10,0.45), inset 0 0 0 10px rgba(110,80,30,0.35), inset 0 0 0 16px rgba(255,235,180,0.35)" })}>
    <div style={abs(d * 0.1, d * 0.1, d * 0.8, d * 0.8, { borderRadius: "50%", border: `3px solid rgba(90,60,20,0.5)` })} />
    <div style={abs(0, d * 0.25, d, d * 0.12, { textAlign: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: d * 0.075, letterSpacing: "0.14em", color: "rgba(80,55,15,0.85)", textTransform: "uppercase" })}>{top}</div>
    <div style={abs(0, d * 0.4, d, d * 0.2, { textAlign: "center", fontFamily: FONT.display, fontWeight: 780, fontSize: d * 0.135, letterSpacing: "-0.04em", color: "#4A3008", textShadow: "0 2px 0 rgba(255,240,200,0.55)" })}>{main}</div>
    <div style={abs(d * 0.3, d * 0.66, d * 0.4, 3, { background: "rgba(80,55,15,0.55)" })} />
    <div style={abs(d * 0.46, d * 0.7, d * 0.08, d * 0.08, { transform: "rotate(45deg)", background: "rgba(80,55,15,0.6)" })} />
  </div>
);

export const Cushion: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <div style={abs(0, 0, w, h, { borderRadius: `${h * 0.5}px ${h * 0.5}px ${h * 0.3}px ${h * 0.3}px`, background: `radial-gradient(ellipse 60% 70% at 40% 30%, #B0303F 0%, ${MX.velvet} 50%, ${MX.velvetDeep} 100%)`, boxShadow: "10px 16px 22px rgba(0,0,0,0.35)" })}>
    {[0.06, 0.94].map((u, i) => (
      <div key={i} style={abs(w * u - 14, h * 0.55, 28, h * 0.6, { background: `linear-gradient(180deg, ${MX.brassLit}, ${MX.brassDeep})`, borderRadius: "40% 40% 10% 10%" })} />
    ))}
  </div>
);

export const ReplyFrame: React.FC<{ w: number; h: number; name: string; initials: string; org: string; subject: string; body: string; p?: number }> = ({ w, h, name, initials, org, subject, body, p = 1 }) => {
  const b = 34;
  return (
    <div style={abs(0, 0, w, h, { background: `linear-gradient(135deg, ${MX.brassLit} 0%, ${MX.brass} 30%, ${MX.brassDeep} 60%, ${MX.brass} 100%)`, boxShadow: "18px 26px 40px rgba(60,40,10,0.42)", borderRadius: 4 })}>
      <div style={abs(10, 10, w - 20, h - 20, { boxShadow: "inset 0 0 0 4px rgba(90,60,20,0.5), inset 0 0 0 9px rgba(255,236,180,0.35)" })} />
      <div style={abs(b, b, w - b * 2, h - b * 2, { background: "#EFE8DA", boxShadow: "inset 6px 8px 14px rgba(0,0,0,0.25)" })}>
        <div style={abs(30, 30, w - b * 2 - 60, h - b * 2 - 60, { background: "#FFFFFF", boxShadow: "4px 6px 10px rgba(0,0,0,0.18)", borderRadius: 10, overflow: "hidden" })}>
          <div style={abs(0, 0, w, 10, { background: MX.safe })} />
          <div style={abs(36, 44, 96, 96, { borderRadius: "50%", background: MX.safe, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: 40 })}>{initials}</div>
          <div style={abs(152, 44, 560, 50, { fontFamily: FONT.display, fontWeight: 700, fontSize: 46, color: MX.ink, letterSpacing: "-0.03em" })}>{name}</div>
          <div style={abs(152, 98, 560, 40, { fontFamily: FONT.display, fontWeight: 500, fontSize: 34, color: MX.inkSoft })}>{org}</div>
          <div style={abs(36, 168, w - b * 2 - 132, 44, { fontFamily: FONT.display, fontWeight: 560, fontSize: 36, color: MX.inkSoft, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" })}>{subject}</div>
          <div style={abs(36, 222, w - b * 2 - 132, 3, { background: "rgba(0,0,0,0.1)" })} />
          <div style={abs(36, 246, w - b * 2 - 132, 200, { fontFamily: FONT.display, fontWeight: 700, fontSize: 92, lineHeight: 1.02, letterSpacing: "-0.045em", color: MX.ink, whiteSpace: "pre-line", opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 30}px)` })}>{body}</div>
        </div>
      </div>
    </div>
  );
};

export const HangSign: React.FC<{ w: number; h: number; text: string[]; swing?: number; p?: number }> = ({ w, h, text, swing = 0, p = 1 }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: w, transformOrigin: "50% -60px", transform: `rotate(${swing}deg) scale(${p})`, opacity: Math.min(1, p * 2) }}>
    <div style={abs(w * 0.25, -60, 3, 70, { background: MX.brassDeep, transform: "rotate(18deg)", transformOrigin: "50% 0" })} />
    <div style={abs(w * 0.75, -60, 3, 70, { background: MX.brassDeep, transform: "rotate(-18deg)", transformOrigin: "50% 0" })} />
    <div style={abs(0, 0, w, h, { background: `linear-gradient(160deg, ${MX.brassLit}, ${MX.brass} 50%, ${MX.brassDeep})`, borderRadius: 10, boxShadow: "8px 14px 20px rgba(0,0,0,0.35), inset 0 0 0 4px rgba(90,60,20,0.4)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" })}>
      {text.map((t, i) => (
        <div key={i} style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: h * 0.3, lineHeight: 1.05, letterSpacing: "-0.03em", color: "#3E2806" }}>
          {t}
        </div>
      ))}
    </div>
  </div>
);

export const BrandLogo: React.FC<{ width?: number; variant?: "white" | "color" }> = ({ width = 380, variant = "white" }) => <Img src={staticFile(`logos/mailinfra-logo-${variant}.svg`)} style={{ width, display: "block" }} />;

export const StatusRow: React.FC<{ w: number; label: string; state: string; p: number }> = ({ w, label, state, p }) => (
  <div style={{ width: w, height: 92, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "2px solid rgba(255,255,255,0.12)" }}>
    <div style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: 44, color: "#F2EEE6", letterSpacing: "-0.02em" }}>{label}</div>
    <Tag text={state} color={MX.safe} p={p} size={40} />
  </div>
);

export const Tote: React.FC<{ w: number; color: string; ink?: string }> = ({ w, color, ink = "#FFFFFF" }) => {
  const h = w * 1.05;
  return (
    <div style={abs(0, 0, w, h + w * 0.35)}>
      <div style={abs(w * 0.22, 0, w * 0.56, w * 0.5, { border: `${w * 0.05}px solid ${color}`, borderBottom: "none", borderRadius: `${w * 0.3}px ${w * 0.3}px 0 0`, filter: "brightness(0.8)" })} />
      <div style={abs(0, w * 0.35, w, h, { background: color, borderRadius: 6, boxShadow: "8px 12px 18px rgba(0,0,0,0.3), inset 0 4px 0 rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" })}>
        <div style={{ opacity: 0.95 }}>
          <Envelope w={w * 0.56} paper="rgba(0,0,0,0)" stroke={ink} />
        </div>
      </div>
    </div>
  );
};

export const Mug: React.FC<{ w: number; color: string }> = ({ w, color }) => (
  <div style={abs(0, 0, w * 1.3, w * 1.05)}>
    <div style={abs(w * 0.8, w * 0.22, w * 0.42, w * 0.5, { border: `${w * 0.09}px solid ${color}`, borderRadius: "40%", filter: "brightness(0.85)" })} />
    <div style={abs(0, 0, w, w * 1.05, { background: `linear-gradient(90deg, ${color}, ${color} 60%, rgba(0,0,0,0.25))`, borderRadius: `6px 6px ${w * 0.18}px ${w * 0.18}px`, boxShadow: "6px 10px 14px rgba(0,0,0,0.28)" })}>
      <div style={abs(w * 0.22, w * 0.34, w * 0.56, w * 0.37)}>
        <Envelope w={w * 0.56} paper="#FFFFFF" stroke="rgba(0,0,0,0.4)" />
      </div>
    </div>
  </div>
);

export type GuideLine = { from: number; to: number; words: { text: string; at: number }[] };

export const GuideCaptions: React.FC<{ f: number; lines: GuideLine[]; y?: number }> = ({ f, lines, y = 1226 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ background: "rgba(20,17,15,0.94)", borderRadius: 18, padding: "10px 32px 16px 24px", boxShadow: "10px 16px 30px rgba(0,0,0,0.35)", display: "flex", alignItems: "center", gap: 20, border: `2px solid rgba(201,161,90,0.5)` }}>
        <svg width={44} height={44} viewBox="0 0 24 24" style={{ flex: "none", marginTop: 6 }}>
          <path d="M4 14 v-2 a8 8 0 0 1 16 0 v2" fill="none" stroke={MX.brass} strokeWidth={2.4} strokeLinecap="round" />
          <rect x={2.5} y={13} width={5} height={8} rx={2} fill={MX.brass} />
          <rect x={16.5} y={13} width={5} height={8} rx={2} fill={MX.brass} />
        </svg>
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
