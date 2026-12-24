import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, type ReactNode } from "react";
import { random, staticFile } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { EASE, FONT, tween } from "./premium";

export type V3 = [number, number, number];

export const CT = {
  walnut: "#6A3B1F",
  walnutDark: "#3A2112",
  oak: "#9A6638",
  leather: "#4A1712",
  brass: "#D4A24C",
  paper: "#F4EDDD",
  card: "#EEE4CE",
  foam: "#F7F4EE",
  manila: "#E2C48E",
  ink: "#17151A",
  soft: "#5B544C",
  red: "#C8141A",
  green: "#0D8045",
  navy: "#1D2A47",
  tag: "#F2C230",
  key: "#FFE0B0",
  brand: "#1F55D6",
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

const lattice = (x: number, y: number, seed: number) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const noise = (x: number, y: number, px: number, py: number, seed: number) => {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const mx = (n: number) => ((n % px) + px) % px;
  const my = (n: number) => ((n % py) + py) % py;
  const a = lattice(mx(x0), my(y0), seed);
  const b = lattice(mx(x0 + 1), my(y0), seed);
  const c = lattice(mx(x0), my(y0 + 1), seed);
  const d = lattice(mx(x0 + 1), my(y0 + 1), seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

const fbm = (x: number, y: number, px: number, py: number, seed: number, octaves = 4) => {
  let sum = 0;
  let amp = 0.5;
  let k = 1;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x * k, y * k, px * k, py * k, seed + i * 31);
    amp *= 0.5;
    k *= 2;
  }
  return sum;
};

const cache = new Map<string, unknown>();
export const once = <T,>(key: string, make: () => T): T => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
};

const makeCanvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = Math.max(2, Math.round(w));
  c.height = Math.max(2, Math.round(h));
  return c;
};

const asTexture = (c: HTMLCanvasElement, srgb = true, tile = false) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 16;
  if (tile) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

const paint = (w: number, h: number, pixel: (x: number, y: number) => [number, number, number, number?]) => {
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const [r, g, b, a = 255] = pixel(x, y);
      img.data[i] = r;
      img.data[i + 1] = g;
      img.data[i + 2] = b;
      img.data[i + 3] = a;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
};

const normalFrom = (height: Float32Array, w: number, h: number, strength: number) =>
  asTexture(
    paint(w, h, (x, y) => {
      const at = (a: number, b: number) => height[((b + h) % h) * w + ((a + w) % w)]!;
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const l = 1 / Math.hypot(dx, dy, 1);
      return [(-dx * l * 0.5 + 0.5) * 255, (dy * l * 0.5 + 0.5) * 255, (l * 0.5 + 0.5) * 255];
    }),
    false,
    true,
  );

const hex = (c: string): [number, number, number] => {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

type Material = { map: THREE.Texture; normal: THREE.Texture };

const woodGrain = (key: string, light: string, dark: string, rings: number, seed: number, planks = 0): Material =>
  once(key, () => {
    const w = 512;
    const h = 512;
    const L = hex(light);
    const D = hex(dark);
    const height = new Float32Array(w * h);
    const map = paint(w, h, (x, y) => {
      const u = x / w;
      const v = y / h;
      const lane = planks ? Math.floor(v * planks) : 0;
      const warp = fbm(u * 2, v * 6, 2, 6, seed + lane * 7, 3);
      const ring = Math.sin((v * rings + warp * 1.4 + Math.sin(u * Math.PI * 2) * 0.25 + lane * 0.37) * Math.PI * 2) * 0.5 + 0.5;
      const fibre = noise(u * 10, v * 260, 10, 260, seed + 3 + lane) * 0.7 + noise(u * 40, v * 512, 40, 512, seed + 5) * 0.3;
      const blot = fbm(u * 3, v * 3, 3, 3, seed + 9 + lane, 3);
      const streak = fbm(u * 1.5, v * 40, 2, 40, seed + 17, 4);
      let t = Math.pow(ring, 3) * 0.28 + fibre * 0.32 + streak * 0.55 + blot * 0.22 - 0.05;
      let seam = 1;
      if (planks) {
        const fv = (v * planks) % 1;
        if (fv < 0.012 || fv > 0.988) seam = 0.35;
        const off = (lane * 0.37) % 1;
        const fu = (u + off) % 1;
        if (fu < 0.006) seam = 0.4;
        t *= 0.88 + lattice(lane, 3, seed) * 0.24;
      }
      height[y * w + x] = t * 0.6 + (seam < 1 ? -0.6 : 0);
      const k = clamp01(t);
      return [(D[0] + (L[0] - D[0]) * k) * seam, (D[1] + (L[1] - D[1]) * k) * seam, (D[2] + (L[2] - D[2]) * k) * seam];
    });
    return { map: asTexture(map, true, true), normal: normalFrom(height, w, h, 5) };
  });

export const walnut = () => woodGrain("walnut", "#94602F", "#3E2313", 22, 11);
export const darkWalnut = () => woodGrain("walnut-dark", "#66402A", "#22130A", 18, 23);
export const floorWood = () => woodGrain("floor", "#7E4E2A", "#2E1A0E", 30, 41, 6);

const paperTone = () =>
  once("paper-tone", () => {
    const s = 256;
    return paint(s, s, (x, y) => {
      const n = fbm(x / 32, y / 32, 8, 8, 5, 4);
      const g = noise(x / 2, y / 2, 128, 128, 9);
      const v = 236 + n * 26 + g * 10 - 18;
      return [v, v - 2, v - 7];
    });
  });

const paperNormal = () =>
  once("paper-normal", () => {
    const s = 256;
    const height = new Float32Array(s * s);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) height[y * s + x] = fbm(x / 6, y / 6, s / 6, s / 6, 12, 3) * 0.7 + noise(x / 1.5, y / 1.5, s / 1.5, s / 1.5, 4) * 0.3;
    return normalFrom(height, s, s, 2.2);
  });

const wearMask = (seed: number, amount: number) =>
  once(`wear${seed}${amount}`, () => {
    const s = 512;
    return paint(s, s, (x, y) => {
      const n = fbm(x / 14, y / 14, s / 14, s / 14, seed, 4);
      const g = noise(x / 2.2, y / 2.2, s / 2.2, s / 2.2, seed + 3);
      const a = clamp01((n * 0.75 + g * 0.45 - (1 - amount * 0.5)) * 5);
      return [0, 0, 0, a * 255];
    });
  });

const softDot = () =>
  once("dot", () => {
    const c = makeCanvas(128, 128);
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.3, "rgba(255,255,255,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return asTexture(c);
  });

const puff = () =>
  once("puff", () => {
    const c = makeCanvas(128, 128);
    const ctx = c.getContext("2d")!;
    for (let i = 0; i < 18; i++) {
      const x = 64 + (random(`px${i}`) - 0.5) * 50;
      const y = 64 + (random(`py${i}`) - 0.5) * 50;
      const r = 14 + random(`pr${i}`) * 26;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(255,255,255,0.22)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }
    return asTexture(c);
  });

export const windowGobo = () =>
  once("gobo", () => {
    const c = makeCanvas(512, 512);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#1A1A1A";
    ctx.fillRect(0, 0, 512, 512);
    ctx.filter = "blur(18px)";
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(40, 30, 432, 452);
    ctx.filter = "blur(3px)";
    ctx.fillStyle = "#8A8A8A";
    ctx.fillRect(250, 0, 12, 512);
    ctx.fillRect(0, 196, 512, 12);
    ctx.filter = "none";
    return asTexture(c);
  });

export type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
const Q = 1.5;

export const art = (key: string, w: number, h: number, draw: Draw, alpha = false) =>
  once(`art:${key}`, () => {
    const c = makeCanvas(w * 100 * Q, h * 100 * Q);
    const ctx = c.getContext("2d")!;
    ctx.scale(Q, Q);
    draw(ctx, w * 100, h * 100);
    const t = asTexture(c);
    if (alpha) t.premultiplyAlpha = false;
    return t;
  });

export const stock = (ctx: CanvasRenderingContext2D, w: number, h: number, color: string, edge = 0.14) => {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = ctx.createPattern(paperTone(), "repeat")!;
  ctx.fillRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.4, w / 2, h / 2, Math.hypot(w, h) * 0.58);
  g.addColorStop(0, "rgba(120,80,30,0)");
  g.addColorStop(1, `rgba(120,80,30,${edge})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
};

export type Font = { family?: string; weight?: number; size: number; track?: number; color?: string; align?: CanvasTextAlign; italic?: boolean };

export const setFont = (ctx: CanvasRenderingContext2D, { family = FONT.display, weight = 700, size, track = -0.045, color = CT.ink, align = "left", italic = false }: Font) => {
  ctx.font = `${italic ? "italic " : ""}${weight} ${size}px "${family}"`;
  ctx.letterSpacing = `${track * size}px`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
};

export const text = (ctx: CanvasRenderingContext2D, s: string, x: number, y: number, font: Font) => {
  setFont(ctx, font);
  ctx.fillText(s, x, y);
  return ctx.measureText(s).width;
};

const measurer = () => once("measure", () => makeCanvas(8, 8).getContext("2d")!);

export const textWidth = (s: string, font: Font) => {
  const ctx = measurer();
  setFont(ctx, font);
  return ctx.measureText(s).width;
};

export const hand = (ctx: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, color: string, seed = s) => {
  ctx.font = `700 ${size}px "${FONT.hand}"`;
  ctx.letterSpacing = "0px";
  ctx.textAlign = "left";
  ctx.fillStyle = color;
  let at = x;
  [...s].forEach((ch, i) => {
    const r = (k: string) => random(`${seed}${k}${i}`) - 0.5;
    ctx.save();
    ctx.translate(at, y + r("y") * size * 0.06);
    ctx.rotate(r("r") * 0.08);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    at += ctx.measureText(ch).width * 0.985;
  });
  return at - x;
};

export const handWidth = (s: string, size: number) => {
  const ctx = measurer();
  ctx.font = `700 ${size}px "${FONT.hand}"`;
  ctx.letterSpacing = "0px";
  return [...s].reduce((m, ch) => m + ctx.measureText(ch).width * 0.985, 0);
};

export const scuff = (ctx: CanvasRenderingContext2D, w: number, h: number, seed: number, amount: number) => {
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  const s = Math.max(w, h, 500);
  ctx.drawImage(wearMask(seed, amount), 0, 0, s, s);
  ctx.restore();
};

export const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};

export const tick = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string, lw = 0.2) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = s * lw;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.52);
  ctx.lineTo(x + s * 0.34, y + s * 0.86);
  ctx.lineTo(x + s, y + s * 0.08);
  ctx.stroke();
};

export const envelopeIcon = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, color: string, lw = 0.07, fill?: string) => {
  const h = w * 0.68;
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  if (fill) {
    ctx.fillStyle = fill;
    roundRect(ctx, x, y, w, h, w * 0.08);
    ctx.fill();
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = w * lw;
  roundRect(ctx, x, y, w, h, w * 0.08);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w * 0.06, y + h * 0.12);
  ctx.lineTo(x + w / 2, y + h * 0.56);
  ctx.lineTo(x + w * 0.94, y + h * 0.12);
  ctx.stroke();
  ctx.restore();
};

export const marker = (ctx: CanvasRenderingContext2D, pts: [number, number][], color: string, width: number, seed: string) => {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let pass = 0; pass < 2; pass++) {
    ctx.globalAlpha = pass ? 0.55 : 0.95;
    ctx.lineWidth = width * (pass ? 0.6 : 1);
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      const jx = (random(`${seed}${pass}x${i}`) - 0.5) * width * 0.5;
      const jy = (random(`${seed}${pass}y${i}`) - 0.5) * width * 0.5;
      if (i === 0) ctx.moveTo(x + jx, y + jy);
      else ctx.lineTo(x + jx, y + jy);
    });
    ctx.stroke();
  }
  ctx.restore();
};

export const ellipsePts = (cx: number, cy: number, rx: number, ry: number, turns = 1.08, n = 64, tilt = -0.05): [number, number][] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = -Math.PI * 0.9 + (i / n) * Math.PI * 2 * turns;
    const r = 1 + Math.sin(i * 0.9) * 0.015;
    const x = Math.cos(a) * rx * r;
    const y = Math.sin(a) * ry * r;
    return [cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)];
  });

let logo: HTMLImageElement | null = null;
export const loadLogo = () =>
  new Promise<void>((resolve, reject) => {
    if (logo) return resolve();
    const img = new Image();
    img.onload = () => {
      logo = img;
      resolve();
    };
    img.onerror = () => reject(new Error("logo"));
    img.src = staticFile("logos/mailinfra-logo-color.svg");
  });

export const drawLogo = (ctx: CanvasRenderingContext2D, x: number, y: number, h: number) => {
  if (logo) ctx.drawImage(logo, x, y, (h * 143.71) / 32, h);
  return (h * 143.71) / 32;
};

export const stampArt = (label: string, color: string, size = 200, outline = false) => {
  const font: Font = { size, weight: 800, track: -0.03 };
  const w = (textWidth(label, font) + size * 0.7) / 100;
  const h = (size * 1.34) / 100;
  return {
    w,
    h,
    tex: art(
      `stamp${label}${color}${size}${outline}`,
      w,
      h,
      (ctx, pw, ph) => {
        const b = size * 0.06;
        if (outline) {
          ctx.strokeStyle = color;
          ctx.lineWidth = b * 1.3;
          roundRect(ctx, b, b, pw - b * 2, ph - b * 2, size * 0.14);
          ctx.stroke();
          text(ctx, label, pw / 2, ph / 2 + size * 0.35, { ...font, color, align: "center" });
        } else {
          ctx.fillStyle = color;
          roundRect(ctx, 0, 0, pw, ph, size * 0.16);
          ctx.fill();
          ctx.strokeStyle = "#FFF5E4";
          ctx.lineWidth = b;
          roundRect(ctx, b * 1.7, b * 1.7, pw - b * 3.4, ph - b * 3.4, size * 0.1);
          ctx.stroke();
          text(ctx, label, pw / 2, ph / 2 + size * 0.35, { ...font, color: "#FFF5E4", align: "center" });
        }
        scuff(ctx, pw, ph, label.length * 7 + 3, 0.34);
      },
      true,
    ),
  };
};

export const handArt = (s: string, size: number, color: string) => {
  const w = (handWidth(s, size) + size * 0.5) / 100;
  const h = (size * 1.45) / 100;
  return { tex: art(`hand${s}${size}${color}`, w, h, (ctx, _, ph) => hand(ctx, s, size * 0.22, ph * 0.7, size, color), true), w, h };
};

export const typedLine = (s: string, size: number, color: string = CT.ink, weight = 720) => {
  const font: Font = { size, weight, track: -0.045, color };
  const pad = size * 0.12;
  const ctx0 = measurer();
  setFont(ctx0, font);
  const stops = [...s].map((_, i) => ctx0.measureText(s.slice(0, i + 1)).width + pad);
  const w = (stops[stops.length - 1]! + pad * 2) / 100;
  const h = (size * 1.36) / 100;
  return {
    w,
    h,
    stops: stops.map((x) => Math.min(1, (x + size * 0.02) / 100 / w)),
    tex: art(
      `typed${s}${size}${color}${weight}`,
      w,
      h,
      (ctx, pw, ph) => {
        text(ctx, s, pad, ph * 0.76, font);
        scuff(ctx, pw, ph, 19, 0.16);
      },
      true,
    ),
  };
};

export type SketchPen = {
  fill: (d: string, color: string, o?: { angle?: number; density?: number; box?: [number, number, number, number]; base?: number; stroke?: number }) => void;
  rim: (d: string, color: string, from: [number, number], to: [number, number], o?: { box?: [number, number, number, number]; reach?: number }) => void;
  line: (d: string, color: string, width?: number, alpha?: number) => void;
  ctx: CanvasRenderingContext2D;
};

const shade = (c: string, k: number) => {
  const [r, g, b] = hex(c);
  const f = (v: number) => Math.round(Math.max(0, Math.min(255, k > 0 ? v + (255 - v) * k : v * (1 + k))));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
};

const pen = (ctx: CanvasRenderingContext2D, w: number, h: number, seed: string): SketchPen => {
  let n = 0;
  const rnd = (k: string) => random(`${seed}${k}${n++}`);
  const strokes = (path: Path2D, color: string, angle: number, box: [number, number, number, number], count: number, width: number, alpha: number) => {
    ctx.save();
    ctx.clip(path);
    ctx.lineCap = "round";
    for (let i = 0; i < count; i++) {
      const x = box[0] + rnd("x") * box[2];
      const y = box[1] + rnd("y") * box[3];
      const cross = rnd("k") < 0.35;
      const a = angle + (cross ? 1.15 : 0) + (rnd("a") - 0.5) * 0.3;
      const len = 8 + rnd("l") * 26;
      ctx.strokeStyle = shade(color, (rnd("c") - 0.45) * 0.5);
      ctx.globalAlpha = alpha * (0.4 + rnd("o") * 0.6);
      ctx.lineWidth = width * (0.5 + rnd("w"));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.stroke();
    }
    ctx.restore();
  };
  return {
    ctx,
    fill: (d, color, o = {}) => {
      const path = new Path2D(d);
      const box = o.box ?? [0, 0, w, h];
      ctx.save();
      ctx.globalAlpha = o.base ?? 0.92;
      ctx.fillStyle = color;
      ctx.fill(path);
      ctx.restore();
      const count = Math.round(((box[2] * box[3]) / 150) * (o.density ?? 1));
      strokes(path, color, o.angle ?? -0.95, box, count, (o.stroke ?? 3.2) * 0.6, 0.85);
    },
    rim: (d, color, from, to, o = {}) => {
      const path = new Path2D(d);
      const box = o.box ?? [0, 0, w, h];
      const temp = makeCanvas(w, h);
      const t = temp.getContext("2d")!;
      t.save();
      t.clip(path);
      t.lineCap = "round";
      t.strokeStyle = color;
      const count = Math.round((box[2] * box[3]) / 70);
      for (let i = 0; i < count; i++) {
        const x = box[0] + rnd("rx") * box[2];
        const y = box[1] + rnd("ry") * box[3];
        const a = -1.05 + (rnd("ra") - 0.5) * 0.4;
        const len = 6 + rnd("rl") * 20;
        t.globalAlpha = 0.45 + rnd("ro") * 0.5;
        t.lineWidth = 1.2 + rnd("rw") * 2;
        t.beginPath();
        t.moveTo(x, y);
        t.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
        t.stroke();
      }
      t.restore();
      const g = t.createLinearGradient(from[0], from[1], to[0], to[1]);
      g.addColorStop(0, "rgba(0,0,0,1)");
      g.addColorStop(o.reach ?? 0.4, "rgba(0,0,0,0)");
      t.globalCompositeOperation = "destination-in";
      t.globalAlpha = 1;
      t.fillStyle = g;
      t.fillRect(0, 0, w, h);
      ctx.drawImage(temp, 0, 0, w, h);
    },
    line: (d, color, width = 4, alpha = 0.85) => {
      const path = new Path2D(d);
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = color;
      for (let pass = 0; pass < 3; pass++) {
        ctx.save();
        ctx.translate((rnd("lx") - 0.5) * 4, (rnd("ly") - 0.5) * 4);
        ctx.globalAlpha = alpha * (pass === 0 ? 1 : 0.45);
        ctx.lineWidth = width * (pass === 0 ? 1 : 0.55);
        ctx.stroke(path);
        ctx.restore();
      }
      ctx.restore();
    },
  };
};

export const sketchArt = (key: string, w: number, h: number, v: number, draw: (p: SketchPen, w: number, h: number) => void) =>
  art(
    `sketch${key}${v}`,
    w,
    h,
    (ctx, pw, ph) => {
      draw(pen(ctx, pw, ph, `${key}${v}`), pw, ph);
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = 0.1;
      ctx.drawImage(wearMask(v * 13 + 5, 0.22), 0, 0, Math.max(pw, ph), Math.max(pw, ph));
      ctx.restore();
    },
    true,
  );

export const boil = (f: number, every = 4, n = 3) => Math.floor(f / every) % n;

const useGeometry = (make: () => THREE.BufferGeometry, deps: unknown[]) => {
  const geo = useMemo(make, deps);
  useLayoutEffect(() => () => geo.dispose(), [geo]);
  return geo;
};

const bent = (w: number, h: number, curl: number) => {
  const g = new THREE.PlaneGeometry(w, h, 16, 16);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / (w / 2);
    const y = p.getY(i) / (h / 2);
    p.setZ(i, curl * (x * x * 0.18 + Math.max(0, y) ** 3 * 0.12 + Math.abs(x * y) ** 4 * 0.3));
  }
  g.computeVertexNormals();
  return g;
};

export const Sheet: React.FC<{ tex: THREE.Texture; w: number; h: number; at: V3; rot?: V3; curl?: number; rough?: number; children?: ReactNode; shadow?: boolean }> = ({ tex, w, h, at, rot = [0, 0, 0], curl = 0.25, rough = 0.85, children, shadow = true }) => {
  const c = Math.round(curl * 200) / 200;
  const geo = useGeometry(() => bent(w, h, c), [w, h, c]);
  return (
    <group position={at} rotation={rot}>
      <mesh geometry={geo} castShadow={shadow} receiveShadow>
        <meshStandardMaterial map={tex} normalMap={paperNormal()} normalScale={new THREE.Vector2(0.3, 0.3)} roughness={rough} side={THREE.DoubleSide} envMapIntensity={0.5} />
      </mesh>
      <group position={[0, 0, curl * 0.12 + 0.012]}>{children}</group>
    </group>
  );
};

export const Ink: React.FC<{ tex: THREE.Texture; w: number; h: number; x?: number; y?: number; z?: number; rot?: number; p?: number; scale?: number; opacity?: number; order?: number; glow?: number }> = ({ tex, w, h, x = 0, y = 0, z = 0, rot = 0, p = 1, scale = 1, opacity = 1, order = 2, glow = 0 }) => {
  const q = Math.round(clamp01(p) * 300) / 300;
  const geo = useGeometry(() => {
    const g = new THREE.PlaneGeometry(w * Math.max(0.001, q), h);
    g.translate((-w * (1 - q)) / 2, 0, 0);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * q);
    return g;
  }, [w, h, q]);
  if (q <= 0 || opacity <= 0) return null;
  return (
    <mesh geometry={geo} position={[x, y, z + order * 0.004]} rotation={[0, 0, rot]} scale={[scale, scale, 1]} renderOrder={order} receiveShadow>
      <meshStandardMaterial map={tex} transparent opacity={opacity} roughness={0.7} depthWrite={false} polygonOffset polygonOffsetFactor={-2 - order} envMapIntensity={0.5} emissive={glow ? "#FFFFFF" : "#000000"} emissiveMap={glow ? tex : null} emissiveIntensity={glow} />
    </mesh>
  );
};

export const Slam: React.FC<{ f: number; at: number; tex: THREE.Texture; w: number; h: number; x?: number; y?: number; z?: number; rot?: number; order?: number }> = ({ f, at, tex, w, h, x = 0, y = 0, z = 0, rot = 0, order = 5 }) => {
  if (f < at - 3) return null;
  const k = tween(f, at - 3, at, EASE.in);
  const s = 1 + (1 - k) * 0.6 + (f >= at ? Math.exp(-(f - at) / 2.5) * 0.04 * Math.cos((f - at) * 1.4) : 0);
  return <Ink tex={tex} w={w} h={h} x={x} y={y} z={z + (1 - k) * 0.6} rot={rot + (1 - k) * 0.12} scale={s} opacity={0.25 + k * 0.75} order={order} />;
};

export const Picture: React.FC<{ tex: THREE.Texture; w: number; h: number; at: V3; rot?: V3; order?: number; dark?: number }> = ({ tex, w, h, at, rot = [0, 0, 0], order = 1, dark = 1 }) => (
  <mesh position={at} rotation={rot} renderOrder={order}>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial map={tex} transparent depthWrite={false} color={new THREE.Color(dark, dark, dark)} toneMapped={false} />
  </mesh>
);

const rounded = (w: number, h: number, d: number, r: number) => once(`rb${w}${h}${d}${r}`, () => new RoundedBoxGeometry(w, h, d, 3, r));

export const WoodBox: React.FC<{ size: V3; at: V3; rot?: V3; r?: number; tone?: "walnut" | "dark" | "oak"; color?: string }> = ({ size, at, rot = [0, 0, 0], r = 0.06, tone = "walnut", color = "#FFFFFF" }) => {
  const repeat: [number, number] = [Math.max(size[0], size[2]) / 5, Math.max(size[1], 0.2) / 5];
  const m = tone === "dark" ? darkWalnut() : walnut();
  const map = useMemo(() => {
    const t = m.map.clone();
    t.repeat.set(repeat[0], repeat[1]);
    t.needsUpdate = true;
    return t;
  }, [m, repeat[0], repeat[1]]);
  const normal = useMemo(() => {
    const t = m.normal.clone();
    t.repeat.set(repeat[0], repeat[1]);
    t.needsUpdate = true;
    return t;
  }, [m, repeat[0], repeat[1]]);
  return (
    <mesh geometry={rounded(size[0], size[1], size[2], Math.min(r, size[0] / 2.1, size[1] / 2.1, size[2] / 2.1))} position={at} rotation={rot} castShadow receiveShadow>
      <meshStandardMaterial map={map} normalMap={normal} normalScale={new THREE.Vector2(0.5, 0.5)} roughness={0.42} color={tone === "oak" ? "#E6B888" : color} envMapIntensity={0.9} />
    </mesh>
  );
};

export const Brass: React.FC<{ size: V3; at: V3; rot?: V3; r?: number; kind?: "box" | "rod" }> = ({ size, at, rot = [0, 0, 0], r = 0.04, kind = "box" }) => (
  <mesh position={at} rotation={rot} castShadow receiveShadow geometry={kind === "rod" ? undefined : rounded(size[0], size[1], size[2], r)}>
    {kind === "rod" ? <cylinderGeometry args={[size[0], size[0], size[1], 24]} /> : null}
    <meshStandardMaterial color={CT.brass} metalness={0.85} roughness={0.3} envMapIntensity={1.6} />
  </mesh>
);

export const PanelFace: React.FC<{ w: number; h: number; at: V3; cols: number; rows?: number; inset?: number; tone?: "walnut" | "dark" }> = ({ w, h, at, cols, rows = 1, inset = 0.35, tone = "walnut" }) => {
  const pw = (w - inset * (cols + 1)) / cols;
  const ph = (h - inset * (rows + 1)) / rows;
  return (
    <group position={at}>
      {Array.from({ length: cols * rows }, (_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const x = -w / 2 + inset + pw / 2 + c * (pw + inset);
        const y = h / 2 - inset - ph / 2 - r * (ph + inset);
        return (
          <group key={i} position={[x, y, 0]}>
            <WoodBox size={[pw, ph, 0.16]} at={[0, 0, 0.02]} r={0.05} tone={tone} />
            <WoodBox size={[pw * 0.78, ph * 0.82, 0.12]} at={[0, 0, 0.12]} r={0.1} tone={tone} />
          </group>
        );
      })}
    </group>
  );
};

export const Wall: React.FC<{ z?: number; x?: number; y?: number; w?: number; h?: number; cols?: number; rows?: number }> = ({ z = -8, x = 0, y = 0, w = 44, h = 24, cols = 10, rows = 3 }) => {
  const m = darkWalnut();
  const map = useMemo(() => {
    const t = m.map.clone();
    t.repeat.set(w / 5, h / 5);
    t.needsUpdate = true;
    return t;
  }, [m, w, h]);
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, h / 2, 0]} receiveShadow>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={map} normalMap={m.normal} roughness={0.55} envMapIntensity={0.6} />
      </mesh>
      <PanelFace w={w} h={h * 0.62} at={[0, h * 0.31 + 0.6, 0.02]} cols={cols} rows={rows} inset={0.45} tone="dark" />
      <WoodBox size={[w, 0.5, 0.5]} at={[0, h * 0.62 + 0.9, 0.25]} tone="dark" />
      <WoodBox size={[w, 0.7, 0.4]} at={[0, 0.35, 0.2]} tone="dark" />
    </group>
  );
};

export const Floor: React.FC<{ y?: number; size?: number; at?: [number, number] }> = ({ y = 0, size = 60, at = [0, 0] }) => {
  const m = floorWood();
  const map = useMemo(() => {
    const t = m.map.clone();
    t.repeat.set(size / 8, size / 8);
    t.needsUpdate = true;
    return t;
  }, [m, size]);
  const normal = useMemo(() => {
    const t = m.normal.clone();
    t.repeat.set(size / 8, size / 8);
    t.needsUpdate = true;
    return t;
  }, [m, size]);
  return (
    <mesh position={[at[0], y, at[1]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial map={map} normalMap={normal} roughness={0.38} envMapIntensity={0.8} />
    </mesh>
  );
};

export const Nameplate: React.FC<{ label: string; at: V3; w?: number }> = ({ label, at, w = 5.4 }) => {
  const tex = art(`plate${label}${w}`, w, 1, (ctx, pw, ph) => {
    ctx.fillStyle = "rgba(0,0,0,0)";
    ctx.clearRect(0, 0, pw, ph);
    text(ctx, label, pw / 2, ph * 0.7, { family: FONT.serif, weight: 400, size: 74, track: 0.01, color: "#2A1A08", align: "center" });
  }, true);
  return (
    <group position={at}>
      <Brass size={[w, 1, 0.08]} at={[0, 0, 0]} r={0.04} />
      <Ink tex={tex} w={w} h={1} z={0.045} order={3} />
    </group>
  );
};

export const Bench: React.FC<{ at?: V3; label: string; w?: number; h?: number }> = ({ at = [0, 0, 0], label, w = 15, h = 6.4 }) => (
  <group position={at}>
    <WoodBox size={[w, 0.6, 3.4]} at={[0, 0.3, 0]} tone="dark" />
    <WoodBox size={[w - 0.4, h - 0.6, 3]} at={[0, h / 2 + 0.3, 0]} />
    <PanelFace w={w - 1.4} h={h - 2.6} at={[0, h / 2 - 0.4, 1.5]} cols={3} />
    <WoodBox size={[w + 0.6, 0.5, 3.9]} at={[0, h + 0.25, 0.1]} tone="dark" />
    <WoodBox size={[w + 0.2, 0.3, 0.3]} at={[0, h - 0.25, 1.6]} tone="dark" r={0.12} />
    <Nameplate label={label} at={[0, h - 1.05, 1.55]} />
  </group>
);

export const Chair: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh geometry={rounded(4.2, 7.2, 0.9, 0.4)} castShadow receiveShadow>
      <meshStandardMaterial color={CT.leather} roughness={0.5} envMapIntensity={0.9} />
    </mesh>
    {Array.from({ length: 9 }, (_, i) => (
      <mesh key={i} position={[-1.8 + (i % 3) * 1.8 + 0, 2.6 - Math.floor(i / 3) * 1.9, 0.46]}>
        <sphereGeometry args={[0.09, 12, 8]} />
        <meshStandardMaterial color={CT.brass} metalness={0.8} roughness={0.35} />
      </mesh>
    ))}
  </group>
);

export const Gavel: React.FC<{ at: V3; angle: number; yaw?: number; handle?: number; scale?: number }> = ({ at, angle, yaw = 0, handle = 3.4, scale = 1 }) => {
  const m = darkWalnut();
  return (
    <group position={at} rotation={[0, yaw, angle]} scale={scale}>
      <group position={[0, 0, 0]}>
        <mesh rotation={[0, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.46, 0.46, 1.5, 40]} />
          <meshStandardMaterial map={m.map} normalMap={m.normal} roughness={0.32} color="#C08A5A" envMapIntensity={1.1} />
        </mesh>
        {[-0.48, 0.48].map((y) => (
          <mesh key={y} position={[0, y, 0]} castShadow>
            <cylinderGeometry args={[0.475, 0.475, 0.12, 40]} />
            <meshStandardMaterial color={CT.brass} metalness={0.85} roughness={0.28} envMapIntensity={1.5} />
          </mesh>
        ))}
        <mesh position={[handle / 2 + 0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.12, 0.16, handle, 24]} />
          <meshStandardMaterial map={m.map} roughness={0.32} color="#C08A5A" envMapIntensity={1.1} />
        </mesh>
        <mesh position={[handle + 0.32, 0, 0]} castShadow>
          <sphereGeometry args={[0.19, 20, 14]} />
          <meshStandardMaterial map={m.map} roughness={0.32} color="#C08A5A" />
        </mesh>
      </group>
    </group>
  );
};

export const SoundBlock: React.FC<{ at: V3 }> = ({ at }) => {
  const m = darkWalnut();
  return (
    <group position={at}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.15, 0.46, 48]} />
        <meshStandardMaterial map={m.map} normalMap={m.normal} roughness={0.3} color="#B07848" envMapIntensity={1.1} />
      </mesh>
    </group>
  );
};

export const gavelAngle = (f: number, hits: number[], raise = 0.75, lift = 9, rest = 0.06) => {
  let a = rest;
  for (const h of hits) {
    const k = f - h;
    if (k >= -lift && k < 0) a = Math.max(a, raise * (1 - EASE.in(clamp01((k + lift) / lift))) ** 0.5 * (k < -lift * 0.6 ? clamp01((k + lift) / (lift * 0.4)) : 1));
    if (k >= 0 && k < 10) a = Math.max(rest, Math.max(a, Math.exp(-k / 2.2) * 0.12 * Math.abs(Math.sin(k * 0.9))));
  }
  return a;
};

export const Easel: React.FC<{ at: V3; h?: number; ledge?: number }> = ({ at, h = 15, ledge = 1.2 }) => (
  <group position={at}>
    <WoodBox size={[0.36, h, 0.3]} at={[-3.6, h / 2, -0.6]} rot={[0.06, 0, -0.17]} tone="dark" />
    <WoodBox size={[0.36, h, 0.3]} at={[3.6, h / 2, -0.6]} rot={[0.06, 0, 0.17]} tone="dark" />
    <WoodBox size={[0.36, h * 0.95, 0.3]} at={[0, h * 0.46, -2.4]} rot={[-0.24, 0, 0]} tone="dark" />
    <WoodBox size={[9.6, 0.34, 0.9]} at={[0, ledge, 0]} tone="dark" r={0.08} />
    <WoodBox size={[9.6, 0.5, 0.12]} at={[0, ledge + 0.2, 0.42]} tone="dark" r={0.05} />
  </group>
);

export const Board: React.FC<{ front: THREE.Texture; back?: THREE.Texture; w: number; h: number; at: V3; flip?: number; tilt?: number; children?: ReactNode; backChildren?: ReactNode }> = ({ front, back, w, h, at, flip = 0, tilt = -0.05, children, backChildren }) => (
  <group position={at} rotation={[tilt, 0, 0]}>
    <group rotation={[0, flip * Math.PI, 0]}>
      <mesh geometry={rounded(w, h, 0.22, 0.04)} castShadow receiveShadow>
        <meshStandardMaterial color="#F3F0EA" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0, 0.115]} receiveShadow>
        <planeGeometry args={[w - 0.04, h - 0.04]} />
        <meshStandardMaterial map={front} normalMap={paperNormal()} normalScale={new THREE.Vector2(0.25, 0.25)} roughness={0.78} envMapIntensity={0.5} />
      </mesh>
      <group position={[0, 0, 0.12]}>{children}</group>
      {back ? (
        <group rotation={[0, Math.PI, 0]}>
          <mesh position={[0, 0, 0.115]} receiveShadow>
            <planeGeometry args={[w - 0.04, h - 0.04]} />
            <meshStandardMaterial map={back} normalMap={paperNormal()} normalScale={new THREE.Vector2(0.25, 0.25)} roughness={0.78} envMapIntensity={0.5} />
          </mesh>
          <group position={[0, 0, 0.12]}>{backChildren}</group>
        </group>
      ) : null}
    </group>
  </group>
);

export const exhibitTag = (label: string) =>
  art(`tag${label}`, 3.4, 1.3, (ctx, w, h) => {
    stock(ctx, w, h, CT.tag, 0.12);
    ctx.strokeStyle = "rgba(23,21,26,0.85)";
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    text(ctx, label, w / 2, h * 0.66, { size: 62, weight: 760, track: -0.03, align: "center" });
  });

export const Dock: React.FC<{ at: V3; w?: number; h?: number; gate?: number; label?: string }> = ({ at, w = 12, h = 4.6, gate = 0, label = "Defendant" }) => (
  <group position={at}>
    <WoodBox size={[w, h, 0.5]} at={[0, h / 2, 0]} />
    <PanelFace w={w - 0.6} h={h - 1.2} at={[0, h / 2 - 0.2, 0.25]} cols={3} />
    <WoodBox size={[w + 0.5, 0.42, 1.1]} at={[0, h + 0.2, 0]} tone="dark" />
    {[-w / 2, w / 2].map((x) => (
      <Brass key={x} kind="rod" size={[0.09, 1.4, 0]} at={[x * 0.92, h + 1.0, 0]} />
    ))}
    <group position={[(-w / 2) * 0.92, h + 1.6, 0]} rotation={[0, -gate * 1.3, 0]}>
      <Brass kind="rod" size={[0.11, w * 0.92, 0]} at={[w * 0.46, 0, 0]} rot={[0, 0, Math.PI / 2]} />
    </group>
    <Nameplate label={label} at={[0, h + 0.25, 0.62]} w={4.4} />
  </group>
);

export const Envelope: React.FC<{ front: THREE.Texture; at: V3; rot?: V3; w?: number; h?: number; children?: ReactNode }> = ({ front, at, rot = [0, 0, 0], w = 6.4, h = 4.2, children }) => (
  <group position={at} rotation={rot}>
    <mesh geometry={rounded(w, h, 0.08, 0.03)} castShadow receiveShadow>
      <meshStandardMaterial color="#EFE6D2" roughness={0.85} />
    </mesh>
    <mesh position={[0, 0, 0.042]} receiveShadow>
      <planeGeometry args={[w - 0.02, h - 0.02]} />
      <meshStandardMaterial map={front} normalMap={paperNormal()} normalScale={new THREE.Vector2(0.3, 0.3)} roughness={0.82} envMapIntensity={0.5} />
    </mesh>
    <group position={[0, 0, 0.05]}>{children}</group>
  </group>
);

export const Window: React.FC<{ at: V3; w?: number; h?: number; cols?: number; rows?: number; glow?: number }> = ({ at, w = 9, h = 12, cols = 3, rows = 4, glow = 1 }) => {
  const bar = 0.22;
  const pw = (w - bar * (cols + 1)) / cols;
  const ph = (h - bar * (rows + 1)) / rows;
  return (
    <group position={at}>
      <WoodBox size={[w + 0.8, h + 0.8, 0.3]} at={[0, 0, -0.2]} tone="dark" />
      {Array.from({ length: cols * rows }, (_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const k = 0.86 + ((i * 37) % 11) / 80;
        return (
          <mesh key={i} position={[-w / 2 + bar + pw / 2 + c * (pw + bar), h / 2 - bar - ph / 2 - r * (ph + bar), 0]}>
            <planeGeometry args={[pw, ph]} />
            <meshBasicMaterial color={new THREE.Color("#FFE9C8").multiplyScalar(glow * k * (1 - r * 0.05))} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

export const Table: React.FC<{ at: V3; w?: number; d?: number }> = ({ at, w = 44, d = 34 }) => (
  <group position={at}>
    <WoodBox size={[w, 0.6, d]} at={[0, -0.3, 0]} r={0.12} />
  </group>
);

export const Pew: React.FC<{ at: V3; w?: number }> = ({ at, w = 22 }) => (
  <group position={at}>
    <WoodBox size={[w, 0.5, 3]} at={[0, 3, 0]} r={0.12} />
    <WoodBox size={[w, 5.2, 0.45]} at={[0, 5.8, -1.5]} r={0.1} />
    <PanelFace w={w} h={3} at={[0, 1.4, 1.3]} cols={4} tone="dark" />
    <WoodBox size={[w + 0.4, 0.4, 0.8]} at={[0, 8.5, -1.5]} tone="dark" r={0.15} />
  </group>
);

export type Cam = { pos: V3; tgt: V3; fov: number; roll?: number };

const HALF = (fov: number) => Math.tan((fov * Math.PI) / 360);

export const tableCam = (cx: number, cz: number, s: number, o: { tilt?: number; mid?: number; ox?: number; fov?: number; y?: number } = {}): Cam => {
  const fov = o.fov ?? 44;
  const tilt = o.tilt ?? 0.36;
  const d = 960 / (s * HALF(fov));
  const tz = cz + (960 - (o.mid ?? 720)) / (s * Math.cos(tilt));
  const y = o.y ?? 0;
  return { pos: [cx + (o.ox ?? 0), y + d * Math.cos(tilt), tz + d * Math.sin(tilt)], tgt: [cx, y, tz], fov };
};

export const frameOn = (cx: number, cy: number, s: number, o: { z?: number; ox?: number; oy?: number; mid?: number; fov?: number; roll?: number } = {}): Cam => {
  const fov = o.fov ?? 40;
  const ay = cy - (960 - (o.mid ?? 760)) / s;
  const z = o.z ?? 0;
  return { pos: [cx + (o.ox ?? 0), ay + (o.oy ?? 0), z + 960 / (s * HALF(fov))], tgt: [cx, ay, z], fov, roll: o.roll ?? 0 };
};

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const mixCam = (a: Cam, b: Cam, k: number): Cam => ({ pos: mix3(a.pos, b.pos, k), tgt: mix3(a.tgt, b.tgt, k), fov: mix(a.fov, b.fov, k), roll: mix(a.roll ?? 0, b.roll ?? 0, k) });

export const shake = (f: number, c: Cam, hits: [number, number][]): Cam => {
  let x = 0;
  let y = 0;
  for (const [at, amp] of hits) {
    const k = f - at;
    if (k < 0 || k > 24) continue;
    const a = amp * Math.exp(-k / 3.6);
    x += a * Math.sin(k * 2.3 + 0.6) * 0.6;
    y += a * Math.cos(k * 2.9);
  }
  return { ...c, pos: [c.pos[0] + x, c.pos[1] + y, c.pos[2]], tgt: [c.tgt[0] + x * 0.7, c.tgt[1] + y * 0.7, c.tgt[2]], roll: (c.roll ?? 0) + x * 0.01 };
};

const Rig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const apply = () => {
    camera.fov = cam.fov;
    camera.aspect = 1080 / 1920;
    camera.near = 0.3;
    camera.far = 200;
    camera.position.set(...cam.pos);
    camera.up.set(Math.sin(cam.roll ?? 0), Math.cos(cam.roll ?? 0), 0);
    camera.lookAt(...cam.tgt);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
  apply();
  useLayoutEffect(apply);
  return null;
};

const Reflections: React.FC<{ intensity: number }> = ({ intensity }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new THREE.Scene();
    room.background = new THREE.Color("#120C08");
    const card = (sx: number, sy: number, at: V3, color: string, power: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(...at);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    card(3, 5, [-5, 4, 3], "#FFE2B8", 14);
    card(7, 7, [3, 3, 8], "#D2B08A", 0.9);
    card(14, 14, [0, 0, -7], "#4A2C18", 0.5);
    card(10, 2, [0, -5, 4], "#B07A48", 1.2);
    const target = pmrem.fromScene(room, 0.02);
    scene.environment = target.texture;
    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  scene.environmentIntensity = intensity;
  return null;
};

export type Light = { aim: V3; from?: V3; color?: string; power?: number; angle?: number; fill?: number; window?: boolean; penumbra?: number };

const Key: React.FC<{ light: Light }> = ({ light }) => {
  const spot = useMemo(() => new THREE.SpotLight(), []);
  const from = light.from ?? [-15, 13, 13];
  spot.position.set(light.aim[0] + from[0], light.aim[1] + from[1], light.aim[2] + from[2]);
  spot.target.position.set(...light.aim);
  spot.color.set(light.color ?? CT.key);
  spot.intensity = light.power ?? 7;
  spot.angle = light.angle ?? 0.5;
  spot.penumbra = light.penumbra ?? 0.25;
  spot.decay = 0;
  spot.castShadow = true;
  spot.map = light.window === false ? null : windowGobo();
  spot.shadow.mapSize.set(2048, 2048);
  spot.shadow.radius = 2;
  spot.shadow.bias = -0.0004;
  spot.shadow.normalBias = 0.03;
  spot.shadow.camera.near = 4;
  spot.shadow.camera.far = 90;
  return (
    <>
      <primitive object={spot} />
      <primitive object={spot.target} />
    </>
  );
};

const Motes: React.FC<{ f: number; at: V3; color: string; count?: number }> = ({ f, at, color, count = 150 }) => {
  const geo = useGeometry(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(count * 3);
  const wrap = (v: number, c: number, size: number) => ((((v - c + size / 2) % size) + size) % size) + c - size / 2;
  for (let i = 0; i < count; i++) {
    const r = (k: string) => random(`mote${k}${i}`);
    pos[i * 3] = wrap(r("x") * 18 + Math.sin(f * 0.013 + i) * 0.5 + f * 0.006, at[0], 18);
    pos[i * 3 + 1] = wrap(r("y") * 24 - f * 0.01 * (0.4 + r("v")), at[1], 24);
    pos[i * 3 + 2] = at[2] + r("z") * 10;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return (
    <points geometry={geo} renderOrder={30} frustumCulled={false}>
      <pointsMaterial map={softDot()} color={color} size={0.16} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
};

export const Dust: React.FC<{ f: number; at: number; origin: V3; count?: number; spread?: number; color?: string }> = ({ f, at, origin, count = 14, spread = 3, color = "#E8D2B0" }) => {
  const k = f - at;
  if (k < 0 || k > 36) return null;
  return (
    <group position={origin}>
      {Array.from({ length: count }, (_, i) => {
        const a = random(`dust-a${i}`) * Math.PI * 2;
        const go = 1 - Math.exp(-k / (4 + random(`dust-t${i}`) * 6));
        const s = 0.9 + go * (1.4 + random(`dust-s${i}`) * 1.8);
        return (
          <sprite key={i} position={[Math.cos(a) * go * spread, Math.abs(Math.sin(a)) * go * spread * 0.45, 0.4 + go * 0.6]} scale={[s, s, 1]} renderOrder={25}>
            <spriteMaterial map={puff()} color={color} transparent opacity={Math.min(1, (k + 1) / 2) * Math.exp(-k / 8) * 0.5} depthWrite={false} rotation={a} />
          </sprite>
        );
      })}
    </group>
  );
};

export const CourtStage: React.FC<{ f: number; cam: Cam; light: Light; children: ReactNode; motes?: boolean; bg?: string; fog?: [number, number]; ambient?: number }> = ({ f, cam, light, children, motes = true, bg = "#0E0907", fog = [30, 80], ambient = 0.55 }) => (
  <ThreeCanvas width={1080} height={1920} dpr={1} shadows="percentage" gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1 }} camera={{ fov: 40, near: 0.3, far: 200, position: [0, 0, 24] }}>
    <color attach="background" args={[bg]} />
    <fog attach="fog" args={[bg, fog[0], fog[1]]} />
    <Rig cam={cam} />
    <Reflections intensity={light.fill ?? 0.35} />
    <Key light={light} />
    <hemisphereLight args={["#FFE6C8", "#4A3020", ambient]} />
    <directionalLight position={[cam.tgt[0] + 12, cam.tgt[1] + 2, cam.tgt[2] + 8]} intensity={0.25} color="#9DB4FF" />
    {children}
    {motes ? <Motes f={f} at={[cam.tgt[0] + (cam.pos[0] - cam.tgt[0]) * 0.45, cam.tgt[1] + (cam.pos[1] - cam.tgt[1]) * 0.45, cam.tgt[2] + (cam.pos[2] - cam.tgt[2]) * 0.3]} color={light.color ?? CT.key} /> : null}
  </ThreeCanvas>
);

export const Shafts: React.FC<{ f: number; strength?: number; angle?: number }> = ({ f, strength = 1, angle = 28 }) => {
  const sway = Math.sin(f * 0.02) * 0.04;
  const bands = [
    [8, 9],
    [21, 7],
    [33, 10],
    [48, 6],
  ];
  return (
    <div style={{ position: "absolute", inset: -400, pointerEvents: "none", mixBlendMode: "screen", opacity: strength * (0.95 + sway), transform: `rotate(${angle}deg)` }}>
      {bands.map(([x, w], i) => (
        <div key={i} style={{ position: "absolute", top: 0, bottom: 0, left: `${x}%`, width: `${w}%`, background: "linear-gradient(180deg, rgba(255,214,160,0.22) 0%, rgba(255,214,160,0.08) 45%, rgba(255,214,160,0) 80%)", filter: "blur(18px)" }} />
      ))}
    </div>
  );
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const CourtCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1190 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 8}px)` }}>
      <div style={{ background: "#120D0A", borderRadius: 12, padding: "12px 30px 17px", fontFamily: FONT.display, fontWeight: 650, fontSize: 64, lineHeight: 1.14, letterSpacing: "-0.035em", whiteSpace: "nowrap", boxShadow: "8px 14px 30px rgba(0,0,0,0.45)", border: "2px solid rgba(212,162,76,0.35)" }}>
        {cur.words.map((x, i) => (
          <span key={i} style={{ color: f >= x.at - 1 ? "#FFF6E6" : "rgba(255,246,230,0.38)" }}>
            {x.text}
            {i < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

type Pt = [number, number];

export const tube = (pts: Pt[], widths: number[]) => {
  const left: Pt[] = [];
  const right: Pt[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)]!;
    const b = pts[Math.min(pts.length - 1, i + 1)]!;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l;
    const ny = dx / l;
    const r = widths[i]! / 2;
    left.push([p[0] + nx * r, p[1] + ny * r]);
    right.push([p[0] - nx * r, p[1] - ny * r]);
  });
  const all = [...left, ...right.reverse()];
  return `M ${all.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ")} Z`;
};

const SKIN = "#C89676";
const SKIN_DARK = "#8A5A44";
const CHARCOAL = "#231E1C";

const fist = (p: SketchPen, at: Pt, angle: number, s: number, light = 0.6) => {
  const { ctx } = p;
  ctx.save();
  ctx.translate(at[0], at[1]);
  ctx.rotate(angle);
  ctx.scale(s, s);
  const box: [number, number, number, number] = [-60, -60, 120, 120];
  const body = "M -40 -30 C -10 -44 30 -42 46 -24 C 55 -6 52 22 40 33 C 20 44 -20 42 -38 31 C -50 12 -50 -16 -40 -30 Z";
  p.fill(body, light < 0.5 ? "#7A5442" : SKIN, { box, angle: -0.6, density: 3.2, stroke: 2.4 });
  p.rim(body, SKIN_DARK, [50, 40], [-40, -30], { box, reach: 0.55 });
  p.rim(body, "#F2D3B4", [-40, -40], [40, 30], { box, reach: 0 + light * 0.5 });
  p.line(body, CHARCOAL, 3.2);
  ["M 42 -10 C 22 -8 2 -8 -18 -13", "M 44 6 C 24 8 4 8 -16 3", "M 40 21 C 22 23 4 23 -14 19"].forEach((d) => p.line(d, CHARCOAL, 2.4, 0.7));
  const thumb = "M -36 -28 C -14 -50 22 -50 32 -34 C 22 -27 2 -24 -24 -18 Z";
  p.fill(thumb, "#D7A688", { box, angle: -0.4, density: 3, stroke: 2.2 });
  p.line(thumb, CHARCOAL, 2.8);
  ctx.restore();
};

const drawGavel = (p: SketchPen, hand: Pt, head: Pt) => {
  const dx = head[0] - hand[0];
  const dy = head[1] - hand[1];
  const l = Math.hypot(dx, dy);
  const ux = dx / l;
  const uy = dy / l;
  const handle = tube([[hand[0] - ux * 40, hand[1] - uy * 40], head], [20, 16]);
  p.fill(handle, "#6A3A1E", { angle: Math.atan2(uy, ux), density: 2.5, stroke: 2 });
  p.line(handle, CHARCOAL, 3);
  const nx = -uy;
  const ny = ux;
  const barrel = tube(
    [
      [head[0] - nx * 70, head[1] - ny * 70],
      [head[0] + nx * 70, head[1] + ny * 70],
    ],
    [74, 74],
  );
  p.fill(barrel, "#7A4424", { angle: Math.atan2(ny, nx), density: 3, stroke: 2.6 });
  p.rim(barrel, "#E8B878", [head[0] - 60, head[1] - 60], [head[0] + 40, head[1] + 40], { reach: 0.5 });
  [-48, 48].forEach((k) => {
    const band = tube(
      [
        [head[0] + nx * (k - 7), head[1] + ny * (k - 7)],
        [head[0] + nx * (k + 7), head[1] + ny * (k + 7)],
      ],
      [78, 78],
    );
    p.fill(band, "#C99A45", { density: 2, stroke: 2 });
  });
  p.line(barrel, CHARCOAL, 3.4);
};

export type JudgePose = "up" | "down";
export const JUDGE = { w: 10, h: 9 };

export const judgeArt = (pose: JudgePose, v: number) =>
  sketchArt(`judge${pose}`, JUDGE.w, JUDGE.h, v, (p) => {
    const chalk = "#F3D9A8";
    const robe = "M 150 900 C 160 720 220 615 330 585 L 430 558 L 570 558 L 670 585 C 780 615 840 720 850 900 Z";
    p.fill(robe, "#121016", { angle: -1.2, density: 1.4, stroke: 4, base: 0.96 });
    p.rim(robe, "#FFD7A6", [500, 560], [500, 760], { reach: 0.12 });
    p.rim(robe, "#C9A988", [150, 700], [420, 700], { reach: 0.22 });
    p.rim(robe, "#5A5870", [800, 900], [500, 600], { reach: 0.5 });
    p.line(robe, "#0A0A0C", 5);
    p.line("M 500 575 C 503 700 498 800 500 900", "#6A5E6E", 3, 0.6);
    p.line("M 330 600 C 340 700 330 800 345 900", "#5A505E", 2.5, 0.45);
    p.line("M 690 610 C 676 700 690 800 672 900", "#5A505E", 2.5, 0.45);
    const neck = "M 446 455 L 554 455 L 562 575 L 438 575 Z";
    p.fill(neck, "#2E211C", { angle: -0.8, density: 2 });
    const bands = ["M 468 562 L 497 562 L 493 690 L 463 684 Z", "M 503 562 L 532 562 L 537 684 L 507 690 Z"];
    bands.forEach((d) => {
      p.fill(d, "#C9BFB0", { angle: -1.4, density: 2, stroke: 2.2 });
      p.line(d, CHARCOAL, 2.4, 0.7);
    });
    const head = "M 500 262 C 562 262 596 320 594 386 C 592 452 554 502 500 502 C 446 502 408 452 406 386 C 404 320 438 262 500 262 Z";
    p.fill(head, "#1A1312", { angle: -0.7, density: 0.7, stroke: 3, base: 1 });
    p.rim(head, "#FFD7A6", [404, 380], [520, 380], { reach: 0.14 });
    p.rim(head, "#FFD7A6", [596, 380], [480, 380], { reach: 0.12 });
    ["M 416 392 C 404 384 398 410 410 432 C 418 444 426 440 428 428", "M 584 392 C 596 384 602 410 590 432 C 582 444 574 440 572 428"].forEach((d) => p.line(d, "#2A1C16", 2.6, 0.8));
    p.line("M 452 470 C 476 492 524 494 548 470", "#4A3228", 2.4, 0.5);
    p.line(head, "#0E0B0A", 4);
    const hair = "M 404 392 C 392 300 438 240 502 238 C 570 240 612 300 598 392 C 590 336 562 300 502 296 C 446 300 414 336 404 392 Z";
    p.fill(hair, "#3E3A38", { angle: -1.1, density: 2.4, stroke: 3 });
    p.rim(hair, "#FFF1DC", [500, 236], [500, 330], { reach: 0.45 });
    p.line(hair, "#0E0B0A", 3.4);
    const up = pose === "up";
    const shoulder: Pt = [700, 640];
    const elbow: Pt = up ? [880, 560] : [880, 610];
    const wrist: Pt = up ? [828, 390] : [790, 690];
    const sleeve = tube([shoulder, [(shoulder[0] + elbow[0]) / 2 + 10, (shoulder[1] + elbow[1]) / 2], elbow, wrist], [150, 160, 150, 120]);
    p.fill(sleeve, "#141118", { angle: -1, density: 1.6, stroke: 4, base: 0.96 });
    p.rim(sleeve, chalk, [elbow[0] + 80, elbow[1] - 120], [elbow[0] - 60, elbow[1] + 60], { reach: 0.3 });
    p.line(sleeve, "#0A0A0C", 4.6);
    const cuff = tube([wrist, [wrist[0] + (up ? -6 : -14), wrist[1] + (up ? -18 : 10)]], [118, 118]);
    p.fill(cuff, "#D9CFC0", { density: 2, stroke: 2 });
    const handAt: Pt = up ? [818, 350] : [760, 708];
    if (up) drawGavel(p, handAt, [680, 270]);
    else {
      const block = "M 540 772 C 540 752 720 752 720 772 L 720 800 L 540 800 Z";
      p.fill(block, "#5A3018", { angle: 0, density: 2.5 });
      p.line(block, CHARCOAL, 3);
      drawGavel(p, handAt, [630, 690]);
      ["M 540 650 L 500 624", "M 590 622 L 574 584", "M 690 624 L 712 588"].forEach((d) => p.line(d, "#FFF1D6", 6, 0.95));
    }
    fist(p, handAt, up ? -2.2 : 0.35, 1.05, 0.3);
  });

export const armArt = (kind: "bailiff" | "counsel", v: number) =>
  sketchArt(`arm${kind}`, 9, 4, v, (p) => {
    const bailiff = kind === "bailiff";
    const cloth = bailiff ? "#1E2B4A" : "#3B3A40";
    const sleeve = tube(
      [
        [900, 210],
        [640, 205],
        [400, 205],
        [250, 200],
      ],
      [190, 180, 160, 140],
    );
    p.fill(sleeve, cloth, { angle: -0.15, density: 1.8, stroke: 4 });
    p.rim(sleeve, bailiff ? "#8FA6D6" : "#B7B0A8", [400, 100], [420, 260], { reach: 0.45 });
    p.line(sleeve, CHARCOAL, 4);
    p.line("M 860 160 C 700 170 560 180 420 175", bailiff ? "#0F1730" : "#22212A", 3, 0.5);
    if (bailiff) {
      const stripe = tube(
        [
          [300, 200],
          [276, 200],
        ],
        [146, 146],
      );
      p.fill(stripe, "#D4A24C", { density: 2, stroke: 2 });
    } else {
      const cuff = tube(
        [
          [262, 200],
          [226, 200],
        ],
        [128, 128],
      );
      p.fill(cuff, "#F1EBE2", { density: 2, stroke: 2 });
      p.line(cuff, CHARCOAL, 2.6, 0.7);
    }
    fist(p, [170, 205], Math.PI, 1.25);
    if (!bailiff) {
      const penBody = tube(
        [
          [190, 150],
          [60, 330],
        ],
        [22, 16],
      );
      p.fill(penBody, "#14110F", { density: 2, stroke: 2 });
      p.line("M 190 150 L 60 330", "#C99A45", 2, 0.6);
    }
  });

export const Figure: React.FC<{ tex: THREE.Texture; w: number; h: number; at: V3; rot?: V3; scale?: number; dark?: number; order?: number }> = ({ tex, w, h, at, rot = [0, 0, 0], scale = 1, dark = 1, order = 4 }) => (
  <mesh position={at} rotation={rot} scale={[scale, scale, 1]} renderOrder={order}>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial map={tex} transparent alphaTest={0.02} depthWrite={false} color={new THREE.Color(dark, dark, dark)} side={THREE.DoubleSide} />
  </mesh>
);
