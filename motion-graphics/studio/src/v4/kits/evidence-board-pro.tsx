import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { createContext, useContext, useLayoutEffect, useMemo, type ReactNode } from "react";
import { random, staticFile } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { EASE, FONT, tween } from "./premium";

export type V3 = [number, number, number];

export const E = {
  red: "#D3120C",
  redInk: "#C9150F",
  green: "#0F8F4C",
  greenInk: "#0C7F43",
  twine: "#C9B083",
  ink: "#17161A",
  soft: "#57524C",
  cream: "#F4ECDC",
  card: "#EFE4CD",
  manila: "#EBCD98",
  key: "#FFE2BF",
  dawn: "#FFE9CF",
  brass: "#D9A548",
};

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
  c.width = Math.round(w);
  c.height = Math.round(h);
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

const CORK_TILE = 9;

const cork = () =>
  once("cork", () => {
    const s = 1024;
    const cells = 70;
    const height = new Float32Array(s * s);
    const map = paint(s, s, (x, y, i) => {
      const wx = x + (noise((x / s) * 40, (y / s) * 40, 40, 71) - 0.5) * 16;
      const wy = y + (noise((x / s) * 40, (y / s) * 40, 40, 72) - 0.5) * 16;
      const gx = (wx / s) * cells;
      const gy = (wy / s) * cells;
      const cx = Math.floor(gx);
      const cy = Math.floor(gy);
      let d1 = 9;
      let d2 = 9;
      let id = 0;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const mx = (((cx + ox) % cells) + cells) % cells;
          const my = (((cy + oy) % cells) + cells) % cells;
          const d = Math.hypot(cx + ox + lattice(mx, my, 1) - gx, cy + oy + lattice(mx, my, 2) - gy);
          if (d < d1) {
            d2 = d1;
            d1 = d;
            id = lattice(mx, my, 3);
          } else if (d < d2) d2 = d;
        }
      }
      const edge = clamp01((d2 - d1) / 0.3);
      const fine = noise((x / s) * 256, (y / s) * 256, 256, 9);
      const big = fbm((x / s) * 6, (y / s) * 6, 6, 5, 4);
      const pit = noise((x / s) * 90, (y / s) * 90, 90, 33) > 0.83 ? 1 : 0;
      const dark = id > 0.88 ? 0.5 : 1;
      const t = (0.52 + id * 0.44) * (0.8 + 0.2 * edge) * dark * (0.72 + fine * 0.5) * (0.74 + big * 0.5) * (1 - pit * 0.4);
      height[i] = edge * (0.2 + id * 0.3) + fine * 0.22 - pit * 0.34;
      return [t * 196, t * 134, t * 84];
    });
    return { map: asTexture(map, true, true), normal: normalMap(height, s, 1.7) };
  });

const walnut = () =>
  once("walnut", () => {
    const s = 1024;
    const height = new Float32Array(s * s);
    const map = paint(s, s, (x, y, i) => {
      const plank = Math.floor((y / s) * 4);
      const v = (y / s) * 4 - plank;
      const id = lattice(plank, 1, 6);
      const warp = noise((x / s) * 3, (y / s) * 8, 3, 12, 8) + noise((x / s) * 9, (y / s) * 24, 9, 13, 24) * 0.4;
      const ring = Math.sin((v * 3.2 + warp * 2.4 + id * 5) * Math.PI * 2) * 0.5 + 0.5;
      const streak = noise((x / s) * 7, (y / s) * 170, 7, 40, 170) * 0.6 + noise((x / s) * 22, (y / s) * 420, 22, 41, 420) * 0.4;
      const seam = clamp01(Math.min(v, 1 - v) / 0.012);
      const t = (0.5 + id * 0.16 + ring * 0.16 + (streak - 0.5) * 0.34) * (0.2 + 0.8 * seam);
      height[i] = seam * 0.8 + streak * 0.14;
      return [t * 118, t * 66, t * 40];
    });
    return { map: asTexture(map, true, true), normal: normalMap(height, s, 1.3) };
  });

const paperGrain = () =>
  once("paperGrain", () => {
    const s = 512;
    const height = new Float32Array(s * s);
    const tone = paint(s, s, (x, y, i) => {
      const a = fbm((x / s) * 5, (y / s) * 5, 5, 3, 5);
      const b = noise((x / s) * 200, (y / s) * 200, 200, 8);
      height[i] = fbm((x / s) * 60, (y / s) * 60, 60, 21, 3);
      const t = 214 + a * 36 + b * 10;
      return [t, t * 0.992, t * 0.975];
    });
    return { tone, normal: normalMap(height, s, 1.1) };
  });

const wear = (seed: number, amount: number) =>
  once(`wear${seed},${amount}`, () =>
    paint(700, 700, (x, y) => {
      const n = fbm(x / 80, y / 80, 4096, seed, 5) * 0.7 + noise(x / 3, y / 3, 4096, seed + 5) * 0.34;
      return [0, 0, 0, clamp01((amount - n) / 0.07) * 255];
    }),
  );

const dot = () =>
  once("dot", () => {
    const c = makeCanvas(128, 128);
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.18, "rgba(255,255,255,0.55)");
    g.addColorStop(0.5, "rgba(255,255,255,0.13)");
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

const blinds = () =>
  once("blinds", () => {
    const c = makeCanvas(1024, 1024);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#4A4038";
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.translate(512, 512);
    ctx.rotate(-0.16);
    ctx.filter = "blur(7px)";
    ctx.fillStyle = "#FFFFFF";
    for (let y = -760; y < 760; y += 92) ctx.fillRect(-900, y, 1800, 64);
    ctx.fillStyle = "#5A4E44";
    ctx.fillRect(330, -900, 34, 1800);
    return asTexture(c);
  });

const Q = 1.5;
export type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

const art = (key: string, w: number, h: number, draw: Draw) =>
  once(`art:${key}`, () => {
    const c = makeCanvas(w * 100 * Q, h * 100 * Q);
    const ctx = c.getContext("2d")!;
    ctx.scale(Q, Q);
    ctx.textBaseline = "alphabetic";
    draw(ctx, w * 100, h * 100);
    return asTexture(c);
  });

const stock = (ctx: CanvasRenderingContext2D, w: number, h: number, color: string, edge = 0.16) => {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = ctx.createPattern(paperGrain().tone, "repeat")!;
  ctx.fillRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.42, w / 2, h / 2, Math.hypot(w, h) * 0.56);
  g.addColorStop(0, "rgba(120,80,30,0)");
  g.addColorStop(1, `rgba(120,80,30,${edge})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
};

type Font = { family?: string; weight?: number; size: number; track?: number; color?: string; align?: CanvasTextAlign };

const setFont = (ctx: CanvasRenderingContext2D, { family = FONT.display, weight = 700, size, track = -0.045, color = E.ink, align = "left" }: Font) => {
  ctx.font = `${weight} ${size}px "${family}"`;
  ctx.letterSpacing = `${track * size}px`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
};

const text = (ctx: CanvasRenderingContext2D, s: string, x: number, y: number, font: Font) => {
  setFont(ctx, font);
  ctx.fillText(s, x, y);
  return ctx.measureText(s).width;
};

const hand = (ctx: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, color: string, seed = s) => {
  ctx.font = `700 ${size}px "${FONT.hand}"`;
  ctx.letterSpacing = "0px";
  ctx.textAlign = "left";
  ctx.fillStyle = color;
  let at = x;
  [...s].forEach((ch, i) => {
    const r = (k: string) => random(`${seed}${k}${i}`) - 0.5;
    ctx.save();
    ctx.translate(at, y + r("y") * size * 0.07);
    ctx.rotate(r("r") * 0.09);
    const k = 1 + r("s") * 0.08;
    ctx.scale(k, k);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    at += ctx.measureText(ch).width * 0.985;
  });
  return at - x;
};

const handWidth = (s: string, size: number) => {
  const ctx = once("measure", () => makeCanvas(8, 8).getContext("2d")!);
  ctx.font = `700 ${size}px "${FONT.hand}"`;
  ctx.letterSpacing = "0px";
  return [...s].reduce((m, ch) => m + ctx.measureText(ch).width * 0.985, 0);
};

const scuff = (ctx: CanvasRenderingContext2D, w: number, h: number, seed: number, amount: number) => {
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.drawImage(wear(seed, amount), 0, 0, Math.max(w, 500), Math.max(w, 500) * Math.max(1, h / Math.max(w, 500)));
  ctx.restore();
};

const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};

const tick = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string, lw = 0.2) => {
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

const tray = (ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, color: string, lw: number) => {
  ctx.save();
  ctx.translate(cx - s / 2, cy - s / 2);
  ctx.scale(s / 24, s / 24);
  ctx.strokeStyle = color;
  ctx.lineWidth = (lw * 24) / s;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D("M22 12h-6l-2 3h-4l-2-3H2"));
  ctx.stroke(new Path2D("M5.450 5.110 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.450-6.890A2 2 0 0 0 16.760 4H7.240a2 2 0 0 0-1.790 1.110z"));
  ctx.restore();
};

export const INBOX = { w: 9.4, h: 11 };

export const inboxPhoto = () =>
  art("inbox", INBOX.w, INBOX.h, (ctx, w, h) => {
    stock(ctx, w, h, "#FAF6EE", 0.12);
    const pw = w - 84;
    const ph = 860;
    ctx.save();
    ctx.beginPath();
    ctx.rect(42, 42, pw, ph);
    ctx.clip();
    ctx.translate(42, 42);
    const room = ctx.createLinearGradient(0, 0, pw, ph);
    room.addColorStop(0, "#141B27");
    room.addColorStop(1, "#070A10");
    ctx.fillStyle = room;
    ctx.fillRect(0, 0, pw, ph);
    ctx.save();
    ctx.shadowColor = "rgba(150,190,240,0.6)";
    ctx.shadowBlur = 130;
    ctx.fillStyle = "#0C0E13";
    roundRect(ctx, 26, 30, pw - 52, ph - 130, 26);
    ctx.fill();
    ctx.restore();
    const screen = ctx.createLinearGradient(40, 40, pw - 40, ph - 100);
    screen.addColorStop(0, "#EEF4FA");
    screen.addColorStop(0.55, "#D3DFEB");
    screen.addColorStop(1, "#9FB2C6");
    ctx.fillStyle = screen;
    roundRect(ctx, 44, 48, pw - 88, ph - 166, 14);
    ctx.fill();
    text(ctx, "Inbox", 84, 172, { size: 118, weight: 720, color: "#141A24" });
    ctx.fillStyle = "#8EA0B4";
    ctx.beginPath();
    ctx.arc(pw - 128, 132, 40, 0, 7);
    ctx.fill();
    ctx.fillStyle = "rgba(20,30,50,0.22)";
    ctx.fillRect(44, 216, pw - 88, 4);
    tray(ctx, pw / 2, 412, 250, "#6F8298", 13);
    ctx.fillStyle = "rgba(20,30,50,0.07)";
    for (let y = 52; y < ph - 120; y += 5) ctx.fillRect(44, y, pw - 88, 1.6);
    ctx.save();
    roundRect(ctx, 44, 48, pw - 88, ph - 166, 14);
    ctx.clip();
    const glare = ctx.createLinearGradient(0, 0, 620, 560);
    glare.addColorStop(0.32, "rgba(255,255,255,0)");
    glare.addColorStop(0.36, "rgba(255,255,255,0.34)");
    glare.addColorStop(0.52, "rgba(255,255,255,0.06)");
    glare.addColorStop(0.54, "rgba(255,255,255,0)");
    ctx.fillStyle = glare;
    ctx.fillRect(0, 0, pw, ph);
    ctx.restore();
    ctx.fillStyle = "#11141B";
    ctx.fillRect(pw / 2 - 90, ph - 100, 180, 60);
    ctx.fillStyle = "#1B2029";
    ctx.fillRect(0, ph - 44, pw, 44);
    ctx.restore();
    hand(ctx, "Nothing. All week.", 60, h - 62, 96, "#23252E");
  });

export const SLIP = { w: 9.2, h: 2.86 };

export const slip = (name: string, line: string, fresh = false) =>
  art(`slip${name}${line}${fresh}`, SLIP.w, SLIP.h, (ctx, w, h) => {
    stock(ctx, w, h, fresh ? "#FFFDF7" : "#F6EEDD", 0.14);
    ctx.fillStyle = line ? E.greenInk : "#B9AF9E";
    ctx.fillRect(0, 0, 22, h);
    text(ctx, name, 62, 92, { size: 60, weight: 620, color: E.soft, track: -0.03 });
    if (line) text(ctx, line, 58, 206, { size: 98, weight: 700 });
    else {
      ctx.strokeStyle = "rgba(60,40,20,0.35)";
      ctx.lineWidth = 4;
      ctx.setLineDash([18, 16]);
      ctx.beginPath();
      ctx.moveTo(62, 226);
      ctx.lineTo(w - 90, 226);
      ctx.stroke();
    }
  });

export const REPLY = { w: 9.7, h: 5.6 };

export const replyCard = (name: string, lines: string[]) =>
  art(`reply${name}`, REPLY.w, REPLY.h, (ctx, w, h) => {
    stock(ctx, w, h, "#FFFDF8", 0.08);
    ctx.fillStyle = E.green;
    ctx.fillRect(0, 0, w, 138);
    ctx.save();
    ctx.translate(62, 38);
    ctx.scale(2.7, 2.7);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(new Path2D("M9 17 4 12l5-5M20 18v-2a4 4 0 0 0-4-4H4"));
    ctx.restore();
    text(ctx, name, 150, 98, { size: 82, weight: 680, color: "#fff", track: -0.035 });
    lines.forEach((l, i) => text(ctx, l, 56, 306 + i * 150, { size: 128, weight: 720, track: -0.052 }));
  });

export const SUSPECT = { w: 9.4, h: 10 };
export const MUG = { w: 8.5, h: 6.3 };

export const suspectCard = () =>
  art("suspect", SUSPECT.w, SUSPECT.h, (ctx, w, h) => {
    stock(ctx, w, h, E.card, 0.2);
    ctx.fillStyle = "#1D1B1E";
    ctx.fillRect(0, 0, w, 118);
    text(ctx, "Suspect", 48, 85, { size: 80, weight: 700, color: "#F6EEDD", track: -0.03 });
    ctx.strokeStyle = "rgba(60,40,20,0.4)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(48, h - 44);
    ctx.lineTo(w - 48, h - 44);
    ctx.stroke();
  });

const mugBase = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  stock(ctx, w, h, "#FBF7EF", 0.08);
  ctx.beginPath();
  ctx.rect(26, 26, w - 52, h - 52);
  ctx.clip();
  const wall = ctx.createRadialGradient(w * 0.42, h * 0.4, 60, w * 0.5, h * 0.5, w * 0.72);
  wall.addColorStop(0, "#A9B3B6");
  wall.addColorStop(0.6, "#7B878C");
  wall.addColorStop(1, "#3E474C");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? "rgba(20,26,30,0.35)" : "rgba(20,26,30,0.75)";
    ctx.fillRect(0, 74 + i * 76, i % 2 ? 90 : w, i % 2 ? 5 : 6);
    if (i % 2) ctx.fillRect(w - 90, 74 + i * 76, 90, 5);
  }
};

const standing = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, rot: number, color: string, inside: Draw) => {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(rot);
  ctx.translate(-w / 2, -h / 2);
  ctx.save();
  ctx.shadowColor = "rgba(8,12,16,0.62)";
  ctx.shadowBlur = 34;
  ctx.shadowOffsetX = 40;
  ctx.shadowOffsetY = 26;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
  inside(ctx, w, h);
  ctx.restore();
};

export const copyMug = () =>
  art("copyMug", MUG.w, MUG.h, (ctx, w, h) => {
    mugBase(ctx, w, h);
    standing(ctx, 118, 62, 614, 640, -0.022, "#FFFFFF", (c, pw) => {
      text(c, "Hi Priya,", 48, 122, { size: 92, weight: 700 });
      text(c, "quick question", 48, 226, { size: 76, weight: 560 });
      text(c, "about how you", 48, 314, { size: 76, weight: 560 });
      text(c, "onboard teams.", 48, 402, { size: 76, weight: 560 });
      text(c, "Sam", 48, 512, { size: 76, weight: 560 });
      const g = c.createLinearGradient(0, 0, pw, 300);
      g.addColorStop(0, "rgba(255,255,255,0)");
      g.addColorStop(1, "rgba(40,60,80,0.16)");
      c.fillStyle = g;
      c.fillRect(0, 0, pw, 640);
    });
  });

export const LIST_NAMES = ["Priya Nair", "Daniel Okafor", "Nora Lind", "Arjun Mehta"];
export const LIST_ROW = (i: number): [number, number] => [2.76, 1.6 - i * 1.17];

export const listMug = () =>
  art("listMug", MUG.w, MUG.h, (ctx, w, h) => {
    mugBase(ctx, w, h);
    standing(ctx, 74, 78, 704, 620, 0, "#FFFFFF", (c, pw) => {
      LIST_NAMES.forEach((n, i) => {
        text(c, n, 40, 110 + i * 117, { size: 82, weight: 640 });
        c.fillStyle = "rgba(20,30,40,0.16)";
        c.fillRect(40, 140 + i * 117, pw - 80, 3);
        c.strokeStyle = "rgba(20,30,40,0.5)";
        c.lineWidth = 5;
        roundRect(c, pw - 116, 48 + i * 117, 70, 70, 10);
        c.stroke();
      });
    });
    ctx.fillStyle = "#23262B";
    roundRect(ctx, w / 2 - 130, 38, 260, 66, 16);
    ctx.fill();
    ctx.fillStyle = "#8C949B";
    roundRect(ctx, w / 2 - 60, 26, 120, 40, 14);
    ctx.fill();
  });

export const tickArt = () => art("tick", 1.2, 1.2, (ctx) => tick(ctx, 18, 16, 82, E.greenInk, 0.22));

export const handArt = (s: string, size: number, color: string) => {
  const w = handWidth(s, size) / 100 + size / 180;
  const h = (size * 1.5) / 100;
  return { tex: art(`hand${s}${size}${color}`, w, h, (ctx, _, ph) => hand(ctx, s, size * 0.2, ph * 0.7, size, color)), w, h };
};

export const stampArt = (label: string, color: string, size = 200) => {
  const ctx0 = once("measure", () => makeCanvas(8, 8).getContext("2d")!);
  setFont(ctx0, { size, weight: 800, track: -0.035 });
  const w = (ctx0.measureText(label).width + size * 0.62) / 100;
  const h = (size * 1.32) / 100;
  return {
    w,
    h,
    tex: art(`stamp${label}${color}${size}`, w, h, (ctx, pw, ph) => {
      const b = size * 0.05;
      ctx.fillStyle = color;
      roundRect(ctx, 0, 0, pw, ph, size * 0.17);
      ctx.fill();
      ctx.strokeStyle = "#FFF6E6";
      ctx.lineWidth = b;
      roundRect(ctx, b * 1.9, b * 1.9, pw - b * 3.8, ph - b * 3.8, size * 0.1);
      ctx.stroke();
      text(ctx, label, pw / 2 - size * 0.02, ph / 2 + size * 0.345, { size, weight: 800, track: -0.035, color: "#FFF6E6", align: "center" });
      scuff(ctx, pw, ph, label.length + 3, 0.36);
    }),
  };
};

export const LABEL_H = 3.9;

export const labelCard = (label: string, w: number, size = 128) =>
  art(`label${label}`, w, LABEL_H, (ctx, pw, ph) => {
    stock(ctx, pw, ph, "#FBF4E4", 0.18);
    ctx.fillStyle = "rgba(200,30,20,0.75)";
    ctx.fillRect(0, 62, pw, 5);
    ctx.fillStyle = "rgba(60,90,130,0.24)";
    for (let y = 122; y < ph; y += 58) ctx.fillRect(0, y, pw, 3);
    text(ctx, label, pw / 2, 184, { size, weight: 720, align: "center", track: -0.05 });
  });

export const FLAG = { w: 4.3, h: 1.5 };

export const flagArt = () =>
  art("flag", FLAG.w, FLAG.h, (ctx, w, h) => {
    stock(ctx, w, h, "#D81A12", 0.1);
    text(ctx, "Spam", w / 2, 112, { size: 112, weight: 760, color: "#FFF6E8", align: "center" });
  });

export const HUB = { w: 10, h: 4 };

export const hubCard = () =>
  art("hub", HUB.w, HUB.h, (ctx, w, h) => {
    stock(ctx, w, h, "#FFFBF1", 0.14);
    ctx.strokeStyle = "#1D1B1E";
    ctx.lineWidth = 12;
    ctx.strokeRect(26, 26, w - 52, h - 52);
    text(ctx, "Sent from", 74, 128, { size: 72, weight: 620, color: E.soft, track: -0.03 });
    text(ctx, "willowrig.co", w / 2 - 4, 296, { size: 163, weight: 740, align: "center", track: -0.058 });
  });

export const TAG = { w: 9.4, h: 1.95 };

export const tagArt = (label: string) =>
  art(`tag${label}`, TAG.w, TAG.h, (ctx, w, h) => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w - 62, 0);
    ctx.lineTo(w, 56);
    ctx.lineTo(w, h - 56);
    ctx.lineTo(w - 62, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.clip();
    stock(ctx, w, h, "#E9C88C", 0.24);
    text(ctx, label, 42, 132, { size: 102, weight: 720, track: -0.052 });
    ctx.fillStyle = "#A33B22";
    ctx.beginPath();
    ctx.arc(w - 78, h / 2, 40, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#3A2412";
    ctx.beginPath();
    ctx.arc(w - 78, h / 2, 19, 0, 7);
    ctx.fill();
  });

export const propArt = {
  map: () =>
    art("map", 7, 8, (ctx, w, h) => {
      stock(ctx, w, h, "#E6DCC0", 0.2);
      ctx.save();
      ctx.strokeStyle = "#8FB3C0";
      ctx.lineWidth = 74;
      ctx.beginPath();
      ctx.moveTo(-40, 560);
      ctx.bezierCurveTo(200, 420, 380, 700, 760, 480);
      ctx.stroke();
      ctx.fillStyle = "#A9BE8E";
      ctx.fillRect(400, 90, 190, 210);
      ctx.strokeStyle = "#FBF6E8";
      for (let i = 0; i < 9; i++) {
        ctx.lineWidth = i % 3 ? 10 : 20;
        ctx.beginPath();
        ctx.moveTo(-20, 40 + i * 98);
        ctx.lineTo(w + 20, 90 + i * 84);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(20 + i * 88, -20);
        ctx.lineTo(70 + i * 76, h + 20);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = E.redInk;
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.ellipse(300, 330, 92, 78, 0.3, 0.2, 6.6);
      ctx.stroke();
    }),
  night: () =>
    art("night", 6.4, 7.6, (ctx, w, h) => {
      stock(ctx, w, h, "#F6F0E4", 0.12);
      ctx.beginPath();
      ctx.rect(30, 30, w - 60, h - 150);
      ctx.clip();
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#101A2C");
      g.addColorStop(1, "#33405A");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let b = 0; b < 5; b++) {
        const bx = 10 + b * 124;
        const by = 160 + random(`nb${b}`) * 200;
        ctx.fillStyle = b % 2 ? "#070B13" : "#0B111C";
        ctx.fillRect(bx, by, 118, h);
        for (let y = by + 20; y < h; y += 44) {
          for (let x = 0; x < 3; x++) {
            const lit = random(`nw${b}${y}${x}`);
            ctx.fillStyle = lit > 0.72 ? "#FFCB77" : lit > 0.6 ? "#6D8CB8" : "#141C2A";
            ctx.fillRect(bx + 14 + x * 34, y, 22, 26);
          }
        }
      }
    }),
  print: () =>
    art("print", 5, 6, (ctx, w, h) => {
      stock(ctx, w, h, "#F3EBDA", 0.18);
      ctx.strokeStyle = "rgba(20,20,30,0.86)";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.translate(w / 2, h / 2 - 10);
      ctx.rotate(-0.14);
      for (let i = 0; i < 15; i++) {
        const r = 14 + i * 13;
        const gap = random(`fp${i}`) * 5;
        ctx.beginPath();
        ctx.ellipse(Math.sin(i * 0.7) * 5, i * 2.4, r, r * 1.28, 0, gap, gap + 5.1 + random(`fq${i}`) * 0.8);
        ctx.stroke();
      }
    }),
  kraft: () =>
    art("kraft", 8, 5.4, (ctx, w, h) => {
      stock(ctx, w, h, "#C79A62", 0.3);
      ctx.strokeStyle = "rgba(70,40,12,0.5)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(6, 6);
      ctx.lineTo(w / 2, h * 0.56);
      ctx.lineTo(w - 6, 6);
      ctx.stroke();
      ctx.fillStyle = "#8E1C14";
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.52, 46, 0, 7);
      ctx.fill();
    }),
  ask: () =>
    art("ask", 4, 4, (ctx, w, h) => {
      stock(ctx, w, h, "#F0C948", 0.22);
      hand(ctx, "?", 138, 344, 260, "#1D2A55");
    }),
  sticky: () => art("sticky", 4, 4, (ctx, w, h) => stock(ctx, w, h, "#F0C948", 0.22)),
};

export const noteArt = (lines: string[]) =>
  art(`note${lines.join()}`, 5, 3.1, (ctx, w, h) => {
    stock(ctx, w, h, "#F6CF4E", 0.16);
    lines.forEach((l, i) => hand(ctx, l, 34, 126 + i * 112, 90, "#1D2A55"));
  });

let logo: HTMLImageElement | null = null;
export const loadLogo = () =>
  new Promise<void>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      logo = img;
      resolve();
    };
    img.onerror = () => reject(new Error("logo"));
    img.src = staticFile("logos/mailinfra-logo-color.svg");
  });

const drawLogo = (ctx: CanvasRenderingContext2D, x: number, y: number, h: number) => ctx.drawImage(logo!, x, y, (h * 143.71) / 32, h);

export const REPORT = { w: 9.7, h: 12.6 };
export const REPORT_ROW = (i: number) => REPORT.h / 2 - 5.05 - i * 1.62;

export const reportArt = (domains: string[]) =>
  art("report", REPORT.w, REPORT.h, (ctx, w, h) => {
    stock(ctx, w, h, "#FFFEFA", 0.06);
    drawLogo(ctx, 46, 60, 116);
    ctx.fillStyle = "#DDF1E4";
    roundRect(ctx, 34, 214, w - 68, 200, 40);
    ctx.fill();
    text(ctx, "Warm-up", 78, 354, { family: FONT.display, size: 122, weight: 720 });
    domains.forEach((d, i) => {
      text(ctx, d, 46, 530 + i * 162, { family: FONT.ui, size: 67, weight: 660, track: -0.055 });
      if (i < 2) {
        ctx.fillStyle = "rgba(23,23,27,0.13)";
        ctx.fillRect(46, 584 + i * 162, w - 92, 3);
      }
    });
    ctx.fillStyle = "rgba(23,23,27,0.10)";
    for (let i = 0; i < 4; i++) ctx.fillRect(46, 1010 + i * 60, i === 3 ? 420 : w - 92, 3);
  });

export const pillArt = () =>
  art("pill", 3.4, 1.12, (ctx, w, h) => {
    ctx.fillStyle = E.green;
    roundRect(ctx, 0, 0, w, h, h / 2);
    ctx.fill();
    tick(ctx, 38, 35, 40, "#fff", 0.24);
    text(ctx, "Healthy", 96, 75, { family: FONT.ui, size: 56, weight: 680, color: "#fff", track: -0.035 });
  });

export const switchArt = (on: boolean) =>
  art(`switch${on}`, 2.3, 1.3, (ctx, w, h) => {
    ctx.fillStyle = on ? E.green : "#C3BCAF";
    roundRect(ctx, 0, 0, w, h, h / 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.shadowColor = "rgba(0,0,0,0.3)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    ctx.beginPath();
    ctx.arc(on ? w - 65 : 65, h / 2, 52, 0, 7);
    ctx.fill();
  });

export const FOLDER = { w: 10.3, h: 15.4 };

export const coverArt = () =>
  art("cover", FOLDER.w, FOLDER.h, (ctx, w, h) => {
    stock(ctx, w, h, E.manila, 0.26);
    ctx.strokeStyle = "rgba(90,50,10,0.32)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(26, 0);
    ctx.lineTo(26, h);
    ctx.moveTo(38, 0);
    ctx.lineTo(38, h);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,240,205,0.35)";
    ctx.fillRect(30, 0, 5, h);
    drawLogo(ctx, 62, h - 196, 92);
  });

export const plainManila = () => art("manila", 5, 5, (ctx, w, h) => stock(ctx, w, h, "#DDBB80", 0.1));

export const typedLine = (s: string, size: number, color = E.ink) => {
  const ctx0 = once("measure", () => makeCanvas(8, 8).getContext("2d")!);
  const font: Font = { size, weight: 760, track: -0.05, color };
  setFont(ctx0, font);
  const pad = 14 - size * 0.045;
  const stops = [...s].map((_, i) => ctx0.measureText(s.slice(0, i + 1)).width + pad);
  const w = (stops[stops.length - 1]! + pad) / 100;
  const h = (size * 1.36) / 100;
  return {
    w,
    h,
    stops: stops.map((x) => Math.min(1, (x + size * 0.03) / 100 / w)),
    tex: art(`typed${s}${size}${color}`, w, h, (ctx, pw, ph) => {
      text(ctx, s, pad, ph * 0.76, font);
      scuff(ctx, pw, ph, 41, 0.2);
    }),
  };
};

type Bend = (x: number, y: number) => number;
const SheetBend = createContext<Bend>(() => 0.05);

const curlOf = (w: number, h: number, curl: number): Bend => (x, y) => {
  const v = clamp01((h / 2 - y) / h);
  const u = Math.min(1, Math.abs(x) / (w / 2));
  return 0.05 + curl * (v * v * 0.42 + (v * u) ** 4 * 0.75 + u ** 5 * (1 - v) ** 3 * 0.35);
};

const useGeometry = (make: () => THREE.BufferGeometry, deps: unknown[]) => {
  const geo = useMemo(make, deps);
  useLayoutEffect(() => () => geo.dispose(), [geo]);
  return geo;
};

const grid = (w: number, h: number, nx: number, ny: number, z: Bend, rx = 1, ry = 1) => {
  const g = new THREE.PlaneGeometry(w * rx, h * ry, nx, ny);
  const p = g.attributes.position as THREE.BufferAttribute;
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) - (w * (1 - rx)) / 2;
    const y = p.getY(i) + (h * (1 - ry)) / 2;
    p.setXYZ(i, x, y, z(x, y));
    uv.setXY(i, uv.getX(i) * rx, 1 - (1 - uv.getY(i)) * ry);
  }
  g.computeVertexNormals();
  return g;
};

export const Sheet: React.FC<{ tex: THREE.Texture; w: number; h: number; at: V3; rot?: number; tip?: V3; curl?: number; gloss?: number; cut?: boolean; back?: THREE.Texture; children?: ReactNode }> = ({ tex, w, h, at, rot = 0, tip, curl = 0.35, gloss = 0.86, cut = false, children }) => {
  const c = Math.round(curl * 500) / 500;
  const bend = useMemo(() => curlOf(w, h, c), [w, h, c]);
  const geo = useGeometry(() => grid(w, h, 20, 20, bend), [w, h, bend]);
  return (
    <group position={at} rotation={[tip?.[0] ?? 0, tip?.[1] ?? 0, rot + (tip?.[2] ?? 0)]}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial map={tex} normalMap={paperGrain().normal} normalScale={new THREE.Vector2(0.35, 0.35)} roughness={gloss} side={THREE.DoubleSide} shadowSide={THREE.DoubleSide} alphaTest={cut ? 0.5 : 0} envMapIntensity={0.7} />
      </mesh>
      <SheetBend.Provider value={bend}>{children}</SheetBend.Provider>
    </group>
  );
};

export const Ink: React.FC<{ tex: THREE.Texture; w: number; h: number; x?: number; y?: number; rot?: number; p?: number; dir?: "x" | "y"; opacity?: number; scale?: number; order?: number }> = ({ tex, w, h, x = 0, y = 0, rot = 0, p = 1, dir = "x", opacity = 1, scale = 1, order = 2 }) => {
  const bend = useContext(SheetBend);
  const q = Math.round(p * 400) / 400;
  const geo = useGeometry(() => {
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    return grid(w * scale, h * scale, 18, 8, (px, py) => bend(x + px * c - py * s, y + px * s + py * c) + 0.012 + order * 0.004, dir === "x" ? Math.max(0.001, q) : 1, dir === "y" ? Math.max(0.001, q) : 1);
  }, [bend, w, h, x, y, rot, q, dir, scale, order]);
  if (q <= 0 || opacity <= 0) return null;
  return (
    <mesh geometry={geo} position={[x, y, 0]} rotation={[0, 0, rot]} receiveShadow renderOrder={order}>
      <meshStandardMaterial map={tex} transparent opacity={opacity} roughness={0.75} depthWrite={false} polygonOffset polygonOffsetFactor={-2 - order} envMapIntensity={0.6} />
    </mesh>
  );
};

type Paint = string | ((s: number, total: number) => THREE.Color);

const twineGeometry = (path: THREE.Vector3[], r: number, paintAt: Paint, sides = 10) => {
  const n = path.length;
  const pos = new Float32Array(n * (sides + 1) * 3);
  const col = new Float32Array(n * (sides + 1) * 3);
  const idx: number[] = [];
  const t = new THREE.Vector3();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const zed = new THREE.Vector3(0, 0, 1);
  const fixed = typeof paintAt === "string" ? new THREE.Color(paintAt) : null;
  let total = 0;
  for (let i = 1; i < n; i++) total += path[i]!.distanceTo(path[i - 1]!);
  let s = 0;
  for (let i = 0; i < n; i++) {
    if (i) s += path[i]!.distanceTo(path[i - 1]!);
    t.subVectors(path[Math.min(n - 1, i + 1)]!, path[Math.max(0, i - 1)]!).normalize();
    a.crossVectors(t, zed);
    if (a.lengthSq() < 1e-4) a.set(1, 0, 0);
    a.normalize();
    b.crossVectors(a, t);
    const c = fixed ?? (paintAt as (s: number, total: number) => THREE.Color)(s, total);
    const twist = s * 11;
    for (let k = 0; k <= sides; k++) {
      const th = (k / sides) * Math.PI * 2;
      const ply = Math.abs(Math.cos(1.5 * th - twist));
      const rr = r * (0.7 + 0.38 * Math.sqrt(ply));
      const j = (i * (sides + 1) + k) * 3;
      pos[j] = path[i]!.x + (a.x * Math.cos(th) + b.x * Math.sin(th)) * rr;
      pos[j + 1] = path[i]!.y + (a.y * Math.cos(th) + b.y * Math.sin(th)) * rr;
      pos[j + 2] = path[i]!.z + (a.z * Math.cos(th) + b.z * Math.sin(th)) * rr;
      const shade = 0.3 + 0.62 * Math.sqrt(ply) + 0.16 * lattice(i, k % sides, 5);
      col[j] = c.r * shade;
      col[j + 1] = c.g * shade;
      col[j + 2] = c.b * shade;
      if (i < n - 1 && k < sides) {
        const p = i * (sides + 1) + k;
        idx.push(p, p + sides + 1, p + 1, p + 1, p + sides + 1, p + sides + 2);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

export const Twine: React.FC<{ path: THREE.Vector3[]; id: string; color?: Paint; r?: number; glow?: number; sides?: number }> = ({ path, id, color = E.red, r = 0.122, glow = 0, sides }) => {
  const geo = useGeometry(() => twineGeometry(path, r, color, sides), [id, r, sides, typeof color === "string" ? color : id]);
  return (
    <mesh geometry={geo} castShadow receiveShadow frustumCulled={false}>
      <meshStandardMaterial vertexColors roughness={0.82} side={THREE.DoubleSide} emissive={E.red} emissiveIntensity={glow} envMapIntensity={0.6} />
    </mesh>
  );
};

export const span = (a: V3, b: V3, sag = 0, shake = 0, step = 0.085): THREE.Vector3[] => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const n = Math.max(6, Math.ceil(len / step));
  const nx = -(b[1] - a[1]) / Math.max(0.001, len);
  const ny = (b[0] - a[0]) / Math.max(0.001, len);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const s = 4 * t * (1 - t);
    const v = shake * Math.sin(t * Math.PI * 3);
    return new THREE.Vector3(a[0] + (b[0] - a[0]) * t + nx * v, a[1] + (b[1] - a[1]) * t - sag * s + ny * v, a[2] + (b[2] - a[2]) * t + sag * s * 0.12);
  });
};

export const partial = (path: THREE.Vector3[], p: number) => path.slice(0, Math.max(2, Math.round(path.length * clamp01(p))));

export const dangle = (from: V3, len: number, start: number, k: number, opt: { decay?: number; speed?: number; rest?: number; lag?: number } = {}): THREE.Vector3[] => {
  const { decay = 13, speed = 0.3, rest = 0, lag = 3.2 } = opt;
  const n = Math.max(8, Math.ceil(len / 0.085));
  const ds = len / n;
  const p = new THREE.Vector3(...from);
  const out = [p.clone()];
  for (let i = 1; i <= n; i++) {
    const s = i * ds;
    const kk = Math.max(0, k - s * lag * 0.5);
    const th = rest + (start - rest) * Math.exp(-kk / decay) * Math.cos(kk * speed) + Math.sin(s * 2.4) * 0.16 * (1 - Math.exp(-k / 10));
    p.x += Math.sin(th) * ds;
    p.y -= Math.cos(th) * ds;
    p.z = Math.max(0.2, from[2] + 0.12 * Math.sin(s * 1.6) + Math.min(0.5, s * 0.16));
    out.push(p.clone());
  }
  return out;
};

const coil = (r: number) => {
  const turns = 2.2;
  return Array.from({ length: 46 }, (_, i) => {
    const t = i / 45;
    const a = t * turns * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0.4 + t * 0.26);
  });
};

const lathe = (key: string, pts: [number, number][]) =>
  once(`lathe${key}`, () => {
    const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 40);
    g.rotateX(Math.PI / 2);
    return g;
  });

const pinHead = () => lathe("pin", [[0, 0.5], [0.2, 0.5], [0.22, 0.56], [0.13, 0.62], [0.12, 0.74], [0.2, 0.8], [0.36, 0.86], [0.4, 0.94], [0.38, 1.02], [0.3, 1.1], [0.16, 1.15], [0, 1.16]]);
const pinShaft = () => lathe("shaft", [[0.05, -0.2], [0.05, 0.52]]);

export const Pin: React.FC<{ at: [number, number] | V3; color?: string; p?: number; loop?: string; lean?: number; z?: number }> = ({ at, color = E.brass, p = 1, loop, lean = 0.12, z = 0 }) => {
  const coilGeo = useGeometry(() => twineGeometry(coil(0.2), 0.105, loop ?? E.red), [loop]);
  if (p <= 0) return null;
  const metal = color === E.brass;
  return (
    <group position={[at[0], at[1], z + (1 - p) * 9]} rotation={[lean * 0.7, lean, 0]}>
      <mesh geometry={pinShaft()} castShadow>
        <meshStandardMaterial color="#C8CCD2" metalness={1} roughness={0.25} />
      </mesh>
      <mesh geometry={pinHead()} castShadow receiveShadow>
        <meshStandardMaterial color={color} metalness={metal ? 1 : 0.05} roughness={metal ? 0.26 : 0.3} envMapIntensity={metal ? 2.6 : 1.4} />
      </mesh>
      {loop && p >= 1 ? (
        <mesh geometry={coilGeo} castShadow>
          <meshStandardMaterial vertexColors roughness={0.82} side={THREE.DoubleSide} />
        </mesh>
      ) : null}
    </group>
  );
};

export const Stamper: React.FC<{ f: number; hit: number; at: V3; rot: number; w: number; h: number; color: string; exit?: [number, number] }> = ({ f, hit, at, rot, w, h, color, exit = [5, -8] }) => {
  const k = f - hit;
  if (k < -5 || k > 9) return null;
  const down = tween(f, hit - 5, hit, EASE.in);
  const up = tween(f, hit + 2, hit + 10, EASE.in);
  const z = 13 * (1 - down) + 15 * up;
  const g = once(`block${w.toFixed(2)},${h.toFixed(2)}`, () => new RoundedBoxGeometry(w * 1.02, h * 1.06, 0.7, 4, 0.12));
  return (
    <group position={[at[0] + (1 - down) * 3 + up * exit[0], at[1] - (1 - down) * 4 + up * exit[1], at[2] + z]} rotation={[0.25 * (1 - down) + 0.2 * up, 0.2 * (1 - down) + 0.2 * up, rot]}>
      <mesh position={[0, 0, 0.62]} geometry={g} castShadow receiveShadow>
        <meshStandardMaterial map={walnut().map} color="#E8B98A" roughness={0.42} envMapIntensity={1.3} />
      </mesh>
      <mesh position={[0, 0, 0.16]} castShadow>
        <boxGeometry args={[w * 0.98, h, 0.26]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.9]} geometry={lathe("knob", [[0, 0], [0.62, 0], [0.5, 0.3], [0.34, 0.8], [0.4, 1.3], [0.72, 1.8], [0.8, 2.3], [0.66, 2.7], [0.3, 2.9], [0, 2.94]])} castShadow receiveShadow>
        <meshStandardMaterial color="#6E2A14" roughness={0.24} envMapIntensity={1.7} />
      </mesh>
    </group>
  );
};

const bladeShape = () =>
  once("blade", () => {
    const s = new THREE.Shape();
    s.moveTo(7.4, -0.02);
    s.quadraticCurveTo(5.2, 0.62, 0.9, 0.78);
    s.quadraticCurveTo(0.2, 0.84, -0.5, 0.58);
    s.lineTo(-2.9, -0.62);
    s.lineTo(-2.5, -1.28);
    s.lineTo(-0.3, -0.5);
    s.quadraticCurveTo(0.2, -0.3, 0.7, -0.1);
    s.lineTo(7.4, -0.02);
    return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelThickness: 0.05, bevelSize: 0.045, bevelSegments: 3, curveSegments: 16 });
  });

const ringGeo = () =>
  once("ring", () => {
    const pts = Array.from({ length: 48 }, (_, i) => {
      const a = (i / 48) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * 1.75, Math.sin(a) * 1.12, 0);
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 120, 0.33, 16, true);
  });

const HalfScissor: React.FC<{ flip: 1 | -1; angle: number }> = ({ flip, angle }) => (
  <group rotation={[0, 0, angle * flip]}>
    <group scale={[1, flip, 1]} position={[0, 0, flip === 1 ? 0.12 : -0.12]}>
      <mesh geometry={bladeShape()} castShadow receiveShadow>
        <meshStandardMaterial color="#D5D9DF" metalness={0.72} roughness={0.3} envMapIntensity={2.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={ringGeo()} position={[-4.35, -1.72, 0.08]} rotation={[0, 0, 0.42]} castShadow receiveShadow>
        <meshStandardMaterial color="#15161A" roughness={0.28} envMapIntensity={2.2} />
      </mesh>
    </group>
  </group>
);

export const Scissors: React.FC<{ at: V3; rot: number; open: number; scale?: number }> = ({ at, rot, open, scale = 1 }) => (
  <group position={at} rotation={[0, 0, rot]} scale={scale}>
    <HalfScissor flip={1} angle={open} />
    <HalfScissor flip={-1} angle={open} />
    <mesh geometry={lathe("screw", [[0.32, -0.2], [0.32, 0.32], [0.24, 0.4], [0, 0.42]])} castShadow>
      <meshStandardMaterial color={E.brass} metalness={1} roughness={0.3} envMapIntensity={2} />
    </mesh>
  </group>
);

export const Bulb: React.FC<{ at: V3; glow: number }> = ({ at, glow }) => {
  const warm = new THREE.Color("#FF7A2A").lerp(new THREE.Color("#FFD79A"), glow);
  return (
    <group position={at} scale={0.76}>
      <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow geometry={lathe("socket", [[0, -0.42], [0.3, -0.42], [0.33, -0.3], [0.33, 0.3], [0.25, 0.4], [0, 0.42]])}>
        <meshStandardMaterial color={E.brass} metalness={1} roughness={0.32} envMapIntensity={2.2} />
      </mesh>
      <mesh position={[0, -0.12, 0]} scale={[0.46, 0.56, 0.46]}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshStandardMaterial color="#FFF1DA" transparent opacity={0.34 + glow * 0.4} roughness={0.08} emissive={warm} emissiveIntensity={glow * 0.95} envMapIntensity={2.4} depthWrite={false} />
      </mesh>
      <mesh position={[0, -0.05, 0]} rotation={[0, 0, 0.3]}>
        <torusGeometry args={[0.14, 0.03, 8, 20]} />
        <meshBasicMaterial color={new THREE.Color("#3A1A08").lerp(warm.clone().multiplyScalar(3), glow)} toneMapped={false} />
      </mesh>
      <sprite scale={[7, 7, 1]} position={[0, -0.1, 0.5]} renderOrder={12}>
        <spriteMaterial map={dot()} color={warm} transparent opacity={glow * 0.5} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <pointLight position={[0.6, -0.3, 1.7]} color={warm} intensity={glow * 11} distance={9} decay={1.5} />
    </group>
  );
};

export const FolderBack: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={[FOLDER.w, FOLDER.h, 0.08]} />
      <meshStandardMaterial map={plainManila()} roughness={0.85} />
    </mesh>
    <mesh position={[2.6, FOLDER.h / 2 + 0.3, 0]} castShadow receiveShadow geometry={once("tab", () => new RoundedBoxGeometry(4.2, 1.5, 0.08, 4, 0.04))}>
      <meshStandardMaterial map={plainManila()} roughness={0.85} />
    </mesh>
  </group>
);

export const FolderCover: React.FC<{ at: V3; open: number; children?: ReactNode }> = ({ at, open, children }) => {
  const flat = useMemo<Bend>(() => () => 0.05, []);
  return (
    <group position={[at[0] - FOLDER.w / 2, at[1], at[2]]} rotation={[0, -open, 0]}>
      <group position={[FOLDER.w / 2, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[FOLDER.w, FOLDER.h, 0.08]} />
          <meshStandardMaterial map={plainManila()} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0, 0.044]} receiveShadow>
          <planeGeometry args={[FOLDER.w, FOLDER.h]} />
          <meshStandardMaterial map={coverArt()} normalMap={paperGrain().normal} normalScale={new THREE.Vector2(0.4, 0.4)} roughness={0.82} envMapIntensity={0.7} />
        </mesh>
        <SheetBend.Provider value={flat}>{children}</SheetBend.Provider>
      </group>
    </group>
  );
};

export const Button: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh castShadow receiveShadow geometry={lathe("button", [[0, 0], [0.62, 0], [0.64, 0.06], [0.6, 0.12], [0.2, 0.14], [0, 0.14]])}>
      <meshStandardMaterial color="#A8261A" roughness={0.6} />
    </mesh>
    <mesh position={[0, 0, 0.12]} castShadow geometry={lathe("rivet", [[0, 0], [0.2, 0], [0.18, 0.08], [0.08, 0.12], [0, 0.12]])}>
      <meshStandardMaterial color={E.brass} metalness={1} roughness={0.25} envMapIntensity={2.4} />
    </mesh>
  </group>
);

export const Spool: React.FC<{ at: V3; rot?: V3 }> = ({ at, rot = [0, 0, 0] }) => {
  const wound = useGeometry(() => {
    const n = 1500;
    return twineGeometry(
      Array.from({ length: n }, (_, i) => {
        const t = i / n;
        const a = t * 26 * Math.PI * 2;
        const h = Math.abs(((t * 4) % 2) - 1) * 2 - 1;
        const r = 1.02 + t * 0.26;
        return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, h * 0.95);
      }),
      0.1,
      E.red,
    );
  }, []);
  return (
    <group position={at} rotation={rot}>
      {[-1.15, 1.15].map((z) => (
        <mesh key={z} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.62, 1.62, 0.24, 48]} />
          <meshStandardMaterial map={walnut().map} color="#FFD6A8" roughness={0.45} />
        </mesh>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[1.02, 1.02, 2.2, 32]} />
        <meshStandardMaterial color="#8E0E0A" roughness={0.9} />
      </mesh>
      <mesh geometry={wound} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

export const twinePath = (pts: V3[], step = 0.08) => {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");
  return c.getSpacedPoints(Math.ceil(c.getLength() / step));
};

export type Cam = { pos: V3; tgt: V3; fov: number; roll?: number };

const FOV = 40;
const HALF = Math.tan((FOV * Math.PI) / 360);

export const frameOn = (cx: number, cy: number, s: number, o: { ox?: number; oy?: number; roll?: number; mid?: number } = {}): Cam => {
  const ay = cy - (960 - (o.mid ?? 710)) / s;
  return { pos: [cx + (o.ox ?? 0), ay + (o.oy ?? 0), 960 / (s * HALF)], tgt: [cx, ay, 0], fov: FOV, roll: o.roll ?? 0 };
};

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const mixCam = (a: Cam, b: Cam, k: number): Cam => ({ pos: mix3(a.pos, b.pos, k), tgt: mix3(a.tgt, b.tgt, k), fov: mix(a.fov, b.fov, k), roll: mix(a.roll ?? 0, b.roll ?? 0, k) });

const Rig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const apply = () => {
    camera.fov = cam.fov;
    camera.aspect = 1080 / 1920;
    camera.near = 0.3;
    camera.far = 120;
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
    room.background = new THREE.Color("#0C0B0D");
    const card = (sx: number, sy: number, at: V3, color: string, power: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(...at);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    card(3.4, 2.6, [-4, 4, 5], "#FFDDB0", 15);
    card(0.8, 6, [6, 0, 3], "#8FB4FF", 6);
    card(6, 0.5, [0, -5, 5], "#FFC68A", 3);
    card(7, 7, [2, 3, 9], "#D9C4A6", 0.75);
    card(14, 14, [0, 0, -6], "#5A3A20", 0.4);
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

export type Light = { aim: [number, number]; from?: V3; color: string; power: number; fill: number; angle: number; cool: number; morning?: boolean; penumbra?: number };

const Key: React.FC<{ light: Light; swing: [number, number] }> = ({ light, swing }) => {
  const spot = useMemo(() => new THREE.SpotLight(), []);
  const from = light.from ?? [-12, 13, 15];
  spot.position.set(light.aim[0] + from[0] + swing[0], light.aim[1] + from[1] + swing[1], from[2]);
  spot.target.position.set(light.aim[0] + swing[0] * 0.55, light.aim[1] + swing[1] * 0.55, 0);
  spot.color.set(light.color);
  spot.intensity = light.power;
  spot.angle = light.angle;
  spot.penumbra = light.penumbra ?? 0.85;
  spot.decay = 0;
  spot.castShadow = true;
  spot.map = light.morning ? blinds() : null;
  spot.shadow.mapSize.set(2048, 2048);
  spot.shadow.radius = 3.2;
  spot.shadow.bias = -0.0006;
  spot.shadow.normalBias = 0.03;
  spot.shadow.camera.near = 4;
  spot.shadow.camera.far = 60;
  return (
    <>
      <primitive object={spot} />
      <primitive object={spot.target} />
    </>
  );
};

const Motes: React.FC<{ f: number; at: [number, number]; color: string }> = ({ f, at, color }) => {
  const geo = useGeometry(() => new THREE.BufferGeometry(), []);
  const count = 130;
  const pos = new Float32Array(count * 3);
  const wrap = (v: number, c: number, size: number) => ((((v - c + size / 2) % size) + size) % size) + c - size / 2;
  for (let i = 0; i < count; i++) {
    const r = (k: string) => random(`m${k}${i}`);
    pos[i * 3] = wrap(r("x") * 16 + Math.sin(f * 0.012 + i) * 0.5, at[0], 16);
    pos[i * 3 + 1] = wrap(r("y") * 26 - f * 0.012 * (0.4 + r("v")), at[1], 26);
    pos[i * 3 + 2] = 1.5 + r("z") * 12;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return (
    <points geometry={geo} renderOrder={21} frustumCulled={false}>
      <pointsMaterial map={dot()} color={color} size={0.2} transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
};

export const Dust: React.FC<{ f: number; at: number; origin: V3; count?: number; spread?: number; color?: string }> = ({ f, at, origin, count = 16, spread = 4, color = "#E9CDA2" }) => {
  const k = f - at;
  if (k < 0 || k > 40) return null;
  return (
    <group position={origin}>
      {Array.from({ length: count }, (_, i) => {
        const a = random(`da${i}`) * Math.PI * 2;
        const go = 1 - Math.exp(-k / (5 + random(`dt${i}`) * 6));
        const s = 1.2 + go * (1.6 + random(`ds${i}`) * 2);
        return (
          <sprite key={i} position={[Math.cos(a) * go * spread * (0.7 + random(`dv${i}`) * 0.5), Math.sin(a) * go * spread * 0.5, 0.6 + go]} scale={[s, s, 1]} renderOrder={15}>
            <spriteMaterial map={smoke()} color={color} transparent opacity={Math.min(1, (k + 1) / 2) * Math.exp(-k / 9) * 0.26} depthWrite={false} rotation={a} />
          </sprite>
        );
      })}
    </group>
  );
};

const Wall: React.FC<{ at: V3; w: number; h: number; kind: "cork" | "walnut"; tile: number }> = ({ at, w, h, kind, tile }) => {
  const mat = kind === "cork" ? cork() : walnut();
  const geo = useGeometry(() => {
    const g = new THREE.PlaneGeometry(w, h, 90, 90);
    const p = g.attributes.position as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      uv.setXY(i, x / tile, y / tile);
      const n = 0.66 + fbm(x / 9 + 50, y / 9 + 50, 4096, 88, 3) * 0.62;
      col[i * 3] = n;
      col[i * 3 + 1] = n * 0.98;
      col[i * 3 + 2] = n * 0.94;
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
  }, [w, h, tile]);
  return (
    <mesh position={at} geometry={geo} receiveShadow>
      <meshStandardMaterial map={mat.map} normalMap={mat.normal} normalScale={new THREE.Vector2(1, 1)} vertexColors roughness={kind === "cork" ? 0.95 : 0.5} envMapIntensity={kind === "cork" ? 0.4 : 0.9} />
    </mesh>
  );
};

export const DESK_X = 200;

export const BoardStage: React.FC<{ f: number; cam: Cam; light: Light; swing: [number, number]; desk?: boolean; dpr?: number; children: ReactNode }> = ({ f, cam, light, swing, desk = false, children }) => (
  <ThreeCanvas width={1080} height={1920} dpr={1} shadows="percentage" gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1 }} camera={{ fov: FOV, near: 0.3, far: 120, position: [0, 0, 24] }}>
    <color attach="background" args={["#0A0706"]} />
    <fog attach="fog" args={["#0A0706", 40, 78]} />
    <Rig cam={cam} />
    <Reflections intensity={light.fill} />
    <Key light={light} swing={swing} />
    <directionalLight position={[cam.tgt[0] + 14, cam.tgt[1] - 3, 9]} intensity={light.cool} color="#86A8FF" />
    {desk ? <Wall at={[DESK_X, 0, 0]} w={60} h={60} kind="walnut" tile={16} /> : <Wall at={[22, -26, 0]} w={150} h={110} kind="cork" tile={CORK_TILE} />}
    {children}
    <Motes f={f} at={[cam.tgt[0], cam.tgt[1]]} color={light.color} />
  </ThreeCanvas>
);

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const BoardCaptions: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1200 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "#0D0B0C", borderRadius: 12, padding: "12px 32px 17px", fontFamily: FONT.display, fontWeight: 660, fontSize: 66, lineHeight: 1.14, letterSpacing: "-0.035em", whiteSpace: "nowrap", boxShadow: "8px 14px 30px rgba(0,0,0,0.45)" }}>
        {cur.words.map((x, i) => (
          <span key={i} style={{ color: f >= x.at - 1 ? "#FFF8EC" : "rgba(255,248,236,0.4)" }}>
            {x.text}
            {i < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};
