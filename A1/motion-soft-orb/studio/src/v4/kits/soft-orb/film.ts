import { chance, clamp, Curve, curve, glide, keyed, lin, linear, mix, sag, soft } from "./ease";
import { layout, startX, Style } from "./type";

export type Rgb = [number, number, number];
export type Mood = "calm" | "listen" | "glad" | "hurried" | "strained" | "tired" | "out" | "asleep";
type Body = { /** outline: 0 exact, 1 mist */ edge: number; /** turns of the colours in a second */ flow: number; /** 0 to 1: the outline bulges and is restless */ tension: number; /** 0 out, 1 normal, 1.3 very bright */ power: number; /** 0 to 1 towards `ash` */ dull: number; /** -0.4 tall, 0 round, 0.75 flat; the volume stays */ squash: number; /** degrees */ lean: number; /** 0 to 1: a shadow has gone over it */ veil: number; /** degrees the shadow comes from, 180 is left, 90 below */ veilDir: number; /** how much of its light reaches the ground, 0 to 2 */ throw: number };
export const MOODS: Record<Mood, Pick<Body, "edge" | "flow" | "tension" | "power" | "dull">> = {
  calm: { edge: 0.02, flow: 0.07, tension: 0, power: 1, dull: 0 },
  listen: { edge: 0.06, flow: 0.03, tension: 0, power: 0.86, dull: 0 },
  glad: { edge: 0.02, flow: 0.2, tension: 0.12, power: 1.2, dull: 0 },
  hurried: { edge: 0.02, flow: 0.42, tension: 0.35, power: 1.1, dull: 0 },
  strained: { edge: 0.01, flow: 0.24, tension: 0.7, power: 0.9, dull: 0.25 },
  tired: { edge: 0.1, flow: 0.03, tension: 0, power: 0.5, dull: 0.65 },
  out: { edge: 0.05, flow: 0, tension: 0, power: 0.06, dull: 1 },
  asleep: { edge: 0.35, flow: 0.02, tension: 0, power: 0.45, dull: 0.25 },
};
export type OrbKey = { at: number; len?: number; curve?: Curve; mood?: Mood; x?: number; y?: number; r?: number } & Partial<Body>;
export type Pulse = { from: number; to: number; /** frames from beat to beat, or [first, last] for a rhythm that changes */ every: number | [number, number]; kind?: "heart" | "beat" | "breath" | "voice"; /** share of the radius, 0.05 */ amount?: number; /** 0 to 1: irregular */ loose?: number; /** beats, counted from 0, that do not come */ skip?: number[]; /** kind "voice": level for every frame from `from`, 0 to 1, by tools/voice_level.py */ level?: number[] };
export type Orb = {
  name: string; /** core, body, rim */ colors: [string, string, string]; /** what it is when it is dull */ ash?: string;
  /** orbs of one group melt into one body when they are near */ group?: string; /** px over which they melt, 60 */ stick?: number;
  in?: number; out?: number; /** squashed or beating, its lowest point stays where it is */ foot?: boolean;
  keys: OrbKey[]; pulse?: Pulse[]; /** jumps: { at, h px, len } and it lands softly */ hops?: { at: number; h: number; len?: number }[];
  /** goes round another orb: half axes a and b in px, period in frames (minus: the other way), start and tilt in degrees */ orbit?: { of: string; a: number; b: number; period: number; start?: number; tilt?: number };
  /** start of the turn of the colours, 0 to 1 */ turn?: number;
};
export type Ring = { of: string; at: number; n?: number; every?: number; len?: number; /** px it travels out of the edge */ reach?: number; width?: number; /** 0 to 1 */ amount?: number; color?: string; /** closes in instead of leaving */ inward?: boolean };
export type GroundKey = { at: number; color: string; /** colour of the type on it */ type?: string; how?: "fade" | "ring" | "cut"; of?: string; len?: number; /** px of the soft edge of a ring */ soft?: number };
export type Move = { at: number; len?: number; curve?: Curve; dx?: number; dy?: number; /** times its size */ s?: number };
export type Word = {
  say: string; /** first frame, or one for every word */ in: number | number[]; out: number;
  /** middle (or edge, with `align`) and optical middle of the line */ x?: number; y?: number; size: number; wght?: number; track?: number; pairs?: Record<string, number>; align?: "l" | "c" | "r"; lead?: number; /** stand on the base line these other words would have */ level?: string;
  color?: string; /** colour of whatever lies over an orb, cut exactly at its edge */ onOrb?: string; /** the orb covers it */ behind?: boolean;
  /** lit: only as bright as the light of the orbs that reaches it */ as?: "plain" | "lit";
  how?: "focus" | "rise" | "out" | "cut" | "land"; go?: "fade" | "in" | "drop" | "lift" | "cut"; /** frames between letters */ step?: number; /** for "out" and "in": the orb, else the nearest */ orb?: string;
  /** goes along with this orb */ ride?: string; /** set on a circle round an orb: gap px from its edge, `at` degrees of the middle (0 top, 90 right), spin in degrees a second, inside: reads from the lower side */ round?: { of: string; gap: number; at?: number; spin?: number; under?: boolean };
  moves?: Move[]; /** signs, counted from 0, that are not drawn: a stop that is an orb */ hide?: number[];
  last?: number; /** runs off the frame on purpose */ loose?: boolean; /** not checked for contrast */ dim?: boolean;
};
export type Pile = { on: string; say: string | string[]; /** contact of each line */ at: number[]; size: number; /** make every line this wide; size is then only the limit */ width?: number; wght?: number; track?: number; /** one, or one for every line */ color?: string | string[]; onOrb?: string; /** px between the ink of two lines, 0.13 of the size */ gap?: number; /** squash each line adds, 0.06; one, or one for every line (0: it weighs nothing) */ press?: number | number[]; /** px and degrees of disorder, 1 is normal */ mess?: number; /** the top one is lifted off at this frame, the next follow; or one frame for every line, 9999 for one that stays */ off?: number | number[]; /** from a frame on all lines but one are pale */ hold?: { at: number; line: number; /** what is left of the others, 0.2 */ others?: number; len?: number; /** and at this frame the line itself goes pale too */ out?: number; /** from here all are as before */ back?: number }; offEvery?: number; /** px above its place where a line starts to fall */ from?: number; last?: number };
export type Sound = { f: number; s: string; db?: number; note?: string; to?: string; len?: number; pan?: number; room?: number };
export type Bed = { from: number; to: number; chord: string[]; db?: number; bright?: number; fade?: number; fall?: number };
export type Film = {
  id: string; frames: number; /** frame of the last information */ rest_from: number; face: string; wght?: number; track?: number;
  ground: GroundKey[]; orbs: Orb[]; rings?: Ring[]; words: Word[]; piles?: Pile[]; /** px of still noise that hides steps, 1 */ grain?: number;
  /** grounds the film stands on, for the check: [name, frame] */ grounds: [string, number][];
  bed: Bed[]; sounds: Sound[]; fx_db?: number; bed_db?: number;
};

// ---------- orbs
const named = <T extends { name: string }>(list: T[], name: string, what: string) => { const o = list.find((q) => q.name === name); if (!o) throw new Error(`no ${what} called "${name}"; there are: ${list.map((q) => q.name).join(", ") || "none"}`); return o; };
export const orbOf = (film: Film, name: string) => named(film.orbs, name, "orb");
const START = { x: 540, y: 860, r: 300, ...MOODS.calm, squash: 0, lean: 0, veil: 0, veilDir: 180, throw: 1 };
type State = typeof START;
const expanded = new WeakMap<Orb, OrbKey[]>();
const keysOf = (o: Orb) => { let k = expanded.get(o); if (!k) { k = o.keys.map(({ mood, ...rest }, i) => ({ ...(i ? {} : START), ...(mood ? MOODS[mood] : {}), ...rest })) as OrbKey[]; expanded.set(o, k); } return k; };
const phases = new WeakMap<Orb, number[]>();
/** The turn of the colours is added up frame by frame, so that a change of speed never makes them jump. */
const phaseAt = (o: Orb, f: number) => { let p = phases.get(o); if (!p) phases.set(o, (p = [o.turn ?? 0.1])); while (p.length <= f) p.push(p[p.length - 1]! + (keyed(p.length - 1, keysOf(o)).flow ?? 0) / 30); return p[Math.max(0, Math.round(f))]!; };
const beats = new WeakMap<Pulse, number[]>();
const beatList = (p: Pulse) => {
  let b = beats.get(p); if (b) return b; b = [];
  const [a, z] = Array.isArray(p.every) ? p.every : [p.every, p.every];
  for (let t = p.from, n = 0; t < p.to && n < 999; n++) { if (!p.skip?.includes(n)) b.push(Math.round(t)); t += Math.max(4, mix(a, z, clamp((t - p.from) / (p.to - p.from))) * (1 + (p.loose ?? 0) * 1.3 * (chance(n + p.from, 5) - 0.5))); }
  beats.set(p, b); return b;
};
/** Frames of the beats of an orb, for cuts and sounds. */
export const beatsOf = (film: Film | Orb, name?: string) => ("orbs" in film ? orbOf(film, name!) : film).pulse?.filter((p) => p.kind !== "voice").flatMap(beatList).sort((a, b) => a - b) ?? [];
/** The sound of the beats of an orb: two low strokes each. Spread it into `sounds`. */
export const beatSounds = (o: Orb, db = -24, note = "D2"): Sound[] => (o.pulse ?? []).filter((p) => p.kind !== "voice" && p.kind !== "breath").flatMap((p) => beatList(p).flatMap((f) => [{ f, s: "heart", note, db }, ...(p.kind === "beat" ? [] : [{ f: f + 7, s: "heart", note, db: db - 5 }])]));
const stroke = (t: number) => (t < 0 ? 0 : t < 3 ? Math.sin(((t + 1) / 4) * (Math.PI / 2)) : Math.exp(-(t - 3) / 6.5));
const swellAt = (o: Orb, f: number) => {
  let s = 0;
  for (const p of o.pulse ?? []) {
    if (f < p.from || f > p.to + 40) continue;
    const a = p.amount ?? 0.05;
    if (p.kind === "voice") { const l = (i: number) => p.level?.[clamp(i, 0, p.level.length - 1)] ?? 0, i = Math.floor(f - p.from); if (f < p.to) s += a * (0.25 * l(i - 1) + 0.5 * l(i) + 0.25 * l(i + 1)); continue; }
    const b = beatList(p);
    if (p.kind === "breath") { const i = b.findLastIndex((t) => t <= f); if (i >= 0) { const n = b[i + 1] ?? p.to, t = clamp((f - b[i]!) / Math.max(1, n - b[i]!)); s += a * Math.sin(Math.PI * Math.pow(t, 0.8)) ** 2; } continue; }
    let v = 0; for (const t of b) if (f >= t && f < t + 45) v = Math.max(v, stroke(f - t), p.kind === "beat" ? 0 : 0.55 * stroke(f - t - 7));
    s += a * v;
  }
  return s;
};
const nth = (v: number | number[] | undefined, i: number, or: number) => (Array.isArray(v) ? (v[Math.min(i, v.length - 1)] ?? or) : (v ?? or));
const pressAt = (film: Film, o: Orb, f: number) => {
  let q = 0;
  for (const p of film.piles ?? []) if (p.on === o.name) p.at.forEach((at, i) => { const k = nth(p.press, i, 0.06); q += k * sag(f, at, 16); const off = offAt(p, i); if (off !== undefined) q -= k * sag(f, off, 30); });
  return q;
};
const offAt = (p: Pile, i: number) => (p.off === undefined ? undefined : Array.isArray(p.off) ? p.off[i] : p.off + (p.at.length - 1 - i) * (p.offEvery ?? 2));
export type OrbState = State & { orb: Orb; /** half axes in px */ a: number; b: number; /** 2 round, more: flat on top */ n: number; turn: number; swell: number; /** in front of (1) or behind (-1) what it goes round */ side: number; f: number };
/** Everything about one orb at one frame. */
export const orbAt = (film: Film, name: string, f: number): OrbState => {
  const o = orbOf(film, name), k = keyed(f, keysOf(o)) as unknown as State, swell = swellAt(o, f);
  let { x, y } = k, side = 1, q = k.squash + pressAt(film, o, f), hop = 0;
  if (o.orbit) { const c = orbAt(film, o.orbit.of, f), t = ((o.orbit.start ?? 0) * Math.PI) / 180 + (2 * Math.PI * f) / o.orbit.period, e = ((o.orbit.tilt ?? 0) * Math.PI) / 180, u = Math.cos(t) * o.orbit.a, v = Math.sin(t) * o.orbit.b; x = c.x + u * Math.cos(e) - v * Math.sin(e); y = c.y + u * Math.sin(e) + v * Math.cos(e); side = Math.sin(t) >= 0 ? 1 : -1; }
  for (const h of o.hops ?? []) { const len = h.len ?? 18, t = (f - h.at) / len; if (t > 0 && t < 1) { hop += h.h * 4 * t * (1 - t); q -= 0.1 * Math.sin(Math.PI * t); } if (t < 0 && t > -4 / len) q += 0.1 * (1 + (t * len) / 4); if (t >= 1) { const d = f - h.at - len; if (d < 20) q += 0.14 * Math.exp(-d / 4) * Math.cos(d / 2.6); } }
  q = clamp(q, -0.5, 0.82);
  const r = k.r * (1 + swell), sy = 1 - q, b = r * sy, a = r / Math.sqrt(sy);
  if (o.foot) y += k.r - b;
  return { ...k, x, y: y - hop, r, a, b, n: 2 + 1.6 * clamp(q, 0, 1), squash: q, turn: phaseAt(o, f), swell, side, orb: o, f };
};
export const isOn = (o: Orb, f: number) => f >= (o.in ?? 0) && f < (o.out ?? 1e9);
/** Signed distance to the outline in px: below 0 inside. `p` is 0 in the middle and 1 on the outline. */
export const shapeOf = (s: OrbState) => {
  const e = (s.lean * Math.PI) / 180, c = Math.cos(e), d = Math.sin(e), { a, b, n, tension: T, f } = s, small = Math.min(a, b);
  return (X: number, Y: number): { d: number; p: number; u: number; v: number } => {
    const dx = X - s.x, dy = Y - s.y, u = (dx * c + dy * d) / a, v = (-dx * d + dy * c) / b, au = Math.abs(u), av = Math.abs(v);
    let p: number, g: number;
    if (n < 2.001) { p = Math.sqrt(u * u + v * v); g = p < 1e-4 ? 1 / small : Math.sqrt((u / a) ** 2 + (v / b) ** 2) / p; }
    else { p = Math.pow(Math.pow(au, n) + Math.pow(av, n), 1 / n); const w = Math.pow(Math.max(p, 1e-4), 1 - n); g = p < 0.02 ? 1 / small : Math.hypot((w * Math.pow(au, n - 1)) / a, (w * Math.pow(av, n - 1)) / b); }
    if (T > 0.001) { const t = Math.atan2(v, u); p /= 1 + 0.025 * T * (Math.sin(3 * t + f * 0.19) + 0.8 * Math.sin(4 * t - f * 0.27 + 1) + 0.6 * Math.sin(6 * t + f * 0.37 + 2) * Math.sin(f * 0.11 + t)) * clamp(p * 1.5); }
    return { d: (p - 1) / Math.max(g, 1e-6), p, u, v };
  };
};
/** The point of its outline in a direction (degrees, 0 right, 90 down), to set things against. */
export const edgeOf = (film: Film, name: string, f: number, deg: number) => { const s = orbAt(film, name, f), q = shapeOf(s), t = (deg * Math.PI) / 180; let lo = 0, hi = Math.max(s.a, s.b) * 1.5; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (q(s.x + m * Math.cos(t), s.y + m * Math.sin(t)).d < 0) lo = m; else hi = m; } return { x: s.x + lo * Math.cos(t), y: s.y + lo * Math.sin(t) }; };
/** Radius at which an orb with this middle covers the whole frame. */
export const fill = (x = 540, y = 960) => Math.ceil(Math.hypot(Math.max(x, 1080 - x), Math.max(y, 1920 - y)) * 1.07);

// ---------- colour
type Lab = Rgb;
export const toLab = ([r, g, b]: Rgb): Lab => { const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b); return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; };
export const fromLab = ([L, a, b]: Lab): Rgb => { const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3; return [Math.max(0, 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), Math.max(0, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), Math.max(0, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)]; };
const labs = new Map<string, Lab>();
export const lab = (h: string): Lab => { let v = labs.get(h); if (!v) labs.set(h, (v = toLab(linear(h)))); return v; };
const mixLab = (a: Lab, b: Lab, t: number): Lab => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
/** Ash of an orb without one of its own: its body colour with most of the colour and some light gone. */
const ashOf = (o: Orb): Lab => { if (o.ash) return lab(o.ash); const c = lab(o.colors[1]); return [c[0] * 0.62, c[1] * 0.25, c[2] * 0.25]; };
/** Places of the three colours on the ball: each half of it always shows all three. */
const SPOTS: [number, number, number, number][] = [[0.1, -0.62, 0.78, 0], [-0.35, -0.5, -0.79, 0], [0.86, 0.1, 0.2, 1], [-0.82, 0.05, 0.3, 1], [0.1, 0.1, -1, 1], [0.15, 0.94, 0.2, 2], [-0.55, 0.62, -0.5, 2], [0.72, 0.5, -0.5, 2]];
/** Colour of the body at a place on it: u, v from -1 to 1. In linear light. */
export const bodyColor = (s: OrbState) => {
  const t = s.turn * 2 * Math.PI, ct = Math.cos(t), st = Math.sin(t), w1 = Math.sin(t * 0.61 + 1) * 1.15, cw = Math.cos(w1), sw = Math.sin(w1);
  const spots = SPOTS.map(([x, y, z, c]) => { const n = Math.hypot(x, y, z), X = (x * ct + z * st) / n, Z = (-x * st + z * ct) / n, Y = y / n; return [X * cw - Y * sw, X * sw + Y * cw, Z, c] as const; });
  const cols = s.orb.colors.map(lab) as [Lab, Lab, Lab], ash = ashOf(s.orb), power = s.power + s.swell * 1.6 * s.power, e = (s.veilDir * Math.PI) / 180, vx = Math.cos(e), vy = Math.sin(e), front = 1.5 - 3 * s.veil;
  return (u: number, v: number, p: number): Rgb => {
    const q = Math.min(1, p), z = Math.sqrt(Math.max(0, 1.04 - q * q)); let L = 0, A = 0, B = 0, W = 0;
    for (const k of spots) { const w = Math.exp(4.4 * (u * k[0] + v * k[1] + z * k[2])), c = cols[k[3]]!; L += w * c[0]; A += w * c[1]; B += w * c[2]; W += w; }
    const rim = 0.28 * q ** 5, r = cols[2];
    let c: Lab = [mix(L / W, r[0], rim), mix(A / W, r[1], rim), mix(B / W, r[2], rim)];
    if (s.dull > 0) c = mixLab(c, [mix(ash[0], c[0], 0.22), ash[1], ash[2]], s.dull);
    let k = power <= 1 ? 0.16 + 0.84 * Math.max(0, power) : 1 + (power - 1) * 0.5;
    if (s.veil > 0) { const d = u * vx + v * vy, m = clamp((d - front) / 0.9 + 0.5); k *= 1 - 0.86 * m * m * (3 - 2 * m); }
    const o = fromLab(c); return [o[0] * k, o[1] * k, o[2] * k];
  };
};
/** The one colour its light has on the ground and on type, with its strength. */
export const lightOf = (s: OrbState) => { const [a, b, c] = s.orb.colors.map(lab) as [Lab, Lab, Lab], m = mixLab([0, 1, 2].map((i) => 0.25 * a[i]! + 0.5 * b[i]! + 0.25 * c[i]!) as Lab, ashOf(s.orb), s.dull * 0.8), rgb = fromLab(m); return { rgb, k: Math.max(0, s.power * (1 + 2.2 * s.swell)) * (1 - 0.8 * s.dull) * (1 - 0.85 * s.veil) * s.throw }; };
/** Share of its light at d px from its edge. */
export const fallOff = (s: OrbState, d: number) => { const q = 1 + Math.max(0, d) / (0.62 * Math.sqrt(s.a * s.b) + 60); return 1 / (q * q * Math.sqrt(q)); };

// ---------- ground
export type GroundState = { a: Lab; b: Lab; ta: Lab; tb: Lab; /** share of b at a point */ t: ((x: number, y: number) => number) | number };
export const groundAt = (film: Film, f: number): GroundState => {
  const g = film.ground; let i = 0; while (i + 1 < g.length && g[i + 1]!.at <= f) i++;
  const typeOf = (k: GroundKey, j: number): string => k.type ?? (j > 0 ? typeOf(g[j - 1]!, j - 1) : "#FFFFFF"), k = g[i]!, p = g[Math.max(0, i - 1)]!, base = { a: lab(p.color), b: lab(k.color), ta: lab(typeOf(p, Math.max(0, i - 1))), tb: lab(typeOf(k, i)) };
  const len = k.len ?? 24, how = k.how ?? "fade";
  if (i === 0 || how === "cut" || f >= k.at + len) return { ...base, t: 1 };
  if (how === "fade") return { ...base, t: curve("hand", f, k.at, len) };
  const s = orbAt(film, k.of ?? film.orbs[0]!.name, f), w = k.soft ?? 240, R = s.r * 0.6 + (fill(s.x, s.y) + w - s.r * 0.6) * curve("hand", f, k.at, len) ** 1.2;
  return { ...base, t: (x, y) => { const v = clamp((R - Math.hypot(x - s.x, y - s.y)) / w + 0.5); return v * v * (3 - 2 * v); } };
};
export const ringsAt = (film: Film, f: number) => (film.rings ?? []).flatMap((g) => Array.from({ length: g.n ?? 1 }, (_, i) => {
  const len = g.len ?? 60, t = (f - g.at - i * (g.every ?? 30)) / len; if (t <= 0 || t >= 1) return null;
  const s = orbAt(film, g.of, f), go = 1 - (1 - t) ** 2, reach = g.reach ?? 700, d = g.inward ? reach * (1 - go) : reach * go;
  return { s, d, w: (g.width ?? 90) * (0.4 + (g.inward ? 1 - go : go)), k: (g.amount ?? 0.5) * (g.inward ? t : (1 - t) ** 1.4) * clamp(t * 8), c: lab(g.color ?? s.orb.colors[1]) };
}).filter((q) => q !== null));

// ---------- type
type Styled = { size: number; wght?: number; track?: number; pairs?: Record<string, number> };
export const styleOf = (film: { face: string; track?: number; wght?: number }, w: Styled): Style => ({ size: w.size, wght: w.wght ?? film.wght ?? 600, font: film.face, pairs: w.pairs, track: w.track ?? film.track ?? 0.004 - 0.034 * clamp((w.size - 50) / 170) });
const drop = (text: string, st: Style) => { const l = layout(text, st), tall = [...text].filter((c) => /[A-Zbdfhiıklt@]/.test(c)).length / Math.max(1, [...text].filter((c) => c !== " ").length); return (l.xh + (l.cap - l.xh) * clamp(0.35 + tall)) / 2; };
export type Letter = { ch: string; i: number; word: number; d: string; /** start of the outline on the base line */ x: number; y: number; /** ink box as set */ x0: number; x1: number; y0: number; y1: number; rot: number };
type Face = { face: string; track?: number; wght?: number };
/** Every letter of a word of the film as it is set, before it moves. */
export const place = (film: Face, w: Word): Letter[] => {
  const st = styleOf(film, w), lines = w.say.split("\n"), lead = (w.lead ?? 1.02) * w.size, out: Letter[] = []; let word = 0, base = 0;
  lines.forEach((text, n) => {
    const l = layout(text, st), left = startX(l, w.x ?? 540, w.align ?? "c"), y = (w.y ?? 860) + (n - (lines.length - 1) / 2) * lead + drop(w.level ?? text, st);
    for (const g of l.glyphs) out.push({ ch: g.ch, i: base + g.i, word: word + (text.slice(0, g.i).match(/ /g) ?? []).length, d: g.d, x: left + g.x, y, x0: left + g.x0, x1: left + g.x1, y0: y + g.y0, y1: y + g.y1, rot: 0 });
    word += (text.match(/ /g) ?? []).length + 1; base += text.length + 1;
  });
  return out;
};
export const boxOf = (ls: { x0: number; x1: number; y0: number; y1: number }[]) => [Math.min(...ls.map((l) => l.x0)), Math.min(...ls.map((l) => l.y0)), Math.max(...ls.map((l) => l.x1)), Math.max(...ls.map((l) => l.y1))] as [number, number, number, number];
/** Middle and radius of a round sign of a word, so that an orb can be it: give its number with `hide`. Full stop: last sign. Inside of an o: `holeOf`. */
export const signOf = (film: Face, w: Word, i = w.say.length - 1) => { const l = place(film, w).find((q) => q.i === i); if (!l) throw new Error(`no letter ${i} in "${w.say}"`); return { x: (l.x0 + l.x1) / 2, y: (l.y0 + l.y1) / 2, r: Math.max(l.x1 - l.x0, l.y1 - l.y0) / 2 }; };
/** Dot of an i or j: write the word with "ı" in its place. */
export const dotOf = (film: Face, w: Word, i: number) => { const l = place(film, w).find((q) => q.i === i), st = styleOf(film, w), a = layout("i", st).glyphs[0]!, b = layout("ı", st).glyphs[0]!; if (!l) throw new Error(`no letter ${i} in "${w.say}"`); const r = Math.max(b.x1 - b.x0, a.x1 - a.x0) / 2; return { x: (l.x0 + l.x1) / 2, y: l.y + a.y0 + r, r }; };
/** Inside of a round letter (o, O, e, a, d): a ball that sits in it. `i` is the number of the sign. */
export const holeOf = (film: Face, w: Word, i: number, share = 0.56) => { const q = signOf(film, w, i); return { x: q.x, y: q.y, r: q.r * share }; };

/** One letter as it is drawn: moved by dx, dy, `s` times its size and turned about ox, oy, v how much of it, blur px. */
export type Shown = { l: Letter; v: number; blur: number; dx: number; dy: number; s: number; ox: number; oy: number; rot: number };
const first = (w: Word) => (Array.isArray(w.in) ? w.in[0]! : w.in);
export const onScreen = (w: Word, f: number) => f >= first(w) - 10 && f < w.out;
const nearest = (film: Film, w: Word, f: number, x: number, y: number) => { if (w.orb) return orbAt(film, w.orb, f); const on = film.orbs.filter((o) => isOn(o, f)).map((o) => orbAt(film, o.name, f)); return on.sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0]; };
export const showWord = (film: Film, w: Word, f: number): Shown[] => {
  const ls = place(film, w), box = boxOf(ls), cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2, how = w.how ?? "focus", go = w.go ?? "fade", stays = w.out >= film.frames;
  let mx = 0, my = 0, ms = 1;
  for (const m of w.moves ?? []) { const t = curve(m.curve ?? "hand", f, m.at, m.len ?? 20); mx += (m.dx ?? 0) * t; my += (m.dy ?? 0) * t; ms *= Math.pow(m.s ?? 1, t); }
  if (w.ride) { const a = orbAt(film, w.ride, Math.max(0, first(w))), b = orbAt(film, w.ride, f); mx += b.x - a.x; my += b.y - b.b + b.r - (a.y - a.b + a.r); }
  let round: ((l: Letter) => { x: number; y: number; rot: number }) | null = null;
  if (w.round) {
    const s = orbAt(film, w.round.of, f), st = styleOf(film, w), u = w.round.under, half = layout("x", st).xh, R = s.r + w.round.gap + (u ? half : 0), mid = ((w.round.at ?? 0) + ((w.round.spin ?? 0) * (f - first(w))) / 30) * (Math.PI / 180);
    round = (l) => { const d = ((l.x0 + l.x1) / 2 - cx) / (R + (u ? -half / 2 : half / 2)), a = mid + (u ? -d : d); return { x: s.x + R * Math.sin(a), y: s.y - R * Math.cos(a), rot: a + (u ? Math.PI : 0) }; };
  }
  return ls.filter((l) => !w.hide?.includes(l.i)).map((l) => {
    const at = Array.isArray(w.in) ? w.in[Math.min(l.word, w.in.length - 1)]! : w.in, step = w.step ?? (how === "focus" ? 0.6 : how === "out" ? 0.5 : 0), own = Array.isArray(w.in) ? ls.findIndex((q) => q.word === l.word) : 0, n = ls.indexOf(l) - own, a = at + n * step;
    let v = f >= at ? 1 : 0, blur = 0, dx = 0, dy = 0, s = 1, ox = cx, oy = cy;
    if (how === "focus") { const t = soft(f, a - 1, 11); v = clamp(t * 1.25); blur = (1 - t) * Math.min(26, w.size * 0.13); }
    if (how === "rise") { const t = soft(f, a - 1, 12); v = clamp(t * 1.3); dy = (1 - t) * w.size * 0.34; }
    if (how === "land") { const t = lin(f, at - 9, at); v = f < at - 9 ? 0 : clamp(t * 3); dy = -(1 - t * t) * 520; }
    if (how === "out") { const q = nearest(film, w, Math.max(0, f), cx, cy), t = glide(f, a - 1, 18); v = clamp(t * 1.8); if (q) { dx = (q.x - (l.x0 + l.x1) / 2) * (1 - t); dy = (q.y - (l.y0 + l.y1) / 2) * (1 - t); } s = 0.15 + 0.85 * t; ox = (l.x0 + l.x1) / 2; oy = (l.y0 + l.y1) / 2; }
    if (!stays) {
      if (go === "fade") v *= 1 - lin(f, w.out - 7, w.out);
      if (go === "drop") { const t = lin(f, w.out - 11, w.out); dy += t * t * 420; v *= 1 - lin(f, w.out - 5, w.out); }
      if (go === "lift") { const t = lin(f, w.out - 11, w.out); dy -= t * t * 520; v *= 1 - lin(f, w.out - 5, w.out); }
      if (go === "in") { const q = nearest(film, w, f, cx, cy), t = lin(f, w.out - 12 + Math.min(5, n * 0.4), w.out - 1) ** 2; if (q) { dx += (q.x - (l.x0 + l.x1) / 2) * t; dy += (q.y - (l.y0 + l.y1) / 2) * t; } s *= 1 - 0.9 * t; v *= 1 - t ** 4; ox = (l.x0 + l.x1) / 2; oy = (l.y0 + l.y1) / 2; }
      if (f >= w.out) v = 0;
    }
    let rot = 0;
    if (round) { const q = round(l); ox = (l.x0 + l.x1) / 2; oy = l.y; dx += q.x - ox; dy += q.y - oy; rot = q.rot; }
    else if (ms !== 1) { const k = ms; dx += ((l.x0 + l.x1) / 2 - cx) * (k - 1) * (s === 1 && ox === cx ? 0 : 1); dy += (oy - cy) * (k - 1) * (ox === cx ? 0 : 1); s *= k; }
    return { l, v: clamp(v), blur, dx: dx + mx, dy: dy + my, s, ox, oy, rot };
  });
};
/** Ink box of a letter where it is drawn. */
export const shownBox = (q: Shown) => { const c = Math.cos(q.rot), d = Math.sin(q.rot), p = [[q.l.x0, q.l.y0], [q.l.x1, q.l.y0], [q.l.x0, q.l.y1], [q.l.x1, q.l.y1]].map(([x, y]) => { const u = (x! - q.ox) * q.s, v = (y! - q.oy) * q.s; return [q.ox + q.dx + u * c - v * d, q.oy + q.dy + u * d + v * c]; }); return { x0: Math.min(...p.map((v) => v[0]!)), x1: Math.max(...p.map((v) => v[0]!)), y0: Math.min(...p.map((v) => v[1]!)), y1: Math.max(...p.map((v) => v[1]!)) }; };
/** The lines of a pile as they lie, from the lowest up. */
export const showPile = (film: Film, p: Pile, f: number): { say: string; n: number; word: Word; ls: Shown[] }[] => {
  const s = orbAt(film, p.on, f), out: { say: string; n: number; word: Word; ls: Shown[] }[] = [], mess = p.mess ?? 1;
  let top = s.y - s.b;
  p.at.forEach((at, i) => {
    const say = Array.isArray(p.say) ? p.say[i % p.say.length]! : p.say; let size = p.size;
    if (p.width) { const l = layout(say, styleOf(film, { size, wght: p.wght, track: p.track })); size = Math.min(p.size, (size * p.width) / (l.x1 - l.x0)); }
    const gap = p.gap ?? 0.13 * size, off = offAt(p, i), word: Word = { say, in: at, out: film.frames + 1, x: 0, y: 0, size, wght: p.wght, track: p.track, color: Array.isArray(p.color) ? p.color[i % p.color.length] : p.color, onOrb: p.onOrb }, ls = place(film, word), box = boxOf(ls), h = box[3] - box[1];
    if (f < at - 9) return;
    const t = lin(f, at - 9, at), fall = -(1 - t * t) * (p.from ?? 900), up = off === undefined ? 0 : lin(f, off, off + 13), rise = -(up ** 2) * 1900, x = s.x + (chance(i, 3) - 0.5) * 44 * mess, rot = (chance(i, 8) - 0.5) * 0.045 * mess * t;
    // while it falls it aims at where the top of the pile will be; lines below may still be sinking
    const y = top - gap - box[3] + fall + rise;
    const h0 = p.hold, dimmed = !h0 ? 1 : i === h0.line ? (h0.out === undefined ? 1 : mix(1, h0.others ?? 0.2, lin(f, h0.out, h0.out + (h0.len ?? 12)))) : mix(1, h0.others ?? 0.2, lin(f, h0.at, h0.at + (h0.len ?? 12))), pale = h0?.back === undefined ? dimmed : mix(dimmed, 1, lin(f, h0.back, h0.back + (h0.len ?? 12)));
    out.push({ say, n: i, word, ls: up >= 1 ? [] : ls.map((l) => ({ l, v: clamp(t * 4) * pale, blur: 0, dx: x, dy: y, s: 1, ox: 0, oy: box[3], rot })) });
    if (off === undefined || f < off) top -= gap + h; else top -= (gap + h) * (1 - up);
  });
  return out;
};

// ---------- what is seen at a point, for the check
const lum = (c: Rgb) => 0.2126 * Math.min(1, c[0]) + 0.7152 * Math.min(1, c[1]) + 0.0722 * Math.min(1, c[2]);
/** Everything that is not type, at a point: colour in linear light, and how much of it is orb. */
export const seenAt = (film: Film, f: number) => {
  const g = groundAt(film, f), pick = film.orbs.filter((o) => isOn(o, f)).map((o) => orbAt(film, o.name, f)), shapes = pick.map(shapeOf), cols = pick.map(bodyColor), light = pick.map(lightOf), rings = ringsAt(film, f);
  return (x: number, y: number) => {
    const t = typeof g.t === "number" ? g.t : g.t(x, y); let c = lightGround(mixLab(g.a, g.b, t), pick.map((s, i) => ({ k: light[i]!.k * fallOff(s, shapes[i]!(x, y).d), rgb: light[i]!.rgb })), rings.map((r) => ({ k: ringShare(r, x, y), c: r.c }))), cover = 0, lit = 0;
    pick.forEach((s, i) => { const q = shapes[i]!(x, y), a = coverOf(s, q.d); lit = Math.max(lit, light[i]!.k * fallOff(s, q.d)); if (a > 0) { const b = cols[i]!(q.u, q.v, q.p); c = c.map((v, k) => mix(v, b[k]!, a)) as Rgb; cover = Math.max(cover, a); } });
    return { rgb: c, lum: lum(c), cover, lit, type: fromLab(mixLab(g.ta, g.tb, t)) };
  };
};
export const ringShare = (r: { s: OrbState; d: number; w: number; k: number }, x: number, y: number) => { const e = (Math.hypot(x - r.s.x, y - r.s.y) - r.s.r - r.d) / r.w; return r.k * Math.exp(-e * e * 1.6); };
export const coverOf = (s: OrbState, d: number) => { const w = Math.max(0.7, s.edge * s.r * 1.1); const t = clamp(0.5 - d / (2 * w)); return t * t * (3 - 2 * t); };
/** Ground with the light of the orbs on it. A dark ground gets brighter, a pale one takes on the colour. */
export const lightGround = (g: Lab, lights: { k: number; rgb: Rgb }[], rings: { k: number; c: Lab }[]): Rgb => {
  let a = g; for (const r of rings) if (r.k > 0.002) a = mixLab(a, r.c, r.k);
  const base = fromLab(a), y = lum(base), dark = clamp(1 - y * 2.2), o: Rgb = [...base];
  for (const { k, rgb } of lights) { const m = Math.max(...rgb, 1e-4); for (let i = 0; i < 3; i++) o[i] = o[i]! * mix(1 - 0.42 * Math.min(1, k) * (1 - rgb[i]! / m), 1 + 1.5 * k * rgb[i]!, dark) + 0.055 * k * rgb[i]! * dark; }
  return o;
};
/** How bright a lit word is, 0 to 1, for the light that reaches it. */
export const litShare = (lit: number) => clamp(0.02 + 1.5 * lit);

const KEYS = {
  film: ["id", "frames", "rest_from", "face", "wght", "track", "ground", "orbs", "rings", "words", "piles", "grain", "grounds", "bed", "sounds", "fx_db", "bed_db"],
  orb: ["name", "colors", "ash", "group", "stick", "in", "out", "foot", "keys", "pulse", "hops", "orbit", "turn"], key: ["at", "len", "curve", "mood", ...Object.keys(START)],
  pulse: ["from", "to", "every", "kind", "amount", "loose", "skip", "level"], ring: ["of", "at", "n", "every", "len", "reach", "width", "amount", "color", "inward"], ground: ["at", "color", "type", "how", "of", "len", "soft"],
  word: ["say", "in", "out", "x", "y", "size", "wght", "track", "pairs", "align", "lead", "level", "color", "onOrb", "behind", "as", "how", "go", "step", "orb", "ride", "round", "moves", "hide", "last", "loose", "dim"],
  pile: ["on", "say", "at", "size", "width", "wght", "track", "color", "onOrb", "gap", "press", "mess", "off", "offEvery", "hold", "from", "last"], move: ["at", "len", "curve", "dx", "dy", "s"],
};
const VALUES: Record<string, string[]> = { curve: ["hand", "soft", "glide", "even", "fall", "sag", "cut"], mood: Object.keys(MOODS), kind: ["heart", "beat", "breath", "voice"], "ground.how": ["fade", "ring", "cut"], "word.how": ["focus", "rise", "out", "cut", "land"], go: ["fade", "in", "drop", "lift", "cut"], as: ["plain", "lit"], align: ["l", "c", "r"] };
const RANGE: Record<string, [number, number]> = { edge: [0, 1], flow: [-2, 2], tension: [0, 1], power: [0, 1.4], dull: [0, 1], squash: [-0.5, 0.8], veil: [0, 1], throw: [0, 3], r: [1, 4000], amount: [0, 1], loose: [0, 1], s: [0.01, 20], size: [10, 1600] };
/** What is wrong in a film as data: names, values, order in time. */
export const faultsOf = (film: Film): string[] => {
  const bad: string[] = [], orbs = film.orbs.map((o) => o.name);
  const look = (kind: keyof typeof KEYS, o: object, where: string) => { for (const [k, v] of Object.entries(o)) {
    if (!KEYS[kind].includes(k)) { bad.push(`${where}: there is no "${k}"; possible: ${KEYS[kind].join(" ")}`); continue; }
    const list = VALUES[`${kind}.${k}`] ?? VALUES[k]; if (list && typeof v === "string" && !list.includes(v)) bad.push(`${where}: ${k} "${v}" does not exist; possible: ${list.join(" ")}`);
    if (typeof v === "number" && (!Number.isFinite(v) || (RANGE[k] && (v < RANGE[k]![0] || v > RANGE[k]![1])))) bad.push(`${where}: ${k} ${v} is out of range${RANGE[k] ? ` (${RANGE[k]!.join(" to ")})` : ""}`);
    if (["of", "on", "orb", "ride"].includes(k) && typeof v === "string" && !orbs.includes(v)) bad.push(`${where}: ${k} "${v}": there is no such orb; there are ${orbs.join(", ")}`);
    if (Array.isArray(v) && k === "color" ? v.some((c) => !/^#[0-9a-fA-F]{6}$/.test(c)) : (k === "color" || k === "type" || k === "onOrb" || k === "ash") && !/^#[0-9a-fA-F]{6}$/.test(v as string)) bad.push(`${where}: ${k} "${v}" must be written #RRGGBB`);
  } };
  const order = (list: { at: number }[] = [], where: string) => list.forEach((k, i) => { if (i && k.at < list[i - 1]!.at) bad.push(`${where}: ${k.at} stands after ${list[i - 1]!.at}; keys must be in order of time`); });
  look("film", film, "film"); order(film.ground, "ground"); film.ground.forEach((g, i) => look("ground", g, `ground ${i}`));
  if (!film.ground.length || film.ground[0]!.at > 0) bad.push("ground: the first key must stand at 0");
  if (new Set(orbs).size < orbs.length) bad.push("two orbs have the same name");
  for (const o of film.orbs) { const n = `orb "${o.name}"`; look("orb", o, n); order(o.keys, `${n} keys`); if (!o.keys.length) bad.push(`${n}: needs at least one key`); o.keys.forEach((k, i) => { look("key", k, `${n} key ${i}`); if (i && o.orbit && (k.x !== undefined || k.y !== undefined)) bad.push(`${n}: with an orbit x and y do nothing`); }); if (o.colors.length !== 3 || o.colors.some((c) => !/^#[0-9a-fA-F]{6}$/.test(c))) bad.push(`${n}: colors are three times #RRGGBB: core, body, rim`); o.pulse?.forEach((p, i) => { look("pulse", p, `${n} pulse ${i}`); if (p.kind === "voice" && !p.level?.length) bad.push(`${n} pulse ${i}: kind "voice" needs level, see tools/voice_level.py`); if (p.to <= p.from) bad.push(`${n} pulse ${i}: ends before it starts`); }); if (o.orbit) look("ring", { of: o.orbit.of }, `${n} orbit`); }
  film.rings?.forEach((r, i) => look("ring", r, `ring ${i}`));
  film.words.forEach((w) => { const n = `"${w.say}"`; look("word", w, n); order(w.moves, `${n} moves`); w.moves?.forEach((m) => look("move", m, `${n} move`)); if (w.round) look("ring", { of: w.round.of }, `${n} round`); });
  film.piles?.forEach((p, i) => { look("pile", p, `pile ${i}`); p.at.forEach((v, k) => { if (k && v <= p.at[k - 1]!) bad.push(`pile ${i}: at must go up`); }); });
  return bad;
};
