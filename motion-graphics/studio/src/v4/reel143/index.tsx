import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { EASE, Grain, snap, tween, Vignette, Wordmark } from "../kits/premium";
import {
  arcPts,
  type Cam,
  Canopy,
  type Car,
  carLen,
  carX,
  Catenary,
  Clock,
  Bench,
  Envelope,
  EnvelopeHeap,
  Gravel,
  LampGlow,
  type LedRun,
  LedBoard,
  linePts,
  MailTrolley,
  makePath,
  pathAt,
  Pillar,
  PlatformFloor,
  PointMachine,
  R,
  RailCaptions,
  ReplyCard,
  rig,
  shakeAt,
  SideTrack,
  Signal,
  SkyBand,
  Speaker,
  Stamp,
  StationBoard,
  SwitchBlades,
  Timetable,
  toScreen,
  TopBallast,
  TopCar,
  TopRails,
  TopTrain,
  TrainSide,
  Weeds,
  World,
  YardSign,
} from "../kits/railway-platform-pro";
import { CAPTIONS, DURATION, EXP, HEAVY, HOOK, INV, JN, MAIN, NEW, OFFER, POINTS, TRACKS, TT, YARD } from "./timing";

const LIN = (t: number) => t;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pulse = (f: number, a: number, b: number) => (f < a || f > b ? 0 : Math.sin(Math.PI * ((f - a) / (b - a))));

const coldCoach = (k: number): Car => ({ kind: "coach", body: R.cold, band: R.coldBand, label: "COLD EMAIL", sub: "poori list, ek saath", load: 1, seed: `cc${k}` });
const invoiceCoach = (k: number): Car => ({ kind: "coach", body: R.invoice, band: R.invoiceBand, label: "INVOICE", sub: "clients ke bills", load: 0, seed: `iv${k}` });

const COLD_ENGINE: Car = { kind: "engine", body: R.maroon, band: R.cream, plate: "willowrig.co", name: "COLD EMAIL EXPRESS", labelColor: R.cream, seed: "ce" };
const COLD_CARS: Car[] = [COLD_ENGINE, ...Array.from({ length: 8 }, (_, k) => coldCoach(k)), invoiceCoach(0), invoiceCoach(1)];
const TOP_CARS: Car[] = [COLD_ENGINE, ...Array.from({ length: 4 }, (_, k) => coldCoach(k + 20)), invoiceCoach(20), invoiceCoach(21)];

const DOMS = [
  { dom: "trywillowrig.com", color: R.try, light: "#F8E1CC" },
  { dom: "getwillowrig.io", color: R.get, light: "#E6DDF6" },
  { dom: "willowrig.email", color: R.email, light: "#D6EFEC" },
];
const shortTrain = (k: number, load: number): Car[] => [
  { kind: "engine", body: DOMS[k]!.color, band: "#FFFFFF", plate: DOMS[k]!.dom, seed: `se${k}` },
  { kind: "coach", body: DOMS[k]!.light, band: DOMS[k]!.color, label: DOMS[k]!.dom, sub: "roz thode dibbe", labelColor: R.ink, load, seed: `sc${k}` },
];
const TRY_CARS: Car[] = [
  { kind: "engine", body: R.try, band: "#FFFFFF", plate: "trywillowrig.com", seed: "je" },
  { kind: "coach", body: "#F8E1CC", band: R.try, label: "trywillowrig.com", sub: "roz thode dibbe", load: 0.3, seed: "jc1" },
  { kind: "coach", body: "#F8E1CC", band: R.try, label: "REPLY", sub: "Priya Nair, Kestrel", load: 0, seed: "jc2" },
];
const MAIN_CARS: Car[] = [
  { kind: "engine", body: R.navy, band: R.cream, plate: "willowrig.co", seed: "me" },
  { kind: "coach", body: R.invoice, band: R.invoiceBand, label: "INVOICE", sub: "clients ke bills", load: 0, seed: "mi" },
  { kind: "coach", body: "#E7E1D2", band: R.navy, label: "TEAM MAIL", sub: "hiring, support", load: 0, seed: "mt" },
];

const view = (cam: Cam) => ({ l: cam.x - 540 / cam.z - 120, r: cam.x + 540 / cam.z + 120, t: cam.y - 960 / cam.z - 120, b: cam.y + 960 / cam.z + 120 });

const Backdrop: FC2<{ cam: Cam }> = ({ cam }) => {
  const horizon = (1060 - cam.y) * cam.z + 960;
  return (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill={R.skyTop} />
      <SkyBand camX={cam.x} top={horizon - 0.86 * 1500} height={1500} />
    </g>
  );
};

type FC2<P> = (p: P) => ReactNode;

const SideBase: FC2<{ cam: Cam; children?: ReactNode; front?: ReactNode; floor?: ReactNode; lamps?: number[]; pillars?: number[] }> = ({ cam, children, front, floor, lamps = [], pillars = [] }) => {
  const v = view(cam);
  const lampsIn = lamps.filter((x) => x > v.l - 400 && x < v.r + 400);
  return (
    <>
      <Backdrop cam={cam} />
      <World cam={cam}>
        <Catenary x0={v.l} x1={v.r} y={600} />
        <rect x={v.l} y={1110} width={v.r - v.l} height={200} fill="#3A3240" />
        <rect x={v.l} y={1104} width={v.r - v.l} height={16} fill="#8A7E86" />
        <rect x={v.l} y={1120} width={v.r - v.l} height={20} fill="#2B2531" />
        <SideTrack x0={v.l} x1={v.r} y={1300} />
        {children}
        <PlatformFloor x0={v.l} x1={v.r} y={1440} depth={1400} />
        {pillars.filter((x) => x > v.l - 100 && x < v.r + 100).map((x) => (
          <Pillar key={x} x={x} top={200} bottom={2400} />
        ))}
        {floor}
        <Canopy x0={v.l} x1={v.r} y={230} lamps={lampsIn} />
        <LampGlow lamps={lampsIn} y={340} floor={1440} />
        {front}
      </World>
    </>
  );
};

const trainDist = (f: number) => {
  if (f < EXP.roll) return 0;
  const t = f - EXP.roll;
  const a = 0.06;
  const tMax = 70;
  return t < tMax ? 0.5 * a * t * t : 0.5 * a * tMax * tMax + a * tMax * (t - tMax);
};

const HOOK_RUNS = (f: number): LedRun[] => {
  const warn = 0.72 + 0.28 * Math.cos(Math.max(0, Math.min(2, f / 30)) * Math.PI);
  return [
    { text: "Cold Email Express", x: 20, y: 100, size: 100, max: 900 },
    { text: "to Inbox Junction", x: 20, y: 212, size: 66, color: "#FFD27A", max: 900 },
    { text: "via willowrig.co", x: 20, y: 312, size: 60, max: 470 },
    { text: "OVERLOADED", x: 928, y: 312, size: 60, color: R.ledRed, anchor: "end", max: 420, opacity: f < 60 ? warn : 1 },
  ];
};

const COLD_TX = -900;

const SceneDeparture: FC2<{ f: number }> = ({ f }) => {
  const cam = f < HOOK.cut
    ? rig(f, { x: 560, y: 960, z: 1.0 }, [{ at: 0, dur: HOOK.cut, ease: LIN, cam: { z: 1.035 } }])
    : rig(f, { x: 560, y: 960, z: 1.035 }, [
        { at: HOOK.cut, dur: 44, cam: { x: -470, y: 1010, z: 1.1 } },
        { at: HOOK.cut + 44, dur: EXP.list - HOOK.cut - 44, ease: LIN, cam: { z: 1.13 } },
        { at: EXP.list - 4, dur: 50, cam: { x: 1950, y: 1010, z: 0.82 } },
        { at: EXP.list + 46, dur: 80, ease: LIN, cam: { x: 2250 } },
      ]);
  const v = view(cam);
  const tx = COLD_TX - trainDist(f);
  const glow = pulse(f, EXP.plate - 4, EXP.plate + 34);
  const cars = COLD_CARS.map((c, i) => (i === 0 ? { ...c, plateGlow: glow } : c));
  const talk = f < 70 ? tween(f, HOOK.talk - 4, HOOK.talk + 4) * (1 - tween(f, 60, 72)) : 0;
  return (
    <SideBase
      cam={cam}
      lamps={[-1400, -400, 620, 1640, 2660, 3680, 4700]}
      pillars={[-1200]}
      floor={
        <g>
          <MailTrolley x={-760} y={1660} load="heap" seed="t1" />
          <MailTrolley x={180} y={1700} load="heap" seed="t2" w={620} />
          <MailTrolley x={1250} y={1680} load="heap" seed="t3" />
          <MailTrolley x={2150} y={1700} load="heap" seed="t4" w={620} />
          <MailTrolley x={3050} y={1670} load="heap" seed="t5" />
        </g>
      }
      front={
        <g>
          <Speaker x={92} y={900} s={0.95} talk={talk} f={f} />
          <rect x={96} y={720} width={12} height={150} fill="#1A1A20" />
          <LedBoard id="hb" x={40} y={262} w={1000} h={472} header="DEPARTURE" runs={HOOK_RUNS(f)} lines={[136, 240]} rods={300} />
        </g>
      }
    >
      <TrainSide cars={cars} x={tx} dist={trainDist(f)} f={f} viewL={v.l} viewR={v.r} />
    </SideBase>
  );
};

const SceneCouple: FC2<{ f: number }> = ({ f }) => {
  const tx = COLD_TX - trainDist(f);
  const coupler = carX(COLD_CARS, 9) - 15;
  const pan = tween(f, INV.cut + 6, INV.jode - 6, EASE.inOut);
  const relX = lerp(carX(COLD_CARS, 8) + 420, coupler + 380, pan);
  const cam: Cam = { x: tx + relX, y: 1010, z: lerp(1.02, 1.12, tween(f, INV.cut, HEAVY.cut, LIN)) };
  const v = view(cam);
  const latch = f < INV.jode ? 0 : Math.min(1.1, snap(f, INV.jode));
  const glow = pulse(f, INV.jode - 2, INV.jode + 24);
  const sh = shakeAt(f, INV.jode, 6, 14);
  return (
    <g transform={`translate(${sh.x} ${sh.y})`}>
      <SideBase
        cam={cam}
        lamps={[6600, 7600, 8600, 9600, 10600, 11600]}
        pillars={[]}
        floor={
          <g>
            <MailTrolley x={7600} y={1680} load="heap" seed="t6" />
            <Bench x={8500} y={1700} />
            <MailTrolley x={9300} y={1690} load="heap" seed="t7" w={620} />
          </g>
        }
      >
        <TrainSide cars={COLD_CARS} x={tx} dist={trainDist(f)} f={f} latches={[1, 1, 1, 1, 1, 1, 1, 1, latch, 1]} couplerGlow={[0, 0, 0, 0, 0, 0, 0, 0, glow, 0]} viewL={v.l} viewR={v.r} />
      </SideBase>
    </g>
  );
};

const SceneHeavy: FC2<{ f: number }> = ({ f }) => {
  const tx = COLD_TX - trainDist(f);
  const coachMid = carX(COLD_CARS, 4) + 500;
  const sag = tween(f, HEAVY.bhaari - 14, HEAVY.bhaari + 4, EASE.in);
  const cam: Cam = { x: tx + coachMid, y: 1150, z: lerp(1.2, 1.27, tween(f, HEAVY.cut, POINTS.cut, LIN)) };
  const v = view(cam);
  const cars = COLD_CARS.map((c) => (c.kind === "coach" ? { ...c, sag } : c));
  const sh = shakeAt(f, HEAVY.bhaari + 2, 7, 16);
  const spark = f > HEAVY.bhaari ? 0.85 : 0;
  const falling = [0, 1, 2].map((k) => {
    const at = HEAVY.bhaari + 4 + k * 7;
    const t = Math.max(0, f - at);
    return { x: tx + carX(COLD_CARS, 4) + 380 + k * 140, y: 700 + 0.9 * t * t, r: t * 7 * (k % 2 ? 1 : -1), on: f >= at && t < 30 };
  });
  return (
    <g transform={`translate(${sh.x} ${sh.y})`}>
      <SideBase
        cam={cam}
        lamps={[2600, 3600, 4600]}
        pillars={[]}
        floor={
          <g>
            <MailTrolley x={tx + coachMid - 560} y={1680} load="heap" seed="t8" w={620} />
            <MailTrolley x={tx + coachMid + 160} y={1700} load="heap" seed="t9" />
          </g>
        }
      >
        <TrainSide cars={cars} x={tx} dist={trainDist(f)} f={f} spark={spark} viewL={v.l} viewR={v.r} />
        {falling.map((e, k) => (e.on ? <Envelope key={k} x={e.x} y={Math.min(e.y, 1296)} w={56} r={e.r} /> : null))}
      </SideBase>
    </g>
  );
};

const TOE = { x: 700, y: 1000 };
const ARC = arcPts(TOE, -90, -34, 1500);
const ARC_END = ARC[ARC.length - 1]!;
const SIDING_DIR = { x: Math.cos((-124 * Math.PI) / 180), y: Math.sin((-124 * Math.PI) / 180) };
const SIDING_END = { x: ARC_END.x + SIDING_DIR.x * 3200, y: ARC_END.y + SIDING_DIR.y * 3200 };
const TRAIN_PATH = makePath([...linePts({ x: 700, y: 4600 }, TOE), ...ARC.slice(1), ...linePts(ARC_END, SIDING_END).slice(1)]);
const SIDING_PATH = makePath([...ARC, ...linePts(ARC_END, SIDING_END).slice(1)]);
const MAIN_PATH = makePath(linePts({ x: 700, y: 4600 }, { x: 700, y: -2400 }));
const YARD_N = { x: SIDING_DIR.y, y: -SIDING_DIR.x };
const YARD_START = { x: ARC_END.x + YARD_N.x * 430 - SIDING_DIR.x * 700, y: ARC_END.y + YARD_N.y * 430 - SIDING_DIR.y * 700 };
const YARD_TRACK = makePath(linePts(YARD_START, { x: YARD_START.x + SIDING_DIR.x * 3600, y: YARD_START.y + SIDING_DIR.y * 3600 }));
const FAR_TRACK = makePath(linePts({ x: 1060, y: 4600 }, { x: 1060, y: -2400 }));
const TOE_S = 3600;

const headS = (f: number) => {
  const a = POINTS.cut;
  if (f < a) return TOE_S - 520;
  const pts: [number, number][] = [
    [a, TOE_S - 520],
    [POINTS.spam, TOE_S - 40],
    [YARD.inv, TOE_S + 3560],
    [NEW.cut + 20, TOE_S + 4600],
  ];
  for (let i = 1; i < pts.length; i++) {
    const [fa, sa] = pts[i - 1]!;
    const [fb, sb] = pts[i]!;
    if (f <= fb) {
      const t = (f - fa) / (fb - fa);
      const v0 = i === 1 ? 0 : (sa - pts[i - 2]![1]) / (fa - pts[i - 2]![0]);
      const v1 = (sb - sa) / (fb - fa);
      const vEnd = i < pts.length - 1 ? (pts[i + 1]![1] - sb) / (pts[i + 1]![0] - fb) : v1;
      const h00 = 2 * t ** 3 - 3 * t ** 2 + 1;
      const h10 = t ** 3 - 2 * t ** 2 + t;
      const h01 = -2 * t ** 3 + 3 * t ** 2;
      const h11 = t ** 3 - t ** 2;
      const m0 = ((v0 + v1) / 2) * (fb - fa);
      const m1 = ((v1 + vEnd) / 2) * (fb - fa);
      return h00 * sa + h10 * m0 + h01 * sb + h11 * m1;
    }
  }
  return pts[pts.length - 1]![1];
};

const OLD_WAGONS = [0, 1, 2].map((k) => {
  const s = 300 + k * 520;
  const p = pathAt(YARD_TRACK, s);
  return { x: p.x, y: p.y, ang: p.ang, k };
});

const SceneYard: FC2<{ f: number }> = ({ f }) => {
  const cam = rig(f, { x: 600, y: 1150, z: 0.95 }, [
    { at: POINTS.cut, dur: POINTS.spam - 6 - POINTS.cut, ease: LIN, cam: { y: 1130, z: 0.97 } },
    { at: POINTS.spam - 6, dur: 60, cam: { x: 420, y: 640, z: 0.8 } },
    { at: POINTS.spam + 54, dur: NEW.cut - POINTS.spam - 54, ease: LIN, cam: { z: 0.83, y: 660 } },
  ]);
  const throwP = f < POINTS.blades ? 0 : Math.min(1, snap(f, POINTS.blades));
  const lamp = throwP > 0.5 ? R.ledRed : "#5BE38A";
  const head = headS(f);
  const sh = shakeAt(f, POINTS.blades, 5, 10);
  const sign = { x: ARC_END.x + SIDING_DIR.x * 200 - 60, y: ARC_END.y + SIDING_DIR.y * 200 + 20 };
  const lampOn = tween(f, POINTS.spam - 4, POINTS.spam + 10);
  return (
    <>
      <World cam={cam} shake={sh}>
        <Gravel x={-1600} y={-2600} w={4200} h={7400} color="#6E5A4C" dots={900} seed="yg" />
        <path d={`M-1600 -2600 L${ARC_END.x + 300} -2600 L${TOE.x - 160} ${TOE.y - 200} L${TOE.x - 160} 4800 L-1600 4800 Z`} fill="#7B4B36" opacity={0.55} />
        <Gravel x={1200} y={-2600} w={900} h={7400} color={R.concrete} dots={300} seed="pg" dark="rgba(0,0,0,0.1)" />
        <rect x={1200} y={-2600} width={36} height={7400} fill={R.edge} />
        <rect x={1236} y={-2600} width={12} height={7400} fill={R.concreteDark} />
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i}>
            <circle cx={1420} cy={-2400 + i * 640} r={22} fill="#2A2834" />
            <circle cx={1420} cy={-2400 + i * 640} r={150} fill="#FFE2A8" opacity={0.16} />
          </g>
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <g key={`b${i}`}>
            <rect x={1500} y={-2200 + i * 700} width={90} height={260} rx={8} fill="#8E5A3C" />
            <rect x={1510} y={-2190 + i * 700} width={70} height={240} rx={6} fill="#A86C49" />
          </g>
        ))}
        <TopBallast path={MAIN_PATH} />
        <TopBallast path={FAR_TRACK} />
        <TopBallast path={SIDING_PATH} color="#6A5548" />
        <TopBallast path={YARD_TRACK} color="#5F4B40" />
        {[[-900, -600], [200, -1700], [-300, 900], [-1100, 1500], [380, 2100], [-700, -1900], [150, 300]].map(([x, y], i) => (
          <Weeds key={i} x={x!} y={y!} s={1.4} seed={`wd${i}`} />
        ))}
        <TopRails path={FAR_TRACK} />
        <TopRails path={YARD_TRACK} rust={1} />
        <TopRails path={SIDING_PATH} rust={0.5} />
        <TopRails path={MAIN_PATH} />
        <SwitchBlades toe={{ x: TOE.x, y: TOE.y + 380 }} dirDeg={-90} turn={-1} throwP={throwP} />
        <PointMachine x={TOE.x - 340} y={TOE.y + 260} throwP={throwP} lamp={lamp} />
        {OLD_WAGONS.map((wg) => (
          <TopCar key={wg.k} x={wg.x} y={wg.y} ang={wg.ang} car={{ kind: "coach", body: wg.k % 2 ? "#5B3A2C" : "#6B4232", label: "SPAM", labelColor: "#2D1A12", seed: `ow${wg.k}` }} />
        ))}
        <EnvelopeHeap x={-120} y={1150} rx={330} ry={230} n={60} seed="h1" />
        <EnvelopeHeap x={-480} y={560} rx={260} ry={190} n={44} seed="h2" />
        <EnvelopeHeap x={150} y={1700} rx={240} ry={170} n={36} seed="h3" />
        <EnvelopeHeap x={-560} y={1640} rx={300} ry={200} n={44} seed="h4" />
        <TopTrain cars={TOP_CARS} path={TRAIN_PATH} head={head} f={f} />
        <YardSign x={sign.x} y={sign.y} w={720} text="SPAM YARD" lamp={lampOn} />
        <g opacity={1 - tween(f, POINTS.spam, POINTS.spam + 20)}>
          <YardSign x={980} y={-60} w={520} text="INBOX" color={R.green} />
        </g>
      </World>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 70% 50% at 25% 20%, rgba(255,80,60,0.22), rgba(255,80,60,0) 70%)", opacity: tween(f, POINTS.mod - 10, POINTS.mod + 30), mixBlendMode: "screen" }} />
    </>
  );
};

const NEW_RUNS = (f: number): LedRun[] => {
  const runs: LedRun[] = [{ text: "Nayi vyavastha", x: 474, y: 108, size: 96, anchor: "middle", max: 900, reveal: tween(f, NEW.cut, NEW.title + 12, LIN) }];
  DOMS.forEach((d, k) => {
    const rv = tween(f, NEW.rows[k]! - 2, NEW.rows[k]! + 10, LIN);
    runs.push({ text: d.dom, x: 70, y: 232 + k * 112, size: 66, max: 560, reveal: rv });
    runs.push({ text: "ON TIME", x: 928, y: 232 + k * 112, size: 56, color: R.ledGreen, anchor: "end", max: 280, reveal: tween(f, NEW.rows[k]! + 6, NEW.rows[k]! + 16, LIN) });
  });
  return runs;
};

const SceneNew: FC2<{ f: number }> = ({ f }) => {
  const cam = rig(f, { x: 560, y: 960, z: 1.0 }, [{ at: NEW.cut, dur: TRACKS.cut - NEW.cut, ease: LIN, cam: { z: 1.04 } }]);
  const v = view(cam);
  return (
    <SideBase
      cam={cam}
      lamps={[-400, 620, 1640]}
      floor={
        <g>
          <MailTrolley x={60} y={1690} load="neat" />
          <Bench x={760} y={1700} />
        </g>
      }
      front={
        <g>
          <LedBoard id="nb" x={40} y={290} w={1000} h={640} header="DEPARTURE" runs={NEW_RUNS(f)} lines={[150, 262, 374]} rods={300} />
          {DOMS.map((d, k) => (
            <rect key={k} x={40 + 26 + 30} y={290 + 26 + 70 + 232 + k * 112 - 46} width={30} height={40} rx={6} fill={d.color} opacity={tween(f, NEW.rows[k]! - 2, NEW.rows[k]! + 6)} />
          ))}
        </g>
      }
    >
      <TrainSide cars={TRY_CARS.slice(0, 2)} x={180} dist={0} f={f} viewL={v.l} viewR={v.r} />
    </SideBase>
  );
};

const BAND_Y = [700, 1000, 1300];
const BAND_S = 0.56;

const SceneTracks: FC2<{ f: number }> = ({ f }) => {
  const z = lerp(1.0, 1.045, tween(f, TRACKS.cut, MAIN.cut, LIN));
  const minute = lerp(0.86, 1, f < TRACKS.time ? 0 : Math.min(1.02, snap(f, TRACKS.time - 3)));
  return (
    <>
      <rect x={0} y={0} width={1080} height={1920} fill={R.skyTop} />
      <SkyBand camX={0} top={-900} height={1500} />
      <World cam={{ x: 540, y: 960, z }}>
        <g transform={`translate(0 ${BAND_Y[0]! - 1300 * BAND_S - 40}) scale(${BAND_S})`}>
          <Catenary x0={-200} x1={2200} y={600} mastEvery={1300} offset={300} />
        </g>
        {BAND_Y.map((by, k) => {
          const load = f < TRACKS.coaches[k]! ? 0 : 0.3;
          const go = TRACKS.go[k]!;
          const d = f < go ? 0 : 0.5 * 0.09 * (f - go) ** 2;
          const cars = shortTrain(k, load).map((c, i) => (i === 0 ? { ...c, plateGlow: pulse(f, TRACKS.plates[k]! - 4, TRACKS.plates[k]! + 30) } : c));
          const aspect = f >= go ? "green" : "red";
          return (
            <g key={k} transform={`translate(0 ${by - 1300 * BAND_S}) scale(${BAND_S})`}>
              <SideTrack x0={-200} x1={2200} y={1300} deep={120} />
              <TrainSide cars={cars} x={150 - d} dist={d} f={f} />
              <Signal x={70} y={1240} s={0.9} aspect={aspect} height={80} />
              {load > 0 && f < TRACKS.coaches[k]! + 20 ? (
                <circle cx={150 + 830 + 500} cy={950} r={260} fill="#FFE7A0" opacity={0.25 * pulse(f, TRACKS.coaches[k]!, TRACKS.coaches[k]! + 20)} />
              ) : null}
            </g>
          );
        })}
        <PlatformFloor x0={-200} x1={1400} y={1400} depth={700} />
        <MailTrolley x={560} y={1700} load="neat" />
        <g transform="translate(150 1560)">
          <rect x={0} y={0} width={420} height={40} rx={10} fill="#5A4636" />
          <rect x={20} y={40} width={22} height={120} fill="#2A2834" />
          <rect x={378} y={40} width={22} height={120} fill="#2A2834" />
          {[0, 1, 2].map((k) => (
            <g key={k}>
              <rect x={30 + k * 130} y={-70} width={110} height={70} rx={8} fill={DOMS[k]!.color} />
              <Envelope x={85 + k * 130} y={-96} w={70} r={(k - 1) * 8} />
            </g>
          ))}
        </g>
        <Clock x={720} y={250} r={104} minute={minute} hour={0.3} />
      </World>
    </>
  );
};

const MAIN_RUNS = (f: number): LedRun[] => [
  { text: "willowrig.co", x: 20, y: 112, size: 104, max: 900 },
  { text: "Apne platform pe", x: 20, y: 238, size: 70, color: "#FFD27A", max: 560, reveal: tween(f, MAIN.glide - 2, MAIN.glide + 12, LIN) },
  { text: "SAFE", x: 928, y: 238, size: 84, color: R.ledGreen, anchor: "end", max: 300, reveal: tween(f, MAIN.safe - 2, MAIN.safe + 6, LIN) },
];

const SceneMain: FC2<{ f: number }> = ({ f }) => {
  const cam = rig(f, { x: -520, y: 1000, z: 1.02 }, [
    { at: MAIN.cut, dur: MAIN.glide - 8 - MAIN.cut, ease: LIN, cam: { x: -490 } },
    { at: MAIN.glide - 8, dur: 50, cam: { x: 560, y: 960, z: 1.0 } },
    { at: MAIN.glide + 42, dur: JN.cut - MAIN.glide - 42, ease: LIN, cam: { z: 1.03 } },
  ]);
  const v = view(cam);
  const tx = 60 - carX(MAIN_CARS, 1);
  const stamp = f < MAIN.safe ? 0 : snap(f, MAIN.safe);
  return (
    <SideBase
      cam={cam}
      lamps={[-1400, -400, 620, 1640]}
      pillars={[]}
      floor={
        <g>
          <Bench x={-980} y={1700} />
          <MailTrolley x={-300} y={1690} load="few" colors={[R.invoice, R.navy]} />
          <Bench x={500} y={1700} />
        </g>
      }
      front={
        <g>
          <LedBoard id="mb" x={40} y={300} w={1000} h={420} header="PLATFORM" runs={MAIN_RUNS(f)} lines={[150]} rods={300} />
          <Stamp x={560} y={1080} p={stamp} text="SAFE" color={R.green} size={120} />
        </g>
      }
    >
      <TrainSide cars={MAIN_CARS} x={tx} dist={0} f={f} viewL={v.l} viewR={v.r} />
      <Signal x={tx - 120} y={1300} s={1} aspect="red" height={60} />
    </SideBase>
  );
};

const JN_TX = 300;
const jnTx = (f: number) => (f >= JN.stop ? JN_TX : lerp(JN_TX + 2200, JN_TX, tween(f, JN.cut - 6, JN.stop, EASE.out)));

const CTA_RUNS = (f: number): LedRun[] => [
  { text: "Free mein start karo.", x: 474, y: 146, size: 104, anchor: "middle", max: 900, reveal: tween(f, OFFER.free - 2, OFFER.free + 16, LIN) },
  { text: "mailinfra.co", x: 474, y: 326, size: 150, anchor: "middle", max: 900, color: "#FFF1CF", reveal: tween(f, OFFER.url - 2, OFFER.url + 10, LIN) },
  { text: "Paise tab, jab kaam kare.", x: 474, y: 486, size: 84, anchor: "middle", max: 900, color: "#FFD27A", reveal: tween(f, OFFER.pay, OFFER.payEnd, LIN) },
];

const SceneJunction: FC2<{ f: number }> = ({ f }) => {
  const cam = rig(f, { x: 560, y: 960, z: 1.0 }, [
    { at: JN.cut, dur: TT.cut - 6 - JN.cut, ease: LIN, cam: { z: 1.03 } },
    { at: TT.cut - 6, dur: 40, cam: { x: 1640, y: 900, z: 1.0 } },
    { at: TT.cut + 34, dur: OFFER.glide - TT.cut - 34, ease: LIN, cam: { z: 1.02 } },
    { at: OFFER.glide, dur: 40, cam: { x: 2640, y: 940, z: 1.0 } },
    { at: OFFER.glide + 40, dur: DURATION - OFFER.glide - 40, ease: LIN, cam: { z: 1.035, y: 930 } },
  ]);
  const v = view(cam);
  const tx = jnTx(f);
  const moving = f < JN.stop;
  const dist = JN_TX + 2200 - tx;
  const rows = DOMS.map((d, k) => ({ dom: d.dom, color: d.color, p: tween(f, TT.rows[k]!, TT.rows[k]! + 10) }));
  return (
    <SideBase
      cam={cam}
      lamps={[-400, 620, 1640, 2660, 3680]}
      pillars={[1640]}
      floor={
        <g>
          <MailTrolley x={40} y={1690} load="neat" />
          <Bench x={700} y={1700} />
          <MailTrolley x={1260} y={1700} load="few" />
          <Bench x={1900} y={1700} />
          <MailTrolley x={2420} y={1690} load="neat" />
          <Bench x={3060} y={1700} />
        </g>
      }
      front={
        <g>
          <StationBoard x={90} y={290} w={900} h={330} lines={["INBOX", "JUNCTION"]} size={128} legs={0} />
          <rect x={250} y={-200} width={16} height={490} fill="#1A1A20" />
          <rect x={814} y={-200} width={16} height={490} fill="#1A1A20" />
          <Timetable x={1190} y={270} w={900} h={860} rows={rows} warm={tween(f, TT.rows[0]!, TT.safe + 20, LIN)} safe={tween(f, TT.safe, TT.safe + 10)} brand={tween(f, TT.brand, TT.brand + 12)} />
          <LedBoard id="cb" x={2140} y={250} w={1000} h={620} runs={CTA_RUNS(f)} lines={[]} rods={500} glow={1 + 0.1 * Math.sin(f / 12)} />
          <Signal x={JN_TX - 140} y={1300} s={1} aspect={moving ? "yellow" : "green"} height={60} />
        </g>
      }
    >
      <TrainSide cars={TRY_CARS} x={tx} dist={dist} f={f} viewL={v.l} viewR={v.r} />
    </SideBase>
  );
};

export const ColdExpress: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: R.skyTop }} />;

  let scene: ReactNode;
  if (f < INV.cut) scene = <SceneDeparture f={f} />;
  else if (f < HEAVY.cut) scene = <SceneCouple f={f} />;
  else if (f < POINTS.cut) scene = <SceneHeavy f={f} />;
  else if (f < NEW.cut) scene = <SceneYard f={f} />;
  else if (f < TRACKS.cut) scene = <SceneNew f={f} />;
  else if (f < MAIN.cut) scene = <SceneTracks f={f} />;
  else if (f < JN.cut) scene = <SceneMain f={f} />;
  else scene = <SceneJunction f={f} />;

  const yardScene = f >= POINTS.cut && f < NEW.cut;
  let reply: ReactNode = null;
  if (f >= JN.reply - 2 && f < TT.cut) {
    const p = f >= JN.reply ? snap(f, JN.reply) : 0;
    const out = tween(f, TT.cut - 8, TT.cut + 4, EASE.in);
    const tx = jnTx(f);
    const anchor = toScreen({ x: 560, y: 960, z: 1.0 + 0.03 * tween(f, JN.cut, TT.cut - 6, LIN) }, tx + carX(TRY_CARS, 2) + 120, 760);
    reply = (
      <div style={{ position: "absolute", left: 0, top: -out * 300, width: 1080, height: 1920, opacity: 1 - out }}>
        <ReplyCard x={Math.max(500, Math.min(560, anchor.x))} y={640} p={p} name="Priya Nair" initials="PN" role="Head of Sales, Kestrel" subject="Re: quick question about onboarding" text="Haan, kal call karte hain!" tick={f >= JN.tick ? Math.min(1.1, snap(f, JN.tick)) : 0} />
      </div>
    );
  }

  return (
    <AbsoluteFill style={{ background: R.skyTop }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {scene}
      </svg>
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 90% 60% at 6% 0%, rgba(255,190,120,1) 0%, rgba(255,190,120,0) 60%)", opacity: yardScene ? 0.16 : 0.22, mixBlendMode: "screen" }} />
      <Vignette strength={0.42} color="16,10,36" />
      {reply}
      {f >= TT.brand ? <Wordmark f={f} at={TT.brand} x={800} y={150} width={220} variant="white" /> : null}
      <RailCaptions f={f} lines={CAPTIONS} />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};
