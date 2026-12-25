import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const S = {
  room: "#120D0A",
  brick: "#6B3826",
  brickDark: "#4E2619",
  mortar: "#3A2219",
  dado: "#1F4644",
  dadoDark: "#163432",
  floor: "#4A423B",
  floorDark: "#2B2622",
  stripe: "#F2B21B",
  ink: "#17171B",
  inkSoft: "#5A5A63",
  steel: "#C9CED6",
  steelMid: "#98A0AB",
  steelDark: "#5C636D",
  rubber: "#26272B",
  kraft: "#C8945A",
  kraftLight: "#DDB079",
  kraftDark: "#9E6A37",
  paper: "#FBF8F1",
  cream: "#F6EEDC",
  red: "#E23A2E",
  redDeep: "#9C1F17",
  green: "#25B56A",
  greenDeep: "#127A45",
  amber: "#FFB547",
  warm: "#FF9A3C",
  cold: "#5FA8FF",
  brand: "#2870BC",
  invoice: "#F4C431",
  offer: "#2F6FD0",
  support: "#1E9A5F",
  try: "#E8731E",
  get: "#6A4CD6",
  email: "#14907A",
};

export type Kind = "invoice" | "offer" | "support" | "cold" | "try" | "get" | "email" | "reply";

export const PARCEL: Record<Kind, { lines: string[]; sub?: string; band: string; body: "kraft" | "paper" | "green"; letter?: string }> = {
  invoice: { lines: ["INVOICE"], band: S.invoice, body: "kraft" },
  offer: { lines: ["OFFER", "LETTER"], band: S.offer, body: "kraft" },
  support: { lines: ["SUPPORT", "REPLY"], band: S.support, body: "kraft" },
  cold: { lines: ["COLD"], sub: "willowrig.co", band: "#8A93A0", body: "paper" },
  try: { lines: ["COLD"], band: S.try, body: "paper", letter: "A" },
  get: { lines: ["COLD"], band: S.get, body: "paper", letter: "B" },
  email: { lines: ["COLD"], band: S.email, body: "paper", letter: "C" },
  reply: { lines: ["REPLY"], band: S.green, body: "green" },
};

export const DOMAINS = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

export const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

const hex = (c: string) => {
  if (c.startsWith("rgb")) return c.replace(/[^0-9,.]/g, "").split(",").slice(0, 3).map(Number);
  return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
};
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i]!, clamp01(t)))).join(",")})`;
};
export const rgba = (c: string, a: number) => {
  const [r, g, b] = hex(c);
  return `rgba(${r},${g},${b},${a})`;
};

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
    cur = { x: lerp(prev.x, target.x, p), y: lerp(prev.y, target.y, p), zoom: lerp(prev.zoom, target.zoom, p) };
  }
  return cur;
};

export const shakeAt = (f: number, t: number, amp: number, len = 18) => {
  if (f < t || f > t + len) return { x: 0, y: 0 };
  const k = Math.exp(-(f - t) / (len / 3));
  return { x: Math.sin((f - t) * 2.3) * amp * k, y: Math.cos((f - t) * 2.9) * amp * 0.7 * k };
};

export const Layer: React.FC<{ cam: Cam; px?: number; shake?: { x: number; y: number }; children?: ReactNode }> = ({ cam, px = 1, shake = { x: 0, y: 0 }, children }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: 0,
      height: 0,
      transformOrigin: "0 0",
      transform: `translate(${540 + shake.x}px, ${960 + shake.y}px) scale(${cam.zoom}) translate(${-cam.x * px}px, ${-cam.y}px)`,
    }}
  >
    {children}
  </div>
);

export const Place: React.FC<{ x: number; y: number; rot?: number; s?: number; o?: number; origin?: string; children: ReactNode }> = ({ x, y, rot = 0, s = 1, o = 1, origin = "50% 50%", children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, opacity: o }}>
    <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`, transformOrigin: origin }}>{children}</div>
  </div>
);

export const makeTravel = (points: [number, number][], length: number) => {
  const speed = (f: number) => {
    if (f <= points[0]![0]) return points[0]![1];
    for (let i = 1; i < points.length; i++) {
      const [a, va] = points[i - 1]!;
      const [b, vb] = points[i]!;
      if (f <= b) return va + (vb - va) * ((f - a) / Math.max(1, b - a));
    }
    return points[points.length - 1]![1];
  };
  const table: number[] = [0];
  for (let f = 1; f <= length; f++) table.push(table[f - 1]! + (speed(f - 1) + speed(f)) / 2);
  const at = (f: number) => {
    if (f <= 0) return f * speed(0);
    if (f >= length) return table[length]! + (f - length) * speed(length);
    const i = Math.floor(f);
    return table[i]! + (table[Math.min(length, i + 1)]! - table[i]!) * (f - i);
  };
  const reach = (u: number, x: number, from: number) => {
    for (let f = Math.floor(from); f <= length + 600; f++) if (u + at(f) >= x) return f;
    return Infinity;
  };
  return { at, reach, speed };
};

export const BELT = { top: 58, plate: 96, roller: 26, pitch: 140 };

const Rivets: React.FC<{ w: number; y: number; every?: number; d?: number; offset?: number }> = ({ w, y, every = 120, d = 12, offset = 30 }) => (
  <div
    style={abs(0, y - d / 2 - 2, w, d + 6, {
      backgroundImage: `radial-gradient(circle at ${d / 2 + 1}px ${d / 2 + 1}px, #F4F6F9 0px, #B8BEC7 ${d * 0.28}px, #59606A ${d * 0.5}px, rgba(0,0,0,0.35) ${d * 0.5 + 1}px, rgba(0,0,0,0) ${d * 0.5 + 3}px)`,
      backgroundSize: `${every}px ${d + 6}px`,
      backgroundPosition: `${offset}px 0`,
      backgroundRepeat: "repeat-x",
    })}
  />
);

const Hazard: React.FC<{ x: number; y: number; w: number; h: number; size?: number; style?: CSSProperties }> = ({ x, y, w, h, size = 26, style }) => (
  <div style={abs(x, y, w, h, { background: `repeating-linear-gradient(-45deg, ${S.stripe} 0 ${size}px, #1B1B1E ${size}px ${size * 2}px)`, boxShadow: "inset 0 3px 0 rgba(255,255,255,0.18), inset 0 -4px 0 rgba(0,0,0,0.3)", ...style })} />
);

export const Conveyor: React.FC<{
  x: number;
  y: number;
  w: number;
  travel: number;
  plate?: string;
  plateEvery?: number;
  plateOffset?: number;
  legsTo?: number;
  gap?: { x0: number; x1: number; open: number };
  shade?: number;
  lamp?: string;
}> = ({ x, y, w, travel, plate, plateEvery = 1100, plateOffset = 300, legsTo, gap, shade = 0, lamp }) => {
  const T = BELT.top;
  const P = BELT.plate;
  const rollY = T + P + 30;
  const rollers: number[] = [];
  for (let rx = 70; rx < w - 30; rx += BELT.pitch) if (!gap || rx < gap.x0 - x - 20 || rx > gap.x1 - x + 20) rollers.push(rx);
  const angle = ((travel / BELT.roller) * 180) / Math.PI;
  const legs: number[] = [];
  for (let lx = 120; lx < w - 60; lx += 620) if (!gap || lx < gap.x0 - x - 240 || lx > gap.x1 - x + 240) legs.push(lx);
  const plates: number[] = [];
  if (plate) for (let px = plateOffset; px < w - 200; px += plateEvery) if (!gap || px + 420 < gap.x0 - x || px > gap.x1 - x) plates.push(px);
  const top = (a: number, b: number, key: string) => (
    <div
      key={key}
      style={abs(a, 0, b - a, T, {
        backgroundImage: `linear-gradient(180deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 5px, rgba(0,0,0,0) 6px), repeating-linear-gradient(90deg, rgba(255,255,255,0.09) 0px, rgba(255,255,255,0.09) 7px, rgba(0,0,0,0) 7px, rgba(0,0,0,0) 66px), linear-gradient(180deg, #4C4D53 0%, #303136 35%, #1E1F22 100%)`,
        backgroundSize: `100% 100%, 66px 100%, 100% 100%`,
        backgroundPosition: `0 0, ${(((travel - a) % 66) + 66) % 66}px 0, 0 0`,
        borderRadius: 6,
      })}
    />
  );
  return (
    <div style={abs(x, y, w, 0)}>
      {legsTo !== undefined
        ? legs.map((lx) => (
            <div key={`l${lx}`}>
              <div style={abs(lx - 18, T + P, 36, legsTo - y - T - P, { background: "linear-gradient(90deg, #7D858F 0%, #C3C9D1 35%, #8C939D 60%, #4D535C 100%)" })} />
              <div style={abs(lx - 40, legsTo - y - 14, 80, 16, { background: "#3D4249", borderRadius: 4, boxShadow: "8px 10px 16px rgba(0,0,0,0.45)" })} />
            </div>
          ))
        : null}
      {legsTo !== undefined ? <div style={abs(40, legsTo - y - 40, w - 80, 70, { background: "radial-gradient(ellipse 50% 50% at 52% 50%, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0) 100%)" })} /> : null}
      <div style={abs(30, T + P + 50, w - 60, 14, { background: "#1A1B1E", borderRadius: 7 })} />
      {rollers.map((rx) => (
        <div key={`r${rx}`} style={abs(rx - BELT.roller, rollY - BELT.roller, BELT.roller * 2, BELT.roller * 2, { borderRadius: "50%", background: "radial-gradient(circle at 38% 32%, #F1F3F6 0%, #A9B0BA 45%, #5A616B 100%)", boxShadow: "3px 5px 6px rgba(0,0,0,0.5)" })}>
          <div style={abs(BELT.roller - 3, 5, 6, BELT.roller * 2 - 10, { background: "rgba(40,44,52,0.55)", borderRadius: 3, transform: `rotate(${angle}deg)` })} />
          <div style={abs(BELT.roller - 3, 5, 6, BELT.roller * 2 - 10, { background: "rgba(40,44,52,0.55)", borderRadius: 3, transform: `rotate(${angle + 90}deg)` })} />
          <div style={abs(BELT.roller - 7, BELT.roller - 7, 14, 14, { borderRadius: "50%", background: "#3B4048" })} />
        </div>
      ))}
      {gap ? (
        <>
          {top(0, gap.x0 - x, "ta")}
          {top(gap.x1 - x, w, "tb")}
          <div style={abs(gap.x0 - x, 4, gap.x1 - gap.x0, T - 4, { background: `linear-gradient(180deg, #050505 0%, #160C08 100%)`, opacity: clamp01(gap.open * 4) })} />
          <div style={abs(gap.x0 - x, 0, (gap.x1 - gap.x0) / 2, T, { transformOrigin: "0% 50%", transform: `rotate(${gap.open * 74}deg)` })}>
            {top(0, (gap.x1 - gap.x0) / 2, "tf")}
            <div style={abs(0, T - 10, (gap.x1 - gap.x0) / 2, 10, { background: "#9AA1AC", borderRadius: 3 })} />
          </div>
          <div style={abs((gap.x0 + gap.x1) / 2 - x, 0, (gap.x1 - gap.x0) / 2, T, { transformOrigin: "100% 50%", transform: `rotate(${-gap.open * 74}deg)` })}>
            {top(0, (gap.x1 - gap.x0) / 2, "tg")}
            <div style={abs(0, T - 10, (gap.x1 - gap.x0) / 2, 10, { background: "#9AA1AC", borderRadius: 3 })} />
          </div>
          <div style={abs(gap.x1 - x - 10, T / 2 - 10, 20, 20, { borderRadius: "50%", background: "#D9DEE4", boxShadow: "0 0 0 4px #4E545E" })} />
          <div style={abs(gap.x0 - x - 10, T / 2 - 10, 20, 20, { borderRadius: "50%", background: "#D9DEE4", boxShadow: "0 0 0 4px #4E545E" })} />
        </>
      ) : (
        top(0, w, "t")
      )}
      <div style={abs(0, T, w, P, { background: "linear-gradient(180deg, #E5E8EC 0%, #BFC5CD 30%, #9DA4AE 70%, #7A818B 100%)", boxShadow: "0 8px 0 rgba(0,0,0,0.25)", borderRadius: 4 })}>
        <Rivets w={w} y={14} />
        <Hazard x={0} y={P - 24} w={w} h={24} size={22} />
        {plates.map((px) => (
          <div key={`p${px}`} style={abs(px, 26, 440, P - 54, { background: "linear-gradient(180deg, #F7F1E2, #E4D9C2)", borderRadius: 6, boxShadow: "inset 0 0 0 3px #2A2A2E, 3px 4px 0 rgba(0,0,0,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: 40, letterSpacing: "-0.02em", color: S.ink, lineHeight: 1 })}>
            {plate}
          </div>
        ))}
        {lamp ? <div style={abs(24, 26, 30, 30, { borderRadius: "50%", background: lamp, boxShadow: `0 0 18px 6px ${lamp}` })} /> : null}
      </div>
      {shade > 0 ? <div style={abs(0, 0, w, T + P + 70, { background: `rgba(14,9,6,${shade})` })} /> : null}
    </div>
  );
};

export const PARCEL_W = 360;
export const parcelSize = (w: number) => ({ h: Math.round(w * 0.6), d: Math.round(w * 0.1) });

export const Parcel: React.FC<{ w?: number; kind: Kind; warm?: number; chill?: number; dim?: number; seed?: number; badge?: ReactNode }> = ({ w = PARCEL_W, kind, warm = 0, chill = 0, dim = 0, seed = 0, badge }) => {
  const spec = PARCEL[kind];
  const { h, d } = parcelSize(w);
  const body = spec.body === "kraft" ? [S.kraftLight, S.kraft, S.kraftDark] : spec.body === "green" ? ["#E4F7EA", "#C9EDD5", "#8CCBA3"] : ["#F1F2F4", "#DADDE2", "#A9AEB7"];
  const two = spec.lines.length > 1;
  const size = two ? w * 0.13 : spec.sub ? w * 0.17 : spec.letter ? w * 0.17 : w * 0.2;
  const tilt = (random(`pt${seed}`) - 0.5) * 2.4;
  return (
    <div style={{ position: "relative", width: w, height: h + d }}>
      <div style={abs(4, 0, w - 8, d + 4, { background: `linear-gradient(180deg, ${mix(body[0]!, "#FFFFFF", 0.15)} 0%, ${body[0]} 100%)`, clipPath: `polygon(3% 0, 97% 0, 100% 100%, 0 100%)` })} />
      <div style={abs(0, d, w, h, { background: `linear-gradient(170deg, ${body[0]} 0%, ${body[1]} 45%, ${body[2]} 100%)`, borderRadius: 8, boxShadow: "inset 5px 5px 0 rgba(255,255,255,0.18), inset -6px -8px 0 rgba(0,0,0,0.14)", overflow: "hidden" })}>
        <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={`M 4 4 L ${w / 2} ${h * 0.44} L ${w - 4} 4 Z`} fill="rgba(0,0,0,0.1)" />
          <path d={`M 6 6 L ${w / 2} ${h * 0.44} L ${w - 6} 6`} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={3} />
          <path d={`M 6 9 L ${w / 2} ${h * 0.47} L ${w - 6} 9`} fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth={3} />
        </svg>
        <div
          style={abs(w * 0.05, h * 0.34, w * 0.9, h * 0.6, {
            background: S.paper,
            borderRadius: 6,
            boxShadow: "2px 3px 0 rgba(0,0,0,0.18)",
            transform: `rotate(${tilt}deg)`,
            overflow: "hidden",
          })}
        >
          <div style={abs(0, 0, w * 0.9, w * 0.05, { background: spec.band })} />
          <div style={abs(0, w * 0.05, w * (spec.letter ? 0.7 : 0.9), h * 0.6 - w * 0.05, { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 0 })}>
            {spec.lines.map((line) => (
              <div key={line} style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: size, letterSpacing: "-0.03em", lineHeight: 0.98, color: S.ink }}>
                {line}
              </div>
            ))}
            {spec.sub ? <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: Math.max(44, w * 0.122), letterSpacing: "-0.035em", lineHeight: 1.05, color: S.inkSoft }}>{spec.sub}</div> : null}
          </div>
          {spec.letter ? (
            <div style={{ position: "absolute", right: w * 0.04, top: "55%", marginTop: -w * 0.085, width: w * 0.17, height: w * 0.17, borderRadius: "50%", background: spec.band, color: "#FFFFFF", fontFamily: FONT.display, fontWeight: 800, fontSize: w * 0.12, display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>
              {spec.letter}
            </div>
          ) : null}
        </div>
        {warm > 0 ? <div style={abs(0, 0, w, h, { background: "linear-gradient(180deg, rgba(255,150,60,0.55), rgba(255,110,40,0.25))", opacity: warm, mixBlendMode: "multiply" })} /> : null}
        {warm > 0 ? <div style={abs(0, 0, w, h, { boxShadow: `inset 0 0 ${w * 0.12}px rgba(255,170,80,${0.9 * warm})` })} /> : null}
        {chill > 0 ? <div style={abs(0, 0, w, h, { background: "rgba(90,150,255,0.28)", opacity: chill })} /> : null}
        {dim > 0 ? <div style={abs(0, 0, w, h, { background: "rgba(20,10,8,0.5)", opacity: dim })} /> : null}
      </div>
      {badge}
    </div>
  );
};

export const ParcelAt: React.FC<{ x: number; y: number; w?: number; kind: Kind; rot?: number; warm?: number; chill?: number; dim?: number; seed?: number; shadow?: number; o?: number; badge?: ReactNode }> = ({ x, y, w = PARCEL_W, kind, rot = 0, warm, chill, dim, seed, shadow = 1, o = 1, badge }) => {
  const { h, d } = parcelSize(w);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h - d, width: w, height: h + d, opacity: o }}>
      {shadow > 0 ? <div style={abs(-w * 0.02 + 14, h + d - 18, w * 1.06, 30, { borderRadius: "50%", background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 100%)", opacity: shadow })} /> : null}
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "50% 100%", transform: `rotate(${rot}deg)` }}>
        <Parcel w={w} kind={kind} warm={warm} chill={chill} dim={dim} seed={seed} badge={badge} />
      </div>
    </div>
  );
};

export const Bulb: React.FC<{ x: number; y: number; d: number; color: string; on: number }> = ({ x, y, d, color, on }) => (
  <>
    <div style={abs(x - d * 2, y - d * 2, d * 4, d * 4, { borderRadius: "50%", background: `radial-gradient(circle, ${rgba(color, 0.55 * on)} 0%, ${rgba(color, 0)} 70%)` })} />
    <div style={abs(x - d / 2, y - d / 2, d, d, { borderRadius: "50%", background: `radial-gradient(circle at 38% 32%, #FFFFFF 0%, ${mix("#5A4A40", color, 0.4 + 0.6 * on)} 55%, ${mix("#2A201A", color, 0.5 * on)} 100%)`, boxShadow: "2px 3px 3px rgba(0,0,0,0.4)" })} />
  </>
);

export const ARCH_W = 560;

export const ScannerBack: React.FC<{ x: number; y: number; h: number; color: string; glow: number }> = ({ x, y, h, color, glow }) => {
  const W = ARCH_W;
  return (
    <div style={abs(x, y, 0, 0)}>
      <div style={abs(-W * 1.3, -h - 420, W * 2.6, h + 900, { borderRadius: "50%", background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${rgba(color, 0.36 * glow)} 0%, ${rgba(color, 0.12 * glow)} 45%, ${rgba(color, 0)} 75%)` })} />
      <div style={abs(-W / 2 + 60, -h + 60, W - 120, h - 60 + BELT.top, { background: `linear-gradient(180deg, ${rgba(color, 0.1 * glow)} 0%, ${rgba(color, 0.28 * glow)} 100%)` })} />
    </div>
  );
};

export const ScannerFront: React.FC<{ x: number; y: number; h: number; color: string; glow: number; scan: number; label?: string; lamp: string; lampOn: number }> = ({ x, y, h, color, glow, scan, label = "SCANNER", lamp, lampOn }) => {
  const W = ARCH_W;
  const T = BELT.top;
  const post = 74;
  const down = T + BELT.plate + 70;
  const lineY = lerp(-h + 110, T - 8, Math.max(0, scan));
  const steel = "linear-gradient(90deg, #6D747E 0%, #DCE1E7 35%, #A7AEB8 65%, #5A616B 100%)";
  const glowStrip = { background: color, opacity: 0.45 + 0.55 * glow, boxShadow: `0 0 22px 7px ${rgba(color, 0.8 * glow)}` };
  return (
    <div style={abs(x, y, 0, 0)}>
      <div style={abs(-W / 2 + post, -h + 80, W - post * 2, h - 80 + T, { background: `linear-gradient(180deg, ${rgba(color, 0.05)} 0%, ${rgba(color, 0.16 * glow)} 70%, ${rgba(color, 0.3 * glow)} 100%)` })} />
      {scan >= 0 ? <div style={abs(-W / 2 + post, lineY - 5, W - post * 2, 10, { background: "#FFFFFF", borderRadius: 5, boxShadow: `0 0 24px 10px ${rgba(color, 0.85)}`, opacity: glow })} /> : null}
      <div style={abs(-W / 2, -h, W, 110, { background: "linear-gradient(180deg, #E3E7EC 0%, #A9B0BA 50%, #6C737D 100%)", borderRadius: "56px 56px 10px 10px", boxShadow: "12px 16px 26px rgba(0,0,0,0.45)" })}>
        <div style={abs(post - 6, 98, W - post * 2 + 12, 10, glowStrip)} />
      </div>
      {[-W / 2, W / 2 - post].map((px, i) => (
        <div key={px} style={abs(px, -h + 90, post, h - 90 + down, { background: steel, borderRadius: 8, boxShadow: "12px 14px 24px rgba(0,0,0,0.45)" })}>
          <div style={abs(i === 0 ? post - 8 : 0, 20, 8, h - 120, glowStrip)} />
          <Hazard x={0} y={h - 90 + down - 160} w={post} h={140} size={18} style={{ borderRadius: 4 }} />
        </div>
      ))}
      <div style={abs(-210, -h - 160, 420, 150, { background: "linear-gradient(180deg, #3A3F47 0%, #23272D 100%)", borderRadius: 14, boxShadow: `12px 16px 28px rgba(0,0,0,0.5), inset 0 3px 0 rgba(255,255,255,0.14), 0 0 ${50 * glow}px ${rgba(color, 0.5 * glow)}` })}>
        <Rivets w={420} y={16} every={64} d={10} offset={18} />
        <Rivets w={420} y={134} every={64} d={10} offset={18} />
        <div style={abs(0, 26, 420, 100, { display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 780, fontSize: 66, letterSpacing: "0.02em", color: mix("#F6EEDC", color, 0.35 * glow), textShadow: `0 0 18px ${rgba(color, 0.6 * glow)}` })}>{label}</div>
      </div>
      <div style={abs(-70, -h - 260, 140, 100, { background: "linear-gradient(180deg, #4A4F57, #2A2E34)", borderRadius: "70px 70px 10px 10px", boxShadow: "8px 10px 18px rgba(0,0,0,0.45)" })}>
        <div style={abs(-180, -170, 500, 440, { borderRadius: "50%", background: `radial-gradient(circle, ${rgba(lamp, 0.55 * lampOn)} 0%, ${rgba(lamp, 0)} 60%)` })} />
        <div style={abs(22, 16, 96, 78, { borderRadius: "48px 48px 8px 8px", background: `radial-gradient(circle at 40% 35%, #FFFFFF 0%, ${mix("#5A5048", lamp, 0.35 + 0.65 * lampOn)} 45%, ${mix("#2A2420", lamp, 0.55 * lampOn)} 100%)` })} />
      </div>
    </div>
  );
};

export const Hopper: React.FC<{ x: number; y: number; w?: number; h?: number; label: string; shake?: number; pour?: number; f: number }> = ({ x, y, w = 620, h = 520, label, shake = 0, pour = 0, f }) => {
  const sx = shake ? Math.sin(f * 1.9) * shake : 0;
  const mouth = 230;
  return (
    <div style={abs(x - w / 2 + sx, y - h, w, h)}>
      <div style={abs(w / 2 - 30, -900, 60, 900, { background: "linear-gradient(90deg, #4A5059, #7D858F, #4A5059)" })} />
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="hop" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#5E656F" />
            <stop offset="0.3" stopColor="#C7CDD5" />
            <stop offset="0.6" stopColor="#9CA3AD" />
            <stop offset="1" stopColor="#4E545D" />
          </linearGradient>
        </defs>
        <path d={`M 0 0 L ${w} 0 L ${w} ${h * 0.46} L ${(w + mouth) / 2} ${h - 40} L ${(w + mouth) / 2} ${h} L ${(w - mouth) / 2} ${h} L ${(w - mouth) / 2} ${h - 40} L 0 ${h * 0.46} Z`} fill="url(#hop)" stroke="#2C3036" strokeWidth={6} />
        <path d={`M 0 ${h * 0.46} L ${w} ${h * 0.46}`} stroke="rgba(0,0,0,0.3)" strokeWidth={5} />
        <rect x={-14} y={-26} width={w + 28} height={34} rx={6} fill="#7E8691" stroke="#2C3036" strokeWidth={5} />
      </svg>
      <Rivets w={w} y={h * 0.46 - 22} every={90} d={12} offset={20} />
      <div style={abs(60, 60, w - 120, h * 0.46 - 110, { background: "linear-gradient(180deg, #F7F1E2, #E4D9C2)", borderRadius: 10, boxShadow: "inset 0 0 0 4px #2A2A2E, 4px 6px 0 rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 800, fontSize: 66, letterSpacing: "-0.02em", color: S.ink })}>{label}</div>
      {pour > 0 ? <div style={abs((w - mouth) / 2 + 20, h - 10, mouth - 40, 30, { background: "radial-gradient(ellipse 50% 50% at 50% 0%, rgba(0,0,0,0.6), rgba(0,0,0,0))", opacity: pour })} /> : null}
    </div>
  );
};

export const SpeedDial: React.FC<{ x: number; y: number; d?: number; value: number; f: number }> = ({ x, y, d = 300, value, f }) => {
  const jitter = value > 0.85 ? Math.sin(f * 2.7) * 2.2 : 0;
  const ang = lerp(-115, 115, value) + jitter;
  return (
    <div style={abs(x - d / 2 - 40, y - d / 2 - 40, d + 80, d + 150)}>
      <div style={abs(0, 0, d + 80, d + 150, { background: "linear-gradient(180deg, #3B4047, #23272C)", borderRadius: 26, boxShadow: "14px 18px 30px rgba(0,0,0,0.5), inset 0 3px 0 rgba(255,255,255,0.12)" })} />
      <div style={abs(40, 40, d, d, { borderRadius: "50%", background: `conic-gradient(from -120deg, ${S.green} 0deg, ${S.amber} 120deg, ${S.red} 200deg, ${S.red} 240deg, #1A1B1E 240deg)`, boxShadow: "inset 0 0 0 10px #E8E3D6" })}>
        <div style={abs(d * 0.12, d * 0.12, d * 0.76, d * 0.76, { borderRadius: "50%", background: "radial-gradient(circle at 40% 35%, #FFFDF7 0%, #EAE3D3 100%)" })} />
        <div style={abs(d / 2 - 6, d * 0.1, 12, d * 0.42, { background: S.redDeep, borderRadius: 6, transformOrigin: `6px ${d * 0.4}px`, transform: `rotate(${ang}deg)`, boxShadow: "4px 6px 6px rgba(0,0,0,0.3)" })} />
        <div style={abs(d / 2 - 22, d / 2 - 22, 44, 44, { borderRadius: "50%", background: "radial-gradient(circle at 40% 35%, #8A919B, #2E3238)" })} />
      </div>
      <div style={abs(20, d + 62, d / 2 + 10, 60, { fontFamily: FONT.display, fontWeight: 760, fontSize: 42, color: S.green, textAlign: "left", paddingLeft: 18 })}>dheere</div>
      <div style={abs(d / 2 + 30, d + 62, d / 2 + 10, 60, { fontFamily: FONT.display, fontWeight: 760, fontSize: 42, color: S.red, textAlign: "right", paddingRight: 18 })}>tez</div>
    </div>
  );
};

export const BinBack: React.FC<{ x: number; y: number; w: number; depth?: number; color?: string }> = ({ x, y, w, depth = 110, color = S.redDeep }) => (
  <div style={abs(x, y, w, depth + 80)}>
    <div style={abs(20, 0, w - 40, 22, { background: "linear-gradient(180deg, #C9CED6, #7C838D)", borderRadius: 5 })} />
    <div style={abs(20, 20, w - 40, depth + 60, { background: `linear-gradient(180deg, ${mix(color, "#000000", 0.55)} 0%, #0B0706 80%)` })} />
  </div>
);

export const BinFront: React.FC<{ x: number; y: number; w: number; h: number; depth?: number; label: string; color?: string; glow?: number; glowColor?: string; labelSize?: number }> = ({ x, y, w, h, depth = 110, label, color = S.red, glow = 0, glowColor, labelSize }) => (
  <div style={abs(x, y + depth, w, h)}>
    <div style={abs(30, h - 30, w - 20, 70, { borderRadius: "50%", background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,0,0,0.55), rgba(0,0,0,0))" })} />
    <div style={abs(0, 0, w, h, { background: `linear-gradient(175deg, ${mix(color, "#FFFFFF", 0.12)} 0%, ${color} 40%, ${mix(color, "#000000", 0.35)} 100%)`, borderRadius: 10, boxShadow: `14px 20px 34px rgba(0,0,0,0.55), inset 6px 6px 0 rgba(255,255,255,0.12), inset -8px -10px 0 rgba(0,0,0,0.25)${glow > 0 ? `, 0 0 ${70 * glow}px ${rgba(glowColor ?? color, 0.6 * glow)}` : ""}` })} />
    <div style={abs(-8, -12, w + 16, 34, { background: "linear-gradient(180deg, #E1E5EA 0%, #9AA1AB 60%, #6A717B 100%)", borderRadius: 6, boxShadow: "0 6px 10px rgba(0,0,0,0.35)" })} />
    <div style={abs(0, 40, w, 36, { background: "linear-gradient(180deg, #B9BFC7, #7C838D)" })}>
      <Rivets w={w} y={18} every={80} d={14} offset={20} />
    </div>
    <div style={abs(0, h - 60, w, 36, { background: "linear-gradient(180deg, #B9BFC7, #7C838D)" })}>
      <Rivets w={w} y={18} every={80} d={14} offset={20} />
    </div>
    {[0, w - 40].map((cx) => (
      <div key={cx} style={abs(cx, 22, 40, h - 22, { background: "linear-gradient(90deg, rgba(0,0,0,0.25), rgba(255,255,255,0.08), rgba(0,0,0,0.25))" })} />
    ))}
    <div style={abs(40, 90, w - 80, h - 170, { display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 860, fontSize: labelSize ?? Math.min((h - 170) * 0.82, (w - 80) / (label.length * 0.68)), letterSpacing: "0.02em", color: glow > 0 ? mix("#F3EBDD", "#FFFFFF", glow) : "#F3EBDD", textShadow: `5px 6px 0 rgba(0,0,0,0.28)${glow > 0 ? `, 0 0 ${30 * glow}px rgba(255,255,255,${0.5 * glow})` : ""}`, lineHeight: 1 })}>{label}</div>
  </div>
);

export const Tag: React.FC<{ text: string; w?: number; swing?: number }> = ({ text, w = 380, swing = 0 }) => (
  <div style={{ position: "relative", width: w, height: w * 0.5, transformOrigin: "8% 50%", transform: `rotate(${swing}deg)` }}>
    <div style={abs(0, 0, w, w * 0.5, { background: "linear-gradient(170deg, #F3E2B8 0%, #E3C98F 100%)", clipPath: "polygon(16% 0, 100% 0, 100% 100%, 16% 100%, 0 50%)", boxShadow: "6px 8px 0 rgba(0,0,0,0.25)" })} />
    <div style={abs(w * 0.07, w * 0.21, w * 0.08, w * 0.08, { borderRadius: "50%", background: "#3A2A1C", boxShadow: "0 0 0 6px #C9A766" })} />
    <div style={abs(w * 0.2, 0, w * 0.78, w * 0.5, { display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.hand, fontWeight: 700, fontSize: w * 0.17, color: "#2B1E14", lineHeight: 1 })}>{text}</div>
  </div>
);

export const HangingSign: React.FC<{ w: number; h: number; drop?: number; bg?: string; ink?: string; glow?: number; glowColor?: string; children: ReactNode; sway?: number }> = ({ w, h, drop = 400, bg = "#1F2226", ink = S.cream, glow = 0, glowColor = S.green, children, sway = 0 }) => (
  <div style={{ position: "relative", width: w, height: h, transformOrigin: `50% ${-drop}px`, transform: `rotate(${sway}deg)` }}>
    {[w * 0.12, w * 0.88].map((cx) => (
      <div key={cx} style={abs(cx - 5, -drop, 10, drop, { background: "repeating-linear-gradient(180deg, #8A919B 0 14px, #3E434A 14px 18px)" })} />
    ))}
    <div style={abs(-w * 0.15, -h * 0.6, w * 1.3, h * 2.2, { borderRadius: "50%", background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${rgba(glowColor, 0.45 * glow)} 0%, ${rgba(glowColor, 0)} 70%)` })} />
    <div style={abs(0, 0, w, h, { background: bg, borderRadius: 18, boxShadow: `14px 20px 34px rgba(0,0,0,0.5), inset 0 0 0 8px rgba(255,255,255,0.1), inset 0 0 0 12px rgba(0,0,0,0.25)${glow > 0 ? `, 0 0 ${60 * glow}px ${rgba(glowColor, 0.55 * glow)}` : ""}`, display: "flex", alignItems: "center", justifyContent: "center", color: ink, overflow: "hidden" })}>
      <Rivets w={w} y={20} every={Math.max(60, w / 8)} d={12} offset={22} />
      <Rivets w={w} y={h - 20} every={Math.max(60, w / 8)} d={12} offset={22} />
      {children}
    </div>
  </div>
);

export const PendantLamp: React.FC<{ x: number; y: number; cord: number; on?: number; cone?: number; f: number; seed?: string }> = ({ x, y, cord, on = 1, cone = 1500, f, seed = "pl" }) => {
  const sway = Math.sin(f * 0.035 + random(seed) * 6) * 0.6;
  return (
    <div style={abs(x, y, 0, 0, { transformOrigin: `0 ${-cord}px`, transform: `rotate(${sway}deg)` })}>
      <div style={abs(-cone * 0.42, 40, cone * 0.84, cone, { background: `linear-gradient(180deg, rgba(255,196,120,${0.26 * on}) 0%, rgba(255,180,100,${0.1 * on}) 45%, rgba(255,170,90,0) 100%)`, clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)" })} />
      <div style={abs(-3, -cord, 6, cord, { background: "#1C1A18" })} />
      <div style={abs(-90, -10, 180, 70, { background: "linear-gradient(180deg, #2F5A4F 0%, #1B3A33 100%)", clipPath: "polygon(30% 0, 70% 0, 100% 100%, 0 100%)" })} />
      <div style={abs(-88, 52, 176, 14, { background: `rgba(255,236,200,${0.6 + 0.4 * on})`, borderRadius: "0 0 90px 90px", boxShadow: `0 10px 40px 18px rgba(255,190,110,${0.55 * on})` })} />
      <div style={abs(-26, 40, 52, 34, { borderRadius: "50%", background: `radial-gradient(circle, rgba(255,250,235,${on}) 0%, rgba(255,200,120,${0.6 * on}) 60%, rgba(255,200,120,0) 100%)` })} />
    </div>
  );
};

export const HallWall: React.FC<{ x0: number; x1: number; top: number; base: number; windows?: number[]; lampXs?: number[]; lampY?: number; f: number; tint?: number }> = ({ x0, x1, top, base, windows = [], lampXs = [], lampY = 120, f, tint = 0 }) => {
  const w = x1 - x0;
  const dadoH = 420;
  return (
    <div style={abs(x0, top, w, base - top)}>
      <svg width={w} height={base - top - dadoH} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <pattern id="brick" width={240} height={120} patternUnits="userSpaceOnUse">
            <rect width={240} height={120} fill={S.mortar} />
            <rect x={3} y={3} width={114} height={54} rx={4} fill={S.brick} />
            <rect x={123} y={3} width={114} height={54} rx={4} fill="#73402C" />
            <rect x={-57} y={63} width={114} height={54} rx={4} fill="#653322" />
            <rect x={63} y={63} width={114} height={54} rx={4} fill={S.brick} />
            <rect x={183} y={63} width={114} height={54} rx={4} fill="#5F301F" />
            <rect x={3} y={3} width={114} height={6} fill="rgba(255,220,180,0.08)" />
            <rect x={63} y={63} width={114} height={6} fill="rgba(255,220,180,0.08)" />
          </pattern>
          <linearGradient id="wallshade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000000" stopOpacity={0.55} />
            <stop offset="0.45" stopColor="#000000" stopOpacity={0.15} />
            <stop offset="1" stopColor="#000000" stopOpacity={0.3} />
          </linearGradient>
        </defs>
        <rect width={w} height={base - top - dadoH} fill="url(#brick)" />
        <rect width={w} height={base - top - dadoH} fill="url(#wallshade)" />
      </svg>
      {windows.map((wx) => (
        <div key={`w${wx}`} style={abs(wx - x0, base - top - dadoH - 1180, 620, 900, { background: "linear-gradient(180deg, #FFC37A 0%, #F59A5A 45%, #C96A52 100%)", borderRadius: "310px 310px 8px 8px", boxShadow: "inset 0 0 0 22px #2A2622, 0 0 120px 30px rgba(255,170,100,0.25)", overflow: "hidden" })}>
          <div style={abs(0, 0, 620, 900, { backgroundImage: "linear-gradient(90deg, #2A2622 0px, #2A2622 12px, rgba(0,0,0,0) 12px), linear-gradient(180deg, #2A2622 0px, #2A2622 12px, rgba(0,0,0,0) 12px)", backgroundSize: "155px 100%, 100% 150px", backgroundPosition: "-6px 0, 0 -6px" })} />
          <div style={abs(0, 0, 620, 900, { background: "linear-gradient(115deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 40%)" })} />
        </div>
      ))}
      <div style={abs(0, base - top - dadoH, w, dadoH, { background: `linear-gradient(180deg, ${S.dado} 0%, ${S.dadoDark} 100%)` })}>
        <div style={abs(0, 0, w, 18, { background: S.stripe, boxShadow: "0 4px 0 rgba(0,0,0,0.25)" })} />
        <div style={abs(0, 60, w, 4, { background: "rgba(255,255,255,0.06)" })} />
      </div>
      <div style={abs(0, 70, w, 44, { background: "linear-gradient(180deg, #8D949E 0%, #4C525A 100%)", boxShadow: "0 10px 16px rgba(0,0,0,0.4)" })} />
      <div style={abs(0, 150, w, 26, { background: "linear-gradient(180deg, #9C4A2E 0%, #5E2A18 100%)", boxShadow: "0 8px 12px rgba(0,0,0,0.35)" })} />
      {lampXs.map((lx) => (
        <div key={`g${lx}`} style={abs(lx - x0 - 700, lampY + 40, 1400, base - top - lampY, { background: "radial-gradient(ellipse 50% 45% at 50% 30%, rgba(255,190,120,0.28) 0%, rgba(255,170,100,0.08) 55%, rgba(255,160,90,0) 100%)" })} />
      ))}
      {tint > 0 ? <div style={abs(0, 0, w, base - top, { background: `rgba(10,6,4,${tint})` })} /> : null}
    </div>
  );
};

export const HallFloor: React.FC<{ x0: number; x1: number; y: number; h?: number; lines?: number[] }> = ({ x0, x1, y, h = 2400, lines = [] }) => (
  <div style={abs(x0, y, x1 - x0, h)}>
    <div style={abs(0, 0, x1 - x0, h, { background: `linear-gradient(180deg, #2E2924 0%, ${S.floor} 18%, #3F3832 55%, ${S.floorDark} 100%)` })} />
    <div style={abs(0, 0, x1 - x0, h, { backgroundImage: "linear-gradient(90deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 4px, rgba(0,0,0,0) 4px)", backgroundSize: "720px 100%" })} />
    <div style={abs(0, 0, x1 - x0, 60, { background: "linear-gradient(180deg, rgba(0,0,0,0.45), rgba(0,0,0,0))" })} />
    {lines.map((ly) => (
      <Hazard key={ly} x={0} y={ly - y} w={x1 - x0} h={46} size={34} style={{ opacity: 0.85 }} />
    ))}
  </div>
);

export const WarmOven: React.FC<{ w: number; h: number; heat: number; mouths: { y: number; h: number }[]; f: number }> = ({ w, h, heat, mouths, f }) => {
  const glow = mix(S.cold, S.warm, heat);
  const hood = 360;
  const d = 270;
  const ang = lerp(-115, 115, heat) + Math.sin(f * 0.21) * 0.8;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={abs(-260, -200, w + 520, h + 400, { borderRadius: "50%", background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${rgba(glow, 0.22 + 0.12 * heat)} 0%, ${rgba(glow, 0)} 70%)` })} />
      <div style={abs(0, 0, w, h, { background: "linear-gradient(90deg, #2A2624 0%, #4A4440 22%, #3A3532 60%, #221F1D 100%)", borderRadius: 18, boxShadow: "18px 24px 40px rgba(0,0,0,0.55), inset 0 4px 0 rgba(255,255,255,0.1)" })}>
        {[24, w - 48].map((cx) => (
          <div key={cx} style={abs(cx, 0, 24, h, { backgroundImage: "radial-gradient(circle at 12px 12px, #C9CED6 0px, #6A717B 6px, rgba(0,0,0,0.4) 7px, rgba(0,0,0,0) 9px)", backgroundSize: "24px 90px" })} />
        ))}
        <div style={abs(0, h - 150, w, 150, { background: `repeating-linear-gradient(90deg, rgba(0,0,0,0.35) 0 10px, rgba(255,255,255,0.05) 10px 40px)` })} />
      </div>
      <div style={abs(-30, -26, w + 60, hood + 26, { background: "linear-gradient(180deg, #5A534E 0%, #3A3431 100%)", borderRadius: "22px 22px 8px 8px", boxShadow: "0 12px 20px rgba(0,0,0,0.45), inset 0 4px 0 rgba(255,255,255,0.12)" })}>
        <Rivets w={w + 60} y={18} every={80} d={14} offset={24} />
        <Rivets w={w + 60} y={hood + 4} every={80} d={14} offset={24} />
        <div style={abs(40, 44, d + 30, d + 30, { borderRadius: "50%", background: "#1C1A19", boxShadow: `0 0 ${50 + 40 * heat}px ${rgba(glow, 0.6)}` })}>
          <div style={abs(15, 15, d, d, { borderRadius: "50%", background: `conic-gradient(from -120deg, ${S.cold} 0deg, #9AB7F0 70deg, ${S.amber} 150deg, ${S.warm} 240deg, #1C1A19 240deg)`, boxShadow: "inset 0 0 0 9px #E8E3D6" })}>
            <div style={abs(d * 0.14, d * 0.14, d * 0.72, d * 0.72, { borderRadius: "50%", background: `radial-gradient(circle at 40% 35%, #FFFDF7 0%, ${mix("#E3E8F2", "#F6E2CC", heat)} 100%)` })} />
            <div style={abs(d / 2 - 6, d * 0.12, 12, d * 0.4, { background: "#2A2420", borderRadius: 6, transformOrigin: `6px ${d * 0.38}px`, transform: `rotate(${ang}deg)` })} />
            <div style={abs(d / 2 - 20, d / 2 - 20, 40, 40, { borderRadius: "50%", background: `radial-gradient(circle at 40% 35%, ${mix("#9FC2FF", "#FFC08A", heat)}, #2E2A28)` })} />
          </div>
        </div>
        <div style={abs(d + 96, 50, w - d - 90, 250, { display: "flex", flexDirection: "column", justifyContent: "center", gap: 6 })}>
          <div style={{ fontFamily: FONT.display, fontWeight: 820, fontSize: 80, letterSpacing: "-0.035em", color: mix("#F6EEDC", "#FFD6A8", heat), lineHeight: 0.95, whiteSpace: "nowrap" }}>WARM-UP</div>
          <div style={{ fontFamily: FONT.display, fontWeight: 820, fontSize: 80, letterSpacing: "-0.035em", color: mix("#F6EEDC", "#FFD6A8", heat), lineHeight: 0.95 }}>OVEN</div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, fontFamily: FONT.ui, fontWeight: 760, fontSize: 44 }}>
            <span style={{ color: S.cold, opacity: 1 - 0.55 * heat }}>thanda</span>
            <span style={{ color: S.warm, opacity: 0.45 + 0.55 * heat }}>garam</span>
          </div>
        </div>
      </div>
      {mouths.map((m, i) => (
        <div key={i} style={abs(70, m.y, w - 140, m.h, { borderRadius: "120px 120px 10px 10px", background: `radial-gradient(ellipse 60% 70% at 50% 85%, ${mix("#FFFFFF", glow, 0.35)} 0%, ${glow} 30%, ${mix(glow, "#140A05", 0.65)} 75%, #0C0705 100%)`, boxShadow: `inset 0 0 0 14px #1A1716, inset 0 0 40px 10px rgba(0,0,0,0.6), 0 0 ${40 + 30 * heat}px ${rgba(glow, 0.55)}` })}>
          <div style={abs(-30, -24, w - 80, 28, { background: "linear-gradient(180deg, #6A625C, #3A3431)", borderRadius: 8 })} />
        </div>
      ))}
    </div>
  );
};

export const LimitGate: React.FC<{ h: number; arms: { y: number; lift: number; lamp: string; quota: number }[]; f: number; sign?: string; sub?: string; subOn?: number }> = ({ h, arms, sign = "LIMIT GATE", sub, subOn = 1 }) => (
  <div style={{ position: "relative", width: 0, height: h }}>
    <div style={abs(-50, 0, 100, h, { background: "linear-gradient(90deg, #5E656F 0%, #D5DAE0 35%, #A0A7B1 65%, #50565F 100%)", borderRadius: 10, boxShadow: "16px 20px 30px rgba(0,0,0,0.5)" })}>
      <Hazard x={0} y={h - 220} w={100} h={200} size={22} style={{ borderRadius: 6 }} />
    </div>
    <div style={abs(-330, sub ? -240 : -170, 660, sub ? 220 : 150, { background: "linear-gradient(180deg, #2E3237, #1D2024)", borderRadius: 16, boxShadow: "14px 18px 28px rgba(0,0,0,0.5), inset 0 3px 0 rgba(255,255,255,0.12)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 })}>
      <Rivets w={660} y={16} every={70} d={10} offset={18} />
      <div style={{ fontFamily: FONT.display, fontWeight: 800, fontSize: 76, letterSpacing: "-0.01em", color: S.cream, lineHeight: 1 }}>{sign}</div>
      {sub ? <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 52, letterSpacing: "-0.02em", color: S.amber, lineHeight: 1.05, opacity: 0.25 + 0.75 * subOn }}>{sub}</div> : null}
    </div>
    {arms.map((a, i) => (
      <div key={i}>
        <div style={abs(-30, a.y - 30, 60, 60, { borderRadius: "50%", background: "radial-gradient(circle at 40% 35%, #E8ECF0, #4E545D)", boxShadow: "4px 6px 8px rgba(0,0,0,0.5)", zIndex: 2 })} />
        <div style={abs(-14, a.y - 14, 300, 28, { transformOrigin: "14px 14px", transform: `rotate(${90 - a.lift * 88}deg)`, background: `repeating-linear-gradient(90deg, ${S.red} 0 46px, #F5F1E8 46px 92px)`, borderRadius: 14, boxShadow: "6px 8px 10px rgba(0,0,0,0.4)" })} />
        <div style={abs(60, a.y - 64, 190, 64, { display: "flex", gap: 14, alignItems: "center" })}>
          {[0, 1, 2].map((q) => (
            <div key={q} style={{ width: 40, height: 40, borderRadius: "50%", background: q < a.quota ? S.green : "#3A3F46", boxShadow: q < a.quota ? `0 0 16px 4px ${rgba(S.green, 0.7)}` : "inset 0 3px 4px rgba(0,0,0,0.5)" }} />
          ))}
        </div>
        <div style={abs(-90, a.y - 120, 60, 60, { borderRadius: "50%", background: a.lamp, boxShadow: `0 0 26px 8px ${a.lamp}` })} />
      </div>
    ))}
  </div>
);

export const Dock: React.FC<{ w?: number; h?: number; domain: string; letter: string; color: string; lit: number }> = ({ w = 600, h = 250, domain, letter, color, lit }) => (
  <div style={{ position: "relative", width: w, height: h }}>
    <div style={abs(0, 0, w, h, { background: "linear-gradient(180deg, #4A5058 0%, #2C3036 100%)", borderRadius: 16, boxShadow: "16px 20px 30px rgba(0,0,0,0.5), inset 0 3px 0 rgba(255,255,255,0.12)" })} />
    <div style={abs(0, 0, w, 20, { background: color, borderRadius: "16px 16px 0 0", opacity: 0.4 + 0.6 * lit })} />
    <div style={abs(20, 32, 84, 84, { borderRadius: 16, background: color, color: "#FFFFFF", fontFamily: FONT.display, fontWeight: 840, fontSize: 62, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: lit > 0 ? `0 0 ${30 * lit}px ${rgba(color, 0.8 * lit)}` : "none", opacity: 0.55 + 0.45 * lit })}>{letter}</div>
    <div style={abs(124, 32, w - 144, 84, { display: "flex", alignItems: "center", gap: 14, fontFamily: FONT.display, fontWeight: 760, fontSize: 52, letterSpacing: "-0.02em", color: mix("#7A8088", "#F6EEDC", lit) })}>
      {`LINE ${letter}`}
      <div style={{ width: 24, height: 24, borderRadius: 12, marginLeft: "auto", marginRight: 8, background: lit > 0.5 ? S.green : "#5A5F66", boxShadow: lit > 0.5 ? `0 0 12px ${S.green}` : "none" }} />
    </div>
    <div style={abs(16, 130, w - 32, 104, { borderRadius: 12, background: mix("#2A2E33", "#FFF8EA", lit), boxShadow: lit > 0 ? `0 0 ${40 * lit}px ${rgba(color, 0.55 * lit)}, inset 0 0 0 5px ${color}` : "inset 0 0 0 5px #1A1D21", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 780, fontSize: 60, letterSpacing: "-0.035em", whiteSpace: "nowrap", color: mix("#6B7078", S.ink, lit) })}>{domain}</div>
  </div>
);

export const InboxHouse: React.FC<{ w: number; h: number; mouths: { y: number; h: number }[]; glow: number }> = ({ w, h, mouths, glow }) => (
  <div style={{ position: "relative", width: w, height: h }}>
    <div style={abs(-200, -150, w + 400, h + 300, { borderRadius: "50%", background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${rgba(S.green, 0.22 * glow)} 0%, ${rgba(S.green, 0)} 70%)` })} />
    <div style={abs(0, 0, w, h, { background: "linear-gradient(90deg, #1E3A31 0%, #2C5446 30%, #22443A 70%, #142821 100%)", borderRadius: 18, boxShadow: "18px 24px 40px rgba(0,0,0,0.55), inset 0 4px 0 rgba(255,255,255,0.12)" })} />
    <div style={abs(-26, -150, w + 52, 170, { background: "linear-gradient(180deg, #2E3237, #1D2024)", borderRadius: 16, boxShadow: `14px 18px 28px rgba(0,0,0,0.5), 0 0 ${50 * glow}px ${rgba(S.green, 0.5 * glow)}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 22, fontFamily: FONT.display, fontWeight: 820, fontSize: 86, letterSpacing: "-0.01em", color: mix("#F6EEDC", "#C8FFD9", glow) })}>
      <div style={{ width: 34, height: 34, borderRadius: "50%", background: S.green, boxShadow: `0 0 ${24 * glow}px ${S.green}` }} />
      INBOX
    </div>
    {mouths.map((m, i) => (
      <div key={i} style={abs(50, m.y, w - 100, m.h, { borderRadius: "100px 100px 10px 10px", background: `radial-gradient(ellipse 60% 70% at 50% 85%, #EFFFF3 0%, ${mix("#0A140F", S.green, 0.35 + 0.65 * glow)} 35%, #07100B 100%)`, boxShadow: `inset 0 0 0 12px #10211A, 0 0 ${40 * glow}px ${rgba(S.green, 0.5 * glow)}` })} />
    ))}
  </div>
);

export const Chute: React.FC<{ w?: number; len?: number; label?: string }> = ({ w = 300, len = 520, label = "REPLIES" }) => (
  <div style={{ position: "relative", width: len, height: w }}>
    <div style={abs(0, 0, len, w, { background: "linear-gradient(180deg, #D3D8DE 0%, #9AA1AB 45%, #6A717B 100%)", borderRadius: 18, boxShadow: "14px 18px 28px rgba(0,0,0,0.45)" })} />
    <div style={abs(30, 30, len - 60, w - 60, { background: "linear-gradient(180deg, #1C2A23, #0D1511)", borderRadius: 12 })} />
    <div style={abs(40, w / 2 - 40, len - 80, 80, { display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 800, fontSize: 58, color: "#C8FFD9", letterSpacing: "0.02em" })}>{label}</div>
  </div>
);

export const ReplyCard: React.FC<{ name: string; initials: string; role: string; subject: string; text: string; w?: number; tick?: number }> = ({ name, initials, role, subject, text, w = 900, tick = 1 }) => (
  <div style={{ position: "relative", width: w, borderRadius: 30, background: "#FFFFFF", boxShadow: "16px 26px 44px rgba(0,0,0,0.55)", overflow: "hidden" }}>
    <div style={abs(0, 0, 20, 2000, { background: S.green })} />
    <div style={{ padding: "36px 44px 42px 62px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ width: 108, height: 108, borderRadius: "50%", background: "#7A3E1D", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 720, fontSize: 46 }}>{initials}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 740, fontSize: 54, color: S.ink, letterSpacing: "-0.02em", lineHeight: 1.1 }}>{name}</div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 540, fontSize: 40, color: S.inkSoft, lineHeight: 1.2 }}>{role}</div>
        </div>
        <div style={{ width: 96, height: 96, borderRadius: "50%", background: S.green, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${tick})`, boxShadow: "0 6px 14px rgba(15,122,66,0.5)" }}>
          <svg width={54} height={54} viewBox="0 0 52 52">
            <path d="M11 27 L22 38 L42 15" fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <div style={{ marginTop: 22, fontFamily: FONT.ui, fontWeight: 560, fontSize: 40, color: S.inkSoft, letterSpacing: "-0.01em" }}>{subject}</div>
      <div style={{ marginTop: 12, fontFamily: FONT.ui, fontWeight: 780, fontSize: 76, color: S.ink, letterSpacing: "-0.035em", lineHeight: 1.06 }}>{text}</div>
    </div>
  </div>
);

export const MiniCard: React.FC<{ w?: number; initials: string; tone: string }> = ({ w = 300, initials, tone }) => (
  <div style={{ position: "relative", width: w, height: w * 0.56, borderRadius: 16, background: "#FFFFFF", boxShadow: "6px 9px 14px rgba(0,0,0,0.45)", overflow: "hidden" }}>
    <div style={abs(0, 0, 14, w, { background: S.green })} />
    <div style={abs(30, 22, w * 0.22, w * 0.22, { borderRadius: "50%", background: tone, color: "#FFFFFF", fontFamily: FONT.ui, fontWeight: 720, fontSize: w * 0.09, display: "flex", alignItems: "center", justifyContent: "center" })}>{initials}</div>
    <div style={abs(30 + w * 0.27, 30, w * 0.5, 16, { background: "#2A2E34", borderRadius: 8 })} />
    <div style={abs(30 + w * 0.27, 60, w * 0.36, 12, { background: "#C5CAD1", borderRadius: 6 })} />
    <div style={abs(30, w * 0.36, w * 0.72, 12, { background: "#D9DDE2", borderRadius: 6 })} />
    <div style={abs(30, w * 0.36 + 24, w * 0.55, 12, { background: "#D9DDE2", borderRadius: 6 })} />
  </div>
);

export const MailinfraPlate: React.FC<{ rows: number[]; warm: number; limit: number; w?: number }> = ({ rows, warm, limit, w = 880 }) => {
  const list: { key: "try" | "get" | "email"; color: string; letter: string }[] = [
    { key: "try", color: S.try, letter: "A" },
    { key: "get", color: S.get, letter: "B" },
    { key: "email", color: S.email, letter: "C" },
  ];
  return (
    <div style={{ position: "relative", width: w, borderRadius: 26, background: "linear-gradient(180deg, #FFFDF8 0%, #F1EBDD 100%)", boxShadow: "16px 24px 40px rgba(0,0,0,0.55), inset 0 0 0 6px #C9CED6, inset 0 0 0 10px #8C939D", overflow: "hidden" }}>
      {[
        [26, 26],
        [w - 46, 26],
      ].map(([rx, ry]) => (
        <div key={rx} style={abs(rx!, ry!, 20, 20, { borderRadius: "50%", background: "radial-gradient(circle at 38% 32%, #F4F6F9, #59606A)" })} />
      ))}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "40px 54px 22px", borderBottom: "3px solid #E2DACA" }}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 330 }} />
        <div style={{ fontFamily: FONT.ui, fontWeight: 720, fontSize: 40, color: S.inkSoft }}>factory check</div>
      </div>
      <div style={{ padding: "8px 54px 26px" }}>
        {list.map((k, i) => (
          <div key={k.key} style={{ display: "flex", alignItems: "center", gap: 20, padding: "16px 0", borderBottom: "2px solid #ECE5D6" }}>
            <div style={{ width: 52, height: 52, borderRadius: 12, background: k.color, color: "#FFFFFF", fontFamily: FONT.display, fontWeight: 820, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>{k.letter}</div>
            <div style={{ flex: 1, fontFamily: FONT.ui, fontWeight: 700, fontSize: 46, color: S.ink, letterSpacing: "-0.02em" }}>{DOMAINS[k.key]}</div>
            <div style={{ padding: "8px 22px", borderRadius: 30, background: rows[i]! > 0.5 ? S.green : "#D9D3C6", color: "#FFFFFF", fontFamily: FONT.ui, fontWeight: 740, fontSize: 40, transform: `scale(${0.86 + 0.14 * clamp01(rows[i]!)})` }}>Healthy</div>
          </div>
        ))}
        <div style={{ display: "flex", gap: 20, padding: "24px 0 8px" }}>
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 16, fontFamily: FONT.ui, fontWeight: 680, fontSize: 42, color: S.ink }}>
            <div style={{ width: 96, height: 54, borderRadius: 27, background: warm > 0.5 ? S.warm : "#D5D0C4", position: "relative" }}>
              <div style={{ position: "absolute", top: 6, left: 6 + 42 * warm, width: 42, height: 42, borderRadius: 21, background: "#FFFFFF", boxShadow: "0 2px 4px rgba(0,0,0,0.3)" }} />
            </div>
            Warm-up on
          </div>
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 12, fontFamily: FONT.ui, fontWeight: 680, fontSize: 42, color: S.ink, opacity: 0.3 + 0.7 * limit }}>
            {[0, 1, 2].map((n) => (
              <div key={n} style={{ width: 26, height: 26, borderRadius: 13, background: n < 2 ? S.green : "#D5D0C4" }} />
            ))}
            Roz ki limit
          </div>
        </div>
      </div>
    </div>
  );
};

export const FactorySign: React.FC<{ w?: number; free: number; url: number; under: number; pay: number; f: number }> = ({ w = 1000, free, url, under, pay, f }) => {
  const h = 860;
  const bulbs: { x: number; y: number }[] = [];
  const n = 13;
  const m = 11;
  for (let i = 0; i < n; i++) bulbs.push({ x: 40 + ((w - 80) * i) / (n - 1), y: 34 });
  for (let i = 0; i < n; i++) bulbs.push({ x: 40 + ((w - 80) * i) / (n - 1), y: h - 34 });
  for (let i = 1; i < m - 1; i++) bulbs.push({ x: 34, y: 34 + ((h - 68) * i) / (m - 1) });
  for (let i = 1; i < m - 1; i++) bulbs.push({ x: w - 34, y: 34 + ((h - 68) * i) / (m - 1) });
  const wordP = (p: number) => ({ opacity: clamp01(p * 1.4), transform: `translateY(${(1 - clamp01(p)) * 40}px)` });
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      {[w * 0.16, w * 0.84].map((cx) => (
        <div key={cx} style={abs(cx - 7, -900, 14, 900, { background: "repeating-linear-gradient(180deg, #8A919B 0 16px, #3E434A 16px 21px)" })} />
      ))}
      <div style={abs(-120, -100, w + 240, h + 200, { borderRadius: "50%", background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,200,120,0.35) 0%, rgba(255,200,120,0) 70%)" })} />
      <div style={abs(0, 0, w, h, { background: "linear-gradient(180deg, #2C2F34 0%, #1A1C20 100%)", borderRadius: 30, boxShadow: "20px 30px 50px rgba(0,0,0,0.6), inset 0 4px 0 rgba(255,255,255,0.12)" })} />
      <div style={abs(70, 70, w - 140, h - 140, { background: "linear-gradient(180deg, #FFFAF0 0%, #F3EADA 100%)", borderRadius: 18, boxShadow: "inset 0 0 0 6px #C9A766, inset 0 10px 30px rgba(120,80,30,0.12)" })} />
      {bulbs.map((b, i) => {
        const on = 0.75 + 0.25 * Math.sin(f * 0.18 + i * 0.9);
        return <Bulb key={i} x={b.x} y={b.y} d={30} color="#FFC870" on={on} />;
      })}
      <div style={abs(70, 110, w - 140, h - 220, { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 })}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 400 }} />
        <div style={{ ...wordP(free), fontFamily: FONT.display, fontWeight: 720, fontSize: 88, letterSpacing: "-0.045em", color: S.ink, lineHeight: 1.02, marginTop: 10, whiteSpace: "nowrap" }}>Free mein start karo</div>
        <div style={{ ...wordP(url), position: "relative", fontFamily: FONT.display, fontWeight: 760, fontSize: 132, letterSpacing: "-0.05em", color: S.brand, lineHeight: 1.0 }}>
          mailinfra.co
          <div style={abs(4, 138, 700 * clamp01(under), 12, { background: S.brand, borderRadius: 6 })} />
        </div>
        <div style={{ ...wordP(pay), fontFamily: FONT.serif, fontStyle: "italic", fontSize: 90, letterSpacing: "-0.01em", color: "#5A3A1E", lineHeight: 1.05, marginTop: 12, whiteSpace: "nowrap" }}>Paise tab, jab kaam kare.</div>
      </div>
    </div>
  );
};

export const BlueprintWipe: React.FC<{ inP: number; outP: number; draw: number; f: number }> = ({ inP, outP, draw, f }) => {
  if (inP <= 0 || outP >= 1) return null;
  const left = outP > 0 ? 1080 * EASE.inOut(outP) : 0;
  const right = 1080 * EASE.inOut(inP);
  const seg = (a: number, b: number) => clamp01((draw - a) / (b - a));
  const line = { stroke: "#EAF4FF", strokeWidth: 6, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const lanes = [
    { y: 560, name: DOMAINS.try, letter: "A", color: S.try },
    { y: 800, name: DOMAINS.get, letter: "B", color: S.get },
    { y: 1040, name: DOMAINS.email, letter: "C", color: S.email },
  ];
  return (
    <AbsoluteFill>
    <AbsoluteFill style={{ clipPath: `inset(0 ${1080 - right}px 0 ${left}px)` }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 40% 35%, #1F5C9E 0%, #154A84 55%, #0E3866 100%)" }} />
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.09) 2px, rgba(0,0,0,0) 2px), linear-gradient(90deg, rgba(255,255,255,0.09) 2px, rgba(0,0,0,0) 2px), linear-gradient(rgba(255,255,255,0.04) 1px, rgba(0,0,0,0) 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, rgba(0,0,0,0) 1px)", backgroundSize: "120px 120px, 120px 120px, 30px 30px, 30px 30px" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <rect x={50} y={250} width={980} height={1180} rx={8} {...line} strokeWidth={4} strokeDasharray="4000" strokeDashoffset={4000 * (1 - seg(0, 0.25))} opacity={0.6} />
        {lanes.map((l, i) => (
          <g key={l.letter}>
            <path d={`M 120 ${l.y} L 960 ${l.y}`} {...line} strokeWidth={10} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - seg(0.1 + i * 0.08, 0.42 + i * 0.08)} />
            <path d={`M 120 ${l.y + 40} L 960 ${l.y + 40}`} {...line} strokeWidth={4} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - seg(0.14 + i * 0.08, 0.46 + i * 0.08)} opacity={0.7} />
          </g>
        ))}
        <rect x={380} y={480} width={170} height={640} rx={12} {...line} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - seg(0.4, 0.62)} />
        <path d={`M 740 470 L 740 1120`} {...line} strokeWidth={8} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - seg(0.5, 0.68)} />
        {lanes.map((l, i) => (
          <circle key={`g${i}`} cx={740} cy={l.y - 20} r={18} {...line} opacity={seg(0.6, 0.7)} />
        ))}
        <path d={`M 120 1260 L 960 1260`} {...line} strokeWidth={10} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - seg(0.55, 0.85)} />
      </svg>
      {lanes.map((l, i) => (
        <div key={l.letter} style={{ position: "absolute", left: 120, top: l.y - 100, display: "flex", alignItems: "center", gap: 16, opacity: seg(0.22 + i * 0.08, 0.34 + i * 0.08) }}>
          <div style={{ width: 66, height: 66, borderRadius: 12, background: l.color, color: "#FFFFFF", fontFamily: FONT.display, fontWeight: 820, fontSize: 46, display: "flex", alignItems: "center", justifyContent: "center" }}>{l.letter}</div>
          <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 50, color: "#EAF4FF", letterSpacing: "-0.02em" }}>{l.name}</div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 330, top: 380, width: 270, textAlign: "center", fontFamily: FONT.hand, fontWeight: 700, fontSize: 48, color: "#FFD6A8", opacity: seg(0.5, 0.6) }}>warm-up</div>
      <div style={{ position: "absolute", left: 640, top: 380, width: 200, textAlign: "center", fontFamily: FONT.hand, fontWeight: 700, fontSize: 48, color: "#C8FFD9", opacity: seg(0.6, 0.7) }}>limit</div>
      <div style={{ position: "absolute", left: 120, top: 1160, display: "flex", alignItems: "center", gap: 16, opacity: seg(0.7, 0.85) }}>
        <div style={{ padding: "6px 18px", borderRadius: 10, background: S.green, color: "#FFFFFF", fontFamily: FONT.display, fontWeight: 800, fontSize: 40 }}>MAIN LINE</div>
        <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 50, color: "#EAF4FF", letterSpacing: "-0.02em" }}>{DOMAINS.main}</div>
      </div>
      <div style={{ position: "absolute", left: 70, top: 1480, width: 940, height: 300, border: "4px solid rgba(234,244,255,0.6)", borderRadius: 8, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 40px", gap: 10 }}>
        <div style={{ fontFamily: FONT.hand, fontWeight: 700, fontSize: 64, color: "#EAF4FF" }}>factory ko dobara design karo</div>
        <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 40, color: "rgba(234,244,255,0.7)" }}>Willowrig mail factory, revision B</div>
      </div>
      <div style={{ position: "absolute", left: right - 10, top: 0, width: 10, height: 1920, background: "#EAF4FF", boxShadow: "0 0 40px 14px rgba(170,215,255,0.8)", opacity: inP < 1 ? 1 : 0 }} />
      <div style={{ position: "absolute", left: left, top: 0, width: 10, height: 1920, background: "#EAF4FF", boxShadow: "0 0 40px 14px rgba(170,215,255,0.8)", opacity: outP > 0 ? 1 : 0 }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.05) ${50 + 20 * Math.sin(f * 0.1)}%, rgba(255,255,255,0) 100%)` }} />
    </AbsoluteFill>
      {[inP < 1 ? right : -99, outP > 0 ? left : -99].filter((x) => x > 0 && x < 1080).map((x) => (
        <div key={x} style={{ position: "absolute", left: x - 7, top: 0, width: 14, height: 1920, background: "#EAF4FF", boxShadow: "0 0 26px 10px rgba(120,190,255,0.75)" }} />
      ))}
    </AbsoluteFill>
  );
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const FloorCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1214 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(16,14,12,0.94)", borderRadius: 20, padding: "10px 32px 14px 22px", boxShadow: "10px 16px 30px rgba(0,0,0,0.45), inset 0 0 0 3px rgba(242,178,27,0.85)" }}>
        <div style={{ width: 16, height: 46, borderRadius: 4, background: `repeating-linear-gradient(-45deg, ${S.stripe} 0 8px, #1B1B1E 8px 16px)` }} />
        <div style={{ fontFamily: FONT.display, fontWeight: 650, fontSize: 60, lineHeight: 1.16, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? "#FFF6E6" : "rgba(255,246,230,0.4)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export const FgRail: React.FC<{ cam: Cam; top?: number; o?: number }> = ({ cam, top = 1590, o = 1 }) => {
  const k = cam.zoom * 1.3;
  const x0 = Math.floor((cam.x * 1.3 - 900 / k) / 560) * 560 - 560;
  const posts: number[] = [];
  for (let px = x0; px < cam.x * 1.3 + 900 / k + 560; px += 560) posts.push(px);
  const tube = (y: number, h: number) => <div style={abs(x0 - 200, y, 900 / k * 2 + 2000, h, { background: "linear-gradient(180deg, #FFD15A 0%, #E2A514 45%, #8A6208 100%)", borderRadius: h / 2, boxShadow: "0 14px 20px rgba(0,0,0,0.5)" })} />;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "hidden", opacity: o, pointerEvents: "none" }}>
      <div style={abs(0, top + 120, 1080, 1920, { background: "linear-gradient(180deg, rgba(14,10,8,0) 0%, rgba(14,10,8,0.85) 40%, #0E0A08 100%)" })} />
      <div style={{ position: "absolute", left: 540, top, width: 0, height: 0, transform: `scale(${k}) translate(${-cam.x * 1.3}px, 0)`, transformOrigin: "0 0" }}>
        {posts.map((px) => (
          <div key={px} style={abs(px, 0, 46, 520, { background: "linear-gradient(90deg, #8A6208 0%, #FFD15A 40%, #C38C0E 75%, #6E4E06 100%)", borderRadius: 10 })} />
        ))}
        {tube(-10, 44)}
        {tube(150, 30)}
        <div style={abs(x0 - 200, 270, 900 / k * 2 + 2000, 70, { background: `repeating-linear-gradient(-45deg, ${S.stripe} 0 34px, #1B1B1E 34px 68px)`, boxShadow: "inset 0 4px 0 rgba(255,255,255,0.2)" })} />
      </div>
      <div style={abs(0, top - 30, 1080, 1920, { background: "linear-gradient(180deg, rgba(10,6,4,0.15) 0%, rgba(10,6,4,0.45) 100%)" })} />
    </div>
  );
};

export const WarmLight: React.FC<{ strength?: number }> = ({ strength = 1 }) => (
  <>
    <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse 95% 70% at 18% 4%, rgba(255,214,160,${0.16 * strength}) 0%, rgba(255,200,140,0) 62%)` }} />
    <AbsoluteFill style={{ pointerEvents: "none", background: `linear-gradient(180deg, rgba(20,10,4,0) 70%, rgba(20,10,4,${0.25 * strength}) 100%)` }} />
  </>
);

export const Preload: React.FC<{ extra?: string[] }> = ({ extra = [] }) => (
  <div style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
    {["logos/mailinfra-logo-color.svg", "logos/mailinfra-logo-white.svg", ...Array.from({ length: 6 }, (_, i) => `r6/grain-${i}.png`), ...extra].map((src) => (
      <Img key={src} src={staticFile(src)} style={{ width: 1, height: 1 }} />
    ))}
  </div>
);
