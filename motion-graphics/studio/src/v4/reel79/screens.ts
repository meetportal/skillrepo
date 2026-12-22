import { CARE, HOOK, INVOICE, MASH, NEST, OFFER, POUR, REPLY, SICK, SIREN, SLEEP, SOOTHE, TREAT } from "./timing";
import { blob, centred, chick, egg, envelope, type Eyes, GRID, hash, heap, HEART, mix, MOON, type Mouth, pet, Px, RAMP, slab, slabWidth, SPARK, text, textWidth, TICK } from "./pixels";

export const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];
const BROOD = [RAMP.blue, RAMP.violet, RAMP.pink];
const INK = "#1D2136";
const RED = "#E0251F";
const GREEN = "#149251";
const BLUE = "#2362C8";
const GROUND = 114;

export type Glass = { back: string; glow: number };

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ramp01 = (f: number, a: number, b: number) => clamp01((f - a) / Math.max(1, b - a));
const out = (k: number) => 1 - (1 - k) ** 3;
const blinks = (f: number, seed = 0) => (f + seed * 23) % 74 < 5;
const heartColors = { "#": "#F0305E" };

const room = (px: Px, o: { wall?: string; floor?: string; window?: string } = {}) => {
  const { wall = "#BFD8C4", floor = "#D9A66B", window = "#7FB4E8" } = o;
  px.rect(0, 0, GRID, GRID, wall);
  const strip = mix(wall, "#FFFFFF", 0.16);
  for (let x = 0; x < GRID; x += 16) px.rect(x, 0, 8, GROUND - 14, strip);
  const y = GROUND - 14;
  px.rect(0, y, GRID, GRID - y, floor);
  px.rect(0, y, GRID, 2, mix(floor, "#3A2010", 0.55));
  px.rect(0, y + 2, GRID, 2, mix(floor, "#FFFFFF", 0.35));
  for (let i = 0; i < 9; i++) px.rect(Math.round(hash(i, 3) * 118), y + 7 + (i % 3) * 7, 10, 1, mix(floor, "#3A2010", 0.26));
  px.panel(5, 34, 24, 28, "#7A4C22", 1);
  px.rect(7, 36, 20, 24, window);
  px.rect(7, 50, 20, 10, mix(window, "#FFFFFF", 0.35));
  px.rect(10, 46, 9, 3, "#FFFFFF");
  px.rect(12, 44, 5, 2, "#FFFFFF");
  px.rect(16, 36, 2, 24, "#7A4C22");
  px.rect(3, 61, 28, 3, "#94602E");
};

const plant = (px: Px, x: number, y: number) => {
  px.panel(x - 7, y - 11, 14, 11, "#7A3A22", 1);
  px.panel(x - 6, y - 10, 12, 9, "#C8643C", 1);
  px.rect(x - 8, y - 13, 16, 4, "#A84E2C");
  for (const [dx, dy, r] of [[-5, -19, 5], [5, -21, 5], [0, -28, 6]] as const) blob(px, x + dx, y + dy, r, r + 2, { line: "#12402C", deep: "#1C6A45", shade: "#25895A", base: "#37A86F", light: "#7FD4A0" });
};

const titled = (px: Px, str: string, fill: string, o: { y?: number; h?: number; color?: string } = {}) => {
  const { y = 5, h = 24, color = "#FFFFFF" } = o;
  px.panel(4, y, GRID - 8, h, mix(fill, "#000000", 0.45), 2);
  px.panel(4, y, GRID - 8, h - 2, fill, 2);
  centred(px, str, GRID / 2, y + 3, color, { s: 2, bold: 1 });
};

const gauge = (px: Px, level: number, f: number) => {
  px.panel(4, 5, GRID - 8, 20, INK, 2);
  text(px, "Pet", 10, 11, "#FFFFFF", { bold: 1 });
  for (let i = 0; i < 8; i++) {
    const on = i < level;
    const over = level > 8 && Math.floor(f / 4) % 2 === 0;
    px.rect(34 + i * 11, 9, 9, 12, on ? (over ? "#FFFFFF" : i < 3 ? "#35C97B" : i < 5 ? "#FFC23D" : "#FF4A3D") : "#4A5070");
  }
};

const sparkle = (px: Px, f: number, from: number, spots: [number, number][], hex: string) =>
  spots.forEach(([x, y], i) => {
    const k = (f - from - i * 5) % 26;
    if (f < from + i * 5) return;
    if (k < 6) px.rect(x + 3, y + 3, 1, 1, hex);
    else if (k < 14) px.art(SPARK, x, y, { "#": hex });
    else if (k < 18) px.rect(x + 2, y + 2, 3, 3, hex);
  });

const hearts = (px: Px, f: number, at: number, list: [number, number, number][]) =>
  list.forEach(([x, y, d]) => {
    const k = f - at - d;
    if (k < 0 || k > 44) return;
    const yy = y - out(k / 44) * 26 + (k < 4 ? 2 : 0);
    if (k > 36 && k % 4 < 2) return;
    px.art([".######.".replace(/#/g, "."), ...HEART], x + Math.round(Math.sin(k / 6) * 2) + 1, yy, { "#": "#7A1030" });
    px.art(HEART, x + Math.round(Math.sin(k / 6) * 2), yy, heartColors);
    px.rect(x + Math.round(Math.sin(k / 6) * 2) + 1, yy + 1, 2, 2, "#FFC2D0");
  });

const BACK = heap(46, 11, GROUND + 6, (r) => (r < 0.5 ? 2 + r * 2 * 34 : 92 + (r - 0.5) * 2 * 34));
const FRONT = heap(16, 23, GRID + 4, (r) => (r < 0.5 ? r * 2 * 26 : 102 + (r - 0.5) * 2 * 26));

const lying = (px: Px, e: { x: number; y: number; a: number }, i: number, lift = 0) => envelope(px, e.x, e.y - lift, 21, 14, e.a, { paper: ["#FFF6E3", "#F3E3C6", "#FFFDF5"][i % 3] });

const overfed = (px: Px, f: number, o: { grow: number; sick: number; piles: number; eyes: Eyes; mouth: Mouth; rain?: boolean; wob?: number; look?: [number, number]; puff?: number }) => {
  const { grow, sick, piles, eyes, mouth, rain = false, wob = 0, look, puff = 0 } = o;
  BACK.slice(0, Math.round(BACK.length * piles)).forEach((e, i) => lying(px, e, i));
  if (rain) {
    for (let i = 0; i < 11; i++) {
      const k = (f * 7 + i * 61) % 168;
      envelope(px, 8 + hash(i + Math.floor((f * 7 + i * 61) / 168) * 11, 5) * 112, k - 20, 21, 14, Math.sin(f / 3 + i) * 0.7);
    }
  }
  const ww = 58 + grow * 32 + wob * 3;
  const hh = 62 + grow * 14 - wob * 3;
  const at = pet(px, { x: 64, y: GROUND + 4, w: ww, h: hh, sick, eyes, mouth, look, arms: grow > 0.6 ? "out" : "down", puff });
  FRONT.slice(0, Math.round(FRONT.length * piles)).forEach((e, i) => lying(px, e, i + 1));
  return at;
};

const hook = (px: Px, f: number): Glass => {
  if (f < HOOK.happy) {
    const k = ramp01(f, HOOK.back, HOOK.happy);
    const bad = 1 - Math.round(k * 5) / 5;
    room(px, { wall: mix("#BFD8C4", "#D8C9A0", bad) });
    overfed(px, f, { grow: bad, sick: bad, piles: bad, eyes: k > 0.7 ? "blink" : "sad", mouth: k > 0.7 ? "chew" : "wavy", wob: k > 0 ? 0 : Math.floor(f / 4) % 2, puff: 2 });
    if (k > 0) {
      for (let i = 0; i < 12; i++) envelope(px, 10 + hash(i, 40) * 108, 100 - k * 150 * (0.6 + hash(i, 41)), 21, 14, k * 3 + i);
      px.shiftRows((y) => (hash(Math.floor(y / 7) + f * 3, 9) > 0.6 ? (hash(Math.floor(y / 7) + f, 10) - 0.5) * 34 : 0));
      if (f % 4 < 2) for (let y = 0; y < GRID; y += 14) px.rect(0, (y + f * 5) % GRID, GRID, 3, "#FFFFFF", 0.8);
    } else titled(px, "Pet kharab", RED);
    return { back: "#E4E6C8", glow: 1 };
  }
  room(px);
  plant(px, 114, GROUND + 2);
  const cheer = f >= HOOK.cheer;
  const t = f - HOOK.happy;
  const land = t < 14 ? Math.sin((t / 14) * Math.PI) * 10 : 0;
  const c = (f - HOOK.cheer) % 16;
  const hop = cheer ? Math.max(0, Math.sin((c / 11) * Math.PI)) * 9 * (c < 11 ? 1 : 0) : land;
  const sq = (cheer && c >= 11) || (t >= 14 && t < 18) ? 4 : hop > 5 ? -3 : cheer ? 0 : Math.floor(f / 10) % 2;
  if (f >= HOOK.name) {
    const p = out(ramp01(f, HOOK.name, HOOK.name + 6));
    titled(px, "willowrig.co", BLUE, { y: -24 + p * 29 });
  }
  pet(px, { x: 64, y: GROUND + 4, w: 60 + sq, h: 66 - sq, hop: Math.round(hop), eyes: cheer ? "happy" : blinks(f) ? "blink" : "open", mouth: cheer ? "open" : "smile", arms: cheer || hop > 2 ? "up" : "down", look: cheer ? [0, 0] : [Math.floor(f / 22) % 2, 0] });
  if (cheer) {
    hearts(px, f, HOOK.cheer, [[14, 70, 0], [104, 62, 4], [20, 52, 16], [100, 80, 20]]);
  }
  return { back: "#E4E6C8", glow: 1 };
};

const treat = (px: Px, f: number): Glass => {
  room(px);
  plant(px, 114, GROUND + 2);
  let eyes: Eyes = blinks(f) ? "blink" : "open";
  let mouth: Mouth = "smile";
  let sq = Math.floor(f / 10) % 2;
  let look: [number, number] = [0, 0];
  let flying: number | undefined;
  TREAT.presses.forEach((p) => {
    const k = f - p;
    if (k >= -8 && k < 13) {
      mouth = "gulp";
      look = [0, -1];
      if (k >= 1) flying = k;
    } else if (k >= 13 && k < 27) {
      mouth = Math.floor(k / 3) % 2 ? "chew" : "tiny";
      eyes = "happy";
      sq = Math.floor(k / 3) % 2 ? 3 : 0;
    }
  });
  const done = f > TREAT.presses[2]! + 24;
  if (done) {
    eyes = "happy";
    mouth = "smile";
  }
  const at = pet(px, { x: 64, y: GROUND + 4, w: 60 + sq, h: 66 - sq, eyes, mouth, look, arms: done ? "belly" : "down" });
  if (flying !== undefined) {
    const k = flying / 12;
    const size = 1 - ramp01(k, 0.7, 1) * 0.55;
    envelope(px, 120 - k * 56, 34 + (at.mouthY - 34) * Math.min(1, k * 1.7) ** 1.6, 27 * size, 18 * size, 0.6 * (1 - k));
  }
  const fed = TREAT.presses.filter((p) => f >= p + 13).length;
  gauge(px, fed, f);
  if (done) hearts(px, f, TREAT.presses[2]! + 24, [[100, 60, 0]]);
  return { back: "#E4E6C8", glow: 1 };
};

const mash = (px: Px, f: number): Glass => {
  const n = MASH.presses.filter((p) => f >= p + 6).length;
  const k = n / MASH.presses.length;
  room(px, { wall: mix("#BFD8C4", "#E8CFA0", k) });
  const falling = MASH.presses.flatMap((p, i) => [0, 1, 2].map((j) => ({ k: (f - p - 1 - j * 2) / 9, x: 22 + hash(i * 3 + j, 61) * 84, s: i + j })));
  overfed(px, f, { grow: Math.round(k * 4) / 10, sick: 0, piles: k * 0.32, eyes: n ? "wide" : "open", mouth: n ? "gulp" : "smile", look: [-1, f < MASH.presses[0]! ? 2 : 0], wob: n ? Math.floor(f / 2) % 2 : 0 });
  falling.forEach((e) => e.k > 0 && e.k < 1 && envelope(px, e.x, -10 + e.k * 112, 24, 16, Math.sin(e.s) * 0.8));
  gauge(px, 3 + n * 0.7, f);
  return { back: "#E4E6C8", glow: 1 };
};

const pour = (px: Px, f: number): Glass => {
  const k = ramp01(f, POUR.cut, POUR.end);
  const g = 0.4 + Math.round(k * 6) / 10;
  room(px, { wall: mix("#E8CFA0", "#F0B27A", k) });
  overfed(px, f, { grow: g, sick: 0, piles: 0.32 + k * 0.68, eyes: "wide", mouth: "gulp", rain: f < POUR.end + 4, wob: Math.floor(f / 2) % 2, puff: 2 });
  gauge(px, 9, f);
  return { back: "#E4E6C8", glow: 1 };
};

const sick = (px: Px, f: number): Glass => {
  const turn = Math.round(ramp01(f, SICK.turn, SICK.turn + 10) * 4) / 4;
  room(px, { wall: mix("#F0B27A", "#CFCB98", turn), window: mix("#7FB4E8", "#8A93A8", turn) });
  const t = f - SICK.cut;
  const burst = f >= SICK.burst;
  const before: Eyes = t < 14 ? "wide" : t < 20 ? "blink" : t < 28 ? "wide" : "sad";
  overfed(px, f, {
    grow: 1 + (burst ? Math.sin((f - SICK.burst) * 0.9) * 0.08 * Math.exp(-(f - SICK.burst) / 12) : 0),
    sick: turn,
    piles: 1,
    eyes: burst ? "dizzy" : before,
    mouth: burst ? "wavy" : f >= SICK.turn ? "chew" : t < 22 ? "chew" : "wavy",
    wob: burst ? Math.floor(f / 4) % 2 : t < 30 ? 0 : Math.floor(f / 6) % 2,
    look: burst ? [0, 0] : t < 14 ? [-1, 0] : t < 28 ? [1, 0] : [0, 0],
    puff: 3,
  });
  if (f >= SICK.turn) titled(px, "Pet kharab", RED);
  if (burst) sparkle(px, f, SICK.burst, [[16, 38], [104, 34], [10, 58]], "#5B8E1E");
  return { back: "#E4E6C8", glow: 1 };
};

const siren = (px: Px, f: number): Glass => {
  const hit = f >= SIREN.hit;
  const on = Math.floor((f - SIREN.cut) / 5) % 2 === 0;
  const base = hit ? "#B5120F" : on ? "#7A0C10" : "#4A070B";
  px.rect(0, 0, GRID, GRID, base);
  const spin = (f - SIREN.cut) * 0.16;
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const a = Math.atan2(y - 78, x - 64) + spin;
      if (((a / (Math.PI / 3)) % 2 + 2) % 2 < 0.8) px.set(x, y, hit ? "#E52A20" : "#C21714");
    }
  }
  const shake = hit ? Math.round(Math.sin((f - SIREN.hit) * 2.4) * 5 * Math.exp(-(f - SIREN.hit) / 6)) : 0;
  if (hit) {
    const wide = slabWidth("SPAM", 6, 4);
    const x = Math.round((GRID - wide) / 2) + shake;
    px.rect(0, 6, GRID, 56, "#5E0508");
    px.rect(0, 7, GRID, 54, on || f < SIREN.hit + 10 ? "#FFFFFF" : "#FFE3DC");
    slab(px, "SPAM", x, 13, 6, 6, 4, RED);
  } else {
    for (let i = 0; i < 2; i++) {
      const lit = (Math.floor(f / 4) + i) % 2 === 0;
      px.panel(14 + i * 64, 22, 36, 26, lit ? "#FFFFFF" : "#FF7A5C", 6);
      px.rect(10 + i * 64, 48, 44, 6, "#2A0608");
    }
  }
  pet(px, { x: 64 - shake, y: 138, w: 84, h: 70, sick: 1, eyes: "cross", mouth: "wail", tag: false, arms: "out", puff: 2 });
  return { back: "#FFD2C8", glow: hit ? 1.25 : on ? 1.1 : 0.8 };
};

const paper = (px: Px, x: number, y: number, o: { stamped?: number; worry?: boolean; f: number; small?: boolean }) => {
  px.rect(x + 3, y + 3, 88, 84, "#2A0A0C", 0.5);
  px.rect(x, y, 88, 84, "#4A3326");
  px.rect(x + 1, y + 1, 86, 82, "#FFFDF6");
  px.rect(x + 1, y + 1, 86, 25, BLUE);
  text(px, "Invoice", x + 9, y + 6, "#FFFFFF", { s: 2, bold: 1 });
  if (o.small) return;
  const c = { "#": "#231018", W: "#FFFFFF" };
  const eye = ["..####..", ".######.", "##WW####", "##WW####", "########", "########", "########", "###bb###", ".######.", "..####.."];
  for (const ex of [18, 60]) px.art(eye, x + ex, y + 33, { ...c, b: "#6E7FA8" });
  if (o.worry) {
    px.art([".....###", "...###..", ".###....", "##......"], x + 16, y + 28, c);
    px.art(["###.....", "..###...", "....###.", "......##"], x + 62, y + 28, c);
  }
  px.art(o.worry ? ["...######...", ".####..####.", "###......###", "##........##"] : ["##........##", "###......###", ".####..####.", "...######..."], x + 37, y + 42, c);
  for (const [row, len] of [[59, 60], [66, 48], [73, 66]] as const) px.rect(x + 11, y + row, len, 3, "#C6BDA8");
};

const invoice = (px: Px, f: number): Glass => {
  const stamped = f >= INVOICE.stamp;
  px.rect(0, 0, GRID, GRID, stamped ? "#A3100F" : "#5A1218");
  for (let x = -GRID; x < GRID; x += 24) for (let y = 0; y < GRID; y++) px.rect(x + y + ((f - INVOICE.cut) % 24), y, 10, 1, stamped ? "#BF1A17" : "#6B1A20");
  const at = f - INVOICE.cut;
  const inK = out(ramp01(f, INVOICE.cut - 4, INVOICE.cut + 12));
  const bob = at > 16 && !stamped ? Math.floor(f / 6) % 2 : 0;
  const fall = f >= INVOICE.drop ? (f - INVOICE.drop) ** 2 * 0.62 : 0;
  const extra = out(ramp01(f, INVOICE.land - 2, INVOICE.land + 9));
  paper(px, 30 + (1 - extra) * 110, 8 + bob + Math.max(0, fall * 0.8), { f, small: true });
  paper(px, 25 + (1 - extra) * 110, 16 + (1 - bob) + Math.max(0, fall * 0.9), { f, small: true });
  const shake = stamped ? Math.round(Math.sin((f - INVOICE.stamp) * 2.2) * 4 * Math.exp(-(f - INVOICE.stamp) / 5)) : 0;
  const py = 25 + bob + fall;
  paper(px, 19 - (1 - inK) * 120 + shake, py, { f, worry: f >= INVOICE.land + 12 });
  if (stamped) {
    const k = f - INVOICE.stamp;
    const s = k < 2 ? 5 : 4;
    const wide = slabWidth("SPAM", s, 4);
    const [bw, bh] = [wide + 16, 7 * s + 16];
    const bx = Math.round(63 - bw / 2) + shake;
    const by = Math.round(py + 52 - bh / 2);
    px.rect(bx + 3, by + 3, bw, bh, "#2A0A0C", 0.5);
    px.rect(bx, by, bw, bh, "#FFFFFF");
    px.rect(bx + 3, by + 3, bw - 6, bh - 6, RED);
    slab(px, "SPAM", bx + 8, by + 8, s, s, 4, "#FFFFFF");
  }
  return { back: "#FFD2C8", glow: stamped ? 1.15 : 0.92 };
};

const soothe = (px: Px, f: number): Glass => {
  const step = SOOTHE.steps.filter((s) => f >= s).length / SOOTHE.steps.length;
  room(px, { wall: mix("#8FA3B4", "#BFD8C4", step), floor: mix("#9A8068", "#D9A66B", step), window: mix("#54627F", "#7FB4E8", step) });
  plant(px, 116, GROUND + 2);
  const pressed = f >= SOOTHE.press;
  const calm = step >= 0.4;
  const last = SOOTHE.steps[SOOTHE.steps.length - 1]!;
  const sob = !calm && Math.floor(f / 4) % 2 ? 1 : 0;
  const pop = SOOTHE.steps.some((s) => f >= s && f < s + 4) ? 5 : 0;
  const at = pet(px, { x: 64, y: GROUND + 4, w: 90 - step * 30 - pop + sob * 2, h: 76 - step * 10 + pop - sob * 2, sick: 1 - step, eyes: step >= 1 ? (f > last + 8 ? "happy" : "open") : calm ? (blinks(f) ? "blink" : "open") : "sad", mouth: step >= 1 ? "smile" : calm ? "tiny" : pressed ? "frown" : "wail", arms: step >= 1 ? "belly" : "down", puff: Math.round(2 - step * 2) });
  if (!calm) {
    for (const s of [-1, 1]) {
      const x = 64 + s * (at.gap + 1);
      for (let i = 0; i < 4; i++) {
        const k = ((f * 2 + i * 12 + (s > 0 ? 6 : 0)) % 48) / 48;
        px.art(["..#...", ".###..", "#W###.", "#W####", "######", ".####."], x + s * (4 + k * 15) - 3, at.faceY + 14 + k * k * 52, { "#": "#3E9DF5", W: "#D8F0FF" });
      }
    }
    const pool = 20 + Math.min(26, (f - SOOTHE.cut) * 0.5);
    for (let i = -pool; i <= pool; i++) for (let j = -3; j <= 3; j++) if ((i / pool) ** 2 + (j / 3.4) ** 2 <= 1) px.set(64 + i, GROUND + 8 + j, j < -1 ? "#A6DBFF" : "#58B6FF");
  }
  if (pressed) hearts(px, f, SOOTHE.press, [[12, 64, 0], [106, 58, 5], [18, 44, 14], [100, 78, 22], [110, 44, 32], [10, 82, 36]]);
  return { back: "#E4E6C8", glow: 0.95 + step * 0.07 };
};

const ROW = [42, 84, 126];

const nest = (px: Px, f: number): Glass => {
  const days = NEST.days.filter((d) => f >= d).length;
  ROW.forEach((y, i) => {
    const ramp = BROOD[i]!;
    px.rect(0, y - 42, GRID, 44, mix(ramp.light, "#FFFFFF", 0.45));
    px.rect(0, y - 1, GRID, 3, ramp.line);
    const at = NEST.hatch[i]!;
    const drop = f - NEST.cut - i * 3 + 6;
    const x = 22;
    const g = y - 3;
    const size = 19 + days * 1.9;
    if (f < at) {
      const fall = drop < 6 ? 8 : drop < 9 ? 4 : drop < 11 ? 0 : drop < 14 ? 2 : 0;
      const near = f > at - 16;
      egg(px, x, g - Math.max(0, fall), 30, ramp.base, near ? [-1, 0, 1, 0][Math.floor(f / 2) % 4]! : 0, near ? ramp01(f, at - 12, at - 1) : 0);
    } else {
      const k = f - at;
      const fresh = NEST.days.find((d) => f >= d && f < d + 6);
      const hop = k < 10 ? Math.sin((k / 10) * Math.PI) * 9 : fresh !== undefined ? Math.sin(((f - fresh) / 6) * Math.PI) * 4 : 0;
      chick(px, x, g, size + (k > 10 && k < 13 ? 2 : 0), ramp, { hop: Math.round(hop), wings: hop > 1, eyes: k < 16 || days === 6 ? "happy" : blinks(f, i) ? "blink" : "open" });
      if (k < 12) {
        for (const s of [-1, 1]) {
          const sx = x + s * (6 + k * 1.7);
          const sy = g - 14 - Math.sin((k / 12) * Math.PI) * 13 + k;
          px.art(s < 0 ? ["..####", ".#ooo#", "#oooo#", "#o#o#.", ".#.#.."] : ["####..", "#ooo#.", "#oooo#", ".#o#o#", "..#.#."], sx - 3, sy, { "#": RAMP.egg.line, o: RAMP.egg.base });
        }
      }
    }
    text(px, DOMAINS[i]!, 43, y - 34, INK);
    for (let d = 0; d < 6; d++) {
      const on = d < days;
      const flash = on && f < NEST.days[d]! + 4;
      px.panel(43 + d * 13, y - 20, 11, 11, on ? (flash ? "#FFFFFF" : GREEN) : mix(ramp.light, ramp.line, 0.32), 1);
      if (on && !flash) px.art(TICK, 45 + d * 13, y - 18, { "#": "#FFFFFF" });
    }
  });
  return { back: "#F2F0E0", glow: 1.02 };
};

const sleep = (px: Px, f: number): Glass => {
  px.rect(0, 0, GRID, GRID, "#17204A");
  for (let x = 0; x < GRID; x += 16) px.rect(x, 0, 8, GRID, "#1B2654");
  for (let i = 0; i < 9; i++) if ((Math.floor(f / 9) + i) % 5) px.rect(6 + hash(i, 71) * 116, 32 + hash(i, 72) * 22, 1, 1, "#FFFFFF");
  px.art(MOON, 14, 34, { "#": "#FFE9A6" });
  titled(px, "willowrig.co", BLUE);
  px.rect(0, 120, GRID, 8, "#0F1638");
  px.panel(6, 56, 116, 62, "#3A1F10", 4);
  px.panel(8, 58, 112, 60, "#8A5426", 4);
  px.rect(12, 62, 104, 2, "#B97A40");
  px.panel(22, 62, 84, 32, "#B9C6E8", 6);
  px.panel(23, 62, 82, 29, "#F2F6FF", 6);
  const breath = Math.round((Math.sin((f - SLEEP.cut) * 0.11) + 1) * 1.2);
  pet(px, { x: 64, y: 130, w: 60, h: 66 + breath, eyes: "closed", mouth: "tiny", tag: false, headOnly: true });
  const top = 92 - breath;
  for (let y = top; y < 120; y++) {
    const bulge = Math.round(Math.sqrt(Math.max(0, 1 - ((y - 120) / 34) ** 2)) * 3);
    for (let x = 10 - bulge; x < 118 + bulge; x++) {
      const hem = y < top + 7;
      px.set(x, y, hem ? "#FFFFFF" : (Math.floor((x + 4) / 12) + Math.floor((y - top) / 8)) % 2 ? "#2F66E0" : "#2555C2");
    }
  }
  px.rect(10, top + 7, 108, 1, "#16337C");
  px.rect(0, 120, GRID, 8, "#0F1638");
  px.rect(8, 118, 112, 4, "#5A3216");
  px.rect(4, 112, 6, 14, "#5A3216");
  px.rect(118, 112, 6, 14, "#5A3216");
  for (let i = 0; i < 2; i++) {
    const k = ((f - SLEEP.cut + i * 34 + 16) % 68) / 68;
    if (k < 0.08 || k > 0.92) continue;
    slab(px, "z", 92 + k * 16 + Math.sin(k * 9) * 2, 62 - k * 32, k > 0.35 ? 2 : 1, k > 0.35 ? 2 : 1, 0, "#FFFFFF");
  }
  return { back: "#CDD6F4", glow: 0.98 };
};

const reply = (px: Px, f: number): Glass => {
  const opened = f >= REPLY.open;
  if (!opened) {
    room(px);
    const k = ramp01(f, REPLY.cut, REPLY.open - 6);
    const x = Math.round(150 - out(k) * 86);
    const walking = k < 0.92;
    const st = Math.floor(f / 3) % 2 ? 1 : -1;
    const hop = walking ? (Math.floor(f / 3) % 2 ? 3 : 0) : Math.floor(f / 3) % 2 ? 5 : 0;
    chick(px, x + 20, GROUND + 6, 56, BROOD[0]!, { hop, flip: true, step: walking ? st : 0, wings: !walking });
    envelope(px, x - 33, GROUND - 17 - hop + st, 50, 34, -0.08 + st * 0.03, { seal: GREEN });
    sparkle(px, f, REPLY.cut + 8, [[14, 20], [96, 18], [54, 12]], "#FFFFFF");
    return { back: "#E4E6C8", glow: 1.05 };
  }
  const k = out(ramp01(f, REPLY.open - 1, REPLY.open + 6));
  px.rect(0, 0, GRID, GRID, "#7EDCA6");
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) if ((((Math.atan2(y - 60, x - 64) + (f - REPLY.open) * 0.012) / (Math.PI / 8)) % 2 + 2) % 2 < 1) px.set(x, y, "#9BE8BC");
  const y = Math.round(130 - k * 124);
  px.rect(8, y + 4, 116, 106, "#0B4A2A", 0.5);
  px.panel(4, y, 120, 108, "#0B4A2A", 2);
  px.panel(5, y + 1, 118, 106, "#FFFFFF", 2);
  px.panel(5, y + 1, 118, 27, GREEN, 2);
  text(px, "Priya Nair", 12, y + 7, "#FFFFFF", { s: 2, bold: 1 });
  text(px, "Sure,", 12, y + 36, INK, { s: 2, bold: 1 });
  text(px, "Thursday", 12, y + 58, INK, { s: 2, bold: 1 });
  text(px, "works?", 12, y + 80, INK, { s: 2, bold: 1 });
  const c = (f - REPLY.open) % 14;
  const hop = c < 9 ? Math.sin((c / 9) * Math.PI) * 7 : 0;
  chick(px, 104, 125 + Math.max(0, 12 - (f - REPLY.open)) * 4, 30, BROOD[0]!, { hop: Math.round(hop), wings: hop > 1, eyes: "happy", flip: true });
  hearts(px, f, REPLY.open + 6, [[104, 88, 0], [112, 84, 10]]);
  return { back: "#EAF3DC", glow: 1.1 };
};

const LOGO = ["################", "#..............#", "##............##", "#.##........##.#", "#...##....##...#", "#.....####.....#", "#......##......#", "#..............#", "#..............#", "#..............#", "################"];

const brandRow = (px: Px, y: number, ink: string, mark: string) => {
  const word = "Mailinfra";
  const wide = 30 + textWidth(word, { s: 2, bold: 1 });
  const x = Math.round((GRID - wide) / 2);
  const bold = LOGO.map((r) => [...r]);
  bold.forEach((r, j) => r.forEach((c, i) => c === "#" && px.rect(x + i * 1.5, y + j * 1.5 - 1, 2, 2, mark)));
  text(px, word, x + 30, y, ink, { s: 2, bold: 1 });
};

const care = (px: Px, f: number): Glass => {
  if (f < CARE.boot) {
    px.rect(0, 0, GRID, GRID, f < CARE.clunk ? "#1B2654" : f < CARE.clunk + 2 ? "#FFFFFF" : BLUE);
    if (f < CARE.clunk) centred(px, "...", 64, 8, "#FFFFFF", { s: 4 });
    else if (f >= CARE.clunk + 2) LOGO.forEach((row, j) => [...row].forEach((c, i) => c === "#" && px.rect(24 + i * 5, 48 + j * 5, 5, 5, "#FFFFFF")));
    return { back: "#C9D6F2", glow: f < CARE.clunk ? 0.75 : 1.2 };
  }
  px.rect(0, 0, GRID, GRID, "#F4F7FF");
  px.rect(0, 0, GRID, 27, BLUE);
  brandRow(px, 7, "#FFFFFF", "#FFFFFF");
  DOMAINS.forEach((d, i) => {
    const y = 29 + i * 33;
    const ramp = BROOD[i]!;
    const at = CARE.rows[i]!;
    px.rect(0, y, GRID, 31, mix(ramp.light, "#FFFFFF", 0.35));
    px.rect(0, y + 31, GRID, 2, "#C4CFE8");
    const hop = f >= at && f < at + 8 ? Math.sin(((f - at) / 8) * Math.PI) * 4 : 0;
    chick(px, 19, y + 28, 23, ramp, { hop: Math.round(hop), wings: hop > 1, eyes: f >= at ? "happy" : "open" });
    text(px, d, 40, y + 4, INK);
    const lit = f >= at;
    px.panel(40, y + 15, 62, 14, lit ? GREEN : mix(ramp.light, ramp.line, 0.32), 2);
    if (lit) px.art(TICK, 45, y + 19, { "#": "#FFFFFF" });
    if (lit) text(px, "Healthy", 56, y + 18, "#FFFFFF", { bold: 1 });
    if (lit) px.art(HEART, 110, y + 18 - (f - at < 5 ? 2 : 0), heartColors);
  });
  return { back: "#EEF2E4", glow: 1.05 };
};

const offer = (px: Px, f: number): Glass => {
  px.rect(0, 0, GRID, GRID, "#FFF7E2");
  px.rect(0, 107, GRID, 21, "#FFC94D");
  px.rect(0, 107, GRID, 1, "#C98A12");
  const pop = (at: number) => (f < at ? undefined : f < at + 2 ? 3 : f < at + 4 ? -1 : 0);
  const a = pop(OFFER.free - 1);
  if (a !== undefined) centred(px, "Free mein", 64, 4 + a, INK, { s: 2, bold: 1, gap: 2 });
  const b = pop(OFFER.start - 1);
  if (b !== undefined) centred(px, "start karo", 64, 22 + b, INK, { s: 2, bold: 1, gap: 2 });
  const c = pop(OFFER.url);
  if (c !== undefined) {
    const press = f >= OFFER.tap && f < OFFER.tap + 7 ? 2 : 0;
    px.panel(4, 41 + c, 120, 26, "#123A80", 3);
    px.panel(4, 41 + c + press, 120, 23, BLUE, 3);
    px.rect(8, 42 + c + press, 112, 1, "#6EA2F2");
    centred(px, "mailinfra.co", 64, 45 + c + press, "#FFFFFF", { s: 2, bold: 1, gap: 2 });
  }
  const d = pop(OFFER.pay - 1);
  if (d !== undefined) centred(px, "Paise tab,", 64, 71 + d, "#0B7A42", { s: 2 });
  const e = pop(OFFER.tab - 1);
  if (e !== undefined) centred(px, "jab kaam kare", 64, 89 + e, "#0B7A42", { s: 2 });
  const dance = (i: number) => {
    const c2 = (f + i * 5) % 15;
    return c2 < 9 ? Math.round(Math.sin((c2 / 9) * Math.PI) * 3) : 0;
  };
  const nod = Math.floor(f / 12) % 2;
  pet(px, { x: 25, y: 138, w: 24, h: 20 + nod, eyes: "happy", mouth: "tiny", tag: false, headOnly: true });
  BROOD.forEach((r, i) => chick(px, 56 + i * 24, 126, 14, r, { hop: dance(i), wings: dance(i) > 1, eyes: "happy" }));
  return { back: "#F6F0DC", glow: 1.05 };
};

export const paintScreen = (px: Px, frame: number): Glass => {
  const f = frame - (frame % 2);
  px.clear();
  if (frame < TREAT.cut) return hook(px, f);
  if (frame < MASH.cut) return treat(px, f);
  if (frame < POUR.cut) return mash(px, f);
  if (frame < SICK.cut) return pour(px, f);
  if (frame < SIREN.cut) return sick(px, f);
  if (frame < INVOICE.cut) return siren(px, f);
  if (frame < SOOTHE.cut) return invoice(px, f);
  if (frame < NEST.cut) return soothe(px, f);
  if (frame < SLEEP.cut) return nest(px, f);
  if (frame < REPLY.cut) return sleep(px, f);
  if (frame < CARE.cut) return reply(px, f);
  if (frame < OFFER.cut) return care(px, f);
  return offer(px, f);
};
