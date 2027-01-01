import type { Line, Placed } from "./type";

export type Box = [number, number, number, number]; // x, y, w, h
type Ring = [number, number][];

/** The closed rings of an SVG path made of M L Q C Z, flattened. */
export const rings = (d: string, steps = 10): Ring[] => {
  const out: Ring[] = [];
  let ring: Ring = [], p: [number, number] = [0, 0];
  for (const m of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const v = (m[2]!.match(/-?[\d.]+(?:e-?\d+)?/g) ?? []).map(Number);
    if (m[1] === "M") { if (ring.length) out.push(ring); ring = [[v[0]!, v[1]!]]; }
    else if (m[1] === "Z") { if (ring.length) out.push(ring); ring = []; continue; }
    else for (let k = 1; k <= (m[1] === "L" ? 1 : steps); k++) {
      const t = m[1] === "L" ? 1 : k / steps, q = 1 - t;
      const at = (i: number) => m[1] === "L" ? v[i]! : m[1] === "Q" ? q * q * p[i]! + 2 * q * t * v[i]! + t * t * v[i + 2]! : q ** 3 * p[i]! + 3 * q * q * t * v[i]! + 3 * q * t * t * v[i + 2]! + t ** 3 * v[i + 4]!;
      ring.push([at(0), at(1)]);
    }
    p = [v[v.length - 2]!, v[v.length - 1]!];
  }
  if (ring.length) out.push(ring);
  return out;
};
const area = (r: Ring) => r.reduce((s, [x, y], i) => { const [u, v] = r[(i + 1) % r.length]!; return s + x * v - u * y; }, 0) / 2;

/** Grid of a letter: 1 ink, 2 enclosed counter, 0 outside. */
const raster = (d: string, x0: number, y0: number, x1: number, y1: number, n = 220) => {
  const u = Math.max(x1 - x0, y1 - y0) / n, W = Math.ceil((x1 - x0) / u) + 2, H = Math.ceil((y1 - y0) / u) + 2;
  const g = new Uint8Array(W * H), rs = rings(d);
  for (let j = 0; j < H; j++) {
    const y = y0 + (j - 0.5) * u, hits: [number, number][] = [];
    for (const r of rs) for (let i = 0; i < r.length; i++) {
      const [ax, ay] = r[i]!, [bx, by] = r[(i + 1) % r.length]!;
      if (ay <= y !== by <= y) hits.push([ax + ((y - ay) / (by - ay)) * (bx - ax), by > ay ? 1 : -1]);
    }
    hits.sort((a, b) => a[0] - b[0]);
    let w = 0, k = 0;
    for (let i = 0; i < W; i++) { const x = x0 + (i - 0.5) * u; while (k < hits.length && hits[k]![0] <= x) w += hits[k++]![1]; if (w) g[j * W + i] = 1; }
  }
  const out = new Uint8Array(W * H), stack = [0];
  while (stack.length) { const c = stack.pop()!; if (out[c] || g[c]) continue; out[c] = 1; const i = c % W; if (i) stack.push(c - 1); if (i < W - 1) stack.push(c + 1); if (c >= W) stack.push(c - W); if (c < W * (H - 1)) stack.push(c + W); }
  for (let c = 0; c < g.length; c++) if (!g[c] && !out[c]) g[c] = 2;
  return { g, W, H, u };
};

const memo = new Map<string, Box | null>();
/** The largest upright 9 by 16 place inside a letter: in its stroke, or in its closed counter. In the coordinates of the line (baseline 0). null when the letter has no closed counter. */
export const holeIn = (line: Line, letter: number, into: "stroke" | "counter", ratio = 9 / 16): Box | null => {
  const p = line.glyphs[letter];
  if (!p) throw new Error(`letter ${letter} of ${line.glyphs.length}: letters count from 0, spaces left out`);
  const key = p.d + into + ratio;
  let hit = memo.get(key);
  if (hit === undefined) {
    const bx0 = p.x0 - p.x, { g, W, H, u } = raster(p.d, bx0, p.y0, p.x1 - p.x, p.y1), want = into === "stroke" ? 1 : 2;
    const sum = new Int32Array((W + 1) * (H + 1));
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) sum[(j + 1) * (W + 1) + i + 1] = (g[j * W + i] === want ? 1 : 0) + sum[j * (W + 1) + i + 1]! + sum[(j + 1) * (W + 1) + i]! - sum[j * (W + 1) + i]!;
    let best = 0, box: Box | null = null, off = 1e9;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      for (let w = Math.max(3, best); ; w++) {
        const h = Math.ceil(w / ratio);
        if (i + w > W || j + h > H || sum[(j + h) * (W + 1) + i + w]! - sum[j * (W + 1) + i + w]! - sum[(j + h) * (W + 1) + i]! + sum[j * (W + 1) + i]! < w * h) break;
        const c = Math.abs(j + h / 2 - H / 2);           // of places equally large take the one nearest the middle
        if (w > best || c < off) { best = w; off = c; box = [bx0 + (i - 0.5) * u, p.y0 + (j - 0.5) * u, (w - 1) * u, (w - 1) * u / ratio]; }
      }
    }
    memo.set(key, (hit = box));
  }
  return hit && [hit[0] + p.x, hit[1], hit[2], hit[3]];
};

/** The path of the closed counters of a letter only (x from the letter's own origin). */
export const counters = (p: Placed) => {
  const parts = p.d.split("Z").filter(Boolean).map((s) => s + "Z");
  const a = parts.map((s) => area(rings(s)[0]!));
  const big = a.reduce((m, v) => (Math.abs(v) > Math.abs(m) ? v : m), 0);
  return parts.filter((_, i) => Math.sign(a[i]!) !== Math.sign(big)).join("");
};
