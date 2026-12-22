export const GRID = 128;

export type Ramp = { line: string; deep: string; shade: string; base: string; light: string };

const parsed = new Map<string, [number, number, number]>();
const rgb = (hex: string) => {
  let c = parsed.get(hex);
  if (!c) {
    const n = parseInt(hex.slice(1), 16);
    c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    parsed.set(hex, c);
  }
  return c;
};

export const mix = (a: string, b: string, k: number) => {
  const [r0, g0, b0] = rgb(a);
  const [r1, g1, b1] = rgb(b);
  const h = (x: number, y: number) => Math.round(x + (y - x) * k).toString(16).padStart(2, "0");
  return `#${h(r0, r1)}${h(g0, g1)}${h(b0, b1)}`;
};

export const mixRamp = (a: Ramp, b: Ramp, k: number): Ramp => ({ line: mix(a.line, b.line, k), deep: mix(a.deep, b.deep, k), shade: mix(a.shade, b.shade, k), base: mix(a.base, b.base, k), light: mix(a.light, b.light, k) });

export const hash = (i: number, s = 0) => {
  let h = Math.imul(i + 1, 374761393) + Math.imul(s + 7, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

export class Px {
  d = new Uint8Array(GRID * GRID * 4);

  clear() {
    this.d.fill(0);
  }

  set(x: number, y: number, hex: string, a = 1) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= GRID || y >= GRID || a <= 0) return;
    const i = (y * GRID + x) * 4;
    const [r, g, b] = rgb(hex);
    const d = this.d;
    const under = d[i + 3]! / 255;
    const out = a + under * (1 - a);
    d[i] = (r * a + d[i]! * under * (1 - a)) / out;
    d[i + 1] = (g * a + d[i + 1]! * under * (1 - a)) / out;
    d[i + 2] = (b * a + d[i + 2]! * under * (1 - a)) / out;
    d[i + 3] = out * 255;
  }

  rect(x: number, y: number, w: number, h: number, hex: string, a = 1) {
    x = Math.round(x);
    y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) this.set(x + i, y + j, hex, a);
  }

  panel(x: number, y: number, w: number, h: number, hex: string, cut = 2, a = 1) {
    x = Math.round(x);
    y = Math.round(y);
    w = Math.round(w);
    h = Math.round(h);
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const inset = e < cut ? cut - e : 0;
      for (let i = inset; i < w - inset; i++) this.set(x + i, y + j, hex, a);
    }
  }

  art(rows: string[], x: number, y: number, colors: Record<string, string>, s = 1, flip = false) {
    x = Math.round(x);
    y = Math.round(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = colors[row[flip ? row.length - 1 - i : i]!];
        if (c) this.rect(x + i * s, y + j * s, s, s, c);
      }
    });
  }

  shiftRows(offset: (y: number) => number) {
    const src = this.d.slice();
    for (let y = 0; y < GRID; y++) {
      const o = Math.round(offset(y));
      if (!o) continue;
      for (let x = 0; x < GRID; x++) {
        const from = (y * GRID + ((x - o + GRID * 4) % GRID)) * 4;
        const to = (y * GRID + x) * 4;
        for (let k = 0; k < 4; k++) this.d[to + k] = src[from + k]!;
      }
    }
  }
}

const GLYPHS: Record<string, string[]> = {
  a: ["", "", ".##.", "...#", ".###", "#..#", ".###"],
  b: ["#...", "#...", "###.", "#..#", "#..#", "#..#", "###."],
  c: ["", "", ".###", "#...", "#...", "#...", ".###"],
  d: ["...#", "...#", ".###", "#..#", "#..#", "#..#", ".###"],
  e: ["", "", ".##.", "#..#", "####", "#...", ".###"],
  f: [".##", "#..", "###", "#..", "#..", "#..", "#.."],
  g: ["", "", ".###", "#..#", "#..#", "#..#", ".###", "...#", ".##."],
  h: ["#...", "#...", "###.", "#..#", "#..#", "#..#", "#..#"],
  i: ["#", ".", "#", "#", "#", "#", "#"],
  j: [".#", "..", ".#", ".#", ".#", ".#", ".#", ".#", "#."],
  k: ["#...", "#...", "#..#", "#.#.", "##..", "#.#.", "#..#"],
  l: ["#", "#", "#", "#", "#", "#", "#"],
  m: ["", "", "####.", "#.#.#", "#.#.#", "#.#.#", "#.#.#"],
  n: ["", "", "###.", "#..#", "#..#", "#..#", "#..#"],
  o: ["", "", ".##.", "#..#", "#..#", "#..#", ".##."],
  p: ["", "", "###.", "#..#", "#..#", "#..#", "###.", "#...", "#..."],
  r: ["", "", "#.#", "##.", "#..", "#..", "#.."],
  s: ["", "", ".###", "#...", ".##.", "...#", "###."],
  t: [".#.", ".#.", "###", ".#.", ".#.", ".#.", ".##"],
  u: ["", "", "#..#", "#..#", "#..#", "#..#", ".###"],
  v: ["", "", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  w: ["", "", "#...#", "#.#.#", "#.#.#", "#.#.#", ".#.#."],
  x: ["", "", "#..#", "#..#", ".##.", "#..#", "#..#"],
  y: ["", "", "#..#", "#..#", "#..#", "#..#", ".###", "...#", ".##."],
  z: ["", "", "####", "...#", ".##.", "#...", "####"],
  A: [".##.", "#..#", "#..#", "####", "#..#", "#..#", "#..#"],
  F: ["####", "#...", "#...", "###.", "#...", "#...", "#..."],
  H: ["#..#", "#..#", "#..#", "####", "#..#", "#..#", "#..#"],
  I: ["###", ".#.", ".#.", ".#.", ".#.", ".#.", "###"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "#.#.#", "#.#.#", "#..##", "#...#", "#...#"],
  P: ["###.", "#..#", "#..#", "###.", "#...", "#...", "#..."],
  S: [".###", "#...", "#...", ".##.", "...#", "...#", "###."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  Z: ["####", "...#", "..#.", "..#.", ".#..", "#...", "####"],
  ".": ["", "", "", "", "", "", "#"],
  ",": ["", "", "", "", "", ".#", ".#", "#."],
  "?": [".##.", "#..#", "...#", "..#.", "..#.", "....", "..#."],
  "!": ["#", "#", "#", "#", "#", ".", "#"],
  "-": ["", "", "", "###"],
  " ": [".."],
};

const ROWS = 9;
const glyphCache = new Map<string, boolean[][]>();

const twice = (m: boolean[][]) => {
  const h = m.length;
  const w = m[0]!.length;
  const at = (x: number, y: number) => (y >= 0 && y < h && x >= 0 && x < w ? m[y]![x]! : false);
  const out = Array.from({ length: h * 2 }, () => new Array<boolean>(w * 2).fill(false));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = at(x, y);
      const [a, b, c, d] = [at(x, y - 1), at(x + 1, y), at(x - 1, y), at(x, y + 1)];
      out[y * 2]![x * 2] = c === a && c !== d && a !== b ? a : p;
      out[y * 2]![x * 2 + 1] = a === b && a !== c && b !== d ? b : p;
      out[y * 2 + 1]![x * 2] = d === c && d !== b && c !== a ? c : p;
      out[y * 2 + 1]![x * 2 + 1] = b === d && b !== a && d !== c ? d : p;
    }
  }
  return out;
};

const glyph = (ch: string, s: number, bold: number) => {
  const key = `${ch}${s}${bold}`;
  let g = glyphCache.get(key);
  if (!g) {
    const rows = GLYPHS[ch];
    if (!rows) throw new Error(`no glyph ${ch}`);
    const w = Math.max(...rows.map((r) => r.length));
    let m = Array.from({ length: ROWS }, (_, y) => Array.from({ length: w }, (_, x) => rows[y]?.[x] === "#"));
    for (let k = s; k > 1; k /= 2) m = twice(m);
    if (bold) m = m.map((row) => Array.from({ length: row.length + bold }, (_, x) => Array.from({ length: bold + 1 }, (_, b) => row[x - b] ?? false).some(Boolean)));
    g = m;
    glyphCache.set(key, g);
  }
  return g;
};

export type TextOpts = { s?: 1 | 2 | 4; bold?: number; gap?: number };

export const textWidth = (str: string, { s = 1, bold = 0, gap = s }: TextOpts = {}) => [...str].reduce((m, ch) => m + glyph(ch, s, ch === " " ? 0 : bold)[0]!.length + gap, -gap);

export const text = (px: Px, str: string, x: number, y: number, hex: string, o: TextOpts = {}) => {
  const { s = 1, bold = 0, gap = s } = o;
  let cx = Math.round(x);
  for (const ch of str) {
    const g = glyph(ch, s, ch === " " ? 0 : bold);
    g.forEach((row, j) => row.forEach((on, i) => on && px.set(cx + i, Math.round(y) + j, hex)));
    cx += g[0]!.length + gap;
  }
};

export const centred = (px: Px, str: string, cx: number, y: number, hex: string, o: TextOpts = {}) => text(px, str, Math.round(cx - textWidth(str, o) / 2), y, hex, o);

export const slab = (px: Px, str: string, x: number, y: number, sx: number, sy: number, gap: number, hex: string) => {
  let cx = Math.round(x);
  for (const ch of str) {
    const rows = GLYPHS[ch]!;
    const w = Math.max(...rows.map((r) => r.length));
    rows.forEach((r, j) => [...r].forEach((c, i) => c === "#" && px.rect(cx + i * sx, y + j * sy, sx, sy, hex)));
    cx += w * sx + gap;
  }
};

export const slabWidth = (str: string, sx: number, gap: number) => [...str].reduce((m, ch) => m + Math.max(...GLYPHS[ch]!.map((r) => r.length)) * sx + gap, -gap);

export const blob = (px: Px, cx: number, cy: number, rx: number, ry: number, ramp: Ramp, o: { p?: number; pear?: number; flat?: boolean } = {}) => {
  const { p = 2.2, pear = 0, flat = false } = o;
  const limit = 1 - 0.8 / Math.min(rx, ry);
  const inside = (x: number, y: number) => {
    const ny = (y - cy) / ry;
    const nx = (x - cx) / (rx * (1 + pear * ny));
    return Math.abs(nx) ** p + Math.abs(ny) ** p <= limit;
  };
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx * 1.3); x <= Math.ceil(cx + rx * 1.3); x++) {
      if (!inside(x, y)) continue;
      if (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)) {
        px.set(x, y, ramp.line);
        continue;
      }
      const ny = (y - cy) / ry;
      const nx = (x - cx) / (rx * (1 + pear * ny));
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const l = -0.5 * nx - 0.62 * ny + 0.6 * nz;
      px.set(x, y, flat ? ramp.base : l > 0.93 ? ramp.light : l > 0.34 ? ramp.base : l > 0.02 ? ramp.shade : ramp.deep);
    }
  }
};

export const RAMP: Record<"well" | "sick" | "blue" | "violet" | "pink" | "egg", Ramp> = {
  well: { line: "#4B2212", deep: "#C2541C", shade: "#E8772A", base: "#FF9F3D", light: "#FFCB7D" },
  sick: { line: "#1E3812", deep: "#4A7A1C", shade: "#689C27", base: "#8FC23A", light: "#C6E46E" },
  blue: { line: "#12305F", deep: "#2A62C4", shade: "#3F83E6", base: "#62A8FF", light: "#B0D8FF" },
  violet: { line: "#33205F", deep: "#6A43BE", shade: "#8760DD", base: "#A986F5", light: "#D8C6FF" },
  pink: { line: "#5C1A3C", deep: "#C23F7C", shade: "#E3609B", base: "#FF8BBB", light: "#FFC9DF" },
  egg: { line: "#5A4632", deep: "#C9B08A", shade: "#E4D0AC", base: "#FAEFD6", light: "#FFFFFF" },
};

const EYE = {
  open: ["..###..", ".#####.", "##WW###", "##WW###", "#######", "#######", "##bbb##", ".#bWb#.", "..###.."],
  wide: [".WWWWW.", "WWWWWWW", "WW#W#WW", "W#WW##W", "W#####W", "W#####W", "WW###WW", "WWWWWWW", ".WWWWW."],
  sad: ["..###..", ".#####.", "##WW###", "##WW##W", "#####W#", "#######", "#WbbbW#", ".#WWW#.", "..###.."],
  blink: ["", "", "", "", "", "#.....#", ".#####.", "", ""],
  happy: ["", "", "", "..###..", ".#####.", "##...##", "#.....#", "", ""],
  closed: ["", "", "", "", "#.....#", "##...##", ".#####.", "..###..", ""],
  cross: ["", "##...##", ".##.##.", "..###..", "..###..", ".##.##.", "##...##", "", ""],
  dizzy: ["..###..", ".#...#.", "#..#..#", "#.#.#.#", "#.#..##", "#..##..", ".#....#", "..####.", ""],
} as const;

const MOUTH = {
  smile: ["", "#...#...#", ".#.#.#.#.", "..#...#..", "", ""],
  open: ["#########", "#rrrrrrr#", ".#rrrrr#.", ".#rtttr#.", "..#ttt#..", "...###..."],
  gulp: ["..#####..", ".#rrrrr#.", "#rrrrrrr#", "#rrtttrr#", ".#ttttt#.", "..#####.."],
  chew: ["", "..#####..", ".#.....#.", "..#####..", "", ""],
  frown: ["", "..#####..", ".#.....#.", "#.......#", "", ""],
  wavy: ["", ".##...##.", "#..#.#..#", "....#....", "", ""],
  wail: ["..#####..", ".#rrrrr#.", "#rrrrrrr#", "#rrrrrrr#", "#rtttttr#", ".#######."],
  tiny: ["", "", "...###...", "", "", ""],
} as const;

export const HEART = [".##..##.", "########", "########", "########", ".######.", "..####..", "...##..."];
export const SPARK = ["...#...", "...#...", "..###..", "#######", "..###..", "...#...", "...#..."];
export const TICK = [".......#", "......##", "#....##.", "##..##..", ".####...", "..##...."];
export const MOON = ["...####.....", ".####.......", ".###........", "####........", "####........", "####........", "#####......#", ".######..##.", ".##########.", "...######..."];

const doubled = new Map<readonly string[], string[]>();
const double = (art: readonly string[]) => {
  let big = doubled.get(art);
  if (!big) {
    const w = Math.max(...art.map((r) => r.length));
    const at = (x: number, y: number) => art[y]?.[x] ?? ".";
    big = art.flatMap((_, y) => {
      let up = "";
      let dn = "";
      for (let x = 0; x < w; x++) {
        const p = at(x, y);
        const [a, b, c, d] = [at(x, y - 1), at(x + 1, y), at(x - 1, y), at(x, y + 1)];
        up += (c === a && c !== d && a !== b ? a : p) + (a === b && a !== c && b !== d ? b : p);
        dn += (d === c && d !== b && c !== a ? c : p) + (b === d && b !== a && d !== c ? d : p);
      }
      return [up, dn];
    });
    doubled.set(art, big);
  }
  return big;
};

export type Eyes = keyof typeof EYE;
export type Mouth = keyof typeof MOUTH;

export type PetPose = {
  x: number;
  y: number;
  w: number;
  h: number;
  sick?: number;
  eyes?: Eyes;
  mouth?: Mouth;
  look?: [number, number];
  arms?: "down" | "up" | "belly" | "out";
  hop?: number;
  tag?: boolean;
  blush?: boolean;
  puff?: number;
  headOnly?: boolean;
};

export const pet = (px: Px, o: PetPose) => {
  const { x, y, w, h, sick = 0, eyes = "open", mouth = "smile", look = [0, 0], arms = "down", hop = 0, tag = true, blush = true, puff = 0, headOnly = false } = o;
  const ramp = mixRamp(RAMP.well, RAMP.sick, sick);
  const belly = mix("#FFE8C2", "#E4F2AE", sick);
  const floor = y;
  const foot = y - hop;
  const cy = foot - 3 - h / 2;
  const top = cy - h / 2;
  const rx = w / 2;
  const span = (yy: number) => {
    const ny = (yy - cy) / (h / 2);
    return rx * (1 + 0.1 * ny) * Math.max(0, 1 - Math.abs(ny) ** 2.35) ** (1 / 2.35);
  };
  if (!headOnly) {
    const sw = rx * (hop > 3 ? 0.72 : 0.94);
    for (let i = -sw; i <= sw; i++) for (let j = -2; j <= 2; j++) if ((i / sw) ** 2 + (j / 2.6) ** 2 <= 1) px.set(x + i, floor + j, "#2A2A3A", 0.34);
    blob(px, x + rx * 0.98, foot - h * 0.24, 7, 6, ramp);
    for (const s of [-1, 1]) blob(px, x + s * w * 0.25, foot - 2, Math.min(12, w * 0.15), 5, ramp, { p: 2.6 });
  }
  for (const s of [-1, 1]) {
    const ex = x + s * w * 0.31;
    const ey = top + h * 0.09;
    const er = Math.min(13, 6 + w * 0.08);
    blob(px, ex, ey, er, er, ramp);
    blob(px, ex, ey + 1, er - 4, er - 4, { ...ramp, line: ramp.shade, base: mix("#FFB9A0", "#D3E88C", sick), light: mix("#FFB9A0", "#D3E88C", sick), shade: mix("#F79A85", "#B6D266", sick), deep: mix("#F79A85", "#B6D266", sick) });
  }
  blob(px, x, cy, rx, h / 2, ramp, { p: 2.35, pear: 0.1 });
  px.art([".####..", "##..##.", ".....##", "..#..##", "..####."], x - 4, top - 4, { "#": ramp.line });
  if (!headOnly) {
    const by = foot - 3 - h * 0.22;
    for (let j = -h * 0.24; j <= h * 0.17; j++) {
      const r = w * 0.3 * Math.sqrt(Math.max(0, 1 - (j / (h * 0.25)) ** 2));
      for (let i = -r; i <= r; i++) px.set(x + i, by + j, belly);
    }
  }
  const cyy = Math.round(top + h * 0.61);
  if (tag) {
    const r0 = Math.floor(span(cyy)) - 1;
    for (let i = -r0; i <= r0; i++) {
      const sag = Math.round((1 - (i / r0) ** 2) * 4);
      for (let j = 0; j < 5; j++) px.set(x + i, cyy + sag + j - 2, j === 0 ? "#7FB0FF" : j === 4 ? "#1D3F9E" : "#2F66E0");
    }
  }
  const arm = Math.min(9, w * 0.12);
  if (!headOnly) {
    for (const s of [-1, 1]) {
      const spot: Record<string, [number, number]> = { down: [0.94, 0.66], up: [0.98, 0.34], belly: [0.7, 0.76], out: [1.04, 0.52] };
      const [ax, ay] = spot[arms]!;
      blob(px, x + s * rx * ax, top + h * ay, arm * 0.72, arm, ramp);
    }
  }
  if (tag) {
    const tw = textWidth("willowrig.co") + 8;
    const tx = Math.round(x - tw / 2);
    const ty = cyy + 6;
    px.rect(x - 1, ty - 3, 3, 3, "#C98A12");
    px.panel(tx, ty, tw, 15, "#5B3A05", 2);
    px.panel(tx + 1, ty + 1, tw - 2, 13, "#FFD766", 2);
    px.rect(tx + 3, ty + 1, tw - 6, 1, "#FFF1B8");
    text(px, "willowrig.co", tx + 4, ty + 3, "#2A1A05");
  }
  const k = w >= 48 ? 2 : 1;
  const fy = Math.round(top + h * (k === 2 ? 0.17 : 0.27));
  const gap = Math.round(k === 2 ? Math.min(25, Math.max(14, w * 0.27)) : Math.max(6, w * 0.22));
  const ink = mix("#2B1220", "#16240E", sick);
  const colors = { "#": ink, W: "#FFFFFF", b: mix("#7A4A86", "#4E7A3A", sick) };
  const draw = (art: readonly string[], ax: number, ay: number, flip = false) => px.art(k === 2 ? double(art) : [...art], ax, ay, { ...colors, r: "#8E1F33", t: "#FF7F8E" }, 1, flip);
  const [lx, ly] = [look[0] * k, look[1] * k];
  for (const s of [-1, 1]) draw(EYE[eyes], x + s * gap - Math.floor(3.5 * k) + lx, fy + ly, eyes === "sad" && s > 0);
  if (eyes === "sad") {
    draw(["...##", ".##..", "#...."], x - gap - 4 * k + lx, fy - 4 * k + 2 + ly);
    draw(["##...", "..##.", "....#"], x + gap - k + lx, fy - 4 * k + 2 + ly);
  }
  draw(MOUTH[mouth], x - Math.floor(4.5 * k) + lx, fy + (k === 2 ? 14 : 9) + ly);
  if (w >= 48 && (blush || puff)) {
    const c = mix("#FF7A5C", "#5E9A24", sick);
    for (const s of [-1, 1]) {
      const r = 3 + puff;
      for (let i = -r; i <= r; i++) for (let j = -2 - puff / 2; j <= 2 + puff / 2; j++) if ((i / (r + 0.5)) ** 2 + (j / (2.5 + puff / 2)) ** 2 <= 1) px.set(x + s * (gap + (k === 2 ? 9 : 8) + puff / 2) + i, fy + (k === 2 ? 20 : 11) + j, c);
    }
  }
  return { top, faceY: fy, mouthY: fy + (k === 2 ? 20 : 12), gap };
};

export const chick = (px: Px, x: number, y: number, size: number, ramp: Ramp, o: { eyes?: "open" | "blink" | "happy"; wings?: boolean; hop?: number; flip?: boolean; step?: number } = {}) => {
  const { eyes = "open", wings = false, hop = 0, flip = false, step = 0 } = o;
  const r = size / 2;
  const foot = y - hop;
  const dir = flip ? -1 : 1;
  for (let i = -r * 0.8; i <= r * 0.8; i++) px.set(x + i, y + 1, "#2A2A3A", 0.36);
  for (const s of [-1, 1]) {
    const lift = step && s === step ? 2 : 0;
    px.rect(x + s * r * 0.4 - 1, foot - 2 - lift, 2, 3, "#E07A14");
    px.rect(x + s * r * 0.4 - 1 + dir, foot - lift, 3, 1, "#E07A14");
  }
  blob(px, x - dir * r * 0.95, foot - r * 1.05, r * 0.32, r * 0.26, ramp);
  blob(px, x, foot - 2 - r * 0.94, r, r * 0.94, ramp, { pear: 0.1, p: 2.3 });
  px.art([".#.#", "##.#", ".##."], x - 2, foot - 2 - r * 1.88 - 2, { "#": ramp.line });
  for (const s of [-1, 1]) blob(px, x + s * r * 0.96, foot - 2 - r * (wings ? 1.1 : 0.72), Math.max(2, r * 0.26), Math.max(3, r * 0.4), ramp);
  const ey = Math.round(foot - 2 - r * 1.22);
  const g = Math.max(3, Math.round(r * 0.42));
  const big = size >= 20;
  if (size >= 40) {
    const art = eyes === "happy" ? double(EYE.happy) : double(eyes === "open" ? ["..##..", ".####.", ".WW##.", ".WW##.", ".####.", "..##.."] : [".....", ".....", ".....", "#####"]);
    for (const s of [-1, 1]) px.art(art, x + s * g - 6 + dir * 4, ey - 6, { "#": "#231018", W: "#FFFFFF" });
    px.art(double([".OOO.", "OoooO", "OoooO", ".OOO.", "..O.."]), x - 5 + dir * 7, ey + 5, { O: "#E07A14", o: "#FFB340" });
    return;
  }
  for (const s of [-1, 1]) {
    const ex = Math.round(x + s * g + dir);
    if (eyes === "open") {
      px.rect(ex - 1, ey - (big ? 1 : 0), big ? 3 : 2, big ? 4 : 3, "#231018");
      px.set(ex - 1, ey - (big ? 1 : 0), "#FFFFFF");
    } else if (eyes === "happy") {
      px.art([".#.", "#.#"], ex - 1, ey, { "#": "#231018" });
    } else px.rect(ex - 1, ey + 1, 3, 1, "#231018");
  }
  px.art(big ? [".OOO.", "OoooO", ".OOO.", "..O.."] : ["OOO", ".O."], x - (big ? 2 : 1) + dir, ey + (big ? 3 : 2), { O: "#E07A14", o: "#FFB340" });
};

export const egg = (px: Px, x: number, y: number, h: number, spots: string, tilt = 0, crack = 0) => {
  const ry = h / 2;
  const rx = h * 0.4;
  const cx = x + tilt;
  for (let i = -rx; i <= rx; i++) px.set(x + i, y + 1, "#2A2A3A", 0.36);
  blob(px, cx, y - ry, rx, ry, RAMP.egg, { pear: 0.14 });
  for (const [sx, sy, r] of [[-0.45, -0.2, 2.4], [0.3, -0.5, 1.8], [0.45, 0.28, 2.6], [-0.2, 0.5, 2.1], [0, 0, 1.4]] as const) {
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (i * i + j * j <= r * r) px.set(cx + sx * rx + i, y - ry + sy * ry + j, spots);
  }
  if (crack > 0) {
    const n = Math.round(crack * rx);
    for (let i = -n; i <= n; i++) px.set(cx + i, y - ry + (Math.abs(((i + 40) % 4) - 2) - 1) * 1.5, RAMP.egg.line);
  }
};

export const envelope = (px: Px, cx: number, cy: number, w: number, h: number, a = 0, o: { paper?: string; line?: string; seal?: string } = {}) => {
  const { paper = "#FFF6E3", line = "#4A3326", seal = "#E23B32" } = o;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const R = Math.ceil(Math.hypot(w, h) / 2) + 1;
  const shade = mix(paper, line, 0.2);
  const light = mix(paper, "#FFFFFF", 0.6);
  for (let j = -R; j <= R; j++) {
    for (let i = -R; i <= R; i++) {
      const lx = i * c + j * s;
      const ly = -i * s + j * c;
      if (Math.abs(lx) > w / 2 || Math.abs(ly) > h / 2) continue;
      const edge = Math.min(w / 2 - Math.abs(lx), h / 2 - Math.abs(ly));
      const flap = -h / 2 + (1 - Math.abs(lx) / (w / 2)) * h * 0.64;
      let hex = ly < flap ? light : ly > h * 0.3 ? shade : paper;
      if (Math.abs(ly - flap) < 0.75) hex = mix(paper, line, 0.62);
      if (edge < 1) hex = line;
      if (Math.hypot(lx, ly - h * 0.12) < Math.min(2.4, h * 0.17)) hex = seal;
      px.set(cx + i, cy + j, hex);
    }
  }
};

export type Lie = { x: number; y: number; a: number };

export const heap = (count: number, seed: number, floor: number, pick: (r: number) => number): Lie[] => {
  const height = new Array<number>(GRID + 40).fill(floor);
  return Array.from({ length: count }, (_, i) => {
    const x = Math.round(pick(hash(i, seed)));
    const from = Math.max(0, x + 20 - 8);
    const span = height.slice(from, from + 17);
    const y = Math.round(span.reduce((m, v) => m + v, 0) / span.length) - 6;
    for (let k = from; k < from + 17 && k < height.length; k++) height[k] = y - 1;
    return { x, y, a: (hash(i, seed + 1) - 0.5) * 0.9 };
  });
};
