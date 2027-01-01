/** A film as data, and the place of every thing on every frame. */
import { CURVES, Curve, chance, clamp, fall, glide, hand, leave, lin, mix, soft, stop } from "./ease";
import { Grid, Laid, Lay, Need, Slot, Span } from "./lay";
import { Drawing, KindName, Mat, kindOf } from "./things";
import { Line, Style, fitBox, layout, startX } from "./type";

export type Side = "left" | "right" | "up" | "down";
export type Look = { ground: string; /** shadow colour, a dark tone of the ground */ shade?: string; ink: string; paper: string; a: string; b?: string; c?: string; dark?: string; font: string; wght?: number; /** strength of the shadow, 0.2 */ shadow?: number };
/** One line of print on a thing. `size` in px at home size; without it the line is as large as the thing allows. */
export type Print = { t: string; size?: number; wght?: number; color?: string; align?: "l" | "c" | "r"; track?: number };
export type Thing = {
  /** a drawing of the family (`things.ts`), or `word` */
  kind?: KindName | (string & {});
  /** letters as a piece: they fill their cells to the pixel, highest letter to baseline */
  word?: string;
  /** cells it covers, columns by rows; taken from the first grid lay if left out */
  span?: Span;
  /** or px */
  size?: [number, number];
  /** names of look (paper, a, b, c, ink, ground) or hex */
  body?: string; mark?: string; dark?: string; color?: string;
  say?: string | Print[]; align?: "l" | "c" | "r";
  wght?: number; track?: number;
  /** order of drawing; without it the order in `things` */
  z?: number;
  /** things it may lie on without a fault, or true for all */
  over?: string | string[] | true;
  /** what shows after half a `turn` */
  back?: Pick<Thing, "kind" | "body" | "mark" | "dark" | "say" | "color" | "align">;
  /** false: never laid on its side by the kit */
  turns?: boolean;
  mat?: Mat; quiet?: boolean;
  /** belongs to this thing: comes at the same time and from the same side, like a label with its jar */ by?: string;
  /** a set piece: may be cut by the frame, is not checked for reading */
  set?: boolean;
  /** frame of the last spoken word that belongs to it, for the reading time */
  last?: number;
  noShadow?: boolean;
};
export type How = "slide" | "place" | "drop" | "push" | "stand" | "fall" | "cut";
export type Act = {
  at: number; lay: string; how?: How; /** another way for some: { patch: "drop" } */ but?: Record<string, How>;
  /** frames between one thing and the next */ step?: number; len?: number;
  /** who goes first: "given" as in the lay, "near" the point `origin`, from one side, "random", or a list of ids */
  order?: "given" | "near" | "far" | "random" | Side | string[]; origin?: [number, number];
  /** where new things come from: a side, "near" for the nearest edge, or per id */ from?: Side | "near" | Record<string, Side>;
  /** where things go that are not in this lay */ out?: Side | "near" | "lift";
  /** frames the others get to make room before the first new thing starts (5) */ room?: number;
  /** angle a new thing comes in with, in degrees (14); it is turned square when it lies */ tilt?: number;
  curve?: Curve; quiet?: boolean; db?: number;
};
export type Move = { at: number; id: string | string[]; len?: number; curve?: Curve; /** there and back within len */ back?: boolean; step?: number; x?: number; y?: number; rot?: number; s?: number; lift?: number; flat?: number; /** 0 to 1, half a turn shows the back */ turn?: number; /** 0 to 1, how far a sticker is pulled off */ peel?: number };
export type Sweep = { at: number; len?: number; dir: Side; /** thing that does the pushing, stands across the way */ tool?: string; /** stops here (world px of the edge) instead of leaving */ to?: number; from?: number; ids?: string[]; curve?: Curve; /** things push each other; false in a heap */ chain?: boolean; quiet?: boolean };
export type Lens = { at: number; v: [number, number, number]; len?: number; curve?: Curve; /** x and y are then added to the place of this thing */ follow?: string };
export type Sound = { f: number; s: string; note?: string; to?: string; db?: number; len?: number; pan?: number; room?: number };
export type Film = {
  id: string; frames: number; rest_from: number; look: Look; grid?: Grid; things: Record<string, Thing>; lays: Record<string, Lay>; acts: Act[]; moves?: Move[]; sweeps?: Sweep[]; lens?: Lens[];
  grounds?: [string, number][]; /** areas of another ground: another room */ rooms?: { box: [number, number, number, number]; ground: string }[];
  bed?: Record<string, unknown>[]; sounds?: Sound[]; /** notes the landings go through, one after the other */ tune?: string[]; fx_db?: number; bed_db?: number;
};
export type Pose = { x: number; y: number; rot: number; s: number; lift: number; flat: number; turn: number; peel: number; show: boolean };

/* ---------- sizes and lays ---------- */
const lays = new WeakMap<Film, Map<string, Laid>>(), homes = new WeakMap<Film, Map<string, [number, number]>>();
const cellGap = (film: Film): [[number, number], number] => { const c = film.grid?.cell ?? 120; return [Array.isArray(c) ? c : [c, c], film.grid?.gap ?? 20]; };
const px = (s: Span, c: [number, number], g: number): [number, number] => [s[0] * c[0] + (s[0] - 1) * g, s[1] * c[1] + (s[1] - 1) * g];
const thingOf = (film: Film, id: string) => { const t = film.things[id]; if (!t) throw new Error(`no thing "${id}" in things: ${Object.keys(film.things).join(", ")}`); if (!t.kind && t.word === undefined) throw new Error(`thing "${id}" needs a kind or a word`); if (t.kind) kindOf(t.kind); return t; };
/** things with print are drawn anew at any size; others keep their form and are turned as a whole */
export const carriesPrint = (t: Thing) => t.word !== undefined || !!t.say || ["sign", "card", "tile", "sticker", "seal", "tag", "ticket", "laptop", "phone", "bill", "mailer", "folder"].includes(t.kind ?? "");
/** while the home size of a thing is looked up, lays are only tried out and not kept */
let probing = 0;
const need = (film: Film, id: string): Need => {
  const t = thingOf(film, id);
  return { id, turns: t.turns ?? !carriesPrint(t), get span() { const s = t.span ?? (t.kind ? kindOf(t.kind).span : undefined); if (!s) throw new Error(`the word "${id}" needs a span, for example span: [4, 1], to be laid by pack, insert, row or heap`); return s; }, size: (c, g) => { const base = t.size ?? (t.span ? px(t.span, c, g) : undefined); if (base) return base; if (!probing) return homeOf(film, id); return t.word !== undefined ? [1, 1] : px(kindOf(t.kind!).span, c, g); } };
};
export const layOf = (film: Film, name: string): Laid => {
  let m = lays.get(film); if (!m) lays.set(film, (m = new Map()));
  let l = m.get(name); if (l) return l;
  const make = film.lays[name]; if (!make) throw new Error(`no lay "${name}" in lays: ${Object.keys(film.lays).join(", ")}`);
  l = make({ need: (id) => need(film, id), lay: (n) => layOf(film, n), grid: film.grid ?? {} }); if (!probing) m.set(name, l); return l;
};
/** Size a thing is drawn at. Order: `size`, `span`, its cells in the first grid lay, the span of its kind. */
export const homeOf = (film: Film, id: string): [number, number] => {
  let m = homes.get(film); if (!m) homes.set(film, (m = new Map()));
  const hit = m.get(id); if (hit) return hit;
  const t = thingOf(film, id), [c, g] = cellGap(film); let r: [number, number] | undefined = t.size ?? (t.span ? px(t.span, c, g) : undefined);
  if (!r) for (const [n, l] of Object.entries(film.lays)) { let d: Laid; probing++; try { d = l({ need: (k) => (k === id && t.word !== undefined ? { id, span: [1, 1], turns: false, size: () => [1, 1] } : need(film, k)), lay: (q) => layOf(film, q), grid: film.grid ?? {} }); } catch { continue; } finally { probing--; } void n; const s = d.kind === "grid" ? d.slots[id] : undefined; if (s) { r = [s.w, s.h]; break; } }
  if (!r) { if (!t.kind) throw new Error(`the word "${id}" lies in no grid lay and has no span or size`); r = px(kindOf(t.kind).span, c, g); }
  m.set(id, r); return r;
};
/** size and angle a slot asks of a thing that is drawn at its home size; `off` is the error in px */
export const fitSlot = (home: [number, number], slot: Slot) => { const a = Math.abs(slot.w / home[0] - slot.h / home[1]), b = Math.abs(slot.w / home[1] - slot.h / home[0]), lie = b < a - 1e-6; const s = lie ? slot.w / home[1] : slot.w / home[0]; return { s, rot: slot.rot + (lie ? 90 : 0), off: Math.abs((lie ? home[0] : home[1]) * s - slot.h) }; };

/* ---------- the drawing of one thing ---------- */
export type Drawn = { w: number; h: number; drawing?: Drawing; /** the drawing lies on its side inside w by h */ lies?: boolean; dw: number; dh: number; word?: { line: Line; style: Style; miss: number; x: number; y: number }; lines: { line: Line; x: number; y: number; color?: string; size: number; t: string; over: number }[] };
const drawnCache = new WeakMap<Film, Map<string, Drawn>>();
export const drawnOf = (film: Film, id: string, back = false): Drawn => {
  let m = drawnCache.get(film); if (!m) drawnCache.set(film, (m = new Map()));
  const key = id + (back ? "|b" : ""), hit = m.get(key); if (hit) return hit;
  const base = thingOf(film, id), t: Thing = back && base.back ? { ...base, say: undefined, word: undefined, ...base.back } : base, [w, h] = homeOf(film, id), look = film.look;
  const r: Drawn = { w, h, dw: w, dh: h, lines: [] };
  if (t.word !== undefined) { const f = fitBox(t.word, w, h, { font: look.font, wght: t.wght ?? look.wght ?? 700, track: t.track }); r.word = { line: f.line, style: f.style, miss: f.miss, x: t.align === "l" ? -f.line.x0 : t.align === "r" ? w - f.line.x1 : (w - f.line.x1 - f.line.x0) / 2, y: h - f.drop }; }
  else {
    const k = kindOf(t.kind!); r.lies = !carriesPrint(t) && k.span[0] !== k.span[1] && k.span[0] > k.span[1] !== w > h && w !== h; if (r.lies) { r.dw = h; r.dh = w; }
    r.drawing = k.draw(r.dw, r.dh);
    if (t.say) r.lines = setLines(film, t, r.drawing, w, h);
  }
  m.set(key, r); return r;
};
const setLines = (film: Film, t: Thing, d: Drawing, w: number, h: number): Drawn["lines"] => {
  const [x, y, W, H] = d.print ?? [w * 0.1, h * 0.12, w * 0.8, h * 0.76], look = film.look, list: Print[] = typeof t.say === "string" ? t.say.split("\n").map((v) => ({ t: v })) : t.say!, k = list.length;
  const st = (p: Print, size: number): Style => ({ size, font: look.font, wght: p.wght ?? t.wght ?? look.wght ?? 700, track: p.track ?? t.track, wdth: 100 });
  const most = Math.min(...list.map((p) => { const l = layout(p.t, st(p, 100)); return (100 * W) / (l.x1 - l.x0); }), (100 * H) / ((layout("H", st(list[0]!, 100)).cap) * (1 + (k - 1) * 1.62) * 1.32));
  const lines = list.map((p) => layout(p.t, st(p, p.size ?? most))), lead = lines.map((l, i) => (i ? l.cap + Math.max(l.cap, lines[i - 1]!.cap) * 0.62 : l.cap)), tall = lead.reduce((a, b) => a + b, 0);
  let at = y + (H - tall) / 2; return lines.map((l, i) => { at += lead[i]!; const p = list[i]!, al = p.align ?? t.align ?? (k > 1 && !["sticker", "seal", "tile"].includes(t.kind ?? "") ? "l" : "c"); return { line: l, x: startX(l, al === "l" ? x : al === "r" ? x + W : x + W / 2, al), y: at, color: p.color ?? t.color, size: l.size, t: p.t, over: Math.max(l.x1 - l.x0 - W, tall - H) }; });
};
export const colorOf = (film: Film, c: string | undefined, or: string): string => { const v = c ?? or; if (v.startsWith("#")) return v; const k = (film.look as unknown as Record<string, string | undefined>)[v]; if (!k) throw new Error(`no colour "${v}" in look; use a name of look or hex`); return k; };

/* ---------- time ---------- */
export const lensAt = (film: Film, f: number): [number, number, number] => {
  let v: [number, number, number] = [540, 820, 1];
  (film.lens ?? []).forEach((l, i) => { const t = i === 0 && l.at === 0 && !l.len ? 1 : CURVES[l.curve ?? "glide"](f, l.at, l.len ?? 26); if (t <= 0) return; let [x, y, z] = l.v; if (l.follow) { const p = poseOf(film, l.follow, f, true); x += p.x; y += p.y; } v = [mix(v[0], x, t), mix(v[1], y, t), v[2] * Math.pow(z / v[2], t)]; });
  return v;
};
/** the part of the world that is on screen */
export const viewAt = (film: Film, f: number) => { const [x, y, z] = (film.lens ?? []).some((l) => l.follow) && inView ? [540, 820, 1] : lensAt(film, f); return [x - 540 / z, y - 820 / z, x + 540 / z, y + 1100 / z] as [number, number, number, number]; };
let inView = false;
const edge = (film: Film, f: number, p: { x: number; y: number }, r: number, side: Side | "near" | "lift"): { x: number; y: number } => {
  const [x0, y0, x1, y1] = viewAt(film, f), d = r + 50; let s = side;
  if (s === "near" || s === "lift") { const q: [Side, number][] = [["left", p.x - x0], ["right", x1 - p.x], ["up", p.y - y0], ["down", y1 - p.y]]; s = q.sort((a, b) => a[1] - b[1])[0]![0]; }
  return s === "left" ? { x: x0 - d, y: p.y } : s === "right" ? { x: x1 + d, y: p.y } : s === "up" ? { x: p.x, y: y0 - d } : { x: p.x, y: y1 + d };
};
type Step = { k: "act"; at: number; end: number; act: Act; slot?: Slot; enter: boolean; same: boolean; how: How; side?: Side } | { k: "move"; at: number; end: number; move: Move } | { k: "sweep"; at: number; end: number; sweep: Sweep };
const LEN: Record<How, number> = { slide: 14, place: 18, drop: 8, push: 13, stand: 12, fall: 9, cut: 0 };
const lines = new WeakMap<Film, Map<string, Step[]>>();
const orderOf = (film: Film, a: Act, ids: string[], slots: Record<string, Slot>) => {
  const o = a.order ?? "given", p = (k: string) => slots[k]!, c = a.origin ?? [540, 820];
  if (Array.isArray(o)) { const bad = o.find((k) => !film.things[k]); if (bad) throw new Error(`act at ${a.at}: order names "${bad}", which is no thing`); return [...ids].sort((x, y) => (o.includes(x) ? o.indexOf(x) : 999) - (o.includes(y) ? o.indexOf(y) : 999)); }
  if (o === "given") return ids;
  const key = (k: string) => (o === "near" ? Math.hypot(p(k).x - c[0], p(k).y - c[1]) : o === "far" ? -Math.hypot(p(k).x - c[0], p(k).y - c[1]) : o === "left" ? p(k).x + p(k).y * 0.01 : o === "right" ? -p(k).x + p(k).y * 0.01 : o === "up" ? p(k).y + p(k).x * 0.01 : o === "down" ? -p(k).y + p(k).x * 0.01 : chance(ids.indexOf(k) + 1, a.at + 1));
  return [...ids].sort((x, y) => key(x) - key(y));
};
/** everything that happens to one thing, in order */
export const stepsOf = (film: Film, id: string): Step[] => {
  let m = lines.get(film); if (!m) { m = build(film); lines.set(film, m); }
  return m.get(id) ?? [];
};
const build = (film: Film) => {
  const all = Object.keys(film.things), m = new Map<string, Step[]>(all.map((k) => [k, []])), at: Record<string, Slot | undefined> = {}, dirty = new Set<string>(), offs: Record<string, Record<string, number>> = {};
  const acts = [...film.acts], events = [...acts.map((a) => ({ f: a.at, a })), ...(film.moves ?? []).map((v) => ({ f: v.at, v })), ...(film.sweeps ?? []).map((w) => ({ f: w.at, w }))].sort((x, y) => x.f - y.f);
  for (const e of events) {
    if ("v" in e && e.v) { const v = e.v, ids = [v.id].flat(); ids.forEach((id, i) => { if (!m.has(id)) throw new Error(`move at ${v.at}: no thing "${id}"`); const s = v.at + i * (v.step ?? 0); m.get(id)!.push({ k: "move", at: s, end: s + (v.len ?? 12), move: v }); if (!v.back) { const o = (offs[id] ??= {}); for (const k of Object.keys(ZERO) as (keyof Off)[]) if (v[k] !== undefined) o[k] = v[k]! - ZERO[k]; if (Object.entries(o).some(([k, q]) => k !== "turn" && Math.abs(k === "rot" ? q - Math.round(q / 360) * 360 : q) > 1e-6)) dirty.add(id); else dirty.delete(id); } }); continue; }
    if ("w" in e && e.w) { const w = e.w; for (const id of w.ids ?? all) if (at[id] || id === w.tool) { m.get(id)!.push({ k: "sweep", at: w.at, end: w.at + (w.len ?? 24), sweep: w }); dirty.add(id); if (w.to === undefined) at[id] = undefined; } if (w.tool && !m.get(w.tool)!.some((s) => s.k === "sweep" && s.sweep === w)) m.get(w.tool)!.push({ k: "sweep", at: w.at, end: w.at + (w.len ?? 24), sweep: w }); continue; }
    const a = (e as { a: Act }).a, l = layOf(film, a.lay), how = a.how ?? "slide", len = a.len ?? LEN[how], step = a.step ?? (how === "fall" ? 3 : how === "cut" ? 0 : 2);
    const same = (p?: Slot, q?: Slot) => !!p && !!q && Math.hypot(p.x - q.x, p.y - q.y) < 0.01 && p.w === q.w && p.h === q.h && p.rot === q.rot;
    const news = orderOf(film, a, l.order.filter((k) => !at[k]), l.slots), moved = orderOf(film, a, l.order.filter((k) => at[k] && (!same(at[k], l.slots[k]) || dirty.has(k) || how === "fall" || how === "stand")), l.slots), gone = all.filter((k) => at[k] && !l.slots[k]);
    const room = moved.length && news.length && how !== "push" ? a.room ?? 5 : 0;
    const put = (id: string, s: number, slot: Slot | undefined, enter: boolean, side?: Side) => { const h = a.but?.[id] ?? how; m!.get(id)!.push({ k: "act", at: s, end: s + (h === how ? len : LEN[h]), act: a, slot, enter, same: same(at[id], slot), how: h, side }); };
    // a new thing comes from the side whose way is free; of free ways the shortest
    const there = [...moved, ...l.order.filter((k) => at[k] && !moved.includes(k))], sideOf = (id: string): Side => { const g = typeof a.from === "object" ? a.from[id] : a.from; if (g && g !== "near") return g; const t = l.slots[id]!, [x0, y0, x1, y1] = viewAt(film, a.at); const ways = (["left", "right", "up", "down"] as Side[]).map((s) => { const flat = s === "left" || s === "right", d = s === "left" ? t.x - x0 : s === "right" ? x1 - t.x : s === "up" ? t.y - y0 : y1 - t.y; const n = l.kind === "heap" ? 0 : there.filter((k) => { const q = l.slots[k]!; return flat ? Math.abs(q.y - t.y) < (q.h + t.h) / 2 - 1 && (s === "left" ? q.x < t.x : q.x > t.x) : Math.abs(q.x - t.x) < (q.w + t.w) / 2 - 1 && (s === "up" ? q.y < t.y : q.y > t.y); }).length; return { s, v: n * 10000 + d }; }); return ways.sort((p, q) => p.v - q.v)[0]!.s; };
    gone.forEach((k, i) => put(k, a.at + (Array.isArray(a.order) || a.order === undefined ? Math.min(i * Math.min(step, 1), 8) : i * Math.min(step, 2)), undefined, false));
    const sides: Record<string, Side> = {}; const own = news.filter((k) => !news.includes(film.things[k]!.by ?? "")), begin: Record<string, number> = {};
    own.forEach((k, i) => { sides[k] = sideOf(k); begin[k] = a.at + room + i * step; there.push(k); });
    news.forEach((k) => { const w = film.things[k]!.by; if (!own.includes(k)) { sides[k] = (w && sides[w]) || sideOf(k); begin[k] = (w ? begin[w] : undefined) ?? a.at + room; } put(k, begin[k]!, l.slots[k], true, sides[k]); });
    if (how === "push" && news.length) {
      // each one starts when the newcomer is about to touch it
      const hits = moved.map((k) => { const p = at[k]!; let first = Infinity; news.forEach((id) => { const t = l.slots[id]!, s0 = begin[id]!, from = edge(film, a.at, t, Math.hypot(t.w, t.h) / 2, sides[id]!); for (let f = s0; f <= s0 + len; f++) { const u = CURVES[a.curve ?? "stop"](f, s0, len), x = mix(from.x, t.x, u), y = mix(from.y, t.y, u); if (Math.abs(x - p.x) < (t.w + p.w) / 2 + l.gap && Math.abs(y - p.y) < (t.h + p.h) / 2 + l.gap) { first = Math.min(first, f); break; } } }); return { k, first }; });
      const last = Math.max(a.at, ...hits.map((h) => (h.first === Infinity ? 0 : h.first)));
      hits.forEach(({ k, first }) => put(k, Math.max(a.at, (first === Infinity ? last + 2 : first) - 4), l.slots[k], false));
    } else moved.forEach((k, i) => put(k, a.at + i * step, l.slots[k], false));
    for (const k of all) { if (l.slots[k]) { if (!same(at[k], l.slots[k]) || dirty.has(k)) { dirty.delete(k); delete offs[k]; } at[k] = l.slots[k]; } else at[k] = undefined; }
  }
  for (const v of m.values()) v.sort((x, y) => x.at - y.at);
  return m;
};
export const ZERO = { x: 0, y: 0, rot: 0, s: 1, lift: 0, flat: 1, turn: 0, peel: 0 };
type Off = typeof ZERO;
const near = (from: number, to: number) => from + ((((to - from) % 360) + 540) % 360) - 180;
const sweptCache = new WeakMap<Sweep, Map<string, { x: number; y: number; r: number }>>();
/** Place, angle, size, height and state of a thing. x, y in world px. */
export const poseOf = (film: Film, id: string, f: number, forLens = false): Pose => {
  const home = homeOf(film, id); let b: Pose = { x: 0, y: 0, rot: 0, s: 1, lift: 0, flat: 1, turn: 0, peel: 0, show: false }, o: Off = { ...ZERO };
  if (forLens) inView = true;
  for (const e of stepsOf(film, id)) {
    if (f < e.at) break;
    if (e.k === "move") {
      const v = e.move, len = v.len ?? 12, t = v.back ? Math.sin(Math.PI * lin(f, e.at, e.at + len)) : CURVES[v.curve ?? "stop"](f, e.at, len);
      const n = { ...o }; for (const k of Object.keys(ZERO) as (keyof Off)[]) if (v[k] !== undefined) n[k] = mix(o[k], v.back ? o[k] + (v[k]! - ZERO[k]) : v[k]!, t); o = n; continue;
    }
    if (e.k === "sweep") { const p = swept(film, e.sweep, id, f, { ...b, x: b.x + o.x, y: b.y + o.y, rot: b.rot + o.rot }); b = { ...b, ...p }; o = { ...o, x: 0, y: 0, rot: 0 }; continue; }
    const a = e.act, how = e.how, len = e.end - e.at, r = (Math.hypot(home[0], home[1]) / 2) * Math.max(1, b.s);
    if (!e.slot) { if (!b.show) continue; const out = a.out ?? "near", to = edge(film, e.at, { x: b.x + o.x, y: b.y + o.y }, r, out), L = Math.max(9, Math.round((a.len ?? 12) * 0.9)), t = Math.pow(lin(f, e.at, e.at + L), 2.4); if (how === "cut" || f >= e.at + L) { b = { ...b, show: false }; o = { ...ZERO }; continue; } b = { ...b, x: mix(b.x, to.x - o.x, t), y: mix(b.y, to.y - o.y, t), lift: out === "lift" ? 260 * glide(f, e.at, L) : b.lift, rot: b.rot + (chance(id.length + home[0], 3) - 0.5) * 24 * t }; continue; }
    const q = fitSlot(home, e.slot), T = { x: e.slot.x, y: e.slot.y, rot: q.rot, s: q.s };
    if (e.enter || !b.show) {
      const from = edge(film, a.at, T, r * q.s, e.side ?? "near"), tl = (a.tilt ?? (film.things[id]!.word !== undefined ? 0 : 14)) * (chance(home[0] + id.length * 7 + id.charCodeAt(id.length - 1), 5) > 0.5 ? 1 : -1) * (0.6 + 0.4 * chance(id.charCodeAt(0) + id.length, 9));
      o = { ...ZERO };
      if (how === "drop") { const t = fall(f, e.at, len); b = { ...b, ...T, rot: T.rot + tl * 0.4 * (1 - t), lift: 700 * (1 - t), show: true, flat: 1 }; }
      else if (how === "stand") { const t = stop(f, e.at, len); b = { ...b, ...T, x: mix(from.x, T.x, t), y: mix(from.y, T.y, t), flat: 0, show: true }; }
      else if (how === "fall") b = { ...b, ...T, flat: Math.pow(lin(f, e.at, e.at + len), 2.2), show: true };
      else if (how === "cut") b = { ...b, ...T, lift: 0, flat: 1, show: true };
      else if (how === "place") { const g = hand(f, e.at, Math.round(len * 0.78)), up = 230 * (1 - fall(f, e.at + len * 0.7, len * 0.3)); b = { ...b, ...T, x: mix(from.x, T.x, g), y: mix(from.y, T.y, g), rot: T.rot + tl * (1 - g), lift: up, flat: 1, show: true }; }
      else { const t = CURVES[a.curve ?? "stop"](f, e.at, len), sq = soft(f, e.at + Math.round(len * 0.62), 9); b = { ...b, ...T, x: mix(from.x, T.x, t), y: mix(from.y, T.y, t), rot: T.rot + tl * (1 - sq), lift: 0, flat: 1, show: true }; }
      if (how === "cut" || f >= e.end + 6) b.rot = T.rot;
      continue;
    }
    if (how === "fall") { const t = Math.pow(lin(f, e.at, e.at + len), 2.2); b = { ...b, ...T, flat: mix(b.flat, 1, t) }; if (!e.same) b = { ...b, x: T.x, y: T.y }; continue; }
    if (how === "stand") { const t = hand(f, e.at, len); b = { ...b, x: mix(b.x, T.x, t), y: mix(b.y, T.y, t), rot: mix(b.rot, near(b.rot, T.rot), t), flat: mix(b.flat, 0, t) }; continue; }
    const t = how === "cut" ? 1 : CURVES[a.curve ?? (how === "place" ? "hand" : "stop")](f, e.at, len), up = how === "place" || how === "drop" ? 200 * Math.sin(Math.PI * Math.pow(lin(f, e.at, e.end), 0.8)) : 0;
    b = { ...b, x: mix(b.x, T.x, t), y: mix(b.y, T.y, t), rot: mix(b.rot, near(b.rot, T.rot), t), s: mix(b.s, T.s, t), flat: mix(b.flat, 1, t), lift: mix(b.lift, 0, t) + up };
    const n = { ...o }; for (const k of Object.keys(ZERO) as (keyof Off)[]) n[k] = mix(o[k], k === "turn" ? Math.round(o.turn) : k === "rot" ? Math.round(o.rot / 360) * 360 : ZERO[k], t); o = n;
  }
  if (forLens) inView = false;
  return { x: b.x + o.x, y: b.y + o.y, rot: b.rot + o.rot, s: b.s * o.s, lift: b.lift + o.lift, flat: clamp(b.flat * o.flat), turn: o.turn, peel: clamp(o.peel), show: b.show };
};
/** half the length a turned thing takes along one axis */
const reach = (home: [number, number], p: { rot: number; s: number }, across: boolean) => { const a = (p.rot * Math.PI) / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); return ((across ? home[0] * c + home[1] * s : home[0] * s + home[1] * c) / 2) * p.s; };
const swept = (film: Film, w: Sweep, id: string, f: number, now: Pose): Partial<Pose> => {
  const across = w.dir === "left" || w.dir === "right", sign = w.dir === "right" || w.dir === "down" ? 1 : -1, len = w.len ?? 24, [x0, y0, x1, y1] = viewAt(film, w.at);
  const start = w.from ?? (across ? (sign > 0 ? x0 - 20 : x1 + 20) : sign > 0 ? y0 - 20 : y1 + 20), far = across ? (sign > 0 ? x1 : x0) : sign > 0 ? y1 : y0, end = w.to ?? far + sign * 420;
  const E = mix(start, end, CURVES[w.curve ?? "hand"](f, w.at, len)) * sign;
  if (id === w.tool) { const home = homeOf(film, id), up = home[0] > home[1], rot = across === up ? 90 : 0, r = Math.min(...home) / 2, m = across ? (y0 + y1) / 2 : (x0 + x1) / 2; return { x: across ? sign * (E - r) : m, y: across ? m : sign * (E - r), rot, s: 1, show: f < w.at + len || w.to !== undefined, lift: 0, flat: 1 }; }
  let rest = sweptCache.get(w); if (!rest) sweptCache.set(w, (rest = new Map()));
  const ids = (w.ids ?? Object.keys(film.things)).filter((k) => k !== w.tool), key = "|all";
  const list = ids.map((k) => { let q = rest!.get(k); if (!q) { const p = k === id ? now : before(film, k, w); const h = homeOf(film, k); q = p.show ? { x: p.x, y: p.y, r: p.rot } : { x: NaN, y: 0, r: 0 }; void key; rest!.set(k, q); return { k, q, h, s: p.s }; } return { k, q, h: homeOf(film, k), s: 1 }; }).filter((v) => !Number.isNaN(v.q.x) && v.q.x > x0 - Math.max(...v.h) / 2 && v.q.x < x1 + Math.max(...v.h) / 2 && v.q.y > y0 - Math.max(...v.h) / 2 && v.q.y < y1 + Math.max(...v.h) / 2);   // what a move has taken out of sight is not swept
  const chain = w.chain ?? true, along = (v: (typeof list)[number]) => (across ? v.q.x : v.q.y) * sign, side = (v: (typeof list)[number]) => (across ? v.q.y : v.q.x), half = (v: (typeof list)[number], a: boolean) => reach(v.h, { rot: v.q.r, s: v.s }, a);
  list.sort((p, q) => along(p) - along(q)); const done: { v: (typeof list)[number]; a: number }[] = [];
  for (const v of list) { const a0 = along(v), ha = half(v, across), hs = half(v, !across); let a = Math.max(a0, E + ha); if (chain) for (const d of done) if (Math.abs(side(d.v) - side(v)) < half(d.v, !across) + hs - 2 && along(d.v) + half(d.v, across) <= a0 - ha + 2) a = Math.max(a, d.a + half(d.v, across) + ha); done.push({ v, a }); if (v.k === id) { const go = a - a0, turn = Math.min(1, go / 260) * (chance(id.length * 3 + v.h[0], 2) - 0.5) * 9; return { x: across ? a * sign : v.q.x, y: across ? v.q.y : a * sign, rot: v.q.r + (w.to === undefined ? turn : 0), show: w.to !== undefined || f < w.at + len }; } }
  return {};
};
const before = (film: Film, id: string, w: Sweep): Pose => poseOf(film, id, w.at - 1);
export const groundAt = (film: Film, f: number) => { let g = film.look.ground; for (const [c, at] of film.grounds ?? []) if (f >= at) g = c; return g; };
/** true while nothing about the thing changes */
export const restsAt = (film: Film, id: string, f: number) => { const p = poseOf(film, id, f), q = poseOf(film, id, f - 1); return p.show && q.show && Math.hypot(p.x - q.x, p.y - q.y) < 0.4 && Math.abs(p.rot - q.rot) < 0.1 && Math.abs(p.lift - q.lift) < 1 && Math.abs(p.s - q.s) < 0.002; };
/** Contacts, worked out from the acts: every landing with its frame, material and weight. The sound tool uses them. */
export const landings = (film: Film) => Object.keys(film.things).flatMap((id) => stepsOf(film, id).flatMap((e) => { if (e.k !== "act" || !e.slot || e.act.quiet || film.things[id]!.quiet) return []; const how = e.how; if (how === "cut" || (e.same && how !== "fall")) return []; const t = film.things[id]!, [w, h] = homeOf(film, id), len = e.end - e.at; return [{ f: Math.round(how === "drop" || how === "place" || how === "fall" ? e.end : e.at + len * 0.72), id, mat: t.mat ?? (t.kind ? kindOf(t.kind).mat : "stone"), big: clamp(Math.sqrt(w * h) / 420), how, x: e.slot.x, enter: e.enter, db: e.act.db }]; })).sort((a, b) => a.f - b.f);
export { leave };
