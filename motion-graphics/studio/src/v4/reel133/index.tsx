import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, random, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { EASE, Grain, settle, Statement, tween, Vignette, Wordmark } from "../kits/premium";
import {
  Acacia,
  CAT,
  type Cam,
  DayTitle,
  DocCaptions,
  DocTag,
  EndTitle,
  FieldCard,
  Filter,
  FilterFace,
  Grass,
  Grazer,
  Ground,
  Haze,
  Hills,
  InvoiceSheet,
  Kestrel,
  Layer,
  Letter,
  Letterbox,
  LowerThird,
  mix,
  mixCat,
  N,
  Reed,
  ReplyCard,
  shakeAt,
  Sky,
  SlowTag,
  Stage,
  stalkCycle,
  toScreen,
  track,
  Water,
} from "../kits/nature-doc-pro";
import { BRAND, CAPTIONS, DURATION, ELDER, FALL, HERD, HOOK, INVOICE, MAIN, MISTAKE, OFFER, SEND, THERE, WATCH, WATER, YOUNG } from "./timing";

const LIN = (t: number) => t;
const SEAL = "#C2452D";
const GOLDS = [N.grass, N.grassLight, N.grassDeep, "#E7B862"];
const DARKS = ["#9A5E26", "#B9782F", "#7A4620", "#D49A45", "#5E3618", "#C88A3A"];

const Front: React.FC<{ f: number; seed: string; y0?: number; h?: [number, number]; n?: number; blur?: string; tall?: (x: number) => number; cam: Cam; d?: number }> = ({ f, seed, y0 = 1260, h = [220, 520], n = 120, blur = "url(#nd-blur-s)", tall, cam, d = 1.15 }) => (
  <>
    <Layer cam={cam} d={(d + 1) / 2}>
      <defs>
        <linearGradient id={`nd-fr-${seed}`} gradientUnits="userSpaceOnUse" x1="0" y1={y0} x2="0" y2={y0 + 700}>
          <stop offset="0" stopColor="#B8783A" stopOpacity={0} />
          <stop offset="0.16" stopColor="#B8783A" stopOpacity={1} />
          <stop offset="1" stopColor="#6A3E1C" />
        </linearGradient>
      </defs>
      <rect x={-600} y={y0 - 70} width={2400} height={1500} fill={`url(#nd-fr-${seed})`} />
      <Grass f={f} seed={`${seed}n`} n={Math.round(n * 1.4)} y0={y0 + 20} y1={1980} h={[h[0] * 0.35, h[1] * 0.45]} w={[8, 18]} colors={GOLDS} rim={N.rim} sway={8} tall={tall} x0={-500} x1={1600} />
    </Layer>
    <Layer cam={cam} d={d} filter={blur}>
      <Grass f={f} seed={seed} n={n} y0={y0 + 200} y1={2100} h={h} w={[18, 40]} colors={DARKS} rim={N.rim} rimOpacity={0.5} sway={14} tall={tall} x0={-500} x1={1600} />
    </Layer>
  </>
);

const Mid: React.FC<{ f: number; seed: string; y0: number; y1: number; h?: [number, number]; n?: number; cam: Cam; d?: number; blur?: string }> = ({ f, seed, y0, y1, h = [60, 160], n = 160, cam, d = 0.8, blur }) => (
  <Layer cam={cam} d={d} filter={blur}>
    <Grass f={f} seed={seed} n={n} y0={y0} y1={y1} h={h} w={[6, 16]} colors={GOLDS} rim={N.rim} x0={-500} x1={1600} />
  </Layer>
);

const Plain: React.FC<{ f: number; cam: Cam; horizon: number; sun: { x: number; y: number; r: number }; tone?: { dusk?: number; night?: number }; id: string; shimmer?: boolean; sunUp?: number; trees?: [number, number, number][]; blurFar?: boolean; children?: React.ReactNode }> = ({ f, cam, horizon, sun, tone = {}, id, shimmer = true, sunUp = 1, trees = [], blurFar = false, children }) => {
  const dusk = tone.dusk ?? 0;
  const night = tone.night ?? 0;
  const far = mix(mix(N.hillFar, "#B4583E", dusk), "#23253E", night);
  const midC = mix(mix(N.hillMid, "#7A3428", dusk), "#1A1B2E", night);
  const g0 = mix(mix(N.ground, "#A65A30", dusk), "#22243A", night);
  const g1 = mix(mix(N.grassShade, "#4A2414", dusk), "#101222", night);
  return (
    <>
      <Layer cam={cam} d={0.15}>
        <Sky horizon={horizon} sun={sun} tone={tone} id={id} sunUp={sunUp} />
      </Layer>
      <Layer cam={cam} d={0.3} filter={blurFar ? "url(#nd-blur-m)" : shimmer ? "url(#nd-shimmer)" : undefined}>
        <Hills seed={`${id}-far`} y={horizon - 10} amp={70} color={far} />
        {trees.map(([x, y, s], i) => (
          <Acacia key={i} x={x} y={y} s={s} color={mix(far, N.tree, 0.55)} />
        ))}
        <Hills seed={`${id}-mid`} y={horizon + 30} amp={34} color={midC} step={180} />
      </Layer>
      <Layer cam={cam} d={0.55}>
        <Ground y={horizon + 34} top={g0} bottom={g1} id={id} streaks={mix(N.grassLight, "#2A2440", night)} />
      </Layer>
      {children}
    </>
  );
};

const HookScene: React.FC<{ f: number }> = ({ f }) => {
  const cam = track(f, [[0, { x: 540, y: 1000, s: 1 }], [YOUNG.cut, { x: 556, y: 1030, s: 1.07 }]], LIN);
  const blink = f >= HOOK.blink && f < HOOK.blink + 8 ? Math.sin(((f - HOOK.blink) / 8) * Math.PI) : 0;
  return (
    <Stage f={f}>
      <Plain f={f} cam={cam} horizon={930} sun={{ x: 250, y: 830, r: 210 }} id="hook" trees={[[900, 930, 1.2]]}>
        <Layer cam={cam} d={0.32}>
          {Array.from({ length: 7 }, (_, i) => (
            <Grazer key={i} x={70 + i * 62 + f * 0.3 + (i % 2) * 18} y={923 + (i % 3) * 3} s={0.17 + (i % 3) * 0.015} mode="walk" phase={f * 0.18 + i} elder={i % 3 === 0} shade={1} shadow={false} />
          ))}
        </Layer>
        <Mid f={f} seed="hm" y0={930} y1={1200} cam={cam} d={0.7} />
        <Mid f={f} seed="hm3" y0={1200} y1={1520} h={[90, 220]} n={140} cam={cam} d={0.9} />
        <Layer cam={cam} d={1}>
          <FilterFace x={700} y={1265} s={1.25} glow={0.85 + 0.15 * Math.sin(f * 0.2)} focus={0.45 + 0.25 * Math.sin(f * 0.07)} open={1 - blink} />
        </Layer>
        <Front f={f} seed="hf" y0={1470} h={[260, 620]} n={150} cam={cam} tall={(x) => (x > 380 && x < 1020 ? 0.5 : 1)} />
      </Plain>
    </Stage>
  );
};

const youngX = (f: number) => 300 + 640 * tween(f, SEND.cut, MISTAKE.cut, LIN);

const SendScene: React.FC<{ f: number }> = ({ f }) => {
  const cam = track(f, [[SEND.cut, { x: 520, y: 900, s: 1.04 }], [MISTAKE.cut, { x: 700, y: 890, s: 1.09 }]], EASE.inOut);
  const gx = youngX(f);
  const gs = 1.05;
  const letters = Array.from({ length: 74 }, (_, i) => {
    const burst = i >= 22;
    const t0 = burst ? SEND.burst + (i - 22) * 0.4 : SEND.stream + i * 1.7;
    const t = f - t0;
    if (t < 0) return null;
    const ox = youngX(t0) - 6 * gs;
    const oy = 1230 - 340 * gs;
    const vx = 5 + random(`slx${i}`) * (burst ? 16 : 10);
    const vy = -(3 + random(`sly${i}`) * (burst ? 12 : 7));
    const x = ox + vx * t + Math.sin(t * 0.3 + i) * 8;
    const y = oy + vy * t - 0.05 * t * t;
    const s = 0.95 * (1 - Math.min(0.62, t / 70));
    if (y < -200 || x > 1700) return null;
    return <Letter key={i} x={x} y={y} s={s} r={Math.sin(t * 0.25 + i) * 28} fill={i % 7 === 3 ? N.gold : "#FFFDF6"} />;
  });
  return (
    <Stage f={f}>
      <Plain f={f} cam={cam} horizon={880} sun={{ x: 260, y: 720, r: 230 }} id="send" trees={[[-60, 880, 1]]}>
        <Layer cam={cam} d={0.55}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Grazer key={i} x={60 + i * 92 + (i % 2) * 20} y={1000 + (i % 2) * 14} s={0.4} elder mode="stand" head={0.75 + 0.2 * Math.sin(f * 0.05 + i)} phase={f * 0.1 + i} flip={i % 3 === 1} />
          ))}
        </Layer>
        <Mid f={f} seed="sm" y0={1040} y1={1240} cam={cam} d={0.85} />
        <Layer cam={cam} d={1}>
          <Grazer x={gx} y={1230} s={gs} mode="run" phase={f * 0.55} pack={{ count: 5, invoice: true }} seal={SEAL} />
          {letters}
        </Layer>
        <Front f={f} seed="sf" y0={1270} h={[200, 460]} n={110} cam={cam} />
      </Plain>
    </Stage>
  );
};

const MistakeScene: React.FC<{ f: number }> = ({ f }) => {
  const cam = track(f, [[MISTAKE.cut, { x: 540, y: 980, s: 1 }], [WATCH.cut, { x: 540, y: 990, s: 1.06 }]], LIN);
  const k = tween(f, MISTAKE.focus - 2, MISTAKE.focus + 8, EASE.out);
  return (
    <Stage f={f}>
      <Plain f={f} cam={cam} horizon={760} sun={{ x: 170, y: 520, r: 320 }} id="mist" blurFar>
        <Mid f={f} seed="mm" y0={760} y1={1100} h={[120, 300]} n={120} cam={cam} d={0.6} blur="url(#nd-blur-m)" />
        <Layer cam={cam} d={1}>
          <FilterFace x={540} y={1060} s={2.1} glow={0.6 + 0.6 * k} focus={0.15 + 0.85 * k} />
        </Layer>
        <Front f={f} seed="mf" y0={1420} h={[300, 700]} n={90} blur="url(#nd-blur-m)" cam={cam} tall={(x) => (Math.abs(x - 330) < 170 || Math.abs(x - 750) < 170 ? 0.45 : 1)} />
      </Plain>
    </Stage>
  );
};

const runnerTrail = (f: number, x: number, y: number, s: number, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const t = (f * 0.9 + i * 11) % 60;
    return <Letter key={i} x={x - 60 * s - t * 4 * s} y={y - 300 * s + t * t * 0.08 * s - 20} s={s * 0.9} r={t * 6 + i * 30} opacity={1 - t / 60} />;
  });

const WatchScene: React.FC<{ f: number }> = ({ f }) => {
  const cam = track(f, [[WATCH.cut, { x: 520, y: 900, s: 1.04 }], [THERE.cut, { x: 600, y: 905, s: 1.1 }]], LIN);
  const t = f - WATCH.cut;
  const turn = tween(f, WATCH.turn - 4, WATCH.turn + 8, EASE.out);
  const pose = stalkCycle({ ...CAT.stalk, hdy: CAT.stalk.hdy - 16 * turn, tilt: CAT.stalk.tilt - 8 * turn }, t * 0.16);
  const rx = 760 + t * 1.3;
  return (
    <Stage f={f}>
      <Plain f={f} cam={cam} horizon={860} sun={{ x: 240, y: 700, r: 210 }} id="watch" trees={[[620, 862, 0.8]]}>
        <Layer cam={cam} d={0.45}>
          <Grazer x={rx} y={925} s={0.32} mode="run" phase={f * 0.55} pack={{ count: 5, invoice: true }} seal={SEAL} />
          {runnerTrail(f, rx, 925, 0.32, 7)}
        </Layer>
        <Mid f={f} seed="wm" y0={960} y1={1160} cam={cam} d={0.75} />
        <Layer cam={cam} d={1}>
          <Filter x={420 + t * 0.9} y={1240} s={1.3} pose={pose} f={f} glow={0.8 + 0.4 * turn} focus={0.4 + 0.5 * turn} />
          <Grass f={f} seed="wg" n={120} y0={1170} y1={1300} h={[90, 210]} w={[8, 18]} colors={GOLDS} rim={N.rim} x0={-200} x1={1400} />
        </Layer>
        <Front f={f} seed="wf" y0={1310} h={[180, 420]} n={100} cam={cam} />
      </Plain>
    </Stage>
  );
};

const ThereScene: React.FC<{ f: number }> = ({ f }) => {
  const cam = track(f, [[THERE.cut, { x: 540, y: 920, s: 1.04 }], [FALL.cut, { x: 620, y: 900, s: 1.14 }]], EASE.inOut);
  const lock = tween(f, THERE.lock - 2, THERE.lock + 6, EASE.out);
  const go = tween(f, THERE.leap, THERE.leap + 22, EASE.in);
  const wiggle = f < THERE.leap ? Math.sin(f * 0.9) * 8 * lock : 0;
  const pose = mixCat({ ...CAT.crouch, hx: CAT.crouch.hx + wiggle }, CAT.leap, go);
  const rx = 790 + (f - THERE.cut) * 1.2;
  return (
    <Stage f={f}>
      <Plain f={f} cam={cam} horizon={880} sun={{ x: 250, y: 720, r: 230 }} id="there" trees={[[980, 882, 0.9]]}>
        <Layer cam={cam} d={0.6}>
          <Grazer x={rx} y={1020} s={0.55} mode="run" phase={f * 0.55} pack={{ count: 5, invoice: true }} seal={SEAL} />
          {runnerTrail(f, rx, 1020, 0.55, 5)}
        </Layer>
        <Mid f={f} seed="tm" y0={1040} y1={1220} cam={cam} d={0.8} />
        <Layer cam={cam} d={1}>
          <Filter x={300 + go * 420} y={1300 - go * 120} s={1.55} pose={pose} f={f * (1 + lock * 2)} glow={0.8 + 0.6 * lock} focus={0.3 + 0.7 * lock} shadow={go < 0.5} />
        </Layer>
        <Front f={f} seed="tf" y0={1290} h={[160, 380]} n={110} cam={cam} />
      </Plain>
    </Stage>
  );
};

const FALL_LETTERS = Array.from({ length: 48 }, (_, i) => {
  const a = -Math.PI * (0.05 + 0.9 * random(`fa${i}`)) + (random(`fb${i}`) > 0.8 ? Math.PI * 0.15 : 0);
  return { a, v: 2.2 + random(`fv${i}`) * 4.2, spin: (random(`fs${i}`) - 0.5) * 3, s: 0.9 + random(`fz${i}`) * 0.9, gold: i === 7 };
});

const FallScene: React.FC<{ f: number }> = ({ f }) => {
  const cam = track(f, [[FALL.cut, { x: 600, y: 930, s: 1.22 }], [INVOICE.cut, { x: 615, y: 945, s: 1.3 }]], LIN);
  const t = f - FALL.cut;
  const hit = f >= FALL.hit;
  const tum = tween(f, FALL.hit - 2, FALL.drop + 10, EASE.out);
  const glide = tween(f, FALL.cut, INVOICE.cut, EASE.out);
  const cx = 380 + 110 * glide;
  const lift = 80 - 90 * glide;
  const pose = mixCat(CAT.leap, CAT.pounce, tween(f, FALL.cut - 6, FALL.hit + 4, EASE.out));
  const ox = 700;
  const oy = 1300 - 340;
  const letters = hit
    ? FALL_LETTERS.map((l, i) => {
        const k = f - FALL.hit;
        const travel = l.v * 70 * (1 - Math.exp(-k / 30));
        const g = Math.max(0, f - FALL.drop);
        let x = ox + Math.cos(l.a) * travel + Math.sin(k * 0.06 + i) * 10;
        let y = oy + Math.sin(l.a) * travel + 0.1 * g * g;
        if (l.gold) {
          x = ox + 120 * tween(f, FALL.hit, INVOICE.cut, EASE.out);
          y = oy - 80 + 360 * tween(f, FALL.hit + 10, INVOICE.cut, EASE.in);
        }
        return <Letter key={i} x={x} y={y} s={l.gold ? 2 : l.s} r={l.spin * k + i * 20} fill={l.gold ? N.gold : i % 3 ? "#FFFDF6" : "#F3E6CC"} />;
      })
    : null;
  return (
    <Stage f={f} shake={shakeAt(f, [{ at: FALL.hit, amp: 16 }])}>
      <Plain f={f} cam={cam} horizon={960} sun={{ x: 320, y: 800, r: 270 }} id="fall" trees={[[900, 962, 1]]}>
        <Mid f={f} seed="fm" y0={1000} y1={1220} cam={cam} d={0.8} />
        <Layer cam={cam} d={1}>
          <Grazer x={700 + 60 * tum} y={1300 + 30 * tum} s={1.0} mode="run" phase={t * 0.09 + 2} rot={-78 * tum} pack={{ count: hit ? 0 : 5, invoice: true }} seal={SEAL} blink={tum > 0.3 ? 1 : 0} />
          {letters}
          <Filter x={cx} y={1132 - lift} s={0.95} pose={pose} f={t * 0.3} glow={1.3} focus={1} shadow={false} />
        </Layer>
        <Front f={f} seed="ff" y0={1350} h={[200, 460]} n={110} cam={cam} />
      </Plain>
    </Stage>
  );
};

const InvoiceScene: React.FC<{ f: number }> = ({ f }) => {
  const cam = track(f, [[INVOICE.cut, { x: 540, y: 960, s: 1 }], [ELDER.cut, { x: 540, y: 970, s: 1.05 }]], LIN);
  const land = settle(f, INVOICE.cut - 9);
  const rock = Math.sin((f - INVOICE.cut) * 0.25) * 6 * (1 - tween(f, INVOICE.cut, INVOICE.cut + 24));
  return (
    <Stage f={f} shake={shakeAt(f, [{ at: INVOICE.stamp, amp: 9 }])}>
      <Layer cam={cam} d={0.2}>
        <Sky horizon={560} sun={{ x: 160, y: 300, r: 300 }} id="inv" />
      </Layer>
      <Layer cam={cam} d={0.4} filter="url(#nd-blur-l)">
        <rect x={-600} y={520} width={2400} height={1800} fill={N.grassDeep} />
        <Grass f={f} seed="ib" n={110} y0={560} y1={1500} h={[300, 700]} w={[20, 40]} colors={GOLDS} x0={-300} x1={1400} />
      </Layer>
      <Layer cam={cam} d={0.7} filter="url(#nd-blur-s)">
        <Grass f={f} seed="im" n={70} y0={1100} y1={1700} h={[400, 800]} w={[16, 30]} colors={[N.grassDeep, N.grass, N.grassShade]} rim={N.rim} x0={-300} x1={1400} />
      </Layer>
      <Layer cam={cam} d={1}>
        <InvoiceSheet f={f} x={540} y={-240 + 1040 * land} r={-5 + rock} claw={tween(f, INVOICE.claw, INVOICE.claw + 9, EASE.out)} stamp={f >= INVOICE.stamp ? settle(f, INVOICE.stamp) : 0} />
      </Layer>
      <Front f={f} seed="if" y0={1320} h={[260, 560]} n={90} cam={cam} blur="url(#nd-blur-m)" />
    </Stage>
  );
};

const ElderScene: React.FC<{ f: number }> = ({ f }) => {
  const cam = track(f, [[ELDER.cut, { x: 520, y: 900, s: 1.04 }], [HERD.cut, { x: 560, y: 900, s: 1.07 }]], LIN);
  const t = f - ELDER.cut;
  return (
    <Stage f={f}>
      <Plain f={f} cam={cam} horizon={960} sun={{ x: 220, y: 700, r: 280 }} id="elder" blurFar trees={[[940, 962, 1.3]]}>
        <Layer cam={cam} d={0.7} filter="url(#nd-blur-s)">
          <Grazer x={900 + t * 0.7} y={1120} s={1.05} elder mode="walk" phase={t * 0.1 + 1.5} />
          <Grazer x={-60 + t * 0.7} y={1110} s={1.0} elder mode="walk" phase={t * 0.1 + 3} />
        </Layer>
        <Mid f={f} seed="em" y0={1080} y1={1240} cam={cam} d={0.85} />
        <Layer cam={cam} d={1}>
          <Grazer x={430 + t * 1.0} y={1250} s={1.65} elder mode="walk" phase={t * 0.1} blink={(t % 70) > 64 ? 1 : 0} />
        </Layer>
        <Front f={f} seed="ef" y0={1290} h={[180, 400]} n={100} cam={cam} />
      </Plain>
    </Stage>
  );
};

const herdTravel = (f: number) => {
  const t = f - HERD.cut;
  const slow = HERD.slow - HERD.cut;
  const fast = HERD.days[0] - HERD.cut;
  return 0.9 * Math.min(t, slow) + 0.35 * Math.max(0, Math.min(t, fast) - slow) + 3.2 * Math.max(0, t - fast);
};

const dayDark = (f: number) => {
  const marks = [...HERD.days, HERD.end];
  for (let i = 0; i < marks.length - 1; i++) {
    const a = marks[i]!;
    const b = marks[i + 1]!;
    if (f >= a && f < b) return Math.sin(((f - a) / (b - a)) * Math.PI) * 0.85;
  }
  return 0;
};

const HERD_GROUPS = [
  { name: "trywillowrig.com", y: 2010, s: 1.85, xs: [520, 1060], tag: { x: 590, y: 956 }, d: 1 },
  { name: "getwillowrig.io", y: 1500, s: 1.1, xs: [-40, 200, 440], tag: { x: 400, y: 774 }, d: 0.85 },
  { name: "willowrig.email", y: 1230, s: 0.7, xs: [580, 740, 900], tag: { x: 640, y: 592 }, d: 0.7 },
];

const herdCam = (f: number) => track(f, [[HERD.cut, { x: 540, y: 960, s: 1 }], [HERD.end, { x: 548, y: 962, s: 1.04 }]], LIN);

const herdX = (g: (typeof HERD_GROUPS)[number], k: number, travel: number) => g.xs[k]! + travel * 0.16 * g.s;

const HerdScene: React.FC<{ f: number }> = ({ f }) => {
  const cam = herdCam(f);
  const dark = dayDark(f);
  const travel = herdTravel(f);
  const speed = herdTravel(f + 1) - travel;
  const phaseRate = speed > 2 ? 0.45 : speed > 0.6 ? 0.1 : 0.05;
  const phase = (f - HERD.cut) * phaseRate;
  const sun = { x: 230 + 520 * (dark > 0 ? tween(f, HERD.days[0], HERD.end, LIN) : 0), y: 560 + 380 * dark, r: 230 };
  const land = { ...cam, x: cam.x + travel * 0.9 };
  return (
    <Stage f={f}>
      <Plain f={f} cam={land} horizon={760} sun={sun} tone={{ night: dark }} id="herd" trees={[[700, 762, 1], [1500, 762, 1.2], [2300, 762, 0.9]]} sunUp={1 - dark * 0.8}>
        <Mid f={f} seed="hm2" y0={800} y1={1100} h={[50, 130]} n={180} cam={land} d={0.7} />
        {HERD_GROUPS.slice()
          .reverse()
          .map((g, gi) => (
            <Layer key={g.name} cam={cam} d={g.d}>
              {g.xs.map((_, k) => (
                <Grazer key={k} x={herdX(g, k, travel)} y={g.y + (k % 2) * 12 * g.s} s={g.s * (k === 1 ? 1.05 : 1)} elder mode="walk" phase={phase + k * 1.3 + gi} />
              ))}
              {gi === 1 ? <Grass f={f} seed="hmg" n={140} y0={1420} y1={1520} h={[60, 150]} w={[8, 18]} colors={GOLDS} rim={N.rim} x0={-200} x1={1300} /> : null}
            </Layer>
          ))}
        <Layer cam={cam} d={1.08}>
          <Filter x={-80} y={1935} s={1.4} pose={{ ...CAT.rest, eye: 0.6 }} f={f * 0.3} glow={0.9} focus={0.4} calm />
        </Layer>
        <Front f={f} seed="hf2" y0={1900} h={[70, 160]} n={60} cam={cam} d={1.15} />
        {dark > 0 ? <rect x={0} y={0} width={1080} height={1920} fill="#0A1030" opacity={dark * 0.42} /> : null}
      </Plain>
    </Stage>
  );
};

const herdTags = (f: number) => {
  const cam = herdCam(f);
  const travel = herdTravel(f);
  return HERD_GROUPS.map((g, i) => {
    const k = i === 0 ? 0 : 1;
    const wx = herdX(g, k, travel) + 175 * g.s;
    const wy = g.y - 360 * g.s;
    const p = toScreen(cam, wx, wy, g.d);
    return { g, p, at: HERD.tags[i]! };
  });
};

const MainScene: React.FC<{ f: number }> = ({ f }) => {
  const cam = track(f, [[MAIN.cut, { x: 540, y: 960, s: 1 }], [WATER.cut, { x: 530, y: 970, s: 1.04 }]], LIN);
  const g = tween(f, MAIN.guard - 10, MAIN.guard + 36, EASE.inOut);
  const walking = g > 0 && g < 1;
  return (
    <Stage f={f}>
      <Plain f={f} cam={cam} horizon={760} sun={{ x: 220, y: 580, r: 230 }} id="main" trees={[[110, 760, 0.6]]}>
        <Layer cam={cam} d={0.6}>
          {[0, 1, 2, 3].map((k) => (
            <Grazer key={k} x={160 + k * 120} y={860 + (k % 2) * 8} s={0.4} elder mode="stand" head={0.2} phase={f * 0.08 + k} flip />
          ))}
        </Layer>
        <Layer cam={cam} d={0.85}>
          <Acacia x={900} y={1500} s={3.3} color="#2E1A12" />
        </Layer>
        <Mid f={f} seed="nm" y0={900} y1={1500} h={[60, 170]} n={220} cam={cam} d={0.9} />
        <Layer cam={cam} d={1}>
          <Grazer x={-260 + 370 * g} y={1510} s={1.0} elder mode={walking ? "walk" : "stand"} phase={f * 0.12} />
          <Grazer x={1360 - 380 * g} y={1500} s={0.98} elder flip mode={walking ? "walk" : "stand"} phase={f * 0.12 + 2} />
          <ellipse cx={620} cy={1850} rx={720} ry={150} fill="#2E1408" opacity={0.42} />
          <Grazer x={480} y={1850} s={2.3} mode="rest" seal={SEAL} pack={{ count: 2, invoice: true }} phase={f * 0.06} blink={(f % 90) > 84 ? 1 : 0} head={0.05 + 0.04 * Math.sin(f * 0.04)} />
        </Layer>
        <Front f={f} seed="nf" y0={1880} h={[90, 220]} n={70} cam={cam} />
      </Plain>
    </Stage>
  );
};

const WaterScene: React.FC<{ f: number; brand?: boolean }> = ({ f, brand = false }) => {
  const cam = brand
    ? track(f, [[BRAND.cut, { x: 540, y: 1000, s: 1.02 }], [OFFER.cut, { x: 540, y: 1000, s: 1.05 }]], LIN)
    : track(f, [[WATER.cut, { x: 520, y: 980, s: 1 }], [BRAND.cut, { x: 560, y: 990, s: 1.07 }]], LIN);
  const bt = f - WATER.bird;
  const flyK = tween(f, WATER.bird - 6, WATER.reply, EASE.inOut);
  const perchK = tween(f, WATER.reply + 4, WATER.reply + 26, EASE.inOut);
  const birdX = f < WATER.reply + 4 ? 1220 - 680 * flyK : 540 + 390 * perchK;
  const birdY = f < WATER.reply + 4 ? 340 + 520 * flyK - 120 * Math.sin(flyK * Math.PI) : 860 + 260 * perchK - 90 * Math.sin(perchK * Math.PI);
  const showBird = !brand && f >= WATER.bird - 6;
  return (
    <Stage f={f}>
      <Plain f={f} cam={cam} horizon={860} sun={{ x: 260, y: 720, r: 240 }} tone={{ dusk: brand ? 0.5 : 0.3 }} id="water" trees={[[860, 862, 1.1], [80, 864, 0.7]]}>
        <Layer cam={cam} d={0.62}>
          {[0, 1, 2, 3, 4].map((k) => (
            <Grazer key={k} x={340 + k * 96} y={950 + (k % 2) * 6} s={0.36} elder mode="stand" head={0.95} phase={f * 0.07 + k} shade={0.25} />
          ))}
          <Grazer x={900} y={960} s={0.4} mode="rest" seal={SEAL} shade={0.25} />
        </Layer>
        <Layer cam={cam} d={0.85}>
          <Water f={f} x={-160} y={985} w={1400} h={380} sunX={300} id="water" tone={{ dusk: 0.3 }} />
        </Layer>
        <Layer cam={cam} d={1}>
          {[0, 1, 2].map((k) => (
            <Grazer key={k} x={120 + k * 330} y={1500 + (k % 2) * 16} s={0.95} elder mode="stand" head={1} phase={f * 0.06 + k * 2} flip={k === 2} />
          ))}
          {[30, 70, 990, 1040, 1010].map((x, i) => (
            <Reed key={i} x={x} y={1420 + i * 6} h={260 + (i % 2) * 90} f={f} seed={i} />
          ))}
          {showBird ? <Kestrel x={birdX} y={birdY} s={1.5} flap={bt * 0.7} flip={f >= WATER.reply + 4} perch={f >= WATER.reply + 26 ? 1 : 0} card={f < WATER.reply} /> : null}
        </Layer>
        <Front f={f} seed="wtf" y0={1560} h={[120, 300]} n={80} cam={cam} d={1.15} />
      </Plain>
    </Stage>
  );
};

const OfferScene: React.FC<{ f: number }> = ({ f }) => {
  const cam = track(f, [[OFFER.cut, { x: 540, y: 980, s: 1 }], [DURATION, { x: 548, y: 985, s: 1.035 }]], EASE.out);
  return (
    <Stage f={f}>
      <Plain f={f} cam={cam} horizon={1150} sun={{ x: 800, y: 1200, r: 220 }} tone={{ dusk: 1, night: 0.4 }} id="offer" trees={[[160, 1152, 1.3]]}>
        <Layer cam={cam} d={0.62}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
            <Grazer key={k} x={300 + k * 82 + (k > 3 ? 40 : 0)} y={1200 + (k % 2) * 6} s={0.4} elder={k !== 4} seal={k === 4 ? SEAL : undefined} mode={k === 4 ? "rest" : "stand"} head={k % 3 === 0 ? 0.95 : 0.1} phase={f * 0.06 + k} shade={0.9} shadow={false} />
          ))}
        </Layer>
        <Layer cam={cam} d={0.85}>
          <Water f={f} x={-200} y={1240} w={1480} h={280} sunX={800} id="offer" tone={{ dusk: 1 }} />
        </Layer>
        <Layer cam={cam} d={1}>
          <Filter x={380} y={1720} s={1.3} pose={{ ...CAT.rest, hy: CAT.rest.hy + Math.sin(f * 0.08) * 3 }} f={f * 0.2} glow={0} />
          {[40, 90, 1000, 1050].map((x, i) => (
            <Reed key={i} x={x} y={1560 + i * 8} h={300 + (i % 2) * 100} f={f} seed={i} color="#2A1A10" />
          ))}
        </Layer>
        <Front f={f} seed="of" y0={1660} h={[120, 280]} n={80} cam={cam} d={1.15} />
      </Plain>
    </Stage>
  );
};

const scene = (f: number) => {
  if (f < YOUNG.cut) return <HookScene f={f} />;
  if (f < SEND.cut) return <YoungScene f={f} />;
  if (f < MISTAKE.cut) return <SendScene f={f} />;
  if (f < WATCH.cut) return <MistakeScene f={f} />;
  if (f < THERE.cut) return <WatchScene f={f} />;
  if (f < FALL.cut) return <ThereScene f={f} />;
  if (f < INVOICE.cut) return <FallScene f={f} />;
  if (f < ELDER.cut) return <InvoiceScene f={f} />;
  if (f < HERD.cut) return <ElderScene f={f} />;
  if (f < MAIN.cut) return <HerdScene f={f} />;
  if (f < WATER.cut) return <MainScene f={f} />;
  if (f < BRAND.cut) return <WaterScene f={f} />;
  if (f < OFFER.cut) return <WaterScene f={f} brand />;
  return <OfferScene f={f} />;
};

const YoungScene: React.FC<{ f: number }> = ({ f }) => {
  const cam = track(f, [[YOUNG.cut, { x: 540, y: 900, s: 1.04 }], [SEND.cut, { x: 548, y: 895, s: 1.085 }]], LIN);
  const hop = f >= YOUNG.eager && f < YOUNG.seen + 20;
  const phase = hop ? (f - YOUNG.eager) * 0.32 : f * 0.05;
  return (
    <Stage f={f}>
      <Plain f={f} cam={cam} horizon={1000} sun={{ x: 240, y: 660, r: 330 }} id="young" blurFar trees={[[920, 1000, 1.4]]}>
        <Mid f={f} seed="ym" y0={1010} y1={1200} h={[80, 200]} cam={cam} d={0.7} blur="url(#nd-blur-s)" />
        <Layer cam={cam} d={1}>
          <Grazer x={470} y={1235} s={1.75} mode={hop ? "prance" : "stand"} phase={phase} pack={{ count: 5, invoice: true }} seal={SEAL} head={hop ? -0.08 : 0.02 * Math.sin(f * 0.1)} blink={f > YOUNG.cut + 40 && f < YOUNG.cut + 46 ? 1 : 0} />
        </Layer>
        <Front f={f} seed="yf" y0={1260} h={[160, 380]} n={110} cam={cam} />
      </Plain>
    </Stage>
  );
};

const sunScreen = (f: number) => {
  if (f < YOUNG.cut) return { x: 250, y: 840 };
  if (f < SEND.cut) return { x: 250, y: 660 };
  if (f < WATCH.cut) return { x: 220, y: 640 };
  if (f < FALL.cut) return { x: 250, y: 700 };
  if (f < INVOICE.cut) return { x: 320, y: 790 };
  if (f < ELDER.cut) return { x: 180, y: 320 };
  if (f < MAIN.cut) return { x: 240, y: 700 };
  if (f < WATER.cut) return { x: 220, y: 690 };
  if (f < OFFER.cut) return { x: 260, y: 720 };
  return { x: 800, y: 1160 };
};

export const TheHerd: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: N.night }} />;

  const sun = sunScreen(f);
  const flash = f >= FALL.hit && f < FALL.hit + 7 ? 0.5 * (1 - (f - FALL.hit) / 7) : 0;
  const showCaptions = f >= YOUNG.cut && f < OFFER.cut;

  return (
    <AbsoluteFill style={{ background: N.night, overflow: "hidden" }}>
      {scene(f)}
      <Haze x={sun.x} y={sun.y} strength={f >= OFFER.cut ? 0.22 : f < YOUNG.cut ? 0.22 : 0.3} />
      {flash > 0 ? <AbsoluteFill style={{ background: "#FFE2B0", opacity: flash }} /> : null}
      {f < YOUNG.cut ? (
        <AbsoluteFill style={{ filter: "drop-shadow(5px 8px 16px rgba(50,12,0,0.6))" }}>
          <Statement f={f} lines={["The open", "*inbox*"]} at={HOOK.title - 16} x={70} y={280} size={150} color={N.white} accentColor={N.white} />
        </AbsoluteFill>
      ) : null}
      <LowerThird f={f} at={YOUNG.label} outAt={SEND.cut} title="willowrig.co" sub="the young domain" />
      <LowerThird f={f} at={WATCH.label} outAt={THERE.cut} title="Spam filter" sub="always watching" />
      <SlowTag f={f} at={FALL.cut} outAt={INVOICE.cut} />
      <LowerThird f={f} at={ELDER.label} outAt={HERD.cut} title="The elders" sub="they know better" />
      {f >= HERD.cut && f < HERD.end
        ? (["line", "box"] as const).flatMap((part) => herdTags(f).map(({ g, p, at }) => <DocTag key={`${part}${g.name}`} f={f} at={at} outAt={HERD.end} text={g.name} x={g.tag.x} y={g.tag.y} tx={p.x} ty={p.y} size={100} part={part} />))
        : null}
      <DayTitle f={f} days={[{ at: HERD.days[0], text: "Day one" }, { at: HERD.days[1], text: "Day two" }, { at: HERD.days[2], text: "Day three" }]} outAt={HERD.end} />
      <LowerThird f={f} at={MAIN.label} outAt={WATER.cut} title="willowrig.co" sub="the main domain, resting" titleSize={112} />
      <LowerThird f={f} at={WATER.label} outAt={WATER.reply - 2} title="The water hole" sub="also called the inbox" />
      {f >= WATER.reply - 4 && f < BRAND.cut ? <ReplyCard f={f} at={WATER.reply - 4} x={70} y={390} name="Priya Nair" org="Head of Sales, Kestrel" subject="Re: quick question about onboarding" body="Spotted this. Let's talk?" tickAt={WATER.tick} /> : null}
      {f >= BRAND.cut && f < OFFER.cut ? <FieldCard f={f} at={BRAND.cut - 5} y={300} rows={[{ name: "trywillowrig.com", at: BRAND.rows[0] }, { name: "getwillowrig.io", at: BRAND.rows[1] }, { name: "willowrig.email", at: BRAND.rows[2] }]} warmAt={BRAND.warm} mainAt={BRAND.main} /> : null}
      <EndTitle f={f} y={270} at={OFFER.cut} startAt={OFFER.start} urlAt={OFFER.url} payAt={OFFER.pay} />
      <Letterbox />
      <Vignette strength={0.34} />
      {f >= BRAND.cut ? <Wordmark f={f} at={BRAND.cut} x={70} y={130} width={240} variant="white" /> : null}
      {showCaptions ? <DocCaptions f={f} lines={CAPTIONS} /> : null}
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};
