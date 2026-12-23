import { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, random, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  BIG_JAR, type Body, breathe, type Cam, type Clip, frameOn, type Jar, type JarLabel, type Light, LIGHTS, LITTLE_JAR, type Marble, MARBLES, MarbleStage, marbleWord, mix3, mixCam, mixLight,
  type Panel, paperLabel, playClip, qMul, type Quat, type Scene, type Sheet, type Shelf, ShelfCaptions, turn, type V3,
} from "../kits/marble-pro";
import { EASE, FONT, Grain, keys, settle, snap, tween, Vignette } from "../kits/premium";
import sim from "./sim.json";
import { BURST, CAPTIONS, COLD, DAYS, DEAR, DURATION, EDGE, FINE, FIX, HEROES, LANDS, LOOK, OFFER, PLATE, ROLL, SAME, SHELF, TICK, TICKS, TOSSED, TREMBLE, w, WROTE } from "./timing";

const pour = playClip(sim.pour as Clip);
const burst = playClip(sim.burst as Clip);
const little = playClip(sim.little as Clip);
const BLUES = sim.pour.born.filter((b) => b === 0).length;
const LAST = sim.pour.r.length - 1;

const WORDS = [marbleWord("Invoices"), marbleWord("Contracts"), marbleWord("Hiring")];
const UP = 2.42;

const styleOf = (i: number) => (i < 3 ? MARBLES.hero : i < BLUES ? MARBLES.blue[Math.floor(random(`b${i}`) * MARBLES.blue.length)]! : MARBLES.red[Math.floor(random(`r${i}`) * MARBLES.red.length)]!);

const dress = (bodies: Body[], change?: (m: Marble, i: number) => Marble | null): Marble[] =>
  bodies.flatMap((b, i) => {
    if (!b.on || b.at[1] < -6) return [];
    const m: Marble = { at: b.at, q: b.q, r: b.r, style: styleOf(i), label: WORDS[i], seed: random(`s${i}`) };
    const c = change ? change(m, i) : m;
    return c ? [c] : [];
  });

const calm = (at: V3, change?: (m: Marble, i: number) => Marble | null) => dress(pour(0).slice(0, BLUES), (m, i) => {
  const moved = { ...m, at: [m.at[0] + at[0], m.at[1] + at[1], m.at[2] + at[2]] as V3 };
  return change ? change(moved, i) : moved;
});

const DOMAIN: JarLabel = { sheet: paperLabel("domain", 1536, 560, [{ text: "willowrig.co", size: 262, y: 345, underline: "#B5241B" }], { border: "#3A2B22" }), half: 0.8, from: 0.92, to: 1.44 };

const small = (name: string, end: string): JarLabel => ({
  sheet: paperLabel(`small-${name}`, 1200, 700, [{ text: name, size: 210, y: 330, fit: 1010 }, { text: end, size: 210, y: 560, color: "#1C5FA8" }], { border: "#3A2B22" }),
  half: 1.02,
  from: 0.3,
  to: 0.82,
});
const SMALL = [small("trywillowrig", ".com"), small("getwillowrig", ".io"), small("willowrig", ".email")];
const LITTLE_X = [-1.1, 0, 1.1];

const offer = (f: number): JarLabel => ({
  sheet: paperLabel("offer", 1800, 1040, [
    { text: "Start free", size: 300, fit: 1340, y: 306, reveal: tween(f, OFFER.start - 10, OFFER.start + 14, EASE.inOut) },
    { text: "mailinfra.co", size: 260, fit: 1490, y: 562, color: "#1C5FA8", reveal: tween(f, OFFER.url, OFFER.url + 26, EASE.inOut), underline: "#1C5FA8" },
    { text: "You only pay", size: 164, y: 772, color: "#9E1B14", reveal: tween(f, OFFER.only - 1, OFFER.only + 24, EASE.inOut) },
    { text: "once it's working.", size: 164, y: 932, color: "#9E1B14", reveal: tween(f, OFFER.once - 1, OFFER.once + 28, EASE.inOut) },
  ], { border: "#3A2B22", inset: 0.034 }),
  half: 1.0,
  from: 0.42,
  to: 1.57,
});

const ENVELOPE = ["m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7", "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"];

const BRASS: Sheet = {
  key: "brass",
  w: 1800,
  h: 520,
  draw: (ctx, W, H) => {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(0, 0, W, H, 46);
    ctx.fill();
    ctx.strokeStyle = "#5A5A5A";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(30, 30, W - 60, H - 60, 26);
    ctx.stroke();
    for (const [x, y] of [[82, 82], [W - 82, 82], [82, H - 82], [W - 82, H - 82]] as const) {
      ctx.fillStyle = "#8C8C8C";
      ctx.beginPath();
      ctx.arc(x, y, 21, 0, 7);
      ctx.fill();
      ctx.strokeStyle = "#101010";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x - 13, y - 9);
      ctx.lineTo(x + 13, y + 9);
      ctx.stroke();
    }
    ctx.fillStyle = "#000000";
    ctx.strokeStyle = "#000000";
    ctx.font = `700 272px "${FONT.display}"`;
    ctx.letterSpacing = "-10px";
    const text = ctx.measureText("Mailinfra").width;
    const total = text + 300;
    const x0 = (W - total) / 2;
    ctx.save();
    ctx.translate(x0, H / 2 - 126);
    ctx.scale(10.5, 10.5);
    ctx.lineWidth = 2.1;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ENVELOPE.forEach((d) => ctx.stroke(new Path2D(d)));
    ctx.restore();
    ctx.textBaseline = "alphabetic";
    ctx.fillText("Mailinfra", x0 + 300, H / 2 + 94);
  },
};

const PIN: Sheet = {
  key: "pin",
  w: 512,
  h: 512,
  draw: (ctx) => {
    ctx.clearRect(0, 0, 512, 512);
    ctx.fillStyle = "#F4EFE2";
    ctx.beginPath();
    ctx.arc(256, 256, 250, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#12874C";
    ctx.beginPath();
    ctx.arc(256, 256, 218, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 58;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(150, 266);
    ctx.lineTo(226, 342);
    ctx.lineTo(366, 184);
    ctx.stroke();
  },
};

const SPAM: Sheet = {
  key: "spam",
  w: 2048,
  h: 860,
  draw: (ctx, W, H) => {
    ctx.fillStyle = "#5E0705";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#A31712";
    ctx.lineWidth = 16;
    ctx.strokeRect(38, 38, W - 76, H - 76);
    ctx.fillStyle = "#FFE9DF";
    ctx.font = `800 640px "${FONT.display}"`;
    ctx.letterSpacing = "-14px";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("SPAM", W / 2, 660);
  },
};

const REPLY = {
  arc: 1,
  sheet: {
    key: "reply",
    w: 1200,
    h: 700,
    draw: (ctx: CanvasRenderingContext2D, W: number, H: number) => paperLabel("note", W, H, [{ text: "Yes,", size: 226, y: 300 }, { text: "let's talk.", size: 226, y: 556 }]).draw(ctx, W, H),
  },
};

const LOWER: Shelf = { y: 0, x: [-6, 6], z: [-1.7, 1.2], thick: 0.3 };
const UPPER: Shelf = { y: UP, x: [-6, 6], z: [-1.7, 1.2], thick: 0.26 };

const CABINET: Shelf = { y: -0.3, x: [-6, 6], z: [-1.6, 1.02], thick: 4, tone: [0.74, 0.66, 0.62], drawers: { width: 1.9, height: 0.95, shift: 0.95 } };

const HERO_AT = pour(0).slice(0, 3).map((b) => b.at);

const drift = (f: number, amp = 1): V3 => [breathe(f, "dx", 0.022 * amp, 0.021), breathe(f, "dy", 0.014 * amp, 0.017), 0];
const hand = (c: Cam, f: number, amp = 1): Cam => {
  const [x, y] = drift(f, amp);
  return { ...c, eye: [c.eye[0] + x, c.eye[1] + y, c.eye[2]], cx: c.cx + (x * c.f) / c.focus, cy: c.cy - (y * c.f) / c.focus };
};

const orbit = (c: Cam, yaw: number, around: V3 = [0, 0, 0]): Cam => {
  const [x, , z] = c.eye;
  const dx = x - around[0];
  const dz = z - around[2];
  return { ...c, yaw: c.yaw + yaw, eye: [around[0] + dx * Math.cos(yaw) + dz * Math.sin(yaw), c.eye[1], around[2] - dx * Math.sin(yaw) + dz * Math.cos(yaw)] };
};

const hook = (f: number): Scene => {
  const k = f / HEROES[0];
  return {
    cam: hand(frameOn({ eye: 1.5, ppu: 412 + k * 18, dist: 7.4, y: 0, at: 1092, blur: 0.03 }), f),
    light: LIGHTS.afternoon,
    shelves: [LOWER, CABINET],
    jars: [{ shape: BIG_JAR, at: [0, 0, 0], label: DOMAIN, hairline: { amount: 1 - tween(f, 7, 18, EASE.inOut), glint: keys(f, [[0, 0.93], [14, 0.66]]) } }],
    marbles: calm([0, 0, 0]),
    dust: 1,
  };
};

const TURN: V3[] = [[0.35, 1, 0.1], [1, 0.25, -0.1], [-0.2, -1, 0.15]];

const heroes = (f: number): Scene => {
  const i = f < HEROES[1] ? 0 : f < HEROES[2] ? 1 : 2;
  const wide = f >= DEAR;
  const k = f - HEROES[i]!;
  const [x, y, z] = HERO_AT[i]!;
  const near = frameOn({ x: x + 0.004, eye: y + 0.06, z, ppu: 1800 + k * 2.4, dist: 3.6, y, at: 800, blur: 0.022, focus: 3.36, cx: 540 });
  const three = frameOn({ x: 0.02, eye: 0.85, z: 0.5, ppu: 640 - tween(f, DEAR, COLD, EASE.out) * 46, dist: 6, y: 0.37, at: 840, blur: 0.03 });
  return {
    cam: hand(wide ? three : near, f, wide ? 0.8 : 0.12),
    light: LIGHTS.afternoon,
    shelves: [LOWER, CABINET],
    jars: [{ shape: BIG_JAR, at: [0, 0, 0], label: DOMAIN }],
    marbles: calm([0, 0, 0], (m, j) => {
      if (j > 2) return m;
      const face = turn([0, 1, 0], wide ? (1 - j) * 0.03 : [0.02, 0, -0.02][j]!);
      if (wide || j !== i) return { ...m, q: face };
      return { ...m, q: qMul(face, turn(TURN[j]!, 2.1 * (1 - tween(f, HEROES[j]! - 12, HEROES[j]! + 11, EASE.out)))) };
    }),
    dust: wide ? 1 : 0.4,
  };
};

const pouring = (f: number) => pour((f - sim.pour.from) / 30);
const TOP = pour(99)[LAST]!.at;

const filling = (f: number): Scene => {
  const quiver = f >= TREMBLE - 20 ? (0.3 + 0.7 * tween(f, TREMBLE, TREMBLE + 26)) * (1 - tween(f, TICK - 12, TICK - 6)) : 0;
  let cam: Cam;
  if (f < SAME) cam = frameOn({ eye: 0.95, ppu: 398 + tween(f, COLD, SAME, EASE.inOut) * 14, dist: 7.4, y: 0, at: 1100, blur: 0.03 });
  else if (f < FINE) cam = orbit(frameOn({ eye: 1.25, ppu: 640, dist: 5.4, y: 0.95, at: 640, blur: 0.03, focus: 4.7 }), 0.86 + (f - SAME) * 0.0016);
  else if (f < TREMBLE) {
    const k = tween(f, FINE, TREMBLE, EASE.inOut);
    cam = orbit(frameOn({ eye: 1.95 + k * 0.45, ppu: 590 + k * 80, dist: 6.2, y: 1.78 + k * 0.42, at: 720, cx: 482 + k * 58, blur: 0.034, focus: 5.5 }), -0.26 + k * 0.36);
  } else if (f < TICK) cam = frameOn({ x: TOP[0] - 0.02, eye: TOP[1] + 0.16, z: TOP[2], ppu: 1560 + (f - TREMBLE) * 2.4, dist: 3.4, y: TOP[1], at: 690, blur: 0.026 });
  else cam = frameOn({ x: 0.1, eye: 1.5, ppu: 560, dist: 6, y: 1.45, at: 780, blur: 0.02, focus: 5.2 });
  return {
    cam: hand(cam, f, f >= TREMBLE ? 0.2 : 0.8),
    light: LIGHTS.afternoon,
    shelves: [LOWER, CABINET],
    jars: [{ shape: BIG_JAR, at: [0, 0, 0], label: DOMAIN, crack: f >= TICK - 1 ? { reach: keys(f, [[TICK - 1, 0.04], [TICK + 1, 0.42], [TICK + 6, 0.5], [BURST, 3.6]], EASE.in), at: CRACK } : undefined }],
    marbles: dress(pouring(f), (m, i) => (i === LAST && quiver ? { ...m, at: [m.at[0] + Math.sin(f * 2.4) * 0.006 * quiver, m.at[1] + Math.abs(Math.sin(f * 1.9)) * 0.004 * quiver, m.at[2] + Math.cos(f * 2.1) * 0.004 * quiver], q: qMul(turn([1, 0, 0.6], Math.sin(f * 2.4) * 0.09 * quiver), m.q) } : m)),
    dust: 1,
  };
};

const CRACK: [number, number] = [0.52, 1.72];
const slow = (f: number) => {
  const t = Math.max(0, f - BURST);
  return (Math.min(t, 5) * 0.55 + Math.max(0, Math.min(t, 47) - 5) * 0.13 + Math.max(0, t - 47) * 0.062) / 30;
};

const shake = (f: number, at: number, amp: number, c: Cam): Cam => {
  const k = f - at;
  if (k < 0 || k > 30) return c;
  const a = amp * Math.exp(-k / 6);
  return { ...c, cx: c.cx + Math.sin(k * 2.3 + 0.7) * a, cy: c.cy + Math.cos(k * 2.9) * a };
};

const bursting = (f: number): Scene => {
  const t = slow(f);
  const wide = f < TOSSED;
  const a = frameOn({ eye: 1.15, ppu: 372 + (f - BURST) * 0.35, dist: 6.6, y: 1.1, at: 760, blur: 0.03 });
  const k = (f - TOSSED) / (ROLL - TOSSED);
  const b = orbit(frameOn({ x: 0, eye: 1.0, z: 1.1, ppu: 520 + k * 40, dist: 4.4, y: 1.05, at: 760, blur: 0.022 }), -0.1 + k * 0.12);
  const fall = Math.max(0, t);
  return {
    cam: shake(f, BURST, 26, hand(wide ? a : b, f, 0.5)),
    light: LIGHTS.afternoon,
    shelves: [LOWER, CABINET],
    jars: [{ shape: BIG_JAR, at: [0, 0, 0], crack: { reach: 4, at: CRACK }, burst: Math.max(t, 0.0001) }],
    papers: ([-1, 1] as const).map((side) => ({
      sheet: DOMAIN.sheet,
      size: [1.6, 0.52] as [number, number],
      curl: 0.95 - fall * 0.6,
      tear: side,
      at: [side * (fall * 1.2 + fall * fall * 5.5), 1.18 + fall * 1.9 - fall * fall * 5.5, 1.007 + fall * 3.0] as V3,
      q: qMul(turn([0, 0, 1], -side * fall * 0.9 - 0.02), qMul(turn([1, 0, 0], -fall * 1.1), turn([0, 1, 0], side * fall * 1.2))),
    })),
    marbles: dress(burst(t)),
    dust: 1,
  };
};

const CLIFF = 2.5;
const PIT = { x: 3.35, y: -4.3 };
const HEAP: Marble[] = Array.from({ length: 30 }, (_, i) => {
  const layer = Math.floor(i / 10);
  const col = i % 5;
  const deep = Math.floor((i % 10) / 5);
  return {
    at: [PIT.x - 0.62 + col * 0.29 + (layer % 2) * 0.09 + random(`hx${i}`) * 0.04, PIT.y - 0.12 + layer * 0.22 + random(`hy${i}`) * 0.05, 0.42 - deep * 0.29 + random(`hz${i}`) * 0.05] as V3,
    r: 0.155,
    q: turn([random(`qa${i}`), 1, random(`qb${i}`)], random(`qc${i}`) * 6),
    style: MARBLES.red[i % 4]!,
    seed: random(`hs${i}`),
  };
});

const losing = (f: number): Scene => {
  const R = 0.25;
  const span = EDGE - ROLL;
  const u = Math.max(0, (f - ROLL) / span);
  const start = 1.45;
  const speed = (CLIFF - start) / span;
  const over = Math.max(0, f - EDGE) / 30;
  const land = 0.47;
  const t = Math.min(over, land);
  const after = Math.max(0, over - land);
  const vx = 1.5;
  const x = over > 0 ? CLIFF + vx * t + 0.05 * (1 - Math.exp(-after * 8)) : start + speed * span * u;
  const floor = PIT.y + 0.69;
  const g = (2 * (R - floor)) / (land * land);
  const y = over > 0 ? Math.max(floor, R - (g / 2) * t * t) + Math.abs(Math.sin(Math.min(after, 0.34) * 9.2)) * 0.12 * Math.exp(-after * 6) : R;
  const spinAt = -(x - (start + (CLIFF - start) * 0.36)) / R;
  const rest = Math.round(-(CLIFF + vx * land - start) / R / 6.283) * 6.283;
  const angle = after > 0 ? rest + (spinAt - rest) * Math.exp(-after * 9) - 0.06 * (1 - Math.exp(-after * 9)) : spinAt;
  const hero: Marble = { at: [x, y, over > 0 ? 0.95 - Math.min(1, over / land) * 0.42 : 0.95], r: R, q: turn([0, 0, 1], angle), style: MARBLES.hero, label: WORDS[0], seed: 0.4 };
  const roll = frameOn({ x: x + 0.12, eye: 0.42, z: 0.95, ppu: 860, dist: 4.4, y: 0.25, at: 800, blur: 0.03 });
  const pit = frameOn({ x: PIT.x, eye: PIT.y + 0.7, z: 0.76, ppu: 588 + tween(f, EDGE + 18, FIX, EASE.out) * 14, dist: 6, y: PIT.y + 0.2, at: 800, blur: 0.02 });
  const cam = mixCam(roll, pit, tween(f, EDGE - 2, EDGE + 15, EASE.inOut));
  const red = tween(f, EDGE - 14, EDGE + 12, EASE.inOut);
  const flare = f >= EDGE + 14 ? Math.exp(-(f - EDGE - 14) / 7) : 0;
  return {
    cam: shake(f, EDGE + 14, 14, hand(cam, f, 0.3)),
    light: { ...mixLight(LIGHTS.afternoon, LIGHTS.alarm, red), lamp: { at: [PIT.x - 0.1, PIT.y + 1.5, 1.7], color: mix3([0.2, 0.01, 0.005], [5.2 + flare * 4, 0.22, 0.1], red) } },
    shelves: [{ ...LOWER, x: [-6, CLIFF] }, { y: PIT.y - 0.38, x: [-2, 9], z: [-2.4, 2.2], thick: 0.4, tone: [0.5, 0.42, 0.4] }],
    jars: [],
    panels: [{ sheet: SPAM, at: [PIT.x, PIT.y - 0.04, 0.72], size: [1.62, 0.66, 0.07], kind: "sign", power: 0.55 + flare }],
    marbles: [hero, ...HEAP, ...dress(burst(9), (m, i) => (i < 3 || Math.abs(m.at[2] - 0.95) < 0.45 || m.at[1] < -0.2 || Math.hypot(m.at[0], m.at[2]) > 9 ? null : m))],
    dust: 0.6,
  };
};

const day = (f: number): Light => {
  const base = LIGHTS.morning;
  const i = DAYS.findLastIndex((d) => f >= d - 8);
  if (i < 0) return { ...base, sun: [-0.8, 0.6, -0.6] };
  const from = DAYS[i]! - 8;
  const to = i < 2 ? DAYS[i + 1]! - 8 : SHELF + 8;
  const k = (f - from) / (to - from);
  const night = i === 2 && k > 0.5 ? 0 : 1 - Math.min(1, Math.min(k + (i === 0 ? 1 : 0), 1 - k) * 7);
  return { ...base, sun: [-0.8 + 1.15 * Math.min(k, i === 2 ? 0.55 : 1), 0.6, -0.6], sunColor: mix3(base.sunColor, [0.8, 0.6, 0.7], night), outside: base.outside * (1 - 0.55 * night), fill: mix3(base.fill, [0.5, 0.5, 0.6], night) };
};

const UNDER = UPPER.y - UPPER.thick;
const littleAt = (f: number): Marble[] =>
  little((f - sim.little.from) / 30).flatMap((b, i) => (b.on && b.at[1] < UNDER - b.r * 0.5 ? [{ at: b.at, q: b.q, r: b.r, style: MARBLES.red[i % 4]!, seed: random(`l${i}`) }] : []));

const good = (label: JarLabel = DOMAIN): Jar => ({ shape: BIG_JAR, at: [0, UP, 0], label });
const upstairs = (away = false) => calm([0, UP, 0], (m, i) => (i < 3 ? { ...m, q: turn([0, 1, 0], (1 - i) * 0.03 + (away ? 3 : 0)) } : m));

const littleJars = (f: number): Jar[] =>
  LITTLE_X.map((x, i) => {
    const at = LANDS[i]!;
    const p = f < at ? 1 - tween(f, at - 9, at, EASE.in) : 0;
    const hop = f > at ? Math.abs(Math.sin((f - at) * 0.55)) * 0.03 * Math.exp(-(f - at) / 4) : 0;
    return { shape: LITTLE_JAR, at: [x, p * 3.2 + hop, 0], label: SMALL[i] };
  });

const TRUCK = (f: number): Cam => {
  const x = keys(f, [[LANDS[1] - 20, LITTLE_X[0]!], [LANDS[1] + 3, LITTLE_X[1]!], [LANDS[2] - 18, LITTLE_X[1]!], [LANDS[2] + 4, LITTLE_X[2]!]]);
  return frameOn({ x, eye: 0.72, ppu: 790, dist: 5.8, y: 0.6, at: 760, blur: 0.034, focus: 5.3 });
};
const TABLEAU = (f: number): Cam => frameOn({ x: 0, eye: 0.95, ppu: 304 + (f - DAYS[0]) * 0.1, dist: 9, y: 0, at: 1066, blur: 0.022 });
const GOOD = (f: number): Cam => frameOn({ x: 0, eye: UP + 0.95, ppu: 408 + (f - SHELF) * 0.16, dist: 7.4, y: UP, at: 1092, blur: 0.03 });

const fixing = (f: number): Scene => {
  const cam = f < DAYS[0] - 8 ? TRUCK(f) : mixCam(TABLEAU(f), GOOD(f), tween(f, SHELF - 4, SHELF + 32, EASE.inOut));
  const thud = LANDS.findLast((l) => f >= l) ?? -99;
  return {
    cam: shake(f, thud, 5, hand(cam, f, 0.5)),
    light: f < SHELF + 8 ? day(f) : LIGHTS.morning,
    shelves: [LOWER, UPPER, CABINET],
    jars: [...littleJars(f), ...(f < DAYS[0] - 8 ? [] : [good()])],
    marbles: [...littleAt(f).map((m, i) => (i < 3 ? { ...m, at: [m.at[0], m.at[1] + littleJars(f)[i]!.at[1], m.at[2]] as V3 } : m)), ...(f < DAYS[0] - 8 ? [] : upstairs())],
    dust: 1,
  };
};

const REPLY_R = 0.43;
const replying = (f: number): Scene => {
  const stop = WROTE - 2;
  const x = 0.02 + 2.5 * (1 - tween(f, LOOK - 6, stop, EASE.out));
  const rock = f > stop - 14 ? Math.sin((f - stop + 14) * 0.24) * 0.05 * Math.exp(-(f - stop + 14) / 16) : 0;
  const cam = frameOn({ x: 0, eye: 0.62, z: 0.95, ppu: 1010 + tween(f, LOOK, PLATE, EASE.inOut) * 40, dist: 4.6, y: REPLY_R, at: 770, blur: 0.036, focus: 4.4 });
  return {
    cam: hand(cam, f, 0.3),
    light: LIGHTS.morning,
    shelves: [LOWER, UPPER, CABINET],
    jars: littleJars(f),
    marbles: [{ at: [x + rock * REPLY_R, REPLY_R, 0.95], r: REPLY_R, q: turn([0, 0, 1], -(x - 0.02) / REPLY_R - rock), style: MARBLES.slip, label: REPLY, seed: 0.3 }, ...littleAt(f)],
    dust: 1,
  };
};

const naming = (f: number): Scene => {
  const k = (f - PLATE) / (OFFER.cut - PLATE);
  const rise = settle(f, PLATE - 4);
  const pins: Panel[] = TICKS.flatMap((at, i) => {
    if (f < at - 2) return [];
    const s = 0.36 * Math.max(0.05, snap(f, at - 2));
    return [{ sheet: PIN, at: [LITTLE_X[i]!, 0.99, 0.6] as V3, size: [s, s, 0.04] as V3, kind: "paper" as const }];
  });
  return {
    cam: hand(frameOn({ x: -0.02 + k * 0.04, eye: 1.0, ppu: 308 + k * 8, dist: 8, y: 0, at: 752, blur: 0.022 }), f, 0.5),
    light: LIGHTS.morning,
    shelves: [LOWER, UPPER, CABINET],
    jars: littleJars(f),
    panels: [{ sheet: BRASS, at: [0, -0.76, 1.05 + (1 - rise) * 0.3], size: [2.42, 0.7, 0.05], kind: "brass", power: keys(f, [[PLATE + 2, -0.2], [PLATE + 34, 1.3]], EASE.inOut) }, ...pins],
    marbles: littleAt(f),
    dust: 1,
  };
};

const offering = (f: number): Scene => {
  const k = tween(f, OFFER.cut, DURATION, EASE.out);
  return {
    cam: hand(frameOn({ x: 0, eye: UP + 1.2, ppu: 562 + k * 10, dist: 7.6, y: UP + 1.0, at: 770, blur: 0.03, focus: 6.7 }), f, 0.6),
    light: LIGHTS.morning,
    shelves: [LOWER, UPPER, CABINET],
    jars: [good(offer(f))],
    marbles: upstairs(true),
    dust: 1,
  };
};

export const sceneAt = (f: number): Scene => {
  if (f < HEROES[0]) return hook(f);
  if (f < COLD) return heroes(f);
  if (f < BURST) return filling(f);
  if (f < ROLL) return bursting(f);
  if (f < FIX) return losing(f);
  if (f < LOOK) return fixing(f);
  if (f < PLATE) return replying(f);
  if (f < OFFER.cut) return naming(f);
  return offering(f);
};

const CUTS = [HEROES[0], HEROES[1], HEROES[2], DEAR, COLD, SAME, FINE, TREMBLE, TICK, BURST, TOSSED, ROLL, FIX, DAYS[0] - 8, LOOK, PLATE, OFFER.cut];
const steady = (frame: number) => {
  const from = CUTS.findLast((c) => frame >= c) ?? 0;
  const to = CUTS.find((c) => frame < c) ?? DURATION;
  return (f: number) => sceneAt(Math.max(from, Math.min(to - 0.01, f)));
};

export const GoodJar: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("marble fonts"));
  useEffect(() => {
    fontsReady.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  if (!ready) return <AbsoluteFill style={{ background: "#120B07" }} />;
  return (
    <AbsoluteFill style={{ background: "#120B07", overflow: "hidden" }}>
      <MarbleStage f={f} scene={steady(f)} samples={f >= BURST && f < ROLL ? 24 : 16} />
      <Vignette strength={0.34} />
      <ShelfCaptions f={f} lines={CAPTIONS} y={f >= FINE && f < TREMBLE ? 860 : f >= PLATE ? 1236 : 1204} />
      <Grain f={f} opacity={0.12} />
    </AbsoluteFill>
  );
};
