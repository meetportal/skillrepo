import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, random, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  abs,
  At,
  Bell,
  BinBack,
  BinFront,
  type Cam,
  Chute,
  Clamp,
  Daylight,
  DayBlock,
  DOMAIN,
  Domino,
  DominoBox,
  FinishBanner,
  focus,
  Funnel,
  GlassDome,
  Hopper,
  Invoice,
  Lever,
  Marble,
  MarbleJar,
  Offcut,
  PaintCan,
  PaperEnvelope,
  paper,
  Pencil,
  Place,
  PlanCard,
  PlanSheet,
  Plank,
  Post,
  Pulley,
  RedFlag,
  ReplyCard,
  rig,
  Rope,
  SafeTag,
  ScaleBody,
  Shade,
  Shelf,
  SignCard,
  Spool,
  SunWindow,
  T,
  TapeCaptions,
  TapeRoll,
  TONE,
  Track,
  type ToolKind,
  wood,
  WallTool,
  Workshop,
  World,
} from "../kits/chain-reaction-pro";
import { EASE, FONT, Grain, settle, snap, tween, Vignette, Wordmark } from "../kits/premium";
import { BRAND, BUILD, CAPTIONS, END, FILTER, HOOK, MAIN, OFFER, POUR, ROLL, RUN, SCALE, SHELF, SIDE, TRACKS } from "./timing";

const LIN = (t: number) => t;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const fall = (f: number, t: number, final: number, dur = 10) => (f < t ? 0 : final * Math.min(1, ((f - t) / dur) ** 2));

const SEND = { x: 0, w: 230, h: 560 };
const DOM = { x0: 260, step: 200, w: 150, h: 440 };
const GAP = (MAIN.hit - 5 - RUN.first) / (RUN.n - 1);
const domX = (i: number) => DOM.x0 + DOM.step * i;
const domT = (i: number) => RUN.first + GAP * i;
const CARD = { x: 4480, w: 640, h: 900 };
const LEVER = { x: 5880, y: -110, len: 720 };
const FCARD = { x: 6700, w: 640, h: 1000 };
const FUNNEL = { x: 6720, top: -1400 };
const SPOUT = { x: 6740, y: -1080 };
const SCALE_AT = { x: 7700, w: 880, h: 480 };
const BIN = { w: 760, h: 540 };
const SHELF_AT = { x: 7200, y: -1500, w: 600 };
const MINI = [7300, 7420, 7540];
const INV = { w: 260, h: 340, px: 7860, py: -1500 };
const PULLEY = { x: 8230, y: -2050, r: 56 };

const PED = { x: 10600, w: 720, h: 180 };
const STAND = { l: 11320, r: 12780, top: -1700 };
const TRACK_Y = [-1270, -1010, -750];
const TRACK_X = { a: 11600, b: 12720, drop: 50, h: 150 };
const KINDS = ["try", "get", "email"] as const;
const RAMP = { x1: 12700, y1: -1470, x2: 13300, y2: -1170 };
const BELL = { x: 13520, top: -1580, w: 520 };
const REPLY = { x: 13300, y: -785 };
const PLAN = { x: 13300, y: -2250 };
const FLAGS = { x: 14800, l: 14250, r: 15350, top: -1400 };

const MARBLE_TONE = { try: "#2AA39C", get: "#E58E2C", email: "#3E7FCC" };

const waveX = (f: number) => DOM.x0 + DOM.step * ((f - RUN.first) / GAP);

const camera = (f: number): Cam => {
  if (f < BUILD.cut) {
    const hook = rig(f, focus(70, 0, 1.42, 1170), [{ at: 0, dur: 40, ease: LIN, cam: { zoom: 1.47 } }]);
    const track = focus(Math.min(waveX(f) - 140, 4300), 0, 1.05, 1180);
    if (f < MAIN.hit - 20) {
      const u = tween(f, HOOK.pull - 12, HOOK.pull + 22, EASE.inOut);
      return { x: lerp(hook.x, track.x, u), y: lerp(hook.y, track.y, u), zoom: lerp(hook.zoom, track.zoom, u) };
    }
    return rig(f, focus(4300, 0, 1.05, 1180), [
      { at: MAIN.hit - 20, dur: 30, cam: focus(4520, -450, 1.0, 775) },
      { at: MAIN.hit + 10, dur: MAIN.tip + 10 - MAIN.hit - 10, ease: LIN, cam: { zoom: 1.02 } },
      { at: MAIN.tip + 10, dur: FILTER.land - MAIN.tip - 10, cam: focus(6260, -760, 0.72, 940) },
      { at: FILTER.flag - 2, dur: 34, cam: focus(6620, -562, 0.8, 960) },
      { at: POUR.start - 8, dur: 30, cam: focus(7480, -734, 0.72, 960) },
      { at: POUR.start + 22, dur: SCALE.push - POUR.start - 22, ease: LIN, cam: { zoom: 0.735 } },
      { at: SCALE.push, dur: 34, cam: focus(7700, -215, 1.3, 860) },
      { at: SCALE.push + 34, dur: SHELF.tilt - SCALE.push - 34, ease: LIN, cam: { zoom: 1.33 } },
      { at: SHELF.tilt, dur: 30, cam: focus(7600, -1660, 0.95, 780) },
      { at: SHELF.fall - 2, dur: SHELF.bin - SHELF.fall + 8, cam: focus(7700, -900, 0.85, 900) },
      { at: SHELF.bin + 6, dur: BUILD.cut - SHELF.bin - 6, ease: LIN, cam: { zoom: 0.875 } },
    ]);
  }
  if (f < OFFER.cut)
    return rig(f, focus(12040, -760, 1.0, 960), [
      { at: BUILD.cut, dur: SIDE.pan - BUILD.cut, ease: LIN, cam: { zoom: 1.025 } },
      { at: SIDE.pan, dur: 44, cam: focus(10700, -595, 0.76, 960) },
      { at: SIDE.pan + 44, dur: END.cut - SIDE.pan - 44, ease: LIN, cam: { zoom: 0.78 } },
      { at: END.cut, dur: 0, cam: focus(13300, -900, 1.0, 960) },
      { at: END.cut, dur: BRAND.tilt - END.cut, ease: LIN, cam: { zoom: 1.02 } },
      { at: BRAND.tilt, dur: 40, cam: focus(13300, -1910, 0.8, 960) },
      { at: BRAND.tilt + 40, dur: OFFER.cut - BRAND.tilt - 40, ease: LIN, cam: { zoom: 0.815 } },
    ]);
  return rig(f, focus(FLAGS.x, -840, 0.9, 900), [{ at: OFFER.cut, dur: 230, ease: LIN, cam: { zoom: 0.925 } }]);
};

const shakeAt = (f: number, t: number, amp: number, len = 16) => {
  if (f < t || f > t + len) return { x: 0, y: 0, r: 0 };
  const k = Math.exp(-(f - t) / (len / 3));
  return { x: Math.sin((f - t) * 2.3) * amp * k, y: Math.cos((f - t) * 2.9) * amp * 0.7 * k, r: Math.sin((f - t) * 1.7) * amp * 0.03 * k };
};

const shake = (f: number) => {
  const list = [shakeAt(f, MAIN.land, 6, 12), shakeAt(f, POUR.bin, 4, 10), shakeAt(f, SCALE.drop, 7, 14), shakeAt(f, SHELF.bin, 14, 20), ...TRACKS.drop.map((t) => shakeAt(f, t + 10, 3, 8))];
  return list.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y, r: a.r + b.r }), { x: 0, y: 0, r: 0 });
};

const POUR_END = Array.from({ length: POUR.n }, (_, j) => ({
  x: 7420 + ((j * 97) % 520),
  y: -1020 - random(`py${j}`) * 50,
  rot: (random(`pr${j}`) - 0.5) * 50,
}));
const pourT = (j: number) => POUR.start + j * POUR.gap;
const landed = (f: number) => POUR_END.filter((_, j) => f >= pourT(j) + 20).length;

const needleAt = (f: number) => {
  let a = -95 + (landed(f) / POUR.n) * 38;
  if (f >= SCALE.dip) a = lerp(a, -18, tween(f, SCALE.dip, SCALE.dip + 16, EASE.inOut));
  if (f >= SCALE.drop) a = lerp(-18, 74, settle(f, SCALE.drop));
  if (f >= SHELF.bin) a = lerp(74, 98, settle(f, SHELF.bin));
  return a + Math.sin(f * 0.4) * 0.6;
};

const sinkAt = (f: number) => {
  let s = (landed(f) / POUR.n) * 14;
  if (f >= SCALE.dip) s = lerp(s, 22, tween(f, SCALE.dip, SCALE.dip + 16));
  if (f >= SCALE.drop) s = lerp(22, 40, settle(f, SCALE.drop));
  if (f >= SHELF.bin) s = lerp(40, 52, settle(f, SHELF.bin));
  return s;
};

const MainArt: React.FC = () => (
  <div style={{ position: "relative", width: 600, height: 300 }}>
    <div style={abs(150, 10, 300, 200, { borderRadius: 16, background: TONE.main.paint, boxShadow: "inset 0 -8px 0 rgba(0,0,0,0.2)" })}>
      <svg width={300} height={200} viewBox="0 0 300 200">
        <path d="M 14 16 L 150 120 L 286 16" stroke="#F7EEDC" strokeWidth={14} fill="none" strokeLinejoin="round" />
      </svg>
    </div>
    {["Sales", "Invoices", "Support"].map((t, i) => (
      <div key={t} style={{ ...abs([10, 190, 390][i]!, 226, 200, 66), borderRadius: 33, background: "#EFE3C8", border: "3px solid rgba(60,44,28,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 650, fontSize: 40, color: T.ink, letterSpacing: "-0.02em" }}>
        {t}
      </div>
    ))}
  </div>
);

const EyeArt: React.FC<{ open: number; red: number; look: number }> = ({ open, red, look }) => {
  const lid = 10 + 70 * open;
  return (
    <svg width={600} height={300} viewBox="0 0 600 300">
      <path d={`M 90 150 Q 300 ${150 - lid * 2.2} 510 150 Q 300 ${150 + lid * 2.2} 90 150 Z`} fill="#FFFFFF" stroke={T.ink} strokeWidth={12} strokeLinejoin="round" />
      <clipPath id="eyeclip">
        <path d={`M 90 150 Q 300 ${150 - lid * 2.2} 510 150 Q 300 ${150 + lid * 2.2} 90 150 Z`} />
      </clipPath>
      <g clipPath="url(#eyeclip)">
        <circle cx={300 + look * 40} cy={150} r={78} fill={red > 0.5 ? T.red : TONE.main.paint} />
        <circle cx={300 + look * 40} cy={150} r={36} fill={T.ink} />
        <circle cx={284 + look * 40} cy={130} r={14} fill="#FFFFFF" />
      </g>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = -60 + i * 30;
        const rad = (a * Math.PI) / 180;
        return <line key={i} x1={300 + Math.sin(rad) * 160} y1={150 - lid * 1.15 - Math.cos(rad) * 10} x2={300 + Math.sin(rad) * 190} y2={150 - lid * 1.15 - 30 - Math.cos(rad) * 24} stroke={T.ink} strokeWidth={10} strokeLinecap="round" opacity={open} />;
      })}
    </svg>
  );
};

type PropSpec = [number, number, number, ReactNode];

const tools = (list: [number, number, ToolKind, number?][]) =>
  list.map(([x, y, k, s], i) => (
    <Place key={`tool${x}${i}`} x={x} y={y}>
      <WallTool kind={k} s={s ?? 1} />
    </Place>
  ));

const props = (list: PropSpec[]) =>
  list.map(([x, y, rot, node], i) => (
    <Place key={`prop${x}${i}`} x={x} y={y} rot={rot}>
      {node}
    </Place>
  ));

const WallShelf: React.FC<{ x: number; y: number; w: number; f: number }> = ({ x, y, w }) => (
  <>
    <div style={abs(x, y, w, 170)}>
      <Shelf w={w} />
    </div>
    <Place x={x + w * 0.22} y={y - 170}>
      <MarbleJar w={230} />
    </Place>
    <Place x={x + w * 0.55} y={y - 150}>
      <PaintCan w={240} band={TONE.get.paint} />
    </Place>
    <Place x={x + w * 0.83} y={y - 80}>
      <Offcut w={200} h={150} kind="walnut" />
    </Place>
  </>
);

const ACT1_TOOLS: [number, number, ToolKind, number?][] = [
  [-700, -900, "saw", 1.1],
  [-250, -980, "coil"],
  [560, -880, "hammer"],
  [1080, -900, "wrench"],
  [1560, -900, "square"],
  [2120, -880, "coil"],
  [2620, -900, "pliers"],
  [3160, -880, "saw"],
  [3800, -900, "hammer"],
  [4980, -1500, "coil", 1.1],
  [5350, -1100, "saw", 1.1],
  [5680, -1500, "hammer", 1.1],
  [8720, -1320, "square", 1.1],
  [9100, -1500, "wrench", 1.1],
];

const ACT1_PROPS: PropSpec[] = [
  [-420, 470, -4, <DominoBox w={800} />],
  [180, 420, -10, <Spool h={340} />],
  [640, 560, 0, <TapeRoll d={340} />],
  [980, 560, 0, <MarbleJar w={340} />],
  [1560, 470, -6, <Offcut w={360} h={150} />],
  [2120, 560, 0, <Spool h={360} />],
  [2820, 480, -3, <div style={{ transform: "scaleY(0.62)" }}><PlanSheet w={980} h={460} /></div>],
  [3500, 560, 0, <PaintCan w={380} band={TONE.email.paint} />],
  [4150, 470, -8, <Clamp s={1.2} />],
  [4800, 580, 0, <MarbleJar w={360} />],
  [5380, 480, 0, <TapeRoll d={360} />],
  [6000, 560, 3, <DominoBox w={760} />],
  [6700, 520, 0, <Spool h={380} thread="#2F6FB0" />],
  [7200, 600, 0, <PaintCan w={400} band={T.red} />],
  [7800, 500, -5, <Offcut w={380} h={160} kind="walnut" />],
  [8340, 580, 0, <MarbleJar w={360} />],
  [8820, 480, -8, <Clamp s={1.2} />],
];

const ACT2_TOOLS: [number, number, ToolKind, number?][] = [
  [9900, -1350, "saw", 1.1],
  [10200, -1700, "coil"],
  [11080, -1380, "hammer", 1.1],
  [11100, -1900, "wrench"],
  [13950, -1500, "pliers", 1.1],
  [14000, -2050, "square"],
  [15620, -1600, "saw", 1.1],
];

const ACT2_PROPS: PropSpec[] = [
  [9980, 520, 0, <PaintCan w={400} band={TONE.try.paint} />],
  [10460, 560, -4, <DominoBox w={760} />],
  [11000, 470, 0, <TapeRoll d={340} />],
  [11520, 560, -3, <div style={{ transform: "scaleY(0.62)" }}><PlanSheet w={1000} h={460} /></div>],
  [12240, 560, 0, <MarbleJar w={360} />],
  [12720, 470, -6, <Offcut w={380} h={150} />],
  [13240, 580, 0, <Spool h={380} />],
  [12980, 250, 0, <TapeRoll d={360} />],
  [13760, 240, 0, <MarbleJar w={340} />],
  [14480, 230, -3, <DominoBox w={760} />],
  [15180, 240, 0, <Spool h={380} thread="#2F6FB0" />],
  [13800, 500, -8, <Clamp s={1.2} />],
  [14360, 600, 0, <MarbleJar w={360} />],
  [14880, 520, 4, <DominoBox w={760} />],
  [15420, 560, 0, <PaintCan w={400} band={TONE.get.paint} />],
];

const Act1: React.FC<{ f: number }> = ({ f }) => {
  const items: ReactNode[] = [];
  const back: ReactNode[] = [];
  back.push(<Workshop key="ws" x0={-2400} x1={9800} drawers={[-200, 1600, 3400, 5200, 7000, 8800]} />);
  [-700, 2300, 5300, 8100].forEach((x) => back.push(<SunWindow key={`sun${x}`} x={x} y={-1900} />));
  back.push(...tools(ACT1_TOOLS));
  back.push(<WallShelf key="ws1" x={-200} y={-1500} w={700} f={f} />, <WallShelf key="ws2" x={4500} y={-1320} w={600} f={f} />, <WallShelf key="ws3" x={8500} y={-1900} w={640} f={f} />);

  const sendA = f < HOOK.push ? 0 : f < domT(0) ? 14 * tween(f, HOOK.push, domT(0), EASE.in) : 14 + 50 * tween(f, domT(0), domT(0) + 10, EASE.in);
  const dominoes: ReactNode[] = [];
  for (let i = RUN.n - 1; i >= 0; i--) {
    const last = i === RUN.n - 1;
    let a = fall(f, domT(i), last ? 11 : 64, last ? 6 : 10);
    if (last && f >= MAIN.tip) a = 11 + 53 * tween(f, MAIN.tip, MAIN.land, EASE.in);
    dominoes.push(
      <At key={`d${i}`} x={domX(i)} y={0} w={DOM.w} h={DOM.h} rot={a} origin="br">
        <Domino w={DOM.w} h={DOM.h} />
      </At>,
    );
  }
  dominoes.push(
    <At key="send" x={SEND.x} y={0} w={SEND.w} h={SEND.h} rot={sendA} origin="br">
      <Domino w={SEND.w} h={SEND.h} paint={T.red} deep={T.redDeep} label={["Send", "all"]} labelSize={84} />
    </At>,
  );

  const wob = f >= MAIN.hit && f < MAIN.tip ? Math.sin((f - MAIN.hit) * 0.7) * 2.2 * Math.exp(-(f - MAIN.hit) / 10) : 0;
  const cardA = f < MAIN.tip ? wob : f < MAIN.land ? 77 * tween(f, MAIN.tip, MAIN.land, EASE.in) : 77 + 7 * tween(f, MAIN.land, MAIN.land + 8, EASE.out);
  const leverA = f < MAIN.land ? 12 : lerp(12, -12, snap(f, MAIN.land));

  const flick = FILTER.flick;
  const mp = tween(f, flick, FILTER.land, LIN);
  const m0 = { x: 6190, y: -120 };
  const m1 = { x: FUNNEL.x + 10, y: FUNNEL.top + 100 };
  const marbleAt = { x: lerp(m0.x, m1.x, mp), y: lerp(m0.y, m1.y, mp) - Math.sin(mp * Math.PI) * 760 };
  const flagUp = f < FILTER.flag ? 0 : snap(f, FILTER.flag);
  const eyeOpen = f < FILTER.flag - 4 ? 0.12 : tween(f, FILTER.flag - 4, FILTER.flag + 4, EASE.out);
  const sink = sinkAt(f);

  items.push(
    <Shade key="dom">{dominoes}</Shade>,
    <Shade key="lever">
      <Lever x={LEVER.x} y={LEVER.y} len={LEVER.len} angle={leverA} />
    </Shade>,
    <Shade key="card">
      <At x={CARD.x} y={0} w={CARD.w} h={CARD.h} rot={cardA} origin="br">
        <SignCard w={CARD.w} h={CARD.h} kicker="From" title={DOMAIN.main} titleSize={86} tone={TONE.main.paint} art={<MainArt />} sub="Main domain" subSize={50} />
      </At>
    </Shade>,
  );

  if (f < flick + 2) {
    items.push(
      <Place key="m0" x={m0.x} y={m0.y - (f >= MAIN.land ? 0 : 0)}>
        <Marble r={46} tone="#C93A3A" />
      </Place>,
    );
  } else if (f < FILTER.land) {
    items.push(
      <Place key="m1" x={marbleAt.x} y={marbleAt.y} rot={(f - flick) * 30}>
        <Marble r={46} tone="#C93A3A" />
      </Place>,
    );
  }

  const fullFunnel = f < FILTER.flag ? 1 : 1 - tween(f, POUR.start - 4, POUR.start + POUR.gap * POUR.n, LIN);
  items.push(
    <Shade key="filter">
      <Chute x1={SPOUT.x} y1={SPOUT.y} x2={7380} y2={-1030} w={120} />
      <At x={FCARD.x} y={0} w={FCARD.w} h={FCARD.h}>
        <SignCard w={FCARD.w} h={FCARD.h} kicker="The" title="Spam filter" titleSize={86} tone={T.inkSoft} art={<EyeArt open={eyeOpen} red={flagUp} look={f >= POUR.start ? 0.6 : 0} />} artH={300} sub="Checks who sent it" subSize={48} />
      </At>
      <div style={abs(FUNNEL.x - 190, FUNNEL.top, 380, 320)}>
        <Funnel full={fullFunnel} />
      </div>
      {flagUp > 0 ? (
        <div style={{ ...abs(FCARD.x - FCARD.w / 2 + 40 - 390, -820 - 560, 420, 560), transformOrigin: "390px 560px", transform: `scaleY(${flagUp}) rotate(${Math.sin(f * 0.18) * 1.5}deg)` }}>
          <RedFlag />
        </div>
      ) : null}
    </Shade>,
  );

  const binY = -514 + sink;
  const pourNodes: ReactNode[] = [];
  POUR_END.forEach((e, j) => {
    const t = pourT(j);
    if (f < t) return;
    const s1 = tween(f, t, t + 12, EASE.in);
    const s2 = tween(f, t + 12, t + 20, EASE.in);
    const cx = f < t + 12 ? lerp(SPOUT.x, 7360, s1) : lerp(7360, e.x, s2);
    const cy = f < t + 12 ? lerp(SPOUT.y - 70, -1100, s1) : lerp(-1100, e.y + sink, s2);
    const rot = f < t + 12 ? 4 : lerp(4, e.rot, s2);
    pourNodes.push(
      <Place key={`pe${j}`} x={cx} y={cy} rot={rot}>
        <PaperEnvelope w={210} spam={f >= t + 20 ? 1 : 0} />
      </Place>,
    );
  });

  const miniA = MINI.map((_, k) => {
    const t = SHELF.yank + k * SHELF.gap;
    if (k === 2) {
      if (f < t) return 0;
      if (f < SHELF.invoice) return 8 * tween(f, t, SHELF.invoice, EASE.in);
      return 8 + 50 * tween(f, SHELF.invoice, SHELF.fall + 4, EASE.in);
    }
    return fall(f, t, 58, 8);
  });
  const ropeEnd = (() => {
    const a = (miniA[0]! * Math.PI) / 180;
    const px = MINI[0]! + 45;
    const py = SHELF_AT.y;
    return [px + 240 * Math.sin(a), py - 240 * Math.cos(a)] as [number, number];
  })();

  const invTip = f < SHELF.invoice ? 0 : 28 * tween(f, SHELF.invoice, SHELF.fall, EASE.in);
  const invFall = tween(f, SHELF.fall, SHELF.bin, LIN);
  const invNode = (() => {
    if (f < SHELF.fall) {
      return (
        <At key="inv" x={INV.px - INV.w / 2} y={INV.py} w={INV.w} h={INV.h} rot={invTip} origin="br">
          <Invoice w={INV.w} h={INV.h} />
        </At>
      );
    }
    const a = (28 * Math.PI) / 180;
    const c0 = { x: INV.px - (INV.w / 2) * Math.cos(a) + (INV.h / 2) * Math.sin(a), y: INV.py - (INV.h / 2) * Math.cos(a) - (INV.w / 2) * Math.sin(a) };
    const c1 = { x: 7790, y: -1040 + sink };
    const g = invFall * invFall;
    const bounce = f >= SHELF.bin ? Math.sin(Math.min(1, (f - SHELF.bin) / 10) * Math.PI) * 26 * (1 - tween(f, SHELF.bin, SHELF.bin + 10)) : 0;
    const rot = f < SHELF.bin ? lerp(28, -10, invFall) : -10 + 3 * Math.sin((f - SHELF.bin) * 0.3) * Math.exp(-(f - SHELF.bin) / 12);
    return (
      <Place key="inv" x={lerp(c0.x, c1.x, invFall)} y={lerp(c0.y, c1.y, g) - bounce} rot={rot}>
        <Invoice w={INV.w} h={INV.h} spam={tween(f, SHELF.bin, SHELF.bin + 14)} />
      </Place>
    );
  })();

  const glow = f < POUR.bin ? 0 : f < SHELF.bin ? 0.3 * tween(f, POUR.bin, POUR.bin + 16) : 0.3 + 0.55 * tween(f, SHELF.bin, SHELF.bin + 18) + 0.05 * Math.sin((f - SHELF.bin) * 0.12);

  items.push(
    <Shade key="corner">
      <Rope points={[[8150, -495 + sink], [8150 + 24, PULLEY.y + 10], [PULLEY.x, PULLEY.y - PULLEY.r], ropeEnd]} />
      <div style={abs(SHELF_AT.x, SHELF_AT.y, SHELF_AT.w, 170)}>
        <Shelf w={SHELF_AT.w} />
      </div>
      {MINI.map((x, k) => (
        <At key={`mini${k}`} x={x} y={SHELF_AT.y} w={90} h={240} rot={miniA[k]} origin="br">
          <Domino w={90} h={240} />
        </At>
      ))}
      <Place x={PULLEY.x} y={PULLEY.y}>
        <Pulley r={PULLEY.r} rot={sink * 4} />
      </Place>
      <div style={abs(SCALE_AT.x - SCALE_AT.w / 2, -SCALE_AT.h, SCALE_AT.w, SCALE_AT.h)}>
        <ScaleBody w={SCALE_AT.w} h={SCALE_AT.h} needle={needleAt(f)} red={tween(f, SCALE.drop, SCALE.drop + 10)} />
      </div>
      <div style={abs(SCALE_AT.x - 490, -SCALE_AT.h - 34 + sink, 980, 40)}>
        <Plank w={980} h={40} kind="walnut" />
      </div>
      <div style={abs(SCALE_AT.x - BIN.w / 2, binY - BIN.h, BIN.w, BIN.h)}>
        <BinBack w={BIN.w} h={BIN.h} />
      </div>
      {pourNodes}
      {invNode}
      <div style={abs(SCALE_AT.x - BIN.w / 2, binY - BIN.h, BIN.w, BIN.h)}>
        <BinFront w={BIN.w} h={BIN.h} glow={glow} />
      </div>
    </Shade>,
  );

  const pencilX = f < 12 ? lerp(-150, -128, f / 12) : f < HOOK.push ? lerp(-128, -112, tween(f, 12, HOOK.push, EASE.in)) : f < HOOK.push + 8 ? -112 + 40 * tween(f, HOOK.push, HOOK.push + 8, EASE.out) : -72 - 240 * tween(f, HOOK.push + 8, HOOK.push + 40, EASE.inOut);
  const pencilY = -430 + (f > HOOK.push ? -60 * tween(f, HOOK.push + 8, HOOK.push + 40, EASE.inOut) : 0);
  items.push(
    <Shade key="pencil" d={1.4}>
      <div style={{ ...abs(pencilX - 760, pencilY - 30, 760, 60), transformOrigin: "100% 50%", transform: "rotate(24deg)" }}>
        <div style={{ transform: "scaleX(-1)" }}>
          <Pencil len={760} d={60} />
        </div>
      </div>
    </Shade>,
  );

  return (
    <>
      {back}
      {items}
      <Shade d={1.6} o={0.4}>{props(ACT1_PROPS)}</Shade>
    </>
  );
};

const marbleSchedule = (k: number) => {
  const list: number[] = [];
  [ROLL.open, ROLL.day + 14].forEach((start) => [0, 1, 2].forEach((j) => list.push(start + k * 9 + j * 30)));
  [END.cut - 120, END.cut - 60, OFFER.cut - 100, OFFER.cut - 40].forEach((t) => list.push(t + k * 12));
  return list;
};

const ROLL_DUR = 120;

const Act2: React.FC<{ f: number }> = ({ f }) => {
  const back: ReactNode[] = [];
  const items: ReactNode[] = [];
  back.push(<Workshop key="ws2" x0={9000} x1={16400} drawers={[9800, 11600, 13400, 15200]} />);
  [9300, 12000, 14700].forEach((x) => back.push(<SunWindow key={`sun${x}`} x={x} y={-2300} h={1500} />));
  back.push(...tools(ACT2_TOOLS));
  back.push(<WallShelf key="ws4" x={9500} y={-2100} w={700} f={f} />, <WallShelf key="ws5" x={14450} y={-2700} w={640} f={f} />);

  const beam = 1;
  const chute = f < BUILD.chute ? 0 : settle(f, BUILD.chute);
  const hop = (k: number) => (f < TRACKS.hop[k]! ? 0 : snap(f, TRACKS.hop[k]!));

  const stand: ReactNode[] = [];
  stand.push(
    <Place key="lowjar" x={12370} y={-262}>
      <MarbleJar w={420} />
    </Place>,
    <div key="pl" style={abs(STAND.l - 40, STAND.top, 80, -STAND.top)}>
      <Post h={-STAND.top} w={80} />
    </div>,
    <div key="pr" style={abs(STAND.r - 40, STAND.top, 80, -STAND.top)}>
      <Post h={-STAND.top} w={80} />
    </div>,
  );
  if (beam > 0) {
    stand.push(
      <div key="beam" style={{ ...abs(STAND.l - 80, STAND.top - 40, STAND.r - STAND.l + 160, 90), transform: `translateY(${(1 - beam) * -400}px)`, opacity: Math.min(1, beam * 3) }}>
        <Plank w={STAND.r - STAND.l + 160} h={90} kind="walnut" />
      </div>,
    );
  }
  if (chute > 0) {
    stand.push(
      <div key="collector" style={{ ...abs(STAND.r - 50, -1300, 110, 820), transform: `translateY(${(1 - chute) * 300}px)`, opacity: Math.min(1, chute * 3) }}>
        <div style={abs(0, 0, 110, 820, { borderRadius: 14, ...wood("birch", 800), boxShadow: "inset 0 0 0 8px rgba(110,64,26,0.35), inset 14px 0 0 rgba(255,244,214,0.3)" })} />
      </div>,
    );
  }

  const daySwap = tween(f, ROLL.day, ROLL.day + 12, EASE.inOut);
  {
    stand.push(
      <Place key="day" x={11800} y={-250} rot={-3 + Math.sin(f * 0.05) * 0.6} s={1.15}>
        <DayBlock day="Mon" next="Tue" flip={daySwap} />
      </Place>,
    );
  }
  if (f >= TRACKS.cold) {
    const p = settle(f, TRACKS.cold);
    stand.push(
      <Place key="cold" x={11980} y={-1425 - (1 - p) * 120} rot={-1.5 + Math.sin(f * 0.06) * 0.8} o={Math.min(1, p * 3)}>
        <div style={{ position: "relative", width: 600, height: 100, ...paper(), borderRadius: 12, boxShadow: "inset 0 0 0 4px rgba(130,96,50,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 740, fontSize: 68, color: T.ink, letterSpacing: "-0.04em" }}>
          Cold email only
        </div>
      </Place>,
    );
  }

  const trackNodes: ReactNode[] = [];
  const marbleNodes: ReactNode[] = [];
  KINDS.forEach((k, i) => {
    const y1 = TRACK_Y[i]!;
    const y2 = y1 + TRACK_X.drop;
    const t = TRACKS.drop[i]!;
    const p = f < t ? 0 : settle(f, t);
    const tagT = TRACKS.tags[i]!;
    const q = f < tagT ? 0 : snap(f, tagT);
    if (p > 0) {
      trackNodes.push(
        <div key={`tr${k}`} style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${(1 - p) * -260}px)` }}>
          <Track x1={TRACK_X.a} y1={y1} x2={TRACK_X.b} y2={y2} tone={TONE[k].paint} p={p} h={TRACK_X.h} label={DOMAIN[k]} labelP={q} labelSize={70} />
        </div>,
      );
    }
    const sched = marbleSchedule(i);
    const today = f < ROLL.day + 12 ? sched.slice(0, 3) : sched.slice(3, 6);
    const left = today.filter((r) => f < r).length;
    const h = hop(i);
    if (h > 0) {
      trackNodes.push(
        <Place key={`hop${k}`} x={TRACK_X.a - 115} y={y1 - 50} s={0.7 * h}>
          <Hopper tone={MARBLE_TONE[k]} n={f < ROLL.open ? 3 : left} />
        </Place>,
      );
    }
    sched.forEach((r, j) => {
      if (f < r || f > r + ROLL_DUR) return;
      const u = (f - r) / ROLL_DUR;
      const x = lerp(TRACK_X.a + 60, TRACK_X.b - 20, u);
      const y = lerp(y1, y2, (x - TRACK_X.a) / (TRACK_X.b - TRACK_X.a)) - 38;
      marbleNodes.push(
        <Place key={`mb${k}${j}`} x={x} y={y} rot={(f - r) * 7}>
          <Marble r={46} tone={MARBLE_TONE[k]} />
        </Place>,
      );
    });
  });

  const domeP = f < SIDE.dome ? 0 : tween(f, SIDE.dome, SIDE.dome + 18, EASE.out);
  const pedestal = (
    <Shade key="ped">
      <div style={abs(PED.x - PED.w / 2, -PED.h, PED.w, PED.h)}>
        <Plank w={PED.w} h={PED.h} kind="walnut" radius={16} />
      </div>
      <At x={PED.x} y={-PED.h} w={CARD.w} h={CARD.h}>
        <SignCard w={CARD.w} h={CARD.h} kicker="Main domain" title={DOMAIN.main} titleSize={86} tone={TONE.main.paint} art={<MainArt />} sub="Never sends cold email" subSize={54} />
      </At>
      {domeP > 0 ? (
        <div style={{ ...abs(PED.x - 400, -PED.h - 1120 - (1 - domeP) * 1500, 800, 1120), opacity: Math.min(1, domeP * 2) }}>
          <GlassDome w={800} h={1120} />
        </div>
      ) : null}
      {f >= SIDE.safe ? (
        <>
          <Rope points={[[PED.x, -PED.h - 1120 + 10], [PED.x + 120, -PED.h - 1200]]} w={6} />
          <Place x={PED.x + 290} y={-PED.h - 1240} rot={Math.sin((f - SIDE.safe) * 0.25) * 6 * Math.exp(-(f - SIDE.safe) / 20)}>
            <SafeTag p={snap(f, SIDE.safe)} />
          </Place>
        </>
      ) : null}
    </Shade>
  );

  const hero = tween(f, END.roll, END.bell, EASE.in);
  const heroOn = f >= END.roll - 8;
  const swing = f < END.bell ? 0 : 16 * Math.sin((f - END.bell) * 0.42) * Math.exp(-(f - END.bell) / 26);
  const ring = f < END.bell ? 0 : clamp01((f - END.bell) / 60);
  const lastRing = OFFER.payEnd + 30;
  const cardP = f < END.card ? 0 : settle(f, END.card);

  const heroNodes: ReactNode[] = [];
  if (heroOn && f < END.bell + 30) {
    const x = f < END.roll ? RAMP.x1 + 110 : lerp(RAMP.x1 + 110, RAMP.x2 - 10, hero);
    const y = lerp(RAMP.y1, RAMP.y2, (x - RAMP.x1) / (RAMP.x2 - RAMP.x1)) - 44;
    const bx = f >= END.bell ? -60 * tween(f, END.bell, END.bell + 14, EASE.out) : 0;
    heroNodes.push(
      <Place key="hero" x={x + bx} y={y} rot={(f - END.roll) * 9}>
        <Marble r={52} tone={MARBLE_TONE.try} />
      </Place>,
    );
  }
  const endNodes: ReactNode[] = [
    <Place key="endjar" x={12960} y={-240}>
      <MarbleJar w={390} />
    </Place>,
    <Place key="endcan" x={13660} y={-205}>
      <PaintCan w={380} band={T.green} />
    </Place>,
    <div key="stick" style={abs(REPLY.x - 20, REPLY.y, 40, -REPLY.y, { ...wood("walnut", 600), borderRadius: 10 })} />,
    ...heroNodes,
    <div key="ramp" style={{ position: "absolute", left: 0, top: 0 }}>
      <Track x1={RAMP.x1} y1={RAMP.y1} x2={RAMP.x2} y2={RAMP.y2} tone={T.green} h={100} />
    </div>,
    <div key="bellpost" style={abs(BELL.x + BELL.w / 2 + 60, BELL.top - 60, 80, -BELL.top + 60)}>
      <Post h={-BELL.top + 60} w={80} />
    </div>,
    <div key="bellarm" style={abs(BELL.x - 40, BELL.top - 60, BELL.w / 2 + 180, 60)}>
      <Plank w={BELL.w / 2 + 180} h={60} kind="walnut" />
    </div>,
    <div key="bell" style={abs(BELL.x - BELL.w / 2, BELL.top, BELL.w, BELL.w * 1.05)}>
      <Bell swing={swing + (f >= lastRing ? 6 * Math.sin((f - lastRing) * 0.42) * Math.exp(-(f - lastRing) / 20) : 0)} ring={f >= lastRing ? clamp01((f - lastRing) / 60) : ring < 1 ? ring : 0} w={BELL.w} />
    </div>,
  ];
  {
    const flip = tween(f, END.card - 4, END.card + 8, EASE.inOut);
    const pop = cardP > 0 ? Math.sin(Math.min(1, cardP) * Math.PI) * 0.06 : 0;
    endNodes.push(
      <Place key="reply" x={REPLY.x} y={REPLY.y} s={1 + pop} rot={Math.sin(f * 0.05) * 0.6}>
        <div style={{ transform: `scaleY(${Math.max(0.02, Math.abs(Math.cos(flip * Math.PI)))})` }}>
          {flip < 0.5 ? <WaitCard /> : <ReplyCard name="Priya Nair" subject="Re: quick question about onboarding" body="Yes! Let's talk Monday." glow={f < END.card + 30 ? 1 - tween(f, END.card, END.card + 30) : 0} />}
        </div>
      </Place>,
    );
  }

  const planP = f < BRAND.tilt ? 0 : settle(f, BRAND.tilt + 6);
  if (planP > 0) {
    endNodes.push(
      <Place key="plan" x={PLAN.x} y={PLAN.y - (1 - planP) * 260} rot={1.2 - (1 - planP) * 4} o={Math.min(1, planP * 3)}>
        <PlanCard rows={BRAND.rows.map((r) => tween(f, r, r + 10))} warm={tween(f, BRAND.warm, BRAND.warm + 8, EASE.inOut)} f={f} />
      </Place>,
    );
  }

  const flagNodes: ReactNode[] = [
    <div key="fpl" style={abs(FLAGS.l - 45, FLAGS.top - 120, 90, -FLAGS.top + 120)}>
      <Post h={-FLAGS.top + 120} w={90} />
    </div>,
    <div key="fpr" style={abs(FLAGS.r - 45, FLAGS.top - 120, 90, -FLAGS.top + 120)}>
      <Post h={-FLAGS.top + 120} w={90} />
    </div>,
    <div key="fbar" style={abs(FLAGS.l - 90, FLAGS.top - 130, FLAGS.r - FLAGS.l + 180, 70)}>
      <Plank w={FLAGS.r - FLAGS.l + 180} h={70} kind="walnut" />
    </div>,
    <div key="banner" style={abs(FLAGS.x - 500, FLAGS.top, 1000, 1120)}>
      <FinishBanner f={f}>
        <OfferText f={f} />
      </FinishBanner>
    </div>,
    <div key="ftrack" style={{ position: "absolute", left: 0, top: 0 }}>
      <Track x1={14000} y1={-110} x2={15700} y2={-60} tone={T.green} />
    </div>,
  ];
  if (f >= OFFER.cut - 10) {
    [0, 1, 2, 3].forEach((n) => {
      const start = OFFER.cut - 60 + n * 70;
      const u = ((f - start) / 200) % 1.4;
      if (f < start || u > 1) return;
      const x = lerp(14000, 15700, u);
      const y = lerp(-110, -60, u) - 34;
      const tone = [MARBLE_TONE.try, MARBLE_TONE.get, MARBLE_TONE.email, MARBLE_TONE.try][n]!;
      flagNodes.splice(flagNodes.length - 1, 0,
        <Place key={`fm${n}`} x={x} y={y} rot={(f - start) * 5}>
          <Marble r={42} tone={tone} />
        </Place>,
      );
    });
  }

  items.push(
    <Shade key="side">{pedestal}</Shade>,
    <Shade key="stand">
      {stand}
      {marbleNodes}
      {trackNodes}
    </Shade>,
    <Shade key="end">{endNodes}</Shade>,
    <Shade key="flags">{flagNodes}</Shade>,
  );

  return (
    <>
      {back}
      {items}
      <Shade d={1.6} o={0.4}>{props(ACT2_PROPS)}</Shade>
    </>
  );
};

const WaitCard: React.FC = () => (
  <div style={{ position: "relative", width: 860, height: 470, ...paper(), borderRadius: 18, boxShadow: "inset 0 0 0 4px rgba(130,96,50,0.3)", overflow: "hidden" }}>
    <div style={abs(0, 0, 860, 120, { background: "#9A8C78" })} />
    <div style={abs(44, 0, 760, 120, { display: "flex", alignItems: "center", fontFamily: FONT.display, fontWeight: 740, fontSize: 70, color: "#FFF6E8", letterSpacing: "-0.04em" })}>Inbox</div>
    <div style={abs(44, 170, 772, 150, { display: "flex", alignItems: "center", fontFamily: FONT.display, fontWeight: 680, fontSize: 84, color: T.inkSoft, letterSpacing: "-0.04em" })}>Nothing yet</div>
    {[0, 1].map((i) => (
      <div key={i} style={abs(44, 350 + i * 44, i ? 380 : 620, 20, { borderRadius: 10, background: "rgba(60,44,28,0.15)" })} />
    ))}
  </div>
);

const OfferText: React.FC<{ f: number }> = ({ f }) => {
  const free = settle(f, OFFER.free);
  const url = settle(f, OFFER.url);
  const under = tween(f, OFFER.under, OFFER.under + 16, EASE.inOut);
  const pay = tween(f, OFFER.pay, OFFER.payEnd, LIN);
  return (
    <div style={{ position: "relative", width: 1000, height: 920 }}>
      <div style={abs(0, 60, 1000, 170, { textAlign: "center", fontFamily: FONT.display, fontWeight: 740, fontSize: 158, letterSpacing: "-0.05em", color: T.ink, lineHeight: "170px", transform: `translateY(${(1 - free) * 40}px)`, opacity: Math.min(1, free * 1.6) })}>Start free</div>
      <div style={abs(0, 260, 1000, 130, { textAlign: "center", fontFamily: FONT.display, fontWeight: 740, fontSize: 118, letterSpacing: "-0.05em", color: T.brand, lineHeight: "130px", transform: `translateY(${(1 - url) * 40}px)`, opacity: Math.min(1, url * 1.6) })}>mailinfra.co</div>
      <div style={abs(190, 404, 620 * under, 12, { borderRadius: 6, background: T.green })} />
      <div style={abs(60, 460, 880, 220, { textAlign: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: 92, color: T.ink, lineHeight: 1.08, clipPath: `inset(-10% ${(1 - pay) * 100}% -10% 0)` })}>You only pay once it's working.</div>
      <div style={abs(0, 730, 1000, 100, { display: "flex", justifyContent: "center", gap: 36 })}>
        {[MARBLE_TONE.try, MARBLE_TONE.get, MARBLE_TONE.email].map((t, i) => (
          <div key={t} style={{ transform: `translateY(${Math.sin(f * 0.08 + i * 1.3) * 4}px)` }}>
            <Marble r={40} tone={t} />
          </div>
        ))}
      </div>
    </div>
  );
};

export const OnePush: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: T.room }} />;

  const cam = camera(f);
  const act1 = f < BUILD.cut;
  const redTint = act1 && f >= SHELF.bin ? 0.22 * tween(f, SHELF.bin, SHELF.bin + 24) : 0;
  const hideCaptions = f >= OFFER.cut;

  return (
    <AbsoluteFill style={{ background: T.room }}>
      <World cam={cam} shake={shake(f)}>{act1 ? <Act1 f={f} /> : <Act2 f={f} />}</World>
      <Daylight f={f} />
      {redTint > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(220,40,20,0) 45%, rgba(200,30,15,0.7) 100%)", opacity: redTint }} /> : null}
      <Vignette strength={0.36} color="40,18,4" />
      {f >= BRAND.logo ? <Wordmark f={f} at={BRAND.logo} x={760} y={150} width={250} variant="color" /> : null}
      {hideCaptions ? null : <TapeCaptions f={f} lines={CAPTIONS} />}
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

