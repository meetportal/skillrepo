import { Curve, clamp, curve, keyed, linear, mix } from "./ease";
import { contrast, grey, RGB, SKIES, skyAt, skyRow, sunlight, SkyTable } from "./sky";
import { layout, startX, Style } from "./type";

export const W = 1080, H = 1920;
type Key = { at: number; len?: number; curve?: Curve };
/** For the hour only: "calm" shares the frames out by how much the sky changes, so noon and deep night pass quickly and dawn and dusk take their time. */
export type Clock = { at: number; len?: number; h: number; curve?: Curve | "calm" };
/** A window or lamp on the front of a form. x, y, w, h in shares of the front: 0,0 is its upper left corner. */
export type Pane = { x: number; y: number; w: number; h: number; on: number; off?: number; len?: number };
export type Form = {
  id: string;
  kind: "block" | "wall" | "pole" | "house" | "wedge";
  /** middle of its foot on the screen; y must be below the horizon. The nearer to the horizon, the further away. */
  x: number; y: number;
  /** width, height, depth in px as seen at that place */
  w?: number; h?: number; d?: number;
  /** degrees; 0 shows its front straight, 20 to 40 shows two sides */
  turn?: number;
  /** house: height of the gable over the eaves, px */
  roof?: number;
  /** its colour in white light; default look.forms */
  tone?: string;
  moves?: (Key & { x?: number; y?: number; w?: number; h?: number; d?: number; turn?: number })[];
  lights?: Pane[];
  /** the share of the front, from the foot up, that keeps the light after dark */
  keep?: (Key & { v: number })[];
  /** colour of windows and of kept light */
  glow?: string;
  /** a word on its front */
  print?: { text: string; size: number; x?: number; y?: number; wght?: number; font?: string; tone?: string; at?: number; out?: number };
  /** shown from and until */
  at?: number; out?: number;
};
export type How = "haze" | "dawn" | "rise" | "cut";
export type Word = {
  id: string; text: string;
  /** x: middle, or left or right edge by align; y: base line of the first line */
  x: number; y: number;
  size: number; align?: "c" | "l" | "r"; wght?: number; track?: number; font?: string; pairs?: Record<string, number>;
  /** distance of base lines in shares of the size, for a text with \n */
  lead?: number;
  at: number; len?: number; out?: number; outLen?: number;
  how?: How; outHow?: "haze" | "set" | "cut";
  /** a frame for each word of the text, as it is spoken; replaces `at` for the words after the first */
  beats?: number[];
  /** "auto" chooses dark or light ink once, for the whole life of the word; or a colour */
  tone?: "auto" | "dark" | "light" | (string & {});
  /** stands on the ground at y and throws its shadow */
  stand?: boolean;
  /** painted on the ground, lying in perspective; y is its base line */
  lie?: boolean;
  /** with lie: seen only where shade falls, or only where the sun falls */
  only?: "shade" | "light";
  moves?: (Key & { x?: number; y?: number })[];
  /** over everything, also over a fold; needs a colour or dark/light as tone */
  front?: boolean;
  /** may leave the safe area */
  loose?: boolean;
};
export type Film = {
  id: string; frames: number;
  look: {
    /** clear, dust, north, or a name given to addSky */
    sky: string;
    /** y of the horizon, 1100 to 1400 */
    horizon?: number;
    ground?: string; forms?: string;
    font?: string; wght?: number; track?: number;
    /** px of the disc's radius; 0 for none */
    disc?: number;
    /** length of the lens in px: larger makes the sun move faster over the picture */
    lens?: number;
    /** line of hills: heights in px over the horizon at places x; `far` 0 near to 1 lost in the air */
    hills?: { line: [number, number][]; far?: number }[];
    /** how many stars at night, 0 to 14 */
    stars?: number;
  };
  /** hours of rising and setting, degrees left (-) and right of the middle where it does so, greatest height in degrees */
  sun?: { rise?: number; set?: number; from?: number; to?: number; top?: number };
  /** the same for the moon; leave out for a night without one */
  moon?: { rise?: number; set?: number; from?: number; to?: number; top?: number; r?: number };
  time: Clock[];
  weather?: (Key & { haze?: number; cloud?: number })[];
  /** 0 a night is a day, 1 full night. For days that pass quickly 0.5 to 0.7 keeps them calm. */
  night?: (Key & { v: number })[];
  forms?: Form[];
  words?: Word[];
  /** the same view in n upright strips; `hours` of each, or `from` and `to`. Closes again at `close`. */
  panes?: { at: number; len?: number; n: number; hours?: number[]; from?: number; to?: number; step?: number; close?: number; shut?: number; gap?: number; curve?: Curve }[];
  /** the sky becomes one band on a flat ground */
  fold?: { at: number; len?: number; y: number; h: number; ground: string; x?: number; w?: number; open?: number }[];
  rest_from: number;
  bed: { from: number; to: number; chord: string[]; db?: number; fade?: number; fall?: number; bright?: number }[];
  sounds: { f: number; s: string; note?: string; to?: string; db?: number; len?: number; pan?: number; room?: number }[];
  /** level of the air that follows the sun, false for none */
  air?: number | false;
  fx_db?: number; bed_db?: number;
};

const RAD = Math.PI / 180;
export const horizonOf = (film: Film) => film.look.horizon ?? 1290;
export const lensOf = (film: Film) => film.look.lens ?? 1500;
export const tableOf = (film: Film): SkyTable => { const t = SKIES[film.look.sky]; if (!t) throw new Error(`no sky called "${film.look.sky}"; there are ${Object.keys(SKIES).join(", ")}, or add one with addSky`); return t; };
const ways = new WeakMap<Film, Map<string, number[]>>();
const STEPS = 240;
/** Hours from a to b at even steps of change of the sky. */
const wayOf = (film: Film, a: number, b: number) => {
  let m = ways.get(film); if (!m) ways.set(film, (m = new Map())); const key = `${a.toFixed(3)} ${b.toFixed(3)}`, hit = m.get(key); if (hit) return hit;
  const t = tableOf(film), n = Math.max(STEPS, Math.ceil(Math.abs(b - a) * 24)), sum = [0]; let was: number[] | null = null;
  for (let i = 0; i <= n; i++) { const s = sunAt(film, mix(a, b, i / n)), now = skyRow(t, s.el, s.pm).map((r) => r[0]); if (was) sum.push(sum[i - 1]! + now.reduce((d, v, k) => d + Math.abs(v - was![k]!), 0) / 5 + (0.03 * Math.abs(b - a)) / n); was = now; }
  const out: number[] = []; let j = 0; for (let i = 0; i <= STEPS; i++) { const want = (sum[n]! * i) / STEPS; while (j < n - 1 && sum[j + 1]! < want) j++; out.push(mix(a, b, (j + clamp((want - sum[j]!) / Math.max(1e-9, sum[j + 1]! - sum[j]!))) / n)); }
  m.set(key, out); return out;
};
export const hourAt = (film: Film, f: number) => {
  let h = film.time[0]!.h;
  for (const k of film.time.slice(1)) {
    if (f < k.at) break;
    if (k.curve === "calm") { const before = h, settled = f >= k.at + (k.len ?? 24), w = settled ? null : wayOf(film, before, k.h), q = curve("hand", f, k.at, k.len ?? 24) * STEPS, i = Math.min(STEPS - 1, q | 0); h = w ? mix(w[i]!, w[i + 1]!, q - i) : k.h; }
    else h = mix(h, k.h, curve(k.curve ?? "hand", f, k.at, k.len ?? 24));
  }
  return h;
};
export const weatherAt = (film: Film, f: number) => { const w = keyed(f, [{ at: -1e9, haze: 0, cloud: 0 }, ...(film.weather ?? [])]); return { haze: w.haze ?? 0, cloud: w.cloud ?? 0 }; };
/** Where the sun stands at an hour, in degrees: az from the middle, el over the horizon. At night it is below and behind. */
export const sunAt = (film: Film, h: number, path = film.sun ?? {}) => {
  const rise = path.rise ?? 6, set = path.set ?? 18, from = path.from ?? -34, to = path.to ?? 34, top = path.top ?? 34;
  const day = set - rise, t = ((((h - rise) % 24) + 24) % 24);
  return t <= day ? { az: mix(from, to, t / day), el: top * Math.sin((Math.PI * t) / day), pm: curve("hand", t / day, 0.35, 0.3) }
    : { az: to + (from + 360 - to) * ((t - day) / (24 - day)), el: -((top * (24 - day)) / day) * Math.sin((Math.PI * (t - day)) / (24 - day)), pm: 1 - curve("hand", (t - day) / (24 - day), 0.4, 0.2) };
};
export type Light = { h: number; el: number; az: number; /** towards the light */ dir: RGB; /** how much of it there is */ on: number; rgb: RGB; amb: RGB; row: RGB[]; disc: { x: number; y: number; r: number; rgb: RGB; a: number } | null; glow: { x: number; y: number; a: number; wide: number; rgb: RGB }; haze: number; cloud: number; ground: RGB; ink: RGB; pale: RGB; star: number };
const smooth = (v: number, a: number, b: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const dirOf = (az: number, el: number): RGB => [Math.sin(az * RAD) * Math.cos(el * RAD), Math.sin(el * RAD), Math.cos(az * RAD) * Math.cos(el * RAD)];
const seen = (film: Film, az: number, el: number) => { const c = Math.cos(az * RAD); return { x: W / 2 + (lensOf(film) * Math.sin(az * RAD)) / Math.max(0.05, c), y: horizonOf(film) - (lensOf(film) * Math.tan(el * RAD)) / Math.max(0.05, c), ahead: c > 0.05 }; };
/** Everything the hour decides, for one strip of the picture. */
export const lightAt = (film: Film, f: number, h = hourAt(film, f)): Light => {
  const t = tableOf(film), s = sunAt(film, h), { haze, cloud } = weatherAt(film, f), deep = film.night ? keyed(f, film.night).v : 1;
  const el = s.el < -3 ? -3 + (s.el + 3) * deep : s.el;
  let row = skyRow(t, el, s.pm);
  // cloud: the same sky with its colour and its slope taken away
  if (cloud > 0) { const L = row.reduce((a, r) => a + r[0], 0) / 5; row = row.map((r) => [mix(r[0], L * 0.9 + r[0] * 0.06, cloud), r[1] * (1 - 0.8 * cloud), r[2] * (1 - 0.72 * cloud) - 0.006 * cloud] as RGB); }
  if (haze > 0) row = row.map((r, k) => r.map((v, c) => mix(v, row[0]![c]!, haze * (1 - k * 0.16))) as RGB);
  const up = smooth(el, -1, 4.5), clear = Math.pow(1 - cloud, 1.6), sun = sunlight(t, el), at = seen(film, s.az, s.el);
  const mean = [0.05, 0.3, 0.6, 0.9].map((u) => skyAt(row, u)).reduce((a, c) => a.map((v, i) => v + c[i]! / 4) as RGB, [0, 0, 0]);
  const dark = smooth(-el, 5, 11), m = film.moon ? sunAt(film, h, { rise: 18, set: 30, from: -20, to: 24, top: 30, ...film.moon }) : null, mu = m ? smooth(m.el, 0, 5) * dark : 0;
  const mg = t.moon ? linear(t.moon) : sun, useMoon = mu > 0 && up <= 0;
  const on = useMoon ? 0.11 * mu * clear : (0.5 + 0.9 * up) * up * clear * (1 - 0.3 * haze);
  const mp = m ? seen(film, m.az, m.el) : null, r = film.look.disc ?? 46;
  const disc = r && at.ahead && s.el > -4 ? { x: at.x, y: at.y, r, rgb: [1.02, mix(0.99, 0.72, Math.exp(-Math.max(0, el) / 7)), mix(0.93, 0.36, Math.exp(-Math.max(0, el) / 9))] as RGB, a: clear * (1 - 0.5 * haze) } : m && mp!.ahead && mu > 0 ? { x: mp!.x, y: mp!.y, r: film.moon!.r ?? r * 0.8, rgb: [0.88, 0.87, 0.78] as RGB, a: mu * clear } : null;
  const low = smooth(-el, 1, 10);
  return {
    h, el, az: s.az, dir: useMoon ? dirOf(m!.az, Math.max(3, m!.el)) : dirOf(s.az, Math.max(1.2, s.el)), on, rgb: useMoon ? mg : sun, amb: mean.map((v) => (v * 0.55 + grey(mean) * 0.45) * 0.78 + 0.006) as RGB, row, disc,
    glow: { x: at.x, y: Math.min(at.y, horizonOf(film) + 40), a: (at.ahead ? 1 : 0) * (1 - low) * clear * (0.55 + 0.9 * haze) * (1 - 0.45 * smooth(el, 8, 30)), wide: 1 + 1.3 * Math.exp(-Math.max(0, el) / 9), rgb: sun },
    haze, cloud, ground: linear(film.look.ground ?? "#A4978A"), ink: linear(t.ink), pale: linear(t.pale), star: dark * (1 - cloud),
  };
};
/** Soft top end, so that a side in full sun does not burn out. */
export const tone = (v: number) => (v < 0.62 ? v : 0.62 + 0.38 * (1 - Math.exp(-(v - 0.62) / 0.38)));
/** Colour of a surface: `n` its normal, `vis` how much sun reaches it. */
export const shade = (l: Light, tone0: RGB, n: RGB, vis: number, /** how much sun lies on the ground before it */ near = 1): RGB => {
  const d = n[0] * l.dir[0] + n[1] * l.dir[1] + n[2] * l.dir[2], flat = n[1] > 0.9;
  const sun = l.on * vis * (flat ? 0.4 + 0.72 * d : d > 0 ? 0.25 * smooth(d, 0, 0.12) + 0.85 * d : 0), sky = flat ? 1.05 : 0.6, back = flat ? 0 : 0.42 * (1 - Math.max(0, n[1])); // what the ground throws back warms the shaded sides
  return tone0.map((c, i) => c * (l.amb[i]! * sky + l.rgb[i]! * sun + back * l.ground[i]! * (l.amb[i]! + 0.85 * near * l.on * l.rgb[i]!))) as RGB;
};

// ---- forms in space: the eye is at height 1 over the ground, one unit is the distance of the horizon line from a foot, in px there
export type Solid = { form: Form; v: RGB[]; faces: { n: RGB; i: number[]; front?: boolean }[]; c: RGB; z: number; w: number; h: number; o: RGB; ux: RGB; near: number };
export const place = (film: Film, x: number, y: number): RGB => { const z = lensOf(film) / (y - horizonOf(film)); return [((x - W / 2) * z) / lensOf(film), 0, z]; };
export const toScreen = (film: Film, p: RGB): [number, number] => [W / 2 + (lensOf(film) * p[0]) / p[2], horizonOf(film) + (lensOf(film) * (1 - p[1])) / p[2]];
const DEF = { block: [200, 300, 0], wall: [620, 360, 46], pole: [16, 520, 16], house: [240, 190, 0], wedge: [300, 220, 200] } as const;
export const formAt = (film: Film, form: Form, f: number) => {
  const q = DEF[form.kind], w = form.w ?? q[0], b = { at: -1e9, x: form.x, y: form.y, w, h: form.h ?? q[1], d: form.d ?? (form.kind === "wall" ? Math.min(46, w * 0.1) : form.kind === "pole" ? w : q[2] || w), turn: form.turn ?? 0 };
  return keyed(f, [b, ...(form.moves ?? [])]) as typeof b;
};
export const solidsAt = (film: Film, f: number): Solid[] => (film.forms ?? []).filter((q) => f >= (q.at ?? -1e9) && f < (q.out ?? 1e9) && formAt(film, q, f).h >= 1).map((form) => {
  const k = formAt(film, form, f), u = 1 / (k.y - horizonOf(film)), o = place(film, k.x, k.y), w = Math.max(0.5, k.w) * u, h = Math.max(0.01, k.h) * u, d = Math.max(0.5, k.d) * u;
  const a = k.turn * RAD, ux: RGB = [Math.cos(a), 0, Math.sin(a)], uz: RGB = [-Math.sin(a), 0, Math.cos(a)];
  const p = (x: number, y: number, z: number): RGB => [o[0] + ux[0] * x + uz[0] * z, y, o[2] + ux[2] * x + uz[2] * z];
  const L = -w / 2, R = w / 2, N = -d / 2, F = d / 2, v = [p(L, 0, N), p(R, 0, N), p(R, 0, F), p(L, 0, F), p(L, h, N), p(R, h, N), p(R, h, F), p(L, h, F)];
  const neg = (q: RGB): RGB => [-q[0], -q[1], -q[2]];
  let faces: Solid["faces"];
  if (form.kind === "house") {
    const g = (form.roof ?? k.w * 0.42) * u, s = Math.hypot(w / 2, g), l: RGB = [(-ux[0] * g) / s, w / 2 / s, (-ux[2] * g) / s], r: RGB = [(ux[0] * g) / s, w / 2 / s, (ux[2] * g) / s];
    v.push(p(0, h + g, N), p(0, h + g, F));
    faces = [{ n: neg(uz), i: [0, 1, 5, 8, 4], front: true }, { n: uz, i: [2, 3, 7, 9, 6] }, { n: neg(ux), i: [3, 0, 4, 7] }, { n: ux, i: [1, 2, 6, 5] }, { n: l, i: [4, 8, 9, 7] }, { n: r, i: [5, 6, 9, 8] }];
  } else if (form.kind === "wedge") {
    const s = Math.hypot(w, h), up: RGB = [(-ux[0] * h) / s, w / s, (-ux[2] * h) / s];
    v.splice(4, 4, p(R, h, N), p(R, h, F));
    faces = [{ n: neg(uz), i: [0, 1, 4], front: true }, { n: uz, i: [2, 3, 5] }, { n: ux, i: [1, 2, 5, 4] }, { n: up, i: [0, 4, 5, 3] }];
  } else faces = [{ n: neg(uz), i: [0, 1, 5, 4], front: true }, { n: uz, i: [2, 3, 7, 6] }, { n: neg(ux), i: [3, 0, 4, 7] }, { n: ux, i: [1, 2, 6, 5] }, { n: [0, 1, 0], i: [4, 5, 6, 7] }];
  const c: RGB = [o[0], h / 2, o[2]];
  return { form, v, faces, c, z: o[2], w, h, o: p(L, h, N), ux, near: Math.min(...v.map((q) => q[2])) };
}).sort((a, b) => b.z - a.z);

/** Outline of points, turning one way. */
export const hull = (pts: [number, number][]) => {
  const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), x = (o: number[], a: number[], b: number[]) => (a[0]! - o[0]!) * (b[1]! - o[1]!) - (a[1]! - o[1]!) * (b[0]! - o[0]!);
  const half = (q: [number, number][]) => { const r: [number, number][] = []; for (const p of q) { while (r.length > 1 && x(r[r.length - 2]!, r[r.length - 1]!, p) <= 0) r.pop(); r.push(p); } r.pop(); return r; };
  return [...half(s), ...half(s.reverse())];
};
/** Edges as [nx, ny, c]: nx*x + ny*y + c is the distance inside. */
export const edges = (h: [number, number][]) => h.flatMap((p, i) => { const q = h[(i + 1) % h.length]!, dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); return l < 1e-9 ? [] : [[-dy / l, dx / l, (dy * p[0] - dx * p[1]) / l]]; });
/** What a solid takes from the sun: its outline seen from there. */
export type Caster = { id: string; e: number[][]; c: RGB; u: RGB; v: RGB };
export const SOFT = 0.011;
export const castersAt = (l: Light, solids: Solid[]): Caster[] => {
  const n = Math.hypot(l.dir[0], l.dir[2]), u: RGB = [l.dir[2] / n, 0, -l.dir[0] / n], v: RGB = [l.dir[1] * u[2], l.dir[2] * u[0] - l.dir[0] * u[2], -l.dir[1] * u[0]];
  const on = (p: RGB, a: RGB) => p[0] * a[0] + p[1] * a[1] + p[2] * a[2];
  return solids.map((s) => ({ id: s.form.id, e: edges(hull(s.v.map((p) => [on(p, u), on(p, v)] as [number, number]))), c: s.c, u, v }));
};
/** How much of the sun a caster takes from a point, 0 to 1. `px` is the size of a pixel there. */
export const blocked = (c: Caster, l: Light, x: number, y: number, z: number, px: number) => {
  const a = x * c.u[0] + z * c.u[2], b = x * c.v[0] + y * c.v[1] + z * c.v[2];
  const t = (c.c[0] - x) * l.dir[0] + (c.c[1] - y) * l.dir[1] + (c.c[2] - z) * l.dir[2], w = Math.max(px, t * SOFT * (1 + 5 * l.haze));
  let s = Infinity;
  for (const e of c.e) { const q = e[0]! * a + e[1]! * b + e[2]!; if (q < s) { s = q; if (s < -w) return 0; } }
  const k = clamp(s / w * 0.5 + 0.5); return k * k * (3 - 2 * k);
};
/** Share of sun, 0 to 1, that a point of the ground gets from the forms' shadows. */
export const sunOn = (film: Film, f: number, x: number, y: number, h?: number) => { const l = lightAt(film, f, h), p = place(film, x, y); return 1 - Math.max(0, ...castersAt(l, solidsAt(film, f)).map((c) => blocked(c, l, p[0], 0, p[2], p[2] / lensOf(film)))); };
/** Sun on the ground round the foot of a form, 0 to 1: its own shadow does not count. */
export const openAt = (film: Film, l: Light, s: Solid, casters: Caster[]) => {
  const others = casters.filter((c) => c.id !== s.form.id); if (!others.length || l.on < 0.002) return 1; let n = 0, sum = 0;
  for (const dx of [-0.6, -0.2, 0.2, 0.6]) for (const dz of [-0.35, -0.9]) { const x = s.c[0] + dx * s.w, z = s.c[2] + dz * s.w; n++; sum += 1 - Math.max(...others.map((c) => blocked(c, l, x, 0, z, z / lensOf(film)))); }
  return sum / n;
};
/** Share of a form's front and sides that lies in the shadow of other forms, 0 to 1. */
export const shadeOn = (film: Film, f: number, id: string) => {
  const l = lightAt(film, f), all = solidsAt(film, f), me = all.find((s) => s.form.id === id); if (!me) return 0;
  const cs = castersAt(l, all.filter((s) => s !== me)); let n = 0, hit = 0;
  for (const g of me.faces) { if (g.n[2] * me.z + g.n[0] * me.c[0] > 0) continue; for (let a = 0.1; a < 1; a += 0.2) for (let b = 0.1; b < 1; b += 0.2) { const p = [0, 1, 2].map((k) => { const q = g.i.map((i) => me.v[i]![k]!), m = q.length; return mix(mix(q[0]!, q[1]!, a), mix(q[m - 1]!, q[2]!, a), b); }); n++; hit += Math.max(0, ...cs.map((c) => ((c.c[0] - p[0]!) * l.dir[0] + (c.c[2] - p[2]!) * l.dir[2] > 0 ? blocked(c, l, p[0]!, p[1]!, p[2]!, 1e-4) : 0))); } }
  return n ? hit / n : 0;
};

// ---- strips
/** Strips of the picture at a frame: from x, to x, hour. One strip when nothing is open. */
export const stripsAt = (film: Film, f: number): { x0: number; x1: number; h: number; gap: number }[] => {
  const h = hourAt(film, f), p = (film.panes ?? []).find((q) => f >= q.at && f < (q.close === undefined ? 1e9 : q.close + (q.shut ?? 24) + (q.step ?? 1) * (q.n - 1)));
  if (!p) return [{ x0: 0, x1: W, h, gap: 0 }];
  return Array.from({ length: p.n }, (_, i) => {
    const own = p.hours ? p.hours[i]! : mix(p.from ?? 6, p.to ?? 18, p.n > 1 ? i / (p.n - 1) : 0), s = (p.step ?? 1) * i, open = curve(p.curve ?? "hand", f, p.at + s, p.len ?? 24) * (p.close === undefined ? 1 : 1 - curve(p.curve ?? "hand", f, p.close + s, p.shut ?? 24));
    return { x0: Math.round((W * i) / p.n), x1: Math.round((W * (i + 1)) / p.n), h: mix(h, own, open), gap: i ? Math.round((p.gap ?? 0) * open) : 0 };
  });
};
export const foldAt = (film: Film, f: number) => { const q = (film.fold ?? []).filter((v) => f >= v.at).pop(); if (!q) return null; const t = curve("hand", f, q.at, q.len ?? 30) * (q.open === undefined ? 1 : 1 - curve("hand", f, q.open, q.len ?? 30)); return t <= 0 ? null : { t, x0: mix(0, q.x ?? 0, t), x1: mix(W, (q.x ?? 0) + (q.w ?? W), t), y0: mix(0, q.y, t), y1: mix(H, q.y + q.h, t), bottom: mix(H, horizonOf(film), t), ground: linear(q.ground) }; };

// ---- words
export const styleOf = (film: Film, w: Word): Style => ({ size: w.size, wght: w.wght ?? film.look.wght ?? 500, track: w.track ?? film.look.track ?? (w.size > 140 ? -0.035 : -0.015), font: w.font ?? film.look.font ?? "redhat", pairs: w.pairs });
export type Put = { ch: string; d: string; x: number; y: number; word: number; n: number; x0: number; x1: number; y0: number; y1: number };
/** Letters of a word at their places on the screen; for `stand` and `lie` before the ground turns them. */
export const lettersOf = (film: Film, w: Word, f = 1e9): Put[] => {
  const p = keyed(f, [{ at: -1e9, x: w.x, y: w.y }, ...(w.moves ?? [])]) as { x: number; y: number }, s = styleOf(film, w); let word = -1, n = 0;
  return w.text.split("\n").flatMap((line, k) => { const l = layout(line, s), x = startX(l, p.x, w.align ?? "c"), y = p.y + k * (w.lead ?? 1.06) * w.size; let last = -2; return l.glyphs.map((g) => { if (g.i !== last + 1 || last < 0) word++; last = g.i; return { ch: g.ch, d: g.d, x: x + g.x, y, word, n: n++, x0: x + g.x0, x1: x + g.x1, y0: y + g.y0, y1: y + g.y1 }; }); });
};
export const boxOf = (l: Put[]) => [Math.min(...l.map((g) => g.x0)), Math.min(...l.map((g) => g.y0)), Math.max(...l.map((g) => g.x1)), Math.max(...l.map((g) => g.y1))] as [number, number, number, number];
/** Middle and radius of a dot of a word: the dot of its n-th i or j, or with "." of its n-th full stop. Write the word with ı (or without the stop) and let the sun be it. */
export const dotAt = (film: Film, w: Word, n = 0, of: "i" | "." = "i") => {
  const all = lettersOf(film, { ...w, text: w.text.replaceAll("ı", "i") + (of === "." && !w.text.includes(".") ? "." : "") }), g = all.filter((l) => (of === "." ? l.ch === "." : "ij".includes(l.ch)))[n];
  if (!g) throw new Error(`dotAt: "${w.text}" has no such ${of}`);
  const c = g.d.split("Z").filter(Boolean).map((d) => { const v = d.match(/-?[\d.]+/g)!.map(Number), xs = v.filter((_, i) => i % 2 === 0), ys = v.filter((_, i) => i % 2); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; }).sort((a, b) => a[1]! - b[1]!)[0]!;
  return { x: g.x + (c[0]! + c[2]!) / 2, y: g.y + (c[1]! + c[3]!) / 2, r: (c[2]! - c[0]!) / 2 };
};
/** The arc of the sun that stands at x, y of the screen at an hour: gives `from` and `top` for a `sun` with rise, set and `to`. */
export const sunThrough = (film: { look: Film["look"] }, x: number, y: number, h: number, sun: { rise?: number; set?: number; to?: number }) => {
  const rise = sun.rise ?? 6, set = sun.set ?? 18, to = sun.to ?? 34, t = (h - rise) / (set - rise), lens = film.look.lens ?? 1500, az = Math.atan((x - W / 2) / lens) / RAD, el = Math.atan((((film.look.horizon ?? 1290) - y) / lens) * Math.cos(az * RAD)) / RAD;
  return { rise, set, to, from: (az - to * t) / (1 - t), top: el / Math.sin(Math.PI * t) };
};
const ENTER = { haze: 16, dawn: 12, rise: 26, cut: 1 };
/** How a letter stands at a frame: a opacity, blur px, dy px. */
export const showOf = (film: Film, w: Word, g: Put, f: number, total: number) => {
  const how = w.how ?? "haze", len = w.len ?? ENTER[how], from = (w.beats?.[g.word] ?? w.at) + (how === "dawn" ? Math.min(2.2, 26 / total) * (w.beats ? 0 : g.n) : 0);
  const sink = w.stand ? w.size * 1.1 : horizonOf(film) - w.y + w.size * 1.05;
  const t = how === "cut" ? (f >= from ? 1 : 0) : how === "rise" ? curve("glide", f, from, len) : curve("soft", f, from, len);
  let a = how === "rise" ? (f >= from ? 1 : 0) : t, blur = how === "haze" ? (1 - t) * w.size * 0.1 : 0, dy = how === "rise" ? (1 - t) * sink : 0;
  if (w.out !== undefined && f >= w.out - (w.outLen ?? (w.outHow === "set" ? 16 : 9))) {
    const n = w.outLen ?? (w.outHow === "set" ? 16 : 9), q = clamp((f - (w.out - n)) / n), e = q * q;
    if (w.outHow === "set") dy += e * sink; else if (w.outHow !== "cut") { a *= 1 - e; blur += e * w.size * 0.07; }
  }
  return { a: w.out !== undefined && f >= w.out ? 0 : a, blur, dy };
};
/** Mean light of the sky behind a word (relative luminance). */
export const behind = (film: Film, l: Light, box: number[]) => { const yh = horizonOf(film); let s = 0; for (let k = 0; k < 5; k++) { const y = mix(box[1]!, box[3]!, (k + 0.5) / 5); s += grey(skyAt(l.row, clamp((yh - y) / yh))) / 5; } return s; };
const picked = new WeakMap<Film, Map<Word, boolean>>();
/** true: the word is written in dark ink. Chosen once: the ink whose worst moment is better. */
export const darkInk = (film: Film, w: Word) => {
  if (w.tone === "dark") return true; if (w.tone === "light") return false;
  let m = picked.get(film); if (!m) picked.set(film, (m = new Map())); const hit = m.get(w); if (hit !== undefined) return hit;
  const box = boxOf(lettersOf(film, w)); let d = 99, p = 99; const t = tableOf(film), di = grey(linear(t.ink)), pi = grey(linear(t.pale));
  for (let f = Math.max(0, w.at + 6); f < Math.min(film.frames, w.out ?? film.frames) - 5; f += 4) { const b = behind(film, lightAt(film, f), box); d = Math.min(d, contrast(di, b)); p = Math.min(p, contrast(pi, b)); }
  m.set(w, d >= p); return d >= p;
};
/** Ink of a word under one light: a breath of the sky in it. In open strips each strip chooses for itself. */
export const inkOf = (film: Film, w: Word, l: Light, strips: number): RGB => {
  if (w.tone && !["auto", "dark", "light"].includes(w.tone)) return linear(w.tone);
  const dark = strips > 1 && (!w.tone || w.tone === "auto") ? (() => { const b = behind(film, l, boxOf(lettersOf(film, w))); return contrast(grey(l.ink), b) > contrast(grey(l.pale), b); })() : darkInk(film, w);
  const air = skyAt(l.row, dark ? 1 : 0), base = dark ? l.ink : l.pale; return base.map((v, i) => mix(v, dark ? air[i]! * 0.2 : Math.max(v * 0.9, air[i]!), 0.16)) as RGB;
};
