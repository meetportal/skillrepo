import { loadFont } from "@remotion/fonts";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, type ReactNode } from "react";
import { Img, random, staticFile } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { EASE, FONT, tween } from "./premium";

export type V3 = [number, number, number];

export const RC = {
  ink: "#1C1B20",
  red: "#C81E28",
  paper: "#F7F4EC",
  paperBack: "#ECE8DE",
  plastic: "#4A4B52",
  lid: "#34353B",
  steel: "#C9CDD3",
  brass: "#D2A04A",
  key: "#FFD9A6",
  green: "#3BE37A",
  amber: "#FF4A3A",
  night: "#0B0807",
};

export const MONO = "CounterMono";
export const PX = 150;
export const PAPER_W = 8;
export const MARGIN = 0.45;
export const LEAD = 0.42;

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

const lattice = (x: number, y: number, seed: number) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const noise = (x: number, y: number, p: number, seed: number, q = p) => {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const m = (n: number) => ((n % p) + p) % p;
  const my = (n: number) => ((n % q) + q) % q;
  const a = lattice(m(x0), my(y0), seed);
  const b = lattice(m(x0 + 1), my(y0), seed);
  const c = lattice(m(x0), my(y0 + 1), seed);
  const d = lattice(m(x0 + 1), my(y0 + 1), seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

const fbm = (x: number, y: number, p: number, seed: number, octaves = 4) => {
  let sum = 0;
  let amp = 0.5;
  let k = 1;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x * k, y * k, p * k, seed + i * 17);
    amp *= 0.5;
    k *= 2;
  }
  return sum;
};

const cache = new Map<string, unknown>();
const once = <T,>(key: string, make: () => T): T => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
};

const makeCanvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
};

const asTexture = (c: HTMLCanvasElement, srgb = true, tile = false) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 16;
  if (tile) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

const paint = (w: number, h: number, pixel: (x: number, y: number, i: number) => [number, number, number, number?]) => {
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const [r, g, b, a = 255] = pixel(x, y, i);
      img.data[i * 4] = r;
      img.data[i * 4 + 1] = g;
      img.data[i * 4 + 2] = b;
      img.data[i * 4 + 3] = a;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
};

const normalMap = (height: Float32Array, s: number, strength: number) =>
  asTexture(
    paint(s, s, (x, y) => {
      const at = (a: number, b: number) => height[((b + s) % s) * s + ((a + s) % s)]!;
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const l = 1 / Math.hypot(dx, dy, 1);
      return [(-dx * l * 0.5 + 0.5) * 255, (dy * l * 0.5 + 0.5) * 255, (l * 0.5 + 0.5) * 255];
    }),
    false,
    true,
  );

let logoImage: HTMLImageElement | null = null;

export const loadCounterAssets = () =>
  Promise.all([
    ...(
      [
        ["Medium", "500"],
        ["Bold", "700"],
        ["ExtraBold", "800"],
      ] as const
    ).map(([file, weight]) => loadFont({ family: MONO, url: staticFile(`fonts/10-JetBrainsMono-${file}.ttf`), weight })),
    new Promise<void>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        logoImage = img;
        resolve();
      };
      img.onerror = () => reject(new Error("logo"));
      img.src = staticFile("logos/mailinfra-logo-color.svg");
    }),
  ]).then(() => document.fonts.ready);

const inkLogo = (h: number, color: string) => {
  const w = (h * 143.71) / 32;
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d")!;
  if (logoImage) ctx.drawImage(logoImage, 0, 0, w, h);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  return c;
};

const woodTex = () =>
  once("wood", () => {
    const s = 1024;
    const height = new Float32Array(s * s);
    const map = paint(s, s, (x, y, i) => {
      const plank = Math.floor((y / s) * 3);
      const v = (y / s) * 3 - plank;
      const id = lattice(plank, 1, 9);
      const warp = noise((x / s) * 3, (y / s) * 6, 3, 12, 6) + noise((x / s) * 9, (y / s) * 18, 9, 13, 18) * 0.4;
      const ring = Math.sin((v * 2.6 + warp * 2.2 + id * 5) * Math.PI * 2) * 0.5 + 0.5;
      const streak = noise((x / s) * 6, (y / s) * 150, 6, 40, 150) * 0.6 + noise((x / s) * 20, (y / s) * 380, 20, 41, 380) * 0.4;
      const seam = clamp01(Math.min(v, 1 - v) / 0.01);
      const t = (0.62 + id * 0.18 + ring * 0.14 + (streak - 0.5) * 0.3) * (0.25 + 0.75 * seam);
      height[i] = seam * 0.8 + streak * 0.16;
      return [t * 150, t * 92, t * 54];
    });
    return { map: asTexture(map, true, true), normal: normalMap(height, s, 1.2) };
  });

const plasticTex = () =>
  once("plastic", () => {
    const s = 256;
    const height = new Float32Array(s * s);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) height[y * s + x] = noise(x / 1.5, y / 1.5, s / 1.5, 77) * 0.8 + noise(x / 6, y / 6, s / 6, 78) * 0.2;
    return normalMap(height, s, 0.9);
  });

const paperNormal = () =>
  once("paperNormal", () => {
    const s = 512;
    const height = new Float32Array(s * s);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) height[y * s + x] = fbm((x / s) * 40, (y / s) * 40, 40, 21, 3);
    return normalMap(height, s, 0.7);
  });

const dot = () =>
  once("dot", () => {
    const c = makeCanvas(128, 128);
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.2, "rgba(255,255,255,0.5)");
    g.addColorStop(0.55, "rgba(255,255,255,0.12)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return asTexture(c);
  });

const smoke = () =>
  once("smoke", () =>
    asTexture(
      paint(256, 256, (x, y) => {
        const r = Math.hypot(x - 128, y - 128) / 128;
        return [255, 255, 255, clamp01((1 - r) * 1.5 * (fbm(x / 42, y / 42, 512, 60, 5) * 2.1 - 0.42)) * 255];
      }),
    ),
  );

const shopWall = () =>
  once("shopWall", () => {
    const W = 1600;
    const H = 1600;
    const c = makeCanvas(W, H);
    const ctx = c.getContext("2d")!;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#1A110C");
    bg.addColorStop(0.55, "#2A1A10");
    bg.addColorStop(1, "#120C09");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    ctx.filter = "blur(10px)";
    const shelfY = [300, 620, 940, 1260];
    shelfY.forEach((sy, k) => {
      ctx.fillStyle = "#4A2E1A";
      ctx.fillRect(0, sy, W, 26);
      let x = -20 + lattice(k, 3, 5) * 60;
      let n = 0;
      while (x < W) {
        const r = (q: number) => lattice(n, k * 13 + q, 31);
        const w = 40 + r(1) * 90;
        const h = 90 + r(2) * 170;
        const hue = r(3);
        const col = hue < 0.25 ? "#6E3B22" : hue < 0.45 ? "#8A6A3A" : hue < 0.6 ? "#3B4A3A" : hue < 0.75 ? "#7A2E22" : hue < 0.9 ? "#C9A46A" : "#5A4A6A";
        ctx.fillStyle = col;
        ctx.globalAlpha = 0.8 + r(4) * 0.2;
        if (r(5) > 0.5) {
          ctx.beginPath();
          ctx.roundRect(x, sy - h, w, h, 10);
          ctx.fill();
          ctx.fillStyle = "rgba(255,220,170,0.18)";
          ctx.fillRect(x + w * 0.15, sy - h, w * 0.18, h);
        } else {
          ctx.fillRect(x, sy - h, w, h);
          ctx.fillStyle = "rgba(255,240,210,0.22)";
          ctx.fillRect(x + w * 0.12, sy - h * 0.7, w * 0.76, h * 0.3);
        }
        ctx.globalAlpha = 1;
        x += w + 6 + r(6) * 30;
        n++;
      }
    });
    ctx.filter = "blur(3px)";
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const x = t * W;
        const y = 150 + k * 520 + Math.sin(t * Math.PI) * 90 + Math.sin(t * Math.PI * 3 + k) * 10;
        const g = ctx.createRadialGradient(x, y, 0, x, y, 30);
        g.addColorStop(0, "rgba(255,226,170,0.95)");
        g.addColorStop(0.25, "rgba(255,190,110,0.5)");
        g.addColorStop(1, "rgba(255,170,90,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, 30, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    for (let i = 0; i < 70; i++) {
      const x = lattice(i, 1, 51) * W;
      const y = lattice(i, 2, 51) * H * 0.9;
      const r = 14 + lattice(i, 3, 51) * 46;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      const a = 0.12 + lattice(i, 4, 51) * 0.3;
      g.addColorStop(0, `rgba(255,196,120,${a})`);
      g.addColorStop(0.7, `rgba(255,170,90,${a * 0.6})`);
      g.addColorStop(1, "rgba(255,170,90,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.filter = "none";
    const v = ctx.createRadialGradient(W / 2, H * 0.4, W * 0.1, W / 2, H * 0.5, W * 0.75);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,0.6)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
    return asTexture(c);
  });

export type Tone = "ink" | "faint" | "red";

export type Line = {
  kind: "title" | "text" | "tag" | "check" | "dash" | "double" | "cut" | "ramp" | "pace" | "logo" | "feed";
  at: number;
  text?: string;
  size?: number;
  align?: "left" | "center" | "right";
  tone?: Tone;
  weight?: number;
  stretch?: number;
  h?: number;
  mt?: number;
  dur?: number;
};

export type Placed = Line & { top: number; bottom: number };

export type Doc = { key: string; lines: Placed[]; len: number; tex: THREE.Texture; tornTop: boolean; tornBottom: boolean };

const lineHeight = (l: Line) => {
  const size = l.size ?? 0.6;
  const stretch = l.stretch ?? 1;
  switch (l.kind) {
    case "title":
      return size * 1.02 * stretch + 0.3;
    case "text":
      return size * 1.22 * stretch + 0.08;
    case "tag":
      return size * 1.5 + 0.22;
    case "check":
      return size * 1.4;
    case "dash":
      return 0.5;
    case "double":
      return 0.62;
    case "cut":
      return 0.8;
    case "ramp":
      return l.h ?? 1.25;
    case "pace":
      return l.h ?? 1.05;
    case "logo":
      return (l.h ?? 1) + 0.42;
    case "feed":
      return l.h ?? 1;
  }
};

export const layout = (lines: Line[], top = 0.55): Placed[] => {
  let y = top;
  return lines.map((l) => {
    y += l.mt ?? 0;
    const t = y;
    y += lineHeight(l);
    return { ...l, top: t, bottom: y };
  });
};

const toneColor = (t: Tone | undefined) => (t === "red" ? RC.red : RC.ink);

const thermal = (c: HTMLCanvasElement, tone: Tone | undefined, seed: number) => {
  const ctx = c.getContext("2d")!;
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  const faint = tone === "faint";
  for (let y = 0; y < c.height; y++) {
    const band = 0.94 + 0.06 * Math.sin((y + seed * 7) * 1.62);
    for (let x = 0; x < c.width; x++) {
      const i = (y * c.width + x) * 4;
      const a = d[i + 3]!;
      if (!a) continue;
      const fine = lattice(x, y, seed);
      const coarse = noise(x / 34, y / 22, 4096, seed + 3);
      let k = band * (0.82 + 0.18 * fine) * (0.86 + 0.22 * coarse);
      if (faint) {
        const drop = noise(x / 9, y / 5, 4096, seed + 9);
        k *= 0.34 + 0.16 * coarse;
        if (drop < 0.38) k *= 0.35;
      }
      d[i + 3] = Math.min(255, a * k);
    }
  }
  ctx.putImageData(img, 0, 0);
};

const setMono = (ctx: CanvasRenderingContext2D, sizePx: number, weight: number) => {
  ctx.font = `${weight} ${sizePx}px "${MONO}"`;
  ctx.letterSpacing = "0px";
  ctx.textBaseline = "alphabetic";
};

const tickPath = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.52);
  ctx.lineTo(x + s * 0.36, y + s * 0.86);
  ctx.lineTo(x + s, y + s * 0.08);
  ctx.lineWidth = s * 0.2;
  ctx.lineCap = "square";
  ctx.lineJoin = "miter";
  ctx.stroke();
};

const envelope = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, lw: number) => {
  ctx.lineWidth = lw;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w / 2, y + h * 0.58);
  ctx.lineTo(x + w, y);
  ctx.stroke();
};

const scissors = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  ctx.lineWidth = s * 0.12;
  ctx.beginPath();
  ctx.arc(x + s * 0.2, y - s * 0.28, s * 0.18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + s * 0.2, y + s * 0.28, s * 0.18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + s * 0.34, y - s * 0.18);
  ctx.lineTo(x + s * 1.1, y + s * 0.22);
  ctx.moveTo(x + s * 0.34, y + s * 0.18);
  ctx.lineTo(x + s * 1.1, y - s * 0.22);
  ctx.stroke();
};

const drawLine = (l: Placed, i: number) => {
  const hPx = (l.bottom - l.top) * PX;
  const W = PAPER_W * PX;
  const c = makeCanvas(W, hPx);
  const ctx = c.getContext("2d")!;
  const color = toneColor(l.tone);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  const m = MARGIN * PX;
  const size = (l.size ?? 0.6) * PX;
  const xFor = (w: number) => (l.align === "center" ? (W - w) / 2 : l.align === "right" ? W - m - w : m);
  switch (l.kind) {
    case "title":
    case "text": {
      const stretch = l.stretch ?? 1;
      setMono(ctx, size, l.weight ?? (l.kind === "title" ? 800 : 700));
      const w = ctx.measureText(l.text ?? "").width;
      const fit = Math.min(1, (W - 2 * m) / Math.max(1, w));
      ctx.save();
      ctx.translate(xFor(w * fit), hPx - (l.kind === "title" ? 0.2 * PX : 0.06 * PX) - size * 0.2 * stretch);
      ctx.scale(fit, stretch);
      ctx.fillText(l.text ?? "", 0, 0);
      ctx.restore();
      break;
    }
    case "tag": {
      setMono(ctx, size, 800);
      const w = ctx.measureText(l.text ?? "").width;
      const padX = 0.2 * PX;
      const bh = size * 1.32;
      const x = xFor(w + padX * 2);
      const y = hPx - bh - 0.12 * PX;
      ctx.fillRect(x, y, w + padX * 2, bh);
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillText(l.text ?? "", x + padX, y + bh * 0.5 + size * 0.36);
      ctx.globalCompositeOperation = "source-over";
      break;
    }
    case "check": {
      setMono(ctx, size, 700);
      const s = size * 0.78;
      tickPath(ctx, m + s * 0.1, hPx - size * 0.32 - s, s);
      ctx.fillText(l.text ?? "", m + s * 1.5, hPx - size * 0.32);
      break;
    }
    case "dash": {
      const y = hPx / 2;
      for (let x = m; x < W - m; x += 0.32 * PX) ctx.fillRect(x, y - 0.03 * PX, 0.18 * PX, 0.06 * PX);
      break;
    }
    case "double": {
      ctx.fillRect(m, hPx / 2 - 0.13 * PX, W - 2 * m, 0.055 * PX);
      ctx.fillRect(m, hPx / 2 + 0.07 * PX, W - 2 * m, 0.055 * PX);
      break;
    }
    case "cut": {
      const y = hPx / 2;
      scissors(ctx, m, y, 0.42 * PX);
      for (let x = m + 0.7 * PX; x < W - m; x += 0.26 * PX) ctx.fillRect(x, y - 0.025 * PX, 0.13 * PX, 0.05 * PX);
      break;
    }
    case "ramp": {
      const n = 14;
      const gap = 0.12 * PX;
      const bw = (W - 2 * m - gap * (n - 1)) / n;
      const maxH = hPx - 0.3 * PX;
      for (let k = 0; k < n; k++) {
        const t = (k + 1) / n;
        const h = maxH * (0.1 + 0.9 * t * t);
        ctx.fillRect(m + k * (bw + gap), hPx - 0.15 * PX - h, bw, h);
      }
      break;
    }
    case "pace": {
      const n = 5;
      const ew = 0.78 * PX;
      const eh = 0.52 * PX;
      const span = W - 2 * m - ew;
      const y = (hPx - eh) / 2;
      for (let k = 0; k < n; k++) {
        const x = m + (span * k) / (n - 1);
        envelope(ctx, x, y, ew, eh, 0.07 * PX);
        if (k < n - 1) for (let dx = x + ew + 0.2 * PX; dx < x + span / (n - 1) - 0.12 * PX; dx += 0.22 * PX) ctx.fillRect(dx, y + eh / 2 - 0.03 * PX, 0.07 * PX, 0.07 * PX);
      }
      break;
    }
    case "logo": {
      const h = (l.h ?? 1) * PX;
      const img = inkLogo(h, color);
      ctx.drawImage(img, (W - img.width) / 2, hPx - h - 0.22 * PX);
      break;
    }
    case "feed":
      break;
  }
  thermal(c, l.tone, 101 + i * 13);
  return c;
};

const tornEdge = (ctx: CanvasRenderingContext2D, W: number, y: number, dir: 1 | -1, seed: number) => {
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  const pitch = 0.26 * PX;
  const depth = 0.13 * PX;
  ctx.moveTo(0, y + dir * 2 * PX);
  ctx.lineTo(0, y);
  for (let x = 0, k = 0; x <= W + pitch; x += pitch / 2, k++) {
    const j = (lattice(k, seed, 3) - 0.5) * depth * 0.5;
    ctx.lineTo(x, y + (k % 2 ? dir * depth : 0) + j);
  }
  ctx.lineTo(W, y + dir * 2 * PX);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

export const buildDoc = (key: string, lines: Line[], opt: { tornTop?: boolean; tornBottom?: boolean; extra?: number; top?: number } = {}): Doc =>
  once(`doc:${key}`, () => {
    const placed = layout(lines, opt.top ?? 0.55);
    const end = placed[placed.length - 1]!.bottom + LEAD;
    const len = end + (opt.extra ?? 3);
    const W = PAPER_W * PX;
    const H = Math.ceil(len * PX);
    const c = makeCanvas(W, H);
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, "#EFEBE2");
    g.addColorStop(0.06, RC.paper);
    g.addColorStop(0.94, RC.paper);
    g.addColorStop(1, "#ECE7DD");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.05;
    for (let k = 0; k < 900; k++) {
      ctx.fillStyle = k % 2 ? "#8A7A60" : "#FFFFFF";
      ctx.fillRect(lattice(k, 1, 7) * W, lattice(k, 2, 7) * H, 1 + lattice(k, 3, 7) * 3, 1 + lattice(k, 4, 7) * 6);
    }
    ctx.globalAlpha = 1;
    ctx.filter = "blur(0.45px)";
    placed.forEach((l, i) => {
      if (l.kind === "feed") return;
      ctx.drawImage(drawLine(l, i), 0, Math.round(l.top * PX));
    });
    ctx.filter = "none";
    if (opt.tornTop ?? true) tornEdge(ctx, W, 0.16 * PX, -1, 4);
    if (opt.tornBottom) tornEdge(ctx, W, end * PX, 1, 9);
    const tex = asTexture(c);
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    return { key, lines: placed, len, tex, tornTop: opt.tornTop ?? true, tornBottom: opt.tornBottom ?? false };
  });

export const docEnd = (doc: Doc) => doc.lines[doc.lines.length - 1]!.bottom + LEAD;

export const fedLength = (doc: Doc, f: number, speed = 0.3) => {
  let prev = 0.6;
  let L = 0.6;
  let moving = 0;
  let printed = 0.4;
  for (const l of doc.lines) {
    const target = l.bottom + LEAD;
    if (f < l.at) break;
    const delta = target - prev;
    const dur = l.dur ?? Math.max(5, Math.round(delta / speed));
    const k = clamp01((f - l.at) / dur);
    const steps = Math.max(3, Math.round(delta / 0.11));
    const stepped = Math.floor(k * steps) / steps;
    const smooth = EASE.inOut(k);
    const q = k >= 1 ? 1 : stepped * 0.55 + smooth * 0.45;
    L = prev + delta * q;
    moving = k > 0 && k < 1 ? 1 : 0;
    printed = l.bottom;
    prev = target;
  }
  return { L, moving, printed };
};

export type Sample = { y: number; z: number; ny: number; nz: number };
export type Path = { s0: number; ds: number; pts: Sample[] };

const finish = (s0: number, ds: number, yz: [number, number][]): Path => {
  const pts = yz.map(([y, z], i) => {
    const a = yz[Math.max(0, i - 1)]!;
    const b = yz[Math.min(yz.length - 1, i + 1)]!;
    const ty = b[0] - a[0];
    const tz = b[1] - a[1];
    const l = Math.hypot(ty, tz) || 1;
    return { y, z, ny: -tz / l, nz: ty / l };
  });
  return { s0, ds, pts };
};

export const curlPath = (L: number, o: { lean?: number; rise?: number; radius?: number; turn?: number; sway?: number; kink?: number } = {}): Path => {
  const lean = o.lean ?? 0.1;
  const rise = o.rise ?? 6.2;
  const radius = o.radius ?? 2.7;
  const turn = o.turn ?? 2.3;
  const sway = o.sway ?? 0;
  const kink = o.kink ?? 0;
  const ds = 0.1;
  const s0 = -1.6;
  const n = Math.ceil((L - s0) / ds) + 1;
  const out: [number, number][] = [];
  let y = s0 * Math.cos(lean);
  let z = -s0 * Math.sin(lean);
  let th = lean;
  for (let i = 0; i < n; i++) {
    const s = s0 + i * ds;
    out.push([y, z]);
    const ramp = clamp01((s - rise) / 1.6);
    const k = s > rise ? (ramp * ramp) / radius : 0;
    th = Math.min(turn, th + k * ds) + (s > 0 ? (sway * ds * s) / 30 : 0) + (s > 0 && s < 1.2 ? kink * ds : 0);
    y += Math.cos(th) * ds;
    z -= Math.sin(th) * ds;
  }
  return finish(s0, ds, out);
};

export const flatPath = (len: number, o: { lift?: number; end?: number; droop?: number } = {}): Path => {
  const lift = o.lift ?? 0.9;
  const end = o.end ?? 3;
  const droop = o.droop ?? 0;
  const ds = 0.1;
  const n = Math.ceil(len / ds) + 1;
  const out: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const s = Math.min(len, i * ds);
    const a = Math.max(0, 1 - s / end);
    const b = Math.max(0, 1 - (len - s) / end);
    const mid = Math.sin((s / len) * Math.PI);
    out.push([s, lift * (a * a + b * b) - droop * (1 - mid) * 0.5]);
  }
  return finish(0, ds, out);
};

const sampleAt = (path: Path, s: number): Sample => {
  const t = (s - path.s0) / path.ds;
  const i = Math.max(0, Math.min(path.pts.length - 2, Math.floor(t)));
  const k = Math.max(0, Math.min(1, t - i));
  const a = path.pts[i]!;
  const b = path.pts[i + 1]!;
  return { y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k, ny: a.ny + (b.ny - a.ny) * k, nz: a.nz + (b.nz - a.nz) * k };
};

export const pointOn = (path: Path, top: number, u: number, x: number, lift = 0): V3 => {
  const p = sampleAt(path, top - u);
  return [x, p.y + p.ny * lift, p.z + p.nz * lift];
};

const stripGeometry = (path: Path, top: number, docLen: number, u0: number, u1: number, x0: number, x1: number, lift: number, cup: number, uvBox?: [number, number, number, number]) => {
  const nx = 10;
  const step = 0.12;
  const ny = Math.max(2, Math.ceil((u1 - u0) / step));
  const pos = new Float32Array((nx + 1) * (ny + 1) * 3);
  const uv = new Float32Array((nx + 1) * (ny + 1) * 2);
  const idx: number[] = [];
  const half = PAPER_W / 2;
  for (let j = 0; j <= ny; j++) {
    const u = u0 + ((u1 - u0) * j) / ny;
    const p = sampleAt(path, top - u);
    for (let i = 0; i <= nx; i++) {
      const x = x0 + ((x1 - x0) * i) / nx;
      const c = cup * (x / half) * (x / half) + lift;
      const k = j * (nx + 1) + i;
      pos[k * 3] = x;
      pos[k * 3 + 1] = p.y + p.ny * c;
      pos[k * 3 + 2] = p.z + p.nz * c;
      if (uvBox) {
        uv[k * 2] = i / nx;
        uv[k * 2 + 1] = 1 - j / ny;
      } else {
        uv[k * 2] = (x + half) / PAPER_W;
        uv[k * 2 + 1] = 1 - u / docLen;
      }
      if (i < nx && j < ny) {
        const a = k;
        const b = k + 1;
        const cc = k + nx + 1;
        const d = k + nx + 2;
        idx.push(a, cc, b, cc, d, b);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

const useGeometry = (make: () => THREE.BufferGeometry, deps: unknown[]) => {
  const geo = useMemo(make, deps);
  useLayoutEffect(() => () => geo.dispose(), [geo]);
  return geo;
};

export const Strip: React.FC<{ doc: Doc; path: Path; top: number; from?: number; to?: number; blankFrom?: number; cup?: number; id: string }> = ({ doc, path, top, from, to, blankFrom, cup = 0.12, id }) => {
  const u0 = from ?? 0;
  const u1 = Math.min(to ?? top - path.s0, doc.len);
  const cut = blankFrom === undefined ? u1 : Math.max(u0 + 0.01, Math.min(u1, blankFrom));
  const geo = useGeometry(() => stripGeometry(path, top, doc.len, u0, cut, -PAPER_W / 2, PAPER_W / 2, 0, cup), [id]);
  const blank = useGeometry(() => stripGeometry(path, top, doc.len, cut, Math.max(cut + 0.01, u1), -PAPER_W / 2, PAPER_W / 2, 0, cup), [id]);
  return (
    <group>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial map={doc.tex} normalMap={paperNormal()} normalScale={new THREE.Vector2(0.25, 0.25)} roughness={0.5} side={THREE.FrontSide} alphaTest={0.5} envMapIntensity={0.55} />
      </mesh>
      <mesh geometry={geo} receiveShadow>
        <meshStandardMaterial color={RC.paperBack} roughness={0.7} side={THREE.BackSide} envMapIntensity={0.4} />
      </mesh>
      {cut < u1 ? (
        <mesh geometry={blank} castShadow receiveShadow>
          <meshStandardMaterial color={RC.paper} normalMap={paperNormal()} normalScale={new THREE.Vector2(0.25, 0.25)} roughness={0.5} side={THREE.DoubleSide} envMapIntensity={0.55} />
        </mesh>
      ) : null}
    </group>
  );
};

export const StripMark: React.FC<{ tex: THREE.Texture; path: Path; top: number; u0: number; u1: number; x0?: number; x1?: number; cup?: number; opacity?: number; id: string }> = ({ tex, path, top, u0, u1, x0 = -PAPER_W / 2, x1 = PAPER_W / 2, cup = 0.12, opacity = 1, id }) => {
  const geo = useGeometry(() => stripGeometry(path, top, 1, u0, u1, x0, x1, 0.012, cup, [0, 0, 1, 1]), [id]);
  if (opacity <= 0) return null;
  return (
    <mesh geometry={geo} receiveShadow renderOrder={3}>
      <meshStandardMaterial map={tex} transparent opacity={opacity} roughness={0.6} depthWrite={false} polygonOffset polygonOffsetFactor={-4} envMapIntensity={0.5} />
    </mesh>
  );
};

export const strikeArt = (w: number, h: number, p: number, seed: number) => {
  const q = Math.round(clamp01(p) * 24) / 24;
  return once(`strike${w},${h},${q},${seed}`, () => {
    const c = makeCanvas(w * PX, h * PX);
    const ctx = c.getContext("2d")!;
    if (q > 0) {
      ctx.strokeStyle = RC.red;
      ctx.lineCap = "round";
      const end = c.width * (0.03 + 0.94 * q);
      for (let pass = 0; pass < 3; pass++) {
        ctx.globalAlpha = pass === 0 ? 0.95 : 0.35;
        ctx.lineWidth = c.height * (pass === 0 ? 0.3 : 0.18);
        ctx.beginPath();
        for (let x = c.width * 0.03; x <= end; x += 6) {
          const t = x / c.width;
          const y = c.height * (0.52 + 0.1 * Math.sin(t * 5 + seed) - 0.12 * t + (pass - 1) * 0.06 + (lattice(Math.floor(x / 40), pass, seed) - 0.5) * 0.04);
          if (x === c.width * 0.03) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const img = ctx.getImageData(0, 0, c.width, c.height);
      for (let i = 0; i < img.data.length; i += 4) {
        const k = i / 4;
        const x = k % c.width;
        const y = Math.floor(k / c.width);
        img.data[i + 3] = img.data[i + 3]! * (0.78 + 0.22 * noise(x / 3, y / 3, 4096, seed + 2));
      }
      ctx.putImageData(img, 0, 0);
    }
    return asTexture(c);
  });
};

export const stampArt = (text: string, w: number, h: number, color = RC.red) =>
  once(`stamp${text}${w}${h}${color}`, () => {
    const c = makeCanvas(w * PX, h * PX);
    const ctx = c.getContext("2d")!;
    const W = c.width;
    const H = c.height;
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-0.09);
    const bw = W * 0.86;
    const bh = H * 0.62;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = bh * 0.09;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -bh / 2, bw, bh, bh * 0.14);
    ctx.stroke();
    ctx.lineWidth = bh * 0.03;
    ctx.beginPath();
    ctx.roundRect(-bw / 2 + bh * 0.11, -bh / 2 + bh * 0.11, bw - bh * 0.22, bh - bh * 0.22, bh * 0.08);
    ctx.stroke();
    ctx.font = `800 ${bh * 0.56}px "${MONO}"`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const tw = ctx.measureText(text).width;
    const fit = Math.min(1, (bw * 0.84) / tw);
    ctx.save();
    ctx.scale(fit, 1);
    ctx.fillText(text, 0, bh * 0.04);
    ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const img = ctx.getImageData(0, 0, W, H);
    for (let i = 0; i < img.data.length; i += 4) {
      const k = i / 4;
      const x = k % W;
      const y = Math.floor(k / W);
      const n = fbm(x / 26, y / 26, 4096, 61, 4);
      const speck = lattice(x, y, 63);
      const keep = n > 0.3 ? 1 : n > 0.24 ? 0.5 : 0.1;
      img.data[i + 3] = img.data[i + 3]! * keep * (speck > 0.92 ? 0.3 : 0.9);
    }
    ctx.putImageData(img, 0, 0);
    return asTexture(c);
  });

const OLD_ROWS = ["ORDER", "BLAST", "SENT", "LIST", "ALL AT ONCE", "NO WARM-UP", "TOTAL", "SAME DOMAIN", "FOLLOW-UP", "RESEND"];

const oldReceiptArt = (seed: number) =>
  once(`old${seed}`, () => {
    const W = 6 * PX;
    const H = 10 * PX;
    const c = makeCanvas(W, H);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#F1ECE1";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(28,27,32,0.78)";
    setMono(ctx, 0.62 * PX, 800);
    ctx.fillText(seed % 2 ? "THE SHORTCUT" : "RECEIPT", 0.4 * PX, 1.2 * PX);
    setMono(ctx, 0.36 * PX, 700);
    let y = 2.1 * PX;
    for (let k = 0; y < H - 1.4 * PX; k++) {
      const r = lattice(k, seed, 17);
      ctx.fillStyle = "rgba(28,27,32,0.7)";
      ctx.fillText(OLD_ROWS[Math.floor(r * OLD_ROWS.length)]!, 0.4 * PX, y);
      if (r > 0.45) {
        ctx.fillStyle = r > 0.8 ? RC.red : "rgba(28,27,32,0.7)";
        ctx.fillRect(W - 1.9 * PX, y - 0.34 * PX, 1.5 * PX, 0.44 * PX);
      }
      y += 0.62 * PX;
    }
    thermal(c, "ink", seed * 7);
    tornEdge(ctx, W, 0.12 * PX, -1, seed);
    tornEdge(ctx, W, H - 0.12 * PX, 1, seed + 1);
    return asTexture(c);
  });

const displayArt = () =>
  once("display", () => {
    const W = 1020;
    const H = 270;
    const c = makeCanvas(W, H);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, W, H);
    const h = 168;
    const logo = inkLogo(h, "#FFFFFF");
    ctx.drawImage(logo, (W - logo.width) / 2, (H - h) / 2);
    const img = ctx.getImageData(0, 0, W, H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        const cell = (x % 6 < 5 ? 1 : 0.35) * (y % 6 < 5 ? 1 : 0.35);
        img.data[i] = img.data[i]! * 0.55 * cell;
        img.data[i + 1] = img.data[i + 1]! * 0.92 * cell;
        img.data[i + 2] = img.data[i + 2]! * cell;
      }
    }
    ctx.putImageData(img, 0, 0);
    return asTexture(c);
  });

const lathe = (key: string, pts: [number, number][], seg = 48) =>
  once(`lathe${key}`, () => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg));

const roundBox = (key: string, w: number, h: number, d: number, r: number) => once(`rb${key}`, () => new RoundedBoxGeometry(w, h, d, 5, r));

const teethGeometry = () =>
  once("teeth", () => {
    const s = new THREE.Shape();
    const w = 9.6;
    const n = 36;
    s.moveTo(-w / 2, 0);
    for (let i = 0; i <= n; i++) {
      const x = -w / 2 + (w * i) / n;
      s.lineTo(x, i % 2 ? 0.34 : 0.12);
    }
    s.lineTo(w / 2, -0.3);
    s.lineTo(-w / 2, -0.3);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false });
  });

export const SLOT: V3 = [0, 0, 0.2];
export const PRINTER = { w: 15, h: 13, front: 2.6, back: -16 };

export const Printer: React.FC<{ f: number; busy: number; error: number; display: number; at?: V3 }> = ({ f, busy, error, display, at = [0, 0, 0] }) => {
  const hum = busy ? Math.sin(f * 2.7) * 0.012 : 0;
  const plastic = plasticTex();
  const blink = error > 0 ? (Math.floor(f / 6) % 2 ? 1 : 0.15) * error : 0;
  const disp = Math.max(0, display);
  return (
    <group position={[at[0], at[1] + hum, at[2]]}>
      <mesh position={[0, -PRINTER.h / 2 - 0.25, (PRINTER.front + PRINTER.back) / 2]} geometry={roundBox("body", PRINTER.w, PRINTER.h, PRINTER.front - PRINTER.back, 1.4)} castShadow receiveShadow>
        <meshStandardMaterial color={RC.plastic} normalMap={plastic} normalScale={new THREE.Vector2(0.1, 0.1)} roughness={0.46} envMapIntensity={1.3} />
      </mesh>
      <mesh position={[0, -0.05, -8.4]} geometry={roundBox("lid", 13.6, 0.7, 13.2, 0.3)} castShadow receiveShadow>
        <meshStandardMaterial color={RC.lid} roughness={0.32} envMapIntensity={1.3} />
      </mesh>
      <mesh position={[0, 0.06, -1.6]} geometry={roundBox("lever", 3.2, 0.5, 1.2, 0.2)} castShadow>
        <meshStandardMaterial color="#3A3B41" roughness={0.45} />
      </mesh>
      <mesh position={[0, -0.05, 0.25]}>
        <boxGeometry args={[9.4, 0.4, 1.3]} />
        <meshStandardMaterial color="#050506" roughness={0.9} />
      </mesh>
      <group position={[0, 0.04, 1.05]}>
        <mesh geometry={teethGeometry()} castShadow>
          <meshStandardMaterial color={RC.steel} metalness={1} roughness={0.28} envMapIntensity={2.2} />
        </mesh>
      </group>
      <mesh position={[0, -0.08, 1.75]} geometry={roundBox("lip", 11.2, 0.5, 1.5, 0.22)} castShadow receiveShadow>
        <meshStandardMaterial color="#303137" roughness={0.42} envMapIntensity={1.1} />
      </mesh>
      <mesh position={[0, -3.1, PRINTER.front + 0.01]}>
        <boxGeometry args={[13.6, 0.07, 0.03]} />
        <meshStandardMaterial color="#111114" roughness={0.8} />
      </mesh>
      {Array.from({ length: 11 }, (_, i) => (
        <mesh key={i} position={[-5.2 + i * 1.04, -9.4, PRINTER.front + 0.01]} geometry={roundBox("vent", 0.62, 1.7, 0.08, 0.04)}>
          <meshStandardMaterial color="#141417" roughness={0.7} />
        </mesh>
      ))}
      <group position={[-1.3, -6.3, PRINTER.front + 0.02]}>
        <mesh geometry={roundBox("bezel", 10.8, 3.4, 0.3, 0.3)}>
          <meshStandardMaterial color="#141417" roughness={0.3} envMapIntensity={1.4} />
        </mesh>
        <mesh position={[0, 0, 0.22]}>
          <planeGeometry args={[10.2, 2.7]} />
          <meshStandardMaterial color="#050607" roughness={0.12} metalness={0.1} emissive="#FFFFFF" emissiveMap={displayArt()} emissiveIntensity={disp * 2.4} envMapIntensity={1.6} toneMapped={false} />
        </mesh>
        {disp > 0 ? (
          <sprite position={[0, 0, 0.6]} scale={[15, 6, 1]} renderOrder={8}>
            <spriteMaterial map={dot()} color="#8FE7FF" transparent opacity={disp * 0.22} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        ) : null}
      </group>
      <mesh position={[5.75, -6.9, PRINTER.front + 0.02]} geometry={roundBox("feed", 1.9, 1.2, 0.5, 0.25)} castShadow>
        <meshStandardMaterial color="#5B5D64" roughness={0.5} />
      </mesh>
      {[
        { x: 5.3, color: RC.green, on: 1 },
        { x: 6.25, color: RC.amber, on: blink },
      ].map((l) => (
        <group key={l.x} position={[l.x, -5.4, PRINTER.front + 0.06]}>
          <mesh>
            <sphereGeometry args={[0.2, 16, 12]} />
            <meshStandardMaterial color="#1A1A1A" emissive={l.color} emissiveIntensity={l.on * 3} toneMapped={false} />
          </mesh>
          {l.on > 0.2 ? (
            <sprite position={[0, 0, 0.2]} scale={[1.6, 1.6, 1]}>
              <spriteMaterial map={dot()} color={l.color} transparent opacity={l.on * 0.7} depthWrite={false} blending={THREE.AdditiveBlending} />
            </sprite>
          ) : null}
        </group>
      ))}
    </group>
  );
};

export const COUNTER_Y = -13.25;

export const Counter: React.FC = () => {
  const wood = woodTex();
  const geo = useGeometry(() => {
    const g = new THREE.PlaneGeometry(240, 160, 1, 1);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * 4);
    return g;
  }, []);
  return (
    <mesh geometry={geo} position={[0, COUNTER_Y, -20]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <meshStandardMaterial map={wood.map} normalMap={wood.normal} normalScale={new THREE.Vector2(0.6, 0.6)} roughness={0.36} envMapIntensity={0.9} />
    </mesh>
  );
};

export const ShopWall: React.FC = () => (
  <mesh position={[0, 14, -80]}>
    <planeGeometry args={[200, 200]} />
    <meshBasicMaterial map={shopWall()} color="#E6CDB6" toneMapped={false} fog={false} />
  </mesh>
);

export const Pendant: React.FC<{ at: V3; glow?: number }> = ({ at, glow = 1 }) => (
  <group position={at}>
    <mesh position={[0, 40, 0]}>
      <cylinderGeometry args={[0.12, 0.12, 70, 8]} />
      <meshStandardMaterial color="#111" roughness={0.6} />
    </mesh>
    <mesh position={[0, 1.2, 0]} geometry={lathe("shade", [[0.6, 5.6], [1.2, 5.2], [1.5, 4.4], [2.4, 3.2], [4.6, 1.4], [6.4, 0.1], [6.5, -0.1], [6.3, -0.05]])} castShadow>
      <meshStandardMaterial color="#2A5546" roughness={0.26} metalness={0.3} side={THREE.DoubleSide} envMapIntensity={2.2} />
    </mesh>
    <mesh position={[0, 1.15, 0]} geometry={lathe("inner", [[0.6, 5.5], [1.4, 4.3], [2.3, 3.1], [4.5, 1.3], [6.25, 0.05]])}>
      <meshStandardMaterial color="#FFF2DD" emissive="#FFCF8F" emissiveIntensity={glow * 0.9} side={THREE.BackSide} toneMapped={false} />
    </mesh>
    <mesh position={[0, 2.7, 0]} scale={[1, 1.2, 1]}>
      <sphereGeometry args={[1.2, 32, 24]} />
      <meshStandardMaterial color="#FFF6E6" emissive="#FFC98A" emissiveIntensity={glow * 2.2} toneMapped={false} />
    </mesh>
    <sprite position={[0, 0.4, 0.5]} scale={[16, 10, 1]} renderOrder={20}>
      <spriteMaterial map={dot()} color="#FFB868" transparent opacity={glow * 0.5} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
    </sprite>
    <sprite position={[0, -2, 0.5]} scale={[34, 30, 1]} renderOrder={19}>
      <spriteMaterial map={dot()} color="#FF9A48" transparent opacity={glow * 0.16} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
    </sprite>
  </group>
);

export const Spike: React.FC<{ at: V3; count?: number }> = ({ at, count = 5 }) => (
  <group position={at}>
    <mesh position={[0, 0.45, 0]} geometry={lathe("spikeBase", [[0, 0], [3.4, 0], [3.5, 0.2], [3.3, 0.8], [1.2, 1], [0.5, 1.3], [0, 1.35]])} castShadow receiveShadow>
      <meshStandardMaterial color="#1A1A1D" roughness={0.35} metalness={0.6} envMapIntensity={1.6} />
    </mesh>
    <mesh position={[0, 5.8, 0]} castShadow>
      <cylinderGeometry args={[0.13, 0.16, 9, 16]} />
      <meshStandardMaterial color="#D9DCE1" metalness={0.35} roughness={0.3} envMapIntensity={2} />
    </mesh>
    <mesh position={[0, 10.75, 0]} castShadow>
      <coneGeometry args={[0.13, 0.9, 16]} />
      <meshStandardMaterial color="#D9DCE1" metalness={0.35} roughness={0.28} envMapIntensity={2} />
    </mesh>
    {Array.from({ length: count }, (_, i) => (
      <group key={i} position={[0, 1.6 + i * 0.32, 0]} rotation={[-Math.PI / 2 + (random(`sx${i}`) - 0.5) * 0.12, (random(`sy${i}`) - 0.5) * 0.12, random(`sr${i}`) * Math.PI * 2]}>
        <mesh position={[(random(`ox${i}`) - 0.5) * 1.4, -1.2 + (random(`oy${i}`) - 0.5) * 2, 0]} castShadow receiveShadow>
          <planeGeometry args={[6, 10, 1, 1]} />
          <meshStandardMaterial map={oldReceiptArt(i + 3)} roughness={0.75} side={THREE.DoubleSide} alphaTest={0.5} />
        </mesh>
      </group>
    ))}
  </group>
);

export const Stamper: React.FC<{ f: number; hit: number; at: V3; rot?: number; w?: number; d?: number }> = ({ f, hit, at, rot = 0, w = 6.8, d = 2.6 }) => {
  const k = f - hit;
  if (k < -7 || k > 12) return null;
  const down = tween(f, hit - 7, hit, EASE.in);
  const up = tween(f, hit + 3, hit + 12, EASE.in);
  const y = 16 * (1 - down) + 22 * up;
  return (
    <group position={[at[0] + (1 - down) * 2 + up * 4, at[1] + y, at[2] - (1 - down) * 2 - up * 3]} rotation={[0, rot, 0]}>
      <mesh position={[0, 0.2, 0]} castShadow>
        <boxGeometry args={[w, 0.4, d]} />
        <meshStandardMaterial color={RC.red} roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.0, 0]} geometry={roundBox(`block${w}${d}`, w * 1.04, 1.2, d * 1.08, 0.18)} castShadow receiveShadow>
        <meshStandardMaterial map={woodTex().map} color="#E2B486" roughness={0.42} envMapIntensity={1.3} />
      </mesh>
      <mesh position={[0, 1.55, 0]} geometry={lathe("knob", [[0, 0], [1.1, 0], [0.8, 0.5], [0.55, 1.4], [0.7, 2.4], [1.2, 3.2], [1.3, 4], [1.05, 4.6], [0.5, 4.9], [0, 4.95]])} castShadow receiveShadow>
        <meshStandardMaterial color="#5E1E10" roughness={0.26} envMapIntensity={1.7} />
      </mesh>
    </group>
  );
};

export const Marker: React.FC<{ tip: V3; lift?: number; dir?: V3 }> = ({ tip, lift = 0, dir = [0.5, 0.42, 1] }) => {
  const q = useMemo(() => {
    const d = new THREE.Vector3(...dir).normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  }, [dir]);
  const d = new THREE.Vector3(...dir).normalize();
  return (
    <group position={[tip[0] + d.x * lift, tip[1] + d.y * lift, tip[2] + d.z * lift]} quaternion={q}>
      <mesh position={[0, 0.35, 0]} castShadow>
        <coneGeometry args={[0.34, 0.7, 16]} />
        <meshStandardMaterial color={RC.red} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.5, 0.42, 1.2, 24]} />
        <meshStandardMaterial color="#E9E6E0" roughness={0.4} />
      </mesh>
      <mesh position={[0, 6.6, 0]} castShadow>
        <cylinderGeometry args={[0.56, 0.52, 9.8, 24]} />
        <meshStandardMaterial color="#F2EFE8" roughness={0.36} envMapIntensity={1.2} />
      </mesh>
      <mesh position={[0, 11.9, 0]} castShadow>
        <cylinderGeometry args={[0.6, 0.6, 1.8, 24]} />
        <meshStandardMaterial color={RC.red} roughness={0.38} envMapIntensity={1.2} />
      </mesh>
    </group>
  );
};

export const Dust: React.FC<{ f: number; at: number; origin: V3; count?: number; spread?: number }> = ({ f, at, origin, count = 14, spread = 5 }) => {
  const k = f - at;
  if (k < 0 || k > 36) return null;
  return (
    <group position={origin}>
      {Array.from({ length: count }, (_, i) => {
        const a = random(`da${i}`) * Math.PI * 2;
        const go = 1 - Math.exp(-k / (5 + random(`dt${i}`) * 6));
        const s = 1.4 + go * (1.8 + random(`ds${i}`) * 2.4);
        return (
          <sprite key={i} position={[Math.cos(a) * go * spread, 0.5 + go * 0.8, Math.sin(a) * go * spread * 0.6]} scale={[s, s, 1]} renderOrder={15}>
            <spriteMaterial map={smoke()} color="#F1DCC0" transparent opacity={Math.min(1, (k + 1) / 2) * Math.exp(-k / 9) * 0.24} depthWrite={false} rotation={a} />
          </sprite>
        );
      })}
    </group>
  );
};

export type Cam = { pos: V3; tgt: V3; fov: number; roll?: number };

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const mixCam = (a: Cam, b: Cam, k: number): Cam => ({ pos: mix3(a.pos, b.pos, k), tgt: mix3(a.tgt, b.tgt, k), fov: mix(a.fov, b.fov, k), roll: mix(a.roll ?? 0, b.roll ?? 0, k) });

const Rig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const apply = () => {
    camera.fov = cam.fov;
    camera.aspect = 1080 / 1920;
    camera.near = 0.5;
    camera.far = 400;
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
    room.background = new THREE.Color("#0B0807");
    const card = (sx: number, sy: number, at: V3, color: string, power: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(...at);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    card(3, 3, [-3, 6, 2], "#FFD6A0", 16);
    card(0.8, 6, [6, 1, -2], "#9AB6FF", 4);
    card(8, 1, [0, -3, 6], "#FFB878", 2.5);
    card(10, 10, [0, 2, 10], "#5A3E28", 0.6);
    card(14, 14, [0, 0, -8], "#3A2418", 0.5);
    const target = pmrem.fromScene(room, 0.03);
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

export type KeyLight = { from: V3; aim: V3; color?: string; power?: number; angle?: number; penumbra?: number; fill?: number; rim?: number; front?: number };

const Key: React.FC<{ light: KeyLight }> = ({ light }) => {
  const spot = useMemo(() => new THREE.SpotLight(), []);
  spot.position.set(...light.from);
  spot.target.position.set(...light.aim);
  spot.color.set(light.color ?? RC.key);
  spot.intensity = light.power ?? 5;
  spot.angle = light.angle ?? 0.62;
  spot.penumbra = light.penumbra ?? 0.75;
  spot.decay = 0;
  spot.castShadow = true;
  spot.shadow.mapSize.set(2048, 2048);
  spot.shadow.radius = 4;
  spot.shadow.bias = -0.0004;
  spot.shadow.normalBias = 0.02;
  spot.shadow.camera.near = 2;
  spot.shadow.camera.far = 120;
  return (
    <>
      <primitive object={spot} />
      <primitive object={spot.target} />
    </>
  );
};

const Motes: React.FC<{ f: number; center: V3 }> = ({ f, center }) => {
  const geo = useGeometry(() => new THREE.BufferGeometry(), []);
  const count = 90;
  const pos = new Float32Array(count * 3);
  const wrap = (v: number, c: number, size: number) => ((((v - c + size / 2) % size) + size) % size) + c - size / 2;
  for (let i = 0; i < count; i++) {
    const r = (k: string) => random(`m${k}${i}`);
    pos[i * 3] = wrap(r("x") * 30 + Math.sin(f * 0.013 + i) * 0.6, center[0], 30);
    pos[i * 3 + 1] = wrap(r("y") * 34 - f * 0.01 * (0.4 + r("v")), center[1], 34);
    pos[i * 3 + 2] = center[2] - 6 + r("z") * 22;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return (
    <points geometry={geo} renderOrder={21} frustumCulled={false}>
      <pointsMaterial map={dot()} color="#FFD6A0" size={0.28} transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
};

export const CounterStage: React.FC<{ f: number; cam: Cam; light: KeyLight; children: ReactNode }> = ({ f, cam, light, children }) => (
  <ThreeCanvas width={1080} height={1920} dpr={1} shadows="percentage" gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1 }} camera={{ fov: 30, near: 0.5, far: 400, position: [0, 8, 34] }}>
    <color attach="background" args={[RC.night]} />
    <fog attach="fog" args={[RC.night, 90, 240]} />
    <Rig cam={cam} />
    <Reflections intensity={light.fill ?? 0.3} />
    <Key light={light} />
    <hemisphereLight args={["#FFE2C0", "#24160E", 0.18]} />
    <directionalLight position={[16, 10, -12]} intensity={light.rim ?? 0.35} color="#8FB0FF" />
    <directionalLight position={[cam.pos[0] + 6, cam.pos[1] - 4, cam.pos[2]]} intensity={light.front ?? 0.25} color="#FFD2A0" />
    <ShopWall />
    <Counter />
    {children}
    <Motes f={f} center={cam.tgt} />
  </ThreeCanvas>
);

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const CounterCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1290 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ background: "#0E0A08", borderRadius: 14, padding: "12px 30px 17px", fontFamily: FONT.display, fontWeight: 650, fontSize: 62, lineHeight: 1.14, letterSpacing: "-0.035em", whiteSpace: "nowrap", boxShadow: "8px 14px 30px rgba(0,0,0,0.5)" }}>
        {cur.words.map((x, i) => (
          <span key={i} style={{ color: f >= x.at - 1 ? "#FFF6E8" : "rgba(255,246,232,0.38)" }}>
            {x.text}
            {i < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

export const TexturePreload: React.FC<{ files: string[] }> = ({ files }) => (
  <>
    {files.map((file) => (
      <Img key={file} src={staticFile(file)} style={{ position: "absolute", width: 1, height: 1, opacity: 0.01 }} />
    ))}
  </>
);

export const GRAIN_TILES = [0, 1, 2, 3, 4, 5].map((tile) => `r6/grain-${tile}.png`);
