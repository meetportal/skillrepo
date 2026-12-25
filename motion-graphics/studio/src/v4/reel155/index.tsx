import { useEffect, useLayoutEffect, useState, type FC, type ReactNode } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, random, staticFile, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { EASE, Grain, settle, snap, tween, Vignette } from "../kits/premium";
import {
  Antenna,
  Bird,
  bridle,
  type Cam,
  CutSpark,
  DayChip,
  depthCam,
  Envelope,
  EnvelopeTail,
  Floor,
  flutter,
  K,
  KiteCaptions,
  KiteDefs,
  KiteFlag,
  type KiteLook,
  kiteCorner,
  type KiteState,
  kiteTail,
  LimitLine,
  lerpPt,
  MailinfraCard,
  Manjha,
  Mumty,
  PaintedWall,
  PaintTin,
  Parapet,
  Patang,
  type Pt,
  qPt,
  ReplyNote,
  rig,
  RoofScape,
  SafeTag,
  shakeAt,
  Sky,
  Spool,
  spoolExit,
  tailChain,
  WaterTank,
  World,
} from "../kits/kite-fight-pro";
import { BRAND, CAPTIONS, CROSS, DHEERE, DURATION, FALL, FILTER, HIDDEN, HOOK, OFFER, REPLY, RUSH, SAFE, TEEN } from "./timing";

const LIN = (t: number) => t;
const HOME: Cam = { x: 540, y: 960, z: 1 };

const MAIN: KiteLook = { body: K.main, pattern: "plain", band: "#FFFFFF", label: "willowrig.co", labelInk: K.ink, sub: "main domain" };
const SPAM_KITE: KiteLook = { body: K.filter, second: K.filterEdge, pattern: "border", band: K.filterEdge, label: "SPAM", labelInk: "#FFFFFF", sub: "filter" };
const INVOICE: KiteLook = { body: "#FFFFFF", pattern: "plain", band: K.ink, label: "Invoice", labelInk: "#FFFFFF" };
const TRY: KiteLook = { body: K.try, second: "#FFE3C4", pattern: "chaand" };
const GET: KiteLook = { body: K.get, second: "#E7DCFF", pattern: "chaand" };
const EMAIL: KiteLook = { body: K.email, second: "#CFF4EC", pattern: "chaand" };
const LOOKS: KiteLook[] = [
  { body: "#E8336D", second: "#FFC928", pattern: "split" },
  { body: "#22A7E0", second: "#FFFFFF", pattern: "chaand" },
  { body: "#5BC24A", second: "#1E1A2E", pattern: "half" },
  { body: "#FFC928", second: "#E8336D", pattern: "chaand" },
  { body: "#8C4BD6", second: "#FF8A2A", pattern: "split" },
  { body: "#FF7A1A", second: "#1E6FD0", pattern: "stripe" },
  { body: "#13B5A6", second: "#FFFFFF", pattern: "half" },
  { body: "#F25C9A", second: "#2A2350", pattern: "stripe" },
];

type Bg = { x: number; y: number; size: number; look: number; d: number; tx: number; rot?: number };

const BgKite: FC<{ f: number; b: Bg; i: number; pre: string }> = ({ f, b, i, pre }) => {
  const fl = flutter(f, `${pre}${i}`, 0.9);
  const st: KiteState = { x: b.x + fl.dx, y: b.y + fl.dy, size: b.size, rot: (b.rot ?? (b.tx > 0 ? 6 : -6)) + fl.rot, flex: fl.flex };
  const br = bridle(st);
  return (
    <g opacity={b.d < 0.8 ? 0.88 : 1}>
      <Manjha a={br} b={{ x: b.x + b.tx, y: b.y + 2200 }} sag={80} color="rgba(255,248,235,0.75)" width={Math.max(2, b.size / 110)} />
      <Patang id={`${pre}${i}`} st={st} look={LOOKS[b.look % LOOKS.length]!} shadow={b.d >= 0.8} />
    </g>
  );
};

const BgLayer: FC<{ f: number; cam: Cam; list: Bg[]; d: number; pre: string; shake?: Pt }> = ({ f, cam, list, d, pre, shake }) => (
  <World cam={depthCam(cam, HOME, d)} shake={shake}>
    {list.map((b, i) => (b.d === d ? <BgKite key={i} f={f} b={b} i={i} pre={pre} /> : null))}
  </World>
);

const W1_BG: Bg[] = [
  { x: 110, y: 250, size: 120, look: 0, d: 0.55, tx: -200 },
  { x: 760, y: 420, size: 100, look: 3, d: 0.55, tx: 150 },
  { x: 400, y: 120, size: 90, look: 5, d: 0.55, tx: 80 },
  { x: 940, y: 690, size: 110, look: 1, d: 0.55, tx: 260 },
  { x: 300, y: -260, size: 110, look: 4, d: 0.55, tx: -120 },
  { x: 800, y: -420, size: 100, look: 6, d: 0.55, tx: 200 },
  { x: 520, y: -650, size: 90, look: 2, d: 0.55, tx: 100 },
  { x: 140, y: 860, size: 250, look: 1, d: 1, tx: -300 },
  { x: 930, y: 900, size: 220, look: 4, d: 1, tx: 300 },
  { x: 170, y: -200, size: 300, look: 3, d: 1, tx: -250 },
  { x: 900, y: -880, size: 280, look: 5, d: 1, tx: 240 },
  { x: 180, y: -1040, size: 260, look: 6, d: 1, tx: -200 },
  { x: -70, y: 280, size: 520, look: 2, d: 1.25, tx: -300 },
  { x: 1150, y: -580, size: 560, look: 0, d: 1.25, tx: 300 },
];

const tugAt = (f: number, at: number) => {
  let a = 0;
  for (const d of [8, 20, 33]) if (f >= at + d) a += Math.exp(-(f - at - d) / 4) * Math.sin(Math.min(Math.PI, ((f - at - d) / 6) * Math.PI));
  return a;
};

const spinW1 = (f: number) => {
  const R = RUSH.release;
  let s = f * 0.02;
  if (f > R) s += 0.9 * (Math.min(f, R + 70) - R);
  if (f > R + 70) s += 0.9 * 15 * tween(f, R + 70, R + 100, EASE.out);
  return s;
};

const heroW1 = (f: number): KiteState => {
  const climb = tween(f, RUSH.release, RUSH.release + 84, EASE.inOut);
  const strain = tween(f, RUSH.strain, RUSH.strain + 30);
  const fl = flutter(f, "hero", 1 + strain * 1.3 + climb * 0.4);
  const tug = tugAt(f, HOOK.glide);
  return { x: 520 + 40 * climb + fl.dx, y: 560 - 1180 * climb + fl.dy + tug * 22, size: 640, rot: -5 + fl.rot + strain * Math.sin(f / 6) * 5, flex: fl.flex };
};

const ENVS = 6;
const shownAt = (f: number, at: number, step: number) => Array.from({ length: ENVS }, (_, i) => (f >= at + i * step ? settle(f, at + i * step) : 0));

const cameraW1 = (f: number): Cam =>
  rig(f, { x: 540, y: 960, z: 1 }, [
    { at: 0, dur: HOOK.glide, ease: LIN, cam: { z: 1.04, y: 945 } },
    { at: HOOK.glide, dur: 48, cam: { x: 420, y: 1420, z: 1.28 } },
    { at: HOOK.glide + 48, dur: RUSH.climb - HOOK.glide - 48, ease: LIN, cam: { z: 1.31 } },
    { at: RUSH.climb, dur: 70, cam: { x: 580, y: -250, z: 1.06 } },
    { at: RUSH.climb + 70, dur: CROSS.cut - RUSH.climb - 70, ease: LIN, cam: { z: 1.09, y: -235 } },
  ]);

const JUNK: { x: number; y: number; size: number; rot: number; look: KiteLook }[] = [
  { x: 560, y: 1700, size: 300, rot: 70, look: { body: "#A99A8E", second: "#8A7C70", pattern: "split" } },
  { x: 1620, y: 1760, size: 280, rot: -110, look: { body: "#B4A69A", second: "#958779", pattern: "chaand" } },
  { x: 760, y: 1860, size: 260, rot: 150, look: { body: "#9E9086", second: "#80736A", pattern: "half" } },
];

const SpamHouse: FC<{ x0: number; x1: number; roof: number; deck: number; bottom: number; tankX: number; tankW: number; antX: number; antH: number; junk?: boolean }> = ({ x0, x1, roof, deck, bottom, tankX, tankW, antX, antH, junk = false }) => (
  <g>
    <rect x={x0} y={roof} width={x1 - x0} height={deck - roof} fill="#B9AFA6" />
    <rect x={x0} y={roof} width={x1 - x0} height={18} fill="#D8CFC6" />
    {Array.from({ length: Math.ceil((x1 - x0) / 120) }, (_, i) => (
      <line key={i} x1={x0 + i * 120} y1={roof + 18} x2={x0 + i * 120 - 40} y2={deck} stroke="rgba(60,40,30,0.18)" strokeWidth={3} />
    ))}
    <rect x={x0} y={deck} width={x1 - x0} height={bottom - deck} fill="#EAA5A0" />
    <rect x={x0} y={deck} width={x1 - x0} height={bottom - deck} fill="url(#kf-wall)" />
    <rect x={x0 - 12} y={deck - 26} width={x1 - x0 + 24} height={34} fill="#F6C9C4" />
    <rect x={x0 - 12} y={deck + 8} width={x1 - x0 + 24} height={14} fill="rgba(80,20,10,0.22)" />
    {Array.from({ length: Math.ceil((x1 - x0) / 260) }, (_, i) => (
      <g key={i}>
        <rect x={x0 + 70 + i * 260} y={deck + 110} width={120} height={170} rx={8} fill="#5A3A44" />
        <rect x={x0 + 70 + i * 260} y={deck + 110} width={120} height={20} fill="#3A2430" />
        {[0, 1, 2].map((k) => (
          <rect key={k} x={x0 + 82 + i * 260 + k * 36} y={deck + 130} width={8} height={150} fill="#2A1A22" />
        ))}
      </g>
    ))}
    {junk ? JUNK.map((j, i) => <Patang key={i} id={`junk${i}`} st={{ x: j.x, y: j.y, size: j.size, rot: j.rot }} look={j.look} />) : null}
    <Antenna x={antX} y={roof + 40} h={antH} s={1.4} />
    <WaterTank x={tankX} y={roof + 70} w={tankW} red label="SPAM" />
  </g>
);

const SceneHook: FC<{ f: number }> = ({ f }) => {
  const cam = cameraW1(f);
  const hero = heroW1(f);
  const tug = tugAt(f, HOOK.glide);
  const R = RUSH.release;
  const blur = f > R ? tween(f, R, R + 6) * (1 - tween(f, R + 70, R + 100)) : 0;
  const spool = { x: 380, y: 1680, s: 1.18, rot: -14 - tug * 5 };
  const exit = spoolExit(spool.x, spool.y, spool.s, spool.rot);
  const br = bridle(hero);
  const climb = tween(f, R, R + 84, EASE.inOut);
  const flf = flutter(f, "filterA");
  const filter: KiteState = { x: 880 + 600 * climb + flf.dx, y: 200 + flf.dy, size: 480, rot: 14 + flf.rot, flex: flf.flex };
  const shown = shownAt(f, RUSH.list, 3);
  const nShown = shown.filter((s) => s > 0).length;
  const pts = tailChain(kiteTail(hero), ENVS, 66, f, 0.32, 1 + tween(f, RUSH.strain, RUSH.strain + 30));
  const end = pts[nShown] ?? pts[0]!;
  const invP = f >= RUSH.invoice ? settle(f, RUSH.invoice) : 0;
  const flI = flutter(f, "invA", 1.2);
  const inv: KiteState = { x: end.x + 50 + flI.dx, y: end.y + 250 + (1 - invP) * 700 + flI.dy, size: 420, rot: 10 + flI.rot, flex: flI.flex };
  const whip = blur * 70 * Math.sin(f / 3.2);
  return (
    <>
      <World cam={depthCam(cam, HOME, 0.2)}>
        <RoofScape x0={-900} x1={2000} horizon={1150} bottom={2600} rows={2} seed="w1far" step={70} />
      </World>
      <BgLayer f={f} cam={cam} list={W1_BG} d={0.55} pre="a" />
      <World cam={cam}>
        <RoofScape x0={-500} x1={1600} horizon={1110} bottom={1560} rows={3} seed="w1" step={80} />
        <SpamHouse x0={600} x1={1500} roof={1290} deck={1420} bottom={1560} tankX={880} tankW={200} antX={700} antH={260} />
        <Manjha a={bridle(filter)} b={{ x: 1060, y: 1330 }} sag={60} color={K.filterEdge} width={4} glass={0.8} f={f} />
        <Patang id="filterA" st={filter} look={SPAM_KITE} />
      </World>
      <BgLayer f={f} cam={cam} list={W1_BG} d={1} pre="a" />
      <World cam={cam}>
        <Manjha a={br} b={exit} sag={70 + whip} color="#FFF4DA" width={4.5} />
        {nShown > 0 ? <EnvelopeTail pts={pts.slice(0, nShown + 1)} shown={shown} s={1.4} /> : null}
        {invP > 0 ? (
          <g>
            <Manjha a={end} b={kiteCorner(inv, -1)} sag={20} color="rgba(40,20,10,0.7)" width={3} />
            <Patang id="invA" st={inv} look={INVOICE} />
          </g>
        ) : null}
        <Patang id="heroA" st={hero} look={MAIN} />
        <Parapet x0={-500} x1={1600} top={1470} bottom={2400} />
        <Spool x={spool.x} y={spool.y} s={spool.s} rot={spool.rot} spin={spinW1(f)} blur={blur} string={K.main} hands="bhai" />
      </World>
      <BgLayer f={f} cam={cam} list={W1_BG} d={1.25} pre="a" />
    </>
  );
};

const X0: Pt = { x: 470, y: 960 };
const OUR_END: Pt = { x: -150, y: 1950 };
const SPAM_SPOOL: Pt = { x: 800, y: 1560 };
const LAND: Pt = { x: 990, y: 1210 };
const HERO2: Pt = { x: 800, y: 360 };

const W2_BG: Bg[] = [
  { x: 520, y: 120, size: 110, look: 1, d: 0.55, tx: 120 },
  { x: 960, y: 200, size: 100, look: 5, d: 0.55, tx: 220 },
  { x: 90, y: 620, size: 120, look: 3, d: 0.55, tx: -160 },
  { x: 980, y: 780, size: 110, look: 6, d: 0.55, tx: 250 },
  { x: 420, y: 1060, size: 100, look: 0, d: 0.55, tx: -80 },
  { x: 980, y: 1000, size: 240, look: 7, d: 1, tx: 280 },
  { x: 80, y: 1150, size: 260, look: 4, d: 1, tx: -300 },
  { x: 1500, y: 960, size: 300, look: 2, d: 1, tx: 300 },
  { x: 1600, y: 560, size: 280, look: 5, d: 1, tx: 260 },
  { x: 300, y: 1210, size: 230, look: 0, d: 1, tx: -200 },
  { x: 760, y: 1120, size: 200, look: 6, d: 1, tx: 120 },
  { x: -120, y: 60, size: 300, look: 6, d: 1, tx: -300 },
  { x: 1230, y: 120, size: 520, look: 3, d: 1.25, tx: 320 },
];

const ROOF_ENV: Pt[] = [
  { x: 900, y: 1640 }, { x: 1180, y: 1720 }, { x: 1480, y: 1660 }, { x: 980, y: 1790 }, { x: 1560, y: 1800 }, { x: 1300, y: 1840 }, { x: 820, y: 1720 },
];

const heroW2 = (f: number): KiteState => {
  const K0 = CROSS.kat;
  if (f < K0) {
    const fl = flutter(f, "hero2", 1.8);
    const pull = tween(f, CROSS.cut, K0);
    return { x: HERO2.x + fl.dx + pull * 14, y: HERO2.y + fl.dy - pull * 10, size: 580, rot: 10 + fl.rot + Math.sin(f / 5) * 4, flex: fl.flex };
  }
  const u = tween(f, K0, FALL.land, EASE.inOut);
  const p = qPt(HERO2, { x: 420, y: 900 }, LAND, u);
  const sway = Math.sin((f - K0) / 9) * 40 * (1 - u);
  const landed = f >= FALL.land ? snap(f, FALL.land) : 0;
  const fl = flutter(f, "hero2", 0.5);
  return {
    x: p.x + sway + fl.dx * landed * 0.4,
    y: p.y,
    size: 580,
    rot: 10 + 180 * EASE.in(u) + Math.sin((f - K0) / 7) * 18 * (1 - u) + landed * fl.rot * 0.6,
    flip: f < FALL.land ? Math.sin(u * Math.PI * 2) * 0.16 : 0,
  };
};

const filterW2 = (f: number): KiteState => {
  const fl = flutter(f, "filter2", 0.9);
  const saw = f < CROSS.kat ? Math.sin((f - CROSS.cut) / 3.2) * 10 * tween(f, CROSS.cut, CROSS.cut + 8) : 0;
  const rise = tween(f, CROSS.kat, CROSS.kat + 40);
  return { x: 230 + saw + rise * 60 + fl.dx, y: 260 - saw * 0.6 + rise * 20 + fl.dy, size: 580, rot: -8 + fl.rot, flex: fl.flex };
};

const cameraW2 = (f: number): Cam =>
  rig(f, { x: 560, y: 900, z: 1.02 }, [
    { at: CROSS.cut, dur: CROSS.kat - CROSS.cut, ease: LIN, cam: { z: 1.1, y: 870 } },
    { at: FILTER.cam, dur: 40, cam: { x: 520, y: 760, z: 1.14 } },
    { at: FILTER.cam + 40, dur: FALL.cam - FILTER.cam - 40, ease: LIN, cam: { z: 1.18 } },
    { at: FALL.cam, dur: 50, cam: { x: 1180, y: 1400, z: 1.24 } },
    { at: FALL.cam + 50, dur: TEEN.cut - FALL.cam - 50, ease: LIN, cam: { z: 1.3 } },
  ]);

const SceneFight: FC<{ f: number }> = ({ f }) => {
  const cam = cameraW2(f);
  const Kt = CROSS.kat;
  const cut = f >= Kt;
  const hero = heroW2(f);
  const filter = filterW2(f);
  const fbr = bridle(filter);
  const hbr = bridle(hero);
  const saw = !cut ? Math.sin((f - CROSS.cut) / 3.2) * 16 * tween(f, CROSS.cut, CROSS.cut + 8) : 0;
  const X = { x: X0.x + saw * 0.6, y: X0.y + saw * 0.4 };
  const sh = shakeAt(f, Kt, 14, 16);
  const sh2 = shakeAt(f, FALL.land, 9, 12);
  const shake = { x: sh.x + sh2.x, y: sh.y + sh2.y };
  const drop = tween(f, Kt, Kt + 34, EASE.in);
  const free = { x: X.x - 160 * drop, y: X.y + 900 * drop };
  const loose = cut ? lerpPt(X, { x: hbr.x - 60 + Math.sin(f / 6) * 30, y: hbr.y + 260 }, tween(f, Kt, Kt + 18)) : X;
  const tailAnchor = kiteTail(hero);
  const pts = tailChain(tailAnchor, ENVS, 80, f, cut ? 0.1 : 0.34, cut ? 2 : 1.4);
  const end = pts[ENVS]!;
  const detach = Array.from({ length: ENVS }, (_, i) => Kt + 3 + i * 4);
  const shown = Array.from({ length: ENVS }, (_, i) => (f < detach[i]! ? 1 : 0));
  const flI = flutter(f, "inv2", cut ? 1.8 : 1.1);
  const landed = tween(f, FALL.land - 6, FALL.land + 10);
  const inv: KiteState = { x: end.x + 60 - 150 * landed + flI.dx, y: end.y + 220 + flI.dy * (1 - landed), size: 380, rot: 14 + flI.rot + (cut ? Math.sin(f / 8) * 20 * (1 - landed) : 0) + landed * 30, flex: flI.flex };
  const glint = f >= FILTER.glint ? tween(f, FILTER.glint, FILTER.glint + 30, EASE.inOut) : -1;
  const falling = detach.map((t, i) => {
    if (f < t) return null;
    const at = tailChain(kiteTail(heroW2(t)), ENVS, 80, t, 0.1, 2)[i + 1]!;
    const dur = 70 + i * 14;
    const u = Math.min(1, (f - t) / dur);
    const e = EASE.inOut(u);
    const to = ROOF_ENV[i]!;
    return { x: at.x + (to.x - at.x) * e + Math.sin((f - t) / 6 + i) * 40 * (1 - u), y: at.y + (to.y - at.y) * e, rot: (random(`fr${i}`) - 0.5) * 60 + Math.sin((f - t) / 5 + i) * 30 * (1 - u), k: i };
  });
  return (
    <>
      <BgLayer f={f} cam={cam} list={W2_BG} d={0.55} pre="b" shake={shake} />
      <World cam={cam} shake={shake}>
        <RoofScape x0={-600} x1={1800} horizon={1300} bottom={2400} rows={3} seed="w2" step={80} />
      </World>
      <BgLayer f={f} cam={cam} list={W2_BG} d={1} pre="b" shake={shake} />
      <World cam={cam} shake={shake}>
        <SpamHouse x0={420} x1={1800} roof={1480} deck={1900} bottom={2500} tankX={1420} tankW={270} antX={990} antH={330} junk />
        <g transform={`translate(${SPAM_SPOOL.x} ${SPAM_SPOOL.y + 70})`}>
          <Spool x={0} y={0} s={0.42} rot={-6} spin={f * 0.05} string={K.filterEdge} stand />
        </g>
        {cut ? (
          <Manjha a={fbr} b={SPAM_SPOOL} sag={60} color={K.filterEdge} width={5} glass={1} f={f} glint={glint} />
        ) : (
          <g>
            <Manjha a={fbr} b={X} sag={10} color={K.filterEdge} width={5} glass={1} f={f} />
            <Manjha a={X} b={SPAM_SPOOL} sag={50} color={K.filterEdge} width={5} glass={1} f={f} />
          </g>
        )}
        {cut ? <Manjha a={free} b={OUR_END} sag={80 + 260 * drop} color="#FFF4DA" width={4.5} /> : <Manjha a={X} b={OUR_END} sag={40} color="#FFF4DA" width={4.5} />}
        <Manjha a={hbr} b={cut ? loose : X} sag={cut ? 40 : 8} color="#FFF4DA" width={4.5} />
        {!cut ? (
          <g opacity={0.6 + 0.4 * Math.abs(Math.sin((f - CROSS.cut) / 3.2))}>
            <circle cx={X.x} cy={X.y} r={62} fill="#FFF2C2" opacity={0.28} />
            <circle cx={X.x} cy={X.y} r={30} fill="#FFF6D0" opacity={0.55} />
            <circle cx={X.x} cy={X.y} r={11} fill="#FFFFFF" />
            {[0, 1, 2, 3].map((k) => {
              const a = k * 1.7 + f * 0.35;
              return <line key={k} x1={X.x + Math.cos(a) * 18} y1={X.y + Math.sin(a) * 18} x2={X.x + Math.cos(a) * 46} y2={X.y + Math.sin(a) * 46} stroke="#FFE7A0" strokeWidth={4} strokeLinecap="round" />;
            })}
          </g>
        ) : null}
        <CutSpark x={X0.x} y={X0.y} p={cut ? (f - Kt) / 14 : 0} />
        {falling.map((e) => (e ? <Envelope key={e.k} x={e.x} y={e.y} rot={e.rot} s={1.3} /> : null))}
        <EnvelopeTail pts={pts} shown={shown} s={1.3} />
        <Manjha a={end} b={kiteCorner(inv, -1)} sag={16} color="rgba(40,20,10,0.7)" width={3} />
        <Patang id="inv2" st={inv} look={INVOICE} />
        <Patang id="filter2" st={filter} look={SPAM_KITE} />
        <Patang id="hero2" st={hero} look={MAIN} />
      </World>
      <BgLayer f={f} cam={cam} list={W2_BG} d={1.25} pre="b" shake={shake} />
    </>
  );
};

const PARA_TOP = 1700;
const SPOOLS: { x: number; y: number; rot: number }[] = [
  { x: 190, y: 1580, rot: -6 },
  { x: 560, y: 1610, rot: 0 },
  { x: 910, y: 1580, rot: 6 },
];
type Flyer = { look: KiteLook; rest: KiteState; fly: Pt; size: number; spool: number; name: string; color: string; side: 1 | -1 };
const FLYERS: Flyer[] = [
  { look: TRY, rest: { x: 200, y: 1440, size: 340, rot: -14 }, fly: { x: 210, y: 610 }, size: 380, spool: 0, name: "trywillowrig.com", color: K.try, side: 1 },
  { look: GET, rest: { x: 900, y: 1440, size: 340, rot: 14 }, fly: { x: 830, y: 880 }, size: 380, spool: 2, name: "getwillowrig.io", color: K.get, side: -1 },
  { look: EMAIL, rest: { x: 560, y: 1400, size: 340, rot: 0 }, fly: { x: 260, y: 1150 }, size: 360, spool: 1, name: "willowrig.email", color: K.email, side: 1 },
];
const DAYS = ["Somvaar", "Mangalvaar", "Budhvaar", "Guruvaar"];

const W3_BG: Bg[] = [
  { x: 120, y: 760, size: 120, look: 0, d: 0.55, tx: -160 },
  { x: 520, y: 640, size: 110, look: 3, d: 0.55, tx: 100 },
  { x: 980, y: 560, size: 120, look: 5, d: 0.55, tx: 220 },
  { x: 700, y: 1060, size: 100, look: 1, d: 0.55, tx: 150 },
  { x: 1500, y: 640, size: 130, look: 6, d: 0.55, tx: 200 },
  { x: 1900, y: 820, size: 120, look: 2, d: 0.55, tx: 240 },
  { x: 1380, y: 900, size: 280, look: 1, d: 1, tx: 240 },
  { x: 1960, y: 620, size: 300, look: 3, d: 1, tx: 300 },
  { x: 1700, y: 380, size: 240, look: 5, d: 1, tx: 220 },
  { x: -60, y: 260, size: 420, look: 6, d: 1.25, tx: -300 },
  { x: 1160, y: 1180, size: 380, look: 0, d: 1.25, tx: 320 },
];

const rise = (f: number, lead = 0) => DHEERE.days.reduce((a, t) => a + tween(f, t - lead, t - lead + 16, EASE.out) * 32, 0);
const dayIdx = (f: number) => DHEERE.days.reduce((a, t, i) => (f >= t ? i : a), -1);

const flyerState = (f: number, i: number): KiteState => {
  const fl = FLYERS[i]!;
  const L = tween(f, TEEN.lift[i]!, TEEN.lift[i]! + 50, EASE.inOut);
  const fla = flutter(f, `fly${i}`, 0.3 + 0.7 * L);
  let x = fl.rest.x + (fl.fly.x - fl.rest.x) * L;
  let y = fl.rest.y + (fl.fly.y - fl.rest.y) * L - rise(f) * L;
  if (i === 0) {
    const reel = tween(f, REPLY.cam, REPLY.pop - 2, EASE.inOut);
    x += (330 - x) * reel;
    y += (650 - y) * reel;
  }
  return { x: x + fla.dx * L, y: y + fla.dy * L, size: fl.rest.size + (fl.size - fl.rest.size) * L, rot: fl.rest.rot * (1 - L) + (fl.side > 0 ? -4 : 5) * L + fla.rot * L, flex: fla.flex };
};

const cameraW3 = (f: number): Cam =>
  rig(f, { x: 560, y: 1400, z: 1.3 }, [
    { at: TEEN.cut, dur: TEEN.lift[0] - TEEN.cut, ease: LIN, cam: { z: 1.33 } },
    { at: TEEN.lift[0], dur: 56, cam: { x: 540, y: 980, z: 1.0 } },
    { at: TEEN.lift[0] + 56, dur: DHEERE.start - TEEN.lift[0] - 56, ease: LIN, cam: { z: 1.02 } },
    { at: DHEERE.start, dur: SAFE.cam - DHEERE.start, ease: LIN, cam: { y: 910, z: 1.03 } },
    { at: SAFE.cam, dur: 46, cam: { x: 1600, y: 1470, z: 1.16 } },
    { at: SAFE.cam + 46, dur: REPLY.cam - SAFE.cam - 46, ease: LIN, cam: { z: 1.2 } },
    { at: REPLY.cam, dur: 46, cam: { x: 540, y: 1090, z: 1.14 } },
    { at: REPLY.cam + 46, dur: OFFER.cut - REPLY.cam - 46, ease: LIN, cam: { z: 1.17 } },
  ]);

const SceneUstaad: FC<{ f: number }> = ({ f }) => {
  const cam = cameraW3(f);
  const states = FLYERS.map((_, i) => flyerState(f, i));
  const turn = f >= DHEERE.start ? f * 0.03 + rise(f) * 0.08 : f * 0.006;
  const lineY = 610 - 240 - rise(f, 6);
  const lineP = tween(f, DHEERE.start, DHEERE.start + 18) * (1 - tween(f, SAFE.cam, SAFE.cam + 12));
  const di = dayIdx(f);
  const safeP = f >= SAFE.tag ? snap(f, SAFE.tag) : 0;
  const noteP = f >= REPLY.pop ? settle(f, REPLY.pop) : 0;
  const out = tween(f, BRAND.out, BRAND.out + 18, EASE.in);
  const card = f >= BRAND.card ? settle(f, BRAND.card) : 0;
  const rows = [
    { dom: "trywillowrig.com", color: K.try },
    { dom: "getwillowrig.io", color: K.get },
    { dom: "willowrig.email", color: K.email },
  ].map((d, i) => ({ ...d, p: f >= BRAND.rows[i]! ? snap(f, BRAND.rows[i]!) : 0 }));
  const warm = tween(f, BRAND.warm, BRAND.warm + 8);
  const a0 = states[0]!;
  const noteAt = bridle(a0);
  const mainFl = flutter(f, "home", 0.15);
  return (
    <>
      <BgLayer f={f} cam={cam} list={W3_BG} d={0.55} pre="c" />
      <World cam={cam}>
        <RoofScape x0={-600} x1={2600} horizon={1000} bottom={1760} rows={4} seed="w3" step={90} />
        {[0, 1, 2].map((i) => (
          <Bird key={i} x={1200 + i * 90 + Math.sin(f / 40) * 30} y={760 + i * 30} s={0.9} f={f} seed={`bd${i}`} />
        ))}
      </World>
      <BgLayer f={f} cam={cam} list={W3_BG} d={1} pre="c" />
      <World cam={cam}>
        <LimitLine x0={-200} x1={1300} y={lineY} p={lineP} label="Roz ki hadd" labelX={600} below />
        {di >= 0 && f < SAFE.cam + 20 ? <DayChip x={600} y={lineY + 120} text={DAYS[di]!} p={(di === 0 ? Math.max(0.02, settle(f, DHEERE.days[0])) : 1) * (1 - tween(f, SAFE.cam, SAFE.cam + 12))} pop={di === 0 ? 0 : Math.max(0, 1 - (f - DHEERE.days[di]!) / 8)} sun={rise(f) / 32} /> : null}
        {FLYERS.map((fl, i) => {
          const sp = SPOOLS[fl.spool]!;
          const st = states[i]!;
          const ex = spoolExit(sp.x, sp.y, 0.55, sp.rot);
          return <Manjha key={`m${i}`} a={bridle(st)} b={ex} sag={40} color={fl.color} width={3.6} />;
        })}
        {FLYERS.map((fl, i) => (
          <Patang key={`k${i}`} id={`fly${i}`} st={states[i]!} look={fl.look} />
        ))}
        {f < REPLY.pop + 6 && f >= REPLY.cam ? (
          <g transform={`translate(${noteAt.x + 10} ${noteAt.y + 120}) rotate(${Math.sin(f / 6) * 8})`}>
            <rect x={-46} y={-30} width={92} height={60} rx={8} fill="#FFFFFF" stroke="rgba(40,20,10,0.4)" strokeWidth={3} />
            <path d="M-46 -26 L0 6 L46 -26" fill="none" stroke={K.green} strokeWidth={5} />
            <line x1={0} y1={-30} x2={-10} y2={-120} stroke="rgba(40,20,10,0.7)" strokeWidth={3} />
          </g>
        ) : null}
        {FLYERS.map((fl, i) => {
          const st = states[i]!;
          const c = kiteCorner(st, fl.side);
          const p = f >= TEEN.tag[i]! ? snap(f, TEEN.tag[i]!) : 0;
          const hide = 1 - tween(f, SAFE.cam, SAFE.cam + 10);
          return <KiteFlag key={`t${i}`} from={c} x={c.x + fl.side * 40} y={c.y + 40} text={fl.name} color={fl.color} p={p * Math.min(1, hide)} side={fl.side} f={f} />;
        })}
        <Mumty x={1300} y={1000} w={680} h={1050}>
          <g transform={`translate(1820 1260)`}>
            <circle cx={0} cy={-150} r={7} fill="#6A5A4A" />
            <line x1={0} y1={-150} x2={-60} y2={-40} stroke="rgba(40,20,10,0.6)" strokeWidth={3} />
            <line x1={0} y1={-150} x2={60} y2={-40} stroke="rgba(40,20,10,0.6)" strokeWidth={3} />
            <Spool x={0} y={0} s={0.42} rot={90} spin={0.4} string={K.main} />
          </g>
          <Patang id="home" st={{ x: 1530, y: 1530, size: 620, rot: -9 + mainFl.rot * 0.3 }} look={MAIN} />
          <SafeTag x={1530} y={1690} rot={-6} p={safeP} text="Safe" />
        </Mumty>
        <Parapet x0={-600} x1={1300} top={PARA_TOP} bottom={2050} />
        <Parapet x0={1980} x1={2700} top={PARA_TOP} bottom={2050} />
        <Floor x0={-600} x1={2700} top={2050} bottom={2700} />
        {SPOOLS.map((sp, i) => (
          <Spool key={i} x={sp.x} y={sp.y} s={0.55} rot={sp.rot} spin={turn + i} string={FLYERS.find((fl) => fl.spool === i)!.color} hands={i === 1 ? "ustaad" : null} stand={i !== 1} />
        ))}
        <ReplyNote x={540} y={1170 - out * 1400} p={noteP} name="Priya Nair" initials="PN" color={K.try} subject="Re: quick question" text="Interested hoon, details bhejo!" w={820} />
        <MailinfraCard x={540} y={1090} p={card} rows={rows} warm={warm} w={800} />
      </World>
      <BgLayer f={f} cam={cam} list={W3_BG} d={1.25} pre="c" />
    </>
  );
};

const W4_FLY: { look: KiteLook; x: number; y: number; size: number; sx: number }[] = [
  { look: TRY, x: 150, y: 250, size: 440, sx: 170 },
  { look: EMAIL, x: 560, y: 130, size: 400, sx: 560 },
  { look: GET, x: 950, y: 280, size: 460, sx: 930 },
];

const SceneOffer: FC<{ f: number }> = ({ f }) => {
  const cam = rig(f, { x: 540, y: 960, z: 1 }, [{ at: OFFER.cut, dur: DURATION - OFFER.cut, ease: LIN, cam: { z: 1.035, y: 975 } }]);
  const coping = 560;
  const lines = [
    { text: "Free mein start karo.", size: 112, color: K.ink, y: 850, reveal: 0.35 + 0.65 * tween(f, OFFER.free - 2, OFFER.free + 12, LIN) },
    { text: "mailinfra.co", size: 200, color: K.brand, y: 1095, reveal: tween(f, OFFER.url, OFFER.url + 16, LIN), underline: true },
    { text: "Paise tab, jab kaam kare.", size: 94, color: K.redDeep, y: 1290, reveal: tween(f, OFFER.pay, OFFER.pay + 18, LIN) },
  ];
  return (
    <>
      <World cam={cam}>
        {W4_FLY.map((k, i) => {
          const fl = flutter(f, `w4${i}`, 0.7);
          const st: KiteState = { x: k.x + fl.dx, y: k.y + fl.dy, size: k.size, rot: (i === 0 ? -6 : i === 2 ? 6 : 0) + fl.rot, flex: fl.flex };
          return (
            <g key={i}>
              <Manjha a={bridle(st)} b={{ x: k.sx + 10, y: coping - 70 }} sag={30} color="#FFF4DA" width={3.6} />
              <Patang id={`w4${i}`} st={st} look={k.look} />
            </g>
          );
        })}
        <PaintedWall x0={-200} x1={1280} top={coping} bottom={1600} lines={lines} frame={{ x: 60, y: 660, w: 960, h: 780, color: K.try }} />
        <rect x={-200} y={coping - 34} width={1480} height={40} fill="#FFF6E0" />
        <rect x={-200} y={coping + 6} width={1480} height={16} fill="rgba(70,40,10,0.22)" />
        {W4_FLY.map((k, i) => (
          <Spool key={i} x={k.sx} y={coping - 110} s={0.38} rot={0} spin={f * 0.02 + i} string={[K.try, K.email, K.get][i]!} stand />
        ))}
        <Floor x0={-200} x1={1280} top={1600} bottom={2200} />
        <Patang id="w4home" st={{ x: 190, y: 1640, size: 330, rot: -14 }} look={MAIN} />
        <PaintTin x={880} y={1800} color={K.brand} />
      </World>
    </>
  );
};

export const KatiPatang: FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: K.skyMid }} />;

  let scene: ReactNode;
  if (f < CROSS.cut) scene = <SceneHook f={f} />;
  else if (f < TEEN.cut) scene = <SceneFight f={f} />;
  else if (f < OFFER.cut) scene = <SceneUstaad f={f} />;
  else scene = <SceneOffer f={f} />;
  const mark = tween(f, BRAND.mark, BRAND.mark + 14);
  return (
    <AbsoluteFill style={{ background: K.skyMid }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <KiteDefs />
        <Sky f={f} />
        {scene}
      </svg>
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 90% 60% at 6% 0%, rgba(255,222,160,1) 0%, rgba(255,222,160,0) 62%)", opacity: 0.2, mixBlendMode: "screen" }} />
      <Vignette strength={0.3} color="60,20,0" />
      {f >= BRAND.mark ? (
        <div style={{ position: "absolute", left: 848, top: 132, padding: "12px 16px", borderRadius: 16, background: "rgba(255,252,244,0.95)", opacity: mark, transform: `translateY(${(1 - mark) * 8}px)`, boxShadow: "6px 10px 20px rgba(60,20,2,0.35)" }}>
          <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 170, display: "block" }} />
        </div>
      ) : null}
      <KiteCaptions f={f} lines={CAPTIONS} y={1330} hidden={HIDDEN} />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};
