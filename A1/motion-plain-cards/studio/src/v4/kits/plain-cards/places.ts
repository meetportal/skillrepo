import { chance } from "./ease";
import { Look, Pose } from "./film";

export type Spot = Partial<Pose> & { x: number; y: number };
/** Gives every card its place. i counts from the lowest card. */
export type Place = (i: number, n: number, look: Look) => Spot;
type Mess = { mess?: number; seed?: number; rot?: number; lv?: number };

/** One pile. mess 0 exact, 1 as thrown down by a hand. */
export const stack = (x: number, y: number, { mess = 0, seed = 1, rot = 0, lv = 0 }: Mess = {}): Place => (i) => ({ x: x + (chance(i, seed) - 0.5) * 46 * mess, y: y + (chance(i, seed + 7) - 0.5) * 46 * mess, rot: rot + (chance(i, seed + 3) - 0.5) * 13 * mess, lv: lv + i });
/** Side by side from left to right, round x. step: px from middle to middle; left out: card width and `gap`. */
export const row = (x: number, y: number, { gap = 36, step, s = 1, rot = 0, lv = 0 }: { gap?: number; step?: number; s?: number; rot?: number; lv?: number } = {}): Place => (i, n, look) => ({ x: x + (i - (n - 1) / 2) * (step ?? look.w * s + gap), y, rot, s, lv: step !== undefined && step < look.w * s ? lv + i * 0.5 : lv });
/** One below the other. With a step smaller than a card only strips are left of the lower ones. */
export const column = (x: number, y: number, { gap = 36, step, s = 1, rot = 0 }: { gap?: number; step?: number; s?: number; rot?: number } = {}): Place => (i, n, look) => ({ x, y: y + (i - (n - 1) / 2) * (step ?? look.h * s + gap), rot, s, lv: step !== undefined && step < look.h * s ? i * 0.5 : 0 });
/** Rows of `cols`, filled from the upper left. */
export const grid = (x: number, y: number, { cols = 2, gap = 36, s = 1 }: { cols?: number; gap?: number; s?: number } = {}): Place => (i, n, look) => { const rows = Math.ceil(n / cols), r = Math.floor(i / cols), inRow = r === rows - 1 ? n - cols * (rows - 1) : cols; return { x: x + ((i % cols) - (inRow - 1) / 2) * (look.w * s + gap), y: y + (r - (rows - 1) / 2) * (look.h * s + gap), rot: 0, s, lv: 0 }; };
/** Thrown on a heap: every card another angle. */
export const heap = (x: number, y: number, { spread = 90, turn = 26, seed = 1, lv = 0 }: { spread?: number; turn?: number; seed?: number; lv?: number } = {}): Place => (i) => ({ x: x + (chance(i, seed) - 0.5) * 2 * spread, y: y + (chance(i, seed + 7) - 0.5) * 2 * spread, rot: (chance(i, seed + 3) - 0.5) * 2 * turn * (i ? 1 : 0.35), lv: lv + i });
/** Already open like a fan, the middle card upright at x, y. spread: degrees from first to last; radius: px from there down to the pivot. */
export const fanned = (x: number, y: number, { spread = 50, radius = 1000 }: { spread?: number; radius?: number } = {}): Place => (i, n) => { const a = n < 2 ? 0 : -spread / 2 + (spread * i) / (n - 1), r = (a * Math.PI) / 180; return { x: x + radius * Math.sin(r), y: y + radius * (1 - Math.cos(r)), rot: a, lv: i * 0.6 }; };
/** Each place written by hand: at([[300, 800, -6], [780, 900, 4]]) is x, y, rot for card after card. */
export const at = (list: [x: number, y: number, rot?: number][]): Place => (i) => { const q = list[i]; if (!q) throw new Error(`at(): ${list.length} places, but there is a card number ${i + 1}`); return { x: q[0], y: q[1], rot: q[2] ?? 0, lv: 0 }; };
/** Upright like a book: one lower corner stands on the line y = ground, the card tilted by rot. x is the middle. */
export const standing = (x: number, ground: number, rot = 0): Place => (_, __, look) => { const a = Math.abs((rot * Math.PI) / 180); return { x, y: ground - (look.w / 2) * Math.sin(a) - (look.h / 2) * Math.cos(a), rot, lv: 0 }; };
/** Leans like a book against something upright: it stands on y = ground, tilted by rot (minus to the left, plus to the right), and its upper corner touches x = wall. */
export const leaning = (wall: number, ground: number, rot: number): Place => (i, n, look) => { const a = Math.abs((rot * Math.PI) / 180), half = (look.w / 2) * Math.cos(a) + (look.h / 2) * Math.sin(a); return standing(rot < 0 ? wall + half : wall - half, ground, rot)(i, n, look); };
