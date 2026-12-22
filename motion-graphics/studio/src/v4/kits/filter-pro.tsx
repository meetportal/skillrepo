import { useLayoutEffect, useRef, useState } from "react";
import { continueRender, delayRender, random, staticFile } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { TexturePass } from "three/examples/jsm/postprocessing/TexturePass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { fontsReady } from "../../lib/fonts";
import { FONT, tween, type Word } from "./premium";

export type V3 = [number, number, number];

export const C = {
  red: "#DE1F2A",
  green: "#0C9A55",
  blue: "#1F63B5",
  ink: "#15161B",
  soft: "#5A5A64",
  paper: "#FBF9F4",
  enamel: "#EFE6D2",
  night: "#0A0D14",
  amber: "#F0941F",
};

const W = 1080;
const H = 1920;
const LEAN = (42 * Math.PI) / 180;
const RAD = Math.PI / 180;

export const ENV = { w: 2.9, h: 1.26, d: 0.05 };
export const HOLE = { x: 1.82, y: -1.62, w: 3.2, h: 1.6 };
const EYE_R = 1.25;

export const deckPoint = (x: number, y: number, z: number): V3 => [x, y * Math.cos(LEAN) + z * Math.sin(LEAN), -y * Math.sin(LEAN) + z * Math.cos(LEAN)];

export type CamState = { at: V3; w: number; pitch: number; yaw: number; roll: number; cy: number; blur: number; focus: number; sharp?: number };
export type EyeState = { yaw: number; pitch: number; up: number; low: number; tilt: number; lowTilt: number; pupil: number; glow: number };
export type HeadState = { x: number; y: number; z: number; pitch: number; yaw: number; roll: number };
export type Kind = "cold" | "invoice" | "fresh" | "try" | "get" | "mail" | "daniel" | "priya" | "maya" | "letter" | "spf" | "dkim" | "dmarc" | "tablet" | "parcel";
export type Item = { id: string; kind: Kind; x: number; y: number; z?: number; rx?: number; ry?: number; rz?: number; s?: number; ink?: number; seal?: number };
export type SceneState = {
  f: number;
  cam: CamState;
  head: HeadState;
  eye: EyeState;
  items: Item[];
  stamp?: { x: number; y: number; z: number; rx: number };
  light: { key: number; warm: number; fill: number; red: number; green: number; spamSign: number; inboxSign: number };
  gate: number;
  belt: number;
  paddle?: number;
  runway?: boolean;
  mark?: number;
  warm: number;
  papers: [number, number, number];
  panel: { rows: [number, number, number]; toggle: number };
  label: { free: number; start: number; url: number; pay: number };
};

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
  const a = lattice(x0 % px, y0 % py, seed);
  const b = lattice((x0 + 1) % px, y0 % py, seed);
  const c = lattice(x0 % px, (y0 + 1) % py, seed);
  const d = lattice((x0 + 1) % px, (y0 + 1) % py, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

const fbm = (x: number, y: number, p: number, seed: number, octaves = 4) => {
  let sum = 0;
  let amp = 0.5;
  let k = 1;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x * k, y * k, p * k, p * k, seed + i * 17);
    amp *= 0.5;
    k *= 2;
  }
  return sum;
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const canvasOf = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

const field = (s: number, pixel: (x: number, y: number) => [number, number, number, number?]) => {
  const c = canvasOf(s, s);
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(s, s);
  for (let y = 0; y < s; y++)
    for (let x = 0; x < s; x++) {
      const [r, g, b, a] = pixel(x, y);
      const i = (y * s + x) * 4;
      img.data[i] = r;
      img.data[i + 1] = g;
      img.data[i + 2] = b;
      img.data[i + 3] = a ?? 255;
    }
  ctx.putImageData(img, 0, 0);
  return c;
};

const texture = (c: HTMLCanvasElement, srgb = true, repeat?: [number, number]) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 16;
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
};

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = staticFile(src);
  });

type Assets = { logo: HTMLImageElement; icon: HTMLImageElement };
let assetsPromise: Promise<Assets> | undefined;
const loadAssets = () => {
  assetsPromise ??= Promise.all([loadImage("logos/mailinfra-logo-color.svg"), loadImage("logos/mailinfra-icon-white.svg"), fontsReady]).then(([logo, icon]) => ({ logo, icon }));
  return assetsPromise;
};

const type = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, o: { weight?: number; color?: string; family?: string; track?: number; align?: CanvasTextAlign; fit?: number } = {}) => {
  const set = (s: number) => {
    ctx.font = `${o.weight ?? 700} ${s}px "${o.family ?? FONT.display}"`;
    ctx.letterSpacing = `${(o.track ?? -0.045) * s}px`;
  };
  let s = size;
  set(s);
  if (o.fit) {
    const m = ctx.measureText(text).width;
    if (m > o.fit) {
      s *= o.fit / m;
      set(s);
    }
  }
  ctx.fillStyle = o.color ?? C.ink;
  ctx.textAlign = o.align ?? "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, x, y);
  return ctx.measureText(text).width;
};

const round = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
};

const tick = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string, p = 1, weight = 0.14) => {
  const pts: [number, number][] = [
    [-0.42, 0.02],
    [-0.12, 0.32],
    [0.44, -0.32],
  ];
  const l1 = Math.hypot(0.3, 0.3);
  const l2 = Math.hypot(0.56, 0.64);
  const d = p * (l1 + l2);
  ctx.strokeStyle = color;
  ctx.lineWidth = s * weight;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x + pts[0]![0] * s, y + pts[0]![1] * s);
  const a = Math.min(1, d / l1);
  ctx.lineTo(x + (pts[0]![0] + 0.3 * a) * s, y + (pts[0]![1] + 0.3 * a) * s);
  if (d > l1) {
    const b = (d - l1) / l2;
    ctx.lineTo(x + (pts[1]![0] + 0.56 * b) * s, y + (pts[1]![1] - 0.64 * b) * s);
  }
  if (p > 0) ctx.stroke();
};

const arrowBack = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.13;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x + s * 0.36, y - s * 0.4);
  ctx.lineTo(x, y - s * 0.05);
  ctx.lineTo(x + s * 0.36, y + s * 0.3);
  ctx.moveTo(x, y - s * 0.05);
  ctx.lineTo(x + s * 0.6, y - s * 0.05);
  ctx.quadraticCurveTo(x + s, y - s * 0.05, x + s, y + s * 0.42);
  ctx.stroke();
};

let fibreCanvas: HTMLCanvasElement | undefined;
const fibre = () => {
  fibreCanvas ??= field(512, (x, y) => {
    const n = fbm((x / 512) * 60, (y / 512) * 60, 60, 4, 3);
    const long = noise((x / 512) * 14, (y / 512) * 180, 14, 180, 9);
    const v = 128 + (n - 0.45) * 70 + (long - 0.5) * 26;
    return [v, v, v];
  });
  return fibreCanvas;
};

const paperBase = (ctx: CanvasRenderingContext2D, w: number, h: number, color: string, strength = 0.3) => {
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = strength;
  ctx.globalCompositeOperation = "soft-light";
  ctx.fillStyle = ctx.createPattern(fibre(), "repeat")!;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
};

const EW = 1800;
const EH = 782;

const flapShadow = (ctx: CanvasRenderingContext2D) => {
  const line = (pts: [number, number][], alpha: number, off: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 5;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x + off, y + off) : ctx.moveTo(x + off, y + off)));
    ctx.stroke();
  };
  const v: [number, number][] = [
    [0, 10],
    [840, 470],
    [960, 470],
    [1800, 10],
  ];
  const side: [number, number][] = [
    [0, 782],
    [700, 396],
  ];
  const side2: [number, number][] = [
    [1800, 782],
    [1100, 396],
  ];
  for (const l of [v, side, side2]) {
    line(l, 0.055, 0, "#5b4a30");
    line(l, 0.5, 5, "#ffffff");
  }
  ctx.globalAlpha = 1;
};

const postage = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
  const w = 190;
  const h = 226;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.025);
  ctx.shadowColor = "rgba(40,30,20,0.35)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = "#FBF8F0";
  ctx.beginPath();
  const n = 9;
  const m = 11;
  ctx.moveTo(0, 0);
  for (let i = 0; i < n; i++) {
    ctx.lineTo((w / n) * (i + 0.2), 0);
    ctx.arc((w / n) * (i + 0.5), 0, (w / n) * 0.3, Math.PI, 0, true);
  }
  ctx.lineTo(w, 0);
  for (let i = 0; i < m; i++) ctx.arc(w, (h / m) * (i + 0.5), (h / m) * 0.3, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(w, h);
  for (let i = n - 1; i >= 0; i--) ctx.arc((w / n) * (i + 0.5), h, (w / n) * 0.3, 0, Math.PI, true);
  ctx.lineTo(0, h);
  for (let i = m - 1; i >= 0; i--) ctx.arc(0, (h / m) * (i + 0.5), (h / m) * 0.3, Math.PI / 2, -Math.PI / 2, true);
  ctx.closePath();
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.beginPath();
  ctx.rect(18, 18, w - 36, h - 36);
  ctx.clip();
  ctx.fillStyle = "#F2B441";
  ctx.fillRect(18, 18, w, h);
  ctx.fillStyle = "#FBF1D8";
  ctx.beginPath();
  ctx.arc(126, 74, 27, 0, 7);
  ctx.fill();
  const hill = (c: string, y0: number, a: number, ph: number) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let i = 0; i <= w; i += 6) ctx.lineTo(i, y0 + Math.sin(i / 38 + ph) * a);
    ctx.lineTo(w, h);
    ctx.fill();
  };
  hill("#D8672E", 122, 14, 0.4);
  hill("#8E2F3C", 152, 10, 2.2);
  hill("#2A2440", 182, 8, 4);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = "rgba(25,28,40,0.62)";
  ctx.lineWidth = 6;
  for (let k = 0; k < 4; k++) {
    ctx.beginPath();
    for (let i = 0; i <= 260; i += 6) {
      const px = x - 160 + i;
      const py = y + 66 + k * 32 + Math.sin(i / 22) * 9;
      if (i) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
};

const warmBars = (ctx: CanvasRenderingContext2D, x: number, y: number, p: number) => {
  for (let i = 0; i < 6; i++) {
    const h = 50 + i * 28;
    const on = clamp01(p * 6 - i);
    round(ctx, x + i * 78, y - h, 56, h, 10, "#CFC8BA");
    if (on > 0) round(ctx, x + i * 78, y - h * on, 56, h * on, 10, i > 3 ? "#E8590C" : i > 1 ? "#F0801A" : "#F7A531");
  }
};

const senderFront = (ctx: CanvasRenderingContext2D, domain: string, warm: number) => {
  paperBase(ctx, EW, EH, C.paper);
  flapShadow(ctx);
  type(ctx, "Warm-up", 90, 250, 118, { family: FONT.ui, weight: 620, color: "#4A4640", track: -0.03 });
  warmBars(ctx, 620, 252, warm);
  type(ctx, domain, 84, 610, 290, { weight: 740, fit: 1620 });
};

const plainFront = (ctx: CanvasRenderingContext2D, title: string, domain: string, o: { fresh?: boolean; invoice?: boolean } = {}) => {
  paperBase(ctx, EW, EH, o.invoice ? "#EFF3FA" : C.paper);
  flapShadow(ctx);
  if (o.invoice) {
    ctx.fillStyle = "#23407F";
    ctx.fillRect(0, 0, 54, EH);
  }
  const left = o.invoice ? 134 : 90;
  if (o.fresh) {
    ctx.save();
    ctx.translate(300, 176);
    ctx.rotate(-0.05);
    ctx.shadowColor = "rgba(40,30,10,0.35)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = 5;
    ctx.shadowOffsetY = 7;
    round(ctx, -205, -104, 440, 208, 26, "#FFC02E");
    ctx.shadowColor = "transparent";
    type(ctx, "Naya", 14, 54, 168, { weight: 760, align: "center" });
    ctx.restore();
  } else type(ctx, title, left - 4, 262, o.invoice ? 236 : 210, { weight: 740 });
  postage(ctx, 1510, 70);
  type(ctx, "from", left, 412, 84, { family: FONT.ui, weight: 560, color: C.soft, track: -0.02 });
  type(ctx, domain, left - 6, 646, 268, { weight: o.fresh ? 740 : 620, fit: EW - left - 100 });
};

const replyFront = (ctx: CanvasRenderingContext2D, name: string, text: string) => {
  paperBase(ctx, EW, EH, "#FFFFFF", 0.2);
  ctx.fillStyle = C.green;
  ctx.fillRect(0, 0, 330, EH);
  arrowBack(ctx, 84, 420, 160, "#FFFFFF");
  type(ctx, name, 410, 250, 128, { family: FONT.ui, weight: 600, color: "#4E5A55", track: -0.03 });
  type(ctx, text, 404, 560, 230, { weight: 740, fit: 1310 });
};

const LW = 1650;
const LH = 2050;
export const LETTER = { w: 3.3, h: 4.1 };

const letterFront = (ctx: CanvasRenderingContext2D, mark: number) => {
  paperBase(ctx, LW, LH, "#FAF8F2", 0.25);
  ctx.fillStyle = "rgba(60,50,40,0.07)";
  ctx.fillRect(0, 682, LW, 4);
  ctx.fillRect(0, 1366, LW, 4);
  type(ctx, "From", 100, 190, 92, { family: FONT.ui, weight: 580, color: C.soft, track: -0.02 });
  if (mark > 0) round(ctx, 66, 392, 1510 * mark, 244, 18, "#FFB521");
  type(ctx, "sam@", 96, 372, 206, { weight: 720 });
  type(ctx, "willowrig.co", 92, 580, 270, { weight: 760, fit: 1460 });
  round(ctx, 100, 742, LW - 200, 8, 4, C.ink);
  type(ctx, "quick question", 96, 940, 166, { weight: 720 });
  type(ctx, "about onboarding", 96, 1100, 166, { weight: 720, fit: 1460 });
  ["Hi Priya, new reps at", "Kestrel ramp slowly?", "We built a shortcut.", "Worth a quick look?"].forEach((l, i) => type(ctx, l, 100, 1330 + i * 164, 124, { family: FONT.ui, weight: 480, track: -0.025, color: "#2C2C33" }));
};

const PW = 760;
const PH = 1000;
export const PAPER = { w: 1.02, h: 1.34 };

const paperFront = (ctx: CanvasRenderingContext2D, name: string, p: number) => {
  paperBase(ctx, PW, PH, "#F8F5EC", 0.25);
  ctx.strokeStyle = "#CFC7B4";
  ctx.lineWidth = 8;
  ctx.strokeRect(36, 36, PW - 72, PH - 72);
  if (p > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(PW / 2, 620, 1100 * p, 0, 7);
    ctx.clip();
    ctx.fillStyle = C.green;
    ctx.fillRect(0, 0, PW, PH);
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.strokeRect(36, 36, PW - 72, PH - 72);
    ctx.restore();
  }
  type(ctx, name, PW / 2, 300, 236, { weight: 780, align: "center", color: p > 0.4 ? "#fff" : C.ink, fit: 620 });
  if (p > 0) tick(ctx, PW / 2, 660, 380, "#fff", clamp01(p * 1.4 - 0.4), 0.17);
  else {
    ctx.fillStyle = "#DAD3C2";
    for (let i = 0; i < 4; i++) ctx.fillRect(110, 480 + i * 100, i === 3 ? 330 : 540, 26);
  }
};

const inkMark = (word: string, color: string) => {
  const c = canvasOf(1500, 680);
  const ctx = c.getContext("2d")!;
  ctx.translate(750, 340);
  ctx.strokeStyle = color;
  ctx.lineWidth = 40;
  ctx.beginPath();
  ctx.roundRect(-690, -285, 1380, 570, 60);
  ctx.stroke();
  type(ctx, word, 0, 178, 500, { weight: 860, align: "center", color, track: -0.02, fit: 1220 });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "destination-out";
  const wear = field(512, (x, y) => {
    const n = fbm((x / 512) * 34, (y / 512) * 34, 34, 77, 4);
    const g = noise((x / 512) * 7, (y / 512) * 7, 7, 7, 31);
    return [0, 0, 0, clamp01((n - 0.58 + (g - 0.5) * 0.16) * 7) * 200];
  });
  ctx.fillStyle = ctx.createPattern(wear, "repeat")!;
  ctx.fillRect(0, 0, 1500, 680);
  return texture(c);
};

const SW = 1500;
const SH = 1420;
const drawPanel = (ctx: CanvasRenderingContext2D, a: Assets, s: SceneState["panel"]) => {
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, SW, SH);
  ctx.drawImage(a.logo, 84, 80, 584, 130);
  type(ctx, "Sending domains", SW - 90, 172, 74, { family: FONT.ui, weight: 540, color: "#62636D", align: "right", track: -0.02 });
  round(ctx, 0, 280, SW, 5, 0, "#E3E4E8");
  ["trywillowrig.com", "getwillowrig.io", "willowrig.email"].forEach((d, i) => {
    const y = 285 + i * 262;
    const p = s.rows[i]!;
    type(ctx, d, 84, y + 168, 122, { weight: 640, track: -0.045, fit: 850 });
    round(ctx, 84, y + 262, SW - 168, 4, 0, "#ECEDF0");
    if (p > 0) {
      ctx.save();
      ctx.translate(SW - 84 - 215, y + 131);
      ctx.scale(0.8 + 0.2 * p, 0.8 + 0.2 * p);
      ctx.globalAlpha = clamp01(p * 2);
      round(ctx, -215, -72, 430, 144, 72, C.green);
      tick(ctx, -152, 2, 60, "#fff", 1, 0.22);
      type(ctx, "Healthy", 38, 29, 80, { family: FONT.ui, weight: 660, color: "#fff", align: "center", track: -0.03 });
      ctx.restore();
    }
  });
  const y = 1072;
  round(ctx, 0, y, SW, SH - y, 0, "#EAF2FB");
  type(ctx, "Warm-up on", 84, y + 214, 122, { weight: 640, track: -0.04 });
  const t = s.toggle;
  round(ctx, SW - 84 - 290, y + 92, 290, 160, 80, t > 0.5 ? C.blue : "#BFC3CC");
  ctx.shadowColor = "rgba(0,0,0,0.3)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(SW - 84 - 290 + 80 + 130 * t, y + 172, 64, 0, 7);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
};

const TW = 1700;
const TH = 2040;
export const LABEL = { w: 3.45, h: 4.14 };
const drawLabel = (ctx: CanvasRenderingContext2D, a: Assets, s: SceneState["label"]) => {
  paperBase(ctx, TW, TH, "#FFFFFF", 0.14);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 12;
  ctx.strokeRect(46, 46, TW - 92, TH - 92);
  ctx.drawImage(a.logo, 116, 116, 674, 150);
  let x = TW - 116;
  for (let i = 0; i < 26; i++) {
    const bw = [8, 14, 22, 8, 30][Math.floor(lattice(i, 4, 6) * 5)]!;
    x -= bw;
    ctx.fillStyle = C.ink;
    ctx.fillRect(x, 116, bw, 150);
    x -= [8, 12, 18][Math.floor(lattice(i, 9, 2) * 3)]!;
    if (x < TW - 600) break;
  }
  round(ctx, 46, 326, TW - 92, 12, 0, C.ink);
  const reveal = (p: number, x0: number, y0: number, w: number, h: number, draw: () => void) => {
    if (p <= 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, w * p, h);
    ctx.clip();
    draw();
    ctx.restore();
  };
  reveal(s.free, 90, 370, 1540, 420, () => type(ctx, "Free mein", 116, 690, 350, { weight: 780, fit: 1440 }));
  reveal(s.start, 90, 780, 1540, 420, () => type(ctx, "start karo", 116, 1060, 350, { weight: 780, fit: 1440 }));
  reveal(s.url, 46, 1200, TW - 92, 400, () => {
    round(ctx, 46, 1240, TW - 92, 330, 0, C.blue);
    type(ctx, "mailinfra.co", 104, 1466, 246, { weight: 740, color: "#fff", fit: 1210 });
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 26;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(1414, 1405);
    ctx.lineTo(1572, 1405);
    ctx.moveTo(1508, 1338);
    ctx.lineTo(1575, 1405);
    ctx.lineTo(1508, 1472);
    ctx.stroke();
  });
  reveal(s.pay, 90, 1600, 1540, 400, () => type(ctx, "Paise tab, jab kaam kare", 108, 1822, 190, { weight: 680, fit: 1480, track: -0.04 }));
};

const signFace = (word: string, bg: string, edge: string) => {
  const c = canvasOf(1600, 620);
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(800, 280, 60, 800, 310, 960);
  g.addColorStop(0, bg);
  g.addColorStop(1, edge);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1600, 620);
  type(ctx, word, 800, 488, 520, { weight: 840, align: "center", color: "#fff", track: -0.03, fit: 1440 });
  return texture(c);
};

const orange = () => {
  const s = 512;
  const h = new Float32Array(s * s);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) h[y * s + x] = fbm((x / s) * 48, (y / s) * 48, 48, 14, 2);
  return field(s, (x, y) => {
    const dx = (h[y * s + ((x + 1) % s)]! - h[y * s + ((x + s - 1) % s)]!) * 1.6;
    const dy = (h[((y + 1) % s) * s + x]! - h[((y + s - 1) % s) * s + x]!) * 1.6;
    return [128 - dx * 127, 128 + dy * 127, 255];
  });
};

const grime = (seed: number, lo: number, hi: number, tint: [number, number, number] = [1, 1, 1]) =>
  field(512, (x, y) => {
    const a = fbm((x / 512) * 6, (y / 512) * 6, 6, seed, 5);
    const scratch = noise((x / 512) * 5, (y / 512) * 240, 5, 240, seed + 3) > 0.93 ? 0.12 : 0;
    const v = (lo + (hi - lo) * clamp01(a * 1.5 - 0.2) + scratch) * 255;
    return [v * tint[0], v * tint[1], v * tint[2]];
  });

const EYE_GLSL = `
uniform float uPupil;
uniform float uIris;
uniform float uGlow;
varying vec3 vBall;
float eh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float en(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(eh(i),eh(i+vec2(1,0)),f.x),mix(eh(i+vec2(0,1)),eh(i+vec2(1,1)),f.x),f.y); }
vec4 eyeColor(vec3 p){
  vec3 n = normalize(p);
  float th = acos(clamp(n.z,-1.,1.));
  float an = atan(n.y,n.x);
  float aa = .006;
  vec2 dir = vec2(cos(an),sin(an));
  float t = clamp((th-uPupil)/(uIris-uPupil),0.,1.);
  float fib = en(dir*22.+vec2(t*1.6))*.55 + en(dir*52.+vec2(t*2.4,3.))*.45;
  float fine = en(dir*110.+vec2(9.,t*3.));
  vec3 a = vec3(1.,.72,.20), b = vec3(.93,.36,.035), c = vec3(.34,.075,.012);
  vec3 iris = mix(a,b,smoothstep(.02,.45,t+(fib-.5)*.35));
  iris = mix(iris,c,smoothstep(.52,1.05,t+(fib-.5)*.28));
  iris *= .72+.62*fib*(.7+.6*fine);
  iris *= 1.-.55*smoothstep(.16,.0,t);
  iris *= 1.-.82*smoothstep(.84,1.,t);
  vec3 scl = mix(vec3(1.,.955,.87), vec3(.80,.60,.44), smoothstep(.85,1.5,th));
  scl *= 1.-.32*smoothstep(uIris+.13,uIris,th);
  float inIris = smoothstep(uIris+aa,uIris-aa,th);
  float inPupil = smoothstep(uPupil+aa,uPupil-aa,th);
  vec3 col = mix(scl,iris,inIris);
  col = mix(col,vec3(.006,.004,.006),inPupil);
  float emit = mix(.10, .62, inIris)*(1.-inPupil);
  return vec4(col,emit*uGlow);
}
`;

const LENS_FRAG = `
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 uRes;
uniform float uNear;
uniform float uFar;
uniform float uFocus;
uniform float uBlur;
uniform float uSharp;
varying vec2 vUv;
float linZ(vec2 uv){ float d=texture2D(tDepth,uv).x; return (uNear*uFar)/(uFar-d*(uFar-uNear)); }
float coc(float z){ float d=z-uFocus; d=sign(d)*max(0.,abs(d)-uSharp); return clamp(d/z*uBlur*uFocus,-34.,34.); }
void main(){
  float z0 = linZ(vUv);
  float c0 = abs(coc(z0));
  vec3 acc = texture2D(tColor,vUv).rgb; float w = 1.;
  float maxR = 34.;
  float j = fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.2831;
  for(int i=1;i<72;i++){
    float r = sqrt(float(i)/72.)*maxR;
    float a = float(i)*2.39996+j*.12;
    vec2 uv = vUv+vec2(cos(a),sin(a))*r/uRes;
    float z = linZ(uv);
    float c = abs(coc(z));
    if(z>z0) c = min(c,c0*1.6);
    float m = smoothstep(r-1.6,r+1.6,c);
    vec3 s = min(texture2D(tColor,uv).rgb, vec3(12.));
    acc += s*m; w += m;
  }
  gl_FragColor = vec4(acc/w,1.);
}
`;

class Stage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(24, W / H, 1, 90);
  private deck = new THREE.Group();
  private chutes = new THREE.Group();
  private runway = new THREE.Group();
  private home: THREE.Object3D = this.deck;
  private head = new THREE.Group();
  private ball: THREE.Mesh;
  private upper = new THREE.Group();
  private lower = new THREE.Group();
  private arm = new THREE.Group();
  private stampGroup = new THREE.Group();
  private paddle = new THREE.Group();
  private gates: THREE.Mesh[] = [];
  private eyeUniforms = { uPupil: { value: 0.3 }, uIris: { value: 0.66 }, uGlow: { value: 1 } };
  private items = new Map<string, THREE.Group>();
  private maps = new Map<string, { ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture; sig: string }>();
  private mats = new Map<string, THREE.Material>();
  private beltTex: THREE.Texture;
  private lights: Record<"key" | "red" | "green" | "redIn" | "greenIn" | "rim" | "top" | "wall", THREE.Light>;
  private signs: THREE.MeshStandardMaterial[] = [];
  private wells: THREE.MeshStandardMaterial[] = [];
  private rt: THREE.WebGLRenderTarget;
  private rt2: THREE.WebGLRenderTarget;
  private lens: THREE.ShaderMaterial;
  private quad: FullScreenQuad;
  private composer: EffectComposer;
  private bump: THREE.Texture;
  private steel: THREE.MeshStandardMaterial;
  private dark: THREE.MeshStandardMaterial;
  private chrome: THREE.MeshStandardMaterial;
  private enamel: THREE.MeshPhysicalMaterial;
  private inkTex: THREE.Texture;

  constructor(
    canvas: HTMLCanvasElement,
    private assets: Assets,
  ) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    r.setPixelRatio(1);
    r.setSize(W, H, false);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = 1;
    this.renderer = r;
    this.scene.background = new THREE.Color("#070A11");
    this.scene.environment = this.studio();

    this.bump = texture(orange(), false, [2, 2]);
    this.steel = new THREE.MeshStandardMaterial({ color: "#AEB4BC", metalness: 1, roughness: 0.32, roughnessMap: texture(grime(5, 0.55, 1), false, [2, 2]) });
    this.chrome = new THREE.MeshStandardMaterial({ color: "#D5D9DF", metalness: 0.75, roughness: 0.36 });
    this.dark = new THREE.MeshStandardMaterial({ color: "#1B1E25", metalness: 0.55, roughness: 0.55, roughnessMap: texture(grime(8, 0.6, 1), false, [2, 2]) });
    this.enamel = new THREE.MeshPhysicalMaterial({ color: C.enamel, roughness: 0.42, clearcoat: 0.9, clearcoatRoughness: 0.16, normalMap: this.bump, normalScale: new THREE.Vector2(0.25, 0.25), map: texture(grime(21, 0.86, 1.02, [1, 0.99, 0.97]), true, [1, 1]) });
    this.inkTex = inkMark("SPAM", "#D5141F");

    this.deck.rotation.x = -LEAN;
    this.scene.add(this.deck, this.head);
    this.beltTex = this.buildDeck();
    this.ball = this.buildHead();
    this.buildStamp();
    this.buildRoom();
    this.lights = this.buildLights();

    this.rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(W, H, THREE.FloatType) });
    this.rt2 = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
    this.lens = new THREE.ShaderMaterial({
      uniforms: { tColor: { value: this.rt.texture }, tDepth: { value: this.rt.depthTexture }, uRes: { value: new THREE.Vector2(W, H) }, uNear: { value: 1 }, uFar: { value: 90 }, uFocus: { value: 20 }, uBlur: { value: 4 }, uSharp: { value: 1 } },
      vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",
      fragmentShader: LENS_FRAG,
      depthTest: false,
      depthWrite: false,
    });
    this.quad = new FullScreenQuad(this.lens);
    this.composer = new EffectComposer(r, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }));
    this.composer.setPixelRatio(1);
    this.composer.addPass(new TexturePass(this.rt2.texture));
    this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.3, 0.6, 2.4));
    this.composer.addPass(new OutputPass());
  }

  private studio() {
    const env = new THREE.Scene();
    const box = (color: string, power: number, w: number, h: number, pos: V3) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(...pos);
      m.lookAt(0, 0, 0);
      env.add(m);
    };
    env.background = new THREE.Color("#1A2742");
    box("#FFF0DC", 16, 4.6, 5.4, [-7, 8, 8]);
    box("#8FB4FF", 5, 1.6, 10, [11, 3, 1]);
    box("#6E8FD0", 1.4, 10, 5, [0, 2, -12]);
    box("#FFC98C", 1.6, 9, 1.6, [2, -7, 9]);
    box("#33405C", 1, 30, 30, [0, -14, 0]);
    const gen = new THREE.PMREMGenerator(this.renderer);
    const t = gen.fromScene(env, 0.012).texture;
    gen.dispose();
    return t;
  }

  private mesh(geo: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[], pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], parent: THREE.Object3D = this.home) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  private screw(x: number, y: number, z: number, parent: THREE.Object3D, r = 0.06) {
    this.mesh(new THREE.CylinderGeometry(r, r * 1.08, 0.05, 20), this.steel, [x, y, z], [Math.PI / 2, 0, 0], parent);
    this.mesh(new THREE.BoxGeometry(r * 1.5, r * 0.26, 0.02), this.dark, [x, y, z + 0.022], [0, 0, lattice(Math.round(x * 90), Math.round(y * 90), 3) * 3], parent);
  }

  private buildDeck() {
    const c = canvasOf(1024, 1024);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = ctx.createPattern(grime(33, 0.1, 0.2, [0.82, 0.95, 1.22]), "repeat")!;
    ctx.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(0, i * 128, 1024, 9);
      ctx.fillStyle = "rgba(190,205,230,0.13)";
      ctx.fillRect(0, i * 128 + 9, 1024, 7);
    }
    const belt = texture(c, true, [1, 1]);
    const beltMat = new THREE.MeshStandardMaterial({ map: belt, roughness: 0.62, metalness: 0.05 });
    const strip = (len: number) => {
      const g = new THREE.PlaneGeometry(3.5, len);
      const uv = g.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setY(i, (uv.getY(i) * len) / 3.6);
      return g;
    };
    this.deck.add(this.chutes, this.runway);
    this.mesh(strip(18), beltMat, [0, 9.0, 0]);
    this.mesh(strip(14.4), beltMat, [0, -7.2, 0], [0, 0, 0], this.runway);
    for (const s of [-1, 1]) {
      this.mesh(new RoundedBoxGeometry(0.3, 16.4, 0.42, 4, 0.08), this.enamel, [s * 1.93, -7.0, 0.0], [0, 0, 0], this.runway);
      this.mesh(new THREE.BoxGeometry(0.06, 16.4, 0.1), this.steel, [s * 1.75, -7.0, 0.06], [0, 0, 0], this.runway);
      for (let i = 0; i < 10; i++) this.screw(s * 1.93, 0.6 - i * 1.5, 0.22, this.runway, 0.055);
    }
    this.home = this.chutes;
    this.mesh(new THREE.CylinderGeometry(0.2, 0.2, 3.5, 40), new THREE.MeshStandardMaterial({ color: "#22252C", roughness: 0.6 }), [0, 0, -0.2], [0, 0, Math.PI / 2]);
    for (const s of [-1, 1]) {
      this.mesh(new RoundedBoxGeometry(0.3, 18, 0.42, 4, 0.08), this.enamel, [s * 1.93, 10.1, 0.0], [0, 0, 0], this.deck);
      this.mesh(new THREE.BoxGeometry(0.06, 18, 0.1), this.steel, [s * 1.75, 10.1, 0.06], [0, 0, 0], this.deck);
      for (let i = 0; i < 12; i++) this.screw(s * 1.93, 2.1 + i * 1.5, 0.22, this.deck, 0.055);
    }

    const plate = new THREE.Shape();
    plate.moveTo(-9, -12);
    plate.lineTo(9, -12);
    plate.lineTo(9, -0.02);
    plate.lineTo(-9, -0.02);
    plate.closePath();
    for (const s of [-1, 1]) {
      const hole = new THREE.Path();
      const x0 = s * HOLE.x - HOLE.w / 2;
      const y0 = HOLE.y - HOLE.h / 2;
      const rr = 0.16;
      hole.moveTo(x0 + rr, y0);
      hole.lineTo(x0 + HOLE.w - rr, y0);
      hole.quadraticCurveTo(x0 + HOLE.w, y0, x0 + HOLE.w, y0 + rr);
      hole.lineTo(x0 + HOLE.w, y0 + HOLE.h - rr);
      hole.quadraticCurveTo(x0 + HOLE.w, y0 + HOLE.h, x0 + HOLE.w - rr, y0 + HOLE.h);
      hole.lineTo(x0 + rr, y0 + HOLE.h);
      hole.quadraticCurveTo(x0, y0 + HOLE.h, x0, y0 + HOLE.h - rr);
      hole.lineTo(x0, y0 + rr);
      hole.quadraticCurveTo(x0, y0, x0 + rr, y0);
      plate.holes.push(hole);
    }
    const plateMap = texture(grime(52, 0.5, 1, [0.62, 0.72, 0.92]), true, [0.14, 0.14]);
    const plateRough = texture(grime(53, 0.4, 0.9), false, [0.2, 0.2]);
    const plateMat = new THREE.MeshStandardMaterial({ color: "#56627A", map: plateMap, roughness: 0.75, roughnessMap: plateRough, metalness: 0.75 });
    this.mesh(new THREE.ExtrudeGeometry(plate, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }), plateMat, [0, -0.05, -0.17]);
    this.mesh(new THREE.PlaneGeometry(30, 14), new THREE.MeshStandardMaterial({ color: "#222836", roughness: 0.8, metalness: 0.4, map: plateMap }), [0, -7.4, -1.4], [0, 0, 0], this.deck);

    const frame = (s: number, color: string) => {
      const o = new THREE.Shape();
      const bw = HOLE.w / 2 + 0.15;
      const bh = HOLE.h / 2 + 0.15;
      const rounded = (sh: THREE.Path, w: number, h: number, q: number) => {
        sh.moveTo(-w + q, -h);
        sh.lineTo(w - q, -h);
        sh.quadraticCurveTo(w, -h, w, -h + q);
        sh.lineTo(w, h - q);
        sh.quadraticCurveTo(w, h, w - q, h);
        sh.lineTo(-w + q, h);
        sh.quadraticCurveTo(-w, h, -w, h - q);
        sh.lineTo(-w, -h + q);
        sh.quadraticCurveTo(-w, -h, -w + q, -h);
      };
      rounded(o, bw, bh, 0.28);
      const i = new THREE.Path();
      rounded(i, HOLE.w / 2, HOLE.h / 2, 0.16);
      o.holes.push(i);
      const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.2, normalMap: this.bump, normalScale: new THREE.Vector2(0.2, 0.2) });
      this.mesh(new THREE.ExtrudeGeometry(o, { depth: 0.05, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4 }), m, [s * HOLE.x, HOLE.y, -0.04]);
      const well = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.5, roughness: 0.7, side: THREE.BackSide });
      this.wells.push(well);
      const box = this.mesh(new THREE.BoxGeometry(HOLE.w, HOLE.h, 5), well, [s * HOLE.x, HOLE.y, -2.66]);
      box.castShadow = false;
    };
    frame(-1, "#D0121D");
    frame(1, "#0A8F4D");

    const sign = (s: number, word: string, bg: string, edge: string) => {
      const g = new THREE.Group();
      g.position.set(s * HOLE.x, HOLE.y - HOLE.h / 2 - 0.92, 0.22);
      g.rotation.x = 0.2;
      this.home.add(g);
      this.mesh(new RoundedBoxGeometry(3.4, 1.38, 0.4, 6, 0.12), this.dark, [0, 0, 0], [0, 0, 0], g);
      const face = signFace(word, bg, edge);
      const m = new THREE.MeshStandardMaterial({ color: "#000000", emissiveMap: face, emissive: "#ffffff", emissiveIntensity: 0.6, roughness: 0.35 });
      this.signs.push(m);
      this.mesh(new THREE.PlaneGeometry(3.18, 1.18), m, [0, 0, 0.205], [0, 0, 0], g);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) this.screw(a * 1.645, b * 0.635, 0.19, g, 0.03);
    };
    sign(-1, "SPAM", "#EE1D2A", "#B50C17");
    sign(1, "INBOX", "#0FA85C", "#077A41");

    const stripe = canvasOf(512, 256);
    const sx = stripe.getContext("2d")!;
    sx.fillStyle = "#E9E1CF";
    sx.fillRect(0, 0, 512, 256);
    sx.fillStyle = "#22252C";
    for (let i = -2; i < 6; i++) {
      sx.beginPath();
      sx.moveTo(i * 128, 256);
      sx.lineTo(i * 128 + 64, 256);
      sx.lineTo(i * 128 + 192, 0);
      sx.lineTo(i * 128 + 128, 0);
      sx.fill();
    }
    const gateMat = new THREE.MeshPhysicalMaterial({ map: texture(stripe), roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.25 });
    for (const s of [-1, 1]) this.gates.push(this.mesh(new THREE.BoxGeometry(HOLE.w / 2, HOLE.h + 0.1, 0.07), gateMat, [HOLE.x + (s * HOLE.w) / 4, HOLE.y, -0.24]));

    this.paddle.position.set(0, -0.35, 0.02);
    this.home.add(this.paddle);
    this.mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.3, 32), this.dark, [0, 0, 0.1], [Math.PI / 2, 0, 0], this.paddle);
    this.mesh(new RoundedBoxGeometry(0.1, 1.5, 0.22, 4, 0.04), this.enamel, [0, -0.72, 0.1], [0, 0, 0], this.paddle);

    for (let i = 0; i < 7; i++) for (const y of [-0.28, -8.4]) if (Math.abs(-6 + i * 2) > 0.5 || y < -1) this.screw(-6 + i * 2, y, 0.0, this.home, 0.075);
    for (const y of [-5.05, -8.1]) this.mesh(new THREE.BoxGeometry(18, 0.025, 0.02), this.dark, [0, y, -0.012]);
    for (let i = 0; i < 9; i++) this.mesh(new RoundedBoxGeometry(2.4, 0.09, 0.05, 3, 0.02), this.dark, [-1.9, -5.7 - i * 0.24, 0.0]);
    for (const [x, r] of [[1.1, 0.13], [1.55, 0.13], [2.05, 0.18]] as const) this.mesh(new THREE.CylinderGeometry(r, r, 7, 28), this.steel, [x, -9.1, 0.14]);
    this.home = this.deck;
    return belt;
  }

  private buildHead() {
    const h = this.head;
    const shell: [number, number][] = [
      [0.0, -1.75],
      [0.52, -1.74],
      [0.98, -1.55],
      [1.34, -1.1],
      [1.54, -0.45],
      [1.6, 0.1],
      [1.6, 0.42],
      [1.55, 0.5],
      [1.44, 0.5],
    ];
    const curve = new THREE.SplineCurve(shell.map(([x, y]) => new THREE.Vector2(x, y)));
    this.mesh(new THREE.LatheGeometry(curve.getPoints(80), 128), this.enamel, [0, 0, 0], [Math.PI / 2, 0, 0], h).castShadow = false;
    this.mesh(new THREE.SphereGeometry(1.5, 48, 32), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), [0, 0, -1.35], [0, 0, 0], h);
    const bezel = [
      [1.3, 0.2],
      [1.3, 0.6],
      [1.315, 0.71],
      [1.34, 0.74],
      [1.53, 0.74],
      [1.565, 0.71],
      [1.57, 0.5],
      [1.57, 0.36],
      [1.62, 0.34],
      [1.63, 0.26],
      [1.6, 0.22],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const rim = this.mesh(new THREE.LatheGeometry(bezel, 160), this.chrome, [0, 0, 0], [Math.PI / 2, 0, 0], h);
    rim.castShadow = false;
    this.mesh(new THREE.SphereGeometry(1.31, 64, 32), new THREE.MeshStandardMaterial({ color: "#07070A", roughness: 0.9, side: THREE.BackSide }), [0, 0, 0], [0, 0, 0], h).castShadow = false;
    this.mesh(new THREE.TorusGeometry(1.3, 0.05, 16, 128), new THREE.MeshStandardMaterial({ color: "#0C0C0F", roughness: 0.75 }), [0, 0, 0.42], [0, 0, 0], h).castShadow = false;

    this.mesh(new THREE.RingGeometry(0.9, 1.52, 96), new THREE.MeshStandardMaterial({ color: "#050507", roughness: 0.95 }), [0, 0, 0.3], [0, 0, 0], h).castShadow = false;

    const ballMat = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.02 });
    ballMat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.eyeUniforms);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vBall;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvBall = position;");
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", `#include <common>\n${EYE_GLSL}`)
        .replace("#include <color_fragment>", "#include <color_fragment>\nvec4 eyeC = eyeColor(vBall);\ndiffuseColor.rgb = eyeC.rgb;")
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += eyeC.rgb*eyeC.a;");
    };
    const ball = this.mesh(new THREE.SphereGeometry(EYE_R - 0.06, 128, 96), ballMat, [0, 0, 0], [0, 0, 0], h);

    const lidMat = this.enamel.clone();
    lidMat.color.set("#F3E8D0");
    lidMat.side = THREE.DoubleSide;
    const lipMat = new THREE.MeshPhysicalMaterial({ color: "#C8B891", roughness: 0.35, clearcoat: 1 });
    for (const [g, s] of [[this.upper, 1], [this.lower, -1]] as const) {
      h.add(g);
      const tilt = new THREE.Group();
      g.add(tilt);
      const geo = new THREE.SphereGeometry(EYE_R, 96, 48, 0, Math.PI * 2, 0, Math.PI / 2);
      this.mesh(geo, lidMat, [0, 0, 0], [s > 0 ? 0 : Math.PI, 0, 0], tilt);
      this.mesh(new THREE.TorusGeometry(EYE_R - 0.012, 0.034, 16, 160), lipMat, [0, 0, 0], [Math.PI / 2, 0, 0], tilt);
      for (let i = -2; i <= 2; i++) {
        const a = i * 0.36;
        const el = s * 0.12;
        this.mesh(new THREE.SphereGeometry(0.03, 16, 12), this.steel, [Math.sin(a) * Math.cos(el) * (EYE_R + 0.005), Math.sin(el) * EYE_R, Math.cos(a) * Math.cos(el) * (EYE_R + 0.005)], [0, 0, 0], tilt);
      }
    }

    const ring = canvasOf(2048, 2048);
    const px = ring.getContext("2d")!;
    px.translate(1024, 1024);
    px.font = `720 88px "${FONT.display}"`;
    px.fillStyle = "#14161B";
    px.textAlign = "center";
    px.textBaseline = "middle";
    const engrave = (text: string, mid: number) => {
      const step = 0.083;
      [...text].forEach((ch, i) => {
        const a = mid + (i - (text.length - 1) / 2) * step;
        px.save();
        px.rotate(a);
        px.translate(0, -948);
        px.fillText(ch, 0, 0);
        px.restore();
      });
    };
    engrave("SPAM FILTER", 0);
    px.save();
    px.rotate(Math.PI);
    [...("SPAM FILTER")].forEach((ch, i) => {
      const a = -(i - 5) * 0.083;
      px.save();
      px.rotate(a);
      px.translate(0, -948);
      px.rotate(Math.PI);
      px.fillText(ch, 0, 0);
      px.restore();
    });
    px.restore();
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const near = Math.min(Math.abs(Math.atan2(Math.sin(a), Math.cos(a))), Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))));
      if (near < 0.58) continue;
      px.save();
      px.rotate(a);
      px.fillRect(-3, i % 5 ? -962 : -982, 6, i % 5 ? 30 : 66);
      px.restore();
    }
    const ringMesh = this.mesh(new THREE.PlaneGeometry(3.12, 3.12), new THREE.MeshStandardMaterial({ map: texture(ring), transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }), [0, 0, 0.744], [0, 0, 0], h);
    ringMesh.castShadow = false;

    this.mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.34, 48), this.steel, [0, 1.62, -0.5], [0, 0, 0], h);
    this.scene.add(this.arm);
    this.mesh(new THREE.SphereGeometry(0.4, 48, 32), this.dark, [0, 0, 0], [0, 0, 0], this.arm);
    this.mesh(new THREE.CylinderGeometry(0.2, 0.2, 12, 40), this.steel, [0, 6.2, 0], [0, 0, 0], this.arm);
    this.mesh(new THREE.CylinderGeometry(0.34, 0.34, 9, 40), this.enamel, [0, 6.6, 0], [0, 0, 0], this.arm);
    const cable = new THREE.CatmullRomCurve3([new THREE.Vector3(0.3, -0.2, -0.3), new THREE.Vector3(1.15, 0.9, -0.5), new THREE.Vector3(0.95, 2.6, -0.3), new THREE.Vector3(0.45, 5, 0), new THREE.Vector3(0.5, 9, 0)]);
    this.mesh(new THREE.TubeGeometry(cable, 60, 0.075, 14), this.dark, [0, 0, 0], [0, 0, 0], this.arm);
    return ball;
  }

  private buildStamp() {
    const g = this.stampGroup;
    this.deck.add(g);
    const c = canvasOf(1400, 600);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#D9141F";
    ctx.fillRect(0, 0, 1400, 600);
    type(ctx, "SPAM", 700, 480, 520, { weight: 860, align: "center", color: "#fff", track: -0.02, fit: 1240 });
    const red = new THREE.MeshPhysicalMaterial({ color: "#D9141F", roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.12, normalMap: this.bump, normalScale: new THREE.Vector2(0.2, 0.2) });
    this.mesh(new RoundedBoxGeometry(2.62, 1.16, 0.62, 8, 0.12), red, [0, 0, 0.42], [0, 0, 0], g);
    this.mesh(new THREE.PlaneGeometry(2.36, 1.01), new THREE.MeshPhysicalMaterial({ map: texture(c), roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.12 }), [0, 0, 0.732], [0, 0, 0], g);
    this.mesh(new RoundedBoxGeometry(2.5, 1.06, 0.12, 4, 0.04), new THREE.MeshStandardMaterial({ color: "#3A0A0D", roughness: 0.9 }), [0, 0, 0.06], [0, 0, 0], g);
    this.mesh(new RoundedBoxGeometry(6, 0.3, 0.26, 4, 0.08), this.steel, [4.1, 0, 0.44], [0, 0, 0], g);
  }

  private buildRoom() {
    const wood = new THREE.MeshStandardMaterial({ color: "#3C4A5E", roughness: 0.7, metalness: 0.1 });
    const cols = 13;
    const rows = 18;
    const cw = 1.75;
    const ch = 1.3;
    const z = -11;
    const x0 = (-cols * cw) / 2;
    const y0 = -8;
    const room = new THREE.Group();
    this.scene.add(room);
    this.mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshStandardMaterial({ color: "#161C28", roughness: 0.9 }), [0, 9, z - 1.4], [0, 0, 0], room);
    for (let i = 0; i <= cols; i++) this.mesh(new THREE.BoxGeometry(0.09, rows * ch, 1.3), wood, [x0 + i * cw, y0 + (rows * ch) / 2, z - 0.7], [0, 0, 0], room);
    for (let i = 0; i <= rows; i++) this.mesh(new THREE.BoxGeometry(cols * cw, 0.09, 1.3), wood, [0, y0 + i * ch, z - 0.7], [0, 0, 0], room);
    const letters = new THREE.InstancedMesh(new THREE.BoxGeometry(1.3, 0.05, 1), new THREE.MeshStandardMaterial({ color: "#8A8478", roughness: 0.8, envMapIntensity: 0.35 }), cols * rows * 9);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    let n = 0;
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const count = Math.floor(random(`c${i}-${j}`) ** 1.6 * 12);
        for (let k = 0; k < count; k++) {
          q.setFromEuler(new THREE.Euler(0, (random(`r${i}${j}${k}`) - 0.5) * 0.24, 0));
          m.compose(new THREE.Vector3(x0 + (i + 0.5) * cw + (random(`x${i}${j}${k}`) - 0.5) * 0.2, y0 + j * ch + 0.09 + k * 0.066, z - 0.5 + random(`z${i}${j}${k}`) * 0.2), q, new THREE.Vector3(1, 1, 1));
          letters.setMatrixAt(n, m);
          letters.setColorAt(n, new THREE.Color(["#F1E8D6", "#E2D3B4", "#FFFDF6", "#C9A878", "#D8E0EA"][Math.floor(random(`k${i}${j}${k}`) * 5)]!));
          n++;
        }
      }
    letters.count = n;
    room.add(letters);
    for (const [x, y, zz] of [[-3.7, 5.2, -6.5], [4.3, 6.3, -8], [-6.4, 1.2, -8.5], [6.2, 0.2, -8]] as const) {
      const bulb = this.mesh(new THREE.SphereGeometry(0.26, 32, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFC47A").multiplyScalar(5) }), [x, y, zz], [0, 0, 0], room);
      bulb.castShadow = false;
      const cone = [
        [0.1, 0.75],
        [0.2, 0.6],
        [0.35, 0.35],
        [0.95, -0.02],
      ].map(([a, b]) => new THREE.Vector2(a, b));
      this.mesh(new THREE.LatheGeometry(cone, 48), new THREE.MeshStandardMaterial({ color: "#20463C", roughness: 0.4, metalness: 0.3, side: THREE.DoubleSide }), [x, y, zz], [0, 0, 0], room);
      this.mesh(new THREE.CylinderGeometry(0.025, 0.025, 10, 8), this.dark, [x, y + 5.7, zz], [0, 0, 0], room);
      const p = new THREE.PointLight("#FFB968", 16, 16, 1.5);
      p.position.set(x, y - 0.3, zz + 0.2);
      room.add(p);
    }
  }

  private buildLights() {
    const add = <T extends THREE.Light>(l: T, pos: V3, to?: V3) => {
      l.position.set(...pos);
      this.scene.add(l);
      if (to && l instanceof THREE.SpotLight) {
        l.target.position.set(...to);
        this.scene.add(l.target);
      }
      return l;
    };
    const key = add(new THREE.SpotLight("#FFE0B2", 3, 0, 0.34, 0.75, 0), [-9.5, 15, 15], [0, 1, -0.5]);
    key.castShadow = true;
    key.shadow.mapSize.set(4096, 4096);
    key.shadow.camera.near = 8;
    key.shadow.camera.far = 45;
    key.shadow.radius = 5;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
    const [rx, ry, rz] = deckPoint(-HOLE.x, HOLE.y, 0.6);
    const [gx, gy, gz] = deckPoint(HOLE.x, HOLE.y, 0.6);
    return {
      key,
      rim: add(new THREE.SpotLight("#7FA6FF", 2.4, 0, 0.5, 1, 0), [11, 9, -5], [0, 3, 0]),
      top: add(new THREE.SpotLight("#FFD9A0", 0, 0, 0.3, 1, 0), [0, 14, 9], deckPoint(0, 1.6, 0)),
      wall: add(new THREE.SpotLight("#6C8FD6", 1.1, 0, 0.6, 1, 0), [6, 14, 3], [0, 8, -11]),
      red: add(new THREE.PointLight("#FF1E22", 0, 0, 1.1), [rx - 0.4, ry - 0.6, rz + 3.4]),
      green: add(new THREE.PointLight("#1CFF8A", 0, 0, 1.1), [gx + 0.4, gy - 0.6, gz + 3.4]),
      redIn: add(new THREE.PointLight("#FF2A20", 0, 6, 1.2), deckPoint(-HOLE.x, HOLE.y, -1.4)),
      greenIn: add(new THREE.PointLight("#35FF9A", 0, 6, 1.2), deckPoint(HOLE.x, HOLE.y, -1.4)),
    };
  }

  private canvasMap(key: string, w: number, h: number, sig: string, draw: (ctx: CanvasRenderingContext2D) => void) {
    let e = this.maps.get(key);
    if (!e) {
      const c = canvasOf(w, h);
      e = { ctx: c.getContext("2d")!, tex: texture(c), sig: "" };
      this.maps.set(key, e);
    }
    if (e.sig !== sig) {
      e.sig = sig;
      e.ctx.setTransform(1, 0, 0, 1, 0, 0);
      draw(e.ctx);
      e.tex.needsUpdate = true;
    }
    return e.tex;
  }

  private face(kind: Kind, s: SceneState) {
    const q = (v: number) => v.toFixed(3);
    switch (kind) {
      case "cold":
        return this.canvasMap(kind, EW, EH, "1", (c) => plainFront(c, "Cold email", "willowrig.co"));
      case "invoice":
        return this.canvasMap(kind, EW, EH, "1", (c) => plainFront(c, "Invoice", "willowrig.co", { invoice: true }));
      case "fresh":
        return this.canvasMap(kind, EW, EH, "1", (c) => plainFront(c, "", "willowrighq.co", { fresh: true }));
      case "try":
        return this.canvasMap(kind, EW, EH, q(s.warm), (c) => senderFront(c, "trywillowrig.com", s.warm));
      case "get":
        return this.canvasMap(kind, EW, EH, q(s.warm), (c) => senderFront(c, "getwillowrig.io", s.warm));
      case "mail":
        return this.canvasMap(kind, EW, EH, q(s.warm), (c) => senderFront(c, "willowrig.email", s.warm));
      case "daniel":
        return this.canvasMap(kind, EW, EH, "1", (c) => replyFront(c, "Daniel Okafor", "Sure, Thursday?"));
      case "priya":
        return this.canvasMap(kind, EW, EH, "1", (c) => replyFront(c, "Priya Nair", "Interested!"));
      case "maya":
        return this.canvasMap(kind, EW, EH, "1", (c) => replyFront(c, "Maya Chen", "Can we talk?"));
      case "letter":
        return this.canvasMap(kind, LW, LH, q(s.mark ?? 0), (c) => letterFront(c, s.mark ?? 0));
      case "spf":
        return this.canvasMap(kind, PW, PH, q(s.papers[0]), (c) => paperFront(c, "SPF", s.papers[0]));
      case "dkim":
        return this.canvasMap(kind, PW, PH, q(s.papers[1]), (c) => paperFront(c, "DKIM", s.papers[1]));
      case "dmarc":
        return this.canvasMap(kind, PW, PH, q(s.papers[2]), (c) => paperFront(c, "DMARC", s.papers[2]));
      case "tablet":
        return this.canvasMap(kind, SW, SH, [...s.panel.rows, s.panel.toggle].map(q).join(), (c) => drawPanel(c, this.assets, s.panel));
      case "parcel":
        return this.canvasMap(kind, TW, TH, Object.values(s.label).map(q).join(), (c) => drawLabel(c, this.assets, s.label));
    }
  }

  private material(key: string, make: () => THREE.Material) {
    let m = this.mats.get(key);
    if (!m) {
      m = make();
      this.mats.set(key, m);
    }
    return m;
  }

  private sheet(w: number, h: number, d: number, bulge: number, curl: number) {
    const g = new THREE.BoxGeometry(w, h, d, 32, 20, 1);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) / (w / 2);
      const y = p.getY(i) / (h / 2);
      const top = p.getZ(i) > 0;
      const c = curl * (x * x * 0.6 + y * y * 0.4);
      p.setZ(i, d / 2 + (top ? d / 2 + bulge * (1 - x * x) * (1 - y * y * y * y) : -d / 2) + c);
    }
    g.computeVertexNormals();
    return g;
  }

  private build(kind: Kind, tex: THREE.Texture) {
    const g = new THREE.Group();
    this.deck.add(g);
    const card = (w: number, h: number, d: number, bulge: number, curl: number, edge: string) => {
      const front = this.material(`front-${kind}`, () => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78, metalness: 0 }));
      const side = this.material(`edge-${edge}`, () => new THREE.MeshStandardMaterial({ color: edge, roughness: 0.85 }));
      return this.mesh(this.sheet(w, h, d, bulge, curl), [side, side, side, side, front, side], [0, 0, 0], [0, 0, 0], g);
    };
    if (kind === "letter") card(LETTER.w, LETTER.h, 0.02, 0, 0.05, "#DDD8CB");
    else if (kind === "spf" || kind === "dkim" || kind === "dmarc") card(PAPER.w, PAPER.h, 0.03, 0, 0.03, "#D8D2C2");
    else if (kind === "tablet") {
      this.mesh(new RoundedBoxGeometry(3.62, 3.45, 0.2, 8, 0.1), this.dark, [0, 0, 0.1], [0, 0, 0], g);
      const m = new THREE.MeshPhysicalMaterial({ color: "#000", emissiveMap: tex, emissive: "#ffffff", emissiveIntensity: 0.96, roughness: 0.3, clearcoat: 0.25, clearcoatRoughness: 0.05 });
      this.mesh(new THREE.PlaneGeometry(3.38, 3.2), m, [0, 0.04, 0.203], [0, 0, 0], g);
    } else if (kind === "parcel") {
      const kraft = field(512, (x, y) => {
        const n = fbm((x / 512) * 90, (y / 512) * 90, 90, 61, 2);
        const long = noise((x / 512) * 60, (y / 512) * 150, 60, 150, 19);
        const flute = Math.sin((y / 512) * Math.PI * 2 * 22) * 0.025;
        const v = 0.9 + (n - 0.4) * 0.12 + (long - 0.5) * 0.09 + flute;
        return [186 * v, 131 * v, 78 * v];
      });
      const mat = new THREE.MeshStandardMaterial({ map: texture(kraft, true, [2, 2]), roughness: 0.88 });
      this.mesh(new RoundedBoxGeometry(4.3, 5.6, 1.5, 4, 0.05), mat, [0, -0.25, 0.75], [0, 0, 0], g);
      const tape = new THREE.MeshPhysicalMaterial({ color: "#D9B178", transparent: true, opacity: 0.72, roughness: 0.25, clearcoat: 1 });
      this.mesh(new THREE.PlaneGeometry(0.85, 5.6), tape, [0, -0.25, 1.504], [0, 0, 0], g);
      const label = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 });
      const geo = this.sheet(LABEL.w, LABEL.h, 0.012, 0, 0.012);
      this.mesh(geo, label, [0, 0.2, 1.505], [0, 0, 0.006], g);
    } else {
      card(ENV.w, ENV.h, ENV.d, 0.05, 0.02, "#D9D3C4");
      const ink = this.mesh(new THREE.PlaneGeometry(2.36, 1.07, 16, 8), this.material("ink", () => new THREE.MeshStandardMaterial({ map: this.inkTex, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })), [0, 0, 0.112], [0, 0, 0.1], g);
      ink.name = "ink";
      ink.castShadow = false;
      const seal = new THREE.Group();
      seal.name = "seal";
      seal.position.set(1.08, 0.28, 0.1);
      seal.rotation.z = -0.12;
      g.add(seal);
      const blue = this.material("seal", () => new THREE.MeshPhysicalMaterial({ color: "#1550C8", roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 }));
      this.mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.05, 64), blue, [0, 0, 0], [Math.PI / 2, 0, 0], seal);
      this.mesh(new THREE.TorusGeometry(0.31, 0.022, 12, 64), blue, [0, 0, 0.028], [0, 0, 0], seal);
      const icon = this.canvasMap("icon", 256, 256, "1", (c) => c.drawImage(this.assets.icon, 28, 28, 200, 200));
      const im = this.mesh(new THREE.PlaneGeometry(0.44, 0.44), this.material("icon", () => new THREE.MeshStandardMaterial({ map: icon, transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -4 })), [0, 0, 0.034], [0, 0, 0], seal);
      im.castShadow = false;
    }
    return g;
  }

  draw(s: SceneState) {
    const { cam, head, eye, light } = s;
    const fov = 24 * RAD;
    const dist = (cam.w * (H / W)) / (2 * Math.tan(fov / 2));
    const [tx, ty, tz] = cam.at;
    const p = cam.pitch * RAD;
    const y = cam.yaw * RAD;
    const c = this.camera;
    c.position.set(tx + Math.sin(y) * Math.cos(p) * dist, ty + Math.sin(p) * dist, tz + Math.cos(y) * Math.cos(p) * dist);
    c.up.set(Math.sin(cam.roll * RAD), Math.cos(cam.roll * RAD), 0);
    c.near = Math.max(0.5, dist - 14);
    c.far = dist + 34;
    c.lookAt(tx, ty, tz);
    c.updateProjectionMatrix();
    c.projectionMatrix.elements[9] = -(1 - (2 * cam.cy) / H);
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();

    this.head.position.set(head.x, head.y, head.z);
    this.head.rotation.set(head.pitch * RAD, head.yaw * RAD, head.roll * RAD, "YXZ");
    this.arm.position.set(head.x - Math.sin(head.roll * RAD) * 1.85, head.y + 1.86, head.z - 0.5);
    this.arm.rotation.z = -head.x * 0.02;
    this.ball.rotation.set(-eye.pitch * RAD, eye.yaw * RAD, 0, "YXZ");
    this.eyeUniforms.uPupil.value = eye.pupil;
    this.eyeUniforms.uGlow.value = eye.glow;
    this.upper.rotation.set(0, 0, eye.tilt * RAD);
    this.upper.children[0]!.rotation.x = -eye.up * RAD;
    this.lower.rotation.set(0, 0, eye.lowTilt * RAD);
    this.lower.children[0]!.rotation.x = -eye.low * RAD;

    const seen = new Set<string>();
    for (const it of s.items) {
      const id = `${it.kind}:${it.id}`;
      seen.add(id);
      const tex = this.face(it.kind, s);
      let g = this.items.get(id);
      if (!g) {
        g = this.build(it.kind, tex);
        this.items.set(id, g);
      }
      g.visible = true;
      g.position.set(it.x, it.y, it.z ?? 0);
      g.rotation.set(it.rx ?? 0, it.ry ?? 0, it.rz ?? 0);
      g.scale.setScalar(it.s ?? 1);
      const ink = g.getObjectByName("ink");
      if (ink) ink.visible = (it.ink ?? 0) > 0;
      const seal = g.getObjectByName("seal");
      if (seal) {
        seal.visible = (it.seal ?? 0) > 0;
        seal.scale.setScalar(Math.max(0.01, it.seal ?? 1));
      }
    }
    for (const [id, g] of this.items) if (!seen.has(id)) g.visible = false;

    this.stampGroup.visible = !!s.stamp;
    if (s.stamp) {
      this.stampGroup.position.set(s.stamp.x, s.stamp.y, s.stamp.z);
      this.stampGroup.rotation.x = s.stamp.rx;
    }
    this.gates.forEach((g, i) => g.position.setX(HOLE.x + (i ? 1 : -1) * (HOLE.w / 4 + s.gate * (HOLE.w / 2 + 0.1))));
    this.chutes.visible = !s.runway;
    this.runway.visible = !!s.runway;
    this.paddle.visible = s.paddle !== undefined;
    this.paddle.rotation.z = s.paddle ?? 0;
    this.beltTex.offset.y = s.belt / 3.6;

    const L = this.lights;
    L.key.intensity = light.key * 0.8;
    L.key.color.set("#FFFAF2").lerp(new THREE.Color("#FFD59A"), light.warm);
    L.top.intensity = light.warm * 0.7;
    L.red.intensity = light.red * 16;
    L.green.intensity = light.green * 13;
    L.redIn.intensity = 3 + light.red * 14;
    L.greenIn.intensity = 1.5 + light.green * 14;
    this.scene.environmentIntensity = light.fill;
    this.signs[0]!.emissiveIntensity = 0.12 + light.spamSign * 0.85;
    this.signs[1]!.emissiveIntensity = 0.12 + light.inboxSign * 0.85;
    this.wells[0]!.emissiveIntensity = 0.25 + light.red * 1.1;
    this.wells[1]!.emissiveIntensity = 0.15 + light.green * 1.1;
    this.renderer.setRenderTarget(this.rt);
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.render(this.scene, c);
    const u = this.lens.uniforms;
    u.uNear!.value = c.near;
    u.uFar!.value = c.far;
    u.uFocus!.value = dist + cam.focus;
    u.uBlur!.value = cam.blur;
    u.uSharp!.value = cam.sharp ?? 1.2;
    this.renderer.setRenderTarget(this.rt2);
    this.quad.render(this.renderer);
    this.renderer.setRenderTarget(null);
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.composer.render();
  }
}

export const SortingOffice: React.FC<{ state: SceneState }> = ({ state }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const [assets, setAssets] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender("sorting office"));
  const released = useRef(false);
  useLayoutEffect(() => {
    void loadAssets().then(setAssets);
  }, []);
  useLayoutEffect(() => {
    if (!assets || !ref.current) return;
    stage.current ??= new Stage(ref.current, assets);
    stage.current.draw(state);
    if (!released.current) {
      released.current = true;
      continueRender(handle);
    }
  });
  return <canvas ref={ref} width={W} height={H} style={{ position: "absolute", left: 0, top: 0, width: W, height: H }} />;
};

export const Subtitle: React.FC<{ f: number; words: Word[]; voAt: number; y?: number; size?: number }> = ({ f, words, voAt, y = 1206, size = 62 }) => {
  const at = Math.round((words[0]!.start + voAt) * 30) - 2;
  const p = tween(f, at, at + 5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: size, letterSpacing: "-0.02em", lineHeight: 1.2, padding: "12px 28px 14px", borderRadius: 16, background: "#0C0E13", boxShadow: "6px 12px 26px rgba(0,0,0,0.4)", whiteSpace: "nowrap" }}>
        {words.map((w, i) => (
          <span key={i} style={{ color: f / 30 - voAt >= w.start - 0.03 ? "#FFFFFF" : "rgba(255,255,255,0.42)" }}>
            {w.text}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};
