import { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, random, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { type Body, breathe, type Cam, type Clip, frameOn, type Jar, type JarLabel, type Light, type Marble, marbleWord, type MarbleStyle, mix3, mixCam, mixLight, playClip, qMul, type Quat, ShelfCaptions, turn, type V3 } from "../kits/marble-pro";
import { EASE, Grain, keys, tween, Vignette } from "../kits/premium";
import { CourtyardStage, type Puff, type Yard } from "./courtyard";
import { enamel, fallenLeaf, HAND, HAND_TIP, offerSign, REPLY, SHOP, SPAM_PLATE } from "./painting";
import { HERO_R, OLD_JAR, POT, POTS } from "./shapes";
import sim from "./sim.json";
import { AGAIN, BURST, CAPTIONS, CLOSE, CRASH, DAYS, DURATION, FLICK, FRESH, GONE, HIT, HOME, LANDS, LOOK, NAME, NAMES, OFFER, OWN, PLACE, RAIN, SAME, SIGN, w, WROTE } from "./timing";

const rain = playClip(sim.rain as Clip);
const burst = playClip(sim.burst as Clip);
const pile = playClip(sim.pile as unknown as Clip);
const crash = playClip(sim.crash as Clip);
const little = playClip(sim.little as Clip);

const LIGHTS = {
  gold: { sun: [-0.80, 0.42, 0.34], sunColor: [6.0, 3.35, 1.3], fill: [0.46, 0.48, 0.56], sky: [0.20, 0.21, 0.25], outside: 1, room: [0.02, 0.02, 0.02], exposure: 1 },
  rim: { sun: [-0.74, 0.40, -0.16], sunColor: [7.2, 3.9, 1.4], fill: [0.50, 0.50, 0.56], sky: [0.22, 0.21, 0.23], outside: 1, room: [0.02, 0.02, 0.02], exposure: 1 },
  dusk: { sun: [-0.86, 0.22, 0.26], sunColor: [1.5, 0.52, 0.24], fill: [0.20, 0.17, 0.24], sky: [0.09, 0.06, 0.09], outside: 0.3, room: [0.02, 0.01, 0.01], exposure: 1 },
  fresh: { sun: [-0.72, 0.60, 0.40], sunColor: [5.6, 3.75, 2.0], fill: [0.56, 0.60, 0.68], sky: [0.26, 0.29, 0.34], outside: 1.1, room: [0.02, 0.02, 0.02], exposure: 1.02 },
} satisfies Record<string, Light>;

const eye = (glass: V3, core: V3, accent: V3): MarbleStyle => ({ kind: "eye", glass, core, accent, body: 1 });
const swirl = (glass: V3, core: V3, accent: V3, body = 1.5): MarbleStyle => ({ kind: "swirl", glass, core, accent, body });
const BOTTLE: V3 = [0.26, 0.78, 0.44];
const SEA: V3 = [0.36, 0.84, 0.66];
const KANCHE = [
  eye(BOTTLE, [0.98, 0.20, 0.01], [1, 0.48, 0.03]),
  eye(SEA, [0.92, 0.90, 0.80], [0.02, 0.10, 0.62]),
  eye(BOTTLE, [0.95, 0.62, 0.02], [0.98, 0.90, 0.40]),
  eye([0.22, 0.74, 0.36], [0.01, 0.26, 0.07], [0.42, 0.82, 0.12]),
  eye(SEA, [0.70, 0.02, 0.01], [0.98, 0.20, 0.03]),
  eye([0.40, 0.84, 0.68], [0.01, 0.12, 0.48], [0.10, 0.55, 0.85]),
];
const RED = swirl([0.96, 0.14, 0.12], [0.66, 0.006, 0.006], [1, 0.36, 0.10], 1.3);
const GOLD = swirl([0.30, 0.75, 0.42], [0.003, 0.046, 0.022], [0.90, 0.30, 0.012]);
const GREEN = swirl([0.30, 0.85, 0.50], [0.004, 0.120, 0.050], [0.05, 0.42, 0.16]);
const HEROES = [
  { style: swirl([0.4, 0.6, 0.95], [0.012, 0.050, 0.30], [0.10, 0.34, 0.80]), label: marbleWord("Invoice") },
  { style: GREEN, label: marbleWord("Client") },
  { style: RED, label: marbleWord("Cold email") },
];
const BEST = { ...marbleWord("willowrig.co"), arc: 1.92 };

const ident: Quat = [0, 0, 0, 1];
const kancha = (at: V3, i: number, r = 0.19): Marble => ({ at, r, q: turn([random(`ka${i}`) - 0.5, random(`kb${i}`) - 0.5, random(`kc${i}`) - 0.5], random(`kd${i}`) * 6.28), style: KANCHE[i % KANCHE.length]!, seed: random(`ks${i}`) });
const dress = (bodies: Body[], key: string): Marble[] => bodies.flatMap((b, i) => (b.on && b.at[1] > -3 ? [{ at: b.at, q: b.q, r: b.r, style: KANCHE[Math.floor(random(`${key}${i}`) * KANCHE.length)]!, seed: random(`${key}s${i}`) }] : []));
const strewn = (spots: [number, number][], key = 0): Marble[] => spots.map(([x, z], i) => kancha([x, 0.19 * (0.9 + 0.2 * random(`kr${key}${i}`)), z], i + key, 0.19 * (0.9 + 0.2 * random(`kr${key}${i}`))));

const BAND: JarLabel = { sheet: enamel("domain", ["willowrig.co"], 1536, 460, "#F4B72A", 250), half: 0.86, from: 0.13, to: 0.60 };
const potBand = (name: string, end: string, ground: string): JarLabel => ({ sheet: enamel(name, [name, end], 1200, 640, ground, 236), half: 0.92, from: 0.17, to: 0.71 });
const POT_BANDS = [potBand("trywillowrig", ".com", "#F4B72A"), potBand("getwillowrig", ".io", "#F3E9D2"), potBand("willowrig", ".email", "#8FCFC4")];

const LEAVES = ["#B98A22", "#7F8A2A", "#A8641C", "#94912E"].map(fallenLeaf);
const litter = (spots: [number, number, number][]) => spots.map(([x, z, a], i) => ({ sheet: LEAVES[i % 4]!, at: [x, 0.03, z] as V3, q: qMul(turn([0, 1, 0], a), turn([1, 0, 0], -1.5)), size: [0.62, 0.19] as [number, number], curl: 0.9 + 0.5 * (i % 3) }));

const hand = (c: Cam, f: number, amp = 1): Cam => {
  const x = breathe(f, "dx", 0.024 * amp, 0.031);
  const y = breathe(f, "dy", 0.015 * amp, 0.023);
  return { ...c, eye: [c.eye[0] + x, c.eye[1] + y, c.eye[2]], cx: c.cx + (x * c.f) / c.focus, cy: c.cy - (y * c.f) / c.focus };
};
const shake = (f: number, at: number, amp: number, c: Cam): Cam => {
  const k = f - at;
  if (k < 0 || k > 30) return c;
  const a = amp * Math.exp(-k / 6);
  return { ...c, cx: c.cx + Math.sin(k * 2.3 + 0.7) * a, cy: c.cy + Math.cos(k * 2.9) * a };
};
const aimAt = (o: { eye: V3; on: V3; ppu: number; cx?: number; cy: number; blur?: number; focus?: number }): Cam => {
  const d = [o.on[0] - o.eye[0], o.on[1] - o.eye[1], o.on[2] - o.eye[2]] as V3;
  const l = Math.hypot(...d);
  return { eye: o.eye, yaw: Math.atan2(-d[0], -d[2]), pitch: Math.asin(d[1] / l), f: o.ppu * l, cx: o.cx ?? 540, cy: o.cy, focus: o.focus ?? l, blur: o.blur ?? 0.02 };
};

const WALL = -3.4;
const JAR = (more: Partial<Jar> = {}): Jar => ({ shape: OLD_JAR, at: [0, 0, 0], ...more });
const CRACK: [number, number] = [0.42, 1.35];
const STREWN: [number, number][] = [[-1.55, 0.75], [1.75, -0.35], [-1.95, -0.7], [0.95, 1.55], [2.2, 0.9], [-0.55, 1.95], [-2.6, 1.3], [0.2, -2.2], [1.35, -1.8], [-1.2, 2.9]];
const RING = { at: [0, 0] as [number, number], r: 1.6, wear: 0.46 };

const hook = (f: number): Yard => {
  const k = f / PLACE;
  return {
    cam: hand(frameOn({ eye: 0.40, ppu: 1400 + k * 110, dist: 1.9, y: HERO_R, at: 800, focus: 1.66, blur: 0.009 }), f, 0.3),
    light: LIGHTS.rim,
    shade: [0.30, 0.22, 0.8],
    wall: -7.5,
    jars: [JAR({ at: [0.60, 0, -6.1], tint: [0.30, 0.74, 0.52], crack: { reach: 0.86, at: [0.16, 1.42] } })],
    marbles: [
      { at: [0, HERO_R, 0], r: HERO_R, q: qMul(turn([0, 1, 0], -0.16 + k * 0.22), turn([1, 0, 0], 0.03)), style: GOLD, label: BEST, seed: 0.42 },
      ...strewn([[-0.62, -1.1], [0.95, -1.9], [-1.5, -2.8], [-1.3, -5.2]], 3),
    ],
    papers: litter([[-0.48, 0.42, 0.5], [0.62, 0.2, 2.2]]),
    dust: 1,
  };
};

const spill = (f: number) => (f - sim.rain.from) / 30;
const place = (f: number): Yard => {
  const push = tween(f, PLACE, CLOSE, EASE.inOut);
  const hit = f >= RAIN ? Math.exp(-((f - RAIN) % 6) / 5) * 2.2 : 0;
  return {
    cam: hand(frameOn({ x: 0, eye: 1.0, ppu: 392 + push * 26, dist: 7, y: 0, at: 1140 + Math.sin(f * 2.6) * hit, blur: 0.026 }), f),
    light: LIGHTS.gold,
    shade: [0.10, 0.62, 0.92],
    wall: WALL,
    rings: [RING],
    jars: [JAR()],
    marbles: [...dress(rain(spill(f)), "rain"), { at: [-0.98, HERO_R, 1.45], r: HERO_R, q: turn([0, 1, 0], 0.1), style: GOLD, seed: 0.42 }, ...strewn(STREWN)],
    papers: litter([[1.5, 1.1, 0.7], [-2.1, 0.4, 2.4], [0.4, 2.5, 1.2], [2.4, -1.2, 0.2]]),
    dust: 1,
  };
};

const brimming = (f: number): Yard => {
  const k = tween(f, CLOSE, BURST, EASE.inOut);
  const rumble = 3 + 5 * tween(f, w(17), BURST, EASE.in);
  const cam = aimAt({ eye: [-2.3 + k * 0.5, 0.75, 4.9], on: [0.05, 1.32, 0], ppu: 520 + k * 60, cy: 760 + Math.sin(f * 2.7) * rumble, cx: 540 + Math.cos(f * 2.1) * rumble, blur: 0.034, focus: 4.6 });
  return {
    ...place(f),
    cam,
    marbles: [...dress(rain(spill(f)), "rain"), ...strewn(STREWN.filter(([, z]) => z < 0.5))],
    jars: [JAR({ crack: f >= w(17) - 2 ? { reach: keys(f, [[w(17) - 2, 0.06], [w(18), 0.45], [BURST - 4, 0.95], [BURST, 3.4]], EASE.in), at: CRACK } : undefined })],
  };
};

const slow = (f: number) => {
  const t = Math.max(0, f - BURST);
  const ramp = Math.max(0, t - 30);
  return (Math.min(t, 5) * 0.62 + Math.max(0, Math.min(t, 30) - 5) * 0.15 + ramp * 0.15 + (ramp * ramp) / 90) / 30;
};
const blast = (at: V3, start: number, f: number, strength = 0.5, size = 0.9): Puff[] => {
  const age = (f - start) / 46;
  if (age < 0 || age > 1) return [];
  return [
    { at, age, size: size * 1.1, strength },
    { at: [at[0] - 0.7, at[1], at[2] + 0.2], age: age * 0.9, size, strength, drift: [-0.8, 0.1] },
    { at: [at[0] + 0.7, at[1], at[2] + 0.2], age: age * 0.9, size, strength, drift: [0.8, 0.1] },
  ];
};

const bursting = (f: number): Yard => {
  const t = slow(f);
  const k = tween(f, BURST, AGAIN, EASE.inOut);
  const cam = aimAt({ eye: [0.7 - k * 0.5, 0.62, 6.0], on: [0, 0.95 - k * 0.35, 0.3], ppu: 356 + k * 34, cy: 800, blur: 0.03 });
  return {
    ...place(f),
    cam: shake(f, BURST, 34, cam),
    jars: [JAR({ crack: { reach: 4, at: CRACK }, burst: Math.max(t, 0.0001) })],
    marbles: [...dress(burst(t), "rain"), { at: [-0.98 - t * 0.5, HERO_R, 1.45 + t * 0.6], r: HERO_R, q: qMul(turn([1, 0, 0.8], t * 2), turn([0, 1, 0], 0.1)), style: GOLD, seed: 0.42 }, ...strewn(STREWN)],
    puffs: blast([0, 0.1, 0.3], BURST, f, 0.34, 1.25),
  };
};

const FACING = [-0.10, 0.10, 0.0].map((a, i) => qMul(turn([0, 1, 0], a), turn([1, 0, 0], [0.02, 0.02, -0.02][i]!)));
const conj = ([x, y, z, s]: Quat): Quat => [-x, -y, -z, s];
const FIX = sim.pile.settled.map((q, i) => qMul(conj(q as Quat), FACING[i]!));
const withHeroes = (bodies: Body[]): Marble[] => {
  const all = bodies.map((b, i) => ({ b, h: sim.pile.heroes.indexOf(i), i }));
  return all.flatMap(({ b, h, i }) => {
    if (!b.on || b.at[1] < -3) return [];
    if (h >= 0) return [{ at: b.at, r: b.r, q: qMul(b.q, FIX[h]!), ...HEROES[h]!, seed: 0.2 + h * 0.3 }];
    return [{ at: b.at, r: b.r, q: b.q, style: KANCHE[Math.floor(random(`p${i}`) * KANCHE.length)]!, seed: random(`ps${i}`) }];
  });
};
const slerp = (a: Quat, b: Quat, k: number): Quat => {
  const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
  const q = a.map((v, i) => v + (b[i]! * s - v) * k) as Quat;
  const l = Math.hypot(...q) || 1;
  return q.map((v) => v / l) as Quat;
};
const piled = (f: number) => {
  const all = withHeroes(pile((f - sim.pile.from) / 30));
  return all.map((m) => {
    const h = HEROES.findIndex((x) => x.label === m.label);
    return h < 0 ? m : { ...m, q: slerp(m.q, FACING[h]!, tween(f, NAMES[h]! - 2, NAMES[h]! + 9, EASE.out)) };
  });
};
const heroAt = (f: number, h: number): V3 => {
  const b = pile((Math.max(f, NAMES[h]! + 5) - sim.pile.from) / 30)[sim.pile.heroes[h]!]!;
  return b.at;
};

const labelled = (f: number): Yard => {
  const drop = f < AGAIN + 4 ? 0.9 * (1 - ((f - AGAIN + 1) / 5) ** 2) : 0;
  const lift = Math.max(0, drop);
  let cam: Cam;
  if (f < NAMES[0] - 5) cam = shake(f, AGAIN + 4, 16, hand(frameOn({ eye: 0.95, ppu: 418 + tween(f, AGAIN, NAMES[0], EASE.out) * 24, dist: 6.6, y: 0, at: 1130, blur: 0.035 }), f));
  else if (f < SAME) {
    const [a, b] = [tween(f, NAMES[1] - 9, NAMES[1] + 5, EASE.inOut), tween(f, NAMES[2] - 9, NAMES[2] + 5, EASE.inOut)];
    const at = mix3(mix3(heroAt(f, 0), heroAt(f, 1), a), heroAt(f, 2), b);
    cam = hand(frameOn({ x: at[0]! + b * 0.03, eye: at[1]! + 0.12, z: 0.55, ppu: 1360 - b * 560 + (f - NAMES[0]) * 0.4, dist: 3.3, y: at[1]!, at: 830, blur: 0.024, focus: 3.05 }), f, 0.15);
    const bump = NAMES.map((n) => n + 1).findLast((n) => f >= n);
    if (bump) cam = shake(f, bump, 9, cam);
  } else cam = hand(frameOn({ x: 0.02, eye: 1.0, z: 0.5, ppu: 640 - tween(f, SAME, CRASH, EASE.out) * 40, dist: 5.4, y: 0.80, at: 770, blur: 0.032 }), f, 0.5);
  return {
    cam,
    light: LIGHTS.gold,
    shade: f < NAMES[0] - 5 || f >= SAME ? [0.42, 0.10, 0.85] : [0.42, 0.10, 0.45],
    wall: WALL,
    rings: [RING],
    jars: [JAR({ at: [0, lift, 0], label: f < NAMES[0] - 5 || f >= SAME ? BAND : undefined })],
    marbles: [...piled(f).map((m) => (lift ? { ...m, at: [m.at[0], m.at[1] + lift, m.at[2]] as V3 } : m)), ...strewn(STREWN.slice(0, 7), 20)],
    papers: litter([[1.7, 0.9, 0.4], [-2.2, 0.8, 2.1], [-0.3, 2.6, 1.0]]),
    puffs: blast([0, 0.02, 0.2], AGAIN + 4, f, 0.30, 0.8),
    dust: 1,
  };
};

const crashing = (f: number): Yard => {
  const n = f - CRASH;
  const t = (Math.min(n, 4) * 0.8 + Math.max(0, n - 4) * 0.36) / 30;
  const cam = aimAt({ eye: [0.15, 0.8, 5.6], on: [0, 0.78, 0.7], ppu: 500 + n * 1.2, cy: 760, blur: 0.026, focus: 4.7 - t * 2.6 });
  return {
    ...labelled(CRASH - 1),
    cam: shake(f, CRASH, 30, cam),
    light: mixLight(LIGHTS.gold, LIGHTS.dusk, tween(f, CRASH + 6, GONE, EASE.inOut) * 0.7),
    jars: [JAR({ crack: { reach: 4, at: CRACK }, burst: Math.max(t, 0.0001) })],
    marbles: withHeroes(crash(t)),
    puffs: blast([0, 0.05, 0.6], CRASH, f, 0.3, 1.1),
  };
};

const ARCH = { x: 0, half: 0.80, height: 1.02 };
const ENTER = [GONE + 14, GONE + 23, GONE + 41] as const;
const gone = (f: number): Yard => {
  const G = 26;
  const roll = (at: number, x: number, r: number, speed: number, hero: boolean): { at: V3; q: Quat } => {
    const t = (f - at) / 30;
    const lip = WALL - 0.12;
    const z = lip - speed * t;
    const y = t > 0 ? r - (G / 2) * t * t : r;
    const inward = x * Math.max(0.35, 1 - Math.max(0, 1 - (z - lip) / 5) * 0.6);
    return { at: [inward + (hero && !x ? Math.max(0, z - lip) * 0.22 : 0), y, z], q: turn([1, 0, 0], hero ? ((z - lip - 0.7) / r) * 0.32 : (z - lip) / r) };
  };
  const heroes = HEROES.flatMap((h, i): Marble[] => {
    const p = roll(ENTER[i]!, [-0.46, 0.46, 0][i]!, HERO_R, i === 2 ? 4.6 : 3.0, true);
    return p.at[1] < -1.2 ? [] : [{ ...p, r: HERO_R, ...h, seed: 0.2 + i * 0.3 }];
  });
  const rest = Array.from({ length: 12 }, (_, i): Marble[] => {
    const p = roll(GONE + 46 + i * 4.4 + random(`gt${i}`) * 4, (random(`gx${i}`) - 0.5) * 1.5, 0.19, 5 + random(`gs${i}`) * 2, false);
    return p.at[1] < -1.2 || p.at[2] > 4 ? [] : [{ ...kancha([0, 0, 0], i), ...p }];
  }).flat();
  const flare = ENTER.reduce((m, at) => m + (f >= at + 3 ? Math.exp(-(f - at - 3) / 6) : 0), 0);
  const k = tween(f, GONE, FRESH, EASE.out);
  const cam = frameOn({ x: 0, eye: 0.78, z: WALL, ppu: 452 + k * 30, dist: 6.2, y: 0, at: 1155, blur: 0.030, focus: 5.9 });
  return {
    cam: shake(f, ENTER[2] + 3, 12, hand(cam, f, 0.5)),
    light: { ...LIGHTS.dusk, lamp: { at: [0, 0.42, WALL - 0.15], color: [6.5 + flare * 4, 0.34 + flare * 0.2, 0.14] } },
    shade: [0.2, 0.4, 0.6],
    haze: [0.10, 0.03, 0.03, 0.02],
    wall: WALL,
    arch: ARCH,
    jars: [],
    marbles: [...heroes, ...rest],
    props: [
      { kind: "brick", at: [0, 0.10, WALL - 1.25], size: [1.9, 2.4, 2.5], inside: true, seed: 0.3 },
      { kind: "plate", at: [0, 1.62, WALL + 0.06], size: [2.04, 0.75, 0.07], sheet: SPAM_PLATE, glow: 0.55 + flare * 0.5 },
      ...[-0.70, -0.52, 0.55, 0.71].map((x, i) => ({ kind: "iron" as const, at: [x, 0.42, WALL - 0.12] as V3, size: [0.055, 1.2, 0.055] as V3, q: turn([0, 0, 1], [0.02, -0.16, 0.11, -0.02][i]!) })),
    ],
    papers: litter([[-1.5, -2.2, 0.6], [1.6, -1.6, 2.0]]),
    puffs: ENTER.flatMap((at, i): Puff[] => (f >= at - 4 && f < at + 30 ? [{ at: [[-0.3, 0.3, 0][i]!, 0.05, WALL + 0.3], age: (f - at + 4) / 34, size: 0.5, strength: 0.22 }] : [])),
    dust: 0.7,
  };
};

const PX = [-0.93, 0.05, 1.04] as const;
const PZ = [0.92, -0.10, -1.12] as const;
const SLOPE = (PZ[2] - PZ[0]) / (PX[2] - PX[0]);
const LINE = { from: [-1.45, PZ[1] - 1.45 * SLOPE] as [number, number], to: [1.55, PZ[1] + 1.55 * SLOPE] as [number, number] };
const DRAW = [FRESH + 3, LANDS[0] - 8] as const;
const potJars = (f: number, x: readonly number[] = PX, z: readonly number[] = PZ): Jar[] =>
  x.map((px, i) => {
    const at = LANDS[i]!;
    const p = f < at ? 1 - tween(f, at - 7, at, EASE.in) : 0;
    const hop = f > at ? Math.abs(Math.sin((f - at) * 0.6)) * 0.03 * Math.exp(-(f - at) / 4) : 0;
    return { shape: POT, at: [px, p * 4.4 + hop, z[i]!], label: POT_BANDS[i] };
  });
const potMarbles = (f: number, x: readonly number[] = PX, z: readonly number[] = PZ): Marble[] => {
  const lift = potJars(f, x, z).map((j) => j.at[1]);
  return little((f - sim.little.from) / 30).flatMap((b, i) => {
    if (!b.on) return [];
    const p = POTS.reduce<number>((m, px, k) => (Math.abs(b.at[0] - px) < Math.abs(b.at[0] - POTS[m]!) ? k : m), 0);
    return [{ ...kancha([b.at[0] - POTS[p]! + x[p]!, b.at[1] + (i < sim.little.first ? lift[p]! : 0), b.at[2] + z[p]!], i * 5 + 2, b.r), q: b.q }];
  });
};
const TABLE = (k: number): Cam => aimAt({ eye: [0.05 + k * 0.12, 3.7, 7.0], on: [-0.13, 0.45, -0.1], ppu: 332 + k * 7, cy: 800, blur: 0.026 });

const drawing = (f: number): Yard => {
  const drawn = keys(f, [[DRAW[0], 0.02], [DRAW[0] + 22, 0.34], [DRAW[0] + 28, 0.36], [DRAW[1], 1]], EASE.inOut);
  const tip: [number, number] = [LINE.from[0] + (LINE.to[0] - LINE.from[0]) * drawn, LINE.from[1] + (LINE.to[1] - LINE.from[1]) * drawn];
  const away = tween(f, DRAW[1] - 2, DRAW[1] + 9, EASE.in);
  const size = 2.7;
  const near = aimAt({ eye: [tip[0] * 0.6 - 0.3, 2.7, tip[1] * 0.6 + 4.0], on: [tip[0] * 0.8 + 0.45, 0.1, tip[1] * 0.85], ppu: 610, cy: 760, blur: 0.026 });
  const cam = mixCam(near, TABLE(0), tween(f, DRAW[1] - 12, LANDS[0] + 3, EASE.inOut));
  const thud = LANDS.findLast((l) => f >= l) ?? -99;
  return {
    cam: shake(f, thud, 11, hand(cam, f, 0.6)),
    light: LIGHTS.fresh,
    shade: [0.72, 0.36, 0.85],
    wall: WALL,
    line: { ...LINE, drawn },
    hand: { sheet: HAND, size, at: [tip[0] + (0.5 - HAND_TIP[0] / 1024) * size + away * 1.4, tip[1] + (0.5 - HAND_TIP[1] / 1024) * size + away * 1.8], amount: 0.88 * (1 - tween(f, DRAW[1] + 2, DRAW[1] + 9)) },
    props: away < 1 ? [{ kind: "chalk", at: [tip[0] + 0.145 + away * 1.2, 0.31 + away * 3, tip[1] + 0.03 + away], size: [0.062, 0.66, 0], tone: [0.92, 0.90, 0.85], q: qMul(turn([0, 0, 1], -0.46), turn([1, 0, 0], 0.10)) }] : [],
    jars: f >= LANDS[0] - 8 ? potJars(f).filter((_, i) => f >= LANDS[i]! - 8) : [],
    marbles: [...(f >= LANDS[0] - 8 ? potMarbles(f).filter((m) => m.at[1] < 4) : []), ...strewn([[2.3, 1.0], [-2.0, -1.6], [1.5, 1.9]], 40)],
    papers: litter([[-1.7, 1.9, 0.5], [2.1, -1.7, 1.9]]),
    puffs: [
      ...(f > DRAW[0] && f < DRAW[1] ? [0, 1].map((i): Puff => ({ at: [tip[0] - 0.05 - i * 0.12, 0.02, tip[1]], age: ((f + i * 7) % 14) / 14, size: 0.16, strength: 0.4 })) : []),
      ...LANDS.flatMap((at, i): Puff[] => (f >= at && f < at + 34 ? [{ at: [PX[i]!, 0.04, PZ[i]! + 0.5], age: (f - at) / 34, size: 0.62, strength: 0.42 }] : [])),
    ].slice(0, 8),
    dust: 1,
  };
};

const owning = (f: number): Yard => {
  const i = f < OWN[1] ? 0 : f < OWN[2] ? 1 : 2;
  const k = f - OWN[i]!;
  const side = [-0.5, 0.45, -0.4][i]!;
  return {
    ...drawing(f),
    cam: hand(aimAt({ eye: [PX[i]! + side + k * 0.006, 0.86, PZ[i]! + 4.0], on: [PX[i]!, 0.50, PZ[i]! + 0.3], ppu: 850 + k * 1.6, cy: 760, blur: 0.032 }), f, 0.3),
    props: [],
    jars: potJars(f).slice(i).map((j, n) => (n ? { ...j, label: undefined } : j)),
    marbles: potMarbles(f).filter((m) => i === 0 || m.at[2] < PZ[i - 1]! - 0.6),
    hand: undefined,
    line: { ...LINE, drawn: 1 },
  };
};

const daylight = (f: number): Light => {
  const i = Math.max(0, DAYS.findLastIndex((d) => f >= d));
  const from = DAYS[i]!;
  const to = i < 2 ? DAYS[i + 1]! : HOME + 14;
  const k = Math.min(1, (f - from) / (to - from));
  const day = i === 2 ? k * 0.8 : k;
  const night = i === 2 && k > 0.5 ? 0 : Math.max(0, 1 - Math.min(i === 0 ? 1 : k, i === 2 ? 1 : 1 - k) * 6);
  const x = -0.95 + 1.65 * day;
  const base = LIGHTS.fresh;
  return { ...base, sun: [x, 0.30 + 0.42 * Math.sin(Math.PI * Math.min(1, day * 0.9 + 0.1)), 0.42], sunColor: mix3(base.sunColor, [0.7, 0.5, 0.8], night), fill: mix3(base.fill, [0.26, 0.30, 0.50], night), sky: mix3(base.sky, [0.12, 0.14, 0.24], night), outside: 1.1 - 0.7 * night };
};
const daily = (f: number): Yard => ({
  ...owning(f),
  cam: hand(TABLE((f - DAYS[0]) / 90), f, 0.6),
  light: daylight(f),
  jars: potJars(f),
  marbles: [...potMarbles(f), ...strewn([[0.95, 1.75], [1.15, 1.5]], 40)],
  shade: [0.72, 0.36, 0.7],
});

const SILL_TOP = 0.334;
const home = (f: number): Yard => {
  const k = tween(f, HOME + 4, w(76), EASE.inOut);
  const dent = 0.11;
  const y = SILL_TOP - 0.055 + HERO_R;
  return {
    cam: hand(aimAt({ eye: [-0.55 + k * 0.35, y + 0.42 + k * 0.12, 3.6 + k * 0.5] as V3, on: [0, y - k * 0.10, 0], ppu: 1240 - k * 400, cy: 780, blur: 0.036 }), f, 0.35),
    light: { ...LIGHTS.fresh, sun: [-0.72, 0.62, 0.30], sunColor: [6.2, 4.0, 1.9] },
    shade: [0.05, 0.15, 0.75],
    bare: true,
    floor: SILL_TOP - 0.03,
    wall: -7,
    jars: [],
    cloth: { at: [0, 0, 0], yaw: 0.10, dent },
    marbles: [{ at: [0, y, 0], r: HERO_R, q: qMul(turn([0, 1, 0], -0.16 + 0.11 * k), turn([1, 0, 0], -0.09)), style: GOLD, label: BEST, seed: 0.42 }],
    props: [
      { kind: "stone", at: [0, -0.16, 0.05], size: [7, 0.32, 1.86], tone: [0.40, 0.31, 0.23], seed: 0.2 },
      { kind: "stone", at: [0, -4.3, -0.1], size: [9, 8, 1.7], tone: [0.10, 0.36, 0.34], seed: 0.7 },
      { kind: "wood", at: [-0.835, 2.4, -1.02], size: [1.66, 5.2, 0.08], tone: [0.045, 0.30, 0.34], seed: 0.1 },
      { kind: "wood", at: [0.835, 2.4, -1.02], size: [1.66, 5.2, 0.08], tone: [0.045, 0.30, 0.34], seed: 0.6 },
      { kind: "wood", at: [-1.90, 2.4, -0.80], size: [0.34, 5.2, 0.5], tone: [0.42, 0.20, 0.05], seed: 0.4 },
      { kind: "wood", at: [1.90, 2.4, -0.80], size: [0.34, 5.2, 0.5], tone: [0.42, 0.20, 0.05], seed: 0.9 },
      { kind: "iron", at: [0.12, 1.44, -0.95], size: [0.07, 0.34, 0.07] },
      { kind: "iron", at: [-0.12, 1.44, -0.95], size: [0.07, 0.34, 0.07] },
    ],
    dust: 1,
  };
};

const CIRCLE = { at: [0, 0] as [number, number], r: 0.90, wear: 0.26 };
const SHOT_R = 0.24;
const SKIM = 0.56;
const flight = (u: number): V3 => {
  const from: V3 = [-0.62, 0.86, 3.5];
  const x = from[0] * (1 - u);
  const z = from[2] * (1 - u) + (SHOT_R + 0.19) * u;
  const first = u / SKIM;
  const after = (u - SKIM) / (1 - SKIM);
  const y = u < SKIM ? SHOT_R + (from[1] - SHOT_R) * (1 - first * first) : SHOT_R + 0.7 * after * (1 - after);
  return [x, y, z];
};
const shotTime = (f: number) => keys(f, [[FLICK, 0], [FLICK + 5, 0.20], [HIT - 5, 0.70], [HIT, 1]], (t) => t);
const flicking = (f: number): Yard => {
  const u = shotTime(f);
  const past = Math.max(0, f - HIT) / 30;
  const glide = (v: number, k: number) => (v / k) * (1 - Math.exp(-k * past));
  const p = flight(u);
  const shooter: V3 = past > 0 ? [0, SHOT_R, (SHOT_R + 0.19) * Math.exp(-past * 9)] : p;
  const away: V3 = [glide(1.3, 1.2), 0.19, -glide(5.6, 1.3)];
  const focusAt = past > 0 ? shooter : p;
  const pull = tween(f, HIT, LOOK, EASE.out);
  const cam = aimAt({ eye: [-0.25, 1.35, 4.5], on: [0, 0.24, 0], ppu: 510 + pull * 60 + (f - FLICK) * 0.6, cy: 830, blur: 0.036, focus: Math.max(2.0, 4.6 - focusAt[2] * 0.94) });
  return {
    cam: shake(f, HIT, 13, cam),
    light: LIGHTS.gold,
    shade: [0.86, 0.52, 0.8],
    wall: WALL,
    rings: [CIRCLE],
    jars: [],
    marbles: [
      { at: shooter, r: SHOT_R, q: turn([1, 0.2, 0.1], -u * 9 - 3 * (1 - Math.exp(-past * 5))), style: RED, seed: 0.55 },
      { ...kancha(past > 0 ? away : [0, 0.19, 0], 3, 0.19), q: turn([1, 0, 0.25], away[2] / 0.19) },
      ...strewn([[-1.5, -0.9], [1.6, -0.4], [1.9, 1.0], [-1.9, 0.9], [-0.9, -2.4]], 50),
    ],
    papers: litter([[-1.3, 1.6, 0.4], [1.7, 1.8, 1.2]]),
    puffs: [
      { at: [-0.62, 0.35, 3.3], age: (f - FLICK) / 40, size: 0.45, strength: 0.28 },
      { at: [flight(SKIM)[0], 0.03, flight(SKIM)[2]], age: u >= SKIM ? (f - FLICK - 17) / 34 : -1, size: 0.46, strength: 0.6, drift: [0.1, -0.5] },
      ...(f >= HIT ? [{ at: [0.05, 0.03, -0.45] as V3, age: (f - HIT) / 40, size: 0.8, strength: 0.5, drift: [0, -0.5] as [number, number] }, { at: [0, 0.02, 0.25] as V3, age: (f - HIT) / 22, size: 0.4, strength: 0.16 }] : []),
    ],
    dust: 1,
    bloom: 1 + 1.6 * (f >= HIT ? Math.exp(-(f - HIT) / 3) : 0),
  };
};

const REPLY_R = 0.44;
const replying = (f: number): Yard => {
  const stop = WROTE - 3;
  const p = 1 - tween(f, LOOK - 8, stop, EASE.out);
  const rock = f > stop - 12 ? Math.sin((f - stop + 12) * 0.25) * 0.05 * Math.exp(-(f - stop + 12) / 14) : 0;
  const run: V3 = [1.5, 0, -4.2];
  const length = Math.hypot(...run);
  const at: V3 = [run[0] * p, REPLY_R, 1.25 + run[2] * p + rock * REPLY_R];
  const cam = aimAt({ eye: [-0.12, 0.98, 5.0], on: [0, REPLY_R, 1.25], ppu: 960 + tween(f, LOOK, SIGN, EASE.inOut) * 60, cy: 770, blur: 0.034, focus: Math.max(3.3, 3.42 - run[2] * p * 0.9) });
  return {
    ...flicking(LOOK - 1),
    cam: hand(cam, f, 0.3),
    marbles: [
      { at, r: REPLY_R, q: turn([-run[2], 0, run[0]], -(p * length) / REPLY_R + rock), style: GREEN, label: REPLY, seed: 0.33 },
      { at: [0, SHOT_R, 0], r: SHOT_R, q: turn([1, 0.2, 0.1], -12), style: RED, seed: 0.55 },
      ...strewn([[-1.5, -0.9], [1.9, -0.4], [-1.9, 0.9]], 50),
    ],
    puffs: f > stop - 26 ? [{ at: [at[0], 0.02, at[2] - 0.3], age: (f - stop + 26) / 60, size: 0.5, strength: 0.3 }] : [],
    bloom: 1,
  };
};

const SX = [-1.14, 0, 1.14] as const;
const SZ = [-2.7, -2.7, -2.7] as const;
const signing = (f: number): Yard => {
  const k = tween(f, SIGN, NAME - 4, EASE.inOut);
  const low = frameOn({ x: 0, eye: 1.2, z: -2.7, ppu: 300, dist: 6.6, y: 0, at: 1195, blur: 0.02 });
  const up = frameOn({ x: 0, eye: 1.3, z: WALL, ppu: 270 + (f - SIGN) * 0.05, dist: 7.3, y: 2.55, at: 540, blur: 0.02 });
  return {
    cam: hand(mixCam(low, up, k), f, 0.5),
    light: LIGHTS.gold,
    shade: [0.47, 0.80, 0.8],
    wall: WALL,
    sign: { sheet: SHOP, at: [0, 2.55], size: [3.55, 1.262], worn: 0.07 },
    jars: potJars(9999, SX, SZ),
    marbles: [...potMarbles(9999, SX, SZ), ...strewn([[-1.5, -0.6], [1.2, -0.1], [0.3, 0.9], [-0.7, 1.7], [1.8, 1.4]], 60)],
    papers: litter([[-0.9, 0.2, 0.5], [1.6, 0.7, 2.0]]),
    dust: 1,
  };
};

const offering = (f: number): Yard => {
  const k = tween(f, OFFER.cut, DURATION, EASE.out);
  const reveal = { free: tween(f, OFFER.start - 5, OFFER.start + 9, EASE.inOut), start: tween(f, OFFER.karo - 1, OFFER.karo + 14, EASE.inOut), url: tween(f, OFFER.url, OFFER.url + 18, EASE.inOut), paise: tween(f, OFFER.paise, OFFER.paise + 20, EASE.inOut), jab: tween(f, OFFER.jab - 1, OFFER.jab + 22, EASE.inOut) };
  const rollAt = 2.9 - (f - OFFER.cut) * 0.026;
  return {
    cam: hand(frameOn({ x: 0, eye: 1.55, z: WALL, ppu: 312 + k * 8, dist: 7.2, y: 2.45, at: 778, blur: 0.018 }), f, 0.6),
    light: LIGHTS.gold,
    shade: [0.47 + f * 0.00004, 0.18, 0.55],
    wall: WALL,
    sign: { sheet: offerSign(reveal), at: [0, 2.45], size: [3.1, 3.548], worn: 0.06 },
    jars: [],
    marbles: [
      { at: [0.70, HERO_R, -1.3], r: HERO_R, q: qMul(turn([0, 1, 0], -0.12), ident), style: GOLD, label: BEST, seed: 0.42 },
      { ...kancha([rollAt, 0.19, -0.5], 7), q: turn([0, 0, 1], -rollAt / 0.19) },
      ...strewn([[-1.35, -2.5], [-1.0, -2.2], [-0.75, -2.55], [1.5, -2.4], [-1.3, -0.3], [0.2, 0.7], [1.5, 1.2]], 70),
    ],
    papers: litter([[-0.4, -1.1, 0.5], [1.7, -0.1, 2.0]]),
    dust: 1,
  };
};

export const yardAt = (f: number): Yard => {
  if (f < PLACE) return hook(f);
  if (f < CLOSE) return place(f);
  if (f < BURST) return brimming(f);
  if (f < AGAIN) return bursting(f);
  if (f < CRASH) return labelled(f);
  if (f < GONE) return crashing(f);
  if (f < FRESH) return gone(f);
  if (f < OWN[0]) return drawing(f);
  if (f < DAYS[0]) return owning(f);
  if (f < HOME) return daily(f);
  if (f < FLICK) return home(f);
  if (f < LOOK) return flicking(f);
  if (f < SIGN) return replying(f);
  if (f < OFFER.cut) return signing(f);
  return offering(f);
};

export const CUTS = [PLACE, CLOSE, BURST, AGAIN, NAMES[0] - 5, SAME, CRASH, GONE, FRESH, ...OWN, DAYS[0], HOME, FLICK, LOOK, SIGN, OFFER.cut];
const steady = (frame: number) => {
  const from = CUTS.findLast((c) => frame >= c) ?? 0;
  const to = CUTS.find((c) => frame < c) ?? DURATION;
  return (f: number) => yardAt(Math.max(from, Math.min(to - 0.01, f)));
};

const captionY = (f: number) => (f >= SIGN && f < OFFER.cut ? 800 : f >= HOME && f < FLICK ? 292 : f >= LANDS[0] - 8 && f < HOME ? 1246 : 1218);

export const Kanche: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("courtyard fonts"));
  useEffect(() => {
    fontsReady.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  if (!ready) return <AbsoluteFill style={{ background: "#1A0E06" }} />;
  return (
    <AbsoluteFill style={{ background: "#1A0E06", overflow: "hidden" }}>
      <CourtyardStage f={f} scene={steady(f)} samples={f < PLACE ? 56 : f >= BURST && f < AGAIN ? 28 : (f >= GONE && f < FRESH) || (f >= FLICK && f < HIT) ? 24 : 16} />
      <Vignette strength={0.32} />
      <ShelfCaptions f={f} lines={CAPTIONS} y={captionY(f)} />
      <Grain f={f} opacity={0.12} />
    </AbsoluteFill>
  );
};
