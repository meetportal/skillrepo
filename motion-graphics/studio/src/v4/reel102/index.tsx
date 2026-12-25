import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import {
  Annotation,
  Banner,
  Block,
  type Box,
  boxDepth,
  Brackets,
  BT,
  type Cam,
  camAt,
  Drain,
  Flash,
  GlowDefs,
  Grade,
  headingTo,
  Hud,
  lerp3,
  type Livery,
  MailPanel,
  type Mode,
  Motes,
  PaperPlane,
  type Plane,
  planeAnchor,
  planeBox,
  planeWorld,
  Preload,
  project,
  RewindLines,
  Runway,
  Skyline,
  SkyDusk,
  Streaks,
  Tag,
  tagWidth,
  Tether,
  toCam,
  Tray,
  type V3,
  v3,
} from "../kits/bullet-time-pro";
import { Captions, EASE, FONT, Grain, settle, tween, Vignette, Wordmark } from "../kits/premium";
import { BEHIND, BRAND, DURATION, FIX, HOOK, ORBIT, PLAY, REWIND, VO_AT, WORDS } from "./timing";

const GROUND = 1500;
const FREEZE = HOOK.pause + 2;
const SPEED = 900;
const LEAD0: V3 = [0, 0, 0];
const DRAIN: V3 = [300, 720, 260];
const AIM_AT: V3 = [560, 500, 300];
const AIM = headingTo(LEAD0, AIM_AT);
const DIR = v3.norm(v3.sub(AIM_AT, LEAD0));
const CUT_B = FIX.give;
const CUT_C = BRAND.name;

const OLD: Livery = { stamp: "willowrig.co" };
const NEW: Livery = { stamp: "trywillowrig.com", stampColor: "#1E8A57", stripe: ["#1E9A5F", BT.brand] };

const CONVOY = [
  { key: "inv", label: "Invoices", off: [-260, -230, -80] as V3, size: 440, at: BEHIND.invoices },
  { key: "offer", label: "Offer letters", off: [-500, -460, -120] as V3, size: 430, at: BEHIND.offer },
  { key: "support", label: "Support replies", off: [-730, -690, -160] as V3, size: 420, at: BEHIND.support },
  { key: "x1", label: "", off: [-1500, -1200, 1300] as V3, size: 280, at: BEHIND.all },
  { key: "x2", label: "", off: [-1300, -1250, 1700] as V3, size: 260, at: BEHIND.all },
];

const CITY_A: Box[] = [
  { x: -80, z: -20, w: 760, d: 560, top: 720, ground: GROUND, seed: "drainb", lit: 0.35 },
  { x: -1350, z: -350, w: 560, d: 420, top: 980, ground: GROUND, seed: "lf", lit: 0.5 },
  { x: 1250, z: 650, w: 620, d: 520, top: 260, ground: GROUND, seed: "rb", lit: 0.4 },
  { x: -900, z: 950, w: 700, d: 600, top: 380, ground: GROUND, seed: "bl", lit: 0.45 },
  { x: -150, z: 1650, w: 620, d: 620, top: 120, ground: GROUND, seed: "cb", lit: 0.5 },
  { x: 900, z: 1900, w: 760, d: 600, top: -60, ground: GROUND, seed: "fr", lit: 0.5 },
  { x: -2100, z: 300, w: 640, d: 640, top: 300, ground: GROUND, seed: "l2", lit: 0.4 },
  { x: -3000, z: 1100, w: 700, d: 700, top: 40, ground: GROUND, seed: "l3", lit: 0.5 },
  { x: 2000, z: 1200, w: 700, d: 700, top: 160, ground: GROUND, seed: "r2", lit: 0.45 },
  { x: 1150, z: -500, w: 500, d: 420, top: 1150, ground: GROUND, seed: "rf", lit: 0.5 },
];

const RUN_BOX: Box = { x: -900, z: 0, w: 1500, d: 560, top: 560, ground: GROUND, seed: "runb", lit: 0.4 };
const HANGAR: Box = { x: -2150, z: 900, w: 1100, d: 650, top: 420, ground: GROUND, seed: "hang", lit: 0.45 };
const TRAY1: V3 = [2500, 520, 800];
const TRAY1_BOX: Box = { x: 2050, z: 450, w: 900, d: 700, top: 520, ground: GROUND, seed: "t1b", lit: 0.4 };
const TRAY2: V3 = [1250, 420, 1500];
const TRAY2_BOX: Box = { x: 800, z: 1150, w: 900, d: 700, top: 420, ground: GROUND, seed: "t2b", lit: 0.4 };
const CITY_B: Box[] = [
  RUN_BOX,
  HANGAR,
  TRAY1_BOX,
  TRAY2_BOX,
  { x: -1500, z: -450, w: 520, d: 400, top: 1000, ground: GROUND, seed: "b1", lit: 0.5 },
  { x: 900, z: -300, w: 600, d: 450, top: 900, ground: GROUND, seed: "b2", lit: 0.5 },
  { x: -200, z: 2200, w: 700, d: 600, top: 200, ground: GROUND, seed: "b3", lit: 0.45 },
  { x: 3300, z: 1500, w: 700, d: 600, top: 100, ground: GROUND, seed: "b4", lit: 0.45 },
  { x: -3700, z: 600, w: 700, d: 700, top: 260, ground: GROUND, seed: "b5", lit: 0.45 },
  { x: 1500, z: 3200, w: 900, d: 700, top: -100, ground: GROUND, seed: "b6", lit: 0.5 },
  { x: 3600, z: -200, w: 600, d: 500, top: 820, ground: GROUND, seed: "b7", lit: 0.5 },
];

const CITY_C: Box[] = Array.from({ length: 36 }, (_, i) => {
  const row = i % 3;
  const col = Math.floor(i / 3);
  const r = (k: string) => {
    const v = Math.sin((i + 1) * 12.9898 + k.length * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };
  return { x: 1800 + col * 560 + row * 180 + r("x") * 120, z: -500 + row * 900 + r("zz") * 200, w: 380 + r("www") * 180, d: 420, top: 380 + r("tttt") * 520 - row * 120, ground: GROUND, seed: `c${i}`, lit: 0.45 };
});

const RUN_START: V3 = [-700, 560 - 22, 280];
const RUN_LEN = 1150;
const HANGAR_SPOTS: V3[] = [
  [-1880, 420 - 18, 1180],
  [-1600, 420 - 18, 1300],
  [-1320, 420 - 18, 1180],
];

const sceneA = (f: number) => {
  if (f < FREEZE) return (f - FREEZE) / 30;
  if (f < REWIND.so) return 0;
  const p = tween(f, REWIND.so, CUT_B, EASE.inOut);
  return -2.4 * p;
};

export const leadA = (f: number): Plane => {
  const s = sceneA(f);
  const pos = v3.add(LEAD0, v3.mul(DIR, SPEED * s));
  const hover = f >= FREEZE && f < REWIND.so ? Math.sin(f * 0.05) * 3 : 0;
  return { pos: [pos[0], pos[1] + hover, pos[2]], yaw: AIM.yaw, pitch: AIM.pitch * 0.55, roll: -16, size: 600 };
};

const snapAt = (i: number) => REWIND.back + 4 + i * 6;

export const convoyA = (f: number, i: number): Plane => {
  const c = CONVOY[i]!;
  const lead = leadA(f);
  const peel = tween(f, snapAt(i), CUT_B, EASE.inOut);
  const away: V3 = [-500 - i * 200, -420 + i * 90, 900 + i * 250];
  const pos = v3.add(v3.add(lead.pos, c.off), v3.mul(away, peel));
  const bob = Math.sin(f * 0.05 + i * 1.7) * 4;
  return { pos: [pos[0], pos[1] + bob, pos[2]], yaw: AIM.yaw + 4 - i * 3 + peel * 40, pitch: AIM.pitch - 6 - peel * 30, roll: -20 + i * 4, size: c.size };
};

const CAM_A = [
  { at: 0, x: -20, y: 170, z: 60, dist: 1260, f: 1500, pitch: 12, yaw: 6, dur: 0 },
  { at: FREEZE, dist: 1230, yaw: 4, dur: 160 },
  { at: ORBIT.walk - 4, x: -60, y: 185, z: 40, dist: 1380, yaw: 30, pitch: 16, dur: 80 },
  { at: ORBIT.subject - 2, yaw: 42, dist: 1350, dur: 120 },
  { at: BEHIND.now, x: -400, y: -260, z: 0, dist: 1960, yaw: 0, pitch: 8, dur: 70 },
  { at: BEHIND.all, x: -385, y: -250, dist: 1930, yaw: -4, dur: 90 },
  { at: BEHIND.hurt - 8, x: 250, y: 200, z: 220, dist: 2750, yaw: -4, pitch: 12, dur: 60 },
  { at: REWIND.so + 4, x: -900, y: -900, z: 100, dist: 3000, yaw: 6, pitch: 8, dur: CUT_B - REWIND.so - 4 },
];

const flightB = (f: number) => {
  const climb = tween(f, FIX.leave + 4, PLAY.play, EASE.inOut);
  const fly = tween(f, PLAY.play, PLAY.inbox + 4, EASE.inOut);
  return { climb, fly };
};

const TAKEOFF_END: V3 = [RUN_START[0] + RUN_LEN + 200, 240, 360];
const LAND: V3 = [TRAY1[0], TRAY1[1] - 60, TRAY1[2]];

const bez3 = (a: V3, b: V3, c: V3, t: number): V3 => lerp3(lerp3(a, b, t), lerp3(b, c, t), t);

export const leadB = (f: number): Plane => {
  const { climb, fly } = flightB(f);
  if (f < PLAY.play) {
    const along = climb;
    const ground = v3.add(RUN_START, [RUN_LEN * Math.min(1, along * 1.4), 0, 0]);
    const lift = Math.max(0, Math.min(1, (along - 0.45) / 0.55));
    const pos = lerp3(ground, TAKEOFF_END, lift * lift);
    return { pos, yaw: -8, pitch: -14 * Math.min(1, lift * 2), roll: -6, size: 440 };
  }
  if (f < PLAY.inbox + 4) {
    const ctrl: V3 = [1500, 0, 380];
    const p = bez3(TAKEOFF_END, ctrl, LAND, fly);
    const q = bez3(TAKEOFF_END, ctrl, LAND, Math.min(1, fly + 0.02));
    const h = headingTo(p, q);
    return { pos: p, yaw: fly > 0.98 ? -20 : h.yaw, pitch: h.pitch * 0.6, roll: -18 * Math.sin(fly * Math.PI), size: 440 };
  }
  const settleIn = tween(f, PLAY.inbox + 4, PLAY.inbox + 16, EASE.out);
  const lift = tween(f, CUT_C, CUT_C + 60, EASE.inOut);
  const rest: V3 = [LAND[0], LAND[1] + 40 * settleIn, LAND[2]];
  return { pos: [rest[0], rest[1] - lift * 300, rest[2]], yaw: -20, pitch: 0, roll: -4 + Math.sin(f * 0.06) * 2, size: 440 };
};

const convoyProgress = (f: number, i: number) => tween(f, PLAY.play + 10 + i * 10, PLAY.nothing + 6 + i * 6, EASE.inOut);

export const convoyB = (f: number, i: number): Plane => {
  const start = HANGAR_SPOTS[i] ?? HANGAR_SPOTS[0]!;
  const p = convoyProgress(f, i);
  const end: V3 = [TRAY2[0] - 200 + i * 200, TRAY2[1] - 50, TRAY2[2] + (i - 1) * 60];
  const ctrl: V3 = [(start[0] + end[0]) / 2, -300 + i * 80, (start[2] + end[2]) / 2];
  const pos = bez3(start, ctrl, end, p);
  const q = bez3(start, ctrl, end, Math.min(1, p + 0.02));
  const h = p > 0.97 || p <= 0 ? { yaw: -10, pitch: 0 } : headingTo(pos, q);
  const sz = CONVOY[i]!.size;
  return { pos, yaw: h.yaw, pitch: h.pitch * 0.5, roll: -10 * Math.sin(p * Math.PI), size: sz };
};

const CAM_B = [
  { at: CUT_B, x: -640, y: 650, z: 300, dist: 1150, f: 1500, pitch: 26, yaw: -34, dur: 0 },
  { at: CUT_B + 1, x: -620, dist: 1080, yaw: -28, dur: FIX.leave - CUT_B },
  { at: FIX.leave, x: 420, y: 380, z: 420, dist: 1750, yaw: -10, pitch: 13, dur: PLAY.play - FIX.leave },
  { at: PLAY.play, x: 2350, y: 380, z: 800, dist: 1900, yaw: -8, pitch: 14, dur: PLAY.inbox - PLAY.play + 6 },
  { at: PLAY.behind - 4, x: 1250, y: 300, z: 1450, dist: 1700, yaw: -14, pitch: 12, dur: 70 },
];

export const leadC = (f: number): Plane => {
  const k = f - CUT_C;
  const climb = tween(f, CUT_C, CUT_C + 50, EASE.out);
  return { pos: [3000 + k * 16, -250 + 140 * (1 - climb) + Math.sin(f * 0.07) * 10, 900], yaw: 12, pitch: -6 * (1 - climb) + Math.sin(f * 0.07 + 1) * 2, roll: -14 + Math.sin(f * 0.05) * 3, size: 300 };
};

const camC = (f: number): Cam => {
  const pl = leadC(f);
  const drift = tween(f, CUT_C, DURATION, (x) => x);
  return { yaw: -6 + 4 * drift, pitch: 8, dist: 1700, x: pl.pos[0] - 380, y: 380, z: 900, f: 1500, ox: 0, oy: 0, roll: 0 };
};

export const camera = (f: number): Cam => (f < CUT_B ? camAt(f, CAM_A) : f < CUT_C ? camAt(f, CAM_B) : camC(f));

type Item = { depth: number; el: React.ReactNode };

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const stackTags = (pts: { x: number; y: number; i: number }[], minBottom: number, h: number) => {
  const out = new Map<number, number>();
  let prev = -Infinity;
  [...pts].sort((a, b) => a.y - b.y).forEach((p) => {
    const bottom = Math.max(p.y, minBottom, prev + h);
    out.set(p.i, bottom);
    prev = bottom;
  });
  return out;
};

const inView = (x: number, y: number) => clamp01((x - 60) / 80) * clamp01((1020 - x) / 80) * clamp01((y - 330) / 80) * clamp01((1290 - y) / 80);

const Background: React.FC<{ c: Cam; warmth: number; blink: number }> = ({ c, warmth, blink }) => (
  <>
    <SkyDusk c={c} warmth={warmth} />
    <Skyline c={c} z={9000} ground={GROUND} seed="far" minH={900} maxH={2600} minW={300} maxW={700} span={16000} color={BT.far} windows={false} haze={0.18} blink={blink} />
    <Skyline c={c} z={6000} ground={GROUND} seed="mid" minH={700} maxH={2100} minW={260} maxW={560} span={12000} color="#2C2350" lit={BT.farLit} blink={blink} />
    <Skyline c={c} z={3800} ground={GROUND} seed="near" minH={600} maxH={1700} minW={240} maxW={520} span={9000} color="#211A3F" blink={blink} />
  </>
);

const Pause: React.FC = () => {
  const f = useCurrentFrame();
  const c = camera(f);
  const phaseA = f < CUT_B;
  const phaseC = f >= CUT_C;
  const t = f / 30;
  const frozen = f >= FREEZE && f < REWIND.so ? 1 : f >= REWIND.so && f < CUT_B ? 0 : f < FREEZE ? 0 : f < PLAY.play ? 0.75 : 0;
  const rewinding = f >= REWIND.so && f < CUT_B ? 1 : 0;
  const mode: Mode = f < FREEZE ? "play" : f < REWIND.so ? "paused" : f < CUT_B ? "rewind" : f < PLAY.play ? "paused" : "play";
  const since = f < FREEZE ? 0 : f < REWIND.so ? FREEZE : f < CUT_B ? REWIND.so : f < PLAY.play ? CUT_B : PLAY.play;
  const progress = f < CUT_B ? 0.62 - 0.4 * tween(f, REWIND.so, CUT_B, EASE.inOut) + (f < FREEZE ? -0.02 * (FREEZE - f) / FREEZE : 0) : f < PLAY.play ? 0.22 : 0.22 + 0.78 * tween(f, PLAY.play, DURATION - 30, (x) => x);
  const blink = frozen > 0.5 ? 1 : Math.floor(f / 20) % 2 === 0 ? 1 : 0.2;
  const items: Item[] = [];
  const hurt = phaseA ? tween(f, BEHIND.hurt, BEHIND.hurt + 20) * (1 - tween(f, REWIND.so, REWIND.so + 20)) : 0;
  const drainGlow = phaseA ? 0.75 + 0.25 * Math.sin(f * 0.12) * (frozen ? 0.4 : 1) + hurt * 0.4 : 0;

  let leadPlane: Plane;
  let livery: Livery = OLD;
  const anchors: Record<string, { x: number; y: number }> = {};
  const tagPts: { x: number; y: number; i: number; s: number }[] = [];

  if (phaseA) {
    for (const b of CITY_A) {
      const isDrain = b.seed === "drainb";
      items.push({ depth: boxDepth(c, b), el: <Block key={b.seed} c={c} b={b} glow={isDrain ? [BT.spam, 0.18 + 0.2 * drainGlow] : undefined} roof={isDrain ? <Drain c={c} pos={DRAIN} r={220} glow={drainGlow} t={t * (1 - frozen)} signLift={170} signSize={108} signDx={50} /> : undefined} /> });
    }
    leadPlane = leadA(f);
    const lead = leadPlane;
    const streakLen = f < FREEZE ? 300 + (f / FREEZE) * 900 : rewinding ? 900 * (1 - tween(f, CUT_B - 10, CUT_B)) : 1200;
    const leadDepth = toCam(c, lead.pos)[2];
    items.push({ depth: leadDepth + 200, el: <Streaks key="ls" c={c} pl={lead} len={streakLen} seed="lead" reverse={rewinding > 0} opacity={rewinding ? 0.9 : 1} color={rewinding ? "#FFE2B0" : "#FFF4E6"} /> });
    items.push({ depth: leadDepth, el: <PaperPlane key="lead" c={c} pl={lead} livery={OLD} id="lead" fringe={frozen ? 1 : 0.5} rim={0.6 + hurt * 0.6} /> });
    const showConvoy = f >= BEHIND.now;
    if (showConvoy) {
      CONVOY.forEach((cv, i) => {
        const pl = convoyA(f, i);
        const d = toCam(c, pl.pos)[2];
        items.push({ depth: d + 150, el: <Streaks key={`cs${i}`} c={c} pl={pl} len={rewinding ? 500 : 700} seed={`cv${i}`} count={9} reverse={rewinding > 0} /> });
        items.push({ depth: d, el: <PaperPlane key={`cv${i}`} c={c} pl={pl} livery={OLD} id={`cv${i}`} fringe={frozen ? 0.7 : 0.3} rim={0.4 + hurt * 0.8} /> });
        const tail = project(c, planeWorld(lead, [-0.42, 0.06, 0]));
        const nose = project(c, planeWorld(pl, [0.55, 0, 0]));
        const draw = tween(f, BEHIND.all + i * 4, BEHIND.all + 16 + i * 4);
        if (draw > 0 && f < CUT_B) {
          const snap = tween(f, snapAt(i), snapAt(i) + 14, EASE.out);
          const end = { x: nose.x + (tail.x - nose.x) * draw, y: nose.y + (tail.y - nose.y) * draw, s: 1, depth: 1 };
          items.push({ depth: (d + leadDepth) / 2 - 400, el: <Tether key={`t${i}`} a={nose} b={end} snap={snap} color={hurt > 0.3 ? "#FF6B78" : "#FFD9C2"} width={Math.max(2.5, 5 * nose.s)} pulse={hurt} /> });
        }
        if (cv.label) {
          const bx = planeBox(c, pl);
          tagPts.push({ x: bx.x1, y: bx.y0, i, s: 1 });
        }
      });
    }
    const subjectA = planeAnchor(c, lead, "R", 480, 160);
    const bodyA = planeAnchor(c, lead, "R", 300, 238);
    const nameA = planeAnchor(c, lead, "R", 110, 318);
    anchors.subject = subjectA;
    anchors.body = bodyA;
    anchors.sign = nameA;
    anchors.stamp = planeAnchor(c, lead, "R", 330, 52);
    const lb = planeBox(c, lead);
    anchors.leadBox = { x: lb.x0 + (lb.x1 - lb.x0) * 0.25, y: (lb.y0 + lb.y1) / 2 + 40 };
  } else {
    const boxes = phaseC ? CITY_C : CITY_B;
    const runLights = tween(f, FIX.warm, FIX.leave - 4, EASE.inOut);
    for (const b of boxes) {
      let roof: React.ReactNode;
      if (b === RUN_BOX) roof = <Runway c={c} pos={[RUN_START[0] - 60, 560, RUN_START[2]]} len={RUN_LEN + 60} w={300} lights={runLights} label="trywillowrig.com" signLift={170} signSize={36} signAt={0.1} />;
      if (b === HANGAR) roof = <Runway c={c} pos={[HANGAR.x + 100, HANGAR.top, HANGAR.z + 350]} len={800} w={420} lights={f >= PLAY.play ? 1 : 0.3} label="willowrig.co" labelColor="#FFD9A8" signLift={130} signSize={80} signAt={0} dim={0.3} />;
      if (b === TRAY1_BOX) roof = <Tray c={c} pos={TRAY1} w={860} d={580} h={190} signSize={210} signLift={400} glow={0.7 + 0.3 * tween(f, PLAY.inbox, PLAY.inbox + 10)} label="INBOX" pulse={Math.max(0, 1 - Math.abs(f - PLAY.inbox - 6) / 14)} />;
      if (b === TRAY2_BOX) roof = <Tray c={c} pos={TRAY2} w={760} d={500} h={160} signSize={140} signLift={580} glow={0.6 + 0.4 * tween(f, PLAY.nothing, PLAY.nothing + 20)} label="INBOX" sub="willowrig.co" />;
      items.push({ depth: boxDepth(c, b), el: <Block key={b.seed} c={c} b={b} roof={roof} glow={b === TRAY1_BOX || b === TRAY2_BOX ? [BT.inbox, 0.12] : undefined} /> });
    }
    leadPlane = phaseC ? leadC(f) : leadB(f);
    const lead = leadPlane;
    const repaint = tween(f, FIX.give + 8, FIX.domain + 4, EASE.inOut);
    livery = repaint > 0.5 ? NEW : OLD;
    const leadDepth = toCam(c, lead.pos)[2];
    const playing = f >= PLAY.play && f < PLAY.inbox + 6;
    const slowMo = f >= FIX.leave && f < PLAY.play;
    if (playing || slowMo) items.push({ depth: leadDepth + 200, el: <Streaks key="ls" c={c} pl={lead} len={playing ? 1100 : 380} seed="leadB" opacity={playing ? 1 : 0.6} /> });
    const glow = Math.max(0, 1 - Math.abs(f - PLAY.inbox - 6) / 30) + tween(f, FIX.warm, FIX.leave) * 0.4 * (f < PLAY.play ? 1 : 0);
    const leadSort = phaseC ? leadDepth : f < PLAY.play ? Math.min(leadDepth, boxDepth(c, RUN_BOX) - 1) : f >= PLAY.inbox ? Math.min(leadDepth, boxDepth(c, TRAY1_BOX) - 1) : leadDepth;
    items.push({ depth: leadSort, el: <PaperPlane key="lead" c={c} pl={lead} livery={{ ...livery, glow }} id="leadB" fringe={f < PLAY.play ? 0.6 : 0.2} rim={0} /> });
    if (phaseC) {
      [0, 1, 2].forEach((i) => {
        const pl: Plane = { pos: [c.x - 700 + i * 300, -820 - (i % 2) * 110 + Math.sin(f * 0.05 + i) * 8, 3400 + i * 250], yaw: 8, pitch: 0, roll: -10, size: 300 };
        items.push({ depth: toCam(c, pl.pos)[2], el: <PaperPlane key={`fc${i}`} c={c} pl={pl} livery={{ ...OLD, glow: 0.6 }} id={`fc${i}`} rim={0} /> });
      });
    }
    if (!phaseC) {
      CONVOY.slice(0, 3).forEach((cv, i) => {
        const pl = convoyB(f, i);
        const d = toCam(c, pl.pos)[2];
        const prog = convoyProgress(f, i);
        const sortD = prog <= 0 ? Math.min(d, boxDepth(c, HANGAR) - 1) : prog >= 1 ? Math.min(d, boxDepth(c, TRAY2_BOX) - 1) : d;
        items.push({ depth: sortD, el: <PaperPlane key={`cb${i}`} c={c} pl={pl} livery={OLD} id={`cb${i}`} rim={0} /> });
        const bx = planeBox(c, pl);
        tagPts.push({ x: (bx.x0 + bx.x1) / 2, y: bx.y0, i, s: 1 });
      });
    }
    if (repaint > 0 && repaint < 1) {
      anchors.wipe = planeAnchor(c, lead, "R", 1000 * repaint, 40);
    }
    anchors.stamp = planeAnchor(c, lead, "R", 330, 52);
  }

  items.sort((a, b) => b.depth - a.depth);
  const lead = leadPlane;
  const motesCenter: V3 = phaseA ? [0, 0, 100] : [lead.pos[0], lead.pos[1], lead.pos[2]];

  const capHide = (f >= ORBIT.subject - 4 && f < BEHIND.now + 12) || (f >= FIX.give + 4 && f < FIX.leave + 16) || f >= BRAND.start - 4;
  const orbitOut = BEHIND.now + 2;
  const punch = f >= FREEZE && f < FREEZE + 14 ? 1 + 0.05 * (1 - tween(f, FREEZE, FREEZE + 14)) : 1;

  return (
    <AbsoluteFill style={{ background: BT.skyTop, overflow: "hidden" }}>
      <Preload srcs={["r6/grain-0.png", "r6/grain-1.png", "r6/grain-2.png", "r6/grain-3.png", "r6/grain-4.png", "r6/grain-5.png", "logos/mailinfra-logo-color.svg"]} />
      <div style={{ position: "absolute", inset: 0, transform: punch !== 1 ? `scale(${punch})` : undefined }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <GlowDefs />
          <Background c={c} warmth={1 - frozen * 0.3} blink={blink} />
          {items.map((it, i) => (
            <React.Fragment key={i}>{it.el}</React.Fragment>
          ))}
          <Motes c={c} t={t * (frozen ? 0.15 : 1)} seed={phaseA ? "ma" : "mb"} center={motesCenter} spread={[3200, 2000, 1800]} n={80} flow={frozen ? [0, 0, 0] : [-120, -20, 0]} />
        </svg>
        {phaseA
          ? ((stacked) => tagPts.map((tp) => {
              const cv = CONVOY[tp.i]!;
              const pop = settle(f, cv.at);
              if (f < cv.at) return null;
              const tw = tagWidth(cv.label, "willowrig.co");
              const tx = Math.max(70, Math.min(tp.x - 40, 1010 - tw));
              return <Tag key={tp.i} place="bottomLeft" at={{ x: tx, y: stacked.get(tp.i)! }} text={cv.label} sub="willowrig.co" tone={hurt > 0.3 ? BT.spam : "#FFB08A"} scale={0.7 + 0.3 * pop} opacity={pop * inView(tp.x - 60, tp.y + 60) * (1 - tween(f, REWIND.so, REWIND.so + 8))} />;
            }))(stackTags(tagPts.map((tp) => ({ x: tp.x, y: tp.y + 30, i: tp.i })), 540, 146))
          : !phaseC && f >= PLAY.behind
            ? ((stacked) => tagPts.map((tp) => {
                const cv = CONVOY[tp.i]!;
                const pop = settle(f, PLAY.behind + tp.i * 5);
                const tx = Math.max(70, Math.min(tp.x - 60, 1010 - tagWidth(cv.label)));
                return <Tag key={tp.i} place="bottomLeft" at={{ x: tx, y: stacked.get(tp.i)! }} text={cv.label} tone={BT.inbox} scale={0.7 + 0.3 * pop} opacity={pop * inView(tp.x, tp.y)} />;
              }))(stackTags(tagPts.map((tp) => ({ x: tp.x, y: tp.y - 24 - (2 - tp.i) * 100, i: tp.i })), 0, 100))
            : null}
        {phaseA && f >= BEHIND.domain && f < REWIND.so ? <Tag place="leftMid" at={{ x: Math.max(70 + tagWidth("willowrig.co", "the same domain"), anchors.leadBox!.x - 10), y: Math.min(1120, anchors.leadBox!.y) }} text="willowrig.co" sub="the same domain" tone={hurt > 0.3 ? BT.spam : "#FFB08A"} scale={0.7 + 0.3 * settle(f, BEHIND.domain)} opacity={1 - tween(f, REWIND.so - 8, REWIND.so)} /> : null}
        {phaseA ? (
          <>
            <Annotation f={f} at={ORBIT.subject - 2} outAt={orbitOut} anchor={anchors.subject!} x={70} y={395} w={940} kicker="Subject" text="quick question about onboarding" side="left" />
            <Annotation f={f} at={ORBIT.kind} outAt={orbitOut} anchor={anchors.body!} x={540} y={855} w={470} kicker="Kind words" text="Hi Priya, loved your launch" side="right" />
            <Annotation f={f} at={ORBIT.typos} outAt={orbitOut} anchor={anchors.sign!} x={70} y={855} w={420} kicker="Typos" text="None found" side="left" />
          </>
        ) : null}
      </div>
      {f >= CUT_B && f < CUT_C ? <MailPanel f={f} at={FIX.give + 4} domain="trywillowrig.com" warm={tween(f, FIX.warm, FIX.leave - 6, EASE.inOut)} ready={f >= FIX.leave - 6} x={70} y={980} outAt={FIX.leave + 6} /> : null}
      {phaseC ? (
        <CtaBanner f={f} c={c} lead={lead} />
      ) : null}
      <Grade freeze={frozen} rewind={rewinding} />
      {hurt > 0 ? <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(255,40,60,0) 55%, rgba(255,40,60,0.55) 100%)", opacity: hurt * (0.75 + 0.25 * Math.sin(f * 0.25)) }} /> : null}
      <RewindLines f={f} on={rewinding * (1 - tween(f, CUT_B - 8, CUT_B))} />
      <Flash f={f} at={FREEZE} len={4} />
      <Flash f={f} at={PLAY.play} len={10} color="#FFF3D6" />
      <Flash f={f} at={PLAY.inbox + 4} len={14} color="#C8FFE4" />
      <Brackets opacity={frozen > 0.5 ? 0.85 : 0.35} color={frozen > 0.5 ? BT.ice : "rgba(255,255,255,0.6)"} />
      {f < CUT_C ? <Hud f={f} mode={mode} since={since} progress={progress} /> : null}
      <Wordmark f={f} at={BRAND.name} x={770} y={150} width={240} variant="white" />
      {!capHide ? <Captions f={f} words={WORDS} voAt={VO_AT} y={f < ORBIT.subject ? 1040 : 1200} size={54} color="#FFFFFF" dim="rgba(255,255,255,0.45)" panel="rgba(10,9,26,0.78)" /> : null}
      <Vignette strength={0.42} color="8,4,24" />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

const CtaBanner: React.FC<{ f: number; c: Cam; lead: Plane }> = ({ f, c, lead }) => {
  const tail = project(c, planeWorld(lead, [-0.45, 0.08, 0]));
  const unfurl = 0.3 + 0.7 * tween(f, CUT_C, CUT_C + 30, EASE.out);
  const bx = 70;
  const bw = Math.min(760, tail.x - 40 - bx);
  return (
    <Banner f={f} x={bx} y={560} w={bw} h={560} tow={{ x: tail.x, y: tail.y }} unfurl={unfurl}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 44 }}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 230, marginBottom: 26 }} />
        <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 124, letterSpacing: "-0.05em", color: BT.ink, lineHeight: 1 }}>Start free</div>
        <div style={{ marginTop: 24, fontFamily: FONT.display, fontWeight: 680, fontSize: 90, letterSpacing: "-0.045em", color: BT.inboxDeep, lineHeight: 1 }}>mailinfra.co</div>
        <div style={{ marginTop: 28, fontFamily: FONT.serif, fontStyle: "italic", fontSize: 76, color: BT.ink, lineHeight: 1 }}>Pay once it works.</div>
      </div>
    </Banner>
  );
};

export { Pause };
