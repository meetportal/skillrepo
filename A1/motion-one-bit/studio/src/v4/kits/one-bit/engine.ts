import { BLUE } from "./blue";
import { clamp, CURVES, lin, mix } from "./ease";
import { shapeOf, setLine } from "./type";
import type { Body, Field, Film, Key, Lamp, Law, Pose, Print, Scene, Sun, Text, View } from "./types";

export const W = 1080, H = 1920;
export const CELLS = [6, 8, 10, 12, 15, 20, 24, 30, 40, 60];
const RAD = Math.PI / 180;

/** Value of a list of keys at a frame. */
export const keyed = <T extends object>(keys: Key<T>[] | undefined, base: T, f: number): T => {
  const out = { ...base } as Record<string, number>;
  (keys ?? []).forEach((k, i) => {
    if (i && f < k.at) return;
    const t = i === 0 || !k.len ? 1 : CURVES[k.curve ?? "glide"](f, k.at, k.len);
    for (const [q, v] of Object.entries(k)) if (q in base) out[q] = mix(out[q]!, v as number, t);
  });
  return out as T;
};
export const poseOf = (b: Body, f: number): Pose => {
  const p: Pose = { x: b.x ?? 0, y: b.y ?? 0, z: b.z ?? 0, turn: b.turn ?? 0, lean: b.lean ?? 0, tip: b.tip ?? 0, s: b.s ?? 1 };
  for (const k of b.move ?? []) {
    if (f < k.at) continue;
    const t = k.len ? CURVES[k.curve ?? "glide"](f, k.at, k.len) : 1;
    for (const q of ["x", "y", "z", "turn", "lean", "tip", "s"] as const) if (k[q] !== undefined) p[q] = mix(p[q], k[q]!, t);
    if (k.arc && k.len) { const u = lin(f, k.at, k.at + k.len); p.y += 4 * k.arc * u * (1 - u); }
  }
  return p;
};
const SUN: Sun = { az: -50, el: 40, power: 1, amb: 0.04 }, LAMP: Lamp = { x: 0, y: 600, z: -400, reach: 1e6, power: 1, amb: 0.04 };

// ---------------------------------------------------------------- the laws: a fixed number for every place of the grid
const blue = Uint8Array.from(atob(BLUE), (c) => c.charCodeAt(0));
const bayer = (x: number, y: number) => { let v = 0; for (let b = 0; b < 3; b++) { const i = (x >> b) & 1, j = (y >> b) & 1; v |= (((i ^ j) << 1) | j) << (2 * (2 - b)); } return (v + 0.5) / 64; };
const FAT = [24, 10, 12, 26, 35, 47, 49, 37, 8, 0, 2, 14, 45, 59, 61, 51, 22, 6, 4, 16, 43, 57, 63, 53, 30, 20, 18, 28, 33, 41, 55, 39, 34, 46, 48, 36, 25, 11, 13, 27, 44, 58, 60, 50, 9, 1, 3, 15, 42, 56, 62, 52, 23, 7, 5, 17, 32, 40, 54, 38, 31, 21, 19, 29];
const m8 = (v: number) => v & 7;
/** When a place is filled: it holds ink as soon as the shade there is greater than this. */
export const threshold = (law: Law, x: number, y: number) => {
  if (law === "blue" || law === "diffuse") return (blue[(y & 63) * 64 + (x & 63)]! + 0.5) / 256;
  if (law === "lines") { const u = (((x + y) % 6) + 6) % 6, r = [0, 3, 5, 4, 2, 1][u]!; return (r + 0.15 + 0.7 * bayer(m8(x * 3), m8(y))) / 6; }
  if (law === "cluster") return (FAT[m8(y) * 8 + m8(x)]! + 0.5) / 64;
  return bayer(m8(x), m8(y));
};

// ---------------------------------------------------------------- bodies as distance fields, foot at 0,0,0, front to the viewer (-z)
type Sdf = (x: number, y: number, z: number) => number;
type Built = { sdf: Sdf; /** middle and radius of the ball round it */ cy: number; rad: number; front?: (x: number, y: number) => number; back?: (x: number, y: number) => number; fz: number };
const poly = (p: [number, number][]) => (x: number, y: number) => {
  let d = 1e18, s = 1;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const ax = p[i]![0], ay = p[i]![1], bx = p[j]![0], by = p[j]![1], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay;
    const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey)), qx = wx - ex * t, qy = wy - ey * t;
    d = Math.min(d, qx * qx + qy * qy);
    const a = y >= ay, b = y < by, c = ex * wy > ey * wx;
    if ((a && b && c) || (!a && !b && !c)) s = -s;
  }
  return s * Math.sqrt(d);
};
const slab = (flat: (x: number, y: number) => number, half: number): Sdf => (x, y, z) => { const a = flat(x, y), b = Math.abs(z) - half; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)); };
export const slopeAngle = (w: number, h: number) => Math.atan2(h, Math.abs(w)) / RAD;
export const stepPoints = (n: number, w: number, h: number): [number, number][] => {
  const q = Math.abs(w), p: [number, number][] = [[-q / 2, 0]];
  for (let i = 0; i < n; i++) p.push([-q / 2 + (q * i) / n, (h * (i + 1)) / n], [-q / 2 + (q * (i + 1)) / n, (h * (i + 1)) / n]);
  p.push([q / 2, 0]);
  return w < 0 ? p.map(([x, y]) => [-x, y]) : p;
};
const built = new Map<string, Built>();
const seg = (x: number, y: number, ax: number, ay: number, bx: number, by: number) => { const ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)); return Math.hypot(x - ax - ex * t, y - ay - ey * t); };
const printed = (p: Print | undefined, w: number, h: number, face: string, cell: number) => {
  if (!p) return undefined;
  if (p.flap) return (x: number, y: number) => Math.min(seg(x, y, -w / 2, h, 0, h * 0.42), seg(x, y, w / 2, h, 0, h * 0.42)) - cell * 0.75;
  const rows = (p.say ?? "").split("|"), size = p.size ?? h * 0.34, lead = size * (p.lead ?? 1.35), at = (p.y ?? (h - size - lead * (rows.length - 1)) / 2) + lead * (rows.length - 1);
  const s = rows.map((r) => shapeOf(r, p.face ?? face, size, p.track));
  return (x: number, y: number) => { let d = 1e9; for (let i = 0; i < s.length; i++) d = Math.min(d, s[i]!.at(x, y - at + i * lead)); return d; };
};
export const build = (b: Body, face: string, cell: number, ct = 1): Built => {
  const key = JSON.stringify({ ...b, color: 0, move: 0, x: 0, y: 0, z: 0, turn: 0, lean: 0, tip: 0, albedo: 0, level: 0, from: 0, to: 0 }) + face + cell + ct, had = built.get(key);
  if (had) return had;
  let o: Built;
  switch (b.kind) {
    case "ball": o = { sdf: (x, y, z) => Math.hypot(x, y - b.r, z) - b.r, cy: b.r, rad: b.r, fz: -b.r }; break;
    case "dome": o = { sdf: (x, y, z) => Math.max(Math.hypot(x, y, z) - b.r, -y), cy: 0, rad: b.r, fz: -b.r }; break;
    case "box": case "letter": {
      const w = b.w, h = b.h ?? b.w * 0.66, d = b.d ?? b.w * 0.09, r = b.kind === "box" ? b.round ?? 0 : 0;
      o = {
        sdf: (x, y, z) => { const a = Math.abs(x) - w / 2 + r, c = Math.abs(y - h / 2) - h / 2 + r, e = Math.abs(z) - d / 2 + r; return Math.hypot(Math.max(a, 0), Math.max(c, 0), Math.max(e, 0)) + Math.min(Math.max(a, c, e), 0) - r; },
        cy: h / 2, rad: Math.hypot(w, h, d) / 2, fz: -d / 2,
        front: printed(b.print ?? (b.kind === "letter" ? { flap: true } : undefined), w, h, face, cell), back: printed(b.back, w, h, face, cell),
      };
      break;
    }
    case "can": o = { sdf: (x, y, z) => { const a = Math.hypot(x, z) - b.r, c = Math.abs(y - b.h / 2) - b.h / 2; return Math.min(Math.max(a, c), 0) + Math.hypot(Math.max(a, 0), Math.max(c, 0)); }, cy: b.h / 2, rad: Math.hypot(b.r, b.h / 2), fz: -b.r }; break;
    case "cone": { const p = poly([[-b.r, 0], [0, b.h], [b.r, 0]]); o = { sdf: (x, y, z) => p(Math.hypot(x, z), y), cy: b.h * 0.4, rad: Math.hypot(b.r, b.h * 0.6), fz: -b.r }; break; }
    case "slope": { const q = Math.abs(b.w) / 2, g = Math.sign(b.w); o = { sdf: slab(poly([[-q * g, 0], [q * g, b.h], [q * g, 0]]), b.d / 2), cy: b.h / 2, rad: Math.hypot(b.w, b.h, b.d) / 2, fz: -b.d / 2 }; break; }
    case "steps": o = { sdf: slab(poly(stepPoints(b.n, b.w, b.h)), b.d / 2), cy: b.h / 2, rad: Math.hypot(b.w, b.h, b.d) / 2, fz: -b.d / 2 }; break;
    case "profile": { const xs = Math.max(...b.points.map((p) => Math.abs(p[0]))), ys = Math.max(...b.points.map((p) => p[1])); o = { sdf: slab(poly(b.points), b.d / 2), cy: ys / 2, rad: Math.hypot(xs, ys / 2, b.d / 2), fz: -b.d / 2 }; break; }
    case "ring": o = { sdf: (x, y, z) => Math.hypot(Math.hypot(x, y - b.r) - b.r + b.thick / 2, z) - b.thick / 2, cy: b.r, rad: b.r, fz: -b.thick / 2 }; break;
    case "word": {
      // foot on the base line; a crisp word is a little taller, so that it looks right from above
      const s = shapeOf(b.say, b.face ?? face, b.size, b.track), d = b.d ?? b.size * (b.crisp ? 0.08 : 0.3), q = b.crisp ? ct : 1, up = slab((x, y) => s.at(x, y * q), d / 2), hh = s.h / q;
      o = b.lies
        ? { sdf: (x, y, z) => up(x, z, d / 2 - y), cy: d / 2, rad: Math.hypot(s.w, hh * 2, d) / 2, fz: 0 }
        : { sdf: up, cy: hh / 2, rad: Math.hypot(s.w, hh, d) / 2, fz: -d / 2 };
      break;
    }
    case "relief": {
      const z = 20;
      o = { sdf: (x, y, p) => Math.max(Math.abs(x) - b.w / 2, Math.abs(y - b.h / 2) - b.h / 2, Math.abs(p) - z), cy: b.h / 2, rad: Math.hypot(b.w, b.h) / 2 + z, fz: -z };
      break;
    }
  }
  built.set(key, o);
  return o;
};
/** The two texts of a relief, lines parted by "|", as one distance field each. */
const reliefText = (b: Extract<Body, { kind: "relief" }>, which: "a" | "b", face: string) => {
  const rows = b[which].split("|"), size = (which === "b" ? b.sizeB : undefined) ?? b.size ?? b.h * 0.5, lead = size * (b.lead ?? 1.32);
  const top = b.h / 2 + ((rows.length - 1) * lead) / 2 - size / 2;
  const s = rows.map((r) => shapeOf(r, b.face ?? face, size, b.track));
  return (x: number, y: number) => { let d = 1e9; s.forEach((q, i) => { d = Math.min(d, q.at(x, y - top + i * lead)); }); return d; };
};

// ---------------------------------------------------------------- one scene to shades
export type Layer = { /** 1 where a body stands before a sharp word */ hide?: Uint8Array; cell: number; w: number; h: number; /** 1 a point, 0 the ground, 2 nothing (what lies below shows) */ on: Uint8Array; ink: string; ground: string };
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const faceOfScene = (film: Film) => film.face ?? "chivo";
export const cellAt = (film: Film, s: Scene, f: number) => { let c = s.cell ?? film.cell ?? 8; for (const k of s.cells ?? []) if (f >= k.at) c = k.cell; return c; };

/** Share of points, 0 to 1, for every place of the grid. f is already a stepped frame. */
export const shadesOf = (film: Film, s: Scene, f: number): { tone: Float32Array; w: number; h: number; cell: number; view: View; hide?: Uint8Array } => {
  const cell = cellAt(film, s, f), w = W / cell, h = H / cell, tone = new Float32Array(w * h), face = faceOfScene(film);
  const shade = (s.points ?? "shade") === "shade", floorY = s.floor ?? 1400, tilt = (s.tilt ?? 24) * RAD, ct = Math.cos(tilt), st = Math.max(1e-4, Math.sin(tilt));
  const view = keyed<View>(s.camera, { x: 540, y: 960, zoom: 1 }, f);
  const lampOn = !!s.lamp, sun = keyed<Sun>(s.light, SUN, f), lamp = keyed<Lamp>(s.lamp, LAMP, f);
  const amb = lampOn ? lamp.amb : sun.amb, power = lampOn ? lamp.power : sun.power;
  let lx = Math.sin(sun.az * RAD) * Math.cos(sun.el * RAD), ly = Math.sin(sun.el * RAD), lz = -Math.cos(sun.az * RAD) * Math.cos(sun.el * RAD), ld = 1e6;
  const kSoft = 1 / (0.01 + (s.soft ?? 0.3) * 0.28), floorBack = s.ground_light ?? (shade ? 1 : 0.16);
  const here = (s.bodies ?? []).filter((b) => f >= (b.from ?? -1e9) && f < (b.to ?? 1e9)).map((b) => {
    const p = poseOf(b, f), g = build(b, face, cell, ct);
    const a = p.turn * RAD, l = p.lean * RAD, t = p.tip * RAD, ca = Math.cos(a), sa = Math.sin(a), cl = Math.cos(l), sl = Math.sin(l), cp = Math.cos(t), sp = Math.sin(t);
    const piv = b.pivot === "middle" ? g.cy : 0, px = p.x, py = p.y + piv * p.s, pz = p.z, is = 1 / p.s;
    // world to body: undo lean (round z, to the right), tip (round x, top away), turn (round y, front to the right)
    const r = [cl * ca + sl * sp * sa, 0, 0, 0, 0, 0, 0, 0, 0];
    const M = (x: number, y: number, z: number): [number, number, number] => {
      const x1 = cl * x - sl * y, y1 = sl * x + cl * y; // undo lean
      const y2 = cp * y1 + sp * z, z2 = -sp * y1 + cp * z; // undo tip
      return [ca * x1 + sa * z2, y2, -sa * x1 + ca * z2]; // undo turn
    };
    const ex = M(1, 0, 0), ey = M(0, 1, 0), ez = M(0, 0, 1);
    for (let i = 0; i < 3; i++) { r[i * 3] = ex[i]! * is; r[i * 3 + 1] = ey[i]! * is; r[i * 3 + 2] = ez[i]! * is; }
    const [a0, a1, a2, b0, b1, b2, c0, c1, c2] = r as [number, number, number, number, number, number, number, number, number];
    const d: Sdf = (x, y, z) => { const X = x - px, Y = y - py, Z = z - pz; return g.sdf(a0 * X + a1 * Y + a2 * Z, b0 * X + b1 * Y + b2 * Z + piv, c0 * X + c1 * Y + c2 * Z) * p.s; };
    const local = (x: number, y: number, z: number): [number, number, number] => { const X = x - px, Y = y - py, Z = z - pz; return [a0 * X + a1 * Y + a2 * Z, b0 * X + b1 * Y + b2 * Z + piv, c0 * X + c1 * Y + c2 * Z]; };
    const turnIn = (x: number, y: number, z: number): [number, number, number] => [(a0 * x + a1 * y + a2 * z) * p.s, (b0 * x + b1 * y + b2 * z) * p.s, (c0 * x + c1 * y + c2 * z) * p.s];
    // middle of the ball round it, in the world: body point (0, cy - piv, 0) turned back
    const q = (g.cy - piv) * p.s, mx = px + ey0(r, 0) * q * p.s, my = py + ey0(r, 1) * q * p.s, mz = pz + ey0(r, 2) * q * p.s;
    let alb = 1;
    if (typeof b.albedo === "number") alb = b.albedo; else if (b.albedo) { alb = b.albedo[0]!.v; for (const k of b.albedo) if (f >= k.at) alb = k.len ? mix(alb, k.v, lin(f, k.at, k.at + k.len)) : k.v; }
    let lev: number | undefined;
    if (b.level) { lev = b.level[0]!.v; for (const k of b.level) if (f >= k.at) lev = k.len ? mix(lev, k.v, lin(f, k.at, k.at + k.len)) : k.v; }
    const tall = g.cy * 2, rel = b.kind === "relief" ? { a: reliefText(b, "a", face), b: reliefText(b, "b", face), ghost: b.ghost ?? 0.07 } : undefined;
    return { b, g, d, local, turnIn, mx, my, mz, rad: g.rad * p.s + 2, alb, lev, tall, rel, crisp: b.kind === "word" && !!b.crisp, edge: b.edge ?? (b.kind !== "relief" && !(b.kind === "word" && b.crisp)), shadow: b.shadow !== false };
  });
  const id = new Int16Array(w * h).fill(-1), nx = new Float32Array(w * h), ny = new Float32Array(w * h), nz = new Float32Array(w * h), mark = new Uint8Array(w * h);
  const fx = 0, fy = -st, fz = ct; // where the camera looks
  const cand: typeof here = [], sharp = here.filter((q) => q.crisp), hide = sharp.length ? new Uint8Array(w * h) : undefined;
  const casters = here.filter((q) => q.shadow);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const X = view.x - 540 + ((i + 0.5) * cell - 540) / view.zoom, up = floorY - (view.y + ((j + 0.5) * cell - 960) / view.zoom);
    const ox = X, oy = up * ct, oz = up * st; // the point of the picture plane through 0,0,0
    cand.length = 0;
    let near = 1e9;
    for (const q of here) {
      const vx = q.mx - ox, vy = q.my - oy, vz = q.mz - oz, t = vy * fy + vz * fz, dd = vx * vx + vy * vy + vz * vz - t * t;
      if (dd < q.rad * q.rad) { cand.push(q); near = Math.min(near, t - q.rad); }
    }
    // ground and wall, straight
    let tf = 1e9, what = -1;
    if (s.ground_light !== false && (s.tilt ?? 24) > 0.5) { tf = oy / st; what = -2; }
    if (s.wall !== undefined) { const tw = (s.wall - oz) / ct; if (tw < tf) { tf = tw; what = -3; } }
    let t = near, hit: (typeof here)[number] | undefined;
    if (cand.length) {
      for (let n = 0; n < 90 && t < tf && t < 1e5; n++) {
        const x = ox + fx * t, y = oy + fy * t, z = oz + fz * t;
        let d = 1e9, c: (typeof here)[number] | undefined;
        for (const q of cand) { const e = q.d(x, y, z); if (e < d) { d = e; c = q; } }
        if (d < 0.6) { hit = c; break; }
        t += d * 0.96;
        if (d > 1e8) break;
      }
    }
    const k = j * w + i;
    if (!hit && what === -1) { tone[k] = 0; continue; }
    if (!hit) t = tf;
    const x = ox + fx * t, y = oy + fy * t, z = oz + fz * t;
    if (hide && hit && !hit.crisp && sharp.some((q) => t < (q.mz - oz) / ct - 20)) hide[k] = 1;
    let Nx = 0, Ny = 1, Nz = 0;
    if (hit) {
      const e = 0.7, d = hit.d, g1 = d(x + e, y - e, z - e), g2 = d(x - e, y - e, z + e), g3 = d(x - e, y + e, z - e), g4 = d(x + e, y + e, z + e);
      Nx = g1 - g2 - g3 + g4; Ny = -g1 - g2 + g3 + g4; Nz = -g1 + g2 - g3 + g4;
      const m = 1 / (Math.hypot(Nx, Ny, Nz) || 1); Nx *= m; Ny *= m; Nz *= m;
    } else if (what === -3) { Ny = 0; Nz = -1; }
    let fall = 1;
    if (lampOn) { lx = lamp.x - x; ly = lamp.y - y; lz = lamp.z - z; ld = Math.hypot(lx, ly, lz); lx /= ld; ly /= ld; lz /= ld; fall = 1 / (1 + (ld / lamp.reach) ** 2); }
    let diff = Math.max(0, Nx * lx + Ny * ly + Nz * lz);
    if (!hit) diff = lampOn ? Math.min(1, diff * 1.5) : diff > 0.01 ? 1 : 0;
    // shadow: walk to the light past everything that stands near the way
    let sh = 1;
    if (diff > 0 && power > 0) {
      const sx = x + Nx * 3, sy = y + Ny * 3, sz = z + Nz * 3;
      for (const q of casters) {
        const vx = q.mx - sx, vy = q.my - sy, vz = q.mz - sz, tc = vx * lx + vy * ly + vz * lz, dd = vx * vx + vy * vy + vz * vz - tc * tc, R = q.rad * 1.25 + 30;
        if (tc < -R || dd > R * R) continue;
        const end = Math.min(ld, tc + R);
        let u = Math.max(2, tc - R);
        for (let n = 0; n < 60 && u < end; n++) {
          const d = q.d(sx + lx * u, sy + ly * u, sz + lz * u);
          sh = Math.min(sh, 0.5 + (0.5 * d * kSoft) / u);
          if (sh <= 0) { sh = 0; break; }
          u += Math.max(1.5, Math.abs(d) * 0.9);
        }
        if (sh <= 0) break;
      }
      sh = sh * sh * (3 - 2 * sh);
    }
    let v: number, flip = false, halo = false;
    if (hit?.rel) {
      const [X2, Y2, Z2] = hit.local(x, y, z), L = hit.turnIn(lx, ly, lz);
      if (Z2 < hit.g.fz + 3) {
        const pa = hit.rel.a(X2, Y2) < 0, pb = hit.rel.b(X2, Y2) < 0, la = 0.7071 * (-L[0] - L[2]), lb = 0.7071 * (L[0] - L[2]);
        // facets: those of word a lean to the left, those of b to the right; the rest looks away from every light
        const fa = smooth(0.2, 0.66, la), fb = smooth(0.2, 0.66, lb);
        v = pa && pb ? Math.max(fa, fb) : pa ? Math.max(fa, hit.rel.ghost * fb) : pb ? Math.max(fb, hit.rel.ghost * fa) : 0;
        v *= power * fall * sh;
      } else v = (amb + (1 - amb) * diff * sh * power) * 0.5;
    } else {
      const gain = hit ? 1.14 : 1;
      v = Math.min(1, amb + (1 - amb) * Math.min(1, diff * gain) * sh * power * fall);
      if (!hit) v = Math.min(1, v) * (floorBack as number);
      else {
        v *= hit.alb;
        if (hit.lev !== undefined) v *= clamp((hit.lev * (hit.tall + 48) - hit.local(x, y, z)[1]) / 48);
        if (hit.g.front || hit.g.back) {
          const [X2, Y2, Z2] = hit.local(x, y, z);
          let near1 = 1e9;
          if (hit.g.front && Z2 < hit.g.fz + 3) near1 = hit.g.front(X2, Y2);
          else if (hit.g.back && Z2 > -hit.g.fz - 3) near1 = hit.g.back(-X2, Y2);
          flip = near1 < 0; halo = near1 < cell * 1.2;
        }
      }
    }
    let c = shade ? 1 - v : v;
    c = c < 0.045 ? 0 : c > 0.955 ? 1 : c;
    // a print stands in the other ink, with one point of calm round it
    if (halo && power > 0.08) { c = c < 0.5 === flip ? 1 : 0; mark[k] = 1; }
    if (hit?.crisp) c = 0; // the letters themselves are drawn sharp, above
    tone[k] = c;
    if (hit) { id[k] = here.indexOf(hit); nx[k] = Nx; ny[k] = Ny; nz[k] = Nz; }
  }
  // thin lines where a body would melt into what is next to it
  const copy = tone.slice();
  if (power > 0.08) for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
    const k = j * w + i, q = id[k]!;
    if (q < 0 || !here[q]!.edge || mark[k]) continue;
    for (const o of [k - 1, k + 1, k - w, k + w]) {
      const other = id[o]!;
      if (Math.abs(copy[o]! - copy[k]!) > 0.3) continue;
      const outer = other !== q && (other < q || !here[other]?.edge), fold = other === q && o > k && !mark[o] && nx[o]! * nx[k]! + ny[o]! * ny[k]! + nz[o]! * nz[k]! < 0.55;
      if (outer || fold) { tone[k] = copy[k]! > 0.55 ? 0 : 1; break; }
    }
  }
  for (const p of s.fields ?? []) drawField(p, f, tone, w, h, cell, face);
  return { tone, w, h, cell, view, ...(hide ? { hide } : {}) };
};
const ey0 = (r: number[], i: number) => r[3 + i]!;
const drawField = (p: Field, f: number, tone: Float32Array, w: number, h: number, cell: number, face: string) => {
  if (f < (p.at ?? -1e9) || f >= (p.out ?? 1e9)) return;
  const v = keyed(p.keys, { from: p.keys[0]?.from ?? 1, to: p.keys[0]?.to ?? 1, x: p.x ?? 0, y: p.y ?? 0 }, f), pw = p.w ?? W, ph = p.h ?? H, a = (p.angle ?? 90) * RAD, ca = Math.cos(a), sa = Math.sin(a);
  const len = Math.abs(pw * ca) + Math.abs(ph * sa), s = p.say ? shapeOf(p.say, p.face ?? face, p.size ?? 200, p.track) : undefined;
  for (let j = Math.max(0, Math.floor(v.y / cell)); j < Math.min(h, (v.y + ph) / cell); j++) for (let i = Math.max(0, Math.floor(v.x / cell)); i < Math.min(w, (v.x + pw) / cell); i++) {
    const x = (i + 0.5) * cell - v.x, y = (j + 0.5) * cell - v.y;
    if (x < 0 || y < 0 || x > pw || y > ph) continue;
    if (s && s.at(x - pw / 2, ph / 2 + s.h / 2 - y) > 0) continue;
    const c = clamp(mix(v.from, v.to, ((x - pw / 2) * ca + (y - ph / 2) * sa) / len + 0.5));
    tone[j * w + i] = s ? c : Math.max(tone[j * w + i]!, c);
  }
};

/** Shades to points. */
export const pointsOf = (tone: Float32Array, w: number, h: number, law: Law, dx = 0, dy = 0) => {
  const on = new Uint8Array(w * h);
  if (law !== "diffuse") { for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) { const c = tone[k]!; on[k] = c >= 1 || (c > 0 && c > threshold(law, i + dx, j + dy)) ? 1 : 0; } return on; }
  // error diffusion; the limit leans on a fixed field, so that a small change of the light moves few points
  const e = new Float32Array((w + 2) * (h + 1));
  for (let j = 0; j < h; j++) for (let q = 0; q < w; q++) {
    const i = j & 1 ? w - 1 - q : q, k = j * w + i, n = j * (w + 2) + i + 1, c = tone[k]!;
    if (c <= 0 || c >= 1) { on[k] = c >= 1 ? 1 : 0; continue; }
    const v = c + e[n]! * 0.55, o = v > 0.5 + 0.8 * (threshold("blue", i + dx, j + dy) - 0.5) ? 1 : 0, r = clamp(c + e[n]! - o, -0.6, 0.6), g = j & 1 ? -1 : 1;
    on[k] = o;
    e[n + g]! += (r * 7) / 16; e[n + w + 2 - g]! += (r * 3) / 16; e[n + w + 2]! += (r * 5) / 16; e[n + w + 2 + g]! += r / 16;
  }
  return on;
};
export const boxOf = (t: Text, film: Film, f: number): [number, number, number, number] => {
  const l = setLine(t.say, t.face ?? `${faceOfScene(film)}-text`, t.size, t.track), p = keyed(t.move, { x: t.x, y: t.y }, f), w = l.x1 - l.x0;
  const x = t.align === "c" ? p.x - w / 2 : t.align === "r" ? p.x - w : p.x;
  return [x, p.y - l.y1, x + w, p.y - l.y0];
};
/** Sharp letters of the crisp words of a frame: text, left edge, base line, size on screen, colour. */
export const crispOf = (film: Film, f: number, s: Scene = film.scenes[sceneAt(film, f)]!) => {
  const [ink, ground] = inksAt(s, f), out: { say: string; face: string; track?: number; x: number; y: number; size: number; color: string; /** share of the scene change that is done */ p: number }[] = [], a = (s.tilt ?? 24) * RAD;
  const v = keyed<View>(s.camera, { x: 540, y: 960, zoom: 1 }, f), e = s.enter, p = e && e.how !== "cut" ? clamp((f - s.at + (film.step ?? 3)) / ((e.len ?? 15) + (film.step ?? 3))) : 1;
  for (const b of s.bodies ?? []) if (b.kind === "word" && b.crisp && f >= (b.from ?? -1e9) && f < (b.to ?? 1e9)) {
    const q = poseOf(b, f), size = b.size * q.s * v.zoom, l = setLine(b.say, b.face ?? faceOfScene(film), size, b.track), d = (b.d ?? b.size * 0.08) / 2;
    const x = 540 + (540 + q.x - v.x) * v.zoom - (l.x1 - l.x0) / 2, y = 960 + ((s.floor ?? 1400) - q.y * Math.cos(a) - (q.z - d) * Math.sin(a) - v.y) * v.zoom;
    out.push({ say: b.say, face: b.face ?? faceOfScene(film), ...(b.track !== undefined ? { track: b.track } : {}), x, y, size, color: b.color === "ground" ? ground : !b.color || b.color === "ink" ? ink : b.color, p });
  }
  return out;
};
export const textOut = (film: Film, t: Text) => t.out ?? film.frames + 1;
export const held = (film: Film, f: number) => { const n = film.step ?? 3; return Math.floor(f / n) * n; };
export const sceneAt = (film: Film, f: number) => { let n = 0; film.scenes.forEach((s, i) => { if (f >= s.at) n = i; }); return n; };
export const inksAt = (s: Scene, f: number): [string, string] => ((s.swap ?? []).filter((q) => f >= q).length % 2 ? [s.ground, s.ink] : [s.ink, s.ground]);

const layerOf = (film: Film, s: Scene, f: number): Layer => {
  const { tone, w, h, cell, view, hide } = shadesOf(film, s, f), law = s.law ?? film.law ?? "ordered", [ink, ground] = inksAt(s, f);
  const on = pointsOf(tone, w, h, law, Math.round(((view.x - 540) * view.zoom) / cell), Math.round(((view.y - 960) * view.zoom) / cell));
  for (const t of film.texts ?? []) if (t.clear !== undefined && f >= t.at - 3 && f < textOut(film, t)) {
    const [x0, y0, x1, y1] = boxOf(t, film, f), p = t.clear;
    for (let j = Math.max(0, Math.floor((y0 - p) / cell)); j < Math.min(h, Math.ceil((y1 + p) / cell)); j++) for (let i = Math.max(0, Math.floor((x0 - p) / cell)); i < Math.min(w, Math.ceil((x1 + p) / cell)); i++) on[j * w + i] = 0;
  }
  // a breath of ground round sharp letters, so that their own shadow does not fill them
  for (const q of crispOf(film, f, s)) {
    const g = shapeOf(q.say, q.face, q.size, q.track), mid = q.x + g.w / 2, halo = cell * 1.7;
    for (let j = Math.max(0, Math.floor((q.y - g.h - halo) / cell)); j < Math.min(h, (q.y - g.y0 + halo) / cell); j++) for (let i = Math.max(0, Math.floor((q.x - halo) / cell)); i < Math.min(w, (q.x + g.w + halo) / cell); i++) if (g.at((i + 0.5) * cell - mid, q.y - (j + 0.5) * cell) < halo && !hide?.[j * w + i]) on[j * w + i] = 0;
  }
  return { cell, w, h, on, ink, ground, ...(hide ? { hide } : {}) };
};
const last = { key: "", film: undefined as Film | undefined, out: [] as Layer[] };
/** The points of a frame: one layer, or two while a scene comes in over the one before. */
export const renderGrid = (film: Film, frame: number): Layer[] => {
  const f = held(film, frame), key = `${f}`;
  if (last.key === key && last.film === film) return last.out;
  const n = sceneAt(film, f), s = film.scenes[n]!, top = layerOf(film, s, f), e = s.enter, out = [top];
  if (n > 0 && e && e.how !== "cut") {
    const len = e.len ?? 15, p = clamp((f - s.at + (film.step ?? 3)) / (len + (film.step ?? 3)));
    if (p < 1) {
      const law = s.law ?? film.law ?? "ordered", a = (e.angle ?? 0) * RAD, ca = Math.cos(a), sa = Math.sin(a), soft = e.soft ?? 0.4, span = Math.abs(ca) * W + Math.abs(sa) * H;
      for (let j = 0, k = 0; j < top.h; j++) for (let i = 0; i < top.w; i++, k++) {
        let q = p;
        if (e.how === "wipe") { const u = (((i + 0.5) * top.cell - W / 2) * ca + ((j + 0.5) * top.cell - H / 2) * sa) / span + 0.5; q = clamp((p * (1 + soft) - u) / soft); }
        if (threshold(law === "diffuse" ? "blue" : law, i, j) >= q) top.on[k] = 2;
      }
      out.unshift(layerOf(film, film.scenes[n - 1]!, f));
    }
  }
  last.key = key; last.film = film; last.out = out;
  return out;
};
