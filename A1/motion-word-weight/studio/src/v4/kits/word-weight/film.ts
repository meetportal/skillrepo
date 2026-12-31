import { CURVES, Curve } from "./ease";
import { Style, layout } from "./type";

export type P2 = [number, number];
/** x: middle of the ink. y: baseline of a word, lower edge of a block or disc. rot: degrees, clockwise. */
export type Place = { x?: number; y?: number; rot?: number; /** lies exactly on this body or support; finds y (and the tilt of a beam) */ on?: string };
export type Act = {
  at: number;
  /** speed given at once, px per frame; `spin` degrees per frame */
  push?: P2; spin?: number;
  /** moved by an unseen hand, takes others with it; afterwards it is free, or held with `then: "hold"`. Numbers left out stay as they are. */
  carry?: { x?: number; y?: number; rot?: number }; len?: number; curve?: Curve; then?: "free" | "hold";
  /** thrown so that it touches down exactly here after `len` frames of free flight; `turns` full turns on the way (sign is the direction) */ fly?: Place & { turns?: number };
  hold?: true; free?: true; gone?: true;
  /** lies exactly here from this frame on; the difference is hidden in the movement before */
  rest?: Place;
  weight?: number; /** 0 ice, 1 rubber */ grip?: number; color?: string;
  /** word breaks into its letters, which are bodies from here on: "id.0", "id.1" .. */
  break?: true;
  /** takes may move this act by so many frames to meet a `wish` */
  vary?: number;
  /** cord: is cut. */ cut?: true;
  /** cord: lets down so many px over `len`, negative pulls up. With two cords of one word use this. */ pay?: number;
  /** cord: new length in px over `len` */ length?: number;
  /** pool: new level (world y) over `len` */ level?: number;
  /** bin: angle of the lid over `len`, 0 shut, 110 open */ lid?: number;
  /** beam: gives way or gets firm, over `len` */ stiff?: number;
  /** beam: from here on it can tip so many degrees, reached over `len` */ limit?: number;
  /** beam: held where it is */ lock?: true;
};
export type Body = {
  id: string;
  /** with \n and `width`: a slab, every line set to the same width; `gap` px between the lines */ gap?: number;
  say?: string; disc?: number; block?: P2; r?: number;
  size?: number; wght?: number; wdth?: number; track?: number; pairs?: Record<string, number>;
  /** fit to this ink width: with `size` by the width axis (archivo), without it by the size */
  width?: number;
  x: number; y?: number; on?: string; rot?: number;
  color?: string;
  /** how heavy its material is: 1 is normal, and a larger word is heavier by its area; in a pool under 1 floats, over 1 sinks */
  weight?: number;
  /** instead of `weight`: how heavy it is as a whole, whatever its size; 1 is a word of 400 by 100 px */
  load?: number;
  bounce?: number; grip?: number;
  /** "outline" (default): the true edges of the letters, which can catch on each other. "box": a smooth block from baseline to cap height, for words that must slide or stand in stacks */
  solid?: "outline" | "box";
  /** with solid "box": px of air kept above the letters, so that what lies on them does not melt into them; default look.air */
  air?: number;
  /** falls so that it touches something on frame `land`; `from` px above its place; `side` px per frame, `spin` degrees per frame */
  drop?: { land: number; from: number; side?: number; spin?: number };
  in?: number;
  /** every letter is a body of its own, `each` frames apart */
  letters?: { each: number };
  acts?: Act[];
  /** sound of its first touch; default by weight. false: silent */
  sound?: { s: string; note?: string; db?: number } | false;
  /** may be cut by the frame or is no reading text */
  set?: boolean;
  /** which bodies it can touch: bodies of different non-zero layers pass each other (supports are touched by all) */
  layer?: number;
  /** passes in front of these supports instead of touching them */
  through?: string[];
};
type Common = { id: string; color?: string; acts?: Act[]; in?: number };
export type Ledge = Common & { kind: "ledge"; x: number; y: number; w: number; h: number; rot?: number; r?: number; /** leg down to this y */ leg?: number; legW?: number };
export type Floor = Common & { kind: "floor"; y: number };
export type Beam = Common & {
  kind: "beam"; x: number; y: number; w?: number; h?: number;
  /** the beam itself is a word */
  say?: string; size?: number; wght?: number; wdth?: number; track?: number; width?: number; pairs?: Record<string, number>;
  foot?: { h?: number; /** reaches down to the top of this body or support */ on?: string; w?: number; kind?: "wedge" | "post" | "dot"; color?: string };
  /** where it is held, px from its middle */ pivot?: number;
  limit?: number; /** pull back to level: 0 none, 1 firm */ stiff?: number; /** 1 calms in one swing, 0.2 swings long */ calm?: number;
  solid?: "outline" | "box"; air?: number; weight?: number; /** cannot move before an act `free` */ locked?: boolean; set?: boolean; rot?: number;
};
export type CordEnd = "c" | "l" | "r" | number;
export type Cord = Common & { kind: "cord"; /** a point; `above`: straight over the knot at this y; or another body, tied at its `at` */ from: P2 | { above: number } | { body: string; at?: CordEnd }; body: string; /** c middle, l and r near the ends, or px from the middle */ at?: CordEnd; line?: number; length?: number; /** longer than the way between its ends on frame 0: hangs loose first, takes hold later */ slack?: number };
export type Bowl = Common & { kind: "bowl"; x: number; y: number; w: number; h: number; line?: number };
export type Bin = Common & { kind: "bin"; x: number; y: number; w: number; h: number; line?: number; /** true: shut at the start; a number: open so many degrees at the start. A shut lid carries what lands on it */ lid?: boolean | number; /** a filled front in this colour hides what is inside; a text over it is the label */ front?: string; /** px the foot is narrower on each side */ taper?: number };
export type Pool = Common & { kind: "pool"; x?: number; y: number; w?: number; h?: number; /** colour of what is under the level; default hidden */ under?: string; /** 1 like water, 3 like honey */ thick?: number };
export type Support = Ledge | Floor | Beam | Cord | Bowl | Bin | Pool;
export type Text = { say: string; x: number; y: number; size: number; in: number; out?: number; last?: number; at?: number[]; align?: "l" | "c" | "r"; color?: string; wght?: number; wdth?: number; track?: number; set?: boolean; how?: "rise" | "cut"; /** goes with a pool (its level) or a body (place and tilt); x and y are meant as it is on frame 0 */ with?: string };
export type Lens = { at: number; v?: [number, number, number]; /** keep a body in the middle; `off` px beside it */ follow?: string; off?: P2; zoom?: number; axis?: "x" | "y" | "xy"; len?: number; curve?: Curve };
export type Wish = { body: string; at: number; /** first touch with this */ touch?: string; /** its middle is in this box */ in?: [number, number, number, number]; /** beam: its angle in degrees, plus is right side down */ tilt?: number; /** at most so many degrees off level, to be read */ rot?: number; weight?: number };
export type Sound = { f: number; s: string; note?: string; db?: number; len?: number; to?: string; pan?: number; room?: number };
export type Film = {
  id: string; frames: number;
  /** px per frame per frame; 7 heavy and quick, 4 large and slow */
  gravity?: number;
  look: { ground: string; ink: string; support: string; accent: string; paper: string; font: string; wght?: number; wdth?: number; track?: number; /** px of air above every word with solid "box" */ air?: number };
  bodies: Body[]; supports: Support[]; texts?: Text[];
  lens?: Lens[]; /** colour, frame, and over how many frames it comes (18; 1 is a cut) */ grounds: [string, number, number?][];
  tempo?: [number, number][];
  wishes?: Wish[]; takes?: number; seed?: number;
  /** notes for contacts, from the heaviest to the lightest */
  notes?: string[]; hits_db?: number;
  bed: { from: number; to: number; chord: string[]; db?: number; bright?: number; fade?: number; fall?: number }[];
  sounds: Sound[]; rest_from: number; bed_db?: number; fx_db?: number;
};
/** a = first frame, p = x y rot x y rot .. of the origin; after its last entry the last pose stays */
export type Track = { a: number; p: number[]; /** frames at the start in which nothing moves */ still?: number; end?: number };
export type Hit = { f: number; a: string; b: string; j: number; x: number; y: number };
export type Motion = { key: string; frames: number; tracks: Record<string, Track>; touch: [string, string, number, number][]; hits: Hit[] };

/* ---------- form ---------- */
export type Shape = {
  /** outline round the origin, exact */ d: string;
  /** solid parts, simplified, for physics and for `on` */ polys: P2[][];
  /** ink box */ x0: number; x1: number; y0: number; y1: number;
  /** from origin down to the baseline */ base: number; cap: number; size: number; round?: number;
};
const area = (q: P2[]) => q.reduce((s, p, i) => { const n = q[(i + 1) % q.length]!; return s + p[0] * n[1] - n[0] * p[1]; }, 0) / 2;
/** Ramer Douglas Peucker on a closed outline */
const thin = (q: P2[], tol: number): P2[] => {
  if (q.length < 4) return q;
  let far = 0, best = 0;
  q.forEach((p, i) => { const d = Math.hypot(p[0] - q[0]![0], p[1] - q[0]![1]); if (d > best) { best = d; far = i; } });
  const go = (l: P2[]): P2[] => {
    const a = l[0]!, b = l[l.length - 1]!; let k = 0, m = 0; const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    l.forEach((p, i) => { const d = Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / n; if (d > m) { m = d; k = i; } });
    return m <= tol ? [a, b] : [...go(l.slice(0, k + 1)).slice(0, -1), ...go(l.slice(k))];
  };
  return [...go(q.slice(0, far + 1)).slice(0, -1), ...go([...q.slice(far), q[0]!]).slice(0, -1)];
};
/** outlines of an SVG path with M L Q C Z, moved by dx dy */
const flat = (d: string, dx: number, dy: number): P2[][] => {
  const out: P2[][] = []; let cur: P2[] = [];
  for (const m of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const n = (m[2]!.match(/-?[\d.]+/g) ?? []).map(Number), p = (i: number): P2 => [n[i]! + dx, n[i + 1]! + dy], a = cur[cur.length - 1];
    if (m[1] === "M") { cur = [p(0)]; out.push(cur); }
    else if (m[1] === "L") cur.push(p(0));
    else if (m[1] === "Q") for (let i = 1; i <= 5; i++) { const t = i / 5, u = 1 - t, q = p(0), e = p(2); cur.push([u * u * a![0] + 2 * u * t * q[0] + t * t * e[0], u * u * a![1] + 2 * u * t * q[1] + t * t * e[1]]); }
    else if (m[1] === "C") for (let i = 1; i <= 7; i++) { const t = i / 7, u = 1 - t, q = p(0), r = p(2), e = p(4); cur.push([u ** 3 * a![0] + 3 * u * u * t * q[0] + 3 * u * t * t * r[0] + t ** 3 * e[0], u ** 3 * a![1] + 3 * u * u * t * q[1] + 3 * u * t * t * r[1] + t ** 3 * e[1]]); }
  }
  return out.map((q) => q.filter((p, i) => { const b = q[(i + 1) % q.length]!; return Math.hypot(p[0] - b[0], p[1] - b[1]) > 0.05; })).filter((q) => q.length > 2);
};
export type Wordish = { gap?: number; say?: string; size?: number; wght?: number; wdth?: number; track?: number; width?: number; pairs?: Record<string, number> };
/** style of a word after `width` has been solved */
export const styleOf = (film: Film, b: Wordish): Style => {
  const st: Style = { font: film.look.font, wght: b.wght ?? film.look.wght ?? 900, wdth: b.wdth ?? film.look.wdth ?? 100, track: b.track ?? film.look.track ?? -0.02, size: b.size ?? 100, pairs: b.pairs };
  if (!b.width) return st;
  const w = (s: Style) => { const l = layout(b.say!, s); return l.x1 - l.x0; };
  if (!b.size) return { ...st, size: (100 * b.width) / w({ ...st, size: 100 }) };
  let lo = 75, hi = 125;
  for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (w({ ...st, wdth: m }) < b.width) lo = m; else hi = m; }
  const got = w({ ...st, wdth: lo });
  if (Math.abs(got - b.width) > 2) throw new Error(`"${b.say}" at size ${b.size} cannot be ${b.width} wide: between ${Math.round(w({ ...st, wdth: 75 }))} and ${Math.round(w({ ...st, wdth: 125 }))} is possible${film.look.font === "archivo" ? "" : " (only archivo has a width axis)"}; change size, or leave size out`);
  return { ...st, wdth: lo };
};
const boxed = (s: Shape, air: number): Shape => ({ ...s, polys: [[[s.x0, s.base - s.cap - air], [s.x1, s.base - s.cap - air], [s.x1, s.base], [s.x0, s.base]]] });
const shapes = new Map<string, Shape>();
const wordShape = (film: Film, b: Wordish): Shape => {
  if (b.say!.includes("\n")) {
    if (!b.width) throw new Error(`"${b.say!.replace(/\n/g, " / ")}" has several lines: give it a width`);
    const parts = b.say!.split("\n").map((say) => wordShape(film, { ...b, say, size: undefined })), gap = b.gap ?? b.width * 0.045, high = parts.reduce((s, p) => s + p.cap, 0) + gap * (parts.length - 1);
    let y = -high / 2;
    const out: Shape = { d: "", polys: [], x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, base: high / 2, cap: high, size: Math.min(...parts.map((p) => p.size)) };
    for (const p of parts) {
      const dy = y + p.cap / 2;
      out.d += p.d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, c) => `${a} ${(Number(c) + dy).toFixed(2)}`);
      out.polys.push(...p.polys.map((q) => q.map((v): P2 => [v[0], v[1] + dy])));
      out.x0 = Math.min(out.x0, p.x0); out.x1 = Math.max(out.x1, p.x1); out.y0 = Math.min(out.y0, p.y0 + dy); out.y1 = Math.max(out.y1, p.y1 + dy);
      y += p.cap + gap;
    }
    return out;
  }
  const st = styleOf(film, b), l = layout(b.say!, st), mx = (l.x0 + l.x1) / 2, up = l.cap / 2;
  const move = (d: string, dx: number) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${(Number(x) + dx - mx).toFixed(2)} ${(Number(y) + up).toFixed(2)}`);
  const polys: P2[][] = [];
  for (const g of l.glyphs) {
    const c = flat(g.d, g.x - mx, up), way = Math.sign(area(c.reduce((a, q) => (Math.abs(area(q)) > Math.abs(area(a)) ? q : a), c[0]!)));
    c.filter((q) => Math.sign(area(q)) === way).forEach((q) => polys.push(thin(q, st.size * 0.004)));
  }
  return { d: l.glyphs.map((g) => move(g.d, g.x)).join(""), polys, x0: l.x0 - mx, x1: l.x1 - mx, y0: l.top + up, y1: l.bottom + up, base: up, cap: l.cap, size: st.size };
};
const round = (r: number): Shape => ({ d: `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`, polys: [Array.from({ length: 40 }, (_, i): P2 => [r * Math.cos((i / 20) * Math.PI), r * Math.sin((i / 20) * Math.PI)])], x0: -r, x1: r, y0: -r, y1: r, base: r, cap: 2 * r, size: 2 * r, round: r });
export const boxPath = (w: number, h: number, r = 0) => { const a = w / 2, b = h / 2, q = Math.min(r, a, b); return `M${-a + q} ${-b}H${a - q}A${q} ${q} 0 0 1 ${a} ${-b + q}V${b - q}A${q} ${q} 0 0 1 ${a - q} ${b}H${-a + q}A${q} ${q} 0 0 1 ${-a} ${b - q}V${-b + q}A${q} ${q} 0 0 1 ${-a + q} ${-b}Z`; };
const boxShape = (w: number, h: number, r = 0): Shape => ({ d: boxPath(w, h, r), polys: [[[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]], x0: -w / 2, x1: w / 2, y0: -h / 2, y1: h / 2, base: h / 2, cap: h, size: h });
const bandOf = (line: P2[], t: number): P2[][] => line.slice(1).map((b, i) => { const a = line[i]!, n = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / n) * (t / 2), ny = ((b[0] - a[0]) / n) * (t / 2); return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]; });
/** centre line of a bowl or bin round its origin (middle of the box) */
export const lineOf = (s: Bowl | Bin, n = 32): P2[] => {
  const w = s.w / 2, h = s.h / 2;
  if (s.kind === "bin") { const t = s.taper ?? 0; return [[-w, -h], [-w + t, h], [w - t, h], [w, -h]]; }
  return Array.from({ length: n + 1 }, (_, i): P2 => { const a = Math.PI - (i / n) * Math.PI; return [w * Math.cos(a), -h + 2 * h * Math.sin(a)]; });
};
const keyOf = (film: Film, b: object) => { const { acts, drop, x, y, on, id, color, weight, ...rest } = b as Record<string, unknown>; return film.look.font + film.look.wght + film.look.wdth + film.look.track + (film.look.air ?? 0) + JSON.stringify(rest); };
/** the form of a body or solid support round its own origin */
export const shapeOf = (film: Film, b: Body | Support): Shape => {
  const key = keyOf(film, b), hit = shapes.get(key);
  if (hit) return hit;
  let s: Shape;
  if ("say" in b && b.say) { s = wordShape(film, b); if (b.solid === "box") s = boxed(s, b.air ?? film.look.air ?? 0); else if (b.solid && b.solid !== "outline") throw new Error(`"${b.id}": solid is "outline" or "box"`); }
  else if ("disc" in b && b.disc) s = round(b.disc);
  else if ("block" in b && b.block) s = boxShape(b.block[0], b.block[1], b.r);
  else if ("kind" in b && (b.kind === "ledge" || b.kind === "beam")) s = boxShape(b.w ?? 800, b.h ?? 24, "r" in b ? b.r : 0);
  else if ("kind" in b && b.kind === "floor") s = boxShape(40000, 12000);
  else if ("kind" in b && (b.kind === "bowl" || b.kind === "bin")) { const l = b.line ?? 14; s = { d: "", polys: bandOf(lineOf(b), l), x0: -b.w / 2, x1: b.w / 2, y0: -b.h / 2, y1: b.h / 2, base: b.h / 2, cap: b.h, size: b.h }; }
  else throw new Error(`"${b.id}" needs one of say, disc, block`);
  shapes.set(key, s);
  return s;
};
/** angle of the lid on frame f, 0 is shut */
export const lidAt = (b: Bin, f: number) => { let a = typeof b.lid === "number" ? b.lid : 0; b.acts?.forEach((q) => { if (q.lid !== undefined) a += (q.lid - a) * CURVES[q.curve ?? "glide"](f, q.at, q.len ?? 8); }); return a; };
/** origin of a support at rest */
export const homeOf = (film: Film, s: Support): [number, number, number] => {
  if (s.kind === "cord" || s.kind === "pool") return [0, 0, 0];
  if (s.kind === "floor") return [540, s.y + 6000, 0];
  const q = shapeOf(film, s);
  return s.kind === "beam" ? [s.x, s.y + q.cap / 2, s.rot ?? 0] : [s.x, s.y + q.cap / 2, s.kind === "ledge" ? s.rot ?? 0 : 0];
};
export const turn = (p: P2, deg: number): P2 => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
/** how far `up` (at x, rot) can come down until it touches `low`; both lists of outlines, `low` in its own coordinates. Returns the y of the origin. */
export const settle = (up: Shape, x: number, rot: number, low: P2[][], who = ""): number => {
  const a = up.polys.map((q) => q.map((p) => { const r = turn(p, rot); return [r[0] + x, r[1]] as P2; }));
  let best = Infinity;
  const ray = (px: number, q: P2[], top: boolean) => { let r = top ? Infinity : -Infinity; q.forEach((p, i) => { const n = q[(i + 1) % q.length]!; if ((p[0] <= px && n[0] >= px) || (n[0] <= px && p[0] >= px)) { const y = Math.abs(n[0] - p[0]) < 1e-6 ? (top ? Math.min(p[1], n[1]) : Math.max(p[1], n[1])) : p[1] + ((n[1] - p[1]) * (px - p[0])) / (n[0] - p[0]); r = top ? Math.min(r, y) : Math.max(r, y); } }); return r; };
  for (const u of a) for (const l of low) {
    for (const p of u) { const y = ray(p[0], l, true); if (y < Infinity) best = Math.min(best, y - p[1]); }
    for (const p of l) { const y = ray(p[0], u, false); if (y > -Infinity) best = Math.min(best, p[1] - y); }
  }
  if (best === Infinity) throw new Error(`"${who}" is not above the thing it should lie on: their x do not overlap`);
  return best;
};

/** weight of the material that gives a body its load */
export const weightOf = (film: Film, b: Body) => {
  if (b.load === undefined) return b.weight ?? 1;
  return (b.load * 40000) / inkOf(film, b);
};
/** area of the solid parts in px */
export const inkOf = (film: Film, b: Body | Support) => shapeOf(film, b).polys.reduce((s, q) => s + Math.abs(area(q)), 0);

/* ---------- places ---------- */
export type Pose = [number, number, number];
/** a word whose letters are bodies becomes one body per letter */
export const expand = (film: Film): Body[] => film.bodies.flatMap((b) => {
  if (b.say?.includes("\n") && (b.letters || b.acts?.some((a) => a.break))) throw new Error(`"${b.id}": a slab of several lines cannot break into letters`);
  if (!b.say || (!b.letters && !b.acts?.some((a) => a.break))) return [b];
  const st = styleOf(film, b), l = layout(b.say, st), mx = (l.x0 + l.x1) / 2, each = b.letters?.each ?? 0;
  const parts = l.glyphs.map((g, i): Body => {
    const dx = (g.x0 + g.x1) / 2 - mx;
    return { ...b, id: `${b.id}.${i}`, say: g.ch, size: st.size, wdth: st.wdth, width: undefined, x: b.x + dx, letters: undefined, set: true, drop: b.drop && { ...b.drop, land: b.drop.land + i * each },
      acts: b.letters ? b.acts?.map((a) => ({ ...a, at: a.at + (a.rest ? 0 : i * each), rest: a.rest && { ...a.rest, x: a.rest.x === undefined ? undefined : a.rest.x + dx } })) : b.acts?.filter((a) => a.at > b.acts!.find((q) => q.break)!.at).map((a) => ({ ...a, rest: a.rest && { ...a.rest, x: a.rest.x === undefined ? undefined : a.rest.x + dx } })) };
  });
  return b.letters ? parts : [b, ...parts.map((p) => ({ ...p, drop: undefined, in: 1e9 }))];
});
/** offset of a letter of a word that breaks, from the origin of the word */
export const letterOf = (film: Film, b: Body, i: number): P2 => { const l = layout(b.say!, styleOf(film, b)), g = l.glyphs[i]!; return [(g.x0 + g.x1) / 2 - (l.x0 + l.x1) / 2, 0]; };
export const findIn = (film: Film, all: Body[], id: string) => { const b = all.find((q) => q.id === id) ?? film.supports.find((q) => q.id === id); if (!b) throw new Error(`nothing is called "${id}"; there are: ${[...all, ...film.supports].map((q) => q.id).join(", ")}`); return b; };
/** resting pose (origin) of every body before anything happens */
export const homes = (film: Film, all = expand(film)): Record<string, Pose> => {
  const out: Record<string, Pose> = {};
  const go = (id: string, seen: string[]): Pose => {
    if (out[id]) return out[id]!;
    if (seen.includes(id)) throw new Error(`"on" goes round in a circle: ${[...seen, id].join(" on ")}`);
    const b = findIn(film, all, id);
    if ("kind" in b) return (out[id] = homeOf(film, b));
    const s = shapeOf(film, b), rot = b.rot ?? 0;
    if (b.on) { const l = findIn(film, all, b.on); if ("kind" in l && (l.kind === "cord" || l.kind === "pool")) throw new Error(`"${id}" cannot lie on a ${l.kind}`); const p = go(b.on, [...seen, id]); return (out[id] = [b.x, settle(s, b.x - p[0], rot, shapeOf(film, l).polys, id) + p[1], rot]); }
    if (b.y === undefined) throw new Error(`"${id}" needs y (baseline) or on`);
    return (out[id] = [b.x, b.y - s.base, rot]);
  };
  [...all, ...film.supports].forEach((b) => go(b.id, []));
  return out;
};
/** top of the ink at x px beside the origin: where a cord is tied */
export const tieAt = (film: Film, b: Body | Support, at: CordEnd = "c"): P2 => {
  const s = shapeOf(film, b), w = s.x1 - s.x0, x = typeof at === "number" ? at : at === "c" ? 0 : at === "l" ? s.x0 + w * 0.1 : s.x1 - w * 0.1;
  for (let d = 0; d < w / 2; d += 2) for (const q of [x + d, x - d]) {
    let y = Infinity;
    for (const p of s.polys) p.forEach((a, i) => { const n = p[(i + 1) % p.length]!; if (Math.min(a[0], n[0]) <= q && Math.max(a[0], n[0]) > q) y = Math.min(y, a[1] + ((n[1] - a[1]) * (q - a[0])) / (n[0] - a[0])); });
    if (y < Infinity) return [q, y];
  }
  return [x, s.y0];
};
/** foot of the ink at x px beside the origin: where a cord that hangs from a word begins */
export const footAt = (film: Film, b: Body | Support, at: CordEnd = "c"): P2 => {
  const s = shapeOf(film, b), [x] = tieAt(film, b, at);
  let y = -Infinity;
  for (const p of s.polys) p.forEach((a, i) => { const n = p[(i + 1) % p.length]!; if (Math.min(a[0], n[0]) <= x && Math.max(a[0], n[0]) > x) y = Math.max(y, a[1] + ((n[1] - a[1]) * (x - a[0])) / (n[0] - a[0])); });
  return [x, y > -Infinity ? y - 4 : s.y1];
};
/** height of the foot of a beam */
export const footOf = (film: Film, s: Beam, home = homes(film)): number => {
  const k = s.foot;
  if (!k) return 0;
  if (!k.on) { if (!k.h) throw new Error(`the foot of "${s.id}" needs h (px) or on (name of what it stands on)`); return k.h; }
  const low = findIn(film, expand(film), k.on), x = s.x + (s.pivot ?? 0), p = home[k.on]!;
  return p[1] + tieAt(film, low, x - p[0])[1] - (s.y + shapeOf(film, s).cap);
};
export const isWord = (film: Film, id: string) => film.bodies.some((b) => b.id === id && b.say);
/** changes when anything changes that the physics depends on */
export const keyOfFilm = (film: Film) => { const t = JSON.stringify([film.bodies, film.supports, film.gravity, film.tempo, film.wishes, film.takes, film.seed, film.frames, film.look.font, film.look.wght, film.look.wdth, film.look.track, film.look.air], (k, v) => (k === "color" || k === "under" || k === "sound" || k === "set" ? undefined : v)); let h = 5381; for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };
