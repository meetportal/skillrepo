import { clamp, chance, curve, Curve, keyed, lin, mix } from "./ease";
import { hit, LensState, opticOf, PaneState } from "./optics";
import { layout, Line, startX, Style } from "./type";

type Key = { at: number; len?: number; curve?: Curve };
export type RoomKey = Key & { ground?: string; ink?: string };
export type FormKey = Key & { x?: number; y?: number; r?: number; w?: number; h?: number; rot?: number; /** px over which the edge fades */ soft?: number; far?: number; color?: string; a?: number };
export type WordKey = Key & { x?: number; y?: number; /** scale about its middle */ s?: number; far?: number; color?: string; a?: number };
export type PaneKey = Key & { x?: number; y?: number; w?: number; h?: number; rib?: number; angle?: number; open?: number; power?: number; light?: number; /** strength of the tint, 0 to 1; without it that of the pane counts */ stain?: number };
export type LensKey = Key & { x?: number; y?: number; r?: number; mag?: number };
/** The picture in each rib slides by itself. `from` px at the start, `to` px at the end, one rib after the other. */
export type Slip = { at: number; from?: number; to?: number; step?: number; len?: number; order?: "left" | "right" | "middle" | "loose"; curve?: Curve };
/** Seen only from u = a to u = b of every rib (-1 left edge, 1 right edge). */
export type FacetKey = Key & { a?: number; b?: number };
export type Form = { name?: string; kind: "disc" | "slab" | "ring" | "bar"; in?: number; out?: number; keys: FormKey[]; /** thickness of a ring */ line?: number; /** corner of a slab */ round?: number; slip?: Slip[]; facet?: FacetKey[]; /** in front of all glass */ front?: boolean; /** seen only inside this round window, whose radius grows from r to `to` */ within?: { x: number; y: number; r: number; to?: number; at?: number; len?: number } };
export type How = "condense" | "cut" | "fade";
export type Word = Omit<Style, "font"> & {
  say: string; in: number; out: number; x: number; y: number; font?: string; align?: "c" | "l" | "r"; lead?: number;
  far?: number; color?: string; keys?: WordKey[]; how?: How; go?: How; slip?: Slip[]; facet?: FacetKey[];
  /** printed on this pane: always crisp, x and y count from the middle of the pane */ on?: string;
  /** in front of all glass */ front?: boolean;
  /** frame of the last spoken word */ last?: number; /** may run off the frame */ loose?: boolean;
  /** seen only inside this lens: the lens finds the word and takes it away again */ through?: string;
  /** seen only left or right of the middle of this lens: two words on one place change along the lens as it glides over them */ side?: { lens: string; keep: "left" | "right"; /** px: moves that border to the right (or, below 0, to the left) of the middle of the lens */ by?: number };
  /** is never meant to be whole */ tease?: boolean;
};
export type Pane = { name: string; in?: number; out?: number; profile?: PaneState["profile"]; hinge?: "left" | "right"; /** the ribs stay where they are on the screen while the edges move */ still?: boolean; edge?: string; tint?: string; stain?: number; keys: PaneKey[] };
export type Lens = { name: string; in?: number; out?: number; clears?: boolean; edge?: string; keys: LensKey[] };
export type Film = {
  id: string; frames: number; rest_from: number; face?: string; room: RoomKey[]; forms?: Form[]; words: Word[]; panes: Pane[]; lenses?: Lens[];
  grounds: [string, number][]; bed: unknown[]; sounds: { f: number; s: string; [k: string]: unknown }[]; fx_db?: number; bed_db?: number;
};
/** Keys with every value named from the start, so that a value that comes up later moves from its usual size instead of jumping. */
const full = <K extends Key>(f: number, base: object, keys: K[]) => keyed(f, [{ ...base, ...(keys[0] ?? { at: 0 }), at: 0 } as K, ...keys.slice(1)]);
const here = (q: { in?: number; out?: number }, f: number) => f >= (q.in ?? 0) && f < (q.out ?? Infinity);
export const roomAt = (film: Film, f: number) => full(f, { ground: "#DDDDDD", ink: "#111111" }, film.room) as unknown as { ground: string; ink: string };
const paneRaw = (p: Pane, f: number): PaneState => ({ ...full(f, { x: 540, y: 960, w: 1200, h: 2040, rib: 60, angle: 0, open: 0, power: 1, light: 0.8, stain: p.stain ?? 0 }, p.keys), profile: p.profile ?? "flute", hinge: p.hinge ?? "left", still: p.still ?? false, edge: p.edge ?? "#FFFFFF", tint: p.tint ?? "#FFFFFF", name: p.name }) as PaneState;
/** Ribs that turn run over the picture faster than any film can show them. The faster they turn, the flatter the kit makes them: they melt, and set again in the new direction. */
export const paneAtFrame = (p: Pane, f: number): PaneState => {
  const s = paneRaw(p, f);
  if (!p.keys.some((k) => k.angle !== undefined && k.at > 0)) return s;
  const v = (Math.abs(paneRaw(p, f + 0.5).angle - paneRaw(p, f - 0.5).angle) * 12.2) / s.rib, calm = 1 / (1 + (5 * v) ** 2);
  return { ...s, power: s.power * calm, light: s.light * calm };
};
export const panesAt = (film: Film, f: number) => film.panes.filter((p) => here(p, f)).map((p) => paneAtFrame(p, f)).filter((p) => p.w > 1 && p.h > 1 && p.open < 88);
export const lensesAt = (film: Film, f: number): LensState[] => (film.lenses ?? []).filter((l) => here(l, f)).map((l) => ({ ...full(f, { x: 540, y: 820, r: 180, mag: 1.5 }, l.keys), name: l.name, clears: l.clears ?? true, edge: l.edge ?? "#FFFFFF" }) as LensState).filter((l) => l.r > 2);
export const formAt = (q: Form, f: number) => full(f, { x: 540, y: 820, r: 100, w: 200, h: 200, rot: 0, soft: 2, far: 60, color: "#888888", a: 1 }, q.keys) as unknown as Required<Omit<FormKey, "len" | "curve">>;
export const facetAt = (keys: FacetKey[] | undefined, f: number) => (keys ? (full(f, { a: -1, b: 1 }, keys) as unknown as { a: number; b: number }) : null);

/** How far the picture in rib n has slid at frame f. Ribs are counted from the middle of the pane, 0 in the middle. */
export const slipOf = (slips: Slip[] | undefined, n: number, f: number): number => {
  let v = 0;
  slips?.forEach((s, i) => {
    const step = s.step ?? 1.4, k = s.order === "right" ? 12 - n : s.order === "middle" ? Math.abs(n) * 2 : s.order === "loose" ? chance(n + 40, 7 + i) * 18 : n + 12;
    const t = curve(s.curve ?? (s.to ? "fall" : "glide"), f, s.at + clamp(k, 0, 24) * step, s.len ?? 18);
    if (i === 0) v = mix(s.from ?? 0, s.to ?? 0, t); else if (t > 0) v = mix(s.from ?? v, s.to ?? 0, t);
  });
  return v;
};
const CONDENSE = 12;
/** A word at one frame. `far` already holds what its arrival adds. */
export const wordAt = (film: Film, w: Word, f: number) => {
  const k = { x: w.x, y: w.y, s: 1, far: w.far ?? 0, color: w.color ?? "", a: 1, ...keyed(f, [{ at: 0, x: w.x, y: w.y, s: 1, far: w.far ?? 0, color: w.color ?? "#", a: 1 } as WordKey, ...(w.keys ?? []).map((q) => (q.at === 0 && !q.len ? { len: 0.001, ...q, at: -1 } : q))]) } as Required<Omit<WordKey, "len" | "curve">>;
  const go = w.go ?? "condense", how = w.how ?? "condense", end = w.out >= film.frames;
  const a = how === "cut" ? 1 : lin(f + 1, w.in, w.in + (how === "fade" ? 7 : CONDENSE)), z = end || go === "cut" ? 1 : lin(f, w.out, w.out - (go === "fade" ? 5 : 9));
  if (how === "condense") k.far += 170 * Math.pow(1 - a, 2);
  if (go === "condense" && !end) k.far += 170 * Math.pow(1 - z, 2);
  if (!w.color && !(w.keys ?? []).some((q) => q.color)) k.color = roomAt(film, f).ink; else if (k.color === "#") k.color = roomAt(film, f).ink;
  k.a *= Math.min(a, z);
  const p = w.on ? panesAt(film, f).find((q) => q.name === w.on) : null;
  if (p) { k.x += p.x; k.y += p.y; }
  return { ...k, shown: f >= w.in && f < w.out && (!w.on || !!p), pane: p ?? null };
};
export const styleOf = (film: Film, w: Word): Style => ({ size: w.size, wght: w.wght ?? 640, wdth: w.wdth, track: w.track ?? (w.size > 130 ? -0.03 : -0.015), pairs: w.pairs, font: w.font ?? film.face ?? "familjen" });
/** Lines of a word with their baselines, about its own middle (0, 0), before scaling. */
export const linesOf = (film: Film, w: Word): { l: Line; x: number; y: number }[] => {
  const s = styleOf(film, w), parts = w.say.split("\n"), ls = parts.map((t) => layout(t, s)), step = (w.lead ?? 1.02) * w.size, cap = ls[0]!.cap, h = cap + step * (ls.length - 1);
  return ls.map((l, i) => ({ l, x: startX(l, 0, w.align ?? "c"), y: -h / 2 + cap + i * step }));
};
/** Box of the ink on the picture plane at frame f. */
export const boxOf = (film: Film, w: Word, f: number) => {
  const q = wordAt(film, w, f), ls = linesOf(film, w);
  return [q.x + q.s * Math.min(...ls.map((o) => o.x + o.l.x0)), q.y + q.s * Math.min(...ls.map((o) => o.y + o.l.top)), q.x + q.s * Math.max(...ls.map((o) => o.x + o.l.x1)), q.y + q.s * Math.max(...ls.map((o) => o.y + o.l.bottom))] as [number, number, number, number];
};
/** May a word with `through` or `side` be seen here? x, y on the screen, px the picture point that is shown there. A lens that is gone keeps the side it left on. */
export const sightOf = (film: Film, w: Pick<Word, "through" | "side">, f: number): ((x: number, y: number, px: number) => number) | null => {
  if (!w.through && !w.side) return null;
  const all = film.lenses ?? [], find = (n: string) => { const q = all.find((l) => l.name === n); if (!q) throw new Error(`there is no lens "${n}"`); return q; };
  const a = w.through ? lensesAt(film, f).find((l) => l.name === w.through) ?? null : null, q = w.side ? find(w.side.lens) : null;
  if (w.through) find(w.through);
  const edge = q ? (full(clamp(f, q.in ?? 0, (q.out ?? film.frames) - 1), { x: 540 }, q.keys) as unknown as { x: number }).x + (w.side!.by ?? 0) : 0, sign = w.side?.keep === "left" ? -1 : 1;
  return (x, y, px) => (w.through ? (a ? clamp(a.r - Math.hypot(x - a.x, y - a.y)) : 0) : 1) * (q ? clamp(sign * (px - edge) + 0.5) : 1);
};
/** How broken a word is at frame f. `off`: the furthest that any part of it stands from its place, in px. `whole`: may be called whole (under 1.6 px). */
export const breakOf = (film: Film, w: Word, f: number) => {
  const q = wordAt(film, w, f);
  if (!q.shown || q.a < 0.02) return { off: 999, whole: false, part: 0, a: 0 };
  if (w.on || w.front) return { off: 0, whole: q.a > 0.92, part: 1, a: q.a };
  const [x0, y0, x1, y1] = boxOf(film, w, f), at = opticOf(panesAt(film, f), lensesAt(film, f)), h = hit(), fac = facetAt(w.facet, f), sight = sightOf(film, w, f);
  let off = 0, good = 0, n = 0;
  for (let i = 0; i < 72; i++) for (const v of [0.2, 0.5, 0.8]) {
    const x = mix(x0, x1, (i + 0.5) / 72), y = mix(y0, y1, v); at(x, y, h);
    const lens = h.on && h.rib === -9999, d = Math.hypot(h.dx * q.far + (lens ? 0 : h.bx - x), h.dy * q.far + (lens ? 0 : h.by - y)) + (h.rib > -9999 ? Math.abs(slipOf(w.slip, h.rib, f)) : 0) + (fac && h.on && (h.u < fac.a || h.u > fac.b) ? 99 : 0) + (sight && sight(x, y, x) < 0.5 ? 99 : 0);
    n++; if (d < 1.6) good++; off = Math.max(off, d);
  }
  return { off, whole: off < 1.6 && q.a > 0.92, part: good / n, a: q.a };
};
/** The upright strokes of a word as rectangles in the frame, left to right: what ribs can turn into. */
export const stemsOf = (film: Film, w: Word, f = w.in) => {
  const q = wordAt(film, w, f), out: { x: number; y: number; w: number; h: number; ch: string }[] = [];
  for (const o of linesOf(film, w)) for (const g of o.l.glyphs) {
    const sides: { x: number; a: number; b: number; up: boolean }[] = []; let cx = 0, cy = 0, sx = 0, sy = 0;
    const edge = (X: number, Y: number) => {
      if (Math.abs(X - cx) < w.size * 0.012 && Math.abs(Y - cy) > w.size * 0.12) { const s = { x: (X + cx) / 2, a: Math.min(Y, cy), b: Math.max(Y, cy), up: Y < cy }, twin = sides.find((k) => k.up === s.up && Math.abs(k.x - s.x) < w.size * 0.015); if (twin) { twin.a = Math.min(twin.a, s.a); twin.b = Math.max(twin.b, s.b); } else sides.push(s); }
      cx = X; cy = Y; };
    for (const m of g.d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) { const v = m[2]!.trim().split(/\s+/).map(Number); if (m[1] === "Z") edge(sx, sy); else if (m[1] === "M") { cx = sx = v[0]!; cy = sy = v[1]!; } else if (m[1] === "L") edge(v[0]!, v[1]!); else { cx = v[v.length - 2]!; cy = v[v.length - 1]!; } }
    sides.sort((a, b) => a.x - b.x);
    // ink lies on the same side of every edge that runs the same way: the first edge from the left has it on its right
    for (const L of sides) { if (L.up !== sides[0]!.up) continue; const share = (r: typeof L) => Math.min(r.b, L.b) - Math.max(r.a, L.a), R = sides.filter((r) => r.up !== L.up && r.x - L.x > w.size * 0.04 && r.x - L.x < w.size * 0.3 && share(r) > w.size * 0.1).sort((p, q) => share(q) - share(p) || p.x - q.x)[0]; if (!R) continue;
      const a = Math.min(L.a, R.a), b = Math.max(L.b, R.b), t = { x: q.x + q.s * (o.x + g.x + (L.x + R.x) / 2), y: q.y + q.s * (o.y + (a + b) / 2), w: q.s * (R.x - L.x), h: q.s * (b - a), ch: g.ch };
      // some faces build a letter from parts that overlap: keep the taller of two stems in one place
      const k = out.findIndex((p) => Math.abs(p.y - t.y) < w.size && Math.abs(p.x - t.x) < (p.w + t.w) / 2); if (k < 0) out.push(t); else if (out[k]!.h < t.h) out[k] = t; }
  }
  return out;
};
/** Middle and radius of the dot of the letter with index i of a one line word (spaces count): forms can settle there. Write the word with "ı". */
export const dotOf = (film: Film, w: Word, i: number, f = w.in) => {
  const q = wordAt(film, w, f), plain = { ...w, say: w.say.replaceAll("ı", "i") }, o = linesOf(film, plain)[0]!, g = o.l.glyphs.find((k) => k.i === i)!, bare = layout("ı", styleOf(film, w)).glyphs[0]!;
  const y1 = Math.min(...g.d.split("Z").filter(Boolean).map((c) => { const v = c.match(/-?[\d.]+/g)!.map(Number), ys = v.filter((_, k) => k % 2); return Math.max(...ys); })), r = (y1 - g.y0) / 2; void bare;
  return { x: q.x + q.s * (o.x + (g.x0 + g.x1) / 2), y: q.y + q.s * (o.y + g.y0 + r), r: q.s * r };
};
/** Middle and radius of the full stop that would follow the last line of a word: a disc can be that stop. */
export const stopOf = (film: Film, w: Word, f = w.in) => {
  const last = linesOf(film, w).at(-1)!, text = w.say.split("\n").at(-1)!, g = layout(text + ".", styleOf(film, w)).glyphs.at(-1)!, q = wordAt(film, w, f), r = ((g.x1 - g.x0) / 2) * 1.04;
  return { x: q.x + q.s * (last.x + (g.x0 + g.x1) / 2), y: q.y + q.s * (last.y - r), r: q.s * r };
};
/** Forms that begin as the ribs of a pane (`from`), or as the strips of a disc (`disc`), and end as the stems of a word. Give them to `forms`; the word itself comes when they stand, about `len` + 1.5 per stem later. */
export const ribsToStems = (film: Film, w: Word, o: { at: number; len?: number; step?: number; color: string; to?: string; from?: { x: number; y: number; w: number; h: number }; disc?: { x: number; y: number; r: number }; gap?: number; out?: number; front?: boolean }): Form[] => {
  const stems = stemsOf(film, w), n = stems.length, d = o.disc, b = o.from ?? (d ? { x: d.x, y: d.y, w: 2 * d.r, h: 2 * d.r } : { x: 540, y: 960, w: 1080, h: 2000 }), cw = b.w / n;
  return stems.map((s, i) => ({ name: "stem", kind: "bar", ...(d ? { within: { ...d, to: d.r * 3, at: o.at + 1, len: (o.len ?? 22) + 8 } } : {}), in: o.at, out: o.out, front: o.front ?? true, keys: [
    { at: 0, x: b.x - b.w / 2 + cw * (i + 0.5), y: b.y, w: cw - (o.gap ?? 4), h: b.h, color: o.color, soft: 1.2, far: 0 },
    { at: o.at, w: (cw - (o.gap ?? 4)) * 0.8, len: 9, curve: "glide" }, { at: o.at + 7 + i * (o.step ?? 1.5), x: s.x, w: s.w, len: o.len ?? 22, curve: "hand" },
    { at: o.at + 10 + i * (o.step ?? 1.5), y: s.y, h: s.h, len: o.len ?? 22, curve: "hand" }, { at: o.at + 8 + (o.len ?? 22) + i * (o.step ?? 1.5), color: o.to ?? o.color, len: 3, curve: "even" }] }) as Form);
};
