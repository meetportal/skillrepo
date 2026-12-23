import { random } from "remotion";
import * as THREE from "three";
import type { MarbleLabel, Sheet } from "../kits/marble-pro";
import { FONT } from "../kits/premium";

type Ctx = CanvasRenderingContext2D;

export const INKS = { navy: "#122A66", vermilion: "#C7371B", chrome: "#F0AC18", cream: "#FBF1D9", leaf: "#0C6B3F", rust: "#8F1D12" };

const leaflet = (ctx: Ctx, long: number, wide: number, bend: number) => {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(long * 0.22, -wide * 0.75, long * 0.62, -wide * 0.62 + bend, long, bend * 1.5);
  ctx.bezierCurveTo(long * 0.66, wide * 0.34 + bend, long * 0.26, wide * 0.62, 0, 0);
  ctx.fill();
};

const sprig = (ctx: Ctx, seed: string, size: number) => {
  const pairs = 6;
  const curve = (random(`${seed}c`) - 0.5) * 0.5;
  ctx.lineWidth = size * 0.012;
  ctx.beginPath();
  ctx.moveTo(-size * 0.12, 0);
  ctx.quadraticCurveTo(size * 0.5, 0, size, curve * size);
  ctx.stroke();
  for (let i = 0; i <= pairs; i++) {
    const t = 0.10 + (0.9 * i) / pairs;
    const x = t * size;
    const y = curve * size * t * t;
    const long = size * 0.40 * (0.62 + 0.55 * Math.sin(t * 2.6 + 0.4)) * (0.9 + 0.2 * random(`${seed}l${i}`));
    for (const side of i === pairs ? [0] : [-1, 1]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan(2 * curve * t) + side * (1.02 - 0.42 * t + 0.16 * random(`${seed}r${i}${side}`)));
      leaflet(ctx, long, size * 0.080, -side * long * 0.07);
      ctx.restore();
    }
  }
};

export const leafTexture = () => {
  const n = 1024;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, n, n);
  ctx.fillStyle = ctx.strokeStyle = "#000000";
  for (let i = 0; i < 17; i++) {
    const cluster = i % 3;
    const x = n * ([0.18, 0.55, 0.82][cluster]! + (random(`lx${i}`) - 0.5) * 0.34);
    const y = n * ([0.25, 0.72, 0.16][cluster]! + (random(`ly${i}`) - 0.5) * 0.36);
    const a = random(`la${i}`) * 6.28;
    const s = n * (0.24 + 0.12 * random(`ls${i}`));
    for (const ox of [-n, 0, n])
      for (const oy of [-n, 0, n]) {
        ctx.save();
        ctx.translate(x + ox, y + oy);
        ctx.rotate(a);
        sprig(ctx, `sprig${i}`, s);
        ctx.restore();
      }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  return t;
};

export const fallenLeaf = (tone: string, i: number): Sheet => ({
  key: `fallen-${i}`,
  w: 640,
  h: 200,
  draw: (ctx) => {
    ctx.clearRect(0, 0, 640, 200);
    ctx.save();
    ctx.translate(20, 100);
    ctx.fillStyle = tone;
    leaflet(ctx, 590, 150, i % 2 ? 14 : -14);
    ctx.strokeStyle = "rgba(60,30,8,0.6)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(300, i % 2 ? 4 : -4, 570, i % 2 ? 20 : -20);
    ctx.stroke();
    ctx.restore();
  },
});

const capsule = (ctx: Ctx, points: [number, number][], width: number) => {
  ctx.lineWidth = width;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
};

export const HAND_TIP: [number, number] = [172, 430];
export const HAND: Sheet = {
  key: "hand",
  w: 1024,
  h: 1024,
  draw: (ctx) => {
    ctx.clearRect(0, 0, 1024, 1024);
    ctx.strokeStyle = ctx.fillStyle = "#000000";
    ctx.lineCap = ctx.lineJoin = "round";
    capsule(ctx, [[1120, 940], [900, 780], [740, 660]], 132);
    ctx.beginPath();
    ctx.ellipse(660, 590, 132, 116, 0.6, 0, 7);
    ctx.fill();
    capsule(ctx, [[600, 520], [436, 330], [246, 396]], 58);
    capsule(ctx, [[600, 650], [410, 610], [240, 446]], 60);
    capsule(ctx, [[630, 520], [520, 270], [372, 206]], 54);
    capsule(ctx, [[680, 510], [620, 240], [490, 128]], 52);
    capsule(ctx, [[730, 530], [724, 300], [640, 168]], 44);
    capsule(ctx, [[HAND_TIP[0], HAND_TIP[1]], [330, 396]], 30);
  },
};

type Paint = { fill: string; shade?: string; depth?: number; family?: string; weight?: number; reveal?: number; fit?: number; track?: number };

export const paint = (ctx: Ctx, text: string, cx: number, y: number, size: number, o: Paint) => {
  const { fill, shade, depth = 0.055, family = FONT.display, weight = 850, reveal = 1, fit, track = family === FONT.display ? -0.03 : 0 } = o;
  if (reveal <= 0) return;
  ctx.save();
  ctx.font = `${weight} 100px "${family}"`;
  const letters = [...text];
  const natural = letters.reduce((m, l) => m + ctx.measureText(l).width / 100 + track, 0);
  const s = fit ? Math.min(size, fit / natural) : size;
  ctx.font = `${weight} ${s}px "${family}"`;
  const widths = letters.map((l) => ctx.measureText(l).width + track * s);
  const total = widths.reduce((a, b) => a + b, 0);
  const edge = cx - total / 2 - s * 0.25 + (total + s * 0.7) * reveal;
  ctx.beginPath();
  ctx.moveTo(cx - total, y - s * 1.6);
  ctx.lineTo(edge + s * 0.12, y - s * 1.6);
  ctx.lineTo(edge - s * 0.12, y + s);
  ctx.lineTo(cx - total, y + s);
  ctx.clip();
  const each = (dx: number, dy: number) => {
    let x = cx - total / 2;
    letters.forEach((l, i) => {
      ctx.save();
      ctx.translate(x + widths[i]! / 2 + dx, y + dy + (random(`${text}y${i}`) - 0.5) * s * 0.026);
      ctx.rotate((random(`${text}r${i}`) - 0.5) * 0.034);
      ctx.fillText(l, -widths[i]! / 2, 0);
      ctx.restore();
      x += widths[i]!;
    });
  };
  if (shade) {
    ctx.fillStyle = shade;
    const steps = Math.ceil(depth * s);
    for (let i = steps; i >= 1; i--) each(i, i);
  }
  ctx.fillStyle = fill;
  each(0, 0);
  ctx.restore();
};

const brushed = (ctx: Ctx, key: string, x: number, y: number, w: number, h: number, rough: number) => {
  const j = (k: string, i: number) => (random(`${key}${k}${i}`) - 0.5) * rough;
  const n = 26;
  ctx.beginPath();
  for (let i = 0; i <= n; i++) ctx.lineTo(x + (w * i) / n, y + j("t", i));
  for (let i = 1; i <= n / 2; i++) ctx.lineTo(x + w + j("r", i), y + (h * i) / (n / 2));
  for (let i = n; i >= 0; i--) ctx.lineTo(x + (w * i) / n, y + h + j("b", i));
  for (let i = n / 2; i >= 1; i--) ctx.lineTo(x + j("l", i), y + (h * i) / (n / 2));
  ctx.closePath();
};

const strokes = (ctx: Ctx, key: string, w: number, h: number, light: string, dark: string) => {
  for (let i = 0; i < 260; i++) {
    ctx.strokeStyle = random(`${key}s${i}`) > 0.5 ? light : dark;
    ctx.lineWidth = 3 + random(`${key}w${i}`) * 12;
    const x = random(`${key}x${i}`) * w;
    const y = random(`${key}y${i}`) * h;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 100 + random(`${key}l${i}`) * 320, y + (random(`${key}d${i}`) - 0.5) * 10);
    ctx.stroke();
  }
};

const marigold = (ctx: Ctx, x: number, y: number, r: number) => {
  for (const [k, tone] of [[1, INKS.vermilion], [0.72, "#F27A1A"], [0.42, INKS.cream]] as const) {
    ctx.fillStyle = tone;
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const a = (i / 90) * 6.2832;
      const d = r * k * (0.86 + 0.14 * Math.cos(a * 9 + k * 5));
      ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    ctx.fill();
  }
};

const ENVELOPE = ["m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7", "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"];
const brand = (ctx: Ctx, cx: number, y: number, size: number, shade?: string) => {
  ctx.font = `800 ${size}px "${FONT.display}"`;
  const word = [..."Mailinfra"].reduce((m, l) => m + ctx.measureText(l).width - 0.03 * size, 0);
  const mark = size * 1.02;
  const gap = size * 0.24;
  const x = cx - (word + mark + gap) / 2;
  const envelope = (tone: string, d: number) => {
    ctx.save();
    ctx.translate(x + d - mark / 12, y - size * 0.86 + d);
    ctx.scale(mark / 20, mark / 20);
    ctx.strokeStyle = tone;
    ctx.lineWidth = 2.5;
    ctx.lineCap = ctx.lineJoin = "round";
    ENVELOPE.forEach((p) => ctx.stroke(new Path2D(p)));
    ctx.restore();
  };
  if (shade) for (let i = Math.ceil(size * 0.055); i > 0; i -= 2) envelope(shade, i);
  envelope(INKS.navy, 0);
  paint(ctx, "Mailinfra", x + mark + gap + word / 2, y, size, { fill: INKS.navy, shade, weight: 800 });
};

const board = (ctx: Ctx, key: string, w: number, h: number) => {
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  brushed(ctx, `${key}o`, 14, 14, w - 28, h - 28, 12);
  ctx.clip();
  ctx.fillStyle = INKS.navy;
  ctx.fillRect(0, 0, w, h);
  brushed(ctx, `${key}i`, 52, 52, w - 104, h - 104, 9);
  ctx.fillStyle = INKS.chrome;
  ctx.fill();
  ctx.save();
  ctx.clip();
  strokes(ctx, key, w, h, "rgba(255,226,120,0.12)", "rgba(190,110,0,0.10)");
  ctx.restore();
  brushed(ctx, `${key}l`, 80, 80, w - 160, h - 160, 6);
  ctx.strokeStyle = INKS.vermilion;
  ctx.lineWidth = 12;
  ctx.stroke();
  for (const [x, y] of [[92, 92], [w - 92, 92], [92, h - 92], [w - 92, h - 92]] as const) marigold(ctx, x, y, 72);
  ctx.restore();
};

export const SHOP: Sheet = {
  key: "shop",
  w: 1800,
  h: 640,
  draw: (ctx, w, h) => {
    board(ctx, "shop", w, h);
    brand(ctx, w / 2 - 8, h / 2 + 92, 258, INKS.vermilion);
  },
};

export type OfferReveal = { free: number; start: number; url: number; paise: number; jab: number };
export const offerSign = (r: OfferReveal): Sheet => ({
  key: `offer-${Object.values(r).map((v) => Math.round(v * 40)).join(".")}`,
  w: 1800,
  h: 2060,
  draw: (ctx, w, h) => {
    board(ctx, "offer", w, h);
    brand(ctx, w / 2, 280, 150);
    const hand = { family: FONT.hand, weight: 700 };
    paint(ctx, "Free mein", w / 2, 660, 430, { fill: INKS.navy, shade: INKS.vermilion, depth: 0.05, fit: 1500, reveal: r.free, ...hand });
    paint(ctx, "start karo", w / 2, 1010, 430, { fill: INKS.navy, shade: INKS.vermilion, depth: 0.05, fit: 1500, reveal: r.start, ...hand });
    if (r.url > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, 130 + (w - 260) * Math.min(1, r.url * 1.5), h);
      ctx.clip();
      brushed(ctx, "band", 132, 1128, w - 264, 278, 14);
      ctx.fillStyle = INKS.leaf;
      ctx.fill();
      ctx.restore();
      paint(ctx, "mailinfra.co", w / 2, 1330, 236, { fill: INKS.cream, weight: 800, reveal: Math.max(0, r.url * 1.4 - 0.4), fit: 1420 });
    }
    paint(ctx, "Paise tab,", w / 2, 1624, 236, { fill: INKS.rust, reveal: r.paise, fit: 1480, ...hand });
    paint(ctx, "jab kaam kare", w / 2, 1844, 236, { fill: INKS.rust, reveal: r.jab, fit: 1400, ...hand });
  },
});

export const enamel = (key: string, lines: string[], w: number, h: number, ground: string, size: number, tones: string[] = [INKS.navy, INKS.rust]): Sheet => ({
  key: `enamel-${key}`,
  w,
  h,
  draw: (ctx) => {
    ctx.clearRect(0, 0, w, h);
    brushed(ctx, key, 16, 16, w - 32, h - 32, 20);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, w, h);
    strokes(ctx, key, w, h, "rgba(255,255,255,0.14)", "rgba(120,70,0,0.09)");
    ctx.restore();
    brushed(ctx, `${key}b`, 42, 42, w - 84, h - 84, 8);
    ctx.strokeStyle = INKS.vermilion;
    ctx.lineWidth = 11;
    ctx.stroke();
    const step = (h - 110) / lines.length;
    lines.forEach((l, i) => paint(ctx, l, w / 2, 55 + step * (i + 0.5) + size * 0.32, size, { fill: tones[i]!, weight: 800, fit: w - 170 }));
  },
});

export const SPAM_PLATE: Sheet = {
  key: "spam-plate",
  w: 1800,
  h: 660,
  draw: (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#B00F0A";
    ctx.beginPath();
    ctx.roundRect(4, 4, w - 8, h - 8, 58);
    ctx.fill();
    ctx.strokeStyle = "#FFF1E0";
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.roundRect(42, 42, w - 84, h - 84, 34);
    ctx.stroke();
    paint(ctx, "SPAM", w / 2, 520, 540, { fill: "#FFF1E0", weight: 900, track: 0.02 });
    for (const x of [86, w - 86]) {
      ctx.fillStyle = "#2A0A06";
      ctx.beginPath();
      ctx.arc(x, h / 2, 20, 0, 7);
      ctx.fill();
    }
  },
};

export const REPLY: MarbleLabel = {
  arc: 1.9,
  sheet: {
    key: "reply",
    w: 1500,
    h: 860,
    draw: (ctx, w) => {
      const o = { fill: "#FFFFFF", weight: 800 };
      paint(ctx, "Haan, baat", w / 2, 390, 290, { ...o, fit: 1430 });
      paint(ctx, "karte hain!", w / 2, 690, 290, { ...o, fit: 1430 });
    },
  },
};
