import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile } from "remotion";
import { chunkWords, EASE, FONT, settle, snap, tween, type Word } from "./premium";

export const TEX = "papercraft-desk";
const FIBRE = () => staticFile(`${TEX}/fibre.png`);

export const PAPER = {
  ink: "#241C15",
  inkSoft: "#6A5D51",
  cream: "#F8F2E4",
  white: "#FCF9F2",
  sticky: "#F8CF47",
  stickyDeep: "#E7B42A",
  pink: "#F3A3B6",
  mint: "#A4DBBE",
  sky: "#93C6E8",
  red: "#D93A37",
  redDeep: "#A8282A",
  green: "#2F9A5D",
  greenDeep: "#1F7444",
  blue: "#2C6FC0",
  navy: "#22324E",
  silver: "#D3CFC8",
  silverDeep: "#ACA69D",
  bezel: "#38332F",
  chai: "#A9682F",
  skin: "#E8B48D",
  skinDeep: "#CF946C",
  sleeve: "#3F6FB0",
  amber: "#F3B23B",
};

export const twos = (f: number) => f - (((f % 2) + 2) % 2);

export const boil = (f: number, id: string, amp = 1) => {
  const k = Math.floor(f / 4);
  return { x: (random(`bx-${id}-${k}`) - 0.5) * 2 * amp, y: (random(`by-${id}-${k}`) - 0.5) * 2 * amp, r: (random(`br-${id}-${k}`) - 0.5) * 0.6 * amp };
};

export const hop = (f: number, at: number) => snap(twos(f), at);
export const ease2 = (f: number, a: number, b: number, e = EASE.out) => tween(twos(f), a, b, e);
export const glide = (f: number, at: number) => settle(twos(f), at);

export const lift = (d: number) => {
  const k = Math.max(0, d);
  return `${2 + 3 * k}px ${3 + 5 * k}px ${4 + 8 * k}px rgba(58,32,10,${0.2 + 0.06 * Math.min(k, 3)}), ${0.8 + 0.4 * k}px ${1.2 + 0.6 * k}px ${1.4 + 0.6 * k}px rgba(48,26,8,0.32)`;
};

const liftFilter = (d: number) => {
  const k = Math.max(0, d);
  return `drop-shadow(${2 + 3 * k}px ${3 + 5 * k}px ${3 + 6 * k}px rgba(58,32,10,${0.24 + 0.06 * Math.min(k, 3)})) drop-shadow(${0.8 + 0.3 * k}px ${1.2 + 0.5 * k}px ${1 + 0.4 * k}px rgba(48,26,8,0.3))`;
};

const EDGE = "inset 1.5px 1.5px 0 rgba(255,255,255,0.42), inset -1.5px -1.5px 0 rgba(40,20,0,0.12)";

export const Fibre: React.FC<{ id: string; opacity?: number; radius?: number | string }> = ({ id, opacity = 1, radius }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      borderRadius: radius,
      pointerEvents: "none",
      backgroundImage: `url(${FIBRE()})`,
      backgroundSize: "512px 512px",
      backgroundPosition: `${Math.floor(random(`fx-${id}`) * 512)}px ${Math.floor(random(`fy-${id}`) * 512)}px`,
      mixBlendMode: "multiply",
      opacity,
    }}
  />
);

export type CardProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  id: string;
  f?: number;
  color?: string;
  radius?: number | string;
  rot?: number;
  depth?: number;
  amp?: number;
  clip?: string;
  sx?: number;
  sy?: number;
  origin?: string;
  opacity?: number;
  z?: number;
  fibre?: number;
  print?: number;
  style?: CSSProperties;
  children?: ReactNode;
};

export const Card: React.FC<CardProps> = ({ x, y, w, h, id, f, color = PAPER.cream, radius = 10, rot = 0, depth = 1, amp = 0.8, clip, sx = 1, sy = 1, origin = "50% 50%", opacity = 1, z, fibre = 1, print = 0, style, children }) => {
  const b = f === undefined ? { x: 0, y: 0, r: 0 } : boil(f, id, amp);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        zIndex: z,
        opacity,
        transformOrigin: origin,
        transform: `translate(${b.x}px, ${b.y}px) rotate(${rot + b.r}deg) scale(${sx}, ${sy})`,
        filter: clip ? liftFilter(depth) : undefined,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: color,
          backgroundImage: fibre > 0 ? `url(${FIBRE()})` : undefined,
          backgroundSize: "512px 512px",
          backgroundPosition: `${Math.floor(random(`fx-${id}`) * 512)}px ${Math.floor(random(`fy-${id}`) * 512)}px`,
          backgroundBlendMode: "multiply",
          borderRadius: clip ? 0 : radius,
          clipPath: clip,
          boxShadow: clip ? undefined : `${lift(depth)}, ${EDGE}`,
          overflow: "hidden",
          ...style,
        }}
      >
        {children}
        {print ? <Fibre id={`${id}-print`} opacity={print} /> : null}
      </div>
    </div>
  );
};

export const Preload: React.FC<{ extra?: string[] }> = ({ extra = [] }) => (
  <div style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
    {[...Array.from({ length: 6 }, (_, i) => `r6/grain-${i}.png`), `${TEX}/kraft.jpg`, `${TEX}/fibre.png`, "logos/mailinfra-logo-color.svg", ...extra].map((src) => (
      <Img key={src} src={staticFile(src)} style={{ width: 1, height: 1 }} />
    ))}
  </div>
);

export const Desk: React.FC<{ left?: number; top?: number; width?: number; height?: number }> = ({ left = -150, top = -260, width = 1460, height = 2660 }) => (
  <div style={{ position: "absolute", left, top, width, height, overflow: "hidden" }}>
    <Img src={staticFile(`${TEX}/kraft.jpg`)} style={{ position: "absolute", left: -260 - left, top: -460 - top, width: 1600, height: 3200 }} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, rgba(255,236,200,0.16) 0%, rgba(255,236,200,0) 40%, rgba(40,18,0,0.12) 100%)" }} />
  </div>
);

export const DeskLight: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 90% 70% at 18% 8%, rgba(255,238,205,0.18) 0%, rgba(255,238,205,0) 55%), radial-gradient(ellipse 80% 70% at 85% 100%, rgba(30,14,0,0.16) 0%, rgba(30,14,0,0) 60%)" }} />
);

export const Hand: React.FC<{ f: number; text: string; at: number; cps?: number; size?: number; color?: string; weight?: number; style?: CSSProperties }> = ({ f, text, at, cps = 22, size = 80, color = PAPER.ink, weight = 700, style }) => {
  const t = twos(f);
  return (
    <span style={{ fontFamily: FONT.hand, fontWeight: weight, fontSize: size, color, lineHeight: 1.02, whiteSpace: "pre", ...style }}>
      {text.split("").map((ch, i) => (
        <span key={i} style={{ opacity: t >= at + (i * 30) / cps ? 1 : 0 }}>
          {ch}
        </span>
      ))}
    </span>
  );
};

export const Stroke: React.FC<{ f: number; at: number; dur?: number; d: string; color?: string; width?: number; x?: number; y?: number; w: number; h: number }> = ({ f, at, dur = 10, d, color = PAPER.red, width = 9, x = 0, y = 0, w, h }) => {
  if (!Number.isFinite(at) || f < at) return null;
  const p = ease2(f, at, at + dur, EASE.inOut);
  if (p <= 0) return null;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: x, top: y, overflow: "visible", pointerEvents: "none" }}>
      <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={0.92} />
    </svg>
  );
};

export type Screen = { at: number; node: ReactNode; color?: string };

export const laptopDims = (w: number, deck = 0.36, lid = 0.6) => {
  const lidH = Math.round(w * lid);
  const deckH = Math.round(w * deck);
  const bez = Math.max(10, Math.round(w * 0.026));
  return { lidH, deckH, bez, screenW: w - bez * 2, screenH: lidH - bez * 2 - Math.round(w * 0.01) };
};

const KeyGrid: React.FC<{ w: number; h: number; rows?: number; cols?: number }> = ({ w, h, rows = 4, cols = 12 }) => {
  const gap = w * 0.012;
  const kw = (w - gap * (cols + 1)) / cols;
  const kh = (h - gap * (rows + 1)) / rows;
  const keysEls: ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === rows - 1 && c > 2 && c < cols - 3) {
        if (c === 3) keysEls.push(<rect key={`${r}-${c}`} x={gap + c * (kw + gap)} y={gap + r * (kh + gap)} width={kw * (cols - 6) + gap * (cols - 7)} height={kh} rx={kh * 0.22} fill="#EFEBE4" />);
        continue;
      }
      keysEls.push(<rect key={`${r}-${c}`} x={gap + c * (kw + gap)} y={gap + r * (kh + gap)} width={kw} height={kh} rx={kh * 0.22} fill="#EFEBE4" />);
    }
  }
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0, filter: "drop-shadow(1px 2px 1.5px rgba(60,40,20,0.35))" }}>
      {keysEls}
    </svg>
  );
};

export const PaperLaptop: React.FC<{ f: number; x: number; y: number; w: number; id: string; screens: Screen[]; rot?: number; depth?: number; swap?: number; deck?: number; lid?: number; children?: ReactNode; deckChildren?: ReactNode; opacity?: number }> = ({ f, x, y, w, id, screens, rot = 0, depth = 1.2, swap = 8, deck = 0.36, lid = 0.6, children, deckChildren, opacity = 1 }) => {
  const d = laptopDims(w, deck, lid);
  const b = boil(f, id, 0.6);
  let i = -1;
  screens.forEach((s, k) => {
    if (f >= s.at) i = k;
  });
  const cur = screens[Math.max(0, i)];
  const prev = i > 0 ? screens[i - 1] : undefined;
  const p = i > 0 ? hop(f, cur!.at) : 1;
  const moving = i > 0 && twos(f) < cur!.at + swap + 6;
  const deckW = w;
  const kbW = deckW * 0.86;
  const kbH = d.deckH * (deck < 0.25 ? 0.72 : 0.56);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: d.lidH + d.deckH, opacity, transform: `translate(${b.x}px, ${b.y}px) rotate(${rot + b.r * 0.5}deg)`, transformOrigin: "50% 50%" }}>
      <Card x={0} y={d.lidH - 6} w={deckW} h={d.deckH + 6} id={`${id}-deck`} color={PAPER.silver} radius={`10px 10px ${w * 0.05}px ${w * 0.05}px`} depth={depth}>
        <div style={{ position: "absolute", left: (deckW - kbW) / 2, top: d.deckH * 0.1, width: kbW, height: kbH, borderRadius: 8, background: "#BDB7AE" }}>
          <KeyGrid w={kbW} h={kbH} rows={d.deckH > 200 ? 4 : d.deckH > 90 ? 3 : 2} cols={12} />
        </div>
        <div style={{ display: deck < 0.25 ? "none" : undefined, position: "absolute", left: deckW * 0.36, top: d.deckH * 0.72, width: deckW * 0.28, height: d.deckH * 0.22, borderRadius: 8, background: "#C8C2B9", boxShadow: "inset 1px 1px 2px rgba(60,40,20,0.3), inset -1px -1px 0 rgba(255,255,255,0.5)" }} />
        {deckChildren}
      </Card>
      <Card x={0} y={0} w={w} h={d.lidH} id={`${id}-lid`} color={PAPER.silverDeep} radius={w * 0.035} depth={depth + 0.3}>
        <div style={{ position: "absolute", left: d.bez * 0.5, top: d.bez * 0.5, right: d.bez * 0.5, bottom: d.bez * 0.5, borderRadius: w * 0.028, background: PAPER.bezel }} />
        <div style={{ position: "absolute", left: d.bez, top: d.bez + Math.round(w * 0.01), width: d.screenW, height: d.screenH, overflow: "hidden", borderRadius: w * 0.012, background: "#2A2623" }}>
          {prev && moving ? (
            <div style={{ position: "absolute", inset: 0, transform: `translateY(${Math.min(1, p) * d.screenH * 1.05}px) rotate(${Math.min(1, p) * 3}deg)`, background: prev.color ?? PAPER.white }}>
              {prev.node}
              <Fibre id={`${id}-sp`} />
            </div>
          ) : null}
          <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - p) * -d.screenH * 1.05}px)`, background: cur?.color ?? PAPER.white, boxShadow: "0 6px 10px rgba(0,0,0,0.35)" }}>
            {cur?.node}
            <Fibre id={`${id}-s${i}`} />
          </div>
        </div>
        <div style={{ position: "absolute", left: w / 2 - 5, top: d.bez * 0.5 + 2, width: 10, height: 10, borderRadius: 5, background: "#1C1917" }} />
        {children}
      </Card>
    </div>
  );
};

export const Sticky: React.FC<{ f: number; x: number; y: number; size: number; id: string; color?: string; rot?: number; depth?: number; sx?: number; sy?: number; origin?: string; children?: ReactNode }> = ({ f, x, y, size, id, color = PAPER.sticky, rot = 0, depth = 1.4, sx, sy, origin, children }) => (
  <Card x={x} y={y} w={size} h={size} id={id} f={f} color={color} radius={4} rot={rot} depth={depth} sx={sx} sy={sy} origin={origin} print={0.7}>
    <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: size * 0.17, background: "linear-gradient(180deg, rgba(120,80,0,0.13), rgba(120,80,0,0))" }} />
    <div style={{ position: "absolute", right: 0, bottom: 0, width: size * 0.16, height: size * 0.16, background: "linear-gradient(135deg, rgba(0,0,0,0) 50%, rgba(255,255,255,0.55) 50%, rgba(220,200,150,0.9) 100%)", boxShadow: "-3px -3px 6px rgba(80,50,0,0.18)" }} />
    {children}
  </Card>
);

export const Envelope: React.FC<{ w: number; color?: string; stamp?: string; id: string }> = ({ w, color = PAPER.white, stamp = PAPER.red, id }) => {
  const h = w * 0.64;
  return (
    <div style={{ position: "absolute", inset: 0, width: w, height: h, backgroundColor: color, backgroundImage: `url(${FIBRE()})`, backgroundSize: "512px 512px", backgroundPosition: `${Math.floor(random(`fx-${id}`) * 512)}px 0px`, backgroundBlendMode: "multiply" }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0 }}>
        <path d={`M0 0 L${w / 2} ${h * 0.56} L${w} 0 Z`} fill="rgba(120,90,50,0.13)" />
        <path d={`M0 0 L${w / 2} ${h * 0.56} L${w} 0`} fill="none" stroke="rgba(90,60,30,0.35)" strokeWidth={Math.max(1.2, w * 0.012)} />
        <path d={`M0 ${h} L${w * 0.42} ${h * 0.48} M${w} ${h} L${w * 0.58} ${h * 0.48}`} fill="none" stroke="rgba(90,60,30,0.18)" strokeWidth={Math.max(1, w * 0.008)} />
        <rect x={w * 0.76} y={h * 0.1} width={w * 0.15} height={w * 0.15} rx={w * 0.012} fill={stamp} opacity={0.85} />
      </svg>
    </div>
  );
};

export const FlyingEnvelope: React.FC<{ f: number; id: string; from: [number, number]; to: [number, number]; at: number; dur?: number; w?: number; spin?: number; rest?: number; color?: string; stamp?: string; push?: number }> = ({ f, id, from, to, at, dur = 14, w = 150, spin = 360, rest = 0, color, stamp, push = 0 }) => {
  if (f < at) return null;
  const p = ease2(f, at, at + dur, EASE.out);
  const arc = Math.sin(Math.min(1, p) * Math.PI);
  const x = from[0] + (to[0] - from[0]) * p + push;
  const y = from[1] + (to[1] - from[1]) * p;
  const s = 0.55 + 0.45 * p + arc * 0.35;
  const r = rest + (1 - p) * spin;
  const h = w * 0.64;
  const b = boil(f, id, 0.6);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `translate(${b.x}px, ${b.y}px) rotate(${r + b.r}deg) scale(${s})`, boxShadow: lift(0.6 + arc * 3.2), borderRadius: 3 }}>
      <Envelope w={w} id={id} color={color} stamp={stamp} />
    </div>
  );
};

export const Stamp: React.FC<{ f: number; at: number; x: number; y: number; w: number; h: number; word: string; id: string; color?: string; rot?: number; size?: number; push?: number }> = ({ f, at, x, y, w, h, word, id, color = PAPER.red, rot = 0, size = 150, push = 0 }) => {
  if (f < at) return null;
  const t = twos(f);
  const p = snap(t, at);
  const sy = interpolate(t - at, [0, 2, 4, 6], [0.08, 0.45, 1.06, 1], { extrapolateRight: "clamp" });
  const air = Math.max(0, 1 - (t - at) / 6);
  return (
    <Card x={x + push} y={y} w={w} h={h} id={id} f={f} color={color} radius={14} rot={rot} depth={0.8 + air * 3} sy={sy} sx={0.96 + 0.04 * Math.min(1, p)} origin="50% 0%">
      <div style={{ position: "absolute", inset: 16, border: `6px dashed rgba(255,244,228,0.7)`, borderRadius: 8 }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 800, fontSize: size, letterSpacing: "0.02em", color: "#FFF4E4" }}>{word}</div>
    </Card>
  );
};

export const PaperPhone: React.FC<{ f: number; x: number; y: number; w: number; h: number; id: string; rot?: number; ringFrom?: number; ringTo?: number; push?: number; children?: ReactNode }> = ({ f, x, y, w, h, id, rot = 0, ringFrom = Infinity, ringTo = -Infinity, push = 0, children }) => {
  const t = twos(f);
  const ringing = t >= ringFrom && t < ringTo;
  const k = Math.floor(t / 2);
  const shake = ringing ? (k % 2 ? 1 : -1) * 1.3 * Math.min(1, (t - ringFrom) / 6) : 0;
  const arcs = ringing ? Math.floor((t - ringFrom) / 4) % 3 : -1;
  return (
    <div style={{ position: "absolute", left: x + push, top: y, width: w, height: h, transform: `rotate(${rot + shake}deg)`, transformOrigin: "50% 60%" }}>
      {ringing
        ? [0, 1, 2].map((a) => (
            <svg key={a} width={w + 260} height={h + 120} viewBox={`0 0 ${w + 260} ${h + 120}`} style={{ position: "absolute", left: -130, top: -60, overflow: "visible", filter: liftFilter(0.5) }}>
              {a <= arcs ? (
                <>
                  <path d={`M ${70 - a * 34} ${130 + a * 10} Q ${30 - a * 40} ${(h + 120) * 0.25} ${70 - a * 34} ${(h + 120) * 0.42 - a * 10}`} fill="none" stroke={PAPER.cream} strokeWidth={16} strokeLinecap="round" />
                  <path d={`M ${w + 190 + a * 34} ${130 + a * 10} Q ${w + 230 + a * 40} ${(h + 120) * 0.25} ${w + 190 + a * 34} ${(h + 120) * 0.42 - a * 10}`} fill="none" stroke={PAPER.cream} strokeWidth={16} strokeLinecap="round" />
                </>
              ) : null}
            </svg>
          ))
        : null}
      <Card x={0} y={0} w={w} h={h} id={`${id}-body`} color={PAPER.navy} radius={w * 0.13} depth={1.4}>
        <div style={{ position: "absolute", left: w * 0.045, top: w * 0.045, right: w * 0.045, bottom: w * 0.045, borderRadius: w * 0.1, background: PAPER.cream, overflow: "hidden" }}>
          {children}
          <Fibre id={`${id}-scr`} />
        </div>
        <div style={{ position: "absolute", left: w * 0.38, top: w * 0.075, width: w * 0.24, height: w * 0.05, borderRadius: w * 0.03, background: PAPER.navy }} />
      </Card>
    </div>
  );
};

export const PaperClip: React.FC<{ x: number; y: number; rot?: number; color?: string; s?: number }> = ({ x, y, rot = 0, color = "#9AA3AD", s = 1 }) => (
  <svg width={44 * s} height={140 * s} viewBox="0 0 44 140" style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, filter: liftFilter(0.4), overflow: "visible" }}>
    <path d="M15 40 V112 A8 8 0 0 0 31 112 V18 A12 12 0 0 0 7 18 V118 A15 15 0 0 0 37 118 V46" fill="none" stroke={color} strokeWidth={5.5} strokeLinecap="round" />
    <path d="M15 40 V112 A8 8 0 0 0 31 112 V18 A12 12 0 0 0 7 18 V118 A15 15 0 0 0 37 118 V46" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={1.6} strokeLinecap="round" transform="translate(-1 -1)" />
  </svg>
);

export const PaperHand: React.FC<{ x: number; y: number; rot?: number; pose?: "point" | "flat"; s?: number; sleeve?: string; press?: number }> = ({ x, y, rot = 0, pose = "point", s = 1, sleeve = PAPER.sleeve, press = 0 }) => {
  const skin = PAPER.skin;
  const line = PAPER.skinDeep;
  const tipX = 150;
  const tipY = 30;
  return (
    <svg width={300 * s} height={1100 * s} viewBox="0 0 300 1100" style={{ position: "absolute", left: x - tipX * s, top: y - tipY * s, transform: `rotate(${rot}deg) scale(${1 - press * 0.04})`, transformOrigin: `${tipX * s}px ${tipY * s}px`, filter: liftFilter(1.6 + (1 - press) * 0.8), overflow: "visible" }}>
      <rect x={58} y={430} width={184} height={700} rx={26} fill={sleeve} />
      <rect x={52} y={420} width={196} height={58} rx={18} fill="#FBF6EA" />
      <rect x={52} y={470} width={196} height={10} fill="rgba(0,0,0,0.12)" />
      {pose === "point" ? (
        <>
          <rect x={72} y={232} width={156} height={206} rx={60} fill={skin} />
          <rect x={128} y={tipY} width={46} height={240} rx={23} fill={skin} />
          <path d="M151 70 v-14" stroke={line} strokeWidth={4} strokeLinecap="round" />
          <rect x={176} y={208} width={42} height={84} rx={21} fill={skin} stroke={line} strokeWidth={3} />
          <rect x={86} y={210} width={42} height={84} rx={21} fill={skin} stroke={line} strokeWidth={3} />
          <rect x={30} y={268} width={52} height={120} rx={26} fill={skin} transform="rotate(-28 56 328)" stroke={line} strokeWidth={3} />
        </>
      ) : (
        <>
          <rect x={64} y={200} width={172} height={240} rx={56} fill={skin} />
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={70 + k * 41} y={[78, tipY, 44, 96][k]} width={40} height={210 - [78, tipY, 44, 96][k]! + 60} rx={20} fill={skin} stroke={line} strokeWidth={3} />
          ))}
          <rect x={18} y={262} width={54} height={136} rx={27} fill={skin} transform="rotate(-34 45 330)" stroke={line} strokeWidth={3} />
        </>
      )}
    </svg>
  );
};

const lerpColor = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i]! - v) * t)).join(",")})`;
};

export const Thermo: React.FC<{ f: number; x: number; y: number; len: number; level: number; steps: number; id: string; label?: string }> = ({ f, x, y, len, level, steps, id, label = "Warm-up" }) => {
  const bulb = 48;
  const tube = 62;
  const inner = len - bulb * 1.2 - 18;
  const lit = Math.round(level * steps);
  const ramp = (k: number) => {
    const t = steps > 1 ? k / (steps - 1) : 1;
    return t < 0.45 ? lerpColor("#7DB7E3", "#F4C44A", t / 0.45) : lerpColor("#F4C44A", "#E8592E", (t - 0.45) / 0.55);
  };
  const warm = lit > 0 ? ramp(lit - 1) : "#C9D9E4";
  return (
    <div style={{ position: "absolute", left: x, top: y, width: len, height: 150 }}>
      <div style={{ position: "absolute", left: bulb * 2 + 12, top: 0, fontFamily: FONT.hand, fontWeight: 700, fontSize: 50, color: PAPER.ink, lineHeight: 1 }}>{label}</div>
      <Card x={bulb * 0.7} y={66} w={len - bulb * 0.7} h={tube} id={`${id}-tube`} f={f} color={PAPER.white} radius={tube / 2} depth={0.9}>
        {Array.from({ length: steps }, (_, k) => (
          <div key={k} style={{ position: "absolute", left: bulb * 0.6 + 6 + (k * inner) / steps, top: 9, width: inner / steps - 6, height: tube - 18, borderRadius: 6, background: k < lit ? ramp(k) : "rgba(120,100,80,0.12)", boxShadow: k < lit ? "inset 1px 1px 0 rgba(255,255,255,0.4)" : "inset 1px 1px 2px rgba(60,40,20,0.18)" }} />
        ))}
      </Card>
      <Card x={0} y={66 + tube / 2 - bulb} w={bulb * 2} h={bulb * 2} id={`${id}-bulb`} f={f} color={warm} radius="50%" depth={1.1}>
        <div style={{ position: "absolute", left: bulb * 0.45, top: bulb * 0.4, width: bulb * 0.42, height: bulb * 0.3, borderRadius: "50%", background: "rgba(255,255,255,0.45)" }} />
      </Card>
    </div>
  );
};

export const LimitDial: React.FC<{ f: number; x: number; y: number; r: number; turn: number; id: string; label?: string; safe?: number }> = ({ f, x, y, r, turn, id, label = "Limit", safe = 0 }) => {
  const ang = -120 + turn * 70;
  const seg = (a0: number, a1: number, color: string) => {
    const rr = r * 0.78;
    const p0 = [r + rr * Math.sin((a0 * Math.PI) / 180), r - rr * Math.cos((a0 * Math.PI) / 180)];
    const p1 = [r + rr * Math.sin((a1 * Math.PI) / 180), r - rr * Math.cos((a1 * Math.PI) / 180)];
    return <path d={`M${p0[0]} ${p0[1]} A${rr} ${rr} 0 0 1 ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={r * 0.2} />;
  };
  return (
    <div style={{ position: "absolute", left: x, top: y, width: r * 2 + 260, height: r * 2 }}>
      <Card x={r * 1.2} y={r - 44} w={260} h={88} id={`${id}-tab`} f={f} color={safe > 0.5 ? PAPER.mint : PAPER.cream} radius={12} depth={0.8}>
        <div style={{ position: "absolute", left: r * 0.95, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: FONT.display, fontWeight: 680, fontSize: 50, letterSpacing: "-0.03em", color: PAPER.ink }}>{label}</div>
      </Card>
      <Card x={0} y={0} w={r * 2} h={r * 2} id={`${id}-face`} f={f} color={PAPER.cream} radius="50%" depth={1.2}>
        <svg width={r * 2} height={r * 2} viewBox={`0 0 ${r * 2} ${r * 2}`} style={{ position: "absolute", inset: 0 }}>
          {seg(-120, -40, PAPER.green)}
          {seg(-40, 40, PAPER.amber)}
          {seg(40, 120, PAPER.red)}
        </svg>
      </Card>
      <div style={{ position: "absolute", left: r * 0.42, top: r * 0.42, width: r * 1.16, height: r * 1.16, transform: `rotate(${ang}deg)` }}>
        <Card x={0} y={0} w={r * 1.16} h={r * 1.16} id={`${id}-knob`} color={PAPER.navy} radius="50%" depth={1.4} fibre={0.7}>
          <div style={{ position: "absolute", left: r * 0.58 - 5, top: r * 0.08, width: 10, height: r * 0.36, borderRadius: 5, background: PAPER.cream }} />
        </Card>
      </div>
    </div>
  );
};

export type CalPage = { top: string; big: string; color?: string; bigColor?: string; hand?: boolean };

export const CalendarPad: React.FC<{ f: number; x: number; y: number; w: number; h: number; id: string; pages: CalPage[]; flips: number[]; rot?: number; flipDur?: number }> = ({ f, x, y, w, h, id, pages, flips, rot = 0, flipDur = 6 }) => {
  const t = twos(f);
  let n = 0;
  flips.forEach((at) => {
    if (t >= at + flipDur) n++;
  });
  const flipping = flips.findIndex((at) => t >= at && t < at + flipDur);
  const q = flipping >= 0 ? (t - flips[flipping]!) / flipDur : 0;
  const bind = 70;
  const Page: React.FC<{ p: CalPage; k: number }> = ({ p, k }) => (
    <div style={{ position: "absolute", inset: 0, background: p.color ?? PAPER.white, borderRadius: "0 0 10px 10px" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h * 0.2, background: PAPER.red, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: 52, letterSpacing: "-0.02em", color: "#FFF4E4" }}>{p.top}</div>
      <div style={{ position: "absolute", left: 20, right: 20, top: h * 0.2, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: p.hand ? FONT.hand : FONT.display, fontWeight: p.hand ? 700 : 700, fontSize: p.hand ? 104 : 120, lineHeight: 1, letterSpacing: p.hand ? "0" : "-0.045em", color: p.bigColor ?? PAPER.ink }}>{p.big}</div>
      <Fibre id={`${id}-pg${k}`} />
    </div>
  );
  const cur = pages[Math.min(n, pages.length - 1)]!;
  const next = pages[Math.min(n + 1, pages.length - 1)]!;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h + bind, transform: `rotate(${rot}deg)` }}>
      <Card x={6} y={bind + 8} w={w - 12} h={h} id={`${id}-under`} color="#E9E2D3" radius="0 0 12px 12px" depth={1.6} />
      <div style={{ position: "absolute", left: 0, top: bind, width: w, height: h, boxShadow: lift(1), borderRadius: "0 0 10px 10px" }}>
        <Page p={flipping >= 0 ? next : cur} k={flipping >= 0 ? n + 1 : n} />
        {flipping >= 0 && q < 0.5 ? (
          <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 0%", transform: `scaleY(${1 - q * 2})`, boxShadow: lift(1.5) }}>
            <Page p={cur} k={n} />
          </div>
        ) : null}
      </div>
      {flipping >= 0 && q >= 0.5 ? (
        <div style={{ position: "absolute", left: 0, top: bind - h * (q * 2 - 1) * 0.55, width: w, height: h * (q * 2 - 1) * 0.55, background: "#E6DFD0", borderRadius: "10px 10px 0 0", boxShadow: lift(2) }}>
          <Fibre id={`${id}-back`} />
        </div>
      ) : null}
      <Card x={-10} y={0} w={w + 20} h={bind + 14} id={`${id}-bind`} color={PAPER.navy} radius={12} depth={1.4}>
        {[0.25, 0.75].map((k) => (
          <div key={k} style={{ position: "absolute", left: (w + 20) * k - 18, top: (bind + 14) / 2 - 18, width: 36, height: 36, borderRadius: 18, background: "#11192A", boxShadow: "inset 2px 2px 3px rgba(0,0,0,0.5)" }} />
        ))}
      </Card>
    </div>
  );
};

const ribbonPath = (L: number, h0: number, dir: number, W: number, ph: number, wild: number) => {
  const N = 44;
  let x = Math.cos(h0) * L * 0.12;
  let y = Math.sin(h0) * L * 0.12;
  const pts: [number, number][] = [[x, y]];
  for (let k = 1; k <= N; k++) {
    const s = k / N;
    const h = h0 + dir * (0.55 + wild * 0.5) * Math.sin(s * Math.PI * 1.6 + ph) + dir * 2.6 * s ** 3;
    x += Math.cos(h) * (L / N) * (1 - s * 0.35);
    y += Math.sin(h) * (L / N) * (1 - s * 0.35);
    pts.push([x, y]);
  }
  const left: string[] = [];
  const right: string[] = [];
  pts.forEach((p, k) => {
    const a = pts[Math.max(0, k - 1)]!;
    const b = pts[Math.min(N, k + 1)]!;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const s = k / N;
    const wd = W * (0.35 + 0.65 * Math.sin(Math.min(1, s * 3) * Math.PI * 0.5)) * (1 - s * 0.7) * (0.55 + 0.45 * Math.abs(Math.cos(s * 6 - ph)));
    left.push(`${(p[0] - (dy / len) * wd).toFixed(1)} ${(p[1] + (dx / len) * wd).toFixed(1)}`);
    right.push(`${(p[0] + (dy / len) * wd).toFixed(1)} ${(p[1] - (dx / len) * wd).toFixed(1)}`);
  });
  return `M${left.join(" L")} L${right.reverse().join(" L")} Z`;
};

export const ChaiCup: React.FC<{ f: number; x: number; y: number; r: number; id: string; wild?: number; push?: number }> = ({ f, x, y, r, id, wild = 0, push = 0 }) => {
  const t = twos(f);
  const ph = t * 0.07 * (1 + wild * 2.5);
  const ribbons = [
    ribbonPath(r * 3.6, -1.35, 1, r * 0.3, ph, wild),
    ribbonPath(r * 2.8, -1.85, -1, r * 0.24, ph + 1.7, wild),
    ribbonPath(r * 2.2, -1.05, 1, r * 0.18, ph + 3.1, wild),
  ];
  const L = r * 4;
  const shake = wild > 0 ? boil(f, `${id}-w`, 3 * wild) : { x: 0, y: 0, r: 0 };
  return (
    <div style={{ position: "absolute", left: x - r * 1.4 + push + shake.x, top: y - r * 1.4 + shake.y, width: r * 2.8, height: r * 2.8 }}>
      <Card x={0} y={0} w={r * 2.8} h={r * 2.8} id={`${id}-saucer`} color={PAPER.white} radius="50%" depth={0.9}>
        <div style={{ position: "absolute", inset: r * 0.22, borderRadius: "50%", border: "3px solid rgba(150,120,90,0.25)" }} />
      </Card>
      <Card x={r * 2.05} y={r * 1.18} w={r * 0.62} h={r * 0.44} id={`${id}-handle`} color={PAPER.white} radius={r * 0.22} depth={1}>
        <div style={{ position: "absolute", left: r * 0.2, top: r * 0.12, width: r * 0.3, height: r * 0.2, borderRadius: r * 0.1, background: "rgba(140,110,80,0.25)" }} />
      </Card>
      <Card x={r * 0.4} y={r * 0.4} w={r * 2} h={r * 2} id={`${id}-cup`} f={f} color={PAPER.white} radius="50%" depth={1.6}>
        <div style={{ position: "absolute", inset: r * 0.14, borderRadius: "50%", background: `radial-gradient(circle at 40% 38%, #C98B4E 0%, ${PAPER.chai} 55%, #8C5124 100%)`, boxShadow: "inset 4px 6px 10px rgba(60,25,0,0.45)" }} />
        <div style={{ position: "absolute", left: r * 0.5, top: r * 0.42, width: r * 0.55, height: r * 0.22, borderRadius: "50%", background: "rgba(255,240,215,0.35)", transform: "rotate(-24deg)" }} />
      </Card>
      <svg width={L * 2} height={L * 2} viewBox={`${-L} ${-L} ${L * 2} ${L * 2}`} style={{ position: "absolute", left: r * 1.4 - L, top: r * 1.4 - L, overflow: "visible", filter: liftFilter(2.6), pointerEvents: "none" }}>
        {ribbons.map((d, k) => (
          <g key={k} opacity={[0.9, 0.78, 0.7][k]}>
            <path d={d} fill={PAPER.white} />
            <path d={d} fill="none" stroke="rgba(150,130,110,0.3)" strokeWidth={1.5} />
          </g>
        ))}
      </svg>
    </div>
  );
};

export const Pencil: React.FC<{ x: number; y: number; len: number; rot?: number }> = ({ x, y, len, rot = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: len, height: 40, transform: `rotate(${rot}deg)`, filter: liftFilter(0.8) }}>
    <svg width={len} height={40} viewBox={`0 0 ${len} 40`}>
      <rect x={0} y={4} width={50} height={32} rx={8} fill={PAPER.pink} />
      <rect x={44} y={4} width={34} height={32} fill="#B8B2A8" />
      <rect x={78} y={4} width={len - 150} height={32} fill={PAPER.amber} />
      <rect x={78} y={15} width={len - 150} height={10} fill="#E09D24" />
      <path d={`M${len - 72} 4 L${len - 8} 20 L${len - 72} 36 Z`} fill="#EBC79B" />
      <path d={`M${len - 26} 15 L${len - 6} 20 L${len - 26} 25 Z`} fill="#2E2A28" />
    </svg>
  </div>
);

export const Sticker: React.FC<{ f: number; x: number; y: number; d: number; id: string; color?: string; rot?: number; s?: number; children: ReactNode }> = ({ f, x, y, d, id, color = PAPER.green, rot = 0, s = 1, children }) => (
  <Card x={x} y={y} w={d} h={d} id={id} f={f} color={color} radius="50%" rot={rot} depth={1 + (1 - Math.min(1, s)) * 2} sx={s} sy={s}>
    <div style={{ position: "absolute", inset: d * 0.06, borderRadius: "50%", border: "4px solid rgba(255,250,240,0.55)" }} />
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>{children}</div>
  </Card>
);

export const PaperCaption: React.FC<{ f: number; words: Word[]; voAt: number; y?: number; hide?: [number, number][]; max?: number; size?: number }> = ({ f, words, voAt, y = 1230, hide = [], max = 4, size = 56 }) => {
  if (hide.some(([a, b]) => f >= a && f < b)) return null;
  const t = f / 30 - voAt;
  const chunks = chunkWords(words, max);
  const k = chunks.findIndex((c, i) => t >= c.words[0]!.start - 0.08 && (i === chunks.length - 1 ? t <= c.words[c.words.length - 1]!.end + 0.6 : t < chunks[i + 1]!.words[0]!.start - 0.08));
  if (k < 0) return null;
  const cur = chunks[k]!;
  const startF = Math.round((cur.words[0]!.start - 0.08 + voAt) * 30);
  const p = hop(f, startF);
  const b = boil(f, `cap${k}`, 0.6);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ position: "relative", padding: "16px 30px 18px", borderRadius: 8, background: PAPER.white, boxShadow: `${lift(1.2)}, ${EDGE}`, transform: `translate(${b.x}px, ${b.y}px) rotate(${(k % 2 ? 0.8 : -0.8) + b.r}deg) scale(${0.9 + 0.1 * Math.min(1.1, p)})`, maxWidth: 940, overflow: "hidden" }}>
        <span style={{ position: "relative", fontFamily: FONT.ui, fontWeight: 650, fontSize: size, letterSpacing: "-0.015em", lineHeight: 1.15, color: PAPER.ink }}>
          {cur.words.map((wd, i) => (
            <span key={i} style={{ color: t >= wd.start - 0.03 ? PAPER.ink : "rgba(36,28,21,0.3)" }}>
              {wd.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </span>
        <Fibre id={`cap-${k}`} />
      </div>
    </div>
  );
};

export const Banner: React.FC<{ f: number; at: number; y: number; h: number; id: string; children?: ReactNode }> = ({ f, at, y, h, id, children }) => {
  if (f < at) return null;
  const t = twos(f);
  const open = interpolate(t - at, [0, 2, 4, 6, 8], [0.12, 0.5, 0.86, 1.03, 1], { extrapolateRight: "clamp" });
  const tail = interpolate(t - at, [4, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE.out });
  const tailH = h * 0.42;
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: h }}>
      {[-1, 1].map((side) => (
        <Card
          key={side}
          x={side < 0 ? -60 + (1 - tail) * 200 : 820 - (1 - tail) * 200}
          y={h * 0.62}
          w={320}
          h={tailH}
          id={`${id}-tail${side}`}
          f={f}
          color={PAPER.blue}
          depth={1}
          opacity={tail > 0 ? 1 : 0}
          clip={side < 0 ? "polygon(0 0, 100% 0, 100% 100%, 0 100%, 22% 50%)" : "polygon(0 0, 100% 0, 78% 50%, 100% 100%, 0 100%)"}
        />
      ))}
      <Card x={40} y={0} w={1000} h={h} id={`${id}-back`} f={f} color={PAPER.navy} radius={18} depth={2.4} sx={open} origin="50% 50%" />
      <Card x={62} y={18} w={956} h={h - 36} id={`${id}-front`} f={f} color={PAPER.cream} radius={12} depth={0.8} sx={open} origin="50% 50%">
        <div style={{ position: "absolute", inset: 0, opacity: open > 0.8 ? 1 : 0 }}>{children}</div>
      </Card>
    </div>
  );
};
