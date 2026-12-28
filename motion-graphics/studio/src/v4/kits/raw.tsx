import { useLayoutEffect, useRef, useState } from "react";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, cancelRender, continueRender, delayRender, random, staticFile } from "remotion";
import { fontsReady } from "../../lib/fonts";

// Draw clean artwork on one plate per ink, then print it badly. Every flaw comes from the
// press (screen, registration, dry ink, edge gain), never from decoration drawn on top.

const pressFonts = Promise.all([fontsReady, loadFont({ family: "JetBrains Mono Raw", url: staticFile("fonts/10-JetBrainsMono-ExtraBold.ttf"), weight: "800" })]);

export type Ctx = CanvasRenderingContext2D;
export const RW = 1080;
export const RH = 1920;

export const INK = { black: "#1B1918", red: "#E63B22", blue: "#23479E", paper: "#E9E3D3" };

// 10 drawings a second. Holds are counted from the scene start, so cuts stay on the word.
export const HOLD = 3;
export const pose = (f: number, start = 0, hold = HOLD) => Math.floor((f - start) / hold);

export const rnd = (seed: string | number) => random(`raw-${seed}`);
export const wob = (seed: string | number, amount = 1) => (rnd(seed) - 0.5) * 2 * amount;

const N = 1024;
const makeNoise = (cell: number, seed: number) => {
  const g = Math.round(N / cell);
  let s = seed;
  const grid = Float32Array.from({ length: g * g }, () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  });
  const out = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    const gy = Math.floor(y / cell);
    const ty = y / cell - gy;
    const sy = ty * ty * (3 - 2 * ty);
    for (let x = 0; x < N; x++) {
      const gx = Math.floor(x / cell);
      const tx = x / cell - gx;
      const sx = tx * tx * (3 - 2 * tx);
      const a = grid[(gy % g) * g + (gx % g)]!;
      const b = grid[(gy % g) * g + ((gx + 1) % g)]!;
      const c = grid[((gy + 1) % g) * g + (gx % g)]!;
      const d = grid[((gy + 1) % g) * g + ((gx + 1) % g)]!;
      out[y * N + x] = (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
    }
  }
  return out;
};
const FINE = makeNoise(1, 7);
const GRIT = makeNoise(4, 19);
const BLOT = makeNoise(32, 41);
const CLOUD = makeNoise(128, 97);

const at = (tile: Float32Array, x: number, y: number) => tile[((y | 0) & 1023) * N + ((x | 0) & 1023)]!;

const screens = new Map<string, Float32Array>();
const screen = (cell: number, angle: number) => {
  const key = `${cell}/${angle}`;
  const hit = screens.get(key);
  if (hit) return hit;
  const out = new Float32Array(RW * RH);
  const k = (Math.PI * 2) / cell;
  const ca = Math.cos((angle * Math.PI) / 180) * k;
  const sa = Math.sin((angle * Math.PI) / 180) * k;
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) out[y * RW + x] = 0.06 + 0.88 * (0.5 + (Math.cos(x * ca + y * sa) + Math.cos(y * ca - x * sa)) / 4);
  screens.set(key, out);
  return out;
};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
const surface = () => {
  const c = document.createElement("canvas");
  c.width = RW;
  c.height = RH;
  return c.getContext("2d", { willReadFrequently: true })!;
};

export type Plate = {
  ink: string;
  /** Alpha is ink coverage: solid prints flat, greys become dots. */
  draw: (c: Ctx) => void;
  cell?: number;
  angle?: number;
  dx?: number;
  dy?: number;
  rot?: number;
  /** 1 is a full drum. Lower it and the ink starves in blotches. */
  load?: number;
};

/** Source row and sideways shift for each printed row: a sheet dragged on the scanner glass. */
export type Drag = (y: number) => [row: number, shift: number];

const print = (out: Ctx, work: [Ctx, Ctx], plates: Plate[], sheet: number, paper: string, drag?: Drag) => {
  const img = out.createImageData(RW, RH);
  const px = img.data;
  const acc = new Float32Array(RW * RH * 3);
  const [pr, pg, pb] = rgb(paper);
  for (let y = 0, i = 0; y < RH; y++)
    for (let x = 0; x < RW; x++, i += 3) {
      const m = 1 + (at(CLOUD, x, y) - 0.5) * 0.07 + (at(GRIT, x * 0.35, y) - 0.5) * 0.045 + (at(FINE, x, y) - 0.5) * 0.05;
      acc[i] = pr * m;
      acc[i + 1] = pg * m;
      acc[i + 2] = pb * m;
    }
  const [raw, soft] = work;
  plates.forEach((p, n) => {
    raw.setTransform(1, 0, 0, 1, 0, 0);
    raw.clearRect(0, 0, RW, RH);
    raw.translate(RW / 2 + (p.dx ?? 0), RH / 2 + (p.dy ?? 0));
    raw.rotate(((p.rot ?? 0) * Math.PI) / 180);
    raw.translate(-RW / 2, -RH / 2);
    raw.save();
    p.draw(raw);
    raw.restore();
    soft.clearRect(0, 0, RW, RH);
    soft.filter = "blur(1.3px)";
    soft.drawImage(raw.canvas, 0, 0);
    soft.filter = "none";
    const src = soft.getImageData(0, 0, RW, RH).data;
    const scr = screen(p.cell ?? 11, p.angle ?? 45);
    const [r, g, b] = rgb(p.ink);
    const load = p.load ?? 1;
    const ox = Math.floor(rnd(`ox${sheet}-${n}`) * N);
    const oy = Math.floor(rnd(`oy${sheet}-${n}`) * N);
    for (let y = 0; y < RH; y++) {
      const [row, shift] = drag ? drag(y) : [y, 0];
      const sy = Math.max(0, Math.min(RH - 1, Math.round(row)));
      const sh = Math.round(shift);
      for (let x = 0; x < RW; x++) {
        const sx = x + sh;
        if (sx < 0 || sx >= RW) continue;
        const cov = src[(sy * RW + sx) * 4 + 3]! / 255;
        if (cov < 0.02) continue;
        const grit = at(GRIT, x + ox, y + oy);
        let a = (cov + (grit - 0.5) * 0.2 - scr[y * RW + x]!) * 7 + 0.5;
        if (a <= 0) continue;
        if (a > 1) a = 1;
        const blot = at(BLOT, x + oy, y + ox) * 0.6 + at(CLOUD, x + ox, y + oy) * 0.4;
        // ink sits unevenly, and pinholes open where the drum is thin
        a *= 0.9 + (blot - 0.5) * 0.24;
        const thin = blot * 0.55 + grit * 0.45 + (load - 1) * 0.62;
        if (thin < 0.27) a *= Math.max(0, 1 - (0.27 - thin) * 9);
        const i = (y * RW + x) * 3;
        acc[i] = acc[i]! * (1 - a + a * r);
        acc[i + 1] = acc[i + 1]! * (1 - a + a * g);
        acc[i + 2] = acc[i + 2]! * (1 - a + a * b);
      }
    }
  });
  for (let i = 0, j = 0; i < acc.length; i += 3, j += 4) {
    px[j] = acc[i]! * 255;
    px[j + 1] = acc[i + 1]! * 255;
    px[j + 2] = acc[i + 2]! * 255;
    px[j + 3] = 255;
  }
  out.putImageData(img, 0, 0);
};

/** `sheet` picks the ink texture: pass a value that changes once per pose, not per frame. */
export const Press: React.FC<{ plates: Plate[]; sheet: number; paper?: string; drag?: Drag }> = ({ plates, sheet, paper = INK.paper, drag }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const work = useRef<[Ctx, Ctx] | null>(null);
  const [handle] = useState(() => delayRender("raw press fonts"));
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    pressFonts.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    const out = ref.current?.getContext("2d");
    if (!ready || !out) return;
    work.current ??= [surface(), surface()];
    print(out, work.current, plates, sheet, paper, drag);
    continueRender(handle);
  });
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={RW} height={RH} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};

/** Registration error for one plate. `amount` in px: 12 is a careless press, 1 is a good one. */
export const slip = (seed: string, p: number, amount: number) => ({
  dx: wob(`${seed}x`, amount) + wob(`${seed}x${p}`, amount * 0.22),
  dy: wob(`${seed}y`, amount) + wob(`${seed}y${p}`, amount * 0.22),
  rot: wob(`${seed}r`, amount * 0.05),
});

export const ink = (c: Ctx, coverage: number) => {
  c.fillStyle = c.strokeStyle = `rgba(0,0,0,${coverage})`;
};

/** Set a line to fill a box exactly, squashed or stretched like wood type or an enlarged copy. */
export const block = (c: Ctx, text: string, x: number, y: number, w: number, h: number, font = "900 300px Geist", tracking = -0.05) => {
  c.save();
  c.font = font;
  c.letterSpacing = `${300 * tracking}px`;
  c.textBaseline = "alphabetic";
  const m = c.measureText(text);
  const mw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const mh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  c.translate(x, y);
  c.scale(w / mw, h / mh);
  c.fillText(text, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
  c.restore();
};

/** Typewriter line: each key strikes at its own height, angle and weight. */
export const typed = (c: Ctx, text: string, x: number, y: number, size: number, seed: string) => {
  c.save();
  c.font = `800 ${size}px "JetBrains Mono Raw"`;
  c.textBaseline = "alphabetic";
  [...text].forEach((ch, i) => {
    c.save();
    c.translate(x + i * size * 0.6, y + wob(`${seed}${i}y`, size * 0.035));
    c.rotate(wob(`${seed}${i}r`, 0.025));
    ink(c, 0.86 + rnd(`${seed}${i}a`) * 0.14);
    c.fillText(ch, 0, 0);
    c.restore();
  });
  c.restore();
};

export type Pt = [number, number];

/** A marker line through points, with pressure and shake. `p` 0 to 1 is how much is drawn. */
export const mark = (c: Ctx, pts: Pt[], width: number, seed: string, p = 1) => {
  const path: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)]!;
    const b = pts[i]!;
    const d = pts[i + 1]!;
    const e = pts[Math.min(pts.length - 1, i + 2)]!;
    for (let k = 0; k < 16; k++) {
      const t = k / 16;
      const q = (j: 0 | 1) => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t);
      path.push([q(0), q(1)]);
    }
  }
  path.push(pts[pts.length - 1]!);
  const n = Math.floor(path.length * Math.min(1, p));
  c.lineCap = "round";
  for (let i = 1; i < n; i++) {
    const u = i / path.length;
    c.lineWidth = width * (0.72 + 0.34 * Math.sin(u * 5 + rnd(seed) * 6) * 0.5 + 0.3 * rnd(`${seed}${i >> 2}`)) * (u > 0.93 ? 1 - (u - 0.93) * 9 : 1);
    c.beginPath();
    c.moveTo(path[i - 1]![0] + wob(`${seed}a${(i - 1) >> 1}`, 1.6), path[i - 1]![1] + wob(`${seed}b${(i - 1) >> 1}`, 1.6));
    c.lineTo(path[i]![0] + wob(`${seed}a${i >> 1}`, 1.6), path[i]![1] + wob(`${seed}b${i >> 1}`, 1.6));
    c.stroke();
  }
};

/** A hand never closes a circle: it overshoots and comes back inside. */
export const ring = (cx: number, cy: number, rx: number, ry: number, seed: string): Pt[] =>
  Array.from({ length: 11 }, (_, i) => {
    const a = -2.3 + (i / 10) * Math.PI * 2.22;
    const g = 1 + wob(`${seed}${i}`, 0.05) - i * 0.008;
    return [cx + Math.cos(a) * rx * g, cy + Math.sin(a) * ry * g];
  });

/** Remove what is already on this plate inside the current path, so an object can sit in front. */
export const knock = (c: Ctx) => {
  c.save();
  c.globalCompositeOperation = "destination-out";
  c.fillStyle = "#000";
  c.fill();
  c.restore();
};

const poly = (c: Ctx, pts: Pt[]) => {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
};

/** An envelope lit from the top left, in greys, so the screen turns it into a photocopy. */
export const envelope = (c: Ctx, cx: number, cy: number, w: number, rot: number, seed: string, tone = 1) => {
  const h = w * 0.62;
  const j = (k: string) => wob(`${seed}${k}`, w * 0.008);
  const A: Pt = [-w / 2 + j("a"), -h / 2 + j("b")];
  const B: Pt = [w / 2 + j("c"), -h / 2 + j("d")];
  const C: Pt = [w / 2 + j("e"), h / 2 + j("f")];
  const D: Pt = [-w / 2 + j("g"), h / 2 + j("h")];
  const M: Pt = [j("i") * 2, h * 0.1 + j("j")];
  const g = (x0: number, y0: number, x1: number, y1: number, a: number, b: number) => {
    const q = c.createLinearGradient(x0, y0, x1, y1);
    q.addColorStop(0, `rgba(0,0,0,${a * tone})`);
    q.addColorStop(1, `rgba(0,0,0,${b * tone})`);
    return q;
  };
  c.save();
  c.translate(cx, cy);
  c.rotate((rot * Math.PI) / 180);
  c.save();
  c.filter = `blur(${w * 0.02}px)`;
  poly(c, [A, B, C, D].map(([x, y]) => [x + w * 0.03, y + w * 0.045] as Pt));
  ink(c, 0.75 * tone);
  c.fill();
  c.restore();
  poly(c, [A, B, C, D]);
  knock(c);
  c.fillStyle = g(-w / 2, -h / 2, w / 2, h / 2, 0.1, 0.42);
  c.fill();
  poly(c, [D, M, C]);
  c.fillStyle = g(0, h * 0.1, 0, h / 2, 0.34, 0.06);
  c.fill();
  poly(c, [B, C, M]);
  c.fillStyle = g(0, 0, w / 2, 0, 0.3, 0.12);
  c.fill();
  c.save();
  poly(c, [A, B, [M[0] + 4, M[1] + h * 0.09]]);
  c.filter = `blur(${w * 0.012}px)`;
  ink(c, 0.55 * tone);
  c.fill();
  c.restore();
  poly(c, [A, B, M]);
  knock(c);
  c.fillStyle = g(-w / 3, -h / 2, w / 8, h * 0.1, 0.03, 0.3);
  c.fill();
  c.lineWidth = Math.max(2, w * 0.006);
  ink(c, 0.9 * tone);
  c.stroke();
  poly(c, [A, B, C, D]);
  c.stroke();
  c.restore();
};

/** Fire as tone only. `top` is how high it climbs, in px from the top of the frame. */
export const fire = (c: Ctx, p: number, top: number) => {
  const w = 180;
  const h = 320;
  const q = document.createElement("canvas");
  q.width = w;
  q.height = h;
  const x2 = q.getContext("2d")!;
  const img = x2.createImageData(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const t = p * 26;
      const lick = at(BLOT, x * 1.5 + at(BLOT, x, y + t) * 26, y * 0.7 + t) * 0.62 + at(BLOT, x * 3.1 + 400, y * 1.5 + t * 1.9) * 0.38;
      const lean = at(CLOUD, x * 2.2 + 90, p * 9) * 0.42;
      const rise = (y * 6 - top) / (RH - top) + lean - 0.12;
      const v = Math.max(0, Math.min(1, (lick - 0.72 + rise * 0.95) * 3.1));
      img.data[(y * w + x) * 4 + 3] = v * 255;
    }
  x2.putImageData(img, 0, 0);
  c.imageSmoothingQuality = "high";
  c.drawImage(q, 0, 0, RW, RH);
};

/** Load a photo from public/ and hold the render until it is there. Null on the very first pass: skip drawing then. */
export const usePhoto = (file: string) => {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useLayoutEffect(() => {
    const handle = delayRender(`photo ${file}`);
    let live = true;
    const el = new Image();
    el.onload = () => {
      if (live) setImg(el);
      requestAnimationFrame(() => continueRender(handle));
    };
    el.onerror = () => cancelRender(new Error(`cannot load public/${file}`));
    el.src = staticFile(file);
    return () => {
      live = false;
      continueRender(handle);
    };
  }, [file]);
  return img;
};

/** Your own photo or video frame as tone. Put it on one plate, or on two with different contrast. */
export const photo = (c: Ctx, src: CanvasImageSource, sw: number, sh: number, x: number, y: number, w: number, h: number, contrast = 1.35, bright = 1.4) => {
  const q = document.createElement("canvas");
  q.width = Math.round(w);
  q.height = Math.round(h);
  const g = q.getContext("2d", { willReadFrequently: true })!;
  const k = Math.max(w / sw, h / sh);
  g.filter = `grayscale(1) contrast(${contrast}) brightness(${bright})`;
  g.drawImage(src, (w - sw * k) / 2, (h - sh * k) / 2, sw * k, sh * k);
  const img = g.getImageData(0, 0, q.width, q.height);
  for (let i = 0; i < img.data.length; i += 4) img.data[i + 3] = ((255 - img.data[i]!) * img.data[i + 3]!) / 255;
  g.putImageData(img, 0, 0);
  c.drawImage(q, x, y);
};

/** Dry-roller streaks: take ink away in vertical bands. `amount` 0 to 1. */
export const streak = (c: Ctx, x: number, y: number, w: number, h: number, amount: number, seed: string) => {
  c.save();
  c.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 70; i++) {
    c.fillStyle = `rgba(0,0,0,${amount * rnd(`${seed}s${i}`)})`;
    const bw = 3 + rnd(`${seed}w${i}`) * 26;
    c.fillRect(x + rnd(`${seed}x${i}`) * w, y - 10, bw, h + 20);
  }
  c.restore();
};
