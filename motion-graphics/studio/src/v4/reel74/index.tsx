import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { type CamState, deckPoint, type EyeState, type HeadState, HOLE, type Item, LETTER, type SceneState, SortingOffice, Subtitle, type V3 } from "../kits/filter-pro";
import { EASE, Grain, keys, snap, tween, Vignette } from "../kits/premium";
import { PHRASE_SPANS, T, VO_AT } from "./timing";

const DEG = 180 / Math.PI;
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const io = (f: number, a: number, b: number) => tween(f, a, b, EASE.inOut);

const HEAD: HeadState = { x: 0, y: 4.14, z: -0.4, pitch: 4, yaw: 0, roll: 0 };
const CAM: CamState = { at: [0, 2.6, 0], w: 4, pitch: 13, yaw: 0, roll: 0, cy: 738, blur: 2.6, focus: 0 };

const LOOK = {
  calm: { up: 34, low: -44, pupil: 0.3 },
  wide: { up: 62, low: -62, pupil: 0.2 },
  narrow: { up: 9, low: -22, pupil: 0.24 },
  shut: { up: -7, low: -7, pupil: 0.3 },
  happy: { up: 34, low: -12, pupil: 0.38 },
  soft: { up: 24, low: -34, pupil: 0.42 },
};
type Mood = keyof typeof LOOK;

const mood = (f: number, stops: [number, Mood][], dur = 6) => {
  let cur = LOOK[stops[0]![1]];
  for (const [at, m] of stops.slice(1)) {
    const p = tween(f, at, at + dur);
    const to = LOOK[m];
    cur = { up: mix(cur.up, to.up, p), low: mix(cur.low, to.low, p), pupil: mix(cur.pupil, to.pupil, p) };
  }
  return cur;
};

const blink = (f: number, ...ats: number[]) =>
  ats.reduce((m, at) => {
    const t = f - at;
    if (t < 0 || t > 9) return m;
    return Math.max(m, t < 3 ? t / 3 : t < 4.5 ? 1 : 1 - (t - 4.5) / 4.5);
  }, 0);

const camPos = (c: CamState): V3 => {
  const d = (c.w * (1920 / 1080)) / (2 * Math.tan((12 * Math.PI) / 180));
  const p = c.pitch / DEG;
  const y = c.yaw / DEG;
  return [c.at[0] + Math.sin(y) * Math.cos(p) * d, c.at[1] + Math.sin(p) * d, c.at[2] + Math.cos(y) * Math.cos(p) * d];
};

const aim = (h: HeadState, to: V3): [number, number] => {
  const [dx, dy, dz] = [to[0] - h.x, to[1] - h.y, Math.max(2.6, to[2] - h.z)];
  return [Math.atan2(dx, dz) * DEG - h.yaw, Math.max(-27, Math.atan2(dy, Math.hypot(dx, dz)) * DEG + h.pitch)];
};

const gaze = (f: number, stops: [number, [number, number]][], dur = 5): [number, number] => {
  let cur = stops[0]![1];
  for (const [at, to] of stops.slice(1)) {
    const p = tween(f, at, at + dur, EASE.inOut);
    cur = [mix(cur[0], to[0], p), mix(cur[1], to[1], p)];
  }
  return cur;
};

const eyeOf = (g: [number, number], m: { up: number; low: number; pupil: number }, shut = 0, extra: Partial<EyeState> = {}): EyeState => ({
  yaw: g[0],
  pitch: g[1],
  up: mix(m.up + g[1] * 0.28, -7, shut),
  low: mix(m.low + g[1] * 0.22, -7, shut),
  pupil: m.pupil,
  tilt: 0,
  lowTilt: 0,
  glow: 1,
  ...extra,
});

const LIGHT = { key: 3.3, warm: 0.25, fill: 0.85, red: 0, green: 0, spamSign: 0.5, inboxSign: 0.35 };

const drop = (id: string, kind: Item["kind"], side: -1 | 1, s: number, o: { x?: number; rz?: number; from?: number; ink?: number; seal?: number } = {}): Item | null => {
  const edge = HOLE.y + HOLE.h / 2 + 0.28;
  const y0 = 3.4 - s;
  const steer = tween(-y0, -(edge + 1.7), -(edge + 0.05), EASE.inOut);
  const x = mix(o.from ?? 0, side * HOLE.x + (o.x ?? 0), steer);
  const t = Math.max(0, edge - y0);
  const p = Math.min(1, t / 1.5);
  if (t > 5.2) return null;
  return { id, kind, x, y: edge - Math.min(t, 1.05) + Math.max(0, y0 - edge), z: 0.02 - p * p * 0.35 - Math.max(0, t - 0.8) * 1.05, rx: p * p * 1.25, rz: (o.rz ?? 0) - side * Math.sin(steer * Math.PI) * 0.16, ink: o.ink, seal: o.seal };
};

const shakeAt = (f: number, at: number, amp: number, len = 10): V3 => {
  if (f < at || f >= at + len) return [0, 0, 0];
  const k = (1 - (f - at) / len) ** 2 * amp;
  return [(random(`sx${f}`) - 0.5) * k, (random(`sy${f}`) - 0.5) * 2 * k, 0];
};

const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

const base = (f: number): Omit<SceneState, "cam" | "head" | "eye" | "items"> => ({
  f,
  light: LIGHT,
  gate: 0,
  belt: f * 0.02,
  warm: 0,
  papers: [0, 0, 0],
  panel: { rows: [0, 0, 0], toggle: 0 },
  label: { free: 0, start: 0, url: 0, pay: 0 },
});

const stampPress = (f: number, hit: number, x: number, y: number, hold = 3) => {
  const off = hit + hold;
  if (f < hit - 6 || f > off + 14) return undefined;
  const z = f < hit ? mix(0.5, 0.06, Math.min(1, (f - hit + 6) / 6) ** 2) : keys(f, [[hit, 0.06], [off, 0.06], [off + 5, 0.5]], EASE.inOut);
  return { x: x + tween(f, off + 3, off + 14, EASE.in) * 4.6, y, z, rx: 0 };
};

const HOOK_Y = 1.97;

const hook = (f: number): SceneState => {
  const cam: CamState = { ...CAM, at: plus([0, 3.05, 0], shakeAt(f, T.hit, 0.09)), w: 3.62 - f * 0.0025 };
  const nod = Math.sin(Math.PI * tween(f, T.greet + 6, T.greet + 28, EASE.inOut));
  const head = { ...HEAD, pitch: HEAD.pitch + nod * 9, y: HEAD.y - nod * 0.06 };
  const viewer = aim(head, camPos(cam));
  const slide = Math.max(0, f - T.slide);
  return {
    ...base(f),
    cam,
    head,
    eye: eyeOf(gaze(f, [[0, viewer], [T.slide - 1, aim(head, deckPoint(0, -1, 0))]], 6), mood(f, [[0, "calm"], [T.greet + 24, "happy"]]), blink(f, T.greet + 19)),
    items: [{ id: "h", kind: "cold", x: 0, y: HOOK_Y - slide ** 2 * 0.02, z: 0, ink: f >= T.hit ? 1 : 0 }],
    stamp: stampPress(f, T.hit, 0, HOOK_Y, 12),
    runway: true,
    light: { ...LIGHT, red: 0.3 * (1 - tween(f, 8, 30)) },
  };
};

const office = (f: number): SceneState => {
  const t = f - T.wide;
  const cam: CamState = { ...CAM, at: [0, 0.5, 0], w: 7.9 - t * 0.008, pitch: 15, cy: 588 };
  const head = { ...HEAD, y: 2.78, roll: keys(f, [[T.wide, -4], [T.wide + 24, 3]]) };
  const viewer = aim(head, camPos(cam));
  const g = gaze(f, [[0, aim(head, deckPoint(-1.8, 0, 0))], [T.wide + 17, viewer]], 6);
  const env = drop("h", "cold", -1, 2.0 + t * 0.09 + t * t * 0.006, { ink: 1 });
  const red = tween(f, T.wide + 8, T.wide + 16) * (1 - tween(f, T.wide + 24, T.wide + 38));
  return {
    ...base(f),
    cam,
    head,
    eye: eyeOf(g, mood(f, [[0, "calm"], [T.wide + 18, "happy"]]), blink(f, T.wide + 28)),
    items: env ? [env] : [],
    paddle: 0.62,
    light: { ...LIGHT, red, spamSign: 0.6 + red * 0.6, inboxSign: 0.6 },
  };
};

const reading = (f: number): SceneState => {
  const p = io(f, T.confide - 2, T.confide + 18);
  const lift = tween(f, T.letter - 2, T.letter + 12);
  const cam: CamState = { ...CAM, at: [0, mix(2.45, 3.86, p), 0], w: mix(3.96, 2.72, p) - (f - T.letter) * 0.0012, pitch: mix(16, 8, p), cy: 738 };
  const head = { ...HEAD, pitch: mix(15, 3, p), roll: mix(0, -5, p), y: 4.05 };
  const line = (f - T.letter - 8) / 17;
  const row = Math.max(0, Math.floor(line));
  const u = line - row;
  const scan = line < 0 ? -1 : u < 0.82 ? mix(-1, 1, u / 0.82) : mix(1, -1, (u - 0.82) / 0.18);
  const read = aim(head, deckPoint(scan * 1.9, 1.2 - row * 0.35, 0.1));
  const viewer = aim(head, camPos(cam));
  const g = gaze(f, [[0, read], [T.confide - 4, [-30, -4]], [T.confide + 6, [30, -4]], [T.confide + 15, viewer]], 5);
  return {
    ...base(f),
    cam,
    head,
    eye: eyeOf(g, mood(f, [[0, "calm"], [T.confide - 4, "narrow"], [T.confide + 15, "soft"]]), blink(f, T.confide - 4)),
    items: [{ id: "l", kind: "letter", x: 0, y: mix(0.2, 3.02, lift) - tween(f, T.confide - 3, T.confide + 14, EASE.in) * 8, z: 0.02 }],
    runway: true,
    light: { ...LIGHT, key: 3.38 },
  };
};

const lensView = (f: number): SceneState => {
  const up = io(f, T.lens, T.sender + 4);
  const settleP = tween(f, T.sender, T.mark + 30, (v) => v);
  const top = 0.42 + LETTER.h / 2;
  const cam: CamState = { ...CAM, at: deckPoint(0, mix(top - 2.9, top - 0.9, up), 0.05), w: mix(4.6, 3.6, up) - settleP * 0.08, pitch: 6, cy: 760, blur: mix(3, 46, io(f, T.sender - 4, T.mark)), sharp: 0.22 };
  return {
    ...base(f),
    cam,
    head: { ...HEAD, y: 14 },
    eye: eyeOf([0, 0], LOOK.calm),
    items: [{ id: "l", kind: "letter", x: 0, y: 0.42, z: 0.02 }],
    runway: true,
    mark: tween(f, T.mark - 1, T.mark + 8),
    light: { ...LIGHT, key: 3.64, fill: 1.01 },
  };
};

const FLOOD = Array.from({ length: 46 }, (_, i) => ({ x: (random(`fx${i}`) - 0.5) * 1.5, rz: (random(`fr${i}`) - 0.5) * 0.75, lag: random(`fl${i}`), k: i }));

const freshFlood = (f: number): SceneState => {
  const pull = io(f, T.flood - 4, T.flood + 34);
  const cam: CamState = { ...CAM, at: [0, mix(2.72, 2.2, pull), 0], w: mix(3.9, 5.6, pull) - (f - T.fresh) * 0.001, pitch: mix(13, 20, pull), yaw: mix(5, 0, pull) };
  const head = { ...HEAD, pitch: 10, y: HEAD.y + 0.02 + pull * 0.5 };
  const first = aim(head, deckPoint(0, 1.2, 0));
  const dart = aim(head, deckPoint(Math.sin(f * 0.55) * 1.6, 0.8, 0));
  const g = gaze(f, [[0, first], [T.flood + 6, dart], [T.together + 14, aim(head, camPos(cam))]], 5);
  const land = tween(f, T.fresh - 3, T.fresh + 10);
  const items: Item[] = [{ id: "n", kind: "fresh", x: 0, y: mix(4.2, HOOK_Y, land), z: 0.0, rz: mix(0.12, -0.02, land) }];
  FLOOD.forEach(({ x, rz, lag, k }) => {
    const at = T.flood - 2 + k * 1.35 + lag * 3;
    if (f < at) return;
    const p = tween(f, at, at + 16, EASE.out);
    const rest = 1.95 - (k % 9) * 0.58 + lag * 0.35;
    items.push({ id: `f${k}`, kind: "fresh", x: x * 0.8, y: mix(9, rest, p), z: 0.08 + k * 0.03 + (1 - p) * 0.6, rz, rx: (lag - 0.5) * 0.16 });
  });
  return { ...base(f), cam, head, eye: eyeOf(g, mood(f, [[0, "calm"], [T.flood + 4, "wide"], [T.together + 12, "narrow"]]), blink(f, T.together + 10)), items, runway: true, belt: f * 0.02 + pull * (f - T.flood) * 0.12, light: { ...LIGHT, key: 3.38 } };
};

const SIGN_Y = HOLE.y - 0.72;

const dump = (f: number): SceneState => {
  const push = tween(f, T.spam, T.cold, (v) => v);
  const cam: CamState = { ...CAM, at: plus(deckPoint(-HOLE.x, SIGN_Y + 0.12, 0), shakeAt(f, T.spam, 0.13, 12)), w: 3.86 - push * 0.1, pitch: 20, blur: 3 };
  const items: Item[] = [];
  FLOOD.forEach(({ x, rz, lag, k }) => {
    const t = f - T.spam + 9 - k * 0.85;
    if (t < 0) return;
    const it = drop(`d${k}`, "fresh", -1, t * 0.33 + 0.5, { x: x * 0.18, rz: rz * 0.4, from: -HOLE.x + x * 0.5, ink: 1 });
    if (it) items.push({ ...it, z: (it.z ?? 0) + 0.03 + lag * 0.12 + (k % 5) * 0.06 });
  });
  const flash = f < T.spam + 8 ? 1 : 0.72 + 0.06 * Math.sin(f * 0.9);
  return { ...base(f), cam, head: HEAD, eye: eyeOf([0, 0], LOOK.narrow), items, light: { ...LIGHT, key: 1.95, warm: 0.2, fill: 0.58, red: flash, spamSign: 1.15 * flash, inboxSign: 0.1 } };
};

const mainDomain = (f: number): SceneState => {
  const second = f >= T.invoice - 6;
  const cam: CamState = { ...CAM, at: plus([0, 2.72, 0], f < T.invoiceHit ? shakeAt(f, T.coldHit, 0.09) : shakeAt(f, T.invoiceHit, 0.12)), w: 3.78 - (f - T.cold) * 0.0014, yaw: -6 };
  const head = { ...HEAD, pitch: 11, y: HEAD.y + 0.1, roll: keys(f, [[T.invoice, 0], [T.invoice + 12, 4]]) };
  const down = aim(head, deckPoint(0, 1.3, 0));
  const off = aim(head, deckPoint(-2.6, 0, 0));
  const viewer = aim(head, camPos(cam));
  const g = gaze(f, [[0, down], [T.coldHit + 8, viewer], [T.coldHit + 17, off], [T.invoice - 2, down], [T.invoiceHit + 10, viewer]], 5);
  const a = tween(f, T.cold - 3, T.cold + 11);
  const out = tween(f, T.coldHit + 9, T.coldHit + 23, EASE.in);
  const b = tween(f, T.invoice - 6, T.invoice + 7);
  const items: Item[] = [{ id: "c", kind: "cold", x: -out * 4.6, y: mix(4.4, HOOK_Y, a) - out * 0.8, z: Math.sin(Math.min(1, out * 1.6) * Math.PI * 0.5) * 0.45, rz: out * 0.35, ink: f >= T.coldHit ? 1 : 0 }];
  if (second) items.push({ id: "i", kind: "invoice", x: 0, y: mix(4.6, HOOK_Y, b), z: 0.02, rz: mix(-0.1, 0.012, b), ink: f >= T.invoiceHit ? 1 : 0 });
  const red = Math.max(tween(f, T.coldHit, T.coldHit + 4) * (1 - tween(f, T.coldHit + 14, T.coldHit + 26)), tween(f, T.invoiceHit, T.invoiceHit + 4));
  return {
    ...base(f),
    cam,
    head,
    eye: eyeOf(g, mood(f, [[0, "calm"], [T.cold + 14, "narrow"], [T.invoice, "calm"], [T.invoice + 8, "wide"], [T.invoiceHit + 8, "soft"]]), blink(f, T.coldHit + 1, T.invoiceHit)),
    items,
    runway: true,
    stamp: stampPress(f, T.coldHit, 0, HOOK_Y) ?? stampPress(f, T.invoiceHit, 0, HOOK_Y),
    light: { ...LIGHT, key: mix(2.6, 2.1, red), red: red * 0.55, spamSign: 0.8 },
  };
};

const follow = (f: number): SceneState => {
  const t = f - T.follow;
  const it = drop("i", "invoice", -1, 3.1 + t * 0.06 + t * t * 0.0125, { from: -HOLE.x, ink: 1, rz: -0.02 });
  const cam: CamState = { ...CAM, at: deckPoint(-HOLE.x, SIGN_Y + 0.12, 0), w: 3.8 - t * 0.006, pitch: 20 };
  return { ...base(f), cam, head: HEAD, eye: eyeOf([0, 0], LOOK.narrow), items: it ? [it] : [], light: { ...LIGHT, key: 2.3, warm: 0.2, fill: 0.7, red: 0.6, spamSign: 1, inboxSign: 0.1 } };
};

const sorry = (f: number): SceneState => {
  const t = f - T.sorry;
  const cam: CamState = { ...CAM, at: [0, 4.0, 0], w: 3.02 - t * 0.003, pitch: 9, cy: 690 };
  const droop = tween(f, T.sorry - 4, T.sorry + 16);
  const head = { ...HEAD, pitch: 5 + droop * 5, roll: droop * 11, y: HEAD.y + 0.04 - droop * 0.12 };
  const shut = blink(f, T.boss - 4, T.boss + 17);
  const g = gaze(f, [[0, [-20, -17]], [T.boss - 2, aim(head, camPos(cam))]], 6);
  return {
    ...base(f),
    cam,
    head,
    eye: eyeOf(g, LOOK.soft, shut, { tilt: -20 * droop * (1 - shut), lowTilt: 7 * droop * (1 - shut) }),
    items: [],
    runway: true,
    light: { ...LIGHT, key: 2.5, warm: 0.3, red: 0.7 },
  };
};

const TRIO: ["try", "get", "mail"] = ["try", "get", "mail"];
const ROW = 1.52;
const TOP = 2.05;

const dekho = (f: number): SceneState => {
  const t = f - T.dekho;
  const cam: CamState = { ...CAM, at: [0, 3.02, 0], w: 3.66 - t * 0.003, pitch: 11, yaw: 6 };
  const head = { ...HEAD, pitch: 4 - Math.sin(Math.min(1, t / 12) * Math.PI) * 5, roll: mix(8, -3, tween(f, T.dekho, T.dekho + 14)) };
  const g = gaze(f, [[0, aim(head, camPos(cam))], [T.dekho + 15, [4, 34]], [T.list - 9, aim(head, deckPoint(0, 1.4, 0))]], 5);
  const p = tween(f, T.dekho + 14, T.list + 6);
  return {
    ...base(f), runway: true,
    cam,
    head,
    eye: eyeOf(g, mood(f, [[0, "soft"], [T.dekho + 3, "wide"], [T.dekho + 26, "happy"]]), blink(f, T.dekho - 1)),
    items: [{ id: "a", kind: "try", x: 0, y: mix(4.6, HOOK_Y, p) }],
    light: { ...LIGHT, warm: 0.6, key: 3.51, fill: 1.01, inboxSign: 0.7 },
  };
};

const list = (f: number): SceneState => {
  const p = tween(f, T.list, T.papers, (v) => v);
  const cam: CamState = { ...CAM, at: deckPoint(0, TOP - ROW - 0.02, 0.05), w: 3.62 - p * 0.06, pitch: -2, cy: 700, blur: 2.2 };
  const heat = io(f, T.warm - 4, T.warmEnd);
  const items: Item[] = TRIO.map((kind, i) => {
    const at = T.list - 6 + i * 11;
    const q = tween(f, at, at + 18, EASE.out);
    return { id: "t", kind, x: 0, y: mix(TOP + 5.5, TOP - (2 - i) * ROW, q) };
  });
  return {
    ...base(f), runway: true,
    cam,
    head: { ...HEAD, y: 9 },
    eye: eyeOf([0, -30], LOOK.happy),
    items,
    belt: f * 0.01,
    warm: Math.round(heat * 60) / 60,
    light: { ...LIGHT, warm: 0.25 + heat * 0.75, key: 3.25 + heat * 0.1, fill: 0.87 },
  };
};

const papers = (f: number): SceneState => {
  const t = f - T.papers;
  const cam: CamState = { ...CAM, at: [0, 2.74, 0], w: 3.66 - t * 0.002 };
  const head = { ...HEAD, pitch: 11, y: HEAD.y + 0.12, x: 0 };
  const xs = [-1.08, 0, 1.08];
  const at = (i: number) => aim(head, deckPoint(xs[i]! * 1.5, 1.2, 0));
  const g = gaze(f, [[0, at(0)], [T.stamps[1] - 3, at(1)], [T.stamps[2] - 3, at(2)], [T.stamps[2] + 13, aim(head, camPos(cam))]], 4);
  const items: Item[] = (["spf", "dkim", "dmarc"] as const).map((kind, i) => {
    const p = tween(f, T.papers - 6 + i * 3, T.papers + 8 + i * 3);
    const hit = Math.max(0, 1 - Math.abs(f - T.stamps[i]! - 2) / 4);
    return { id: "p", kind, x: xs[i]!, y: mix(4.4, 1.9, p), z: 0.05 + hit * 0.16, rz: (i - 1) * -0.03, rx: 0 };
  });
  return {
    ...base(f), runway: true,
    cam,
    head,
    eye: eyeOf(g, mood(f, [[0, "narrow"], [T.stamps[0], "calm"], [T.stamps[2], "happy"]]), blink(f, T.stamps[2] + 10)),
    items,
    papers: T.stamps.map((s) => tween(f, s, s + 9)) as [number, number, number],
    warm: 1,
    light: { ...LIGHT, warm: 0.6, key: 3.38, fill: 0.90, green: tween(f, T.stamps[2], T.stamps[2] + 8) * 0.12 },
  };
};

const nose = (f: number): SceneState => {
  const t = f - T.nose;
  const cam: CamState = { ...CAM, at: [0, 2.78, 0], w: 3.7 - t * 0.0016, yaw: -5 };
  const shrug = Math.sin(Math.PI * tween(f, T.shrug - 4, T.shrug + 18, EASE.inOut));
  const nod = Math.sin(Math.PI * tween(f, T.nod, T.nod + 14, EASE.inOut));
  const head = { ...HEAD, pitch: 9 + nod * 9, y: HEAD.y + 0.12 + shrug * 0.12, roll: shrug * -9 };
  const down = aim(head, deckPoint(0, 1.3, 0));
  const g = gaze(f, [[0, down], [T.shrug - 6, aim(head, camPos(cam))], [T.nod - 2, down]], 5);
  const p = tween(f, T.nose - 4, T.nose + 9);
  return {
    ...base(f), runway: true,
    cam,
    head,
    eye: eyeOf(g, mood(f, [[0, "calm"], [T.nose + 10, "happy"]]), blink(f, T.shrug - 7, T.nod + 6)),
    items: [{ id: "a", kind: "try", x: 0, y: mix(4.6, HOOK_Y, p), seal: Math.min(1.05, snap(f, T.nose + 12)) * (f >= T.nose + 12 ? 1 : 0) }],
    warm: 1,
    light: { ...LIGHT, warm: 0.6, key: 3.38, fill: 0.90, green: 0.1 },
  };
};

const inbox = (f: number): SceneState => {
  const push = tween(f, T.gate, T.replies, (v) => v);
  const cam: CamState = { ...CAM, at: deckPoint(HOLE.x, SIGN_Y + 0.12, 0), w: 3.9 - push * 0.12, pitch: 20 };
  const open = tween(f, T.gate - 1, T.gate + 8);
  const items: Item[] = [];
  TRIO.forEach((kind, i) => {
    const t = f - T.gate + 1 - i * 7;
    const it = drop("g", kind, 1, 2.7 + t * 0.2, { from: HOLE.x, seal: 1 });
    if (it) items.push(it);
  });
  const g = 0.35 + open * 0.65;
  return { ...base(f), cam, head: HEAD, eye: eyeOf([10, -30], LOOK.happy), items, gate: open, warm: 1, light: { ...LIGHT, key: 2.60, warm: 0.4, fill: 0.72, green: g, inboxSign: 0.4 + open * 0.75, spamSign: 0.08 } };
};

const replies = (f: number): SceneState => {
  const p = tween(f, T.replies, T.panel, (v) => v);
  const cam: CamState = { ...CAM, at: deckPoint(0, TOP - ROW - 0.02, 0.05), w: 3.6 - p * 0.05, pitch: -2, cy: 676, blur: 2.2 };
  const items: Item[] = (["daniel", "priya", "maya"] as const).map((kind, i) => {
    const at = T.replies - 5 + i * 5;
    const q = tween(f, at, at + 12);
    return { id: "r", kind, x: 0, y: mix(TOP - 7.5, TOP - i * ROW, q), rz: (1 - q) * 0.08 };
  });
  return { ...base(f), runway: true, cam, head: { ...HEAD, y: 9 }, eye: eyeOf([0, -30], LOOK.happy), items, belt: -f * 0.03, light: { ...LIGHT, warm: 0.5, key: 3.38, fill: 0.94, green: 0.12, inboxSign: 1 } };
};

const panel = (f: number): SceneState => {
  const p = tween(f, T.panel - 5, T.panel + 9);
  const cam: CamState = { ...CAM, at: deckPoint(0, 1.02, 0.1), w: 3.86 - (f - T.panel) * 0.0016, pitch: 12, cy: 720 };
  return {
    ...base(f), runway: true,
    cam,
    head: { ...HEAD, y: 5.4 },
    eye: eyeOf([0, -30], LOOK.happy),
    items: [{ id: "s", kind: "tablet", x: 0, y: mix(-3.6, 1.02, p), z: 0.02 }],
    panel: { rows: [0, 1, 2].map((i) => Math.min(1, snap(f, T.panel + 7 + i * 5))) as [number, number, number], toggle: Math.min(1, snap(f, T.panel + 24)) },
    light: { ...LIGHT, warm: 0.45, key: 2.86, fill: 0.87 },
  };
};

const parcel = (f: number): SceneState => {
  const lift = tween(f, T.cta - 8, T.cta + 9);
  const drift = tween(f, T.cta, T.cta + 170, (v) => v);
  const cam: CamState = { ...CAM, at: plus(deckPoint(0, 0.2, 1.5), shakeAt(f, T.cta + 5, 0.04, 8)), w: 3.98 - drift * 0.07, pitch: 14, cy: 782, blur: 1.6 };
  const peek = tween(f, T.pay - 6, T.pay + 14);
  const head = { ...HEAD, y: 4.36 - peek * 0.62, z: -2.3, pitch: 8, roll: Math.sin(f / 26) * 1.6 };
  const viewer = aim(head, camPos(cam));
  const g = gaze(f, [[0, aim(head, deckPoint(0, 1, 1))], [T.pay + 8, viewer]], 6);
  const lin = (a: number, b: number) => tween(f, a, b, (v) => v);
  return {
    ...base(f), runway: true,
    cam,
    head,
    eye: eyeOf(g, mood(f, [[0, "calm"], [T.pay, "happy"]]), blink(f, T.pay + 22, T.payEnd + 34)),
    items: [{ id: "p", kind: "parcel", x: 0, y: mix(7.4, 0.22, lift), z: 0 }],
    label: { free: lin(T.cta + 2, T.cta + 11), start: lin(T.start, T.start + 10), url: lin(T.url, T.url + 9), pay: lin(T.pay + 2, T.payEnd - 6) },
    light: { ...LIGHT, warm: 0.1, key: 3.5, fill: 0.95 },
  };
};

const SHOTS: [number, (f: number) => SceneState][] = [
  [0, hook],
  [T.wide, office],
  [T.letter, reading],
  [T.lens, lensView],
  [T.fresh, freshFlood],
  [T.spam, dump],
  [T.cold, mainDomain],
  [T.follow, follow],
  [T.sorry, sorry],
  [T.dekho, dekho],
  [T.list, list],
  [T.papers, papers],
  [T.nose, nose],
  [T.gate, inbox],
  [T.replies, replies],
  [T.panel, panel],
  [T.cta, parcel],
];

const LensRing: React.FC<{ f: number }> = ({ f }) => {
  if (f < T.lens || f >= T.fresh) return null;
  const turn = io(f, T.sender - 4, T.mark) * 34;
  const r = 520;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <radialGradient id="barrel" gradientUnits="userSpaceOnUse" cx={540} cy={760} r={1250}>
          <stop offset={0.4} stopColor="#000" />
          <stop offset={0.43} stopColor="#1B1D23" />
          <stop offset={0.47} stopColor="#07080B" />
          <stop offset={0.52} stopColor="#22252D" />
          <stop offset={0.545} stopColor="#0A0B0F" />
          <stop offset={1} stopColor="#040507" />
        </radialGradient>
        <radialGradient id="edge" gradientUnits="userSpaceOnUse" cx={540} cy={760} r={r}>
          <stop offset={0.8} stopColor="#000" stopOpacity={0} />
          <stop offset={0.94} stopColor="#05060A" stopOpacity={0.35} />
          <stop offset={1} stopColor="#000" stopOpacity={0.92} />
        </radialGradient>
        <mask id="hole">
          <rect width={1080} height={1920} fill="#fff" />
          <circle cx={540} cy={760} r={r} fill="#000" />
        </mask>
      </defs>
      <circle cx={540} cy={760} r={r} fill="url(#edge)" />
      <rect width={1080} height={1920} fill="url(#barrel)" mask="url(#hole)" />
      <circle cx={540} cy={760} r={r - 3} fill="none" stroke="#F0941F" strokeOpacity={0.55} strokeWidth={5} />
      <g transform={`rotate(${turn} 540 760)`}>
        {Array.from({ length: 96 }, (_, i) => (
          <line key={i} x1={540} x2={540} y1={760 - r - 34} y2={760 - r - (i % 8 ? 58 : 78)} stroke={i % 8 ? "#6E7480" : "#F1E6CE"} strokeWidth={i % 8 ? 4 : 7} strokeLinecap="round" transform={`rotate(${i * 3.75} 540 760)`} />
        ))}
      </g>
      <path d="M 180 470 A 460 460 0 0 1 430 316" fill="none" stroke="#fff" strokeOpacity={0.2} strokeWidth={26} strokeLinecap="round" />
    </svg>
  );
};

export const FilterSpeaks: React.FC = () => {
  const f = useCurrentFrame();
  const shot = SHOTS.findLast(([at]) => f >= at)!;
  const caption = PHRASE_SPANS.find((s) => f >= s.from && f < s.to);
  return (
    <AbsoluteFill style={{ background: "#070A11", overflow: "hidden" }}>
      <SortingOffice state={shot[1](f)} />
      <LensRing f={f} />
      <Vignette strength={0.4} />
      {caption && <Subtitle f={f} words={caption.words} voAt={VO_AT} />}
      <Grain f={f} opacity={0.13} />
    </AbsoluteFill>
  );
};
