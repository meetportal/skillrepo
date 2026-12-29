/** Every shape is a rectangle with four corner radii. One curve turns any of them into any other and it stays a clean shape on the way. */
export const U = 120, COLS = 9, ROWS = 16;

export type Corners = [tl: number, tr: number, br: number, bl: number];
/** x, y is the centre. Everything in units of 120 px, turn in degrees, hole as a share of the size. */
export type Form = { x: number; y: number; w: number; h: number; r: Corners; turn: number; hole?: number };
export type Shape = Form & {
  id: string;
  /** palette key */
  fill: string;
  /** parent in the poster before: an id, several ids (merge), "ground", an edge ("left", "right", "top", "bottom") or "point" (grows in place) */
  from?: string | string[];
  /** arrives from its own place moved by this much, units; give all parts of a thing the same and it arrives in one piece. Goes before `from` */
  shift?: [number, number];
  /** force this many quarter turns on the way, minus turns left */
  spin?: number;
  /** direction in degrees in which a new colour crosses this shape, -90 is upwards; default: the way it travels */
  sweep?: number;
  /** extra frames before this shape starts, on top of the poster's stagger */
  delay?: number;
  /** split or merge as copies that flow apart or together, not as cut pieces */
  melt?: boolean;
};
export type Side = "top" | "right" | "bottom" | "left";
export type Corner = "tl" | "tr" | "br" | "bl";

const make = (id: string, x: number, y: number, w: number, h: number, r: Corners, fill: string): Shape => ({ id, x, y, w, h, r, turn: 0, fill });

export const disc = (id: string, cx: number, cy: number, r: number, fill: string) => make(id, cx, cy, 2 * r, 2 * r, [r, r, r, r], fill);
/** hole is a share of r between 0 and 1, not units. */
export const ring = (id: string, cx: number, cy: number, r: number, hole: number, fill: string): Shape => {
  if (hole < 0 || hole >= 1) throw new Error(`ring "${id}": hole is a share of the radius between 0 and 1, not ${hole} units`);
  return { ...disc(id, cx, cy, r, fill), hole };
};
/** Half a disc. cx, cy is the centre of the whole circle, side is the half that is kept. */
export const half = (id: string, cx: number, cy: number, r: number, side: Side, fill: string) =>
  side === "top" ? make(id, cx, cy - r / 2, 2 * r, r, [r, r, 0, 0], fill)
  : side === "bottom" ? make(id, cx, cy + r / 2, 2 * r, r, [0, 0, r, r], fill)
  : side === "left" ? make(id, cx - r / 2, cy, r, 2 * r, [r, 0, 0, r], fill)
  : make(id, cx + r / 2, cy, r, 2 * r, [0, r, r, 0], fill);
/** A quarter disc. cx, cy is the centre of the whole circle, corner is the quarter that is kept. */
export const quarter = (id: string, cx: number, cy: number, r: number, corner: Corner, fill: string) => {
  const i = ["tl", "tr", "br", "bl"].indexOf(corner);
  return make(id, cx + (i === 1 || i === 2 ? r : -r) / 2, cy + (i >= 2 ? r : -r) / 2, r, r, [0, 1, 2, 3].map((k) => (k === i ? r : 0)) as Corners, fill);
};
/** Top left corner and size. round: true for a capsule, or the radius of the corners. */
export const bar = (id: string, x: number, y: number, w: number, h: number, fill: string, round: boolean | number = false) => {
  const r = typeof round === "number" ? Math.min(round, w / 2, h / 2) : round ? Math.min(w, h) / 2 : 0;
  return make(id, x + w / 2, y + h / 2, w, h, [r, r, r, r], fill);
};
export const square = (id: string, x: number, y: number, s: number, fill: string) => bar(id, x, y, s, s, fill);
/** Two opposite corners round: "tl" rounds top left and bottom right, "tr" the other two. x, y is the top left corner. */
export const leaf = (id: string, x: number, y: number, s: number, axis: "tl" | "tr", fill: string) =>
  make(id, x + s / 2, y + s / 2, s, s, axis === "tl" ? [s, 0, s, 0] : [0, s, 0, s], fill);
/** A square standing on its corner. cx, cy is the centre, h the distance from the centre to each corner: a gable, a flap, a crystal. */
export const diamond = (id: string, cx: number, cy: number, h: number, fill: string): Shape => ({ ...make(id, cx, cy, h * Math.SQRT2, h * Math.SQRT2, [0, 0, 0, 0], fill), turn: 45 });
/** A pattern: fn gets column, row and the id and returns a shape, or null for a gap. */
export const grid = (id: string, cols: number, rows: number, fn: (c: number, r: number, id: string) => Shape | null): Shape[] =>
  Array.from({ length: cols * rows }, (_, i) => fn(i % cols, Math.floor(i / cols), `${id}${i % cols}_${Math.floor(i / cols)}`)).filter((s): s is Shape => !!s);
/** A row of discs that share one width: when one weight grows, the others give way. */
export const share = (id: string, weights: number[], x: number, y: number, width: number, fills: string[], gap = 0): Shape[] => {
  const sum = weights.reduce((a, b) => a + b, 0), room = width - gap * (weights.length - 1);
  let at = x;
  return weights.map((w, i) => {
    const r = (room * w) / sum / 2;
    const s = disc(`${id}${i}`, at + r, y, r, fills[i % fills.length]!);
    at += 2 * r + gap;
    return s;
  });
};

const frame: Form = { x: COLS / 2, y: ROWS / 2, w: COLS, h: ROWS, r: [0, 0, 0, 0], turn: 0 };
export const FRAME = frame;
/** Whole quarter turns taken into the corners, so that turn is 0 where possible. */
export const bake = <T extends Form>(f: T): T => {
  const k = Math.round(f.turn / 90);
  if (Math.abs(f.turn - k * 90) > 0.01) return f;
  const n = ((k % 4) + 4) % 4;
  const r = [0, 1, 2, 3].map((i) => f.r[(i - n + 4) % 4]!) as Corners;
  return { ...f, turn: 0, r, w: n % 2 ? f.h : f.w, h: n % 2 ? f.w : f.h };
};
export const isDisc = (f: Form) => Math.abs(f.w - f.h) < 0.01 && f.r.every((r) => r > f.w / 2 - 0.01);
/** The same shape, grown from its place until nothing of the frame is left. Discs, quarters and doors keep their form, everything else becomes the frame and a little more, so that no sliver stays at the edge while it lands. */
export const cover = (shape: Form): Form => {
  const f = bake(shape), k = f.r.findIndex((r) => r > 0.01), one = !f.turn && Math.abs(f.w - f.h) < 0.01 && f.r.filter((r) => r > 0.01).length === 1 && f.r[k]! > f.w - 0.01;
  const far = (x: number, y: number) => Math.hypot(Math.max(x, COLS - x), Math.max(y, ROWS - y)) * 1.06;
  if (one) {
    const sx = k === 1 || k === 2 ? 1 : -1, sy = k >= 2 ? 1 : -1, cx = f.x - (sx * f.w) / 2, cy = f.y - (sy * f.h) / 2;
    // only from a corner of the frame does a quarter reach everything
    if ((sx > 0 ? cx <= 0.01 : cx >= COLS - 0.01) && (sy > 0 ? cy <= 0.01 : cy >= ROWS - 0.01)) { const r = far(cx, cy); return { x: cx + (sx * r) / 2, y: cy + (sy * r) / 2, w: r, h: r, r: f.r.map((v) => (v > 0.01 ? r : 0)) as Corners, turn: 0, hole: 0 }; }
  }
  // a door stays a door: round top, straight sides
  if (!f.turn && f.r[2] < 0.01 && f.r[3] < 0.01 && f.r[0] > f.w / 2 - 0.01 && f.r[1] > f.w / 2 - 0.01) {
    const a = Math.max(f.x, COLS - f.x) + 0.1, r = 1.2 * a, top = -0.62 * a;
    return { x: f.x, y: (top + ROWS + 0.6) / 2, w: 2 * r, h: ROWS + 0.6 - top, r: [r, r, 0, 0], turn: 0, hole: 0 };
  }
  if (!isDisc(f)) return { ...frame, w: COLS + 1.2, h: ROWS + 1.2, hole: 0 };
  const r = far(f.x, f.y);
  return { x: f.x, y: f.y, w: 2 * r, h: 2 * r, r: [r, r, r, r], turn: 0, hole: 0 };
};
export const mixForm = (a: Form, b: Form, t: number, u = t): Form => {
  const m = (p: number, q: number, k: number) => p + (q - p) * k;
  return {
    x: m(a.x, b.x, t), y: m(a.y, b.y, u), w: m(a.w, b.w, t), h: m(a.h, b.h, t), turn: m(a.turn, b.turn, t),
    r: a.r.map((r, i) => m(r, b.r[i]!, t)) as Corners, hole: m(a.hole ?? 0, b.hole ?? 0, t),
  };
};
const outline = (w: number, h: number, c: number[]) => {
  const k = Math.min(1, w / (c[0]! + c[1]! || 1e-9), w / (c[2]! + c[3]! || 1e-9), h / (c[0]! + c[3]! || 1e-9), h / (c[1]! + c[2]! || 1e-9));
  const [a, b, d, e] = c.map((r) => Math.max(0, r) * k) as Corners, X = w / 2, Y = h / 2;
  const q = (r: number, x: number, y: number) => (r > 0.01 ? `A${r} ${r} 0 0 1 ${x} ${y}` : `L${x} ${y}`);
  return `M${a - X} ${-Y}L${X - b} ${-Y}${q(b, X, b - Y)}L${X} ${Y - d}${q(d, X - d, Y)}L${e - X} ${Y}${q(e, -X, Y - e)}L${-X} ${a - Y}${q(a, a - X, -Y)}Z`;
};
/** Path in px round the shape's own centre. Draw with fillRule="evenodd" and `placeOf`. */
export const pathOf = (f: Form) => {
  const w = Math.max(0, f.w) * U, h = Math.max(0, f.h) * U, r = f.r.map((q) => q * U);
  const k = f.hole ?? 0;
  return outline(w, h, r) + (k > 0.002 ? outline(w * k, h * k, r.map((q) => q * k)) : "");
};
export const placeOf = (f: Form) => `translate(${f.x * U} ${f.y * U})${f.turn ? ` rotate(${f.turn})` : ""}`;
/** Is the point (units) inside the shape? */
export const inside = (f: Form, px: number, py: number) => {
  const a = (-f.turn * Math.PI) / 180, dx = px - f.x, dy = py - f.y;
  const x = dx * Math.cos(a) - dy * Math.sin(a), y = dx * Math.sin(a) + dy * Math.cos(a);
  const hit = (w: number, h: number, c: number[]) => {
    if (Math.abs(x) > w / 2 || Math.abs(y) > h / 2) return false;
    const r = Math.min(c[y < 0 ? (x < 0 ? 0 : 1) : x < 0 ? 3 : 2]!, w, h);
    const ix = Math.abs(x) - (w / 2 - r), iy = Math.abs(y) - (h / 2 - r);
    return ix <= 0 || iy <= 0 || ix * ix + iy * iy <= r * r;
  };
  const k = f.hole ?? 0;
  return hit(f.w, f.h, f.r) && !(k > 0.002 && hit(f.w * k, f.h * k, f.r.map((q) => q * k)));
};
/** Box on the page, any turn counted (round corners ignored between the quarters). */
export const extent = (f: Form) => {
  const a = (f.turn * Math.PI) / 180, C = Math.abs(Math.cos(a)), S = Math.abs(Math.sin(a)), w = f.w * C + f.h * S, h = f.w * S + f.h * C;
  return { x0: f.x - w / 2, y0: f.y - h / 2, x1: f.x + w / 2, y1: f.y + h / 2 };
};
/** The same picture nearer or further: the point `from` (units) comes to stand at `to`, everything k times as large. A camera for a whole poster. */
export const zoomed = <T extends Shape>(shapes: T[], k: number, from: [number, number], to: [number, number]): T[] =>
  shapes.map((s) => ({ ...s, x: to[0] + (s.x - from[0]) * k, y: to[1] + (s.y - from[1]) * k, w: s.w * k, h: s.h * k, r: s.r.map((r) => r * k) as Corners }));
/** An opening in the wall of a block: half a disc in the colour of the ground, `side` is the way into the block. x, y is the middle of the opening on
 *  the wall. It reaches a hair over the wall so that no line of the block is left. */
export const gate = (id: string, x: number, y: number, r: number, side: Side, fill: string): Shape => {
  const h = half(id, x, y, r, side, fill), k = 0.02;
  return { ...h, x: h.x + (side === "right" ? -k : side === "left" ? k : 0), y: h.y + (side === "bottom" ? -k : side === "top" ? k : 0) };
};
/** The same opening still outside the wall, ground on ground and so unseen: put it into the poster and let an act move it to `gate`. The wall is bitten open. */
export const unbitten = (g: Shape, side: Side): Shape => {
  const d = Math.min(g.w, g.h) + 0.04;
  return { ...g, x: g.x + (side === "right" ? -d : side === "left" ? d : 0), y: g.y + (side === "bottom" ? -d : side === "top" ? d : 0) };
};
