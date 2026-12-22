import { baked, bayer, type C, clamp, type Frame, hash, hex, INK, jolt, Layer, letters, LH, type Light, LW, mix, noise, obj, type Pt, ramp, relight, smooth, text, type TextStyle, textW } from "../kits/pixel-quest-pro";
import * as A from "./art";
import { DURATION, LINES, T, VO_AT, w, wEnd, WORDS } from "./timing";

const world = new Layer(LW, LH);
const ui = new Layer(LW, LH);

const out = (t: number) => 1 - (1 - clamp(t)) ** 3;
const back = (t: number, k = 1.7) => {
  const p = clamp(t) - 1;
  return 1 + (k + 1) * p ** 3 + k * p * p;
};
const io = (t: number) => smooth(0, 1, t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hit = (f: number, at: number, n = 10) => (f >= at && f < at + n ? (1 - (f - at) / n) ** 1.5 : 0);
const blinkAt = (f: number, times: number[]) => times.reduce((m, t) => Math.max(m, f >= t && f < t + 5 ? 1 - Math.abs(f - t - 2) / 3 : 0), 0);
const shakeBy = (f: number, amp: number) => {
  if (amp > 0.3) jolt(world, (hash(f, 1, 60) - 0.5) * 2 * amp, (hash(f, 2, 60) - 0.5) * 2 * amp);
};
const flash = (a: number, c: C) => {
  if (a > 0) world.rect(0, 0, LW, LH, c, a, 0.4);
};

const GOLDS = ["#FFFBE8", "#FFE08A", "#FFB04A"].map(hex);
const HERO_TEXT: TextStyle = { fill: GOLDS, side: hex("#8A2F5A"), outline: INK, ow: 2, hi: hex("#FFFFFF") };
const DUSK: C = [0.96, 0.92, 1.02];

const chasm = (amb: C, y: number, extra: Light[] = []) => relight(world, amb, [{ x: 135, y, r: 190, c: hex("#FF3B34"), p: 0.75, sy: 0.8 }, ...extra]);

const hearts = (n: number, y = 72) => {
  for (let i = 0; i < 3; i++) A.heart(ui, 18 + i * 21, y, i < n);
};

const plateBanner = (l: Layer, y: number, wd: number, ht: number, fill: C, edge: C, glow = 0) => {
  const x = Math.round(135 - wd / 2);
  l.plate(x + 3, y + 4, wd, ht, 5, hex("#0C0820"), 0.75);
  l.plate(x, y, wd, ht, 5, INK);
  l.plate(x + 2, y + 2, wd - 4, ht - 4, 4, edge, 1, glow);
  l.plate(x + 4, y + 4, wd - 8, ht - 8, 3, (_x, py) => mix(fill, INK, ((py - y) / ht) * 0.35), 1, glow * 0.3);
};

const gameOver = (f: number, full: boolean, drop = 1) => {
  const y = Math.round(68 - (1 - drop) * 70 + Math.sin(f * 0.07) * 1);
  for (const x of [48, 222]) obj(world, (s) => s.rect(x, -10, 3, y + 14, hex("#6B4A5C")));
  plateBanner(world, y, 236, 50, hex("#2B1238"), hex("#7A2B4C"), 0.6);
  for (let i = 0; i < 16; i++)
    for (const by of [y + 7, y + 41]) {
      const on = full ? (i + Math.floor(f / 5)) % 2 === 0 : i < 8 && (i + Math.floor(f / 4)) % 2 === 0;
      world.rect(27 + i * 14, by, 3, 3, on ? hex("#FFD27A") : hex("#58304F"), 1, on ? 1 : 0.4);
    }
  const buzz = [1, 1, 1, 1, 0, f % 7 < 4 ? 1 : 0, 0, f % 11 < 3 ? 1 : 0, 0];
  letters(world, "GAME OVER", 135, y + 12, { k: 3, align: "center" }, (i) => {
    const on = full || buzz[i];
    return { st: on ? { fill: ["#FFF1E0", "#FF8A6E", "#F0323C"].map(hex), glow: 1, side: hex("#7E1030"), depth: 2 } : { fill: hex("#6E3350"), side: hex("#1A0C26"), depth: 2, glow: 0.3 } };
  });
};

const spamWord = (y: number, t: number, k = 7) => {
  const st: TextStyle = { k, fill: ["#FF9C86", "#F8404A", "#C21A36", "#7C0C2E"].map(hex), hi: hex("#FFE0D0"), side: hex("#4A0620"), depth: k, outline: hex("#23041A"), ow: 2, glow: 0.7 };
  let x = 135 - textW("SPAM", k) / 2;
  [..."SPAM"].forEach((ch, i) => {
    const wob = Math.round(Math.sin(t * 0.11 + i * 1.1) * 1.4);
    const wd = textW(ch, k);
    text(world, ch, x, y + wob, st);
    for (let j = 0; j < 3; j++) {
      const dx = x + 5 + hash(i, j, 21) * (wd - 10);
      const from = y + wob + 2;
      const len = 5 + ((hash(i, j, 22) * 30 + t * 0.35) % 26);
      world.cap(dx, from, dx, from + len, 2.2, 2.8, hex("#FF6A58"), 1, 0.7);
      world.rect(dx - 1, from + len - 3, 1, 3, hex("#FFE0D0"), 1, 0.8);
    }
    x += wd + k;
  });
};

const plank = (x: number, y: number, rot: number, k = 1) => {
  const p = baked("plank", 38, 9, (l) => {
    l.plate(1, 1, 36, 7, 1.5, (px, py) => (py < 3 ? hex("#D59B73") : (px * 5 + py * 3) % 17 < 2 ? hex("#6B4152") : py > 5 ? hex("#7D4C54") : hex("#AD7360")));
    l.edge({ outline: INK });
  });
  world.spin(p, x, y, rot, k);
};

const hook = (f: number) => {
  const t = f * 0.45;
  A.backdrop(world, { camY: 36, t, tower: false, lake: 330 });
  A.ground(world, [{ a: -40, b: 34, top: 206 }, { a: 238, b: 320, top: 198 }], 0, 0, t);
  obj(world, (s) => {
    s.rect(18, 170, 6, 38, hex("#8A5A58"));
    s.rect(247, 162, 6, 38, hex("#8A5A58"));
    s.cap(21, 178, 40, 226, 1.4, 1.4, hex("#C99566"));
    s.cap(40, 226, 41, 262, 1.4, 1.2, hex("#C99566"));
    s.cap(250, 170, 231, 214, 1.4, 1.4, hex("#C99566"));
    s.cap(231, 214, 230, 250, 1.4, 1.2, hex("#C99566"));
  });
  plank(56, 150 + t * 1.6, 0.6 + t * 0.05);
  plank(222, 226 + t * 1.8, -0.9 - t * 0.04);
  plank(212, 134 + t * 1.2, 0.3 + t * 0.06, 0.8);
  spamWord(236, t, 6);
  A.slime(world, 293, t * 2, { bump: (x) => 9 * Math.exp(-(((x - 135) / 26) ** 2)) });
  A.spray(world, 24, 292, 8 + t * 0.7, 5, 9, 4.6);
  A.spray(world, 246, 292, 10 + t * 0.7, 6, 9, 4.6);
  A.hero(world, { x: 138, y: 229 + f * 0.36, s: 1.7, rot: 0.2 - f * 0.006, t: f * 1.4, mood: "wide", mouth: "o", brow: 1, look: -0.2, up: 1, air: 1, wind: 1.85, hands: [[-46, -52 + Math.sin(f * 0.9) * 5], [46, -56 - Math.sin(f * 0.9) * 5]] });
  chasm([0.95, 0.88, 0.98], 350);
  gameOver(f, false);
};

const startScreen = (f: number) => {
  const t = f;
  const press = hit(f, T.press, 8);
  A.backdrop(world, { t, towerX: 243, towerUp: 88, camX: (f - T.menu) * 0.18 });
  A.tree(world, 22, 270, t, 1.05, 4);
  A.ground(world, [{ a: -60, b: 196, top: 268 }], 0, 0, t);
  A.tuft(world, 62, 270, t, 3, hex("#FFB9A0"));
  A.tuft(world, 172, 270, t, 6);
  const jf = f - T.press - 1;
  const air = jf > 0 && jf < 16 ? Math.sin((jf / 16) * Math.PI) : 0;
  const land = hit(f, T.press + 17, 8);
  A.shadow(world, 116, 269, 34 - air * 12);
  A.hero(world, { x: 114, y: 268 - air * 24, s: 1.42, t, sqx: 1 + land * 0.12 + press * 0.08, sqy: 1 - land * 0.14 - press * 0.1, look: f > T.title[0] ? 1 : 0.3, up: f > T.title[0] ? -0.7 : 0, mood: jf > 0 && jf < 18 ? "happy" : "open", mouth: jf > 0 ? "grin" : "smile", air, wind: 0.55, blink: blinkAt(f, [T.title[2] + 14]), hands: jf > 0 && jf < 18 ? [[-44, -46], [44, -50]] : undefined });
  A.dust(world, 114, 268, f - T.press - 17, 2);
  A.slime(world, 352, t, { behind: true });
  A.fern(world, 14, 486, t, 1.5, 2);
  A.fern(world, 262, 492, t, 1.2, 5);
  relight(world, DUSK, [{ x: 40, y: 190, r: 200, c: hex("#FFC27A"), p: 0.16 }, { x: 240, y: 380, r: 120, c: hex("#FF3B34"), p: 0.5 }]);
  if (f < T.title[0]) {
    const on = press > 0.2 || f % 12 < 8;
    const y = 82 + Math.round(press * 5);
    ui.plate(18, y + 9, 234, 56, 7, hex("#0C0820"), 0.55);
    ui.plate(18, y, 234, 58, 7, INK);
    ui.plate(20, y + 2, 230, 54, 6, hex("#FFF0C2"));
    ui.plate(22, y + 4, 226, 50, 5, (_x, py) => ramp(["#FFD468", "#FFB03F", "#E9782F"].map(hex), (py - y) / 58, _x, py, 0.3));
    text(ui, "New game", 142, y + 14, { k: 3, align: "center", fill: hex("#2A1740") });
    if (on) text(ui, ">", 29, y + 19, { k: 2, fill: hex("#2A1740") });
    flash(clamp(1 - (f - T.menu) / 4) * 0.8, hex("#FFF6E0"));
    if (f - T.menu < 2) ui.rect(0, 0, LW, LH, hex("#FFF6E0"), 0.25);
    return;
  }
  const words: [string, number, number, number, number][] = [
    ["Reach", 135, 70, 4, T.title[0]],
    ["the", 80, 122, 3, T.title[1]],
    ["inbox", 164, 122, 3, T.title[2]],
  ];
  for (const [s, x, y, k, at] of words) {
    if (f < at) continue;
    const p = back((f - at) / 9, k === 4 ? 2 : 1.3);
    text(ui, s, x, y + (1 - p) * (k === 4 ? -46 : 30), { ...HERO_TEXT, k, depth: k, align: "center" });
  }
  shakeBy(f, hit(f, T.title[0] + 4, 7) * 2 + hit(f, T.title[2] + 4, 8) * 3);
};

const BR = { a: 196, b: 510, cut: 338 };
const heaveX = (f: number) => {
  const q = clamp((f - T.drag) / 15, 0, 8.4);
  const k = Math.floor(q);
  return 84 + 38 * (k + out(clamp((q - k) * 1.35)));
};
const bridgeY = (x: number, load: number, f: number) => {
  if (x < BR.a || x > BR.b) return 268;
  const u = (x - BR.a) / (BR.b - BR.a);
  const creak = f < T.crack ? Math.sin(f * 0.5) * 0.8 : Math.sin(f * 0.9) * 1.4;
  return 268 + 4 * u * (1 - u) * (7 + 13 * Math.exp(-(((x - load) / 90) ** 2)) + creak) + (f >= T.crack ? 4 * u * (1 - u) * 6 : 0);
};

const drag = (f: number) => {
  const broke = f - T.snap;
  const t = f;
  const hx = heaveX(Math.min(f, T.crack - 8));
  const flow = 84 + 38 * clamp((Math.min(f, T.crack - 8) - T.drag) / 15, 0, 8.4);
  const screen = 226;
  const camX = Math.round(flow + 16 - screen);
  const fall = Math.max(0, broke - 1);
  const camY = Math.round(broke > 14 ? (broke - 14) ** 2 * 0.26 : 0);
  const sackX = hx - 114;
  const jelly = hit(f, T.drag + Math.floor(Math.max(0, f - T.drag) / 15) * 15 + 4, 11) * (f < T.crack ? 1 : 0) + hit(f, T.crack + 2, 14) * 1.6;
  A.backdrop(world, { camX: camX + 60, camY: camY * 0.5, t, towerX: 262, lake: 470 });
  A.ground(world, [{ a: -400, b: BR.a, top: 268 }, { a: BR.b, b: 900, top: 268 }], camX, camY, t);
  A.tree(world, 40 - camX - 100, 270 - camY, t, 1.2, 8);
  const S = (x: number) => x - camX;
  const lean = (x: number) => (broke >= 0 ? Math.max(0, broke - Math.abs(x - BR.cut) * 0.045) : 0);
  const by = (x: number) => bridgeY(x, sackX, f) + 0.5 * lean(x) ** 2 * 1.0;
  obj(world, (s) => {
    for (const px of [BR.a - 6, BR.b + 2]) {
      s.rect(S(px), 228 - camY, 7, 44, hex("#8A5A58"));
      s.rect(S(px) - 1, 226 - camY, 9, 4, hex("#C98A6A"));
    }
  });
  obj(world, (s) => {
    for (let x = BR.a; x < BR.b; x += 4) {
      if (broke >= 0 && Math.abs(x - BR.cut) < 6 + broke * 5) continue;
      const off = broke >= 0 ? (1 - Math.abs(x - BR.cut) / 170) * broke * broke * 0.35 : 0;
      s.cap(S(x), bridgeY(x, sackX, f) - 36 + off - camY, S(x + 4), bridgeY(x + 4, sackX, f) - 36 + off - camY, 1.3, 1.3, hex("#D9A878"));
      if ((x - BR.a) % 28 === 0) s.cap(S(x), bridgeY(x, sackX, f) - 36 + off - camY, S(x), bridgeY(x, sackX, f) + off - camY, 0.9, 0.9, hex("#A9775F"));
    }
  }, { rimA: 0.2 });
  for (let i = 0, x = BR.a + 6; x < BR.b; x += 12, i++) {
    const gone = f >= T.crack && i === 9 ? f - T.crack : f >= T.ohNo && i === 11 ? f - T.ohNo : 0;
    const rot = gone ? gone * 0.13 : lean(x) * (hash(i, 3) - 0.5) * 0.25;
    const y = by(x) + (gone ? gone * gone * 0.4 : 0) - camY;
    const p = baked("deck", 14, 9, (l) => {
      l.plate(1, 1, 12, 7, 1, (px, py) => (py < 3 ? hex("#E0A67A") : py > 5 ? hex("#6B4152") : (px + py) % 7 === 0 ? hex("#7D4C54") : hex("#AD7360")));
      l.edge({ outline: INK });
    });
    world.spin(p, S(x), y + 4, rot);
  }
  const sy = bridgeY(sackX, sackX, f) + 0.55 * fall * fall - camY + hit(f, T.crack, 8) * 3;
  const late = Math.max(0, broke - 16);
  const heroFeet = (broke >= 0 ? bridgeY(hx, sackX, T.snap) : bridgeY(hx, sackX, f)) + 0.62 * late * late - camY - (broke >= 0 ? 3 : 0);
  const neck: Pt = [S(sackX) + 52, sy - 112];
  const pull = f < T.crack - 8;
  const q = ((f - T.drag) % 15) / 15;
  const grip: Pt = [S(hx) - 33, heroFeet - 39];
  if (sy < 520) A.sack(world, S(sackX), sy, t, { jelly, lift: 0 });
  if (broke > 0) A.ground(world, [{ a: -400, b: BR.a, top: 268 }], camX, camY, t);
  obj(world, (s) => {
    const midX = (neck[0] + grip[0]) / 2;
    const midY = (neck[1] + grip[1]) / 2 + (pull ? 5 * (1 - out(q * 2)) : 9);
    s.cap(neck[0], neck[1], midX, midY, 2, 2, hex("#E0B07C"));
    s.cap(midX, midY, grip[0], grip[1], 2, 2, hex("#C08A66"));
  });
  const strain = pull ? out(q * 2.4) * (1 - q * 0.6) : 0;
  const cam = f >= T.ohNo && broke < 0;
  A.hero(world, {
    x: S(hx) + 7,
    y: heroFeet,
    s: 1.06,
    t,
    rot: pull ? 0.1 + strain * 0.14 : late ? -late * 0.05 : 0,
    sqx: pull ? 1 + strain * 0.05 : 1,
    sqy: pull ? 1 - strain * 0.07 : broke >= 0 && !late ? 1.05 : 1,
    look: pull ? 0.8 : cam || broke >= 0 ? 0 : f < T.crack + 6 ? 0.6 : -1,
    up: pull ? 0 : cam ? 0 : f < T.crack + 6 ? 0 : 1,
    mood: pull ? (strain > 0.45 ? "squeeze" : "open") : "wide",
    mouth: pull ? (f > w(14) ? "grin" : strain > 0.45 ? "wobble" : "smile") : cam ? "wobble" : "o",
    brow: pull ? 0 : 1,
    walk: pull ? ((f - T.drag) / 15) * Math.PI : broke >= 0 && !late ? f * 1.7 : null,
    air: late ? 1 : 0,
    wind: pull ? 0.6 : late ? 1.8 : 0.35,
    blink: cam ? blinkAt(f, [T.ohNo + 3]) : 0,
    hands: late ? [[-42, -70], [44, -74]] : [[-38, -36], pull ? [40, -30 - strain * 8] : null],
  });
  if (f < T.crack) {
    const kick = Math.floor((f - T.drag) / 15) * 15 + T.drag;
    A.dust(world, S(hx) - 14, heroFeet, f - kick - 2, kick, hex("#CFA0A0"), 5, 0.8);
    A.dust(world, S(sackX) - 60, sy, f - kick - 3, kick + 1, hex("#CFA0A0"), 7, 1.1);
  }
  A.slime(world, 362 - camY * 1.25, t, { behind: true, cam: camX, bump: (x) => (f > T.crack ? 8 * smooth(T.crack, T.snap, f) * Math.exp(-(((x - S(sackX + 60)) / 50) ** 2)) : 0) });
  if (f < T.crack - 30) A.fern(world, 250 - (f - T.drag) * 2.2, 490, t, 1.3, 7);
  A.fern(world, 520 - (f - T.drag) * 2.4, 492, t, 1.4, 11);
  relight(world, DUSK, [{ x: 30, y: 180, r: 210, c: hex("#FFC27A"), p: 0.14 }, { x: 150, y: 420 - camY, r: 200, c: hex("#FF3B34"), p: f > T.crack ? 0.95 : 0.6 }]);
  shakeBy(f, hit(f, T.crack, 9) * 4 + hit(f, T.ohNo, 7) * 2 + hit(f, T.snap, 14) * 7);
  hearts(3);
};

const pit = (f: number) => {
  const t = f;
  const land = T.pit;
  const freeze = f >= T.spam + 5 && f < T.spam + 8 ? T.spam + 5 : f;
  const rise = back((freeze - T.spam + 2) / 9, 2.4);
  A.backdrop(world, { camY: 90, t, tower: false, lake: 300 });
  A.ground(world, [{ a: -60, b: 24, top: 60 }, { a: 248, b: 340, top: 84 }], 0, 0, t);
  obj(world, (s) => {
    s.cap(22, 70, 40, 128, 1.4, 1.4, hex("#C99566"));
    s.cap(40, 128, 38 + Math.sin(t * 0.1) * 3, 176, 1.4, 1.2, hex("#C99566"));
  });
  const surface = 256;
  if (f >= T.spam - 2) spamWord(Math.round(lerp(270, 164, rise)), t, 7);
  if (f < land + 5) A.hero(world, { x: 150, y: 300 + (f - land) * 14, s: 1.3, rot: 0.5, t, mood: "squeeze", mouth: "o", air: 1, wind: 1.9, hands: [[-42, -70], [44, -74]] });
  A.slime(world, surface, t, { bump: (x) => 26 * hit(f, land, 14) * Math.sin(Math.abs(x - 135) * 0.09 - (f - land) * 0.6) * Math.exp(-(((x - 135) / 90) ** 2)) });
  A.spray(world, 135, surface, f - land, 9, 46, 9.5);
  A.spray(world, 60, surface, f - T.spam, 14, 18, 7);
  A.spray(world, 212, surface, f - T.spam, 15, 18, 7);
  plank(44, surface + 6 + Math.sin(t * 0.1) * 2, 0.12 + Math.sin(t * 0.07) * 0.1);
  plank(238, surface + 12 + Math.sin(t * 0.09) * 2, -0.2 + Math.sin(t * 0.06) * 0.1);
  const up = f - T.spam - 16;
  if (up > 0) {
    const p = back(up / 10, 2.6);
    const y = 398 - p * 62 + Math.sin(t * 0.1) * 2;
    A.hero(world, { x: 135, y, s: 1.3, t, mood: "wide", mouth: "flat", look: up > 16 ? 0.9 : 0, brow: 0.6, goo: 1, blink: blinkAt(f, [T.spam + 34]), wind: 0.2, clipY: 316, still: true });
    world.fill(74, 304, 200, 324, (x, y) => {
      const e = Math.hypot((x + 0.5 - 135) / 58, (y + 0.5 - 312) / 7);
      if (y < 312) return null;
      return e < 0.8 ? hex("#C21A36") : e < 1 ? hex("#FF8A74") : null;
    }, 1, 0.5);
    A.spray(world, 72, 312, up, 31, 8, 4.6);
    A.spray(world, 198, 312, up, 32, 8, 4.6);
  }
  relight(world, [0.9, 0.78, 0.94], [{ x: 135, y: 300, r: 210, c: hex("#FF4038"), p: 0.55, sy: 0.9 }]);
  flash(hit(f, T.spam + 3, 4) * 0.4, hex("#FFD0C0"));
  shakeBy(f, hit(f, land, 10) * 5 + hit(f, T.spam + 3, 16) * 8);
  hearts(f > T.spam + 8 ? 2 : 3);
};

const invoice = (f: number) => {
  const t = f;
  const q = (f - T.invoice) / (T.unfair - T.invoice);
  const surface = 246;
  A.backdrop(world, { camY: 40, camX: 30 + q * 24, t, tower: false, lake: 260 });
  A.ground(world, [{ a: -60, b: 12, top: 150 }], q * 14, 0, t);
  const d = A.doc("invoice-big", "Invoices", 172, 128, 3, hex("#2C62C8"), 6);
  const dx = lerp(156, 163, io(q));
  const dy = 176 + q * q * 34 + Math.sin(t * 0.12) * 2;
  obj(world, (s) => s.spin(d, dx, dy, Math.sin(t * 0.1) * 0.035 + 0.05 + q * 0.05, 1));
  const reach = Math.sin(clamp((f - T.invoice) / 13 % 1) * Math.PI);
  A.hero(world, { x: 47 - q * 3, y: 274 + Math.sin(t * 0.12) * 2, s: 1.24, t, rot: 0.1 + reach * 0.1, mood: "wide", mouth: "o", brow: 1, look: 1, goo: 0.8, wind: 0.1, hands: [null, [44 + reach * 12, -44 - reach * 6]] });
  A.slime(world, surface, t, { cam: q * 40, bump: (x) => 3 * Math.exp(-(((x - dx) / 60) ** 2)) });
  for (let i = 0; i < 5; i++) {
    const p = ((t + i * 11) % 44) / 44;
    const bx = dx - 60 + i * 30;
    world.ell(bx, surface + 6 - p * 12, 2 + p * 3, 2 + p * 3, (x, y) => (Math.hypot(x + 0.5 - bx, y + 0.5 - surface - 6 + p * 12) > 1 + p * 3 ? hex("#FFB09A") : hex("#E92F3D")), 1, 0.6);
  }
  relight(world, [0.98, 0.93, 1], [{ x: 135, y: 380, r: 190, c: hex("#FF3B34"), p: 0.5, sy: 0.8 }]);
  hearts(2, 70);
};

const sulk = (f: number) => {
  const t = f;
  const surface = 266;
  const over = f < T.retry;
  A.backdrop(world, { camY: 40, camX: 54, t, tower: false, lake: 280 });
  A.ground(world, [{ a: -60, b: 6, top: 140 }], 14, 0, t);
  const fineAt = f - T.fine;
  const sigh = fineAt > 0 && fineAt < 22 ? Math.sin((fineAt / 22) * Math.PI) : 0;
  const ready = f >= T.retry + 4;
  const pop = hit(f, T.again, 9);
  const enter = out((f - T.unfair) / 9);
  const sink = clamp((f - T.unfair - 4) / 56);
  A.hero(world, {
    x: over ? 100 : lerp(100, 135, out((f - T.retry) / 10)),
    y: 292 + (1 - enter) * 14 + sigh * 4,
    s: 2.62,
    t,
    sqx: 1 + sigh * 0.02 + pop * 0.05,
    sqy: 1 - sigh * 0.03 - pop * 0.07,
    mood: ready ? "open" : "flat",
    mouth: ready ? "smile" : "flat",
    brow: ready ? -0.8 : -0.25,
    look: f < T.unfair + 26 ? 0.9 : 0,
    blink: blinkAt(f, [T.unfair + 28, T.fine + 2, T.retry + 1]),
    goo: ready ? 0.45 : 0.9,
    wind: 0.1,
    still: true,
    hands: [[-36, -7], [34, -7]],
  });
  if (sink < 1) {
    const d = A.doc("invoice-small", "Invoices", 62, 58, 1, hex("#2C62C8"), 4);
    obj(world, (s) => s.spin(d, 231, 226 + sink * 78 + Math.sin(t * 0.14) * 1.5, 0.06 + sink * 0.08, 1));
  }
  A.slime(world, surface, t, { cam: 40, bump: (x) => 4 * Math.exp(-(((x - (over ? 100 : 135)) / 80) ** 2)) });
  if (sink > 0.8 && f < T.retry) {
    const p = ((f - T.unfair) % 22) / 22;
    world.ell(232, surface - p * 9, 3 + p * 5, 3 + p * 5, (x, y) => (Math.hypot(x + 0.5 - 232, y + 0.5 - surface + p * 9) > 1.6 + p * 5 ? hex("#FFC0AC") : null), 1, 0.7);
  }
  const lit = f - T.unfair;
  relight(world, over ? [0.93, 0.86, 0.94] : [0.96, 0.92, 1], [
    { x: 135, y: 380, r: 190, c: hex("#FF3B34"), p: 0.5 },
    { x: 135, y: 92, r: 150, c: over ? hex("#FF5A48") : hex("#6CFFB0"), p: 0.24 },
  ]);
  if (over) gameOver(f, lit > 6 || lit % 3 === 0, out(lit / 8));
  else {
    const p = back((f - T.retry) / 8, 2);
    const y = Math.round(68 - (1 - p) * 60 + pop * 5);
    ui.plate(18, y + 8, 234, 54, 7, hex("#0C0820"), 0.6);
    ui.plate(18, y, 234, 56, 7, INK);
    ui.plate(20, y + 2, 230, 52, 6, pop > 0.3 ? A.CREAM : hex("#C9FFDF"));
    ui.plate(22, y + 4, 226, 48, 5, (x, py) => ramp(["#5FEBA4", "#2EBD7C", "#178560"].map(hex), (py - y) / 56, x, py, 0.3));
    text(ui, "Try again", 135, y + 12, { k: 3, align: "center", fill: A.CREAM, side: hex("#0C4A3E"), depth: 3 });
  }
  shakeBy(f, hit(f, T.unfair + 5, 7) * 3 + pop * 2);
};

type Team = { name: string; scarf: readonly [C, C, C]; bg: readonly C[] };
const TEAM: Team[] = [
  { name: "trywillowrig.com", scarf: A.SCARF.teal, bg: ["#0B3A4C", "#0F5D68", "#15857F"].map(hex) },
  { name: "getwillowrig.io", scarf: A.SCARF.amber, bg: ["#7A3418", "#B8581C", "#E88A22"].map(hex) },
  { name: "willowrig.email", scarf: A.SCARF.violet, bg: ["#2A2070", "#45359C", "#6750CC"].map(hex) },
];

const select = (f: number) => {
  const t = f;
  A.bricks(world, 0, LW, 0, LH, 0, A.WALL, 5);
  const lights: Light[] = [];
  TEAM.forEach((m, i) => {
    const at = T.picks[i]!;
    const on = f >= at;
    const y = 103 + i * 63;
    const p = clamp((f - at) / 5);
    const pulse = f >= T.ones + i * 5 && f < T.fire ? hit(f, w(42) + i * 5, 14) : 0;
    obj(world, (s) => {
      s.rect(0, y - 4, LW, 60, (x, py) => ((x + (py < y ? 0 : 1)) % 27 === 0 ? hex("#2D2356") : hex("#614B80")));
    });
    world.rect(0, y, LW, 52, (x, py) => (on && x < p * LW * 1.05 ? ramp(m.bg, clamp(0.9 - (x / LW) * 0.55 - ((py - y) / 52) * 0.35 + pulse * 0.4), x, py, 0.25) : hex((x + py) % 5 === 0 ? "#1D163F" : "#191236")), 1, on ? 0.55 : 0);
    if (on) for (let k = 0; k < 9; k++) world.rect((hash(k, i, 3) * LW + t * 0.35) % LW, y + 4 + ((hash(k, i, 4) * 44 - t * 0.25) % 44 + 44) % 44, 1, 1, m.scarf[0], 0.9, 1);
    world.rect(0, y + 49, LW, 3, on ? m.scarf[1] : hex("#2D2356"), 1, on ? 0.8 : 0);
    const jf = f - at;
    const air = jf >= 0 && jf < 14 ? Math.sin((jf / 14) * Math.PI) : 0;
    const cheer = pulse > 0 ? Math.sin(clamp((f - w(42) - i * 5) / 14) * Math.PI) : 0;
    const land = hit(f, at + 14, 7);
    A.hero(world, { x: 28, y: y + 50 - air * 7 - cheer * 6, s: 0.76, hands: [[-30, -13 - (air + cheer) * 20], [31, -13 - (air + cheer) * 20]], t: t + i * 9, scarf: on ? m.scarf : [hex("#5E5288"), hex("#4A3F74"), hex("#352C5C")], mood: on ? (air || cheer ? "happy" : "open") : "sleepy", mouth: on ? "grin" : "smile", look: 0.4, sqx: 1 + land * 0.1, sqy: 1 - land * 0.12, air: air + cheer, wind: 0.75, blink: blinkAt(f, [at + 40 + i * 6]) });
    text(world, m.name, 61, y + 15, { k: 2, fill: on ? A.CREAM : hex("#8B7DB8"), side: hex("#120B28"), depth: 2, glow: on ? 0.9 : 0 });
    if (on) lights.push({ x: 60, y: y + 26, r: 130, c: m.scarf[0], p: 0.45 * p, sy: 0.5 });
  });
  const all = f >= T.ones;
  A.ground(world, [{ a: -40, b: 320, top: 422 }], 0, 0, t);
  const jaw = f < T.picks[0];
  const nod = all ? hit(f, T.ones + 6, 12) : 0;
  A.shadow(world, 135, 423, 38);
  A.hero(world, { x: 135, y: 423, s: 1.45, t, mood: jaw ? "wide" : all ? "happy" : "wide", mouth: jaw ? "o" : all ? "grin" : "o", up: -1, look: f < T.picks[0] ? 0 : Math.sin(f * 0.2) * 0.3, sqy: 1 - nod * 0.08, sqx: 1 + nod * 0.06, wind: 0.5, hands: all ? [[-42, -58], [42, -62]] : undefined });
  A.fern(world, 8, 492, t, 1.3, 3);
  A.fern(world, 262, 492, t, 1.3, 9);
  relight(world, [0.8, 0.74, 1], [{ x: 30, y: 40, r: 240, c: hex("#FFC27A"), p: 0.3 }, { x: 135, y: 380, r: 120, c: hex("#FFD9A0"), p: 0.4 }, ...lights]);
  const head = all ? "Cold email only" : "Pick a domain";
  const p = back((f - (all ? T.ones : T.select)) / 8, 1.8);
  const y = Math.round(70 - (1 - p) * 40);
  ui.plate(18, y - 3, 234, 28, 5, INK);
  ui.plate(20, y - 1, 230, 24, 4, all ? hex("#1F9E6C") : hex("#4A2F72"));
  ui.rect(24, y - 1, 222, 1, all ? hex("#8CF5C0") : hex("#9A78C8"));
  text(ui, head, 135, y + 1, { k: 2, align: "center", fill: A.CREAM });
  shakeBy(f, T.picks.reduce((m, at) => m + hit(f, at, 5) * 1.6, 0));
};

const warmth = (f: number) => clamp((f - T.warmFrom) / (T.healthy - T.warmFrom));
const EMBER = ["#C8402E", "#F0702E", "#FFB03C", "#FFE27A"].map(hex);
const bar = (l: Layer, x: number, y: number, wd: number, ht: number, v: number, n: number, done: boolean, f: number) => {
  l.plate(x, y, wd, ht, 3, INK);
  l.plate(x + 1, y + 1, wd - 2, ht - 2, 2, hex("#2A1F4C"));
  const cell = (wd - 4) / n;
  for (let i = 0; i < n; i++) {
    const a = clamp(v * n - i);
    if (a <= 0) continue;
    const c = done ? A.GREEN : ramp(EMBER, i / n, 0, 0, 0.49);
    const cw = Math.max(1, Math.round((cell - 1) * a));
    l.rect(x + 2 + Math.round(i * cell), y + 2, cw, ht - 4, (_px, py) => (py < y + 4 ? mix(c, A.CREAM, 0.55) : py > y + ht - 5 ? mix(c, INK, 0.25) : c));
  }
  if (!done && v > 0) l.rect(x + 1 + Math.round(v * (wd - 4)), y + 1, 2, ht - 2, f % 4 < 2 ? A.CREAM : hex("#FFE27A"));
};

const campfire = (f: number) => {
  const t = f;
  const v = warmth(f);
  const done = f >= T.healthy;
  A.backdrop(world, { camX: 220, t, tower: false, camY: 10, sun: -60 });
  A.tree(world, 4, 292, t, 1.5, 12);
  A.tree(world, 268, 292, t, 1.45, 17);
  A.ground(world, [{ a: -60, b: 340, top: 288 }], 0, 0, t);
  A.tuft(world, 72, 290, t, 3);
  A.tuft(world, 196, 290, t, 8);
  const pop = hit(f, T.healthy, 12);
  const cheer = done ? Math.sin(clamp((f - T.healthy) / 12) * Math.PI) : 0;
  const cosy = (i: number) => ({ mood: (done ? "happy" : v > 0.45 ? "sleepy" : "open") as A.Mood, mouth: (done ? "grin" : "smile") as A.Mouth, t: t + i * 13, sit: !done, wind: 0.35, y: 289 - cheer * 9 });
  A.hero(world, { ...cosy(0), x: 42, s: 1.02, scarf: TEAM[0]!.scarf, look: 0.9, hands: [null, [44, -30 + Math.sin(t * 0.15) * 1.5]] });
  A.hero(world, { ...cosy(2), x: 228, s: 1.02, scarf: TEAM[2]!.scarf, look: 0.9, flip: true, hands: [null, [44, -30 + Math.sin(t * 0.13) * 1.5]] });
  A.hero(world, { ...cosy(1), x: 135, y: 262 - cheer * 9, s: 0.92, scarf: TEAM[1]!.scarf, look: 0, hands: done ? [[-42, -50], [42, -50]] : undefined });
  obj(world, (s) => {
    s.cap(112, 293, 158, 286, 4, 4, hex("#6B4152"));
    s.cap(112, 286, 158, 293, 4, 4, hex("#8A5A58"));
    for (let i = 0; i < 7; i++) s.ell(105 + i * 10, 295 + Math.sin(i * 2) * 1.4, 5, 3.4, hex("#7B6A92"));
  });
  A.flame(world, 135, 290, t, 0.7 + v * 0.26);
  const flick = 0.9 + noise(t * 0.4, 1, 5) * 0.25;
  A.fern(world, 14, 492, t, 1.4, 2);
  A.fern(world, 258, 494, t, 1.3, 5);
  relight(world, [0.5, 0.47, 0.72], [
    { x: 135, y: 330, r: 230 * flick, c: hex("#FF9A4C"), p: 0.35 },
    { x: 135, y: 262, r: 190 * flick, c: hex("#FFB45C"), p: 1.05 },
    { x: 135, y: 270, r: 95 * flick, c: hex("#FFD78A"), p: 0.5 },
  ]);
  const p = back((f - T.fire) / 9, 1.4);
  const y = Math.round(66 - (1 - p) * 50);
  ui.plate(17, y + 5, 238, 114, 6, hex("#0C0820"), 0.55);
  ui.plate(16, y, 238, 114, 6, INK);
  ui.plate(18, y + 2, 234, 110, 5, hex("#FFF3DA"));
  ui.plate(18, y + 104, 234, 8, 4, hex("#DDBDAB"));
  A.brand(ui, 28, y + 13, 2, hex("#1A1130"), hex("#2234FF"));
  ui.rect(28, y + 43, 214, 1, hex("#D9BFB2"));
  text(ui, done ? "Healthy" : "Warm-up", 28, y + 52, { k: 2, fill: done ? hex("#128A5C") : hex("#B2412C") });
  if (done) {
    const ck = back((f - T.healthy) / 6, 2);
    ui.ell(228, y + 62, 12 * ck, 12 * ck, hex("#1FA36C"));
    ui.cap(222, y + 62, 226, y + 66, 1.7, 1.7, A.CREAM);
    ui.cap(226, y + 66, 234, y + 57, 1.7, 1.7, A.CREAM);
  }
  bar(ui, 28, y + 80, 214, 20, v, 10, done, f);
  shakeBy(f, pop * 1.5);
};

const STONES = 9;
const GAP = 84;
const stoneX = (i: number) => 44 + i * GAP;
const stoneTop = (i: number, f: number) => 246 + Math.round((hash(i, 2, 31) - 0.5) * 14) + Math.sin(f * 0.06 + i * 1.9) * 1.4;
const hopLen = (k: number) => (k === 0 ? 24 : k === 1 ? 22 : 13);
const TOWER = 900;
const CLIMB_END = stoneX(2 + T.hops.length);

const hopper = (f: number, from: number) => {
  let i = from;
  for (let k = 0; k < T.hops.length; k++) {
    const at = T.hops[k]!;
    const n = hopLen(k);
    if (f < at) break;
    const p = (f - at) / n;
    if (p >= 1) {
      i = from + k + 1;
      continue;
    }
    const e = io(p);
    return { x: lerp(stoneX(from + k), stoneX(from + k + 1), e), y: lerp(stoneTop(from + k, f), stoneTop(from + k + 1, f), e) - Math.sin(p * Math.PI) * (k < 2 ? 34 : 26), air: Math.sin(p * Math.PI), since: 99, p };
  }
  const landed = T.hops.map((at, k) => at + hopLen(k)).filter((x) => x <= f).pop() ?? -99;
  return { x: stoneX(i), y: stoneTop(i, f), air: 0, since: f - landed, p: 0 };
};

const climb = (f: number) => {
  const t = f;
  const up = io((f - T.tower - 9) / 42);
  const lead = keysX(f);
  const camX = Math.round(lerp(lead - 176, TOWER - 135, io((f - T.tower) / 24)));
  const camY = Math.round(-312 * up);
  const S = (x: number) => x - camX;
  const V = (y: number) => y - camY;
  A.backdrop(world, { camX: camX * 0.6 + 200, camY, t, tower: false, cloudLift: up * 16 });
  const tx0 = S(TOWER - 82);
  const tx1 = S(TOWER + 82);
  if (tx0 < LW) {
    A.bricks(world, tx0, tx1, Math.max(0, V(-330)), Math.min(LH, V(300)), camY, A.WALL, 7);
    world.rect(tx0 - 1, 0, 1, LH, INK);
    world.rect(tx0, 0, 2, LH, hex("#F2B196"), 0.75);
    world.rect(tx1, 0, 1, LH, INK);
    for (const [wx, wy] of [
      [-44, 70],
      [38, 128],
      [-30, 180],
      [44, 24],
    ] as const) {
      const X = S(TOWER + wx);
      const Y = V(wy);
      obj(world, (s) => s.plate(X - 11, Y - 20, 22, 36, 9, hex("#2D2356")));
      world.plate(X - 8, Y - 17, 16, 30, 7, hex("#FFD27A"), 1, 1);
      world.rect(X - 1, Y - 17, 2, 30, hex("#2D2356"));
      world.rect(X - 8, Y - 4, 16, 2, hex("#2D2356"));
    }
    obj(world, (s) => {
      for (let i = 0; i < 230; i++) {
        const v = i / 230;
        const Y = V(10 + v * 290);
        const X = tx0 + 4 + noise(v * 9, 2, 90) * 26 + (hash(i, 1, 90) - 0.5) * (8 + v * 26);
        const c = hash(i, 5, 90);
        const wob = Math.sin(t * 0.06 + i) * 0.6;
        s.ell(X + wob, Y, 2 + hash(i, 2, 90) * 1.8, 1.4 + hash(i, 3, 90) * 1.2, hex(c > 0.82 ? "#C6DB75" : c > 0.5 ? "#5BAE62" : c > 0.22 ? "#2C7A62" : "#1B4C5A"));
      }
    }, { rimA: 0.15 });
  }
  const party = [0, 1, 2].map((n) => hopper(f, 2 - n));
  if (camY > -260) {
    const reached = party[0]!;
    for (let i = 0; i < STONES; i++) {
      const X = S(stoneX(i));
      if (X < -60 || X > LW + 60) continue;
      const sits = party.find((h) => !h.air && Math.abs(h.x - stoneX(i)) < 2 && h.since < 10);
      const dip = sits ? Math.sin((sits.since / 10) * Math.PI) * 4 : 0;
      const Y = V(stoneTop(i, f) + dip);
      const on = reached.x >= stoneX(i) - 8 ? 1 : 0;
      A.lantern(world, X + 24, Y + 1, on, t);
      obj(world, (s) =>
        s.fill(X - 36, Y, X + 37, Y + 40, (x, y) => {
          const d = y - Y;
          const half = 35 - d * 0.5 - (hash(Math.floor(y / 4), i) - 0.5) * 5;
          if (Math.abs(x - X) > half) return null;
          if (d < 5 + Math.floor(noise(x * 0.4, i, 3) * 5)) return ramp([hex("#1B4C5A"), hex("#2C7A62"), hex("#5BAE62"), hex("#C6DB75")], 0.95 - d / 9, x, y, 0.3);
          return ramp([hex("#2A1B48"), hex("#573A64"), hex("#8A627A")], clamp(0.8 - (x - X + 30) / 80 - d / 70 + (hash(Math.floor(x / 7), Math.floor(y / 6), i) - 0.5) * 0.4), x, y, 0.35);
        }),
      );
    }
    [2, 1, 0].forEach((n) => {
      const h = party[n]!;
      const m = TEAM[n]!;
      const soft = h.since < 8 ? (1 - h.since / 8) * 0.14 : 0;
      const next = T.hops.find((at) => at > f) ?? 9999;
      const crouch = !h.air && next - f < 7 ? (1 - (next - f) / 7) * 0.14 : 0;
      const slow = f < T.hops[2]!;
      const tip = slow && !h.air ? Math.sin(f * 0.35 + n) * 0.05 : 0;
      const joy = f > T.hops[3]! - 4;
      A.hero(world, { x: S(h.x) - 4, y: V(h.y), s: 1.06, t: t + n * 11, scarf: m.scarf, sqx: 1 + soft + crouch * 0.7 - h.air * 0.04, sqy: 1 - soft - crouch + h.air * 0.05, air: h.air, rot: tip + h.air * 0.07, look: 0.9, up: h.air && slow ? 0.9 : 0, mood: joy ? (h.air ? "happy" : "open") : h.air ? "wide" : "open", mouth: joy ? "grin" : h.air ? "flat" : "smile", wind: 0.45 + h.air * 0.5, brow: slow ? 0.5 : 0, hands: slow || h.air ? [[-46, -38 - tip * 160 - h.air * 8], [46, -38 + tip * 160 - h.air * 8]] : undefined });
      A.dust(world, S(h.x), V(h.y), h.since, Math.round(h.x), hex("#BFD8A0"), 5, 0.7);
    });
    A.slime(world, V(292), t, { cam: camX, b: tx0 < LW ? Math.max(0, tx0) : LW });
    if (tx0 < LW) A.ground(world, [{ a: TOWER - 100, b: TOWER + 400, top: 286 }], camX, camY, t);
  }
  if (up > 0.2) balcony(f, S(TOWER), V(-58));
  relight(world, DUSK, [
    { x: 20, y: 170, r: 220, c: hex("#FFC27A"), p: 0.16 },
    { x: 135, y: V(360), r: 170, c: hex("#FF3B34"), p: 0.55 * (1 - up) },
    ...(up > 0.4 ? [{ x: 135, y: 190, r: 130, c: hex("#FFD27A"), p: 0.12 }] : []),
  ]);
  if (f < T.tower + 12) {
    const y = Math.round(68 - io((f - T.tower) / 12) * 110);
    ui.plate(16, y, 238, 34, 5, INK);
    ui.plate(18, y + 2, 234, 30, 4, hex("#FFF3DA"));
    A.logo(ui, 25, y + 7, 22 / 11, hex("#2234FF"));
    text(ui, "Healthy", 54, y + 12, { k: 1, fill: hex("#128A5C") });
    bar(ui, 112, y + 9, 132, 16, 1, 8, true, f);
  }
};
const keysX = (f: number) => {
  const h = (g: number) => hopper(g, 2).x;
  let s = 0;
  for (let i = -7; i <= 7; i++) s += h(Math.min(f + i, T.tower + 60));
  return Math.min(CLIMB_END, s / 15);
};

const balcony = (f: number, cx: number, y: number) => {
  const t = f;
  const watch = f >= T.watching && f < T.safe - 2;
  const safe = f >= T.safe;
  const lift = watch ? back((f - T.watching) / 7, 1.6) : safe ? 1 - out((f - T.safe + 2) / 7) : 0;
  obj(world, (s) => s.fill(cx - 62, y - 156, cx + 63, y, (x, py) => {
    const dx = x + 0.5 - cx;
    if (py < y - 94 && dx * dx + (py - y + 94) ** 2 > 62 * 62) return null;
    return hex("#C9988F");
  }));
  world.fill(cx - 55, y - 149, cx + 56, y, (x, py) => {
    const dx = x + 0.5 - cx;
    if (py < y - 94 && dx * dx + (py - y + 94) ** 2 > 55 * 55) return null;
    return ramp(["#8A3F48", "#D9764A", "#FFB45C", "#FFE3A0"].map(hex), clamp(1.05 - Math.hypot(dx, py - y + 60) / 92), x, py, 0.25);
  }, 1, 0.75);
  const pile = cx + 50;
  [0, 1, 2].forEach((i) => obj(world, (s) => s.blit(A.doc("pile", "Invoices", 60, 46, 1, hex("#2C62C8"), 3), pile + (i % 2) * 3 - 6, y - 58 - i * 5)));
  const bird = f - T.safe - 6;
  const hop = safe ? Math.sin(clamp((f - T.safe) / 12) * Math.PI) : 0;
  const hy = y - 22 - hop * 5;
  const hx = cx - 16;
  A.hero(world, { x: hx, y: hy, s: 1.5, t, mood: safe ? "happy" : "open", mouth: safe ? "grin" : "smile", look: watch ? -0.8 : 0.2, up: watch ? 0 : 0.4, wind: 0.85, blink: blinkAt(f, [T.tower + 40, T.tower + 58]), hands: lift > 0.1 ? [[lerp(-37, -26, lift), lerp(-14, -32, lift)], [lerp(37, 20, lift), lerp(-14, -32, lift)]] : safe ? [[-37, -14], [44, -52 - hop * 4]] : [[-37, -14], [37, -14]] });
  if (lift > 0.1) {
    const by = lerp(hy - 20, hy - 54, lift);
    const bx = hx - 8;
    obj(world, (s) => {
      for (const d of [-16, 14]) {
        s.plate(bx + d - 10, by - 9, 21, 19, 5, (x, py) => ramp(["#15102E", "#352C6E", "#6F62B4"].map(hex), clamp(0.9 - (x - bx - d + 10) / 28 - (py - by + 9) / 40), x, py, 0.3));
      }
      s.rect(bx - 6, by - 4, 12, 7, hex("#352C6E"));
    });
    for (const d of [-16, 14]) {
      world.ell(bx + d, by, 7, 7, (x, py) => ramp(["#1D4F8C", "#4BA3E8", "#BFF0FF"].map(hex), clamp(0.75 - (x - bx - d + py - by) / 18), x, py, 0.3), 1, 0.6);
      const g = (f - T.watching - 8) * 1.6 - 7;
      world.ell(bx + d, by, 7, 7, (x, py) => (Math.abs(x - bx - d + (py - by) - g) < 2 ? hex("#FFFFFF") : null), 1, 1);
    }
  }
  if (bird > -14) {
    const p = out(clamp((bird + 14) / 14));
    const bx = lerp(cx + 160, hx + 8, p);
    const by = lerp(y - 210, hy - 93, p) + (p >= 1 ? 0 : Math.sin(f * 1.1) * 3);
    obj(world, (s) => {
      s.ell(bx, by - 5, 8, 6, hex("#4B83F0"));
      s.ell(bx - 7, by - 10, 5, 5, hex("#6FA0FF"));
      s.poly([[bx - 11, by - 11], [bx - 17, by - 8], [bx - 11, by - 7]], A.GOLD);
      const flap = p < 1 ? Math.sin(f * 1.6) * 9 : 0;
      s.poly([[bx - 3, by - 7], [bx + 8, by - 8 - flap], [bx + 10, by - 2]], hex("#2C56C4"));
      s.poly([[bx + 6, by - 7], [bx + 15, by - 9], [bx + 14, by - 4]], hex("#2C56C4"));
    });
    world.rect(bx - 9, by - 11, 2, 2, INK);
  }
  const stone = (x: number, py: number, v: number) => ramp(A.WALL, clamp(v), x, py, 0.35);
  obj(world, (s) => {
    s.rect(cx - 118, y - 40, 236, 7, (x, py) => stone(x, py, 0.96 - ((x - cx + 118) / 236) * 0.3 - (py - y + 40) * 0.05));
    for (let i = 0; i < 13; i++) {
      const bx = cx - 110 + i * 18;
      s.fill(bx - 5, y - 33, bx + 6, y, (x, py) => {
        const v = (py - y + 33) / 33;
        const half = 2 + 3 * Math.sin(v * Math.PI) ** 2 + (v < 0.12 || v > 0.88 ? 2 : 0);
        return Math.abs(x + 0.5 - bx) < half ? stone(x, py, 0.82 - (x - bx) * 0.07) : null;
      });
    }
    s.rect(cx - 124, y, 248, 13, (x, py) => stone(x, py, 0.9 - ((x - cx + 124) / 248) * 0.3 - (py - y) * 0.035));
    for (const d of [-92, 92]) s.poly([[cx + d - 14, y + 13], [cx + d + 14, y + 13], [cx + d + (d > 0 ? -8 : 8), y + 44]], hex("#614B80"));
  });
  const flip = safe ? clamp((f - T.safe) / 6) : 0;
  const c = safe ? hex("#1FA36C") : hex("#FFF3DA");
  const bw = 176;
  obj(world, (s) =>
    s.fill(cx - bw / 2, y - 26, cx + bw / 2, y + 22, (x, py) => {
      const wave = Math.sin(x * 0.07 + t * 0.12) * 1.2;
      if (py < y - 22 + wave * 0.3 || py > y + 15 + wave) return null;
      const fold = Math.sin(x * 0.07 + t * 0.12);
      return mix(c, INK, clamp((fold > 0.55 ? 0.1 : 0) + (py > y + 11 + wave ? 0.22 : 0) + hit(f, T.safe, 5) * -0.2));
    }),
  );
  text(world, "willowrig.co", cx - (safe ? 13 : 0), y - 13 + (1 - Math.abs(flip * 2 - 1)) * 2, { k: 2, align: "center", fill: safe ? A.CREAM : hex("#2A1740"), glow: 0.4 });
  if (safe) {
    world.cap(cx + 64, y - 4, cx + 69, y + 1, 1.9, 1.9, A.CREAM, 1, 0.5);
    world.cap(cx + 69, y + 1, cx + 78, y - 10, 1.9, 1.9, A.CREAM, 1, 0.5);
  }
};

const REPLIES = [
  { name: "Maya Chen", text: "Sure, Thursday works?", c: hex("#D3453F") },
  { name: "Daniel Okafor", text: "Interested, send details", c: hex("#1B8F86") },
  { name: "Priya Nair", text: "Can we talk next week?", c: hex("#6A48D0") },
];

const door = (f: number) => {
  const t = f;
  const b = f - T.reply;
  const open = b < 0 ? 0 : back(b / 8, 1.2);
  const tension = smooth(T.knocks[1] + 6, T.reply - 3, f);
  const push = io((f - T.door) / 60);
  A.backdrop(world, { camX: 420, camY: -8, t, tower: false });
  if (b >= 0) A.rays(world, 135, 200, t * 2, 0.5, 70, hex("#FFE9A0"));
  A.tree(world, -4, 286, t, 1.25, 23);
  A.ground(world, [{ a: -60, b: 340, top: 286 }], 0, 0, t);
  const knock = T.knocks.reduce((m, at) => Math.max(m, hit(f, at, 5)), 0);
  A.mailbox(world, 130, 288, 1, t, { open: clamp(open, 0, 1.05), leak: b < 0 ? tension * (0.6 + push * 0.4) : 0, flag: b < 0 ? 0 : back(b / 9, 2.2), rattle: b < 0 ? (knock > 0.2 ? 1.2 : tension > 0.25 ? tension * 2 : 0) : 0 });
  if (b >= 0)
    for (let i = 0; i < 16; i++) {
      const per = 46;
      const age = (b + i * 5) % per;
      if (b < age) continue;
      const a = -Math.PI / 2 + (hash(i, Math.floor((b + i * 5) / per), 12) - 0.5) * 2.7;
      const r = 20 + age * 5.4;
      A.envelope(world, 130 + Math.cos(a) * r, 200 + Math.sin(a) * r + age * age * 0.05, age * 0.12 * (i % 2 ? 1 : -1), 0.45 + Math.min(0.75, age / 26), REPLIES[i % 3]!.c);
    }
  const xs = [178, 108, 40];
  TEAM.forEach((m, i) => {
    const X = b < 0 ? xs[i]! : lerp(xs[i]!, [222, 135, 48][i]!, out(b / 12));
    const hop = b >= 0 ? Math.abs(Math.sin((b + i * 5) * (Math.PI / 15))) : 0;
    const blow = hit(f, T.reply + 1, 12);
    const lean = b < 0 ? tension * -0.1 : 0;
    A.shadow(world, X, b < 0 ? 295 : 305, 26 - hop * 8);
    A.hero(world, { x: X, y: (b < 0 ? 296 : lerp(296, 306, out(b / 10))) - hop * 11 - blow * 8, s: b < 0 ? 1.02 : 0.98, t: t + i * 7, scarf: m.scarf, look: b < 0 ? (i ? 0.8 : 0) : 0, up: b < 0 ? -0.9 : 0, rot: lean + (b >= 0 ? Math.sin((b + i * 5) * 0.2) * 0.07 : 0), mood: b < 0 ? (tension > 0.2 ? "wide" : "open") : "happy", mouth: b < 0 ? (tension > 0.2 ? "o" : "flat") : "grin", air: hop, wind: b >= 0 ? 0.9 : 0.4, hands: b >= 0 ? [[-42, -52 - hop * 5], [42, -52 - hop * 5]] : i === 0 && f < T.knocks[1] + 8 ? [[-36, -24], [30 + knock * 8, -62 - knock * 4]] : undefined });
  });
  A.fern(world, 262, 494, t, 1.3, 9);
  A.fern(world, 6, 490, t, 1.2, 14);
  relight(world, b < 0 ? [0.78 - tension * 0.18, 0.72 - tension * 0.18, 0.96 - tension * 0.1] : [0.86, 0.8, 0.9], [
    ...(b >= 0 ? [{ x: 130, y: 210, r: 230, c: hex("#FFE0A0"), p: 0.6 }] : [{ x: 130, y: 250, r: 130, c: hex("#FFD98A"), p: tension * 0.8 }]),
    { x: 20, y: 160, r: 180, c: hex("#FFC27A"), p: 0.25 },
  ]);
  if (b >= 0) {
    flash(clamp(1 - b / 6) * 0.9, hex("#FFFBE8"));
    const p = back((b + 2) / 8, 2.4);
    letters(ui, "Reply!", 135, Math.round(65 - (1 - p) * 30), { ...HERO_TEXT, k: 4, depth: 4, align: "center" }, (i) => ({ y: Math.round(Math.sin((b - i * 2) * 0.28) * 2 * clamp(b / 10)) }));
    REPLIES.forEach((r, i) => {
      const at = T.cards[i]!;
      if (f < at) return;
      const q = back((f - at) / 9, 1.6);
      const y = Math.round(lerp(260, 122 + i * 38, q));
      ui.plate(18, y + 3, 236, 36, 5, hex("#0C0820"), 0.55);
      ui.plate(17, y, 236, 36, 5, INK);
      ui.plate(19, y + 2, 232, 32, 4, hex("#FFF6E4"));
      ui.plate(24, y + 5, 26, 26, 4, r.c);
      text(ui, r.name[0]!, 37, y + 8, { k: 2, align: "center", fill: A.CREAM });
      text(ui, r.name, 58, y + 5, { k: 1, fill: r.c });
      text(ui, r.text, 58, y + 20, { k: 1, fill: hex("#1A1130") });
    });
  }
  shakeBy(f, knock * 1.6 + tension * (b < 0 ? 1.4 : 0) + hit(f, T.reply, 14) * 8);
};

const win = (f: number) => {
  const t = f;
  const n = f - T.win;
  const cta = f >= T.start;
  A.backdrop(world, { camX: 300 + n * 0.12, camY: -286, t, tower: false, cloudLift: -6 });
  A.rays(world, 135, 372, t * 1.4, 0.34, 60, hex("#FFD58A"), 13);
  const bursts: [number, number, number, C][] = [
    [40, 120, 2, hex("#FF7A6E")],
    [232, 150, 16, A.GOLD],
    [28, 250, 32, A.GREEN],
    [246, 236, 48, hex("#C6A8FF")],
    [60, 200, 70, A.GOLD],
    [236, 90, 92, hex("#FF7A6E")],
  ];
  for (const [x, y, at, c] of bursts) A.burst(world, x, y, (n - at) % 118, at, c);
  A.tree(world, -6, 410, t, 1.35, 23);
  A.tree(world, 276, 410, t, 1.3, 29);
  A.ground(world, [{ a: -60, b: 340, top: 408 }], 0, 0, t);
  A.mailbox(world, 132, 410, 0.52, t, { open: 1, flag: 1 });
  for (let i = 0; i < 7; i++) {
    const per = 80;
    const age = (n + 40 + i * 12) % per;
    const a = -Math.PI / 2 + (hash(i, Math.floor((n + 40 + i * 12) / per), 19) - 0.5) * 2.5;
    const r = 24 + age * 1.5;
    A.envelope(world, 132 + Math.cos(a) * r * 1.4, 372 + Math.sin(a) * r * 0.55 + age * age * 0.012, age * 0.05 * (i % 2 ? 1 : -1), 0.42 + Math.min(0.4, age / 90), REPLIES[i % 3]!.c);
  }
  const cast = [
    { x: 100, y: 424, scarf: A.SCARF.red, s: 1.12 },
    { x: 38, y: 420, scarf: TEAM[0]!.scarf, s: 0.96 },
    { x: 168, y: 422, scarf: TEAM[1]!.scarf, s: 0.96 },
    { x: 232, y: 420, scarf: TEAM[2]!.scarf, s: 0.96 },
  ];
  [1, 3, 2, 0].forEach((i) => {
    const c = cast[i]!;
    const ph = (n + i * 7) * (Math.PI / 15);
    const hop = Math.abs(Math.sin(ph));
    const land = 1 - clamp(hop * 5);
    A.shadow(world, c.x, c.y, 28 * c.s - hop * 8);
    A.hero(world, { ...c, y: c.y - hop * 13, t: t + i * 9, mood: "happy", mouth: "grin", air: hop, sqx: 1 + land * 0.08, sqy: 1 - land * 0.09, rot: Math.sin(ph) * 0.07, wind: 0.8, hands: [[-42, -50 - hop * 6], [42, -50 - hop * 6]] });
  });
  A.fern(world, 262, 500, t, 1.2, 9);
  A.fern(world, 6, 498, t, 1.2, 14);
  relight(world, [0.88, 0.84, 1], [{ x: 132, y: 370, r: 180, c: hex("#FFE0A0"), p: 0.26 }, { x: 20, y: 300, r: 160, c: hex("#FFC27A"), p: 0.25 }]);
  if (!cta) {
    const p = back(n / 9, 2);
    const y = Math.round(150 - (1 - p) * 60);
    ui.plate(13, y - 18, 246, 70, 8, hex("#0C0820"), 0.55);
    ui.plate(12, y - 22, 246, 70, 8, INK);
    ui.plate(14, y - 20, 242, 66, 7, hex("#FFF6E4"));
    ui.plate(14, y + 38, 242, 8, 5, hex("#DDBDAB"));
    A.brand(ui, 135, y - 3, 3, hex("#1A1130"), hex("#2234FF"), "center");
    flash(clamp(1 - n / 4) * 0.7, hex("#FFFBE8"));
    shakeBy(f, hit(f, T.win + 4, 9) * 3);
    return;
  }
  const s = f - T.start;
  const by = Math.round(lerp(96, 68, out(s / 7)));
  const wd = 154;
  ui.plate(135 - wd / 2, by, wd, 32, 5, INK);
  ui.plate(137 - wd / 2, by + 2, wd - 4, 28, 4, hex("#FFF6E4"));
  A.brand(ui, 135, by + 6, 2, hex("#1A1130"), hex("#2234FF"), "center");
  const drop = (at: number) => back((f - at) / 9, 1.3);
  if (f >= T.start) text(ui, "Start", 135, Math.round(106 + (1 - drop(T.start)) * 34), { ...HERO_TEXT, k: 6, depth: 5, align: "center" });
  if (f >= T.free) text(ui, "free", 135, Math.round(172 + (1 - drop(T.free)) * 34), { ...HERO_TEXT, k: 6, depth: 5, align: "center" });
  if (f >= T.url) {
    const p = drop(T.url);
    const pr = hit(f, T.press2, 9);
    const y = Math.round(242 + (1 - p) * 40 + pr * 4);
    ui.plate(28, 247 + (1 - p) * 40, 214, 36, 6, hex("#101A66"));
    ui.plate(28, y, 214, 35, 6, INK);
    ui.plate(30, y + 2, 210, 31, 5, pr > 0.3 ? A.CREAM : hex("#A8C4FF"));
    ui.plate(32, y + 4, 206, 27, 4, (x, py) => ramp(["#5C7CFF", "#3A50F5", "#2A36D8"].map(hex), (py - y) / 35, x, py, 0.3));
    text(ui, "mailinfra.co", 126, y + 7, { k: 2, align: "center", fill: hex("#FFFFFF"), side: hex("#1A2394"), depth: 2 });
    const nudge = Math.round(Math.abs(Math.sin(f * 0.13)) * 3);
    text(ui, ">", 213 + nudge, y + 8, { k: 2, fill: A.GOLD, side: hex("#1A2394"), depth: 2 });
  }
  if (f >= T.offer) {
    const y = Math.round(290 + (1 - drop(T.offer)) * 24);
    ui.plate(12, y - 4, 246, 32, 5, INK);
    ui.plate(14, y - 2, 242, 28, 4, hex("#1F9E6C"));
    ui.rect(18, y - 2, 234, 1, hex("#8CF5C0"));
    text(ui, "Pay once it works.", 135, y + 1, { k: 2, align: "center", fill: A.CREAM });
  }
  shakeBy(f, hit(f, T.start + 4, 7) * 3 + hit(f, T.free + 4, 7) * 3);
};

const captions = (f: number) => {
  const t = f / 30 - VO_AT;
  const i = LINES.findIndex(([a, b], k) => f >= w(a) - 2 && f < Math.min(LINES[k + 1] ? w(LINES[k + 1]![0]) - 2 : DURATION, wEnd(b) + 14));
  const line = LINES[i];
  if (!line) return;
  if (SCENES.some(([at]) => f >= at && at > w(line[1]))) return;
  if ((line[0] === 71 && f >= T.start) || (line[0] === 30 && f >= T.retry) || (line[0] === 19 && f >= T.snap + 14) || (line[0] === 69 && f >= T.reply)) return;
  const words = WORDS.slice(line[0], line[1] + 1);
  const full = words.map((x) => x.text).join(" ");
  const wd = textW(full);
  const p = out((f - w(line[0]) + 3) / 4);
  const y = Math.round(299 + (1 - p) * 4);
  const x0 = Math.round(135 - wd / 2);
  ui.plate(x0 - 11, y + 2, wd + 22, 25, 4, hex("#07051A"), 0.6);
  ui.plate(x0 - 11, y, wd + 22, 24, 4, hex("#6A5BA8"));
  ui.plate(x0 - 10, y + 1, wd + 20, 22, 3, hex("#140E2E"));
  let x = x0;
  words.forEach((word) => {
    text(ui, word.text, x, y + 6, { fill: t >= word.start - 0.05 ? hex("#FFFFFF") : hex("#8F84C4") });
    x += textW(word.text) + 1 + 4;
  });
};

const iris = (cx: number, cy: number, r: number) => {
  for (let y = 0; y < LH; y++)
    for (let x = 0; x < LW; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (d > r) ui.put(x, y, d < r + 3 ? A.GOLD : hex("#0D0920"));
    }
};

export const SCENES: [number, (f: number) => void, number][] = [
  [0, hook, 0.5],
  [T.menu, startScreen, 0.42],
  [T.drag, drag, 0.42],
  [T.pit, pit, 0.5],
  [T.invoice, invoice, 0.45],
  [T.unfair, sulk, 0.45],
  [T.select, select, 0.4],
  [T.fire, campfire, 0.6],
  [T.climb, climb, 0.45],
  [T.door, door, 0.6],
  [T.win, win, 0.5],
];

export const drawFrame = (f: number): Frame => {
  world.clear();
  ui.clear();
  const scene = [...SCENES].reverse().find(([at]) => f >= at)!;
  scene[1](f);
  captions(f);
  const close = f - T.iris;
  if (close >= 0 && f < T.select) {
    const n = T.select - T.iris;
    const r = close < 7 ? lerp(300, 50, io(close / 7)) : lerp(50, 0, io((close - 9) / (n - 10)));
    iris(135, 197, r);
  } else if (f >= T.select && f < T.select + 9) iris(135, 190, lerp(26, 340, io((f - T.select + 1) / 9)));
  return { world, ui, bloom: scene[2] };
};
