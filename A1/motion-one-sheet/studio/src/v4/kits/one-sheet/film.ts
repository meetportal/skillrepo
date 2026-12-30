import { CURVES, Curve, clamp, hand, leave, mix } from "./ease";
import { Facet, Fold, Mat, Model, P2, P3, Pile, apply, area, crease, faces, flip, invert, pile, place3, rect, seenAt } from "./paper";
import { layout, startX } from "./type";

export type Look = { ground: string; paper: string; back: string; ink: string; spot?: string; font: string; /** ink on the back; paper colour if not given */ onBack?: string; tool?: string; toolDark?: string; /** strength of the crease lines, 1 */ crease?: number; wght?: number };
export type Pose = { x: number; y: number; on: P2; rot: number; s: number; /** height above the ground, px */ lift: number; tip: number; turn: number };
export type PoseKey = Partial<Pose> & { at: number; len?: number; curve?: Curve };
export type Move = { at: number; fold: string | string[]; to: number; len?: number; curve?: Curve; /** no springing back of the crease */ flat?: boolean };
type Print = { /** degrees, about the start of a line of type, the middle of a mark */ rot?: number; side?: "front" | "back"; /** x and y are meant on the sheet as it lies when only these folds are closed */ seen?: string[]; in?: number; out?: number; how?: "print" | "stamp" | "write"; /** stamps: how much paper shows through the ink, 1 normal, 0 even */ wear?: number; color?: string; /** name of the sheet it is printed on; the main one if missing */ within?: string };
export type Say = Print & { say: string; x: number; /** baseline of the first line */ y: number; size: number; align?: "l" | "c" | "r"; wght?: number; track?: number; lead?: number; pairs?: Record<string, number>; font?: string; /** decoration: may be cut, folded, small */ set?: boolean; /** printed across creases on purpose, read when the sheet is open */ over?: boolean; /** hex colour of a printed slab it stands on, for the contrast check */ on?: string; /** frame the last word is spoken */ last?: number };
export type Mark = Print & ({ kind: "rule"; x: number; y: number; w: number; h: number } | { kind: "box"; x: number; y: number; w: number; h: number; r?: number; line?: number } | { kind: "ring"; x: number; y: number; r: number; line?: number } | { kind: "disc"; x: number; y: number; r: number } | { kind: "holes"; from: P2; to: P2; r?: number; gap?: number } | { kind: "path"; d: string; x?: number; y?: number; s?: number });
export type SheetSpec = { w: number; h: number; outline?: P2[] };
export type Track = { /** frames from .. to (not included) in which this sheet is there; always, if missing */ show?: [number, number]; sheet: SheetSpec; forms: Record<string, Fold[]>; acts: { at: number; form: string }[]; moves: Move[]; poses: PoseKey[]; /** a motion that keys cannot say (flight, drift, tearOff); its values win over poses. Return {} outside its frames */ live?: (f: number, rest: Pose) => Partial<Pose> };
/** a sheet that never folds needs only `sheet` and `poses` */
export type FlatTrack = Omit<Track, "forms" | "acts" | "moves"> & Partial<Pick<Track, "forms" | "acts" | "moves">>;
export type Film = Track & {
  id: string; frames: number; look: Look; says: Say[]; marks?: Mark[];
  /** further sheets by name, each with its own forms, moves and poses: a card in an envelope, the torn half of a ticket */
  more?: Record<string, FlatTrack>;
  lens?: { at: number; v: [number, number, number]; len?: number; curve?: Curve }[];
  rest_from: number; grounds: [string, number][]; bed: unknown[]; sounds: { f: number; s: string; [k: string]: unknown }[];
};

export const trackOf = (film: Film, name?: string): Track => {
  if (!name) return film;
  const t = film.more?.[name];
  if (!t) throw new Error(`no sheet called "${name}" in film.more`);
  t.forms ??= { flat: [] }; t.acts ??= [{ at: 0, form: Object.keys(t.forms)[0]! }]; t.moves ??= [];
  return t as Track;
};
export const outlineOf = (s: SheetSpec) => (s.outline ??= rect(s.w, s.h));

/** All values of a list of keys at frame f; a key names only what changes. */
export const poseAt = (keys: PoseKey[], f: number, w = 0, h = 0): Pose => {
  const cur: Pose = { x: 540, y: 820, on: [w / 2, h / 2], rot: 0, s: 1, lift: 0, tip: 0, turn: 0 };
  keys.forEach((k, i) => {
    if (i && f < k.at) return;
    const t = i ? CURVES[k.curve ?? "glide"](f, k.at, k.len ?? 22) : 1;
    for (const n of ["x", "y", "rot", "s", "lift", "tip", "turn"] as const) if (k[n] !== undefined) cur[n] = mix(cur[n], k[n]!, t);
    if (k.on) cur.on = [mix(cur.on[0], k.on[0], t), mix(cur.on[1], k.on[1], t)];
  });
  return cur;
};
/** From one pose into another, 0 to 1: to hand over from a `live` motion to the resting pose without a jump. */
export const blend = (a: Pose, b: Pose, t: number): Pose => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), on: [mix(a.on[0], b.on[0], t), mix(a.on[1], b.on[1], t)], rot: mix(a.rot, b.rot, t), s: mix(a.s, b.s, t), lift: mix(a.lift, b.lift, t), tip: mix(a.tip, b.tip, t), turn: mix(a.turn, b.turn, t) });
export const lensAt = (film: Film, f: number): [number, number, number] => {
  let v: [number, number, number] = [540, 820, 1];
  film.lens?.forEach((k, i) => { if (i && f < k.at) return; const t = i ? CURVES[k.curve ?? "glide"](f, k.at, k.len ?? 26) : 1; v = [mix(v[0], k.v[0], t), mix(v[1], k.v[1], t), v[2] * Math.pow(k.v[2] / v[2], t)]; });
  return v;
};
const REST = 0.02, SPRING = 0.03;
export const actAt = (t: Track, f: number) => { let i = 0; t.acts.forEach((a, k) => { if (f >= a.at) i = k; }); return i; };
/** How far a fold is closed at frame f, 0 to 1, with the crease springing back after each move. */
export const foldAt = (t: Track, f: number, name: string, act = actAt(t, f)): number => {
  const from = act ? t.acts[act]!.at : -Infinity, end = t.acts[act + 1]?.at ?? Infinity;
  const list = t.moves.filter((m) => (m.fold === name || (Array.isArray(m.fold) && m.fold.includes(name))) && m.at >= from && m.at < end);
  const value = (n: number, g: number): number => {
    if (n < 0) return 0;
    const m = list[n]!, start = value(n - 1, m.at);
    if (g < m.at) return value(n - 1, g);
    if (m.curve === "cut") return m.to === 1 && !m.flat ? 1 - SPRING : m.to;
    const len = m.len ?? 16, v = mix(start, m.to, CURVES[m.curve ?? "lift"](g, m.at, len));
    if (m.flat) return v;
    const back = hand(g, m.at + len, 9);
    return m.to === 1 ? v - SPRING * back : m.to === 0 && start > 0.1 ? v + REST * back : v;
  };
  // the paper is pressed flat just before it takes another form
  const v = value(list.length - 1, f);
  return v < 0.05 && end < Infinity ? v * (1 - hand(f, end - 9, 8)) : v;
};
export const modelAt = (t: Track, act: number): Model => crease(outlineOf(t.sheet), t.forms[t.acts[act]!.form]!);

export type Panel = { q: Facet; poly: P2[]; at: (p: P2) => P2; space: P3[]; back: boolean; tone: number };
export type Layer = { panel: Panel } | { shadow: P2[][]; onto: P2[][]; angle: number; height: number; fold: number };
export type Solved = { model: Model; t: number[]; pose: Pose; layers: Layer[]; panels: Panel[]; view: (p: P3) => P2; tilt: (p: P3) => P3 };
const FAR = 3800, L: P3 = [-0.36, -0.58, 0.73];

/** Everything about one sheet on one frame: panels from the lowest to the highest, with the shadows between them. */
export const solve = (track: Track, f: number, over?: Partial<Pose>): Solved => {
  const act = actAt(track, f), model = modelAt(track, act);
  const rest = poseAt(track.poses, f, track.sheet.w, track.sheet.h), pose = { ...rest, ...track.live?.(f, rest), ...over };
  const raw = model.folds.map((q) => { const v = foldAt(track, f, q.name, act); return Math.abs(v) < 1e-4 ? 0 : v; });
  // a fold that runs across an earlier one presses it flat, and so do the fingers that turn the sheet
  const held = Math.min(1, Math.abs(Math.sin((pose.turn * Math.PI) / 180)) * 2.2 + Math.abs(Math.sin((pose.tip * Math.PI) / 180)) * 2.2);
  const t = raw.map((v, j) => (v < 0.94 ? v : raw.reduce((w, u, k) => (k > j && u > 0 && model.facets.some((q) => q.moves[j] && q.moves[k] && q.edge.includes(k)) ? mix(w, 1, hand(u, 0, 0.12)) : w), mix(v, 1, held))))
    // and a crease that is open but not quite flat gives way when an earlier fold across it moves
    .map((v, k) => (v <= 0 || v > 0.05 ? v : raw.reduce((w, u, j) => (j < k && u > 0.02 && model.facets.some((q) => q.moves[j] && q.moves[k]) ? w * (1 - hand(u, 0.02, 0.06)) : w, v))));
  const rad = Math.PI / 180, ct = Math.cos(pose.turn * rad), st = Math.sin(pose.turn * rad), cp = Math.cos(pose.tip * rad), sp = Math.sin(pose.tip * rad), cr = Math.cos(pose.rot * rad), sr = Math.sin(pose.rot * rad);
  const tilt = (p: P3): P3 => {
    const x = (p[0] - pose.on[0]) * pose.s, y = (p[1] - pose.on[1]) * pose.s, z = p[2] * pose.s;
    const x1 = x * ct + z * st, z1 = -x * st + z * ct, y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    return [x1 * cr - y2 * sr, x1 * sr + y2 * cr, z2];
  };
  const view = (p: P3): P2 => { const [x, y, z] = tilt(p), k = FAR / (FAR - z - pose.lift); return [pose.x + x * k, pose.y + y * k]; };
  const panels = new Map<number, Panel>();
  for (const q of model.facets) {
    const go = place3(model, q, t), space = q.poly.map(go), poly = space.map(view), back = area(poly) * area(q.poly) < 0;
    const o = tilt(go([0, 0])), a = tilt(go([1, 0])), b = tilt(go([0, 1]));
    const u = [a[0] - o[0], a[1] - o[1], a[2] - o[2]], v = [b[0] - o[0], b[1] - o[1], b[2] - o[2]];
    let n = [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!];
    const len = Math.hypot(...n) * (n[2]! < 0 ? -1 : 1) || 1; n = n.map((c) => c / len);
    panels.set(q.id, { q, poly, at: (p) => view(go(p)), space, back, tone: (n[0]! * L[0] + n[1]! * L[1] + n[2]! * L[2]) / L[2] });
  }
  const layers: Layer[] = [];
  const height = (list: Facet[]) => Math.max(...list.flatMap((q) => panels.get(q.id)!.space.map((p) => Math.abs(p[2]))));
  const draw = (p: Pile) => {
    if ("flat" in p) { p.flat.forEach((q) => layers.push({ panel: panels.get(q.id)! })); return; }
    draw(p.low);
    const high = faces(p.high), low = faces(p.low);
    if (p.angle > 8) {
      layers.push({ shadow: high.map((q) => { const s = panels.get(q.id)!; return s.space.map((v3): P2 => { const [x, y] = view(v3), z = Math.min(400, Math.abs(v3[2]) + 7) * pose.s; return [x + z * 0.26, y + z * 0.42]; }); }), onto: low.map((q) => panels.get(q.id)!.poly), angle: p.angle, height: height([...high, ...low]) * pose.s, fold: p.fold });
    }
    draw(p.high);
  };
  const faced = ct * cp < 0;
  const free = model.folds.some((q, k) => q.free && t[k]! > 0.08 && t[k]! < 0.92) || (model.folds.some((q) => q.free) && Math.abs(ct * cp) < 0.97);
  if (free) {
    // panels that share the standing folds are one stiff board: boards go by depth, the layers of a board by the order of folding
    const stiff = model.folds.map((q) => !q.free), order = faces(pile(model, t.map((v, k) => (stiff[k] ? v : 0)))), boards = new Map<string, Panel[]>();
    for (const q of order) { const key = q.moves.map((v, k) => (stiff[k] ? "" : v ? 1 : 0)).join(""); boards.set(key, [...(boards.get(key) ?? []), panels.get(q.id)!]); }
    [...boards.values()].map((list) => {
      const one = list[0]!, odd = one.q.moves.filter((v, k) => v && stiff[k] && t[k]! > 0.5).length % 2 === 1;
      let sum = 0, all = 0;
      for (const p of list) { const a = Math.abs(area(p.q.poly)); all += a; sum += (a * p.space.reduce((z, v) => z + tilt(v)[2], 0)) / p.space.length; }
      return { list: one.back === odd ? list : [...list].reverse(), z: sum / all };
    }).sort((a, b) => a.z - b.z).forEach(({ list }) => list.forEach((panel) => layers.push({ panel })));
  } else draw(faced ? flip(pile(model, t)) : pile(model, t));
  return { model, t, pose, layers, panels: [...panels.values()], view, tilt };
};

/* ---------- printing ---------- */
export type Ink = { segs: (string | number)[]; box: [number, number, number, number]; side: "front" | "back"; print: Say | Mark; glyphs?: { segs: (string | number)[]; box: [number, number, number, number] }[] };
const parse = (d: string, m: Mat): (string | number)[] => {
  const out: (string | number)[] = [], nums = d.match(/[MLQCZ]|-?\d*\.?\d+(?:e-?\d+)?/gi)!;
  for (let i = 0; i < nums.length;) { const c = nums[i]!; if (/[a-z]/i.test(c)) { out.push(c.toUpperCase()); i++; } else { const p = apply(m, [Number(c), Number(nums[i + 1])]); out.push(p[0], p[1]); i += 2; } }
  return out;
};
const boxOf = (s: (string | number)[]): [number, number, number, number] => { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (let i = 0; i < s.length;) { if (typeof s[i] === "string") i++; else { const x = s[i] as number, y = s[i + 1] as number; a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y); i += 2; } } return [a, b, c, d]; };
const K = 0.5523;
const circle = (x: number, y: number, r: number, way = 1) => { const k = K * r, w = way; return `M${x + r} ${y}C${x + r} ${y + k * w} ${x + k} ${y + r * w} ${x} ${y + r * w}C${x - k} ${y + r * w} ${x - r} ${y + k * w} ${x - r} ${y}C${x - r} ${y - k * w} ${x - k} ${y - r * w} ${x} ${y - r * w}C${x + k} ${y - r * w} ${x + r} ${y - k * w} ${x + r} ${y}Z`; };
const block = (x: number, y: number, w: number, h: number, r = 0, way = 1) => {
  if (!r) return way > 0 ? `M${x} ${y}L${x + w} ${y}L${x + w} ${y + h}L${x} ${y + h}Z` : `M${x} ${y}L${x} ${y + h}L${x + w} ${y + h}L${x + w} ${y}Z`;
  const k = r * (1 - K), X = x + w, Y = y + h;
  return way > 0
    ? `M${x + r} ${y}L${X - r} ${y}C${X - k} ${y} ${X} ${y + k} ${X} ${y + r}L${X} ${Y - r}C${X} ${Y - k} ${X - k} ${Y} ${X - r} ${Y}L${x + r} ${Y}C${x + k} ${Y} ${x} ${Y - k} ${x} ${Y - r}L${x} ${y + r}C${x} ${y + k} ${x + k} ${y} ${x + r} ${y}Z`
    : `M${x + r} ${y}C${x + k} ${y} ${x} ${y + k} ${x} ${y + r}L${x} ${Y - r}C${x} ${Y - k} ${x + k} ${Y} ${x + r} ${Y}L${X - r} ${Y}C${X - k} ${Y} ${X} ${Y - k} ${X} ${Y - r}L${X} ${y + r}C${X} ${y + k} ${X - k} ${y} ${X - r} ${y}Z`;
};
export const markPath = (m: Mark): string => {
  if (m.kind === "rule") return block(m.x, m.y, m.w, m.h);
  if (m.kind === "disc") return circle(m.x, m.y, m.r);
  if (m.kind === "ring") return circle(m.x, m.y, m.r) + circle(m.x, m.y, m.r - (m.line ?? 6), -1);
  if (m.kind === "box") { const l = m.line ?? 6; return block(m.x, m.y, m.w, m.h, m.r) + block(m.x + l, m.y + l, m.w - 2 * l, m.h - 2 * l, Math.max(0, (m.r ?? 0) - l), -1); }
  if (m.kind === "holes") { const [a, b] = [m.from, m.to], r = m.r ?? 5, len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(len / (m.gap ?? r * 4))); return Array.from({ length: n }, (_, i) => circle(mix(a[0], b[0], (i + 0.5) / n), mix(a[1], b[1], (i + 0.5) / n), r)).join(""); }
  return m.d;
};
export const styleOf = (film: Film, s: Say) => ({ size: s.size, wght: s.wght ?? film.look.wght ?? 600, track: s.track ?? (s.size > 110 ? -0.03 : -0.015), font: s.font ?? film.look.font, pairs: s.pairs });
const store = new WeakMap<object, Ink>();
/** A say or mark as outlines in sheet pixels. */
export const inkOf = (film: Film, p: Say | Mark): Ink => {
  const hit = store.get(p);
  if (hit) return hit;
  const track = trackOf(film, p.within);
  let m: Mat = p.side === "back" ? [-1, 0, 0, 1, track.sheet.w, 0] : [1, 0, 0, 1, 0, 0], side = p.side ?? "front";
  if (p.seen) {
    const forms = Object.entries(track.forms).filter(([, folds]) => p.seen!.every((n) => folds.some((q) => q.name === n)));
    const spot: P2 = apply(m, "say" in p ? [p.x, p.y - p.size * 0.35] : p.kind === "holes" ? p.from : p.kind === "rule" || p.kind === "box" ? [p.x + p.w / 2, p.y + p.h / 2] : [p.x ?? 0, p.y ?? 0]);
    let found: { map: Mat } | null = null;
    for (const [, folds] of forms) { found = seenAt(crease(outlineOf(track.sheet), folds), p.seen, spot[0], spot[1], p.side === "back"); if (found) break; }
    if (!found) throw new Error(`no paper at ${spot.map(Math.round).join(", ")} when ${p.seen.join(", ")} are closed ("${"say" in p ? p.say : p.kind}")`);
    const inv = invert(found.map), k = m;
    m = [inv[0] * k[0] + inv[2] * k[1], inv[1] * k[0] + inv[3] * k[1], inv[0] * k[2] + inv[2] * k[3], inv[1] * k[2] + inv[3] * k[3], inv[0] * k[4] + inv[2] * k[5] + inv[4], inv[1] * k[4] + inv[3] * k[5] + inv[5]];
    side = m[0] * m[3] - m[1] * m[2] > 0 ? "front" : "back";
  }
  const mul = (a: Mat, b: Mat): Mat => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  let ink: Ink;
  if ("say" in p) {
    const r = ((p.rot ?? 0) * Math.PI) / 180, turn: Mat = [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), p.x, p.y], st = styleOf(film, p);
    const glyphs = p.say.split("\n").flatMap((row, i) => { const l = layout(row, st), x = startX(l, 0, p.align ?? "c"); return l.glyphs.map((g) => { const segs = parse(g.d, mul(m, mul(turn, [1, 0, 0, 1, x + g.x, i * p.size * (p.lead ?? 1.06)]))); return { segs, box: boxOf(segs) }; }); });
    const segs = glyphs.flatMap((g) => g.segs);
    ink = { segs, box: boxOf(segs), side, print: p, glyphs };
  } else {
    const r = ((p.rot ?? 0) * Math.PI) / 180, [x, y] = p.kind === "rule" || p.kind === "box" ? [p.x + p.w / 2, p.y + p.h / 2] : p.kind === "holes" ? p.from : [p.x ?? 0, p.y ?? 0];
    const about: Mat = [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), x - x * Math.cos(r) + y * Math.sin(r), y - x * Math.sin(r) - y * Math.cos(r)];
    const own: Mat = p.kind === "path" ? [p.s ?? 1, 0, 0, p.s ?? 1, p.x ?? 0, p.y ?? 0] : [1, 0, 0, 1, 0, 0];
    const segs = parse(markPath(p), mul(m, mul(about, own)));
    ink = { segs, box: boxOf(segs), side, print: p };
  }
  store.set(p, ink);
  return ink;
};
export const trace = (segs: (string | number)[], at: (p: P2) => P2) => { let d = ""; for (let i = 0; i < segs.length;) { if (typeof segs[i] === "string") d += segs[i++]; else { const p = at([segs[i] as number, segs[i + 1] as number]); d += `${p[0].toFixed(2)} ${p[1].toFixed(2)} `; i += 2; } } return d; };
/** 0 to 1: how much of a print is there on this frame. */
export const inkAt = (p: Say | Mark, f: number) => ((p.in !== undefined && f < p.in) || (p.out !== undefined && f >= p.out + 6) ? 0 : p.out !== undefined ? clamp(1 - leave(f, p.out, 6)) : 1);
