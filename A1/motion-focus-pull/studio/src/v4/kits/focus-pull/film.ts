import { clamp, Curve, ease, lin, mix } from "./ease";
import { Form } from "./forms";
import { boxOf, fit, set } from "./type";

export type Look = {
  /** [frame, colour in the light, colour at the edge]; more than one: the ground changes from key to key. */
  ground: [number, string, string][];
  /** x, y and reach of the quiet light on the ground, in px. */
  light?: [number, number, number];
  ink: string; soft?: string; accent: string; face: string;
  /** Far things take on this share of the ground, 0 to 1, at `hazeAt` metres and beyond. */
  haze?: number; hazeAt?: number;
  /** What gathers or dissolves also gets thinner: over this share of the way, 0.3 to 1, default 0.34. Light type on a dark ground wants 0.9, or a grey veil is left. */ clear?: number;
};
export type Lens = { mm?: number; blades?: number; breath?: number; shutter?: number };
/** x, y: px that a thing 4 m away shifts; z: metres forward. Or: go where the thing `show` stands at x, y px (the middle of its ink, default the middle of the lens) at d metres. */
export type Pose = { x?: number; y?: number; z?: number; show?: string; d?: number };
export type Move = { at: number; len: number; x?: number; y?: number; z?: number; size?: number; s?: number; rot?: number; curve?: Curve; /** From here on x, y, z and size are as seen from this pose: a thing can go from one picture into another. Needs x, y and z. */ seen?: string };
export type Thing = {
  id: string; text?: string; form?: Form;
  /** As seen from this pose: x, y px (text: base line), z metres in front of the camera. A pair: first letter, last letter. */
  seen?: string; x: number; y: number; z: number | [number, number];
  size?: number; wide?: number; s?: number; rot?: number;
  align?: "c" | "l" | "r"; track?: number; lead?: number; face?: string; ink?: string; power?: number;
  /** A point of light (a small disc): out of focus it is an even disc of this strength, 0.1 to 1, however large the blur. */ lamp?: number;
  in?: number; out?: number;
  /** Frames in which it gathers out of complete blur from `in` on, and dissolves into it before `out`. For things that are not in the space before or after. */
  gather?: number; scatter?: number; move?: Move[]; tint?: { at: number; len: number; to: string }[];
  /** Not meant to be read: no check of reading time and place. */ set?: boolean;
  /** Frame at which its last word is spoken. */ last?: number;
};
export type FocusKey = { at: number; on?: string; z?: number; len?: number; curve?: Curve };
export type StopKey = { at: number; f: number; len?: number; curve?: Curve };
export type CameraKey = { at: number; pose: string; len?: number; curve?: Curve };
export type Film = {
  id: string; frames: number; look: Look; lens?: Lens; poses?: Record<string, Pose>; things: Thing[];
  focus: FocusKey[]; stop?: StopKey[]; camera?: CameraKey[]; rest_from?: number;
  bed?: unknown[]; sounds?: { f: number; s: string; [k: string]: unknown }[]; fx_db?: number; bed_db?: number;
};
/** The middle of the lens on the picture: pushes go towards it. */
export const MID: [number, number] = [540, 820];
const REF = 4; // metres at which the px of a pose count
export const mmOf = (film: Film) => film.lens?.mm ?? 85;
const FL = (film: Film) => mmOf(film) * 45; // px for a thing 1 m wide at 1 m: 24 mm of film are 1080 px
/** A lens that focuses nearer shows things a little larger. */
const breathing = (film: Film, s: number) => { const f = mmOf(film) / 1000; return 1 + (film.lens?.breath ?? 0.4) * (f / Math.max(0.15, s - f)); };
/** Blur radius in px of a thing at d metres when the lens is set to s metres. */
export const blurOf = (film: Film, stop: number, s: number, d: number) => Math.min(900, ((mmOf(film) ** 2 * 0.0225) / stop) * Math.abs(1 / s - 1 / d));

const asked: string[] = [];
const poseOf = (film: Film, name: string): { x: number; y: number; z: number } => {
  const p = name === "home" ? film.poses?.home ?? {} : film.poses?.[name];
  if (!p) throw new Error(`no pose "${name}": there are home${Object.keys(film.poses ?? {}).filter((k) => k !== "home").map((k) => ", " + k).join("")}`);
  if (p.show === undefined) return { x: p.x ?? 0, y: p.y ?? 0, z: p.z ?? 0 };
  const t = film.things.find((q) => q.id === p.show); if (!t) throw new Error(`pose "${name}" shows "${p.show}", there is no such thing`);
  if (asked.includes(name)) throw new Error(`pose "${name}" shows "${t.id}", and "${t.id}" is laid out as seen from "${name}": one of them must stand on its own`);
  asked.push(name);
  try {
    const still = { ...t, move: undefined }, w = worldOf(film, still, 0), d = p.d ?? 2.4, m = FL(film) * breathing(film, d), b = drawing(film, t).pieces, k = w.k / drawing(film, t).unit, all = boxOf(b);
    const X = w.X + ((all[0] + all[2]) / 2) * k, Y = w.Y + ((all[1] + all[3]) / 2) * k, F = FL(film);
    return { x: ((X - (((p.x ?? MID[0]) - MID[0]) * d) / m) * F) / REF, y: ((Y - (((p.y ?? MID[1]) - MID[1]) * d) / m) * F) / REF, z: near(w.Z) - d };
  } finally { asked.pop(); }
};
/** Where the camera is: x, y, z in metres. */
export const cameraAt = (film: Film, f: number): [number, number, number] => {
  const ks = film.camera ?? [{ at: 0, pose: "home" }], F = FL(film);
  const at = (k: CameraKey): [number, number, number] => { const p = poseOf(film, k.pose); return [(p.x * REF) / F, (p.y * REF) / F, p.z]; };
  let v = at(ks[0]!);
  for (const k of ks.slice(1)) if (f >= k.at) { const t = ease(k.curve, f, k.at, k.len ?? 24, "hand"), b = at(k); v = [0, 1, 2].map((i) => mix(v[i]!, b[i]!, t)) as [number, number, number]; }
  return v;
};
type World = { X: number; Y: number; Z: [number, number]; k: number; rot: number };
const near = (z: [number, number]) => 2 / (1 / z[0] + 1 / z[1]);
/** A thing in space: place in metres, and metres for one px of its drawing. */
export const worldOf = (film: Film, t: Thing, f: number): World => {
  const p = poseOf(film, t.seen ?? "home"), F = FL(film), px = (p.x * REF) / F, py = (p.y * REF) / F;
  const pair = (z: number | [number, number]): [number, number] => (typeof z === "number" ? [z, z] : z);
  const size = t.form ? t.s ?? 1 : t.size ?? (t.wide ? fit(t.text!, t.wide, t.face ?? film.look.face, t.track) : NaN);
  if (!(size > 0)) throw new Error(`"${t.id}" needs size or wide`);
  let from = { px, py, z: p.z };
  const lay = (x: number, y: number, z: [number, number]) => { const d = near(z), m = F * breathing(film, d); return { X: from.px + ((x - MID[0]) * d) / m, Y: from.py + ((y - MID[1]) * d) / m, q: d / m }; };
  let z = pair(t.z); const a = lay(t.x, t.y, z);
  let w: World = { X: a.X, Y: a.Y, Z: [p.z + z[0], p.z + z[1]], k: a.q * size, rot: t.rot ?? 0 };
  for (const m of t.move ?? []) {
    if (f < m.at) break;
    if (m.seen) { const q = poseOf(film, m.seen); from = { px: (q.x * REF) / F, py: (q.y * REF) / F, z: q.z }; }
    const e = ease(m.curve, f, m.at, m.len, "glide"), dz = m.z === undefined ? 0 : m.z - z[0]; z = [z[0] + dz, z[1] + dz];
    const b = lay(m.x ?? 0, m.y ?? 0, z), sz = t.form ? m.s : m.size;
    w = { X: m.x === undefined ? w.X : mix(w.X, b.X, e), Y: m.y === undefined ? w.Y : mix(w.Y, b.Y, e), Z: [mix(w.Z[0], from.z + z[0], e), mix(w.Z[1], from.z + z[1], e)], k: sz === undefined ? w.k : mix(w.k, b.q * sz, e), rot: m.rot === undefined ? w.rot : mix(w.rot, m.rot, e) };
  }
  return w;
};
export const thingOf = (film: Film, id: string) => { const t = film.things.find((q) => q.id === id); if (!t) throw new Error(`no thing "${id}"`); return t; };
/** Distance the lens is set to, in metres. A key with `on` follows its thing; when the next key begins, the pull starts from where the ring stood then. */
export const focusAt = (film: Film, f: number) => {
  const dist = (k: FocusKey, f: number) => { if (k.on !== undefined) { const cz = cameraAt(film, f)[2], w = worldOf(film, thingOf(film, k.on), f); return Math.max(0.12, near([Math.max(0.12, w.Z[0] - cz), Math.max(0.12, w.Z[1] - cz)])); } if (!(k.z! > 0)) throw new Error("a focus key needs on: an id, or z: metres"); return k.z!; };
  const ring = (n: number, f: number): number => { const k = film.focus[n]!, to = 1 / dist(k, f); if (!n) return to; const e = ease(k.curve, f, k.at, k.len ?? 18, "pull"); return e === 1 ? to : mix(ring(n - 1, k.at), to, e); };
  let n = 0; while (n + 1 < film.focus.length && film.focus[n + 1]!.at <= f) n++;
  return 1 / Math.max(0.004, ring(n, f));
};
export const stopAt = (film: Film, f: number) => {
  const ks = film.stop ?? [{ at: 0, f: 1.4 }]; let v = Math.log(ks[0]!.f);
  for (const k of ks.slice(1)) if (f >= k.at) v = mix(v, Math.log(k.f), ease(k.curve, f, k.at, k.len ?? 24, "hand"));
  return Math.exp(v);
};
const rgb = (c: string) => { if (!/^#[0-9a-f]{6}$/i.test(c)) throw new Error(`"${c}" is not a colour like #1B1A19`); return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255); };
export const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
export const mixHex = (a: string, b: string, t: number) => { const p = rgb(a), q = rgb(b); return "#" + p.map((v, i) => Math.round(mix(v, q[i]!, t) * 255).toString(16).padStart(2, "0")).join(""); };
export const light3 = (c: string) => rgb(c).map(linear) as [number, number, number];
export const groundAt = (film: Film, f: number): [string, string] => {
  const g = film.look.ground; let i = 0; while (i + 1 < g.length && g[i + 1]![0] <= f) i++;
  const a = g[i]!, b = g[i + 1]; if (!b) return [a[1], a[2]];
  const t = clamp((f - a[0]) / (b[0] - a[0])); return [mixHex(a[1], b[1], t), mixHex(a[2], b[2], t)];
};
const named = (film: Film, c = "ink", f = 0) => (c === "ink" ? film.look.ink : c === "soft" ? film.look.soft ?? mixHex(film.look.ink, film.look.ground[0]![1], 0.4) : c === "accent" ? film.look.accent : c === "ground" ? groundAt(film, f)[0] : c);
export const inkAt = (film: Film, t: Thing, f: number) => { let c = named(film, t.ink, f); for (const k of t.tint ?? []) if (f >= k.at) c = mixHex(c, named(film, k.to, f), ease("hand", f, k.at, k.len, "hand")); return c; };

/** One flat piece at one distance, ready to be drawn: a whole word, or one letter of a word that stands in depth. */
export type Piece = { id: string; d: number; r: number; /** px on screen for one unit of the drawing */ k: number; x: number; y: number; rot: number; vx: number; vy: number; outlines: { d: string; x: number; y: number }[]; rule: "nonzero" | "evenodd"; /** ink on screen, without blur */ box: [number, number, number, number]; ink: string; power: number; lamp?: number; /** thickness of its strokes in px */ stem: number; /** 0 to 1 while it gathers or dissolves */ here: number };
const cache = new WeakMap<Thing, { pieces: { outlines: { d: string; x: number; y: number }[]; box: [number, number, number, number]; u: number }[]; unit: number; face: string }>();
const drawing = (film: Film, t: Thing) => {
  const face = t.face ?? film.look.face, old = cache.get(t); if (old && old.face === face) return old;
  let v;
  if (t.form) v = { pieces: [{ outlines: [{ d: t.form.d, x: 0, y: 0 }], box: t.form.box, u: 0 }], unit: 1, face };
  else {
    const ls = set(t.text!, face, t), b = boxOf(ls), deep = typeof t.z !== "number" && t.z[0] !== t.z[1];
    v = { unit: 1000, face, pieces: deep ? ls.map((l) => ({ outlines: [l], box: l.box, u: clamp(((l.box[0] + l.box[2]) / 2 - b[0]) / (b[2] - b[0])) })) : [{ outlines: ls, box: b, u: 0 }] };
    if (deep) { const us = v.pieces.map((p) => p.u), a = Math.min(...us), c = Math.max(...us); for (const p of v.pieces) p.u = c > a ? (p.u - a) / (c - a) : 0; }
  }
  cache.set(t, v); return v;
};
/** Everything that is in front of the lens at frame f, far things first. */
export const piecesAt = (film: Film, f: number): Piece[] => {
  const C = cameraAt(film, f), s = focusAt(film, f), stop = stopAt(film, f), m = FL(film) * breathing(film, s), out: Piece[] = [];
  const C0 = cameraAt(film, f - 0.5), C1 = cameraAt(film, f + 0.5), shutter = film.lens?.shutter ?? 0.5;
  for (const t of film.things) {
    if (f < (t.in ?? 0) || f >= (t.out ?? film.frames)) continue;
    const w = worldOf(film, t, f), g = drawing(film, t), w0 = t.move ? worldOf(film, t, f - 0.5) : w, w1 = t.move ? worldOf(film, t, f + 0.5) : w;
    const mid = near([Math.max(0.05, w.Z[0]), Math.max(0.05, w.Z[1])]);
    for (const p of g.pieces) {
      const Z = (q: World) => mix(q.Z[0], q.Z[1], p.u), d = Z(w) - C[2]; if (d < 0.1) continue;
      // letters in depth keep their place in the word as seen from the pose: farther ones are larger and wider apart in space
      const q = poseOf(film, t.seen ?? "home"), P = [(q.x * REF) / FL(film), (q.y * REF) / FL(film)], grow = g.pieces.length > 1 ? (Z(w) - q.z) / (near([w.Z[0] - q.z, w.Z[1] - q.z])) : 1;
      const k = (w.k / g.unit) * grow * (m / d), on = (W: World, c: number[], dd: number) => [MID[0] + ((P[0]! + (W.X - P[0]!) * grow - c[0]!) * m) / dd, MID[1] + ((P[1]! + (W.Y - P[1]!) * grow - c[1]!) * m) / dd];
      const [x, y] = on(w, C, d) as [number, number], a = on(w0, C0, Math.max(0.05, Z(w0) - C0[2])), b = on(w1, C1, Math.max(0.05, Z(w1) - C1[2]));
      const stem = (t.form ? Math.min(p.box[2] - p.box[0], p.box[3] - p.box[1]) : 90) * k, away = Math.max(t.gather ? 1 - lin(f, (t.in ?? 0) - 1, (t.in ?? 0) + t.gather) : 0, t.scatter ? lin(f, (t.out ?? film.frames) - 1 - t.scatter, (t.out ?? film.frames)) : 0);
      const r = Math.hypot(blurOf(film, stop, s, d), (t.form ? 2.2 : film.look.clear ? 4 : 9) * stem * Math.pow(away, 1.9)), c = Math.cos((w.rot * Math.PI) / 180), n = Math.sin((w.rot * Math.PI) / 180), cs = [[0, 1], [2, 1], [2, 3], [0, 3]].map(([i, j]) => [x + (p.box[i!]! * c - p.box[j!]! * n) * k, y + (p.box[i!]! * n + p.box[j!]! * c) * k]);
      const hz = film.look.haze ? film.look.haze * clamp(d / (film.look.hazeAt ?? 12)) : 0, ink = inkAt(film, t, f);
      out.push({ id: t.id, d, r, k, x, y, rot: w.rot, vx: (b[0]! - a[0]!) * shutter, vy: (b[1]! - a[1]!) * shutter, outlines: p.outlines, rule: t.form ? "evenodd" : "nonzero", box: [Math.min(...cs.map((v) => v[0]!)), Math.min(...cs.map((v) => v[1]!)), Math.max(...cs.map((v) => v[0]!)), Math.max(...cs.map((v) => v[1]!))], ink: hz ? mixHex(ink, groundAt(film, f)[0], hz) : ink, power: t.power ?? 1, lamp: t.lamp, stem, here: t.lamp ? (1 - away) ** 2 : ((v) => (film.look.clear ? v * v * (3 - 2 * v) : v))(clamp((1 - away) / (film.look.clear ?? 0.34))) });
    }
    void mid;
  }
  return out.sort((a, b) => b.d - a.d);
};
/** Where a thing is on the screen at a frame: ink box, blur radius, distance. */
export const screen = (film: Film, id: string, f: number) => { const p = piecesAt(film, f).filter((q) => q.id === id); return p.length ? { box: boxOf(p), r: Math.max(...p.map((q) => q.r)), d: p[0]!.d } : undefined; };
