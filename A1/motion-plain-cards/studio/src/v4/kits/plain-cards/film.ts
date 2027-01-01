import { clamp, Curve, CURVES, mix } from "./ease";
import { FontName, Form, formed, Pt, Shape, typed } from "./type";

export type Look = {
  ground: string; card: string; ink: string;
  /** colour of every back; left out: a tone between card and ink */
  back?: string; font: FontName;
  /** size of the cards and their corner radius, px */
  w: number; h: number; r: number;
  /** thickness, px; 12 is a good board, 5 is paper */
  thick?: number;
  /** darkest tone of the shadow; left out: made from the ground */
  shadow?: string;
  /** colour of the fine line round dark cards, so that a dark pile does not melt into one form; left out: as for pale cards */
  line?: string;
  /** space between letters in shares of the size, e.g. -0.02 */
  track?: number;
};
export type Side = { word?: string; form?: Form; size?: number; color?: string; ink?: string; /** place of the print from the middle of the card, px; on a back or a new face only if it is another than that of the front */ wx?: number; wy?: number };
/** Channels that glide. All can be given for a start and moved. */
export type Pose = {
  /** middle of the card, px */ x: number; y: number;
  /** degrees, clockwise */ rot: number;
  /** 0 face up, 180 face down, 360 face up again */ turn: number;
  /** px over what it lies on: gives shadow and size */ h: number;
  /** how many cards lie under it */ lv: number;
  /** scale */ s: number;
  /** size and corner of this card, px */ w: number; hh: number; r: number;
  /** degrees round the pivot px, py */ swing: number;
  /** both short ends lifted, px */ bend: number;
  /** the end at `side` lifted, px */ curl: number;
  /** 0 new, 1 worn out */ wear: number;
  /** word: size in px, place on the card from its middle */ fs: number; wx: number; wy: number;
  /** pivot of swing */ px: number; py: number;
  /** axis of turn: 0 like a page, 90 over its short edge */ axis: number;
  /** direction of curl: 0 right, 90 lower, 180 left, 270 upper end */ side: number;
};
const STEPPED = ["px", "py", "axis", "side"] as const;
export type Layer = number | "top" | "bottom" | { over: string } | { under: string } | { slot: number; of: string[] };
export type Card = Partial<Pose> & Side & {
  id: string;
  /** layer at the start; left out: the order of the list */ z?: number;
  back?: Side;
  /** from this frame another word or form, allowed only while it cannot be seen */ faces?: (Side & { at: number })[];
  backs?: (Side & { at: number })[];
  /** false: the check does not ask for reading time, e.g. cards that fly by */ read?: boolean;
  /** first and last frame it exists */ from?: number; until?: number;
};
export type Move = {
  card: string; at: number; len?: number; /** values, or a place like standing(540, 1400, 8) */ to?: Partial<Pose> | ((i: number, n: number, look: Look) => Partial<Pose>); by?: Partial<Pose>; curve?: Curve;
  /** height of the way through the air, px */ lift?: number;
  /** share of len at which the lifted card touches down; it slides on for the rest */ land?: number;
  /** how far the card flexes on its way, px */ flex?: number;
  z?: Layer;
  /** frames after `at` at which the layer changes; left out: as soon as the card is clear of the others */ zAt?: number;
  /** contact sound; false: none */ hit?: string | false; db?: number;
  /** it is pushed by another card that moves, in this direction */ pushed?: { by: string; dir: "left" | "right" | "up" | "down"; gap?: number };
  /** the card does not exist before this move */ enters?: boolean;
  /** place at the very beginning of the film, before all other moves */ first?: boolean;
};
export type Text = {
  say: string; x: number; y: number; size: number; at: number; out?: number; color?: string; font?: FontName; align?: "c" | "l" | "r";
  /** printed on this card, x y from its middle; left out: on the table, under all cards */ on?: string; back?: boolean;
  /** "rise" comes up out of a line in 10 frames and sinks in 6; "cut" stands at once */ how?: "rise" | "cut";
  rot?: number; /** false: the check leaves it alone */ read?: boolean; track?: number;
};
export type Cam = { at: number; len?: number; v: [x: number, y: number, zoom: number, rot?: number]; curve?: Curve };
export type Film = {
  id: string; frames: number; look: Look; cards: Card[]; moves: Move[];
  texts?: Text[]; camera?: Cam[]; grounds?: { at: number; color: string }[];
  rest_from: number; lastWord?: number;
  bed?: unknown[]; sounds?: { f: number; s: string; db?: number; note?: string; len?: number; to?: string; pan?: number; room?: number }[];
  /** level of the automatic contact sounds; false: none */ contacts?: number | false; notes?: string[];
  fx_db?: number; bed_db?: number;
};
export const CAMERA_HEIGHT = 3400, LEAN = 0.3;

type Seg = { at: number; len: number; from: number; to: number; curve: Curve; table?: number[]; step?: boolean };
type Air = { at: number; len: number; land: number; lift: number; flex: number };
type Made = { card: Card; n: number; seg: Record<string, Seg[]>; base: Pose; air: Air[]; z: { f: number; z: number }[]; size: { front: number; back: number } };
export type Built = { film: Film; cards: Made[]; of: Map<string, Made>; hits: { f: number; s: string; db: number; x: number; card: string }[]; trouble: string[]; layers: { f: number; card: string; from: number; to: number }[] };

const shade = (l: Look) => l.thick ?? 12;
/** Largest size at which a word sits well on a card: 80 percent of its width, a third of its height. */
export const sizeOn = (word: string, look: Look, w = look.w, h = look.h) => { const t = typed(word, look.font, 100, { track: look.track }); return Math.floor(Math.min((w * 0.8) / t.w, (h * 0.36 * Math.max(1, word.split("\n").length * 0.72)) / t.h, 4.6) * 100); };
const value = (segs: Seg[] | undefined, base: number, f: number) => {
  if (!segs) return base;
  let g: Seg | undefined; for (const s of segs) if (s.at <= f) g = s; else break;
  if (!g) return base;
  if (g.step) return g.to;
  if (g.table) return g.table[Math.min(g.table.length - 1, Math.max(0, Math.round(f - g.at)))]!;
  const t = g.len <= 0 ? 1 : clamp((f - g.at) / g.len);
  return mix(g.from, g.to, CURVES[g.curve](t));
};
const CHANNELS: (keyof Pose)[] = ["x", "y", "rot", "turn", "h", "lv", "s", "w", "hh", "r", "swing", "bend", "curl", "wear", "fs", "wx", "wy", "px", "py", "axis", "side"];
/** Where a card is, and how, at frame f: everything that is drawn comes from here. */
export const poseOf = (b: Built, id: string, f: number): Pose => {
  const m = b.of.get(id); if (!m) throw new Error(`no card called "${id}"`);
  const p = {} as Pose; for (const c of CHANNELS) p[c] = value(m.seg[c], m.base[c], f);
  for (const a of m.air) if (f > a.at && f < a.at + a.len) {
    const q = (f - a.at) / (a.len * a.land); if (a.lift && q < 1) p.h += a.lift * 4 * q * (1 - q);
    if (a.flex) p.bend += a.flex * Math.sin(Math.PI * clamp(q)) * (1 - 0.3 * clamp(q));
  }
  if (p.swing) { const a = (p.swing * Math.PI) / 180, dx = p.x - p.px, dy = p.y - p.py; p.x = p.px + dx * Math.cos(a) - dy * Math.sin(a); p.y = p.py + dx * Math.sin(a) + dy * Math.cos(a); p.rot += p.swing; }
  return p;
};
export const layerOf = (b: Built, id: string, f: number) => { let z = b.of.get(id)!.z[0]!.z; for (const k of b.of.get(id)!.z) if (k.f <= f) z = k.z; return z; };
export const lives = (c: Card, f: number) => f >= (c.from ?? -1e9) && f < (c.until ?? 1e9);

export const groundAt = (film: Film, f: number) => { let g = film.look.ground; for (const k of film.grounds ?? []) if (k.at <= f) g = k.color; return g; };
export const view = (film: Film, f: number): [number, number, number, number] => {
  let v: number[] = [540, 960, 1, 0];
  for (const k of film.camera ?? []) { if (k.at > f) break; const to = [...k.v]; if (to.length < 4) to[3] = 0; const t = k.len ? clamp((f - k.at) / k.len) : 1, e = CURVES[k.curve ?? "hand"](t); v = v.map((a, i) => (i === 2 ? Math.exp(mix(Math.log(a), Math.log(to[2]!), e)) : mix(a, to[i]!, e))); }
  return v as [number, number, number, number];
};
export type Mapping = ((u: number, v: number, under?: number) => Pt) & { face: number; flat: boolean };
/** From the card's own px (0,0 in the middle) to the picture. `under` px below the face, for the edge. */
export const mapping = (p: Pose, film: Film, cam: [number, number, number, number], shadow = false): Mapping => {
  const thick = shade(film.look), T = (p.turn * Math.PI) / 180, ct = Math.cos(T), st = Math.sin(T), A = (p.axis * Math.PI) / 180, ca = Math.cos(A), sa = Math.sin(A);
  const R = (p.rot * Math.PI) / 180, cr = Math.cos(R), sr = Math.sin(R), C = (cam[3] * Math.PI) / 180, cc = Math.cos(-C), sc = Math.sin(-C), D = (p.side * Math.PI) / 180, cd = Math.cos(D), sd = Math.sin(D);
  const reach = Math.abs(ca) * p.w / 2 + Math.abs(sa) * p.hh / 2, ext = Math.abs(cd) * p.w / 2 + Math.abs(sd) * p.hh / 2, floor = p.lv * thick, rise = Math.abs(st) * reach * p.s;
  const map = (u: number, v: number, under = 0): Pt => {
    let flex = 0; // along the normal of the card, always away from the table
    if (p.bend) flex += p.bend * (v / (p.hh / 2)) ** 2;
    if (p.curl) { const t = (u * cd + v * sd) / ext, k = Math.max(0, (t + 0.35) / 1.35); flex += p.curl * k * k; }
    const n = -under + flex * clamp(ct * 5, -1, 1);
    // across the axis: q goes round, a stays
    const a = -u * sa + v * ca, q = u * ca + v * sa, q2 = q * ct + n * st, up = -q * st + n * ct;
    const U = q2 * ca - a * sa, V = q2 * sa + a * ca;
    let X = p.x + p.s * (U * cr - V * sr), Y = p.y + p.s * (U * sr + V * cr), H = p.h + rise + p.s * up + (thick * (1 + ct)) / 2;
    if (shadow) { const over = Math.max(0, H); X += over * 0.1 + 2; Y += over * 0.2 + 5; H = 0; }
    H += floor;
    const k = CAMERA_HEIGHT / (CAMERA_HEIGHT - Math.min(H, CAMERA_HEIGHT * 0.8)), dx = (X - cam[0]) * k * cam[2], dy = (Y - cam[1]) * k * cam[2] - (H - thick) * LEAN * cam[2];
    return [540 + dx * cc - dy * sc, 960 + dx * sc + dy * cc];
  };
  return Object.assign(map, { face: ct, flat: !p.bend && !p.curl });
};
/** The table itself, as a mapping. */
export const table = (cam: [number, number, number, number]): Mapping => { const C = (-cam[3] * Math.PI) / 180; return Object.assign((x: number, y: number): Pt => { const a = (x - cam[0]) * cam[2], b = (y - cam[1]) * cam[2]; return [540 + a * Math.cos(C) - b * Math.sin(C), 960 + a * Math.sin(C) + b * Math.cos(C)]; }, { face: 1, flat: true }); };
/** The four corners in the picture. */
export const quad = (b: Built, id: string, f: number, shrink = 0): Pt[] => { const p = poseOf(b, id, f), m = mapping(p, b.film, view(b.film, f)), x = p.w / 2 - shrink / p.s, y = p.hh / 2 - shrink / p.s; return ([[-x, -y], [x, -y], [x, y], [-x, y]] as Pt[]).map(([u, v]) => m(u, v)); };
const SCREEN: Pt[] = [[0, 0], [1080, 0], [1080, 1920], [0, 1920]];
const area = (p: Pt[]) => p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]!; return s + x * v - u * y; }, 0) / 2;
/** Cuts one convex outline with another. */
const common = (a: Pt[], b: Pt[]) => {
  let out = a; const sg = Math.sign(area(b)) || 1;
  for (let i = 0; i < b.length && out.length; i++) { const [x0, y0] = b[i]!, [x1, y1] = b[(i + 1) % b.length]!, d = ([x, y]: Pt) => sg * ((x1 - x0) * (y - y0) - (y1 - y0) * (x - x0)), from = out; out = []; from.forEach((p, k) => { const q = from[(k + 1) % from.length]!, m = d(p), n = d(q); if (m >= 0) out.push(p); if (m * n < 0) { const t = m / (m - n); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); }
  return out;
};
/** Do two cards lie on each other in the part of the table that the picture shows? */
export const touch = (a: Pt[], b: Pt[]) => { const c = common(a, b); return c.length > 2 && Math.abs(area(common(c, SCREEN))) > 60; };
export const seenOn = (q: Pt[]) => Math.abs(area(common(q, SCREEN))) > 60;

const cache = new WeakMap<Film, Built>();
/** Makes a film ready: fills in every start value, finds the frames in which layers change, collects contacts. Throws with a plain sentence when something is misspelt. */
export const build = (film: Film): Built => {
  const had = cache.get(film); if (had) return had;
  const { look } = film, trouble: string[] = [];
  for (const k of ["ground", "card", "ink", "back", "shadow", "line"] as const) if (look[k] !== undefined && !/^#[0-9a-f]{6}$/i.test(look[k]!)) throw new Error(`look.${k} "${look[k]}" is not a colour like #F4EAD6`);
  for (const k of ["w", "h", "r"] as const) if (!(look[k] >= 0)) throw new Error(`look.${k} is missing (px)`);
  const of = new Map<string, Made>();
  const cards = film.cards.map((card, n): Made => {
    if (of.has(card.id)) throw new Error(`two cards are called "${card.id}"`);
    const w = card.w ?? look.w, hh = card.hh ?? look.h, own = (s?: Side) => s?.size ?? (s?.word ? sizeOn(s.word, look, w, hh) : s?.form ? Math.round(w * 0.42) : 100);
    const base = { x: 540, y: 2600, rot: 0, turn: 0, h: 0, lv: 0, s: 1, w, hh, r: look.r, swing: 0, bend: 0, curl: 0, wear: 0, fs: own(card), wx: 0, wy: 0, px: 540, py: 1900, axis: 0, side: 0 } as Pose;
    for (const c of CHANNELS) if (card[c] !== undefined) base[c] = card[c]!;
    for (const s of [card, card.back, ...(card.faces ?? []), ...(card.backs ?? [])]) { if (s?.form) formed(s.form, 10); if (s?.word) typed(s.word, look.font, 100); }
    const m: Made = { card: { ...card }, n, base, seg: {}, air: [], z: [{ f: -1e9, z: card.z ?? n }], size: { front: base.fs, back: own(card.back) } };
    of.set(card.id, m); return m;
  });
  for (const q of film.texts ?? []) { for (const k of ["x", "y", "size", "at"] as const) if (!Number.isFinite(q[k])) throw new Error(`the text "${q.say}" needs ${k}`); if (q.on && !of.has(q.on)) throw new Error(`the text "${q.say}" is printed on "${q.on}", which is not in cards`); typed(q.say, q.font ?? look.font, 100); }
  const moves = film.moves.map((m, i) => ({ ...m, i })).sort((a, b) => Number(!!b.first) - Number(!!a.first) || a.at - b.at || a.i - b.i);
  const b: Built = { film, cards, of, hits: [], trouble, layers: [] };
  const known = new Set<string>(CHANNELS), firstAt = new Map<string, number>();
  for (const mv of moves) {
    const m = of.get(mv.card); if (!m) throw new Error(`a move at frame ${mv.at} names the card "${mv.card}", which is not in cards`);
    if (mv.curve && !CURVES[mv.curve]) throw new Error(`curve "${mv.curve}": known are ${Object.keys(CURVES).join(", ")}`);
    if (!Number.isFinite(mv.at)) throw new Error(`a move of "${mv.card}" has no frame (at)`);
    if (mv.first) { if (firstAt.has(mv.card)) trouble.push(`"${mv.card}" gets a start place twice: \`from\` belongs only to its first deal`); firstAt.set(mv.card, 1); }
    if (mv.enters) m.card.from ??= mv.at;
    const at = mv.first ? -1e6 : mv.at, len = mv.first ? 0 : mv.len ?? 16, land = mv.land ?? 1;
    for (const [how, set] of [["to", typeof mv.to === "function" ? mv.to(0, 1, look) : mv.to], ["by", mv.by]] as const) for (const [c, v] of Object.entries(set ?? {})) {
      if (!known.has(c)) throw new Error(`move of "${mv.card}" at ${mv.at}: there is no channel "${c}"${c === "z" ? " in `to`, write z beside it" : `; known are ${CHANNELS.join(" ")}`}`);
      if (v === undefined) continue;
      if (!Number.isFinite(v)) throw new Error(`move of "${mv.card}" at ${mv.at}: ${c} is ${v}`);
      const ch = c as keyof Pose, segs = (m.seg[c] ??= []), now = value(segs, m.base[ch], at), to = how === "by" ? now + (v as number) : (v as number);
      const step = (STEPPED as readonly string[]).includes(c);
      if (step && (ch === "px" || ch === "py") && Math.abs(value(m.seg.swing, m.base.swing, at)) > 0.01 && Math.abs(now - to) > 0.5) trouble.push(`"${mv.card}" at ${at}: the pivot moves while the card is fanned out, it will jump. unfan first`);
      if (step && ch === "axis" && now !== to && Math.abs(Math.sin((value(m.seg.turn, m.base.turn, at) * Math.PI) / 180)) > 0.02) trouble.push(`"${mv.card}" at ${at}: the axis changes in the middle of a turn`);
      segs.push({ at, len, from: now, to, curve: mv.curve ?? "glide", step });
    }
    if (mv.pushed) {
      const { by, dir, gap = 0 } = mv.pushed, p = of.get(by); if (!p) throw new Error(`"${mv.card}" is pushed by "${by}", which is not in cards`);
      const ch = dir === "left" || dir === "right" ? "x" : "y", sg = dir === "right" || dir === "down" ? 1 : -1, segs = (m.seg[ch] ??= []), now = value(segs, m.base[ch], at), tableOf: number[] = []; let v = now, hit = -1;
      for (let f = 0; f <= len; f++) { const a = poseOf(b, by, at + f), c = poseOf(b, mv.card, at), edge = a[ch] + sg * ((ch === "x" ? a.w * a.s + c.w * c.s : a.hh * a.s + c.hh * c.s) / 2 + gap); if (sg * (edge - v) > 0) { if (hit < 0 && f > 0) hit = f; v = edge; } tableOf.push(v); }
      if (hit < 0) trouble.push(`"${by}" never reaches "${mv.card}" between ${at} and ${at + len}`);
      segs.push({ at, len, from: now, to: v, curve: "even", table: tableOf });
      if (hit >= 0 && mv.hit !== false) b.hits.push({ f: at + hit, s: mv.hit ?? "tap", db: mv.db ?? -22, x: now, card: mv.card });
    }
    if (mv.lift || mv.flex) m.air.push({ at, len, land, lift: mv.lift ?? 0, flex: mv.flex ?? 0 });
    if (mv.hit && !mv.pushed) b.hits.push({ f: Math.round(at + len * land), s: mv.hit, db: mv.db ?? -22, x: 0, card: mv.card });
  }
  // layers, in the order of time: a card changes its layer when it is clear of everything it has to pass
  for (const mv of moves) {
    if (mv.z === undefined) continue;
    const m = of.get(mv.card)!, at = mv.first ? -1e6 : mv.at, zs = cards.filter((c) => c !== m).map((c) => ({ id: c.card.id, z: c.z[c.z.length - 1]!.z })), was = m.z[m.z.length - 1]!.z, L = mv.z;
    const layer = (id: string) => { const q = zs.find((c) => c.id === id); if (!q) throw new Error(`layer of "${mv.card}": there is no other card "${id}"`); return q.z; };
    let z: number;
    if (typeof L === "number") z = L; else if (L === "top") z = Math.max(was, ...zs.map((c) => c.z + 1)); else if (L === "bottom") z = Math.min(was, ...zs.map((c) => c.z - 1));
    else if ("over" in L) { const a = layer(L.over), up = Math.min(a + 2, ...zs.filter((c) => c.z > a).map((c) => c.z)); z = (a + up) / 2; } else if ("under" in L) { const a = layer(L.under), dn = Math.max(a - 2, ...zs.filter((c) => c.z < a).map((c) => c.z)); z = (a + dn) / 2; }
    else { const all = L.of.map((id) => { const c = of.get(id); if (!c) throw new Error(`there is no card "${id}"`); let v = c.z[0]!.z; for (const k of c.z) if (k.f < at) v = k.z; return v; }).sort((p, q) => p - q); z = all[L.slot]!; }
    let f = at;
    if (!mv.first && z !== was) {
      if (mv.zAt !== undefined) f = at + mv.zAt;
      else if (!(typeof L === "object" && "slot" in L)) {
        const between = zs.filter((c) => (c.z - was) * (c.z - z) <= 0 || c.z === z).map((c) => c.id);
        for (let q = 0; q <= (mv.len ?? 16); q++) { const me = quad(b, mv.card, at + q, 4); if (!seenOn(me) || !between.some((id) => lives(of.get(id)!.card, at + q) && touch(me, quad(b, id, at + q, 4)))) { f = at + q; break; } }
      }
    }
    m.z.push({ f, z }); m.z.sort((p, q) => p.f - q.f);
    if (!mv.first && z !== was) b.layers.push({ f, card: mv.card, from: was, to: z });
  }
  for (const h of b.hits) h.x = clamp(quad(b, h.card, h.f).reduce((a, p) => a + p[0] / 4, 0) / 1080);
  cache.set(film, b); return b;
};
/** Cards from the lowest to the highest at this frame. */
export const order = (b: Built, f: number) => b.cards.filter((m) => lives(m.card, f)).map((m) => ({ m, z: layerOf(b, m.card.id, f) })).sort((a, c) => a.z - c.z || a.m.n - c.m.n).map((q) => q.m);
/** What is printed on a side of a card at this frame. */
export const sideOf = (m: Made, back: boolean, f: number, look: Look): { word?: string; form?: Form; size: number; color: string; ink: string; wx?: number; wy?: number } => {
  const c = m.card, first: Side = back ? c.back ?? {} : c; let s: Side = first; for (const k of (back ? c.backs : c.faces) ?? []) if (k.at <= f) s = k;
  const own = s === first ? (back ? m.size.back : m.size.front) : s.size ?? (s.word ? sizeOn(s.word, look, m.base.w, m.base.hh) : Math.round(m.base.w * 0.42));
  return { ...(s !== c ? { wx: s.wx, wy: s.wy } : {}), word: s.word, form: s.form, size: own, color: s.color ?? first.color ?? (back ? look.back ?? c.color ?? look.card : look.card), ink: s.ink ?? first.ink ?? (back ? c.ink : undefined) ?? look.ink };
};
/** The word or form of a side as points on the card. */
export const printed = (m: Made, back: boolean, f: number, p: Pose, film: Film): Shape | undefined => {
  const s = sideOf(m, back, f, film.look), k = back ? 1 : p.fs / m.size.front, size = s.size * k;
  return s.word ? typed(s.word, film.look.font, size, { track: film.look.track }) : s.form ? formed(s.form, size) : undefined;
};
/** From a place on the print to a place on the card; a back is mirrored in its axis so that it reads upright when it has been turned. */
export const onSide = (p: Pose, back: boolean, own: { wx?: number; wy?: number } = {}) => { const A = (p.axis * Math.PI) / 180, c = Math.cos(2 * A), s = Math.sin(2 * A); return (x: number, y: number): Pt => { const u = x + (own.wx ?? p.wx), v = y + (own.wy ?? p.wy); return back ? [-c * u - s * v, -s * u + c * v] : [u, v]; }; };
