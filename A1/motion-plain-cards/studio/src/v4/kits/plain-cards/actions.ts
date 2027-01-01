import { Curve } from "./ease";
import { Look, Move, Pose } from "./film";
import { Place, stack } from "./places";

type Ids = string | string[];
const list = (ids: Ids) => { const l = Array.isArray(ids) ? ids : [ids]; if (!l.length || l.some((q) => typeof q !== "string")) throw new Error("an action needs the ids of its cards, lowest first"); return l; };
let now: Look | undefined;
/** Call it once, above the film: actions and places take the size of the cards from it. Give film.look the same object. */
export const useLook = (look: Look) => (now = look);
const LOOK = new Proxy({} as Look, { get: (_, k) => { if (!now) throw new Error("call useLook(look) above the film, before the first action"); return now[k as keyof Look]; } });
const spots = (to: Place, n: number) => Array.from({ length: n }, (_, i) => to(i, n, LOOK));
const need = (name: string, o: object, ...keys: string[]) => { for (const k of keys) if ((o as Record<string, unknown>)[k] === undefined) throw new Error(`${name}() needs ${k}`); };

/** Thrown one after the other from a point (px, mostly outside the picture) to their places: each flies low, touches down and slides to rest. */
export const deal = (ids: Ids, o: { at: number; to: Place; from?: [number, number]; each?: number; len?: number; lift?: number; spin?: number; curve?: Curve; faceDown?: boolean; hit?: string | false; db?: number }): Move[] => {
  need("deal", o, "at", "to"); const l = list(ids), p = spots(o.to, l.length);
  return l.flatMap((card, i) => [
    ...(o.from ? [{ card, at: o.at, first: true, to: { x: o.from[0], y: o.from[1], rot: (p[i]!.rot ?? 0) + (o.spin ?? -24), ...(o.faceDown ? { turn: 180 } : {}) } } as Move] : []),
    { card, at: o.at + i * (o.each ?? 7), len: o.len ?? 15, to: p[i]!, curve: o.curve ?? "slide", lift: o.lift ?? 120, land: 0.55, flex: 26, z: "top", hit: o.hit ?? "card", db: o.db ?? -20 } as Move]);
};
/** Back together. `ids` is the order the pile shall have, lowest first. */
export const gather = (ids: Ids, o: { at: number; to: Place; each?: number; len?: number; curve?: Curve; db?: number }): Move[] => { need("gather", o, "at", "to"); const l = list(ids), p = spots(o.to, l.length); return l.map((card, i) => ({ card, at: o.at + i * (o.each ?? 1), len: o.len ?? 14, to: { swing: 0, ...p[i]! }, curve: o.curve ?? "glide", hit: i === l.length - 1 ? "card" : false, db: o.db ?? -20 })); };
/** All to new places at once or one after the other, layers as they are. */
export const shift = (ids: Ids, o: { at: number; to: Place; each?: number; len?: number; curve?: Curve; lift?: number; hit?: string | false; db?: number }): Move[] => { need("shift", o, "at", "to"); const l = list(ids), p = spots(o.to, l.length); return l.map((card, i) => ({ card, at: o.at + i * (o.each ?? 0), len: o.len ?? 18, to: p[i]!, curve: o.curve ?? "glide", lift: o.lift, hit: o.hit ?? false, db: o.db })); };
/** Opens a pile that lies at x, y round a true pivot `radius` px below it. */
export const fan = (ids: Ids, o: { at: number; x: number; y: number; spread?: number; radius?: number; len?: number; each?: number; curve?: Curve; db?: number }): Move[] => { need("fan", o, "at", "x", "y"); const l = list(ids), n = l.length, s = o.spread ?? 54; return l.map((card, i) => ({ card, at: o.at + i * (o.each ?? 0), len: o.len ?? 13, to: { px: o.x, py: o.y + (o.radius ?? 1000), swing: n < 2 ? 0 : -s / 2 + (s * i) / (n - 1) }, curve: o.curve ?? "soft", hit: i === 0 ? "slide" : false, db: o.db ?? -26 })); };
export const unfan = (ids: Ids, o: { at: number; len?: number; db?: number }): Move[] => { need("unfan", o, "at"); return list(ids).map((card, i, l) => ({ card, at: o.at, len: o.len ?? 8, to: { swing: 0 }, curve: "glide" as const, hit: i === l.length - 1 ? "tap" : false, db: o.db ?? -22 })); };
/** Turns cards over on the spot. axis 0 like a page, 90 over the short edge; dir -1 the other way. */
export const flip = (ids: Ids, o: { at: number; len?: number; each?: number; axis?: number; dir?: 1 | -1; lift?: number; curve?: Curve; db?: number }): Move[] => { need("flip", o, "at"); return list(ids).map((card, i) => ({ card, at: o.at + i * (o.each ?? 5), len: o.len ?? 12, to: { axis: o.axis ?? 0 }, by: { turn: 180 * (o.dir ?? 1) }, curve: o.curve ?? "glide", lift: o.lift ?? 50, hit: "snap", db: o.db ?? -20 })); };
/** Two taps and the pile is exact: first the long way, then the sides. */
export const square = (ids: Ids, o: { at: number; x: number; y: number; db?: number }): Move[] => { need("square", o, "at", "x", "y"); const l = list(ids); return l.flatMap((card, i) => [{ card, at: o.at, len: 4, to: { y: o.y, rot: 0 }, curve: "soft" as const, hit: i ? false : "tap", db: o.db ?? -18 }, { card, at: o.at + 8, len: 4, to: { x: o.x }, curve: "soft" as const, hit: i ? false : "tap", db: (o.db ?? -18) - 2 }]); };
/** The upper half goes aside and then under the lower one. 26 frames. */
export const cut = (ids: Ids, o: { at: number; x: number; y: number; half?: number; side?: 1 | -1; len?: number }): Move[] => {
  need("cut", o, "at", "x", "y"); const l = list(ids), h = o.half ?? Math.ceil(l.length / 2), low = l.slice(0, h), top = l.slice(h), len = o.len ?? 12, aside = (LOOK.w + 46) * (o.side ?? 1);
  return [...top.map((card, i): Move => ({ card, at: o.at, len, to: { x: o.x + aside, lv: i }, lift: 110, hit: i ? false : "card" })), ...[...top].reverse().map((card, i): Move => ({ card, at: o.at + len + 2, len, z: "bottom", zAt: 0, to: { x: o.x, lv: top.length - 1 - i }, hit: i ? false : "tap" })), ...low.map((card, i): Move => ({ card, at: o.at + len, len: 6, to: { lv: top.length + i } }))];
};
/** The order a riffle leaves, lowest first. Use it for what you do with the deck afterwards. */
export const riffled = (ids: string[]) => { const h = Math.ceil(ids.length / 2), a = ids.slice(0, h), b = ids.slice(h), out: string[] = []; for (let i = 0; i < h; i++) { out.push(a[i]!); if (b[i]) out.push(b[i]!); } return out; };
/** Two halves, their inner edges bent up, fall into each other card by card and are pushed together. About 34 frames and 2 more for each card. */
export const riffle = (ids: Ids, o: { at: number; x: number; y: number; each?: number; db?: number }): Move[] => {
  need("riffle", o, "at", "x", "y"); const l = list(ids), h = Math.ceil(l.length / 2), mixd = riffled(l), d = LOOK.w / 2 + 34, each = o.each ?? 2, t = o.at, out: Move[] = [];
  l.forEach((card, i) => { const left = i < h, sg = left ? -1 : 1; out.push({ card, at: t, len: 11, to: { x: o.x + sg * d, y: o.y, rot: sg * -5, lv: left ? i : i - h, side: left ? 0 : 180 } }, { card, at: t + 9, len: 7, to: { curl: 150 }, curve: "soft" }); });
  mixd.forEach((card, k) => { const left = l.indexOf(card) < h, sg = left ? -1 : 1, f = t + 17 + k * each; out.push({ card, at: t + 15, z: { slot: k, of: l }, len: 1 }, { card, at: f, len: 5, to: { curl: 0, x: o.x + sg * (LOOK.w * 0.36), lv: k }, curve: "slide", hit: "riffle", db: o.db ?? -24 }); });
  const e = t + 17 + mixd.length * each + 6; mixd.forEach((card, k) => out.push({ card, at: e, len: 9, to: { x: o.x, rot: 0 }, curve: "glide", hit: k ? false : "tap", db: -18 }));
  return out;
};
/** The order an overhand shuffle leaves. */
export const overhanded = (ids: string[], times = 3) => { let l = [...ids]; for (let k = 0; k < times; k++) { const n = Math.max(1, Math.round(l.length * [0.5, 0.35, 0.6, 0.4][k % 4]!)); l = [...l.slice(n), ...l.slice(0, n)]; } return l; };
/** The lower part comes up behind the pile and drops in front of it, `times` times. 15 frames each. */
export const overhand = (ids: Ids, o: { at: number; x: number; y: number; times?: number; len?: number }): Move[] => {
  need("overhand", o, "at", "x", "y"); let l = list(ids); const out: Move[] = [], len = o.len ?? 15;
  for (let k = 0; k < (o.times ?? 3); k++) { const next = overhanded(l, 1 + k).length && (() => { const n = Math.max(1, Math.round(l.length * [0.5, 0.35, 0.6, 0.4][k % 4]!)); return n; })() as number, t = o.at + k * len, pack = l.slice(0, next), rest = l.slice(next), up = Math.round(len * 0.45);
    pack.forEach((card, i) => out.push({ card, at: t, len: up, to: { y: o.y - LOOK.h - 30, rot: (k % 2 ? -1 : 1) * 2, lv: i }, curve: "soft" }, { card, at: t + up, zAt: 0, z: "top", len: len - up, to: { y: o.y, rot: 0, lv: rest.length + i }, curve: "fall", hit: i ? false : "card", db: -18 }));
    rest.forEach((card, i) => out.push({ card, at: t + up, len: 4, to: { lv: i } })); l = [...rest, ...pack]; }
  return out;
};
/** One card slides out from the middle of a pile, clear of it, and comes to lie at `to` on top. deck: the cards above it, they sink by one. */
export const pull = (id: string, o: { at: number; to: Partial<Pose>; side?: number; len?: number; deck?: string[]; far?: number; db?: number }): Move[] => { need("pull", o, "at", "to"); const a = ((o.side ?? 0) * Math.PI) / 180, d = o.far ?? (Math.abs(Math.cos(a)) > 0.7 ? LOOK.w : LOOK.h) + 50, len = o.len ?? 26, one = Math.round(len * 0.5); return [{ card: id, at: o.at, len: one, by: { x: Math.cos(a) * d, y: Math.sin(a) * d }, curve: "hand", hit: "slide", db: o.db ?? -22 }, { card: id, at: o.at + one, zAt: 0, len: len - one, z: "top", to: o.to, lift: 130, curve: "glide", hit: "card", db: o.db ?? -20 }, ...(o.deck ?? []).map((card): Move => ({ card, at: o.at + one - 4, len: 5, by: { lv: -1 } }))]; };
/** One card goes back into a pile at x, y and lies over the card `over` ("" under all). above: the cards that rise by one. */
export const tuck = (id: string, o: { at: number; x: number; y: number; over: string; lv?: number; above?: string[]; side?: number; len?: number }): Move[] => { need("tuck", o, "at", "x", "y", "over"); const a = ((o.side ?? 0) * Math.PI) / 180, d = (Math.abs(Math.cos(a)) > 0.7 ? LOOK.w : LOOK.h) + 50, len = o.len ?? 28, one = Math.round(len * 0.55); return [{ card: id, at: o.at, len: one, to: { x: o.x + Math.cos(a) * d, y: o.y + Math.sin(a) * d, rot: 0, s: 1, lv: o.lv ?? 0 }, lift: 120, hit: "card", db: -24 }, { card: id, at: o.at + one, zAt: 0, z: o.over ? { over: o.over } : "bottom", len: len - one, to: { x: o.x, y: o.y }, curve: "slide", hit: "slide", db: -22 }, ...(o.above ?? []).map((card): Move => ({ card, at: o.at + one + 1, len: 5, by: { lv: 1 } }))]; };
/** The front card is swiped aside and goes under; the others move up. ids lowest first, the last one is the front. to: the place the pile keeps. */
export const swipe = (ids: Ids, o: { at: number; to: Place; side?: 1 | -1; len?: number; db?: number }): Move[] => { need("swipe", o, "at", "to"); const l = list(ids), n = l.length, p = spots(o.to, n), front = l[n - 1]!, sg = o.side ?? 1, len = o.len ?? 18, one = Math.round(len * 0.55), f = p[n - 1]!; return [{ card: front, at: o.at, len: one, to: { x: f.x + sg * (LOOK.w + 60), rot: sg * 9 }, curve: "soft", flex: 20, hit: "slide", db: o.db ?? -24 }, { card: front, at: o.at + one, len: len - one, z: "bottom", zAt: 0, to: p[0]!, curve: "glide", hit: "card", db: (o.db ?? -24) - 2 }, ...l.slice(0, -1).map((card, i): Move => ({ card, at: o.at + 3, len: len - 4, to: p[i + 1]! }))]; };
/** A row walks on until card number `show` (0 is the first) stands in the middle; the others stand back a little. Call it with `cut: true` at frame 0 to set the row up. */
export const carousel = (ids: Ids, o: { at: number; show: number; x?: number; y: number; step?: number; small?: number; len?: number; cut?: boolean; curve?: Curve; db?: number }): Move[] => { need("carousel", o, "at", "show", "y"); return list(ids).map((card, i) => ({ card, at: o.at, len: o.cut ? 0 : o.len ?? 14, first: o.cut || undefined, to: { x: (o.x ?? 540) + (i - o.show) * (o.step ?? LOOK.w + 50), y: o.y, s: i === o.show ? 1 : o.small ?? 0.88 }, curve: o.curve ?? "glide", hit: o.cut || i !== o.show ? false : "slide", db: o.db ?? -24 })); };
/** The card grows until it is the ground of the next scene; its corners go square. word: where its word goes, `wy` px over (minus) the middle. */
export const grow = (id: string, o: { at: number; len?: number; word?: { fs?: number; wx?: number; wy?: number }; x?: number; y?: number; w?: number; h?: number; curve?: Curve; db?: number }): Move[] => { need("grow", o, "at"); return [{ card: id, at: o.at, len: o.len ?? 18, z: "top", to: { x: o.x ?? 540, y: o.y ?? 960, rot: 0, s: 1, w: o.w ?? 1140, hh: o.h ?? 2000, r: 0, lv: 0, h: 0, ...o.word }, curve: o.curve ?? "glide", hit: "slide", db: o.db ?? -22 }]; };
/** The way back: the ground becomes a card again. */
export const shrink = (id: string, o: { at: number; to: Partial<Pose>; len?: number; word?: { fs?: number; wx?: number; wy?: number }; curve?: Curve; db?: number }): Move[] => { need("shrink", o, "at", "to"); return [{ card: id, at: o.at, len: o.len ?? 16, to: { w: LOOK.w, hh: LOOK.h, r: LOOK.r, wx: 0, wy: 0, ...o.word, ...o.to }, curve: o.curve ?? "glide", hit: "card", db: o.db ?? -20 }]; };
/** A pile that got too high slides over: the higher a card lies, the further it goes. dir 1 right, -1 left. */
export const slump = (ids: Ids, o: { at: number; dir?: 1 | -1; far?: number; down?: number; turn?: number; len?: number; db?: number }): Move[] => { need("slump", o, "at"); const l = list(ids), n = l.length, d = o.dir ?? 1; return l.map((card, i) => { const q = n < 2 ? 1 : i / (n - 1), e = Math.pow(q, 1.5); return { card, at: o.at + Math.round((1 - q) * 4), len: Math.round((o.len ?? 24) * (0.6 + 0.4 * q)), by: { x: d * (o.far ?? 460) * e, y: (o.down ?? 190) * e, rot: d * (o.turn ?? 34) * e, lv: -i * 0.75 * e }, curve: "slide" as Curve, hit: i % 2 ? "card" : false, db: (o.db ?? -20) - (1 - q) * 6 }; }); };
/** `by` is on its way; what it meets goes with it. Write the move of `by` yourself, at the same frames or earlier in the list. */
export const push = (id: string, o: { by: string; at: number; len: number; dir: "left" | "right" | "up" | "down"; db?: number }): Move[] => { need("push", o, "by", "at", "len", "dir"); return [{ card: id, at: o.at, len: o.len, pushed: { by: o.by, dir: o.dir }, hit: "tap", db: o.db ?? -20 }]; };
/** Falls from close to the eye flat on the table, 6 frames. knock: cards under it that get out of line by it. */
export const slap = (id: string, o: { at: number; to: Partial<Pose>; from?: number; len?: number; knock?: string[]; db?: number }): Move[] => { need("slap", o, "at", "to"); const len = o.len ?? 6; return [{ card: id, at: o.at, first: true, to: { ...o.to, h: 2300 } }, { card: id, at: o.at - 1, len: 1, z: "top", zAt: 0 }, { card: id, at: o.at, len, enters: true, to: { ...o.to, h: 0 }, curve: "fall", hit: "slap", db: o.db ?? -14 }, ...(o.knock ?? []).map((card, i): Move => ({ card, at: o.at + len, len: 5, by: { x: (i % 2 ? 9 : -8), rot: i % 2 ? 1.6 : -1.3 }, curve: "soft" }))]; };
/** Away with one throw, slowed by friction; mostly out of the picture. */
export const toss = (id: string, o: { at: number; x: number; y: number; spin?: number; len?: number; top?: boolean; db?: number }): Move[] => { need("toss", o, "at", "x", "y"); return [{ card: id, at: o.at, len: o.len ?? 16, to: { x: o.x, y: o.y }, by: { rot: o.spin ?? 30 }, curve: "slide", ...(o.top ? { z: "top" as const, zAt: 0, lift: 90 } : {}), flex: 18, hit: "slide", db: o.db ?? -24 }]; };
/** One end is lifted, looked at and put down. side: 90 the lower end, 0 the right one. */
export const peek = (id: string, o: { at: number; hold?: number; up?: number; side?: number; db?: number }): Move[] => { need("peek", o, "at"); return [{ card: id, at: o.at, len: 9, to: { curl: o.up ?? 260, side: o.side ?? 90 }, curve: "soft" }, { card: id, at: o.at + 9 + (o.hold ?? 14), len: 5, to: { curl: 0 }, curve: "fall", hit: "card", db: o.db ?? -20 }]; };
/** Played once more: worn by one step at the frame it hits. to: 0 new to 1 worn out. */
export const wear = (id: string, o: { at: number; to: number; len?: number }): Move[] => { need("wear", o, "at", "to"); return [{ card: id, at: o.at, len: o.len ?? 2, to: { wear: o.to }, curve: "even" }]; };
export { stack };
