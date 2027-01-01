import { clamp, Curve, CURVES, mix, tint } from "./ease";
import { FaceName, Outline, outline } from "./faces";

export type Ink = string; // "ink", "accent", "ground" or "#16264F"
export type Look = { ground: string; ink: string; accent: string; face: FaceName; track?: number };
/** Every number a stack can move. */
export type Nums = { x: number; y: number; size: number; rows: number; step: number; squeeze: number; drift: number; taper: number; rot: number; lag: number; fade: number; go: number; run: number; gateY: number; reach: number; flat: number; awake: number };
export const NUMS = ["x", "y", "size", "rows", "step", "squeeze", "drift", "taper", "rot", "lag", "fade", "go", "run", "gateY", "reach", "flat", "awake"] as const;
export type Key = Partial<Nums> & { at: number; len?: number; curve?: Curve };
export type Pick = number | number[] | "all" | { not: number | number[] };
export type Change = { at: number; say: string; how?: "blind" | "cut" | "push"; len?: number; each?: number; from?: number; row?: Pick; col?: number; ink?: Ink };
export type Odd = { row: Pick; col?: number; at: number; len?: number; curve?: Curve; each?: number; x?: number; y?: number; rot?: number; s?: number; high?: number; ink?: Ink; hide?: boolean; still?: boolean; outline?: number };
export type Stack = {
  id: string; say: string; face?: FaceName; track?: number; align?: "l" | "c" | "r";
  x: number; y: number; size?: number; width?: number; justify?: number;
  rows?: number; step?: number; dir?: "down" | "up" | "both"; squeeze?: number; drift?: number; taper?: number; rot?: number; lag?: number; fade?: number; run?: number;
  gate?: { y: number; reach?: number; flat?: number; side?: "below" | "above"; past?: "hide" | "free" };
  path?: [number, number][]; lean?: boolean;
  across?: { gap?: number; shift?: number; alternate?: boolean };
  /** Rows that wait lie flat: `lie` [share of their height, px of air between lying rows]. Key `awake`: how many rows, from row 0 on, stand upright. */
  lie?: [number, number]; awake?: number;
  /** "last": y is the place of the last row, so a stack grows away from its foot. */
  hold?: "first" | "last";
  /** behind: drawn under all blocks (true), or only under the block with this id and those after it ("band"). fixed: stays on the screen when the camera moves. */
  behind?: boolean | string; fixed?: boolean;
  ink?: Ink; outline?: number; edge?: number; front?: "first" | "last";
  at?: number; out?: number; keys?: Key[]; change?: Change[]; odd?: Odd[];
  read?: number | number[] | false; last?: number;
};
/** A flat field with exact edges on the screen: a door, a shutter, a floor out of which rows come (stacks with behind: true). Edges are keyed. */
export type Block = { id: string; ink: Ink; x0?: number; y0?: number; x1?: number; y1?: number; at?: number; out?: number; keys?: { at: number; len?: number; curve?: Curve; x0?: number; y0?: number; x1?: number; y1?: number }[] };
export type Ground = { at: number; ground: string; ink?: string; accent?: string; from?: number; len?: number; curve?: Curve };
export type Sound = { f: number; s: string; note?: string; db?: number; len?: number; to?: string; pan?: number; times?: number; each?: number; decay?: number; notes?: string[] };
export type Film = { id: string; frames: number; look: Look; grounds?: Ground[]; stacks: Stack[]; blocks?: Block[]; camera?: { at: number; v: [number, number, number]; len?: number; curve?: Curve }[]; rest_from: number; bed?: { from: number; to: number; chord: string[]; db?: number; fade?: number; fall?: number; bright?: number }[]; sounds?: Sound[]; fx_db?: number; bed_db?: number };
/** One drawn word. x, y: middle of its letters (half a capital up from the base line). sy: height against its natural height. */
export type Row = { stack: string; row: number; col: number; o: Outline; x: number; y: number; h: number; sy: number; rot: number; ink: Ink; fade: number; outline: number; edge: number; clip?: [number, number, number, number]; open: number; box: [number, number, number, number] };

export const DEFAULT: Omit<Nums, "x" | "y" | "size"> = { rows: 1, step: 1.25, squeeze: 1, drift: 0, taper: 1, rot: 0, lag: 0, fade: 0, go: 0, run: 0, gateY: 0, reach: 300, flat: 1, awake: 999 };
const LENS: Record<string, number> = { even: 20, glide: 22, soft: 14, hand: 24, fall: 14, cut: 1 };
const run = (f: number, k: { at: number; len?: number; curve?: Curve }, d: Curve = "soft") => { const c = k.curve ?? d; return CURVES[c](f, k.at, k.len ?? LENS[c]); };
const faceFor = (film: Film, s: Stack) => s.face ?? film.look.face, trackFor = (film: Film, s: Stack) => s.track ?? film.look.track ?? 0;
export const sizeOf = (film: Film, s: Stack) => s.size ?? (s.width ? s.width / outline(s.say, faceFor(film, s), trackFor(film, s)).w : 200);
const start = (film: Film, s: Stack): Nums => ({ ...DEFAULT, ...Object.fromEntries(NUMS.filter((k) => (s as never)[k] !== undefined).map((k) => [k, (s as never)[k]])), x: s.x, y: s.y, size: sizeOf(film, s), ...(s.gate ? { gateY: s.gate.y, reach: s.gate.reach ?? 300, flat: s.gate.flat ?? 0.04 } : {}) });
/** All numbers of a stack at frame f; keys follow each other, a later key starts from where the earlier one has come. */
export const numbers = (film: Film, s: Stack, f: number): Nums => { const v = start(film, s); for (const k of [...(s.keys ?? [])].sort((a, b) => a.at - b.at)) { if (f < k.at) continue; const t = run(f, k); for (const n of NUMS) if (k[n] !== undefined) v[n] = mix(v[n], k[n]!, t); } return v; };
export const picks = (p: Pick, i: number) => (p === "all" ? true : typeof p === "number" ? p === i : Array.isArray(p) ? p.includes(i) : ![p.not].flat().includes(i));
/** Way through points, smooth, even speed. */
const ways = new Map<string, { x: number; y: number; a: number }[]>();
const along = (pts: [number, number][], t: number) => {
  const key = JSON.stringify(pts); let w = ways.get(key);
  if (!w) { const raw: [number, number][] = [], P = (i: number) => pts[clamp(i, 0, pts.length - 1)]!; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 40; k++) { const u = k / 40, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; raw.push([0, 1].map((j) => 0.5 * (2 * b[j]! + (c[j]! - a[j]!) * u + (2 * a[j]! - 5 * b[j]! + 4 * c[j]! - d[j]!) * u * u + (3 * b[j]! - a[j]! - 3 * c[j]! + d[j]!) * u ** 3)) as [number, number]); } raw.push(pts[pts.length - 1]!);
    const len = [0]; for (let i = 1; i < raw.length; i++) len.push(len[i - 1]! + Math.hypot(raw[i]![0] - raw[i - 1]![0], raw[i]![1] - raw[i - 1]![1])); const all = len[len.length - 1]!; w = []; let j = 1;
    for (let i = 0; i <= 400; i++) { const g = (all * i) / 400; while (j < raw.length - 1 && len[j]! < g) j++; const u = clamp((g - len[j - 1]!) / Math.max(1e-6, len[j]! - len[j - 1]!)), a = raw[j - 1]!, b = raw[j]!; w.push({ x: mix(a[0], b[0], u), y: mix(a[1], b[1], u), a: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI }); } ways.set(key, w); }
  const q = clamp(t) * 400, i = Math.min(399, Math.floor(q)), u = q - i; return { x: mix(w[i]!.x, w[i + 1]!.x, u), y: mix(w[i]!.y, w[i + 1]!.y, u), a: w[i]!.a };
};
/** Distance from the gate before and after the squash: near the gate everything is pressed to `flat` of its height. */
const press = (d: number, reach: number, flat: number) => Math.sign(d) * (Math.abs(d) - reach * (1 - flat) * (1 - Math.exp(-Math.abs(d) / reach)));

/** 1 for a row that stands, lie[0] for one that waits. */
const upright = (s: Stack, v: Nums, i: number) => (s.lie ? mix(s.lie[0], 1, clamp(v.awake - i)) : 1);
const air = (s: Stack, v: Nums, i: number) => (s.lie && i ? s.lie[1] * (1 - clamp(v.awake - i)) * clamp(v.rows - i) : 0);
/** Where a row stands on one that lies, its tail (g, p, y) needs more of the step than its head. */
const seat = (s: Stack) => (s.lie ? 0.72 : 0.5);
const footOf = (s: Stack, v: Nums, count: number) => { let off = 0, was = 0; for (let i = 0; i < count; i++) { const h = v.size * v.squeeze ** i * v.taper ** i * clamp(v.rows - i) * upright(s, v, i); if (i) off += v.step * (was * seat(s) + h * (1 - seat(s))) + air(s, v, i); was = h; } return off; };

export const rowsOf = (film: Film, s: Stack, f: number): Row[] => {
  if (f < (s.at ?? 0) || f >= (s.out ?? film.frames)) return [];
  const face = faceFor(film, s), track = trackFor(film, s), now = numbers(film, s, f), both = s.dir === "both", up = s.dir === "up";
  const count = Math.ceil(now.rows - 1e-6), out: Row[] = [], side = new Map<number, { off: number; h: number }>();
  const foot = s.hold === "last" ? footOf(s, now, count) : 0, odds = [...(s.odd ?? [])].sort((a, b) => a.at - b.at), changes = [...(s.change ?? [])].sort((a, b) => a.at - b.at);
  for (let i = 0; i < count; i++) {
    const k = both ? Math.ceil(i / 2) : i, sign = both ? (i % 2 ? -1 : 1) : up ? -1 : 1, open = clamp(now.rows - i);
    const mine = odds.filter((q) => picks(q.row, i)), late = (q: Odd) => q.at + (q.each ?? 0) * (Array.isArray(q.row) ? q.row.indexOf(i) : k);
    const stop = mine.filter((q) => q.still && f > late(q)).pop(), frame = stop ? late(stop) : f, here = stop ? numbers(film, s, frame) : now, p = here.lag ? numbers(film, s, frame - k * here.lag) : here;
    // place in the stack: pitch is always `step` times the height of the two neighbours, so gaps stay in proportion
    const h = p.size * here.squeeze ** k * here.taper ** k * open * upright(s, here, i), before = side.get(sign) ?? side.get(0), off = i === 0 ? 0 : before!.off + sign * here.step * (before!.h * seat(s) + h * (1 - seat(s))) + sign * air(s, here, i);
    if (i === 0) side.set(0, { off, h }); else side.set(sign, { off, h });
    const zoom = here.taper ** k; let { x, y } = p, a = 0; y -= sign * foot;
    if (s.path) { const w = along(s.path, p.go); x = w.x; y = w.y; a = s.lean ? w.a : 0; }
    const th = ((p.rot + a) * Math.PI) / 180, dx = here.drift * k; x += dx * Math.cos(th) - off * Math.sin(th); y += dx * Math.sin(th) + off * Math.cos(th);
    // what the row says: the change runs through the rows as a wave
    type Told = { say: string; old: string; t: number; how: Change["how"]; ink: Ink; oldInk: Ink };
    const tell = (was: Told, c: Change): Told => { const at = c.at + (c.each ?? 0) * Math.abs(k - (c.from ?? 0)), how = c.how ?? "blind"; return f < at ? was : { say: c.say, old: was.say, how, t: how === "cut" ? 1 : clamp((f - at + 1) / (c.len ?? 9)), ink: c.ink ?? was.ink, oldInk: was.ink }; };
    const forRow = changes.filter((c) => c.row === undefined || picks(c.row, i)), whole = forRow.filter((c) => c.col === undefined).reduce(tell, { say: s.say, old: "", t: 1, how: "cut", ink: s.ink ?? "ink", oldInk: s.ink ?? "ink" } as Told);
    const cols = s.across ? null : [0], wide = (w: string) => outline(w, face, track, s.justify ? s.justify / p.size : undefined);
    const gap = s.across?.gap ?? 60, pitch = s.across ? wide(whole.say).w * p.size * zoom + gap : 0, slide = s.across ? p.run * (s.across.alternate && i % 2 ? -1 : 1) + (s.across.shift ?? 0) * i : 0;
    const reach = s.across ? 1400 / Math.min(1, viewOf(film, s, f)[2]) : 0, from = s.across ? Math.floor((-reach - slide) / pitch) : 0, to = s.across ? Math.ceil((reach - slide) / pitch) : 0;
    for (let col = from; col <= to; col++) {
      const { say, old, t, how, ink, oldInk } = forRow.filter((c) => c.col === col).reduce(tell, whole); let ox = 0, oy = 0, orot = 0, os = 1, high = 1, hide = false, own = false, line = i || s.across ? (s.outline ?? 0) : 0, c = ink;
      for (const q of mine) { if (q.col !== undefined && q.col !== col) continue; const at = late(q); if (f < at) continue; const u = run(f, { ...q, at }); ox = mix(ox, q.x ?? ox, u); oy = mix(oy, q.y ?? oy, u); orot = mix(orot, q.rot ?? orot, u); os = mix(os, q.s ?? os, u); high = mix(high, q.high ?? high, u); if (q.hide !== undefined) hide = q.hide; if (q.ink) { c = q.ink; own = true; } if (q.outline !== undefined) line = q.outline; }
      if (hide) continue;
      const parts: { w: string; sy: number; dy: number; clip: boolean }[] = how === "push" && t < 1 ? [{ w: old, sy: 1, dy: -1.24 * CURVES.glide(t, 0, 1), clip: true }, { w: say, sy: 1, dy: 1.24 * (1 - CURVES.glide(t, 0, 1)), clip: true }]
        : how === "blind" && t < 1 ? [t < 0.4 ? { w: old, sy: 1 - 0.95 * (t / 0.4) ** 1.6, dy: 0, clip: false } : { w: say, sy: 1 - 0.95 * (1 - (t - 0.4) / 0.6) ** 3, dy: 0, clip: false }] : [{ w: say, sy: 1, dy: 0, clip: false }];
      for (const q of parts) {
        const o = wide(q.w), size = p.size * zoom * os, wpx = o.w * size, ax = s.across || !s.align || s.align === "c" ? 0 : s.align === "l" ? wpx / 2 : -wpx / 2;
        let cx = x + ox + (ax + col * pitch + slide) * Math.cos(th), cy = y + oy + (ax + col * pitch + slide) * Math.sin(th), hh = h * os * high * q.sy;
        const cell = h * os * 1.24; if (q.dy) cy += q.dy * h * os;
        if (s.gate && here.flat < 1) { const g = s.gate.side === "above" ? -1 : 1, e0 = (cy - hh / 2 - p.gateY) * g, e1 = (cy + hh / 2 - p.gateY) * g; if (s.gate.past !== "free" && (e0 + e1) / 2 < 0) continue; const a0 = press(e0, here.reach, here.flat), a1 = press(e1, here.reach, here.flat); cy = p.gateY + (g * (a0 + a1)) / 2; hh = Math.abs(a1 - a0); }
        if (hh < 0.8) continue;
        const rot = p.rot + a + orot, sy = hh / size, rr = (rot * Math.PI) / 180, t0 = (o.top + 0.5) * hh, b0 = (o.bottom + 0.5) * hh, cs = ([[-1, t0], [1, t0], [1, b0], [-1, b0]] as const).map(([u, v]) => [cx + (u * wpx * Math.cos(rr)) / 2 - v * Math.sin(rr), cy + (u * wpx * Math.sin(rr)) / 2 + v * Math.cos(rr)]);
        const box = [Math.min(...cs.map((v) => v[0]!)), Math.min(...cs.map((v) => v[1]!)), Math.max(...cs.map((v) => v[0]!)), Math.max(...cs.map((v) => v[1]!))] as Row["box"];
        out.push({ stack: s.id, row: i, col, o, x: cx, y: cy, h: size, sy, rot, ink: !own && t < 1 && q.w === old ? oldInk : c, fade: 1 - (1 - clamp(here.fade)) ** k, outline: line, edge: s.edge ?? 0, open: open * q.sy, box, ...(q.clip ? { clip: [cx - wpx, y + oy - cell / 2, wpx * 2, cell] } : {}) });
      }
    }
    if (!cols && count > 80) throw new Error(`stack "${s.id}": more than 80 rows`);
  }
  return s.front === "last" ? out : out.reverse();
};
export const blocksOf = (film: Film, f: number) => (film.blocks ?? []).filter((b) => f >= (b.at ?? 0) && f < (b.out ?? film.frames)).map((b) => { const v = { x0: b.x0 ?? 0, y0: b.y0 ?? 0, x1: b.x1 ?? 1080, y1: b.y1 ?? 1920 }; for (const k of [...(b.keys ?? [])].sort((a, c) => a.at - c.at)) if (f >= k.at) { const t = run(f, k, "glide"); for (const n of ["x0", "y0", "x1", "y1"] as const) if (k[n] !== undefined) v[n] = mix(v[n], k[n]!, t); } return { id: b.id, ink: b.ink, ...v }; }).filter((b) => b.x1 - b.x0 > 0.5 && b.y1 - b.y0 > 0.5);
export const viewOf = (film: Film, s: Stack, f: number): [number, number, number] => (s.fixed ? [540, 960, 1] : view(film, f));
export const view = (film: Film, f: number): [number, number, number] => { let v: [number, number, number] = [540, 960, 1]; for (const k of film.camera ?? []) { if (f < k.at) continue; if (!k.len && !k.curve) { v = k.v; continue; } const t = run(f, k, "glide"); v = [mix(v[0], k.v[0], t), mix(v[1], k.v[1], t), v[2] * (k.v[2] / v[2]) ** t]; } return v; };
/** Colours at frame f: the ground that stands, and the one that is just opening over it. */
export const coats = (film: Film, f: number) => { let on: Look = film.look, over: { look: Look; y0: number; y1: number } | null = null; for (const g of [...(film.grounds ?? [])].sort((a, b) => a.at - b.at)) { if (f < g.at) continue; if (over) on = over.look; over = null; const look = { ...on, ground: g.ground, ink: g.ink ?? on.ink, accent: g.accent ?? on.accent }; const t = g.from === undefined ? 1 : run(f, g, "glide"); if (t >= 1) on = look; else over = { look, y0: 2 * Math.round((g.from! * (1 - t)) / 2), y1: 2 * Math.round((g.from! + (1920 - g.from!) * t) / 2) }; } return { on, over }; };
export const colour = (look: Look, ink: Ink, fade = 0) => { const c = ink === "ink" ? look.ink : ink === "accent" ? look.accent : ink === "ground" ? look.ground : ink; if (!/^#[0-9a-f]{6}$/i.test(c)) throw new Error(`ink "${ink}" is neither "ink", "accent", "ground" nor a colour like #16264F`); return fade ? tint(c, look.ground, fade) : c; };
/** Row count as loudness: loud([[0, 1], [12, 4], [20, 9]]) gives the keys. */
export const loud = (beats: [number, number][], len = 7): Key[] => beats.map(([at, rows]) => ({ at, rows, len, curve: "soft" as const }));
/** y of row 0 so that a block of `rows` rows stands with its middle at `y`. */
export const centred = (y: number, size: number, rows: number, step = 1.25, dir: "down" | "up" = "down") => y - ((dir === "down" ? 1 : -1) * (rows - 1) * step * size) / 2;
/** Pushed up by the next: one step of the stack at each frame of the list. pushed(y, size, 1.2, [15, 30, 45]) gives the keys; the rows below must be there already (rows: 12, off the frame). */
export const pushed = (y: number, size: number, step: number, frames: number[], len = 9): Key[] => frames.map((at, i) => ({ at, len, y: y - (i + 1) * step * size, curve: "soft" as const }));
