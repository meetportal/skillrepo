import { EASE, tween } from "../kits/premium";
import { VH, VW } from "../kits/retro-desktop-pro";
import { C, cog, crossDisc, envelope, fit, folderBack, folderFront, logoMark, machine, type Os, padlock, person, sheetDoc, textWidth, tickDisc, titledDoc } from "./pixels";
import { BLOCKED, CHECK, DURATION, HOOK, INSTALL, INVOICE, LOCK, MAKER, OFFER, REPLY, SETUP, SPAM, STOP, TEASE, TREE } from "./timing";

const clamp = (x: number) => Math.max(0, Math.min(1, x));

export const DETAILS = "Details";

type Error_ = { rect: [number, number, number, number]; head: [string, string]; size: number; lines: [number, number]; row: number; disc: number; strip: [number, number, number, number]; ok: [number, number, number, number]; det: [number, number, number, number]; hot?: boolean };

export const ERRORS: Error_[] = [
  { rect: [14, 78, 332, 316], head: ["Spam", "folder"], size: 76, lines: [252, 317], row: 126, disc: 60, strip: [102, 126, 230, 64], ok: [186, 334, 146, 44], det: [28, 334, 146, 44] },
  { rect: [9, 69, 342, 329], head: ["Sender", "blocked"], size: 75, lines: [250, 317], row: 116, disc: 66, strip: [100, 117, 238, 66], ok: [186, 335, 146, 48], det: [26, 335, 148, 48] },
  { rect: [4, 60, 352, 342], head: ["Invoice", "failed"], size: 88, lines: [250, 324], row: 107, disc: 72, strip: [102, 108, 240, 70], ok: [172, 340, 142, 48], det: [20, 340, 144, 48], hot: true },
];

type Leg = [number, number, number, number, number?];

const okTip = (i: number): [number, number] => [ERRORS[i]!.ok[0] + 112, ERRORS[i]!.ok[1] + 26];
const SEND = { x: 186, y: 316, w: 146, h: 50 };
const FINISH = { x: 244, y: 330, w: 100, h: 50 };

const START: [number, number] = okTip(0);
const LEGS: Leg[] = [
  [HOOK.gone + 1, HOOK.send - 3, SEND.x + 104, SEND.y + 30, 10],
  [HOOK.fly + 4, HOOK.stall, 268, 236, -14],
  [SPAM.hit - 6, SPAM.hit + 8, 292, 224, 6],
  [SPAM.close - 16, SPAM.ok - 8, ...okTip(0), 16],
  [BLOCKED.front + 2, BLOCKED.hit - 2, 270, 262, -8],
  [BLOCKED.hit + 1, BLOCKED.hit + 12, 292, 197, 8],
  [BLOCKED.bar + 12, BLOCKED.ok - 8, ...okTip(1), 14],
  [INVOICE.front + 2, INVOICE.hit + 12, 300, 268, -10],
  [INVOICE.reach - 8, STOP.cut, 319, 357, 14],
  [STOP.slide, STOP.click - 5, ERRORS[2]!.det[0] + 104, ERRORS[2]!.det[1] + 25, 13],
  [TREE.full + 2, TREE.climb, 300, 346, 10],
  [TREE.climb + 6, TREE.root + 2, 314, 46, -10],
  [CHECK.cut - 14, CHECK.cut, 292, 232, 8],
  [CHECK.push + 4, CHECK.bad + 8, 300, 378, -8],
  [SETUP.cut + 1, SETUP.tap - 3, 214, 236, 14],
  [SETUP.open + 6, SETUP.open + 22, 314, 46, -10],
  [LOCK.cut + 2, LOCK.touch, 206, 262, 18],
  [LOCK.snap + 1, LOCK.snap + 9, 296, 338, 8],
  [TEASE.cut + 2, TEASE.tab + 2, 292, 262, -10],
  [TEASE.tab + 8, TEASE.rise - 6, 276, 302, 6],
  [TEASE.rise, TEASE.rise + 10, 326, 296, 4],
  [REPLY.turn + 12, REPLY.ok - 5, 298, 362, 12],
  [MAKER.cut - 4, MAKER.rows[0]! - 1, 48, 180, 12],
  [MAKER.rows[0]! + 3, MAKER.rows[1]! - 1, 48, 262, -6],
  [MAKER.rows[1]! + 5, MAKER.rows[2]! - 3, 48, 344, -10],
  [MAKER.rows[2]! + 8, OFFER.cut - 2, 316, 46, 20],
  [OFFER.when + 4, OFFER.finish - 10, FINISH.x + 72, FINISH.y + 39, 14],
];

const jerk = (t: number) => t * t * t * (10 - 15 * t + 6 * t * t);

export const pointerAt = (f: number): [number, number] => {
  let [x, y] = START;
  for (const [t0, t1, tx, ty, bow = 0] of LEGS) {
    if (f < t0) break;
    const k = jerk(clamp((f - t0) / Math.max(1, t1 - t0)));
    const [dx, dy] = [tx - x, ty - y];
    const len = Math.max(1, Math.hypot(dx, dy));
    const arc = Math.sin(k * Math.PI) * bow * Math.min(1, len / 60);
    const late = f - t1;
    const over = late > -2 && late < 7 ? Math.sin(((late + 2) / 9) * Math.PI) * Math.min(3.5, len * 0.03) : 0;
    x += dx * k + (-dy / len) * arc + (dx / len) * over;
    y += dy * k + (dx / len) * arc + (dy / len) * over;
  }
  const frozen = f >= STOP.cut && f < STOP.slide;
  const fear = f >= TEASE.cut && f < REPLY.turn ? 2.1 : 0;
  const calm = frozen ? 0 : 0.6;
  x += Math.sin(f * 0.19) * calm + Math.sin(f * 0.43 + 1) * calm * 0.6 + Math.sin(f * 2.7) * fear;
  y += Math.sin(f * 0.23 + 2) * calm + Math.sin(f * 3.3 + 1) * fear * 0.8;
  return [x, y];
};

export const CLICKS = [HOOK.ok, HOOK.send, SPAM.ok, BLOCKED.ok, STOP.click, SETUP.tap, SETUP.tap + 6, REPLY.ok, ...MAKER.rows, OFFER.finish];

const pressAt = (f: number, at: number) => (f < at - 1 ? 0 : f < at ? 0.5 : f < at + 3 ? 1 : f < at + 5 ? 0.4 : 0);

const drawPointer = (os: Os, f: number) => {
  const [x, y] = pointerAt(f);
  const [px, py] = pointerAt(f - 1);
  const v = Math.hypot(x - px, y - py);
  if (v > 5) {
    const [qx, qy] = pointerAt(f - 2);
    os.pointer(qx, qy, 0.14);
    os.pointer(px, py, 0.3);
  }
  const down = Math.max(...CLICKS.map((at) => pressAt(f, at)));
  os.pointer(x + down * 2, y + down * 4);
  const hit = CLICKS.find((at) => f >= at && f < at + 6);
  if (hit !== undefined) {
    const k = (f - hit) / 6;
    const [a, b] = [10 + k * 12, 8 * (1 - k)];
    for (let i = 0; i < 5; i++) {
      const t = Math.PI * (0.92 + i * 0.22);
      os.x.strokeStyle = C.white;
      os.x.lineWidth = 3;
      os.x.beginPath();
      os.x.moveTo(x + Math.cos(t) * a, y + Math.sin(t) * a);
      os.x.lineTo(x + Math.cos(t) * (a + b), y + Math.sin(t) * (a + b));
      os.x.stroke();
    }
  }
};

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

const wallpapers = new Map<string, HTMLCanvasElement>();
const wallpaper = (a: string, b: string) => {
  const key = a + b;
  const hit = wallpapers.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = VW;
  c.height = VH;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = a;
  ctx.fillRect(0, 0, VW, VH);
  ctx.fillStyle = b;
  for (let y = 0; y < VH / 3; y++) {
    for (let x = 0; x < VW / 3; x++) {
      const k = clamp((y * 3) / VH + Math.sin(x * 0.055 + Math.sin(y * 0.04) * 1.4) * 0.16);
      if (k * 16 > BAYER[(y % 4) * 4 + (x % 4)]! + 0.5) ctx.fillRect(x * 3, y * 3, 3, 3);
    }
  }
  wallpapers.set(key, c);
  return c;
};

const desktop = (os: Os, a: string = C.teal, b: string = C.tealDeep, clean = false) => {
  os.x.drawImage(wallpaper(a, b), 0, 0);
  os.box(0, 0, VW, 30, C.face);
  os.box(0, 30, VW, 3, C.ink);
  os.box(0, 0, VW, 2, C.hi);
  os.art(machine(20), 14, 6);
  os.text(42, 23, "Pitara", 18);
  os.art(envelope(26), 318, 7);
  if (clean) return;
  os.art(folderBack(44, 34, C.amber), 292, 392 - 6);
  os.art(envelope(44), 24, 390);
};

const outlines = (os: Os, rect: number[], k: number, from: [number, number], color = "#FFFFFF") => {
  for (let i = 0; i < 3; i++) {
    const t = clamp(k - i * 0.16);
    if (t <= 0) continue;
    const [x, y, rw, rh] = rect as [number, number, number, number];
    const [ax, ay] = [from[0] + (x - from[0]) * t, from[1] + (y - from[1]) * t];
    os.outline(Math.round(ax), Math.round(ay), Math.round(rw * t), Math.round(rh * t), color, 3);
  }
};

const slam = (os: Os, f: number, at: number, rect: number[], big: number, draw: () => void) => {
  const k = f - at;
  const s = k <= 0 ? 1 + big : k === 1 ? 1 + big * 0.35 : k === 2 ? 1 - big * 0.22 : k === 3 ? 1 - big * 0.08 : 1;
  if (s === 1) return draw();
  const [x, y, rw, rh] = rect as [number, number, number, number];
  os.x.save();
  os.x.translate(x + rw / 2, y + rh / 2);
  os.x.scale(s, s);
  os.x.translate(-(x + rw / 2), -(y + rh / 2));
  draw();
  os.x.restore();
};

const clip = (os: Os, x: number, y: number, bw: number, bh: number, draw: () => void) => {
  os.x.save();
  os.x.beginPath();
  os.x.rect(x, y, bw, bh);
  os.x.clip();
  draw();
  os.x.restore();
};

const spun = (os: Os, img: HTMLCanvasElement, cx: number, cy: number, angle: number, k = 1) => {
  os.x.save();
  os.x.translate(Math.round(cx), Math.round(cy));
  os.x.rotate(angle);
  os.x.drawImage(img, (-img.width * k) / 2, (-img.height * k) / 2, img.width * k, img.height * k);
  os.x.restore();
};

const errorWindow = (os: Os, i: number, f: number, press = 0, detPress = 0) => {
  const e = ERRORS[i]!;
  const [x, y, bw, bh] = e.rect;
  os.win({ x, y, w: bw, h: bh, title: "Error", bar: e.hot ? C.redDeep : C.red, body: e.hot ? C.red : C.face, size: 26 });
  const pulse = Math.floor(f / 8) % 2;
  os.art(crossDisc(e.disc), x + 16, e.row - pulse);
  const [sx, sy, sw, sh] = e.strip;
  os.sunken(sx, sy, sw, sh);
  clip(os, sx + 4, sy + 4, sw - 6, sh - 6, () => {
    if (i === 0) {
      const inside = f < HOOK.gone + 8;
      const go = inside ? 1 : tween(f, SPAM.fall, SPAM.fall + 14, EASE.inOut);
      const drop = inside ? 1 : tween(f, SPAM.fall + 14, SPAM.fall + 21, EASE.in);
      const [fx, fy] = [sx + sw - 74, sy + 12];
      for (let d = 0; d < 6; d++) os.box(sx + 66 + d * 15, sy + 32, 8, 4, C.lo);
      os.art(folderBack(64, 46, C.red), fx, fy);
      const ex = sx + 14 + (fx - sx - 6) * go;
      const ey = sy + 17 - Math.sin(go * Math.PI) * 6 - (go >= 1 ? 6 * (1 - drop) : 0) + drop * 5;
      os.art(envelope(48), ex, ey);
      const shut = inside ? 0 : Math.max(0, 1 - Math.abs(f - SPAM.fall - 23) / 3);
      os.art(folderFront(64, 30, C.red, C.redHot), fx, fy + 17 - shut * 3);
    } else if (i === 1) {
      const k = f < BLOCKED.bar ? 0 : tween(f, BLOCKED.bar - 3, BLOCKED.bar + 1, EASE.in);
      const size = 36;
      os.text(sx + sw / 2 + 1, sy + sh / 2 + 13, "willowrig.co", size, C.ink, "center");
      if (k > 0) {
        clip(os, sx + 4, sy + 4, sw - 6, (sh - 6) * k, () => {
          os.box(sx + 4, sy + 4, sw - 6, sh - 6, C.red);
          for (let q = -2; q < 12; q++) {
            os.x.fillStyle = C.redDeep;
            os.x.beginPath();
            os.x.moveTo(sx + q * 28, sy + 14);
            os.x.lineTo(sx + q * 28 + 14, sy + 14);
            os.x.lineTo(sx + q * 28 + 24, sy + 4);
            os.x.lineTo(sx + q * 28 + 10, sy + 4);
            os.x.fill();
            os.x.beginPath();
            os.x.moveTo(sx + q * 28, sy + sh - 2);
            os.x.lineTo(sx + q * 28 + 14, sy + sh - 2);
            os.x.lineTo(sx + q * 28 + 24, sy + sh - 12);
            os.x.lineTo(sx + q * 28 + 10, sy + sh - 12);
            os.x.fill();
          }
          os.text(sx + sw / 2 + 1, sy + sh / 2 + 13, "willowrig.co", size, C.white, "center");
        });
      }
    } else {
      const go = tween(f, INVOICE.slide, INVOICE.bounce, EASE.in);
      const back = tween(f, INVOICE.bounce, INVOICE.bounce + 12, EASE.out);
      const wall = sx + sw - 72;
      os.art(person(50, C.teal), wall + 16, sy + 15);
      const dx = sx + 32 + (wall - sx - 56) * go - back * 66;
      const dy = sy + sh / 2 + 2 - Math.sin(back * Math.PI) * 12 + back * 14;
      spun(os, sheetDoc(40, 50, C.blue), dx, dy, -back * 1.25);
      const flash = f >= INVOICE.bounce && f < INVOICE.bounce + 3;
      os.box(wall, sy + 4, 10, sh - 6, C.ink);
      os.box(wall + 2, sy + 4, 6, sh - 6, flash ? C.white : C.red);
    }
  });
  const ink = e.hot ? C.white : C.ink;
  os.text(x + 16, e.lines[0], e.head[0], e.size, ink);
  os.text(x + 16, e.lines[1], e.head[1], e.size, ink);
  buttons(os, i, press, detPress);
};

const buttons = (os: Os, i: number, press: number, detPress: number) => {
  const e = ERRORS[i]!;
  os.button(...e.det, DETAILS, 28, detPress);
  os.button(...e.ok, "OK", 32, press);
};

const spotlight = (os: Os, i: number, press: number) => {
  const e = ERRORS[i]!;
  const [x, y, bw, bh] = e.rect;
  os.win({ x, y, w: bw, h: bh, title: "", bar: e.hot ? C.redDeep : C.red, body: e.hot ? C.red : C.face });
  os.button(...e.det, "", 10);
  os.shade(0.74);
  os.button(...e.ok, "OK", 32, press);
};

const composeWindow = (os: Os, f: number) => {
  os.win({ x: 16, y: 84, w: 328, h: 306, title: "New email", size: 26 });
  const rows: [string, string, number][] = [
    ["To", "Nora Lind", 32],
    ["From", "sam@willowrig.co", 23],
  ];
  rows.forEach(([k, v, s], i) => {
    const y = 134 + i * 58;
    os.text(30, y + 34, k, 24);
    os.sunken(94, y, 236, 50);
    os.text(106, y + 26 + s * 0.36, v, s);
  });
  const y = 254;
  if (f < HOOK.fly) {
    os.text(30, y + 34, "Quick question", 32);
    os.button(SEND.x, SEND.y, SEND.w, SEND.h, "Send", 32, pressAt(f, HOOK.send), C.blue, C.white, C.blueDeep);
    return;
  }
  os.text(30, y + 32, f < HOOK.stall ? "Sending..." : `Sending${".".repeat(1 + (Math.floor(f / 7) % 3))}`, 34);
  os.sunken(28, 304, 302, 68);
  const go = 0.7 * tween(f, HOOK.fly, HOOK.stall, EASE.inOut) + 0.05 * tween(f, HOOK.stall + 6, SPAM.hit, EASE.in);
  for (let d = 0; d < 14; d++) os.box(44 + d * 17, 336, 9, 4, d / 14 < go ? C.blue : C.lo);
  os.art(person(48, C.teal), 272, 317);
  const stuck = f > HOOK.stall ? Math.round(Math.sin(f * 1.9) * 2) : 0;
  os.art(envelope(62), 38 + go * 210 + stuck, 316 - Math.round(Math.abs(Math.sin(f * 0.4)) * (f < HOOK.stall ? 4 : 0)));
};

const waiting = (os: Os, f: number, at: number, y = 210, k = 7) => {
  const t = (f - at) / 14;
  const turn = Math.floor(t) + EASE.inOut(clamp((t % 1) * 1.6));
  os.hourglass(VW / 2, y, k, turn * 2);
};

const TREE_ROWS: [string, number][] = [
  ["Cold email", 192],
  ["Invoices", 260],
  ["Hiring", 328],
];

const treeWindow = (os: Os, f: number) => {
  const [x, y, bw, bh] = ERRORS[2]!.rect;
  const lit = f >= TREE.root;
  const rise = tween(f, TREE.climb, TREE.root, EASE.inOut);
  const beatK = lit ? 0.5 + 0.5 * Math.sin((f - TREE.root) * 0.32) : 0;
  os.win({ x, y, w: bw, h: bh, title: DETAILS, bar: lit ? C.red : C.blueDeep, body: "#1C1216", size: 26 });
  const trunkX = 42;
  const [rootY, rootH] = [106, 64];
  const bottom = TREE_ROWS[2]![1] + 28;
  const glow = (gx: number, gy: number, gw: number, gh: number, a: number) => {
    for (let i = 4; i > 0; i--) {
      os.x.fillStyle = `rgba(255,50,30,${a * 0.13})`;
      os.x.fillRect(Math.round(gx - i * 4), Math.round(gy - i * 4), Math.round(gw + i * 8), Math.round(gh + i * 8));
    }
  };
  os.box(trunkX, rootY + rootH, 8, bottom - rootY - rootH + 4, "#5A4A4C");
  const top = bottom + 4 - (bottom + 4 - rootY - rootH) * rise;
  if (rise > 0) {
    glow(trunkX, top, 8, bottom + 4 - top, 0.7 + beatK * 0.5);
    os.box(trunkX, top, 8, bottom + 4 - top, C.redHot);
    if (!lit) os.box(trunkX - 4, top - 4, 16, 16, "#FFE3D8");
  }
  TREE_ROWS.forEach(([name, ry], i) => {
    const at = TREE.rows[i]!;
    const k = tween(f, at - 6, at, EASE.out);
    const hot = rise > 0 && top <= ry + 34;
    os.box(trunkX, ry + 24, 40, 8, hot ? C.redHot : "#5A4A4C");
    if (k <= 0) return;
    const rx = 76 + (1 - k) * 60;
    if (lit) glow(rx, ry, 264, 56, 0.35 + beatK * 0.35);
    clip(os, 70, 60, 280, 400, () => {
      os.notch(rx, ry, 264, 56, lit ? C.redHot : "#F7F3E6");
      os.box(rx + 3, ry + 3, 258, 50, lit ? "#7C1210" : C.face);
      const icon = i === 0 ? envelope(44, lit ? "red" : "white") : i === 1 ? sheetDoc(36, 42, lit ? C.red : C.blue) : person(42, lit ? C.redHot : C.teal);
      os.art(icon, rx + 12 + (i === 1 ? 4 : 0), ry + 28 - icon.height / 2);
      os.text(rx + 66, ry + 41, name, 37, lit ? C.white : C.ink);
    });
  });
  const pop = lit ? Math.max(0, 1 - (f - TREE.root) / 5) * 5 : 0;
  if (lit) glow(16 - pop, rootY - pop, 328 + pop * 2, rootH + pop * 2, 1 + beatK * 0.6);
  os.notch(16 - pop, rootY - pop, 328 + pop * 2, rootH + pop * 2, lit ? "#FFD3C6" : "#F7F3E6");
  os.box(20 - pop, rootY + 4 - pop, 320 + pop * 2, rootH - 8 + pop * 2, lit ? C.red : "#3A2C30");
  os.text(VW / 2, rootY + 48, "willowrig.co", 50, C.white, "center");
};

const typedBy = (str: string, f: number, at: number, until: number) => str.slice(0, Math.floor(clamp((f - at + 1) / Math.max(1, until - at)) * str.length + 0.001));

const checkWindow = (os: Os, f: number) => {
  const [x, y, bw, bh] = ERRORS[2]!.rect;
  os.win({ x, y, w: bw, h: bh, title: "System check", size: 26 });
  const rows = [
    { label: "Computer", word: "theek hai", at: CHECK.good, end: CHECK.good + 13, color: C.green },
    { label: "Setup", word: "kharab hai", at: CHECK.bad, end: CHECK.bad + 16, color: C.red },
  ];
  rows.forEach((r, i) => {
    const py = 106 + i * 146;
    const done = f >= r.end;
    const shown = typedBy(r.word, f, r.at, r.end);
    const kick = done ? Math.max(0, 1 - (f - r.end) / 4) * 4 : 0;
    os.sunken(14 - kick / 2, py - kick / 2, 332 + kick, 138 + kick, done ? r.color : C.field);
    const ink = done ? C.white : C.ink;
    if (i === 0) os.art(machine(80), 26, py + 30);
    else os.art(cog(84, done ? C.redHot : "#B9B3A2", done ? 0 : Math.floor(f / 5) % 4), 24, py + 28);
    os.text(120, py + 52, r.label, 36, ink);
    const tw = os.text(120, py + 106, shown, fit(r.word, 48, 212, 740), ink, "left", 740);
    const waits = f >= r.at - 14 && !done;
    if (waits && (f >= r.at || Math.floor(f / 6) % 2)) os.box(122 + tw + 4, py + 70, 7, 42, C.ink);
  });
};

const setupDesktop = (os: Os, f: number) => {
  desktop(os, C.teal, C.tealDeep, true);
  const down = Math.max(pressAt(f, SETUP.tap), pressAt(f, SETUP.tap + 6));
  const picked = f >= SETUP.tap;
  const enter = tween(f, SETUP.cut, SETUP.cut + 6);
  const s = 150;
  const [ix, iy] = [(VW - s) / 2, 108 + Math.round((1 - enter) * 14) + down * 3];
  os.x.fillStyle = "rgba(3,14,18,0.45)";
  os.x.fillRect(ix + 8, iy + 9, s, s);
  os.notch(ix, iy, s, s, C.ink, 4);
  os.notch(ix + 4, iy + 4, s - 8, s - 8, picked ? C.blue : C.white, 3);
  os.art(logoMark(116, picked ? "#FFFFFF" : "#0000FF"), ix + 17, iy + 17);
  const size = 40;
  const tw = textWidth("Mailinfra setup", size);
  os.box((VW - tw) / 2 - 12, 290, tw + 24, 58, picked ? C.blueDeep : C.ink);
  os.text(VW / 2, 333, "Mailinfra setup", size, C.white, "center");
};

const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];

const installWindow = (os: Os, f: number) => {
  const [x, y, bw, bh] = ERRORS[2]!.rect;
  os.win({ x, y, w: bw, h: bh, title: "Mailinfra setup", bar: C.blue, bh: 40, size: 28, mark: true });
  DOMAINS.forEach((d, i) => {
    const ry = 118 + i * 94;
    const [a, b] = INSTALL.rows[i]!;
    const raw = clamp((f - a) / (b - a));
    const p = raw <= 0 ? 0 : raw >= 1 ? 1 : raw * 0.9 + 0.1 * Math.sin(raw * Math.PI * 3) * 0.4;
    const done = f >= b;
    const live = f >= a && !done;
    if (live) os.box(12, ry - 6, 336, 92, "#FFF3C9");
    os.text(20, ry + 29, d, 33, C.ink);
    os.sunken(18, ry + 39, 324, 40, "#2A2B31");
    const n = Math.floor(p * 9 + 0.0001);
    for (let q = 0; q < 9; q++) {
      const cx = 24 + q * 35;
      if (q < n) {
        os.box(cx, ry + 45, 31, 29, done ? C.green : C.amber);
        os.box(cx, ry + 45, 31, 4, done ? "#5FD08E" : "#FFD27A");
      } else if (q === n && live && Math.floor(f / 3) % 2) os.box(cx, ry + 45, 31, 29, C.amberDeep);
    }
    if (live) os.flame(311, ry - 2, f, 3.4);
    if (done) {
      const kick = Math.max(0, 1 - (f - b) / 4) * 5;
      os.art(tickDisc(32), 308 - kick / 2, ry + 1 - kick / 2, 1 + kick / 34);
    }
  });
};

const lockWindow = (os: Os, f: number) => {
  const [x, y, bw, bh] = ERRORS[2]!.rect;
  const shut = f >= LOCK.snap;
  os.win({ x, y, w: bw, h: bh, title: shut ? "Locked" : "Main domain", bar: shut ? C.green : C.blueDeep, size: 26 });
  const kick = shut ? Math.max(0, 1 - (f - LOCK.snap) / 5) * 5 : 0;
  const nudge = f >= LOCK.touch && f < LOCK.snap ? Math.sin((f - LOCK.touch) * 1.4) * 2 : 0;
  const [fx, fy, fw, fh] = [26 + nudge, 124, 308, 256];
  os.art(folderBack(fw, fh, "#184E90"), fx, fy);
  const peek = tween(f, LOCK.cut, LOCK.cut + 10) * (1 - (shut ? tween(f, LOCK.snap - 4, LOCK.snap) : 0) * 0.3);
  spun(os, titledDoc("Invoices", C.redDeep), fx + 90, fy + 94 - peek * 24, -0.05);
  spun(os, titledDoc("Hiring", C.greenDeep), fx + 216, fy + 98 - peek * 24, 0.06);
  os.art(folderFront(fw, 178, C.blue, "#6FA8E8"), fx, fy + 82 + kick);
  os.text(fx + fw / 2, fy + 132 + kick, "willowrig.co", 48, C.white, "center");
  const drop = tween(f, LOCK.touch - 2, LOCK.snap, EASE.in);
  const size = 76;
  const img = padlock(size, shut ? 0 : 1);
  if (f >= LOCK.touch - 2) os.art(img, fx + fw / 2 - size / 2, fy + 145 - (1 - drop) * 210 + (shut ? kick : 0));
};

const DESK_ICONS: [string, number][] = [
  ["a", 40],
  ["b", 148],
  ["c", 256],
];

const teaseScreen = (os: Os, f: number) => {
  desktop(os, C.teal, C.tealDeep, true);
  DESK_ICONS.forEach(([k, x]) => {
    os.art(envelope(64), x, 62);
    os.art(tickDisc(28), x + 44, 86);
    void k;
  });
  waiting(os, f, TEASE.cut, 202, 8);
  if (f < TEASE.tab) return;
  const up = tween(f, TEASE.tab, TEASE.tab + 6);
  const hot = Math.floor((f - TEASE.tab) / 6) % 2 === 0;
  const ty = 314 + (1 - up) * 110;
  os.notch(20, ty, 320, 74, C.ink);
  os.box(23, ty + 3, 314, 68, hot ? C.amber : C.face);
  os.box(23, ty + 3, 314, 3, C.hi);
  os.art(envelope(62), 36, ty + 16);
  os.text(112, ty + 52, "Naya popup", fit("Naya popup", 42, 214));
};

const sealedWindow = (os: Os, f: number) => {
  const [x, y, bw, bh] = ERRORS[1]!.rect;
  os.win({ x, y, w: bw, h: bh, title: "Naya popup", bar: C.ink, body: "#5B5850", size: 26 });
  const k = f - TEASE.rise;
  spun(os, envelope(236), VW / 2 + Math.sin(k * 2.2) * 3, 254, Math.sin(k * 1.7) * 0.03);
  os.text(VW / 2, 384 - 252 + 222, "", 10);
};

const replyWindow = (os: Os, f: number) => {
  const [x, y, bw, bh] = ERRORS[2]!.rect;
  os.win({ x, y, w: bw, h: bh, title: "Reply from Nora Lind", bar: C.green, body: "#F3FFF4", bh: 44, size: 29 });
  const lines = ["Loved this.", "Call me", "tomorrow?"];
  lines.forEach((l, i) => os.text(22, 166 + i * 62, l, fit("Loved this.", 64, 306), C.ink));
  os.button(166, 338, 158, 48, "OK", 34, pressAt(f, REPLY.ok), C.green, C.white, C.greenDeep);
};

const makerWindow = (os: Os, f: number) => {
  const [x, y, bw, bh] = ERRORS[2]!.rect;
  os.win({ x, y, w: bw, h: bh, title: "", bar: C.blue, bh: 72, size: 28 });
  os.box(x + 6, y + 6, bw - 12, 72, C.blue);
  os.art(logoMark(62, "#FFFFFF"), 24, 71);
  os.text(100, 119, "Mailinfra", 52, C.white);
  ["Alag domains", "Warm-up on", "Main domain safe"].forEach((l, i) => {
    const ry = 148 + i * 82;
    const at = MAKER.rows[i]!;
    const on = f >= at;
    os.sunken(16, ry, 328, 72, on ? C.green : C.field);
    if (on) {
      const kick = Math.max(0, 1 - (f - at) / 5) * 8;
      os.art(tickDisc(44, C.greenDeep), 28 - kick / 2, ry + 13 - kick / 2, 1 + kick / 46);
    } else os.outline(30, ry + 16, 40, 40, C.ink, 3);
    os.text(84, ry + 47, l, fit(l, 36, 250), on ? C.white : C.ink);
  });
};

const offerWindow = (os: Os, f: number) => {
  const [x, , bw] = ERRORS[2]!.rect;
  os.win({ x, y: 54, w: bw, h: 350, title: "Mailinfra", bar: C.blue, body: "#FFFBEA", bh: 40, size: 30, mark: true });
  const drop = (at: number) => Math.round((1 - tween(f, at - 1, at + 5)) * 16);
  os.text(20, 162 + drop(OFFER.cut - 2), "Free mein", fit("start karo", 70, 318, 740), C.ink, "left", 740);
  if (f >= OFFER.start - 1) os.text(20, 222 + drop(OFFER.start), "start karo", fit("start karo", 70, 318, 740), C.ink, "left", 740);
  if (f >= OFFER.url - 1) {
    const d = drop(OFFER.url);
    os.box(16, 238 + d, 328, 66, C.ink);
    os.box(19, 241 + d, 322, 60, C.blue);
    os.text(VW / 2, 287 + d, "mailinfra.co", 52, C.white, "center");
  }
  if (f >= OFFER.pay - 1) os.text(20, 342 + drop(OFFER.pay), "Paise tab,", fit("jab kaam kare", 36, 216, 740), C.greenDeep, "left", 740);
  if (f >= OFFER.when - 1) os.text(20, 380 + drop(OFFER.when), "jab kaam kare", fit("jab kaam kare", 36, 216, 740), C.greenDeep, "left", 740);
  const glow = f > OFFER.finish - 14 && Math.floor(f / 8) % 2 === 0;
  os.button(FINISH.x, FINISH.y, FINISH.w, FINISH.h, "Finish", 28, pressAt(f, OFFER.finish), f >= OFFER.finish ? C.green : glow ? "#FFC453" : C.amber, f >= OFFER.finish ? C.white : C.ink, f >= OFFER.finish ? C.greenDeep : C.amberDeep);
};

export type Signal = { power: number; tear: number; led: "red" | "green" | "amber" };

export const paintScreen = (os: Os, f: number): Signal => {
  const sig: Signal = { power: 1, tear: 0, led: "green" };
  const hitTear = (at: number, force = 0.42) => {
    if (f >= at && f < at + 3) sig.tear = force * (1 - (f - at) / 3);
  };
  if (f < SPAM.hit) {
    desktop(os);
    if (f < HOOK.gone) {
      errorWindow(os, 0, f, pressAt(f, HOOK.ok));
      sig.led = "red";
    } else {
      composeWindow(os, f);
      if (f < HOOK.gone + 4) outlines(os, ERRORS[0]!.rect, 1 - (f - HOOK.gone) / 4, okTip(0));
      if (f >= SPAM.hit - 5) outlines(os, ERRORS[0]!.rect, (f - SPAM.hit + 6) / 5, [180, 210]);
    }
  } else if (f < BLOCKED.hit) {
    desktop(os);
    if (f >= SPAM.close && f < SPAM.ok + 6) {
      spotlight(os, 0, pressAt(f, SPAM.ok));
      sig.led = "red";
    } else if (f < SPAM.ok + 6) {
      slam(os, f, SPAM.hit, ERRORS[0]!.rect, 0.12, () => errorWindow(os, 0, f, pressAt(f, SPAM.ok)));
      hitTear(SPAM.hit);
      sig.led = "red";
    } else {
      waiting(os, f, SPAM.ok + 6);
      if (f < SPAM.ok + 10) outlines(os, ERRORS[0]!.rect, 1 - (f - SPAM.ok - 6) / 4, okTip(0));
      if (f >= BLOCKED.hit - 5) outlines(os, ERRORS[1]!.rect, (f - BLOCKED.hit + 6) / 5, [180, 210]);
      sig.led = "amber";
    }
  } else if (f < INVOICE.hit) {
    desktop(os, "#0F7470", "#0A4F55");
    if (f >= BLOCKED.close && f < BLOCKED.ok + 6) {
      spotlight(os, 1, pressAt(f, BLOCKED.ok));
      sig.led = "red";
    } else if (f < BLOCKED.ok + 6) {
      slam(os, f, BLOCKED.hit, ERRORS[1]!.rect, 0.15, () => errorWindow(os, 1, f, pressAt(f, BLOCKED.ok)));
      hitTear(BLOCKED.hit);
      sig.led = "red";
    } else {
      waiting(os, f, BLOCKED.ok + 6);
      if (f < BLOCKED.ok + 10) outlines(os, ERRORS[1]!.rect, 1 - (f - BLOCKED.ok - 6) / 4, okTip(1));
      if (f >= INVOICE.hit - 5) outlines(os, ERRORS[2]!.rect, (f - INVOICE.hit + 6) / 5, [180, 210]);
      sig.led = "amber";
    }
  } else if (f < TREE.full) {
    desktop(os, "#5B1A1E", "#2C0E14");
    slam(os, f, INVOICE.hit, ERRORS[2]!.rect, 0.2, () => errorWindow(os, 2, f, 0, pressAt(f, STOP.click)));
    hitTear(INVOICE.hit);
    sig.led = "red";
    if (f >= STOP.cut && f < STOP.slide + 12) spotlight(os, 2, 0);
    if (f >= TREE.open) {
      const [x, y, bw, bh] = ERRORS[2]!.rect;
      const k = tween(f, TREE.open, TREE.full, EASE.inOut);
      const from = ERRORS[2]!.det[1] - 10;
      const top = from + (y - from) * k;
      clip(os, x, top, bw + 10, y + bh + 10 - top, () => treeWindow(os, f));
      os.box(x, top - 3, bw, 6, C.white);
    }
  } else if (f < CHECK.cut) {
    desktop(os, "#4A1519", "#240B10");
    treeWindow(os, f);
    hitTear(TREE.root);
    sig.led = "red";
  } else if (f < SETUP.cut) {
    desktop(os);
    checkWindow(os, f);
    sig.led = f >= CHECK.bad + 16 ? "red" : "green";
  } else if (f < INSTALL.cut) {
    setupDesktop(os, f);
    if (f >= SETUP.open - 1) outlines(os, ERRORS[2]!.rect, (f - SETUP.open + 2) / 5, [180, 180]);
  } else if (f < LOCK.cut) {
    desktop(os);
    slam(os, f, INSTALL.cut, ERRORS[2]!.rect, 0.05, () => installWindow(os, f));
  } else if (f < TEASE.cut) {
    desktop(os);
    lockWindow(os, f);
  } else if (f < TEASE.rise) {
    teaseScreen(os, f);
    sig.led = "amber";
    const dip = tween(f, TEASE.dip, TEASE.dip + 10, EASE.inOut);
    sig.power = 1 - dip * 0.74 - (f > TEASE.dip && Math.floor(f / 2) % 3 === 0 ? 0.08 : 0);
    if (f >= TEASE.rise - 4) outlines(os, ERRORS[1]!.rect, (f - TEASE.rise + 5) / 4, [180, 340]);
  } else if (f < MAKER.cut) {
    desktop(os, "#118A84", "#0A6468");
    if (f < REPLY.turn) {
      slam(os, f, TEASE.rise, ERRORS[1]!.rect, 0.18, () => sealedWindow(os, f));
      hitTear(TEASE.rise);
      sig.led = "amber";
      sig.power = 0.62 + 0.2 * tween(f, TEASE.rise, TEASE.rise + 4);
    } else {
      slam(os, f, REPLY.turn, ERRORS[2]!.rect, 0.08, () => replyWindow(os, f));
      sig.power = f < REPLY.turn + 6 ? 1.18 - (f - REPLY.turn) * 0.03 : 1;
    }
  } else if (f < OFFER.cut) {
    desktop(os);
    makerWindow(os, f);
  } else {
    desktop(os);
    offerWindow(os, Math.min(f, DURATION));
  }
  drawPointer(os, f);
  return sig;
};
