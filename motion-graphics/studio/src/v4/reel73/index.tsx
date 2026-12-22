import { useEffect, useState, type ReactNode } from "react";
import { AbsoluteFill, continueRender, delayRender, random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { fontsReady } from "../../lib/fonts";
import {
  Barbell,
  BOX,
  type Cam,
  Chart,
  Contact,
  EnvelopePlate,
  FixScreen,
  FloorStamp,
  G,
  GymCaptions,
  GymStage,
  LifterBox,
  LOOK,
  type Look,
  MainPlate,
  mixLook,
  Mural,
  OfferScreen,
  OnPlane,
  type Panel,
  type PlateState,
  Puffs,
  RackFrame,
  RackRow,
  REPLY,
  ReplyBoard,
  SCREEN_PX,
  SwingSign,
  type V3,
  WALL_Z,
  WallScreen,
} from "../kits/gym-pro";
import { EASE, Grain, settle, tween, Vignette } from "../kits/premium";
import { CAPTIONS, CRASH, DAY_ONE, DURATION, FIX, HOOK, LIFT, LIST, MAIN, NO, OFFER, RACK, TICKS, w, WARM, WEEKS } from "./timing";

const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];

const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

const dolly = (f: number, from: number, to: number, a: Cam, b: Cam, ease = EASE.inOut): Cam => {
  const k = ease(Math.max(0, Math.min(1, (f - from) / (to - from))));
  return { pos: lerp3(a.pos, b.pos, k), tgt: lerp3(a.tgt, b.tgt, k), fov: a.fov + (b.fov - a.fov) * k, shift: (a.shift ?? 0) + ((b.shift ?? 0) - (a.shift ?? 0)) * k, roll: (a.roll ?? 0) + ((b.roll ?? 0) - (a.roll ?? 0)) * k };
};

const LINEAR = (x: number) => x;

const level = (o: { x?: number; aim?: number; eye: number; z: number; dist: number; ppu: number; anchor: [number, number] }): Cam => ({
  pos: [o.x ?? 0, o.eye, o.z + o.dist],
  tgt: [o.aim ?? 0, o.eye, o.z],
  fov: (2 * Math.atan(960 / (o.ppu * o.dist)) * 180) / Math.PI,
  shift: 960 - o.anchor[1] - (o.anchor[0] - o.eye) * o.ppu,
});

const HITS: { at: number; amp: number; tail: number }[] = [
  ...HOOK.slams.map((s) => ({ at: s + 4, amp: 0.022, tail: 3 })),
  ...LIST.slams.map((s) => ({ at: s + 4, amp: 0.026, tail: 3 })),
  { at: CRASH.hit, amp: 0.17, tail: 5.5 },
  { at: LIFT.lock, amp: 0.03, tail: 3 },
];

const shaken = (f: number, c: Cam): Cam => {
  let x = 0;
  let y = 0;
  HITS.forEach(({ at, amp, tail }) => {
    const k = f - at;
    if (k < 0 || k > tail * 6) return;
    const a = amp * Math.exp(-k / tail);
    x += a * Math.sin(k * 2.3 + 0.6) * 0.6;
    y += a * Math.cos(k * 2.9);
  });
  return { ...c, pos: [c.pos[0] + x, c.pos[1] + y, c.pos[2]], tgt: [c.tgt[0] + x * 0.7, c.tgt[1] + y * 0.7, c.tgt[2]], roll: (c.roll ?? 0) + x * 0.12 };
};

const punch = (f: number, at: number) => (f < at ? 0 : Math.exp(-(f - at) / 4) * Math.cos((f - at) * 0.9));

const Lifter: React.FC<{ yaw: number; at?: V3; h: number; bend: number; plates: PlateState[]; panel: Panel; jitter?: number; roll?: number; twist?: number; label?: { text: string; from: number; color: string }; scale?: number; f: number }> = ({ yaw, at = [0, 0, 0], scale = 1, h, bend, plates, panel, jitter = 0, roll = 0, twist = 0, label, f }) => {
  const jy = jitter * Math.sin(f * 2.7) * 0.014;
  const jr = jitter * Math.sin(f * 1.9 + 1) * 0.009;
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={scale}>
      <Contact at={[0, 0.056, 0]} size={[1.8, 1.25]} opacity={0.95} />
      <group rotation={[0, twist, 0]}>
        <LifterBox panel={panel} h={h + jy} />
      </group>
      <group position={[0, BOX.top + h + jy + 0.03, 0]} rotation={[0, twist * 0.5, roll + jr]}>
        <Barbell bend={bend + jy * 1.4} plates={plates} label={label} />
      </group>
    </group>
  );
};

const packed = (n: number, hub = G.red): PlateState[] => Array.from({ length: n }, () => ({ p: 1, hub }));
const slammed = (f: number, base: number, at: number[], hub = G.red): PlateState[] => [...packed(base, hub), ...at.map((s) => ({ p: tween(f, s - 3, s + 4, EASE.in), hub }))];

const Hook: React.FC<{ f: number }> = ({ f }) => {
  const again = f >= DAY_ONE;
  const load = HOOK.slams.reduce((m, s) => m + tween(f, s + 3, s + 7), 0);
  const drop = HOOK.slams.reduce((m, s) => m + punch(f, s + 4), 0);
  const at = again ? DAY_ONE + 4 : HOOK.push;
  const push = tween(f, at, at + 12, EASE.out) * (1 - tween(f, at + 15, at + 22, EASE.in));
  return (
    <>
      <Mural lines={["Pehla din"]} at={[0.03, 2.9, 0]} width={4.35} size={430} />
      <Lifter f={f} yaw={0.86} at={[0.3, 0, 0]} scale={1.04} h={0.5 - load * 0.045 - drop * 0.03 + push * 0.1} bend={0.3 + load * 0.035 + drop * 0.05} plates={slammed(f, 9, HOOK.slams)} jitter={0.6 + load * 0.2 + push * 1.6} panel={{ text: "New inbox", tone: "idle" }} />
      {HOOK.slams.map((s) => (
        <Puffs key={s} f={f} at={s + 4} origin={[-0.7, 0.9, 1]} color="#C9B79C" count={8} spread={0.5} />
      ))}
    </>
  );
};

const Shy: React.FC<{ f: number }> = ({ f }) => {
  const k = f - NO - 2;
  const no = k > 0 && k < 34 ? Math.sin(k * 0.56) * Math.exp(-k / 26) * 0.2 : 0;
  return <Lifter f={f} yaw={0.16} h={0.36} bend={0.35} plates={packed(12)} jitter={1} twist={no} panel={{ text: "New inbox", tone: "idle" }} />;
};

const Listed: React.FC<{ f: number }> = ({ f }) => {
  const load = LIST.slams.reduce((m, s) => m + tween(f, s + 3, s + 7), 0);
  const drop = LIST.slams.reduce((m, s) => m + punch(f, s + 4), 0);
  const give = tween(f, LIST.give, CRASH.cut, EASE.in);
  const n = 10;
  return <Lifter f={f} yaw={1.02} h={0.42 - load * 0.03 - drop * 0.03 - give * 0.12} bend={0.14 + load * 0.03 + drop * 0.05 + give * 0.09} roll={give * 0.05} plates={slammed(f, n, LIST.slams)} jitter={1 + load * 0.5 + give * 2} label={{ text: "Poori list", from: n, color: "#C4120C" }} panel={{ text: "New inbox", tone: "idle" }} />;
};

type Spill = { to: V3; yaw: number; tip: number; from: V3 };
const SPILL: Spill[] = [
  { to: [-1.32, 0, 0.75], yaw: 0.5, tip: 0, from: [-1, 0, 0] },
  { to: [1.38, 0, 0.62], yaw: -0.42, tip: 0, from: [1, 0, 0] },
  { to: [-0.98, 1, 0.42], yaw: -0.3, tip: 0.08, from: [-0.9, 0, 0] },
  { to: [1.02, 1, 0.3], yaw: 0.35, tip: -0.1, from: [0.9, 0, 0] },
  { to: [-1.66, 1, 1.42], yaw: 1.1, tip: 0.06, from: [-1.2, 0, 0] },
  { to: [1.72, 1, 1.3], yaw: -1.2, tip: -0.05, from: [1.2, 0, 0] },
  { to: [-1.2, 0, 3.0], yaw: 0.28, tip: 0, from: [-1.3, 0, 0] },
  { to: [1.2, 0, 3.08], yaw: -0.34, tip: 0, from: [1.3, 0, 0] },
  { to: [0.02, 0, 3.42], yaw: 0.12, tip: 0, from: [0.8, 0, 0] },
  { to: [-0.62, 1, 3.85], yaw: -0.5, tip: 0.07, from: [-0.8, 0, 0] },
  { to: [0.72, 1, 3.95], yaw: 0.55, tip: -0.06, from: [1.1, 0, 0] },
  { to: [-1.75, 2, 0.2], yaw: 0.9, tip: 0.1, from: [-1.4, 0, 0] },
  { to: [1.85, 2, 0.1], yaw: -0.7, tip: -0.1, from: [1.4, 0, 0] },
];

const Crash: React.FC<{ f: number }> = ({ f }) => {
  const fall = tween(f, CRASH.cut, CRASH.hit, EASE.in);
  const k = f - CRASH.hit;
  const after = Math.max(0, k);
  const hop = after < 9 ? Math.sin((after / 9) * Math.PI) * 0.1 : after < 14 ? Math.sin(((after - 9) / 5) * Math.PI) * 0.025 : 0;
  const barYNow = 1.42 + (0.4 - 1.42) * fall + hop;
  const barZ = 0.05 + fall * 0.55 + tween(f, CRASH.hit, CRASH.hit + 20) * 0.08;
  const roll = -0.09 * Math.sin(fall * Math.PI) + (k > 0 ? 0.03 * Math.exp(-after / 5) * Math.sin(after) : 0);
  const down: Panel = k < 0 ? { text: "New inbox", tone: "idle" } : { text: "New inbox", tone: "red", glow: k < 12 && Math.floor(k / 2) % 2 ? 0.35 : 0.92 };
  const stamp = f >= CRASH.hit ? Math.min(1, 0.4 + tween(f, CRASH.hit, CRASH.hit + 5) * 0.6) : 0;
  return (
    <>
      <group position={[0, 0, -0.62]} rotation={[-0.02 - 0.1 * tween(f, CRASH.hit, CRASH.hit + 4) * (1 - tween(f, CRASH.hit + 4, CRASH.hit + 12, EASE.in)), 0, 0]}>
        <Contact at={[0, 0.056, 0]} size={[1.9, 1.3]} opacity={0.95} />
        <LifterBox panel={down} h={Math.max(0.1, 0.55 - fall * 0.5)} />
      </group>
      <group position={[0, barYNow, barZ]} rotation={[0, 0.05 * fall, roll]}>
        <Barbell bend={0.3 * (1 - tween(f, CRASH.hit, CRASH.hit + 3)) + (k > 0 ? 0.05 * Math.exp(-after / 5) * Math.cos(after * 1.4) : 0)} plates={packed(k < 0 ? 11 : 4)} />
      </group>
      <Contact at={[0, 0.054, barZ + 0.05]} size={[3.4, 0.7]} opacity={0.75 * fall} />
      {k >= 0
        ? SPILL.map((s, i) => {
            const dur = 13 + random(`sd${i}`) * 9;
            const u = Math.min(1, after / dur);
            const out = 1 - (1 - u) * (1 - u);
            const y0 = 0.42;
            const y1 = 0.082 + s.to[1] * 0.06;
            const y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * (0.34 + random(`sh${i}`) * 0.5);
            const rock = u >= 1 ? 0.05 * Math.exp(-(after - dur) / 3) * Math.sin((after - dur) * 1.5) : 0;
            const start = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0));
            const end = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + rock, s.tip, s.yaw, "XYZ"));
            const q = start.slerp(end, EASE.inOut(u));
            const x = s.from[0] * 1.05 + (s.to[0] - s.from[0] * 1.05) * out;
            const z = 0.6 + (s.to[2] - 0.6) * out;
            return (
              <group key={i}>
                {u > 0.6 ? <Contact at={[x + 0.03, 0.055 + i * 0.0004, z + 0.02]} size={[1.25, 0.95]} rot={s.yaw} opacity={0.6 * tween(u, 0.6, 1, LINEAR)} /> : null}
                <group position={[x, y, z]} quaternion={q}>
                  <EnvelopePlate hub={G.red} />
                </group>
              </group>
            );
          })
        : null}
      <FloorStamp text="SPAM" at={[0, 0.053, 1.66]} width={2.08} p={stamp} />
      <Puffs f={f} at={CRASH.hit} origin={[0, 0.1, 0.7]} color="#E8A58C" count={34} spread={1.7} />
      {k >= 0 ? <pointLight position={[0, 1.6, 2]} color="#FF3A22" intensity={1.5 + 26 * Math.exp(-after / 5)} distance={7} decay={2} /> : null}
    </>
  );
};

const Warm: React.FC<{ f: number }> = ({ f }) => {
  const ticks = TICKS.map((t) => tween(f, t - 2, t + 5, EASE.inOut));
  const plates = TICKS.map((t) => ({ p: tween(f, t - 5, t + 4, EASE.inOut), hub: G.greenLit }));
  const h = 0.12 + TICKS.reduce((m, t) => m + settle(f, t + 2), 0) * 0.024;
  const drop = TICKS.reduce((m, t) => m + punch(f, t + 4), 0);
  return (
    <>
      <Chart at={[0, 2.93, WALL_Z + 0.08]} scale={1.26} ticks={ticks} />
      <Lifter f={f} yaw={0.62} at={[0.05, 0, 0]} h={h - drop * 0.008} bend={0.012 + drop * 0.012} plates={plates} panel={{ text: "New inbox", tone: "idle" }} />
    </>
  );
};

const Rack: React.FC<{ f: number }> = ({ f }) => (
  <group position={[0, 0, -0.9]}>
    <RackFrame top={3.62} />
    {DOMAINS.map((d, r) => (
      <RackRow key={d} y={2.84 - r * 0.98} domain={d} items={[0, 1, 2].map((i) => tween(f, RACK.rows[r]! - 6 + i * 4, RACK.rows[r]! + 5 + i * 4))} />
    ))}
    <Contact at={[0, 0.056, 0.1]} size={[4.4, 1.6]} />
  </group>
);

const Main: React.FC<{ f: number }> = ({ f }) => {
  const k = f - MAIN.sign;
  const angle = k < 0 ? -1.9 : -1.9 * Math.exp(-k / 6.5) * Math.cos(k * 0.36);
  return (
    <>
      <MainPlate at={[0, 2.86, WALL_Z + 0.24]} sway={Math.sin((f - MAIN.cut) * 0.09) * 0.006} />
      {k > -4 ? <SwingSign at={[0, 2.02, WALL_Z + 0.5]} angle={angle} text="Haath mat lagao" drop={0.16} /> : null}
    </>
  );
};

const Weeks: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Chart at={[0, 2.93, WALL_Z + 0.08]} scale={1.26} ticks={Array.from({ length: 12 }, (_, i) => tween(f, WEEKS + 1 + i, WEEKS + 7 + i))} />
    <Lifter f={f} yaw={0.62} at={[0.05, 0, 0]} h={0.41 + Math.sin((f - WEEKS) * 0.16) * 0.012} bend={0.03} plates={packed(12, G.greenLit)} panel={{ text: "New inbox", tone: "idle" }} />
  </>
);

const Same: React.FC<{ f: number }> = ({ f }) => {
  const at = LIFT.same + 3;
  return <Lifter f={f} yaw={1.02} h={0.42 - punch(f, at + 4) * 0.015} bend={0.05 + punch(f, at + 4) * 0.025} plates={slammed(f, 12, [at], G.greenLit)} label={{ text: "Poori list", from: 12, color: G.greenPaint }} panel={{ text: "New inbox", tone: "idle" }} />;
};

const REPLIES = [
  { name: "Priya Nair", text: "Sure, Thursday works?" },
  { name: "Daniel Okafor", text: "Interested, send details" },
  { name: "Maya Chen", text: "Can we talk next week?" },
];

const LiftScene: React.FC<{ f: number }> = ({ f }) => {
  const up = tween(f, LIFT.go - 5, LIFT.lock, EASE.inOut);
  const h = 0.32 + up * 0.7 + punch(f, LIFT.lock) * 0.03 + Math.sin((f - LIFT.lock) * 0.12) * 0.006 * up;
  return (
    <>
      <Lifter f={f} yaw={0.62} at={[0.05, 0, 0]} h={h} bend={0.05 + up * (1 - up) * 0.7 + punch(f, LIFT.lock) * 0.07} plates={packed(13, G.greenLit)} panel={f >= LIFT.lock ? { text: "Inbox", tone: "green" } : { text: "New inbox", tone: "idle" }} />
      {REPLIES.map((r, i) => (
        <ReplyBoard key={r.name} name={r.name} text={r.text} scale={1.26} at={[0, 4.62 - i * 0.75, WALL_Z + 0.1]} p={tween(f, LIFT.replies[i]!, LIFT.replies[i]! + 7, EASE.out)} tilt={[-0.008, 0.007, -0.004][i]} />
      ))}
    </>
  );
};

const SCREEN = { w: 3.1, h: (3.1 * SCREEN_PX[1]) / SCREEN_PX[0], y: 2.7 };

const Screen: React.FC<{ f: number }> = ({ f }) => {
  const k = f - FIX.toggle;
  const rep = k < 0 ? 0 : (1 - Math.cos(k * 0.105)) / 2;
  const breathe = rep * 0.15;
  return (
    <>
      <WallScreen glow={1} h={SCREEN.h} y={SCREEN.y} />
      <Lifter f={f} yaw={0.5} at={[0, 0, -0.4]} scale={0.78} h={0.17 + breathe} bend={0.05 + Math.cos(k * 0.105) * 0.012} plates={packed(12, G.greenLit)} panel={{ text: "Inbox", tone: "green" }} />
    </>
  );
};

const WIDE = { eye: 1.15, z: 0, anchor: [0.05, 1160] as [number, number] };
const CLOSE: [Cam, Cam] = [
  { pos: [-0.75, 1.72, 3.75], tgt: [-0.6, 0.98, 1.1], fov: 49, shift: 262 },
  { pos: [-0.9, 1.66, 3.6], tgt: [-0.6, 0.98, 1.1], fov: 49, shift: 262 },
];

const CAMS = {
  hook: (f: number) => dolly(f, 0, NO, level({ ...WIDE, eye: 0.95, x: -0.15, dist: 4.8, ppu: 348 }), level({ ...WIDE, eye: 0.95, x: 0.1, dist: 4.6, ppu: 362 }), LINEAR),
  shy: (f: number) =>
    dolly(f, w(10) - 2, w(12) + 4, level({ eye: 0.9, z: 0.31, x: 0.2 + (f - NO) * 0.001, dist: 3.8, ppu: 610, anchor: [0.05, 1140] }), level({ eye: 0.9, z: 0.31, x: 0.2 + (f - NO) * 0.001, dist: 3.1, ppu: 780, anchor: [0.05, 1168] })),
  day: (f: number) => dolly(f, DAY_ONE, LIST.cut, level({ ...WIDE, eye: 0.7, x: 0.5, aim: 0.17, dist: 4.5, ppu: 368 }), level({ ...WIDE, eye: 0.7, x: 0.36, aim: 0.15, dist: 4.3, ppu: 380 }), LINEAR),
  list: (f: number) => dolly(f, LIST.cut, CRASH.cut, CLOSE[0], CLOSE[1], LINEAR),
  crash: (f: number) => dolly(f, CRASH.cut, WARM, { pos: [0, 4.7, 5.6], tgt: [0, 0.1, 1.3], fov: 38 }, { pos: [0, 4.55, 5.4], tgt: [0, 0.1, 1.32], fov: 38 }, LINEAR),
  warm: (f: number) => dolly(f, WARM + 6, w(26) - 4, level({ ...WIDE, x: 0.1 - (f - WARM) * 0.0014, dist: 8, ppu: 330, anchor: [0.05, 1420] }), level({ ...WIDE, x: 0.1 - (f - WARM) * 0.0014, dist: 7.9, ppu: 298 })),
  weeks: (f: number) => dolly(f, WEEKS, LIFT.same, level({ ...WIDE, x: 0.2, dist: 8, ppu: 296 }), level({ ...WIDE, x: 0, dist: 7.8, ppu: 300 }), LINEAR),
  rack: (f: number) => dolly(f, RACK.cut, MAIN.cut, level({ eye: 2.3, z: -0.65, x: 0.55, dist: 5.4, ppu: 296, anchor: [3.46, 288] }), level({ eye: 2.3, z: -0.65, x: -0.35, dist: 5.2, ppu: 303, anchor: [3.46, 284] }), LINEAR),
  main: (f: number) => dolly(f, MAIN.cut, WEEKS, level({ eye: 2.4, z: -2, x: -0.5, dist: 5, ppu: 356, anchor: [3.66, 300] }), level({ eye: 2.4, z: -2, x: 0.1, dist: 4.8, ppu: 368, anchor: [3.66, 296] }), LINEAR),
  lift: (f: number) => dolly(f, LIFT.go, FIX.cut, level({ eye: 0.8, z: 0, x: 0.15, dist: 8, ppu: 292, anchor: [0.05, 1480] }), level({ eye: 0.8, z: 0, x: -0.1, dist: 7.8, ppu: 300, anchor: [0.05, 1490] }), LINEAR),
  screen: (f: number) => dolly(f, FIX.cut, DURATION, level({ eye: 1.9, z: WALL_Z, x: 0.3, dist: 6.6, ppu: 304, anchor: [4.1, 284] }), level({ eye: 1.9, z: WALL_Z, x: 0, dist: 6.4, ppu: 311, anchor: [4.1, 284] }), EASE.out),
};

type View = { cam: Cam; look: Look; node: ReactNode; keyAt?: V3; keyTo?: V3; lamp?: V3; props?: boolean };

const shot = (f: number): View => {
  if (f < NO) return { cam: CAMS.hook(f), look: LOOK.warm, node: <Hook f={f} />, lamp: [-0.75, 3.05, 0] };
  if (f < DAY_ONE) return { cam: CAMS.shy(f), look: LOOK.warm, node: <Shy f={f} /> };
  if (f < LIST.cut) return { cam: CAMS.day(f), look: LOOK.warm, node: <Hook f={f} />, lamp: [-0.75, 3.05, 0] };
  if (f < CRASH.cut) return { cam: CAMS.list(f), look: mixLook(LOOK.warm, LOOK.alarm, tween(f, LIST.give, CRASH.cut, EASE.inOut) * 0.6), node: <Listed f={f} /> };
  if (f < WARM) return { cam: CAMS.crash(f), look: mixLook(LOOK.warm, LOOK.alarm, f >= CRASH.hit ? 1 : 0.6), node: <Crash f={f} />, keyAt: [-2.4, 5.6, 2.6], keyTo: [0, 0, 1.2] };
  if (f < RACK.cut) return { cam: CAMS.warm(f), look: LOOK.calm, node: <Warm f={f} />, lamp: [-1.3, 4.05, -0.4] };
  if (f < MAIN.cut) return { cam: CAMS.rack(f), look: { ...LOOK.calm, beam: 0.05 }, node: <Rack f={f} />, keyTo: [0, 1.7, -0.9], props: false };
  if (f < WEEKS) return { cam: CAMS.main(f), look: { ...LOOK.calm, wall: 14, power: 150, beam: 0 }, node: <Main f={f} />, keyAt: [-2.6, 5.4, 1.6], keyTo: [0, 2.5, WALL_Z] };
  if (f < LIFT.same) return { cam: CAMS.weeks(f), look: LOOK.calm, node: <Weeks f={f} />, lamp: [-1.3, 4.05, -0.4] };
  if (f < LIFT.go) return { cam: dolly(f, LIFT.same, LIFT.go, CLOSE[0], CLOSE[1], LINEAR), look: LOOK.good, node: <Same f={f} /> };
  if (f < FIX.cut) return { cam: CAMS.lift(f), look: LOOK.good, node: <LiftScene f={f} />, lamp: [-1.3, 5.1, -0.4] };
  return { cam: CAMS.screen(f), look: { ...LOOK.calm, wall: 14, power: 150, beam: 0.08 }, node: <Screen f={f} />, keyTo: [0, 0.8, -0.4] };
};

export const FirstDayGym: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("gym fonts"));
  useEffect(() => {
    fontsReady.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  if (!ready) return <AbsoluteFill style={{ background: "#08080A" }} />;
  const s = shot(f);
  const cam = shaken(f, s.cam);
  const flash = f >= CRASH.hit && f < CRASH.hit + 5 ? 0.34 * (1 - (f - CRASH.hit) / 5) : 0;
  return (
    <AbsoluteFill style={{ background: "#08080A", overflow: "hidden" }}>
      <GymStage f={f} cam={cam} look={s.look} keyAt={s.keyAt} keyTo={s.keyTo} lamp={s.lamp} props={s.props}>
        {s.node}
      </GymStage>
      <Vignette strength={0.3} />
      {f >= FIX.cut ? (
        <OnPlane cam={cam} center={[0, SCREEN.y, WALL_Z + 0.16 + 0.062]} size={[SCREEN.w, SCREEN.h]} px={SCREEN_PX}>
          {f < OFFER.cut ? <FixScreen f={f} t={FIX} domains={DOMAINS} /> : <OfferScreen f={f} t={OFFER} />}
        </OnPlane>
      ) : null}
      {flash > 0 ? <AbsoluteFill style={{ background: "#FF3A22", opacity: flash, mixBlendMode: "screen" }} /> : null}
      <GymCaptions f={f} lines={CAPTIONS} />
      <Grain f={f} opacity={0.13} />
    </AbsoluteFill>
  );
};
