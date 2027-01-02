import { Curve } from "./ease";
import { From, Move } from "./film";

const need = (name: string, o: object, ...keys: string[]) => { for (const k of keys) if ((o as Record<string, unknown>)[k] === undefined) throw new Error(`${name}() needs ${k}`); };
const side = (from: From): [number, number] => typeof from === "number" ? [Math.cos((from * Math.PI) / 180), Math.sin((from * Math.PI) / 180)] : ({ tr: [1, -1], br: [1, 1], bl: [-1, 1], tl: [-1, -1], t: [0, -1], b: [0, 1], r: [1, 0], l: [-1, 0] } as Record<string, [number, number]>)[from] ?? [1, 0];
const other = (from: From): From => typeof from === "number" ? from + 180 : ({ tr: "bl", bl: "tr", tl: "br", br: "tl", t: "b", b: "t", l: "r", r: "l" } as const)[from];

/** A corner lifts and stays so. */
export const curl = (id: string, o: { at: number; from?: From; to?: number; len?: number; curve?: Curve }): Move[] => { need("curl", o, "at"); return [{ id, at: o.at, len: o.len ?? 9, from: o.from, to: { peel: o.to ?? 0.18 }, curve: o.curve ?? "soft", hit: false }]; };
/** The fold goes on to `to` (0 stuck, 1 just free) at the speed of the curve. */
export const peel = (id: string, o: { at: number; to: number | "off"; len?: number; from?: From; curve?: Curve }): Move[] => { need("peel", o, "at", "to"); return [{ id, at: o.at, len: o.len ?? 20, from: o.from, to: { peel: o.to }, curve: o.curve ?? "glide", hit: false }]; };
/** Falls back flat. */
export const snap = (id: string, o: { at: number; len?: number; hit?: string | false; db?: number }): Move[] => { need("snap", o, "at"); return [{ id, at: o.at, len: o.len ?? 5, to: { peel: 0 }, curve: "fall", hit: o.hit ?? "pat", db: o.db ?? -22 }]; };
/** Comes off: `slow` frames in which the glue holds, then `len` frames until it has left the picture. */
export const rip = (id: string, o: { at: number; from?: From; slow?: number; len?: number; grip?: number; curve?: Curve }): Move[] => {
  need("rip", o, "at"); const slow = o.slow ?? 12, len = o.len ?? 13;
  return [...(slow ? [{ id, at: o.at, len: slow, from: o.from, to: { peel: o.grip ?? 0.2 }, curve: "slips", hit: false } as Move] : []),
    { id, at: o.at + slow, len, to: { lift: 260 }, curve: "leave", hit: false },
    { id, at: o.at + slow, len, ...(slow ? {} : { from: o.from }), to: { peel: "off" }, curve: o.curve ?? "fall", hit: false }];
};
/** Laid on from one side with one stroke. Comes in from outside, or from `in: [dx, dy]` beside its place; `in: false` it is already there, held up. */
export const press = (id: string, o: { at: number; from?: From; fly?: number; len?: number; in?: [number, number] | false; rot?: number; x?: number; y?: number; bend?: number; curve?: Curve; hit?: string | false; db?: number; to?: number }): Move[] => {
  need("press", o, "at"); const from = o.from ?? "l", far = side(other(from)), fly = o.in === false ? 0 : o.fly ?? 8, d = o.in || [far[0] * 1300, far[1] * 2000 || 0], up = other(from), b = o.bend ?? 62;
  const place = { ...(o.x !== undefined ? { x: o.x } : {}), ...(o.y !== undefined ? { y: o.y } : {}), ...(o.rot !== undefined ? { rot: o.rot } : {}) };
  return [{ id, at: o.at, len: 0, from: up, first: true, to: { peel: 1, bend: b, ...place }, curve: "cut", hit: false },
    ...(fly ? [{ id, at: o.at, len: fly, to: { lift: 0 }, curve: "soft", hit: false, in: d } as Move] : []),
    { id, at: o.at + fly, len: o.len ?? 14, to: { peel: o.to ?? 0 }, curve: o.curve ?? "glide", hit: o.hit ?? "pat", db: o.db ?? -21 },
    ...(o.to ? [] : [{ id, at: o.at + fly + (o.len ?? 14), len: 0, to: { bend: 172 }, curve: "cut", hit: false } as Move])];
};
/** Put on at once, flat from above. */
export const slap = (id: string, o: { at: number; len?: number; in?: [number, number]; rot?: number; lift?: number; hit?: string | false; db?: number }): Move[] => { need("slap", o, "at"); const len = o.len ?? 7; return [{ id, at: o.at, len, first: true, to: { lift: 0, ...(o.rot !== undefined ? { rot: o.rot } : {}) }, curve: "slide", hit: o.hit ?? "slap", db: o.db ?? -19, in: o.in ?? [0, 260], high: o.lift ?? 900 }]; };
/** Crooked, and put right: a corner is not needed, the whole label gives. */
export const straighten = (id: string, o: { at: number; len?: number; rot?: number; x?: number; y?: number; hit?: string | false }): Move[] => { need("straighten", o, "at"); return [{ id, at: o.at, len: o.len ?? 9, to: { rot: o.rot ?? 0, ...(o.x !== undefined ? { x: o.x } : {}), ...(o.y !== undefined ? { y: o.y } : {}) }, curve: "soft", hit: o.hit ?? "tap", db: -25 }]; };
/** Moved without leaving the ground. */
export const slide = (id: string, o: { at: number; x?: number; y?: number; rot?: number; s?: number; len?: number; curve?: Curve; hit?: string | false }): Move[] => { need("slide", o, "at"); const { at, len, curve, hit, ...to } = o; return [{ id, at, len: len ?? 20, to, curve: curve ?? "glide", hit: hit ?? false }]; };
/** Taken off by one side, carried and laid on again elsewhere. */
export const carry = (id: string, o: { at: number; x?: number; y?: number; rot?: number; from?: From; off?: number; len?: number; on?: number; lift?: number; bend?: number; hit?: string | false }): Move[] => {
  need("carry", o, "at"); const off = o.off ?? 12, len = o.len ?? 14, on = o.on ?? 11, from = o.from ?? "r", to: Move["to"] = { ...(o.x !== undefined ? { x: o.x } : {}), ...(o.y !== undefined ? { y: o.y } : {}), ...(o.rot !== undefined ? { rot: o.rot } : {}) };
  return [{ id, at: o.at, len: 0, from, to: { bend: o.bend ?? 58 }, curve: "cut", hit: false }, { id, at: o.at, len: off, from, to: { peel: 1 }, curve: "release", hit: false }, { id, at: o.at + off - 2, len: Math.round(len / 2), to: { lift: o.lift ?? 130 }, curve: "hand", hit: false }, { id, at: o.at + off - 2, len: len + 2, to, curve: "hand", hit: false }, { id, at: o.at + off - 2 + Math.round(len / 2), len: Math.ceil(len / 2) + 2, to: { lift: 0 }, curve: "hand", hit: false },
    { id, at: o.at + off + len, len: on, to: { peel: 0 }, curve: "glide", hit: o.hit ?? "pat", db: -21 }, { id, at: o.at + off + len + on, len: 0, to: { bend: 172 }, curve: "cut", hit: false }];
};
/** Air under a flat sticker: is there at `at`, is pushed through `via` and out over the edge. x and y from the middle of the sticker. */
export const bubble = (id: string, o: { at: number; x: number; y: number; r?: number; push?: number; to?: [number, number]; len?: number; grow?: number }): Move[] => { need("bubble", o, "at", "x", "y"); const r = o.r ?? 70; return [{ id, at: o.at, len: 0, to: { bx: o.x, by: o.y }, curve: "cut", hit: false }, { id, at: o.at, len: o.grow ?? 6, to: { br: r }, curve: "soft", hit: false }, ...(o.to && o.push !== undefined ? [{ id, at: o.push, len: o.len ?? 16, to: { bx: o.to[0], by: o.to[1] }, curve: "glide", hit: false } as Move, { id, at: o.push + (o.len ?? 16) - 3, len: 3, to: { br: 0 }, curve: "fall", hit: "puff", db: -28 } as Move] : [])]; };
