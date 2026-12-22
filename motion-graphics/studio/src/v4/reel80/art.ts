import { baked, bayer, type C, clamp, hash, hex, INK, Layer, LH, LW, mix, noise, obj, type Pt, ramp, smooth, text, textW } from "../kits/pixel-quest-pro";

export const HORIZON = 206;

const SKY = ["#120F33", "#1C1A4E", "#2C2768", "#46347C", "#6B4488", "#9A5A8C", "#C97886", "#EE9C79", "#FFC583", "#FFE9B0"].map(hex);
const FAR = ["#6A5A92", "#7F6A9C", "#A585A2", "#D3A39F"].map(hex);
const NEAR = ["#33305F", "#423C72", "#5D4C82", "#8A6489"].map(hex);
const WATER = hex("#233064");
export const CREAM = hex("#FFF3DA");
export const GOLD = hex("#FFC24B");
export const GREEN = hex("#3FD08A");
export const GREEN_D = hex("#137A5A");
export const RED = hex("#F0323C");

const cloudBank = (seed: number, w: number, h: number, tones: readonly C[]) =>
  baked(`cloud${seed}${w}${h}`, w, h, (l) => {
    const puffs: [number, number, number][] = [];
    const groups = Math.round(w / 150);
    for (let g = 0; g < groups; g++) {
      const gx = (g + 0.2 + hash(g, 1, seed) * 0.6) * (w / groups);
      const gw = 34 + hash(g, 2, seed) * 44;
      const top = h * (0.35 + hash(g, 3, seed) * 0.45);
      for (let i = 0; i < 16; i++) {
        const u = hash(g * 31 + i, 4, seed) * 2 - 1;
        const r = (0.35 + hash(g * 31 + i, 5, seed) * 0.65) * top * (1 - u * u * 0.75) * 0.5 + 2;
        puffs.push([gx + u * gw, h - r * 0.55 - hash(g * 31 + i, 6, seed) * top * 0.5 * (1 - u * u), r]);
      }
    }
    puffs.sort((a, b) => a[1] - b[1]);
    for (const [cx, cy, r] of puffs)
      for (const ox of [-w, 0, w])
        l.fill(cx + ox - r, cy - r, cx + ox + r + 1, Math.min(h, cy + r + 1), (x, y) => {
          const dx = (x + 0.5 - cx - ox) / r;
          const dy = (y + 0.5 - cy) / r;
          if (dx * dx + dy * dy > 1) return null;
          const lit = clamp(0.52 - dx * 0.42 - dy * 0.42 - ((y - h * 0.4) / h) * 0.35);
          return ramp(tones, lit, x, y, 0.36);
        });
  });

const ridge = (seed: number, w: number, h: number, tones: readonly C[], count: number, haze: C, snow?: C) =>
  baked(`ridge${seed}`, w, h, (l) => {
    const peaks = Array.from({ length: count }, (_, i) => ({
      x: ((i + 0.5 + (hash(i, 1, seed) - 0.5) * 0.7) * w) / count,
      y: h * (0.02 + hash(i, 2, seed) * 0.42),
      s: 0.85 + hash(i, 3, seed) * 0.7,
    })).sort((a, b) => a.y - b.y);
    for (const p of peaks)
      for (const ox of [-w, 0, w])
        l.fill(0, p.y, w, h, (x, y) => {
          const cx = p.x + ox;
          const dy = y - p.y;
          const half = dy / p.s + (noise(x * 0.16, y * 0.1, seed + 9) - 0.5) * 9 * clamp(dy / 12);
          const wig = (noise(y * 0.12, p.x, seed) - 0.5) * 16 * clamp(dy / 14);
          if (Math.abs(x + 0.5 - cx) > half) return null;
          const side = x + 0.5 - cx - wig;
          const gully = noise(x * 0.22 + dy * 0.12 * Math.sign(side), y * 0.05, seed + 4);
          let v = side < 0 ? 0.72 + gully * 0.3 : 0.1 + gully * 0.3;
          if (snow && dy < 13 + gully * 12 && side < 1) return snow;
          v = v * (1 - (dy / h) * 0.25);
          const c = ramp(tones, v, x, y, 0.36);
          return dy / (h - p.y) > 0.55 + bayer(x, y) * 0.5 ? mix(c, haze, 0.4) : c;
        });
  });

const pines = (seed: number, w: number, h: number, dark: C, mid: C, lit: C, step: number) =>
  baked(`pines${seed}`, w, h, (l) => {
    const n = Math.floor(w / step);
    const list = Array.from({ length: n }, (_, i) => ({ x: ((i + hash(i, 1, seed) * 0.8) * w) / n, t: h * (0.35 + hash(i, 2, seed) * 0.62) })).sort((a, b) => b.t - a.t);
    for (const p of list) {
      const top = h - p.t;
      for (const ox of [-w, 0, w])
        l.fill(p.x + ox - 14, top, p.x + ox + 15, h, (x, y) => {
          const dy = y - top;
          const tier = 5 + p.t * 0.08;
          const half = ((dy % tier) / tier) * (1.6 + dy * 0.09) + dy * 0.13 + 0.6;
          const dx = x + 0.5 - p.x - ox;
          if (Math.abs(dx) > half) return null;
          if (dx < -half + 1.4) return lit;
          return dx < half * 0.15 + (bayer(x, y) - 0.5) * 2 ? mid : dark;
        });
    }
    l.fill(0, h - 3, w, h, () => dark);
  });

const inboxTower = () =>
  baked("tower-far", 46, 92, (l) => {
    const a = hex("#4A3D73");
    const b = hex("#5F4C82");
    const c = hex("#E0A189");
    const win = hex("#FFE08A");
    l.poly(
      [
        [15, 92],
        [18, 34],
        [28, 34],
        [31, 92],
      ],
      (x, y) => (x < 19 ? c : (x + y * 3) % 11 === 0 ? a : b),
    );
    l.rect(14, 30, 18, 5, b);
    l.rect(14, 30, 18, 1, c);
    l.fill(8, 8, 38, 30, (x, y) => {
      const dx = x + 0.5 - 23;
      if (y < 18 && dx * dx + (y - 18) ** 2 * 1.5 > 210) return null;
      return dx < -11 ? c : y < 12 ? hex("#8C6A92") : a;
    });
    l.fill(13, 14, 33, 30, (x, y) => (y < 20 && (x - 22.5) ** 2 + (y - 21) ** 2 > 62 ? null : win), 1, 1);
    l.rect(37, 6, 2, 16, c);
    l.rect(39, 6, 6, 5, RED);
    [46, 58, 70].forEach((y, i) => l.rect(21 + (i % 2) * 3, y, 3, 4, win, 1, 0.8));
  });

export type BackOpts = { camX?: number; camY?: number; t: number; towerX?: number; tower?: boolean; towerUp?: number; lake?: number; sun?: number; cloudLift?: number };
export const backdrop = (l: Layer, o: BackOpts) => {
  const cx = o.camX ?? 0;
  const cy = o.camY ?? 0;
  const hz = Math.round(HORIZON - cy * 0.42);
  const sunX = o.sun ?? 46;
  const sunY = hz - 26;
  const floor = Math.min(LH, hz);
  for (let y = 0; y < floor; y++)
    for (let x = 0; x < LW; x++) {
      const up = (hz - y) / 260;
      const warm = Math.exp(-(((x - sunX) / 120) ** 2) - ((y - sunY) / 90) ** 2) * 0.2;
      const v = clamp(1 - up ** 0.8 * 0.98 + warm - (x / LW) * 0.07);
      l.put(x, y, ramp(SKY, v, x, y, 0.2), 1, 0);
    }
  for (let i = 0; i < 90; i++) {
    const sx = Math.floor(hash(i, 1, 77) * LW);
    const sy = Math.floor(hz - 116 - hash(i, 2, 77) * 420);
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(o.t * 0.05 + i * 1.7));
    if (sy < 0 || sy >= LH) continue;
    l.put(sx, sy, hex("#FFF4D6"), tw * (0.45 + hash(i, 4, 77) * 0.55), 0.7);
    if (hash(i, 3, 77) > 0.86) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => l.put(sx + a!, sy + b!, hex("#C9B6FF"), tw * 0.5, 0.3));
  }
  l.ell(sunX, sunY, 19, 19, hex("#FFF3C4"), 1, 0.9);
  l.ell(sunX, sunY, 24, 24, (x, y) => (Math.hypot(x + 0.5 - sunX, y + 0.5 - sunY) > 19 && bayer(x, y) > 0.55 ? hex("#FFE0A0") : null), 1, 0.4);
  const wrap = (src: Layer, y: number, par: number, drift = 0) => {
    const off = (((cx * par + drift) % src.w) + src.w) % src.w;
    for (let k = -1; k <= 1; k++) if (k * src.w - off < LW && (k + 1) * src.w - off > 0) l.blit(src, k * src.w - off, y);
  };
  const lift = o.cloudLift ?? 0;
  wrap(cloudBank(5, 420, 34, ["#8C5E92", "#C07E92", "#F0A88B", "#FFD9A0"].map(hex)), hz - 78 - lift, 0.05, o.t * 0.05);
  wrap(cloudBank(8, 520, 64, ["#4A3E80", "#6B5192", "#A9739A", "#F2B196", "#FFE3B4"].map(hex)), hz - 142 - lift, 0.09, o.t * 0.09);
  wrap(ridge(3, 420, 74, FAR, 6, hex("#D9A99F"), hex("#FFE9C9")), hz - 74, 0.12);
  if (o.tower !== false) {
    const tx = (o.towerX ?? 206) - cx * 0.16;
    l.blit(inboxTower(), tx - 23, hz - (o.towerUp ?? 100));
  }
  wrap(ridge(12, 380, 46, NEAR, 8, hex("#7D5B86")), hz - 46, 0.22);
  wrap(pines(21, 360, 34, hex("#1D2450"), hex("#2A3363"), hex("#8E6A86"), 9), hz - 34, 0.32);
  const lakeEnd = Math.min(LH, o.lake ?? LH);
  for (let y = Math.max(0, hz); y < lakeEnd; y++) {
    const d = y - hz;
    const src = Math.max(0, Math.round(hz - 1 - d * 1.35));
    for (let x = 0; x < LW; x++) {
      const wob = Math.sin(y * 0.9 + o.t * 0.13) * (1 + d * 0.05) + Math.sin(y * 0.37 - o.t * 0.07 + x * 0.02) * (1 + d * 0.03);
      const sx = clamp(Math.round(x + wob), 0, LW - 1);
      const i = (src * LW + sx) * 4;
      const c: C = [l.d[i]!, l.d[i + 1]!, l.d[i + 2]!];
      let k = mix(c, WATER, clamp(0.32 + d / 190));
      const n = noise((x + cx * 0.4) * 0.05 + Math.sin(o.t * 0.03) * 0.4, y * 0.7 - o.t * 0.035, 5);
      if (n > 0.76) k = mix(k, hex("#FFD9B0"), 0.42);
      else if (n < 0.2) k = mix(k, hex("#141A44"), 0.35);
      if (Math.abs(x - sunX - Math.sin(y * 1.3 + o.t * 0.2) * (2 + d * 0.12)) < 11 + d * 0.05 && (y + Math.floor(o.t / 5)) % 3 !== 0) k = mix(k, hex("#FFE3A0"), 0.65);
      l.put(x, y, k);
    }
  }
  l.rect(0, hz, LW, 1, hex("#FFDFAE"), 0.5);
};

const SOIL = ["#1B1238", "#2A1B48", "#3D2856", "#573A64", "#7B5370", "#A8757A"].map(hex);
const GRASS = ["#12304A", "#1B4C5A", "#2C7A62", "#5BAE62", "#C6DB75"].map(hex);

const solid = new Uint8Array(LW * LH);
const relic = (kind: number) =>
  baked(`relic${kind}`, 36, 26, (s) => {
    const [a, b, c] = [SOIL[1]!, SOIL[4]!, SOIL[5]!];
    if (kind === 0)
      s.plate(1, 1, 33, 23, 3, (px, py) => {
        const flap = 13 * (1 - Math.abs(px - 17) / 16) + 2;
        return Math.abs(py - flap) < 1 ? a : py < 3 || px < 3 ? c : (px * 7 + py * 5) % 19 === 0 ? a : b;
      });
    else
      for (const [x, h, w] of [[10, 13, 4], [17, 20, 5], [25, 11, 4]] as const) s.poly([[x - w, 24], [x - w, 24 - h], [x, 18 - h], [x + w, 24 - h], [x + w, 24]], (px) => (px < x - 1 ? hex("#6FA8C8") : px < x + 2 ? hex("#45709E") : hex("#33457E")), 1, 0.1);
    s.edge({ outline: SOIL[0]! });
  });
export type Seg = { a: number; b: number; top: number };
export const ground = (l: Layer, segs: Seg[], cx: number, cy: number, t: number, o: { grass?: boolean; seed?: number } = {}) => {
  const seed = o.seed ?? 3;
  solid.fill(0);
  const X = Math.round(cx);
  const Y = Math.round(cy);
  for (const s of segs) {
    const x0 = Math.max(0, Math.floor(s.a - X - 6));
    const x1 = Math.min(LW, Math.ceil(s.b - X + 6));
    for (let x = x0; x < x1; x++) {
      const wx = x + X;
      const top = s.top + Math.round((noise(wx * 0.045, 0, seed) - 0.5) * 5);
      for (let y = Math.max(0, top - Y - 7); y < LH; y++) {
        const wy = y + Y;
        const d = wy - top;
        const rag = (noise(wy * 0.11, s.a, seed + 1) - 0.5) * 10 * clamp(d / 14);
        const inL = wx - (s.a + rag + clamp(d / 70) * 5);
        const inR = s.b + rag - clamp(d / 70) * 5 - wx;
        if (inL < 0 || inR < 0) continue;
        if (d >= 0) solid[y * LW + x] = 1;
        if (d < 0) {
          if (o.grass === false) continue;
          const blade = hash(wx, 7, seed);
          const bend = Math.round(Math.sin(t * 0.09 + wx * 0.21) * 0.8 * (-d / 5));
          const bh = hash(wx + bend, 7, seed) > 0.45 ? 1 + Math.floor(hash(wx + bend, 8, seed) * 5) : 0;
          if (-d <= bh) l.put(x, y, GRASS[blade > 0.7 ? 4 : 3]!);
          continue;
        }
        const fringe = 5 + Math.floor(noise(wx * 0.33, 3, seed) * 8);
        if (o.grass !== false && d < fringe) {
          const v = 0.95 - d / fringe + (hash(wx, wy, seed) - 0.5) * 0.25;
          l.put(x, y, ramp(GRASS, clamp(v), x, y, 0.3));
          continue;
        }
        const gx = wx / 15;
        const gy = wy / 11;
        const ix = Math.floor(gx);
        const iy = Math.floor(gy);
        let f1 = 9;
        let f2 = 9;
        let ox = 0;
        let oy = 0;
        let id = 0;
        for (let j = -1; j <= 1; j++)
          for (let i = -1; i <= 1; i++) {
            const px = ix + i + 0.15 + hash(ix + i, iy + j, seed + 11) * 0.7;
            const py = iy + j + 0.15 + hash(ix + i, iy + j, seed + 12) * 0.7;
            const dd = Math.hypot(gx - px, gy - py);
            if (dd < f1) {
              f2 = f1;
              f1 = dd;
              ox = gx - px;
              oy = gy - py;
              id = hash(ix + i, iy + j, seed + 13);
            } else if (dd < f2) f2 = dd;
          }
        let v = f2 - f1 < 0.13 ? 0.06 : 0.46 + (id - 0.5) * 0.22 - (ox + oy) * 0.42;
        v *= 1 - clamp(d / 210) * 0.62;
        if (o.grass !== false && d < fringe + 3) v = 0.05;
        if (inL < 2.4) v += 0.4 * (1 - clamp(d / 240));
        if (inR < 5) v *= 0.45;
        l.put(x, y, ramp(SOIL, clamp(v), x, y, 0.3));
      }
    }
    for (let c = Math.floor((x0 + X) / 74); c <= Math.floor((x1 + X) / 74); c++) {
      const rx = c * 74 + 14 + hash(c, 1, seed + 40) * 34;
      const ry = s.top + 84 + hash(c, 2, seed + 40) * 74;
      if (rx < s.a + 14 || rx > s.b - 50) continue;
      l.spin(relic(hash(c, 3, seed + 40) > 0.72 ? 1 : 0), Math.round(rx - X + 18), Math.round(ry - Y), hash(c, 3, seed + 40) > 0.72 ? 0 : (hash(c, 4, seed + 40) - 0.5) * 0.9);
    }
  }
};

export const tuft = (l: Layer, x: number, y: number, t: number, seed: number, flower?: C) => {
  for (let i = 0; i < 7; i++) {
    const h = 6 + hash(i, seed) * 10;
    const lean = (i - 3) * 1.8 + Math.sin(t * 0.08 + seed + i * 0.4) * 1.6;
    l.cap(x + (i - 3) * 1.6, y, x + (i - 3) * 1.6 + lean, y - h, 1.1, 0.5, GRASS[1 + (i % 4)]!);
    if (flower && i % 3 === 0) l.ell(x + (i - 3) * 1.6 + lean, y - h, 1.8, 1.8, flower);
  }
};

const LEAF = ["#101C3E", "#17304E", "#1F5259", "#2F7C62", "#74B467", "#E0D983"].map(hex);
export const tree = (l: Layer, x: number, y: number, t: number, k: number, seed: number) => {
  const sway = Math.sin(t * 0.045 + seed) * 2.4 * k;
  obj(l, (s) => {
    const bark = (px: number, py: number) => ((px + Math.floor(py / 3)) % 5 === 0 ? hex("#35203F") : px < x - 1 * k ? hex("#A66F62") : hex("#5C3850"));
    s.cap(x, y, x + 3 * k, y - 52 * k, 7 * k, 4 * k, bark);
    s.cap(x + 2 * k, y - 34 * k, x - 20 * k, y - 60 * k, 3.4 * k, 2 * k, bark);
    s.cap(x + 2 * k, y - 38 * k, x + 24 * k, y - 62 * k, 3 * k, 2 * k, bark);
  });
  const blobs: [number, number, number][] = [
    [26, -58, 17],
    [-26, -58, 18],
    [0, -56, 18],
    [14, -78, 20],
    [-15, -80, 21],
    [0, -98, 17],
  ];
  obj(
    l,
    (s) =>
      blobs.forEach(([bx, by, br], i) => {
        const cx = x + bx * k + sway * (0.5 + -by / 120);
        const cy = y + by * k;
        const r = br * k;
        s.fill(cx - r - 3, cy - r - 3, cx + r + 4, cy + r + 4, (px, py) => {
          const dx = px + 0.5 - cx;
          const dy = py + 0.5 - cy;
          const a = Math.atan2(dy, dx);
          const lump = Math.sin(a * 7 + i * 2) * 1.4 + (hash(Math.floor(a * 9), i, seed) - 0.5) * 2.4;
          if (Math.hypot(dx, dy) > r + lump) return null;
          const leaf = noise((px - sway) * 0.42, py * 0.5, seed + i);
          return ramp(LEAF, clamp(0.5 - (dx * 0.34 + dy * 0.44) / r + (leaf - 0.5) * 0.55), px, py, 0.4);
        });
      }),
    { rimA: 0.25 },
  );
};

export const fern = (l: Layer, x: number, y: number, t: number, k: number, seed: number, dark = true) => {
  const tones = dark ? [hex("#0B0A22"), hex("#141636")] : [LEAF[1]!, LEAF[2]!];
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.27 + Math.sin(t * 0.05 + i + seed) * 0.05;
    const len = (56 + hash(i, seed) * 40) * k;
    let px = x + (i - 4) * 3;
    let py = y;
    let ang = a;
    for (let j = 0; j < 12; j++) {
      const nx = px + (Math.cos(ang) * len) / 12;
      const ny = py + (Math.sin(ang) * len) / 12;
      l.cap(px, py, nx, ny, 1.4 * k, 1.1 * k, tones[0]!);
      const leaf = Math.sin((j / 12) * Math.PI) * 11 * k + 1;
      for (const side of [-1, 1]) l.cap(px, py, px + Math.cos(ang + side * 1.05) * leaf, py + Math.sin(ang + side * 1.05) * leaf, 1.7 * k, 0.5, tones[i % 2]!);
      px = nx;
      py = ny;
      ang += (i - 4) * 0.035;
    }
  }
};

const SLIME = ["#38061E", "#5E0A28", "#8E0F30", "#C21A36", "#E92F3D", "#FF6A58"].map(hex);
export const slimeTop = (x: number, t: number, cam = 0) => Math.sin((x + cam) * 0.055 + t * 0.09) * 2.2 + Math.sin((x + cam) * 0.13 - t * 0.06) * 1.2;
export const slime = (l: Layer, y0: number, t: number, o: { a?: number; b?: number; cam?: number; behind?: boolean; bump?: (x: number) => number; front?: boolean } = {}) => {
  const cam = o.cam ?? 0;
  const top = Array.from({ length: LW }, (_, x) => Math.round(y0 + slimeTop(x, t, cam) - (o.bump?.(x) ?? 0)));
  for (let x = Math.max(0, Math.round(o.a ?? 0)); x < Math.min(LW, Math.round(o.b ?? LW)); x++)
    for (let y = Math.max(0, top[x]!); y < LH; y++) {
      const d = y - top[x]!;
      if (o.behind && solid[y * LW + x]) continue;
      const slope = clamp(1 - d / 16) * (top[Math.min(LW - 1, x + 2)]! - top[Math.max(0, x - 2)]!) * 0.25;
      if (d < 2) {
        l.put(x, y, d === 0 ? hex("#FFB09A") : SLIME[5]!, 1, 0.55);
        continue;
      }
      const warp = noise((x + cam) * 0.02, y * 0.022 + t * 0.006, 43) * 1.6;
      const n = noise((x + cam) * 0.028 + warp + t * 0.004, y * 0.045 - t * 0.008 + warp, 41);
      let v = 0.8 - Math.min(0.62, d / 150) - slope * 0.25;
      if (Math.abs(n - 0.5) < 0.045) v += 0.16;
      else if (n > 0.66) v -= 0.12;
      if (d < 7) v += 0.12;
      l.put(x, y, ramp(SLIME, clamp(v), x, y, 0.38), 1, clamp(0.62 - d / 160));
    }
  for (let i = 0; i < 12; i++) {
    const per = 70 + hash(i, 2, 9) * 60;
    const ph = ((t + hash(i, 3, 9) * per) % per) / per;
    const wx = hash(i, Math.floor((t + hash(i, 3, 9) * per) / per), 10) * LW;
    if (wx < (o.a ?? 0) + 6 || wx > (o.b ?? LW) - 6) continue;
    const r = 2 + hash(i, 5, 9) * 5;
    const by = top[clamp(Math.floor(wx), 0, LW - 1)]! + 70 * (1 - ph) - 2;
    if (o.behind && [-9, 0, 9].some((e) => solid[Math.round(clamp(by, 0, LH - 1)) * LW + Math.round(clamp(wx + e, 0, LW - 1))])) continue;
    if (ph > 0.94) {
      l.cap(wx - r - 2, by - 4, wx - r - 4, by - 7, 1, 0.6, SLIME[5]!, 1, 0.5);
      l.cap(wx + r + 2, by - 4, wx + r + 4, by - 7, 1, 0.6, SLIME[5]!, 1, 0.5);
      continue;
    }
    l.ell(wx, by, r, r, (x, y) => (Math.hypot(x + 0.5 - wx, y + 0.5 - by) > r - 1.3 ? SLIME[5]! : null), 0.85, 0.5);
    l.put(Math.round(wx - r * 0.4), Math.round(by - r * 0.4), hex("#FFE0D0"), 1, 0.8);
  }
};

export type Mood = "open" | "wide" | "flat" | "happy" | "squeeze" | "sleepy";
export type Mouth = "smile" | "o" | "flat" | "grin" | "wobble" | "none";
export type Hero = {
  x: number;
  y: number;
  s?: number;
  rot?: number;
  sqx?: number;
  sqy?: number;
  look?: number;
  up?: number;
  mood?: Mood;
  mouth?: Mouth;
  blink?: number;
  brow?: number;
  walk?: number | null;
  air?: number;
  sit?: boolean;
  hands?: [Pt | null, Pt | null];
  scarf?: readonly [C, C, C];
  wind?: number;
  t: number;
  clipY?: number;
  goo?: number;
  flip?: boolean;
  still?: boolean;
};
export const SCARF: Record<"red" | "teal" | "amber" | "violet", readonly [C, C, C]> = {
  red: [hex("#FF5A4E"), hex("#E2283A"), hex("#96163A")],
  teal: [hex("#5CEBD2"), hex("#1FB5A8"), hex("#12697F")],
  amber: [hex("#FFD873"), hex("#F29B2E"), hex("#A8552E")],
  violet: [hex("#C6A8FF"), hex("#8C67F0"), hex("#4F3AA8")],
};
const PAPER = ["#FFFAEA", "#FBEBD0", "#EBCFB6", "#CBA3A3", "#8E6A8C"].map(hex);
const LIMB = [hex("#5A4C9A"), hex("#352C6E")] as const;
const BOOT = [hex("#C9774F"), hex("#8A4440")] as const;
const MITT = [hex("#FFF3DA"), hex("#D9AFA6")] as const;
const BLACK = hex("#1B1032");

export const heroTop = (o: { y: number; s?: number }) => o.y - 58 * (o.s ?? 1);
export const hero = (l: Layer, o: Hero) => {
  const s = o.s ?? 1;
  const sqx = o.sqx ?? 1;
  const sqy = o.sqy ?? 1;
  const leg = o.sit ? 4 : 13;
  const BWD = 31;
  const BHT = 48;
  const rot = o.rot ?? 0;
  const co = Math.cos(rot);
  const si = Math.sin(rot);
  const dir = o.flip ? -1 : 1;
  const walk = o.walk ?? null;
  const bob = walk === null ? (o.still ? 0 : Math.round(Math.sin(o.t * 0.12) * 0.7)) : -Math.abs(Math.sin(walk)) * 2.4;
  const pivot = 32;
  const fwd = (u: number, v: number): Pt => {
    const px = u * sqx * dir;
    const py = (v - BHT - leg + bob) * sqy + pivot;
    return [o.x + (px * co - py * si) * s, o.y + (px * si + py * co - pivot) * s];
  };
  const inv = (x: number, y: number): Pt => {
    const px = (x + 0.5 - o.x) / s;
    const py = (y + 0.5 - o.y) / s + pivot;
    return [((px * co + py * si) / sqx) * dir, (-px * si + py * co - pivot) / sqy + BHT + leg - bob];
  };
  const [c0, c1, c2] = o.scarf ?? SCARF.red;
  const wind = o.wind ?? 0.4;
  obj(
    l,
    (b) => {
      const limb = (a: Pt, z: Pt, r: number, c: C) => b.cap(a[0], a[1], z[0], z[1], r * s, r * s, c);
      const foot = (side: number, back: boolean) => {
        const hip = fwd(side * 12, BHT - 2);
        let fu = side * 12;
        let fv = BHT + leg - bob;
        if (o.sit) {
          fu = side * 12 + 9;
          fv = BHT + 1;
        } else if (walk !== null) {
          const ph = walk + (side > 0 ? 0 : Math.PI);
          fu = side * 8 + Math.cos(ph) * 11;
          fv -= Math.max(0, Math.sin(ph)) * 7;
        } else if (o.air) {
          fu = side * (11 + 7 * o.air);
          fv += -3 + side * 4 * o.air;
        }
        const ft = fwd(fu, fv - 2.5);
        limb(hip, ft, 2.8, LIMB[back ? 1 : 0]);
        const toe = fwd(fu + 5, fv - 2.6);
        const heel = fwd(fu - 2.5, fv - 2.8);
        b.cap(heel[0], heel[1], toe[0], toe[1], 3.5 * s, 3.1 * s, (_x, y) => (y > ft[1] + 0.6 * s ? BOOT[1] : BOOT[0]));
      };
      const hand = (side: 0 | 1) => {
        const h = o.hands?.[side];
        const sh = fwd(side ? 30 : -30, 34);
        const swing = walk === null ? Math.sin(o.t * 0.1 + side) * 0.8 : Math.sin(walk + side * Math.PI) * 7;
        const to: Pt = h ? [o.x + h[0] * s * dir, o.y + h[1] * s] : fwd((side ? 38 : -38) + swing * 0.6, 45 - Math.abs(swing) * 0.5);
        const mid: Pt = [(sh[0] + to[0]) / 2 + (h ? 0 : (side ? 3 : -3) * dir * s), (sh[1] + to[1]) / 2 + (h ? 2.5 : -1) * s];
        const line = 2.2 + 1 / s;
        limb(sh, mid, line, INK);
        limb(mid, to, line, INK);
        b.ell(to[0], to[1], 4.6 * s + 1, 4.6 * s + 1, INK);
        limb(sh, mid, 2.2, LIMB[0]);
        limb(mid, to, 2.2, LIMB[0]);
        b.ell(to[0], to[1], 4.6 * s, 4.6 * s, MITT[1]);
        b.ell(to[0] - 0.8 * s, to[1] - 1 * s, 3 * s, 3 * s, MITT[0]);
      };
      const tail = (n: number, len: number, off: number) => {
        let p = fwd(-26, 43 + off);
        const segs = 9;
        for (let i = 0; i < segs; i++) {
          const a = (0.95 - wind * 0.9) * (1 - i / 16) + Math.sin(o.t * 0.24 - i * 0.62 + n * 1.4) * (0.16 + i * 0.045) * (0.35 + wind);
          const q: Pt = [p[0] - Math.cos(a) * dir * (len / segs) * s, p[1] + Math.sin(a) * (len / segs) * s];
          const fold = Math.sin(o.t * 0.24 - i * 0.62 + n * 1.4);
          b.cap(p[0], p[1], q[0], q[1], (3.4 + i * 0.22) * s, (3.6 + i * 0.22) * s, i === segs - 2 ? CREAM : fold > 0.35 ? c0 : fold < -0.5 || n ? c2 : c1);
          p = q;
        }
      };
      tail(1, 26, 2);
      tail(0, 36, -1);
      if (!o.hands?.[0]) hand(0);
      foot(-1, true);
      foot(1, false);
      const m = 44 * s;
      const sh = (o.look ?? 0) * 5.5;
      const mood = o.mood ?? "open";
      const up = (o.up ?? 0) * 3;
      const blink = o.blink ?? 0;
      const [ccx, ccy] = fwd(0, BHT / 2);
      b.fill(ccx - m, ccy - m, ccx + m, ccy + m, (x, y) => {
        const [u, v] = inv(x, y);
        const au = Math.abs(u);
        const swag = 1.2 * Math.cos(u * 0.09);
        if (v > 38 + swag && v < 48 + swag && au < BWD + 1.6) {
          const k = (u * 0.5 + v * 0.9) % 9;
          if (v < 39.6 + swag) return c0;
          if (v > 46 + swag) return c2;
          return k < 2 && k > 0 ? c2 : k > 5 ? c0 : c1;
        }
        if (au > BWD || v < 0 || v > BHT) return null;
        const ex = au - (BWD - 5);
        const ey = Math.max(5 - v, v - (BHT - 5));
        if (ex > 0 && ey > 0 && ex * ex + ey * ey > 25) return null;
        for (const side of [-1, 1]) {
          const eu = u - sh - side * 11.5;
          const ev = v - 25 - up * 0.4;
          if (o.brow) {
            const by = -10.5 - (mood === "wide" ? 2 : 0) + eu * side * o.brow * 0.42;
            if (Math.abs(eu) < 6 && Math.abs(ev - by) < 1.3) return BLACK;
          }
          if (mood === "happy") {
            if (Math.abs(eu) < 6 && Math.abs(ev + 1 - eu * eu * 0.16) < 1.5) return BLACK;
            continue;
          }
          if (mood === "squeeze") {
            if (Math.abs(eu) < 5 && Math.abs(Math.abs(ev) - (eu * side + 5) * 0.42) < 1.3) return BLACK;
            continue;
          }
          if (mood === "sleepy") {
            if (Math.abs(eu) < 6 && Math.abs(ev - 1 + eu * eu * 0.1) < 1.4) return BLACK;
            continue;
          }
          if (mood === "wide") {
            const r = (eu / 7.4) ** 2 + (ev / 8.6) ** 2;
            const pu = eu - (o.look ?? 0) * 3;
            const pv = ev - up;
            if (blink > 0.6) {
              if (Math.abs(eu) < 7 && Math.abs(ev) < 1.2) return BLACK;
              continue;
            }
            if ((pu / 2.7) ** 2 + (pv / 3.2) ** 2 < 1 && r < 0.95) return BLACK;
            if (r < 0.74) return hex("#FFFFFF");
            if (r < 1.12) return BLACK;
            continue;
          }
          const open = 6.6 * (1 - blink * 0.86);
          if ((eu / 4.2) ** 2 + ((ev - blink * 2) / open) ** 2 < 1) {
            if (mood === "flat" && ev < -0.6) continue;
            if (blink < 0.4 && eu < -0.2 && eu > -2.6 && ev - up * 0.3 < -1.4 && ev > -4.6 && mood !== "flat") return hex("#FFFFFF");
            if (mood === "flat" && eu < -0.4 && eu > -2.4 && ev > 1 && ev < 2.8) return hex("#D9CBEA");
            return BLACK;
          }
          if (mood === "flat" && Math.abs(eu) < 6.4 && ev >= -2.4 && ev < -0.4) return BLACK;
        }
        const mu = u - sh * 1.1;
        const mv = v - 34;
        const mo = o.mouth ?? "smile";
        if (mo === "smile" && Math.abs(mu) < 4.4 && Math.abs(mv - 1.6 + mu * mu * 0.13) < 0.95) return BLACK;
        if (mo === "flat" && Math.abs(mu) < 5 && Math.abs(mv - 0.6) < 0.9) return BLACK;
        if (mo === "o" && (mu / 2.8) ** 2 + ((mv - 0.6) / 3.2) ** 2 < 1) return mv > 1.4 ? hex("#B8323F") : BLACK;
        if (mo === "wobble" && Math.abs(mu) < 6 && Math.abs(mv - 0.6 - Math.sin(mu * 1.5) * 1.1) < 0.95) return BLACK;
        if (mo === "grin" && mv > -1.6 && (mu / 5.6) ** 2 + ((mv + 1.6) / 5.6) ** 2 < 1) return mv > 1.6 ? hex("#F0525A") : BLACK;
        if (Math.abs(Math.abs(u - sh) - 19.5) < 2.6 && Math.abs(v - 32) < 1.6) return hex("#F7A592");
        const flap = 25.5 * (1 - au / BWD) + 0.5;
        if (Math.abs(v - flap) < 0.95) return PAPER[3]!;
        if (v < flap) return u + v * 0.6 < 6 ? PAPER[0]! : PAPER[1]!;
        if (v < flap + 3) return PAPER[2]!;
        const low = BHT - 17 * (1 - au / BWD);
        if (Math.abs(v - low) < 0.8 && v > 30 && Math.abs(mu) > 8) return PAPER[2]!;
        if (u > BWD - 4.5 + bayer(x, y) * 2) return PAPER[3]!;
        if (u > BWD - 11 + bayer(x, y) * 3 || v > 36) return PAPER[2]!;
        return PAPER[1]!;
      });
      if (o.goo) {
        const g = o.goo;
        for (let i = 0; i < 6; i++) {
          const u = -24 + i * 9.6;
          const len = (5 + hash(i, 3, 8) * 15) * g;
          const a = fwd(u, 0);
          const z = fwd(u, len + Math.sin(o.t * 0.05 + i) * 1.4);
          b.cap(a[0], a[1], z[0], z[1], 4.8 * s, 3.4 * s, (x) => (x < a[0] - 1.6 * s ? SLIME[5]! : SLIME[4]!));
        }
        const p = fwd(-28, 0);
        const q = fwd(28, 0);
        b.cap(p[0], p[1], q[0], q[1], 5 * s, 5 * s, (_x, y) => (y < p[1] - 2 * s ? hex("#FF8A74") : SLIME[4]!));
      }
      if (o.hands?.[0]) hand(0);
      hand(1);
    },
    { clipY: o.clipY, rimA: 0.65 },
  );
};

export const shadow = (l: Layer, x: number, y: number, rx: number, a = 0.5) => l.ell(x, y, rx, Math.max(1.5, rx * 0.13), (px, py) => (bayer(px, py) > 0.12 ? hex("#0C0A24") : null), a);

export const doc = (key: string, label: string, w: number, h: number, k: number, tone: C, lines = 4) =>
  baked(`doc${key}`, w, h, (l) => {
    l.plate(0, 0, w, h, 3, (x, y) => (x > w - 4 ? PAPER[3]! : y > h - 4 ? PAPER[2]! : (x * 3 + y * 7) % 23 === 0 ? PAPER[1]! : PAPER[0]!));
    const bar = 10 * k + 10;
    l.rect(4, 4, w - 8, bar, tone);
    l.rect(4, 4, w - 8, 1, mix(tone, CREAM, 0.45));
    l.rect(4, 3 + bar, w - 8, 1, mix(tone, INK, 0.4));
    text(l, label, w / 2, 9, { k, fill: CREAM, align: "center" });
    for (let i = 0; i < lines; i++) {
      const y = bar + 12 + i * 9;
      if (y + 4 > h - 6) break;
      l.rect(9, y, (w - 18) * (i === lines - 1 ? 0.35 : 0.5 + hash(i, 4) * 0.2), 3, hex("#B9A2B4"));
      l.rect(w - 9 - w * 0.17, y, w * 0.17, 3, i === lines - 1 ? tone : hex("#8E7396"));
    }
  });

export const sack = (l: Layer, x: number, y: number, t: number, o: { jelly?: number; lift?: number; rot?: number; docs?: number } = {}) => {
  const j = o.jelly ?? 0;
  const lift = o.lift ?? 0;
  const W = 86;
  const H = 118;
  const inv = doc("inv", "Invoices", 86, 62, 1, hex("#2C62C8"), 3);
  const cold = doc("cold", "Cold email", 92, 62, 1, hex("#D3453F"), 3);
  const peek = o.docs ?? 1;
  obj(l, (s) => s.blit(cold, x - 6, y - H - 40 * peek - lift + Math.sin(t * 0.13) * 1.6 + j * 5, { shift: (r) => (62 - r) * 0.1 }));
  obj(l, (s) => s.blit(inv, x - 78, y - H - 32 * peek - lift + Math.sin(t * 0.13 + 1) * 1.6 + j * 7, { shift: (r) => -(62 - r) * 0.12 }));
  const tone = ["#4A2A4A", "#73444F", "#A06A58", "#C99566", "#EBC586"].map(hex);
  const half = (v: number) => {
    const p = clamp(v);
    return p < 0.12 ? 0.62 + p * 0.4 : 0.66 + 0.34 * Math.sin(Math.min(1, (p - 0.12) / 0.62) * Math.PI * 0.5) - (p > 0.9 ? (p - 0.9) * 1.6 : 0);
  };
  obj(l, (s) => {
    s.fill(x - W - 12, y - H - lift - 8, x + W + 12, y + 2, (px, py) => {
      const v = (py - (y - H - lift)) / (H + (lift ? 0 : 0));
      const lip = Math.sin(px * 0.16) * 0.018;
      if (v < lip || v > 1) return null;
      const wob = Math.sin(v * 3.1 + t * 0.2) * j * 4;
      const hw = W * half(v) * (1 + j * 0.05 * v);
      const u = (px + 0.5 - x - wob) / hw;
      if (Math.abs(u) > 1) return null;
      if (v < 0.085 + lip) return v < 0.03 + lip ? tone[4]! : tone[(px + py) % 4 === 0 ? 1 : 3]!;
      if (v < 0.12 + lip) return tone[0]!;
      const fold = Math.sin(u * 7 + Math.sin(v * 5) * 1.4) * 0.09 + (v < 0.4 ? Math.sin(u * 17) * 0.13 * (0.4 - v) * 2.5 : 0);
      const weave = (px + py) % 4 === 0 ? -0.05 : (px - py) % 4 === 0 ? 0.05 : 0;
      return ramp(tone, clamp(0.62 - u * 0.36 - (v - 0.4) * 0.42 + fold + weave), px, py, 0.3);
    });
    const pw = textW("willowrig.co", 2) + 18;
    const py0 = y - 72 - lift * 0.7;
    s.plate(x - pw / 2, py0, pw, 38, 3, (px, py) => (py > py0 + 34 || px > x + pw / 2 - 4 ? PAPER[2]! : PAPER[0]!));
    for (let i = 0; i < pw; i += 6) {
      s.rect(x - pw / 2 + 1 + i, py0 + 2, 3, 1, hex("#B5574F"));
      s.rect(x - pw / 2 + 1 + i, py0 + 35, 3, 1, hex("#B5574F"));
    }
  });
  text(l, "willowrig.co", x, y - 65 - lift * 0.7, { k: 2, fill: hex("#2A1740"), align: "center" });
};

export const lantern = (l: Layer, x: number, y: number, on: number, t: number, c: C = GREEN) => {
  obj(l, (s) => {
    s.rect(x - 1, y - 30, 3, 30, hex("#5C3850"));
    s.rect(x - 1, y - 30, 10, 2, hex("#5C3850"));
    s.rect(x + 4, y - 28, 9, 2, hex("#35203F"));
    s.rect(x + 4, y - 26, 9, 11, on > 0.5 ? c : hex("#3E3A66"), 1, on > 0.5 ? 1 : 0);
    s.rect(x + 7, y - 24, 3, 7, on > 0.5 ? CREAM : hex("#2A2750"), 1, on > 0.5 ? 1 : 0);
    s.rect(x + 4, y - 15, 9, 2, hex("#35203F"));
  });
  if (on > 0.5) l.ell(x + 8, y - 21, 12 + Math.sin(t * 0.2), 12 + Math.sin(t * 0.2), (px, py) => (bayer(px, py) > 0.72 ? c : null), 0.6, 0.5);
};

export const flame = (l: Layer, x: number, y: number, t: number, k: number) => {
  const cols = ["#E8402F", "#FF7A2E", "#FFB53C", "#FFE27A", "#FFFBE0"].map(hex);
  l.fill(x - 22 * k, y - 52 * k, x + 22 * k, y + 2, (px, py) => {
    const v = (y - py) / (50 * k);
    const u = (px + 0.5 - x) / (17 * k);
    const n = noise(u * 2.4 + 5, v * 3.4 + t * -0.16 + 100, 3) - 0.5;
    const n2 = noise(u * 5 + 9, v * 6 + t * -0.26 + 100, 4) - 0.5;
    const w = Math.sqrt(clamp(v * 4)) * (1 - v) ** 0.85;
    const d = w * 1.25 - Math.abs(u + n * v * 2.2) - Math.abs(n2) * 0.55 * v;
    if (d < 0.02) return null;
    return cols[Math.min(4, Math.floor(d * 5.2 * (1.15 - v * 0.55)))]!;
  }, 1, 1);
  for (let i = 0; i < 16; i++) {
    const per = 34 + hash(i, 1, 6) * 30;
    const p = ((t + hash(i, 2, 6) * per) % per) / per;
    const px = x + (hash(i, 3, 6) - 0.5) * 26 * k + Math.sin(p * 7 + i) * 7;
    const py = y - 20 * k - p * 90 * k;
    if (p < 0.92) l.rect(px, py, p < 0.4 ? 2 : 1, p < 0.4 ? 2 : 1, p < 0.5 ? cols[3]! : cols[1]!, 1, 1);
  }
};

export const dust = (l: Layer, x: number, y: number, age: number, seed: number, c: C = hex("#D9A99F"), n = 7, spread = 1) => {
  if (age < 0 || age > 20) return;
  const p = age / 20;
  for (let i = 0; i < n; i++) {
    const a = (hash(i, seed, 1) - 0.5) * 2;
    const r = (3.6 + hash(i, seed, 2) * 3.4) * (1 - p) * spread;
    if (r < 0.7) continue;
    const e = 1 - (1 - p) ** 3;
    l.ell(x + a * 26 * e * spread, y - 2 - hash(i, seed, 3) * 12 * e * spread, r, r, (px, py) => (py < y - 4 - 8 * e ? c : mix(c, INK, 0.28)));
  }
};

export const spray = (l: Layer, x: number, y: number, age: number, seed: number, n: number, power: number, c: readonly [C, C] = [SLIME[4]!, SLIME[5]!], glow = 0.5) => {
  if (age < 0) return;
  for (let i = 0; i < n; i++) {
    const vx = (hash(i, seed, 1) - 0.5) * 2 * power * 0.62;
    const vy = -(0.4 + hash(i, seed, 2) * 0.75) * power;
    const px = x + vx * age;
    const py = y + vy * age + 0.26 * age * age;
    if (py > y + 5) continue;
    const r = (1.2 + hash(i, seed, 3) * 3.6) * (1 - Math.min(0.6, age / 70));
    l.ell(px, py, r, r, c[0], 1, glow);
    l.ell(px - r * 0.3, py - r * 0.3, r * 0.45, r * 0.45, c[1], 1, glow);
  }
};

export const bricks = (l: Layer, x0: number, x1: number, y0: number, y1: number, cy: number, tones: readonly C[], seed: number, cw = 22, ch = 12) => {
  const Y = Math.round(cy);
  l.fill(x0, y0, x1, y1, (x, y) => {
    const wy = y + Y;
    const row = Math.floor(wy / ch);
    const off = (row & 1) * (cw / 2) + Math.floor(hash(row, 4, seed) * 5);
    const col = Math.floor((x + off) / cw);
    const lx = x + off - col * cw;
    const ly = wy - row * ch;
    if (lx === 0 || ly === 0) return tones[0]!;
    const id = hash(col, row, seed);
    const chip = noise(x * 0.35, wy * 0.35, seed + 2);
    let v = 0.42 + (id - 0.5) * 0.3 - ((x - x0) / (x1 - x0) - 0.4) * 0.34;
    if (lx === 1 || ly === 1) v += 0.26;
    if (lx === cw - 1 || ly === ch - 1) v -= 0.2;
    if (chip > 0.78) v -= 0.16;
    return ramp(tones, clamp(v), x, y, 0.36);
  });
};
export const WALL = ["#1C1540", "#2D2356", "#43346C", "#614B80", "#8A6A8F", "#C9988F"].map(hex);

export const logo = (l: Layer, x: number, y: number, u: number, c: C) => {
  const W = 11 * u;
  const H = 9 * u;
  const t = Math.max(2, Math.round(u * 1.05));
  l.fill(x, y, x + W, y + H, (px, py) => {
    const a = px - x + 0.5;
    const b = py - y + 0.5;
    const r = u * 1.7;
    const ex = Math.max(r - a, a - (W - r), 0);
    const ey = Math.max(r - b, b - (H - r), 0);
    const d = Math.hypot(ex, ey);
    if (d > r) return null;
    const rim = a < t || b < t || a > W - t || b > H - t || d > r - t;
    const v = b - u * 1.6 - (1 - Math.abs(a - W / 2) / (W / 2)) * u * 3.9;
    return rim || Math.abs(v) < t * 0.62 ? c : null;
  });
  return W;
};
export const brand = (l: Layer, x: number, y: number, k: number, ink: C, mark: C, align: "left" | "center" = "left") => {
  const u = (10 * k + 2) / 9;
  const iw = 11 * u;
  const gap = 4 * k;
  const w = iw + gap + textW("Mailinfra", k);
  const left = Math.round(align === "center" ? x - w / 2 : x);
  logo(l, left, Math.round(y - 1), u, mark);
  text(l, "Mailinfra", left + iw + gap, y, { k, fill: ink });
  return w;
};

const BLUE = ["#142058", "#1D3488", "#2C56C4", "#4B83F0", "#9CC4FF"].map(hex);
export const mailbox = (l: Layer, cx: number, by: number, k: number, t: number, o: { open?: number; leak?: number; flag?: number; rattle?: number }) => {
  const W = 98 * k;
  const H = 188 * k;
  const open = o.open ?? 0;
  const arch = (x: number, y: number, w: number, h: number, px: number, py: number) => {
    const dx = Math.abs(px + 0.5 - x);
    if (dx > w || py > y || py < y - h) return false;
    const r = y - h + w;
    return py >= r || dx * dx + (py + 0.5 - r) ** 2 <= w * w;
  };
  obj(l, (s) => {
    s.fill(cx - W, by - H - 20 * k, cx + W + 26 * k, by, (x, y) => {
      for (let d = 18 * k; d >= 1; d -= 1) {
        if (arch(cx + d, by - d * 0.5, W, H - 6 * k, x, y)) return ramp(BLUE, clamp(0.3 - (y - by + H) / H * 0.2 + (y < by - H + 26 * k ? 0.3 : 0)), x, y, 0.3);
      }
      return null;
    });
  }, { rimA: 0.35 });
  const fl = o.flag ?? 0;
  const fx = cx + W + 9 * k;
  const fy = by - 92 * k;
  const ang = (1 - fl) * 2.8;
  const tip: Pt = [fx + Math.sin(ang) * 54 * k, fy - Math.cos(ang) * 54 * k];
  obj(l, (s) => {
    s.cap(fx, fy, tip[0], tip[1], 2.6 * k, 2.6 * k, CREAM);
    const ux = Math.sin(ang);
    const uy = -Math.cos(ang);
    s.poly(
      [
        [tip[0], tip[1]],
        [tip[0] - uy * 24 * k, tip[1] + ux * 24 * k],
        [tip[0] - uy * 24 * k - ux * 20 * k, tip[1] + ux * 24 * k - uy * 20 * k],
        [tip[0] - ux * 20 * k, tip[1] - uy * 20 * k],
      ],
      RED,
    );
    s.ell(fx, fy, 5 * k, 5 * k, GOLD);
  });
  obj(l, (s) => {
    s.fill(cx - W, by - H, cx + W + 1, by, (x, y) => {
      if (!arch(cx, by, W, H, x, y)) return null;
      const inner = arch(cx, by, W - 5 * k, H - 5 * k, x, y);
      const v = 0.62 - ((x - cx) / W) * 0.24 - ((y - by + H) / H) * 0.2;
      return ramp(BLUE, clamp(inner ? v : v + 0.26), x, y, 0.3);
    });
  });
  const DW = 80 * k;
  const DH = 164 * k;
  const glow = clamp(open * 3);
  l.fill(cx - DW, by - DH, cx + DW + 1, by, (x, y) => (arch(cx, by, DW, DH, x, y) ? (glow > 0.3 ? ramp(["#FFB53C", "#FFD978", "#FFF0B8", "#FFFDF0"].map(hex), clamp(1.15 - Math.hypot(x - cx, (y - by + DH * 0.45) * 0.8) / (DW * 1.25) + Math.sin(t * 0.3) * 0.03), x, y, 0.2) : hex("#0E123A")) : null), 1, glow);
  const rat = o.rattle ? Math.round(Math.sin(t * 2.6) * o.rattle) : 0;
  if (open < 0.5) {
    const sq = Math.cos(open * Math.PI);
    obj(l, (s) => {
      s.fill(cx - DW, by - DH - 4, cx + DW + 6, by + 1, (x, y) => {
        const yy = by - (by - y) / sq;
        if (!arch(cx + rat, by, DW - 2 * k, DH - 2 * k, x, yy)) return null;
        const edge = !arch(cx + rat, by, DW - 8 * k, DH - 8 * k, x, yy);
        const v = 0.7 - ((x - cx) / DW) * 0.24 - ((yy - by + DH) / DH) * 0.24;
        return ramp(BLUE, clamp(edge ? v + 0.16 : v), x, y, 0.3);
      });
    });
    if (sq > 0.9) {
      text(l, "Inbox", cx + rat, by - 122 * k, { k: Math.max(1, Math.round(3 * k)), fill: CREAM, align: "center", depth: 2, side: BLUE[0]!, glow: 0.6 });
      obj(l, (s) => {
        s.ell(cx + rat, by - 62 * k, 9 * k, 9 * k, GOLD);
        s.ell(cx + rat - 2 * k, by - 64 * k, 4 * k, 4 * k, hex("#FFF0B8"));
      });
    }
  } else {
    const len = 34 * k * smooth(0.5, 1, open);
    obj(l, (s) => s.poly([[cx - DW, by], [cx + DW, by], [cx + DW + 12 * k, by + len], [cx - DW - 12 * k, by + len]], (x, y) => ramp(BLUE, clamp(0.9 - (y - by) / 60 - ((x - cx) / DW) * 0.15), x, y, 0.3)));
  }
  const leak = o.leak ?? 0;
  if (leak > 0 && open < 0.1)
    l.fill(cx - DW - 3, by - DH - 3, cx + DW + 4, by, (x, y) => (arch(cx, by, DW + 1, DH + 1, x, y) && !arch(cx + rat, by, DW - (1 + leak * 2.4), DH - (1 + leak * 2.4), x, y) ? hex("#FFE9A0") : null), clamp(leak * 1.4), 1);
};

export const rays = (l: Layer, cx: number, cy: number, t: number, a: number, r0: number, c: C, n = 11) => {
  l.fill(0, 0, LW, LH, (x, y) => {
    const dx = x - cx;
    const dy = y - cy;
    const r = Math.hypot(dx, dy);
    if (r < r0) return null;
    const th = (((Math.atan2(dy, dx) + t * 0.006) / (Math.PI * 2)) * n + n) % 1;
    const w = Math.abs(th - 0.5);
    return w < 0.23 && bayer(x, y) < 0.92 - r / 310 ? c : null;
  }, a, 0.25);
};

export const envelope = (l: Layer, x: number, y: number, rot: number, k: number, tone: C) => {
  const e = baked(`env${tone.join()}`, 34, 24, (s) => {
    s.plate(1, 1, 32, 22, 2, (px, py) => {
      const flap = 13 * (1 - Math.abs(px - 16.5) / 16) + 1;
      return Math.abs(py - flap) < 0.9 ? PAPER[3]! : py < flap ? PAPER[0]! : py > 20 ? PAPER[3]! : PAPER[1]!;
    });
    s.ell(17, 13, 3.4, 3.4, tone);
    s.edge({ outline: INK });
  });
  l.spin(e, x, y, rot, k);
};

export const burst = (l: Layer, x: number, y: number, age: number, seed: number, c: C) => {
  if (age < 0 || age > 44) return;
  const e = 1 - (1 - age / 44) ** 3;
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + hash(i, seed) * 0.2;
    const r = (i % 2 ? 40 : 25) * e;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r + age * age * 0.007;
    if (hash(i, Math.floor(age / 3), seed) < (age / 44) ** 2) continue;
    const u = age < 18 ? 3 : age < 32 ? 2 : 1;
    l.rect(px, py, u, u, i % 3 ? c : CREAM, 1, 1);
    if (age < 26) l.rect(px - Math.cos(a) * 4, py - Math.sin(a) * 4, 1, 1, c, 0.8, 0.8);
  }
};

export const heart = (l: Layer, x: number, y: number, full: boolean) => {
  const rows = [".##..##.", "########", "########", "########", ".######.", "..####..", "...##..."];
  obj(l, (s) =>
    rows.forEach((row, ry) =>
      [...row].forEach((v, rx) => {
        if (v === "#") s.rect(x + rx * 2, y + ry * 2, 2, 2, full ? (ry < 2 && rx < 3 ? hex("#FF9A8A") : ry > 4 ? hex("#A8183C") : RED) : hex("#3A2F5E"));
      }),
    ),
  );
};
