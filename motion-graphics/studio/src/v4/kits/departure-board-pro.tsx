import type { CSSProperties, ReactNode } from "react";
import { Img, random, staticFile } from "remotion";
import { FONT } from "./premium";

export const DB = {
  housing: "#1A1C21",
  housingDeep: "#111216",
  recess: "#07080A",
  flapHi: "#303238",
  flapTop: "#272A2F",
  flapBot: "#1F2125",
  flapLo: "#1A1B1F",
  glyph: "#F3EFE6",
  amber: "#F6B52A",
  green: "#22A863",
  greenText: "#43DD8A",
  red: "#D9372E",
  blue: "#2870BC",
  ink: "#141518",
  cream: "#F4EFE4",
  teal: "#46C1B0",
  label: "#8F8B82",
  floor: "#1C1915",
  floorLine: 1290,
};

export type Cam = { x: number; y: number; s: number };

export const camTransform = (c: Cam, k = 1) => {
  const s = 1 + (c.s - 1) * k;
  const x = 540 + (c.x - 540) * k;
  const y = 960 + (c.y - 960) * k;
  return `translate(540px, 960px) scale(${s}) translate(${-x}px, ${-y}px)`;
};

export const Layer: React.FC<{ cam: Cam; k?: number; children: ReactNode }> = ({ cam, k = 1, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: camTransform(cam, k) }}>{children}</div>
);

export const Preload: React.FC<{ srcs: string[] }> = ({ srcs }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
    {srcs.map((s) => (
      <Img key={s} src={staticFile(s)} style={{ width: 1, height: 1 }} />
    ))}
  </div>
);

export type Flip<T> = { from: T; to: T; s: number; d: number; last: boolean };
export const FLIP_P = 2.5;
export const FLIP_LAST = 4.5;
export const FLIP_BOUNCE = 9;

const fall = (u: number) => -180 * Math.pow(Math.min(1, Math.max(0, u)), 1.55);
const rebound = (t: number) => -180 + 22 * Math.exp(-t / 2.6) * Math.abs(Math.sin((t * Math.PI) / 3.3));

export type Tok = { k: string; tone: string };
export type DrumStep = { at: number; key: string; tone?: string; land?: number; cap?: [number, number] };

export const drumFlips = (steps: DrumStep[], drum: string[], seed: string, delay = 0, cap: [number, number] = [2, 5], baseTone: string = DB.glyph) => {
  const L = drum.length;
  const first = steps[0];
  let cur: Tok = { k: first?.key ?? drum[0] ?? "", tone: first?.tone ?? baseTone };
  const initial = cur;
  const flips: Flip<Tok>[] = [];
  let free = -1e9;
  for (let n = 1; n < steps.length; n++) {
    const st = steps[n]!;
    const target: Tok = { k: st.key, tone: st.tone ?? baseTone };
    if (target.k === cur.k && target.tone === cur.tone && st.land === undefined) continue;
    const ci = drum.indexOf(cur.k);
    const ti = Math.max(0, drum.indexOf(target.k));
    const s0 = Math.max(st.at + delay, free);
    let count: number;
    if (st.land !== undefined) {
      count = Math.max(1, Math.floor((st.land - s0 - FLIP_LAST) / FLIP_P) + 1);
    } else {
      const dist = ci < 0 ? 1 : (ti - ci + L) % L || 1;
      const c = st.cap ?? cap;
      count = Math.min(dist, c[0] + Math.floor(random(`${seed}-${n}`) * (c[1] - c[0] + 1)));
    }
    let from = cur;
    for (let j = 0; j < count; j++) {
      const last = j === count - 1;
      const to: Tok = last ? target : { k: drum[(((ti - (count - 1 - j)) % L) + L) % L] ?? "", tone: target.tone };
      const s = s0 + j * FLIP_P;
      const d = last ? FLIP_LAST : FLIP_P;
      flips.push({ from, to, s, d, last });
      from = to;
      free = s + d;
    }
    cur = target;
  }
  return { flips, initial };
};

type FlapState<T> = { top: T; bottom: T; a: number | null; from: T; to: T; ghosts: number[]; shade: number };

export const flapAt = <T,>(f: number, flips: Flip<T>[], initial: T): FlapState<T> => {
  let k = -1;
  for (let i = 0; i < flips.length; i++) {
    if (flips[i]!.s <= f) k = i;
    else break;
  }
  if (k < 0) return { top: initial, bottom: initial, a: null, from: initial, to: initial, ghosts: [], shade: 0 };
  const fl = flips[k]!;
  const landAt = fl.s + fl.d;
  const end = landAt + (fl.last ? FLIP_BOUNCE : 0);
  if (f >= end) return { top: fl.to, bottom: fl.to, a: null, from: fl.to, to: fl.to, ghosts: [], shade: 0 };
  const angle = (t: number) => (t < fl.s ? 0 : t < landAt ? fall((t - fl.s) / fl.d) : rebound(t - landAt));
  const a = angle(f);
  const falling = f < landAt;
  const ghosts = falling ? [f - 0.34, f - 0.68].filter((t) => t >= fl.s).map(angle).filter((g) => Math.abs(g - a) > 10) : [];
  return { top: fl.to, bottom: falling ? fl.from : fl.to, a, from: fl.from, to: fl.to, ghosts, shade: falling ? 0.34 * Math.sin((Math.PI * (f - fl.s)) / fl.d) : 0 };
};

const Half: React.FC<{ w: number; h: number; part: "top" | "bottom"; r: number; style?: CSSProperties; shade?: number; children: ReactNode }> = ({ w, h, part, r, style, shade = 0, children }) => (
  <div style={{ position: "absolute", left: 0, top: part === "top" ? 0 : h / 2, width: w, height: h / 2, overflow: "hidden", borderRadius: part === "top" ? `${r}px ${r}px 0 0` : `0 0 ${r}px ${r}px`, ...style }}>
    <div style={{ position: "absolute", left: 0, top: part === "top" ? 0 : -h / 2, width: w, height: h }}>{children}</div>
    <div style={{ position: "absolute", left: 0, right: 0, height: 1.5, background: "rgba(0,0,0,0.9)", ...(part === "top" ? { bottom: 0 } : { top: 0 }) }} />
    {shade > 0.005 && <div style={{ position: "absolute", inset: 0, background: "#000", opacity: shade }} />}
  </div>
);

export function FlapModule<T>({ f, x, y, w, h, flips, initial, face, r = 6, pins = true }: { f: number; x: number; y: number; w: number; h: number; flips: Flip<T>[]; initial: T; face: (item: T) => ReactNode; r?: number; pins?: boolean }) {
  const st = flapAt(f, flips, initial);
  const leaf = (a: number, opacity: number, key: string) => {
    if (a > -0.6 || a < -179.4 || Math.abs(a + 90) < 1.2) return null;
    const rad = (a * Math.PI) / 180;
    const near = 1 + 0.05 * Math.abs(Math.sin(rad));
    if (a > -90) {
      return (
        <Half key={key} w={w} h={h} part="top" r={r} shade={0.62 * (-a / 90)} style={{ transformOrigin: "50% 100%", transform: `scale(${near}, ${Math.cos(rad)})`, opacity }}>
          {face(st.from)}
        </Half>
      );
    }
    return (
      <Half key={key} w={w} h={h} part="bottom" r={r} shade={0.55 * ((a + 180) / 90)} style={{ transformOrigin: "50% 0%", transform: `scale(${near}, ${-Math.cos(rad)})`, opacity }}>
        {face(st.to)}
      </Half>
    );
  };
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      <Half w={w} h={h} part="top" r={r}>
        {face(st.top)}
      </Half>
      <Half w={w} h={h} part="bottom" r={r} shade={st.shade}>
        {face(st.bottom)}
      </Half>
      {st.a !== null && st.ghosts.map((g, i) => leaf(g, i === 0 ? 0.42 : 0.2, `g${i}`))}
      {st.a !== null && leaf(st.a, 1, "m")}
      {pins && (
        <>
          <div style={{ position: "absolute", left: -3, top: h / 2 - 6, width: 6, height: 12, borderRadius: 2, background: "#3B3E45" }} />
          <div style={{ position: "absolute", right: -3, top: h / 2 - 6, width: 6, height: 12, borderRadius: 2, background: "#3B3E45" }} />
        </>
      )}
    </div>
  );
}

export const GlyphFace: React.FC<{ g: Tok; h: number; weight?: number }> = ({ g, h, weight = 640 }) => (
  <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${DB.flapHi} 0%, ${DB.flapTop} 48%, ${DB.flapBot} 52%, ${DB.flapLo} 100%)` }}>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", paddingTop: h * 0.035, fontFamily: FONT.display, fontWeight: weight, fontSize: h * 0.76, lineHeight: 1, letterSpacing: 0, color: g.tone }}>{g.k}</div>
  </div>
);

export const ALPHA = " ABCDEFGHIJKLMNOPQRSTUVWXYZ.-:'".split("");

export type Step = { text: string; at: number; color?: string | ((i: number) => string); align?: "left" | "center" };

export const pad = (text: string, cols: number, align: "left" | "center" = "left") => {
  const t = text.toUpperCase().slice(0, cols);
  if (align === "left") return t.padEnd(cols, " ");
  const left = Math.floor((cols - t.length) / 2);
  return (" ".repeat(left) + t).padEnd(cols, " ");
};

export const FlapLine: React.FC<{ f: number; x: number; y: number; cols: number; cw: number; ch: number; gap?: number; steps: Step[]; seed: string; stagger?: number }> = ({ f, x, y, cols, cw, ch, gap = 6, steps, seed, stagger = 1.6 }) => (
  <>
    {Array.from({ length: cols }).map((_, i) => {
      const ds: DrumStep[] = steps.map((s) => ({ at: s.at, key: pad(s.text, cols, s.align)[i] ?? " ", tone: typeof s.color === "function" ? s.color(i) : s.color }));
      const { flips, initial } = drumFlips(ds, ALPHA, `${seed}-${i}`, i * stagger + random(`${seed}-j${i}`) * 1.2);
      return <FlapModule key={i} f={f} x={x + i * (cw + gap)} y={y} w={cw} h={ch} flips={flips} initial={initial} face={(g) => <GlyphFace g={g} h={ch} />} />;
    })}
  </>
);

export type Card = { text: string; bg: string; fg: string; size?: number; sentence?: boolean; logo?: boolean };

export const CardFace: React.FC<{ card: Card | undefined; h: number; fontScale: number }> = ({ card, h, fontScale }) => {
  const c = card ?? { text: "", bg: DB.flapTop, fg: DB.glyph };
  return (
    <div style={{ position: "absolute", inset: 0, background: c.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.09), rgba(255,255,255,0) 46%, rgba(0,0,0,0.12) 54%, rgba(0,0,0,0.22))" }} />
      {c.logo ? (
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ position: "relative", height: h * 0.64 }} />
      ) : (
        <span style={{ position: "relative", paddingTop: h * 0.03, fontFamily: FONT.display, fontWeight: 700, fontSize: h * fontScale * (c.size ?? 1), lineHeight: 1, letterSpacing: c.sentence ? "-0.025em" : "0.05em", color: c.fg, whiteSpace: "nowrap" }}>{c.text}</span>
      )}
    </div>
  );
};

export const WordFlap: React.FC<{ f: number; x: number; y: number; w: number; h: number; steps: DrumStep[]; drum: string[]; cards: Record<string, Card>; seed: string; fontScale?: number; cap?: [number, number]; r?: number }> = ({ f, x, y, w, h, steps, drum, cards, seed, fontScale = 0.6, cap = [2, 3], r = 8 }) => {
  const { flips, initial } = drumFlips(steps, drum, seed, 0, cap);
  return <FlapModule f={f} x={x} y={y} w={w} h={h} r={r} flips={flips} initial={initial} face={(t) => <CardFace card={cards[t.k]} h={h} fontScale={fontScale} />} />;
};

export const cardAt = (f: number, steps: DrumStep[]) => {
  let key = steps[0]?.key ?? "";
  for (const s of steps) if (f >= (s.land ?? s.at + 6)) key = s.key;
  return key;
};

export const Plane: React.FC<{ size: number; color?: string; rot?: number }> = ({ size, color = DB.ink, rot = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", transform: `rotate(${rot}deg)` }}>
    <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" fill={color} />
  </svg>
);

export const Envelope: React.FC<{ w: number; kind: "cold" | "invoice" | "support" }> = ({ w, kind }) => {
  const fill = kind === "cold" ? DB.amber : kind === "invoice" ? DB.cream : DB.teal;
  const line = kind === "cold" ? "#7A4C00" : kind === "invoice" ? DB.blue : "#0F5249";
  return (
    <svg width={w} height={w * 0.7} viewBox="0 0 40 28" style={{ display: "block", overflow: "visible" }}>
      <rect x="2.5" y="3.5" width="37" height="25" rx="3.5" fill="rgba(0,0,0,0.45)" />
      <rect x="1" y="1" width="37" height="25" rx="3.5" fill={fill} />
      <path d="M2.5 3 L19.5 15.5 L36.5 3" fill="none" stroke={line} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
};

export const BOARD = { x: 40, y: 280, w: 1000, h: 910, pad: 35, cw: 72, ch: 112, gap: 6, cols: 12, titleCols: 10, rowTop: 200, pitch: 236, cardH: 86 };

export const boardRowY = (r: number) => BOARD.y + BOARD.rowTop + r * BOARD.pitch;
export const boardCardY = (r: number) => boardRowY(r) + BOARD.ch + 8;
export const rowText = (dest: string, gate = "") => dest.padEnd(BOARD.cols - 1, " ") + gate;

export type BoardRow = { chars: Step[]; card: DrumStep[]; seed: string };

export const Board: React.FC<{
  f: number;
  title: Step[];
  rows: BoardRow[];
  cards: Record<string, Card>;
  drum: string[];
  lamp?: { y: number; color: string; on: number };
  glow?: string;
  jolt?: [number, number, number];
}> = ({ f, title, rows, cards, drum, lamp, glow, jolt = [0, 0, 0] }) => {
  const { x, y, w, h, pad, cw, ch, gap, cols } = BOARD;
  const lineW = cols * cw + (cols - 1) * gap;
  const titleX = x + pad + 110 + 20;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${jolt[0]}px, ${jolt[1]}px) rotate(${jolt[2]}deg)`, transformOrigin: `${x + w / 2}px ${y}px` }}>
      {[x + 170, x + w - 170].map((rx) => (
        <div key={rx} style={{ position: "absolute", left: rx - 7, top: -40, width: 14, height: y + 44, background: "linear-gradient(90deg, #2A2D33, #5A5E66 40%, #24262B)" }} />
      ))}
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 20, background: `linear-gradient(162deg, #2B2E35 0%, ${DB.housing} 34%, ${DB.housingDeep} 100%)`, boxShadow: "34px 48px 90px rgba(4,3,8,0.62), inset 3px 3px 0 rgba(255,206,160,0.22), inset -3px -3px 0 rgba(0,0,0,0.65), inset 0 0 0 8px #15161A" }} />
      {glow && <div style={{ position: "absolute", left: x - 160, top: y + 60, width: w + 320, height: h + 120, background: `radial-gradient(closest-side, ${glow}, rgba(0,0,0,0))`, opacity: 0.7 }} />}
      {[
        [x + 16, y + 16],
        [x + w - 26, y + 16],
        [x + 16, y + h - 26],
        [x + w - 26, y + h - 26],
      ].map(([sx, sy]) => (
        <div key={`${sx}-${sy}`} style={{ position: "absolute", left: sx, top: sy, width: 10, height: 10, borderRadius: 5, background: "radial-gradient(circle at 35% 35%, #8A8E96, #2C2E33)" }} />
      ))}
      <div style={{ position: "absolute", left: x + pad - 8, top: y + 22, width: w - 2 * pad + 16, height: ch + 16, borderRadius: 12, background: DB.recess }} />
      <div style={{ position: "absolute", left: x + pad, top: y + 30, width: 110, height: ch, borderRadius: 8, background: `linear-gradient(180deg, #FFD36B, ${DB.amber})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 30px rgba(246,181,42,0.35)" }}>
        <Plane size={74} rot={45} />
      </div>
      <FlapLine f={f} x={titleX} y={y + 30} cols={BOARD.titleCols} cw={cw} ch={ch} gap={gap} steps={title} seed="title" />
      <div style={{ position: "absolute", left: x + pad, top: y + 156, width: lineW, display: "flex", justifyContent: "space-between", fontFamily: FONT.ui, fontWeight: 650, fontSize: 32, letterSpacing: "0.16em", color: DB.label }}>
        <span>DESTINATION</span>
        <span>GATE</span>
      </div>
      {rows.map((row, r) => (
        <div key={row.seed}>
          <div style={{ position: "absolute", left: x + pad - 8, top: boardRowY(r) - 8, width: lineW + 16, height: ch + BOARD.cardH + 8 + 16, borderRadius: 12, background: DB.recess }} />
          <FlapLine f={f} x={x + pad} y={boardRowY(r)} cols={cols} cw={cw} ch={ch} gap={gap} steps={row.chars} seed={row.seed} />
          <WordFlap f={f} x={x + pad} y={boardCardY(r)} w={lineW} h={BOARD.cardH} steps={row.card} drum={drum} cards={cards} seed={`${row.seed}-card`} />
        </div>
      ))}
      {lamp && lamp.on > 0.01 && (
        <div style={{ position: "absolute", left: x + 9, top: lamp.y, width: 14, height: ch + BOARD.cardH + 8, borderRadius: 7, background: lamp.color, opacity: lamp.on, boxShadow: `0 0 22px 6px ${lamp.color}` }} />
      )}
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 20, background: "linear-gradient(128deg, rgba(255,214,170,0.10) 0%, rgba(255,214,170,0) 38%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.16) 100%)", pointerEvents: "none" }} />
    </div>
  );
};

export const GATES = { x: 1440, y: 260, w: 1000, headH: 84, signTop: 356, pitch: 212, signH: 200 };
export const gateY = (i: number) => GATES.signTop + i * GATES.pitch;
export const LANE = { dx: 196, dy: 94, w: 782, h: 60 };
export const laneRect = (i: number) => ({ x: GATES.x + LANE.dx, y: gateY(i) + LANE.dy, w: LANE.w, h: LANE.h });

export const GateHeader: React.FC<{ f: number; steps: DrumStep[] }> = ({ f, steps }) => {
  const { x, y, w, headH } = GATES;
  const cards: Record<string, Card> = { GATES: { text: "GATES", bg: "#1E2025", fg: DB.glyph }, LOGO: { text: "", bg: DB.cream, fg: DB.ink, logo: true } };
  return (
    <>
      {[x + 150, x + w - 150].map((rx) => (
        <div key={rx} style={{ position: "absolute", left: rx - 6, top: -40, width: 12, height: y + 44, background: "linear-gradient(90deg, #2A2D33, #5A5E66 40%, #24262B)" }} />
      ))}
      <div style={{ position: "absolute", left: x, top: y, width: w, height: headH, borderRadius: 16, background: `linear-gradient(162deg, #2B2E35, ${DB.housingDeep})`, boxShadow: "26px 36px 70px rgba(4,3,8,0.55), inset 2px 2px 0 rgba(255,206,160,0.2)" }} />
      <WordFlap f={f} x={x + 170} y={y + 10} w={w - 340} h={headH - 20} steps={steps} drum={["GATES", "LOGO"]} cards={cards} seed="gatehead" fontScale={0.7} cap={[1, 1]} />
    </>
  );
};

export const GateSign: React.FC<{
  f: number;
  i: number;
  letter: DrumStep[];
  label: string;
  labelOn: number;
  card: DrumStep[];
  drum: string[];
  cards: Record<string, Card>;
  lit: number;
  glow: string;
  door: number;
  progress: number;
  barColor: string;
  seed: string;
}> = ({ f, i, letter, label, labelOn, card, drum, cards, lit, glow, door, progress, barColor, seed }) => {
  const { x, w, signH } = GATES;
  const y = gateY(i);
  const lane = laneRect(i);
  const doorX = lane.x + lane.w - 34;
  const doorOpen = Math.max(0, Math.min(1, door));
  return (
    <>
      <div style={{ position: "absolute", left: x + 60, top: y - 14, width: 6, height: 16, background: "#3E4148" }} />
      <div style={{ position: "absolute", left: x + w - 66, top: y - 14, width: 6, height: 16, background: "#3E4148" }} />
      <div style={{ position: "absolute", left: x, top: y, width: w, height: signH, borderRadius: 16, background: `linear-gradient(162deg, #2A2D34, ${DB.housingDeep})`, boxShadow: `22px 30px 60px rgba(4,3,8,0.5), inset 2px 2px 0 rgba(255,206,160,${0.08 + 0.12 * lit}), 0 0 ${60 * lit}px ${glow}` }} />
      <div style={{ position: "absolute", left: x + 14, top: y + 12, width: 166, height: signH - 24, borderRadius: 10, background: DB.recess }} />
      <FlapModule
        f={f}
        x={x + 22}
        y={y + 18}
        w={150}
        h={signH - 36}
        r={8}
        {...drumFlips(letter, ALPHA, `${seed}-letter`, 0, [2, 4], DB.amber)}
        face={(g) => <GlyphFace g={g} h={signH - 36} weight={700} />}
      />
      <div style={{ position: "absolute", left: x + LANE.dx, top: y + 12, height: 70, display: "flex", alignItems: "center", fontFamily: FONT.ui, fontWeight: 620, fontSize: 46, letterSpacing: "-0.01em", color: DB.glyph, opacity: labelOn, whiteSpace: "nowrap" }}>{label}</div>
      <WordFlap f={f} x={x + w - 22 - 360} y={y + 12} w={360} h={68} steps={card} drum={drum} cards={cards} seed={`${seed}-card`} fontScale={0.66} cap={[1, 3]} r={7} />
      <div style={{ position: "absolute", left: lane.x, top: lane.y, width: lane.w, height: lane.h, borderRadius: 12, background: DB.recess, boxShadow: "inset 0 3px 8px rgba(0,0,0,0.7)" }} />
      <div style={{ position: "absolute", left: lane.x + 10, top: lane.y + lane.h / 2 - 1, width: lane.w - 60, height: 2, backgroundImage: `repeating-linear-gradient(90deg, rgba(243,239,230,${0.1 + 0.14 * lit}) 0 18px, transparent 18px 34px)` }} />
      <div style={{ position: "absolute", left: doorX, top: lane.y + 4, width: 24, height: lane.h - 8, borderRadius: 5, background: "#2B2E34", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: (lane.h - 8) * doorOpen, background: barColor, opacity: 0.85 * lit, boxShadow: `0 0 16px ${barColor}` }} />
        <div style={{ position: "absolute", left: 3, right: 3, top: 0, height: (lane.h - 8) * (1 - doorOpen), borderRadius: 4, background: lit > 0.2 && doorOpen < 0.05 ? DB.red : "#4A4E56" }} />
      </div>
      <div style={{ position: "absolute", left: lane.x, top: y + 168, width: lane.w, height: 14, borderRadius: 6, background: "#0D0E11", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${Math.max(0, Math.min(1, progress)) * 100}%`, borderRadius: 6, background: barColor, boxShadow: `0 0 12px ${barColor}` }} />
      </div>
      {lit < 0.999 && <div style={{ position: "absolute", left: x, top: y, width: w, height: signH, borderRadius: 16, background: "#050507", opacity: (1 - lit) * 0.72 }} />}
    </>
  );
};

export type Agent = { x: number; y: number; rot: number; kind: "cold" | "invoice" | "support"; o: number; size?: number; stand?: boolean };

export const Agents: React.FC<{ agents: Agent[] }> = ({ agents }) => (
  <>
    {agents
      .filter((a) => a.o > 0.01)
      .map((a, k) => {
        const size = a.size ?? 46;
        return (
          <div key={k}>
            {a.stand && <div style={{ position: "absolute", left: a.x - size * 0.62 + size * 0.12, top: a.y + size * 0.3, width: size * 1.24, height: size * 0.22, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(0,0,0,0.55), rgba(0,0,0,0))", opacity: a.o }} />}
            <div style={{ position: "absolute", left: a.x - size / 2, top: a.y - size * 0.35, transform: `rotate(${a.rot}deg)`, transformOrigin: a.stand ? "50% 100%" : "50% 50%", opacity: a.o }}>
              <Envelope w={size} kind={a.kind} />
            </div>
          </div>
        );
      })}
  </>
);

export const QueuePost: React.FC<{ x: number; x0: number; y: number; size: number; letter: string; lit: number }> = ({ x, x0, y, size, letter, lit }) => {
  const pole = size * 1.5;
  const plate = size * 0.86;
  return (
    <>
      <div style={{ position: "absolute", left: x0, top: y - size * 0.78, width: x - x0, height: Math.max(6, size * 0.12), borderRadius: 4, background: "linear-gradient(180deg, #4A5160, #262A33)", boxShadow: "6px 10px 14px rgba(0,0,0,0.35)" }} />
      <div style={{ position: "absolute", left: x0 - size * 0.06, top: y - size * 0.9, width: size * 0.12, height: size * 0.9, borderRadius: 4, background: "linear-gradient(90deg, #3A3F48, #8A909A 45%, #2A2E35)" }} />
      <div style={{ position: "absolute", left: x - size * 0.07, top: y - pole, width: size * 0.14, height: pole, borderRadius: 4, background: "linear-gradient(90deg, #3A3F48, #9AA0AA 45%, #2A2E35)" }} />
      <div style={{ position: "absolute", left: x - size * 0.4, top: y - size * 0.1, width: size * 0.8, height: size * 0.2, borderRadius: "50%", background: "radial-gradient(closest-side, #5A606A, #23262C)" }} />
      <div style={{ position: "absolute", left: x - plate / 2, top: y - pole - plate * 0.92, width: plate, height: plate, borderRadius: plate * 0.18, background: lit > 0.5 ? `linear-gradient(180deg, #FFD36B, ${DB.amber})` : "#2A2C31", boxShadow: lit > 0.5 ? `0 0 ${size * 0.5}px rgba(246,181,42,0.45)` : "none", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: plate * 0.74, lineHeight: 1, color: lit > 0.5 ? DB.ink : "#4A4D55", paddingTop: plate * 0.04 }}>{letter}</div>
    </>
  );
};

export const Sky: React.FC<{ f: number; sun?: number }> = ({ f, sun = 1 }) => {
  const H = 1290;
  return (
    <>
      <div style={{ position: "absolute", left: -260, top: -200, width: 2100, height: H + 200, background: "linear-gradient(180deg, #1A2442 0%, #303A63 26%, #6B6488 48%, #B97F8C 64%, #EE9F6E 80%, #FFC98E 90%, #FCE2BC 97%, #F7E6CB 100%)" }} />
      <div style={{ position: "absolute", left: -560, top: H - 760, width: 1500, height: 1100, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,226,170,0.85), rgba(255,180,110,0.35) 45%, rgba(255,160,100,0) 100%)", opacity: sun }} />
      <div style={{ position: "absolute", left: 120, top: H - 168, width: 130, height: 130, borderRadius: 65, background: "radial-gradient(circle, #FFF6DE 0%, #FFE2A6 55%, rgba(255,210,140,0) 72%)", opacity: sun }} />
      {[
        [-400, 520, 900, 26, 0.5],
        [300, 640, 1200, 20, 0.42],
        [1300, 470, 900, 22, 0.34],
        [-200, 820, 1000, 16, 0.5],
        [1100, 760, 1400, 18, 0.4],
      ].map(([cx, cy, cw, chh, o], k) => (
        <div key={k} style={{ position: "absolute", left: cx! + Math.sin(f / 240 + k) * 12, top: cy, width: cw, height: chh, borderRadius: 40, background: "linear-gradient(90deg, rgba(255,190,170,0), rgba(255,196,170,0.9) 30%, rgba(255,214,186,0.9) 70%, rgba(255,190,170,0))", opacity: o * 0.8 }} />
      ))}
      <svg style={{ position: "absolute", left: -260, top: H - 120, width: 2100, height: 220 }} viewBox="0 0 4200 220" preserveAspectRatio="none">
        <path d="M0 96 L400 88 L700 92 L1000 80 L1250 86 L1500 70 L1800 84 L2200 78 L2600 88 L3000 74 L3400 86 L4200 80 L4200 220 L0 220 Z" fill="#3B2F45" opacity="0.65" />
        <path d="M0 112 L4200 108 L4200 220 L0 220 Z" fill="#2A2232" />
        <rect x="2180" y="20" width="26" height="92" fill="#2A2232" />
        <rect x="2160" y="6" width="66" height="22" rx="4" fill="#2A2232" />
        <path d="M1260 112 L1300 54 L1330 54 L1318 112 Z" fill="#251E2C" />
        <path d="M2900 112 L2936 60 L2964 60 L2954 112 Z" fill="#251E2C" />
        {Array.from({ length: 70 }).map((_, k) => (
          <circle key={k} cx={k * 60 + 10} cy={114} r={2.6} fill={k % 7 === 0 ? "#FF6B5A" : "#FFE6A8"} opacity={0.55 + 0.45 * Math.abs(Math.sin(f / 9 + k))} />
        ))}
      </svg>
    </>
  );
};

export const SkyReflection: React.FC = () => {
  const H = 1290;
  return (
    <>
      <div style={{ position: "absolute", left: -260, top: H, width: 2100, height: 900, background: "linear-gradient(180deg, #F2D7B4 0%, #E9A577 12%, #B57B86 30%, #5C567A 55%, #262C48 85%)" }} />
      <div style={{ position: "absolute", left: 95, top: H, width: 180, height: 700, background: "radial-gradient(50% 100% at 50% 0%, rgba(255,232,190,0.85), rgba(255,200,140,0.25) 55%, rgba(255,190,130,0) 100%)" }} />
    </>
  );
};

export const Wall: React.FC<{ x0?: number; x1?: number }> = ({ x0 = -120, x1 = 2620 }) => {
  const H = DB.floorLine;
  const mullions: number[] = [];
  for (let mx = x0; mx <= x1; mx += 300) mullions.push(mx);
  return (
    <>
      {mullions.map((mx) => (
        <div key={mx} style={{ position: "absolute", left: mx, top: 120, width: 22, height: H - 120, background: "linear-gradient(90deg, rgba(255,214,170,0.35) 0 2px, #1E2026 2px, #15161A)" }} />
      ))}
      {[560, 1000].map((ty) => (
        <div key={ty} style={{ position: "absolute", left: x0, top: ty, width: x1 - x0, height: 10, background: "linear-gradient(180deg, rgba(255,214,170,0.28), #191A1F 30%, #121317)" }} />
      ))}
      <div style={{ position: "absolute", left: x0, top: -200, width: x1 - x0, height: 330, background: "linear-gradient(180deg, #0B0C0F 0%, #15171C 80%, #2B2C31 100%)" }} />
      {Array.from({ length: Math.ceil((x1 - x0) / 360) }).map((_, k) => (
        <div key={k} style={{ position: "absolute", left: x0 + 60 + k * 360, top: 58, width: 200, height: 12, borderRadius: 6, background: "rgba(255,246,228,0.75)", boxShadow: "0 0 34px 10px rgba(255,240,214,0.16)" }} />
      ))}
      <div style={{ position: "absolute", left: x0, top: H - 22, width: x1 - x0, height: 26, background: "linear-gradient(180deg, #2A2A2E, #121214)" }} />
    </>
  );
};

export type Glow = { x: number; y: number; w: number; h: number; color: string; o: number };

export const Floor: React.FC<{ glows: Glow[]; x0?: number; x1?: number; f: number }> = ({ glows, x0 = -120, x1 = 2620, f }) => {
  const H = DB.floorLine;
  const mullions: number[] = [];
  for (let mx = x0; mx <= x1; mx += 300) mullions.push(mx);
  return (
    <>
      <div style={{ position: "absolute", left: x0, top: H + 4, width: x1 - x0, height: 900, background: "linear-gradient(180deg, rgba(30,24,22,0.1) 0%, rgba(30,24,22,0.34) 14%, rgba(26,22,20,0.64) 42%, rgba(18,16,15,0.9) 78%, rgba(14,12,12,0.98) 100%)" }} />
      {mullions.map((mx) => (
        <div key={mx} style={{ position: "absolute", left: mx - 6, top: H + 4, width: 34, height: 520, background: "linear-gradient(90deg, rgba(10,10,12,0), rgba(10,10,12,0.6) 50%, rgba(10,10,12,0)), linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,0))", maskImage: "linear-gradient(180deg, #000, transparent)", WebkitMaskImage: "linear-gradient(180deg, #000, transparent)" }} />
      ))}
      {glows.map((g, k) => {
        const top = H + (H - (g.y + g.h)) * 0.4 + 6;
        return <div key={k} style={{ position: "absolute", left: g.x - 40, top: top - 26, width: g.w + 80, height: g.h * 0.4 + 52, background: `radial-gradient(closest-side, ${g.color}, rgba(0,0,0,0))`, opacity: g.o }} />;
      })}
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const yy = H + 18 + Math.pow(k + 1, 1.7) * 34;
        return <div key={k} style={{ position: "absolute", left: x0, top: yy, width: x1 - x0, height: 2, background: "rgba(255,230,200,0.06)" }} />;
      })}
      <div style={{ position: "absolute", left: x0, top: H + 4, width: x1 - x0, height: 600, background: `linear-gradient(100deg, rgba(255,214,170,0) 0%, rgba(255,214,170,${0.05 + 0.02 * Math.sin(f / 50)}) 40%, rgba(255,214,170,0) 60%)` }} />
    </>
  );
};

export const ArrivalsCard: React.FC<{ x: number; y: number; w: number; name: string; subject: string; body: string; tag: string }> = ({ x, y, w, name, subject, body, tag }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, borderRadius: 26, background: DB.cream, overflow: "hidden", boxShadow: "26px 40px 70px rgba(6,4,10,0.55), 0 2px 0 rgba(255,255,255,0.6) inset" }}>
    <div style={{ height: 92, background: DB.ink, display: "flex", alignItems: "center", gap: 20, padding: "0 34px" }}>
      <Plane size={54} color={DB.greenText} rot={135} />
      <span style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 50, letterSpacing: "0.12em", color: DB.glyph }}>ARRIVALS</span>
      <span style={{ marginLeft: "auto", fontFamily: FONT.ui, fontWeight: 700, fontSize: 40, color: DB.ink, background: DB.greenText, borderRadius: 12, padding: "6px 18px" }}>{tag}</span>
    </div>
    <div style={{ padding: "26px 36px 34px" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
        <span style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 46, color: DB.ink, letterSpacing: "-0.015em" }}>{name}</span>
        <span style={{ fontFamily: FONT.ui, fontWeight: 500, fontSize: 40, color: "#7A7468" }}>replied</span>
      </div>
      <div style={{ marginTop: 6, fontFamily: FONT.ui, fontWeight: 500, fontSize: 40, color: "#6D675C", whiteSpace: "nowrap" }}>{subject}</div>
      <div style={{ marginTop: 18, fontFamily: FONT.ui, fontWeight: 560, fontSize: 48, lineHeight: 1.22, color: DB.ink, letterSpacing: "-0.015em" }}>{body}</div>
    </div>
  </div>
);
