import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, tween } from "./premium";

export const TP = {
  acrylic: "#09101B",
  acrylicLift: "#12203A",
  grid: "rgba(150,180,230,0.05)",
  water: "#0C2D3A",
  park: "#0F2619",
  housing: "#04070C",
  strip: "#1C2433",
  diode: "#0A0E16",
  label: "#EEF3FA",
  labelDim: "#8391A8",
  green: "#2FD67E",
  amber: "#FFB21E",
  red: "#FF3B36",
  blue: "#3E8DFF",
  orange: "#FF8A2B",
  violet: "#B571FF",
  teal: "#2BB8B0",
  pink: "#E3609F",
  olive: "#C9A43A",
  lavender: "#8190FF",
  sage: "#7DB37A",
  led: "#FFB43C",
  ledOff: "#24190C",
  enamel: "#112240",
  ink: "#10141D",
};

export type Pt = [number, number];
export type Track = { pts: Pt[]; cum: number[]; len: number; d: string };

export const track = (corners: Pt[], radius = 60): Track => {
  const pts: Pt[] = [corners[0]!];
  for (let i = 1; i < corners.length - 1; i++) {
    const [px, py] = corners[i - 1]!;
    const [cx, cy] = corners[i]!;
    const [nx, ny] = corners[i + 1]!;
    const l1 = Math.hypot(cx - px, cy - py);
    const l2 = Math.hypot(nx - cx, ny - cy);
    const r = Math.min(radius, l1 / 2, l2 / 2);
    const a: Pt = [cx - ((cx - px) / l1) * r, cy - ((cy - py) / l1) * r];
    const b: Pt = [cx + ((nx - cx) / l2) * r, cy + ((ny - cy) / l2) * r];
    pts.push(a);
    for (let k = 1; k < 12; k++) {
      const t = k / 12;
      const u = 1 - t;
      pts.push([u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1]]);
    }
    pts.push(b);
  }
  pts.push(corners[corners.length - 1]!);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  const d = `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L")}`;
  return { pts, cum, len: cum[cum.length - 1]!, d };
};

export const poseAt = (t: Track, dist: number) => {
  const d = Math.max(0, Math.min(t.len, dist));
  let i = 1;
  while (i < t.cum.length - 1 && t.cum[i]! < d) i++;
  const a = t.pts[i - 1]!;
  const b = t.pts[i]!;
  const seg = t.cum[i]! - t.cum[i - 1]!;
  const k = seg > 0 ? (d - t.cum[i - 1]!) / seg : 0;
  return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, a: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI };
};

const hex = (c: string) => {
  const v = c.replace("#", "");
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)] as const;
};

export const mix = (a: string, b: string, t: number) => {
  const x = hex(a);
  const y = hex(b);
  const k = Math.max(0, Math.min(1, t));
  const c = [0, 1, 2].map((i) => Math.round(x[i]! + (y[i]! - x[i]!) * k));
  return `#${c.map((n) => n.toString(16).padStart(2, "0")).join("")}`;
};

export const textW = (text: string, size: number, k = 0.66) => text.length * size * k;

export type PanelShot = { at: number; x: number; y: number; s: number; dur?: number };

export const panelCam = (f: number, shots: PanelShot[]) => {
  let cur = { x: shots[0]!.x, y: shots[0]!.y, s: shots[0]!.s };
  for (let i = 1; i < shots.length; i++) {
    const sh = shots[i]!;
    if (f < sh.at) break;
    const p = EASE.inOut(Math.min(1, (f - sh.at) / (sh.dur ?? 45)));
    cur = { x: cur.x + (sh.x - cur.x) * p, y: cur.y + (sh.y - cur.y) * p, s: cur.s + (sh.s - cur.s) * p };
  }
  return cur;
};

export const FOCUS: Pt = [540, 800];

export const camTransform = (c: { x: number; y: number; s: number }, dx = 0, dy = 0) =>
  `translate(${FOCUS[0] + dx}px, ${FOCUS[1] + dy}px) scale(${c.s}) translate(${-c.x}px, ${-c.y}px)`;

export const PanelBase: React.FC<{ x0: number; y0: number; w: number; h: number; river?: string; parks?: [number, number, number, number][] }> = ({ x0, y0, w, h, river, parks = [] }) => (
  <g>
    <defs>
      <radialGradient id="tpBack" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor={TP.acrylicLift} stopOpacity={0.9} />
        <stop offset="1" stopColor={TP.acrylic} stopOpacity={0} />
      </radialGradient>
      <pattern id="tpGrid" width={80} height={80} patternUnits="userSpaceOnUse">
        <path d="M80 0 L0 0 L0 80" fill="none" stroke={TP.grid} strokeWidth={2} />
      </pattern>
      <linearGradient id="tpPillHi" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.55} />
        <stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0} />
      </linearGradient>
    </defs>
    <rect x={x0} y={y0} width={w} height={h} fill={TP.acrylic} />
    {Array.from({ length: Math.ceil(w / 700) * Math.ceil(h / 700) }, (_, i) => {
      const cols = Math.ceil(w / 700);
      const cx = x0 + (i % cols) * 700 + 350 + (random(`bx${i}`) - 0.5) * 160;
      const cy = y0 + Math.floor(i / cols) * 700 + 350 + (random(`by${i}`) - 0.5) * 160;
      return <ellipse key={i} cx={cx} cy={cy} rx={520} ry={460} fill="url(#tpBack)" opacity={0.55 + random(`bo${i}`) * 0.45} />;
    })}
    <rect x={x0} y={y0} width={w} height={h} fill="url(#tpGrid)" />
    {parks.map(([px, py, pw, ph], i) => (
      <rect key={i} x={px} y={py} width={pw} height={ph} rx={60} fill={TP.park} opacity={0.9} />
    ))}
    {river ? (
      <g>
        <path d={river} fill="none" stroke={TP.water} strokeWidth={190} strokeLinecap="round" opacity={0.85} />
        <path d={river} fill="none" stroke="#134152" strokeWidth={150} strokeLinecap="round" opacity={0.5} />
      </g>
    ) : null}
  </g>
);

export const LedLine: React.FC<{
  id: string;
  f: number;
  t: Track;
  color: string;
  width?: number;
  lit?: number;
  draw?: number;
  chase?: number;
  jam?: number;
  housing?: boolean;
}> = ({ id, f, t, color, width = 30, lit = 1, draw = 1, chase = 0, jam = 0, housing = true }) => {
  const flick = jam > 0 ? 1 - jam * 0.22 * random(`${id}fl${Math.floor(f / 2)}`) : 1;
  const on = lit * flick;
  const drawn = Math.max(0, Math.min(1, draw));
  const head = drawn > 0 && drawn < 1 ? poseAt(t, drawn * t.len) : null;
  const base = { d: t.d, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const core = mix(color, "#FFFFFF", 0.62);
  return (
    <g>
      {housing ? (
        <g>
          <path {...base} stroke={TP.housing} strokeWidth={width + 16} />
          <path {...base} stroke={TP.strip} strokeWidth={width} />
          <path {...base} stroke={TP.diode} strokeWidth={width * 0.46} strokeDasharray="4 10" strokeLinecap="butt" />
        </g>
      ) : null}
      {on > 0.001 && drawn > 0 ? (
        <g>
          {drawn < 1 ? (
            <mask id={`${id}m`} maskUnits="userSpaceOnUse">
              <path {...base} stroke="#FFFFFF" strokeWidth={width * 4} strokeDasharray={`${drawn * t.len} ${t.len + 400}`} strokeLinecap="butt" />
            </mask>
          ) : null}
          <g mask={drawn < 1 ? `url(#${id}m)` : undefined} opacity={on}>
            <path {...base} stroke={color} strokeWidth={width * 3.4} opacity={0.07} />
            <path {...base} stroke={color} strokeWidth={width * 2} opacity={0.17} />
            <path {...base} stroke={color} strokeWidth={width} />
            <path {...base} stroke={core} strokeWidth={width * 0.4} opacity={0.9} />
            <path {...base} stroke="rgba(0,0,0,0.28)" strokeWidth={width * 0.86} strokeDasharray="3 8" strokeLinecap="butt" />
            {chase !== 0 ? (
              <path {...base} stroke="#FFFFFF" strokeWidth={width * 0.34} strokeDasharray={`${width * 1.6} ${width * 6.5}`} strokeDashoffset={-f * chase} opacity={jam > 0 ? 0.3 : 0.55} />
            ) : null}
          </g>
          {head ? (
            <g opacity={on}>
              <circle cx={head.x} cy={head.y} r={width * 2.6} fill={color} opacity={0.16} />
              <circle cx={head.x} cy={head.y} r={width * 1.3} fill={color} opacity={0.4} />
              <circle cx={head.x} cy={head.y} r={width * 0.6} fill="#FFFFFF" />
            </g>
          ) : null}
        </g>
      ) : null}
    </g>
  );
};

export const LedStop: React.FC<{ x: number; y: number; color: string; lit?: number; r?: number; ring?: string; pop?: number }> = ({ x, y, color, lit = 1, r = 26, ring = "#F4F7FB", pop = 1 }) => {
  const rr = r * (0.6 + 0.4 * pop);
  return (
    <g>
      {lit > 0.01 ? (
        <g opacity={lit}>
          <circle cx={x} cy={y} r={rr * 3.4} fill={color} opacity={0.07} />
          <circle cx={x} cy={y} r={rr * 2.2} fill={color} opacity={0.14} />
        </g>
      ) : null}
      <circle cx={x} cy={y} r={rr + 9} fill={TP.housing} />
      <circle cx={x} cy={y} r={rr} fill={mix("#20283A", color, lit * 0.85)} stroke={mix("#46506A", ring, lit)} strokeWidth={rr * 0.34} />
      <circle cx={x} cy={y} r={rr * 0.34} fill={mix("#2A3245", "#FFFFFF", lit)} />
    </g>
  );
};

export const LedHub: React.FC<{ x: number; y1: number; y2: number; w?: number; color?: string; lit?: number; flare?: number; core?: number }> = ({ x, y1, y2, w = 110, color = "#FFFFFF", lit = 1, flare = 0, core }) => {
  const h = y2 - y1;
  const glow = lit + flare;
  return (
    <g>
      {glow > 0.01 ? (
        <g opacity={Math.min(1, glow)}>
          <rect x={x - w / 2 - 70 - flare * 60} y={y1 - 70 - flare * 60} width={w + 140 + flare * 120} height={h + 140 + flare * 120} rx={(w + 140) / 2} fill={color} opacity={0.08 + flare * 0.1} />
          <rect x={x - w / 2 - 30} y={y1 - 30} width={w + 60} height={h + 60} rx={(w + 60) / 2} fill={color} opacity={0.14 + flare * 0.2} />
        </g>
      ) : null}
      <rect x={x - w / 2 - 10} y={y1 - 10} width={w + 20} height={h + 20} rx={(w + 20) / 2} fill={TP.housing} />
      <rect x={x - w / 2} y={y1} width={w} height={h} rx={w / 2} fill={mix("#121824", "#F2FFF7", Math.min(1, (core ?? lit * 0.25) + flare * 0.9))} stroke={mix("#4A5470", "#FFFFFF", lit)} strokeWidth={14} />
    </g>
  );
};

export const MapLabel: React.FC<{ x: number; y: number; text: string; size?: number; anchor?: "start" | "middle" | "end"; color?: string; lit?: number; weight?: number; opacity?: number }> = ({ x, y, text, size = 50, anchor = "start", color = TP.label, lit = 1, weight = 720, opacity = 1 }) => {
  const fill = mix("#56617A", color, lit);
  const common = { x, y, fontFamily: FONT.display, fontWeight: weight, fontSize: size, letterSpacing: "0.03em", textAnchor: anchor };
  return (
    <g opacity={opacity}>
      <text {...common} fill="none" stroke={TP.acrylic} strokeWidth={14} strokeLinejoin="round">
        {text}
      </text>
      {lit > 0.05 ? (
        <text {...common} fill="none" stroke={color} strokeWidth={8} opacity={0.16 * lit} strokeLinejoin="round">
          {text}
        </text>
      ) : null}
      <text {...common} fill={fill}>
        {text}
      </text>
    </g>
  );
};

export const LineBadge: React.FC<{ x: number; y: number; text: string; color: string; pop?: number; size?: number; lit?: number }> = ({ x, y, text, color, pop = 1, size = 46, lit = 1 }) => {
  if (pop <= 0.001) return null;
  const h = size * 1.34;
  const w = textW(text, size, 0.56) + size * 1.1;
  return (
    <g transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * pop})`} opacity={Math.min(1, pop * 1.4)}>
      <rect x={-10} y={-h / 2 - 10} width={w + 20} height={h + 20} rx={(h + 20) / 2} fill={color} opacity={0.14 * lit} />
      <rect x={4} y={-h / 2 + 8} width={w} height={h} rx={h / 2} fill="rgba(0,0,0,0.5)" />
      <rect x={0} y={-h / 2} width={w} height={h} rx={h / 2} fill={mix("#273047", color, lit)} />
      <rect x={0} y={-h / 2} width={w} height={h} rx={h / 2} fill="url(#tpPillHi)" opacity={0.35} />
      <text x={w / 2} y={size * 0.36} fontFamily={FONT.ui} fontWeight={700} fontSize={size} letterSpacing="-0.01em" fill="#FFFFFF" textAnchor="middle">
        {text}
      </text>
    </g>
  );
};

export const pillW = (label: string, size = 40, dot = true) => textW(label, size, 0.68) + size * 1.5 + (dot ? size * 0.7 : 0);

export const Pill: React.FC<{
  x: number;
  y: number;
  label?: string;
  size?: number;
  fill?: string;
  text?: string;
  dot?: string;
  rot?: number;
  scale?: number;
  opacity?: number;
  flash?: number;
  glyph?: boolean;
  w?: number;
  h?: number;
}> = ({ x, y, label, size = 40, fill = "#F5F7FB", text = TP.ink, dot, rot = 0, scale = 1, opacity = 1, flash = 0, glyph = false, w, h }) => {
  if (opacity <= 0.001) return null;
  const ph = h ?? size * 1.7;
  const pw = w ?? (label ? pillW(label, size, !!dot) : ph * 1.9);
  const sc = scale * (1 + 0.1 * flash);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={opacity}>
      <rect x={-pw / 2 + 9} y={-ph / 2 + 14} width={pw} height={ph} rx={ph / 2} fill="rgba(0,0,0,0.5)" />
      <rect x={-pw / 2 - 10} y={-ph / 2 - 10} width={pw + 20} height={ph + 20} rx={(ph + 20) / 2} fill={fill} opacity={0.22 + flash * 0.4} />
      <rect x={-pw / 2} y={-ph / 2} width={pw} height={ph} rx={ph / 2} fill={fill} stroke={flash > 0.01 ? "#FFFFFF" : "rgba(0,0,0,0.25)"} strokeWidth={flash > 0.01 ? 4 + flash * 4 : 2} />
      <rect x={-pw / 2 + 6} y={-ph / 2 + 4} width={pw - 12} height={ph * 0.6} rx={ph * 0.3} fill="url(#tpPillHi)" opacity={0.6} />
      {dot && label ? <circle cx={-pw / 2 + size * 0.95} cy={0} r={size * 0.27} fill={dot} stroke="rgba(0,0,0,0.25)" strokeWidth={2} /> : null}
      {label ? (
        <text x={dot ? size * 0.35 : 0} y={size * 0.36} fontFamily={FONT.display} fontWeight={760} fontSize={size} letterSpacing="0.04em" fill={text} textAnchor="middle">
          {label}
        </text>
      ) : null}
      {glyph ? (
        <g transform={`translate(${-ph * 0.42} ${-ph * 0.26})`} fill="none" stroke={text} strokeWidth={ph * 0.075} strokeLinejoin="round" strokeLinecap="round">
          <rect x={0} y={0} width={ph * 0.84} height={ph * 0.54} rx={ph * 0.06} />
          <path d={`M${ph * 0.04} ${ph * 0.05} L${ph * 0.42} ${ph * 0.3} L${ph * 0.8} ${ph * 0.05}`} />
        </g>
      ) : null}
    </g>
  );
};

export const PulseRing: React.FC<{ x: number; y: number; p: number; color: string; r?: number }> = ({ x, y, p, color, r = 260 }) => {
  if (p <= 0 || p >= 1) return null;
  return <circle cx={x} cy={y} r={40 + r * p} fill="none" stroke={color} strokeWidth={16 * (1 - p) + 2} opacity={1 - p} />;
};

export const GlassSheen: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => {
  const ox = -cx * 0.14;
  const oy = -cy * 0.05;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: -500 + ox,
          top: -500 + oy,
          width: 3200,
          height: 3200,
          background:
            "linear-gradient(118deg, rgba(255,255,255,0) 28%, rgba(220,232,255,0.085) 35%, rgba(220,232,255,0.03) 42%, rgba(255,255,255,0) 46%, rgba(255,255,255,0) 57%, rgba(220,232,255,0.06) 59.5%, rgba(255,255,255,0) 62%, rgba(255,255,255,0) 100%)",
        }}
      />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 45% at 8% 0%, rgba(205,222,255,0.10), rgba(205,222,255,0) 70%)" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.025), rgba(255,255,255,0) 30%)" }} />
    </AbsoluteFill>
  );
};

export type Box = { x: number; y: number; w: number; h: number };

export const lerpBox = (a: Box, b: Box, p: number): Box => ({ x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, w: a.w + (b.w - a.w) * p, h: a.h + (b.h - a.h) * p });

export type SignPage = { at: number; tone?: string; blink?: boolean; node: React.ReactNode };

export const StationSign: React.FC<{ f: number; box: Box; pages: SignPage[]; half?: number; rodTop?: number }> = ({ f, box, pages, half = 5, rodTop = -40 }) => {
  let i = 0;
  while (i + 1 < pages.length && pages[i + 1]!.at - half <= f) i++;
  const page = pages[i]!;
  const prev = i > 0 ? pages[i - 1]! : null;
  const fade = prev ? tween(f, page.at - half, page.at + half, EASE.inOut) : 1;
  const rodW = 14;
  const face = (pg: SignPage, op: number) => {
    const tone = pg.tone ?? TP.green;
    const blinkOn = pg.blink ? ((f - pg.at) % 24 < 15 ? 1 : 0.35) : 1;
    return (
      <div style={{ position: "absolute", inset: 0, opacity: op, background: `radial-gradient(ellipse 90% 140% at 28% 10%, #20406E, ${TP.enamel} 62%, #0A1528)` }}>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 70% 90% at 50% 50%, ${tone}, rgba(0,0,0,0) 75%)`, opacity: pg.blink ? 0.34 * blinkOn : 0.1 }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: Math.max(10, box.h * 0.055), background: tone, opacity: blinkOn, boxShadow: `0 0 24px ${tone}` }} />
        <div style={{ position: "absolute", inset: 0 }}>{pg.node}</div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, pointerEvents: "none" }}>
      {[0.2, 0.8].map((k) => (
        <div key={k} style={{ position: "absolute", left: box.x + box.w * k - rodW / 2, top: rodTop, width: rodW, height: box.y - rodTop + 6, background: "linear-gradient(90deg, #2B3038, #8C949E 45%, #3A4048)", boxShadow: "6px 0 10px rgba(0,0,0,0.35)" }} />
      ))}
      <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: 20, background: "linear-gradient(180deg, #A9B1BA, #6B737D 40%, #40464F)", boxShadow: "14px 26px 40px rgba(0,0,0,0.55), 0 2px 0 rgba(255,255,255,0.35) inset" }}>
        <div style={{ position: "absolute", left: 12, top: 12, right: 12, bottom: 12, borderRadius: 12, overflow: "hidden", background: TP.enamel }}>
          {prev && fade < 1 ? face(prev, 1) : null}
          {face(page, fade)}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, rgba(255,255,255,0.14), rgba(255,255,255,0) 38%, rgba(255,255,255,0) 70%, rgba(255,255,255,0.05))" }} />
        </div>
        {[
          [22, 22],
          [box.w - 22, 22],
          [22, box.h - 22],
          [box.w - 22, box.h - 22],
        ].map(([bx, by], k) => (
          <div key={k} style={{ position: "absolute", left: bx! - 6, top: by! - 6, width: 12, height: 12, borderRadius: 6, background: "radial-gradient(circle at 35% 35%, #E5E9EE, #5C636C)" }} />
        ))}
      </div>
    </div>
  );
};

export const SignName: React.FC<{ text: string; bullets?: string[]; size?: number; color?: string }> = ({ text, bullets = [], size = 92, color = "#FFFFFF" }) => (
  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", paddingLeft: 46, paddingBottom: 8, gap: 26 }}>
    {bullets.length ? (
      <div style={{ display: "flex", gap: 10 }}>
        {bullets.map((b, k) => (
          <div key={k} style={{ width: size * 0.5, height: size * 0.5, borderRadius: size, background: b, boxShadow: `0 0 18px ${b}, inset 0 3px 0 rgba(255,255,255,0.4)` }} />
        ))}
      </div>
    ) : null}
    <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: size, letterSpacing: "0.01em", color, lineHeight: 1, whiteSpace: "nowrap", textShadow: "0 0 18px rgba(200,225,255,0.35)" }}>{text}</div>
  </div>
);

export type TickerRun = { text: string; color: string };

export const LedTicker: React.FC<{
  f: number;
  id: string;
  box: Box;
  rows: TickerRun[][];
  since: number;
  size: number;
  lamp?: string;
  blink?: boolean;
  pitch?: number;
}> = ({ f, id, box, rows, since, size, lamp = TP.led, blink = false, pitch = 6 }) => {
  const bez = 16;
  const lampCell = Math.min(118, box.h * 0.75);
  const iw = box.w - bez * 2 - lampCell;
  const ih = box.h - bez * 2;
  const pad = 22;
  const longest = Math.max(...rows.map((r) => r.reduce((n, run) => n + run.text.length, 0)));
  const fit = Math.min(size, (iw - pad * 2) / Math.max(1, longest * 0.7));
  const lineH = fit * 1.12;
  const top = (ih - lineH * rows.length) / 2;
  const wipe = tween(f, since, since + 7, EASE.out);
  const on = blink ? ((f - since) % 18 < 12 ? 1 : 0.12) : 1;
  const lampOn = blink ? ((f - since) % 18 < 12 ? 1 : 0.25) : 0.85 + 0.15 * Math.sin(f * 0.15);
  const renderRows = (glow: boolean) =>
    rows.map((row, ri) => (
      <text key={ri} x={pad} y={top + lineH * ri + fit * 0.86} fontFamily={FONT.display} fontWeight={800} fontSize={fit} letterSpacing="0.05em">
        {row.map((run, k) => (
          <tspan key={k} fill={glow ? run.color : run.color}>
            {run.text}
          </tspan>
        ))}
      </text>
    ));
  return (
    <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: 18, background: "linear-gradient(180deg, #4A525E, #1F242C 30%, #14181E)", boxShadow: "12px 22px 36px rgba(0,0,0,0.6), 0 2px 0 rgba(255,255,255,0.22) inset" }}>
      <div style={{ position: "absolute", left: bez, top: bez, width: lampCell - 8, height: ih, borderRadius: 10, background: "#07080B", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: lampCell * 0.46, height: lampCell * 0.46, borderRadius: lampCell, background: `radial-gradient(circle at 38% 34%, #FFFFFF, ${lamp} 45%, ${mix(lamp, "#000000", 0.5)})`, opacity: 0.25 + 0.75 * lampOn, boxShadow: `0 0 ${26 * lampOn}px ${lamp}, 0 0 ${60 * lampOn}px ${lamp}66` }} />
      </div>
      <svg width={iw} height={ih} style={{ position: "absolute", left: bez + lampCell, top: bez, borderRadius: 10, background: "#060505" }}>
        <defs>
          <pattern id={`${id}p`} width={pitch} height={pitch} patternUnits="userSpaceOnUse">
            <circle cx={pitch / 2} cy={pitch / 2} r={pitch * 0.4} fill="#FFFFFF" />
          </pattern>
          <pattern id={`${id}o`} width={pitch} height={pitch} patternUnits="userSpaceOnUse">
            <circle cx={pitch / 2} cy={pitch / 2} r={pitch * 0.33} fill={TP.ledOff} />
          </pattern>
          <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={iw} height={ih}>
            <rect x={0} y={0} width={iw} height={ih} fill={`url(#${id}p)`} />
          </mask>
          <clipPath id={`${id}c`}>
            <rect x={0} y={0} width={iw * wipe} height={ih} />
          </clipPath>
          <filter id={`${id}g`} x="-5%" y="-30%" width="110%" height="160%">
            <feGaussianBlur stdDeviation={fit * 0.09} />
          </filter>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.09} />
            <stop offset="0.45" stopColor="#FFFFFF" stopOpacity={0} />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={iw} height={ih} fill={`url(#${id}o)`} />
        <g clipPath={`url(#${id}c)`} opacity={on}>
          <g filter={`url(#${id}g)`} opacity={0.75}>
            {renderRows(true)}
          </g>
          <g mask={`url(#${id}m)`}>{renderRows(false)}</g>
        </g>
        <rect x={0} y={0} width={iw} height={ih} fill={`url(#${id}s)`} />
      </svg>
    </div>
  );
};

export const ReplyCard: React.FC<{ x: number; y: number; w: number; lit: number; pop: number; name: string; initials: string; subject: string; body: string; tag: string; accent?: string }> = ({ x, y, w, lit, pop, name, initials, subject, body, tag, accent = TP.green }) => {
  if (pop <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `translateY(${(1 - pop) * 40}px) scale(${0.94 + 0.06 * pop})`, transformOrigin: "50% 0%", opacity: Math.min(1, pop * 1.5) }}>
      <div style={{ position: "absolute", inset: -26, borderRadius: 52, background: accent, opacity: 0.16 * lit }} />
      <div style={{ position: "relative", borderRadius: 30, padding: "38px 44px 40px", background: mix("#2A303B", "#F6F8FB", lit), boxShadow: `14px 24px 40px rgba(0,0,0,0.55), 0 0 0 4px ${mix("#3A4252", accent, lit)}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ width: 104, height: 104, borderRadius: 52, background: "linear-gradient(160deg, #2DB29E, #157A6C)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: 44, color: "#FFFFFF", letterSpacing: "0.02em" }}>{initials}</div>
          <div style={{ flex: 1, fontFamily: FONT.ui, fontWeight: 700, fontSize: 52, color: mix("#9AA3B2", TP.ink, lit), letterSpacing: "-0.015em", lineHeight: 1.1 }}>{name}</div>
        </div>
        <div style={{ marginTop: 18, fontFamily: FONT.ui, fontWeight: 520, fontSize: 38, color: mix("#7C8596", "#5B6578", lit), lineHeight: 1.15, whiteSpace: "nowrap" }}>{subject}</div>
        <div style={{ marginTop: 26, fontFamily: FONT.ui, fontWeight: 650, fontSize: 56, lineHeight: 1.16, letterSpacing: "-0.02em", color: mix("#A9B1BE", TP.ink, lit) }}>{body}</div>
        <div style={{ marginTop: 26, display: "inline-flex", alignItems: "center", gap: 14, padding: "10px 26px 12px 20px", borderRadius: 40, background: mix("#3A4252", accent, lit), fontFamily: FONT.ui, fontWeight: 700, fontSize: 40, color: "#FFFFFF" }}>
          <div style={{ width: 18, height: 18, borderRadius: 9, background: "#FFFFFF" }} />
          {tag}
        </div>
      </div>
    </div>
  );
};

export type LegendRow = { name: string; color: string; status: string; statusColor: string; at: number };

export const StatusLegend: React.FC<{ f: number; x: number; y: number; w: number; title: string; rows: LegendRow[]; logoAt: number }> = ({ f, x, y, w, title, rows, logoAt }) => {
  const logo = tween(f, logoAt, logoAt + 12);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, borderRadius: 26, padding: 12, background: "linear-gradient(180deg, #8E96A0, #4B525B 45%, #30353C)", boxShadow: "14px 24px 40px rgba(0,0,0,0.55)" }}>
      <div style={{ borderRadius: 16, background: "radial-gradient(ellipse 90% 120% at 20% 0%, #172A47, #0B1524 70%)", padding: "30px 40px 34px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 76 }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 750, fontSize: 56, letterSpacing: "0.14em", color: "#A9B8CE" }}>{title}</div>
          <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ width: 270, opacity: logo, transform: `translateY(${(1 - logo) * 10}px)` }} />
        </div>
        <div style={{ height: 3, background: "rgba(255,255,255,0.1)", margin: "18px 0 10px" }} />
        {rows.map((r, k) => {
          const p = tween(f, r.at, r.at + 10);
          return (
            <div key={k} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 116 }}>
              <div style={{ padding: "8px 28px 10px", borderRadius: 50, background: mix("#252C3D", r.color, 0.35 + 0.65 * p), fontFamily: FONT.ui, fontWeight: 700, fontSize: 60, color: mix("#8C96AA", "#FFFFFF", p), boxShadow: `0 0 ${20 * p}px ${r.color}88` }}>{r.name}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT.ui, fontWeight: 650, fontSize: 60, color: r.statusColor, opacity: 0.6 + 0.4 * p, whiteSpace: "nowrap" }}>
                <div style={{ width: 22, height: 22, borderRadius: 11, background: r.statusColor, boxShadow: `0 0 16px ${r.statusColor}` }} />
                {r.status}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const PlatformClock: React.FC<{ f: number; x: number; y: number; r: number; tone?: string }> = ({ f, x, y, r, tone = "#FFE9B0" }) => {
  const minute = 140 + f * 0.6;
  const hour = 300 + f * 0.05;
  const hand = (deg: number, len: number, wd: number, c: string) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return <line x1={x - Math.cos(a) * len * 0.16} y1={y - Math.sin(a) * len * 0.16} x2={x + Math.cos(a) * len} y2={y + Math.sin(a) * len} stroke={c} strokeWidth={wd} strokeLinecap="round" />;
  };
  return (
    <g>
      <circle cx={x + 16} cy={y + 26} r={r + 30} fill="rgba(0,0,0,0.45)" />
      <circle cx={x} cy={y} r={r + 30} fill="#6B737D" stroke="#A9B1BA" strokeWidth={6} />
      <circle cx={x} cy={y} r={r + 8} fill="#0B1524" />
      <circle cx={x} cy={y} r={r} fill="#101C30" stroke={tone} strokeWidth={8} opacity={0.9} />
      <circle cx={x} cy={y} r={r + 4} fill="none" stroke={tone} strokeWidth={22} opacity={0.12} />
      {Array.from({ length: 60 }, (_, k) => {
        const a = (k / 60) * Math.PI * 2;
        const big = k % 5 === 0;
        const r0 = r - (big ? 52 : 26);
        return <line key={k} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * (r - 12)} y2={y + Math.sin(a) * (r - 12)} stroke={big ? tone : "#7C8AA3"} strokeWidth={big ? 14 : 5} strokeLinecap="round" />;
      })}
      {hand(hour, r * 0.5, 20, "#F4F7FB")}
      {hand(minute, r * 0.78, 13, "#F4F7FB")}
      {hand(f * 6, r * 0.84, 6, TP.red)}
      <circle cx={x} cy={y} r={18} fill={TP.red} />
      <circle cx={x} cy={y} r={7} fill="#F4F7FB" />
    </g>
  );
};

export type KeyRow = { kind: "stop" | "hub" | "train" | "held"; label: string; color: string };

export const MapKey: React.FC<{ x: number; y: number; w: number; title: string; rows: KeyRow[] }> = ({ x, y, w, title, rows }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, borderRadius: 26, padding: 12, background: "linear-gradient(180deg, #8E96A0, #4B525B 45%, #30353C)", boxShadow: "14px 24px 40px rgba(0,0,0,0.55)" }}>
    <div style={{ borderRadius: 16, background: "radial-gradient(ellipse 90% 120% at 20% 0%, #172A47, #0B1524 70%)", padding: "26px 36px 30px" }}>
      <div style={{ fontFamily: FONT.ui, fontWeight: 750, fontSize: 56, letterSpacing: "0.14em", color: "#A9B8CE", height: 74 }}>{title}</div>
      {rows.map((r, k) => (
        <div key={k} style={{ display: "flex", alignItems: "center", gap: 30, height: 104 }}>
          <div style={{ width: 120, display: "flex", justifyContent: "center", alignItems: "center" }}>
            {r.kind === "stop" || r.kind === "held" ? (
              <div style={{ width: 52, height: 52, borderRadius: 26, background: r.kind === "held" ? r.color : "#20283A", border: `9px solid ${r.kind === "held" ? "#FFD2CC" : "#F4F7FB"}`, boxShadow: `0 0 22px ${r.color}`, boxSizing: "border-box" }} />
            ) : r.kind === "hub" ? (
              <div style={{ width: 40, height: 84, borderRadius: 20, background: "#121824", border: "8px solid #FFFFFF", boxShadow: "0 0 22px rgba(255,255,255,0.6)", boxSizing: "border-box" }} />
            ) : (
              <div style={{ width: 110, height: 54, borderRadius: 27, background: r.color, boxShadow: `0 0 18px ${r.color}` }} />
            )}
          </div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 60, color: "#E4EAF4" }}>{r.label}</div>
        </div>
      ))}
    </div>
  </div>
);

export const Preload: React.FC<{ srcs: string[] }> = ({ srcs }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
    {srcs.map((s) => (
      <Img key={s} src={staticFile(s)} style={{ width: 1, height: 1 }} />
    ))}
  </div>
);
